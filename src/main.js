/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Module 10 of 10 — Master Orchestrator & UI Runtime)
 * Purpose : Boots the WebGPU Ultra engine, wires all 3D world modules, drives
 *           the unified 60–120 FPS animation loop, synchronizes bilingual
 *           Liquid-Glass 05 PORTALS & HUD controls, handles ?view=cards and
 *           ?mode=kiosk exhibition auto-reset, and guards startup via an
 *           accessible non-blocking Error Boundary.
 * ============================================================================
 */

import {
  ENGINE_CONFIG,
  PORTALS,
  UI_COPY,
  resolvePortalUrl,
  getLensReadout,
  getAltitudeReadout,
  createInitialState
} from './config.js';
import {
  createWebGPUUltraEngine,
  showEngineErrorBoundary
} from './engine/renderer.js';
import { createCameraDirector } from './engine/cameraDirector.js';
import { createAeroDrone } from './world/droneAero.js';
import { createEverestWorld } from './world/everestWorld.js';
import { createDiamondAndPortalWorld } from './world/diamondPortal.js';
import { createKeynoteAudioEngine } from './audio/keynoteAudio.js';

// ============================================================================
// 1. MASTER RUNTIME STATE & DOM CACHE
// ============================================================================
const state = createInitialState();

const uiCache = {
  chapter: -1,
  lens: '',
  alt: '',
  portalsInteractive: false,
  camChipText: '',
  fpvLive: false
};

let toastTimer = null;
let engine = null;
let camDirector = null;
let drone = null;
let everest = null;
let diamondPortal = null;
let audioEngine = null;

// ============================================================================
// 2. FLOATING TOAST & BILINGUAL UI SYNCHRONIZATION (ZERO alert())
// ============================================================================
function getCopy() {
  return state.lang === 'en' ? UI_COPY.en : UI_COPY.th;
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function showToast(msg) {
  try {
    const el = document.getElementById('cinemaToast');
    const tx = document.getElementById('cinemaToastText');
    if (!el || !tx) return;
    tx.textContent = String(msg || '');
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 2600);
  } catch (_) {}
}

function updateAmbientChargeUI(pct01) {
  const wrap = document.getElementById('ambientChargeWrap');
  const bar = document.getElementById('chargeFillBar');
  const pctEl = document.getElementById('chargePct');
  const lblEl = document.getElementById('tapLaunchLabel');
  const stEl = document.getElementById('chargeStateLabel');
  if (!wrap) return;

  const copy = getCopy();
  const p = Math.max(0, Math.min(1, pct01));
  wrap.style.setProperty('--chg', p.toFixed(3));
  if (bar) bar.style.width = `${(p * 100).toFixed(1)}%`;
  if (pctEl) pctEl.textContent = `${Math.round(p * 100)}%`;

  const cells = wrap.querySelectorAll('.bat-cell');
  for (let i = 0; i < cells.length; i++) {
    cells[i].classList.toggle('is-lit', p >= (i + 1) * 0.24);
  }

  if (p >= 1.0 && !state.chargeReady) {
    state.chargeReady = true;
    wrap.classList.add('is-ready');
    if (lblEl) lblEl.textContent = copy.chargeHintReady;
  } else if (p < 1.0) {
    if (stEl) stEl.textContent = copy.chargeState;
    if (lblEl) lblEl.textContent = copy.chargeHintLoading;
  }
}

function syncAutoFlyBtn() {
  const b = document.getElementById('btnAutoFly');
  if (!b) return;
  const copy = getCopy();
  b.classList.toggle('is-active', state.autoFly);
  b.innerHTML = state.autoFly
    ? `<span class="hud-lbl-full">${copy.pauseFull}</span><span class="hud-lbl-short">❚❚</span>`
    : `<span class="hud-lbl-full">${copy.flyFull}</span><span class="hud-lbl-short">▶</span>`;
}

function syncAudioBtn() {
  const b = document.getElementById('btnAudio');
  if (!b) return;
  const copy = getCopy();
  const live = Boolean(state.audioOn || state.voicePlaying || state.bgmActive);
  b.classList.toggle('is-active', live);
  b.innerHTML = live
    ? `<span class="hud-lbl-full">${copy.audioOnFull}</span><span class="hud-lbl-short">🔊</span>`
    : `<span class="hud-lbl-full">${copy.audioOffFull}</span><span class="hud-lbl-short">🔇</span>`;
}

