/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Module 10 of 10 — Master Zero-GC Orchestrator)
 * Build   : BUILD 19:93 (?v=20261228-2115)
 * Features: 1. 100% Complete Full Code (Zero diff placeholders)
 *           2. Synced Cache Version (?v=20261228-2115) matching index.html &
 *              spaceDataCenter.js (Hollywood Volumetric Cloud-Breach Laser & 770m Earth)
 *           3. Bulletproof Boot Pipeline: per-module import diagnostics,
 *              in-module error boundary fallback (never hangs silently at 0%),
 *              and hard timeouts on GPU probe & pipeline pre-compilation
 *           4. Zero-GC requestAnimationFrame loop (pre-allocated param structs,
 *              cached DOM nodes, single-shot subtitle layout, zero per-frame closures)
 *           5. Clean WebGPU device.lost Recovery & Full Resource dispose()
 *           6. Toggleable Frame Pacing & GPU Timestamp HUD (Press P / click FPS)
 *           7. Single-Language Skip Button ("ข้าม" for TH / "SKIP" for EN),
 *              Synced IMAX Subtitles, Dynamic 2.39:1 -> Fullscreen IMAX Shift,
 *              Google Sheets Visitor Counter & Liquid-Glass 3-Portal Showcase
 * ============================================================================
 */

// ============================================================================
// 1. GLOBAL RUNTIME REFERENCES, SAFE DEFAULTS & BUILD CACHE VERSION
// ============================================================================
const BUILD_TAG = 'BUILD 19:94';
const MODULE_CACHE_VER = '?v=20261228-2140';
const PAPER_PROLOGUE_DURATION = 10.6;
const ORBITAL_TAKEOFF_DURATION = 38.0;
const CINEMA_AUTO_DURATION = 46.0;

if (typeof window !== 'undefined') {
  window.__COERJ_MAIN_BOOTED = true;
}

let engine = null;
let camDirector = null;
let everest = null;
let drone = null;
let spaceWorld = null;
let diamondPortal = null;
let audio = null;
let portalsCatalog = [];
let showBoundaryFn = null;

let rafId = 0;
let lastFrameMs = 0;
let isDisposed = false;
let toastTimer = 0;
let unifiedNarrationStarted = false;

// Master Application State
const state = {
  phase: 'pearl_gate', // 'pearl_gate' | 'paper_prologue' | 'orbital_takeoff' | 'cinema'
  lang: 'th',
  audioOn: true,
  voicePlaying: false,
  bgmActive: false,
  autoFly: true,
  letterboxOn: true,
  subtitlesOn: true,
  ultra: true,
  qualityTier: 'ultra',
  userOverrodeQuality: false,
  deviceTierInfo: null,
  gpuBackend: 'WebGPU',
  camMode: 'auto',

  // Normalized timeline progress & smoothed physics
  progress: 0.0,
  midProgress: 0.0,
  targetProgress: 0.0,
  scrollVel: 0.0,
  cinemaElapsed: 0.0,
  prologueElapsed: 0.0,
  takeoffElapsed: 0.0,

  activeShot: 'atmo_descent',
  lastShot: 'atmo_descent',
  fpvBlend: 0.0,
  impactTriggered: false,
  impactPulse: 0.0,
  impactShock: 0.0,
  cutFlash: 0.0,

  // Pointer parallax
  rawMouseX: 0.0,
  rawMouseY: 0.0,
  smoothMouseX: 0.0,
  smoothMouseY: 0.0,

  // Boot & Portal selection
  bootProgress: 0.0,
  bootTargetProgress: 0.05,
  chargeProgress: 0.0,
  chargeReady: false,
  activePortalIdx: 0,

  // FPS HUD counters
  fpsDisplay: 60,
  fpsFrames: 0,
  fpsAccum: 0.0
};

// UI Diff Cache (prevents redundant DOM mutations inside requestAnimationFrame)
const uiCache = {
  chapter: -1,
  lens: '',
  alt: '',
  portalsInteractive: false,
  dayScrimOpacity: -1,
  subtitleGeomApplied: false,
  lastSubtitleText: '',
  perfHudOpen: false,
  lastPerfHudMs: 0,
  creditVisible: false
};

// Cached DOM References (eliminates document.getElementById inside rAF!)
const domCache = {
  ready: false,
  fpsReadout: null,
  lensReadout: null,
  altReadout: null,
  captionRidgeHero: null,
  captionHeart: null,
  portalsOverlay: null,
  fpvHudOverlay: null,
  imaxOpeningCredit: null,
  imaxCreditKicker: null,
  imaxCreditYear: null,
  imaxSubtitleBar: null,
  flightVoiceChip: null,
  btnForceVoiceChip: null,
  gpuPerfHud: null,
  daylightContrastScrim: null,
  whiteMistVeil: null,
  cinemaCutFlash: null,
  floatingSkipBtn: null,
  goBtnLabel: null,
  gateHintText: null,
  chapterBtns: null
};

function initDomCache() {
  domCache.fpsReadout = document.getElementById('fpsReadout');
  domCache.lensReadout = document.getElementById('lensReadout');
  domCache.altReadout = document.getElementById('altReadout');
  domCache.captionRidgeHero = document.getElementById('captionRidgeHero');
  domCache.captionHeart = document.getElementById('captionHeart');
  domCache.portalsOverlay = document.getElementById('portalsOverlay');
  domCache.fpvHudOverlay = document.getElementById('fpvHudOverlay');
  domCache.imaxOpeningCredit = document.getElementById('imaxOpeningCredit');
  domCache.imaxCreditKicker = document.getElementById('imaxCreditKicker');
  domCache.imaxCreditYear = document.getElementById('imaxCreditYear');
  domCache.imaxSubtitleBar = document.getElementById('imaxSubtitleBar');
  domCache.flightVoiceChip = document.getElementById('flightVoiceChip');
  domCache.btnForceVoiceChip = document.getElementById('btnForceVoiceChip');
  domCache.gpuPerfHud = document.getElementById('gpuPerfHud');
  domCache.daylightContrastScrim = document.getElementById('daylightContrastScrim');
  domCache.whiteMistVeil = document.getElementById('whiteMistVeil');
  domCache.cinemaCutFlash = document.getElementById('cinemaCutFlash');
  domCache.floatingSkipBtn = document.getElementById('floatingSkipBtn');
  domCache.goBtnLabel = document.getElementById('goBtnLabel');
  domCache.gateHintText = document.getElementById('gateHintText');
  domCache.chapterBtns = document.querySelectorAll('.chapter-dot-btn');
  domCache.ready = true;
}

// Pre-Allocated Zero-GC Parameter Structs (reused every frame inside rAF)
const rtLightParams = {
  dronePos: null,
  sunsetStr: 0.0,
  auroraEnv: 0.0,
  spaceMode: 0.0,
  reentryHeat: 0.0,
  darkFactor: 0.0
};
const rtRenderParams = {
  darkFactor: 0.0,
  auroraEnv: 0.0,
  warmGrade: 1.0,
  spaceMode: 0.0,
  aberration: 0.0,
  macroDof: 0.0,
  sunGlare: 0.0,
  timeSec: 0.0
};
const rtLaunchParams = {
  dt: 0.016,
  t: 0.0,
  cameraPos: null,
  dronePos: null,
  droneQuat: null,
  velDir: null,
  clampRetract: 0.0,
  plungeProgress: 0.0,
  reentryHeat: 0.0,
  meteorTail: 0.0,
  sonicShock: 0.0,
  reentryBackdrop: 0.0,
  snowWindIntensity: 0.0,
  cloudBreach: 0.0,
  spaceFade: 1.0,
  fiberPower: 0.0,
  aoPatPower: 0.0,
  modPower: 0.0,
  beaconPower: 0.0,
  uplinkPower: 0.0,
  oislPower: 0.0,
  returnBeamPower: 0.0
};
const rtDronePoseParams = {
  dt: 0.016,
  t: 0.0,
  p: 0.0,
  activeShot: 'atmo_descent',
  showFlyingDrone: false,
  droneVisibleFactor: 0.0,
  droneWorldPos: null,
  droneLookTarget: null,
  droneScaleTarget: 0.0,
  camPos: null,
  scrollVel: 0.0,
  auroraEnv: 0.0,
  snowWindIntensity: 0.0,
  thermoAurora: 0.0,
  mesospherePlasma: 0.0,
  stratoOzone: 0.0,
  tropoCloud: 0.0
};
const rtEverestParams = {
  t: 0.0,
  p: 0.0,
  cameraPos: null,
  dronePos: null,
  sunsetStr: 0.0,
  cobaltStr: 0.0,
  auroraEnv: 0.0,
  darkFactor: 0.0,
  thermoAurora: 0.0,
  mesospherePlasma: 0.0,
  stratoOzone: 0.0,
  tropoCloud: 0.0
};
const rtDiamondParams = {
  t: 0.0,
  p: 0.0,
  auroraIn: 0.0,
  auroraEnv: 0.0,
  darkFactor: 0.0,
  impactPulse: 0.0,
  impactShock: 0.0,
  smoothMouseX: 0.0,
  smoothMouseY: 0.0,
  safeDiamondZ: -148.0,
  aspect: 1.6
};
const rtTelemScratch = { lensStr: '', altStr: '' };
const rtHeartImpactCb = () => {
  if (audio && typeof audio.playHeartImpactSfx === 'function') {
    audio.playHeartImpactSfx();
  }
};
const rtCinemaFrameReq = { dt: 0.016, t: 0.0, p: 0.0, onHeartImpact: rtHeartImpactCb };
const rtTakeoffPoseReq = { dt: 0.016, t: 0.0, takeoffData: null, camPos: null };
const rtIdlePoseReq = { dt: 0.016, t: 0.0, idlePose: null, chargeProgress: 0.0, camPos: null };
const rtPrologueEverestReq = { dt: 0.016, t: 0.0, prologueData: null, cameraPos: null };
const rtOrbitalRevealReq = { t: 0.0, cameraPos: null, reveal01: 1.0 };
const rtSpaceIdleReq = { dt: 0.016, t: 0.0, cameraPos: null, chargeProgress: 0.0 };

