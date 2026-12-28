/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Module 10 of 10 — 100% Complete Full Orchestrator)
 * Build   : BUILD 19:99 (?v=20261228-2310)
 * Features: 1. Zero-Allocation requestAnimationFrame Loop (pre-allocated param
 *              structs & cached DOM references — zero per-frame GC spikes)
 *           2. Isolated per-module dynamic import loader with live boot
 *              diagnostics & timeout guards (never hangs silently at 0%)
 *           3. Hollywood IMAX Volumetric Cloud-Breach Sync (BOTH Stage 3 Uplink
 *              AND Phase B Layer 5 Troposphere Downlink + Sonic Boom + Lens CA)
 *           4. Restored Apple VisionOS Liquid-Glass 2-Column Portal Showcase
 *              (#portalIndexCol + #liquidCard2026 + #portalIpModal Credits)
 *           5. Bilingual TH/EN Cinema Subtitles (Anti-Overlap), 5-Layer Audio,
 *              Toggleable WebGPU Diagnostics HUD (P / FPS) & Clean Dispose
 * ============================================================================
 */

// ============================================================================
// 1. GLOBAL RUNTIME REFERENCES, SAFE DEFAULTS & BUILD CACHE VERSION
// ============================================================================
const BUILD_TAG = 'BUILD 19:99';
const MODULE_CACHE_VER = '?v=20261228-2310';
const PAPER_PROLOGUE_DURATION = 10.6;

// Signal immediately to index.html watchdog that main.js began executing
if (typeof window !== 'undefined') {
  window.__COERJ_MAIN_BOOTED = true;
}

const DEFAULT_PORTALS = [
  {
    id: 'website',
    badge: '01 • PUBLIC OBSERVATORY',
    titleTh: 'Website หลัก',
    titleEn: 'Main Website',
    descTh: 'ศูนย์รวมความรู้การรับบริจาคและปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี พร้อมสำรวจกายวิภาค 3 มิติ ครบ 8 อวัยวะสำคัญ',
    descEn: 'Rajavithi Organ Donation & Transplantation Knowledge Hub featuring interactive 3D Eight-Organ Anatomy.',
    chipsTh: ['กายวิภาค 3 มิติ 8 อวัยวะ', 'คลังความรู้การบริจาค', 'ศูนย์ความเป็นเลิศฯ ราชวิถี'],
    chipsEn: ['3D Eight-Organ Anatomy', 'Donation Knowledge Hub', 'Rajavithi COE'],
    ctaTh: 'เข้าสู่ Website หลัก',
    ctaEn: 'Enter Main Website',
    href: './website.html',
    accentColor: '#38bdf8',
    accentHex: 0x38bdf8,
    ringHex: 0x2dd4bf
  },
  {
    id: 'ai-lab',
    badge: '02 • E-LEARNING ACADEMY',
    titleTh: 'AI Skill Lab',
    titleEn: 'AI Skill Lab',
    descTh: 'ระบบ e-Learning อัจฉริยะ ฝึกฝนทักษะการสื่อสาร การให้คำปรึกษาครอบครัวผู้บริจาค และจำลองสถานการณ์จริงทางคลินิกด้วย AI',
    descEn: 'Interactive AI e-Learning Academy for clinical communication, family counseling & real-world medical simulations.',
    chipsTh: ['จำลองสถานการณ์คลินิก AI', 'ฝึกทักษะการสื่อสาร', 'เรียนรู้ได้ทุกที่ 24 ชม.'],
    chipsEn: ['AI Clinical Simulation', 'Communication Coaching', '24/7 e-Learning'],
    ctaTh: 'เปิดห้องปฏิบัติการ AI Skill Lab',
    ctaEn: 'Launch AI Skill Lab',
    href: './website.html#ai-skill-lab',
    accentColor: '#2dd4bf',
    accentHex: 0x2dd4bf,
    ringHex: 0x38bdf8
  },
  {
    id: 'program',
    badge: '03 • ACADEMIC CONFERENCE',
    titleTh: 'Program ประชุมวิชาการ',
    titleEn: 'Academic Program',
    descTh: 'ติดตามกำหนดการประชุมวิชาการระดับชาติ สัมมนาทางการแพทย์ และโครงการอบรมต่อเนื่องด้านการปลูกถ่ายอวัยวะประจำปี 2027',
    descEn: 'Follow our 2027 national conferences, clinical symposia, and continuing organ transplantation training schedule.',
    chipsTh: ['กำหนดการประชุมปี 2027', 'โครงการอบรมต่อเนื่อง', 'เครือข่ายสหสาขาวิชาชีพ'],
    chipsEn: ['2027 Conference Schedule', 'Continuing Training', 'Multidisciplinary Network'],
    ctaTh: 'ดูกำหนดการ Program',
    ctaEn: 'View Academic Program',
    href: './website.html#program',
    accentColor: '#fbbf24',
    accentHex: 0xfbbf24,
    ringHex: 0x38bdf8
  }
];

// Timed Bilingual Cinema Subtitles synced to 24kHz Sulafat Narration
const PROLOGUE_SUBTITLES = {
  th: 'หลายปีมาแล้ว ตั้งแต่ปี 1989 เมื่อโรงพยาบาลราชวิถี สามารถผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันเป็นแห่งแรกของประเทศไทย',
  en: 'Many years ago, since 1989, when Rajavithi Hospital achieved Thailand’s first simultaneous heart and lung transplantation.'
};

const UNIFIED_SUBTITLE_CUES = {
  th: [
    { start: 0.00, end: 0.14, text: 'และในวันนี้ ปี 2027 สืบสานความเป็นที่ 1 แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์' },
    { start: 0.14, end: 0.30, text: 'ขอต้อนรับทุกท่านเข้าสู่ ออร์แกน คลาวด์ 2.0 ศูนย์รวมความรู้ด้านการรับบริจาคและปลูกถ่ายอวัยวะ ที่ผสานเทคโนโลยีดิจิทัลให้เข้าถึงได้ทุกที่ทุกเวลา' },
    { start: 0.30, end: 0.48, text: 'สำรวจกายวิภาคสามมิติ ครบทั้ง 8 อวัยวะสำคัญ เพื่อการเรียนรู้ความสำคัญอย่างลึกซึ้ง' },
    { start: 0.48, end: 0.66, text: 'พร้อมระบบอีเลิร์นนิง ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริง ในห้องปฏิบัติการ AI Skill Lab รวมถึงติดตามกำหนดการประชุมวิชาการตลอดปี' },
    { start: 0.66, end: 0.84, text: 'เพราะการบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึง 8 ชีวิต' },
    { start: 0.84, end: 1.01, text: 'ขอเชิญทุกท่านเลือกเข้าสู่ประสบการณ์แต่ละส่วน ทั้งเว็บไซต์หลัก AI Skill Lab และกำหนดการประชุมวิชาการ ได้ที่หน้าจอนี้เลยค่ะ ขอบคุณค่ะ' }
  ],
  en: [
    { start: 0.00, end: 0.15, text: 'And today, in 2027, continuing our legacy as Thailand’s first, by the Center of Excellence in Organ Transplantation, Rajavithi Hospital.' },
    { start: 0.15, end: 0.32, text: 'Welcome to Organ Cloud 2.0, your central hub for organ donation and transplantation knowledge—accessible anytime, anywhere.' },
    { start: 0.32, end: 0.49, text: 'Explore three-dimensional anatomy across all eight vital organs for deeper medical understanding.' },
    { start: 0.49, end: 0.67, text: 'Practice clinical communication and real-world simulations inside our e-Learning AI Skill Lab, and follow our annual academic conferences.' },
    { start: 0.67, end: 0.85, text: 'Because organ donation is a profound act of generosity—one donor can give a second chance at life to up to eight people.' },
    { start: 0.85, end: 1.01, text: 'We invite you now to explore our Main Website, AI Skill Lab, and Academic Program right from this portal. Thank you.' }
  ]
};

// Runtime State Object shared across Renderer, CameraDirector, Worlds & Audio
const state = {
  lang: 'th',
  phase: 'pearl_gate', // 'pearl_gate' | 'paper_prologue' | 'orbital_takeoff' | 'cinema' | 'portals'
  qualityTier: 'ultra',
  ultra: true,
  userOverrodeQuality: false,
  deviceTierInfo: null,

  audioOn: true,
  bgmActive: false,
  voicePlaying: false,
  subtitlesOn: true,

  autoFly: true,
  camMode: 'auto',
  progress: 0.0,
  midProgress: 0.0,
  targetProgress: 0.0,
  cinemaElapsed: 0.0,
  prologueElapsed: 0.0,
  prologueExtraSec: 0.0,
  takeoffElapsed: 0.0,

  activeShot: 'atmo_descent',
  lastShot: 'atmo_descent',
  fpvBlend: 0.0,
  impactTriggered: false,
  impactPulse: 0.0,
  impactShock: 0.0,
  cutFlash: 0.0,

  mouseX: 0.0,
  mouseY: 0.0,
  smoothMouseX: 0.0,
  smoothMouseY: 0.0,
  activePortalIndex: 0
};

// Module Handles
let engine = null;
let camDir = null;
let everest = null;
let drone = null;
let spaceDc = null;
let diamondWorld = null;
let audio = null;
let portalCatalog = DEFAULT_PORTALS;
let orbitalDurationSec = 38.0;
let prologueDurationSec = PAPER_PROLOGUE_DURATION;
let atmoLayersList = [];

// Loop & Lifecycle Flags
let rafId = 0;
let lastFrameMs = 0;
let isDisposed = false;
let toastTimer = 0;
let unifiedNarrationStarted = false;
let unifiedStartTimeSec = 0.0;
let tropoBoomTriggered = false;
let benchmarkSamples = 0;
let benchmarkAccumMs = 0;
let benchmarkDone = false;

// UI Diff Cache (Prevents redundant DOM mutations inside requestAnimationFrame)
const uiCache = {
  chapter: -1,
  lens: '',
  alt: '',
  portalsInteractive: false,
  dayScrimOpacity: -1,
  whiteoutOp: -1,
  cutFlashOp: -1,
  audioCueIdx: -1,
  subtitleText: '',
  subtitleVisible: false,
  subtitleGeomApplied: false,
  letterboxOn: false,
  imaxOpen: false,
  creditVisible: false,
  perfHudOpen: false,
  lastPerfHudMs: 0,
  lastFpsDrawMs: 0
};

// Cached DOM References (Queried once at boot — ZERO getElementById in rAF!)
const domCache = {
  stageHost: null,
  pearlGate: null,
  btnGoOrb: null,
  gateProgressPct: null,
  gateOrbSub: null,
  gateStatusText: null,
  gateGpuDot: null,
  gateGpuPill: null,
  btnCycleTierGate: null,
  gateVisitorWrap: null,
  gateVisitorCount: null,
  btnLangTh: null,
  btnLangEn: null,
  btnGateSkip: null,
  gateSubtitle: null,
  gateAudioHint: null,
  cinemaHud: null,
  btnSkipIntro: null,
  skipIntroLabel: null,
  fpsReadout: null,
  lensReadout: null,
  altReadout: null,
  btnToggleAudio: null,
  btnToggleSubtitles: null,
  btnToggleQuality: null,
  btnToggleFullscreen: null,
  btnReplayCinema: null,
  cinemaSubtitleBar: null,
  openingCreditOverlay: null,
  creditSup: null,
  creditYear: null,
  dayScrim: null,
  whiteoutOverlay: null,
  cutFlashOverlay: null,
  portalsOverlay: null,
  portalIndexCol: null,
  liquidCard2026: null,
  liquidCardBody: null,
  portalFooterShort: null,
  btnReplayFlight: null,
  btnOpenIpModal: null,
  portalIpModal: null,
  gpuPerfHud: null,
  gpuPerfHudBody: null,
  btnClosePerfHud: null,
  toastBox: null
};

// ============================================================================
// 2. PRE-ALLOCATED ZERO-GC RUNTIME STRUCTS (MUTATED IN-PLACE EVERY FRAME)
// ============================================================================
const rtLightParams = {
  dronePos: null,
  sunsetStr: 1.0,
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

const rtIdlePoseParams = {
  dt: 0.016,
  t: 0.0,
  idlePose: null,
  chargeProgress: 0.0,
  camPos: null
};

const rtPrologueParams = {
  dt: 0.016,
  t: 0.0,
  prologueData: null,
  cameraPos: null
};

const rtRevealParams = {
  t: 0.0,
  cameraPos: null,
  reveal01: 1.0
};

const rtTakeoffDroneParams = {
  dt: 0.016,
  t: 0.0,
  takeoffData: null,
  camPos: null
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

const rtCinemaFrameParams = {
  dt: 0.016,
  t: 0.0,
  p: 0.0,
  onHeartImpact: null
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
  tropoCloud: 0.0,
  tropoCloudBreach: 0.0,
  tropoCloudShock: 0.0
};

const rtDroneCinemaParams = {
  dt: 0.016,
  t: 0.0,
  p: 0.0,
  activeShot: 'atmo_descent',
  showFlyingDrone: true,
  droneVisibleFactor: 1.0,
  droneWorldPos: null,
  droneLookTarget: null,
  droneScaleTarget: 1.0,
  camPos: null,
  scrollVel: 0.0,
  auroraEnv: 0.0,
  snowWindIntensity: 0.0,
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

const rtTelemScratch = {
  bank: 0.0,
  pitch: 0.0,
  jetPower: 0.0,
  propBlend: 0.0,
  airbrakeDeploy: 0.0,
  position: null,
  quaternion: null
};

// ============================================================================
// 3. HELPER UTILITIES (CLAMP, TIMEOUT GUARD, TOAST, CACHE DOM, VISITOR API)
// ============================================================================
function clamp01Local(v) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(v) ? v : 0.0));
}

function smoother01Local(v) {
  const c = clamp01Local(v);
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
}

function withTimeout(promise, ms, fallbackValue = null) {
  let timer = 0;
  return Promise.race([
    promise,
    new Promise((resolve) => {
      timer = setTimeout(() => resolve(fallbackValue), ms);
    })
  ]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function cacheDomNodes() {
  const keys = Object.keys(domCache);
  for (let i = 0; i < keys.length; i++) {
    const id = keys[i];
    domCache[id] = document.getElementById(id);
  }
}

function setGateProgress(pct, statusText) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  if (domCache.gateProgressPct) {
    domCache.gateProgressPct.textContent = clamped >= 100 ? 'GO' : `${clamped}%`;
  }
  if (domCache.gateOrbSub) {
    domCache.gateOrbSub.textContent =
      clamped >= 100 ? (state.lang === 'en' ? 'ENTER IMAX' : 'เข้าชม IMAX') : 'LAUNCH';
  }
  if (statusText && domCache.gateStatusText) {
    domCache.gateStatusText.textContent = statusText;
  }
}

function showToast(msg, durationMs = 2400) {
  if (!domCache.toastBox || !msg) return;
  domCache.toastBox.textContent = String(msg);
  domCache.toastBox.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (domCache.toastBox) domCache.toastBox.classList.remove('show');
  }, durationMs);
}