function syncTapVoiceHint() {
  const chip = document.getElementById('flightVoiceChip');
  if (!chip) return;
  const show =
    state.phase === 'cinema' &&
    !state.audioOn &&
    !state.voicePlaying &&
    !state.bgmActive &&
    state.progress < 0.88;
  chip.classList.toggle('is-visible', show);
}

function syncStaticLanguageCopy() {
  const copy = getCopy();
  document.documentElement.setAttribute('lang', state.lang);

  setText(
    'tapLaunchLabel',
    state.chargeReady ? copy.chargeHintReady : copy.chargeHintLoading
  );
  setText('chargeStateLabel', copy.chargeState);
  setText('btnForceVoiceChip', copy.forceVoiceChip);
  setText('ridgeHeroSub', copy.ridgeHeroSub);
  setText('heartCaptionSub', copy.heartCaptionSub);
  setText('portalFooterShort', copy.footerShort);
  setText('btnReplayFlight', copy.replayFlight);
  setText('btnOpenIpModal', copy.ipBtn);

  const jpBtn = document.getElementById('btnJumpPortals');
  if (jpBtn) {
    jpBtn.innerHTML = `<span class="hud-lbl-full">${copy.jumpFull}</span><span class="hud-lbl-short">${copy.jumpShort}</span>`;
  }

  syncAutoFlyBtn();
  syncAudioBtn();
}

// ============================================================================
// 3. SCENE 05 LIQUID-GLASS 3-PORTAL SHOWCASE & COPYRIGHT MODAL
// ============================================================================
function selectPortalCard(idx) {
  state.activePortalIdx = Math.max(0, Math.min(PORTALS.length - 1, idx));
  renderPortals2026();
}

function renderPortals2026() {
  const idxCol = document.getElementById('portalIndexCol');
  const cardBody = document.getElementById('liquidCardBody');
  if (!idxCol || !cardBody) return;

  const isEn = state.lang === 'en';
  idxCol.innerHTML = PORTALS.map((p, i) => {
    const act = i === state.activePortalIdx;
    return `
      <button type="button" data-pidx="${i}" class="portal-index-btn ${act ? 'is-active' : ''}">
        <div class="min-w-0 w-full">
          <div class="font-mono-clean text-[9.5px] sm:text-[10px] tracking-[0.14em] opacity-75">${p.num}</div>
          <div class="font-imax text-xs sm:text-sm font-semibold truncate">${p.title}</div>
        </div>
        <span class="portal-idx-arrow text-xs opacity-75 shrink-0">${act ? '→' : '•'}</span>
      </button>
    `;
  }).join('');

  idxCol.querySelectorAll('[data-pidx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.kioskIdleSec = 0;
      selectPortalCard(parseInt(btn.getAttribute('data-pidx'), 10) || 0);
    });
  });

  const cur = PORTALS[state.activePortalIdx] || PORTALS[0];
  const hiList = isEn ? cur.highlightsEN : cur.highlightsTH;
  const resolvedUrl = resolvePortalUrl(cur, state.lang);
  const targetAttr = window.__COERJ_IS_REAL_HOST ? '' : ' target="_blank" rel="noopener noreferrer"';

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
          <button id="btnCardPrev" type="button" class="hud-pill !px-3" aria-label="Previous portal">←</button>
          <button id="btnCardNext" type="button" class="hud-pill !px-3" aria-label="Next portal">→</button>
        </div>
      </div>
    </div>
  `;

  const prevB = document.getElementById('btnCardPrev');
  const nextB = document.getElementById('btnCardNext');
  if (prevB) {
    prevB.addEventListener('click', () => {
      state.kioskIdleSec = 0;
      selectPortalCard((state.activePortalIdx + PORTALS.length - 1) % PORTALS.length);
    });
  }
  if (nextB) {
    nextB.addEventListener('click', () => {
      state.kioskIdleSec = 0;
      selectPortalCard((state.activePortalIdx + 1) % PORTALS.length);
    });
  }

  if (diamondPortal) {
    diamondPortal.setPortalAccent(cur);
  }
}

function openIpModal() {
  const modal = document.getElementById('portalIpModal');
  if (!modal) return;
  const copy = getCopy();
  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="portal-ip-card space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div>
          <div class="font-mono-clean text-[10px] uppercase tracking-wider text-sky-300">INTELLECTUAL PROPERTY &amp; COPYRIGHT NOTICE</div>
          <h2 class="font-imax text-xl sm:text-2xl font-semibold m-0 mt-1 text-white">${copy.ipModalTitle}</h2>
        </div>
        <button id="btnCloseIp" type="button" class="hud-pill !px-2.5" aria-label="Close">✕</button>
      </div>
      <p class="text-xs sm:text-sm leading-relaxed m-0 text-slate-300">${copy.ipModalBody}</p>
      <div class="text-right pt-1">
        <button id="btnOkIp" type="button" class="portal-cta-btn !min-h-[40px] !py-2 !px-5 text-xs">${copy.ipModalOk}</button>
      </div>
    </div>
  `;
  const closeFn = () => modal.classList.add('hidden');
  const closeBtn = document.getElementById('btnCloseIp');
  const okBtn = document.getElementById('btnOkIp');
  if (closeBtn) closeBtn.addEventListener('click', closeFn);
  if (okBtn) okBtn.addEventListener('click', closeFn);
  modal.onclick = (ev) => {
    if (ev.target === modal) closeFn();
  };
}

