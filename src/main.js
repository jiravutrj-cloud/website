/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Module 10 of 10 — Master Orchestrator & 60 FPS Loop)
 * Purpose : Zero-deadlock dynamic module bootstrapper (cache-busted per-module
 *           imports + immediate UI setup & diagnostic guard) orchestrating the
 *           1989 Paper Airplane Prologue, Space Data Center, Stealth Valkyrie X1,
 *           Google Earth Real-DEM Everest World, Diamond Heart & 05 Portals.
 * ============================================================================
 */

// ============================================================================
// 1. GLOBAL RUNTIME REFERENCES, SAFE DEFAULTS & DYNAMIC CACHE-BUST VERSION
// ============================================================================
const BUILD_TAG = 'BUILD 23:40';
const MODULE_CACHE_VER = `?v=20261224-2340-${Date.now()}`;
const PAPER_PROLOGUE_DURATION = 11.4;

let THREE = null;
let engine = null;
let camDirector = null;
let drone = null;
let spaceWorld = null;
let everest = null;
let diamondPortal = null;
let audio = null;
let paperPrologue = null;
let clock = null;
let rafId = 0;
let smoothDt = 0.016;
let smoothCruiseSpeed = 0.023;
let toastTimer = null;

const uiCache = {
  chapter: -1,
  lens: '',
  alt: '',
  camChipText: '',
  fpvOpacity: -1,
  portalsInteractive: false
};

let ENGINE_CONFIG = { STORAGE_LANG_KEY: 'coerj_lang' };
let PORTALS = [];
let UI_COPY = {
  th: {
    chargeState: 'CHARGING X1',
    chargeHintReady: 'แตะเพื่อปล่อยยาน VALKYRIE X1',
    chargeHintLoading: 'กำลังชาร์จพลังงาน AERO-AI X1 • WEBGPU ULTRA',
    ridgeHeroSub: 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี',
    heartCaptionSub: 'หนึ่งผู้ให้ ต่อชีวิตใหม่ได้ถึงแปดชีวิต',
    forceVoiceChip: '🔊 แตะเพื่อเปิดเสียงต้อนรับ AI',
    footerShort: '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ รพ.ราชวิถี',
    replayFlight: '↺ บินชมเทือกเขาอีกครั้ง',
    ipBtn: 'ลิขสิทธิ์ & IP',
    ipModalTitle: 'ลิขสิทธิ์และทรัพย์สินทางปัญญา',
    ipModalBody: 'สงวนลิขสิทธิ์ © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    ipModalOk: 'รับทราบ',
    audioOnFull: '🔊 เสียงเปิด',
    audioOffFull: '🔇 เสียงปิด',
    pauseFull: '❚❚ พักการบิน',
    flyFull: '▶ บินอัตโนมัติ',
    jumpFull: 'ข้ามไปพอร์ทัล →',
    jumpShort: 'พอร์ทัล',
    camToasts: {
      auto: '🎬 AUTO DIRECTOR',
      chase: '🎥 LOCK • CHASE',
      flyby: '🎥 LOCK • FLY-BY',
      fpv: '🎥 LOCK • FPV'
    },
    qualityToasts: { ultra: '⚡ WEBGPU ULTRA', high: 'HIGH' },
    audioStoppedToast: '🔇 ปิดเสียงแล้ว'
  },
  en: {
    chargeState: 'CHARGING X1',
    chargeHintReady: 'TAP TO LAUNCH VALKYRIE X1',
    chargeHintLoading: 'CHARGING AERO-AI X1 • WEBGPU ULTRA',
    ridgeHeroSub: 'Center of Excellence in Organ Transplantation, Rajavithi Hospital',
    heartCaptionSub: 'One donor can save up to eight lives',
    forceVoiceChip: '🔊 Tap for AI Welcome Voice',
    footerShort: '© 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital',
    replayFlight: '↺ Replay Everest Flight',
    ipBtn: 'Copyright & IP',
    ipModalTitle: 'Intellectual Property & Copyright',
    ipModalBody: 'Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital. All Rights Reserved.',
    ipModalOk: 'Understood',
    audioOnFull: '🔊 Audio ON',
    audioOffFull: '🔇 Audio OFF',
    pauseFull: '❚❚ Pause Fly',
    flyFull: '▶ Auto Fly',
    jumpFull: 'Portals →',
    jumpShort: 'Portals',
    camToasts: {
      auto: '🎬 AUTO DIRECTOR',
      chase: '🎥 LOCK • CHASE',
      flyby: '🎥 LOCK • FLY-BY',
      fpv: '🎥 LOCK • FPV'
    },
    qualityToasts: { ultra: '⚡ WEBGPU ULTRA', high: 'HIGH' },
    audioStoppedToast: '🔇 Audio muted'
  }
};
let QUALITY_PROFILES = {
  ultra: { label: '⚡ WEBGPU ULTRA' },
  high: { label: 'HIGH' }
};
let resolvePortalUrl = () => './website.html';
let getLensReadout = () => '';
let getAltitudeReadout = () => '';
let ORBITAL_TAKEOFF_DURATION = 28.0;

const state = {
  lang: 'th',
  ultra: true,
  phase: 'pearl_gate',
  autoFly: true,
  letterbox: false,
  audioOn: false,
  voicePlaying: false,
  bgmActive: false,
  engineReady: false,
  chargeProgress: 0.0,
  chargeReady: false,
  takeoffClock: 0.0,
  takeoffDuration: ORBITAL_TAKEOFF_DURATION,
  prologueClock: 0.0,
  prologueDuration: PAPER_PROLOGUE_DURATION,
  cutMistFade: 0.0,
  prologueVoiceStarted: false,
  prologueAutoplayBlocked: false,
  prologueWaitGrace: 0.0,
  pendingEverestWelcome: false,
  orbitalWelcomeStarted: false,
  everestBgmStarted: false,
  everestWelcomeStarted: false,
  progress: 0.0,
  midProgress: 0.0,
  targetProgress: 0.0,
  scrollVel: 0.0,
  cinemaElapsed: 0.0,
  activeShot: 'chase',
  lastShot: 'chase',
  camMode: 'auto',
  fpvBlend: 0.0,
  impactTriggered: false,
  impactPulse: 0.0,
  impactShock: 0.0,
  cutFlash: 0.0,
  activePortalIdx: 0,
  kioskIdleSec: 0.0,
  mouseX: 0.0,
  mouseY: 0.0,
  smoothMouseX: 0.0,
  smoothMouseY: 0.0,
  fpsFrames: 0,
  fpsAccum: 0.0,
  fpsDisplay: 60
};

// ============================================================================
// 2. UI HELPERS, BATTERY ICON REMOVAL, FRAMELESS SKIP & ERROR BOUNDARY
// ============================================================================
function getCopy() {
  return UI_COPY[state.lang] || UI_COPY.th || {};
}

function showToast(msg) {
  const el = document.getElementById('cinemaToast');
  if (!el) return;
  el.textContent = String(msg || '');
  el.classList.add('is-show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-show'), 2400);
}

function syncAutoFlyBtn() {
  const btn = document.getElementById('btnAutoFly');
  if (!btn) return;
  const c = getCopy();
  btn.textContent = state.autoFly ? c.pauseFull : c.flyFull;
  btn.classList.toggle('is-active', Boolean(state.autoFly));
}

function syncAudioBtn() {
  const btn = document.getElementById('btnAudio');
  if (!btn) return;
  const c = getCopy();
  const active = Boolean(state.audioOn || state.voicePlaying || state.bgmActive);
  btn.textContent = active ? c.audioOnFull : c.audioOffFull;
  btn.classList.toggle('is-active', active);
}

function syncTapVoiceHint() {
  const hint = document.getElementById('tapVoiceHint');
  if (!hint) return;
  const show =
    state.phase === 'cinema' &&
    !state.voicePlaying &&
    !state.bgmActive &&
    !uiCache.portalsInteractive &&
    state.progress > 0.02 &&
    state.progress < 0.88;
  hint.classList.toggle('is-show', show);
}

function updateAmbientChargeUI(progIn) {
  const prog = Math.max(0.0, Math.min(1.0, Number(progIn) || 0.0));
  const pct = Math.round(prog * 100);
  const c = getCopy();

  const readyNow = prog >= 0.999 && state.engineReady;
  if (readyNow && !state.chargeReady) {
    state.chargeReady = true;
  }

  // Update Pearl Ceramic First-Screen Charge Button & Luminous Light Bar
  const pearlInner = document.getElementById('pearlGateInner');
  const pearlBtn = document.getElementById('pearlChargeBtn');
  const pearlFill = document.getElementById('pearlChargeFill');
  const pearlLabel = document.getElementById('pearlChargeText');
  const pearlHint = document.getElementById('pearlChargeHint');

  if (pearlFill) {
    pearlFill.style.width = `${pct}%`;
  }
  if (pearlInner) {
    pearlInner.classList.toggle('is-ready', state.chargeReady);
  }
  if (pearlBtn) {
    pearlBtn.classList.toggle('is-ready', state.chargeReady);
    pearlBtn.disabled = !state.chargeReady;
    pearlBtn.setAttribute('aria-label', state.chargeReady ? 'GO — Start Experience' : `Charging ${pct}%`);
  }
  if (pearlLabel) {
    pearlLabel.textContent = state.chargeReady ? 'GO' : `${pct}%`;
  }
  if (pearlHint) {
    pearlHint.textContent = state.chargeReady
      ? (state.lang === 'en'
          ? 'TAP GO TO LAUNCH EXPERIENCE WITH FULL AUDIO'
          : 'แตะ GO เพื่อเปิดระบบเสียงและเริ่มการเดินทาง')
      : (state.lang === 'en'
          ? 'CHARGING VALKYRIE X1 • PREPARING IMAX AUDIO & 3D WORLD'
          : 'กำลังชาร์จพลังงาน VALKYRIE X1 • เตรียมฉาก 3 มิติและระบบเสียง');
  }

  // Keep Pearl Gate bilingual strings & language toggle pill synchronized
  syncPearlGateLanguageUI();

  // Keep legacy HUD labels synced safely in background
  const pctEl = document.getElementById('chargePctLabel') || document.getElementById('chargePct');
  if (pctEl) pctEl.textContent = `${pct}%`;

  const tapZone = document.getElementById('droneTapZone');
  if (tapZone) {
    tapZone.classList.toggle('is-ready', state.chargeReady);
  }

  const stateEl = document.getElementById('chargeStateLabel');
  if (stateEl) {
    stateEl.textContent = state.chargeReady ? 'GO' : (c.chargeState || 'CHARGING X1');
  }

  const hintEl = document.getElementById('tapLaunchLabel');
  if (hintEl) {
    hintEl.textContent = state.chargeReady ? c.chargeHintReady : c.chargeHintLoading;
  }
}

function startPearlGateChargeLoop() {
  let lastTs = performance.now();
  const tick = (now) => {
    if (state.phase !== 'pearl_gate') return;
    const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) * 0.001));
    lastTs = now;

    // Glide smoothly up to 86% while WebGPU initializes, then sweep to 100% once ready
    const cap = state.engineReady ? 1.0 : 0.86;
    const rate = state.engineReady ? 0.62 : 0.34;
    if (state.chargeProgress < cap) {
      state.chargeProgress = Math.min(cap, state.chargeProgress + dt * rate);
    }
    updateAmbientChargeUI(state.chargeProgress);

    if (!state.chargeReady) {
      requestAnimationFrame(tick);
    }
  };
  requestAnimationFrame(tick);
}

function beginContinuousJourneyFromPearlGate() {
  if (state.phase !== 'pearl_gate' || !state.engineReady) return;
  if (!state.chargeReady) {
    state.chargeProgress = 1.0;
    state.chargeReady = true;
    updateAmbientChargeUI(1.0);
  }

  // 1. Synchronously unlock ALL audio (Web Audio, Tone.js, HTMLAudioElement) inside GO click!
  audio?.unlockAllAudioOnGesture?.();
  state.audioOn = true;

  // Start the poetic Paper Airplane Piano & Warm Strings score immediately on GO tap!
  audio?.startPrologueCinemaBed?.();

  // 2. Smoothly dissolve the Pearl Ceramic Gate into the Paper Airplane Prologue
  const gate = document.getElementById('pearlCeramicGate');
  if (gate) {
    gate.classList.add('is-exiting');
    setTimeout(() => {
      if (state.phase !== 'pearl_gate') gate.classList.add('is-gone');
    }, 760);
  }

  document.body.classList.remove('pearl-gate-active');
  document.body.classList.add('prologue-active');

  // 3. Begin Opening 1989 Paper Airplane Prologue with guaranteed full narration & score!
  state.phase = 'paper_prologue';
  state.prologueClock = 0.0;
  state.prologueWaitGrace = 0.0;
  state.prologueVoiceStarted = true;
  state.prologueAutoplayBlocked = false;
  state.pendingEverestWelcome = true;
  state.orbitalWelcomeStarted = false;
  state.everestBgmStarted = false;
  state.everestWelcomeStarted = false;
  setPrologueSoundHintVisible(false);

  // Pre-cache 2027 Orbital Welcome + "สืบสานความเป็นที่ 1" right away for zero-delay playback
  audio?.prewarmAllJourneyVoices?.();

  audio?.playPrologueNarration?.({
    fromGesture: true,
    onPlaying: () => setPrologueSoundHintVisible(false),
    onBlocked: () => {
      state.prologueAutoplayBlocked = true;
      setPrologueSoundHintVisible(true);
    }
  });
}

