/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Module 10 of 10 — Master Orchestrator & 60 FPS Loop)
 * Purpose : Wires config, WebGPU Ultra renderer (Unified Single-Sun IMAX Rig),
 *           Camera Director (Orbital Release -> NASA Low-G Aerobraking Flare ->
 *           Everest 4-Shot Auto-Director -> Close-Up Diamond Heart Collision),
 *           Space Data Center, Stealth Valkyrie X1, Google Earth Real-DEM
 *           Everest World, Aurora/Diamond/Portals, 24kHz Keynote Audio, UI HUD,
 *           and mobile-safe WebGPU pre-compilation into one zero-hitch loop.
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  ENGINE_CONFIG,
  PORTALS,
  UI_COPY,
  QUALITY_PROFILES,
  createInitialState,
  resolvePortalUrl,
  getLensReadout,
  getAltitudeReadout
} from './config.js';
import {
  createWebGPUUltraEngine,
  showEngineErrorBoundary
} from './engine/renderer.js';
import {
  createCameraDirector,
  ORBITAL_TAKEOFF_DURATION,
  PAPER_PROLOGUE_DURATION
} from './engine/cameraDirector.js';
import { createSpaceDataCenter } from './world/spaceDataCenter.js';
import { createAeroDrone } from './world/droneAero.js';
import { createEverestWorld } from './world/everestWorld.js';
import { createDiamondAndPortalWorld } from './world/diamondPortal.js';
import { createKeynoteAudioEngine } from './audio/keynoteAudio.js';

// ============================================================================
// 1. GLOBAL RUNTIME REFERENCES & UI CACHE
// ============================================================================
const state = createInitialState();
state.takeoffDuration = ORBITAL_TAKEOFF_DURATION;
state.phase = 'paper_prologue';
state.prologueClock = 0.0;
state.prologueDuration = PAPER_PROLOGUE_DURATION;
state.cutMistFade = 0.0;

const uiCache = {
  chapter: -1,
  lens: '',
  alt: '',
  portalsInteractive: false,
  camChipText: '',
  fpvOpacity: -1
};

let engine = null;
let camDirector = null;
let drone = null;
let spaceWorld = null;
let everest = null;
let diamondPortal = null;
let audio = null;
let clock = null;
let smoothDt = 0.016;
let smoothCruiseSpeed = 0.024;
let toastTimer = null;
let rafId = null;

// ============================================================================
// 2. NON-BLOCKING TOAST & BILINGUAL UI HELPERS
// ============================================================================
function getCopy() {
  return state.lang === 'en' ? UI_COPY.en : UI_COPY.th;
}

function showToast(msg) {
  try {
    const el = document.getElementById('cinemaToast');
    const tx = document.getElementById('cinemaToastText');
    if (!el || !tx) return;
    tx.textContent = String(msg || '');
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 2500);
  } catch (_) {}
}

function syncAudioBtn() {
  const b = document.getElementById('btnAudio');
  if (!b) return;
  const c = getCopy();
  const live = Boolean(state.audioOn || state.voicePlaying || state.bgmActive);
  b.classList.toggle('is-active', live);
  b.innerHTML = live
    ? `<span class="hud-lbl-full">${c.audioOnFull}</span><span class="hud-lbl-short">🔊</span>`
    : `<span class="hud-lbl-full">${c.audioOffFull}</span><span class="hud-lbl-short">🔇</span>`;
}