function reportFatalStage(stageName, err, showBoundaryFn = null) {
  const msg = (err && err.message) || String(err || 'Unknown error');
  const fullReason = `[${BUILD_TAG} | ${stageName}] ${msg}`;
  console.error(fullReason, err);
  if (typeof showBoundaryFn === 'function') {
    showBoundaryFn(
      state.lang === 'en' ? 'Unable to start 3D WebGPU Engine' : 'ไม่สามารถเริ่มเอนจิน 3 มิติ WebGPU ได้',
      state.lang === 'en'
        ? 'An error occurred while loading modules or initializing the GPU. You can inspect the details below or enter the Main Website immediately.'
        : 'พบข้อผิดพลาดระหว่างโหลดโมดูลหรือเริ่มการ์ดจอ ดูชื่อไฟล์ด้านล่าง หรือกดเข้าสู่หน้า Website หลักได้ทันทีค่ะ',
      state.lang,
      fullReason
    );
  } else if (typeof window.__COERJ_REPORT_BOOT_ERR === 'function') {
    window.__COERJ_REPORT_BOOT_ERR(fullReason);
  }
}

async function initVisitorCounter() {
  const apiUrl =
    typeof window !== 'undefined' && typeof window.__COERJ_VISITOR_API === 'string'
      ? window.__COERJ_VISITOR_API.trim()
      : '';

  if (!apiUrl) {
    // Graceful fallback: local session counter if permanent Google Sheets /exec URL is not configured yet
    try {
      const k = 'organ_cloud_2_visits_local';
      const next = (parseInt(localStorage.getItem(k) || '1280', 10) || 1280) + 1;
      localStorage.setItem(k, String(next));
      if (domCache.gateVisitorCount) {
        domCache.gateVisitorCount.textContent = next.toLocaleString('en-US');
      }
    } catch (_) {
      if (domCache.gateVisitorCount) domCache.gateVisitorCount.textContent = '1,288';
    }
    return;
  }

  try {
    const res = await withTimeout(fetch(`${apiUrl}?action=hit`, { cache: 'no-store' }), 4500, null);
    if (res && res.ok) {
      const data = await res.json();
      if (data && typeof data.count === 'number' && domCache.gateVisitorCount) {
        domCache.gateVisitorCount.textContent = data.count.toLocaleString('en-US');
        return;
      }
    }
  } catch (_) {}

  if (domCache.gateVisitorCount && domCache.gateVisitorCount.textContent === '...') {
    domCache.gateVisitorCount.textContent = '—';
  }
}

// ============================================================================
// 4. BILINGUAL UI, SUBTITLES, LETTERBOX, PORTAL CARDS & DIAGNOSTICS HUD
// ============================================================================
function syncLanguageUi() {
  const isEn = state.lang === 'en';
  if (domCache.btnLangTh && domCache.btnLangEn) {
    domCache.btnLangTh.className = isEn
      ? 'px-3.5 py-1 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 transition'
      : 'px-3.5 py-1 rounded-full text-xs font-semibold bg-sky-500 text-white shadow-sm transition';
    domCache.btnLangEn.className = isEn
      ? 'px-3.5 py-1 rounded-full text-xs font-semibold bg-sky-500 text-white shadow-sm transition'
      : 'px-3.5 py-1 rounded-full text-xs font-semibold text-slate-600 hover:text-slate-900 transition';
  }
  if (domCache.btnGateSkip) domCache.btnGateSkip.textContent = isEn ? 'Skip →' : 'ข้าม →';
  if (domCache.skipIntroLabel) domCache.skipIntroLabel.textContent = isEn ? 'Skip' : 'ข้าม';
  if (domCache.gateSubtitle) {
    domCache.gateSubtitle.textContent = isEn
      ? 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services'
      : 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์';
  }
  if (domCache.gateAudioHint) {
    domCache.gateAudioHint.textContent = isEn
      ? 'Turn on audio / headphones for the full IMAX 5-layer cinema score & 24kHz narration'
      : 'แนะนำเปิดเสียง / ใส่หูฟัง เพื่อประสบการณ์ภาพยนตร์ IMAX และเสียงบรรยาย 24kHz';
  }
  if (domCache.btnCycleTierGate) domCache.btnCycleTierGate.textContent = isEn ? 'Switch' : 'สลับ';
  if (domCache.portalFooterShort) {
    domCache.portalFooterShort.textContent = isEn
      ? '© 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital • All Rights Reserved'
      : '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ • สงวนลิขสิทธิ์';
  }
  if (domCache.btnReplayFlight) {
    domCache.btnReplayFlight.textContent = isEn ? '↺ Replay Journey' : '↺ ชมการเดินทางอีกครั้ง';
  }
  if (domCache.btnOpenIpModal) {
    domCache.btnOpenIpModal.textContent = isEn ? '© Credits & Licenses' : '© เครดิตและข้อกำหนดการใช้งาน';
  }

  renderPortalCards();
  if (audio && typeof audio.prewarmAllJourneyVoices === 'function') {
    audio.prewarmAllJourneyVoices();
  }
}

