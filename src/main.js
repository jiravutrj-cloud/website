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
const BUILD_TAG = 'BUILD 23:59';
const MODULE_CACHE_VER = '?v=20261224-2359';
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
  bootTargetProgress: 0.18,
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

    // Follow real boot milestones smoothly up to 96% (zero artificial 86% stall!),
    // then sweep briskly to 100% -> GO the instant engineReady flips true!
    const cap = state.engineReady ? 1.0 : Math.min(0.96, state.bootTargetProgress);
    const rate = state.engineReady ? 1.45 : 0.72;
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
// 8. NON-BLOCKING BACKGROUND WEBGPU PIPELINE WARMUP (ZERO 86% BOOT FREEZE!)
// ============================================================================
function scheduleBackgroundPipelineWarmup(targetEngine) {
  if (!targetEngine || !targetEngine.renderer) return;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;
  if (isMobile) return;

  const { renderer, scene, camera } = targetEngine;
  const runWarmup = async () => {
    // Only pre-warm while sitting peacefully on the Pearl Ceramic GO screen
    if (state.phase !== 'pearl_gate') return;

    const savedPos = camera.position.clone();
    const savedQuat = camera.quaternion.clone();
    try {
      // Warm up Mount Everest & Paper Prologue viewpoint first (needed immediately on GO tap)
      camera.position.set(1.2, 18.2, 92.0);
      camera.lookAt(0.0, 15.6, 54.0);
      camera.updateMatrixWorld();
      targetEngine.renderFrame({ darkFactor: 0.0, auroraEnv: 0.0, warmGrade: 1.0 });

      await new Promise((r) => setTimeout(r, 80));
      if (state.phase !== 'pearl_gate') return;

      // Warm up Orbital Data Center Launch Bay viewpoint while user sees the breathing GO button
      camera.position.set(0.0, 125.1, 256.5);
      camera.lookAt(0.0, 124.8, 240.0);
      camera.updateMatrixWorld();
      targetEngine.renderFrame({ darkFactor: 0.24, auroraEnv: 0.0, warmGrade: 0.08 });

      await new Promise((r) => setTimeout(r, 80));
      if (state.phase !== 'pearl_gate') return;

      // Warm up Diamond Heart & Aurora viewpoint quietly in background
      camera.position.set(0.0, 15.2, -130.0);
      camera.lookAt(0.0, 14.2, -148.0);
      camera.updateMatrixWorld();
      targetEngine.renderFrame({ darkFactor: 0.85, auroraEnv: 0.75, warmGrade: 0.0 });
    } catch (err) {
      console.warn('[organ cloud 2.0] Background WebGPU warmup notice:', err);
    } finally {
      if (state.phase === 'pearl_gate') {
        camera.position.copy(savedPos);
        camera.quaternion.copy(savedQuat);
        camera.updateMatrixWorld();
      }
    }
  };

  setTimeout(() => {
    runWarmup().catch(() => {});
  }, 160);
}

// ============================================================================
// 9. ASYNC WEBGPU ULTRA BOOTSTRAP (PARALLEL IMPORTS & ZERO-STALL SWEEP)
// ============================================================================
async function bootPortalEngine() {
  let bootStep = 'init:ui';
  let showBoundaryFn = showInlineBootError;
  const yieldFrame = () =>
    new Promise((resolve) =>
      typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame(() => resolve())
        : setTimeout(resolve, 16)
    );

  try {
    const hostEl = document.getElementById('stageHost');

    if (window.__COERJ_KIOSK_MODE) {
      document.body.classList.add('kiosk-mode');
    }

    // Immediate UI setup: mounts Pearl Ceramic Gate & frameless ข้าม / SKIP button
    setupMinimalLaunchControls();
    state.bootTargetProgress = 0.24;

    // Parallel Burst Import: downloads ALL modules concurrently instead of a 9-step waterfall!
    bootStep = 'import:parallel-modules';
    const [
      threeMod,
      configMod,
      rendererMod,
      camDirMod,
      spaceMod,
      droneMod,
      everestMod,
      diamondMod,
      audioMod
    ] = await Promise.all([
      import('three/webgpu'),
      import(`./config.js${MODULE_CACHE_VER}`),
      import(`./engine/renderer.js${MODULE_CACHE_VER}`),
      import(`./engine/cameraDirector.js${MODULE_CACHE_VER}`),
      import(`./world/spaceDataCenter.js${MODULE_CACHE_VER}`),
      import(`./world/droneAero.js${MODULE_CACHE_VER}`),
      import(`./world/everestWorld.js${MODULE_CACHE_VER}`),
      import(`./world/diamondPortal.js${MODULE_CACHE_VER}`),
      import(`./audio/keynoteAudio.js${MODULE_CACHE_VER}`).catch((audioImportErr) => {
        console.warn('[organ cloud 2.0] Non-fatal audio module import warning:', audioImportErr);
        return null;
      })
    ]);

    THREE = threeMod;
    state.bootTargetProgress = 0.44;
    await yieldFrame();

    ENGINE_CONFIG = configMod.ENGINE_CONFIG || ENGINE_CONFIG;
    PORTALS = configMod.PORTALS || PORTALS;
    UI_COPY = configMod.UI_COPY || UI_COPY;
    QUALITY_PROFILES = configMod.QUALITY_PROFILES || QUALITY_PROFILES;
    resolvePortalUrl = configMod.resolvePortalUrl || resolvePortalUrl;
    getLensReadout = configMod.getLensReadout || getLensReadout;
    getAltitudeReadout = configMod.getAltitudeReadout || getAltitudeReadout;

    if (typeof rendererMod.showEngineErrorBoundary === 'function') {
      showBoundaryFn = rendererMod.showEngineErrorBoundary;
    }
    if (typeof camDirMod.ORBITAL_TAKEOFF_DURATION === 'number') {
      ORBITAL_TAKEOFF_DURATION = camDirMod.ORBITAL_TAKEOFF_DURATION;
      state.takeoffDuration = ORBITAL_TAKEOFF_DURATION;
    }

    if (typeof configMod.createInitialState === 'function') {
      Object.assign(state, configMod.createInitialState(), {
        phase: window.__COERJ_PORTAL_SKIP_GATE ? 'cinema' : 'pearl_gate',
        engineReady: false,
        bootTargetProgress: 0.48,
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

    bootStep = 'init:renderer';
    engine = await rendererMod.createWebGPUUltraEngine({ hostEl, state });
    state.bootTargetProgress = 0.60;
    await yieldFrame();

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
    state.bootTargetProgress = 0.72;
    await yieldFrame();

    bootStep = 'init:spaceWorld';
    spaceWorld = spaceMod.createSpaceDataCenter({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });
    state.bootTargetProgress = 0.84;
    await yieldFrame();

    bootStep = 'init:everest';
    everest = everestMod.createEverestWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });
    state.bootTargetProgress = 0.92;
    await yieldFrame();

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
    state.bootTargetProgress = 1.0;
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
      // Sweep immediately to 100% -> GO & warm remaining GPU pipelines in background!
      updateAmbientChargeUI(state.chargeProgress);
      scheduleBackgroundPipelineWarmup(engine);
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
