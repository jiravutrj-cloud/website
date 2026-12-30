/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : ORGAN CLOUD 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Module 1 of 10 — 100% Complete Full Orchestrator)
 * Build   : BUILD 20:37 (?v=20261230-1055 — Monumental Full-Size 360° Smooth
 *           Spinning Diamond Heart with Zero Zoom-Out & Zero Heartbeat Pulse)
 * ============================================================================
 */

// Signal immediately to index.html Pre-Boot Watchdog that main.js loaded cleanly
if (typeof window !== 'undefined') {
  window.__COERJ_MAIN_BOOTED = true;
}

const BUILD_TAG = 'BUILD 20:38';
const _urlModuleBust = (() => {
  try {
    const sp = new URLSearchParams(window.location.search || '');
    const cb = sp.get('_cb') || sp.get('v') || '';
    return cb ? `&cb=${encodeURIComponent(cb)}` : '';
  } catch (_) {
    return '';
  }
})();
const MODULE_CACHE_VER = `?v=20261230-1105${_urlModuleBust}`;

// ============================================================================
// 1. SAFE DOM HELPERS, PORTAL DEFINITIONS & BILINGUAL CINEMA SUBTITLES
// ============================================================================
function $(id) {
  return document.getElementById(id);
}

function clamp01(v) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(v) ? v : 0.0));
}