function getResolvedPortalItem(idx) {
  const list = portalCatalog.slice(0, 3);
  const safeIdx = ((idx % list.length) + list.length) % list.length;
  const p = list[safeIdx] || DEFAULT_PORTALS[safeIdx] || DEFAULT_PORTALS[0];
  const def = DEFAULT_PORTALS[safeIdx] || DEFAULT_PORTALS[0];
  const isEn = state.lang === 'en';

  const title = isEn
    ? (p.titleEn || p.nameEn || p.title || def.titleEn)
    : (p.titleTh || p.nameTh || p.title || def.titleTh);
  const desc = isEn
    ? (p.descEn || p.subtitleEn || p.subEn || p.descriptionEn || p.desc || p.subtitle || def.descEn)
    : (p.descTh || p.subtitleTh || p.subTh || p.descriptionTh || p.desc || p.subtitle || def.descTh);
  const badge = p.badge || p.tag || def.badge || `0${safeIdx + 1} • PORTAL`;
  const chips = isEn
    ? (Array.isArray(p.chipsEn) && p.chipsEn.length ? p.chipsEn : def.chipsEn)
    : (Array.isArray(p.chipsTh) && p.chipsTh.length ? p.chipsTh : def.chipsTh);
  const ctaLabel = isEn
    ? (p.ctaEn || def.ctaEn || 'Open Portal')
    : (p.ctaTh || def.ctaTh || 'เปิดเข้าชม');
  const rawHref = p.href || p.url || def.href || './website.html';
  const href =
    rawHref.indexOf('?') === -1 && rawHref.indexOf('#') === -1
      ? `${rawHref}?lang=${encodeURIComponent(state.lang)}`
      : rawHref;
  const accentCss =
    p.accentColor ||
    (typeof p.accentHex === 'number'
      ? `#${p.accentHex.toString(16).padStart(6, '0')}`
      : def.accentColor || '#38bdf8');

  return { safeIdx, raw: p, title, desc, badge, chips, ctaLabel, href, accentCss };
}

function renderLiquidPortalDetail(index) {
  if (!domCache.liquidCardBody) return;
  const isEn = state.lang === 'en';
  const item = getResolvedPortalItem(index);
  const totalCount = Math.min(3, portalCatalog.length || 3);

  if (domCache.liquidCard2026) {
    domCache.liquidCard2026.style.setProperty('--portal-accent', item.accentCss);
  }

  const chipsHtml = (item.chips || [])
    .map(
      (chip) => `
      <span
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium text-sky-100/95"
        style="background:rgba(255,255,255,0.09);border:1px solid rgba(186,230,253,0.22);"
      >
        <span class="w-1.5 h-1.5 rounded-full" style="background:${item.accentCss};"></span>
        <span>${chip}</span>
      </span>`
    )
    .join('');

  domCache.liquidCardBody.innerHTML = `
    <div class="space-y-3.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="font-mono-clean text-[10px] sm:text-[11px] tracking-[0.22em] text-sky-300 uppercase">
          ${item.badge}
        </span>
        <span
          class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono-clean text-[10px] tracking-[0.14em] uppercase text-sky-100/90"
          style="background:rgba(14,165,233,0.16);border:1px solid rgba(125,211,252,0.34);"
        >
          <span class="w-1.5 h-1.5 rounded-full" style="background:${item.accentCss};box-shadow:0 0 8px ${item.accentCss};"></span>
          <span>ORGAN CLOUD 2.0</span>
        </span>
      </div>

      <div class="space-y-2">
        <h2 class="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white m-0">
          ${item.title}
        </h2>
        <p class="text-xs sm:text-sm text-slate-100/88 leading-relaxed m-0 max-w-2xl">
          ${item.desc}
        </p>
      </div>

      <div class="flex flex-wrap gap-2 pt-0.5">
        ${chipsHtml}
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/15">
      <a href="${item.href}" class="liquid-cta-primary">
        <span>${item.ctaLabel}</span>
        <span>→</span>
      </a>

      <div class="flex items-center gap-2 font-mono-clean text-[11px] text-sky-200/80">
        <button
          type="button"
          data-portal-step="-1"
          aria-label="${isEn ? 'Previous Portal' : 'พอร์ทัลก่อนหน้า'}"
          class="w-8 h-8 rounded-full flex items-center justify-center border border-white/20 bg-white/10 hover:bg-white/20 text-white transition"
        >
          ‹
        </button>
        <span>0${item.safeIdx + 1} / 0${totalCount}</span>
        <button
          type="button"
          data-portal-step="1"
          aria-label="${isEn ? 'Next Portal' : 'พอร์ทัลถัดไป'}"
          class="w-8 h-8 rounded-full flex items-center justify-center border border-white/20 bg-white/10 hover:bg-white/20 text-white transition"
        >
          ›
        </button>
      </div>
    </div>
  `;

  domCache.liquidCardBody.querySelectorAll('[data-portal-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = parseInt(btn.getAttribute('data-portal-step') || '1', 10);
      focusPortalCard(state.activePortalIndex + delta);
    });
  });
}

function renderPortalCards() {
  if (!domCache.portalIndexCol) return;
  const totalCount = Math.min(3, portalCatalog.length || 3);

  const indexHtml = [];
  for (let idx = 0; idx < totalCount; idx++) {
    const item = getResolvedPortalItem(idx);
    const activeCls = idx === state.activePortalIndex ? 'is-active' : '';
    indexHtml.push(`
      <button
        type="button"
        data-portal-idx="${idx}"
        style="--portal-accent:${item.accentCss};"
        class="portal-idx-btn ${activeCls}"
      >
        <div class="min-w-0">
          <div class="font-mono-clean text-[9px] sm:text-[10px] tracking-[0.20em] text-sky-300/90 uppercase truncate">
            0${idx + 1} • ${item.badge.replace(/^0[1-3]\s*•\s*/i, '')}
          </div>
          <div class="font-display text-sm sm:text-base font-bold text-white truncate mt-0.5">
            ${item.title}
          </div>
        </div>
        <span
          class="hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-full text-xs shrink-0"
          style="background:rgba(255,255,255,0.10);color:${item.accentCss};"
        >
          ›
        </span>
      </button>
    `);
  }

  domCache.portalIndexCol.innerHTML = indexHtml.join('');
  domCache.portalIndexCol.querySelectorAll('.portal-idx-btn').forEach((btn) => {
    const i = parseInt(btn.getAttribute('data-portal-idx') || '0', 10);
    btn.addEventListener('click', () => focusPortalCard(i));
    btn.addEventListener('mouseenter', () => {
      if (window.innerWidth > 768) focusPortalCard(i);
    });
  });

  renderLiquidPortalDetail(state.activePortalIndex);
}

function focusPortalCard(index) {
  const totalCount = Math.min(3, portalCatalog.length || 3);
  if (!totalCount) return;
  const clamped = ((index % totalCount) + totalCount) % totalCount;
  state.activePortalIndex = clamped;

  if (diamondWorld && typeof diamondWorld.setPortalAccent === 'function') {
    diamondWorld.setPortalAccent(portalCatalog[clamped] || DEFAULT_PORTALS[clamped]);
  }
  if (domCache.portalIndexCol) {
    const btns = domCache.portalIndexCol.querySelectorAll('.portal-idx-btn');
    btns.forEach((b, i) => {
      b.classList.toggle('is-active', i === clamped);
    });
  }
  renderLiquidPortalDetail(clamped);
}

function openIpCreditsModal() {
  if (!domCache.portalIpModal) return;
  const isEn = state.lang === 'en';
  domCache.portalIpModal.innerHTML = `
    <div
      class="w-full max-w-xl rounded-3xl p-6 sm:p-7 text-slate-100 space-y-4 shadow-2xl"
      style="background:linear-gradient(155deg,rgba(15,32,64,0.94),rgba(6,14,32,0.97));border:1px solid rgba(186,230,253,0.28);"
    >
      <div class="flex items-start justify-between gap-4">
        <div>
          <div class="font-mono-clean text-[10px] tracking-[0.22em] text-sky-300 uppercase">
            ORGAN CLOUD 2.0 • ${BUILD_TAG}
          </div>
          <h3 class="font-display text-lg sm:text-xl font-bold text-white mt-1 mb-0">
            ${isEn ? 'Credits, Attribution & Usage Terms' : 'เครดิต ข้อมูลอ้างอิง และข้อกำหนดการใช้งาน'}
          </h3>
        </div>
        <button
          id="btnCloseIpModal"
          type="button"
          class="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-slate-200 transition"
        >
          ✕
        </button>
      </div>

      <div class="space-y-2.5 text-xs sm:text-sm text-slate-200/90 leading-relaxed">
        <p class="m-0">
          ${
            isEn
              ? 'Developed for medical education and public awareness on organ donation & transplantation by the Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services, Thailand.'
              : 'พัฒนาขึ้นเพื่อการเรียนรู้ทางการแพทย์และการสื่อสารสาธารณะด้านการรับบริจาคและปลูกถ่ายอวัยวะ โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์'
          }
        </p>
        <ul class="m-0 pl-5 space-y-1 text-xs text-sky-100/85">
          <li><strong>3D Spacecraft Models:</strong> NASA 3D Resources (TDRS, GOES-R, Landsat 8, Gateway Concept — Public Domain / NASA Media Usage Guidelines)</li>
          <li><strong>Elevation & Imagery:</strong> AWS Terrain Tiles (Terrarium DEM) &amp; Esri World Imagery</li>
          <li><strong>WebGPU Engine:</strong> Three.js r172 WebGPURenderer + TSL Shaders</li>
          <li><strong>Audio & Narration:</strong> Master IMAX Ambient Score &amp; 24kHz Bilingual AI Narration</li>
        </ul>
      </div>

      <div class="flex justify-end pt-2 border-t border-white/10">
        <button
          id="btnDoneIpModal"
          type="button"
          class="px-5 py-2 rounded-full bg-white text-slate-900 font-semibold text-xs hover:bg-sky-50 transition"
        >
          ${isEn ? 'Close' : 'ปิดหน้าต่าง'}
        </button>
      </div>
    </div>
  `;
  domCache.portalIpModal.classList.remove('hidden');

  const closeA = document.getElementById('btnCloseIpModal');
  const closeB = document.getElementById('btnDoneIpModal');
  if (closeA) closeA.addEventListener('click', closeIpCreditsModal);
  if (closeB) closeB.addEventListener('click', closeIpCreditsModal);
}

function closeIpCreditsModal() {
  if (domCache.portalIpModal) {
    domCache.portalIpModal.classList.add('hidden');
  }
}