function setupMinimalLaunchControls() {
  try {
    // Immediately arm Pearl Ceramic Gate on line 1 so legacy dark screen / battery never flashes!
    if (!window.__COERJ_PORTAL_SKIP_GATE && document.body) {
      document.body.classList.add('pearl-gate-active');
    }

    // 1. Inject Pearl Ceramic Gate CSS, light-bar GO button, battery purge & frameless SKIP
    if (!document.getElementById('minimalLaunchStyle')) {
      const st = document.createElement('style');
      st.id = 'minimalLaunchStyle';
      st.textContent = [
        '.bat-cell, .battery-icon, .bat-shell, .charge-bat, .charge-battery, #chargeBattery, [data-battery-hidden="1"] {',
        '  display: none !important; width: 0 !important; height: 0 !important; margin: 0 !important; padding: 0 !important; opacity: 0 !important; pointer-events: none !important;',
        '}',
        '#droneTapZone, #ambientChargeWrap {',
        '  display: none !important; opacity: 0 !important; visibility: hidden !important; pointer-events: none !important;',
        '}',
        /* Full-Screen Satin Pearl Ceramic Opening Gate */
        '#pearlCeramicGate {',
        '  position: fixed; inset: 0; z-index: 90; display: flex; flex-direction: column;',
        '  align-items: center; justify-content: center; padding: clamp(16px, 3vh, 32px); text-align: center; overflow: hidden;',
        '  background:',
        '    radial-gradient(circle at 28% 22%, rgba(255, 255, 255, 0.98) 0%, rgba(244, 248, 253, 0.92) 38%, rgba(226, 235, 245, 0.96) 100%),',
        '    linear-gradient(135deg, #fbfdff 0%, #eef3f9 48%, #f8f6f2 78%, #e2ebf4 100%);',
        '  color: #0f172a; transition: opacity 0.72s cubic-bezier(0.22, 1, 0.36, 1), transform 0.72s cubic-bezier(0.22, 1, 0.36, 1);',
        '}',
        '#pearlCeramicGate::before {',
        '  content: ""; position: absolute; inset: 0; pointer-events: none;',
        '  background: radial-gradient(ellipse 68% 48% at 68% 30%, rgba(186, 230, 253, 0.34) 0%, rgba(255, 244, 234, 0.24) 45%, rgba(255, 255, 255, 0) 78%);',
        '}',
        '#pearlCeramicGate.is-exiting { opacity: 0; transform: scale(1.04); pointer-events: none; }',
        '#pearlCeramicGate.is-gone { display: none !important; }',
        '.pearl-gate-inner {',
        '  position: relative; z-index: 2; display: flex; flex-direction: column; align-items: center;',
        '  justify-content: center; gap: clamp(12px, 2.2vh, 24px); width: 100%; max-width: 92vw;',
        '}',
        '.pearl-kicker {',
        '  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: clamp(9.5px, 1.3vmin, 11.5px); font-weight: 600;',
        '  letter-spacing: 0.24em; text-transform: uppercase; color: #0284c7; transition: opacity 0.6s ease;',
        '}',
        '.pearl-title {',
        '  font-family: Montserrat, "SF Pro Display", -apple-system, sans-serif; font-size: clamp(22px, 3.8vmin, 42px);',
        '  font-weight: 600; letter-spacing: 0.12em; margin: 0; color: #0f172a;',
        '  text-shadow: 0 2px 18px rgba(255, 255, 255, 0.9); transition: opacity 0.6s ease, transform 0.6s ease;',
        '}',
        '.pearl-sub {',
        '  font-size: clamp(11px, 1.5vmin, 14px); color: #475569; margin: -6px 0 2px; letter-spacing: 0.04em; line-height: 1.5;',
        '  transition: opacity 0.6s ease;',
        '}',
        '.pearl-gate-inner.is-ready .pearl-kicker, .pearl-gate-inner.is-ready .pearl-sub { opacity: 0.78; }',
        /* Sleek Light-Bar Charge Pill (0-99%) -> Morphs into Monumental 60% Screen Breathing GO Orb at 100% */
        '#pearlChargeBtn {',
        '  position: relative; width: min(320px, 80vw); height: 60px; border-radius: 9999px; overflow: visible;',
        '  background: rgba(255, 255, 255, 0.80); border: 1.5px solid rgba(148, 178, 208, 0.55);',
        '  box-shadow: 0 18px 42px -14px rgba(15, 39, 72, 0.16), inset 0 1.5px 0 rgba(255, 255, 255, 0.98);',
        '  cursor: default; outline: none; padding: 0; display: flex; align-items: center; justify-content: center;',
        '  will-change: transform, width, height, box-shadow;',
        '  transition: width 0.82s cubic-bezier(0.22, 1, 0.36, 1), height 0.82s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.5s ease, border-color 0.5s ease;',
        '}',
        '.pearl-charge-clip {',
        '  position: absolute; inset: 0; border-radius: inherit; overflow: hidden; z-index: 1; pointer-events: none;',
        '}',
        '#pearlChargeFill {',
        '  position: absolute; left: 0; top: 0; bottom: 0; width: 0%; border-radius: inherit;',
        '  background: linear-gradient(90deg, rgba(186, 230, 253, 0.55) 0%, rgba(56, 189, 248, 0.72) 55%, rgba(45, 212, 191, 0.84) 100%);',
        '  box-shadow: 0 0 26px rgba(56, 189, 248, 0.55);',
        '  transition: width 0.12s linear, opacity 0.4s ease;',
        '}',
        '#pearlChargeText {',
        '  position: relative; z-index: 3; font-family: Montserrat, "JetBrains Mono", sans-serif;',
        '  font-size: 16px; font-weight: 700; letter-spacing: 0.24em; padding-left: 0.24em; color: #0f172a; line-height: 1;',
        '  transition: color 0.45s ease, font-size 0.75s cubic-bezier(0.22, 1, 0.36, 1), letter-spacing 0.6s ease;',
        '}',
        '#pearlChargeBtn.is-ready {',
        '  width: clamp(144px, 38vmin, 390px); height: clamp(144px, 38vmin, 390px); border-radius: 50%; cursor: pointer;',
        '  border: 2px solid rgba(186, 230, 253, 0.88);',
        '  animation: pearlBreathe 3.6s ease-in-out infinite;',
        '}',
        '#pearlChargeBtn.is-ready::before, #pearlChargeBtn.is-ready::after {',
        '  content: ""; position: absolute; inset: -4px; border-radius: 50%; pointer-events: none; z-index: 0;',
        '  border: 2px solid rgba(56, 189, 248, 0.45);',
        '  background: radial-gradient(circle, rgba(56, 189, 248, 0.18) 0%, rgba(45, 212, 191, 0.08) 55%, rgba(255, 255, 255, 0) 76%);',
        '  animation: pearlAuraBreath 3.6s ease-in-out infinite;',
        '}',
        '#pearlChargeBtn.is-ready::after {',
        '  border-color: rgba(45, 212, 191, 0.36); animation-delay: 1.8s;',
        '}',
        '#pearlChargeBtn.is-ready #pearlChargeFill {',
        '  width: 100% !important;',
        '  background:',
        '    radial-gradient(circle at 32% 26%, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.04) 44%, rgba(2, 132, 199, 0) 72%),',
        '    linear-gradient(135deg, #0369a1 0%, #0ea5e9 48%, #14b8a6 100%);',
        '}',
        '#pearlChargeBtn.is-ready #pearlChargeText {',
        '  color: #ffffff; font-size: clamp(66px, 18.5vmin, 190px); font-weight: 700;',
        '  letter-spacing: 0.04em; padding-left: 0.04em;',
        '  text-shadow: 0 6px 26px rgba(3, 105, 161, 0.54), 0 0 34px rgba(224, 242, 254, 0.50);',
        '  animation: pearlTextBreathe 3.6s ease-in-out infinite;',
        '}',
        '#pearlChargeBtn.is-ready:hover { filter: brightness(1.05); }',
        '#pearlChargeBtn.is-ready:active { transform: scale(0.95) !important; animation-play-state: paused; }',
        '@keyframes pearlBreathe {',
        '  0%, 100% {',
        '    transform: scale(0.955);',
        '    box-shadow: 0 22px 58px -14px rgba(2, 132, 199, 0.34), 0 0 0 8px rgba(56, 189, 248, 0.10), inset 0 2px 10px rgba(255, 255, 255, 0.65);',
        '  }',
        '  50% {',
        '    transform: scale(1.045);',
        '    box-shadow: 0 36px 92px -12px rgba(2, 132, 199, 0.54), 0 0 0 22px rgba(56, 189, 248, 0.18), 0 0 64px rgba(45, 212, 191, 0.30), inset 0 4px 18px rgba(255, 255, 255, 0.90);',
        '  }',
        '}',
        '@keyframes pearlAuraBreath {',
        '  0% { transform: scale(0.98); opacity: 0.58; }',
        '  65% { transform: scale(1.18); opacity: 0.14; }',
        '  100% { transform: scale(1.25); opacity: 0; }',
        '}',
        '@keyframes pearlTextBreathe {',
        '  0%, 100% { transform: scale(0.97); opacity: 0.94; text-shadow: 0 6px 26px rgba(3, 105, 161, 0.50), 0 0 24px rgba(224, 242, 254, 0.35); }',
        '  50% { transform: scale(1.04); opacity: 1.0; text-shadow: 0 12px 42px rgba(3, 105, 161, 0.65), 0 0 58px rgba(255, 255, 255, 0.78); }',
        '}',
        '#pearlChargeHint {',
        '  font-family: "JetBrains Mono", "Anuphan", sans-serif; font-size: clamp(10.5px, 1.4vmin, 12.5px); letter-spacing: 0.10em;',
        '  color: #64748b; min-height: 18px; position: relative; z-index: 2;',
        '}',
        /* Sleek Bilingual TH / EN Pill on Pearl Ceramic GO Opening Gate */
        '#pearlGateLangBar {',
        '  position: fixed; top: max(16px, env(safe-area-inset-top)); left: max(18px, env(safe-area-inset-left)); z-index: 96;',
        '  display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: 9999px;',
        '  background: rgba(255, 255, 255, 0.72); border: 1px solid rgba(148, 178, 208, 0.45);',
        '  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);',
        '  box-shadow: 0 8px 22px -10px rgba(15, 39, 72, 0.18);',
        '  transition: opacity 0.45s ease, transform 0.45s ease;',
        '}',
        'body:not(.pearl-gate-active) #pearlGateLangBar { opacity: 0; pointer-events: none; transform: translateY(-6px); }',
        '.pearl-lang-opt {',
        '  background: transparent; border: none; outline: none; border-radius: 9999px; cursor: pointer;',
        '  padding: 5px 12px; font-family: "JetBrains Mono", ui-monospace, sans-serif; font-size: 11px; font-weight: 600;',
        '  letter-spacing: 0.10em; color: #475569; transition: background 0.24s ease, color 0.24s ease, box-shadow 0.24s ease;',
        '}',
        '.pearl-lang-opt:hover { color: #0f172a; }',
        '.pearl-lang-opt.is-active {',
        '  background: linear-gradient(135deg, #0369a1 0%, #0ea5e9 55%, #14b8a6 100%);',
        '  color: #ffffff; box-shadow: 0 4px 12px -3px rgba(2, 132, 199, 0.45);',
        '}',
        /* Frameless ข้าม / SKIP button — dark slate on bright Pearl Gate, icy white over 3D scenes */
        '#btnFramelessSkip {',
        '  position: fixed; top: max(18px, env(safe-area-inset-top)); right: max(20px, env(safe-area-inset-right)); z-index: 96;',
        '  background: transparent; border: none; outline: none; padding: 8px 10px; cursor: pointer;',
        '  color: rgba(241, 248, 255, 0.82); font-size: 12.5px; font-weight: 500; letter-spacing: 0.14em;',
        '  text-transform: uppercase; text-shadow: 0 2px 12px rgba(2, 8, 22, 0.85);',
        '  transition: color 0.28s ease, opacity 0.35s ease, transform 0.2s ease;',
        '}',
        'body.pearl-gate-active #btnFramelessSkip {',
        '  color: rgba(30, 41, 59, 0.72); text-shadow: none;',
        '}',
        'body.pearl-gate-active #btnFramelessSkip:hover { color: #0f172a; transform: translateX(2px); }',
        '#btnFramelessSkip:hover { color: #ffffff; transform: translateX(2px); }',
        'body.cinema-active #btnFramelessSkip {',
        '  top: auto; right: auto; left: 50%; bottom: max(16px, env(safe-area-inset-bottom));',
        '  transform: translateX(-50%);',
        '}',
        'body.cinema-active #btnFramelessSkip:hover { transform: translateX(-50%) scale(1.04); }',
        'body.portals-open #btnFramelessSkip { opacity: 0; pointer-events: none; }',
        '#prologueSoundHint {',
        '  position: fixed; left: 50%; bottom: max(24px, env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 94;',
        '  background: transparent; border: none; outline: none; padding: 8px 14px; cursor: pointer;',
        '  color: rgba(240, 249, 255, 0.90); font-size: 12.5px; font-weight: 500; letter-spacing: 0.08em;',
        '  text-shadow: 0 2px 14px rgba(2, 10, 24, 0.92); opacity: 0; pointer-events: none;',
        '  transition: opacity 0.32s ease;',
        '}',
        '#prologueSoundHint.is-show { opacity: 1; pointer-events: auto; }'
      ].join('\n');
      document.head.appendChild(st);
    }

    // 2. Mount Pearl Ceramic First-Screen Gate with Light-Bar Charge -> GO Button
    if (!document.getElementById('pearlCeramicGate') && document.body && !window.__COERJ_PORTAL_SKIP_GATE) {
      const gate = document.createElement('div');
      gate.id = 'pearlCeramicGate';
      gate.innerHTML = `
        <div id="pearlGateLangBar" role="group" aria-label="Language / ภาษา">
          <button type="button" class="pearl-lang-opt ${state.lang === 'th' ? 'is-active' : ''}" data-pearl-lang="th">ไทย</button>
          <button type="button" class="pearl-lang-opt ${state.lang === 'en' ? 'is-active' : ''}" data-pearl-lang="en">EN</button>
        </div>
        <div id="pearlGateInner" class="pearl-gate-inner">
          <div id="pearlKicker" class="pearl-kicker">RAJAVITHI HOSPITAL COE • SINCE 1989</div>
          <h1 class="pearl-title">ORGAN CLOUD 2.0</h1>
          <p id="pearlSub" class="pearl-sub">ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี</p>
          <button id="pearlChargeBtn" type="button" disabled aria-label="Charging to GO">
            <span class="pearl-charge-clip"><span id="pearlChargeFill"></span></span>
            <span id="pearlChargeText">0%</span>
          </button>
          <div id="pearlChargeHint">กำลังชาร์จพลังงาน VALKYRIE X1 • เตรียมฉาก 3 มิติและระบบเสียง</div>
        </div>
      `;
      document.body.appendChild(gate);

      gate.querySelectorAll('[data-pearl-lang]').forEach((langBtn) => {
        langBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const nextLang = langBtn.getAttribute('data-pearl-lang') === 'en' ? 'en' : 'th';
          if (state.lang !== nextLang) {
            state.lang = nextLang;
            applyLanguageTexts();
            audio?.prewarmAllJourneyVoices?.();
          }
        });
      });

      const pBtn = gate.querySelector('#pearlChargeBtn');
      if (pBtn) {
        pBtn.addEventListener('click', () => beginContinuousJourneyFromPearlGate());
      }
      syncPearlGateLanguageUI();
      startPearlGateChargeLoop();
    }

    // 3. Mount frameless ข้าม / SKIP button
    if (!document.getElementById('btnFramelessSkip') && document.body) {
      const skipBtn = document.createElement('button');
      skipBtn.id = 'btnFramelessSkip';
      skipBtn.type = 'button';
      skipBtn.textContent = 'ข้าม / SKIP';
      skipBtn.setAttribute('aria-label', 'ข้ามไปยังหน้าพอร์ทัล / Skip to Portals');
      skipBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        skipDirectlyToPortals();
      });
      document.body.appendChild(skipBtn);
    }

    // 4. Mount fallback frameless prologue tap-to-unmute hint (stays hidden once GO unlocks audio)
    if (!document.getElementById('prologueSoundHint') && document.body) {
      const soundHint = document.createElement('button');
      soundHint.id = 'prologueSoundHint';
      soundHint.type = 'button';
      soundHint.textContent = '🔊 แตะเพื่อเปิดเสียงเล่าเรื่อง';
      soundHint.addEventListener('click', (ev) => {
        ev.stopPropagation();
        unlockAndStartPrologueNarration();
      });
      document.body.appendChild(soundHint);
    }
  } catch (err) {
    console.warn('[organ cloud 2.0] setupMinimalLaunchControls notice:', err);
  }
}

