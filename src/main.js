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
// 1. GLOBAL RUNTIME REFERENCES, SAFE DEFAULTS & CACHE-BUST VERSION
// ============================================================================
const MODULE_CACHE_VER = '?v=20261224-2110';
const PAPER_PROLOGUE_DURATION = 11.2;

let THREE = null;
let ENGINE_CONFIG = { STORAGE_LANG_KEY: 'coerj_lang' };
let PORTALS = [];
let UI_COPY = {
  th: {
    chargeState: 'CHARGING X1',
    chargeHintReady: 'แตะเพื่อปล่อยยาน VALKYRIE X1',
    chargeHintLoading: 'กำลังชาร์จพลังงาน AERO-AI X1 • WEBGPU ULTRA',
    audioOnFull: '🔊 เสียงเปิด',
    audioOffFull: '🔇 เสียงปิด',
    pauseFull: '❚❚ พักการบิน',
    flyFull: '▶ บินอัตโนมัติ',
    jumpFull: 'ข้ามไปพอร์ทัล →',
    jumpShort: 'พอร์ทัล',
    camToasts: { auto: '🎬 AUTO DIRECTOR' },
    qualityToasts: { ultra: '⚡ ULTRA', high: 'HIGH' },
    audioStoppedToast: '🔇 ปิดเสียงแล้ว'
  },
  en: {
    chargeState: 'CHARGING X1',
    chargeHintReady: 'TAP TO LAUNCH VALKYRIE X1',
    chargeHintLoading: 'CHARGING AERO-AI X1 • WEBGPU ULTRA',
    audioOnFull: '🔊 Audio ON',
    audioOffFull: '🔇 Audio OFF',
    pauseFull: '❚❚ Pause Fly',
    flyFull: '▶ Auto Fly',
    jumpFull: 'Portals →',
    jumpShort: 'Portals',
    camToasts: { auto: '🎬 AUTO DIRECTOR' },
    qualityToasts: { ultra: '⚡ ULTRA', high: 'HIGH' },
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
  phase: 'paper_prologue',
  autoFly: true,
  letterbox: false,
  audioOn: false,
  voicePlaying: false,
  bgmActive: false,
  chargeProgress: 0.0,
  chargeReady: false,
  takeoffClock: 0.0,
  takeoffDuration: ORBITAL_TAKEOFF_DURATION,
  prologueClock: 0.0,
  prologueDuration: PAPER_PROLOGUE_DURATION,
  cutMistFade: 0.0,
  prologueVoiceStarted: false,
  prologueAutoplayBlocked: false,
  pendingEverestWelcome: false,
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
            ORGAN CLOUD 2.0 • BOOT DIAGNOSTIC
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
    if (rb) rb.addEventListener('click', () => window.location.reload());
  } catch (_) {}
}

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
let paperPrologue = null;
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
        #prologueSoundHint {
          position: fixed;
          left: 50%;
          bottom: max(28px, env(safe-area-inset-bottom, 28px));
          transform: translateX(-50%);
          z-index: 95;
          background: transparent !important;
          border: none !important;
          outline: none;
          box-shadow: none !important;
          padding: 8px 12px;
          color: rgba(242, 250, 255, 0.92);
          font-family: "Anuphan", "JetBrains Mono", -apple-system, BlinkMacSystemFont, sans-serif;
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.06em;
          cursor: pointer;
          opacity: 0;
          pointer-events: none;
          text-shadow: 0 2px 14px rgba(2, 10, 24, 0.85);
          transition: opacity 0.32s ease, transform 0.22s ease;
        }
        #prologueSoundHint.is-show {
          opacity: 1;
          pointer-events: auto;
        }
        #prologueSoundHint:hover {
          color: #ffffff;
          transform: translateX(-50%) translateY(-1px);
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

    // 4. Mount frameless tap-for-sound hint shown ONLY if browser blocks prologue autoplay
    if (!document.getElementById('prologueSoundHint')) {
      const hintBtn = document.createElement('button');
      hintBtn.id = 'prologueSoundHint';
      hintBtn.type = 'button';
      hintBtn.textContent =
        state.lang === 'en' ? '🔊 Tap for Narration' : '🔊 แตะเพื่อเปิดเสียงเล่าเรื่อง';
      hintBtn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        unlockAndStartPrologueNarration();
      });
      document.body.appendChild(hintBtn);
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
  state.pendingEverestWelcome = Boolean(withVoice);
  state.everestBgmStarted = false;
  state.everestWelcomeStarted = false;

  if (camDirector && drone) {
    camDirector.captureTakeoffStart(drone.droneRig.position);
  }

  const tapZone = document.getElementById('droneTapZone');
  if (tapZone) tapZone.classList.add('is-done');

  // Play orbital catapult, jet & re-entry SFX first; defer opening welcome voice
  // and Keynote BGM until the spacecraft glides down into the Everest mountains!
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

  // Safety cue: ensure deferred Everest welcome voice starts if not yet triggered
  if (state.pendingEverestWelcome && !state.everestWelcomeStarted && state.audioOn && audio) {
    state.pendingEverestWelcome = false;
    state.everestBgmStarted = true;
    state.everestWelcomeStarted = true;
    audio.startEverestWelcomeNarration();
  }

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
  document.body.classList.remove('prologue-active');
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
//     Zero cross-module export dependency — works reliably even with browser
//     cache on other world modules!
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

  // 2. Fast 128×128 Edge-Safe FBM Blizzard Wisp Texture (zero boot stall!)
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

  const matPaperTop = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: paperTex,
    roughness: 0.58,
    metalness: 0.04,
    side: THREE.DoubleSide
  });
  const matPaperKeel = new THREE.MeshStandardMaterial({
    color: 0xe4eef8,
    map: paperTex,
    roughness: 0.72,
    metalness: 0.04,
    side: THREE.DoubleSide
  });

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

  // Central V-fold grip keel (+Z = Nose, -Z = Tail, +Y = Up)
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

  // Twin flexing dihedral delta wings with upturned paper wingtips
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

  // Reusable scratch vectors (zero per-frame GC allocations)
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
    const uC = clamp01(uVal);
    const soarT = smoother01((uC - 0.50) / 0.45);
    if (camSpline && typeof camSpline.getPointAt === 'function') {
      camSpline.getPointAt(0.04 + uC * 0.23, tmpBase);
    } else {
      tmpBase.set(1.0 - uC * 1.4, 19.8 + uC * 9.5, 84.0 - uC * 54.0);
    }

    const calmSwayX = Math.sin(uC * Math.PI * 3.4) * (3.1 - portraitT * 0.9) * (1.0 - soarT * 0.62);
    const stormSpiralX = Math.sin(soarT * Math.PI * 2.1) * (3.2 + soarT * 2.3) * soarT;
    const calmBobY = Math.sin(uC * Math.PI * 5.6) * 0.55 * (1.0 - soarT * 0.8);
    const stormClimbY = Math.pow(soarT, 1.48) * 42.0;

    outVec.set(
      tmpBase.x + calmSwayX + stormSpiralX,
      tmpBase.y + 1.65 + calmBobY + stormClimbY,
      tmpBase.z
    );
    return outVec;
  }

  function update(uIn, t) {
    const u = clamp01(uIn);
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    const blz = smoother01((u - 0.44) / 0.18);
    const soar = smoother01((u - 0.50) / 0.45);
    const stormWhiteout = smoother01((u - 0.85) / 0.12) * 0.96;

    root.scale.setScalar(1.0);
    evalPaperPos(u, portraitT, paperPos);

    if (u < 0.98) {
      evalPaperPos(u + 0.02, portraitT, paperLook);
    } else {
      evalPaperPos(0.96, portraitT, tmpPrev);
      paperLook.copy(paperPos).addScaledVector(tmpPrev.subVectors(paperPos, tmpPrev), 1.0);
    }

    const latSlope = (paperLook.x - paperPos.x) / 0.02;
    const calmBank = Math.max(-0.52, Math.min(0.52, -latSlope * 0.036));
    const gustFlutter =
      blz * (Math.sin(t * 9.5) * 0.14 + Math.cos(t * 14.2) * 0.08 + soar * 0.40);
    const paperRoll = calmBank * (1.0 - soar * 0.35) + gustFlutter;
    const paperPitch = 0.04 + Math.sin(t * 2.4) * 0.03 * (1.0 - blz) + soar * 0.32;

    // Position & flex 3D Origami Paper Airplane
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

    // Camera choreography: serene tracking alongside valley glide -> low skyward tilt on storm lift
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

    if (!initialized || u <= 0.012) {
      initialized = true;
      camCur.copy(camGoal);
      lookCur.copy(lookGoal);
      smoothRoll = 0.0;
    } else {
      camCur.lerp(camGoal, 0.14);
      lookCur.lerp(lookGoal, 0.18);
      smoothRoll += (-paperRoll * 0.06 - smoothRoll) * 0.10;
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
      camera.fov += (targetFov - camera.fov) * 0.10;
      camera.updateProjectionMatrix();
    }

    // Update Blizzard Gust Clouds & Updraft Snow Particles
    if (blz > 0.01) {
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
      gustMesh.scale.setScalar(0.0001);
      gustMat.opacity = 0.0;
      for (let b = 0; b < puffCount; b++) {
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
    // PHASE 0: OPENING PAPER AIRPLANE MOUNTAIN GLIDE -> BLIZZARD UPDRAFT
    //          -> SOARING INTO THE SKY -> MATCH-CUT TO ORBITAL DATA CENTER
    // ========================================================================
    if (state.phase === 'paper_prologue') {
      const mistVeil0 = document.getElementById('whiteMistVeil');
      try {
        if (!paperPrologue) {
          throw new Error('Prologue controller unavailable');
        }
        state.prologueClock += dt;
        const uP = Math.min(1.0, state.prologueClock / state.prologueDuration);

        // Quietly charge battery to 100% during prologue so GO → is ready immediately on cut!
        if (!state.chargeReady) {
          state.chargeProgress = Math.min(1.0, state.chargeProgress + dt * 0.42);
          updateAmbientChargeUI(state.chargeProgress);
        }

        const pData = paperPrologue.update(uP, t);

        // Tuck spacecraft, orbital bay & diamond portal cleanly via scale(0.0001)
        drone.droneRig.scale.setScalar(0.0001);
        spaceWorld.updateCinema();
        diamondPortal.updateIdle();

        // Render full Mount Everest landscape & sky behind the paper airplane
        everest.updateOrbitalReveal({
          t,
          cameraPos: engine.camera.position,
          reveal01: 1.0
        });

        // Drive alpine breeze -> howling blizzard gust synced to paper airplane updraft
        audio?.updatePrologueWindAudio?.(pData.blizzardIntensity, true);

        // Blend Everest atmosphere smoothly into howling Himalayan blizzard fog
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

        // Seamless Storm-Whiteout Match-Cut straight to VALKYRIE X1 in Orbital Data Center!
        if (uP >= 1.0) {
          paperPrologue.hide();
          audio?.stopPrologueWindAudio?.();
          setPrologueSoundHintVisible(false);
          state.phase = 'studio_idle';
          state.cutMistFade = 0.96;
          if (!state.chargeReady) {
            state.chargeProgress = 1.0;
            updateAmbientChargeUI(1.0);
          }
          document.body.classList.remove('prologue-active');
        }
        return;
      } catch (prologueErr) {
        console.warn('[organ cloud 2.0] Prologue fallback -> Orbital Data Center:', prologueErr);
        paperPrologue?.hide();
        audio?.stopPrologueWindAudio?.();
        setPrologueSoundHintVisible(false);
        state.phase = 'studio_idle';
        state.cutMistFade = 0.0;
        if (mistVeil0) mistVeil0.style.opacity = '0';
        document.body.classList.remove('prologue-active');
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

      // Start original Keynote BGM & Opening Welcome Voice right as Valkyrie
      // descends from aerobraking flare into the Mount Everest mountain range!
      if (state.pendingEverestWelcome && state.audioOn && audio) {
        if (!state.everestBgmStarted && u >= 0.84) {
          state.everestBgmStarted = true;
          audio.startEverestKeynoteBgm();
        }
        if (
          !state.everestWelcomeStarted &&
          (takeoffData.takeoffStage === 'everest_entry' || u >= 0.89)
        ) {
          state.everestWelcomeStarted = true;
          state.pendingEverestWelcome = false;
          audio.startEverestWelcomeNarration();
        }
      }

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
// 9. ASYNC WEBGPU ULTRA BOOTSTRAP (ZERO STATIC-IMPORT DEADLOCK)
// ============================================================================
async function bootPortalEngine() {
  const hostEl = document.getElementById('stageHost');

  if (window.__COERJ_KIOSK_MODE) {
    document.body.classList.add('kiosk-mode');
  }

  // Run minimal launch UI setup IMMEDIATELY on ms 0 (removes battery icon & mounts ข้าม / SKIP!)
  setupMinimalLaunchControls();

  let bootStep = 'import:three/webgpu';
  let showBoundaryFn = showInlineBootError;

  try {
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
        phase: 'paper_prologue',
        prologueClock: 0.0,
        prologueDuration: PAPER_PROLOGUE_DURATION,
        cutMistFade: 0.0,
        prologueVoiceStarted: false,
        prologueAutoplayBlocked: false,
        pendingEverestWelcome: false,
        everestBgmStarted: false,
        everestWelcomeStarted: false
      });
    }

    // Bind language text & interactive controls immediately once config is ready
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
        audio.prewarmPrologueVoice?.();
        audio.prewarmWelcomeVoice?.();
      } catch (audioErr) {
        console.warn('[organ cloud 2.0] Non-fatal audio init warning:', audioErr);
        audio = null;
      }
    }

    bootStep = 'init:startLoop';
    clock = new THREE.Clock();

    const btnQuality = document.getElementById('btnQuality');
    if (btnQuality) {
      btnQuality.textContent = QUALITY_PROFILES.ultra.label;
    }

    if (window.__COERJ_PORTAL_SKIP_GATE) {
      document.body.classList.remove('prologue-active');
      paperPrologue?.hide();
      enterHimalayanCinemaSeamless();
      camDirector.snapToPortals();
      syncAutoFlyBtn();
      updateStoryUI(1.0, drone.getTelemetryState());
    } else if (state.phase === 'paper_prologue') {
      document.body.classList.add('prologue-active');
      // Attempt automatic 1989 prologue narration immediately (with tap-to-unlock fallback if browser blocks autoplay)
      if (audio && !state.prologueVoiceStarted) {
        state.prologueVoiceStarted = true;
        audio.playPrologueNarration?.({
          fromGesture: false,
          onPlaying: () => setPrologueSoundHintVisible(false),
          onBlocked: () => {
            state.prologueAutoplayBlocked = true;
            setPrologueSoundHintVisible(true);
          }
        });
      }
    }

    animateLoop();
  } catch (err) {
    console.error(`[organ cloud 2.0] WebGPU Ultra boot failed at [${bootStep}]:`, err);
    const isEn = state.lang === 'en';
    const techReason = `[${bootStep}] ${(err && (err.message || String(err))) || 'Unknown initialization error'}`;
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