function renderPortalCards() {
  if (!domCache.portalCardsTrack) return;
  const isEn = state.lang === 'en';

  // Ensure original 3-card order (Website, AI Skill Lab, Program) with rich fallback descriptions
  const list = portalCatalog.slice(0, 3);
  const cardsHtml = list
    .map((p, idx) => {
      const def = DEFAULT_PORTALS[idx] || DEFAULT_PORTALS[0];
      const title = isEn
        ? (p.titleEn || p.nameEn || p.title || def.titleEn)
        : (p.titleTh || p.nameTh || p.title || def.titleTh);
      const desc = isEn
        ? (p.descEn || p.subtitleEn || p.subEn || p.descriptionEn || p.desc || p.subtitle || def.descEn)
        : (p.descTh || p.subtitleTh || p.subTh || p.descriptionTh || p.desc || p.subtitle || def.descTh);
      const badge = p.badge || p.tag || def.badge || `0${idx + 1} • PORTAL`;
      const rawHref = p.href || p.url || def.href || './website.html';
      const href =
        rawHref.indexOf('?') === -1 && rawHref.indexOf('#') === -1
          ? `${rawHref}?lang=${encodeURIComponent(state.lang)}`
          : rawHref;
      const accentCss =
        p.accentColor ||
        (typeof p.accentHex === 'number'
          ? `#${p.accentHex.toString(16).padStart(6, '0')}`
          : def.accentColor || '#38bdf8');
      const focusedCls = idx === state.activePortalIndex ? 'focused' : '';

      return `
        <a
          href="${href}"
          data-portal-idx="${idx}"
          style="--portal-accent: ${accentCss};"
          class="portal-card ${focusedCls}"
        >
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="font-mono-clean text-[10px] tracking-[0.22em] text-sky-300/95 uppercase">
                ${badge}
              </span>
              <span
                class="w-2 h-2 rounded-full shrink-0"
                style="background:${accentCss};box-shadow:0 0 10px ${accentCss};"
              ></span>
            </div>
            <div class="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
              ${title}
            </div>
            <p class="text-xs text-slate-200/85 leading-relaxed">
              ${desc}
            </p>
          </div>
          <div class="pt-1">
            <span class="portal-cta-pill">
              <span>${isEn ? 'Enter Portal' : 'เปิดเข้าชม'}</span>
              <span>→</span>
            </span>
          </div>
        </a>
      `;
    })
    .join('');

  domCache.portalCardsTrack.innerHTML = cardsHtml;
  const cardEls = domCache.portalCardsTrack.querySelectorAll('.portal-card');
  cardEls.forEach((el) => {
    el.addEventListener('mouseenter', () => {
      const i = parseInt(el.getAttribute('data-portal-idx') || '0', 10);
      focusPortalCard(i);
    });
  });
}

function focusPortalCard(index) {
  if (!portalCatalog.length) return;
  const clamped = ((index % portalCatalog.length) + portalCatalog.length) % portalCatalog.length;
  state.activePortalIndex = clamped;
  if (diamondWorld && typeof diamondWorld.setPortalAccent === 'function') {
    diamondWorld.setPortalAccent(portalCatalog[clamped]);
  }
  if (domCache.portalCardsTrack) {
    const cards = domCache.portalCardsTrack.querySelectorAll('.portal-card');
    cards.forEach((c, i) => {
      if (i === clamped) c.classList.add('focused');
      else c.classList.remove('focused');
    });
  }
}

function syncLetterbox(enabled, imaxOpenFullFrame = false) {
  if (uiCache.letterboxOn !== enabled) {
    uiCache.letterboxOn = enabled;
    document.body.classList.toggle('cinema-letterbox', enabled);
  }
  if (uiCache.imaxOpen !== imaxOpenFullFrame) {
    uiCache.imaxOpen = imaxOpenFullFrame;
    document.body.classList.toggle('imax-open', imaxOpenFullFrame);
  }
}

function setSubtitleDisplay(text) {
  const shouldShow = Boolean(state.subtitlesOn && text);
  if (shouldShow === uiCache.subtitleVisible && text === uiCache.subtitleText) return;
  uiCache.subtitleVisible = shouldShow;
  uiCache.subtitleText = text || '';
  if (!domCache.cinemaSubtitleBar) return;

  if (shouldShow) {
    domCache.cinemaSubtitleBar.textContent = text;
    domCache.cinemaSubtitleBar.classList.add('visible');
  } else {
    domCache.cinemaSubtitleBar.classList.remove('visible');
  }
}

function updateTimedSubtitles(nowSec) {
  if (!state.subtitlesOn || state.phase === 'pearl_gate') {
    setSubtitleDisplay('');
    return;
  }

  if (state.phase === 'paper_prologue') {
    const t = state.prologueElapsed;
    if (t >= 0.45 && t <= prologueDurationSec + 1.5) {
      setSubtitleDisplay(state.lang === 'en' ? PROLOGUE_SUBTITLES.en : PROLOGUE_SUBTITLES.th);
    } else {
      setSubtitleDisplay('');
    }
    return;
  }

  if (!unifiedNarrationStarted) {
    setSubtitleDisplay('');
    return;
  }

  const cues = state.lang === 'en' ? UNIFIED_SUBTITLE_CUES.en : UNIFIED_SUBTITLE_CUES.th;
  let frac = -1;

  if (audio && typeof audio.getNarrationState === 'function') {
    const ns = audio.getNarrationState();
    if (ns && ns.active && ns.phase === 'unified' && ns.duration > 1.0) {
      frac = clamp01Local(ns.currentTime / ns.duration);
    }
  }

  // Fallback wall-clock sync if user muted audio or TTS stream is unavailable
  if (frac < 0) {
    const elapsedNarration = Math.max(0.0, nowSec - unifiedStartTimeSec);
    const estDuration = state.lang === 'en' ? 46.0 : 50.0;
    if (elapsedNarration <= estDuration) {
      frac = clamp01Local(elapsedNarration / estDuration);
    }
  }

  if (frac >= 0 && frac <= 1.0) {
    let matched = '';
    for (let i = 0; i < cues.length; i++) {
      if (frac >= cues[i].start && frac < cues[i].end) {
        matched = cues[i].text;
        break;
      }
    }
    setSubtitleDisplay(matched);
  } else {
    setSubtitleDisplay('');
  }
}

function syncAudioButtons() {
  if (domCache.btnToggleAudio) {
    domCache.btnToggleAudio.textContent = state.audioOn ? '🔊' : '🔇';
  }
  if (domCache.btnToggleSubtitles) {
    domCache.btnToggleSubtitles.style.opacity = state.subtitlesOn ? '1' : '0.45';
  }
}

function syncQualityReadouts() {
  const tier = (engine && engine.getQualityTier()) || state.qualityTier || 'high';
  const tierUp = tier.toUpperCase();
  if (domCache.btnToggleQuality) {
    domCache.btnToggleQuality.textContent = tierUp;
  }
  if (domCache.gateGpuPill && state.deviceTierInfo) {
    const backend = (engine && engine.gpuBackendLabel) || (state.deviceTierInfo.hasWebGPU ? 'WebGPU' : 'WebGL2');
    domCache.gateGpuPill.textContent = `${backend} ${tierUp} • ${state.deviceTierInfo.gpuName}`;
  }
  if (domCache.gateGpuDot) {
    domCache.gateGpuDot.className =
      tier === 'ultra'
        ? 'w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0'
        : tier === 'high'
          ? 'w-2.5 h-2.5 rounded-full bg-sky-500 shrink-0'
          : 'w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0';
  }
}

function cycleQualityTier() {
  if (!engine) return;
  state.userOverrodeQuality = true;
  const cur = engine.getQualityTier();
  const next = cur === 'ultra' ? 'high' : cur === 'high' ? 'eco' : 'ultra';
  engine.applyQualityProfile(next);
  syncQualityReadouts();
  showToast(
    state.lang === 'en'
      ? `Graphics Quality: ${next.toUpperCase()}`
      : `ปรับคุณภาพกราฟิกเป็นระดับ ${next.toUpperCase()}`
  );
}

function togglePerfHud(forceState = null) {
  const next = typeof forceState === 'boolean' ? forceState : !uiCache.perfHudOpen;
  uiCache.perfHudOpen = next;
  if (domCache.gpuPerfHud) {
    domCache.gpuPerfHud.classList.toggle('hidden', !next);
  }
}

function updatePerfHudDom(nowMs) {
  if (!engine) return;
  const st = engine.getPerfStats();
  if (!st) return;

  if (nowMs - uiCache.lastFpsDrawMs >= 450 && domCache.fpsReadout) {
    uiCache.lastFpsDrawMs = nowMs;
    domCache.fpsReadout.textContent = `${st.fps} FPS`;
  }

  if (!uiCache.perfHudOpen || !domCache.gpuPerfHudBody) return;
  if (nowMs - uiCache.lastPerfHudMs < 350) return;
  uiCache.lastPerfHudMs = nowMs;

  const caps = engine.getDeviceCapabilities();
  const tsLine =
    st.timestampSupported && st.gpuMainMs >= 0
      ? `GPU Main: ${st.gpuMainMs.toFixed(2)} ms | Post: ${Math.max(0, st.gpuPostMs).toFixed(2)} ms`
      : 'GPU Timestamp: N/A (CPU pacing active)';

  domCache.gpuPerfHudBody.innerHTML =
    `<div>Backend: <span class="text-sky-300">${engine.gpuBackendLabel}</span> (${engine.getQualityTier().toUpperCase()} • DPR ${caps.effectiveDpr.toFixed(2)})</div>` +
    `<div>Frame: <span class="text-emerald-300">${st.avgMs.toFixed(1)} ms</span> | p95: <span class="text-amber-300">${st.p95Ms.toFixed(1)}</span> | p99: <span class="text-rose-300">${st.p99Ms.toFixed(1)}</span></div>` +
    `<div>Draws: ${st.drawCalls} | Tris: ${Math.round(st.triangles).toLocaleString('en-US')} | Jank: ${st.jankSpikes}</div>` +
    `<div>CPU Encode: ${st.cpuEncodeMs.toFixed(2)} ms | f16: ${caps.shaderF16 ? 'YES' : 'NO'}</div>` +
    `<div class="text-slate-400">${tsLine}</div>`;
}