function syncPearlGateLanguageUI() {
  const isEn = state.lang === 'en';
  const kicker = document.getElementById('pearlKicker');
  if (kicker) {
    kicker.textContent = isEn
      ? 'RAJAVITHI HOSPITAL COE • SINCE 1989'
      : 'ศูนย์ความเป็นเลิศฯ โรงพยาบาลราชวิถี • ตั้งแต่ปี 1989';
  }
  const sub = document.getElementById('pearlSub');
  if (sub) {
    sub.textContent = isEn
      ? 'Center of Excellence in Organ Transplantation, Rajavithi Hospital'
      : 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี';
  }
  const skipBtn = document.getElementById('btnFramelessSkip');
  if (skipBtn) {
    skipBtn.textContent = isEn ? 'SKIP →' : 'ข้าม / SKIP';
  }
  const hint = document.getElementById('pearlChargeHint');
  if (hint) {
    hint.textContent = state.chargeReady
      ? (isEn
          ? 'TAP GO TO LAUNCH EXPERIENCE WITH FULL AUDIO'
          : 'แตะ GO เพื่อเปิดระบบเสียงและเริ่มการเดินทาง')
      : (isEn
          ? 'CHARGING VALKYRIE X1 • PREPARING IMAX AUDIO & 3D WORLD'
          : 'กำลังชาร์จพลังงาน VALKYRIE X1 • เตรียมฉาก 3 มิติและระบบเสียง');
  }
  document.querySelectorAll('[data-pearl-lang]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-pearl-lang') === state.lang);
  });
}

function showInlineBootError(title, detail, lang = 'th', techReason = '') {
  try {
    let host = document.getElementById('engineFatalNotice');
    if (!host) {
      host = document.createElement('div');
      host.id = 'engineFatalNotice';
      host.style.cssText =
        'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(4,10,24,0.88);backdrop-filter:blur(12px);';
      document.body.appendChild(host);
    }
    const isEn = lang === 'en';
    const safeReason = String(techReason || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    host.classList.remove('hidden');
    host.innerHTML = `
      <div class="engine-fatal-card space-y-4" style="max-width:520px;width:100%;padding:24px;border-radius:20px;background:rgba(10,20,40,0.92);border:1px solid rgba(125,211,252,0.28);color:#f8fafc;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="width:10px;height:10px;border-radius:9999px;background:#fbbf24;display:inline-block;"></span>
          <span style="font-family:monospace;font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#7dd3fc;">
            ORGAN CLOUD 2.0 • BOOT DIAGNOSTIC (${BUILD_TAG})
          </span>
        </div>
        <h2 style="font-size:20px;font-weight:600;margin:0;color:#ffffff;">${title}</h2>
        <p style="font-size:13px;color:#cbd5e1;line-height:1.6;margin:0;">${detail}</p>
        ${safeReason ? `<div style="font-family:monospace;font-size:11px;color:#fde68a;background:rgba(0,0,0,0.45);border:1px solid rgba(255,255,255,0.12);border-radius:10px;padding:10px 12px;word-break:break-word;">${safeReason}</div>` : ''}
        <div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.14);">
          <a href="./website.html?lang=${encodeURIComponent(lang)}" style="padding:8px 16px;border-radius:9999px;background:#ffffff;color:#0f172a;font-size:12px;font-weight:600;text-decoration:none;">
            ${isEn ? 'Open Main Website →' : 'เข้าสู่หน้า Website หลัก →'}
          </a>
          <button id="btnRetryInlineBoot" type="button" style="padding:8px 14px;border-radius:9999px;background:rgba(255,255,255,0.1);color:#f8fafc;border:1px solid rgba(255,255,255,0.2);font-size:12px;cursor:pointer;">
            ${isEn ? '↺ Reload' : '↺ โหลดใหม่'}
          </button>
        </div>
      </div>
    `;
    const rb = document.getElementById('btnRetryInlineBoot');
    if (rb) {
      rb.addEventListener('click', () => {
        const u = new URL(window.location.href);
        u.searchParams.set('_cb', String(Date.now()));
        window.location.replace(u.toString());
      });
    }
  } catch (_) {}
}

function setPrologueSoundHintVisible(visible) {
  const el = document.getElementById('prologueSoundHint');
  if (!el) return;
  el.textContent =
    state.lang === 'en' ? '🔊 Tap for Narration' : '🔊 แตะเพื่อเปิดเสียงเล่าเรื่อง';
  el.classList.toggle('is-show', Boolean(visible && state.phase === 'paper_prologue'));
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
    onBlocked: () => {
      state.prologueAutoplayBlocked = true;
      setPrologueSoundHintVisible(true);
    }
  });
}

function applyLanguageTexts() {
  const c = getCopy();
  const setT = (id, txt) => {
    const el = document.getElementById(id);
    if (el && txt !== undefined) el.textContent = txt;
  };

  document.documentElement.setAttribute('lang', state.lang);
  try {
    localStorage.setItem(ENGINE_CONFIG.STORAGE_LANG_KEY, state.lang);
  } catch (_) {}

  setT('chargeStateLabel', state.chargeReady ? 'GO →' : c.chargeState);
  setT('tapLaunchLabel', state.chargeReady ? c.chargeHintReady : c.chargeHintLoading);
  setT('ridgeHeroSub', c.ridgeHeroSub);
  setT('heartCaptionSub', c.heartCaptionSub);
  setT('btnForceVoiceChip', c.forceVoiceChip);
  setT('portalFooterShort', c.footerShort);
  setT('btnReplayFlight', c.replayFlight);
  setT('btnOpenIpModal', c.ipBtn);

  const jpBtn = document.getElementById('btnJumpPortals');
  if (jpBtn) {
    jpBtn.innerHTML = `<span class="hud-lbl-full">${c.jumpFull}</span><span class="hud-lbl-short">${c.jumpShort}</span>`;
  }

  syncPearlGateLanguageUI();
  syncAutoFlyBtn();
  syncAudioBtn();
  renderPortals2026();
}

// ============================================================================
// 3. SCENE 05 LIQUID-GLASS 3-PORTAL UI & OFFICIAL COPYRIGHT MODAL
// ============================================================================
function renderPortals2026() {
  const idxCol = document.getElementById('portalIndexCol');
  const cardBody = document.getElementById('liquidCardBody');
  if (!idxCol || !cardBody || !Array.isArray(PORTALS) || PORTALS.length === 0) return;

  const isEn = state.lang === 'en';
  const isRealHost = Boolean(window.__COERJ_IS_REAL_HOST);

  let idxHtml = '';
  for (let i = 0; i < PORTALS.length; i++) {
    const p = PORTALS[i];
    const act = i === state.activePortalIdx;
    idxHtml += `
      <button type="button" data-pidx="${i}" class="portal-index-btn ${act ? 'is-active' : ''}">
        <div class="min-w-0 w-full">
          <div class="font-mono-clean text-[9.5px] sm:text-[10px] tracking-[0.14em] opacity-75">${p.num}</div>
          <div class="font-imax text-xs sm:text-sm font-semibold truncate">${p.title}</div>
        </div>
        <span class="portal-idx-arrow text-xs opacity-75 shrink-0">${act ? '→' : '•'}</span>
      </button>
    `;
  }
  idxCol.innerHTML = idxHtml;

  idxCol.querySelectorAll('[data-pidx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectPortalCard(parseInt(btn.getAttribute('data-pidx'), 10) || 0);
    });
  });

  const cur = PORTALS[state.activePortalIdx] || PORTALS[0];
  const hiList = (isEn ? cur.highlightsEN : cur.highlightsTH) || [];
  const resolvedUrl = resolvePortalUrl(cur, state.lang);
  const targetAttr = isRealHost ? '' : ' target="_blank" rel="noopener noreferrer"';

  cardBody.innerHTML = `
    <div class="space-y-3 sm:space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="font-mono-clean text-[9.5px] sm:text-[10px] tracking-[0.16em] uppercase text-sky-300">${cur.tag}</span>
        <span class="font-mono-clean text-[10px] px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-slate-200">${cur.num} / 03</span>
      </div>
      <div>
        <h2 class="font-imax text-2xl sm:text-5xl font-semibold tracking-tight text-white m-0">${cur.title}</h2>
        <p class="text-[13px] sm:text-base font-medium text-sky-200/90 mt-1 mb-0">${isEn ? cur.subEN : cur.subTH}</p>
      </div>
      <p class="text-[11.5px] sm:text-sm text-slate-200/85 leading-relaxed m-0 max-w-xl">${isEn ? cur.descEN : cur.descTH}</p>
      <div class="flex flex-wrap gap-1.5 sm:gap-2">
        ${hiList
          .map(
            (h) =>
              `<span class="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-medium bg-white/10 border border-white/15 text-slate-100">✦ ${h}</span>`
          )
          .join('')}
      </div>
      <div class="pt-2 flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-t border-white/15">
        <a href="${resolvedUrl}"${targetAttr} class="portal-cta-btn">${isEn ? cur.ctaEN : cur.ctaTH}</a>
        <div class="flex items-center gap-1.5">
          <button id="btnCardPrev" type="button" class="hud-pill !px-3">←</button>
          <button id="btnCardNext" type="button" class="hud-pill !px-3">→</button>
        </div>
      </div>
    </div>
  `;

  const prevB = document.getElementById('btnCardPrev');
  const nextB = document.getElementById('btnCardNext');
  if (prevB) {
    prevB.addEventListener('click', () =>
      selectPortalCard((state.activePortalIdx + PORTALS.length - 1) % PORTALS.length)
    );
  }
  if (nextB) {
    nextB.addEventListener('click', () =>
      selectPortalCard((state.activePortalIdx + 1) % PORTALS.length)
    );
  }

  if (diamondPortal) {
    diamondPortal.setPortalAccent(cur);
  }
}

