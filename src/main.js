/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Module 10 of 10 — Master Orchestrator & 60 FPS Loop)
 * Purpose : Complete zero-deadlock parallel bootstrapper orchestrating:
 *             • Satin Pearl Ceramic Bilingual (TH/EN) Opening Gate + 0%->100%
 *               Luminous Charge Bar morphing into Breathing GO Button
 *             • 1989 Paper Airplane Prologue over Mount Everest + Himalayan
 *               Blizzard Updraft & Full 24kHz Narration + Poetic Piano Score
 *             • Seamless Match-Cut to IMAX Orbital Data Center (Launch Bay 01)
 *             • VALKYRIE X1 360° Barrel Roll + 2027 Welcome & Full Legacy AI
 *               Voice Queue + 3D Volumetric Re-Entry Fire + Sonic Boom Flare
 *             • Mount Everest Google Earth Level-B Flight -> Diamond Heart
 *               Core Collision -> 05 Spatial Portals Chamber
 * ============================================================================
 */

// ============================================================================
// 1. GLOBAL RUNTIME REFERENCES, SAFE DEFAULTS & BUILD CACHE VERSION
// ============================================================================
const BUILD_TAG = 'BUILD 07:10';
const MODULE_CACHE_VER = '?v=20261225-0710';
const PAPER_PROLOGUE_DURATION = 11.4;

// Synchronized Giant White IMAX Mountain-Flight Title Sequence
// Spaced with clean breathing gaps locked to the 5 camera rhythms over Mount Everest
const EVEREST_CAMERA_TITLES = [
  { text: 'ORGAN CLOUD 2.0', start: 0.012, end: 0.132, wide: true },   // Shot 1: Chase Entry over Rongbuk Ridge
  { text: 'WEBSITE',         start: 0.170, end: 0.275, wide: false },  // Shot 2A: Fly-By First Flank Sweep
  { text: 'ANATOMY',         start: 0.310, end: 0.410, wide: false },  // Shot 2B: Fly-By Second Flank Panorama
  { text: 'AI SKILL LAB',    start: 0.440, end: 0.545, wide: true },   // Shot 3: Everest North Face FPV Speed Run
  { text: 'PROGRAM',         start: 0.575, end: 0.680, wide: false }   // Shot 4: Summit Ridge -> Aurora Approach
];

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
let eventsBound = false;

const uiCache = {
  chapter: -1,
  lens: '',
  alt: '',
  camChipText: '',
  fpvOpacity: -1,
  portalsInteractive: false,
  mountainTitleIdx: -1,
  skipTopPx: -1,
  skipRightPx: -1
};

let ENGINE_CONFIG = { STORAGE_LANG_KEY: 'coerj_lang', KIOSK_RESET_SEC: 42 };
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
let resolvePortalUrl = (portal) => (portal && portal.url) || './website.html';
let getLensReadout = () => '40mm ANAMORPHIC';
let getAltitudeReadout = () => '8,848 M';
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
// 2. UI HELPERS, PEARL CERAMIC OPENING GATE, FRAMELESS SKIP & ERROR BOUNDARY
// ============================================================================
function getCopy() {
  return UI_COPY[state.lang] || UI_COPY.th || {};
}