// ============================================================================
// 2. MATH, ASYNC & BOOT DIAGNOSTIC HELPERS
// ============================================================================
function clamp01(v) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(v) ? v : 0.0));
}

function quinticEase(v) {
  const c = clamp01(v);
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
}

function yieldFrame() {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}

function withTimeout(promise, ms, fallbackVal = null) {
  let timer = 0;
  return Promise.race([
    promise,
    new Promise((resolve) => {
      timer = setTimeout(() => resolve(fallbackVal), ms);
    })
  ]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function setBootProgressUi(ratio01, statusText = '') {
  const r = clamp01(ratio01);
  state.bootTargetProgress = Math.max(state.bootTargetProgress, r);
  state.bootProgress = Math.max(state.bootProgress, r * 0.92);
  if (domCache.goBtnLabel && !state.chargeReady) {
    domCache.goBtnLabel.textContent = `${Math.min(99, Math.round(r * 100))}%`;
  }
  if (statusText && domCache.gateHintText && !state.chargeReady) {
    domCache.gateHintText.textContent = statusText;
  }
}

/**
 * Built-in Inline Error Boundary Fallback (guaranteed to render cleanly even
 * if renderer.js fails to import due to 404 or network issue).
 */
function displayBootError(title, detail, techReason = '') {
  try {
    if (typeof window.__COERJ_REPORT_BOOT_ERR === 'function') {
      window.__COERJ_REPORT_BOOT_ERR(techReason || detail);
    }
  } catch (_) {}

  if (typeof showBoundaryFn === 'function') {
    showBoundaryFn(title, detail, state.lang, techReason);
    return;
  }

  try {
    const safeEscape = (s) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    let host = document.getElementById('engineFatalNotice');
    if (!host) {
      host = document.createElement('div');
      host.id = 'engineFatalNotice';
      document.body.appendChild(host);
    }
    const isEn = state.lang === 'en';
    host.classList.remove('hidden');
    host.style.cssText =
      'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(4,10,24,0.88);backdrop-filter:blur(12px);';
    host.innerHTML = `
      <div style="max-width:520px;width:100%;padding:24px;border-radius:20px;background:rgba(10,20,40,0.94);border:1px solid rgba(125,211,252,0.28);color:#f8fafc;display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="width:10px;height:10px;border-radius:9999px;background:#fbbf24;display:inline-block;"></span>
          <span style="font-family:monospace;font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#7dd3fc;">ORGAN CLOUD 2.0 • BOOT BOUNDARY</span>
        </div>
        <h2 style="font-size:19px;font-weight:600;margin:0;color:#ffffff;">${safeEscape(title)}</h2>
        <p style="font-size:13px;color:#cbd5e1;line-height:1.6;margin:0;">${safeEscape(detail)}</p>
        ${
          techReason
            ? `<div style="font-family:monospace;font-size:11px;color:#fde68a;background:rgba(0,0,0,0.45);border:1px solid rgba(255,255,255,0.12);border-radius:10px;padding:10px 12px;word-break:break-word;">${safeEscape(techReason)}</div>`
            : ''
        }
        <div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.14);">
          <a href="./website.html?lang=${encodeURIComponent(state.lang)}" style="padding:8px 16px;border-radius:9999px;background:#ffffff;color:#0f172a;font-size:12px;font-weight:600;text-decoration:none;">
            ${isEn ? 'Open Main Website →' : 'เข้าสู่หน้า Website หลัก →'}
          </a>
          <button id="btnFallbackBootReload" type="button" style="padding:8px 14px;border-radius:9999px;background:rgba(255,255,255,0.1);color:#f8fafc;border:1px solid rgba(255,255,255,0.2);font-size:12px;cursor:pointer;">
            ${isEn ? '↺ Reload' : '↺ โหลดใหม่'}
          </button>
        </div>
      </div>
    `;
    const rb = document.getElementById('btnFallbackBootReload');
    if (rb) {
      rb.addEventListener('click', () => {
        const u = new URL(window.location.href);
        u.searchParams.set('_cb', String(Date.now()));
        window.location.replace(u.toString());
      });
    }
  } catch (_) {}
}

function showToast(msg, durationMs = 2400) {
  const el = document.getElementById('cinemaToast');
  const txt = document.getElementById('cinemaToastText');
  if (!el || !txt) return;
  el.classList.remove('bottom-12');
  el.style.setProperty('bottom', 'auto', 'important');
  el.style.setProperty('height', 'auto', 'important');
  txt.textContent = String(msg || '');
  el.classList.add('is-show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('is-show');
  }, durationMs);
}

// ============================================================================
// 3. SYNCED IMAX SUBTITLES (TH / EN)
// ============================================================================
const SUBTITLE_CUES = {
  prologue: {
    th: 'หลายปีมาแล้ว ตั้งแต่ปี 1989 เมื่อโรงพยาบาลราชวิถี สามารถผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันเป็นแห่งแรกของประเทศไทย',
    en: 'Many years ago, since 1989, when Rajavithi Hospital achieved Thailand’s first simultaneous heart and lung transplantation.'
  },
  unified: {
    th: [
      { ratio: 0.00, text: 'และในวันนี้ ปี 2027 สืบสานความเป็นที่ 1 แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์' },
      { ratio: 0.17, text: 'ขอต้อนรับทุกท่านเข้าสู่ ออร์แกน คลาวด์ 2.0 ศูนย์รวมความรู้ด้านการรับบริจาคและปลูกถ่ายอวัยวะ ที่ผสานเทคโนโลยีดิจิทัลให้เข้าถึงได้ทุกที่ทุกเวลา' },
      { ratio: 0.35, text: 'สำรวจกายวิภาค 3 มิติ ครบทั้ง 8 อวัยวะสำคัญ เพื่อการเรียนรู้ความสำคัญอย่างลึกซึ้ง' },
      { ratio: 0.49, text: 'พร้อมระบบอีเลิร์นนิง ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริง ในห้องปฏิบัติการ AI Skill Lab' },
      { ratio: 0.64, text: 'รวมถึงติดตามกำหนดการประชุมวิชาการ และโครงการอบรมที่จัดต่อเนื่องทุกปี' },
      { ratio: 0.76, text: 'เพราะการบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึง 8 ชีวิต' },
      { ratio: 0.89, text: 'ขอเชิญทุกท่านเลือกเข้าสู่ประสบการณ์แต่ละส่วน ทั้งเว็บไซต์หลัก AI Skill Lab และกำหนดการประชุมวิชาการ ได้ที่หน้าจอนี้เลยค่ะ' }
    ],
    en: [
      { ratio: 0.00, text: 'And today, in 2027, continuing our legacy as Thailand’s first — by the Center of Excellence in Organ Transplantation, Rajavithi Hospital.' },
      { ratio: 0.17, text: 'Welcome to Organ Cloud 2.0 — your central hub for organ donation and transplantation knowledge, accessible anytime, anywhere.' },
      { ratio: 0.35, text: 'Explore 3D anatomy across all 8 vital organs for deeper medical understanding.' },
      { ratio: 0.49, text: 'Practice clinical communication and real-world simulations inside our e-Learning AI Skill Lab.' },
      { ratio: 0.64, text: 'Follow our annual academic conferences and continuing medical training programs.' },
      { ratio: 0.76, text: 'Because organ donation is a profound gift — one donor can give a second chance at life to up to 8 people.' },
      { ratio: 0.89, text: 'Explore our Website, AI Skill Lab, and Academic Program right from this portal. Thank you.' }
    ]
  }
};

function updateCinemaSubtitles() {
  const bar = domCache.imaxSubtitleBar;
  if (!bar) return;

  if (!uiCache.subtitleGeomApplied) {
    uiCache.subtitleGeomApplied = true;
    bar.style.setProperty('left', '4vw', 'important');
    bar.style.setProperty('right', '4vw', 'important');
    bar.style.setProperty('margin-inline', 'auto', 'important');
    bar.style.setProperty('width', 'fit-content', 'important');
    bar.style.setProperty('max-width', 'min(92vw, 720px)', 'important');
    bar.style.setProperty('padding', '8px 16px', 'important');
    bar.style.setProperty('border-radius', '12px', 'important');
  }

  if (!state.subtitlesOn || state.phase === 'pearl_gate' || uiCache.portalsInteractive) {
    if (uiCache.lastSubtitleText !== '') {
      uiCache.lastSubtitleText = '';
      bar.classList.remove('is-visible');
    }
    return;
  }

  const langKey = state.lang === 'en' ? 'en' : 'th';
  let nextText = '';

  const narr = audio && typeof audio.getNarrationState === 'function' ? audio.getNarrationState() : null;
  if (narr && narr.active) {
    if (narr.phase === 'prologue') {
      nextText = SUBTITLE_CUES.prologue[langKey];
    } else if (narr.phase === 'unified') {
      const list = SUBTITLE_CUES.unified[langKey];
      const ratio = narr.duration > 0 ? clamp01(narr.currentTime / narr.duration) : 0.0;
      for (let i = list.length - 1; i >= 0; i--) {
        if (ratio >= list[i].ratio) {
          nextText = list[i].text;
          break;
        }
      }
    }
  } else if (state.phase === 'paper_prologue' && state.prologueElapsed > 0.6 && state.prologueElapsed < 9.5) {
    nextText = SUBTITLE_CUES.prologue[langKey];
  } else if (state.phase === 'orbital_takeoff' && state.takeoffElapsed > 16.0) {
    const list = SUBTITLE_CUES.unified[langKey];
    nextText = state.takeoffElapsed > 27.0 ? list[1].text : list[0].text;
  } else if (state.phase === 'cinema' && state.progress < 0.88) {
    const list = SUBTITLE_CUES.unified[langKey];
    const p = state.progress;
    if (p < 0.16) nextText = list[1].text;
    else if (p < 0.38) nextText = list[2].text;
    else if (p < 0.54) nextText = list[3].text;
    else if (p < 0.69) nextText = list[4].text;
    else nextText = list[5].text;
  }

  if (nextText !== uiCache.lastSubtitleText) {
    uiCache.lastSubtitleText = nextText;
    if (nextText) {
      bar.textContent = nextText;
      bar.classList.add('is-visible');
    } else {
      bar.classList.remove('is-visible');
    }
  }
}

// ============================================================================
// 4. TELEMETRY, DIAGNOSTICS HUD, DAYLIGHT SCRIM & STORY UI
// ============================================================================
function setDaylightContrastScrim(alpha01) {
  const el = domCache.daylightContrastScrim;
  if (!el) return;
  const rounded = Math.round(clamp01(alpha01) * 100) / 100;
  if (rounded !== uiCache.dayScrimOpacity) {
    uiCache.dayScrimOpacity = rounded;
    el.style.opacity = String(rounded);
  }
}

function computeLiveTelemetryStrings(p, activeShot, cinemaFrame, outObj) {
  if (p >= 0.892) {
    outObj.lensStr = '28MM SPATIAL PORTALS';
    outObj.altStr = 'ORGAN CLOUD 2.0 • SPATIAL PORTALS';
    return outObj;
  }
  if (activeShot === 'diamond' || p >= 0.714) {
    outObj.lensStr = '50MM MACRO DIAMOND • n=2.417';
    outObj.altStr = 'THE GIFT OF LIFE • CRYSTAL HEART';
    return outObj;
  }

  const idx =
    cinemaFrame && typeof cinemaFrame.atmoLayerIdx === 'number' ? cinemaFrame.atmoLayerIdx : 0;
  const altKm =
    cinemaFrame && typeof cinemaFrame.atmoAltKm === 'number' ? cinemaFrame.atmoAltKm : 500;
  const altLabel = altKm >= 20 ? `${Math.round(altKm)} KM` : `${altKm.toFixed(1)} KM`;

  if (idx === 0) {
    outObj.lensStr = 'LAYER 01 • EXOSPHERE (29.25° LASER)';
    outObj.altStr = `ALT ${altLabel} • VACUUM ORBIT`;
  } else if (idx === 1) {
    outObj.lensStr = 'LAYER 02 • THERMOSPHERE (POLAR AURORA)';
    outObj.altStr = `ALT ${altLabel} • IONOSPHERE`;
  } else if (idx === 2) {
    outObj.lensStr = 'LAYER 03 • MESOSPHERE (1,800°C PLASMA)';
    outObj.altStr = `ALT ${altLabel} • NOCTILUCENT ZONE`;
  } else if (idx === 3) {
    outObj.lensStr = 'LAYER 04 • STRATOSPHERE (OZONE / EVEREST)';
    outObj.altStr = `ALT ${altLabel} • HIMALAYAS BELOW`;
  } else {
    outObj.lensStr = 'LAYER 05 • TROPOSPHERE (CLOUD DECK)';
    outObj.altStr = `ALT ${altLabel} • DIAMOND IMPACT LOCK`;
  }
  return outObj;
}

function togglePerfDiagnosticsHud() {
  uiCache.perfHudOpen = !uiCache.perfHudOpen;
  const el = domCache.gpuPerfHud || document.getElementById('gpuPerfHud');
  if (el) {
    el.classList.toggle('hidden', !uiCache.perfHudOpen);
  }
  if (uiCache.perfHudOpen) updatePerfDiagnosticsHud(performance.now(), true);
}

function updatePerfDiagnosticsHud(nowMs, force = false) {
  if (!uiCache.perfHudOpen || !engine || typeof engine.getPerfStats !== 'function') return;
  if (!force && nowMs - uiCache.lastPerfHudMs < 480) return;
  uiCache.lastPerfHudMs = nowMs;

  const el = domCache.gpuPerfHud || document.getElementById('gpuPerfHud');
  if (!el) return;
  const s = engine.getPerfStats();
  const caps = typeof engine.getDeviceCapabilities === 'function' ? engine.getDeviceCapabilities() : null;
  const tsText =
    s.timestampSupported && s.gpuMainMs >= 0
      ? `GPU Main ${s.gpuMainMs.toFixed(2)}ms | Post ${Math.max(0, s.gpuPostMs).toFixed(2)}ms`
      : 'GPU TS: N/A (CPU frame pacing active)';

  el.textContent =
    `${state.gpuBackend} ${String(state.qualityTier).toUpperCase()} • DPR ${caps ? caps.effectiveDpr.toFixed(2) : '?'}\n` +
    `FPS ${s.fps} | Avg ${s.avgMs.toFixed(1)}ms | p95 ${s.p95Ms.toFixed(1)}ms | p99 ${s.p99Ms.toFixed(1)}ms\n` +
    `Draws ${s.drawCalls} | Tris ${s.triangles} | Dispatches ${s.dispatches} | Jank ${s.jankSpikes}\n` +
    `${tsText}  (Press P to close)`;
}

function syncFloatingSkipVisibility() {
  const btn = domCache.floatingSkipBtn;
  if (!btn) return;
  const show = state.phase === 'paper_prologue' || state.phase === 'orbital_takeoff';
  btn.classList.toggle('is-visible', show);
  btn.textContent = state.lang === 'en' ? 'SKIP' : 'ข้าม';
}

function updateOpeningCredit(uPrologue) {
  const el = domCache.imaxOpeningCredit;
  if (!el) return;
  const show = state.phase === 'paper_prologue' && uPrologue > 0.04 && uPrologue < 0.44;
  if (show !== uiCache.creditVisible) {
    uiCache.creditVisible = show;
    el.style.opacity = show ? '1' : '0';
  }
}

function syncTapVoiceHint() {
  const chip = domCache.flightVoiceChip;
  if (!chip) return;
  chip.classList.remove('is-visible');
}

function updateStoryUI(p, telem, darkFactor = 0.0, cinemaFrame = null) {
  void telem;
  const pClamped = clamp01(Number(p) || 0.0);

  const brightAtmo =
    cinemaFrame && state.phase === 'cinema' && pClamped < 0.892
      ? Math.max((cinemaFrame.stratoOzone || 0.0) * 0.55, (cinemaFrame.tropoCloud || 0.0) * 0.85) *
        (1.0 - darkFactor * 0.72)
      : 0.0;
  setDaylightContrastScrim(brightAtmo);

  const captionHeart = domCache.captionHeart;
  if (captionHeart) {
    const heartIn = quinticEase(clamp01((pClamped - 0.708) / 0.042));
    const heartOut = 1.0 - quinticEase(clamp01((pClamped - 0.842) / 0.042));
    const heartOp = state.phase === 'cinema' ? heartIn * heartOut : 0.0;
    captionHeart.style.opacity = heartOp > 0.005 ? heartOp.toFixed(3) : '0';
  }

  const portalsEl = domCache.portalsOverlay;
  const openPortals = state.phase === 'cinema' && pClamped >= 0.892;
  if (portalsEl) {
    const portalAlpha = openPortals ? quinticEase(clamp01((pClamped - 0.892) / 0.055)) : 0.0;
    portalsEl.classList.toggle('is-interactive', openPortals && portalAlpha > 0.35);
    portalsEl.style.opacity = portalAlpha > 0.004 ? portalAlpha.toFixed(3) : '0';
    portalsEl.style.visibility = portalAlpha > 0.004 ? 'visible' : 'hidden';
    portalsEl.style.pointerEvents = openPortals && portalAlpha > 0.35 ? 'auto' : 'none';
  }
  if (uiCache.portalsInteractive !== openPortals) {
    uiCache.portalsInteractive = openPortals;
    document.body.classList.toggle('portals-open', openPortals);
    if (openPortals) renderPortals2026();
    syncTapVoiceHint();
  }

  let chapIdx = 0;
  if (pClamped >= 0.892) chapIdx = 6;
  else if (pClamped >= 0.706) chapIdx = 5;
  else if (pClamped >= 0.560) chapIdx = 4;
  else if (pClamped >= 0.420) chapIdx = 3;
  else if (pClamped >= 0.280) chapIdx = 2;
  else if (pClamped >= 0.140) chapIdx = 1;

  if (uiCache.chapter !== chapIdx) {
    uiCache.chapter = chapIdx;
    const btns = domCache.chapterBtns;
    if (btns) {
      for (let i = 0; i < btns.length; i++) {
        btns[i].classList.toggle('is-active', i === chapIdx);
      }
    }
  }

  computeLiveTelemetryStrings(pClamped, state.activeShot, cinemaFrame, rtTelemScratch);
  if (uiCache.lens !== rtTelemScratch.lensStr) {
    uiCache.lens = rtTelemScratch.lensStr;
    if (domCache.lensReadout) domCache.lensReadout.textContent = rtTelemScratch.lensStr;
  }
  if (uiCache.alt !== rtTelemScratch.altStr) {
    uiCache.alt = rtTelemScratch.altStr;
    if (domCache.altReadout) domCache.altReadout.textContent = rtTelemScratch.altStr;
  }
}

// ============================================================================
// 5. LIQUID-GLASS 3-PORTAL SHOWCASE & BILINGUAL UI SYNCHRONIZATION
// ============================================================================
const FALLBACK_PORTALS = [
  {
    id: 'website',
    num: '01',
    accentHex: 0x38bdf8,
    ringHex: 0x2dd4bf,
    tag: 'KNOWLEDGE HUB & 3D ANATOMY',
    titleTh: 'เว็บไซต์หลัก & กายวิภาค 3 มิติ',
    titleEn: 'Main Website & 3D Anatomy',
    descTh: 'ศูนย์รวมความรู้ด้านการรับบริจาคและปลูกถ่ายอวัยวะ พร้อมสำรวจกายวิภาค 3 มิติ ครบ 8 อวัยวะสำคัญ',
    descEn: 'Central hub for organ donation and transplantation knowledge with interactive 3D anatomy of all 8 vital organs.',
    featuresTh: ['กายวิภาค 3 มิติ 8 อวัยวะสำคัญ', 'คู่มือการรับบริจาคอวัยวะ', 'ข้อมูลศูนย์ความเป็นเลิศฯ ราชวิถี', 'รองรับภาษาไทย / English'],
    featuresEn: ['3D Explorer for 8 Vital Organs', 'Organ Donation Clinical Guide', 'Rajavithi COE Transplant Hub', 'Bilingual TH / EN Support'],
    ctaTh: 'เข้าสู่ Website หลัก →',
    ctaEn: 'Open Main Website →',
    url: './website.html'
  },
  {
    id: 'aiskill',
    num: '02',
    accentHex: 0x2dd4bf,
    ringHex: 0x38bdf8,
    tag: 'E-LEARNING & SIMULATION',
    titleTh: 'ห้องปฏิบัติการ AI Skill Lab',
    titleEn: 'AI Skill Lab & e-Learning',
    descTh: 'ระบบอีเลิร์นนิงฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริงด้านการรับบริจาคอวัยวะด้วย AI',
    descEn: 'Interactive e-Learning platform for practicing clinical communication and real-world AI simulations.',
    featuresTh: ['จำลองบทสนทนา AI เสมือนจริง', 'บทเรียน e-Learning เชิงลึก', 'ประเมินผลทักษะการสื่อสาร', 'เรียนรู้ได้ทุกที่ทุกเวลา'],
    featuresEn: ['Real-World AI Roleplay Lab', 'Structured Clinical e-Learning', 'Communication Skill Feedback', 'Accessible Anytime, Anywhere'],
    ctaTh: 'เข้าสู่ AI Skill Lab →',
    ctaEn: 'Launch AI Skill Lab →',
    url: './website.html#ai-skill-lab'
  },
  {
    id: 'program',
    num: '03',
    accentHex: 0x818cf8,
    ringHex: 0x38bdf8,
    tag: 'ANNUAL CONFERENCES & TRAINING',
    titleTh: 'กำหนดการประชุมวิชาการ',
    titleEn: 'Academic Program & Training',
    descTh: 'ติดตามกำหนดการประชุมวิชาการ โครงการอบรมพยาบาลผู้ประสานงาน และกิจกรรมวิชาการประจำปี',
    descEn: 'Follow annual academic conferences, transplant coordinator workshops, and continuing medical training.',
    featuresTh: ['ตารางประชุมวิชาการประจำปี', 'โครงการอบรมต่อเนื่อง', 'ลงทะเบียนออนไลน์', 'ดาวน์โหลดเอกสารประกอบ'],
    featuresEn: ['Annual Conference Schedule', 'Continuing Medical Workshops', 'Online Registration Portal', 'Downloadable Course Materials'],
    ctaTh: 'ดูกำหนดการประชุม →',
    ctaEn: 'View Academic Program →',
    url: './website.html#program'
  }
];

function getNormalizedPortals() {
  if (Array.isArray(portalsCatalog) && portalsCatalog.length > 0) {
    return portalsCatalog.map((p, idx) => {
      const fb = FALLBACK_PORTALS[idx] || FALLBACK_PORTALS[0];
      return {
        id: p.id || fb.id,
        num: p.num || `0${idx + 1}`,
        accentHex: typeof p.accentHex === 'number' ? p.accentHex : fb.accentHex,
        ringHex: typeof p.ringHex === 'number' ? p.ringHex : fb.ringHex,
        tag: p.tag || p.badge || fb.tag,
        titleTh: (p.th && p.th.title) || p.titleTh || p.title || fb.titleTh,
        titleEn: (p.en && p.en.title) || p.titleEn || p.title || fb.titleEn,
        descTh: (p.th && p.th.desc) || p.descTh || p.desc || fb.descTh,
        descEn: (p.en && p.en.desc) || p.descEn || p.desc || fb.descEn,
        featuresTh: (p.th && p.th.features) || p.featuresTh || fb.featuresTh,
        featuresEn: (p.en && p.en.features) || p.featuresEn || fb.featuresEn,
        ctaTh: (p.th && p.th.cta) || p.ctaTh || fb.ctaTh,
        ctaEn: (p.en && p.en.cta) || p.ctaEn || fb.ctaEn,
        url: p.url || p.href || fb.url
      };
    });
  }
  return FALLBACK_PORTALS;
}

function renderPortals2026() {
  const list = getNormalizedPortals();
  const idx = Math.max(0, Math.min(list.length - 1, state.activePortalIdx));
  state.activePortalIdx = idx;
  const active = list[idx];
  const isEn = state.lang === 'en';

  const indexHost = document.getElementById('portalIndexList');
  if (indexHost) {
    indexHost.innerHTML = '';
    list.forEach((item, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `portal-index-btn${i === idx ? ' is-active' : ''}`;
      btn.innerHTML = `
        <div class="min-w-0">
          <div class="font-mono-clean text-[9px] tracking-widest text-sky-300">${item.num}</div>
          <div class="text-xs sm:text-sm font-semibold truncate">${isEn ? item.titleEn : item.titleTh}</div>
        </div>
        <span class="portal-idx-arrow text-sky-300 text-xs">→</span>
      `;
      btn.addEventListener('click', () => {
        state.activePortalIdx = i;
        renderPortals2026();
      });
      indexHost.appendChild(btn);
    });
  }

  const setText = (id, v) => {
    const el = document.getElementById(id);
    if (el) el.textContent = v;
  };
  setText('portalsHeading', isEn ? 'Select Experience' : 'เลือกประสบการณ์');
  setText('portalCardBadge', `${active.num} / 0${list.length} • PORTAL`);
  setText('portalCardTag', active.tag);
  setText('portalCardTitle', isEn ? active.titleEn : active.titleTh);
  setText('portalCardDesc', isEn ? active.descEn : active.descTh);
  setText('portalCardCtaText', isEn ? active.ctaEn : active.ctaTh);

  const cta = document.getElementById('portalCardCta');
  if (cta) {
    const sep = active.url.includes('?') ? '&' : '?';
    const [basePath, hashPart] = active.url.split('#');
    cta.href = `${basePath}${sep}lang=${encodeURIComponent(state.lang)}${hashPart ? '#' + hashPart : ''}`;
  }

  const featEl = document.getElementById('portalCardFeatures');
  if (featEl) {
    const feats = isEn ? active.featuresEn : active.featuresTh;
    featEl.innerHTML = '';
    (feats || []).forEach((f) => {
      const li = document.createElement('li');
      li.className = 'flex items-center gap-2';
      li.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0"></span><span>${f}</span>`;
      featEl.appendChild(li);
    });
  }

  if (diamondPortal && typeof diamondPortal.setPortalAccent === 'function') {
    diamondPortal.setPortalAccent(active);
  }
}

function syncQualityBtn() {
  const btn = document.getElementById('btnQuality');
  const tierLabel = String(state.qualityTier || 'ultra').toUpperCase();
  const backendLabel = String(state.gpuBackend || 'WEBGPU').toUpperCase();
  if (btn) {
    btn.textContent = `⚡ ${backendLabel} ${tierLabel}`;
    btn.classList.toggle('is-active', state.qualityTier === 'ultra');
  }
  const goGpuText = document.getElementById('goGpuText');
  const goGpuDot = document.getElementById('goGpuDot');
  if (goGpuText && state.deviceTierInfo) {
    goGpuText.textContent = `${backendLabel} ${tierLabel} • ${state.deviceTierInfo.gpuName}`;
  }
  if (goGpuDot) {
    goGpuDot.className =
      'w-2.5 h-2.5 rounded-full shrink-0 ' +
      (state.qualityTier === 'ultra'
        ? 'bg-sky-500'
        : state.qualityTier === 'high'
          ? 'bg-teal-500'
          : 'bg-amber-500');
  }
}

function syncAutoFlyBtn() {
  const btn = document.getElementById('btnAutoFly');
  if (!btn) return;
  const isEn = state.lang === 'en';
  btn.classList.toggle('is-active', state.autoFly);
  btn.innerHTML = state.autoFly
    ? `<span class="hud-lbl-full">${isEn ? '⏸ Pause' : '⏸ หยุดเล่น'}</span><span class="hud-lbl-short">⏸</span>`
    : `<span class="hud-lbl-full">${isEn ? '▶ Play' : '▶ เล่นต่อ'}</span><span class="hud-lbl-short">▶</span>`;
}

function syncAudioBtn() {
  const btn = document.getElementById('btnAudio');
  if (!btn) return;
  const isEn = state.lang === 'en';
  btn.classList.toggle('is-active', state.audioOn);
  btn.innerHTML = state.audioOn
    ? `<span class="hud-lbl-full">${isEn ? '🔊 Audio On' : '🔊 เสียงเปิด'}</span><span class="hud-lbl-short">🔊</span>`
    : `<span class="hud-lbl-full">${isEn ? '🔇 Muted' : '🔇 ปิดเสียง'}</span><span class="hud-lbl-short">🔇</span>`;
}

function syncLanguageUI() {
  const isEn = state.lang === 'en';
  document.documentElement.lang = isEn ? 'en' : 'th';

  const setText = (id, v) => {
    const el = document.getElementById(id);
    if (el) el.textContent = v;
  };

  setText(
    'gateSubtitle',
    isEn
      ? 'Center of Excellence in Organ Transplantation, Rajavithi Hospital'
      : 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์'
  );
  setText(
    'gateAudioNote',
    isEn
      ? 'Sound On / Headphones Recommended • 24kHz Narration & IMAX Spatial Audio'
      : 'แนะนำเปิดเสียง / ใส่หูฟัง เพื่อประสบการณ์ภาพยนตร์ IMAX และเสียงบรรยาย 24kHz'
  );
  setText('btnGateSkip', isEn ? 'SKIP →' : 'ข้าม →');
  setText('goGpuSwitchHint', isEn ? 'Switch' : 'สลับ');
  setText(
    'heartCaptionTitle',
    isEn
      ? 'One Donor Can Save Up to 8 Lives'
      : 'หนึ่งผู้บริจาค ต่อลมหายใจใหม่ได้ถึง 8 ชีวิต'
  );
  setText('btnJumpPortals', isEn ? 'SKIP' : 'ข้าม');
  setText('btnReplayFlight', isEn ? '↺ Replay Film' : '↺ รับชมภาพยนตร์อีกครั้ง');
  setText('btnReplayFlightMob', isEn ? '↺ Replay' : '↺ ดูอีกครั้ง');
  setText('btnOpenIpModal', isEn ? '© Credits & NASA' : '© ลิขสิทธิ์ & NASA');
  setText('btnOpenIpModalMob', isEn ? '© Credits' : '© ลิขสิทธิ์');

  const gTh = document.getElementById('gateLangTh');
  const gEn = document.getElementById('gateLangEn');
  if (gTh && gEn) {
    gTh.className = `px-3.5 py-1 rounded-full text-xs font-semibold transition-all ${!isEn ? 'bg-sky-500 text-white' : 'text-slate-600'}`;
    gEn.className = `px-3.5 py-1 rounded-full text-xs font-semibold transition-all ${isEn ? 'bg-sky-500 text-white' : 'text-slate-600'}`;
  }

  if (state.chargeReady) {
    setText(
      'gateHintText',
      isEn
        ? 'TAP GO TO LAUNCH ORGAN CLOUD 2.0 & 5-LAYER ATMOSPHERIC EXPERIENCE'
        : 'แตะปุ่ม GO เพื่อเริ่มต้นการเดินทางผ่าน 5 ชั้นบรรยากาศ'
    );
  }

  syncFloatingSkipVisibility();
  syncAutoFlyBtn();
  syncAudioBtn();
  renderPortals2026();
}

// ============================================================================
// 6. JOURNEY FLOW TRANSITIONS (PEARL GATE -> PROLOGUE -> ORBITAL -> CINEMA)
// ============================================================================
function beginContinuousJourneyFromPearlGate() {
  if (!state.chargeReady || state.phase !== 'pearl_gate') return;

  const gateEl = document.getElementById('pearlGateOverlay');
  if (gateEl) gateEl.classList.add('is-hidden');

  state.phase = 'paper_prologue';
  state.prologueElapsed = 0.0;
  state.takeoffElapsed = 0.0;
  state.cinemaElapsed = 0.0;
  unifiedNarrationStarted = false;

  document.body.classList.remove('cinema-active', 'portals-open');
  document.body.classList.toggle('letterbox-on', state.letterboxOn);
  syncFloatingSkipVisibility();

  if (audio) {
    audio.unlockAllAudioOnGesture();
    audio.playImaxGoDropSfx();
    audio.startPrologueCinemaBed();
    audio.playPrologueNarration({ fromGesture: true });
    audio.prewarmAllJourneyVoices();
  }
}

function transitionPrologueToOrbitalLaunch() {
  state.phase = 'orbital_takeoff';
  state.takeoffElapsed = 0.0;
  unifiedNarrationStarted = false;
  updateOpeningCredit(1.0);
  syncFloatingSkipVisibility();

  if (camDirector) {
    camDirector.captureTakeoffStart(null, true);
  }
  if (audio) {
    audio.crossfadePrologueToOrbitalLaunch();
  }
}

function transitionOrbitalToCinemaDescent() {
  state.phase = 'cinema';
  state.autoFly = true;
  document.body.classList.add('cinema-active');
  syncFloatingSkipVisibility();
  syncAutoFlyBtn();

  if (camDirector) {
    const initLook = camDirector.snapToCinemaStart(performance.now() * 0.001);
    if (drone) drone.handoffToCinema(initLook);
  }
  if (audio) {
    audio.setVacuumSilenceFactor(0.0);
    audio.startEverestKeynoteBgm();
    if (!unifiedNarrationStarted) {
      unifiedNarrationStarted = true;
      audio.startEverestWelcomeNarration();
    }
  }
}

function skipDirectlyToPortals() {
  const gateEl = document.getElementById('pearlGateOverlay');
  if (gateEl) gateEl.classList.add('is-hidden');

  // If 3D engine hasn't finished booting yet, open main website cleanly
  if (!engine || !camDirector) {
    window.location.href = `./website.html?lang=${encodeURIComponent(state.lang)}`;
    return;
  }

  state.phase = 'cinema';
  state.autoFly = false;
  state.progress = 1.0;
  state.midProgress = 1.0;
  state.targetProgress = 1.0;
  updateOpeningCredit(1.0);

  document.body.classList.add('cinema-active', 'portals-open');
  document.body.classList.remove('letterbox-on');
  syncFloatingSkipVisibility();
  syncAutoFlyBtn();

  if (camDirector) camDirector.snapToPortals();
  if (spaceWorld) spaceWorld.updateCinema();
  if (audio) {
    audio.setVacuumSilenceFactor(0.0);
    audio.stopDroneRotorSfx();
    audio.stopPrologueWindAudio(0.35);
    if (state.audioOn) audio.resumeMasterCinemaBgm();
  }
  renderPortals2026();
}

function replayFullFlight() {
  state.phase = 'paper_prologue';
  state.prologueElapsed = 0.0;
  state.takeoffElapsed = 0.0;
  state.cinemaElapsed = 0.0;
  state.progress = 0.0;
  state.midProgress = 0.0;
  state.targetProgress = 0.0;
  state.autoFly = true;
  unifiedNarrationStarted = false;
  uiCache.portalsInteractive = false;

  document.body.classList.remove('cinema-active', 'portals-open');
  document.body.classList.toggle('letterbox-on', state.letterboxOn);
  syncFloatingSkipVisibility();
  syncAutoFlyBtn();

  if (drone) drone.resetTrail();
  if (audio) {
    audio.stopAllAudio(false);
    state.audioOn = true;
    audio.unlockAllAudioOnGesture();
    audio.playImaxGoDropSfx();
    audio.startPrologueCinemaBed();
    audio.playPrologueNarration({ fromGesture: true });
  }
  syncAudioBtn();
}

function openIpModal() {
  const m = document.getElementById('portalIpModal');
  if (m) m.classList.remove('hidden');
}

function closeIpModal() {
  const m = document.getElementById('portalIpModal');
  if (m) m.classList.add('hidden');
}

// ============================================================================
// 7. PERMANENT GOOGLE SHEETS VISITOR COUNTER & INTERACTION CONTROLS
// ============================================================================
async function initVisitorCounter() {
  const el = document.getElementById('gateVisitorCount');
  if (!el) return;

  const localKey = 'coerj_oc2_visits_fallback';
  let fallbackVal = 1280;
  try {
    fallbackVal = parseInt(localStorage.getItem(localKey) || '1280', 10) || 1280;
  } catch (_) {}

  const apiUrl =
    typeof window !== 'undefined' && window.__COERJ_VISITOR_API
      ? String(window.__COERJ_VISITOR_API).trim()
      : '';

  if (apiUrl) {
    try {
      const res = await fetch(`${apiUrl}${apiUrl.includes('?') ? '&' : '?'}action=hit`, {
        method: 'GET',
        redirect: 'follow'
      });
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data.count === 'number') {
          el.textContent = data.count.toLocaleString();
          try {
            localStorage.setItem(localKey, String(data.count));
          } catch (_) {}
          return;
        }
      }
    } catch (_) {}
  }

  fallbackVal += 1;
  try {
    localStorage.setItem(localKey, String(fallbackVal));
  } catch (_) {}
  el.textContent = fallbackVal.toLocaleString();
}