function smoother01(v) {
  const c = clamp01(v);
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const DEFAULT_PORTALS = [
  {
    id: 'website',
    idxLabel: '01',
    accentColor: '#38bdf8',
    accentHex: 0x38bdf8,
    ringHex: 0x2dd4bf,
    href: './website.html',
    tabTh: 'เว็บไซต์หลัก',
    tabEn: 'Website',
    badgeTh: 'PORTAL 01 • 3D ANATOMY & KNOWLEDGE HUB',
    badgeEn: 'PORTAL 01 • 3D ANATOMY & KNOWLEDGE HUB',
    titleTh: 'ศูนย์รวมความรู้การบริจาคและปลูกถ่ายอวัยวะ',
    titleEn: 'Organ Donation & Transplantation Knowledge Hub',
    descTh:
      'สำรวจกายวิภาค 3 มิติครบทั้ง 8 อวัยวะสำคัญ เรียนรู้กระบวนการบริจาคอวัยวะ การดูแลผู้ป่วยปลูกถ่าย และคลังความรู้ดิจิทัลที่เข้าถึงได้ทุกที่ทุกเวลา',
    descEn:
      'Explore interactive 3D anatomy across all 8 vital organs, understand the life-saving gift of organ donation, and access clinical transplant resources anytime, anywhere.',
    ctaTh: 'เข้าสู่เว็บไซต์หลัก',
    ctaEn: 'Enter Main Website'
  },
  {
    id: 'skilllab',
    idxLabel: '02',
    accentColor: '#2dd4bf',
    accentHex: 0x2dd4bf,
    ringHex: 0x38bdf8,
    href: 'https://learn.coerj.com/',
    tabTh: 'AI Skill Lab',
    tabEn: 'AI Skill Lab',
    badgeTh: 'PORTAL 02 • E-LEARNING & AI SIMULATION',
    badgeEn: 'PORTAL 02 • E-LEARNING & AI SIMULATION',
    titleTh: 'ห้องปฏิบัติการฝึกทักษะ AI Skill Lab',
    titleEn: 'AI Skill Lab & Clinical Communication Academy',
    descTh:
      'เรียนรู้ผ่านระบบ e-Learning พร้อมฝึกฝนทักษะการสื่อสารกับญาติผู้บริจาคและจำลองสถานการณ์ทางคลินิกเสมือนจริงด้วยผู้ช่วย AI อัจฉริยะ',
    descEn:
      'Advance through our medical e-Learning academy and practice compassionate family communication and real-world clinical scenarios with AI-guided simulations.',
    ctaTh: 'เข้าสู่ AI Skill Lab',
    ctaEn: 'Launch AI Skill Lab'
  },
  {
    id: 'program',
    idxLabel: '03',
    accentColor: '#a78bfa',
    accentHex: 0xa78bfa,
    ringHex: 0x38bdf8,
    href: './conference.html',
    tabTh: 'Program',
    tabEn: 'Program',
    badgeTh: 'PORTAL 03 • PROGRAM • CONFERENCE & TRAINING',
    badgeEn: 'PORTAL 03 • PROGRAM • CONFERENCE & TRAINING',
    titleTh: 'Program — โครงการประชุมวิชาการและฝึกอบรม',
    titleEn: 'Program — Conference & Clinical Training',
    descTh:
      'ศูนย์รวมโครงการประชุมวิชาการ อบรมเชิงปฏิบัติการ เอกสารหนังสือเชิญและกำหนดการ PDF พร้อมลิงก์ลงทะเบียน Onsite ของโรงพยาบาลราชวิถี',
    descEn:
      'Central catalog of academic conferences, clinical training workshops, downloadable PDF invitations & schedules, and Onsite registration at Rajavithi Hospital.',
    ctaTh: 'เข้าสู่หน้า Program',
    ctaEn: 'Open Program'
  }
];

const PROLOGUE_SUBTITLE = {
  th: 'หลายปีมาแล้ว ตั้งแต่ปี 1989 เมื่อโรงพยาบาลราชวิถี สามารถผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันเป็นแห่งแรกของประเทศไทย',
  en: 'Many years ago, since 1989, when Rajavithi Hospital achieved Thailand’s first simultaneous heart and lung transplantation.'
};

// Synchronized 0..100 fractional windows matching UNIFIED_VOICE_ACTS in keynoteAudio.js
const UNIFIED_SUBTITLE_CUES = {
  th: [
    {
      s: 0.0,
      e: 16.0,
      text: 'และในวันนี้ ปี 2027 สืบสานความเป็นที่ 1 แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์'
    },
    {
      s: 16.0,
      e: 31.0,
      text: 'ขอต้อนรับทุกท่านเข้าสู่ Organ Cloud 2.0 ศูนย์รวมความรู้ด้านการรับบริจาคอวัยวะและการปลูกถ่ายอวัยวะ ที่ผสานเทคโนโลยีดิจิทัลให้เข้าถึงได้ทุกที่ทุกเวลา'
    },
    {
      s: 31.0,
      e: 48.0,
      text: 'สำรวจกายวิภาค 3 มิติ ครบทั้ง 8 อวัยวะ เรียนรู้ความสำคัญของการบริจาคอวัยวะ พร้อมระบบ e-Learning'
    },
    {
      s: 48.0,
      e: 67.0,
      text: 'ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริง ในห้องปฏิบัติการ AI Skill Lab รวมถึงติดตามกำหนดการประชุมวิชาการและโครงการอบรมที่จัดต่อเนื่องทุกปี'
    },
    {
      s: 67.0,
      e: 84.5,
      text: 'เพราะการบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึง 8 ชีวิต'
    },
    {
      s: 84.5,
      e: 100.0,
      text: 'ท่านเลือกเข้าสู่ประสบการณ์แต่ละส่วน ทั้งเว็บไซต์หลัก ห้องปฏิบัติการ AI Skill Lab และกำหนดการประชุมวิชาการ ได้ที่หน้าจอนี้เลยค่ะ ขอบคุณค่ะ'
    }
  ],
  en: [
    {
      s: 0.0,
      e: 16.0,
      text: 'And today, in 2027, continuing our legacy as Thailand’s first, a light of knowledge connects us all—by the Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services.'
    },
    {
      s: 16.0,
      e: 31.0,
      text: 'Welcome to Organ Cloud 2.0, your central hub for organ donation and organ transplantation knowledge, uniting digital technology for access anytime, anywhere.'
    },
    {
      s: 31.0,
      e: 48.0,
      text: 'Explore three-dimensional anatomy across all eight vital organs and learn the true significance of organ donation.'
    },
    {
      s: 48.0,
      e: 67.0,
      text: 'Advance through our e-Learning system to practice communication skills and real-world simulations in the AI Skill Lab, and follow our annual academic conferences and ongoing training programs.'
    },
    {
      s: 67.0,
      e: 84.5,
      text: 'Because organ donation is one of the greatest acts of generosity—one donor can give a new breath of life to up to eight people.'
    },
    {
      s: 84.5,
      e: 100.0,
      text: 'You can explore each experience—our Main Website, the AI Skill Lab, and the Academic Program—right here on this screen. Thank you.'
    }
  ]
};

// ============================================================================
// 2. PERSISTENT GLOBAL VISITOR COUNTER (CLOUDFLARE WORKER + KV)
// ============================================================================
async function syncGlobalVisitorCounter() {
  const el = $('gateVisitorCount');
  if (!el) return;
  const apiUrl =
    typeof window !== 'undefined' && typeof window.__COERJ_VISITOR_API === 'string'
      ? window.__COERJ_VISITOR_API.trim()
      : '';
  if (!apiUrl) {
    el.textContent = '—';
    return;
  }

  let action = 'hit';
  try {
    if (sessionStorage.getItem('coerj_oc2_counted') === '1') {
      action = 'get';
    }
  } catch (_) {}

  const sep = apiUrl.includes('?') ? '&' : '?';
  try {
    const res = await fetch(`${apiUrl}${sep}action=${action}`, {
      method: 'GET',
      cache: 'no-store'
    });
    if (!res.ok) return;
    const data = await res.json();
    if (data && typeof data.count === 'number' && Number.isFinite(data.count)) {
      el.textContent = data.count.toLocaleString('th-TH');
      try {
        sessionStorage.setItem('coerj_oc2_counted', '1');
      } catch (_) {}
    }
  } catch (_) {
    if (el.textContent === '...') el.textContent = '—';
  }
}

// ============================================================================
// 3. SCREEN WAKE LOCK CONTROLLER (KEEPS MOBILE DISPLAY AWAKE LIKE YOUTUBE)
// ============================================================================
function createScreenWakeLockManager() {
  let sentinel = null;
  let desiredActive = false;

  async function acquire() {
    desiredActive = true;
    if (
      typeof navigator === 'undefined' ||
      !navigator.wakeLock ||
      typeof navigator.wakeLock.request !== 'function'
    ) {
      return false;
    }
    if (document.visibilityState !== 'visible') return false;
    if (sentinel && !sentinel.released) return true;

    try {
      sentinel = await navigator.wakeLock.request('screen');
      sentinel.addEventListener('release', () => {
        sentinel = null;
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  async function release() {
    desiredActive = false;
    if (!sentinel) return;
    const activeRef = sentinel;
    sentinel = null;
    try {
      await activeRef.release();
    } catch (_) {}
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && desiredActive) {
      acquire();
    } else if (document.visibilityState !== 'visible' && sentinel) {
      const ref = sentinel;
      sentinel = null;
      try {
        ref.release().catch(() => {});
      } catch (_) {}
    }
  });

  window.addEventListener('pagehide', () => {
    release();
  });

  return {
    acquire,
    release,
    isActive: () => Boolean(sentinel && !sentinel.released)
  };
}

// ============================================================================
// 4. MAIN BOOTSTRAPPER & CINEMA RUNTIME
// ============================================================================
async function bootOrganCloudEngine() {
  const reportFatal = (stage, err) => {
    const msg = (err && (err.message || String(err))) || 'Unknown error';
    console.error(`[ORGAN CLOUD 2.0 | ${stage}]`, err);
    if (typeof window.__COERJ_REPORT_BOOT_ERR === 'function') {
      window.__COERJ_REPORT_BOOT_ERR(`[${BUILD_TAG} | ${stage}] ${msg}`);
    }
  };

  // --------------------------------------------------------------------------
  // 4A. Load Modular Subsystems with Active Cache-Busting Version
  // --------------------------------------------------------------------------
  let configMod;
  let rendererMod;
  let cameraMod;
  let droneMod;
  let everestMod;
  let spaceMod;
  let diamondMod;
  let audioMod;

  try {
    [
      configMod,
      rendererMod,
      cameraMod,
      droneMod,
      everestMod,
      spaceMod,
      diamondMod,
      audioMod
    ] = await Promise.all([
      import(`./config.js${MODULE_CACHE_VER}`).catch(() => ({})),
      import(`./engine/renderer.js${MODULE_CACHE_VER}`),
      import(`./engine/cameraDirector.js${MODULE_CACHE_VER}`),
      import(`./world/droneAero.js${MODULE_CACHE_VER}`),
      import(`./world/everestWorld.js${MODULE_CACHE_VER}`),
      import(`./world/spaceDataCenter.js${MODULE_CACHE_VER}`),
      import(`./world/diamondPortal.js${MODULE_CACHE_VER}`),
      import(`./audio/keynoteAudio.js${MODULE_CACHE_VER}`)
    ]);
  } catch (importErr) {
    reportFatal('import:modules', importErr);
    return;
  }

  // Keep authoritative portal hrefs (website.html, https://learn.coerj.com/, conference.html)
  // while optionally inheriting accent colors from config.js
  const cfgPortals = Array.isArray(configMod.PORTALS)
    ? configMod.PORTALS
    : Array.isArray(configMod.PORTAL_ITEMS)
      ? configMod.PORTAL_ITEMS
      : null;

  const PORTALS = DEFAULT_PORTALS.map((def, idx) => {
    const match = cfgPortals && cfgPortals[idx];
    if (!match) return def;
    return {
      ...def,
      href: def.href,
      accentColor: match.accentColor || def.accentColor,
      accentHex: typeof match.accentHex === 'number' ? match.accentHex : def.accentHex,
      ringHex: typeof match.ringHex === 'number' ? match.ringHex : def.ringHex
    };
  });

  // --------------------------------------------------------------------------
  // 4B. Shared Runtime State & Cached DOM References (Zero-GC in Render Loop)
  // --------------------------------------------------------------------------
  const qs = (() => {
    try {
      return new URLSearchParams(window.location.search || '');
    } catch (_) {
      return new URLSearchParams();
    }
  })();

  const initialThemeParam = qs.get('theme');
  const openCardsOnLoad = qs.get('view') === 'cards';

  const state = {
    lang: qs.get('lang') === 'en' ? 'en' : 'th',
    theme: initialThemeParam === 'dark' ? 'dark' : 'light',
    phase: 'pearl_gate', // 'pearl_gate' | 'paper_prologue' | 'orbital_launch' | 'cinema' | 'portals'
    qualityTier: 'ultra',
    ultra: true,
    userOverrodeQuality: false,
    deviceTierInfo: null,
    assetsLoaded: false,
    bootPct: 0,
    audioOn: true,
    bgmActive: false,
    voicePlaying: false,
    subtitlesOn: true,
    perfHudVisible: false,

    // Cinema Timeline & Transition State
    prologueElapsed: 0.0,
    prologueExtraSec: 0.0,
    takeoffElapsed: 0.0,
    unifiedVoiceTriggered: false,
    cinemaElapsed: 0.0,
    cinemaDurationSec: 33.5,
    autoFly: true,
    progress: 0.0,
    midProgress: 0.0,
    targetProgress: 0.0,
    activeShot: 'atmo_descent',
    lastShot: 'atmo_descent',
    fpvBlend: 0.0,
    impactTriggered: false,
    impactPulse: 0.0,
    impactShock: 0.0,
    cutFlash: 0.0,
    camMode: 'auto',

    // Interactive Pointer Parallax & Ending Portals
    mouseX: 0.0,
    mouseY: 0.0,
    smoothMouseX: 0.0,
    smoothMouseY: 0.0,
    activePortalIndex: 0
  };

  const dom = {
    stageHost: $('stageHost'),
    dayScrim: $('dayScrim'),
    whiteoutOverlay: $('whiteoutOverlay'),
    cutFlashOverlay: $('cutFlashOverlay'),
    sceneFadeVeil: $('sceneFadeVeil'),
    openingCreditOverlay: $('openingCreditOverlay'),
    creditSup: $('creditSup'),
    creditYear: $('creditYear'),
    pearlGate: $('pearlGate'),
    btnLangTh: $('btnLangTh'),
    btnLangEn: $('btnLangEn'),
    btnThemeSwitch: $('btnThemeSwitch'),
    themeIconSun: $('themeIconSun'),
    themeIconMoon: $('themeIconMoon'),
    gateGpuDot: $('gateGpuDot'),
    gateGpuPill: $('gateGpuPill'),
    btnCycleTierGate: $('btnCycleTierGate'),
    gateSubtitle: $('gateSubtitle'),
    goHeroTrack: $('goHeroTrack'),
    goTrackMainText: $('goTrackMainText'),
    goTrackSubText: $('goTrackSubText'),
    btnGoOrb: $('btnGoOrb'),
    gateProgressPct: $('gateProgressPct'),
    gateOrbSub: $('gateOrbSub'),
    gateStatusText: $('gateStatusText'),
    gateQualitySlider: $('gateQualitySlider'),
    gateQualityFill: $('gateQualityFill'),
    gateQualityThumb: $('gateQualityThumb'),
    btnGateQuickPlay: $('btnGateQuickPlay'),
    btnGateSparkleCC: $('btnGateSparkleCC'),
    gateCcLabel: $('gateCcLabel'),
    btnGateAudioWave: $('btnGateAudioWave'),
    gateWaveBars: $('gateWaveBars'),
    gateAudioWaveLabel: $('gateAudioWaveLabel'),
    gateAudioHint: $('gateAudioHint'),
    gateVisitorWrap: $('gateVisitorWrap'),
    gateVisitorCount: $('gateVisitorCount'),
    btnGateSkip: $('btnGateSkip'),
    cinemaHud: $('cinemaHud'),
    fpsReadout: $('fpsReadout'),
    lensReadout: $('lensReadout'),
    altReadout: $('altReadout'),
    btnToggleAudio: $('btnToggleAudio'),
    btnToggleSubtitles: $('btnToggleSubtitles'),
    btnToggleQuality: $('btnToggleQuality'),
    btnToggleFullscreen: $('btnToggleFullscreen'),
    btnReplayCinema: $('btnReplayCinema'),
    btnSkipIntro: $('btnSkipIntro'),
    skipIntroLabel: $('skipIntroLabel'),
    cinemaSubtitleBar: $('cinemaSubtitleBar'),
    portalsOverlay: $('portalsOverlay'),
    portalRailWrap: $('portalRailWrap'),
    portalIndexCol: $('portalIndexCol'),
    liquidCard2026: $('liquidCard2026'),
    liquidCardBody: $('liquidCardBody'),
    portalFooterShort: $('portalFooterShort'),
    btnPortalThemeQuick: $('btnPortalThemeQuick'),
    btnReplayFlight: $('btnReplayFlight'),
    btnOpenIpModal: $('btnOpenIpModal'),
    portalIpModal: $('portalIpModal'),
    gpuPerfHud: $('gpuPerfHud'),
    btnClosePerfHud: $('btnClosePerfHud'),
    gpuPerfHudBody: $('gpuPerfHudBody'),
    toastBox: $('toastBox')
  };

  const wakeLock = createScreenWakeLockManager();

  // Toast helper (replaces alert/confirm completely)
  let toastTimer = 0;
  function showToast(msg, durationMs = 2400) {
    if (!dom.toastBox) return;
    dom.toastBox.textContent = String(msg || '');
    dom.toastBox.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (dom.toastBox) dom.toastBox.classList.remove('show');
    }, durationMs);
  }

  // Progress bar & Pearl Gate loading status helper
  function setBootProgress(pct, statusTh, statusEn) {
    state.bootPct = Math.max(state.bootPct, Math.min(100, Math.round(pct)));
    if (dom.gateProgressPct && !state.assetsLoaded) {
      dom.gateProgressPct.textContent = `${state.bootPct}%`;
    }
    if (dom.goHeroTrack && !state.assetsLoaded) {
      dom.goHeroTrack.style.setProperty('--slide-pct', (0.08 + (state.bootPct / 100) * 0.84).toFixed(3));
    }
    if (dom.gateStatusText) {
      dom.gateStatusText.textContent = state.lang === 'en' ? statusEn : statusTh;
    }
  }

  // Kick off persistent Cloudflare KV visitor counter immediately in parallel
  syncGlobalVisitorCounter();

  // --------------------------------------------------------------------------
  // 4C. Hardware Detection & WebGPU Ultra Engine Creation
  // --------------------------------------------------------------------------
  setBootProgress(12, 'กำลังตรวจสอบความสามารถการ์ดจอ WebGPU...', 'Detecting WebGPU hardware capabilities...');

  try {
    state.deviceTierInfo = await rendererMod.detectDevicePerformanceTier();
    state.qualityTier = state.deviceTierInfo.tier || 'high';
    state.ultra = state.qualityTier === 'ultra';
  } catch (_) {
    state.qualityTier = 'high';
    state.ultra = false;
  }

  let engine;
  try {
    engine = await rendererMod.createWebGPUUltraEngine({
      hostEl: dom.stageHost,
      state,
      onDeviceLost: (lossInfo) => {
        rendererMod.showEngineErrorBoundary(
          state.lang === 'en' ? 'Graphics Device Reset' : 'การ์ดจอถูกรีเซ็ตชั่วคราว',
          state.lang === 'en'
            ? 'Your browser reset the WebGPU graphics context. Please reload to resume.'
            : 'เบราว์เซอร์ได้รีเซ็ตการเชื่อมต่อการ์ดจอ WebGPU กรุณากดโหลดใหม่เพื่อรับชมต่อค่ะ',
          state.lang,
          (lossInfo && lossInfo.message) || 'device.lost'
        );
      }
    });
  } catch (engErr) {
    reportFatal('init:renderer', engErr);
    return;
  }

  setBootProgress(32, 'กำลังสร้างเทือกเขาเอเวอเรสต์และสถานีภาคพื้นดิน...', 'Building Mount Everest & Ground Complex...');

  // --------------------------------------------------------------------------
  // 4D. Instantiate All 3D Worlds, Camera Director & 5-Layer Audio Engine
  // --------------------------------------------------------------------------
  let aeroDrone;
  let everestWorld;
  let spaceWorld;
  let diamondWorld;
  let cameraDirector;
  let audio;

  try {
    aeroDrone = droneMod.createAeroDrone({ scene: engine.scene });
    everestWorld = everestMod.createEverestWorld({
      scene: engine.scene,
      glowTex: aeroDrone.glowTex,
      state
    });
    spaceWorld = spaceMod.createSpaceDataCenter({
      scene: engine.scene,
      camera: engine.camera,
      glowTex: aeroDrone.glowTex,
      state,
      onModelAttached: (wrapper) => {
        if (engine && typeof engine.precompileObjectAsync === 'function') {
          engine.precompileObjectAsync(wrapper, engine.camera);
        }
      }
    });
    diamondWorld = diamondMod.createDiamondAndPortalWorld({
      scene: engine.scene,
      glowTex: aeroDrone.glowTex,
      state
    });
    cameraDirector = cameraMod.createCameraDirector({
      camera: engine.camera,
      dummyLookObj: engine.dummyLookObj,
      getViewportAspect: engine.getViewportAspect,
      getResponsiveFov: engine.getResponsiveFov,
      state
    });
    audio = audioMod.createKeynoteAudioEngine({
      state,
      onStateChange: () => syncAudioUi()
    });
  } catch (worldErr) {
    reportFatal('init:worlds', worldErr);
    return;
  }

  // --------------------------------------------------------------------------
  // 4E. UI SYNC HELPERS (THEME, LANGUAGE, QUALITY TIER, AUDIO, SUBTITLES, PORTALS)
  // --------------------------------------------------------------------------
  function applyTheme(nextTheme) {
    state.theme = nextTheme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    try {
      localStorage.setItem('rjcloud_theme_v2', state.theme);
      localStorage.setItem('rjcloud_theme_v3', state.theme);
    } catch (_) {}
    if (dom.themeIconSun) dom.themeIconSun.classList.toggle('hidden', state.theme === 'dark');
    if (dom.themeIconMoon) dom.themeIconMoon.classList.toggle('hidden', state.theme !== 'dark');
    if (dom.btnPortalThemeQuick) {
      if (state.lang === 'en') {
        dom.btnPortalThemeQuick.textContent = state.theme === 'dark' ? '☀ Light Mode' : '☾ Dark Mode';
      } else {
        dom.btnPortalThemeQuick.textContent = state.theme === 'dark' ? '☀ โหมดสว่าง' : '☾ โหมดมืด';
      }
    }
    if (state.phase === 'portals') {
      renderPortalSelectorAndCard();
    }
  }

  function syncQualityUi() {
    const tier = engine.getQualityTier();
    const tierIdx = tier === 'eco' ? 0 : tier === 'high' ? 1 : 2;
    const pct = tierIdx === 0 ? 8 : tierIdx === 1 ? 50 : 92;

    if (dom.gateQualitySlider) dom.gateQualitySlider.setAttribute('aria-valuenow', String(tierIdx));
    if (dom.gateQualityFill) dom.gateQualityFill.style.width = `${pct}%`;
    if (dom.gateQualityThumb) dom.gateQualityThumb.style.left = `${pct}%`;
    if (dom.btnToggleQuality) dom.btnToggleQuality.textContent = tier.toUpperCase();

    if (dom.gateGpuPill) {
      const info = state.deviceTierInfo;
      const backend = engine.gpuBackendLabel || 'WebGPU';
      const gpuShort = info && info.gpuName ? info.gpuName : backend;
      dom.gateGpuPill.textContent = `${backend} • ${tier.toUpperCase()} • ${gpuShort}`;
    }
    if (dom.gateGpuDot) {
      dom.gateGpuDot.className = `w-2 h-2 rounded-full shrink-0 ${
        tier === 'ultra' ? 'bg-sky-400' : tier === 'high' ? 'bg-emerald-400' : 'bg-amber-400'
      }`;
    }
  }

  function cycleQualityTier(manualTier = null) {
    const order = ['eco', 'high', 'ultra'];
    const cur = engine.getQualityTier();
    const next =
      manualTier && order.includes(manualTier)
        ? manualTier
        : order[(order.indexOf(cur) + 1) % order.length];
    state.userOverrodeQuality = true;
    engine.applyQualityProfile(next);
    syncQualityUi();
    showToast(
      state.lang === 'en'
        ? `Graphics Quality: ${next.toUpperCase()}`
        : `ระดับคุณภาพกราฟิก: ${next.toUpperCase()}`
    );
  }

  function syncAudioUi() {
    const on = Boolean(state.audioOn);
    if (dom.btnToggleAudio) {
      dom.btnToggleAudio.textContent = on ? '🔊' : '🔇';
    }
    if (dom.gateWaveBars) {
      dom.gateWaveBars.classList.toggle('wave-muted', !on);
    }
    if (dom.gateAudioWaveLabel) {
      dom.gateAudioWaveLabel.textContent = on ? '24KHZ ON' : 'MUTED';
    }
  }

  function syncSubtitleUi() {
    const on = Boolean(state.subtitlesOn);
    if (dom.gateCcLabel) dom.gateCcLabel.textContent = on ? 'CC ON' : 'CC OFF';
    if (dom.btnToggleSubtitles) {
      dom.btnToggleSubtitles.style.opacity = on ? '1' : '0.5';
    }
    if (!on && dom.cinemaSubtitleBar) {
      dom.cinemaSubtitleBar.classList.remove('visible');
    }
  }

  let lastSubtitleText = '';
  function setSubtitleText(text) {
    if (!dom.cinemaSubtitleBar) return;
    const clean = state.subtitlesOn ? String(text || '').trim() : '';
    if (clean === lastSubtitleText) return;
    lastSubtitleText = clean;
    if (clean) {
      dom.cinemaSubtitleBar.textContent = clean;
      dom.cinemaSubtitleBar.classList.add('visible');
    } else {
      dom.cinemaSubtitleBar.classList.remove('visible');
    }
  }

  function updateSyncedSubtitles() {
    if (!state.subtitlesOn || state.phase === 'pearl_gate') {
      setSubtitleText('');
      return;
    }

    const nar = audio.getNarrationState();
    const isEn = state.lang === 'en';

    // 1. Live audio-locked narration sync (Zero drift!)
    if (nar && nar.active) {
      if (nar.phase === 'prologue') {
        setSubtitleText(isEn ? PROLOGUE_SUBTITLE.en : PROLOGUE_SUBTITLE.th);
        return;
      }
      if (nar.phase === 'unified') {
        const frac100 = nar.currentTime;
        const cues = isEn ? UNIFIED_SUBTITLE_CUES.en : UNIFIED_SUBTITLE_CUES.th;
        for (let i = 0; i < cues.length; i++) {
          if (frac100 >= cues[i].s && frac100 <= cues[i].e) {
            setSubtitleText(cues[i].text);
            return;
          }
        }
        setSubtitleText('');
        return;
      }
    }

    // 2. Fallback timeline-synced subtitles when user muted audio
    if (!state.audioOn) {
      if (state.phase === 'paper_prologue') {
        const showP = state.prologueElapsed >= 0.8 && state.prologueElapsed <= cameraMod.PAPER_PROLOGUE_DURATION - 0.6;
        setSubtitleText(showP ? (isEn ? PROLOGUE_SUBTITLE.en : PROLOGUE_SUBTITLE.th) : '');
        return;
      }
      if (state.phase === 'orbital_launch' || state.phase === 'cinema') {
        const orbDur = cameraMod.ORBITAL_TAKEOFF_DURATION;
        const startT = orbDur * 0.36;
        const totalWindow = (orbDur - startT) + state.cinemaDurationSec * 0.86;
        const elapsedSinceNar =
          state.phase === 'orbital_launch'
            ? state.takeoffElapsed - startT
            : (orbDur - startT) + state.cinemaElapsed;
        if (elapsedSinceNar >= 0 && elapsedSinceNar <= totalWindow) {
          const frac100 = clamp01(elapsedSinceNar / Math.max(1.0, totalWindow)) * 100.0;
          const cues = isEn ? UNIFIED_SUBTITLE_CUES.en : UNIFIED_SUBTITLE_CUES.th;
          for (let i = 0; i < cues.length; i++) {
            if (frac100 >= cues[i].s && frac100 <= cues[i].e) {
              setSubtitleText(cues[i].text);
              return;
            }
          }
        }
      }
    }

    setSubtitleText('');
  }

  function renderIpModalContent() {
    if (!dom.portalIpModal) return;
    const isEn = state.lang === 'en';
    dom.portalIpModal.innerHTML = `
      <div class="lg-card w-full max-w-lg rounded-[28px] p-6 space-y-4 text-left max-h-[86vh] overflow-y-auto" style="color:var(--lg-text-primary);">
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="font-mono-clean text-[10px] tracking-[0.2em] uppercase text-sky-500">
              ORGAN CLOUD 2.0 • ${BUILD_TAG}
            </div>
            <h3 class="text-lg font-bold m-0 mt-1">
              ${isEn ? 'Credits, Licenses & Attribution' : 'เครดิต ลิขสิทธิ์ และข้อกำหนดการใช้งาน'}
            </h3>
          </div>
          <button
            id="btnCloseIpModal"
            type="button"
            class="lg-icon-btn w-8 h-8 rounded-full text-xs shrink-0"
            aria-label="Close"
          >✕</button>
        </div>

        <div class="text-xs leading-relaxed space-y-2.5" style="color:var(--lg-text-secondary);">
          <p class="m-0">
            <strong style="color:var(--lg-text-primary);">© 2026–2027 ${
              isEn
                ? 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services.'
                : 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์'
            }</strong>
          </p>
          <p class="m-0">
            ${
              isEn
                ? 'All 3D WebGPU engine choreography, TSL shaders, Liquid Glass UI, narration scripts, and educational content are protected for non-commercial medical education.'
                : 'ซอร์สโค้ดเอนจิน 3 มิติ WebGPU เชดเดอร์ TSL อินเทอร์เฟซ Liquid Glass บทบรรยาย และเนื้อหาวิชาการทั้งหมดจัดทำขึ้นเพื่อการศึกษาและเผยแพร่ความรู้ทางการแพทย์'
            }
          </p>
          <div class="pt-2 border-t border-white/20 space-y-1.5 font-mono-clean text-[10.5px]">
            <div style="color:var(--lg-text-primary);font-weight:600;">3D Assets, Earth DEM & Audio Attribution:</div>
            <div>• NASA 3D Resources (Public Domain): TDRS, Lunar Gateway Core, GOES-R, Landsat 8</div>
            <div>• 3D Astronaut Model: "Astronaut" by Jungle Jim (Sketchfab, CC-BY-4.0, insignia removed)</div>
            <div>• Ground Complex Models (CC-BY-4.0): Observatory Dome, Control Building & Satellite Dish (satellite.glb)</div>
            <div>• Planetary & Terrain Data: Earth 8K Textures, AWS Terrarium Elevation DEM & Esri World Imagery</div>
            <div>• Engine & Audio: Three.js r172 WebGPU/TSL • Master Cinema Score (leberch-cinematic.mp3) • 24kHz AI Narration</div>
          </div>
        </div>
      </div>
    `;
    const closeBtn = $('btnCloseIpModal');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        dom.portalIpModal.classList.add('hidden');
      });
    }
  }

  let railSuppressClickUntil = 0;

  function renderPortalSelectorAndCard() {
    if (!dom.portalIndexCol || !dom.liquidCardBody || !dom.liquidCard2026) return;
    const isEn = state.lang === 'en';
    const activeIdx = Math.max(0, Math.min(PORTALS.length - 1, state.activePortalIndex));
    const pObj = PORTALS[activeIdx];

    if (dom.portalRailWrap) {
      dom.portalRailWrap.style.setProperty('--active-tab', String(activeIdx));
    }

    dom.portalIndexCol.innerHTML = PORTALS.map((item, idx) => {
      const active = idx === activeIdx;
      return `
        <button
          type="button"
          class="portal-idx-btn ${active ? 'is-active' : ''}"
          data-portal-idx="${idx}"
        >
          <span class="font-mono-clean text-[9px] opacity-70">${escapeHtml(item.idxLabel)}</span>
          <span class="text-[11.5px] sm:text-xs font-semibold truncate max-w-full">
            ${escapeHtml(isEn ? item.tabEn : item.tabTh)}
          </span>
        </button>
      `;
    }).join('');

    dom.portalIndexCol.querySelectorAll('[data-portal-idx]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        if (performance.now() < railSuppressClickUntil) {
          e.preventDefault();
          return;
        }
        const idx = parseInt(btn.getAttribute('data-portal-idx'), 10);
        if (Number.isFinite(idx)) selectPortal(idx);
      });
    });

    dom.liquidCard2026.style.setProperty('--portal-accent', pObj.accentColor);
    const destHref = `${pObj.href}${pObj.href.includes('?') ? '&' : '?'}lang=${encodeURIComponent(
      state.lang
    )}&theme=${encodeURIComponent(state.theme)}`;

    dom.liquidCardBody.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="font-mono-clean text-[10px] tracking-[0.18em] uppercase font-semibold" style="color:${escapeHtml(pObj.accentColor)};">
          ${escapeHtml(isEn ? pObj.badgeEn : pObj.badgeTh)}
        </span>
        <span class="font-mono-clean text-[10px] opacity-70" style="color:var(--lg-text-secondary);">
          ${escapeHtml(pObj.idxLabel)} / 03
        </span>
      </div>
      <h2 class="text-lg sm:text-xl font-bold leading-snug m-0" style="color:var(--lg-text-primary);">
        ${escapeHtml(isEn ? pObj.titleEn : pObj.titleTh)}
      </h2>
      <p class="text-xs sm:text-[13.5px] leading-relaxed m-0" style="color:var(--lg-text-secondary);">
        ${escapeHtml(isEn ? pObj.descEn : pObj.descTh)}
      </p>
      <div class="pt-1 flex flex-wrap items-center justify-between gap-3">
        <a
          id="btnPortalPrimaryCta"
          href="${escapeHtml(destHref)}"
          class="liquid-cta-primary"
          style="--cta-x: 0px; --cta-pct: 0.12;"
        >
          <span class="liquid-cta-wake" aria-hidden="true"></span>
          <span id="portalCtaOrb" class="lg-lens lg-refract-filter liquid-cta-orb is-snapping" aria-hidden="true">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14"></path>
              <path d="m13 6 6 6-6 6"></path>
            </svg>
          </span>
          <span class="relative z-[2] tracking-wide">${escapeHtml(isEn ? pObj.ctaEn : pObj.ctaTh)}</span>
        </a>
        <span class="font-mono-clean text-[10px] opacity-70 hidden sm:inline" style="color:var(--lg-text-secondary);">
          ${isEn ? 'Slide orb or click to open →' : 'เลื่อนลูกแก้วหรือแตะเพื่อเข้าสู่หน้าเว็บ →'}
        </span>
      </div>
    `;

    bindDraggablePortalCta($('btnPortalPrimaryCta'), $('portalCtaOrb'), destHref);
  }

  function selectPortal(idx) {
    state.activePortalIndex = ((idx % PORTALS.length) + PORTALS.length) % PORTALS.length;
    diamondWorld.setPortalAccent(PORTALS[state.activePortalIndex]);
    renderPortalSelectorAndCard();
  }

  function bindDraggablePortalCta(linkEl, orbEl, destHref) {
    if (!linkEl || !orbEl) return;
    // Prevent native desktop HTML link drag-and-drop so mouse sliding tracks 1:1 smoothly
    linkEl.setAttribute('draggable', 'false');
    linkEl.addEventListener('dragstart', (e) => e.preventDefault());

    let dragging = false;
    let activePointerId = null;
    let startX = 0;
    let movedPx = 0;
    let maxTravel = 120;
    let lastDx = 0;
    let navigatedByDrag = false;

    linkEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      dragging = true;
      activePointerId = e.pointerId;
      startX = e.clientX;
      movedPx = 0;
      lastDx = 0;
      navigatedByDrag = false;
      maxTravel = Math.max(40, linkEl.clientWidth - orbEl.clientWidth + 8);
      linkEl.classList.add('is-dragging');
      orbEl.classList.remove('is-snapping');
      try {
        linkEl.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    linkEl.addEventListener('pointermove', (e) => {
      if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      const dx = Math.max(0, Math.min(maxTravel, e.clientX - startX));
      lastDx = dx;
      movedPx = Math.max(movedPx, Math.abs(e.clientX - startX));
      linkEl.style.setProperty('--cta-x', `${dx.toFixed(1)}px`);
      linkEl.style.setProperty('--cta-pct', (0.12 + (dx / maxTravel) * 0.88).toFixed(3));
    });

    const endDrag = (e) => {
      if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      dragging = false;
      activePointerId = null;
      linkEl.classList.remove('is-dragging');
      orbEl.classList.add('is-snapping');
      try {
        if (linkEl.hasPointerCapture && linkEl.hasPointerCapture(e.pointerId)) {
          linkEl.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}

      const dx = Math.max(0, Math.min(maxTravel, e.clientX - startX));
      const ratio = Math.max(dx, lastDx) / Math.max(1, maxTravel);
      if (e.type === 'pointerup' && ratio >= 0.54) {
        navigatedByDrag = true;
        linkEl.style.setProperty('--cta-x', `${maxTravel}px`);
        linkEl.style.setProperty('--cta-pct', '1');
        wakeLock.release();
        window.location.href = destHref;
      } else {
        linkEl.style.setProperty('--cta-x', '0px');
        linkEl.style.setProperty('--cta-pct', '0.12');
      }
    };

    linkEl.addEventListener('pointerup', endDrag);
    linkEl.addEventListener('pointercancel', endDrag);
    linkEl.addEventListener('click', (e) => {
      if (movedPx > 10 || navigatedByDrag) {
        e.preventDefault();
      } else {
        wakeLock.release();
      }
    });
  }

  function applyLanguage(nextLang) {
    state.lang = nextLang === 'en' ? 'en' : 'th';
    const isEn = state.lang === 'en';
    document.documentElement.lang = state.lang;

    if (dom.btnLangTh && dom.btnLangEn) {
      dom.btnLangTh.className = isEn
        ? 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold opacity-70 hover:opacity-100 transition'
        : 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold bg-sky-500 text-white shadow-sm transition';
      dom.btnLangEn.className = isEn
        ? 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold bg-sky-500 text-white shadow-sm transition'
        : 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold opacity-70 hover:opacity-100 transition';
    }

    if (dom.btnCycleTierGate) dom.btnCycleTierGate.textContent = isEn ? 'Switch' : 'สลับ';
    if (dom.gateSubtitle) {
      dom.gateSubtitle.textContent = isEn
        ? 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services'
        : 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์';
    }
    if (dom.gateAudioHint) {
      dom.gateAudioHint.textContent = isEn
        ? 'Sound / headphones recommended for the IMAX cinema score & 24kHz narration.'
        : 'แนะนำเปิดเสียง / ใส่หูฟัง เพื่อประสบการณ์ภาพยนตร์ IMAX และเสียงบรรยาย 24kHz';
    }
    if (dom.gateVisitorWrap) {
      const valSpan = dom.gateVisitorCount ? dom.gateVisitorCount.textContent : '...';
      dom.gateVisitorWrap.innerHTML = `<span>${
        isEn ? 'Visitors:' : 'ผู้เข้าชมสะสม:'
      }</span><strong id="gateVisitorCount" style="color:var(--lg-text-primary);">${escapeHtml(
        valSpan
      )}</strong>`;
      dom.gateVisitorCount = $('gateVisitorCount');
    }
    if (dom.btnGateSkip) dom.btnGateSkip.textContent = isEn ? 'Skip →' : 'ข้าม →';
    if (dom.skipIntroLabel) dom.skipIntroLabel.textContent = isEn ? 'Skip' : 'ข้าม';
    if (dom.portalFooterShort) {
      dom.portalFooterShort.textContent = isEn
        ? '© 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital • All Rights Reserved'
        : '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ • สงวนลิขสิทธิ์';
    }
    if (dom.btnReplayFlight) {
      dom.btnReplayFlight.textContent = isEn ? '↺ Replay Journey' : '↺ ชมการเดินทางอีกครั้ง';
    }
    if (dom.btnOpenIpModal) {
      dom.btnOpenIpModal.textContent = isEn ? '© Credits & Terms' : '© เครดิตและข้อกำหนดการใช้งาน';
    }
    if (state.assetsLoaded) {
      if (dom.goTrackMainText) dom.goTrackMainText.textContent = isEn ? 'SLIDE TO GO' : 'เลื่อนเพื่อเริ่ม';
      if (dom.goTrackSubText) {
        dom.goTrackSubText.textContent = isEn
          ? 'OR TAP THE GLASS ORB'
          : 'หรือแตะที่ลูกแก้ว GO เพื่อรับชม';
      }
      if (dom.gateStatusText) {
        dom.gateStatusText.textContent = isEn
          ? 'WebGPU 3D World & 8K Earth Ready'
          : 'พร้อมรับชมภาพยนตร์ 3 มิติ WebGPU และโลก 8K แล้วค่ะ';
      }
    }

    applyTheme(state.theme);
    renderPortalSelectorAndCard();
    renderIpModalContent();
    audio.prewarmAllJourneyVoices();
  }

  // --------------------------------------------------------------------------
  // 4F. PHASE TRANSITION CONTROLLERS (GO GATE -> PROLOGUE -> ORBIT -> CINEMA -> PORTALS)
  // --------------------------------------------------------------------------
  function startExperienceFromGate(forceReplay = false) {
    if (!state.assetsLoaded) {
      showToast(
        state.lang === 'en'
          ? 'Preparing WebGPU 3D Engine...'
          : 'กำลังเตรียมฉาก 3 มิติ WebGPU สักครู่นะคะ...'
      );
      return;
    }
    // Prevent accidental double-tap / double-trigger from restarting the 1989 prologue voice twice
    if (!forceReplay && state.phase !== 'pearl_gate') {
      return;
    }

    // Request Screen Wake Lock so smartphone screens stay awake during the film
    wakeLock.acquire();

    // Unlock & kick off IMAX audio drop + 1989 Prologue narration
    audio.unlockAllAudioOnGesture();
    if (state.audioOn) {
      audio.playImaxGoDropSfx();
      audio.playPrologueNarration({ fromGesture: true });
    }

    // Transition UI from Pearl Gate into IMAX Letterbox Cinema
    if (dom.pearlGate) dom.pearlGate.classList.add('hidden-gate');
    if (dom.cinemaHud) dom.cinemaHud.classList.add('active');
    if (dom.portalsOverlay) {
      dom.portalsOverlay.classList.remove('interactive');
      dom.portalsOverlay.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.add('cinema-letterbox');
    document.body.classList.remove('imax-open', 'portals-active');

    state.phase = 'paper_prologue';
    state.prologueElapsed = 0.0;
    state.prologueExtraSec = 0.0;
    state.takeoffElapsed = 0.0;
    state.unifiedVoiceTriggered = false;
    state.cinemaElapsed = 0.0;
    state.progress = 0.0;
    state.midProgress = 0.0;
    state.targetProgress = 0.0;
    state.impactTriggered = false;
    state.impactPulse = 0.0;
    state.impactShock = 0.0;
    state.cutFlash = 0.0;

    aeroDrone.resetTrail();
    diamondWorld.updateIdle();
    hideOverlayVeils();
  }

  function enterOrbitalLaunchPhase() {
    state.phase = 'orbital_launch';
    state.takeoffElapsed = 0.0;
    state.unifiedVoiceTriggered = false;
    if (dom.openingCreditOverlay) dom.openingCreditOverlay.classList.remove('show');

    cameraDirector.captureTakeoffStart(null, true);
    if (state.audioOn) {
      audio.crossfadePrologueToOrbitalLaunch();
    } else {
      audio.stopPrologueWindAudio(0.45);
    }
  }

  function enterAtmosphericCinemaPhase(nowSec) {
    state.phase = 'cinema';
    state.cinemaElapsed = 0.0;
    state.autoFly = true;
    const initLook = cameraDirector.snapToCinemaStart(nowSec);
    aeroDrone.handoffToCinema(initLook);
    if (state.audioOn) {
      audio.startEverestKeynoteBgm();
    }
  }

  function enterEndingPortalsPhase(instantSkip = false) {
    state.phase = 'portals';
    state.autoFly = false;
    state.progress = 1.0;
    state.midProgress = 1.0;
    state.targetProgress = 1.0;
    state.impactTriggered = true;

    // Release smartphone Wake Lock so screen can sleep normally on the static portal card
    wakeLock.release();

    if (instantSkip) {
      audio.unlockAllAudioOnGesture();
      audio.stopPrologueWindAudio(0.25);
      audio.stopDroneRotorSfx();
      audio.setVacuumSilenceFactor(0.0);
      if (state.audioOn && !state.bgmActive) {
        audio.startKeynoteBgm(0.001, 0.9, 0.36);
      }
      cameraDirector.snapToPortals();
      hideOverlayVeils();
    }

    if (dom.pearlGate) dom.pearlGate.classList.add('hidden-gate');
    if (dom.openingCreditOverlay) dom.openingCreditOverlay.classList.remove('show');
    if (dom.cinemaHud) dom.cinemaHud.classList.add('active');
    document.body.classList.add('cinema-letterbox', 'imax-open', 'portals-active');

    if (dom.portalsOverlay) {
      dom.portalsOverlay.classList.add('interactive');
      dom.portalsOverlay.setAttribute('aria-hidden', 'false');
    }
    selectPortal(state.activePortalIndex);
  }

  function replayFullJourney() {
    audio.stopAllAudio(false);
    state.audioOn = true;
    syncAudioUi();
    startExperienceFromGate(true);
  }

  // --------------------------------------------------------------------------
  // 4G. BIND INTERACTIVE CONTROLS (SLIDE-TO-GO ORB, QUALITY SLIDER, RAIL, KEYS)
  // --------------------------------------------------------------------------
  function bindRuntimeEvents() {
    // 1. Language & Draggable Refractive Light/Dark Theme Switcher
    if (dom.btnLangTh) dom.btnLangTh.addEventListener('click', () => applyLanguage('th'));
    if (dom.btnLangEn) dom.btnLangEn.addEventListener('click', () => applyLanguage('en'));
    if (dom.btnThemeSwitch) {
      let thDrag = false;
      let thPointerId = null;
      let thStartX = 0;
      let thBaseX = 0;
      let thCurX = 0;
      let thMoved = 0;
      let thSuppressClick = false;
      const THEME_TRAVEL = 56;

      dom.btnThemeSwitch.addEventListener('dragstart', (e) => e.preventDefault());
      dom.btnThemeSwitch.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        thDrag = true;
        thPointerId = e.pointerId;
        thStartX = e.clientX;
        thBaseX = state.theme === 'dark' ? THEME_TRAVEL : 0;
        thCurX = thBaseX;
        thMoved = 0;
        thSuppressClick = false;
        dom.btnThemeSwitch.classList.add('is-dragging');
        dom.btnThemeSwitch.style.setProperty('--theme-x', `${thBaseX}px`);
        try {
          dom.btnThemeSwitch.setPointerCapture(e.pointerId);
        } catch (_) {}
      });

      dom.btnThemeSwitch.addEventListener('pointermove', (e) => {
        if (!thDrag || (thPointerId !== null && e.pointerId !== thPointerId)) return;
        const delta = e.clientX - thStartX;
        thMoved = Math.max(thMoved, Math.abs(delta));
        thCurX = Math.max(0, Math.min(THEME_TRAVEL, thBaseX + delta));
        dom.btnThemeSwitch.style.setProperty('--theme-x', `${thCurX.toFixed(1)}px`);
      });

      const endThemeDrag = (e) => {
        if (!thDrag || (thPointerId !== null && e.pointerId !== thPointerId)) return;
        thDrag = false;
        thPointerId = null;
        dom.btnThemeSwitch.classList.remove('is-dragging');
        dom.btnThemeSwitch.style.removeProperty('--theme-x');
        try {
          if (
            dom.btnThemeSwitch.hasPointerCapture &&
            dom.btnThemeSwitch.hasPointerCapture(e.pointerId)
          ) {
            dom.btnThemeSwitch.releasePointerCapture(e.pointerId);
          }
        } catch (_) {}

        if (e.type === 'pointerup') {
          thSuppressClick = true;
          if (thMoved <= 8) {
            applyTheme(state.theme === 'dark' ? 'light' : 'dark');
          } else {
            applyTheme(thCurX >= THEME_TRAVEL * 0.5 ? 'dark' : 'light');
          }
        }
      };

      dom.btnThemeSwitch.addEventListener('pointerup', endThemeDrag);
      dom.btnThemeSwitch.addEventListener('pointercancel', endThemeDrag);
      dom.btnThemeSwitch.addEventListener('click', () => {
        if (thSuppressClick) {
          thSuppressClick = false;
          return;
        }
        applyTheme(state.theme === 'dark' ? 'light' : 'dark');
      });
    }
    if (dom.btnPortalThemeQuick) {
      dom.btnPortalThemeQuick.addEventListener('click', () =>
        applyTheme(state.theme === 'dark' ? 'light' : 'dark')
      );
    }

    // 2. Quality Tier Switchers (Button + True 1:1 Tactile Glass Slider)
    if (dom.btnCycleTierGate) dom.btnCycleTierGate.addEventListener('click', () => cycleQualityTier());
    if (dom.btnToggleQuality) dom.btnToggleQuality.addEventListener('click', () => cycleQualityTier());

    if (dom.gateQualitySlider) {
      let qDragging = false;
      let qPointerId = null;
      let qLastFrac = 0.92;

      const updateSliderVisualFromClientX = (clientX) => {
        const rect = dom.gateQualitySlider.getBoundingClientRect();
        const frac = clamp01((clientX - rect.left) / Math.max(1, rect.width));
        qLastFrac = frac;
        const pct = 8 + frac * 84;
        if (dom.gateQualityFill) dom.gateQualityFill.style.width = `${pct.toFixed(1)}%`;
        if (dom.gateQualityThumb) dom.gateQualityThumb.style.left = `${pct.toFixed(1)}%`;
        const previewTier = frac < 0.33 ? 'eco' : frac < 0.67 ? 'high' : 'ultra';
        if (dom.btnToggleQuality) dom.btnToggleQuality.textContent = previewTier.toUpperCase();
        return previewTier;
      };

      dom.gateQualitySlider.addEventListener('dragstart', (e) => e.preventDefault());
      dom.gateQualitySlider.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        qDragging = true;
        qPointerId = e.pointerId;
        dom.gateQualitySlider.classList.add('is-dragging');
        updateSliderVisualFromClientX(e.clientX);
        try {
          dom.gateQualitySlider.setPointerCapture(e.pointerId);
        } catch (_) {}
      });
      dom.gateQualitySlider.addEventListener('pointermove', (e) => {
        if (!qDragging || (qPointerId !== null && e.pointerId !== qPointerId)) return;
        updateSliderVisualFromClientX(e.clientX);
      });
      const stopQDrag = (e) => {
        if (!qDragging || (qPointerId !== null && e.pointerId !== qPointerId)) return;
        qDragging = false;
        qPointerId = null;
        dom.gateQualitySlider.classList.remove('is-dragging');
        try {
          if (
            dom.gateQualitySlider.hasPointerCapture &&
            dom.gateQualitySlider.hasPointerCapture(e.pointerId)
          ) {
            dom.gateQualitySlider.releasePointerCapture(e.pointerId);
          }
        } catch (_) {}
        const snappedTier = qLastFrac < 0.33 ? 'eco' : qLastFrac < 0.67 ? 'high' : 'ultra';
        if (snappedTier !== engine.getQualityTier()) {
          cycleQualityTier(snappedTier);
        } else {
          syncQualityUi();
        }
      };
      dom.gateQualitySlider.addEventListener('pointerup', stopQDrag);
      dom.gateQualitySlider.addEventListener('pointercancel', stopQDrag);
      dom.gateQualitySlider.addEventListener('keydown', (e) => {
        const order = ['eco', 'high', 'ultra'];
        const curIdx = order.indexOf(engine.getQualityTier());
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          e.preventDefault();
          cycleQualityTier(order[Math.min(2, curIdx + 1)]);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          e.preventDefault();
          cycleQualityTier(order[Math.max(0, curIdx - 1)]);
        }
      });
    }

    // 3. Hero Refractive "SLIDE / TAP TO GO" Optical Orb Slider (1:1 Mouse & Touch)
    if (dom.goHeroTrack && dom.btnGoOrb) {
      let orbDragging = false;
      let orbPointerId = null;
      let startX = 0;
      let maxDrag = 220;
      let moved = 0;
      let lastDx = 0;

      dom.goHeroTrack.setAttribute('draggable', 'false');
      dom.btnGoOrb.setAttribute('draggable', 'false');
      dom.goHeroTrack.addEventListener('dragstart', (e) => e.preventDefault());
      dom.btnGoOrb.addEventListener('dragstart', (e) => e.preventDefault());

      const onOrbDown = (e) => {
        if (!state.assetsLoaded) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        orbDragging = true;
        orbPointerId = e.pointerId;
        startX = e.clientX;
        moved = 0;
        lastDx = 0;
        maxDrag = Math.max(60, dom.goHeroTrack.clientWidth - dom.btnGoOrb.clientWidth + 12);
        dom.btnGoOrb.classList.remove('is-snapping');
        dom.btnGoOrb.classList.add('is-dragging');
        try {
          dom.goHeroTrack.setPointerCapture(e.pointerId);
        } catch (_) {}
      };

      const onOrbMove = (e) => {
        if (!orbDragging || (orbPointerId !== null && e.pointerId !== orbPointerId)) return;
        const dx = Math.max(0, Math.min(maxDrag, e.clientX - startX));
        lastDx = dx;
        moved = Math.max(moved, Math.abs(e.clientX - startX));
        dom.btnGoOrb.style.setProperty('--knob-x', `${dx.toFixed(1)}px`);
        dom.goHeroTrack.style.setProperty('--slide-pct', (0.10 + (dx / maxDrag) * 0.90).toFixed(3));
      };

      const onOrbUp = (e) => {
        if (!orbDragging || (orbPointerId !== null && e.pointerId !== orbPointerId)) return;
        orbDragging = false;
        orbPointerId = null;
        dom.btnGoOrb.classList.remove('is-dragging');
        dom.btnGoOrb.classList.add('is-snapping');
        try {
          if (
            dom.goHeroTrack.hasPointerCapture &&
            dom.goHeroTrack.hasPointerCapture(e.pointerId)
          ) {
            dom.goHeroTrack.releasePointerCapture(e.pointerId);
          }
        } catch (_) {}

        const dx = Math.max(0, Math.min(maxDrag, e.clientX - startX));
        const ratio = Math.max(dx, lastDx) / Math.max(1, maxDrag);

        if (e.type === 'pointerup' && (ratio >= 0.48 || moved < 10)) {
          dom.btnGoOrb.style.setProperty('--knob-x', `${maxDrag}px`);
          dom.goHeroTrack.style.setProperty('--slide-pct', '1');
          setTimeout(() => {
            dom.btnGoOrb.style.setProperty('--knob-x', '0px');
            dom.goHeroTrack.style.setProperty('--slide-pct', '0.10');
          }, 600);
          startExperienceFromGate();
        } else {
          dom.btnGoOrb.style.setProperty('--knob-x', '0px');
          dom.goHeroTrack.style.setProperty('--slide-pct', '0.10');
        }
      };

      dom.goHeroTrack.addEventListener('pointerdown', onOrbDown);
      dom.goHeroTrack.addEventListener('pointermove', onOrbMove);
      dom.goHeroTrack.addEventListener('pointerup', onOrbUp);
      dom.goHeroTrack.addEventListener('pointercancel', onOrbUp);
    }

    if (dom.btnGateQuickPlay) {
      dom.btnGateQuickPlay.addEventListener('click', () => startExperienceFromGate());
    }

    // 4. Audio & Subtitle Toggles (Gate + In-Cinema HUD)
    const toggleAudioState = () => {
      if (state.audioOn) {
        audio.stopAllAudio(false);
        state.audioOn = false;
      } else {
        audio.unlockAllAudioOnGesture();
        state.audioOn = true;
        if (state.phase !== 'pearl_gate') {
          audio.resumeMasterCinemaBgm();
        }
      }
      syncAudioUi();
    };
    if (dom.btnGateAudioWave) dom.btnGateAudioWave.addEventListener('click', toggleAudioState);
    if (dom.btnToggleAudio) dom.btnToggleAudio.addEventListener('click', toggleAudioState);

    const toggleSubtitlesState = () => {
      state.subtitlesOn = !state.subtitlesOn;
      syncSubtitleUi();
    };
    if (dom.btnGateSparkleCC) dom.btnGateSparkleCC.addEventListener('click', toggleSubtitlesState);
    if (dom.btnToggleSubtitles) dom.btnToggleSubtitles.addEventListener('click', toggleSubtitlesState);

    // 5. Fullscreen, Skip, Replay & Portals Gliding Rail Drag
    if (dom.btnToggleFullscreen) {
      dom.btnToggleFullscreen.addEventListener('click', () => {
        try {
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
          } else {
            document.exitFullscreen().catch(() => {});
          }
        } catch (_) {}
      });
    }

    if (dom.btnGateSkip) {
      dom.btnGateSkip.addEventListener('click', () => enterEndingPortalsPhase(true));
    }
    if (dom.btnSkipIntro) {
      dom.btnSkipIntro.addEventListener('click', () => enterEndingPortalsPhase(true));
    }
    if (dom.btnReplayCinema) {
      dom.btnReplayCinema.addEventListener('click', () => replayFullJourney());
    }
    if (dom.btnReplayFlight) {
      dom.btnReplayFlight.addEventListener('click', () => replayFullJourney());
    }

    if (dom.portalRailWrap) {
      let railDrag = false;
      let railPointerId = null;
      let railStartX = 0;
      let railMoved = 0;
      let railBaseIdx = 0;
      let railLiveIdx = 0;
      let railSlotW = 120;

      dom.portalRailWrap.addEventListener('dragstart', (e) => e.preventDefault());

      const highlightRailSlot = (slotIdx) => {
        if (!dom.portalIndexCol) return;
        const btns = dom.portalIndexCol.querySelectorAll('[data-portal-idx]');
        btns.forEach((b, idx) => b.classList.toggle('is-active', idx === slotIdx));
      };

      dom.portalRailWrap.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        railDrag = true;
        railPointerId = e.pointerId;
        railStartX = e.clientX;
        railMoved = 0;
        railBaseIdx = state.activePortalIndex;
        railLiveIdx = railBaseIdx;
        const rect = dom.portalRailWrap.getBoundingClientRect();
        railSlotW = Math.max(40, (rect.width - 8) / PORTALS.length);
        dom.portalRailWrap.classList.add('is-dragging');
        try {
          dom.portalRailWrap.setPointerCapture(e.pointerId);
        } catch (_) {}
      });

      dom.portalRailWrap.addEventListener('pointermove', (e) => {
        if (!railDrag || (railPointerId !== null && e.pointerId !== railPointerId)) return;
        const delta = e.clientX - railStartX;
        railMoved = Math.max(railMoved, Math.abs(delta));
        const maxRailX = railSlotW * (PORTALS.length - 1);
        const clampedX = Math.max(0, Math.min(maxRailX, railBaseIdx * railSlotW + delta));
        const offsetPx = clampedX - railBaseIdx * railSlotW;
        dom.portalRailWrap.style.setProperty('--rail-drag-x', `${offsetPx.toFixed(1)}px`);

        const nextLive = Math.max(
          0,
          Math.min(PORTALS.length - 1, Math.round(clampedX / railSlotW))
        );
        if (nextLive !== railLiveIdx) {
          railLiveIdx = nextLive;
          highlightRailSlot(railLiveIdx);
          diamondWorld.setPortalAccent(PORTALS[railLiveIdx]);
        }
      });

      const endRailDrag = (e) => {
        if (!railDrag || (railPointerId !== null && e.pointerId !== railPointerId)) return;
        railDrag = false;
        railPointerId = null;
        dom.portalRailWrap.classList.remove('is-dragging');
        dom.portalRailWrap.style.setProperty('--rail-drag-x', '0px');
        try {
          if (
            dom.portalRailWrap.hasPointerCapture &&
            dom.portalRailWrap.hasPointerCapture(e.pointerId)
          ) {
            dom.portalRailWrap.releasePointerCapture(e.pointerId);
          }
        } catch (_) {}

        if (e.type === 'pointerup') {
          railSuppressClickUntil = performance.now() + 260;
          if (railMoved <= 8) {
            const rect = dom.portalRailWrap.getBoundingClientRect();
            const relX = e.clientX - rect.left - 4;
            const tappedIdx = Math.max(
              0,
              Math.min(PORTALS.length - 1, Math.floor(relX / railSlotW))
            );
            selectPortal(tappedIdx);
          } else {
            selectPortal(railLiveIdx);
          }
        } else {
          selectPortal(railBaseIdx);
        }
      };

      dom.portalRailWrap.addEventListener('pointerup', endRailDrag);
      dom.portalRailWrap.addEventListener('pointercancel', endRailDrag);
    }

    // 6. Credits / CC-BY-4.0 Attribution Modal
    if (dom.btnOpenIpModal && dom.portalIpModal) {
      dom.btnOpenIpModal.addEventListener('click', () => {
        renderIpModalContent();
        dom.portalIpModal.classList.remove('hidden');
      });
      dom.portalIpModal.addEventListener('click', (e) => {
        if (e.target === dom.portalIpModal) {
          dom.portalIpModal.classList.add('hidden');
        }
      });
    }

    // 7. WebGPU Live Perf HUD Toggle (Click FPS badge or press 'P')
    const togglePerfHud = () => {
      state.perfHudVisible = !state.perfHudVisible;
      if (dom.gpuPerfHud) {
        dom.gpuPerfHud.classList.toggle('hidden', !state.perfHudVisible);
      }
    };
    if (dom.fpsReadout) dom.fpsReadout.addEventListener('click', togglePerfHud);
    if (dom.btnClosePerfHud) {
      dom.btnClosePerfHud.addEventListener('click', () => {
        state.perfHudVisible = false;
        if (dom.gpuPerfHud) dom.gpuPerfHud.classList.add('hidden');
      });
    }

    // 8. Pointer Parallax & Liquid Glass Specular Glare Tracking
    window.addEventListener(
      'pointermove',
      (e) => {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        state.mouseX = (e.clientX / w) * 2.0 - 1.0;
        state.mouseY = (e.clientY / h) * 2.0 - 1.0;

        const targetCard =
          state.phase === 'pearl_gate'
            ? dom.pearlGate && dom.pearlGate.querySelector('.lg-card')
            : state.phase === 'portals'
              ? dom.liquidCard2026
              : null;
        if (targetCard) {
          const r = targetCard.getBoundingClientRect();
          targetCard.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
          targetCard.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
        }
      },
      { passive: true }
    );

    // 9. Keyboard Shortcuts (M, C, F, P, Esc, Arrows)
    window.addEventListener('keydown', (e) => {
      const k = String(e.key || '').toLowerCase();
      if (k === 'p') togglePerfHud();
      else if (k === 'm') toggleAudioState();
      else if (k === 'c') toggleSubtitlesState();
      else if (k === 'f' && dom.btnToggleFullscreen) dom.btnToggleFullscreen.click();
      else if (k === 'escape' && dom.portalIpModal) dom.portalIpModal.classList.add('hidden');
      else if (state.phase === 'portals' && k === 'arrowright') {
        selectPortal(state.activePortalIndex + 1);
      } else if (state.phase === 'portals' && k === 'arrowleft') {
        selectPortal(state.activePortalIndex - 1);
      }
    });
  }

  bindRuntimeEvents();
  applyLanguage(state.lang);
  syncQualityUi();
  syncAudioUi();
  syncSubtitleUi();

  // --------------------------------------------------------------------------
  // 4H. 60 FPS ZERO-GC CINEMA RENDER LOOP
  // --------------------------------------------------------------------------
  let rafId = 0;
  let lastNowMs = performance.now();
  let totalSec = 0.0;
  let lastHudUpdateMs = 0;

  const renderOpts = {
    darkFactor: 0.0,
    auroraEnv: 0.0,
    warmGrade: 1.0,
    spaceMode: 0.0,
    aberration: 0.0,
    macroDof: 0.0,
    sunGlare: 0.0,
    timeSec: 0.0
  };

  function updateHudReadouts(nowMs, lensLabel, altLabel) {
    if (nowMs - lastHudUpdateMs < 240) return;
    lastHudUpdateMs = nowMs;

    const pStats = engine.getPerfStats();
    if (dom.fpsReadout) {
      dom.fpsReadout.textContent = `${pStats.fps || 60} FPS`;
    }
    if (dom.lensReadout && lensLabel) {
      dom.lensReadout.textContent = lensLabel;
    }
    if (dom.altReadout && altLabel) {
      dom.altReadout.textContent = altLabel;
    }

    if (state.perfHudVisible && dom.gpuPerfHudBody) {
      const caps = engine.getDeviceCapabilities();
      dom.gpuPerfHudBody.innerHTML = `
        <div>BACKEND : <span class="text-sky-300">${escapeHtml(engine.gpuBackendLabel)}</span> (${escapeHtml(engine.getQualityTier().toUpperCase())})</div>
        <div>FRAME   : <span class="text-emerald-300">${pStats.fps} FPS</span> • Avg ${pStats.avgMs.toFixed(1)}ms • p95 ${pStats.p95Ms.toFixed(1)}ms</div>
        <div>GEOM    : ${pStats.drawCalls} draws • ${pStats.triangles.toLocaleString()} tris</div>
        <div>DISPLAY : DPR ${caps.effectiveDpr.toFixed(2)} • MaxTex ${caps.maxTextureDimension2D}px</div>
        <div>PHASE   : ${escapeHtml(state.phase)} • ${escapeHtml(BUILD_TAG)}</div>
      `;
    }
  }

  function stepFrame(nowMs) {
    rafId = requestAnimationFrame(stepFrame);
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastNowMs) * 0.001));
    lastNowMs = nowMs;
    totalSec += dt;

    // Smooth interactive pointer parallax
    const mLerp = 1.0 - Math.exp(-dt * 4.5);
    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * mLerp;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * mLerp;

    const aspect = engine.getViewportAspect();
    everestWorld.syncResponsiveScale(aspect);
    diamondWorld.syncResponsiveScale(aspect);

    let lensLabel = 'IMAX 65mm';
    let altLabel = 'EVEREST 8.8 KM';

    if (state.phase === 'pearl_gate') {
      const idlePose = cameraDirector.updateIdleFrame(totalSec);
      everestWorld.updateOrbitalReveal({
        t: totalSec,
        cameraPos: idlePose.camPos,
        reveal01: 1.0
      });
      spaceWorld.updateIdle({
        dt,
        t: totalSec,
        cameraPos: idlePose.camPos,
        chargeProgress: state.bootPct / 100.0
      });
      aeroDrone.updateIdlePose({
        dt,
        t: totalSec,
        idlePose,
        chargeProgress: state.bootPct / 100.0,
        camPos: idlePose.camPos
      });
      diamondWorld.updateIdle();

      engine.updateActLighting({
        dronePos: idlePose.dronePos,
        sunsetStr: 0.72,
        auroraEnv: 0.0,
        spaceMode: 0.0,
        reentryHeat: 0.0,
        darkFactor: 0.0
      });

      renderOpts.darkFactor = 0.0;
      renderOpts.auroraEnv = 0.0;
      renderOpts.warmGrade = 0.85;
      renderOpts.spaceMode = 0.0;
      renderOpts.aberration = 0.0;
      renderOpts.macroDof = 0.0;
      renderOpts.sunGlare = 0.0;
    } else if (state.phase === 'paper_prologue') {
      state.prologueElapsed += dt;
      const dur = cameraMod.PAPER_PROLOGUE_DURATION;
      const u = clamp01(state.prologueElapsed / dur);
      if (state.prologueElapsed > dur) {
        state.prologueExtraSec += dt;
      }

      const prologueData = cameraDirector.updatePaperPrologueFrame(
        u,
        totalSec,
        state.prologueExtraSec,
        dt
      );
      everestWorld.updatePaperPrologue({
        dt,
        t: totalSec,
        prologueData,
        cameraPos: prologueData.camPos
      });
      spaceWorld.updateIdle({
        dt,
        t: totalSec,
        cameraPos: prologueData.camPos,
        chargeProgress: 0.35
      });
      aeroDrone.updateIdlePose({
        dt,
        t: totalSec,
        idlePose: null,
        chargeProgress: 0.0,
        camPos: prologueData.camPos
      });
      diamondWorld.updateIdle();

      if (state.audioOn) {
        audio.updatePrologueWindAudio(prologueData.blizzardIntensity, true);
      }

      // Show "1989" opening title credit cleanly in the first half of the prologue
      if (dom.openingCreditOverlay) {
        const showCredit = state.prologueElapsed >= 0.65 && state.prologueElapsed <= 5.4;
        dom.openingCreditOverlay.classList.toggle('show', showCredit);
      }
      if (dom.whiteoutOverlay) {
        dom.whiteoutOverlay.style.opacity = String(
          clamp01(prologueData.stormWhiteout + smoother01((state.prologueExtraSec - 0.2) / 1.2) * 0.55)
        );
      }

      engine.updateActLighting({
        dronePos: prologueData.paperPos,
        sunsetStr: 0.80,
        auroraEnv: 0.0,
        spaceMode: 0.0,
        reentryHeat: 0.0,
        darkFactor: 0.0
      });

      renderOpts.darkFactor = 0.0;
      renderOpts.auroraEnv = 0.0;
      renderOpts.warmGrade = 0.90;
      renderOpts.spaceMode = 0.0;
      renderOpts.aberration = prologueData.blizzardIntensity * 0.08;
      renderOpts.macroDof = 0.0;
      renderOpts.sunGlare = 0.0;

      lensLabel = 'PROLOGUE • 1989';
      altLabel = 'EVEREST 8.8 KM';

      // Wait briefly if 1989 voice line is still finishing (max 2.5s grace), then cut smoothly into Orbital Launch
      const voiceDone = !state.audioOn || !audio.isPrologueVoicePlaying();
      if (state.prologueElapsed >= dur && (voiceDone || state.prologueExtraSec >= 2.5)) {
        enterOrbitalLaunchPhase();
      }
    } else if (state.phase === 'orbital_launch') {
      state.takeoffElapsed += dt;
      const dur = cameraMod.ORBITAL_TAKEOFF_DURATION;
      const u = clamp01(state.takeoffElapsed / dur);

      const takeoffData = cameraDirector.updateTakeoffFrame(u, totalSec, dt);

      // Dissolve storm whiteout softly as camera sweeps over the sunlit Ground Complex
      if (dom.whiteoutOverlay) {
        const wOut = 1.0 - smoother01(state.takeoffElapsed / 1.25);
        dom.whiteoutOverlay.style.opacity = String(clamp01(wOut * 0.45));
      }
      if (dom.sceneFadeVeil) {
        dom.sceneFadeVeil.style.opacity = '0';
      }

      // Open IMAX bars smoothly once entering orbital space
      document.body.classList.toggle('imax-open', takeoffData.cameraSpaceMode > 0.65);

      // Start the 3-Act 2027 Keynote Narration as we reach Space Data Center orbit
      if (!state.unifiedVoiceTriggered && u >= 0.365) {
        state.unifiedVoiceTriggered = true;
        if (state.audioOn) {
          audio.startOrbital2027AndLegacyNarration();
        }
      }

      everestWorld.updateOrbitalReveal({
        t: totalSec,
        cameraPos: engine.camera.position,
        reveal01: takeoffData.everestReveal
      });
      spaceWorld.updateLaunch({
        dt,
        t: totalSec,
        cameraPos: engine.camera.position,
        cloudBreach: takeoffData.cloudBreach,
        sonicShock: takeoffData.sonicShock,
        spaceFade: takeoffData.spaceFade,
        fiberPower: takeoffData.fiberPower,
        aoPatPower: takeoffData.aoPatPower,
        beaconPower: takeoffData.beaconPower,
        uplinkPower: takeoffData.uplinkPower,
        oislPower: takeoffData.oislPower,
        returnBeamPower: takeoffData.returnBeamPower
      });
      aeroDrone.updateTakeoffPose({
        dt,
        t: totalSec,
        takeoffData,
        camPos: engine.camera.position
      });
      diamondWorld.updateIdle();

      if (state.audioOn) {
        audio.updateOrbitalLaunchAudio(takeoffData);
        // Subtle vacuum low-pass hush right during the 3.6s Zero-G Breath Stillness before Ignition
        const vacHold =
          takeoffData.takeoffStage === 'orbital_breath_hold'
            ? 0.68
            : takeoffData.cameraSpaceMode * 0.22;
        audio.setVacuumSilenceFactor(vacHold);
      }

      engine.updateActLighting({
        dronePos: takeoffData.dronePos,
        sunsetStr: 0.72 * (1.0 - takeoffData.cameraSpaceMode),
        auroraEnv: 0.0,
        spaceMode: takeoffData.cameraSpaceMode,
        reentryHeat: takeoffData.reentryHeat,
        darkFactor: 0.0
      });

      const sunGlare = spaceWorld.getSunGlare();
      renderOpts.darkFactor = 0.0;
      renderOpts.auroraEnv = 0.0;
      renderOpts.warmGrade = 1.0 - takeoffData.cameraSpaceMode;
      renderOpts.spaceMode = takeoffData.cameraSpaceMode;
      renderOpts.aberration = Math.max(takeoffData.sonicShock * 0.28, takeoffData.returnBeamPower * 0.22);
      renderOpts.macroDof = 0.0;
      renderOpts.sunGlare = sunGlare;

      const stageLabelMap = {
        fiber_backbone: 'GROUND COMPLEX • OGS',
        adaptive_optics_pat: 'ADAPTIVE OPTICS • PAT',
        fso_uplink_ascent: '1,550 NM FSO UPLINK',
        oisl_datacenter: 'SPACE DATA CENTER • OISL',
        orbital_breath_hold: 'ORBITAL ZERO-G HOLD',
        volumetric_return_plunge: '1,550 NM LASER IGNITION',
        exosphere_entry: 'EXOSPHERE ENTRY'
      };
      lensLabel = stageLabelMap[takeoffData.takeoffStage] || 'LEO ORBIT';
      const altKm = Math.round(8.8 + takeoffData.cameraSpaceMode * 549.2);
      altLabel = altKm > 80 ? `LEO ${altKm} KM` : `ALT ${altKm} KM`;

      if (u >= 1.0) {
        enterAtmosphericCinemaPhase(totalSec);
      }
    } else if (state.phase === 'cinema' || state.phase === 'portals') {
      if (state.phase === 'cinema') {
        state.cinemaElapsed += dt;
        if (state.autoFly) {
          state.targetProgress = clamp01(state.cinemaElapsed / state.cinemaDurationSec);
        }
        const pLerp = 1.0 - Math.exp(-dt * 4.2);
        state.midProgress += (state.targetProgress - state.midProgress) * pLerp;
        state.progress += (state.midProgress - state.progress) * pLerp;
      }

      const p = state.phase === 'portals' ? 1.0 : clamp01(state.progress);
      const cinData = cameraDirector.updateCinemaFrame({
        dt,
        t: totalSec,
        p,
        onHeartImpact: () => {
          if (state.audioOn) audio.playHeartImpactSfx();
        }
      });

      const darkFactor = smoother01((p - 0.65) / 0.14);
      const auroraIn = smoother01((p - 0.68) / 0.12);
      const auroraEnv = Math.max(cinData.thermoAurora, auroraIn * 0.72);
      const carryEase = smoother01((p - 0.805) / 0.175);
      const safeDiamondZ = cameraDirector.getSafeDiamondZ(carryEase);

      spaceWorld.updateCinema();
      everestWorld.updateCinema({
        t: totalSec,
        p,
        cameraPos: cinData.camPos,
        dronePos: cinData.droneWorldPos,
        sunsetStr: 0.0,
        cobaltStr: cinData.stratoOzone,
        auroraEnv,
        darkFactor,
        thermoAurora: cinData.thermoAurora,
        mesospherePlasma: cinData.mesospherePlasma,
        stratoOzone: cinData.stratoOzone,
        tropoCloud: cinData.tropoCloud,
        tropoCloudBreach: cinData.tropoCloudBreach,
        tropoCloudShock: cinData.tropoCloudShock
      });

      aeroDrone.updateCinemaPose({
        dt,
        t: totalSec,
        p,
        activeShot: cinData.activeShot,
        showFlyingDrone: cinData.showFlyingDrone,
        droneVisibleFactor: cinData.droneVisibleFactor,
        droneWorldPos: cinData.droneWorldPos,
        droneLookTarget: cinData.droneLookTarget,
        droneScaleTarget: cinData.droneScaleTarget,
        camPos: cinData.camPos,
        scrollVel: 0.03,
        auroraEnv,
        snowWindIntensity: cinData.snowWindIntensity,
        thermoAurora: cinData.thermoAurora,
        mesospherePlasma: cinData.mesospherePlasma,
        stratoOzone: cinData.stratoOzone,
        tropoCloud: cinData.tropoCloud
      });

      diamondWorld.updateCinema({
        t: totalSec,
        p,
        auroraIn,
        auroraEnv,
        darkFactor,
        impactPulse: state.impactPulse,
        impactShock: state.impactShock,
        smoothMouseX: state.smoothMouseX,
        smoothMouseY: state.smoothMouseY,
        safeDiamondZ,
        aspect
      });

      if (dom.cutFlashOverlay) {
        dom.cutFlashOverlay.style.opacity = String(clamp01(state.cutFlash));
      }

      if (state.audioOn) {
        audio.setVacuumSilenceFactor(0.0);
        audio.updateDroneFlightAudio(p, 0.03, state.phase === 'cinema' && p < 0.72, 0.0, cinData.snowWindIntensity);
      }

      engine.updateActLighting({
        dronePos: cinData.droneWorldPos,
        sunsetStr: 0.0,
        auroraEnv,
        spaceMode: clamp01(1.0 - p * 1.45),
        reentryHeat: cinData.mesospherePlasma,
        darkFactor
      });

      renderOpts.darkFactor = darkFactor;
      renderOpts.auroraEnv = auroraEnv;
      renderOpts.warmGrade = 0.0;
      renderOpts.spaceMode = clamp01(1.0 - p * 1.5);
      renderOpts.aberration = Math.max(cinData.mesospherePlasma * 0.28, state.impactPulse * 0.35);
      renderOpts.macroDof = smoother01((p - 0.72) / 0.14) * 0.65;
      renderOpts.sunGlare = 0.0;

      if (p < cameraMod.IMPACT_PROGRESS_P && cinData.atmoLayer) {
        lensLabel = cinData.atmoLayer.nameEn;
        altLabel = `${Math.max(1, Math.round(cinData.atmoAltKm))} KM`;
      } else {
        lensLabel = 'ORGAN CLOUD 2.0 • PORTALS';
        altLabel = 'SANCTUARY';
      }

      if (state.phase === 'cinema' && p >= 0.992) {
        enterEndingPortalsPhase(false);
      }
    }

    renderOpts.timeSec = totalSec;
    engine.renderFrame(renderOpts);
    updateSyncedSubtitles();
    updateHudReadouts(nowMs, lensLabel, altLabel);
  }

  // Start live studio backdrop rendering behind Pearl Gate immediately
  rafId = requestAnimationFrame(stepFrame);

  // --------------------------------------------------------------------------
  // 4I. AAA PRE-LOAD LOCK (ASSETS + EVEREST DEM + WGSL PIPELINE PRECOMPILE)
  // --------------------------------------------------------------------------
  try {
    setBootProgress(
      54,
      'กำลังโหลดดาวโลก 8K, กองดาวเทียม NASA และภูเขาเอเวอเรสต์จริง...',
      'Loading 8K Earth, NASA Fleet & Real Everest DEM...'
    );

    // Wait for all GLBs + Everest DEM with a safe 12-second ceiling so slow networks never trap the user
    await Promise.race([
      Promise.allSettled([
        spaceWorld.waitForReady ? spaceWorld.waitForReady() : Promise.resolve(),
        everestWorld.waitForReady ? everestWorld.waitForReady() : Promise.resolve()
      ]),
      new Promise((resolve) => setTimeout(resolve, 12000))
    ]);

    setBootProgress(
      84,
      'กำลังพรีคอมไพล์เชดเดอร์ WebGPU TSL เพื่อเฟรมเรตลื่น 60 FPS...',
      'Pre-compiling WebGPU TSL shaders for locked 60 FPS...'
    );

    await engine.precompileSceneAsync();
    // Pre-buffer the 1989 opening voice BEFORE unlocking GO so narration plays at 0.00s
    // in exact sync with the paper airplane launch (capped at 4.5s so slow networks never stall)
    await Promise.race([
      audio.prewarmPrologueVoice(),
      new Promise((resolve) => setTimeout(resolve, 4500))
    ]);
    audio.prewarmWelcomeVoice();
  } catch (warmErr) {
    console.warn('[main] Pre-load warmup notice:', warmErr);
  }

  // Unlock Hero "SLIDE / TAP TO GO" Refractive Optical Orb!
  state.assetsLoaded = true;
  state.bootPct = 100;
  if (dom.btnGoOrb) {
    dom.btnGoOrb.disabled = false;
    dom.btnGoOrb.style.setProperty('--knob-x', '0px');
  }
  if (dom.goHeroTrack) {
    dom.goHeroTrack.style.setProperty('--slide-pct', '0.10');
  }
  if (dom.gateProgressPct) dom.gateProgressPct.textContent = 'GO';
  if (dom.gateOrbSub) dom.gateOrbSub.textContent = 'READY';
  applyLanguage(state.lang);

  // Seamless round-trip: returning from conference.html / website.html via ?view=cards
  // jumps straight to the Diamond Heart & 3 Portal Cards screen!
  if (openCardsOnLoad) {
    enterEndingPortalsPhase(true);
  }

  // Clean up on page unload
  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(rafId);
    wakeLock.release();
    try {
      audio.dispose();
      spaceWorld.dispose();
      everestWorld.dispose();
      diamondWorld.dispose();
      aeroDrone.dispose();
      engine.dispose();
    } catch (_) {}
  });
}

// Execute bootstrap safely
bootOrganCloudEngine().catch((fatalErr) => {
  console.error('[ORGAN CLOUD 2.0 | fatal]', fatalErr);
  if (typeof window.__COERJ_REPORT_BOOT_ERR === 'function') {
    window.__COERJ_REPORT_BOOT_ERR(
      `[${BUILD_TAG} | boot] ${(fatalErr && fatalErr.message) || String(fatalErr)}`
    );
  }
});