function showToast(msg) {
  const el = document.getElementById('cinemaToast');
  if (!el) return;
  const txtEl = document.getElementById('cinemaToastText');
  if (txtEl) {
    txtEl.textContent = String(msg || '');
  } else {
    el.textContent = String(msg || '');
  }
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
  const hint = document.getElementById('flightVoiceChip') || document.getElementById('tapVoiceHint');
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
    const inCinema = document.body.classList.contains('cinema-active');
    skipBtn.textContent = inCinema ? 'SKIP →' : (isEn ? 'SKIP →' : 'ข้าม / SKIP');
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

function syncSkipButtonPosition() {
  const skipBtn = document.getElementById('btnFramelessSkip');
  if (!skipBtn) return;

  if (!document.body.classList.contains('cinema-active')) {
    if (uiCache.skipTopPx !== -1 || uiCache.skipRightPx !== -1) {
      uiCache.skipTopPx = -1;
      uiCache.skipRightPx = -1;
      skipBtn.style.removeProperty('top');
      skipBtn.style.removeProperty('right');
      skipBtn.style.removeProperty('left');
      skipBtn.style.removeProperty('bottom');
      skipBtn.style.removeProperty('transform');
    }
    return;
  }

  const langBtn = document.getElementById('btnLang');
  if (!langBtn) return;
  const r = langBtn.getBoundingClientRect();
  if (r.width > 0 && r.height > 0 && r.bottom > 8) {
    const vw = window.innerWidth || document.documentElement.clientWidth || 1024;
    const rightPx = Math.max(8, Math.round(vw - r.right));
    const topPx = Math.round(r.bottom + 8);
    if (uiCache.skipTopPx !== topPx || uiCache.skipRightPx !== rightPx) {
      uiCache.skipTopPx = topPx;
      uiCache.skipRightPx = rightPx;
      skipBtn.style.setProperty('top', `${topPx}px`, 'important');
      skipBtn.style.setProperty('right', `${rightPx}px`, 'important');
      skipBtn.style.setProperty('left', 'auto', 'important');
      skipBtn.style.setProperty('bottom', 'auto', 'important');
      skipBtn.style.setProperty('transform', 'none', 'important');
    }
  }
}

function updateAmbientChargeUI(progIn) {
  const prog = Math.max(0.0, Math.min(1.0, Number(progIn) || 0.0));
  const pct = Math.round(prog * 100);
  const c = getCopy();

  const readyNow = prog >= 0.999 && state.engineReady;
  if (readyNow && !state.chargeReady) {
    state.chargeReady = true;
  }

  const pearlInner = document.getElementById('pearlGateInner');
  const pearlBtn = document.getElementById('pearlChargeBtn');
  const pearlFill = document.getElementById('pearlChargeFill');
  const pearlLabel = document.getElementById('pearlChargeText');

  if (pearlFill) {
    pearlFill.style.width = `${pct}%`;
  }
  if (pearlInner) {
    pearlInner.classList.toggle('is-ready', state.chargeReady);
  }
  if (pearlBtn) {
    pearlBtn.classList.toggle('is-ready', state.chargeReady);
    pearlBtn.disabled = !state.chargeReady;
    pearlBtn.setAttribute(
      'aria-label',
      state.chargeReady ? 'GO — Start Experience' : `Charging ${pct}%`
    );
  }
  if (pearlLabel) {
    pearlLabel.textContent = state.chargeReady ? 'GO' : `${pct}%`;
  }

  syncPearlGateLanguageUI();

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

  // Pre-cache 2027 Orbital Welcome + full original VOICE_PACKS right away for zero-delay playback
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
        '#btnJumpPortals {',
        '  display: none !important;',
        '}',
        '#captionRidgeHero {',
        '  opacity: 0 !important; visibility: hidden !important; pointer-events: none !important;',
        '}',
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
        '  position: fixed !important; z-index: 98 !important;',
        '  top: calc(max(14px, env(safe-area-inset-top)) + 52px);',
        '  right: max(10px, env(safe-area-inset-right));',
        '  left: auto !important; bottom: auto !important; transform: none !important;',
        '  padding: 5px 12px; border-radius: 9999px;',
        '  background: rgba(15, 28, 48, 0.52);',
        '  border: 1px solid rgba(186, 230, 253, 0.30);',
        '  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);',
        '  font-size: 11.5px; letter-spacing: 0.12em;',
        '  box-shadow: 0 4px 14px -4px rgba(2, 10, 26, 0.48);',
        '}',
        'body.cinema-active #btnFramelessSkip:hover {',
        '  background: rgba(15, 28, 48, 0.78);',
        '  border-color: rgba(186, 230, 253, 0.56);',
        '}',
        'body.portals-open #btnFramelessSkip { opacity: 0; pointer-events: none; }',
        '#prologueSoundHint {',
        '  position: fixed; left: 50%; bottom: max(24px, env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 94;',
        '  background: transparent; border: none; outline: none; padding: 8px 14px; cursor: pointer;',
        '  color: rgba(240, 249, 255, 0.90); font-size: 12.5px; font-weight: 500; letter-spacing: 0.08em;',
        '  text-shadow: 0 2px 14px rgba(2, 10, 24, 0.92); opacity: 0; pointer-events: none;',
        '  transition: opacity 0.32s ease;',
        '}',
        '#prologueSoundHint.is-show { opacity: 1; pointer-events: auto; }',
        '#dynamicCutMistOverlay {',
        '  position: fixed; inset: 0; z-index: 84; pointer-events: none; opacity: 0;',
        '  background: radial-gradient(circle at 50% 45%, rgba(248, 252, 255, 0.98) 0%, rgba(214, 232, 248, 0.95) 65%, rgba(190, 218, 242, 0.96) 100%);',
        '}',
        '#dynamicImpactFlashOverlay {',
        '  position: fixed; inset: 0; z-index: 83; pointer-events: none; opacity: 0;',
        '  background: radial-gradient(circle at 50% 50%, rgba(224, 248, 255, 0.95) 0%, rgba(56, 189, 248, 0.45) 55%, rgba(15, 23, 42, 0) 100%);',
        '}',
        '#everestCinemaTitleLayer {',
        '  position: fixed !important; inset: 0 !important; z-index: 88 !important; pointer-events: none !important;',
        '  display: flex !important; align-items: flex-start; justify-content: center;',
        '  padding-top: clamp(78px, 16vh, 178px); padding-left: 4vw; padding-right: 4vw;',
        '  opacity: 0; visibility: hidden; will-change: opacity, transform;',
        '}',
        '#everestCinemaTitleText {',
        '  font-family: Montserrat, "SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif;',
        '  font-weight: 800; color: #ffffff !important; text-align: center; text-transform: uppercase;',
        '  line-height: 1.05; max-width: 94vw; user-select: none; will-change: transform, letter-spacing;',
        '  font-size: clamp(44px, 9.6vw, 142px); letter-spacing: 0.14em; padding-left: 0.14em;',
        '  text-shadow:',
        '    0 4px 28px rgba(4, 14, 34, 0.62),',
        '    0 12px 54px rgba(2, 10, 26, 0.46),',
        '    0 0 36px rgba(224, 244, 255, 0.36);',
        '}',
        '#everestCinemaTitleText.is-wide {',
        '  font-size: clamp(32px, 7.2vw, 118px); letter-spacing: 0.11em; padding-left: 0.11em;',
        '}',
        '@media (max-width: 640px) {',
        '  #everestCinemaTitleLayer { padding-top: clamp(106px, 18vh, 158px); }',
        '  #everestCinemaTitleText { font-size: clamp(38px, 11.2vw, 66px); letter-spacing: 0.09em; padding-left: 0.09em; }',
        '  #everestCinemaTitleText.is-wide { font-size: clamp(28px, 8.2vw, 52px); letter-spacing: 0.07em; padding-left: 0.07em; }',
        '}'
      ].join('\n');
      document.head.appendChild(st);
    }

    if (!document.getElementById('pearlCeramicGate') && document.body && !window.__COERJ_PORTAL_SKIP_GATE) {
      const gate = document.createElement('div');
      gate.id = 'pearlCeramicGate';
      gate.innerHTML = `
        <div id="pearlGateLangBar" role="group" aria-label="Language / ภาษา">
          <button type="button" class="pearl-lang-opt ${state.lang === 'th' ? 'is-active' : ''}" data-pearl-lang="th">ไทย</button>
          <button type="button" class="pearl-lang-opt ${state.lang === 'en' ? 'is-active' : ''}" data-pearl-lang="en">EN</button>
        </div>
        <div id="pearlGateInner" class="pearl-gate-inner">
          <div id="pearlKicker" class="pearl-kicker">ศูนย์ความเป็นเลิศฯ โรงพยาบาลราชวิถี • ตั้งแต่ปี 1989</div>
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

    if (!document.getElementById('dynamicCutMistOverlay') && document.body) {
      const mist = document.createElement('div');
      mist.id = 'dynamicCutMistOverlay';
      document.body.appendChild(mist);
    }

    if (!document.getElementById('dynamicImpactFlashOverlay') && document.body) {
      const flash = document.createElement('div');
      flash.id = 'dynamicImpactFlashOverlay';
      document.body.appendChild(flash);
    }

    if (!document.getElementById('everestCinemaTitleLayer') && document.body) {
      const titleLayer = document.createElement('div');
      titleLayer.id = 'everestCinemaTitleLayer';
      titleLayer.setAttribute('aria-hidden', 'true');
      titleLayer.innerHTML = '<div id="everestCinemaTitleText"></div>';
      document.body.appendChild(titleLayer);
    }
  } catch (err) {
    console.warn('[organ cloud 2.0] setupMinimalLaunchControls notice:', err);
  }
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

  const langBtn = document.getElementById('btnLang');
  if (langBtn) {
    langBtn.textContent = state.lang === 'en' ? 'TH / EN' : 'ไทย / EN';
  }

  const jpBtn = document.getElementById('btnJumpPortals');
  if (jpBtn) {
    jpBtn.innerHTML = `<span class="hud-lbl-full">${c.jumpFull}</span><span class="hud-lbl-short">${c.jumpShort}</span>`;
  }

  syncPearlGateLanguageUI();
  syncAutoFlyBtn();
  syncAudioBtn();
  renderPortals2026();
  requestAnimationFrame(syncSkipButtonPosition);
}

// ============================================================================
// 3. SPATIAL PORTALS DECK (05 PORTALS) & IP / COPYRIGHT MODAL
// ============================================================================
function pickPortalField(portal, key, fallback = '') {
  if (!portal) return fallback;
  const isEn = state.lang === 'en';
  const suffixed = isEn ? portal[`${key}En`] : portal[`${key}Th`];
  if (suffixed !== undefined && suffixed !== null && suffixed !== '') return String(suffixed);
  const val = portal[key];
  if (val && typeof val === 'object') {
    return String(val[state.lang] || val.th || val.en || fallback);
  }
  return val !== undefined && val !== null && val !== '' ? String(val) : fallback;
}

function selectPortalCard(idx) {
  if (!Array.isArray(PORTALS) || PORTALS.length === 0) return;
  const clamped = ((idx % PORTALS.length) + PORTALS.length) % PORTALS.length;
  state.activePortalIdx = clamped;
  const pSpec = PORTALS[clamped];
  diamondPortal?.setPortalAccent?.(pSpec);

  document.querySelectorAll('[data-portal-idx]').forEach((card) => {
    const cIdx = parseInt(card.getAttribute('data-portal-idx') || '-1', 10);
    card.classList.toggle('is-active', cIdx === clamped);
  });

  // Update Liquid-Glass Stage Card (#liquidCardBody in index.html)
  const stageBody = document.getElementById('liquidCardBody');
  const stageCard = document.getElementById('liquidCard2026');
  if (stageBody && pSpec) {
    const isEn = state.lang === 'en';
    const url = resolvePortalUrl(pSpec, state.lang);
    const num = pSpec.num || `0${clamped + 1}`;
    const badge = pickPortalField(pSpec, 'badge', pickPortalField(pSpec, 'tag', 'ORGAN CLOUD 2.0'));
    const title = pickPortalField(pSpec, 'title', pickPortalField(pSpec, 'name', `Portal ${clamped + 1}`));
    const desc = pickPortalField(pSpec, 'desc', pickPortalField(pSpec, 'sub', ''));
    const cta = pickPortalField(pSpec, 'cta', isEn ? 'Enter Platform →' : 'เข้าสู่แพลตฟอร์ม →');
    const accentHexStr =
      typeof pSpec.accentHex === 'number'
        ? `#${pSpec.accentHex.toString(16).padStart(6, '0')}`
        : pSpec.accentColor || '#38bdf8';

    if (stageCard) {
      stageCard.style.setProperty('--portal-accent', accentHexStr);
    }

    const targetAttr = pSpec.external || pSpec.target === '_blank'
      ? ' target="_blank" rel="noopener noreferrer"'
      : '';

    stageBody.innerHTML = `
      <div class="space-y-4">
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono-clean text-xs tracking-[0.22em] uppercase text-sky-300">${num} • ${badge}</span>
          <span class="w-2.5 h-2.5 rounded-full" style="background:${accentHexStr};box-shadow:0 0 14px ${accentHexStr};"></span>
        </div>
        <h3 class="font-imax text-2xl sm:text-3xl font-semibold tracking-[0.06em] text-white m-0">${title}</h3>
        ${desc ? `<p class="text-sm sm:text-base text-slate-200/85 leading-relaxed m-0">${desc}</p>` : ''}
        <div class="pt-2">
          <a href="${url}"${targetAttr} class="portal-cta-btn inline-flex items-center gap-2">
            <span>${cta}</span>
          </a>
        </div>
      </div>
    `;
  }
}