function cycleQualityTier() {
  const order = ['ultra', 'high', 'eco'];
  const next = order[(order.indexOf(state.qualityTier) + 1) % order.length];
  state.userOverrodeQuality = true;
  state.qualityTier = next;
  state.ultra = next === 'ultra';
  if (engine && typeof engine.applyQualityProfile === 'function') {
    engine.applyQualityProfile(next);
  }
  syncQualityBtn();
  showToast(`⚡ ${String(state.gpuBackend).toUpperCase()} ${next.toUpperCase()}`);
}

function setupControls() {
  const bindClick = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  };

  bindClick('goLaunchBtn', () => beginContinuousJourneyFromPearlGate());
  bindClick('btnGateSkip', () => skipDirectlyToPortals());
  bindClick('floatingSkipBtn', () => skipDirectlyToPortals());
  bindClick('btnJumpPortals', () => skipDirectlyToPortals());
  bindClick('btnReplayFlight', () => replayFullFlight());
  bindClick('btnReplayFlightMob', () => replayFullFlight());
  bindClick('btnOpenIpModal', () => openIpModal());
  bindClick('btnOpenIpModalMob', () => openIpModal());
  bindClick('btnCloseIpModal', () => closeIpModal());
  bindClick('fpsReadout', () => togglePerfDiagnosticsHud());
  bindClick('goGpuBadge', () => cycleQualityTier());
  bindClick('btnQuality', () => cycleQualityTier());

  bindClick('gateLangTh', () => {
    state.lang = 'th';
    syncLanguageUI();
  });
  bindClick('gateLangEn', () => {
    state.lang = 'en';
    syncLanguageUI();
  });
  bindClick('btnLang', () => {
    state.lang = state.lang === 'th' ? 'en' : 'th';
    syncLanguageUI();
    showToast(state.lang === 'en' ? 'Language: English' : 'ภาษา: ไทย');
  });

  bindClick('btnAutoFly', () => {
    state.autoFly = !state.autoFly;
    syncAutoFlyBtn();
  });

  bindClick('btnAudio', () => {
    state.audioOn = !state.audioOn;
    if (audio) {
      if (state.audioOn) {
        audio.unlockAllAudioOnGesture();
        audio.resumeMasterCinemaBgm();
      } else {
        audio.stopAllAudio(false);
      }
    }
    syncAudioBtn();
  });

  bindClick('btnLetterbox', () => {
    state.letterboxOn = !state.letterboxOn;
    document.body.classList.toggle('letterbox-on', state.letterboxOn);
    const btn = document.getElementById('btnLetterbox');
    if (btn) btn.classList.toggle('is-active', state.letterboxOn);
    showToast(state.letterboxOn ? 'Cinema 2.39:1' : 'IMAX Full Frame');
  });

  bindClick('btnSubtitles', () => {
    state.subtitlesOn = !state.subtitlesOn;
    const btn = document.getElementById('btnSubtitles');
    if (btn) btn.classList.toggle('is-active', state.subtitlesOn);
    updateCinemaSubtitles();
    showToast(state.subtitlesOn ? 'Subtitles (CC): ON' : 'Subtitles (CC): OFF');
  });

  bindClick('btnFullscreen', () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch (_) {}
  });

  const chapTargets = [0.02, 0.16, 0.30, 0.44, 0.58, 0.74, 0.96];
  document.querySelectorAll('.chapter-dot-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cIdx = parseInt(btn.getAttribute('data-chap') || '0', 10) || 0;
      const targetP = chapTargets[Math.max(0, Math.min(chapTargets.length - 1, cIdx))];
      if (state.phase !== 'cinema') transitionOrbitalToCinemaDescent();
      state.targetProgress = targetP;
      state.midProgress = targetP;
      state.progress = targetP;
      state.autoFly = targetP < 0.90;
      syncAutoFlyBtn();
    });
  });

  window.addEventListener(
    'wheel',
    (ev) => {
      if (state.phase !== 'cinema' || uiCache.portalsInteractive) return;
      state.autoFly = false;
      syncAutoFlyBtn();
      state.targetProgress = clamp01(state.targetProgress + ev.deltaY * 0.00028);
    },
    { passive: true }
  );

  const cardEl = document.getElementById('portalGlassCard');
  window.addEventListener(
    'pointermove',
    (ev) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      state.rawMouseX = (ev.clientX / w) * 2.0 - 1.0;
      state.rawMouseY = (ev.clientY / h) * 2.0 - 1.0;

      if (cardEl && uiCache.portalsInteractive) {
        const rect = cardEl.getBoundingClientRect();
        const gx = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 100;
        const gy = ((ev.clientY - rect.top) / Math.max(1, rect.height)) * 100;
        cardEl.style.setProperty('--gx', `${gx.toFixed(1)}%`);
        cardEl.style.setProperty('--gy', `${gy.toFixed(1)}%`);
      }
    },
    { passive: true }
  );

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      closeIpModal();
    } else if (ev.key === 'p' || ev.key === 'P') {
      togglePerfDiagnosticsHud();
    } else if (ev.key === ' ' && state.phase === 'cinema') {
      ev.preventDefault();
      state.autoFly = !state.autoFly;
      syncAutoFlyBtn();
    } else if (ev.key === 'Enter' && state.phase === 'pearl_gate' && state.chargeReady) {
      beginContinuousJourneyFromPearlGate();
    }
  });
}