// ============================================================================
// 4. PHASE TRANSITIONS: IDLE -> TAKEOFF -> CINEMA -> REPLAY
// ============================================================================
function triggerDroneTakeoff(withVoice = true) {
  if (state.phase !== 'studio_idle') return;
  if (!state.chargeReady) {
    state.chargeProgress = 1.0;
    updateAmbientChargeUI(1.0);
  }

  state.phase = 'takeoff';
  state.takeoffClock = 0;
  state.kioskIdleSec = 0;

  if (camDirector && drone) {
    camDirector.captureTakeoffStart(drone.droneRig.position);
  }

  const tapZone = document.getElementById('droneTapZone');
  if (tapZone) tapZone.classList.add('is-done');

  if (withVoice && audioEngine) {
    audioEngine.playDroneThenFadeToKeynote();
  }
}

function enterHimalayanCinemaSeamless(elapsedSec) {
  state.phase = 'cinema';
  state.autoFly = true;

  const startPose = camDirector ? camDirector.snapToCinemaStart(elapsedSec) : null;
  if (drone) {
    drone.handoffToCinema(startPose ? startPose.look : null);
  }

  const tapZone = document.getElementById('droneTapZone');
  if (tapZone) tapZone.classList.add('is-done');

  document.body.classList.add('cinema-active');
  syncAutoFlyBtn();
  syncTapVoiceHint();
}

function replayEverestFlight(withAudio = true) {
  state.phase = 'cinema';
  state.autoFly = true;
  state.kioskIdleSec = 0;

  if (camDirector) {
    const startPose = camDirector.snapToCinemaStart(performance.now() * 0.001);
    if (drone) drone.handoffToCinema(startPose ? startPose.look : null);
  }

  document.body.classList.add('cinema-active');
  document.body.classList.remove('portals-open');
  uiCache.portalsInteractive = false;

  const po = document.getElementById('portalsOverlay');
  if (po) {
    po.classList.remove('is-interactive');
    po.style.opacity = '0';
  }

  syncAutoFlyBtn();
  syncTapVoiceHint();

  if (withAudio && audioEngine) {
    audioEngine.playDroneThenFadeToKeynote();
  }
}