function renderPortals2026() {
  try {
    if (!Array.isArray(PORTALS) || PORTALS.length === 0) return;
    const indexCol = document.getElementById('portalIndexCol');
    const isEn = state.lang === 'en';

    // Primary index.html 2026 Liquid-Glass Index Column + Active Stage Card
    if (indexCol) {
      indexCol.innerHTML = '';
      PORTALS.forEach((portal, idx) => {
        const num = portal.num || `0${idx + 1}`;
        const badge = pickPortalField(portal, 'badge', pickPortalField(portal, 'tag', 'PORTAL'));
        const title = pickPortalField(portal, 'title', pickPortalField(portal, 'name', `Portal ${idx + 1}`));
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-portal-idx', String(idx));
        btn.className = `portal-index-item${idx === state.activePortalIdx ? ' is-active' : ''}`;
        btn.innerHTML = `
          <span class="font-mono-clean text-[10px] tracking-[0.18em] text-sky-300/90">${num} • ${badge}</span>
          <span class="block font-imax text-sm sm:text-base font-medium text-white mt-0.5">${title}</span>
        `;
        btn.addEventListener('click', () => selectPortalCard(idx));
        btn.addEventListener('mouseenter', () => selectPortalCard(idx));
        indexCol.appendChild(btn);
      });
      selectPortalCard(state.activePortalIdx);
      return;
    }

    // Fallback grid container support
    const host =
      document.getElementById('portalGrid') ||
      document.getElementById('portalCards') ||
      document.getElementById('portalDeck') ||
      document.getElementById('portalCardsHost');
    if (!host) return;

    host.innerHTML = '';
    PORTALS.forEach((portal, idx) => {
      const url = resolvePortalUrl(portal, state.lang);
      const num = portal.num || `0${idx + 1}`;
      const badge = pickPortalField(portal, 'badge', portal.tag || 'ORGAN CLOUD 2.0');
      const title = pickPortalField(portal, 'title', portal.name || `Portal ${idx + 1}`);
      const desc = pickPortalField(portal, 'desc', pickPortalField(portal, 'sub', ''));
      const cta = pickPortalField(portal, 'cta', isEn ? 'Enter Portal →' : 'เข้าสู่ระบบ →');
      const accentHexStr =
        typeof portal.accentHex === 'number'
          ? `#${portal.accentHex.toString(16).padStart(6, '0')}`
          : portal.accentColor || '#38bdf8';

      const card = document.createElement('a');
      card.href = url;
      if (portal.external || portal.target === '_blank') {
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
      }
      card.setAttribute('data-portal-idx', String(idx));
      card.className = `portal-card${idx === state.activePortalIdx ? ' is-active' : ''}`;
      card.style.setProperty('--portal-accent', accentHexStr);
      card.innerHTML = `
        <div class="portal-card-top">
          <span class="portal-card-num">${num}</span>
          <span class="portal-card-badge">${badge}</span>
        </div>
        <h3 class="portal-card-title">${title}</h3>
        ${desc ? `<p class="portal-card-desc">${desc}</p>` : ''}
        <div class="portal-card-foot">
          <span class="portal-cta-btn">${cta}</span>
        </div>
      `;

      card.addEventListener('mouseenter', () => selectPortalCard(idx));
      card.addEventListener('focus', () => selectPortalCard(idx));
      host.appendChild(card);
    });

    selectPortalCard(state.activePortalIdx);
  } catch (err) {
    console.warn('[organ cloud 2.0] renderPortals2026 notice:', err);
  }
}

function openIpModal() {
  const modal = document.getElementById('portalIpModal') || document.getElementById('ipModal');
  if (!modal) return;
  const c = getCopy();
  const titleTxt = c.ipModalTitle || 'ลิขสิทธิ์และทรัพย์สินทางปัญญา';
  const bodyTxt =
    c.ipModalBody ||
    '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ สงวนลิขสิทธิ์';
  const okTxt = c.ipModalOk || 'รับทราบ';

  if (modal.id === 'portalIpModal') {
    modal.style.cssText =
      'position:fixed;inset:0;z-index:120;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(4,10,24,0.78);backdrop-filter:blur(12px);';
    modal.innerHTML = `
      <div class="max-w-lg w-full rounded-2xl border border-white/20 bg-slate-950/90 p-6 text-slate-100 shadow-2xl space-y-4">
        <div class="font-mono-clean text-[10px] tracking-[0.2em] uppercase text-sky-300">ORGAN CLOUD 2.0 • COPYRIGHT &amp; IP</div>
        <h3 class="font-imax text-lg font-semibold text-white m-0">${titleTxt}</h3>
        <p class="text-xs sm:text-sm text-slate-300 leading-relaxed m-0">${bodyTxt}</p>
        <div class="flex justify-end pt-2 border-t border-white/15">
          <button id="btnCloseIpModalDynamic" type="button" class="hud-pill is-active !px-5">${okTxt}</button>
        </div>
      </div>
    `;
    modal.onclick = (ev) => {
      if (ev.target === modal) closeIpModal();
    };
    const closeBtn = modal.querySelector('#btnCloseIpModalDynamic');
    if (closeBtn) closeBtn.addEventListener('click', closeIpModal);
  } else {
    const titleEl = document.getElementById('ipModalTitle');
    const bodyEl = document.getElementById('ipModalBody');
    const okBtn = document.getElementById('btnCloseIpModal');
    if (titleEl) titleEl.textContent = titleTxt;
    if (bodyEl) bodyEl.textContent = bodyTxt;
    if (okBtn) okBtn.textContent = okTxt;
  }
  modal.classList.remove('hidden');
  modal.classList.add('is-open');
}

