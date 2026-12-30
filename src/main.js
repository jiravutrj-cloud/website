/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Module 10 of 10 — 100% Complete Full Orchestrator)
 * Build   : BUILD 20:19 (?v=20261229-1430 — Updated Bilingual TH/EN Narration
 *           Subtitles + Alpine Snow Ground Station)
 * Features: 1. Zero-Allocation requestAnimationFrame Loop (pre-allocated param
 *              structs & cached DOM references — zero per-frame GC spikes)
 *           2. Isolated per-module dynamic import loader with live boot
 *              diagnostics & timeout guards (never hangs silently at 0%)
 *           3. Draggable & Clickable Refractive "SLIDE / TAP TO GO" Optical Orb,
 *              Sun/Moon Light-Dark Liquid Glass Theme Switch & Tactile Quality
 *              Glass Slider + Live 24kHz Waveform Controls
 *           4. Compact Bottom Gliding Refractive Portal Rail (#portalRailWrap)
 *              + Frosted Card leaving the large 3D Diamond Heart unobstructed
 *           5. Bilingual TH/EN Cinema Subtitles (Anti-Overlap), 5-Layer Audio,
 *              CC-BY-4.0 Credits Modal, WebGPU HUD (P / FPS) & Clean Dispose
 * ============================================================================
 */

// ============================================================================
// 1. GLOBAL RUNTIME REFERENCES, SAFE DEFAULTS & BUILD CACHE VERSION
// ============================================================================
const BUILD_TAG = 'BUILD 20:29';
const _urlModuleBust = (() => {
  try {
    const sp = new URLSearchParams(window.location.search || '');
    const cb = sp.get('_cb') || sp.get('v') || '';
    return cb ? `&cb=${encodeURIComponent(cb)}` : '';
  } catch (_) {
    return '';
  }
})();
const MODULE_CACHE_VER = `?v=20261230-0715${_urlModuleBust}`;
const PAPER_PROLOGUE_DURATION = 10.6;
const PROLOGUE_CLOUD_FADEOUT_SEC = 0.85;
const ORBITAL_DOME_FADEIN_SEC = 1.45;
const CINEMA_EXOSPHERE_FADEIN_SEC = 1.25;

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
    { start: 0.00, end: 0.15, text: 'และในวันนี้ ปี 2027 สืบสานความเป็นที่ 1 แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์' },
    { start: 0.15, end: 0.31, text: 'ขอต้อนรับทุกท่านเข้าสู่ ออร์แกน คลาวด์ 2.0 ศูนย์รวมความรู้ด้านการรับบริจาคอวัยวะ และการปลูกถ่ายอวัยวะ ที่ผสานเทคโนโลยีดิจิทัลให้เข้าถึงได้ทุกที่ทุกเวลา' },
    { start: 0.31, end: 0.45, text: 'สำรวจกายวิภาคสามมิติ ครบทั้ง 8 อวัยวะ เรียนรู้ความสำคัญของการบริจาคอวัยวะ' },
    { start: 0.45, end: 0.67, text: 'พร้อมระบบอีเลิร์นนิง ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริง ในห้องปฏิบัติการ AI Skill Lab รวมถึงติดตามกำหนดการประชุมวิชาการ และโครงการอบรมที่จัดต่อเนื่องทุกปี' },
    { start: 0.67, end: 0.83, text: 'เพราะการบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึง 8 ชีวิต' },
    { start: 0.83, end: 1.01, text: 'ท่านเลือกเข้าสู่ประสบการณ์แต่ละส่วน ทั้งเว็บไซต์หลัก ห้องปฏิบัติการ AI Skill Lab และกำหนดการประชุมวิชาการ ได้ที่หน้าจอนี้เลยค่ะ ขอบคุณค่ะ' }
  ],
  en: [
    { start: 0.00, end: 0.15, text: 'And today, in 2027, continuing our legacy as Thailand’s first, a light of knowledge connects us all—by the Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services.' },
    { start: 0.15, end: 0.31, text: 'Welcome to Organ Cloud 2.0, your central hub for organ donation and organ transplantation knowledge, uniting digital technology for access anytime, anywhere.' },
    { start: 0.31, end: 0.45, text: 'Explore three-dimensional anatomy across all eight vital organs and learn the true significance of organ donation.' },
    { start: 0.45, end: 0.67, text: 'Advance through our e-Learning system to practice communication skills and real-world simulations in the AI Skill Lab, and follow our annual academic conferences and ongoing training programs.' },
    { start: 0.67, end: 0.83, text: 'Because organ donation is one of the greatest acts of generosity—one donor can give a new breath of life to up to eight people.' },
    { start: 0.83, end: 1.01, text: 'You can explore each experience—our Main Website, the AI Skill Lab, and the Academic Program—right here on this screen. Thank you.' }
  ]
};