// ============================================================================
// 8. ZERO-ALLOCATION MASTER REQUESTANIMATIONFRAME LOOP
// ============================================================================
function animateLoop(nowMs) {
  if (isDisposed) return;
  rafId = requestAnimationFrame(animateLoop);

  const rawDt = lastFrameMs > 0 ? (nowMs - lastFrameMs) * 0.001 : 0.016;
  lastFrameMs = nowMs;
  const dt = Math.min(0.05, Math.max(0.001, Number.isFinite(rawDt) ? rawDt : 0.016));
  const t = nowMs * 0.001;

  const mouseAlpha = 1.0 - Math.exp(-dt * 6.0);
  state.smoothMouseX += (state.rawMouseX - state.smoothMouseX) * mouseAlpha;
  state.smoothMouseY += (state.rawMouseY - state.smoothMouseY) * mouseAlpha;

  state.fpsFrames += 1;
  state.fpsAccum += dt;
  if (state.fpsAccum >= 0.65) {
    state.fpsDisplay = Math.min(240, Math.max(1, Math.round(state.fpsFrames / state.fpsAccum)));
    state.fpsFrames = 0;
    state.fpsAccum = 0.0;
    if (domCache.fpsReadout) domCache.fpsReadout.textContent = `${state.fpsDisplay} FPS`;
    if (engine && typeof engine.getQualityTier === 'function') {
      const liveTier = engine.getQualityTier();
      if (liveTier && liveTier !== state.qualityTier) {
        state.qualityTier = liveTier;
        state.ultra = liveTier === 'ultra';
        syncQualityBtn();
      }
    }
  }
  updatePerfDiagnosticsHud(nowMs);

  // Sync Boot Charge Indicator on Pearl GO Gate
  if (state.phase === 'pearl_gate') {
    state.bootProgress += (state.bootTargetProgress - state.bootProgress) * Math.min(1.0, dt * 6.0);
    if (domCache.goBtnLabel && !state.chargeReady) {
      domCache.goBtnLabel.textContent = `${Math.min(99, Math.round(state.bootProgress * 100))}%`;
    }

    if (engine && camDirector && everest && drone && spaceWorld && diamondPortal) {
      const idlePose = camDirector.updateIdleFrame(t);
      rtIdlePoseReq.dt = dt;
      rtIdlePoseReq.t = t;
      rtIdlePoseReq.idlePose = idlePose;
      rtIdlePoseReq.chargeProgress = state.bootProgress;
      rtIdlePoseReq.camPos = engine.camera.position;
      drone.updateIdlePose(rtIdlePoseReq);

      rtSpaceIdleReq.dt = dt;
      rtSpaceIdleReq.t = t;
      rtSpaceIdleReq.cameraPos = engine.camera.position;
      rtSpaceIdleReq.chargeProgress = state.bootProgress;
      spaceWorld.updateIdle(rtSpaceIdleReq);

      rtOrbitalRevealReq.t = t;
      rtOrbitalRevealReq.cameraPos = engine.camera.position;
      rtOrbitalRevealReq.reveal01 = 1.0;
      everest.updateOrbitalReveal(rtOrbitalRevealReq);
      diamondPortal.updateIdle();

      rtLightParams.dronePos = idlePose.dronePos;
      rtLightParams.sunsetStr = 0.85;
      rtLightParams.auroraEnv = 0.0;
      rtLightParams.spaceMode = 0.0;
      rtLightParams.reentryHeat = 0.0;
      rtLightParams.darkFactor = 0.0;
      engine.updateActLighting(rtLightParams);

      rtRenderParams.darkFactor = 0.0;
      rtRenderParams.auroraEnv = 0.0;
      rtRenderParams.warmGrade = 0.9;
      rtRenderParams.spaceMode = 0.0;
      rtRenderParams.aberration = 0.0;
      rtRenderParams.macroDof = 0.0;
      rtRenderParams.sunGlare = 0.0;
      rtRenderParams.timeSec = t;
      engine.renderFrame(rtRenderParams);
    }
    return;
  }

  // --------------------------------------------------------------------------
  // PHASE 1: 1989 PAPER AIRPLANE PROLOGUE OVER MOUNT EVEREST
  // --------------------------------------------------------------------------
  if (state.phase === 'paper_prologue') {
    state.prologueElapsed += dt;
    const uPro = clamp01(state.prologueElapsed / PAPER_PROLOGUE_DURATION);
    const extraSec = Math.max(0.0, state.prologueElapsed - PAPER_PROLOGUE_DURATION);

    const prologueData = camDirector.updatePaperPrologueFrame(uPro, t, extraSec, dt);
    updateOpeningCredit(uPro);
    updateCinemaSubtitles();

    rtPrologueEverestReq.dt = dt;
    rtPrologueEverestReq.t = t;
    rtPrologueEverestReq.prologueData = prologueData;
    rtPrologueEverestReq.cameraPos = engine.camera.position;
    everest.updatePaperPrologue(rtPrologueEverestReq);

    rtIdlePoseReq.dt = dt;
    rtIdlePoseReq.t = t;
    rtIdlePoseReq.idlePose = null;
    rtIdlePoseReq.chargeProgress = 0.0;
    rtIdlePoseReq.camPos = engine.camera.position;
    drone.updateIdlePose(rtIdlePoseReq);
    diamondPortal.updateIdle();

    if (audio) audio.updatePrologueWindAudio(prologueData.blizzardIntensity, true);

    if (domCache.whiteMistVeil) {
      domCache.whiteMistVeil.style.opacity = prologueData.stormWhiteout.toFixed(3);
    }

    rtLightParams.dronePos = prologueData.paperPos;
    rtLightParams.sunsetStr = 1.0;
    rtLightParams.auroraEnv = 0.0;
    rtLightParams.spaceMode = 0.0;
    rtLightParams.reentryHeat = 0.0;
    rtLightParams.darkFactor = 0.0;
    engine.updateActLighting(rtLightParams);

    rtRenderParams.darkFactor = 0.0;
    rtRenderParams.auroraEnv = 0.0;
    rtRenderParams.warmGrade = 1.0;
    rtRenderParams.spaceMode = 0.0;
    rtRenderParams.aberration = 0.0;
    rtRenderParams.macroDof = 0.0;
    rtRenderParams.sunGlare = 0.0;
    rtRenderParams.timeSec = t;
    engine.renderFrame(rtRenderParams);

    const narrationStillPlaying = audio && audio.isPrologueVoicePlaying();
    if (
      state.prologueElapsed >= PAPER_PROLOGUE_DURATION &&
      (!narrationStillPlaying || state.prologueElapsed >= PAPER_PROLOGUE_DURATION + 3.2)
    ) {
      if (domCache.whiteMistVeil) domCache.whiteMistVeil.style.opacity = '0';
      transitionPrologueToOrbitalLaunch();
    }
    return;
  }

  // --------------------------------------------------------------------------
  // PHASE 2: PURE 1,550 NM FSO TELECOM, ORBITAL 360° PANORAMA & GRAZING LAUNCH
  // --------------------------------------------------------------------------
  if (state.phase === 'orbital_takeoff') {
    state.takeoffElapsed += dt;
    const u = clamp01(state.takeoffElapsed / ORBITAL_TAKEOFF_DURATION);
    const takeoffData = camDirector.updateTakeoffFrame(u, t, dt);

    if (state.letterboxOn) {
      const expandToImax = u > 0.44 && u < 0.96;
      document.body.classList.toggle('letterbox-on', !expandToImax);
    }

    if (u >= 0.46 && !unifiedNarrationStarted) {
      unifiedNarrationStarted = true;
      if (audio) audio.startOrbital2027AndLegacyNarration();
    }

    if (audio && typeof audio.setVacuumSilenceFactor === 'function') {
      const vacDip =
        u > 0.37 && u < 0.48
          ? Math.sin(clamp01((u - 0.37) / 0.11) * Math.PI) * 0.85
          : 0.0;
      audio.setVacuumSilenceFactor(vacDip);
    }

    rtTakeoffPoseReq.dt = dt;
    rtTakeoffPoseReq.t = t;
    rtTakeoffPoseReq.takeoffData = takeoffData;
    rtTakeoffPoseReq.camPos = engine.camera.position;
    drone.updateTakeoffPose(rtTakeoffPoseReq);

    const telem = drone.getTelemetryState();
    rtLaunchParams.dt = dt;
    rtLaunchParams.t = t;
    rtLaunchParams.cameraPos = engine.camera.position;
    rtLaunchParams.dronePos = takeoffData.dronePos;
    rtLaunchParams.droneQuat = telem.quaternion;
    rtLaunchParams.velDir = takeoffData.velDir;
    rtLaunchParams.clampRetract = takeoffData.clampRetract;
    rtLaunchParams.plungeProgress = takeoffData.plungeProgress;
    rtLaunchParams.reentryHeat = takeoffData.reentryHeat;
    rtLaunchParams.meteorTail = takeoffData.meteorTail;
    rtLaunchParams.sonicShock = takeoffData.sonicShock;
    rtLaunchParams.reentryBackdrop = takeoffData.reentryBackdrop;
    rtLaunchParams.snowWindIntensity = takeoffData.snowWindIntensity;
    rtLaunchParams.cloudBreach = takeoffData.cloudBreach;
    rtLaunchParams.spaceFade = takeoffData.spaceFade;
    rtLaunchParams.fiberPower = takeoffData.fiberPower;
    rtLaunchParams.aoPatPower = takeoffData.aoPatPower;
    rtLaunchParams.modPower = takeoffData.modPower;
    rtLaunchParams.beaconPower = takeoffData.beaconPower;
    rtLaunchParams.uplinkPower = takeoffData.uplinkPower;
    rtLaunchParams.oislPower = takeoffData.oislPower;
    rtLaunchParams.returnBeamPower = takeoffData.returnBeamPower;
    spaceWorld.updateLaunch(rtLaunchParams);

    rtOrbitalRevealReq.t = t;
    rtOrbitalRevealReq.cameraPos = engine.camera.position;
    rtOrbitalRevealReq.reveal01 = takeoffData.everestReveal;
    everest.updateOrbitalReveal(rtOrbitalRevealReq);
    diamondPortal.updateIdle();

    if (audio) audio.updateOrbitalLaunchAudio(takeoffData);
    updateCinemaSubtitles();

    const camSpace =
      typeof takeoffData.cameraSpaceMode === 'number'
        ? takeoffData.cameraSpaceMode
        : takeoffData.spaceFade;
    const lightFocusPos = u < 0.78 ? camDirector.currentLookPos : takeoffData.dronePos;

    rtLightParams.dronePos = lightFocusPos;
    rtLightParams.sunsetStr = 0.78 * (1.0 - camSpace);
    rtLightParams.auroraEnv = 0.0;
    rtLightParams.spaceMode = camSpace;
    rtLightParams.reentryHeat = takeoffData.reentryHeat || 0.0;
    rtLightParams.darkFactor = camSpace * 0.24;
    engine.updateActLighting(rtLightParams);

    const speedRampAberration =
      takeoffData.takeoffStage === 'fso_uplink_ascent'
        ? clamp01(
            Math.sin(clamp01((u - 0.31) / 0.185) * Math.PI) * 0.58 +
              (takeoffData.sonicShock || 0.0) * 0.42
          )
        : 0.0;
    const aoLabMacroDof =
      takeoffData.takeoffStage === 'adaptive_optics_pat'
        ? clamp01(takeoffData.aoPatPower * 0.85)
        : 0.0;

    rtRenderParams.darkFactor = camSpace * 0.24;
    rtRenderParams.auroraEnv = 0.0;
    rtRenderParams.warmGrade = 0.12 + (1.0 - camSpace) * 0.88;
    rtRenderParams.spaceMode = camSpace;
    rtRenderParams.aberration = speedRampAberration;
    rtRenderParams.macroDof = aoLabMacroDof;
    rtRenderParams.sunGlare =
      spaceWorld && typeof spaceWorld.getSunGlare === 'function' ? spaceWorld.getSunGlare() : 0.0;
    rtRenderParams.timeSec = t;
    engine.renderFrame(rtRenderParams);

    if (u >= 0.999) {
      transitionOrbitalToCinemaDescent();
    }
    return;
  }

  // --------------------------------------------------------------------------
  // PHASE 3: 5-LAYER ATMOSPHERIC DESCENT -> DIAMOND HEART -> 05 SPATIAL PORTALS
  // --------------------------------------------------------------------------
  state.cinemaElapsed += dt;
  if (state.autoFly) {
    state.targetProgress = clamp01(state.targetProgress + dt / CINEMA_AUTO_DURATION);
    if (state.targetProgress >= 0.998) {
      state.targetProgress = 1.0;
      state.autoFly = false;
      syncAutoFlyBtn();
    }
  }

  const prevP = state.progress;
  const smoothK = 1.0 - Math.exp(-dt * 4.5);
  state.midProgress += (state.targetProgress - state.midProgress) * smoothK;
  state.progress += (state.midProgress - state.progress) * smoothK;
  state.scrollVel = Math.abs(state.progress - prevP) / Math.max(0.001, dt);

  const p = state.progress;

  if (state.letterboxOn) {
    const expandForDiamond = p >= 0.68;
    document.body.classList.toggle('letterbox-on', !expandForDiamond);
  }

  rtCinemaFrameReq.dt = dt;
  rtCinemaFrameReq.t = t;
  rtCinemaFrameReq.p = p;
  const cinemaFrame = camDirector.updateCinemaFrame(rtCinemaFrameReq);

  const thermoAurora = cinemaFrame.thermoAurora || 0.0;
  const mesospherePlasma = cinemaFrame.mesospherePlasma || 0.0;
  const stratoOzone = cinemaFrame.stratoOzone || 0.0;
  const tropoCloud = cinemaFrame.tropoCloud || 0.0;

  const upperSpaceMode = 1.0 - quinticEase(clamp01((p - 0.14) / 0.24));
  const auroraIn = quinticEase(clamp01((p - 0.54) / 0.14));
  const auroraEnv = auroraIn * (1.0 - quinticEase(clamp01((p - 0.92) / 0.08)) * 0.35);
  const darkFactor = quinticEase(clamp01((p - 0.58) / 0.14));
  const sunsetStr = clamp01(stratoOzone * 0.45 + tropoCloud * 0.72) * (1.0 - darkFactor);
  const cobaltStr = clamp01(stratoOzone * 0.65);
  const carryEase = quinticEase(clamp01((p - 0.805) / 0.175));
  const safeDiamondZ = camDirector.getSafeDiamondZ(carryEase);

  spaceWorld.updateCinema();

  rtDronePoseParams.dt = dt;
  rtDronePoseParams.t = t;
  rtDronePoseParams.p = p;
  rtDronePoseParams.activeShot = cinemaFrame.activeShot;
  rtDronePoseParams.showFlyingDrone = cinemaFrame.showFlyingDrone;
  rtDronePoseParams.droneVisibleFactor = cinemaFrame.droneVisibleFactor;
  rtDronePoseParams.droneWorldPos = cinemaFrame.droneWorldPos;
  rtDronePoseParams.droneLookTarget = cinemaFrame.droneLookTarget;
  rtDronePoseParams.droneScaleTarget = cinemaFrame.droneScaleTarget;
  rtDronePoseParams.camPos = cinemaFrame.camPos;
  rtDronePoseParams.scrollVel = state.scrollVel;
  rtDronePoseParams.auroraEnv = auroraEnv;
  rtDronePoseParams.snowWindIntensity = cinemaFrame.snowWindIntensity;
  rtDronePoseParams.thermoAurora = thermoAurora;
  rtDronePoseParams.mesospherePlasma = mesospherePlasma;
  rtDronePoseParams.stratoOzone = stratoOzone;
  rtDronePoseParams.tropoCloud = tropoCloud;
  drone.updateCinemaPose(rtDronePoseParams);

  rtEverestParams.t = t;
  rtEverestParams.p = p;
  rtEverestParams.cameraPos = cinemaFrame.camPos;
  rtEverestParams.dronePos = cinemaFrame.droneWorldPos;
  rtEverestParams.sunsetStr = sunsetStr;
  rtEverestParams.cobaltStr = cobaltStr;
  rtEverestParams.auroraEnv = auroraEnv;
  rtEverestParams.darkFactor = darkFactor;
  rtEverestParams.thermoAurora = thermoAurora;
  rtEverestParams.mesospherePlasma = mesospherePlasma;
  rtEverestParams.stratoOzone = stratoOzone;
  rtEverestParams.tropoCloud = tropoCloud;
  everest.updateCinema(rtEverestParams);

  rtDiamondParams.t = t;
  rtDiamondParams.p = p;
  rtDiamondParams.auroraIn = auroraIn;
  rtDiamondParams.auroraEnv = auroraEnv;
  rtDiamondParams.darkFactor = darkFactor;
  rtDiamondParams.impactPulse = state.impactPulse;
  rtDiamondParams.impactShock = state.impactShock;
  rtDiamondParams.smoothMouseX = state.smoothMouseX;
  rtDiamondParams.smoothMouseY = state.smoothMouseY;
  rtDiamondParams.safeDiamondZ = safeDiamondZ;
  rtDiamondParams.aspect = engine.getViewportAspect();
  diamondPortal.updateCinema(rtDiamondParams);

  if (domCache.cinemaCutFlash) {
    domCache.cinemaCutFlash.style.opacity = state.cutFlash > 0.005 ? state.cutFlash.toFixed(3) : '0';
  }

  const telem = drone.getTelemetryState();
  updateStoryUI(p, telem, darkFactor, cinemaFrame);
  updateCinemaSubtitles();

  if (audio) {
    audio.updateDroneFlightAudio(p, state.scrollVel, p < 0.72, 0.0, cinemaFrame.snowWindIntensity);
    const heartbeatActive =
      quinticEase(clamp01((p - 0.706) / 0.04)) * (1.0 - quinticEase(clamp01((p - 0.89) / 0.05)));
    audio.updateDiamondHeartbeatAudio(t, heartbeatActive);
  }

  rtLightParams.dronePos = cinemaFrame.droneWorldPos;
  rtLightParams.sunsetStr = sunsetStr;
  rtLightParams.auroraEnv = Math.max(auroraEnv, thermoAurora * 0.85);
  rtLightParams.spaceMode = upperSpaceMode;
  rtLightParams.reentryHeat = mesospherePlasma;
  rtLightParams.darkFactor = Math.max(darkFactor, upperSpaceMode * 0.45);
  engine.updateActLighting(rtLightParams);

  const diamondMacroDof =
    quinticEase(clamp01((p - 0.71) / 0.05)) * (1.0 - quinticEase(clamp01((p - 0.87) / 0.06)));

  rtRenderParams.darkFactor = Math.max(darkFactor, upperSpaceMode * 0.35);
  rtRenderParams.auroraEnv = Math.max(auroraEnv, thermoAurora * 0.75);
  rtRenderParams.warmGrade = Math.max(sunsetStr, mesospherePlasma * 0.65);
  rtRenderParams.spaceMode = upperSpaceMode;
  rtRenderParams.aberration = clamp01(mesospherePlasma * 0.78 + state.impactPulse * 0.88);
  rtRenderParams.macroDof = diamondMacroDof * 0.85;
  rtRenderParams.sunGlare = 0.0;
  rtRenderParams.timeSec = t;
  engine.renderFrame(rtRenderParams);
}