function closeIpModal() {
  const modal = document.getElementById('portalIpModal') || document.getElementById('ipModal');
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.classList.add('hidden');
  if (modal.id === 'portalIpModal') {
    modal.style.display = 'none';
  }
}

// ============================================================================
// 4. SCREEN TRANSITION MIST, IMPACT FLASH & CINEMA STORY HUD
// ============================================================================
function setScreenMistOpacity(op) {
  const val = Math.max(0.0, Math.min(1.0, Number(op) || 0.0));
  const str = val > 0.004 ? val.toFixed(3) : '0';
  const el =
    document.getElementById('whiteMistVeil') ||
    document.getElementById('cutMistOverlay') ||
    document.getElementById('dynamicCutMistOverlay');
  if (el) el.style.opacity = str;
}

function setImpactFlashOpacity(op) {
  const val = Math.max(0.0, Math.min(1.0, Number(op) || 0.0));
  const str = val > 0.004 ? val.toFixed(3) : '0';
  const el =
    document.getElementById('cinemaCutFlash') ||
    document.getElementById('impactFlashOverlay') ||
    document.getElementById('dynamicImpactFlashOverlay');
  if (el) el.style.opacity = str;
}

function renderPortals2026() {
  try {
    const host =
      document.getElementById('portalGrid') ||
      document.getElementById('portalCards') ||
      document.getElementById('portalDeck') ||
      document.getElementById('portalCardsHost');
    if (!host || !Array.isArray(PORTALS) || PORTALS.length === 0) return;

    const isEn = state.lang === 'en';
    host.innerHTML = '';

    PORTALS.forEach((portal, idx) => {
      const url = resolvePortalUrl(portal, state.lang);
      const num = portal.num || `0${idx + 1}`;
      const badge = pickPortalField(portal, 'badge', portal.tag || 'ORGAN CLOUD 2.0');
      const title = pickPortalField(portal, 'title', portal.name || `Portal ${idx + 1}`);
      const desc = pickPortalField(portal, 'desc', pickPortalField(portal, 'sub', ''));
      const cta = pickPortalField(portal, 'cta', isEn ? 'Enter Portal →' : 'เข้าสู่ระบบ →');
      const accentHexStr =
        typeof portal.accentHex === 'number'
          ? `#${portal.accentHex.toString(16).padStart(6, '0')}`
          : portal.accentColor || '#38bdf8';

      const card = document.createElement('a');
      card.href = url;
      if (portal.external || portal.target === '_blank') {
        card.target = '_blank';
        card.rel = 'noopener noreferrer';
      }
      card.setAttribute('data-portal-idx', String(idx));
      card.className = `portal-card${idx === state.activePortalIdx ? ' is-active' : ''}`;
      card.style.setProperty('--portal-accent', accentHexStr);
      card.innerHTML = `
        <div class="portal-card-top">
          <span class="portal-card-num">${num}</span>
          <span class="portal-card-badge">${badge}</span>
        </div>
        <h3 class="portal-card-title">${title}</h3>
        ${desc ? `<p class="portal-card-desc">${desc}</p>` : ''}
        <div class="portal-card-foot">
          <span class="portal-cta-btn">${cta}</span>
        </div>
      `;

      card.addEventListener('mouseenter', () => selectPortalCard(idx));
      card.addEventListener('focus', () => selectPortalCard(idx));
      host.appendChild(card);
    });

    selectPortalCard(state.activePortalIdx);
  } catch (err) {
    console.warn('[organ cloud 2.0] renderPortals2026 notice:', err);
  }
}

function openIpModal() {
  const modal = document.getElementById('ipModal');
  if (!modal) return;
  const c = getCopy();
  const titleEl = document.getElementById('ipModalTitle');
  const bodyEl = document.getElementById('ipModalBody');
  const okBtn = document.getElementById('btnCloseIpModal');
  if (titleEl) titleEl.textContent = c.ipModalTitle || 'Intellectual Property & Copyright';
  if (bodyEl) bodyEl.textContent = c.ipModalBody || '';
  if (okBtn) okBtn.textContent = c.ipModalOk || 'OK';
  modal.classList.remove('hidden');
  modal.classList.add('is-open');
}

function closeIpModal() {
  const modal = document.getElementById('ipModal');
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.classList.add('hidden');
}

// ============================================================================
// 4. SCREEN TRANSITION MIST, IMPACT FLASH & CINEMA STORY HUD
// ============================================================================
function setScreenMistOpacity(op) {
  const val = Math.max(0.0, Math.min(1.0, Number(op) || 0.0));
  const el = document.getElementById('cutMistOverlay') || document.getElementById('dynamicCutMistOverlay');
  if (el) {
    el.style.opacity = val > 0.004 ? val.toFixed(3) : '0';
  }
}

function setImpactFlashOpacity(op) {
  const val = Math.max(0.0, Math.min(1.0, Number(op) || 0.0));
  const el = document.getElementById('impactFlashOverlay') || document.getElementById('dynamicImpactFlashOverlay');
  if (el) {
    el.style.opacity = val > 0.004 ? val.toFixed(3) : '0';
  }
}

function updateEverestCameraTitles(pClamped) {
  const layer = document.getElementById('everestCinemaTitleLayer');
  const txtEl = document.getElementById('everestCinemaTitleText');
  if (!layer || !txtEl) return;

  if (state.phase !== 'cinema' || uiCache.portalsInteractive) {
    layer.style.opacity = '0';
    layer.style.visibility = 'hidden';
    return;
  }

  let activeIdx = -1;
  let localT = 0.0;
  for (let i = 0; i < EVEREST_CAMERA_TITLES.length; i++) {
    const item = EVEREST_CAMERA_TITLES[i];
    if (pClamped >= item.start && pClamped <= item.end) {
      activeIdx = i;
      localT = (pClamped - item.start) / Math.max(0.0001, item.end - item.start);
      break;
    }
  }

  if (activeIdx === -1) {
    layer.style.opacity = '0';
    layer.style.visibility = 'hidden';
    return;
  }

  const item = EVEREST_CAMERA_TITLES[activeIdx];
  if (uiCache.mountainTitleIdx !== activeIdx) {
    uiCache.mountainTitleIdx = activeIdx;
    txtEl.textContent = item.text;
    txtEl.classList.toggle('is-wide', Boolean(item.wide));
  }

  // Smooth cinematic IMAX title envelope (gentle attack -> crisp hold -> clean fade)
  const smooth = (t) => {
    const c = Math.max(0.0, Math.min(1.0, t));
    return c * c * (3.0 - 2.0 * c);
  };
  const fadeIn = smooth(localT / 0.18);
  const fadeOut = 1.0 - smooth((localT - 0.78) / 0.22);
  const opacity = fadeIn * fadeOut;

  // Subtle monumental optical drift & settle matched to forward aircraft glide
  const scale = 1.07 - localT * 0.09;
  const liftY = (1.0 - fadeIn) * 14.0 + (1.0 - fadeOut) * -10.0;

  const isShown = opacity > 0.004;
  layer.style.visibility = isShown ? 'visible' : 'hidden';
  layer.style.opacity = isShown ? opacity.toFixed(3) : '0';
  txtEl.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
}