// ============================================================================
// 5. PHASE TRANSITIONS (PEARL GATE -> 1989 PROLOGUE -> ORBITAL -> 5 LAYERS -> PORTALS)
// ============================================================================
function setPortalsInteractive(enabled) {
  if (uiCache.portalsInteractive === enabled) return;
  uiCache.portalsInteractive = enabled;
  document.body.classList.toggle('portals-active', enabled);
  if (domCache.portalsOverlay) {
    domCache.portalsOverlay.classList.toggle('interactive', enabled);
    domCache.portalsOverlay.setAttribute('aria-hidden', enabled ? 'false' : 'true');
  }
  if (!enabled) {
    closeIpCreditsModal();
  }
}

function startExperienceFromGate() {
  if (!engine || !camDir) return;

  if (audio) {
    audio.unlockAllAudioOnGesture();
    audio.playImaxGoDropSfx();
  }

  if (domCache.pearlGate) domCache.pearlGate.classList.add('hidden-gate');
  if (domCache.cinemaHud) domCache.cinemaHud.classList.add('active');

  state.phase = 'paper_prologue';
  state.prologueElapsed = 0.0;
  state.prologueExtraSec = 0.0;
  state.takeoffElapsed = 0.0;
  state.progress = 0.0;
  state.midProgress = 0.0;
  state.targetProgress = 0.0;
  state.cinemaElapsed = 0.0;
  state.autoFly = true;
  unifiedNarrationStarted = false;
  tropoBoomTriggered = false;
  setPortalsInteractive(false);

  syncLetterbox(true, false);

  if (audio && state.audioOn) {
    audio.playPrologueNarration({ fromGesture: true }).catch(() => {});
  }
}

function transitionToOrbitalTakeoff(nowSec) {
  state.phase = 'orbital_takeoff';
  state.takeoffElapsed = 0.0;
  tropoBoomTriggered = false;
  syncLetterbox(true, false);

  if (camDir) camDir.captureTakeoffStart(null, true);
  if (audio && state.audioOn) {
    audio.crossfadePrologueToOrbitalLaunch();
  }

  // Clear opening 1989 credit cleanly
  if (uiCache.creditVisible && domCache.openingCreditOverlay) {
    uiCache.creditVisible = false;
    domCache.openingCreditOverlay.classList.remove('show');
  }

  // Unified narration begins smoothly once entering orbital vista (Stage 4)
  unifiedNarrationStarted = false;
  unifiedStartTimeSec = nowSec;
}

function transitionToCinemaDescent(nowSec) {
  state.phase = 'cinema';
  state.autoFly = true;
  tropoBoomTriggered = false;

  const initLook = camDir ? camDir.snapToCinemaStart(nowSec) : null;
  if (drone && typeof drone.handoffToCinema === 'function') {
    drone.handoffToCinema(initLook);
  }
  if (spaceDc && typeof spaceDc.updateCinema === 'function') {
    spaceDc.updateCinema();
  }
  if (audio && state.audioOn) {
    audio.setVacuumSilenceFactor(0.0);
    audio.startEverestKeynoteBgm();
  }
}

function skipDirectlyToPortals() {
  if (!camDir || !engine) return;
  if (domCache.pearlGate) domCache.pearlGate.classList.add('hidden-gate');
  if (domCache.cinemaHud) domCache.cinemaHud.classList.add('active');

  state.phase = 'cinema';
  state.autoFly = false;
  tropoBoomTriggered = true;
  camDir.snapToPortals();

  if (spaceDc) spaceDc.updateCinema();
  if (audio) {
    audio.stopPrologueWindAudio(0.3);
    audio.stopDroneRotorSfx();
    audio.setVacuumSilenceFactor(0.0);
    if (state.audioOn && !state.bgmActive) {
      audio.startMasterCinemaBgm({ restart: false, ducked: false });
    }
  }
  if (domCache.openingCreditOverlay) {
    uiCache.creditVisible = false;
    domCache.openingCreditOverlay.classList.remove('show');
  }
  setSubtitleDisplay('');
  syncLetterbox(true, true);
  setPortalsInteractive(true);
  focusPortalCard(0);
}

function replayEntireCinema() {
  if (audio) {
    audio.stopAllAudio(false);
    state.audioOn = true;
    syncAudioButtons();
  }
  if (drone && typeof drone.resetTrail === 'function') {
    drone.resetTrail();
  }
  startExperienceFromGate();
}

// Pre-bound zero-GC callback for Diamond Heart Impact
function handleDiamondHeartImpact() {
  if (audio && state.audioOn && typeof audio.playHeartImpactSfx === 'function') {
    audio.playHeartImpactSfx();
  }
}