// ============================================================================
// 5. STORY OVERLAY, FPV RETICLE & TELEMETRY HUD UPDATER
// ============================================================================
function updateStoryUI(p) {
  // 1. Opening Hero Title: ORGAN CLOUD 2.0 (fades out cleanly before 3D Ridge Quote)
  const capRidge = document.getElementById('captionRidgeHero');
  if (capRidge) {
    const rIn = Math.min(1.0, state.cinemaElapsed / 0.72);
    const rOut = p < 0.052 ? 1.0 : Math.max(0, 1.0 - (p - 0.052) / 0.032);
    const rOp = Math.max(0, Math.min(1, rIn * rOut));
    const rScale = 0.96 + rOp * 0.04 + Math.min(0.04, p * 0.32);
    capRidge.style.opacity = rOp.toFixed(3);
    capRidge.style.transform = `translateY(${((1 - rOp) * 14).toFixed(1)}px) scale(${rScale.toFixed(4)})`;
  }

  // 2. Diamond Heart Caption: THE GIFT OF LIFE
  const capH = document.getElementById('captionHeart');
  if (capH) {
    const hOp =
      p > 0.72 && p < 0.88
        ? Math.min((p - 0.72) / 0.045, (0.88 - p) / 0.045, 1.0)
        : 0;
    capH.style.opacity = hOp.toFixed(3);
    capH.style.transform = `translateY(${((1 - hOp) * 16).toFixed(1)}px)`;
  }

  // 3. Scene 05 Liquid-Glass Portals Showcase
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

  // 4. Right 5-Chapter Progress Rail
  const chIdx = p < 0.20 ? 0 : p < 0.43 ? 1 : p < 0.63 ? 2 : p < 0.90 ? 3 : 4;
  if (chIdx !== uiCache.chapter) {
    uiCache.chapter = chIdx;
    document.querySelectorAll('.chapter-dot-btn').forEach((btn, i) => {
      btn.classList.toggle('is-active', i === chIdx);
    });
  }

  // 5. Cinema Lens & Everest Altitude Telemetry
  const shot = state.activeShot;
  const lensStr = getLensReadout(shot, p);
  if (lensStr !== uiCache.lens) {
    uiCache.lens = lensStr;
    setText('lensReadout', lensStr);
  }

  const altStr = getAltitudeReadout(p);
  if (altStr !== uiCache.alt) {
    uiCache.alt = altStr;
    setText('altReadout', altStr);
  }

  // 6. Auto-Director Camera Chip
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

  // 7. Optical FPV Reticle HUD
  const fpvLive = state.phase === 'cinema' && state.fpvBlend > 0.55 && p < 0.72;
  if (fpvLive !== uiCache.fpvLive) {
    uiCache.fpvLive = fpvLive;
    const fpvEl = document.getElementById('fpvHudOverlay');
    if (fpvEl) fpvEl.classList.toggle('is-live', fpvLive);
  }
  const fpvHoriz = document.getElementById('fpvHorizonRig');
  if (fpvHoriz && fpvLive && drone) {
    const tel = drone.getTelemetryState();
    fpvHoriz.style.transform = `rotate(${(tel.bank * 46.0).toFixed(2)}deg) translateY(${((tel.pitch - 0.14) * -90.0).toFixed(1)}px)`;
  }
}

// ============================================================================
// 6. MASTER 60–120 FPS WEBGPU ULTRA ANIMATION LOOP
// ============================================================================
let lastPerfMs = performance.now();
let elapsedSec = 0;
let smoothDt = 0.016;