function syncAutoFlyBtn() {
  const b = document.getElementById('btnAutoFly');
  if (!b) return;
  const c = getCopy();
  b.classList.toggle('is-active', state.autoFly);
  b.innerHTML = state.autoFly
    ? `<span class="hud-lbl-full">${c.pauseFull}</span><span class="hud-lbl-short">❚❚</span>`
    : `<span class="hud-lbl-full">${c.flyFull}</span><span class="hud-lbl-short">▶</span>`;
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

function updateAmbientChargeUI(pct01) {
  const wrap = document.getElementById('ambientChargeWrap');
  const bar = document.getElementById('chargeFillBar');
  const pctEl = document.getElementById('chargePct');
  const lblEl = document.getElementById('tapLaunchLabel');
  const stEl = document.getElementById('chargeStateLabel');
  if (!wrap) return;

  const p = Math.max(0, Math.min(1, pct01));
  wrap.style.setProperty('--chg', p.toFixed(3));
  if (bar) bar.style.width = `${(p * 100).toFixed(1)}%`;
  if (pctEl) pctEl.textContent = `${Math.round(p * 100)}%`;

  const c = getCopy();
  if (p >= 1.0 && !state.chargeReady) {
    state.chargeReady = true;
    wrap.classList.add('is-ready');
    if (lblEl) lblEl.textContent = c.chargeHintReady;
  } else if (p < 1.0 && stEl) {
    stEl.textContent = c.chargeState;
  }
}

/**
 * Removes the legacy battery icon from #ambientChargeWrap and mounts a
 * borderless, frameless "ข้าม / SKIP" button visible until Portals open.
 */
function setupMinimalLaunchControls() {
  try {
    // 1. Inject CSS to suppress the battery icon immediately & style frameless ข้าม / SKIP
    if (!document.getElementById('coerjFramelessSkipCss')) {
      const style = document.createElement('style');
      style.id = 'coerjFramelessSkipCss';
      style.textContent = `
        #ambientChargeWrap .bat-cell,
        #ambientChargeWrap .bat-icon,
        #ambientChargeWrap .bat-shell,
        #ambientChargeWrap .bat-body,
        #ambientChargeWrap .bat-cap,
        #ambientChargeWrap .bat-nub,
        #ambientChargeWrap .battery-icon,
        #ambientChargeWrap .battery-shell,
        #ambientChargeWrap [class*="bat"],
        #ambientChargeWrap svg {
          display: none !important;
          width: 0 !important;
          margin: 0 !important;
          padding: 0 !important;
        }
        #btnFramelessSkip {
          position: fixed;
          top: max(18px, env(safe-area-inset-top, 18px));
          right: max(20px, env(safe-area-inset-right, 20px));
          z-index: 95;
          background: transparent !important;
          border: none !important;
          outline: none;
          box-shadow: none !important;
          padding: 6px 8px;
          margin: 0;
          color: rgba(236, 248, 255, 0.84);
          font-family: "JetBrains Mono", "Anuphan", -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.14em;
          line-height: 1;
          cursor: pointer;
          user-select: none;
          -webkit-tap-highlight-color: transparent;
          text-shadow: 0 2px 12px rgba(2, 8, 22, 0.88);
          transition: opacity 0.28s ease, color 0.2s ease, transform 0.22s ease;
        }
        #btnFramelessSkip:hover,
        #btnFramelessSkip:focus-visible {
          color: #ffffff;
          transform: translateX(2px);
        }
        #btnFramelessSkip:active {
          transform: scale(0.96);
        }
        body.cinema-active #btnFramelessSkip {
          top: auto;
          right: auto;
          left: 50%;
          bottom: max(16px, env(safe-area-inset-bottom, 16px));
          transform: translateX(-50%);
        }
        body.cinema-active #btnFramelessSkip:hover,
        body.cinema-active #btnFramelessSkip:focus-visible {
          transform: translateX(-50%) translateY(-1px);
        }
        body.portals-open #btnFramelessSkip {
          opacity: 0;
          pointer-events: none;
        }
        body.prologue-active #droneTapZone {
          opacity: 0 !important;
          pointer-events: none !important;
          transition: opacity 0.45s ease;
        }
      `;
      document.head.appendChild(style);
    }

    // 2. Remove the battery icon container cleanly from #ambientChargeWrap DOM
    const wrap = document.getElementById('ambientChargeWrap');
    if (wrap) {
      const firstCell = wrap.querySelector('.bat-cell');
      if (firstCell) {
        let batNode = firstCell;
        while (
          batNode.parentElement &&
          batNode.parentElement !== wrap &&
          !batNode.parentElement.querySelector(
            '#chargeStateLabel, #chargePct, #chargeFillBar, #tapLaunchLabel'
          )
        ) {
          batNode = batNode.parentElement;
        }
        if (batNode !== wrap) {
          batNode.remove();
        }
      }
      wrap
        .querySelectorAll(
          '.bat-cell, .bat-icon, .bat-shell, .bat-body, .bat-cap, .bat-nub, .battery-icon, .battery-shell, [class*="bat"], svg'
        )
        .forEach((el) => el.remove());
    }

    // 3. Mount frameless (ไร้กรอบ) ข้าม / SKIP button
    if (!document.getElementById('btnFramelessSkip')) {
      const skipBtn = document.createElement('button');
      skipBtn.id = 'btnFramelessSkip';
      skipBtn.type = 'button';
      skipBtn.setAttribute('aria-label', 'ข้ามไปยังหน้าพอร์ทัล / Skip to Portals');
      skipBtn.textContent = 'ข้าม / SKIP';
      skipBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        skipDirectlyToPortals();
      });
      document.body.appendChild(skipBtn);
    }
  } catch (_) {}
}