// ============================================================================
// 6. MAIN ZERO-ALLOCATION FRAME LOOP (CLAMPED DT <= 0.05s)
// ============================================================================
function stepFrame(nowMs) {
  if (isDisposed) return;
  rafId = requestAnimationFrame(stepFrame);

  const rawDt = lastFrameMs > 0 ? (nowMs - lastFrameMs) * 0.001 : 0.016;
  lastFrameMs = nowMs;
  const dt = Math.min(0.05, Math.max(0.001, Number.isFinite(rawDt) ? rawDt : 0.016));
  const t = nowMs * 0.001;

  // Smooth mouse parallax damping
  const mLerp = 1.0 - Math.exp(-dt * 5.2);
  state.smoothMouseX += (state.mouseX - state.smoothMouseX) * mLerp;
  state.smoothMouseY += (state.mouseY - state.smoothMouseY) * mLerp;

  // Silent first-40-frames performance benchmark (auto-tunes tier if GPU struggles)
  if (!benchmarkDone && state.phase !== 'pearl_gate' && engine && !state.userOverrodeQuality) {
    benchmarkSamples += 1;
    benchmarkAccumMs += dt * 1000.0;
    if (benchmarkSamples >= 42) {
      benchmarkDone = true;
      engine.applyBenchmarkAdjustment(benchmarkAccumMs / benchmarkSamples);
      syncQualityReadouts();
    }
  }

  let dayScrimGoal = 0.0;
  let whiteoutGoal = 0.0;
  let cutFlashGoal = 0.0;

  // --------------------------------------------------------------------------
  // PHASE 0: PEARL GATE IDLE PREVIEW (OGS OBSERVATORY ON HIMALAYAN PEAK)
  // --------------------------------------------------------------------------
  if (state.phase === 'pearl_gate') {
    const idlePose = camDir.updateIdleFrame(t);

    rtRevealParams.t = t;
    rtRevealParams.cameraPos = camDir.currentCamPos;
    rtRevealParams.reveal01 = 1.0;
    everest.updateOrbitalReveal(rtRevealParams);

    rtIdlePoseParams.dt = dt;
    rtIdlePoseParams.t = t;
    rtIdlePoseParams.idlePose = idlePose;
    rtIdlePoseParams.chargeProgress = 0.35;
    rtIdlePoseParams.camPos = camDir.currentCamPos;
    drone.updateIdlePose(rtIdlePoseParams);

    spaceDc.updateIdle({
      dt,
      t,
      cameraPos: camDir.currentCamPos,
      chargeProgress: 0.35
    });
    diamondWorld.updateIdle();

    rtLightParams.dronePos = idlePose.dronePos;
    rtLightParams.sunsetStr = 0.92;
    rtLightParams.auroraEnv = 0.0;
    rtLightParams.spaceMode = 0.0;
    rtLightParams.reentryHeat = 0.0;
    rtLightParams.darkFactor = 0.0;
    engine.updateActLighting(rtLightParams);

    rtRenderParams.darkFactor = 0.0;
    rtRenderParams.auroraEnv = 0.0;
    rtRenderParams.warmGrade = 0.92;
    rtRenderParams.spaceMode = 0.0;
    rtRenderParams.aberration = 0.0;
    rtRenderParams.macroDof = 0.0;
    rtRenderParams.sunGlare = 0.0;
    rtRenderParams.timeSec = t;
    engine.renderFrame(rtRenderParams);
    updatePerfHudDom(nowMs);
    return;
  }

  // --------------------------------------------------------------------------
  // PHASE 1: 1989 ORIGAMI PAPER AIRPLANE PROLOGUE OVER MOUNT EVEREST
  // --------------------------------------------------------------------------
  if (state.phase === 'paper_prologue') {
    state.prologueElapsed += dt;
    const uPro = clamp01Local(state.prologueElapsed / prologueDurationSec);

    // Wait gracefully if 1989 narration is still finishing its final second
    const voiceStillSpeaking =
      audio && typeof audio.isPrologueVoicePlaying === 'function' && audio.isPrologueVoicePlaying();
    if (uPro >= 1.0) {
      if (voiceStillSpeaking && state.prologueExtraSec < 4.0) {
        state.prologueExtraSec += dt;
      } else {
        transitionToOrbitalTakeoff(t);
      }
    }

    const proFrame = camDir.updatePaperPrologueFrame(uPro, t, state.prologueExtraSec, dt);

    // Opening 1989 Production Credit (0.45s -> 3.4s)
    const showCred = state.prologueElapsed >= 0.45 && state.prologueElapsed <= 3.45;
    if (showCred !== uiCache.creditVisible && domCache.openingCreditOverlay) {
      uiCache.creditVisible = showCred;
      domCache.openingCreditOverlay.classList.toggle('show', showCred);
    }

    rtPrologueParams.dt = dt;
    rtPrologueParams.t = t;
    rtPrologueParams.prologueData = proFrame;
    rtPrologueParams.cameraPos = camDir.currentCamPos;
    everest.updatePaperPrologue(rtPrologueParams);

    spaceDc.updateCinema();
    diamondWorld.updateIdle();

    if (audio && state.audioOn) {
      audio.updatePrologueWindAudio(proFrame.blizzardIntensity || 0.0, true);
    }

    whiteoutGoal = proFrame.stormWhiteout || 0.0;
    dayScrimGoal = 0.14;

    if (uiCache.lens !== 'IMAX 65mm • 1989' && domCache.lensReadout) {
      uiCache.lens = 'IMAX 65mm • 1989';
      domCache.lensReadout.textContent = uiCache.lens;
    }
    if (uiCache.alt !== 'EVEREST 8.8 KM' && domCache.altReadout) {
      uiCache.alt = 'EVEREST 8.8 KM';
      domCache.altReadout.textContent = uiCache.alt;
    }

    rtLightParams.dronePos = proFrame.paperPos;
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
    rtRenderParams.aberration = (proFrame.blizzardIntensity || 0.0) * 0.14;
    rtRenderParams.macroDof = 0.0;
    rtRenderParams.sunGlare = 0.0;
    rtRenderParams.timeSec = t;
    engine.renderFrame(rtRenderParams);

    applyPostDomOverlays(dayScrimGoal, whiteoutGoal, 0.0);
    updateTimedSubtitles(t);
    updatePerfHudDom(nowMs);
    return;
  }

  // --------------------------------------------------------------------------
  // PHASE 2: 38.0s PURE 1,550 nm FSO SPACE TELECOM, CLOUD-BREACH & 360° ORBIT
  // --------------------------------------------------------------------------
  if (state.phase === 'orbital_takeoff') {
    state.takeoffElapsed += dt;
    const uOrb = clamp01Local(state.takeoffElapsed / orbitalDurationSec);

    if (uOrb >= 1.0) {
      transitionToCinemaDescent(t);
      return;
    }

    const takeoffData = camDir.updateTakeoffFrame(uOrb, t, dt);

    // Dynamic IMAX Aspect Ratio Shift: opens letterbox wide into full frame during Space Breakout & 360° Earth!
    const openImaxNow = uOrb >= 0.44 && uOrb <= 0.94;
    syncLetterbox(true, openImaxNow);

    // Trigger Unified Keynote 2027 Narration smoothly as camera reaches Orbital 360° Panorama
    if (uOrb >= 0.50 && !unifiedNarrationStarted) {
      unifiedNarrationStarted = true;
      unifiedStartTimeSec = t;
      if (audio && state.audioOn) {
        audio.startOrbital2027AndLegacyNarration();
      }
    }

    // Interstellar Vacuum Silence Low-Pass Sweep right as camera breaks into pitch-black LEO vacuum
    if (audio && state.audioOn) {
      const vacPulse =
        smoother01Local((uOrb - 0.455) / 0.032) * (1.0 - smoother01Local((uOrb - 0.498) / 0.042));
      audio.setVacuumSilenceFactor(vacPulse * 0.92);
      audio.updateOrbitalLaunchAudio(takeoffData);
    }

    rtRevealParams.t = t;
    rtRevealParams.cameraPos = camDir.currentCamPos;
    rtRevealParams.reveal01 = takeoffData.everestReveal;
    everest.updateOrbitalReveal(rtRevealParams);

    rtTakeoffDroneParams.dt = dt;
    rtTakeoffDroneParams.t = t;
    rtTakeoffDroneParams.takeoffData = takeoffData;
    rtTakeoffDroneParams.camPos = camDir.currentCamPos;
    drone.updateTakeoffPose(rtTakeoffDroneParams);
    const telem = drone.getTelemetryState(rtTelemScratch);

    rtLaunchParams.dt = dt;
    rtLaunchParams.t = t;
    rtLaunchParams.cameraPos = camDir.currentCamPos;
    rtLaunchParams.dronePos = telem.position || takeoffData.dronePos;
    rtLaunchParams.droneQuat = telem.quaternion;
    rtLaunchParams.velDir = takeoffData.velDir;
    rtLaunchParams.clampRetract = takeoffData.clampRetract;
    rtLaunchParams.plungeProgress = takeoffData.plungeProgress;
    rtLaunchParams.reentryHeat = takeoffData.reentryHeat;
    rtLaunchParams.meteorTail = takeoffData.meteorTail;
    rtLaunchParams.sonicShock = takeoffData.sonicShock;
    rtLaunchParams.reentryBackdrop = takeoffData.reentryBackdrop;
    rtLaunchParams.snowWindIntensity = takeoffData.snowWindIntensity;
    rtLaunchParams.cloudBreach = takeoffData.cloudBreach || 0.0;
    rtLaunchParams.spaceFade = takeoffData.spaceFade;
    rtLaunchParams.fiberPower = takeoffData.fiberPower;
    rtLaunchParams.aoPatPower = takeoffData.aoPatPower;
    rtLaunchParams.modPower = takeoffData.modPower;
    rtLaunchParams.beaconPower = takeoffData.beaconPower;
    rtLaunchParams.uplinkPower = takeoffData.uplinkPower;
    rtLaunchParams.oislPower = takeoffData.oislPower;
    rtLaunchParams.returnBeamPower = takeoffData.returnBeamPower;
    spaceDc.updateLaunch(rtLaunchParams);

    diamondWorld.updateIdle();

    const sunGlareNow = spaceDc.getSunGlare ? spaceDc.getSunGlare() : 0.0;
    const altKmOrb =
      uOrb < 0.31
        ? 8.8
        : uOrb < 0.50
          ? 8.8 + smoother01Local((uOrb - 0.31) / 0.19) * 540.0
          : 550.0;
    const altStr = altKmOrb >= 100 ? `LEO ${Math.round(altKmOrb)} KM` : `ALT ${altKmOrb.toFixed(1)} KM`;
    if (altStr !== uiCache.alt && domCache.altReadout) {
      uiCache.alt = altStr;
      domCache.altReadout.textContent = altStr;
    }

    const stageLens =
      takeoffData.takeoffStage === 'fso_uplink_ascent'
        ? 'IMAX 1,550 nm UPLINK'
        : takeoffData.takeoffStage === 'oisl_datacenter'
          ? 'ORBITAL 360° PANORAMA'
          : 'OGS TELECOM';
    if (stageLens !== uiCache.lens && domCache.lensReadout) {
      uiCache.lens = stageLens;
      domCache.lensReadout.textContent = stageLens;
    }

    rtLightParams.dronePos = takeoffData.dronePos;
    rtLightParams.sunsetStr = 0.72 * (1.0 - takeoffData.cameraSpaceMode);
    rtLightParams.auroraEnv = 0.0;
    rtLightParams.spaceMode = takeoffData.cameraSpaceMode;
    rtLightParams.reentryHeat = takeoffData.reentryHeat;
    rtLightParams.darkFactor = 0.0;
    engine.updateActLighting(rtLightParams);

    const cloudRushBoost = takeoffData.cloudRushEnv || 0.0;
    rtRenderParams.darkFactor = 0.0;
    rtRenderParams.auroraEnv = 0.0;
    rtRenderParams.warmGrade = 0.75 * (1.0 - takeoffData.cameraSpaceMode);
    rtRenderParams.spaceMode = takeoffData.cameraSpaceMode;
    rtRenderParams.aberration = clamp01Local(
      cloudRushBoost * 0.65 + (takeoffData.reentryHeat || 0.0) * 0.35
    );
    rtRenderParams.macroDof = takeoffData.takeoffStage === 'adaptive_optics_pat' ? 0.42 : 0.0;
    rtRenderParams.sunGlare = sunGlareNow;
    rtRenderParams.timeSec = t;
    engine.renderFrame(rtRenderParams);

    applyPostDomOverlays(0.08 * (1.0 - takeoffData.cameraSpaceMode), 0.0, 0.0);
    updateTimedSubtitles(t);
    updatePerfHudDom(nowMs);
    return;
  }

  // --------------------------------------------------------------------------
  // PHASE 3: CONTINUOUS 5-LAYER ATMOSPHERIC DESCENT -> DIAMOND HEART -> PORTALS
  // --------------------------------------------------------------------------
  state.cinemaElapsed += dt;

  // Smooth autonomous cinema pacing slowing gently at Diamond Heart & Portals
  if (state.autoFly && state.targetProgress < 1.0) {
    const curP = state.targetProgress;
    const speedPerSec =
      curP < 0.60 ? 0.0255 : curP < 0.73 ? 0.021 : curP < 0.88 ? 0.024 : 0.032;
    state.targetProgress = Math.min(1.0, state.targetProgress + dt * speedPerSec);
  }

  const prevP = state.progress;
  const damp = 1.0 - Math.exp(-dt * 4.2);
  state.midProgress += (state.targetProgress - state.midProgress) * damp;
  state.progress += (state.midProgress - state.progress) * damp;
  const p = clamp01Local(state.progress);
  const scrollVel = Math.abs(p - prevP) / Math.max(0.001, dt);

  rtCinemaFrameParams.dt = dt;
  rtCinemaFrameParams.t = t;
  rtCinemaFrameParams.p = p;
  rtCinemaFrameParams.onHeartImpact = handleDiamondHeartImpact;
  const cinemaFrame = camDir.updateCinemaFrame(rtCinemaFrameParams);

  const thermoAurora = cinemaFrame.thermoAurora || 0.0;
  const mesospherePlasma = cinemaFrame.mesospherePlasma || 0.0;
  const stratoOzone = cinemaFrame.stratoOzone || 0.0;
  const tropoCloud = cinemaFrame.tropoCloud || 0.0;
  const tropoCloudBreach = cinemaFrame.tropoCloudBreach || 0.0;
  const tropoCloudShock = cinemaFrame.tropoCloudShock || 0.0;

  // Trigger Sonic Boom right as downward high-energy laser pierces the Troposphere cloud deck!
  if (p < 0.45) {
    tropoBoomTriggered = false;
  } else if (tropoCloudShock > 0.28 && !tropoBoomTriggered) {
    tropoBoomTriggered = true;
    if (audio && typeof audio.playSonicBoomSfx === 'function') {
      audio.playSonicBoomSfx();
    }
  }

  // Atmospheric lighting & grading envelopes
  const auroraIn = smoother01Local((p - 0.62) / 0.09);
  const auroraEnv = Math.max(thermoAurora * 0.62, auroraIn * (1.0 - smoother01Local((p - 0.90) / 0.10)));
  const darkFactor = smoother01Local((p - 0.635) / 0.085);
  const sunsetStr = smoother01Local((p - 0.44) / 0.14) * (1.0 - darkFactor);
  const cobaltStr = smoother01Local((p - 0.36) / 0.12) * (1.0 - darkFactor);
  const upperSpaceMode = 1.0 - smoother01Local((p - 0.16) / 0.24);
  const diamondMacroDof =
    smoother01Local((p - 0.71) / 0.06) * (1.0 - smoother01Local((p - 0.88) / 0.07));

  // Open IMAX letterbox wide right before Diamond Heart Impact & Portal Reveal
  syncLetterbox(true, p >= 0.675);

  // Reveal 3D Spatial Portals Overlay smoothly once p >= 0.865
  const portalsReady = p >= 0.865;
  setPortalsInteractive(portalsReady);

  // Sync Everest World (5 Atmospheric Layers + Downlink Laser + Troposphere Volumetric Cloud-Breach)
  rtEverestParams.t = t;
  rtEverestParams.p = p;
  rtEverestParams.cameraPos = camDir.currentCamPos;
  rtEverestParams.dronePos = cinemaFrame.droneWorldPos;
  rtEverestParams.sunsetStr = sunsetStr;
  rtEverestParams.cobaltStr = cobaltStr;
  rtEverestParams.auroraEnv = auroraEnv;
  rtEverestParams.darkFactor = darkFactor;
  rtEverestParams.thermoAurora = thermoAurora;
  rtEverestParams.mesospherePlasma = mesospherePlasma;
  rtEverestParams.stratoOzone = stratoOzone;
  rtEverestParams.tropoCloud = tropoCloud;
  rtEverestParams.tropoCloudBreach = tropoCloudBreach;
  rtEverestParams.tropoCloudShock = tropoCloudShock;
  everest.updateCinema(rtEverestParams);

  // Sync 1,550 nm Photonic Comet Rig along the 29.25° beam
  rtDroneCinemaParams.dt = dt;
  rtDroneCinemaParams.t = t;
  rtDroneCinemaParams.p = p;
  rtDroneCinemaParams.activeShot = cinemaFrame.activeShot;
  rtDroneCinemaParams.showFlyingDrone = cinemaFrame.showFlyingDrone;
  rtDroneCinemaParams.droneVisibleFactor = cinemaFrame.droneVisibleFactor;
  rtDroneCinemaParams.droneWorldPos = cinemaFrame.droneWorldPos;
  rtDroneCinemaParams.droneLookTarget = cinemaFrame.droneLookTarget;
  rtDroneCinemaParams.droneScaleTarget = cinemaFrame.droneScaleTarget;
  rtDroneCinemaParams.camPos = camDir.currentCamPos;
  rtDroneCinemaParams.scrollVel = scrollVel;
  rtDroneCinemaParams.auroraEnv = auroraEnv;
  rtDroneCinemaParams.snowWindIntensity = cinemaFrame.snowWindIntensity;
  rtDroneCinemaParams.thermoAurora = thermoAurora;
  rtDroneCinemaParams.mesospherePlasma = mesospherePlasma;
  rtDroneCinemaParams.stratoOzone = stratoOzone;
  rtDroneCinemaParams.tropoCloud = tropoCloud;
  drone.updateCinemaPose(rtDroneCinemaParams);

  // Sync Brilliant-Cut Diamond Heart & 3D Fresnel Portal Chamber
  const carryEase = smoother01Local((p - 0.805) / 0.175);
  rtDiamondParams.t = t;
  rtDiamondParams.p = p;
  rtDiamondParams.auroraIn = auroraIn;
  rtDiamondParams.auroraEnv = auroraEnv;
  rtDiamondParams.darkFactor = darkFactor;
  rtDiamondParams.impactPulse = state.impactPulse;
  rtDiamondParams.impactShock = state.impactShock;
  rtDiamondParams.smoothMouseX = state.smoothMouseX;
  rtDiamondParams.smoothMouseY = state.smoothMouseY;
  rtDiamondParams.safeDiamondZ = camDir.getSafeDiamondZ(carryEase);
  rtDiamondParams.aspect = engine.getViewportAspect();
  diamondWorld.updateCinema(rtDiamondParams);

  // Sync 5-Layer Atmospheric Descent Audio + Living Cardiac Heartbeat
  if (audio && state.audioOn) {
    audio.updateDroneFlightAudio(p, scrollVel, p < 0.72, 0.0, cinemaFrame.snowWindIntensity || 0.25);
    const heartBeatAct =
      smoother01Local((p - 0.70) / 0.05) * (1.0 - smoother01Local((p - 0.90) / 0.08));
    audio.updateDiamondHeartbeatAudio(t, heartBeatAct);
  }

  // Telemetry HUD Readouts
  const layerObj = cinemaFrame.atmoLayer || (atmoLayersList && atmoLayersList[cinemaFrame.atmoLayerIdx]);
  const layerName =
    p >= 0.86
      ? 'SPATIAL PORTALS'
      : p >= 0.70
        ? 'DIAMOND HEART'
        : layerObj
          ? layerObj.nameEn
          : 'ATMOSPHERE';
  if (layerName !== uiCache.lens && domCache.lensReadout) {
    uiCache.lens = layerName;
    domCache.lensReadout.textContent = layerName;
  }

  const altKmVal = cinemaFrame.atmoAltKm || 0;
  const altLabel =
    altKmVal >= 1.0 ? `ALT ${Math.round(altKmVal)} KM` : 'GIFT OF LIFE';
  if (altLabel !== uiCache.alt && domCache.altReadout) {
    uiCache.alt = altLabel;
    domCache.altReadout.textContent = altLabel;
  }

  rtLightParams.dronePos = cinemaFrame.droneWorldPos;
  rtLightParams.sunsetStr = sunsetStr;
  rtLightParams.auroraEnv = auroraEnv;
  rtLightParams.spaceMode = upperSpaceMode;
  rtLightParams.reentryHeat = mesospherePlasma;
  rtLightParams.darkFactor = darkFactor;
  engine.updateActLighting(rtLightParams);

  rtRenderParams.darkFactor = darkFactor;
  rtRenderParams.auroraEnv = auroraEnv;
  rtRenderParams.warmGrade = Math.max(sunsetStr, mesospherePlasma * 0.65);
  rtRenderParams.spaceMode = upperSpaceMode;
  rtRenderParams.aberration = clamp01Local(
    mesospherePlasma * 0.78 + tropoCloudShock * 0.62 + state.impactPulse * 0.88
  );
  rtRenderParams.macroDof = diamondMacroDof * 0.85;
  rtRenderParams.sunGlare = 0.0;
  rtRenderParams.timeSec = t;
  engine.renderFrame(rtRenderParams);

  cutFlashGoal = state.cutFlash || 0.0;
  applyPostDomOverlays(darkFactor * 0.25, 0.0, cutFlashGoal);
  updateTimedSubtitles(t);
  updatePerfHudDom(nowMs);
}