function frameTick(nowMs) {
  if (!engine || !camDirector || !drone || !everest || !diamondPortal) return;

  try {
    const rawDt = Math.min(0.033, Math.max(0.001, (nowMs - lastPerfMs) * 0.001));
    lastPerfMs = nowMs;
    smoothDt += (rawDt - smoothDt) * 0.22;
    const dt = smoothDt;
    elapsedSec += dt;
    const t = elapsedSec;

    // Live FPS Telemetry Counter
    state.fpsFrames++;
    state.fpsAccum += rawDt;
    if (state.fpsAccum >= 0.65) {
      state.fpsDisplay = Math.round(state.fpsFrames / state.fpsAccum);
      setText('fpsReadout', `${state.fpsDisplay} FPS`);
      state.fpsFrames = 0;
      state.fpsAccum = 0;
    }

    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * Math.min(1, dt * 4.5);
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * Math.min(1, dt * 4.5);

    const mistVeil = document.getElementById('whiteMistVeil');

    // ========================================================================
    // PHASE A: OPENING EVEREST SUNSET BACKDROP (IDLE CHARGE OR TAKEOFF)
    // ========================================================================
    if (state.phase === 'studio_idle' || state.phase === 'takeoff') {
      everest.updateIdle({ t, cameraPos: engine.camera.position });
      diamondPortal.updateIdle();

      if (state.phase === 'studio_idle') {
        if (!state.chargeReady) {
          state.chargeProgress = Math.min(1.0, state.chargeProgress + dt * 0.42);
          updateAmbientChargeUI(state.chargeProgress);
        }

        const idlePose = camDirector.updateIdleFrame(t);
        drone.updateIdlePose({
          dt,
          t,
          idlePose,
          chargeProgress: state.chargeProgress
        });

        engine.updateActLighting({
          dronePos: drone.droneRig.position,
          sunsetStr: 1.0,
          auroraEnv: 0.0
        });

        if (mistVeil) mistVeil.style.opacity = '0';
        engine.renderFrame({ darkFactor: 0.0, auroraEnv: 0.0, warmGrade: 1.0 });

        // Exhibition Kiosk Mode auto-launches shortly after 100% charge
        if (window.__COERJ_KIOSK_MODE && state.chargeReady) {
          state.kioskIdleSec += dt;
          if (state.kioskIdleSec >= 4.0) {
            triggerDroneTakeoff(false);
          }
        }
        return;
      }

      // Takeoff Phase: Drone Retracts Skids, Rotates 180°, and Surges Into Everest Spline
      state.takeoffClock += dt;
      const u = Math.min(1.0, state.takeoffClock / state.takeoffDuration);
      const takeoffData = camDirector.updateTakeoffFrame(u, t);
      drone.updateTakeoffPose({ dt, t, takeoffData });

      engine.updateActLighting({
        dronePos: drone.droneRig.position,
        sunsetStr: 1.0,
        auroraEnv: 0.0
      });

      if (mistVeil) mistVeil.style.opacity = takeoffData.mistOpacity.toFixed(3);
      engine.renderFrame({ darkFactor: 0.0, auroraEnv: 0.0, warmGrade: 1.0 });

      if (u >= 1.0) {
        enterHimalayanCinemaSeamless(t);
      }
      return;
    }

    // ========================================================================
    // PHASE B: EVEREST CINEMA -> AURORA -> DIAMOND HEART -> 05 PORTALS
    // ========================================================================
    state.cinemaElapsed += dt;
    if (mistVeil) {
      mistVeil.style.opacity = Math.max(0, 0.10 * (1.0 - state.cinemaElapsed / 0.65)).toFixed(3);
    }

    if (state.autoFly && state.targetProgress < 0.998) {
      const ramp = 0.82 + 0.18 * Math.min(1.0, state.cinemaElapsed / 0.55);
      let speed = 0.025;
      if (state.progress < 0.165) speed = 0.023;
      else if (state.progress < 0.425) speed = 0.024;
      else if (state.progress < 0.585) speed = 0.024;
      else if (state.progress < 0.735) speed = 0.028;
      else if (state.progress < 0.865) speed = 0.020;
      state.targetProgress = Math.min(1.0, state.targetProgress + dt * speed * ramp);
    } else if (window.__COERJ_KIOSK_MODE && state.progress >= 0.98) {
      // Auto-reset loop after 60s of inactivity in Hospital Exhibition Kiosk Mode
      state.kioskIdleSec += dt;
      if (state.kioskIdleSec >= 60.0) {
        replayEverestFlight(false);
        return;
      }
    }

    const prevP = state.progress;
    state.midProgress += (state.targetProgress - state.midProgress) * (1 - Math.exp(-dt * 6.8));
    state.progress += (state.midProgress - state.progress) * (1 - Math.exp(-dt * 7.8));
    const instVel = Math.abs(state.progress - prevP) / Math.max(0.001, dt);
    state.scrollVel += (instVel - state.scrollVel) * Math.min(1, dt * 8.0);
    const p = Math.max(0, Math.min(1, state.progress));

    // 1. Update 4-Shot Auto-Director Camera & Impact Choreography
    const directorFrame = camDirector.updateCinemaFrame({
      dt,
      t,
      p,
      onHeartImpact: () => {
        if (audioEngine) audioEngine.playHeartImpactSfx();
      }
    });

    const cutFlashEl = document.getElementById('cinemaCutFlash');
    if (cutFlashEl) {
      cutFlashEl.style.opacity = (state.cutFlash * 0.62).toFixed(3);
    }

    // 2. Atmospheric Act Weights (Sunset Peach -> Deep Cobalt -> Polar Aurora -> Obsidian)
    const sunsetStr = 1.0 - Math.max(0, Math.min(1, (p - 0.14) / 0.11));
    const cobaltStr =
      Math.max(0, Math.min(1, (p - 0.16) / 0.09)) *
      (1.0 - Math.max(0, Math.min(1, (p - 0.40) / 0.10)));
    const darkFactor = Math.max(0, Math.min(1, (p - 0.60) / 0.14));
    const auroraIn = Math.max(0, Math.min(1, (p - 0.55) / 0.08));
    const auroraOut = 1.0 - Math.max(0, Math.min(1, (p - 0.71) / 0.09));
    const auroraEnv = auroraIn * auroraOut;

    // 3. Update Everest World, AERO-AI X1 Drone & 2048px Directional Shadow Frustum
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
      activeShot: directorFrame.activeShot,
      showFlyingDrone: directorFrame.showFlyingDrone,
      droneWorldPos: directorFrame.droneWorldPos,
      droneLookTarget: directorFrame.droneLookTarget,
      droneScaleTarget: directorFrame.droneScaleTarget,
      camPos: directorFrame.camPos,
      scrollVel: state.scrollVel,
      auroraEnv
    });

    engine.updateActLighting({
      dronePos: directorFrame.showFlyingDrone ? drone.droneRig.position : null,
      sunsetStr,
      auroraEnv
    });

    if (audioEngine) {
      audioEngine.updateDroneFlightAudio(p, state.scrollVel, directorFrame.showFlyingDrone);
    }

    // 4. Update Aurora Corridor, Diamond Crystal Heart & 05 PORTALS Rings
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

    // 5. Update Story Overlays, Telemetry HUD & Render WebGPU Ultra Frame
    updateStoryUI(p);
    syncTapVoiceHint();
    engine.renderFrame({ darkFactor, auroraEnv, warmGrade: sunsetStr });
  } catch (err) {
    console.warn('[organ cloud 2.0] Frame warning:', err);
  }
}