function updateStoryUI(p, telem) {
  const pClamped = Math.max(0.0, Math.min(1.0, Number(p) || 0.0));

  const progressFill = document.getElementById('progressFill');
  if (progressFill) {
    progressFill.style.width = `${(pClamped * 100).toFixed(2)}%`;
  }

  let chapter = 1;
  if (pClamped < 0.24) chapter = 1;
  else if (pClamped < 0.44) chapter = 2;
  else if (pClamped < 0.62) chapter = 3;
  else if (pClamped < 0.84) chapter = 4;
  else chapter = 5;

  if (uiCache.chapter !== chapter) {
    uiCache.chapter = chapter;
    const chEl = document.getElementById('chapterReadout');
    if (chEl) {
      const labels = ['01 RIDGE', '02 PANORAMA', '03 EVEREST FPV', '04 HEART CORE', '05 PORTALS'];
      chEl.textContent = labels[chapter - 1] || '01 RIDGE';
    }
    document.querySelectorAll('.chapter-dot-btn').forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === chapter - 1);
    });
  }

  const lensStr = getLensReadout(pClamped, state.activeShot, telem);
  if (lensStr && uiCache.lens !== lensStr) {
    uiCache.lens = lensStr;
    const el = document.getElementById('lensReadout');
    if (el) el.textContent = lensStr;
  }

  const altStr = getAltitudeReadout(pClamped, telem);
  if (altStr && uiCache.alt !== altStr) {
    uiCache.alt = altStr;
    const el = document.getElementById('altReadout');
    if (el) el.textContent = altStr;
  }

  const camChip = document.getElementById('btnCamDirector') || document.getElementById('camModeChip');
  if (camChip) {
    const chipTxt = `🎬 ${state.camMode.toUpperCase()} • ${String(state.activeShot || 'chase').toUpperCase()}`;
    if (uiCache.camChipText !== chipTxt) {
      uiCache.camChipText = chipTxt;
      camChip.textContent = chipTxt;
    }
  }

  // Optical FPV HUD Reticle fade during Act 03 Everest FPV
  const fpvOp = state.activeShot === 'fpv' ? Math.max(0, Math.min(1, state.fpvBlend)) : 0;
  const reticle = document.getElementById('fpvHudOverlay') || document.getElementById('fpvReticle');
  if (reticle && Math.abs(uiCache.fpvOpacity - fpvOp) > 0.015) {
    uiCache.fpvOpacity = fpvOp;
    reticle.style.opacity = fpvOp.toFixed(3);
  }
  const fpvHorizon = document.getElementById('fpvHorizonRig');
  if (fpvHorizon && fpvOp > 0.02 && telem) {
    const bankDeg = ((telem.bank || 0) * 180) / Math.PI;
    fpvHorizon.style.transform = `rotate(${(-bankDeg * 0.6).toFixed(1)}deg)`;
  }

  // Keep legacy ridge hero caption tucked cleanly for the 5 giant white IMAX titles
  const ridgeCap = document.getElementById('captionRidgeHero') || document.getElementById('ridgeHeroCaption');
  if (ridgeCap) {
    ridgeCap.classList.remove('is-show');
  }

  // Giant White IMAX Camera-Synced Mountain Flight Titles
  updateEverestCameraTitles(pClamped);
  if (state.phase === 'cinema' && (state.cinemaElapsed < 2.8 || uiCache.skipTopPx < 0)) {
    syncSkipButtonPosition();
  }

  const heartCap = document.getElementById('captionHeart') || document.getElementById('heartHeroCaption');
  if (heartCap) {
    const showHeart = state.phase === 'cinema' && pClamped > 0.695 && pClamped < 0.875;
    heartCap.classList.toggle('is-show', showHeart);
  }

  // 05 Spatial Portals Overlay Reveal (matches #portalsOverlay in index.html)
  const portalsOpen = state.phase === 'cinema' && pClamped >= 0.895;
  if (uiCache.portalsInteractive !== portalsOpen) {
    uiCache.portalsInteractive = portalsOpen;
    document.body.classList.toggle('portals-open', portalsOpen);
    const portalOverlay =
      document.getElementById('portalsOverlay') || document.getElementById('portalOverlay');
    if (portalOverlay) {
      portalOverlay.classList.toggle('is-open', portalsOpen);
      portalOverlay.classList.toggle('is-show', portalsOpen);
      portalOverlay.setAttribute('aria-hidden', portalsOpen ? 'false' : 'true');
    }
    syncTapVoiceHint();
  }
}

// ============================================================================
// 5. PAPER AIRPLANE PROLOGUE CONTROLLER & SEAMLESS PHASE TRANSITIONS
// ============================================================================
function createPaperPrologueController({ stateRef }) {
  return {
    update(dt, t) {
      const u = Math.max(0.0, Math.min(1.0, stateRef.prologueClock / Math.max(1.0, stateRef.prologueDuration)));

      // Hide space world, diamond core & Valkyrie cleanly while 1989 Paper Airplane glides
      spaceWorld?.updateCinema?.();
      diamondPortal?.updateIdle?.();
      if (drone && drone.droneRig) {
        drone.droneRig.scale.setScalar(0.0001);
      }

      const prologueData = camDirector.updatePaperPrologueFrame(u, t);
      everest.updatePaperPrologue({
        dt,
        t,
        prologueData,
        cameraPos: prologueData.camPos
      });

      // Keep sun shadow frustum & crisp Himalayan light centered on the origami paper airplane
      engine.updateActLighting({
        dronePos: prologueData.paperPos,
        sunsetStr: 1.0 - prologueData.blizzardIntensity * 0.55,
        auroraEnv: 0.0,
        spaceMode: 0.0,
        reentryHeat: 0.0,
        darkFactor: 0.0
      });

      audio?.updatePrologueWindAudio?.(prologueData.blizzardIntensity, true);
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
    }
  };
}

function enterOrbitalLaunchFromPrologue() {
  if (state.phase === 'orbital_takeoff' || state.phase === 'cinema') return;

  // Cleanly close Paper Airplane Prologue & crossfade into IMAX Launch Bay 01
  audio?.stopPrologueWindAudio?.();
  audio?.stopPrologueCinemaBed?.(0.55);
  setPrologueSoundHintVisible(false);

  document.body.classList.remove('pearl-gate-active');
  document.body.classList.remove('prologue-active');
  document.body.classList.add('launch-active');

  state.phase = 'orbital_takeoff';
  state.takeoffClock = 0.0;
  state.takeoffDuration = ORBITAL_TAKEOFF_DURATION;
  state.cutMistFade = 0.94;
  state.orbitalWelcomeStarted = false;
  state.everestBgmStarted = false;
  state.everestWelcomeStarted = false;
  state.pendingEverestWelcome = true;

  camDirector.captureTakeoffStart(null, true);

  // Immediately fire Catapult + Twin 2D Plasma Jet + Epic IMAX Orbital Cinema Score!
  if (state.audioOn) {
    audio?.playOrbitalLaunchSfxOnly?.();
  }
}