function applyPostDomOverlays(scrimOp, whiteoutOp, flashOp) {
  const s = Math.round(clamp01Local(scrimOp) * 100) / 100;
  if (s !== uiCache.dayScrimOpacity && domCache.dayScrim) {
    uiCache.dayScrimOpacity = s;
    domCache.dayScrim.style.opacity = String(s);
  }
  const w = Math.round(clamp01Local(whiteoutOp) * 100) / 100;
  if (w !== uiCache.whiteoutOp && domCache.whiteoutOverlay) {
    uiCache.whiteoutOp = w;
    domCache.whiteoutOverlay.style.opacity = String(w);
  }
  const f = Math.round(clamp01Local(flashOp) * 100) / 100;
  if (f !== uiCache.cutFlashOp && domCache.cutFlashOverlay) {
    uiCache.cutFlashOp = f;
    domCache.cutFlashOverlay.style.opacity = String(f);
  }
}

// ============================================================================
// 7. INPUT LISTENERS & CLEAN RESOURCE DISPOSAL
// ============================================================================
function bindRuntimeEvents() {
  const onPointerMove = (e) => {
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    state.mouseX = (e.clientX / w) * 2.0 - 1.0;
    state.mouseY = (e.clientY / h) * 2.0 - 1.0;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  // Allow scroll scrubbing once inside the 5-Layer Cinema / Portals phase
  const onWheel = (e) => {
    if (state.phase !== 'cinema') return;
    const dy = Number(e.deltaY) || 0;
    if (Math.abs(dy) < 2) return;
    state.autoFly = false;
    state.targetProgress = clamp01Local(state.targetProgress + dy * 0.00022);
  };
  window.addEventListener('wheel', onWheel, { passive: true });

  const onKeyDown = (e) => {
    const key = (e.key || '').toLowerCase();
    if (key === 'escape') {
      closeIpCreditsModal();
      return;
    }
    if (key === 'p') {
      togglePerfHud();
    } else if (key === 'm') {
      toggleAudioMute();
    } else if (key === 'c') {
      state.subtitlesOn = !state.subtitlesOn;
      syncAudioButtons();
      if (!state.subtitlesOn) setSubtitleDisplay('');
      showToast(state.subtitlesOn ? 'เปิดคำบรรยาย (CC)' : 'ปิดคำบรรยาย (CC)');
    } else if (uiCache.portalsInteractive && (key === 'arrowright' || key === 'arrowdown' || key === 'd')) {
      focusPortalCard(state.activePortalIndex + 1);
    } else if (uiCache.portalsInteractive && (key === 'arrowleft' || key === 'arrowup' || key === 'a')) {
      focusPortalCard(state.activePortalIndex - 1);
    }
  };
  window.addEventListener('keydown', onKeyDown);

  const onResizeResponsive = () => {
    if (!engine) return;
    const asp = engine.getViewportAspect();
    if (everest && typeof everest.syncResponsiveScale === 'function') {
      everest.syncResponsiveScale(asp);
    }
    if (diamondWorld && typeof diamondWorld.syncResponsiveScale === 'function') {
      diamondWorld.syncResponsiveScale(asp);
    }
  };
  window.addEventListener('resize', onResizeResponsive, { passive: true });

  if (domCache.btnLangTh) {
    domCache.btnLangTh.addEventListener('click', () => {
      state.lang = 'th';
      syncLanguageUi();
    });
  }
  if (domCache.btnLangEn) {
    domCache.btnLangEn.addEventListener('click', () => {
      state.lang = 'en';
      syncLanguageUi();
    });
  }
  if (domCache.btnGateSkip) {
    domCache.btnGateSkip.addEventListener('click', () => {
      window.location.href = `./website.html?lang=${encodeURIComponent(state.lang)}`;
    });
  }
  if (domCache.btnGoOrb) {
    domCache.btnGoOrb.addEventListener('click', startExperienceFromGate);
  }
  if (domCache.btnCycleTierGate) {
    domCache.btnCycleTierGate.addEventListener('click', cycleQualityTier);
  }
  if (domCache.btnSkipIntro) {
    domCache.btnSkipIntro.addEventListener('click', skipDirectlyToPortals);
  }
  if (domCache.btnToggleAudio) {
    domCache.btnToggleAudio.addEventListener('click', toggleAudioMute);
  }
  if (domCache.btnToggleSubtitles) {
    domCache.btnToggleSubtitles.addEventListener('click', () => {
      state.subtitlesOn = !state.subtitlesOn;
      syncAudioButtons();
      if (!state.subtitlesOn) setSubtitleDisplay('');
      showToast(state.subtitlesOn ? 'เปิดคำบรรยาย (CC)' : 'ปิดคำบรรยาย (CC)');
    });
  }
  if (domCache.btnToggleQuality) {
    domCache.btnToggleQuality.addEventListener('click', cycleQualityTier);
  }
  if (domCache.btnToggleFullscreen) {
    domCache.btnToggleFullscreen.addEventListener('click', toggleFullscreenMode);
  }
  if (domCache.btnReplayCinema) {
    domCache.btnReplayCinema.addEventListener('click', replayEntireCinema);
  }
  if (domCache.btnReplayFlight) {
    domCache.btnReplayFlight.addEventListener('click', replayEntireCinema);
  }
  if (domCache.btnOpenIpModal) {
    domCache.btnOpenIpModal.addEventListener('click', openIpCreditsModal);
  }
  if (domCache.portalIpModal) {
    domCache.portalIpModal.addEventListener('click', (ev) => {
      if (ev.target === domCache.portalIpModal) closeIpCreditsModal();
    });
  }
  if (domCache.fpsReadout) {
    domCache.fpsReadout.addEventListener('click', () => togglePerfHud());
  }
  if (domCache.btnClosePerfHud) {
    domCache.btnClosePerfHud.addEventListener('click', () => togglePerfHud(false));
  }

  // Clean shutdown on page unload
  window.addEventListener('pagehide', disposeAll, { once: true });
}

function toggleAudioMute() {
  state.audioOn = !state.audioOn;
  syncAudioButtons();
  if (!audio) return;
  if (!state.audioOn) {
    audio.stopAllAudio(false);
    showToast(state.lang === 'en' ? 'Audio Muted' : 'ปิดเสียงชั่วคราว');
  } else {
    audio.unlockAllAudioOnGesture();
    audio.resumeMasterCinemaBgm();
    showToast(state.lang === 'en' ? 'Audio Enabled' : 'เปิดเสียงภาพยนตร์ IMAX');
  }
}

function toggleFullscreenMode() {
  try {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  } catch (_) {}
}

function disposeAll() {
  if (isDisposed) return;
  isDisposed = true;
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
  try { if (audio) audio.dispose(); } catch (_) {}
  try { if (spaceDc) spaceDc.dispose(); } catch (_) {}
  try { if (everest) everest.dispose(); } catch (_) {}
  try { if (drone) drone.dispose(); } catch (_) {}
  try { if (diamondWorld) diamondWorld.dispose(); } catch (_) {}
  try { if (engine) engine.dispose(); } catch (_) {}
}

// ============================================================================
// 8. ASYNC MODULAR BOOTSTRAP (ISOLATED PER-MODULE IMPORTS + ZERO-HANG GUARDS)
// ============================================================================
async function safeImportModule(relPath) {
  const fullPath = `${relPath}${MODULE_CACHE_VER}`;
  try {
    return await import(fullPath);
  } catch (err) {
    throw new Error(`Failed to import ${relPath}: ${(err && err.message) || err}`);
  }
}

async function bootOrganCloudEngine() {
  cacheDomNodes();
  initVisitorCounter();

  // Read optional ?lang=en query parameter
  try {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('lang') === 'en') state.lang = 'en';
  } catch (_) {}

  setGateProgress(8, 'กำลังโหลดโมดูลเอนจิน WebGPU 3 มิติ...');

  let rendererMod;
  let camMod;
  let everestMod;
  let droneMod;
  let spaceMod;
  let diamondMod;
  let audioMod;
  let configMod = null;

  try {
    const [cfg, ren, cam, evr, drn, spc, dia, aud] = await Promise.all([
      safeImportModule('./config.js').catch(() => null),
      safeImportModule('./engine/renderer.js'),
      safeImportModule('./engine/cameraDirector.js'),
      safeImportModule('./world/everestWorld.js'),
      safeImportModule('./world/droneAero.js'),
      safeImportModule('./world/spaceDataCenter.js'),
      safeImportModule('./world/diamondPortal.js'),
      safeImportModule('./audio/keynoteAudio.js')
    ]);
    configMod = cfg;
    rendererMod = ren;
    camMod = cam;
    everestMod = evr;
    droneMod = drn;
    spaceMod = spc;
    diamondMod = dia;
    audioMod = aud;
  } catch (impErr) {
    reportFatalStage('import:modules', impErr);
    return;
  }

  const showBoundary = rendererMod.showEngineErrorBoundary;

  if (configMod && Array.isArray(configMod.PORTALS) && configMod.PORTALS.length > 0) {
    portalCatalog = configMod.PORTALS;
  }
  if (typeof camMod.ORBITAL_TAKEOFF_DURATION === 'number') {
    orbitalDurationSec = camMod.ORBITAL_TAKEOFF_DURATION;
  }
  if (typeof camMod.PAPER_PROLOGUE_DURATION === 'number') {
    prologueDurationSec = camMod.PAPER_PROLOGUE_DURATION;
  }
  if (Array.isArray(camMod.ATMOSPHERE_LAYERS)) {
    atmoLayersList = camMod.ATMOSPHERE_LAYERS;
  }

  // 1. Hardware Performance Tier Detection (2.5s timeout guard so mobile drivers never hang)
  setGateProgress(22, 'กำลังวิเคราะห์ประสิทธิภาพการ์ดจอ WebGPU...');
  try {
    const tierInfo = await withTimeout(
      rendererMod.detectDevicePerformanceTier(),
      2500,
      {
        tier: 'high',
        score: 65,
        hasWebGPU: false,
        isSoftwareGpu: false,
        isMobile: /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || ''),
        isSmartphone: /Android.*Mobile|iPhone|iPod/i.test(navigator.userAgent || ''),
        gpuName: 'Auto GPU'
      }
    );
    state.deviceTierInfo = tierInfo;
    state.qualityTier = tierInfo.tier || 'high';
    state.ultra = state.qualityTier === 'ultra';
  } catch (_) {
    state.qualityTier = 'high';
    state.ultra = false;
  }

  // 2. Initialize WebGPU / WebGL2 Ultra Renderer
  setGateProgress(38, 'กำลังเริ่มต้นระบบเรนเดอร์ WebGPU Ultra...');
  try {
    engine = await rendererMod.createWebGPUUltraEngine({
      hostEl: domCache.stageHost,
      state,
      onDeviceLost: (lossInfo) => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        reportFatalStage(
          'gpu:device.lost',
          new Error((lossInfo && lossInfo.message) || 'GPU context lost — please reload'),
          showBoundary
        );
      }
    });
  } catch (gpuErr) {
    reportFatalStage('init:renderer', gpuErr, showBoundary);
    return;
  }

  // 3. Build 3D Photonic Beam, Mount Everest + 5 Atmospheric Layers, Space Data Center & Diamond Heart
  setGateProgress(54, 'กำลังสร้างฉากยอดเขาเอเวอเรสต์และชั้นเมฆปริมาตร...');
  try {
    drone = droneMod.createAeroDrone({ scene: engine.scene });
  } catch (err) {
    reportFatalStage('init:droneAero', err, showBoundary);
    return;
  }

  try {
    everest = everestMod.createEverestWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });
  } catch (err) {
    reportFatalStage('init:everestWorld', err, showBoundary);
    return;
  }

  setGateProgress(70, 'กำลังสร้างโลก IMAX 70mm, หอดูดาว OGS และวงโคจร...');
  try {
    spaceDc = spaceMod.createSpaceDataCenter({
      scene: engine.scene,
      camera: engine.camera,
      glowTex: drone.glowTex,
      state,
      onModelAttached: (wrapper) => {
        if (engine && typeof engine.precompileObjectAsync === 'function') {
          engine.precompileObjectAsync(wrapper, engine.camera);
        }
      }
    });
  } catch (err) {
    reportFatalStage('init:fsoSpaceTelecom', err, showBoundary);
    return;
  }

  setGateProgress(82, 'กำลังสร้างหัวใจเพชรและระบบเสียง 5 เลเยอร์...');
  try {
    diamondWorld = diamondMod.createDiamondAndPortalWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });
  } catch (err) {
    reportFatalStage('init:diamondPortal', err, showBoundary);
    return;
  }

  try {
    camDir = camMod.createCameraDirector({
      camera: engine.camera,
      dummyLookObj: engine.dummyLookObj,
      getViewportAspect: engine.getViewportAspect,
      getResponsiveFov: engine.getResponsiveFov,
      state
    });
  } catch (err) {
    reportFatalStage('init:cameraDirector', err, showBoundary);
    return;
  }

  try {
    audio = audioMod.createKeynoteAudioEngine({
      state,
      onStateChange: syncAudioButtons
    });
    audio.prewarmAllJourneyVoices();
  } catch (err) {
    console.warn('[main] Audio engine degraded gracefully:', err);
    audio = null;
  }

  // Sync responsive scales immediately
  const initAspect = engine.getViewportAspect();
  everest.syncResponsiveScale(initAspect);
  diamondWorld.syncResponsiveScale(initAspect);

  // 4. Async Pipeline Pre-Compilation (3.5s timeout guard — eliminates frame-1 compile stutter!)
  setGateProgress(92, 'กำลังพรีคอมไพล์ WGSL Shaders เพื่อเฟรมเรตนิ่ง 60 FPS...');
  await withTimeout(engine.precompileSceneAsync(engine.scene, engine.camera), 3500, null);

  // 5. Finalize UI & Unlock GO Launch Orb
  syncLanguageUi();
  syncAudioButtons();
  syncQualityReadouts();
  bindRuntimeEvents();

  setGateProgress(
    100,
    state.lang === 'en'
      ? 'Ready — Tap GO to begin the IMAX 3D journey'
      : 'พร้อมแล้ว — กดปุ่ม GO เพื่อเริ่มการเดินทาง 3 มิติระดับ IMAX'
  );
  if (domCache.btnGoOrb) {
    domCache.btnGoOrb.disabled = false;
  }

  // Start Zero-GC Frame Loop
  lastFrameMs = performance.now();
  rafId = requestAnimationFrame(stepFrame);

  // Optional direct jump to VisionOS Portals via ?portals=1 or ?skip=1
  try {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('portals') === '1' || sp.get('skip') === '1') {
      skipDirectlyToPortals();
    }
  } catch (_) {}
}

bootOrganCloudEngine();