// ============================================================================
// 7. INPUT, TOUCH SWIPE, HUD CONTROLS & KEYBOARD BINDINGS
// ============================================================================
function forceWelcomeVoiceByTap() {
  state.kioskIdleSec = 0;
  if (state.phase === 'studio_idle') {
    triggerDroneTakeoff(true);
    return;
  }
  if (audioEngine && !state.voicePlaying && !state.bgmActive) {
    audioEngine.startKeynoteWelcomeExperience({ keepDrone: true });
  }
}

function bindEvents() {
  const tapZone = document.getElementById('droneTapZone');
  if (tapZone) {
    tapZone.addEventListener('click', () => triggerDroneTakeoff(true));
    tapZone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerDroneTakeoff(true);
      }
    });
  }

  const stageHost = document.getElementById('stageHost');
  if (stageHost) {
    stageHost.addEventListener('click', () => {
      state.kioskIdleSec = 0;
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

  const forceChip = document.getElementById('btnForceVoiceChip');
  if (forceChip) forceChip.addEventListener('click', forceWelcomeVoiceByTap);

  // Pointer parallax & 3D Liquid-Glass Card Tilt
  window.addEventListener(
    'mousemove',
    (e) => {
      state.kioskIdleSec = 0;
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

  // Wheel scrub control during cinema flight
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

  // Mobile vertical scrub & horizontal portal card swipe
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
      if (Math.abs(dx) > 48) {
        selectPortalCard((state.activePortalIdx + (dx < 0 ? 1 : PORTALS.length - 1)) % PORTALS.length);
      }
    },
    { passive: true }
  );

  // Top HUD: WebGPU Ultra <-> High Quality Switcher
  const btnQuality = document.getElementById('btnQuality');
  if (btnQuality) {
    btnQuality.addEventListener('click', () => {
      if (!engine) return;
      const nextProfile = engine.applyQualityProfile(!state.ultra);
      btnQuality.classList.toggle('is-active', state.ultra);
      btnQuality.textContent = nextProfile.label;
      const copy = getCopy();
      showToast(state.ultra ? copy.qualityToasts.ultra : copy.qualityToasts.high);
    });
  }

  // Top HUD: Pause / Resume Auto-Fly
  const btnAutoFly = document.getElementById('btnAutoFly');
  if (btnAutoFly) {
    btnAutoFly.addEventListener('click', () => {
      state.kioskIdleSec = 0;
      if (state.progress >= 0.99) {
        replayEverestFlight(false);
        return;
      }
      state.autoFly = !state.autoFly;
      syncAutoFlyBtn();
    });
  }

  // Bottom-Right: Auto-Director Camera Mode Cycle
  const camDirBtn = document.getElementById('btnCamDirector');
  if (camDirBtn) {
    camDirBtn.addEventListener('click', () => {
      if (!camDirector) return;
      state.kioskIdleSec = 0;
      const nextMode = camDirector.cycleCamMode();
      uiCache.camChipText = '';
      showToast(getCopy().camToasts[nextMode] || '');
    });
  }

  // Top HUD: 2.39:1 Letterbox Toggle
  const btnLetterbox = document.getElementById('btnLetterbox');
  if (btnLetterbox) {
    btnLetterbox.addEventListener('click', () => {
      state.letterbox = !state.letterbox;
      document.body.classList.toggle('letterbox-on', state.letterbox);
      btnLetterbox.classList.toggle('is-active', state.letterbox);
    });
  }

  // Top HUD: Keynote Audio & 24kHz AI Voice Toggle
  const btnAudio = document.getElementById('btnAudio');
  if (btnAudio) {
    btnAudio.addEventListener('click', () => {
      state.kioskIdleSec = 0;
      if (!audioEngine) return;
      if (state.audioOn || state.voicePlaying || state.bgmActive) {
        audioEngine.stopAllAudio(false);
        showToast(getCopy().audioStoppedToast);
      } else {
        audioEngine.startKeynoteWelcomeExperience({ keepDrone: false });
      }
    });
  }

  // Top HUD: Bilingual TH / EN Switch
  const btnLang = document.getElementById('btnLang');
  if (btnLang) {
    btnLang.addEventListener('click', () => {
      state.kioskIdleSec = 0;
      state.lang = state.lang === 'th' ? 'en' : 'th';
      try {
        localStorage.setItem(ENGINE_CONFIG.STORAGE_LANG_KEY, state.lang);
      } catch (_) {}
      syncStaticLanguageCopy();
      renderPortals2026();
      if (audioEngine && state.voicePlaying) {
        audioEngine.startKeynoteWelcomeExperience({ keepDrone: true });
      }
    });
  }

  // Top HUD: Skip to Portals
  const btnJump = document.getElementById('btnJumpPortals');
  if (btnJump) {
    btnJump.addEventListener('click', () => {
      state.kioskIdleSec = 0;
      state.autoFly = false;
      syncAutoFlyBtn();
      state.targetProgress = 0.99;
    });
  }

  // Scene 05 Footer: Replay Flight & Copyright Modal
  const btnReplay = document.getElementById('btnReplayFlight');
  if (btnReplay) {
    btnReplay.addEventListener('click', () => replayEverestFlight(true));
  }
  const btnOpenIp = document.getElementById('btnOpenIpModal');
  if (btnOpenIp) {
    btnOpenIp.addEventListener('click', openIpModal);
  }

  // Right 5-Chapter Rail Jump
  document.querySelectorAll('.chapter-dot-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.kioskIdleSec = 0;
      state.autoFly = false;
      syncAutoFlyBtn();
      state.targetProgress = parseFloat(btn.getAttribute('data-jump')) || 0;
    });
  });

  // Responsive Resize Listener
  window.addEventListener(
    'resize',
    () => {
      if (!engine) return;
      engine.resize();
      const aspect = engine.getViewportAspect();
      if (everest) everest.syncResponsiveScale(aspect);
      if (diamondPortal) diamondPortal.syncResponsiveScale(aspect);
    },
    { passive: true }
  );

  // Clean GPU & Audio Teardown on Page Unload
  window.addEventListener('beforeunload', () => {
    try {
      if (engine && engine.renderer) engine.renderer.setAnimationLoop(null);
      if (audioEngine) audioEngine.dispose();
      if (drone) drone.dispose();
      if (everest) everest.dispose();
      if (diamondPortal) diamondPortal.dispose();
      if (engine) engine.dispose();
    } catch (_) {}
  });
}