function enterHimalayanCinemaSeamless() {
  document.body.classList.remove('pearl-gate-active');
  document.body.classList.remove('prologue-active');
  document.body.classList.remove('launch-active');
  document.body.classList.add('cinema-active');

  state.phase = 'cinema';
  state.autoFly = true;
  state.kioskIdleSec = 0.0;
  setScreenMistOpacity(0.0);

  const initialHero = camDirector.snapToCinemaStart(clock ? clock.getElapsedTime() : 0.0);
  drone?.handoffToCinema?.(initialHero && initialHero.look);

  // Ensure Apple Keynote BGM is active upon reaching Mount Everest
  if (state.audioOn && !state.everestBgmStarted) {
    state.everestBgmStarted = true;
    audio?.startEverestKeynoteBgm?.();
  }

  // Safety net: if 2027 + Legacy voice queue did not trigger in orbit, start Everest Welcome now
  if (state.audioOn && !state.orbitalWelcomeStarted && !state.everestWelcomeStarted) {
    state.everestWelcomeStarted = true;
    audio?.startEverestWelcomeNarration?.();
  }

  syncAutoFlyBtn();
  syncAudioBtn();
  syncTapVoiceHint();
  syncPearlGateLanguageUI();
  uiCache.skipTopPx = -1;
  uiCache.skipRightPx = -1;
  syncSkipButtonPosition();
  requestAnimationFrame(syncSkipButtonPosition);
  setTimeout(syncSkipButtonPosition, 180);
  setTimeout(syncSkipButtonPosition, 540);
}

function skipDirectlyToPortals() {
  audio?.stopPrologueWindAudio?.();
  audio?.stopPrologueCinemaBed?.(0.25);
  audio?.stopOrbitalCinemaScore?.(0.25);
  audio?.stopDroneRotorSfx?.();
  setPrologueSoundHintVisible(false);
  setScreenMistOpacity(0.0);
  setImpactFlashOpacity(0.0);
  const titleLayer = document.getElementById('everestCinemaTitleLayer');
  if (titleLayer) titleLayer.style.opacity = '0';

  const gate = document.getElementById('pearlCeramicGate');
  if (gate) gate.classList.add('is-gone');

  document.body.classList.remove('pearl-gate-active');
  document.body.classList.remove('prologue-active');
  document.body.classList.remove('launch-active');
  document.body.classList.add('cinema-active');

  state.phase = 'cinema';
  if (camDirector) {
    camDirector.snapToPortals();
  }
  spaceWorld?.updateCinema?.();
  syncAutoFlyBtn();
  updateStoryUI(1.0, drone ? drone.getTelemetryState() : null);
}

function replayFullFlight() {
  audio?.stopAllAudio?.(false);
  state.audioOn = true;
  audio?.unlockAllAudioOnGesture?.();
  audio?.startPrologueCinemaBed?.();

  const gate = document.getElementById('pearlCeramicGate');
  if (gate) gate.classList.add('is-gone');

  document.body.classList.remove('pearl-gate-active');
  document.body.classList.remove('cinema-active');
  document.body.classList.remove('launch-active');
  document.body.classList.remove('portals-open');
  document.body.classList.add('prologue-active');
  syncPearlGateLanguageUI();
  syncSkipButtonPosition();

  const portalOverlay =
    document.getElementById('portalsOverlay') || document.getElementById('portalOverlay');
  if (portalOverlay) {
    portalOverlay.classList.remove('is-open', 'is-show');
    portalOverlay.setAttribute('aria-hidden', 'true');
  }
  uiCache.portalsInteractive = false;

  state.phase = 'paper_prologue';
  state.prologueClock = 0.0;
  state.prologueWaitGrace = 0.0;
  state.takeoffClock = 0.0;
  state.progress = 0.0;
  state.midProgress = 0.0;
  state.targetProgress = 0.0;
  state.autoFly = true;
  state.orbitalWelcomeStarted = false;
  state.everestBgmStarted = false;
  state.everestWelcomeStarted = false;
  state.impactTriggered = false;
  state.impactPulse = 0.0;
  state.impactShock = 0.0;
  state.cutFlash = 0.0;
  setScreenMistOpacity(0.0);
  setImpactFlashOpacity(0.0);
  const titleLayer = document.getElementById('everestCinemaTitleLayer');
  if (titleLayer) titleLayer.style.opacity = '0';
  uiCache.mountainTitleIdx = -1;

  audio?.playPrologueNarration?.({ fromGesture: true });
  syncAutoFlyBtn();
  syncAudioBtn();
}