// ============================================================================
// 9. PIPELINE WARMUP, CLEANUP & BULLETPROOF MASTER ASYNC BOOTSTRAP
// ============================================================================
function disposeAllResources() {
  if (isDisposed) return;
  isDisposed = true;
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
  try { audio?.dispose?.(); } catch (_) {}
  try { diamondPortal?.dispose?.(); } catch (_) {}
  try { spaceWorld?.dispose?.(); } catch (_) {}
  try { drone?.dispose?.(); } catch (_) {}
  try { everest?.dispose?.(); } catch (_) {}
  try { engine?.dispose?.(); } catch (_) {}
}

async function importModuleChecked(relPath) {
  const fullPath = `${relPath}${MODULE_CACHE_VER}`;
  try {
    return await import(fullPath);
  } catch (err) {
    const wrapped = new Error(`Failed to import ${relPath}: ${(err && err.message) || err}`);
    wrapped.cause = err;
    throw wrapped;
  }
}

async function bootPortalEngine() {
  let bootStep = 'init:dom';
  try {
    initDomCache();
    setupControls();
    initVisitorCounter();

    const params = new URLSearchParams(window.location.search);
    if (params.get('lang') === 'en') state.lang = 'en';
    if (params.get('mode') === 'kiosk') document.body.classList.add('kiosk-mode');
    syncLanguageUI();

    setBootProgressUi(
      0.12,
      state.lang === 'en' ? 'Loading 3D engine modules...' : 'กำลังโหลดโมดูลเอนจิน 3 มิติ...'
    );
    rafId = requestAnimationFrame(animateLoop);

    // 1. Dynamic Module Imports with Exact Per-File Error Reporting
    bootStep = 'import:modules';
    const [
      configMod,
      rendererMod,
      camMod,
      everestMod,
      droneMod,
      spaceMod,
      diamondMod,
      audioMod
    ] = await Promise.all([
      importModuleChecked('./config.js'),
      importModuleChecked('./engine/renderer.js'),
      importModuleChecked('./engine/cameraDirector.js'),
      importModuleChecked('./world/everestWorld.js'),
      importModuleChecked('./world/droneAero.js'),
      importModuleChecked('./world/spaceDataCenter.js'),
      importModuleChecked('./world/diamondPortal.js'),
      importModuleChecked('./audio/keynoteAudio.js')
    ]);

    portalsCatalog = Array.isArray(configMod.PORTALS) ? configMod.PORTALS : FALLBACK_PORTALS;
    showBoundaryFn = rendererMod.showEngineErrorBoundary;
    setBootProgressUi(
      0.36,
      state.lang === 'en' ? 'Detecting WebGPU hardware...' : 'กำลังตรวจสอบความสามารถการ์ดจอ WebGPU...'
    );
    await yieldFrame();

    // 2. Proactive Hardware GPU Tier Detection (2.5s timeout guard against mobile WebView hangs)
    bootStep = 'detect:gpuTier';
    const fallbackTier = {
      tier: 'high',
      score: 65,
      hasWebGPU: Boolean(navigator.gpu),
      isSoftwareGpu: false,
      isMobile: /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || ''),
      isSmartphone: /Android.*Mobile|iPhone|iPod/i.test(navigator.userAgent || ''),
      gpuName: 'Auto GPU'
    };
    const tierInfo =
      (await withTimeout(rendererMod.detectDevicePerformanceTier(), 2500, fallbackTier)) ||
      fallbackTier;

    state.deviceTierInfo = tierInfo;
    state.qualityTier = tierInfo.tier;
    state.ultra = tierInfo.tier === 'ultra';
    state.gpuBackend = tierInfo.hasWebGPU ? 'WebGPU' : 'WebGL2';
    syncQualityBtn();
    setBootProgressUi(
      0.50,
      state.lang === 'en' ? 'Initializing 3D renderer...' : 'กำลังเริ่มต้นระบบเรนเดอร์ 3 มิติ...'
    );
    await yieldFrame();

    // 3. Create WebGPU Ultra Renderer + device.lost Recovery Guard
    bootStep = 'init:renderer';
    const hostEl = document.getElementById('stageHost');
    engine = await rendererMod.createWebGPUUltraEngine({
      hostEl,
      state,
      onDeviceLost: (lossInfo) => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        isDisposed = true;
        const msg = (lossInfo && lossInfo.message) || 'GPU context was interrupted by OS/driver.';
        displayBootError(
          state.lang === 'en' ? 'Graphics Device Lost' : 'การเชื่อมต่อการ์ดจอถูกตัดชั่วคราว',
          state.lang === 'en'
            ? 'Your system reset the WebGPU device. Click Reload to cleanly re-initialize without duplicate loops.'
            : 'ระบบปฏิบัติการหรือไดรเวอร์ได้รีเซ็ต WebGPU กรุณากดโหลดใหม่เพื่อเริ่มต้นเอนจินใหม่อย่างสมบูรณ์ค่ะ',
          `[${BUILD_TAG} | device.lost] ${msg}`
        );
      }
    });
    state.gpuBackend = engine.isWebGPU ? 'WebGPU' : 'WebGL2';
    syncQualityBtn();
    setBootProgressUi(
      0.66,
      state.lang === 'en' ? 'Building Himalayan & IMAX 70mm Earth...' : 'กำลังสร้างฉากหิมาลัยและโลก IMAX 70mm...'
    );
    await yieldFrame();

    // 4. Instantiate 3D Worlds, Camera Director & 5-Layer Cinema Audio Engine
    bootStep = 'init:cameraDirector';
    camDirector = camMod.createCameraDirector({
      camera: engine.camera,
      dummyLookObj: engine.dummyLookObj,
      getViewportAspect: engine.getViewportAspect,
      getResponsiveFov: engine.getResponsiveFov,
      state
    });

    bootStep = 'init:droneAero';
    drone = droneMod.createAeroDrone({ scene: engine.scene });
    setBootProgressUi(0.74);
    await yieldFrame();

    bootStep = 'init:everestWorld';
    everest = everestMod.createEverestWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });
    everest.syncResponsiveScale(engine.getViewportAspect());
    setBootProgressUi(0.82);
    await yieldFrame();

    bootStep = 'init:fsoSpaceTelecom';
    spaceWorld = spaceMod.createSpaceDataCenter({
      scene: engine.scene,
      camera: engine.camera,
      glowTex: drone.glowTex,
      state,
      onModelAttached: (wrapper) => {
        engine?.precompileObjectAsync?.(wrapper, engine.camera);
      }
    });
    setBootProgressUi(0.88);
    await yieldFrame();

    bootStep = 'init:diamondPortal';
    diamondPortal = diamondMod.createDiamondAndPortalWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });
    diamondPortal.syncResponsiveScale(engine.getViewportAspect());

    bootStep = 'init:keynoteAudio';
    audio = audioMod.createKeynoteAudioEngine({
      state,
      onStateChange: () => syncAudioBtn()
    });
    audio.prewarmPrologueVoice();

    window.addEventListener(
      'resize',
      () => {
        if (!engine) return;
        const asp = engine.getViewportAspect();
        everest?.syncResponsiveScale?.(asp);
        diamondPortal?.syncResponsiveScale?.(asp);
      },
      { passive: true }
    );
    window.addEventListener('pagehide', disposeAllResources);

    // 5. Async WebGPU Pipeline Pre-Compilation with 3.5s safety cap so GO never hangs
    bootStep = 'precompile:pipelines';
    setBootProgressUi(
      0.95,
      state.lang === 'en' ? 'Pre-compiling GPU shaders...' : 'กำลังเตรียมเชดเดอร์การ์ดจอล่วงหน้า...'
    );
    if (typeof engine.precompileSceneAsync === 'function') {
      await withTimeout(engine.precompileSceneAsync(engine.scene, engine.camera), 3500, null);
    }

    state.bootTargetProgress = 1.0;
    state.bootProgress = 1.0;
    state.chargeReady = true;

    const goBtn = document.getElementById('goLaunchBtn');
    const goLbl = document.getElementById('goBtnLabel');
    if (goBtn) goBtn.disabled = false;
    if (goLbl) goLbl.textContent = 'GO';
    syncLanguageUI();

    if (params.get('skip') === '1') {
      skipDirectlyToPortals();
    }
  } catch (err) {
    console.error(`[${BUILD_TAG} | ${bootStep}] Fatal Boot Error:`, err);
    displayBootError(
      state.lang === 'en' ? 'Unable to Start WebGPU 3D Engine' : 'ไม่สามารถเริ่มเอนจิน 3 มิติ WebGPU ได้',
      state.lang === 'en'
        ? 'An error occurred while initializing the 3D engine. You can reload or open the Main Website directly.'
        : 'พบข้อผิดพลาดระหว่างโหลดโมดูลหรือเริ่มการ์ดจอ ดูชื่อไฟล์ด้านล่าง หรือกดเข้าสู่หน้า Website หลักได้ทันทีค่ะ',
      `[${BUILD_TAG} | ${bootStep}] ${(err && err.message) || err}`
    );
  }
}

bootPortalEngine();