// ============================================================================
// 8. ASYNC WEBGPU ULTRA BOOTSTRAP WITH ERROR BOUNDARY
// ============================================================================
async function precompileAllWebGPUPipelines(targetEngine) {
  if (!targetEngine || !targetEngine.renderer) return;
  const { renderer, scene, camera } = targetEngine;
  const savedVisibility = [];
  try {
    // Temporarily unhide every scene object (Aurora, Diamond, Impact Rings, Quotes, Portals)
    // and run 1 warm-up PostProcessing frame so WebGPU compiles all WGSL pipelines upfront!
    scene.traverse((obj) => {
      savedVisibility.push([obj, obj.visible]);
      obj.visible = true;
    });
    if (typeof renderer.compileAsync === 'function') {
      await renderer.compileAsync(scene, camera);
    }
    targetEngine.renderFrame({ darkFactor: 0.0, auroraEnv: 0.0, warmGrade: 1.0 });
  } catch (err) {
    console.warn('[organ cloud 2.0] WebGPU precompile notice:', err);
  } finally {
    for (let i = 0; i < savedVisibility.length; i++) {
      savedVisibility[i][0].visible = savedVisibility[i][1];
    }
  }
}

async function bootPortalEngine() {
  const hostEl = document.getElementById('stageHost');

  if (window.__COERJ_KIOSK_MODE) {
    document.body.classList.add('kiosk-mode');
  }

  try {
    // 1. Initialize WebGPU Ultra Renderer, 2048px Shadows & TSL Post-Processing
    engine = await createWebGPUUltraEngine({ hostEl, state });

    // 2. Initialize 3D Camera Director & Modular Worlds
    camDirector = createCameraDirector({
      camera: engine.camera,
      dummyLookObj: engine.dummyLookObj,
      getViewportAspect: engine.getViewportAspect,
      getResponsiveFov: engine.getResponsiveFov,
      state
    });

    drone = createAeroDrone({ scene: engine.scene });
    everest = createEverestWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });
    diamondPortal = createDiamondAndPortalWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });

    const aspect = engine.getViewportAspect();
    everest.syncResponsiveScale(aspect);
    diamondPortal.syncResponsiveScale(aspect);

    // Pre-compile all WebGPU WGSL shaders & PostProcessing render pipelines before user taps GO
    await precompileAllWebGPUPipelines(engine);

    // 3. Initialize 24kHz Studio AI Voice & 124 BPM Keynote Audio Engine
    audioEngine = createKeynoteAudioEngine({
      state,
      onStateChange: () => {
        syncAudioBtn();
        syncTapVoiceHint();
      }
    });

    // 4. Sync Bilingual UI, 05 PORTALS Cards & Event Bindings
    syncStaticLanguageCopy();
    renderPortals2026();
    bindEvents();
    audioEngine.prewarmWelcomeVoice();

    // 5. Handle Direct ?view=cards Deep Link
    if (window.__COERJ_PORTAL_SKIP_GATE) {
      enterHimalayanCinemaSeamless(0);
      camDirector.snapToPortals();
      syncAutoFlyBtn();
      updateStoryUI(1.0);
    }

    // 6. Start Native WebGPU Animation Loop
    lastPerfMs = performance.now();
    engine.renderer.setAnimationLoop(frameTick);
  } catch (err) {
    console.error('[organ cloud 2.0] WebGPU Ultra startup failed:', err);
    const isEn = state.lang === 'en';
    showEngineErrorBoundary(
      isEn ? '3D WebGPU Engine Initialization Notice' : 'ไม่สามารถเริ่มต้นเอนจิน 3 มิติ WebGPU Ultra ได้',
      isEn
        ? `Your browser or GPU driver could not initialize the next-generation WebGPU/WebGL2 context (${err && err.message ? err.message : 'Unknown error'}). You can still access the main website directly below.`
        : `เบราว์เซอร์หรือการ์ดจอบนอุปกรณ์นี้ไม่สามารถเปิดใช้งานเอนจิน WebGPU Ultra ได้ (${err && err.message ? err.message : 'ไม่ทราบสาเหตุ'}) พี่สามารถกดเข้าสู่หน้า Website หลักได้โดยตรงจากปุ่มด้านล่างค่ะ`,
      state.lang
    );
  }
}

// Launch cleanly once DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    bootPortalEngine();
  });
} else {
  bootPortalEngine();
}