function applyLanguageTexts() {
  const c = getCopy();
  const setT = (id, txt) => {
    const el = document.getElementById(id);
    if (el) el.textContent = txt;
  };

  document.documentElement.setAttribute('lang', state.lang);
  try {
    localStorage.setItem(ENGINE_CONFIG.STORAGE_LANG_KEY, state.lang);
  } catch (_) {}

  setT('chargeStateLabel', c.chargeState);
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
  if (!idxCol || !cardBody) return;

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
  const hiList = isEn ? cur.highlightsEN : cur.highlightsTH;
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
  const closeFn = () => modal.classList.add('hidden');
  document.getElementById('btnCloseIp')?.addEventListener('click', closeFn);
  document.getElementById('btnOkIp')?.addEventListener('click', closeFn);
  modal.onclick = (ev) => {
    if (ev.target === modal) closeFn();
  };
}

// ============================================================================
// 4. PHASE TRANSITIONS (ORBITAL IDLE -> LAUNCH & RE-ENTRY -> EVEREST CINEMA)
// ============================================================================
function triggerDroneTakeoff(withVoice = true) {
  if (state.phase !== 'studio_idle') return;
  if (!state.chargeReady) {
    state.chargeProgress = 1.0;
    updateAmbientChargeUI(1.0);
  }

  state.phase = 'takeoff';
  state.takeoffClock = 0;
  state.takeoffDuration = ORBITAL_TAKEOFF_DURATION;
  state.kioskIdleSec = 0;

  if (camDirector && drone) {
    camDirector.captureTakeoffStart(drone.droneRig.position);
  }

  const tapZone = document.getElementById('droneTapZone');
  if (tapZone) tapZone.classList.add('is-done');

  if (withVoice && audio) {
    audio.playDroneThenFadeToKeynote();
  }
}