// Runtime State Object shared across Renderer, CameraDirector, Worlds & Audio
const state = {
  lang: 'th',
  theme: 'light', // 'light' (default) | 'dark'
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
let smoothedDt = 0.016;
let isDisposed = false;
let screenWakeLock = null;
let toastTimer = 0;
let unifiedNarrationStarted = false;
let unifiedStartTimeSec = 0.0;
let tropoBoomTriggered = false;
let returnLaserBoomTriggered = false;
let prologueFadingOut = false;
let prologueFadeElapsed = 0.0;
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
  sceneFadeOp: -1,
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
  goHeroTrack: null,
  goTrackMainText: null,
  goTrackSubText: null,
  btnGoOrb: null,
  gateProgressPct: null,
  gateOrbSub: null,
  gateStatusText: null,
  gateGpuDot: null,
  gateGpuPill: null,
  btnCycleTierGate: null,
  gateQualitySlider: null,
  gateQualityFill: null,
  gateQualityThumb: null,
  btnGateQuickPlay: null,
  btnGateSparkleCC: null,
  gateCcLabel: null,
  btnGateAudioWave: null,
  gateWaveBars: null,
  gateAudioWaveLabel: null,
  btnThemeSwitch: null,
  themeIconSun: null,
  themeIconMoon: null,
  btnPortalThemeQuick: null,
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
  sceneFadeVeil: null,
  portalsOverlay: null,
  portalRailWrap: null,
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

// Draggable Refractive "SLIDE / TAP TO GO" Runtime State
const goSliderState = {
  ready: false,
  dragging: false,
  pointerId: -1,
  downClientX: 0,
  startX: 0,
  currentX: 0,
  maxTravel: 220,
  totalMovedPx: 0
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
  const isReady = clamped >= 100;
  goSliderState.ready = isReady;

  if (domCache.gateProgressPct) {
    domCache.gateProgressPct.textContent = isReady ? 'GO' : `${clamped}%`;
  }
  if (domCache.gateOrbSub) {
    domCache.gateOrbSub.textContent = isReady
      ? state.lang === 'en'
        ? 'SLIDE →'
        : 'ลาก / กด'
      : 'LOADING';
  }
  if (domCache.goTrackMainText) {
    domCache.goTrackMainText.textContent = isReady
      ? state.lang === 'en'
        ? 'SLIDE TO GO'
        : 'SLIDE TO GO'
      : 'INITIALIZING';
  }
  if (domCache.goTrackSubText) {
    domCache.goTrackSubText.textContent = isReady
      ? state.lang === 'en'
        ? 'ENTER IMAX 3D JOURNEY'
        : 'เข้าสู่ภาพยนตร์ 3 มิติ IMAX'
      : 'PREPARING WEBGPU ENGINE';
  }
  if (statusText && domCache.gateStatusText) {
    domCache.gateStatusText.textContent = statusText;
  }
}

function measureGoMaxTravel() {
  if (!domCache.goHeroTrack || !domCache.btnGoOrb) return 220;
  const trackW = domCache.goHeroTrack.getBoundingClientRect().width || 356;
  const orbW = domCache.btnGoOrb.getBoundingClientRect().width || 96;
  return Math.max(76, trackW - orbW + 16);
}

function setGoKnobPosition(xPx) {
  const clamped = Math.max(0, Math.min(goSliderState.maxTravel, xPx));
  goSliderState.currentX = clamped;
  const pct = clamped / Math.max(1, goSliderState.maxTravel);
  if (domCache.btnGoOrb) {
    domCache.btnGoOrb.style.setProperty('--knob-x', `${clamped.toFixed(1)}px`);
  }
  if (domCache.goHeroTrack) {
    domCache.goHeroTrack.style.setProperty('--slide-pct', (0.08 + pct * 0.92).toFixed(3));
  }
}

function resetGoSliderKnob() {
  goSliderState.dragging = false;
  goSliderState.currentX = 0;
  goSliderState.movedPx = 0;
  if (domCache.btnGoOrb) {
    domCache.btnGoOrb.classList.remove('is-dragging');
    domCache.btnGoOrb.classList.add('is-snapping');
    domCache.btnGoOrb.style.setProperty('--knob-x', '0px');
  }
  if (domCache.goHeroTrack) {
    domCache.goHeroTrack.style.setProperty('--slide-pct', '0.08');
  }
}

function applyLiquidTheme(themeIn, persist = true) {
  const next = themeIn === 'light' ? 'light' : 'dark';
  state.theme = next;
  document.documentElement.setAttribute('data-theme', next);
  const isLight = next === 'light';

  if (domCache.themeIconSun) domCache.themeIconSun.classList.toggle('hidden', !isLight);
  if (domCache.themeIconMoon) domCache.themeIconMoon.classList.toggle('hidden', isLight);
  if (domCache.btnPortalThemeQuick) {
    domCache.btnPortalThemeQuick.textContent = isLight
      ? state.lang === 'en'
        ? '☾ Dark'
        : '☾ โหมดมืด'
      : state.lang === 'en'
        ? '☀ Light'
        : '☀ โหมดสว่าง';
  }

  if (persist) {
    try {
      localStorage.setItem('organ_cloud_theme_v3', next);
    } catch (_) {}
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
  const rawApiUrl =
    typeof window !== 'undefined' && typeof window.__COERJ_VISITOR_API === 'string'
      ? window.__COERJ_VISITOR_API.trim()
      : '';
  const isConfigured = Boolean(rawApiUrl && rawApiUrl.indexOf('YOUR-SUBDOMAIN') === -1);

  if (!isConfigured) {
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

  // ใช้ sessionStorage กันการบวกยอดซ้ำเมื่อผู้ชมกดรีเฟรชในแท็บเดิม (เข้าใหม่ = hit, รีเฟรช = get)
  let action = 'hit';
  try {
    if (sessionStorage.getItem('organ_cloud_2_session_hit') === '1') {
      action = 'get';
    }
  } catch (_) {}

  const sep = rawApiUrl.indexOf('?') === -1 ? '?' : '&';
  try {
    const res = await withTimeout(
      fetch(`${rawApiUrl}${sep}action=${action}`, { cache: 'no-store' }),
      4500,
      null
    );
    if (res && res.ok) {
      const data = await res.json();
      if (data && typeof data.count === 'number') {
        try {
          sessionStorage.setItem('organ_cloud_2_session_hit', '1');
          localStorage.setItem('organ_cloud_2_last_real_count', String(data.count));
        } catch (_) {}
        if (domCache.gateVisitorCount) {
          domCache.gateVisitorCount.textContent = data.count.toLocaleString('en-US');
        }
        return;
      }
    }
  } catch (_) {}

  // Offline / Timeout graceful fallback: แสดงยอดจริงล่าสุดที่เคยดึงได้
  try {
    const cachedReal = parseInt(localStorage.getItem('organ_cloud_2_last_real_count') || '0', 10);
    if (cachedReal > 0 && domCache.gateVisitorCount) {
      domCache.gateVisitorCount.textContent = cachedReal.toLocaleString('en-US');
      return;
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
      ? 'px-3 py-1 rounded-full text-[11px] font-semibold opacity-70 hover:opacity-100 transition'
      : 'px-3 py-1 rounded-full text-[11px] font-semibold bg-sky-500 text-white shadow-sm transition';
    domCache.btnLangEn.className = isEn
      ? 'px-3 py-1 rounded-full text-[11px] font-semibold bg-sky-500 text-white shadow-sm transition'
      : 'px-3 py-1 rounded-full text-[11px] font-semibold opacity-70 hover:opacity-100 transition';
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
  if (goSliderState.ready) {
    if (domCache.gateOrbSub) domCache.gateOrbSub.textContent = isEn ? 'SLIDE →' : 'ลาก / กด';
    if (domCache.goTrackSubText) {
      domCache.goTrackSubText.textContent = isEn
        ? 'ENTER IMAX 3D JOURNEY'
        : 'เข้าสู่ภาพยนตร์ 3 มิติ IMAX';
    }
    if (domCache.gateStatusText) {
      domCache.gateStatusText.textContent = isEn
        ? 'Ready — Slide or tap GO to begin the IMAX 3D journey'
        : 'พร้อมแล้ว — ลากหยดแก้วหรือกดปุ่ม GO เพื่อเริ่มการเดินทาง 3 มิติ';
    }
  }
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
  applyLiquidTheme(state.theme, false);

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
        class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium"
        style="background:var(--lg-chip-bg);border:1px solid var(--lg-track-border);color:var(--lg-text-primary);"
      >
        <span class="w-1.5 h-1.5 rounded-full" style="background:${item.accentCss};"></span>
        <span>${chip}</span>
      </span>`
    )
    .join('');

  domCache.liquidCardBody.innerHTML = `
    <div class="space-y-2.5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="font-mono-clean text-[10px] sm:text-[10.5px] tracking-[0.22em] uppercase font-semibold" style="color:${item.accentCss};">
          ${item.badge}
        </span>
        <span
          class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono-clean text-[9.5px] tracking-[0.14em] uppercase"
          style="background:var(--lg-chip-bg);border:1px solid var(--lg-track-border);color:var(--lg-text-primary);"
        >
          <span class="w-1.5 h-1.5 rounded-full" style="background:${item.accentCss};box-shadow:0 0 8px ${item.accentCss};"></span>
          <span>ORGAN CLOUD 2.0</span>
        </span>
      </div>

      <div class="space-y-1.5">
        <h2 class="font-display text-xl sm:text-2xl font-extrabold tracking-tight m-0" style="color:var(--lg-text-primary);">
          ${item.title}
        </h2>
        <p class="text-xs sm:text-[13.5px] leading-relaxed m-0 max-w-2xl" style="color:var(--lg-text-secondary);">
          ${item.desc}
        </p>
      </div>

      <div class="flex flex-wrap gap-1.5 pt-0.5">
        ${chipsHtml}
      </div>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/15">
      <a
        href="${item.href}"
        class="liquid-cta-primary"
        data-portal-cta="1"
        style="--portal-accent:${item.accentCss};--cta-pct:0.10;"
        draggable="false"
      >
        <span class="liquid-cta-wake" aria-hidden="true"></span>
        <span class="lg-lens lg-refract-filter liquid-cta-orb is-snapping" aria-hidden="true">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14"></path>
            <path d="m13 6 6 6-6 6"></path>
          </svg>
        </span>
        <span class="relative z-[2] pointer-events-none">${item.ctaLabel}</span>
      </a>

      <div class="flex items-center gap-2 font-mono-clean text-[11px]" style="color:var(--lg-text-secondary);">
        <button
          type="button"
          data-portal-step="-1"
          aria-label="${isEn ? 'Previous Portal' : 'พอร์ทัลก่อนหน้า'}"
          class="lg-icon-btn w-8 h-8 rounded-full text-sm"
        >
          ‹
        </button>
        <span>0${item.safeIdx + 1} / 0${totalCount}</span>
        <button
          type="button"
          data-portal-step="1"
          aria-label="${isEn ? 'Next Portal' : 'พอร์ทัลถัดไป'}"
          class="lg-icon-btn w-8 h-8 rounded-full text-sm"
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

  const ctaAnchor = domCache.liquidCardBody.querySelector('[data-portal-cta="1"]');
  if (ctaAnchor) {
    bindDraggablePortalCta(ctaAnchor, item.href);
  }
}

function bindDraggablePortalCta(ctaEl, targetHref) {
  const orbEl = ctaEl.querySelector('.liquid-cta-orb');
  if (!orbEl) return;

  let dragging = false;
  let activePointerId = -1;
  let downClientX = 0;
  let startOffsetX = 0;
  let currentX = 0;
  let maxTravel = 160;
  let totalMoved = 0;
  let suppressNextClick = false;

  const measureTravel = () => {
    const trackW = ctaEl.getBoundingClientRect().width || 224;
    const orbW = orbEl.getBoundingClientRect().width || 58;
    return Math.max(52, trackW - orbW + 12);
  };

  const applyPos = (xPx) => {
    const clamped = Math.max(0, Math.min(maxTravel, xPx));
    currentX = clamped;
    const pct = clamped / Math.max(1, maxTravel);
    orbEl.style.setProperty('--cta-x', `${clamped.toFixed(1)}px`);
    ctaEl.style.setProperty('--cta-pct', (0.10 + pct * 0.90).toFixed(3));
  };

  const snapBack = () => {
    orbEl.classList.remove('is-dragging');
    orbEl.classList.add('is-snapping');
    currentX = 0;
    orbEl.style.setProperty('--cta-x', '0px');
    ctaEl.style.setProperty('--cta-pct', '0.10');
  };

  const openPortal = () => {
    maxTravel = measureTravel();
    orbEl.classList.remove('is-dragging');
    orbEl.classList.add('is-snapping');
    applyPos(maxTravel);
    setTimeout(() => {
      window.location.href = targetHref;
    }, 170);
  };

  ctaEl.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    dragging = true;
    activePointerId = e.pointerId;
    maxTravel = measureTravel();
    downClientX = e.clientX;
    startOffsetX = e.clientX - currentX;
    totalMoved = 0;
    suppressNextClick = false;
    orbEl.classList.remove('is-snapping');
    orbEl.classList.add('is-dragging');
    try {
      ctaEl.setPointerCapture(e.pointerId);
    } catch (_) {}
  });

  ctaEl.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== activePointerId) return;
    totalMoved = Math.max(totalMoved, Math.abs(e.clientX - downClientX));
    applyPos(e.clientX - startOffsetX);
  });

  const finishDrag = (e) => {
    if (!dragging || (e && e.pointerId !== activePointerId)) return;
    dragging = false;
    try {
      ctaEl.releasePointerCapture(activePointerId);
    } catch (_) {}
    activePointerId = -1;

    const pct = currentX / Math.max(1, maxTravel);
    if (pct >= 0.50) {
      suppressNextClick = true;
      openPortal();
    } else if (totalMoved < 7) {
      suppressNextClick = true;
      openPortal();
    } else {
      suppressNextClick = true;
      snapBack();
    }
  };

  ctaEl.addEventListener('pointerup', finishDrag);
  ctaEl.addEventListener('pointercancel', finishDrag);
  ctaEl.addEventListener('click', (e) => {
    if (suppressNextClick) {
      e.preventDefault();
      suppressNextClick = false;
      return;
    }
    e.preventDefault();
    openPortal();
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
        <span class="font-mono-clean text-[8.5px] sm:text-[9px] tracking-[0.18em] opacity-70 uppercase">
          0${idx + 1}
        </span>
        <span class="font-display text-[11.5px] sm:text-[13px] font-bold truncate max-w-full">
          ${item.title}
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

  if (domCache.portalRailWrap) {
    domCache.portalRailWrap.style.setProperty('--active-tab', String(state.activePortalIndex));
  }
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
  if (domCache.portalRailWrap) {
    domCache.portalRailWrap.style.setProperty('--active-tab', String(clamped));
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
        <ul class="m-0 pl-5 space-y-1.5 text-xs text-sky-100/85">
          <li><strong>3D Spacecraft Models:</strong> NASA 3D Resources (TDRS, GOES-R, Landsat 8, Gateway Concept — Public Domain / NASA Media Usage Guidelines)</li>
          <li>
            ${
              isEn
                ? '<strong>3D Astronaut Model:</strong> &ldquo;Astronaut by Jungle Jim&rdquo; by <strong>Jungle Jim</strong> (Sketchfab), licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" class="text-sky-300 underline hover:text-white">Creative Commons Attribution 4.0 (CC BY 4.0)</a> — modified (insignia removed for neutral medical education).'
                : '<strong>โมเดลนักบินอวกาศ 3 มิติ:</strong> &ldquo;Astronaut by Jungle Jim&rdquo; โดย <strong>Jungle Jim</strong> (Sketchfab) ภายใต้สัญญาอนุญาต <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" class="text-sky-300 underline hover:text-white">Creative Commons Attribution 4.0 (CC BY 4.0)</a> — ปรับแก้ลบตราเครื่องหมายเพื่อใช้ในการศึกษาทางการแพทย์'
            }
          </li>
          <li>
            ${
              isEn
                ? '<strong>3D Ground Station Building:</strong> &ldquo;Futuristic Building&rdquo; by <strong>3DHaupt</strong> (Sketchfab), licensed under <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer" class="text-sky-300 underline hover:text-white">Creative Commons Attribution-NonCommercial 4.0 (CC BY-NC 4.0)</a> — used strictly for non-commercial medical education.'
                : '<strong>โมเดลอาคารสถานีภาคพื้นดิน 3 มิติ:</strong> &ldquo;Futuristic Building&rdquo; โดย <strong>3DHaupt</strong> (Sketchfab) ภายใต้สัญญาอนุญาต <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer" class="text-sky-300 underline hover:text-white">Creative Commons Attribution-NonCommercial 4.0 (CC BY-NC 4.0)</a> — ใช้เพื่อการศึกษาทางการแพทย์โดยไม่แสวงหากำไร'
            }
          </li>
          <li>
            ${
              isEn
                ? '<strong>3D Ground Satellite Dish:</strong> &ldquo;Satellite&rdquo; by <strong>Yevhenii Boiko</strong> (Sketchfab), licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" class="text-sky-300 underline hover:text-white">Creative Commons Attribution 4.0 (CC BY 4.0)</a>.'
                : '<strong>โมเดลจานดาวเทียมภาคพื้นดิน 3 มิติ:</strong> &ldquo;Satellite&rdquo; โดย <strong>Yevhenii Boiko</strong> (Sketchfab) ภายใต้สัญญาอนุญาต <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" class="text-sky-300 underline hover:text-white">Creative Commons Attribution 4.0 (CC BY 4.0)</a>'
            }
          </li>
          <li><strong>Elevation &amp; Imagery:</strong> AWS Terrain Tiles (Terrarium DEM) &amp; Esri World Imagery</li>
          <li><strong>WebGPU Engine:</strong> Three.js r172 WebGPURenderer + TSL Shaders</li>
          <li><strong>Audio &amp; Narration:</strong> Master IMAX Ambient Score &amp; 24kHz Bilingual AI Narration</li>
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
  if (domCache.gateCcLabel) {
    domCache.gateCcLabel.textContent = state.subtitlesOn ? 'CC ON' : 'CC OFF';
  }
  if (domCache.gateWaveBars) {
    domCache.gateWaveBars.classList.toggle('wave-muted', !state.audioOn);
  }
  if (domCache.gateAudioWaveLabel) {
    domCache.gateAudioWaveLabel.textContent = state.audioOn ? '24kHz ON' : 'MUTED';
  }
}

function syncQualityReadouts() {
  const tier = (engine && engine.getQualityTier()) || state.qualityTier || 'high';
  const tierUp = tier.toUpperCase();
  const tierIdx = tier === 'eco' ? 0 : tier === 'high' ? 1 : 2;
  const sliderPct = tierIdx === 0 ? 12 : tierIdx === 1 ? 50 : 92;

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
        ? 'w-2 h-2 rounded-full bg-emerald-400 shrink-0'
        : tier === 'high'
          ? 'w-2 h-2 rounded-full bg-sky-400 shrink-0'
          : 'w-2 h-2 rounded-full bg-amber-400 shrink-0';
  }
  if (domCache.gateQualityFill) {
    domCache.gateQualityFill.style.width = `${sliderPct}%`;
  }
  if (domCache.gateQualityThumb) {
    domCache.gateQualityThumb.style.left = `${sliderPct}%`;
  }
  if (domCache.gateQualitySlider) {
    domCache.gateQualitySlider.setAttribute('aria-valuenow', String(tierIdx));
  }
}

function setQualityTierExplicit(tierName) {
  if (!engine) return;
  const safeTier = tierName === 'eco' || tierName === 'high' || tierName === 'ultra' ? tierName : 'high';
  if (engine.getQualityTier() === safeTier) return;
  state.userOverrodeQuality = true;
  engine.applyQualityProfile(safeTier);
  syncQualityReadouts();
  showToast(
    state.lang === 'en'
      ? `Graphics Quality: ${safeTier.toUpperCase()}`
      : `ปรับคุณภาพกราฟิกเป็นระดับ ${safeTier.toUpperCase()}`
  );
}

function cycleQualityTier() {
  const cur = (engine && engine.getQualityTier()) || state.qualityTier || 'high';
  const next = cur === 'ultra' ? 'high' : cur === 'high' ? 'eco' : 'ultra';
  setQualityTierExplicit(next);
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
function isCinemaActivelyPlaying() {
  return (
    state.phase === 'paper_prologue' ||
    state.phase === 'orbital_takeoff' ||
    (state.phase === 'cinema' && !uiCache.portalsInteractive)
  );
}

async function requestScreenWakeLock() {
  try {
    if (
      isDisposed ||
      typeof navigator === 'undefined' ||
      !navigator.wakeLock ||
      typeof navigator.wakeLock.request !== 'function'
    ) {
      return;
    }
    if (document.visibilityState !== 'visible') return;
    if (screenWakeLock && !screenWakeLock.released) return;

    const sentinel = await navigator.wakeLock.request('screen');
    if (isDisposed || !isCinemaActivelyPlaying()) {
      sentinel.release().catch(() => {});
      return;
    }
    screenWakeLock = sentinel;
    sentinel.addEventListener('release', () => {
      if (screenWakeLock === sentinel) screenWakeLock = null;
    });
  } catch (_) {}
}

function releaseScreenWakeLock() {
  if (!screenWakeLock) return;
  const sentinel = screenWakeLock;
  screenWakeLock = null;
  try {
    sentinel.release().catch(() => {});
  } catch (_) {}
}

function setPortalsInteractive(enabled) {
  if (uiCache.portalsInteractive === enabled) return;
  uiCache.portalsInteractive = enabled;
  document.body.classList.toggle('portals-active', enabled);
  if (domCache.portalsOverlay) {
    domCache.portalsOverlay.classList.toggle('interactive', enabled);
    domCache.portalsOverlay.setAttribute('aria-hidden', enabled ? 'false' : 'true');
  }
  if (enabled) {
    releaseScreenWakeLock();
  } else {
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
  prologueFadingOut = false;
  prologueFadeElapsed = 0.0;
  smoothedDt = 0.016;
  setPortalsInteractive(false);
  requestScreenWakeLock();

  syncLetterbox(true, false);

  if (audio && state.audioOn) {
    audio.playPrologueNarration({ fromGesture: true }).catch(() => {});
  }
}

function transitionToOrbitalTakeoff(nowSec) {
  state.phase = 'orbital_takeoff';
  state.takeoffElapsed = 0.0;
  prologueFadingOut = false;
  prologueFadeElapsed = 0.0;
  tropoBoomTriggered = false;
  returnLaserBoomTriggered = false;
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
  prologueFadingOut = false;
  prologueFadeElapsed = 0.0;
  applyPostDomOverlays(0.0, 0.0, 0.0, 0.0);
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
  resetGoSliderKnob();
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
  try {
    stepFrameInner(nowMs);
  } catch (frameErr) {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    reportFatalStage(`frame:${state.phase}`, frameErr);
  }
}

function stepFrameInner(nowMs) {
  const rawDt = lastFrameMs > 0 ? (nowMs - lastFrameMs) * 0.001 : 0.016;
  lastFrameMs = nowMs;
  const clampedDt = Math.min(0.05, Math.max(0.001, Number.isFinite(rawDt) ? rawDt : 0.016));
  // Smooth delta-time prevents single-frame GC spikes from causing visible motion jerks
  if (rawDt > 0.25) {
    smoothedDt = 0.016;
  } else {
    smoothedDt += (clampedDt - smoothedDt) * 0.28;
  }
  const dt = smoothedDt;
  const t = nowMs * 0.001;

  // Smooth mouse parallax damping
  const mLerp = 1.0 - Math.exp(-dt * 5.2);
  state.smoothMouseX += (state.mouseX - state.smoothMouseX) * mLerp;
  state.smoothMouseY += (state.mouseY - state.smoothMouseY) * mLerp;

  // Silent first-42-frames performance benchmark (auto-tunes tier if GPU struggles)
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

    // Wait gracefully if 1989 narration is still finishing, then soar into sunlit
    // cloud-white fade-out (0.85s) before silently swapping to OGS Dome fade-in!
    const voiceStillSpeaking =
      audio && typeof audio.isPrologueVoicePlaying === 'function' && audio.isPrologueVoicePlaying();
    if (uPro >= 1.0) {
      if (!prologueFadingOut) {
        if (voiceStillSpeaking && state.prologueExtraSec < 4.0) {
          state.prologueExtraSec += dt;
        } else {
          prologueFadingOut = true;
          prologueFadeElapsed = 0.0;
        }
      } else {
        state.prologueExtraSec += dt;
        prologueFadeElapsed += dt;
        if (prologueFadeElapsed >= PROLOGUE_CLOUD_FADEOUT_SEC) {
          applyPostDomOverlays(0.0, 1.0, 0.0);
          transitionToOrbitalTakeoff(t);
          return;
        }
      }
    }

    const proFrame = camDir.updatePaperPrologueFrame(uPro, t, state.prologueExtraSec, dt);

    // Opening 1989 Production Credit (0.45s -> 3.45s)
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

    const baseCloudVeil = proFrame.stormWhiteout || 0.0;
    const fadeOutEase = prologueFadingOut
      ? smoother01Local(prologueFadeElapsed / PROLOGUE_CLOUD_FADEOUT_SEC)
      : 0.0;
    whiteoutGoal = clamp01Local(baseCloudVeil + (1.0 - baseCloudVeil) * fadeOutEase);
    dayScrimGoal = 0.14 * (1.0 - fadeOutEase);

    if (uiCache.lens !== 'IMAX 65mm' && domCache.lensReadout) {
      uiCache.lens = 'IMAX 65mm';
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
  // PHASE 2: 52.0s PURE 1,550 nm FSO SPACE TELECOM, CLOUD-BREACH & 360° ORBIT
  // --------------------------------------------------------------------------
  if (state.phase === 'orbital_takeoff') {
    state.takeoffElapsed += dt;
    const uOrb = clamp01Local(state.takeoffElapsed / orbitalDurationSec);

    if (uOrb >= 1.0) {
      transitionToCinemaDescent(t);
      return;
    }

    const takeoffData = camDir.updateTakeoffFrame(uOrb, t, dt);

    // Dynamic IMAX Aspect Ratio Shift: opens letterbox wide during Space Breakout & 22s 360° Earth!
    const openImaxNow = uOrb >= 0.34 && uOrb <= 0.95;
    syncLetterbox(true, openImaxNow);

    // Let leberch-cinematic.mp3 build full IMAX emotion from uplink launch -> cloud breach ->
    // TDRS satellite contact, then start "และในวันนี้ ปี 2027..." right on the Space Data Center reveal!
    if (uOrb >= 0.465 && !unifiedNarrationStarted) {
      unifiedNarrationStarted = true;
      unifiedStartTimeSec = t;
      if (audio && state.audioOn) {
        audio.startOrbital2027AndLegacyNarration();
      }
    }

    // Gentle Vacuum Low-Pass breath at Space Breakout (keeps music sweeping emotionally through TDRS contact!)
    if (audio && state.audioOn) {
      const vacPulse =
        smoother01Local((uOrb - 0.340) / 0.026) * (1.0 - smoother01Local((uOrb - 0.372) / 0.030));
      const holdHush =
        smoother01Local((uOrb - 0.788) / 0.028) * (1.0 - smoother01Local((uOrb - 0.850) / 0.010));
      audio.setVacuumSilenceFactor(Math.max(vacPulse * 0.48, holdHush * 0.52));
      audio.updateOrbitalLaunchAudio(takeoffData);

      // Epic Sub-Bass Drop right as the Space Data Center fires after the 3.6s stillness breath!
      if ((takeoffData.returnBeamPower || 0) > 0.20 && !returnLaserBoomTriggered) {
        returnLaserBoomTriggered = true;
        if (typeof audio.playOgsIgnitionSubSfx === 'function') {
          audio.playOgsIgnitionSubSfx();
        }
      }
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
      uOrb < 0.24
        ? 8.8
        : uOrb < 0.38
          ? 8.8 + smoother01Local((uOrb - 0.24) / 0.14) * 540.0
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
          : takeoffData.takeoffStage === 'orbital_breath_hold'
            ? 'ZERO-G LOCK • STANDBY'
            : takeoffData.takeoffStage === 'volumetric_return_plunge'
              ? '1,550 nm LASER IGNITION'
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

    // Smooth sunlit cloud fade-in (1.45s) revealing the OGS Dome scene
    // + Smooth obsidian-sapphire cinema fade-out at end of Orbital Laser before ORGAN CLOUD 2.0!
    const domeFadeInVeil = 1.0 - smoother01Local(state.takeoffElapsed / ORBITAL_DOME_FADEIN_SEC);
    const orbitalToAtmoFadeOut = smoother01Local((uOrb - 0.955) / 0.045);
    applyPostDomOverlays(
      0.08 * (1.0 - takeoffData.cameraSpaceMode) * (1.0 - domeFadeInVeil),
      domeFadeInVeil,
      0.0,
      orbitalToAtmoFadeOut
    );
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
  const exosphereFadeInVeil =
    1.0 - smoother01Local(state.cinemaElapsed / CINEMA_EXOSPHERE_FADEIN_SEC);
  applyPostDomOverlays(darkFactor * 0.25, 0.0, cutFlashGoal, exosphereFadeInVeil);
  updateTimedSubtitles(t);
  updatePerfHudDom(nowMs);
}

function applyPostDomOverlays(scrimOp, whiteoutOp, flashOp, sceneFadeOp = 0.0) {
  const s = Math.round(clamp01Local(scrimOp) * 1000) / 1000;
  if (s !== uiCache.dayScrimOpacity && domCache.dayScrim) {
    uiCache.dayScrimOpacity = s;
    domCache.dayScrim.style.opacity = String(s);
  }
  const w = Math.round(clamp01Local(whiteoutOp) * 1000) / 1000;
  if (w !== uiCache.whiteoutOp && domCache.whiteoutOverlay) {
    uiCache.whiteoutOp = w;
    domCache.whiteoutOverlay.style.opacity = String(w);
  }
  const f = Math.round(clamp01Local(flashOp) * 1000) / 1000;
  if (f !== uiCache.cutFlashOp && domCache.cutFlashOverlay) {
    uiCache.cutFlashOp = f;
    domCache.cutFlashOverlay.style.opacity = String(f);
  }
  const sf = Math.round(clamp01Local(sceneFadeOp) * 1000) / 1000;
  if (sf !== uiCache.sceneFadeOp && domCache.sceneFadeVeil) {
    uiCache.sceneFadeOp = sf;
    domCache.sceneFadeVeil.style.opacity = String(sf);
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
    if (e.key === 'Escape') {
      closeIpCreditsModal();
      return;
    }
    if (e.key === 'p' || e.key === 'P') {
      togglePerfHud();
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      toggleAudioMute();
      return;
    }
    if (e.key === 'f' || e.key === 'F') {
      toggleFullscreenMode();
      return;
    }
    if (uiCache.portalsInteractive) {
      if (e.key === 'ArrowRight') focusPortalCard(state.activePortalIndex + 1);
      if (e.key === 'ArrowLeft') focusPortalCard(state.activePortalIndex - 1);
    }
  };
  window.addEventListener('keydown', onKeyDown);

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
  if (domCache.btnThemeSwitch) {
    domCache.btnThemeSwitch.addEventListener('click', () => {
      applyLiquidTheme(state.theme === 'dark' ? 'light' : 'dark', true);
    });
  }
  if (domCache.btnPortalThemeQuick) {
    domCache.btnPortalThemeQuick.addEventListener('click', () => {
      applyLiquidTheme(state.theme === 'dark' ? 'light' : 'dark', true);
    });
  }
  if (domCache.btnGateSkip) {
    domCache.btnGateSkip.addEventListener('click', skipDirectlyToPortals);
  }

  // Draggable & Tappable Refractive "SLIDE / TAP TO GO" Optical Orb (Unified Pointer Capture 1:1)
  const launchFromGoSlider = () => {
    if (!goSliderState.ready) return;
    goSliderState.maxTravel = measureGoMaxTravel();
    if (domCache.btnGoOrb) {
      domCache.btnGoOrb.classList.remove('is-dragging');
      domCache.btnGoOrb.classList.add('is-snapping');
    }
    setGoKnobPosition(goSliderState.maxTravel);
    startExperienceFromGate();
  };

  if (domCache.goHeroTrack && domCache.btnGoOrb) {
    const onGoPointerDown = (e) => {
      if (!goSliderState.ready) return;
      if (e.button !== undefined && e.button !== 0) return;
      goSliderState.dragging = true;
      goSliderState.pointerId = e.pointerId;
      goSliderState.maxTravel = measureGoMaxTravel();
      goSliderState.downClientX = e.clientX;
      goSliderState.startX = e.clientX - goSliderState.currentX;
      goSliderState.totalMovedPx = 0;
      domCache.btnGoOrb.classList.remove('is-snapping');
      domCache.btnGoOrb.classList.add('is-dragging');
      try {
        domCache.goHeroTrack.setPointerCapture(e.pointerId);
      } catch (_) {}
    };

    const onGoPointerMove = (e) => {
      if (!goSliderState.dragging || e.pointerId !== goSliderState.pointerId) return;
      goSliderState.totalMovedPx = Math.max(
        goSliderState.totalMovedPx,
        Math.abs(e.clientX - goSliderState.downClientX)
      );
      setGoKnobPosition(e.clientX - goSliderState.startX);
    };

    const onGoPointerUp = (e) => {
      if (!goSliderState.dragging || (e && e.pointerId !== goSliderState.pointerId)) return;
      goSliderState.dragging = false;
      try {
        domCache.goHeroTrack.releasePointerCapture(goSliderState.pointerId);
      } catch (_) {}
      goSliderState.pointerId = -1;
      domCache.btnGoOrb.classList.remove('is-dragging');
      domCache.btnGoOrb.classList.add('is-snapping');

      const pct = goSliderState.currentX / Math.max(1, goSliderState.maxTravel);
      if (pct >= 0.52 || goSliderState.totalMovedPx < 7) {
        launchFromGoSlider();
      } else {
        resetGoSliderKnob();
      }
    };

    domCache.goHeroTrack.addEventListener('pointerdown', onGoPointerDown);
    domCache.goHeroTrack.addEventListener('pointermove', onGoPointerMove);
    domCache.goHeroTrack.addEventListener('pointerup', onGoPointerUp);
    domCache.goHeroTrack.addEventListener('pointercancel', onGoPointerUp);

    domCache.btnGoOrb.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && goSliderState.ready) {
        e.preventDefault();
        launchFromGoSlider();
      }
    });
  }

  // Draggable Gliding Refractive Portal Tab Rail (Slide finger/mouse across 01 / 02 / 03!)
  if (domCache.portalRailWrap) {
    let railDragging = false;
    let railPointerId = -1;
    let railStartX = 0;
    let railMoved = 0;

    domCache.portalRailWrap.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      railDragging = true;
      railPointerId = e.pointerId;
      railStartX = e.clientX;
      railMoved = 0;
      domCache.portalRailWrap.classList.add('is-dragging');
      try {
        domCache.portalRailWrap.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    domCache.portalRailWrap.addEventListener('pointermove', (e) => {
      if (!railDragging || e.pointerId !== railPointerId) return;
      const dx = e.clientX - railStartX;
      railMoved = Math.max(railMoved, Math.abs(dx));
      const railW = domCache.portalRailWrap.getBoundingClientRect().width || 420;
      const tabW = Math.max(60, (railW - 8) / 3);
      const minDx = -state.activePortalIndex * tabW;
      const maxDx = (2 - state.activePortalIndex) * tabW;
      const clampedDx = Math.max(minDx, Math.min(maxDx, dx));
      domCache.portalRailWrap.style.setProperty('--rail-drag-x', `${clampedDx.toFixed(1)}px`);
    });

    const endRailDrag = (e) => {
      if (!railDragging || (e && e.pointerId !== railPointerId)) return;
      railDragging = false;
      domCache.portalRailWrap.classList.remove('is-dragging');
      domCache.portalRailWrap.style.setProperty('--rail-drag-x', '0px');
      try {
        domCache.portalRailWrap.releasePointerCapture(railPointerId);
      } catch (_) {}
      railPointerId = -1;

      if (railMoved >= 10 && e) {
        const rect = domCache.portalRailWrap.getBoundingClientRect();
        const rel = clamp01Local((e.clientX - rect.left) / Math.max(1, rect.width));
        const nextIdx = rel < 0.333 ? 0 : rel < 0.666 ? 1 : 2;
        focusPortalCard(nextIdx);
      }
    };

    domCache.portalRailWrap.addEventListener('pointerup', endRailDrag);
    domCache.portalRailWrap.addEventListener('pointercancel', endRailDrag);
  }

  // Tactile Quality Glass Slider (Unified Pointer Capture 1:1)
  if (domCache.gateQualitySlider) {
    let draggingQuality = false;
    let qPointerId = -1;
    const applySliderPointer = (clientX) => {
      const rect = domCache.gateQualitySlider.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      const tierName = frac < 0.33 ? 'eco' : frac < 0.68 ? 'high' : 'ultra';
      setQualityTierExplicit(tierName);
    };
    domCache.gateQualitySlider.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      draggingQuality = true;
      qPointerId = e.pointerId;
      applySliderPointer(e.clientX);
      try {
        domCache.gateQualitySlider.setPointerCapture(e.pointerId);
      } catch (_) {}
    });
    domCache.gateQualitySlider.addEventListener('pointermove', (e) => {
      if (!draggingQuality || e.pointerId !== qPointerId) return;
      applySliderPointer(e.clientX);
    });
    const endQDrag = (e) => {
      if (!draggingQuality || (e && e.pointerId !== qPointerId)) return;
      draggingQuality = false;
      try {
        domCache.gateQualitySlider.releasePointerCapture(qPointerId);
      } catch (_) {}
      qPointerId = -1;
    };
    domCache.gateQualitySlider.addEventListener('pointerup', endQDrag);
    domCache.gateQualitySlider.addEventListener('pointercancel', endQDrag);
    domCache.gateQualitySlider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        cycleQualityTier();
      }
    });
  }

  // Gate Micro-Control Dock (Quick Play, CC Sparkle, Live Audio Waveform)
  if (domCache.btnGateQuickPlay) {
    domCache.btnGateQuickPlay.addEventListener('click', launchFromGoSlider);
  }
  if (domCache.btnGateSparkleCC) {
    domCache.btnGateSparkleCC.addEventListener('click', () => {
      state.subtitlesOn = !state.subtitlesOn;
      syncAudioButtons();
      if (!state.subtitlesOn) setSubtitleDisplay('');
      showToast(state.subtitlesOn ? 'เปิดคำบรรยาย (CC)' : 'ปิดคำบรรยาย (CC)');
    });
  }
  if (domCache.btnGateAudioWave) {
    domCache.btnGateAudioWave.addEventListener('click', toggleAudioMute);
  }

  // Pointer Specular Glare Tracking on Liquid Glass Cards (GO Card + Bottom Portal Card)
  document.querySelectorAll('.lg-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(((e.clientX - r.left) / Math.max(1, r.width)) * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(((e.clientY - r.top) / Math.max(1, r.height)) * 100).toFixed(1)}%`);
    }, { passive: true });
  });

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

  // Re-acquire Screen Wake Lock if viewer returns to tab mid-cinema
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && isCinemaActivelyPlaying()) {
      requestScreenWakeLock();
    } else if (document.visibilityState !== 'visible') {
      releaseScreenWakeLock();
    }
  });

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
  releaseScreenWakeLock();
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

  // Default to Light Liquid Glass theme while preserving user's explicit Dark Mode selection
  try {
    const savedTheme = localStorage.getItem('organ_cloud_theme_v3');
    applyLiquidTheme(savedTheme === 'dark' ? 'dark' : 'light', false);
  } catch (_) {
    applyLiquidTheme('light', false);
  }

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

  // Bind UI controls early so visitors who don't want to wait can click "ข้าม →"
  // immediately during the AAA Cutscene Pre-Load Lock!
  syncLanguageUi();
  syncAudioButtons();
  syncQualityReadouts();
  bindRuntimeEvents();

  // 4. AAA Cutscene Pre-Load Lock: Wait for 100% of Everest DEM/Satellite +
  //    NASA Spacecraft Fleet & Earth 8K to download & decode into VRAM BEFORE
  //    GPU Pre-Compile so the full cinema plays at locked 60 FPS with ZERO pop-in!
  setGateProgress(
    84,
    state.lang === 'en'
      ? 'Pre-loading NASA spacecraft, Earth 8K & Mount Everest terrain... (or press Skip →)'
      : 'กำลังโหลดโมเดล NASA, โลก 8K และเทือกเขาเอเวอเรสต์ให้ครบก่อนฉาย... (กด ข้าม → ได้ทันที)'
  );
  const preloadJobs = [];
  let completedJobs = 0;
  const markPreloadStep = (labelTh, labelEn) => {
    completedJobs += 1;
    const total = Math.max(1, preloadJobs.length);
    const pct = 84 + Math.round((completedJobs / total) * 10);
    setGateProgress(pct, state.lang === 'en' ? labelEn : labelTh);
  };

  if (everest && typeof everest.waitForReady === 'function') {
    preloadJobs.push(
      Promise.resolve(everest.waitForReady())
        .catch(() => {})
        .finally(() =>
          markPreloadStep(
            'โหลดแผนที่ดาวเทียมเอเวอเรสต์เรียบร้อย — กำลังรอโมเดลอวกาศ NASA...',
            'Mount Everest terrain ready — finalizing NASA orbital fleet...'
          )
        )
    );
  }
  if (spaceDc && typeof spaceDc.waitForReady === 'function') {
    preloadJobs.push(
      Promise.resolve(spaceDc.waitForReady())
        .catch(() => {})
        .finally(() =>
          markPreloadStep(
            'โหลดโลก 8K และกองดาวเทียม NASA ครบแล้ว — กำลังเตรียมการ์ดจอ...',
            'Earth 8K & NASA spacecraft fleet resident — warming up GPU...'
          )
        )
    );
  }
  if (preloadJobs.length > 0) {
    // 18s ceiling ensures full asset hydration on broadband/5G without ever hanging offline
    await withTimeout(Promise.allSettled(preloadJobs), 18000, null);
  }

  // 5. Async Pipeline Pre-Compilation & 1-Frame Hidden VRAM Warm-Up AFTER all assets attach
  setGateProgress(
    95,
    state.lang === 'en'
      ? 'Warming up WebGPU WGSL shaders & VRAM textures for locked 60 FPS...'
      : 'กำลังพรีคอมไพล์ WGSL Shaders และเท็กซ์เจอร์ลงการ์ดจอเพื่อความลื่น 60 FPS...'
  );
  await withTimeout(engine.precompileSceneAsync(engine.scene, engine.camera), 4500, null);

  // 6. Finalize UI & Unlock GO Launch Orb
  setGateProgress(
    100,
    state.lang === 'en'
      ? '100% Ready — Slide or tap GO for silky 60 FPS IMAX 3D'
      : 'พร้อมฉาย 100% — ลากหยดแก้วหรือกดปุ่ม GO เพื่อรับชมแบบลื่นไหล 60 FPS'
  );
  if (domCache.btnGoOrb) {
    domCache.btnGoOrb.disabled = false;
  }

  // Start Zero-GC Frame Loop (unless user already clicked Skip -> Portals during preload)
  if (!rafId) {
    lastFrameMs = performance.now();
    rafId = requestAnimationFrame(stepFrame);
  }

  // Optional direct jump to VisionOS Portals via ?portals=1 or ?skip=1
  try {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get('portals') === '1' || sp.get('skip') === '1') {
      skipDirectlyToPortals();
    }
  } catch (_) {}
}

bootOrganCloudEngine();