// ============================================================================
// 6. INTERACTIVE EVENTS, SCRUBBING, KEYBOARD SHORTCUTS & RESPONSIVE RESIZE
// ============================================================================
function bindEvents() {
  if (eventsBound) return;
  eventsBound = true;

  // Mouse & Touch Parallax
  window.addEventListener(
    'pointermove',
    (ev) => {
      const w = Math.max(1, window.innerWidth || 1024);
      const h = Math.max(1, window.innerHeight || 768);
      state.mouseX = (ev.clientX / w - 0.5) * 2.0;
      state.mouseY = (ev.clientY / h - 0.5) * 2.0;
      state.kioskIdleSec = 0.0;
    },
    { passive: true }
  );

  // Wheel Scrubbing during Everest Cinema
  window.addEventListener(
    'wheel',
    (ev) => {
      if (state.phase !== 'cinema') return;
      state.kioskIdleSec = 0.0;
      const delta = ev.deltaY * 0.00018;
      if (Math.abs(delta) > 0.0001) {
        state.autoFly = false;
        state.targetProgress = Math.max(0.0, Math.min(1.0, state.targetProgress + delta));
        syncAutoFlyBtn();
      }
    },
    { passive: true }
  );

  // Touch Swipe Scrubbing during Everest Cinema
  let lastTouchY = null;
  window.addEventListener(
    'touchstart',
    (ev) => {
      state.kioskIdleSec = 0.0;
      if (ev.touches && ev.touches.length === 1) {
        lastTouchY = ev.touches[0].clientY;
      }
    },
    { passive: true }
  );
  window.addEventListener(
    'touchmove',
    (ev) => {
      if (state.phase !== 'cinema' || lastTouchY === null || !ev.touches || ev.touches.length !== 1) return;
      const curY = ev.touches[0].clientY;
      const dy = lastTouchY - curY;
      lastTouchY = curY;
      if (Math.abs(dy) > 2) {
        state.autoFly = false;
        state.targetProgress = Math.max(0.0, Math.min(1.0, state.targetProgress + dy * 0.00065));
        syncAutoFlyBtn();
      }
    },
    { passive: true }
  );
  window.addEventListener('touchend', () => {
    lastTouchY = null;
  }, { passive: true });

  // Resize Listener
  window.addEventListener('resize', () => {
    if (!engine) return;
    engine.resize();
    const asp = engine.getViewportAspect();
    everest?.syncResponsiveScale?.(asp);
    diamondPortal?.syncResponsiveScale?.(asp);
    uiCache.skipTopPx = -1;
    uiCache.skipRightPx = -1;
    syncSkipButtonPosition();
  });
  const handleCycleCam = () => {
    if (!camDirector) return;
    const nextMode = camDirector.cycleCamMode();
    const toasts = (getCopy() && getCopy().camToasts) || {};
    showToast(toasts[nextMode] || `🎥 ${nextMode.toUpperCase()}`);
  };
  bindClick('btnCamDirector', handleCycleCam);
  bindClick('btnCamMode', handleCycleCam);

  // Right 5-Chapter Rail Jump Buttons ([data-jump] in index.html)
  document.querySelectorAll('.chapter-dot-btn[data-jump]').forEach((dotBtn) => {
    dotBtn.addEventListener('click', () => {
      if (state.phase !== 'cinema') return;
      const jumpVal = parseFloat(dotBtn.getAttribute('data-jump') || '0');
      if (!Number.isNaN(jumpVal)) {
        state.autoFly = false;
        state.targetProgress = Math.max(0.0, Math.min(1.0, jumpVal));
        syncAutoFlyBtn();
      }
    });
  });

  bindClick('btnAudio', () => {
    const isPlaying = Boolean(state.audioOn || state.voicePlaying || state.bgmActive);
    if (isPlaying) {
      audio?.stopAllAudio?.(false);
      showToast(getCopy().audioStoppedToast || '🔇 Muted');
    } else {
      audio?.unlockAllAudioOnGesture?.();
      state.audioOn = true;
      if (state.phase === 'paper_prologue') {
        audio?.startPrologueCinemaBed?.();
        audio?.playPrologueNarration?.({ fromGesture: true });
      } else if (state.phase === 'orbital_takeoff') {
        audio?.playOrbitalLaunchSfxOnly?.();
      } else {
        audio?.startKeynoteWelcomeExperience?.({ keepDrone: true });
      }
    }
    syncAudioBtn();
    syncTapVoiceHint();
  });

  bindClick('btnForceVoiceChip', () => {
    audio?.unlockAllAudioOnGesture?.();
    audio?.startKeynoteWelcomeExperience?.({ keepDrone: true });
    syncAudioBtn();
    syncTapVoiceHint();
  });

  bindClick('tapVoiceHint', () => {
    audio?.unlockAllAudioOnGesture?.();
    audio?.startKeynoteWelcomeExperience?.({ keepDrone: true });
    syncAudioBtn();
    syncTapVoiceHint();
  });

  bindClick('btnCamMode', () => {
    if (!camDirector) return;
    const nextMode = camDirector.cycleCamMode();
    const toasts = (getCopy() && getCopy().camToasts) || {};
    showToast(toasts[nextMode] || `🎥 ${nextMode.toUpperCase()}`);
  });

  bindClick('btnQuality', () => {
    if (!engine) return;
    const nextUltra = !state.ultra;
    const prof = engine.applyQualityProfile(nextUltra);
    const btnQ = document.getElementById('btnQuality');
    if (btnQ && prof) btnQ.textContent = prof.label;
    const qToasts = (getCopy() && getCopy().qualityToasts) || {};
    showToast(nextUltra ? qToasts.ultra || '⚡ WEBGPU ULTRA' : qToasts.high || 'HIGH');
  });

  bindClick('btnLang', () => {
    state.lang = state.lang === 'en' ? 'th' : 'en';
    applyLanguageTexts();
    audio?.prewarmAllJourneyVoices?.();
    showToast(state.lang === 'en' ? '🌐 English' : '🌐 ภาษาไทย');
  });

  bindClick('btnLetterbox', () => {
    state.letterbox = !state.letterbox;
    document.body.classList.toggle('letterbox-on', state.letterbox);
    requestAnimationFrame(syncSkipButtonPosition);
  });

  bindClick('btnJumpPortals', () => skipDirectlyToPortals());
  bindClick('btnReplayFlight', () => replayFullFlight());
  bindClick('btnOpenIpModal', () => openIpModal());
  bindClick('btnCloseIpModal', () => closeIpModal());
  bindClick('ipModalBackdrop', () => closeIpModal());

  // Keyboard Shortcuts
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      closeIpModal();
    } else if (ev.key === ' ' && state.phase === 'cinema') {
      ev.preventDefault();
      state.autoFly = !state.autoFly;
      syncAutoFlyBtn();
    } else if (ev.key === 'Enter' && state.phase === 'pearl_gate' && state.chargeReady) {
      beginContinuousJourneyFromPearlGate();
    } else if (ev.key.toLowerCase() === 'c' && state.phase === 'cinema' && camDirector) {
      const nextMode = camDirector.cycleCamMode();
      showToast(((getCopy() && getCopy().camToasts) || {})[nextMode] || nextMode);
    }
  });

  // Clean GPU & Audio Teardown on Exit
  window.addEventListener('beforeunload', () => {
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
// 7. MASTER 60–120 FPS WEBGPU ULTRA ANIMATION LOOP
// ============================================================================
function animateLoop() {
  rafId = requestAnimationFrame(animateLoop);
  if (!engine || !clock || !camDirector) return;

  const rawDt = Math.min(0.05, Math.max(0.001, clock.getDelta()));
  smoothDt += (rawDt - smoothDt) * 0.22;
  const dt = smoothDt;
  const t = clock.getElapsedTime();

  // Smooth Mouse Parallax
  const mouseAlpha = 1.0 - Math.exp(-dt * 5.2);
  state.smoothMouseX += (state.mouseX - state.smoothMouseX) * mouseAlpha;
  state.smoothMouseY += (state.mouseY - state.smoothMouseY) * mouseAlpha;

  // Live FPS Counter
  state.fpsFrames += 1;
  state.fpsAccum += rawDt;
  if (state.fpsAccum >= 0.65) {
    state.fpsDisplay = Math.round(state.fpsFrames / state.fpsAccum);
    state.fpsFrames = 0;
    state.fpsAccum = 0.0;
    const fpsEl = document.getElementById('fpsReadout');
    if (fpsEl) fpsEl.textContent = `${state.fpsDisplay} FPS`;
  }

  // --------------------------------------------------------------------------
  // PHASE 0: SATIN PEARL CERAMIC OPENING GATE (ZERO HEAVY RENDER CONTENTION)
  // --------------------------------------------------------------------------
  if (state.phase === 'pearl_gate') {
    return;
  }

  // --------------------------------------------------------------------------
  // PHASE 1: OPENING 1989 PAPER AIRPLANE PROLOGUE -> BLIZZARD MATCH-CUT
  // --------------------------------------------------------------------------
  if (state.phase === 'paper_prologue') {
    state.prologueClock += dt;
    paperPrologue.update(dt, t);

    if (state.prologueClock >= state.prologueDuration) {
      // Wait cleanly until the 1989 narration finishes "...แห่งแรกของประเทศไทย"
      // (with an 8.5s safety grace cap so offline/slow connections never deadlock)
      const voiceStillSpeaking = Boolean(audio?.isPrologueVoicePlaying?.());
      state.prologueWaitGrace += dt;
      if (!voiceStillSpeaking || state.prologueWaitGrace >= 8.5) {
        enterOrbitalLaunchFromPrologue();
      }
    }
    return;
  }

  // --------------------------------------------------------------------------
  // PHASE A1: ORBITAL LAUNCH BAY IDLE (FALLBACK IF ENTERED DIRECTLY)
  // --------------------------------------------------------------------------
  if (state.phase === 'studio_idle') {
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
    everest.updateOrbitalReveal({ t, cameraPos: engine.camera.position, reveal01: 0.0 });
    diamondPortal.updateIdle();
    engine.updateActLighting({
      dronePos: idlePose.dronePos,
      sunsetStr: 0.12,
      auroraEnv: 0.0,
      spaceMode: 1.0,
      reentryHeat: 0.0,
      darkFactor: 0.24
    });
    engine.renderFrame({ darkFactor: 0.24, auroraEnv: 0.0, warmGrade: 0.12 });
    return;
  }

  // --------------------------------------------------------------------------
  // PHASE A2: PRO IMAX 28s ORBITAL LAUNCH -> 360° ROLL -> 3D VOLUMETRIC FIRE
  //           RE-ENTRY -> SONIC BOOM FLARE -> SEAMLESS EVEREST APPROACH
  // --------------------------------------------------------------------------
  if (state.phase === 'orbital_takeoff') {
    state.takeoffClock += dt;
    const u = Math.min(1.0, state.takeoffClock / Math.max(1.0, state.takeoffDuration));
    const takeoffData = camDirector.updateTakeoffFrame(u, t);

    // Smoothly dissipate storm-whiteout Match-Cut mist into Launch Bay 01
    if (state.cutMistFade > 0.002) {
      state.cutMistFade = Math.max(0.0, state.cutMistFade - dt * 1.65);
    }
    setScreenMistOpacity(Math.max(state.cutMistFade, takeoffData.mistOpacity || 0.0));

    // Trigger 2027 Orbital Welcome + Full Original VOICE_PACKS right as Valkyrie begins 360° barrel roll!
    if (u >= 0.165 && !state.orbitalWelcomeStarted && state.audioOn) {
      state.orbitalWelcomeStarted = true;
      audio?.startOrbital2027AndLegacyNarration?.();
    }

    // Crossfade Orbital Cinema Score -> 124 BPM Apple Keynote BGM as Everest massif reveals!
    if (u >= 0.80 && !state.everestBgmStarted && state.audioOn) {
      state.everestBgmStarted = true;
      audio?.startEverestKeynoteBgm?.();
    }

    drone.updateTakeoffPose({
      dt,
      t,
      takeoffData,
      camPos: engine.camera.position
    });

    const telem = drone.getTelemetryState();
    spaceWorld.updateLaunch({
      dt,
      t,
      cameraPos: engine.camera.position,
      dronePos: takeoffData.dronePos,
      droneQuat: telem.quaternion,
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
    diamondPortal.updateIdle();

    audio?.updateOrbitalLaunchAudio?.(takeoffData);

    const spaceModeAmt = takeoffData.spaceFade;
    engine.updateActLighting({
      dronePos: takeoffData.dronePos,
      sunsetStr: 1.0 - spaceModeAmt * 0.72,
      auroraEnv: 0.0,
      spaceMode: spaceModeAmt,
      reentryHeat: takeoffData.reentryHeat,
      darkFactor: spaceModeAmt * 0.24
    });

    engine.renderFrame({
      darkFactor: spaceModeAmt * 0.24,
      auroraEnv: 0.0,
      warmGrade: 0.12 + takeoffData.everestReveal * 0.88
    });

    if (u >= 1.0) {
      enterHimalayanCinemaSeamless();
    }
    return;
  }

  // --------------------------------------------------------------------------
  // PHASE B: MOUNT EVEREST GOOGLE EARTH FLIGHT -> AURORA -> DIAMOND HEART
  //          CORE COLLISION -> 05 SPATIAL PORTALS CHAMBER
  // --------------------------------------------------------------------------
  state.cinemaElapsed += dt;

  // C2-Smooth Auto-Director Cruise Pace across all 5 Acts
  if (state.autoFly && state.targetProgress < 1.0) {
    let goalPace = 0.0215;
    if (state.progress < 0.16) goalPace = 0.0205;
    else if (state.progress < 0.43) goalPace = 0.0225;
    else if (state.progress < 0.58) goalPace = 0.0260;
    else if (state.progress < 0.74) goalPace = 0.0210;
    else if (state.progress < 0.89) goalPace = 0.0175;
    else goalPace = 0.0260;

    smoothCruiseSpeed += (goalPace - smoothCruiseSpeed) * (1.0 - Math.exp(-dt * 2.4));
    state.targetProgress = Math.min(1.0, state.targetProgress + dt * smoothCruiseSpeed);
  }

  const prevP = state.progress;
  const scrubAlpha = 1.0 - Math.exp(-dt * 4.8);
  state.midProgress += (state.targetProgress - state.midProgress) * scrubAlpha;
  state.progress += (state.midProgress - state.progress) * scrubAlpha;
  state.scrollVel = Math.abs(state.progress - prevP) / Math.max(0.001, dt);

  const p = state.progress;

  const cinemaFrame = camDirector.updateCinemaFrame({
    dt,
    t,
    p,
    onHeartImpact: () => {
      audio?.playHeartImpactSfx?.();
    }
  });

  // Act Atmosphere Envelopes
  const sunsetStr = 1.0 - Math.max(0.0, Math.min(1.0, (p - 0.16) / 0.24));
  const cobaltStr =
    Math.max(0.0, Math.min(1.0, (p - 0.16) / 0.20)) *
    (1.0 - Math.max(0.0, Math.min(1.0, (p - 0.48) / 0.14)));
  const auroraIn = Math.max(0.0, Math.min(1.0, (p - 0.50) / 0.14));
  const auroraEnv = auroraIn * (1.0 - Math.max(0.0, Math.min(1.0, (p - 0.84) / 0.14)));
  const darkFactor = Math.max(0.0, Math.min(1.0, (p - 0.56) / 0.18));

  const carryRaw = Math.max(0.0, Math.min(1.0, (p - 0.805) / 0.175));
  const carryEase = carryRaw * carryRaw * (3.0 - 2.0 * carryRaw);
  const safeDiamondZ = camDirector.getSafeDiamondZ(carryEase);

  spaceWorld.updateCinema();

  drone.updateCinemaPose({
    dt,
    t,
    activeShot: cinemaFrame.activeShot,
    showFlyingDrone: cinemaFrame.showFlyingDrone,
    droneVisibleFactor: cinemaFrame.droneVisibleFactor,
    droneWorldPos: cinemaFrame.droneWorldPos,
    droneLookTarget: cinemaFrame.droneLookTarget,
    droneScaleTarget: cinemaFrame.droneScaleTarget,
    camPos: cinemaFrame.camPos,
    scrollVel: state.scrollVel,
    auroraEnv,
    airbrakeDeploy: cinemaFrame.airbrakeDeploy,
    snowWindIntensity: cinemaFrame.snowWindIntensity
  });

  everest.updateCinema({
    t,
    p,
    cameraPos: cinemaFrame.camPos,
    sunsetStr,
    cobaltStr,
    auroraEnv,
    darkFactor
  });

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

  audio?.updateDroneFlightAudio?.(
    p,
    state.scrollVel,
    cinemaFrame.showFlyingDrone && p < 0.72,
    cinemaFrame.airbrakeDeploy,
    cinemaFrame.snowWindIntensity
  );

  setImpactFlashOpacity(state.cutFlash);
  updateStoryUI(p, drone.getTelemetryState());

  engine.updateActLighting({
    dronePos: cinemaFrame.droneWorldPos,
    sunsetStr,
    auroraEnv,
    spaceMode: 0.0,
    reentryHeat: 0.0,
    darkFactor
  });

  engine.renderFrame({
    darkFactor,
    auroraEnv,
    warmGrade: sunsetStr
  });

  // Optional Kiosk Mode Auto-Replay after idle on 05 Portals
  if (window.__COERJ_KIOSK_MODE && p >= 0.995) {
    state.kioskIdleSec += dt;
    if (state.kioskIdleSec >= (ENGINE_CONFIG.KIOSK_RESET_SEC || 42)) {
      state.kioskIdleSec = 0.0;
      replayFullFlight();
    }
  }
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

  const { camera } = targetEngine;
  const runWarmup = async () => {
    if (state.phase !== 'pearl_gate') return;

    const savedPos = camera.position.clone();
    const savedQuat = camera.quaternion.clone();
    try {
      // Warm up Mount Everest & Paper Prologue viewpoint first
      camera.position.set(1.2, 18.2, 92.0);
      camera.lookAt(0.0, 15.6, 54.0);
      camera.updateMatrixWorld();
      targetEngine.renderFrame({ darkFactor: 0.0, auroraEnv: 0.0, warmGrade: 1.0 });

      await new Promise((r) => setTimeout(r, 80));
      if (state.phase !== 'pearl_gate') return;

      // Warm up Orbital Data Center Launch Bay viewpoint quietly in background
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
        takeoffDuration: ORBITAL_TAKEOFF_DURATION,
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