function enterHimalayanCinemaSeamless() {
  state.phase = 'cinema';
  state.autoFly = true;
  smoothCruiseSpeed = 0.023;

  const initPose = camDirector.snapToCinemaStart(clock ? clock.elapsedTime : 0);
  drone.handoffToCinema(initPose.look);
  spaceWorld?.updateCinema();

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
  document.body.classList.remove('prologue-active');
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
    // PHASE 0: OPENING PAPER AIRPLANE MOUNTAIN GLIDE -> BLIZZARD UPDRAFT
    //          -> SOARING INTO THE SKY -> MATCH-CUT TO ORBITAL DATA CENTER
    // ========================================================================
    if (state.phase === 'paper_prologue') {
      const mistVeil0 = document.getElementById('whiteMistVeil');
      state.prologueClock += dt;
      const uP = Math.min(1.0, state.prologueClock / state.prologueDuration);

      // Quietly charge battery to 100% during prologue so GO → is ready immediately on cut!
      if (!state.chargeReady) {
        state.chargeProgress = Math.min(1.0, state.chargeProgress + dt * 0.42);
        updateAmbientChargeUI(state.chargeProgress);
      }

      const prologueData = camDirector.updatePaperPrologueFrame(uP, t);

      // Tuck spacecraft, orbital bay & diamond portal cleanly via scale(0.0001)
      drone.droneRig.scale.setScalar(0.0001);
      spaceWorld.updateCinema();
      diamondPortal.updateIdle();

      everest.updatePaperPrologue({
        dt,
        t,
        prologueData,
        cameraPos: engine.camera.position
      });

      engine.updateActLighting({
        dronePos: prologueData.paperPos,
        sunsetStr: Math.max(0.15, 1.0 - prologueData.blizzardIntensity * 0.75),
        auroraEnv: 0.0,
        spaceMode: 0.0,
        reentryHeat: 0.0,
        darkFactor: 0.0
      });

      if (mistVeil0) {
        mistVeil0.style.opacity = prologueData.stormWhiteout.toFixed(3);
      }

      engine.renderFrame({
        darkFactor: 0.0,
        auroraEnv: 0.0,
        warmGrade: 1.0 - prologueData.blizzardIntensity * 0.85
      });

      // Seamless Storm-Whiteout Match-Cut straight to VALKYRIE X1 in Orbital Data Center!
      if (uP >= 1.0) {
        state.phase = 'studio_idle';
        state.cutMistFade = 0.96;
        if (!state.chargeReady) {
          state.chargeProgress = 1.0;
          updateAmbientChargeUI(1.0);
        }
        document.body.classList.remove('prologue-active');
      }
      return;
    }

    // ========================================================================
    // PHASE A: ORBITAL SPACE DATA CENTER -> NASA RE-ENTRY -> AEROBRAKE FLARE
    // ========================================================================
    if (state.phase === 'studio_idle' || state.phase === 'takeoff') {
      const mistVeil = document.getElementById('whiteMistVeil');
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
          chargeProgress: state.chargeProgress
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

        // Smoothly dissolve the storm whiteout veil after Match-Cut into Launch Bay 01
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

      if (mistVeil) mistVeil.style.opacity = takeoffData.mistOpacity.toFixed(3);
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

    // 1. Update C2-Continuous 4-Shot Camera Director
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

    // 2. Act Atmosphere Factors
    const sunsetStr = 1.0 - Math.max(0, Math.min(1, (p - 0.14) / 0.11));
    const cobaltStr =
      Math.max(0, Math.min(1, (p - 0.16) / 0.09)) *
      (1.0 - Math.max(0, Math.min(1, (p - 0.40) / 0.10)));
    const darkFactor = Math.max(0, Math.min(1, (p - 0.56) / 0.13));
    const auroraIn = Math.max(0, Math.min(1, (p - 0.52) / 0.075));
    const auroraOut = 1.0 - Math.max(0, Math.min(1, (p - 0.715) / 0.085));
    const auroraEnv = auroraIn * auroraOut;

    // 3. Update Everest World, Valkyrie Kinematics, Unified-Sun Lighting & Audio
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

    // 4. Update Aurora Corridor, Diamond Crystal Heart & 05 Portals Chamber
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

    // 5. Update Story Overlays & Render WebGPU Ultra Frame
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
      if (Math.abs(dx) > 48) {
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
    showToast(c.camToasts[mode] || c.camToasts.auto);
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

    // Warm-up Pass 1: Orbital Space Data Center + Earth Limb + Stealth Valkyrie X1
    camera.position.set(0.0, 125.1, 256.5);
    camera.lookAt(0.0, 124.8, 240.0);
    camera.updateMatrixWorld();
    targetEngine.renderFrame({ darkFactor: 0.24, auroraEnv: 0.0, warmGrade: 0.08 });

    // Warm-up Pass 2: Google Earth Real-DEM Everest + Aerial Fog + God-Rays
    camera.position.set(1.2, 18.2, 92.0);
    camera.lookAt(0.0, 15.6, 54.0);
    camera.updateMatrixWorld();
    targetEngine.renderFrame({ darkFactor: 0.0, auroraEnv: 0.0, warmGrade: 1.0 });

    // Warm-up Pass 3: Aurora Corridor + Diamond Heart Collision + 05 Portals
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
// 9. ASYNC WEBGPU ULTRA BOOTSTRAP
// ============================================================================
async function bootPortalEngine() {
  const hostEl = document.getElementById('stageHost');

  if (window.__COERJ_KIOSK_MODE) {
    document.body.classList.add('kiosk-mode');
  }

  // Bind all UI controls and language text FIRST (never blocked by GPU/Audio init!)
  setupMinimalLaunchControls();
  if (!window.__COERJ_PORTAL_SKIP_GATE) {
    document.body.classList.add('prologue-active');
  }
  applyLanguageTexts();
  bindEvents();

  let bootStep = 'renderer';
  try {
    engine = await createWebGPUUltraEngine({ hostEl, state });

    bootStep = 'camDirector';
    camDirector = createCameraDirector({
      camera: engine.camera,
      dummyLookObj: engine.dummyLookObj,
      getViewportAspect: engine.getViewportAspect,
      getResponsiveFov: engine.getResponsiveFov,
      state
    });

    bootStep = 'drone';
    drone = createAeroDrone({ scene: engine.scene });

    bootStep = 'spaceWorld';
    spaceWorld = createSpaceDataCenter({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });

    bootStep = 'everest';
    everest = createEverestWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });

    bootStep = 'diamondPortal';
    diamondPortal = createDiamondAndPortalWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });

    const aspect = engine.getViewportAspect();
    everest.syncResponsiveScale(aspect);
    diamondPortal.syncResponsiveScale(aspect);

    bootStep = 'precompile';
    await precompileAllWebGPUPipelines(engine);

    bootStep = 'audio';
    try {
      audio = createKeynoteAudioEngine({
        state,
        onStateChange: () => {
          syncAudioBtn();
          syncTapVoiceHint();
        }
      });
      audio.prewarmWelcomeVoice();
    } catch (audioErr) {
      console.warn('[organ cloud 2.0] Non-fatal audio init warning:', audioErr);
      audio = null;
    }

    bootStep = 'startLoop';
    clock = new THREE.Clock();

    const btnQuality = document.getElementById('btnQuality');
    if (btnQuality) {
      btnQuality.textContent = QUALITY_PROFILES.ultra.label;
    }

    if (window.__COERJ_PORTAL_SKIP_GATE) {
      document.body.classList.remove('prologue-active');
      enterHimalayanCinemaSeamless();
      camDirector.snapToPortals();
      syncAutoFlyBtn();
      updateStoryUI(1.0, drone.getTelemetryState());
    }

    animateLoop();
  } catch (err) {
    console.error(`[organ cloud 2.0] WebGPU Ultra boot failed at [${bootStep}]:`, err);
    const isEn = state.lang === 'en';
    const techReason = `[${bootStep}] ${(err && (err.message || String(err))) || 'Unknown initialization error'}`;
    showEngineErrorBoundary(
      isEn ? 'Unable to start 3D WebGPU Engine' : 'ไม่สามารถเริ่มเอนจิน 3 มิติ WebGPU ได้',
      isEn
        ? 'Your browser or graphics driver blocked WebGPU/WebGL2 initialization. You can still access all Organ Cloud 2.0 platforms directly below.'
        : 'เบราว์เซอร์หรือการ์ดจอของอุปกรณ์นี้ยังไม่เปิดใช้งาน WebGPU/WebGL2 พี่ยังสามารถกดเข้าสู่หน้า Website หลักของ organ cloud 2.0 ได้ทันทีจากปุ่มด้านล่างค่ะ',
      state.lang,
      techReason
    );
  }
}

bootPortalEngine();