function selectPortalCard(idx) {
  if (!Array.isArray(PORTALS) || PORTALS.length === 0) return;
  state.activePortalIdx = Math.max(0, Math.min(PORTALS.length - 1, idx));
  state.kioskIdleSec = 0;
  renderPortals2026();
}

function openIpModal() {
  const modal = document.getElementById('portalIpModal');
  if (!modal) return;
  const c = getCopy();
  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="portal-ip-card space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div>
          <div class="font-mono-clean text-[10px] uppercase tracking-wider text-sky-300">
            INTELLECTUAL PROPERTY &amp; COPYRIGHT NOTICE
          </div>
          <h2 class="font-imax text-xl sm:text-2xl font-semibold m-0 mt-1 text-white">
            ${c.ipModalTitle}
          </h2>
        </div>
        <button id="btnCloseIp" type="button" class="hud-pill !px-2.5">✕</button>
      </div>
      <p class="text-xs sm:text-sm leading-relaxed m-0 text-slate-300">${c.ipModalBody}</p>
      <div class="text-right pt-1">
        <button id="btnOkIp" type="button" class="portal-cta-btn !min-h-[40px] !py-2 !px-5 text-xs">
          ${c.ipModalOk}
        </button>
      </div>
    </div>
  `;
  const closeModal = () => modal.classList.add('hidden');
  document.getElementById('btnCloseIp')?.addEventListener('click', closeModal);
  document.getElementById('btnOkIp')?.addEventListener('click', closeModal);
}

function triggerDroneTakeoff(withVoice = true, fromPrologueCut = false) {
  if (!fromPrologueCut && state.phase !== 'studio_idle') return;
  if (!state.chargeReady) {
    state.chargeProgress = 1.0;
    updateAmbientChargeUI(1.0);
  }

  state.phase = 'takeoff';
  state.takeoffClock = 0;
  state.takeoffDuration = ORBITAL_TAKEOFF_DURATION;
  state.kioskIdleSec = 0;
  state.pendingEverestWelcome = Boolean(withVoice);
  state.orbitalWelcomeStarted = false;
  state.everestBgmStarted = false;
  state.everestWelcomeStarted = false;

  if (camDirector && drone) {
    if (fromPrologueCut) {
      // Align Valkyrie cleanly inside Launch Bay 01 right behind the whiteout Match-Cut
      const initDockPose = camDirector.updateIdleFrame(clock ? clock.elapsedTime : 0);
      drone.updateIdlePose({
        dt: 0.016,
        t: clock ? clock.elapsedTime : 0,
        idlePose: initDockPose,
        chargeProgress: 1.0,
        camPos: engine ? engine.camera.position : null
      });
      camDirector.captureTakeoffStart(drone.droneRig.position, true);
    } else {
      camDirector.captureTakeoffStart(drone.droneRig.position, false);
    }
  }

  const tapZone = document.getElementById('droneTapZone');
  if (tapZone) tapZone.classList.add('is-done');

  // Play Orbital Cinema Score + Catapult/Plasma/Re-Entry SFX; defer original Keynote BGM
  // & Opening Welcome Voice until Valkyrie descends into the Everest mountains!
  if (withVoice && audio) {
    audio.playOrbitalLaunchSfxOnly();
  }
}

function enterHimalayanCinemaSeamless() {
  state.phase = 'cinema';
  state.autoFly = true;
  smoothCruiseSpeed = 0.023;
  document.body.classList.remove('prologue-active');
  setPrologueSoundHintVisible(false);
  paperPrologue?.hide();
  audio?.stopPrologueWindAudio?.();

  const initPose = camDirector.snapToCinemaStart(clock ? clock.elapsedTime : 0);
  drone.handoffToCinema(initPose.look);
  spaceWorld?.updateCinema();

  // Safety cue: ensure Everest Keynote BGM is active seamlessly upon entering Everest
  if (state.pendingEverestWelcome && !state.everestBgmStarted && state.audioOn && audio) {
    state.everestBgmStarted = true;
    audio.startEverestKeynoteBgm();
  }
  state.pendingEverestWelcome = false;

  const tapZone = document.getElementById('droneTapZone');
  if (tapZone) tapZone.classList.add('is-done');
  document.body.classList.add('cinema-active');

  syncAutoFlyBtn();
  syncTapVoiceHint();
}

function replayEverestFlight() {
  state.kioskIdleSec = 0;
  state.phase = 'cinema';
  state.autoFly = true;
  smoothCruiseSpeed = 0.023;
  const initPose = camDirector.snapToCinemaStart(clock ? clock.elapsedTime : 0);
  drone.handoffToCinema(initPose.look);
  spaceWorld?.updateCinema();
  document.body.classList.remove('portals-open');
  uiCache.portalsInteractive = false;
  syncAutoFlyBtn();
  syncTapVoiceHint();
}

function skipDirectlyToPortals() {
  state.kioskIdleSec = 0;
  state.cutMistFade = 0.0;
  state.pendingEverestWelcome = false;
  document.body.classList.remove('pearl-gate-active');
  document.body.classList.remove('prologue-active');
  const gate = document.getElementById('pearlCeramicGate');
  if (gate) gate.classList.add('is-gone');
  setPrologueSoundHintVisible(false);
  paperPrologue?.hide();
  audio?.stopAllAudio(false);

  // If clicked during initial GPU boot before scenes are ready, arm instant skip
  if (!camDirector || !drone) {
    window.__COERJ_PORTAL_SKIP_GATE = true;
    return;
  }

  if (state.phase !== 'cinema') {
    enterHimalayanCinemaSeamless();
  }
  camDirector.snapToPortals();
  spaceWorld?.updateCinema();

  const mistVeil = document.getElementById('whiteMistVeil');
  if (mistVeil) mistVeil.style.opacity = '0';
  const cutFlashEl = document.getElementById('cinemaCutFlash');
  if (cutFlashEl) cutFlashEl.style.opacity = '0';

  syncAutoFlyBtn();
  syncAudioBtn();
  syncTapVoiceHint();
  updateStoryUI(1.0, drone.getTelemetryState());
}

// ============================================================================
// 5. ORBITAL LAUNCH TELEMETRY & EVEREST STORY HUD UPDATERS
// ============================================================================
function updateOrbitalTelemetryUI(takeoffData) {
  if (!takeoffData) return;

  const stage = takeoffData.takeoffStage || 'dock_release';
  const tempC = Math.max(0, Math.round(takeoffData.plasmaTempC || 0));
  const aoaDeg = Math.max(0, Math.round(takeoffData.aoaDegrees || 0));
  const gLoad = Number(takeoffData.aeroLoadG || 1.0).toFixed(1);
  const plunge = Math.max(0, Math.min(1, takeoffData.plungeProgress || 0));

  let lensStr = '40MM CATAPULT • LAUNCH BAY 01';
  let altStr = 'ALT 408 KM • LEO ORBITAL DATA CENTER';

  if (stage === 'orbital_wide') {
    lensStr = `35MM IMAX WIDE • DE-ORBIT BURN • AOA +${aoaDeg}°`;
    altStr = `ALT ${Math.round(408 - plunge * 260)} KM • HIGH-AOA ATTITUDE`;
  } else if (stage === 'wing_hardmount') {
    lensStr = `45MM WING HARD-MOUNT • TPS ${tempC}°C`;
    altStr = `ALT ${Math.round(148 - plunge * 92)} KM • MACH 18 PLASMA SHEATH`;
  } else if (stage === 'telephoto_meteor') {
    lensStr = `135MM TELEPHOTO • METEOR WAKE • ${tempC}°C`;
    altStr = `ALT ${Math.round(62 - plunge * 38)} KM • HYPERSONIC DESCENT`;
  } else if (stage === 'aerobrake_flare') {
    lensStr = `35MM FLARE • AIRBRAKE DEPLOY • ${gLoad}G`;
    altStr = 'ALT 14.2 KM • SONIC TRANSITION • HIMALAYAS';
  } else if (stage === 'everest_entry') {
    lensStr = '40MM APPROACH • EVEREST NORTH CORRIDOR';
    altStr = 'ALT 7,450M • RONGBUK GLACIER';
  }

  if (lensStr !== uiCache.lens) {
    uiCache.lens = lensStr;
    const lEl = document.getElementById('lensReadout');
    if (lEl) lEl.textContent = lensStr;
  }
  if (altStr !== uiCache.alt) {
    uiCache.alt = altStr;
    const aEl = document.getElementById('altReadout');
    if (aEl) aEl.textContent = altStr;
  }
}

function updateStoryUI(p, droneTelemetry) {
  const capRidge = document.getElementById('captionRidgeHero');
  if (capRidge) {
    const rIn = Math.min(1.0, state.cinemaElapsed / 0.72);
    const rOut = p < 0.052 ? 1.0 : Math.max(0, 1.0 - (p - 0.052) / 0.032);
    const rOp = Math.max(0, Math.min(1, rIn * rOut));
    const rScale = 0.96 + rOp * 0.04 + Math.min(0.04, p * 0.32);
    capRidge.style.opacity = rOp.toFixed(3);
    capRidge.style.transform = `translateY(${((1 - rOp) * 14).toFixed(1)}px) scale(${rScale.toFixed(4)})`;
  }

  const capH = document.getElementById('captionHeart');
  if (capH) {
    const hOp =
      p > 0.72 && p < 0.88
        ? Math.min((p - 0.72) / 0.045, (0.88 - p) / 0.045, 1.0)
        : 0;
    capH.style.opacity = hOp.toFixed(3);
    capH.style.transform = `translateY(${((1 - hOp) * 16).toFixed(1)}px)`;
  }

  const po = document.getElementById('portalsOverlay');
  if (po) {
    const pOp = Math.max(0, Math.min(1, (p - 0.91) / 0.07));
    po.style.opacity = pOp.toFixed(3);
    po.style.transform = `scale(${(0.96 + pOp * 0.04).toFixed(4)})`;
    const interactive = pOp > 0.45;
    if (interactive !== uiCache.portalsInteractive) {
      uiCache.portalsInteractive = interactive;
      po.classList.toggle('is-interactive', interactive);
      document.body.classList.toggle('portals-open', interactive);
    }
  }

  const chIdx = p < 0.20 ? 0 : p < 0.43 ? 1 : p < 0.63 ? 2 : p < 0.90 ? 3 : 4;
  if (chIdx !== uiCache.chapter) {
    uiCache.chapter = chIdx;
    const dots = document.querySelectorAll('.chapter-dot-btn');
    for (let i = 0; i < dots.length; i++) {
      dots[i].classList.toggle('is-active', i === chIdx);
    }
  }

  const shot = state.activeShot;
  const lensStr = getLensReadout(shot, p);
  if (lensStr !== uiCache.lens) {
    uiCache.lens = lensStr;
    const lEl = document.getElementById('lensReadout');
    if (lEl) lEl.textContent = lensStr;
  }

  const altStr = getAltitudeReadout(p);
  if (altStr !== uiCache.alt) {
    uiCache.alt = altStr;
    const aEl = document.getElementById('altReadout');
    if (aEl) aEl.textContent = altStr;
  }

  const camChip = document.getElementById('camDirectorChip');
  const camBtn = document.getElementById('btnCamDirector');
  if (camChip && camBtn) {
    const showChip = state.phase === 'cinema' && p < 0.74;
    camChip.classList.toggle('is-visible', showChip);
    const shotLbl =
      shot === 'chase'
        ? 'CHASE'
        : shot === 'flyby'
          ? 'FLY-BY'
          : shot === 'fpv'
            ? 'FPV'
            : 'IMPACT';
    const chipTxt =
      state.camMode === 'auto' ? `🎬 AUTO • ${shotLbl}` : `🎥 LOCK • ${shotLbl}`;
    if (chipTxt !== uiCache.camChipText) {
      uiCache.camChipText = chipTxt;
      camBtn.textContent = chipTxt;
      camBtn.classList.toggle('is-active', state.camMode === 'auto');
    }
  }

  const fpvTargetOp =
    state.phase === 'cinema' && p < 0.72
      ? Math.max(0, Math.min(1, (state.fpvBlend - 0.25) / 0.45))
      : 0;
  const fpvEl = document.getElementById('fpvHudOverlay');
  if (fpvEl && Math.abs(fpvTargetOp - uiCache.fpvOpacity) > 0.004) {
    uiCache.fpvOpacity = fpvTargetOp;
    fpvEl.style.opacity = fpvTargetOp.toFixed(3);
  }

  const fpvHoriz = document.getElementById('fpvHorizonRig');
  if (fpvHoriz && fpvTargetOp > 0.02 && droneTelemetry) {
    fpvHoriz.style.transform = `rotate(${(droneTelemetry.bank * 46.0).toFixed(2)}deg) translateY(${((droneTelemetry.pitch - 0.14) * -90.0).toFixed(1)}px)`;
  }
}

// ============================================================================
// 5B. SELF-CONTAINED OPENING PROLOGUE: 3D ORIGAMI PAPER AIRPLANE & BLIZZARD
// ============================================================================
function createPaperPrologueController({
  scene,
  camera,
  dummyLookObj,
  glowTex,
  camSpline,
  getViewportAspect,
  getResponsiveFov,
  stateRef
}) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  const clamp01 = (x) => Math.max(0, Math.min(1, Number.isFinite(x) ? x : 0));
  const smoother01 = (x) => {
    const c = clamp01(x);
    return c * c * c * (c * (c * 6 - 15) + 10);
  };
  const hash2 = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  };
  const noise2 = (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3.0 - 2.0 * fx);
    const uy = fy * fy * (3.0 - 2.0 * fy);
    const a = hash2(ix, iy);
    const b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1);
    const d = hash2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy * (1.0 - ux) + (d - b) * ux * uy;
  };
  const fbm2 = (xIn, yIn, oct = 3) => {
    let x = xIn;
    let y = yIn;
    let v = 0;
    let amp = 0.55;
    for (let i = 0; i < oct; i++) {
      v += noise2(x, y) * amp;
      const nx = x * 1.9 - y * 0.7 + 3.1;
      const ny = x * 0.7 + y * 1.9 + 5.7;
      x = nx;
      y = ny;
      amp *= 0.45;
    }
    return v;
  };

  // 1. Crisp Cotton-Paper Fold Texture
  const paperCv = document.createElement('canvas');
  paperCv.width = 256;
  paperCv.height = 256;
  const pCtx = paperCv.getContext('2d');
  const pg = pCtx.createLinearGradient(0, 0, 256, 0);
  pg.addColorStop(0.0, '#edf3f9');
  pg.addColorStop(0.18, '#fdfcf8');
  pg.addColorStop(0.46, '#ffffff');
  pg.addColorStop(0.50, '#d5e1ee');
  pg.addColorStop(0.54, '#ffffff');
  pg.addColorStop(0.82, '#faf9f5');
  pg.addColorStop(1.0, '#e8eff6');
  pCtx.fillStyle = pg;
  pCtx.fillRect(0, 0, 256, 256);
  pCtx.strokeStyle = 'rgba(136, 164, 196, 0.40)';
  pCtx.lineWidth = 2;
  pCtx.beginPath();
  pCtx.moveTo(128, 0);
  pCtx.lineTo(128, 256);
  pCtx.stroke();
  const paperTex = new THREE.CanvasTexture(paperCv);
  paperTex.colorSpace = THREE.SRGBColorSpace;
  paperTex.needsUpdate = true;

  // 2. Fast 128×128 Edge-Safe FBM Blizzard Wisp Texture
  const wispSize = 128;
  const wispCv = document.createElement('canvas');
  wispCv.width = wispSize;
  wispCv.height = wispSize;
  const wCtx = wispCv.getContext('2d');
  const wImg = wCtx.createImageData(wispSize, wispSize);
  const wd = wImg.data;
  for (let py = 0; py < wispSize; py++) {
    const ny = (py / (wispSize - 1)) * 2.0 - 1.0;
    for (let px = 0; px < wispSize; px++) {
      const nx = (px / (wispSize - 1)) * 2.0 - 1.0;
      const rawR = Math.hypot(nx, ny);
      const et = clamp01((0.92 - rawR) / 0.44);
      const edgeSafe = et * et * (3.0 - 2.0 * et);
      const n = fbm2(nx * 2.8 + 2.3, ny * 2.2 - 1.4, 3);
      const radial = Math.max(0.0, 1.0 - Math.pow(Math.hypot(nx * 0.85, ny * 1.1), 1.45));
      const dens = clamp01(radial * (0.42 + n * 0.72) * edgeSafe);
      const idx = (py * wispSize + px) * 4;
      wd[idx] = 232;
      wd[idx + 1] = 242;
      wd[idx + 2] = 254;
      wd[idx + 3] = Math.round(dens * 212);
    }
  }
  wCtx.putImageData(wImg, 0, 0);
  const wispTex = new THREE.CanvasTexture(wispCv);
  wispTex.colorSpace = THREE.SRGBColorSpace;
  wispTex.needsUpdate = true;

  // 3. Root Group & 3D Origami Classic Dart Paper Airplane
  const root = new THREE.Group();
  root.visible = true;
  root.scale.setScalar(0.0001);
  scene.add(root);

  const paperRig = new THREE.Group();
  root.add(paperRig);

  // Luminous sunlit cotton-paper shading (prevents dark silhouette wings against snow!)
  const matPaperTop = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: paperTex,
    emissive: new THREE.Color(0x526a86),
    emissiveIntensity: 0.48,
    roughness: 0.46,
    metalness: 0.04,
    side: THREE.DoubleSide
  });
  const matPaperKeel = new THREE.MeshStandardMaterial({
    color: 0xeaf2fa,
    map: paperTex,
    emissive: new THREE.Color(0x3a4f6b),
    emissiveIntensity: 0.36,
    roughness: 0.60,
    metalness: 0.04,
    side: THREE.DoubleSide
  });

  // Subtle dedicated sunlight bounce so origami folds stay crisp white from every angle
  const paperSunFill = new THREE.PointLight(0xfff4e6, 0.95, 7.5, 1.8);
  paperSunFill.position.set(1.2, 1.8, 1.4);
  paperRig.add(paperSunFill);

  const makeTriGeo = (verts) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    const uvs = [];
    for (let i = 0; i < verts.length; i += 3) {
      uvs.push(clamp01(verts[i] * 0.75 + 0.5), clamp01((verts[i + 2] + 0.85) / 1.85));
    }
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.computeVertexNormals();
    return g;
  };

  const keelMesh = new THREE.Mesh(
    makeTriGeo([
      0.0, 0.0, 0.98,   0.0, -0.22, -0.78,   -0.05, 0.015, -0.84,
      0.0, 0.0, 0.98,   0.05, 0.015, -0.84,   0.0, -0.22, -0.78,
      0.0, 0.008, 0.94, -0.05, 0.015, -0.84,  0.05, 0.015, -0.84
    ]),
    matPaperKeel
  );
  keelMesh.castShadow = true;
  keelMesh.receiveShadow = true;
  paperRig.add(keelMesh);

  const wingPivots = [];
  [-1, 1].forEach((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.05, 0.015, 0.0);
    paperRig.add(pivot);

    const wVerts =
      side > 0
        ? [
            -0.05, -0.015, 0.98,   0.0, 0.0, -0.84,    0.58, 0.082, -0.86,
            -0.05, -0.010, 0.96,   0.0, 0.006, -0.82,  0.27, 0.044, -0.84,
             0.35,  0.048, 0.06,   0.58, 0.082, -0.86, 0.66, 0.142, -0.84
          ]
        : [
             0.05, -0.015, 0.98,  -0.58, 0.082, -0.86, 0.0, 0.0, -0.84,
             0.05, -0.010, 0.96,  -0.27, 0.044, -0.84, 0.0, 0.006, -0.82,
            -0.35,  0.048, 0.06,  -0.66, 0.142, -0.84,-0.58, 0.082, -0.86
          ];
    const wMesh = new THREE.Mesh(makeTriGeo(wVerts), matPaperTop);
    wMesh.castShadow = true;
    wMesh.receiveShadow = true;
    pivot.add(wMesh);
    wingPivots.push({ pivot, side });
  });

  // 4. Volumetric Blizzard Gust Clouds & Swirling Updraft Snow Particles
  const puffCount = isMobile ? 16 : 28;
  const blizzardPuffs = [];
  for (let b = 0; b < puffCount; b++) {
    const bMat = new THREE.SpriteMaterial({
      map: wispTex,
      color: b % 3 === 0 ? 0xdbeeff : 0xf4faff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    const sp = new THREE.Sprite(bMat);
    sp.renderOrder = 5;
    root.add(sp);
    blizzardPuffs.push({
      sprite: sp,
      mat: bMat,
      isVortex: b < 10,
      phase: b / puffCount,
      ox: (hash2(b, 1.9) - 0.5) * 32.0,
      oy: (hash2(b, 4.3) - 0.5) * 16.0,
      oz: (hash2(b, 7.7) - 0.5) * 26.0,
      speed: 0.55 + hash2(b, 3.1) * 0.65,
      size: 4.2 + hash2(b, 8.3) * 7.2,
      rotSeed: hash2(b, 5.2) * 6.28
    });
  }

  const gustCount = isMobile ? 96 : 180;
  const gustMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xf4faff,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const gustMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.24, 0.24), gustMat, gustCount);
  gustMesh.frustumCulled = false;
  gustMesh.renderOrder = 5;
  root.add(gustMesh);

  const gustSeeds = [];
  for (let i = 0; i < gustCount; i++) {
    gustSeeds.push({
      ox: (hash2(i, 2.1) - 0.5) * 40.0,
      oy: (hash2(i, 5.3) - 0.5) * 24.0,
      oz: (hash2(i, 8.7) - 0.5) * 38.0,
      spd: 6.5 + hash2(i, 3.9) * 8.5,
      sc: 0.55 + hash2(i, 6.4) * 1.15,
      ph: hash2(i, 9.1) * 6.28
    });
  }

  const tmpBase = new THREE.Vector3();
  const paperPos = new THREE.Vector3();
  const paperLook = new THREE.Vector3();
  const tmpPrev = new THREE.Vector3();
  const camGoal = new THREE.Vector3();
  const lookGoal = new THREE.Vector3();
  const camCur = new THREE.Vector3();
  const lookCur = new THREE.Vector3();
  const paperDummy = new THREE.Object3D();
  const gustDummy = new THREE.Object3D();
  const cFogBlizzard = new THREE.Color(0xbcd0e4);
  let smoothRoll = 0.0;
  let initialized = false;

  function evalPaperPos(uVal, portraitT, outVec) {
    // Allow smooth overshoot (uVal > 1.0) for look-ahead tangent so there is ZERO kink!
    const uC = Math.max(0.0, Math.min(1.06, Number.isFinite(uVal) ? uVal : 0.0));
    const uSpline = Math.min(0.999, 0.04 + uC * 0.23);
    const soarT = smoother01((Math.min(1.0, uC) - 0.50) / 0.45);
    if (camSpline && typeof camSpline.getPointAt === 'function') {
      camSpline.getPointAt(uSpline, tmpBase);
    } else {
      tmpBase.set(1.0 - uC * 1.4, 19.8 + uC * 9.5, 84.0 - uC * 54.0);
    }

    const calmSwayX = Math.sin(uC * Math.PI * 3.4) * (3.1 - portraitT * 0.9) * (1.0 - soarT * 0.62);
    const stormSpiralX = Math.sin(soarT * Math.PI * 2.1) * (3.2 + soarT * 2.3) * soarT;
    const calmBobY = Math.sin(uC * Math.PI * 5.6) * 0.55 * (1.0 - soarT * 0.8);
    const extraClimb = Math.max(0.0, uC - 1.0) * 62.0;
    const stormClimbY = Math.pow(soarT, 1.48) * 42.0 + extraClimb;

    outVec.set(
      tmpBase.x + calmSwayX + stormSpiralX,
      tmpBase.y + 1.65 + calmBobY + stormClimbY,
      tmpBase.z
    );
    return outVec;
  }

  function update(uIn, t, dt = 0.016) {
    const u = clamp01(uIn);
    const stepDt = Math.max(0.004, Math.min(0.04, dt || 0.016));
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    const blz = smoother01((u - 0.44) / 0.18);
    const soar = smoother01((u - 0.50) / 0.45);
    const stormWhiteout = smoother01((u - 0.85) / 0.12) * 0.96;

    root.scale.setScalar(1.0);
    evalPaperPos(u, portraitT, paperPos);
    evalPaperPos(u + 0.02, portraitT, paperLook);

    const latSlope = (paperLook.x - paperPos.x) / 0.02;
    const calmBank = Math.max(-0.52, Math.min(0.52, -latSlope * 0.036));
    const gustFlutter =
      blz * (Math.sin(t * 9.5) * 0.14 + Math.cos(t * 14.2) * 0.08 + soar * 0.40);
    const paperRoll = calmBank * (1.0 - soar * 0.35) + gustFlutter;
    const paperPitch = 0.04 + Math.sin(t * 2.4) * 0.03 * (1.0 - blz) + soar * 0.32;

    paperRig.position.copy(paperPos);
    paperDummy.position.copy(paperPos);
    paperDummy.lookAt(paperLook);
    paperDummy.rotateX(-paperPitch);
    paperDummy.rotateZ(paperRoll);
    paperRig.quaternion.copy(paperDummy.quaternion);

    for (let w = 0; w < wingPivots.length; w++) {
      const wp = wingPivots[w];
      const flutter = (0.012 + blz * 0.085) * Math.sin(t * (6.5 + blz * 18.0) + wp.side * 0.6);
      wp.pivot.rotation.z = wp.side * (0.04 + soar * 0.06 + flutter);
    }

    const sideSweep = Math.cos(u * Math.PI * 2.2) * (1.85 - portraitT * 0.55) * (1.0 - soar * 0.7);
    const trailBack = 4.6 + portraitT * 1.45 + soar * 5.8;
    const camElevOffset = 0.72 - soar * 5.8 + Math.sin(t * 0.9) * 0.12;

    camGoal.set(
      paperPos.x * (0.68 - soar * 0.30) + sideSweep + stateRef.smoothMouseX * 0.55,
      Math.max(19.2, paperPos.y + camElevOffset - stateRef.smoothMouseY * 0.28),
      paperPos.z + trailBack
    );
    lookGoal.set(
      paperPos.x * 0.88 + (paperLook.x - paperPos.x) * 1.2,
      paperPos.y + 0.12 + soar * 1.35,
      paperPos.z - 1.6 * (1.0 - soar * 0.6)
    );

    // Frame-rate independent exponential smoothing -> locked butter-smooth motion!
    if (!initialized || u <= 0.008) {
      initialized = true;
      camCur.copy(camGoal);
      lookCur.copy(lookGoal);
      smoothRoll = 0.0;
    } else {
      const camAlpha = 1.0 - Math.exp(-stepDt * 7.2);
      const lookAlpha = 1.0 - Math.exp(-stepDt * 9.5);
      const rollAlpha = 1.0 - Math.exp(-stepDt * 5.5);
      camCur.lerp(camGoal, camAlpha);
      lookCur.lerp(lookGoal, lookAlpha);
      smoothRoll += (-paperRoll * 0.06 - smoothRoll) * rollAlpha;
    }

    camera.position.copy(camCur);
    dummyLookObj.position.copy(camCur);
    dummyLookObj.lookAt(lookCur);
    if (Math.abs(smoothRoll) > 0.0005) {
      dummyLookObj.rotateZ(smoothRoll);
    }
    camera.quaternion.copy(dummyLookObj.quaternion);

    const targetFov = getResponsiveFov(38.0 + soar * 8.0);
    if (Math.abs(camera.fov - targetFov) > 0.02) {
      camera.fov += (targetFov - camera.fov) * (1.0 - Math.exp(-stepDt * 5.5));
      camera.updateProjectionMatrix();
    }

    if (blz > 0.002) {
      for (let b = 0; b < puffCount; b++) {
        const bp = blizzardPuffs[b];
        const life = (bp.phase + t * bp.speed * (0.75 + blz * 1.15)) % 1.0;
        const env = Math.sin(life * Math.PI);
        if (bp.isVortex) {
          const ang = life * 7.5 + b * 0.85 + t * 2.8;
          const rad = 1.5 + life * (3.6 + soar * 3.4);
          bp.sprite.position.set(
            paperPos.x + Math.cos(ang) * rad,
            paperPos.y - 2.2 + life * 9.2,
            paperPos.z + Math.sin(ang) * rad * 0.85
          );
          const sc = (2.4 + life * 4.5) * (0.75 + blz * 0.55);
          bp.sprite.scale.set(sc * 1.35, sc * 0.92, 1.0);
          bp.mat.rotation = bp.rotSeed + life * 2.8;
          bp.mat.opacity = Math.min(0.45, env * 0.40 * blz);
        } else {
          const gx = camCur.x + bp.ox + (0.5 - life) * 36.0;
          const gy = camCur.y + bp.oy - 4.0 + life * 16.0;
          const gz = camCur.z - 6.0 + bp.oz * 0.55;
          const distCam = Math.hypot(gx - camCur.x, gy - camCur.y, gz - camCur.z);
          const nearGuard = clamp01((distCam - 3.0) / 4.2);
          bp.sprite.position.set(gx, gy, gz);
          const sc = bp.size * (0.75 + life * 0.75);
          bp.sprite.scale.set(sc * 1.55, sc * 0.95, 1.0);
          bp.mat.rotation = bp.rotSeed - life * 1.4;
          bp.mat.opacity = Math.min(0.40, env * 0.34 * blz * nearGuard);
        }
      }

      gustMesh.scale.setScalar(1.0);
      gustMat.opacity = Math.min(0.86, blz * 0.82);
      for (let i = 0; i < gustCount; i++) {
        const gs = gustSeeds[i];
        const dx = (((gs.ox - t * gs.spd * 1.45) % 40.0) + 40.0) % 40.0 - 20.0;
        const dy = (((gs.oy + t * gs.spd * 1.15) % 24.0) + 24.0) % 24.0 - 12.0;
        const dz = (((gs.oz + t * gs.spd * 0.55) % 38.0) + 38.0) % 38.0 - 19.0;
        const dSq = dx * dx + dy * dy + dz * dz;
        const clear = dSq < 12.25 ? Math.max(0.001, Math.sqrt(dSq) / 3.5) : 1.0;
        gustDummy.position.set(camCur.x + dx, camCur.y + dy, camCur.z + dz);
        gustDummy.rotation.set(0, 0, t * 4.5 + gs.ph);
        gustDummy.scale.set(gs.sc * clear * (1.2 + blz * 1.6), gs.sc * clear * 0.65, 1.0);
        gustDummy.updateMatrix();
        gustMesh.setMatrixAt(i, gustDummy.matrix);
      }
      gustMesh.instanceMatrix.needsUpdate = true;
    } else {
      // Keep scale at 1.0 with 0 opacity so GPU pipeline stays warm with ZERO mid-soar hitch!
      gustMesh.scale.setScalar(1.0);
      gustMat.opacity = 0.0;
      for (let b = 0; b < puffCount; b++) {
        blizzardPuffs[b].sprite.scale.setScalar(0.0001);
        blizzardPuffs[b].mat.opacity = 0.0;
      }
    }

    return {
      paperPos,
      blizzardIntensity: blz,
      soarProgress: soar,
      stormWhiteout,
      cFogBlizzard
    };
  }

  function hide() {
    initialized = false;
    root.scale.setScalar(0.0001);
    gustMesh.scale.setScalar(0.0001);
    gustMat.opacity = 0.0;
    for (let b = 0; b < puffCount; b++) {
      blizzardPuffs[b].mat.opacity = 0.0;
    }
  }

  function dispose() {
    try {
      paperTex.dispose();
      wispTex.dispose();
      root.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    } catch (_) {}
  }

  return { update, hide, dispose };
}

// ============================================================================
// 6. MASTER 60–120 FPS WEBGPU ULTRA RENDER LOOP
// ============================================================================
function animateLoop() {
  rafId = requestAnimationFrame(animateLoop);
  if (!engine || !camDirector || !drone || !spaceWorld || !everest || !diamondPortal || !clock) {
    return;
  }

  try {
    const rawDt = Math.min(0.033, clock.getDelta());
    smoothDt += (rawDt - smoothDt) * 0.22;
    const dt = smoothDt;
    const t = clock.elapsedTime;

    state.fpsFrames += 1;
    state.fpsAccum += rawDt;
    if (state.fpsAccum >= 0.65) {
      state.fpsDisplay = Math.round(state.fpsFrames / state.fpsAccum);
      const fEl = document.getElementById('fpsReadout');
      if (fEl) fEl.textContent = `${state.fpsDisplay} FPS`;
      state.fpsFrames = 0;
      state.fpsAccum = 0;
    }

    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * Math.min(1, dt * 4.5);
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * Math.min(1, dt * 4.5);

    // ========================================================================
    // PHASE -1: PEARL CERAMIC OPENING GATE (CHARGE LIGHT BAR 0% -> 100% -> GO)
    //           Keeps GPU warm & ready while waiting for the mandatory GO tap
    // ========================================================================
    if (state.phase === 'pearl_gate') {
      if (window.__COERJ_KIOSK_MODE && state.chargeReady) {
        state.kioskIdleSec += dt;
        if (state.kioskIdleSec > 2.2) {
          beginContinuousJourneyFromPearlGate();
        }
      }
      return;
    }

    // ========================================================================
    // PHASE 0: OPENING PAPER AIRPLANE MOUNTAIN GLIDE -> BLIZZARD UPDRAFT
    //          -> SOARING INTO THE SKY -> AUTO CUT TO VALKYRIE ROLL & DESCENT
    // ========================================================================
    if (state.phase === 'paper_prologue') {
      const mistVeil0 = document.getElementById('whiteMistVeil');
      try {
        if (!paperPrologue) {
          throw new Error('Prologue controller unavailable');
        }
        state.prologueClock += dt;
        const uP = Math.min(1.0, state.prologueClock / state.prologueDuration);

        if (!state.chargeReady) {
          state.chargeProgress = Math.min(1.0, state.chargeProgress + dt * 0.42);
          updateAmbientChargeUI(state.chargeProgress);
        }

        const pData = paperPrologue.update(uP, t, dt);

        drone.droneRig.scale.setScalar(0.0001);
        spaceWorld.updateCinema();
        diamondPortal.updateIdle();

        everest.updateOrbitalReveal({
          t,
          cameraPos: engine.camera.position,
          reveal01: 1.0
        });

        audio?.updatePrologueWindAudio?.(pData.blizzardIntensity, true);

        if (pData.blizzardIntensity > 0.005) {
          if (engine.scene.background && engine.scene.background.isColor) {
            engine.scene.background.lerp(pData.cFogBlizzard, pData.blizzardIntensity * 0.85);
          }
          if (engine.scene.fog) {
            engine.scene.fog.color.lerp(pData.cFogBlizzard, pData.blizzardIntensity * 0.85);
            engine.scene.fog.density = 0.0031 + pData.blizzardIntensity * 0.0076;
          }
        }

        engine.updateActLighting({
          dronePos: pData.paperPos,
          sunsetStr: Math.max(0.15, 1.0 - pData.blizzardIntensity * 0.75),
          auroraEnv: 0.0,
          spaceMode: 0.0,
          reentryHeat: 0.0,
          darkFactor: 0.0
        });

        if (mistVeil0) {
          mistVeil0.style.opacity = pData.stormWhiteout.toFixed(3);
        }

        engine.renderFrame({
          darkFactor: 0.0,
          auroraEnv: 0.0,
          warmGrade: 1.0 - pData.blizzardIntensity * 0.85
        });

        if (uP >= 1.0) {
          // Wait gracefully for "...แห่งแรกของประเทศไทย" to finish cleanly before cutting to Valkyrie!
          const stillNarrating = Boolean(audio?.isPrologueVoicePlaying?.());
          if (stillNarrating && state.prologueWaitGrace < 3.6) {
            state.prologueWaitGrace += dt;
            return;
          }

          // Seamless uninterrupted Match-Cut: Paper Airplane -> Auto Valkyrie Orbital Launch!
          paperPrologue.hide();
          audio?.stopPrologueWindAudio?.();
          audio?.stopPrologueCinemaBed?.(0.55);
          setPrologueSoundHintVisible(false);
          document.body.classList.remove('prologue-active');
          state.cutMistFade = 0.94;
          triggerDroneTakeoff(true, true);
        }
        return;
      } catch (prologueErr) {
        console.warn('[organ cloud 2.0] Prologue fallback -> Auto Orbital Launch:', prologueErr);
        paperPrologue?.hide();
        audio?.stopPrologueWindAudio?.();
        audio?.stopPrologueCinemaBed?.(0.35);
        setPrologueSoundHintVisible(false);
        state.cutMistFade = 0.0;
        if (mistVeil0) mistVeil0.style.opacity = '0';
        document.body.classList.remove('prologue-active');
        triggerDroneTakeoff(true, true);
      }
    }

    // ========================================================================
    // PHASE A: ORBITAL SPACE DATA CENTER -> NASA RE-ENTRY -> AEROBRAKE FLARE
    // ========================================================================
    if (state.phase === 'studio_idle' || state.phase === 'takeoff') {
      const mistVeil = document.getElementById('whiteMistVeil');
      paperPrologue?.hide();
      diamondPortal.updateIdle();

      if (state.phase === 'studio_idle') {
        if (!state.chargeReady) {
          state.chargeProgress = Math.min(1.0, state.chargeProgress + dt * 0.42);
          updateAmbientChargeUI(state.chargeProgress);
        } else if (window.__COERJ_KIOSK_MODE) {
          state.kioskIdleSec += dt;
          if (state.kioskIdleSec > 2.5) triggerDroneTakeoff(false);
        }

        const idlePose = camDirector.updateIdleFrame(t);
        drone.updateIdlePose({
          dt,
          t,
          idlePose,
          chargeProgress: state.chargeProgress,
          camPos: engine.camera.position
        });
        spaceWorld.updateIdle({
          dt,
          t,
          cameraPos: engine.camera.position,
          chargeProgress: state.chargeProgress
        });
        everest.updateOrbitalReveal({
          t,
          cameraPos: engine.camera.position,
          reveal01: 0.0
        });
        engine.updateActLighting({
          dronePos: drone.droneRig.position,
          sunsetStr: 0.0,
          auroraEnv: 0.0,
          spaceMode: 1.0,
          reentryHeat: 0.0,
          darkFactor: 0.0
        });

        if (state.cutMistFade > 0.001) {
          state.cutMistFade = Math.max(0.0, state.cutMistFade - dt * 1.75);
        }
        if (mistVeil) mistVeil.style.opacity = state.cutMistFade.toFixed(3);
        engine.renderFrame({ darkFactor: 0.24, auroraEnv: 0.0, warmGrade: 0.08 });
        return;
      }

      // PHASE A2: LAUNCH -> WIDE EARTH -> HERO ARC -> LOW-G FLARE -> EVEREST
      state.takeoffClock += dt;
      const u = Math.min(1.0, state.takeoffClock / state.takeoffDuration);
      const takeoffData = camDirector.updateTakeoffFrame(u, t);

      drone.updateTakeoffPose({
        dt,
        t,
        takeoffData,
        camPos: engine.camera.position
      });

      spaceWorld.updateLaunch({
        dt,
        t,
        cameraPos: engine.camera.position,
        dronePos: drone.droneRig.position,
        droneQuat: drone.droneRig.quaternion,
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
        cameraPos: engine.camera.position,
        reveal01: takeoffData.everestReveal
      });

      const spaceLightWeight = Math.max(0.0, Math.min(1.0, takeoffData.spaceFade));
      engine.updateActLighting({
        dronePos: drone.droneRig.position,
        sunsetStr: takeoffData.everestReveal,
        auroraEnv: 0.0,
        spaceMode: spaceLightWeight,
        reentryHeat: takeoffData.reentryHeat,
        darkFactor: 0.0
      });

      updateOrbitalTelemetryUI(takeoffData);
      audio?.updateOrbitalLaunchAudio?.(takeoffData);

      // 1. Trigger 2027 Welcome + "สืบสานความเป็นที่ 1" right as Valkyrie performs its 360° barrel roll!
      if (state.pendingEverestWelcome && state.audioOn && audio) {
        if (
          !state.orbitalWelcomeStarted &&
          (takeoffData.takeoffStage === 'orbital_wide' || u >= 0.145)
        ) {
          state.orbitalWelcomeStarted = true;
          audio.startOrbital2027AndLegacyNarration();
        }
        // 2. Crossfade from Orbital Cinema Score into original 124 BPM Apple Keynote BGM over Mount Everest!
        if (!state.everestBgmStarted && u >= 0.84) {
          state.everestBgmStarted = true;
          audio.startEverestKeynoteBgm();
        }
      }

      if (mistVeil) {
        if (state.cutMistFade > 0.001) {
          state.cutMistFade = Math.max(0.0, state.cutMistFade - dt * 1.45);
        }
        const combinedMist = Math.max(takeoffData.mistOpacity, state.cutMistFade);
        mistVeil.style.opacity = combinedMist.toFixed(3);
      }
      engine.renderFrame({
        darkFactor: spaceLightWeight * 0.22,
        auroraEnv: 0.0,
        warmGrade: Math.max(takeoffData.everestReveal, takeoffData.reentryHeat * 0.65)
      });

      if (u >= 1.0) {
        enterHimalayanCinemaSeamless();
      }
      return;
    }

    // ========================================================================
    // PHASE B: EVEREST GLACIER -> AURORA -> DIAMOND HEART -> 05 PORTALS
    // ========================================================================
    state.cinemaElapsed += dt;
    spaceWorld.updateCinema();

    const mistVeilB = document.getElementById('whiteMistVeil');
    if (mistVeilB) {
      mistVeilB.style.opacity = Math.max(0, 0.10 * (1.0 - state.cinemaElapsed / 0.65)).toFixed(3);
    }

    if (state.autoFly && state.targetProgress < 0.998) {
      const ramp = 0.82 + 0.18 * Math.min(1.0, state.cinemaElapsed / 0.55);
      let targetSpeed = 0.024;
      if (state.progress < 0.165) targetSpeed = 0.023;
      else if (state.progress < 0.578) targetSpeed = 0.024;
      else if (state.progress < 0.680) targetSpeed = 0.022;
      else if (state.progress < 0.735) targetSpeed = 0.017;
      else if (state.progress < 0.865) targetSpeed = 0.021;
      else targetSpeed = 0.024;

      smoothCruiseSpeed += (targetSpeed - smoothCruiseSpeed) * Math.min(1, dt * 3.2);
      state.targetProgress = Math.min(1.0, state.targetProgress + dt * smoothCruiseSpeed * ramp);
    } else if (window.__COERJ_KIOSK_MODE && state.progress >= 0.99) {
      state.kioskIdleSec += dt;
      if (state.kioskIdleSec >= 60.0) {
        replayEverestFlight();
        return;
      }
    }

    const prevP = state.progress;
    state.midProgress += (state.targetProgress - state.midProgress) * (1 - Math.exp(-dt * 6.8));
    state.progress += (state.midProgress - state.progress) * (1 - Math.exp(-dt * 7.8));
    const instVel = Math.abs(state.progress - prevP) / Math.max(0.001, dt);
    state.scrollVel += (instVel - state.scrollVel) * Math.min(1, dt * 8.0);
    const p = Math.max(0, Math.min(1, state.progress));

    const camFrame = camDirector.updateCinemaFrame({
      dt,
      t,
      p,
      onHeartImpact: () => audio?.playHeartImpactSfx()
    });

    const cutFlashEl = document.getElementById('cinemaCutFlash');
    if (cutFlashEl) {
      cutFlashEl.style.opacity = (state.cutFlash * 0.55).toFixed(3);
    }

    const sunsetStr = 1.0 - Math.max(0, Math.min(1, (p - 0.14) / 0.11));
    const cobaltStr =
      Math.max(0, Math.min(1, (p - 0.16) / 0.09)) *
      (1.0 - Math.max(0, Math.min(1, (p - 0.40) / 0.10)));
    const darkFactor = Math.max(0, Math.min(1, (p - 0.56) / 0.13));
    const auroraIn = Math.max(0, Math.min(1, (p - 0.52) / 0.075));
    const auroraOut = 1.0 - Math.max(0, Math.min(1, (p - 0.715) / 0.085));
    const auroraEnv = auroraIn * auroraOut;

    everest.updateCinema({
      t,
      p,
      cameraPos: engine.camera.position,
      sunsetStr,
      cobaltStr,
      auroraEnv,
      darkFactor
    });

    drone.updateCinemaPose({
      dt,
      t,
      activeShot: camFrame.activeShot,
      showFlyingDrone: camFrame.showFlyingDrone,
      droneVisibleFactor: camFrame.droneVisibleFactor,
      droneWorldPos: camFrame.droneWorldPos,
      droneLookTarget: camFrame.droneLookTarget,
      droneScaleTarget: camFrame.droneScaleTarget,
      camPos: camFrame.camPos,
      scrollVel: state.scrollVel,
      auroraEnv,
      airbrakeDeploy: camFrame.airbrakeDeploy,
      snowWindIntensity: camFrame.snowWindIntensity
    });

    const droneTel = drone.getTelemetryState();
    engine.updateActLighting({
      dronePos: camFrame.showFlyingDrone ? droneTel.position : null,
      sunsetStr,
      auroraEnv,
      spaceMode: 0.0,
      reentryHeat: 0.0,
      darkFactor
    });

    audio?.updateDroneFlightAudio(
      p,
      state.scrollVel,
      camFrame.droneVisibleFactor > 0.05,
      camFrame.airbrakeDeploy,
      camFrame.snowWindIntensity
    );

    const portalCarry = Math.max(0, Math.min(1, (p - 0.805) / 0.175));
    const carryEase = portalCarry * portalCarry * (3 - 2 * portalCarry);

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
      safeDiamondZ: camDirector.getSafeDiamondZ(carryEase),
      aspect: engine.getViewportAspect()
    });

    updateStoryUI(p, droneTel);
    syncTapVoiceHint();
    engine.renderFrame({ darkFactor, auroraEnv, warmGrade: sunsetStr });
  } catch (err) {
    console.warn('[organ cloud 2.0] Render frame warning:', err);
  }
}

// ============================================================================
// 7. INPUT, TOUCH SWIPE, SCROLL & HUD CONTROLS BINDING
// ============================================================================
function forceWelcomeVoiceByTap() {
  state.kioskIdleSec = 0;
  if (state.phase === 'studio_idle') {
    triggerDroneTakeoff(true);
    return;
  }
  if (!state.voicePlaying && !state.bgmActive) {
    audio?.startKeynoteWelcomeExperience({ keepDrone: true });
  }
}

function bindEvents() {
  const tapZone = document.getElementById('droneTapZone');
  if (tapZone) {
    tapZone.addEventListener('click', () => triggerDroneTakeoff(true));
    tapZone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') triggerDroneTakeoff(true);
    });
  }

  const stageHost = document.getElementById('stageHost');
  if (stageHost) {
    stageHost.addEventListener('click', () => {
      state.kioskIdleSec = 0;
      if (state.phase === 'paper_prologue' && state.prologueAutoplayBlocked) {
        unlockAndStartPrologueNarration();
        return;
      }
      if (
        state.phase === 'cinema' &&
        !state.voicePlaying &&
        !state.bgmActive &&
        !uiCache.portalsInteractive
      ) {
        forceWelcomeVoiceByTap();
      }
    });
  }

  document.getElementById('btnForceVoiceChip')?.addEventListener('click', forceWelcomeVoiceByTap);

  window.addEventListener(
    'mousemove',
    (e) => {
      state.mouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      state.mouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;

      const card = document.getElementById('liquidCard2026');
      if (card && uiCache.portalsInteractive) {
        const r = card.getBoundingClientRect();
        const rx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const ry = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        card.style.setProperty('--gx', `${(((e.clientX - r.left) / Math.max(1, r.width)) * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(((e.clientY - r.top) / Math.max(1, r.height)) * 100).toFixed(1)}%`);
        card.style.transform = `rotateY(${(rx * 8).toFixed(2)}deg) rotateX(${(-ry * 6).toFixed(2)}deg)`;
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'wheel',
    (e) => {
      if (state.phase !== 'cinema') return;
      state.kioskIdleSec = 0;
      state.autoFly = false;
      syncAutoFlyBtn();
      state.targetProgress = Math.max(0, Math.min(1, state.targetProgress + e.deltaY * 0.00038));
    },
    { passive: true }
  );

  let tStartX = 0;
  let tStartY = 0;
  window.addEventListener(
    'touchstart',
    (e) => {
      state.kioskIdleSec = 0;
      if (!e.touches[0]) return;
      tStartX = e.touches[0].clientX;
      tStartY = e.touches[0].clientY;
    },
    { passive: true }
  );
  window.addEventListener(
    'touchmove',
    (e) => {
      if (state.phase !== 'cinema' || !e.touches[0]) return;
      const dy = tStartY - e.touches[0].clientY;
      if (Math.abs(dy) > 4 && !uiCache.portalsInteractive) {
        state.kioskIdleSec = 0;
        state.autoFly = false;
        syncAutoFlyBtn();
        state.targetProgress = Math.max(0, Math.min(1, state.targetProgress + dy * 0.00085));
        tStartY = e.touches[0].clientY;
      }
    },
    { passive: true }
  );
  window.addEventListener(
    'touchend',
    (e) => {
      if (!uiCache.portalsInteractive || !e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - tStartX;
      if (Math.abs(dx) > 48 && PORTALS.length > 0) {
        selectPortalCard((state.activePortalIdx + (dx < 0 ? 1 : PORTALS.length - 1)) % PORTALS.length);
      }
    },
    { passive: true }
  );

  const btnQuality = document.getElementById('btnQuality');
  if (btnQuality) {
    btnQuality.addEventListener('click', () => {
      if (!engine) return;
      const nextProfile = engine.applyQualityProfile(!state.ultra);
      btnQuality.classList.toggle('is-active', state.ultra);
      btnQuality.textContent = nextProfile.label;
      const c = getCopy();
      showToast(state.ultra ? c.qualityToasts.ultra : c.qualityToasts.high);
    });
  }

  document.getElementById('btnAutoFly')?.addEventListener('click', () => {
    state.kioskIdleSec = 0;
    if (state.progress >= 0.99) {
      replayEverestFlight();
      return;
    }
    state.autoFly = !state.autoFly;
    syncAutoFlyBtn();
  });

  document.getElementById('btnCamDirector')?.addEventListener('click', () => {
    if (!camDirector) return;
    state.kioskIdleSec = 0;
    const mode = camDirector.cycleCamMode();
    uiCache.camChipText = '';
    const c = getCopy();
    showToast((c.camToasts && c.camToasts[mode]) || '🎬 AUTO DIRECTOR');
  });

  const btnLetterbox = document.getElementById('btnLetterbox');
  if (btnLetterbox) {
    btnLetterbox.addEventListener('click', () => {
      state.letterbox = !state.letterbox;
      document.body.classList.toggle('letterbox-on', state.letterbox);
      btnLetterbox.classList.toggle('is-active', state.letterbox);
    });
  }

  document.getElementById('btnAudio')?.addEventListener('click', () => {
    state.kioskIdleSec = 0;
    if (state.audioOn || state.voicePlaying || state.bgmActive) {
      state.pendingEverestWelcome = false;
      audio?.stopAllAudio(false);
      showToast(getCopy().audioStoppedToast);
    } else {
      audio?.startKeynoteWelcomeExperience({ keepDrone: false });
    }
  });

  document.getElementById('btnLang')?.addEventListener('click', () => {
    state.kioskIdleSec = 0;
    state.lang = state.lang === 'th' ? 'en' : 'th';
    applyLanguageTexts();
    if (state.voicePlaying) {
      audio?.startKeynoteWelcomeExperience({ keepDrone: true });
    }
  });

  document.getElementById('btnJumpPortals')?.addEventListener('click', () => {
    state.kioskIdleSec = 0;
    if (state.phase !== 'cinema' && camDirector && drone) {
      enterHimalayanCinemaSeamless();
    }
    state.autoFly = false;
    syncAutoFlyBtn();
    state.targetProgress = 0.99;
  });

  document.getElementById('btnReplayFlight')?.addEventListener('click', replayEverestFlight);
  document.getElementById('btnOpenIpModal')?.addEventListener('click', openIpModal);

  document.querySelectorAll('.chapter-dot-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.kioskIdleSec = 0;
      if (state.phase !== 'cinema' && camDirector && drone) {
        enterHimalayanCinemaSeamless();
      }
      state.autoFly = false;
      syncAutoFlyBtn();
      state.targetProgress = parseFloat(btn.getAttribute('data-jump')) || 0;
    });
  });

  window.addEventListener(
    'resize',
    () => {
      if (!engine) return;
      engine.resize();
      const aspect = engine.getViewportAspect();
      everest?.syncResponsiveScale(aspect);
      diamondPortal?.syncResponsiveScale(aspect);
    },
    { passive: true }
  );

  window.addEventListener('beforeunload', () => {
    if (rafId) cancelAnimationFrame(rafId);
    paperPrologue?.dispose();
    audio?.dispose();
    drone?.dispose();
    spaceWorld?.dispose();
    everest?.dispose();
    diamondPortal?.dispose();
    engine?.dispose();
  });
}

// ============================================================================
// 8. TRIPLE-VIEWPOINT WEBGPU PIPELINE PRE-COMPILER (WITH MOBILE TIMEOUT GUARD)
// ============================================================================
async function precompileAllWebGPUPipelines(targetEngine) {
  if (!targetEngine || !targetEngine.renderer) return;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  if (isMobile) return;

  const { renderer, scene, camera } = targetEngine;
  const savedVisibility = [];
  const savedPos = camera.position.clone();
  const savedQuat = camera.quaternion.clone();

  try {
    scene.traverse((obj) => {
      savedVisibility.push([obj, obj.visible]);
      obj.visible = true;
    });

    if (typeof renderer.compileAsync === 'function') {
      await Promise.race([
        renderer.compileAsync(scene, camera),
        new Promise((resolve) => setTimeout(resolve, 2400))
      ]);
    }

    camera.position.set(0.0, 125.1, 256.5);
    camera.lookAt(0.0, 124.8, 240.0);
    camera.updateMatrixWorld();
    targetEngine.renderFrame({ darkFactor: 0.24, auroraEnv: 0.0, warmGrade: 0.08 });

    camera.position.set(1.2, 18.2, 92.0);
    camera.lookAt(0.0, 15.6, 54.0);
    camera.updateMatrixWorld();
    targetEngine.renderFrame({ darkFactor: 0.0, auroraEnv: 0.0, warmGrade: 1.0 });

    camera.position.set(0.0, 15.2, -130.0);
    camera.lookAt(0.0, 14.2, -148.0);
    camera.updateMatrixWorld();
    targetEngine.renderFrame({ darkFactor: 0.85, auroraEnv: 0.75, warmGrade: 0.0 });
  } catch (err) {
    console.warn('[organ cloud 2.0] WebGPU precompile notice:', err);
  } finally {
    camera.position.copy(savedPos);
    camera.quaternion.copy(savedQuat);
    camera.updateMatrixWorld();
    for (let i = 0; i < savedVisibility.length; i++) {
      savedVisibility[i][0].visible = savedVisibility[i][1];
    }
  }
}

// ============================================================================
// 9. ASYNC WEBGPU ULTRA BOOTSTRAP (FULL TRY/CATCH GUARD FROM LINE 1)
// ============================================================================
async function bootPortalEngine() {
  let bootStep = 'init:ui';
  let showBoundaryFn = showInlineBootError;

  try {
    const hostEl = document.getElementById('stageHost');

    if (window.__COERJ_KIOSK_MODE) {
      document.body.classList.add('kiosk-mode');
    }

    // Immediate UI setup: hides battery icon & mounts frameless ข้าม / SKIP button
    setupMinimalLaunchControls();

    bootStep = 'import:three/webgpu';
    THREE = await import('three/webgpu');

    bootStep = 'import:config.js';
    const configMod = await import(`./config.js${MODULE_CACHE_VER}`);
    ENGINE_CONFIG = configMod.ENGINE_CONFIG || ENGINE_CONFIG;
    PORTALS = configMod.PORTALS || PORTALS;
    UI_COPY = configMod.UI_COPY || UI_COPY;
    QUALITY_PROFILES = configMod.QUALITY_PROFILES || QUALITY_PROFILES;
    resolvePortalUrl = configMod.resolvePortalUrl || resolvePortalUrl;
    getLensReadout = configMod.getLensReadout || getLensReadout;
    getAltitudeReadout = configMod.getAltitudeReadout || getAltitudeReadout;

    if (typeof configMod.createInitialState === 'function') {
      Object.assign(state, configMod.createInitialState(), {
        phase: window.__COERJ_PORTAL_SKIP_GATE ? 'cinema' : 'pearl_gate',
        engineReady: false,
        prologueClock: 0.0,
        prologueDuration: PAPER_PROLOGUE_DURATION,
        prologueWaitGrace: 0.0,
        cutMistFade: 0.0,
        prologueVoiceStarted: false,
        prologueAutoplayBlocked: false,
        pendingEverestWelcome: false,
        orbitalWelcomeStarted: false,
        everestBgmStarted: false,
        everestWelcomeStarted: false
      });
    }

    applyLanguageTexts();
    bindEvents();

    bootStep = 'import:engine/renderer.js';
    const rendererMod = await import(`./engine/renderer.js${MODULE_CACHE_VER}`);
    if (typeof rendererMod.showEngineErrorBoundary === 'function') {
      showBoundaryFn = rendererMod.showEngineErrorBoundary;
    }

    bootStep = 'import:engine/cameraDirector.js';
    const camDirMod = await import(`./engine/cameraDirector.js${MODULE_CACHE_VER}`);
    if (typeof camDirMod.ORBITAL_TAKEOFF_DURATION === 'number') {
      ORBITAL_TAKEOFF_DURATION = camDirMod.ORBITAL_TAKEOFF_DURATION;
      state.takeoffDuration = ORBITAL_TAKEOFF_DURATION;
    }

    bootStep = 'import:world/spaceDataCenter.js';
    const spaceMod = await import(`./world/spaceDataCenter.js${MODULE_CACHE_VER}`);

    bootStep = 'import:world/droneAero.js';
    const droneMod = await import(`./world/droneAero.js${MODULE_CACHE_VER}`);

    bootStep = 'import:world/everestWorld.js';
    const everestMod = await import(`./world/everestWorld.js${MODULE_CACHE_VER}`);

    bootStep = 'import:world/diamondPortal.js';
    const diamondMod = await import(`./world/diamondPortal.js${MODULE_CACHE_VER}`);

    let audioMod = null;
    try {
      bootStep = 'import:audio/keynoteAudio.js';
      audioMod = await import(`./audio/keynoteAudio.js${MODULE_CACHE_VER}`);
    } catch (audioImportErr) {
      console.warn('[organ cloud 2.0] Non-fatal audio module import warning:', audioImportErr);
      audioMod = null;
    }

    bootStep = 'init:renderer';
    engine = await rendererMod.createWebGPUUltraEngine({ hostEl, state });

    bootStep = 'init:camDirector';
    camDirector = camDirMod.createCameraDirector({
      camera: engine.camera,
      dummyLookObj: engine.dummyLookObj,
      getViewportAspect: engine.getViewportAspect,
      getResponsiveFov: engine.getResponsiveFov,
      state
    });

    bootStep = 'init:drone';
    drone = droneMod.createAeroDrone({ scene: engine.scene });

    bootStep = 'init:spaceWorld';
    spaceWorld = spaceMod.createSpaceDataCenter({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });

    bootStep = 'init:everest';
    everest = everestMod.createEverestWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });

    bootStep = 'init:diamondPortal';
    diamondPortal = diamondMod.createDiamondAndPortalWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });

    bootStep = 'init:paperPrologue';
    paperPrologue = createPaperPrologueController({
      scene: engine.scene,
      camera: engine.camera,
      dummyLookObj: engine.dummyLookObj,
      glowTex: drone.glowTex,
      camSpline: camDirector.camSpline,
      getViewportAspect: engine.getViewportAspect,
      getResponsiveFov: engine.getResponsiveFov,
      stateRef: state
    });

    const aspect = engine.getViewportAspect();
    everest.syncResponsiveScale(aspect);
    diamondPortal.syncResponsiveScale(aspect);

    bootStep = 'init:precompile';
    await precompileAllWebGPUPipelines(engine);

    bootStep = 'init:audio';
    if (audioMod && typeof audioMod.createKeynoteAudioEngine === 'function') {
      try {
        audio = audioMod.createKeynoteAudioEngine({
          state,
          onStateChange: () => {
            syncAudioBtn();
            syncTapVoiceHint();
          }
        });
        audio.prewarmAllJourneyVoices?.();
        audio.prewarmWelcomeVoice?.();
      } catch (audioErr) {
        console.warn('[organ cloud 2.0] Non-fatal audio init warning:', audioErr);
        audio = null;
      }
    }

    bootStep = 'init:startLoop';
    clock = new THREE.Clock();
    state.engineReady = true;

    const btnQuality = document.getElementById('btnQuality');
    if (btnQuality) {
      btnQuality.textContent = QUALITY_PROFILES.ultra.label;
    }

    if (window.__COERJ_PORTAL_SKIP_GATE) {
      document.body.classList.remove('pearl-gate-active');
      document.body.classList.remove('prologue-active');
      const gateEl = document.getElementById('pearlCeramicGate');
      if (gateEl) gateEl.classList.add('is-gone');
      paperPrologue?.hide();
      enterHimalayanCinemaSeamless();
      camDirector.snapToPortals();
      syncAutoFlyBtn();
      updateStoryUI(1.0, drone.getTelemetryState());
    } else {
      // Allow Pearl Ceramic charge bar to complete cleanly to 100% -> GO
      updateAmbientChargeUI(state.chargeProgress);
    }

    animateLoop();
  } catch (err) {
    console.error(`[organ cloud 2.0] WebGPU Ultra boot failed at [${bootStep}]:`, err);
    const isEn = state.lang === 'en';
    const rawMsg = (err && (err.message || String(err))) || 'Unknown initialization error';
    const stackLine =
      err && err.stack
        ? String(err.stack)
            .split('\n')
            .slice(0, 3)
            .join(' | ')
        : '';
    const techReason = `[${BUILD_TAG} | ${bootStep}] ${rawMsg}${stackLine ? ' — ' + stackLine : ''}`;
    showBoundaryFn(
      isEn ? 'Unable to start 3D WebGPU Engine' : 'ไม่สามารถเริ่มเอนจิน 3 มิติ WebGPU ได้',
      isEn
        ? 'A module or graphics backend failed during startup. See the diagnostic line below or access Organ Cloud 2.0 directly.'
        : 'พบข้อผิดพลาดระหว่างโหลดโมดูลหรือเริ่มการ์ดจอ ดูชื่อไฟล์ที่บรรทัดสีเหลืองด้านล่าง หรือกดเข้าสู่หน้า Website หลักได้ทันทีค่ะ',
      state.lang,
      techReason
    );
  }
}

bootPortalEngine();
