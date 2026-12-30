/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : ORGAN CLOUD 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Master Entrypoint & Cinema Director — 100% Full)
 * Build   : BUILD 20:30 (?v=20261230-0830 — Complete Standalone Full File
 *           with Screen Wake Lock, AAA Pre-Load Lock, Tactile Liquid Glass UI,
 *           Cloudflare KV Visitor Counter, Zero-Drift Subtitles & WebGPU HUD)
 * ============================================================================
 */

// 1. Immediately disarm index.html pre-boot watchdog as soon as main.js executes
if (typeof window !== 'undefined') {
  window.__COERJ_MAIN_BOOTED = true;
}

const BUILD_TAG = 'BUILD 20:30';
const _urlModuleBust = (() => {
  try {
    const sp = new URLSearchParams(window.location.search || '');
    const cb = sp.get('_cb') || sp.get('v') || '';
    return cb ? `&cb=${encodeURIComponent(cb)}` : '';
  } catch (_) {
    return '';
  }
})();
const MODULE_CACHE_VER = `?v=20261230-0830${_urlModuleBust}`;

// ============================================================================
// 2. BILINGUAL SUBTITLES, PORTAL CATALOG & CC-BY-4.0 CREDITS DATA
// ============================================================================
const PROLOGUE_SUBTITLES = {
  th: [
    {
      from: 0.0,
      to: 0.45,
      text: 'หลายปีมาแล้ว ตั้งแต่ปี 1989'
    },
    {
      from: 0.45,
      to: 1.0,
      text: 'เมื่อโรงพยาบาลราชวิถี สามารถผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันเป็นแห่งแรกของประเทศไทย'
    }
  ],
  en: [
    {
      from: 0.0,
      to: 0.42,
      text: 'Many years ago, since 1989,'
    },
    {
      from: 0.42,
      to: 1.0,
      text: 'when Rajavithi Hospital achieved Thailand’s first simultaneous heart and lung transplantation.'
    }
  ]
};

const UNIFIED_SUBTITLES = {
  th: [
    {
      from: 0.0,
      to: 0.14,
      text: 'และในวันนี้ ปี 2027 สืบสานความเป็นที่หนึ่ง แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์'
    },
    {
      from: 0.14,
      to: 0.31,
      text: 'ขอต้อนรับทุกท่านเข้าสู่ Organ Cloud 2.0 ศูนย์รวมความรู้ด้านการรับบริจาคอวัยวะ และการปลูกถ่ายอวัยวะ ที่ผสานเทคโนโลยีดิจิทัลให้เข้าถึงได้ทุกที่ทุกเวลา'
    },
    {
      from: 0.31,
      to: 0.47,
      text: 'สำรวจกายวิภาค 3 มิติ ครบทั้ง 8 อวัยวะ เรียนรู้ความสำคัญของการบริจาคอวัยวะ'
    },
    {
      from: 0.47,
      to: 0.67,
      text: 'พร้อมระบบ e-Learning ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริง ในห้องปฏิบัติการ AI Skill Lab รวมถึงติดตามกำหนดการประชุมวิชาการ และโครงการอบรมที่จัดต่อเนื่องทุกปี'
    },
    {
      from: 0.67,
      to: 0.84,
      text: 'เพราะการบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึง 8 ชีวิต'
    },
    {
      from: 0.84,
      to: 1.0,
      text: 'ท่านเลือกเข้าสู่ประสบการณ์แต่ละส่วน ทั้งเว็บไซต์หลัก ห้องปฏิบัติการ AI Skill Lab และกำหนดการประชุมวิชาการ ได้ที่หน้าจอนี้เลยค่ะ ขอบคุณค่ะ'
    }
  ],
  en: [
    {
      from: 0.0,
      to: 0.15,
      text: 'And today, in 2027, continuing our legacy as Thailand’s first, a light of knowledge connects us all—by the Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services.'
    },
    {
      from: 0.15,
      to: 0.31,
      text: 'Welcome to Organ Cloud 2.0, your central hub for organ donation and organ transplantation knowledge, uniting digital technology for access anytime, anywhere.'
    },
    {
      from: 0.31,
      to: 0.47,
      text: 'Explore three-dimensional anatomy across all eight vital organs and learn the true significance of organ donation.'
    },
    {
      from: 0.47,
      to: 0.67,
      text: 'Advance through our e-Learning system to practice communication skills and real-world simulations in the AI Skill Lab, and follow our annual academic conferences and ongoing training programs.'
    },
    {
      from: 0.67,
      to: 0.84,
      text: 'Because organ donation is one of the greatest acts of generosity—one donor can give a new breath of life to up to eight people.'
    },
    {
      from: 0.84,
      to: 1.0,
      text: 'You can explore each experience—our Main Website, the AI Skill Lab, and the Academic Program—right here on this screen. Thank you.'
    }
  ]
};

const DEFAULT_PORTALS = [
  {
    id: 'website',
    code: '01',
    shortLabelTh: 'Website',
    shortLabelEn: 'Website',
    badgeTh: '01 • PUBLIC OBSERVATORY',
    badgeEn: '01 • PUBLIC OBSERVATORY',
    titleTh: 'Website หลัก',
    titleEn: 'Main Website',
    descTh:
      'ศูนย์รวมความรู้ด้านการรับบริจาคและการปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี พร้อมสำรวจกายวิภาค 3 มิติ ครบทั้ง 8 อวัยวะสำคัญ',
    descEn:
      'Rajavithi Hospital Organ Donation & Transplantation Knowledge Hub featuring interactive 3D Eight-Organ Anatomy.',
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
    id: 'ai-skill-lab',
    code: '02',
    shortLabelTh: 'AI Skill Lab',
    shortLabelEn: 'AI Skill Lab',
    badgeTh: '02 • E-LEARNING ACADEMY',
    badgeEn: '02 • E-LEARNING ACADEMY',
    titleTh: 'AI Skill Lab',
    titleEn: 'AI Skill Lab',
    descTh:
      'ระบบ e-Learning อัจฉริยะ ฝึกฝนทักษะการสื่อสาร การให้คำปรึกษาครอบครัวผู้บริจาค และจำลองสถานการณ์จริงทางคลินิกด้วย AI',
    descEn:
      'Interactive AI e-Learning Academy for clinical communication, family counseling, and real-world medical simulations.',
    chipsTh: ['จำลองสถานการณ์คลินิก AI', 'ฝึกทักษะการสื่อสาร', 'เรียนรู้ได้ทุกที่ 24 ชม.'],
    chipsEn: ['AI Clinical Simulation', 'Communication Coaching', '24/7 e-Learning'],
    ctaTh: 'เปิดห้องปฏิบัติการ AI Skill Lab',
    ctaEn: 'Launch AI Skill Lab',
    href: './ai-skill-lab.html',
    accentColor: '#2dd4bf',
    accentHex: 0x2dd4bf,
    ringHex: 0x38bdf8
  },
  {
    id: 'program',
    code: '03',
    shortLabelTh: 'Program',
    shortLabelEn: 'Program',
    badgeTh: '03 • ACADEMIC CONFERENCE',
    badgeEn: '03 • ACADEMIC CONFERENCE',
    titleTh: 'Program ประชุมวิชาการ',
    titleEn: 'Academic Program',
    descTh:
      'ติดตามกำหนดการประชุมวิชาการระดับชาติ สัมมนาทางการแพทย์ และโครงการอบรมต่อเนื่องด้านการปลูกถ่ายอวัยวะประจำปี 2027',
    descEn:
      'Follow our 2027 national academic conferences, clinical symposia, and continuing organ transplantation training programs.',
    chipsTh: ['กำหนดการประชุมปี 2027', 'โครงการอบรมต่อเนื่อง', 'เครือข่ายสหสาขาวิชาชีพ'],
    chipsEn: ['2027 Conference Schedule', 'Continuing Training', 'Multidisciplinary Network'],
    ctaTh: 'ดูกำหนดการ Program',
    ctaEn: 'View Academic Program',
    href: './program.html',
    accentColor: '#fbbf24',
    accentHex: 0xfbbf24,
    ringHex: 0x38bdf8
  }
];

// ============================================================================
// 3. UTILITY HELPERS & SCREEN WAKE LOCK CONTROLLER (LIKE YOUTUBE ON MOBILE)
// ============================================================================
function escapeHtml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clampVal(v, lo, hi) {
  return Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : lo));
}

function buildPortalHref(baseHref, lang) {
  const clean = String(baseHref || './website.html').trim() || './website.html';
  if (/^https?:\/\//i.test(clean)) return clean;
  try {
    const u = new URL(clean, window.location.href);
    u.searchParams.set('lang', lang === 'en' ? 'en' : 'th');
    return u.toString();
  } catch (_) {
    return `${clean}${clean.includes('?') ? '&' : '?'}lang=${lang === 'en' ? 'en' : 'th'}`;
  }
}

function createScreenWakeLockManager() {
  let wakeLockSentinel = null;
  let shouldKeepAwake = false;

  async function requestLock() {
    shouldKeepAwake = true;
    if (
      typeof navigator === 'undefined' ||
      !navigator.wakeLock ||
      typeof navigator.wakeLock.request !== 'function'
    ) {
      return false;
    }
    if (document.visibilityState !== 'visible') return false;
    if (wakeLockSentinel && !wakeLockSentinel.released) return true;

    try {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => {
        wakeLockSentinel = null;
      });
      return true;
    } catch (_) {
      wakeLockSentinel = null;
      return false;
    }
  }

  async function releaseLock() {
    shouldKeepAwake = false;
    const s = wakeLockSentinel;
    wakeLockSentinel = null;
    if (!s) return;
    try {
      await s.release();
    } catch (_) {}
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (shouldKeepAwake) requestLock();
    } else if (wakeLockSentinel) {
      const s = wakeLockSentinel;
      wakeLockSentinel = null;
      try {
        s.release().catch(() => {});
      } catch (_) {}
    }
  });

  window.addEventListener('pagehide', () => {
    releaseLock();
  });

  return {
    acquire: requestLock,
    release: releaseLock,
    isActive: () => Boolean(wakeLockSentinel && !wakeLockSentinel.released)
  };
}

// ============================================================================
// 4. PERSISTENT CLOUDFLARE KV VISITOR COUNTER
// ============================================================================
async function hydrateVisitorCounter(countEl) {
  if (!countEl) return;
  const apiBase =
    (typeof window !== 'undefined' && window.__COERJ_VISITOR_API) || '';
  if (!apiBase) {
    countEl.textContent = '1,295';
    return;
  }

  try {
    let alreadyHit = false;
    try {
      alreadyHit = sessionStorage.getItem('organ_cloud_v2_visited') === '1';
    } catch (_) {}

    const action = alreadyHit ? 'get' : 'hit';
    const url = `${apiBase.replace(/\/+$/, '')}/?action=${action}&_t=${Date.now()}`;
    const res = await fetch(url, { method: 'GET', cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && data.ok && Number.isFinite(Number(data.count))) {
      countEl.textContent = Number(data.count).toLocaleString('en-US');
      if (!alreadyHit) {
        try {
          sessionStorage.setItem('organ_cloud_v2_visited', '1');
        } catch (_) {}
      }
      return;
    }
  } catch (err) {
    console.warn('[main] Visitor counter notice:', err);
  }
  if (!countEl.textContent || countEl.textContent === '...') {
    countEl.textContent = '—';
  }
}

// ============================================================================
// 5. MAIN ASYNC BOOTSTRAP & CINEMA ORCHESTRATOR
// ============================================================================
async function bootOrganCloudEngine() {
  const reportBootErr = (stage, err) => {
    const msg = `[${BUILD_TAG} | ${stage}] ${(err && err.message) || String(err)}`;
    console.error(msg, err);
    if (typeof window.__COERJ_REPORT_BOOT_ERR === 'function') {
      window.__COERJ_REPORT_BOOT_ERR(msg);
    }
  };

  // Cache all DOM references once (zero DOM query inside 60 FPS loop!)
  const dom = {
    stageHost: document.getElementById('stageHost'),
    dayScrim: document.getElementById('dayScrim'),
    whiteoutOverlay: document.getElementById('whiteoutOverlay'),
    cutFlashOverlay: document.getElementById('cutFlashOverlay'),
    sceneFadeVeil: document.getElementById('sceneFadeVeil'),
    openingCreditOverlay: document.getElementById('openingCreditOverlay'),
    creditSup: document.getElementById('creditSup'),
    creditYear: document.getElementById('creditYear'),

    // Pearl Gate
    pearlGate: document.getElementById('pearlGate'),
    btnLangTh: document.getElementById('btnLangTh'),
    btnLangEn: document.getElementById('btnLangEn'),
    btnThemeSwitch: document.getElementById('btnThemeSwitch'),
    themeIconSun: document.getElementById('themeIconSun'),
    themeIconMoon: document.getElementById('themeIconMoon'),
    gateGpuDot: document.getElementById('gateGpuDot'),
    gateGpuPill: document.getElementById('gateGpuPill'),
    btnCycleTierGate: document.getElementById('btnCycleTierGate'),
    gateSubtitle: document.getElementById('gateSubtitle'),
    goHeroTrack: document.getElementById('goHeroTrack'),
    goTrackMainText: document.getElementById('goTrackMainText'),
    goTrackSubText: document.getElementById('goTrackSubText'),
    btnGoOrb: document.getElementById('btnGoOrb'),
    gateProgressPct: document.getElementById('gateProgressPct'),
    gateOrbSub: document.getElementById('gateOrbSub'),
    gateStatusText: document.getElementById('gateStatusText'),
    gateQualitySlider: document.getElementById('gateQualitySlider'),
    gateQualityFill: document.getElementById('gateQualityFill'),
    gateQualityThumb: document.getElementById('gateQualityThumb'),
    btnGateQuickPlay: document.getElementById('btnGateQuickPlay'),
    btnGateSparkleCC: document.getElementById('btnGateSparkleCC'),
    gateCcLabel: document.getElementById('gateCcLabel'),
    btnGateAudioWave: document.getElementById('btnGateAudioWave'),
    gateWaveBars: document.getElementById('gateWaveBars'),
    gateAudioWaveLabel: document.getElementById('gateAudioWaveLabel'),
    gateAudioHint: document.getElementById('gateAudioHint'),
    gateVisitorWrap: document.getElementById('gateVisitorWrap'),
    gateVisitorCount: document.getElementById('gateVisitorCount'),
    btnGateSkip: document.getElementById('btnGateSkip'),

    // In-Cinema HUD & Subtitles
    cinemaHud: document.getElementById('cinemaHud'),
    fpsReadout: document.getElementById('fpsReadout'),
    lensReadout: document.getElementById('lensReadout'),
    altReadout: document.getElementById('altReadout'),
    btnToggleAudio: document.getElementById('btnToggleAudio'),
    btnToggleSubtitles: document.getElementById('btnToggleSubtitles'),
    btnToggleQuality: document.getElementById('btnToggleQuality'),
    btnToggleFullscreen: document.getElementById('btnToggleFullscreen'),
    btnReplayCinema: document.getElementById('btnReplayCinema'),
    btnSkipIntro: document.getElementById('btnSkipIntro'),
    skipIntroLabel: document.getElementById('skipIntroLabel'),
    cinemaSubtitleBar: document.getElementById('cinemaSubtitleBar'),

    // Ending Portals & Credits Modal
    portalsOverlay: document.getElementById('portalsOverlay'),
    portalRailWrap: document.getElementById('portalRailWrap'),
    portalIndexCol: document.getElementById('portalIndexCol'),
    liquidCard2026: document.getElementById('liquidCard2026'),
    liquidCardBody: document.getElementById('liquidCardBody'),
    portalFooterShort: document.getElementById('portalFooterShort'),
    btnPortalThemeQuick: document.getElementById('btnPortalThemeQuick'),
    btnReplayFlight: document.getElementById('btnReplayFlight'),
    btnOpenIpModal: document.getElementById('btnOpenIpModal'),
    portalIpModal: document.getElementById('portalIpModal'),

    // Performance HUD & Toast
    gpuPerfHud: document.getElementById('gpuPerfHud'),
    btnClosePerfHud: document.getElementById('btnClosePerfHud'),
    gpuPerfHudBody: document.getElementById('gpuPerfHudBody'),
    toastBox: document.getElementById('toastBox')
  };

  // Detect initial language & theme preferences
  let initialLang = 'th';
  try {
    const qsLang = new URLSearchParams(window.location.search || '').get('lang');
    if (qsLang === 'en' || qsLang === 'th') {
      initialLang = qsLang;
    } else {
      const savedLang = localStorage.getItem('organ_cloud_lang');
      if (savedLang === 'en' || savedLang === 'th') initialLang = savedLang;
    }
  } catch (_) {}

  let initialTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  try {
    const savedTheme = localStorage.getItem('organ_cloud_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') initialTheme = savedTheme;
  } catch (_) {}

  // Authoritative Shared Runtime State
  const state = {
    phase: 'pearl_gate', // 'pearl_gate' | 'paper_prologue' | 'orbital_takeoff' | 'cinema_descent' | 'portals'
    lang: initialLang,
    theme: initialTheme,
    qualityTier: 'ultra',
    ultra: true,
    userOverrodeQuality: false,
    deviceTierInfo: null,
    assetsReady: false,

    audioOn: true,
    bgmActive: false,
    voicePlaying: false,
    subtitlesOn: true,

    // Cinema Director Progress State
    progress: 0.0,
    midProgress: 0.0,
    targetProgress: 0.0,
    autoFly: true,
    cinemaElapsed: 0.0,
    prologueElapsed: 0.0,
    takeoffElapsed: 0.0,
    unifiedVoiceTriggered: false,

    activeShot: 'idle',
    lastShot: 'idle',
    fpvBlend: 0.0,
    camMode: 'auto',
    impactTriggered: false,
    impactPulse: 0.0,
    impactShock: 0.0,
    cutFlash: 0.0,

    // Normalized Pointer Parallax
    mouseX: 0.0,
    mouseY: 0.0,
    smoothMouseX: 0.0,
    smoothMouseY: 0.0,

    // Active Portal Tab (0: Website, 1: AI Skill Lab, 2: Program)
    activePortalIdx: 0,
    perfHudOpen: false
  };

  const wakeLock = createScreenWakeLockManager();

  // Toast helper (ZERO alert() / confirm())
  let toastTimer = 0;
  function showToast(msg, durationMs = 2400) {
    if (!dom.toastBox) return;
    dom.toastBox.textContent = String(msg || '');
    dom.toastBox.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (dom.toastBox) dom.toastBox.classList.remove('show');
    }, durationMs);
  }

  // Gate progress updater
  function setGateLoadProgress(pct, statusTh, statusEn) {
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    if (dom.gateProgressPct) {
      dom.gateProgressPct.textContent = p >= 100 && state.assetsReady ? 'GO' : `${p}%`;
    }
    if (dom.gateOrbSub) {
      dom.gateOrbSub.textContent =
        p >= 100 && state.assetsReady ? (state.lang === 'en' ? 'START →' : 'เริ่ม →') : 'LOADING';
    }
    if (dom.gateStatusText) {
      dom.gateStatusText.textContent = state.lang === 'en' ? statusEn || statusTh : statusTh;
    }
    if (dom.goHeroTrack && !state.assetsReady) {
      dom.goHeroTrack.style.setProperty('--slide-pct', (0.08 + (p / 100) * 0.92).toFixed(3));
    }
  }

  function applyTheme(nextTheme, persist = true) {
    const t = nextTheme === 'dark' ? 'dark' : 'light';
    state.theme = t;
    document.documentElement.setAttribute('data-theme', t);
    const isDark = t === 'dark';
    if (dom.themeIconSun) dom.themeIconSun.classList.toggle('hidden', isDark);
    if (dom.themeIconMoon) dom.themeIconMoon.classList.toggle('hidden', !isDark);
    if (dom.btnPortalThemeQuick) {
      dom.btnPortalThemeQuick.textContent =
        state.lang === 'en'
          ? isDark
            ? '☀ Light Mode'
            : '☾ Dark Mode'
          : isDark
            ? '☀ โหมดสว่าง'
            : '☾ โหมดมืด';
    }
    if (persist) {
      try {
        localStorage.setItem('organ_cloud_theme', t);
      } catch (_) {}
    }
  }

  // Apply initial theme & start visitor counter immediately
  applyTheme(state.theme, false);
  hydrateVisitorCounter(dom.gateVisitorCount);
  setGateLoadProgress(6, 'กำลังโหลดโมดูลเอนจิน 3 มิติ WebGPU...', 'Loading WebGPU 3D modules...');

  // --------------------------------------------------------------------------
  // 5A. DYNAMICALLY IMPORT ALL SUBMODULES WITH BUILD 20:30 CACHE BUSTING
  // --------------------------------------------------------------------------
  let configMod = null;
  let rendererMod = null;
  let camMod = null;
  let droneMod = null;
  let everestMod = null;
  let spaceMod = null;
  let diamondMod = null;
  let audioMod = null;

  try {
    const imported = await Promise.all([
      import(`./config.js${MODULE_CACHE_VER}`).catch(() => ({})),
      import(`./engine/renderer.js${MODULE_CACHE_VER}`),
      import(`./engine/cameraDirector.js${MODULE_CACHE_VER}`),
      import(`./world/droneAero.js${MODULE_CACHE_VER}`),
      import(`./world/everestWorld.js${MODULE_CACHE_VER}`),
      import(`./world/spaceDataCenter.js${MODULE_CACHE_VER}`),
      import(`./world/diamondPortal.js${MODULE_CACHE_VER}`),
      import(`./audio/keynoteAudio.js${MODULE_CACHE_VER}`)
    ]);
    configMod = imported[0] || {};
    rendererMod = imported[1];
    camMod = imported[2];
    droneMod = imported[3];
    everestMod = imported[4];
    spaceMod = imported[5];
    diamondMod = imported[6];
    audioMod = imported[7];
  } catch (impErr) {
    reportBootErr('import:modules', impErr);
    return;
  }

  const PORTALS =
    Array.isArray(configMod.PORTALS) && configMod.PORTALS.length >= 3
      ? configMod.PORTALS.map((p, idx) => ({ ...DEFAULT_PORTALS[idx % DEFAULT_PORTALS.length], ...p }))
      : DEFAULT_PORTALS;

  // --------------------------------------------------------------------------
  // 5B. HARDWARE PROBE & WEBGPU ULTRA ENGINE INITIALIZATION
  // --------------------------------------------------------------------------
  setGateLoadProgress(18, 'กำลังตรวจสอบความสามารถการ์ดจอ WebGPU...', 'Probing WebGPU GPU hardware...');

  try {
    state.deviceTierInfo = await rendererMod.detectDevicePerformanceTier();
    state.qualityTier = state.deviceTierInfo.tier || 'high';
    state.ultra = state.qualityTier === 'ultra';
  } catch (_) {
    state.deviceTierInfo = {
      tier: 'high',
      score: 65,
      hasWebGPU: false,
      isSoftwareGpu: false,
      isMobile: /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || ''),
      gpuName: 'GPU'
    };
    state.qualityTier = 'high';
    state.ultra = false;
  }

  let engine = null;
  try {
    engine = await rendererMod.createWebGPUUltraEngine({
      hostEl: dom.stageHost,
      state,
      onDeviceLost: (lossInfo) => {
        rendererMod.showEngineErrorBoundary(
          state.lang === 'en' ? 'Graphics Device Reset' : 'การ์ดจอถูกรีเซ็ตชั่วคราว',
          state.lang === 'en'
            ? 'Your browser reset the WebGPU context. Tap reload to resume smoothly.'
            : 'เบราว์เซอร์รีเซ็ตบริบท WebGPU ชั่วคราว กดโหลดใหม่เพื่อรับชมต่อได้ทันทีค่ะ',
          state.lang,
          (lossInfo && lossInfo.message) || 'WebGPU device lost'
        );
      }
    });
  } catch (engErr) {
    reportBootErr('init:renderer', engErr);
    return;
  }

  const { scene, camera, dummyLookObj } = engine;

  // --------------------------------------------------------------------------
  // 5C. BUILD AUDIO ENGINE, CAMERA DIRECTOR & ALL 4 3D WORLDS
  // --------------------------------------------------------------------------
  setGateLoadProgress(34, 'กำลังสร้างเทือกเขาเอเวอเรสต์และสถานีอวกาศ...', 'Building Mount Everest & Space Station...');

  let audio = null;
  let cameraDirector = null;
  let droneAero = null;
  let everestWorld = null;
  let spaceDataCenter = null;
  let diamondPortal = null;

  try {
    audio = audioMod.createKeynoteAudioEngine({
      state,
      onStateChange: () => syncAudioUi()
    });

    cameraDirector = camMod.createCameraDirector({
      camera,
      dummyLookObj,
      getViewportAspect: engine.getViewportAspect,
      getResponsiveFov: engine.getResponsiveFov,
      state
    });

    droneAero = droneMod.createAeroDrone({ scene });

    everestWorld = everestMod.createEverestWorld({
      scene,
      glowTex: droneAero.glowTex,
      state
    });

    spaceDataCenter = spaceMod.createSpaceDataCenter({
      scene,
      camera,
      glowTex: droneAero.glowTex,
      state,
      onModelAttached: (wrapperObj) => {
        if (engine && typeof engine.precompileObjectAsync === 'function') {
          engine.precompileObjectAsync(wrapperObj, camera);
        }
      }
    });

    diamondPortal = diamondMod.createDiamondAndPortalWorld({
      scene,
      glowTex: droneAero.glowTex,
      state
    });
    diamondPortal.setPortalAccent(PORTALS[state.activePortalIdx]);
  } catch (worldErr) {
    reportBootErr('init:worlds', worldErr);
    return;
  }

  // --------------------------------------------------------------------------
  // 5D. UI SYNCHRONIZATION HELPERS (GATE, HUD, PORTALS, CREDITS & SUBTITLES)
  // --------------------------------------------------------------------------
  function tierToIndex(tier) {
    if (tier === 'eco') return 0;
    if (tier === 'high') return 1;
    return 2;
  }

  function indexToTier(idx) {
    if (idx <= 0) return 'eco';
    if (idx === 1) return 'high';
    return 'ultra';
  }

  function syncQualityUi() {
    const tier = engine ? engine.getQualityTier() : state.qualityTier;
    const idx = tierToIndex(tier);
    const pct = idx === 0 ? 10 : idx === 1 ? 50 : 92;

    if (dom.gateQualityFill) dom.gateQualityFill.style.width = `${pct}%`;
    if (dom.gateQualityThumb) dom.gateQualityThumb.style.left = `${pct}%`;
    if (dom.gateQualitySlider) dom.gateQualitySlider.setAttribute('aria-valuenow', String(idx));

    const backendTag = engine ? engine.gpuBackendLabel : 'WebGPU';
    const gpuName = (state.deviceTierInfo && state.deviceTierInfo.gpuName) || backendTag;
    if (dom.gateGpuPill) {
      dom.gateGpuPill.textContent = `${backendTag.toUpperCase()} ${tier.toUpperCase()} • ${gpuName}`;
    }
    if (dom.gateGpuDot) {
      dom.gateGpuDot.className =
        tier === 'ultra'
          ? 'w-2 h-2 rounded-full bg-emerald-400 shrink-0'
          : tier === 'high'
            ? 'w-2 h-2 rounded-full bg-sky-400 shrink-0'
            : 'w-2 h-2 rounded-full bg-amber-400 shrink-0';
    }
    if (dom.btnToggleQuality) {
      dom.btnToggleQuality.textContent = tier.toUpperCase();
    }
  }

  function syncAudioUi() {
    const on = Boolean(state.audioOn);
    if (dom.gateWaveBars) dom.gateWaveBars.classList.toggle('wave-muted', !on);
    if (dom.gateAudioWaveLabel) dom.gateAudioWaveLabel.textContent = on ? '24KHZ ON' : 'MUTED';
    if (dom.btnToggleAudio) dom.btnToggleAudio.textContent = on ? '🔊' : '🔇';
  }

  function syncSubtitlesUi() {
    const on = Boolean(state.subtitlesOn);
    if (dom.gateCcLabel) dom.gateCcLabel.textContent = on ? 'CC ON' : 'CC OFF';
    if (dom.btnToggleSubtitles) {
      dom.btnToggleSubtitles.style.opacity = on ? '1' : '0.45';
    }
    if (!on && dom.cinemaSubtitleBar) {
      dom.cinemaSubtitleBar.classList.remove('visible');
    }
  }

  let lastSubtitleKey = '';
  function setSubtitleText(text) {
    if (!dom.cinemaSubtitleBar) return;
    if (!state.subtitlesOn || !text) {
      if (lastSubtitleKey !== '') {
        lastSubtitleKey = '';
        dom.cinemaSubtitleBar.classList.remove('visible');
      }
      return;
    }
    if (text !== lastSubtitleKey) {
      lastSubtitleKey = text;
      dom.cinemaSubtitleBar.textContent = text;
      dom.cinemaSubtitleBar.classList.add('visible');
    }
  }

  function updateSubtitlesForCurrentPhase() {
    if (!state.subtitlesOn) {
      setSubtitleText('');
      return;
    }
    const langKey = state.lang === 'en' ? 'en' : 'th';
    const narr = audio && typeof audio.getNarrationState === 'function' ? audio.getNarrationState() : null;

    if (state.phase === 'paper_prologue') {
      let frac = clampVal(state.prologueElapsed / Math.max(1.0, camMod.PAPER_PROLOGUE_DURATION), 0, 1);
      if (narr && narr.active && narr.phase === 'prologue' && narr.duration > 0.2) {
        frac = clampVal(narr.currentTime / narr.duration, 0, 1);
      }
      const list = PROLOGUE_SUBTITLES[langKey];
      const cue = list.find((c) => frac >= c.from && frac <= c.to) || list[list.length - 1];
      setSubtitleText(cue ? cue.text : '');
      return;
    }

    if (narr && narr.active && narr.phase === 'unified' && narr.duration > 0.2) {
      const frac = clampVal(narr.currentTime / narr.duration, 0, 1);
      const list = UNIFIED_SUBTITLES[langKey];
      const cue = list.find((c) => frac >= c.from && frac <= c.to) || list[list.length - 1];
      setSubtitleText(cue ? cue.text : '');
      return;
    }

    // Graceful timeline-synced fallback subtitles when user watches muted
    if (state.phase === 'orbital_takeoff' && !state.audioOn) {
      const u = clampVal(state.takeoffElapsed / Math.max(1.0, camMod.ORBITAL_TAKEOFF_DURATION), 0, 1);
      if (u >= 0.36) {
        const mapped = clampVal((u - 0.36) / 0.64, 0, 1) * 0.42;
        const list = UNIFIED_SUBTITLES[langKey];
        const cue = list.find((c) => mapped >= c.from && mapped <= c.to);
        setSubtitleText(cue ? cue.text : '');
        return;
      }
    }

    if (state.phase === 'cinema_descent' && !state.audioOn) {
      const mapped = 0.42 + clampVal(state.progress, 0, 1) * 0.56;
      const list = UNIFIED_SUBTITLES[langKey];
      const cue = list.find((c) => mapped >= c.from && mapped <= c.to);
      setSubtitleText(cue ? cue.text : '');
      return;
    }

    setSubtitleText('');
  }

  // Render 3-Tab Refractive Portal Rail & Card Body
  function renderPortalRail() {
    if (!dom.portalIndexCol) return;
    const isEn = state.lang === 'en';
    dom.portalIndexCol.innerHTML = PORTALS.map((p, i) => {
      const activeCls = i === state.activePortalIdx ? 'is-active' : '';
      const label = isEn ? p.shortLabelEn || p.titleEn : p.shortLabelTh || p.titleTh;
      return `
        <button type="button" class="portal-idx-btn ${activeCls}" data-portal-idx="${i}">
          <span class="font-mono-clean text-[9px] tracking-[0.16em] opacity-70">${escapeHtml(p.code || `0${i + 1}`)}</span>
          <span class="font-display text-xs sm:text-[13px] font-semibold truncate max-w-full">${escapeHtml(label)}</span>
        </button>
      `;
    }).join('');

    dom.portalIndexCol.querySelectorAll('.portal-idx-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-portal-idx') || '0', 10);
        selectPortal(idx);
      });
    });
  }

  function bindDraggablePortalCta(ctaLink) {
    if (!ctaLink) return;
    const orb = ctaLink.querySelector('.liquid-cta-orb');
    if (!orb) return;

    let dragging = false;
    let startX = 0;
    let curX = 0;
    let maxTravel = 140;
    let movedPx = 0;

    const measure = () => {
      const r = ctaLink.getBoundingClientRect();
      return Math.max(48, r.width - 52);
    };

    const setX = (x) => {
      curX = clampVal(x, 0, maxTravel);
      const pct = curX / Math.max(1, maxTravel);
      orb.style.setProperty('--cta-x', `${curX.toFixed(1)}px`);
      ctaLink.style.setProperty('--cta-pct', (0.10 + pct * 0.90).toFixed(3));
    };

    const reset = () => {
      orb.classList.add('is-snapping');
      setX(0);
    };

    const onDown = (ev) => {
      dragging = true;
      maxTravel = measure();
      const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
      startX = cx - curX;
      movedPx = 0;
      orb.classList.remove('is-snapping');
    };

    const onMove = (ev) => {
      if (!dragging) return;
      const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const nx = cx - startX;
      movedPx = Math.max(movedPx, Math.abs(nx - curX));
      setX(nx);
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      const pct = curX / Math.max(1, maxTravel);
      if (pct >= 0.55) {
        orb.classList.add('is-snapping');
        setX(maxTravel);
        const targetHref = ctaLink.getAttribute('href');
        if (targetHref) {
          setTimeout(() => {
            window.location.href = targetHref;
          }, 160);
        }
      } else {
        reset();
      }
    };

    ctaLink.addEventListener('mousedown', onDown);
    ctaLink.addEventListener('touchstart', onDown, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchend', onUp);

    ctaLink.addEventListener('click', (ev) => {
      if (movedPx > 10) ev.preventDefault();
    });
  }

  function renderActivePortalCard() {
    const idx = ((state.activePortalIdx % PORTALS.length) + PORTALS.length) % PORTALS.length;
    state.activePortalIdx = idx;
    const item = PORTALS[idx];
    const isEn = state.lang === 'en';

    if (dom.portalRailWrap) {
      dom.portalRailWrap.style.setProperty('--active-tab', String(idx));
      dom.portalRailWrap.style.setProperty('--rail-drag-x', '0px');
    }
    if (dom.portalIndexCol) {
      dom.portalIndexCol.querySelectorAll('.portal-idx-btn').forEach((btn, i) => {
        btn.classList.toggle('is-active', i === idx);
      });
    }
    if (dom.liquidCard2026) {
      dom.liquidCard2026.style.setProperty('--portal-accent', item.accentColor || '#38bdf8');
    }
    if (diamondPortal) {
      diamondPortal.setPortalAccent(item);
    }

    if (!dom.liquidCardBody) return;
    const badge = isEn ? item.badgeEn : item.badgeTh;
    const title = isEn ? item.titleEn : item.titleTh;
    const desc = isEn ? item.descEn : item.descTh;
    const ctaText = isEn ? item.ctaEn : item.ctaTh;
    const chips = (isEn ? item.chipsEn : item.chipsTh) || [];
    const targetUrl = buildPortalHref(item.href, state.lang);

    dom.liquidCardBody.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="font-mono-clean text-[10px] tracking-[0.20em] uppercase font-semibold" style="color:${escapeHtml(item.accentColor)};">
          ${escapeHtml(badge)}
        </span>
        <span class="font-mono-clean text-[10px] opacity-70" style="color:var(--lg-text-secondary);">
          0${idx + 1} / 0${PORTALS.length}
        </span>
      </div>
      <div class="space-y-1.5">
        <h2 class="font-display text-2xl sm:text-3xl font-extrabold tracking-tight m-0" style="color:var(--lg-text-primary);">
          ${escapeHtml(title)}
        </h2>
        <p class="text-xs sm:text-sm leading-relaxed m-0" style="color:var(--lg-text-secondary);">
          ${escapeHtml(desc)}
        </p>
      </div>
      <div class="flex flex-wrap gap-1.5 pt-0.5">
        ${chips
          .map(
            (c) => `
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium"
                style="background:var(--lg-chip-bg);border:1px solid var(--lg-track-border);color:var(--lg-text-primary);">
            <span class="w-1.5 h-1.5 rounded-full" style="background:${escapeHtml(item.accentColor)};"></span>
            <span>${escapeHtml(c)}</span>
          </span>`
          )
          .join('')}
      </div>
      <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/20">
        <a id="activePortalCtaLink" href="${escapeHtml(targetUrl)}" class="liquid-cta-primary" style="--cta-pct:0.10;">
          <span class="liquid-cta-wake" aria-hidden="true"></span>
          <span class="lg-lens lg-refract-filter liquid-cta-orb is-snapping" style="--cta-x:0px;" aria-hidden="true">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14"></path>
              <path d="m13 6 6 6-6 6"></path>
            </svg>
          </span>
          <span class="relative z-[2] font-display">${escapeHtml(ctaText)}</span>
        </a>
        <div class="flex items-center gap-2">
          <button id="btnCardPrevPortal" type="button" class="lg-icon-btn w-9 h-9 rounded-full text-sm" aria-label="Previous Portal">‹</button>
          <button id="btnCardNextPortal" type="button" class="lg-icon-btn w-9 h-9 rounded-full text-sm" aria-label="Next Portal">›</button>
        </div>
      </div>
    `;

    const prevBtn = document.getElementById('btnCardPrevPortal');
    const nextBtn = document.getElementById('btnCardNextPortal');
    if (prevBtn) prevBtn.addEventListener('click', () => selectPortal(state.activePortalIdx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => selectPortal(state.activePortalIdx + 1));

    const ctaLink = document.getElementById('activePortalCtaLink');
    bindDraggablePortalCta(ctaLink);
  }

  function selectPortal(idx) {
    state.activePortalIdx = ((idx % PORTALS.length) + PORTALS.length) % PORTALS.length;
    renderActivePortalCard();
  }

  function renderCreditsModal() {
    if (!dom.portalIpModal) return;
    const isEn = state.lang === 'en';
    dom.portalIpModal.innerHTML = `
      <div class="lg-card w-full max-w-lg rounded-[28px] p-6 space-y-4 text-left max-h-[85vh] overflow-y-auto">
        <div class="flex items-start justify-between gap-3">
          <div>
            <div class="font-mono-clean text-[10px] tracking-[0.20em] text-sky-400 uppercase">
              ORGAN CLOUD 2.0 • ${BUILD_TAG}
            </div>
            <h3 class="font-display text-lg font-bold mt-1 mb-0" style="color:var(--lg-text-primary);">
              ${isEn ? 'Credits & Intellectual Property Notice' : 'เครดิตและข้อกำหนดการใช้งาน'}
            </h3>
          </div>
          <button id="btnCloseIpModalX" type="button" class="lg-icon-btn w-8 h-8 rounded-full text-xs">✕</button>
        </div>
        <div class="space-y-2.5 text-xs leading-relaxed" style="color:var(--lg-text-secondary);">
          <p class="m-0">
            <strong style="color:var(--lg-text-primary);">© 2026–2027</strong>
            ${
              isEn
                ? 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services, Ministry of Public Health, Thailand. All Rights Reserved.'
                : 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ กระทรวงสาธารณสุข • สงวนลิขสิทธิ์'
            }
          </p>
          <div class="p-3 rounded-2xl space-y-1.5" style="background:var(--lg-chip-bg);border:1px solid var(--lg-track-border);">
            <div class="font-semibold" style="color:var(--lg-text-primary);">
              ${isEn ? '3D Assets, Geospatial & Audio Attributions' : 'แหล่งอ้างอิงโมเดล 3 มิติ แผนที่ และดนตรีประกอบ'}
            </div>
            <ul class="m-0 pl-4 space-y-1">
              <li>NASA 3D Resources (Public Domain): TDRS, GOES-R, Landsat 8, Gateway Core</li>
              <li>Astronaut by Jungle Jim (Sketchfab, CC-BY-4.0)</li>
              <li>Ground Station Satellite Dish &amp; Operations Building (CC-BY-4.0)</li>
              <li>Mount Everest Elevation &amp; Imagery: AWS Terrarium DEM &amp; Esri World Imagery</li>
              <li>Engine: Three.js r172 WebGPU &amp; TSL Shaders</li>
            </ul>
          </div>
        </div>
        <div class="flex justify-end pt-1">
          <button id="btnCloseIpModalOk" type="button" class="lg-icon-btn h-9 px-5 rounded-full text-xs font-semibold">
            ${isEn ? 'Close' : 'ปิดหน้าต่าง'}
          </button>
        </div>
      </div>
    `;

    const closeIp = () => {
      if (dom.portalIpModal) dom.portalIpModal.classList.add('hidden');
    };
    const btnX = document.getElementById('btnCloseIpModalX');
    const btnOk = document.getElementById('btnCloseIpModalOk');
    if (btnX) btnX.addEventListener('click', closeIp);
    if (btnOk) btnOk.addEventListener('click', closeIp);
  }

  function syncLanguageUi() {
    const isEn = state.lang === 'en';
    document.documentElement.lang = isEn ? 'en' : 'th';

    if (dom.btnLangTh && dom.btnLangEn) {
      dom.btnLangTh.className = isEn
        ? 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold opacity-70 hover:opacity-100 transition'
        : 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold bg-sky-500 text-white shadow-sm transition';
      dom.btnLangEn.className = isEn
        ? 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold bg-sky-500 text-white shadow-sm transition'
        : 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold opacity-70 hover:opacity-100 transition';
    }

    if (dom.gateSubtitle) {
      dom.gateSubtitle.textContent = isEn
        ? 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services'
        : 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์';
    }
    if (dom.btnCycleTierGate) dom.btnCycleTierGate.textContent = isEn ? 'Switch' : 'สลับ';
    if (dom.gateAudioHint) {
      dom.gateAudioHint.textContent = isEn
        ? 'Headphones or sound on recommended for IMAX spatial audio & 24kHz narration.'
        : 'แนะนำเปิดเสียง / ใส่หูฟัง เพื่อประสบการณ์ภาพยนตร์ IMAX และเสียงบรรยาย 24kHz';
    }
    if (dom.btnGateSkip) dom.btnGateSkip.textContent = isEn ? 'Skip →' : 'ข้าม →';
    if (dom.skipIntroLabel) dom.skipIntroLabel.textContent = isEn ? 'Skip' : 'ข้าม';
    if (dom.gateVisitorWrap) {
      const labelSpan = dom.gateVisitorWrap.querySelector('span');
      if (labelSpan) labelSpan.textContent = isEn ? 'Total Visitors:' : 'ผู้เข้าชมสะสม:';
    }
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

    if (state.assetsReady) {
      if (dom.goTrackMainText) dom.goTrackMainText.textContent = isEn ? 'SLIDE TO GO' : 'SLIDE TO GO';
      if (dom.goTrackSubText) {
        dom.goTrackSubText.textContent = isEn ? 'ENTER IMAX 3D JOURNEY' : 'ลากหยดแก้วหรือแตะ GO เพื่อเริ่ม';
      }
      if (dom.gateOrbSub) dom.gateOrbSub.textContent = isEn ? 'START →' : 'เริ่ม →';
      if (dom.gateStatusText) {
        dom.gateStatusText.textContent = isEn
          ? 'All 3D models & WebGPU shaders ready — slide or tap GO!'
          : 'โหลดฉาก 3 มิติและเอนจิน WebGPU พร้อม 100% — ลากหรือแตะ GO ได้เลยค่ะ';
      }
    }

    applyTheme(state.theme, false);
    renderPortalRail();
    renderActivePortalCard();
    renderCreditsModal();
  }

  // --------------------------------------------------------------------------
  // 5E. CINEMA LIFECYCLE TRANSITIONS (GATE -> PROLOGUE -> TAKEOFF -> DESCENT -> PORTALS)
  // --------------------------------------------------------------------------
  function setOverlayOpacities({ scrim = 0, whiteout = 0, cutFlash = 0, veil = 0 } = {}) {
    if (dom.dayScrim) dom.dayScrim.style.opacity = String(clampVal(scrim, 0, 1).toFixed(3));
    if (dom.whiteoutOverlay) {
      dom.whiteoutOverlay.style.opacity = String(clampVal(whiteout, 0, 1).toFixed(3));
    }
    if (dom.cutFlashOverlay) {
      dom.cutFlashOverlay.style.opacity = String(clampVal(cutFlash, 0, 1).toFixed(3));
    }
    if (dom.sceneFadeVeil) {
      dom.sceneFadeVeil.style.opacity = String(clampVal(veil, 0, 1).toFixed(3));
    }
  }

  function showOpeningCredit(visible) {
    if (!dom.openingCreditOverlay) return;
    dom.openingCreditOverlay.classList.toggle('show', Boolean(visible));
  }

  function enterPortalsPhase(immediate = false) {
    state.phase = 'portals';
    state.autoFly = false;
    state.progress = 1.0;
    state.midProgress = 1.0;
    state.targetProgress = 1.0;

    // Release mobile Screen Wake Lock now that cinema playback has finished
    wakeLock.release();

    document.body.classList.remove('cinema-letterbox', 'imax-open');
    document.body.classList.add('portals-active');
    showOpeningCredit(false);
    setOverlayOpacities({ scrim: 0, whiteout: 0, cutFlash: 0, veil: 0 });

    if (dom.pearlGate) dom.pearlGate.classList.add('hidden-gate');
    if (dom.cinemaHud) dom.cinemaHud.classList.add('active');
    if (dom.portalsOverlay) {
      dom.portalsOverlay.classList.add('interactive');
      dom.portalsOverlay.setAttribute('aria-hidden', 'false');
    }

    if (immediate) {
      cameraDirector.snapToPortals();
      spaceDataCenter.updateCinema();
      if (audio) {
        audio.stopDroneRotorSfx();
        audio.stopPrologueWindAudio(0.35);
        audio.setVacuumSilenceFactor(0.0);
        if (state.audioOn && !state.bgmActive) {
          audio.startKeynoteBgm(0.001, 0.9, 0.24);
        }
      }
    }

    renderPortalRail();
    renderActivePortalCard();
  }

  function startExperienceFromGate() {
    if (!state.assetsReady) {
      showToast(
        state.lang === 'en'
          ? 'Still preparing 3D assets, just a moment...'
          : 'กำลังเตรียมฉาก 3 มิติให้สมบูรณ์ รอสักครู่นะคะ...'
      );
      return;
    }

    // Keep mobile screen awake throughout cinema playback (just like YouTube)
    wakeLock.acquire();

    state.phase = 'paper_prologue';
    state.prologueElapsed = 0.0;
    state.takeoffElapsed = 0.0;
    state.cinemaElapsed = 0.0;
    state.progress = 0.0;
    state.midProgress = 0.0;
    state.targetProgress = 0.0;
    state.autoFly = true;
    state.unifiedVoiceTriggered = false;
    state.impactTriggered = false;
    state.impactPulse = 0.0;
    state.impactShock = 0.0;
    state.cutFlash = 0.0;

    document.body.classList.remove('portals-active', 'imax-open');
    document.body.classList.add('cinema-letterbox');
    if (dom.pearlGate) dom.pearlGate.classList.add('hidden-gate');
    if (dom.cinemaHud) dom.cinemaHud.classList.add('active');
    if (dom.portalsOverlay) {
      dom.portalsOverlay.classList.remove('interactive');
      dom.portalsOverlay.setAttribute('aria-hidden', 'true');
    }

    diamondPortal.updateIdle();
    droneAero.resetTrail();
    setOverlayOpacities({ scrim: 0, whiteout: 0, cutFlash: 0, veil: 0 });
    showOpeningCredit(true);

    if (audio) {
      audio.unlockAllAudioOnGesture();
      audio.prewarmAllJourneyVoices();
      if (state.audioOn) {
        audio.playImaxGoDropSfx();
        audio.playPrologueNarration({ fromGesture: true });
      }
    }
  }

  function transitionPrologueToTakeoff() {
    state.phase = 'orbital_takeoff';
    state.takeoffElapsed = 0.0;
    state.unifiedVoiceTriggered = false;
    showOpeningCredit(false);
    cameraDirector.captureTakeoffStart(null, true);
    if (audio && state.audioOn) {
      audio.crossfadePrologueToOrbitalLaunch();
    }
  }

  function transitionTakeoffToCinemaDescent(tSec) {
    state.phase = 'cinema_descent';
    state.autoFly = true;
    state.cinemaElapsed = 0.0;
    const initLook = cameraDirector.snapToCinemaStart(tSec);
    droneAero.handoffToCinema(initLook);
    spaceDataCenter.updateCinema();
    document.body.classList.add('imax-open');
    if (audio && state.audioOn) {
      audio.setVacuumSilenceFactor(0.0);
      audio.startEverestKeynoteBgm();
    }
  }

  function replayCinemaJourney() {
    if (audio) {
      audio.stopAllAudio(false);
      state.audioOn = true;
      syncAudioUi();
    }
    startExperienceFromGate();
  }

  // --------------------------------------------------------------------------
  // 5F. RUNTIME EVENTS (HERO SLIDE-TO-GO, QUALITY SLIDER, PORTAL RAIL, HOTKEYS)
  // --------------------------------------------------------------------------
  function bindRuntimeEvents() {
    // 1. Language Switcher
    if (dom.btnLangTh) {
      dom.btnLangTh.addEventListener('click', () => {
        state.lang = 'th';
        try {
          localStorage.setItem('organ_cloud_lang', 'th');
        } catch (_) {}
        syncLanguageUi();
        if (audio) audio.prewarmAllJourneyVoices();
      });
    }
    if (dom.btnLangEn) {
      dom.btnLangEn.addEventListener('click', () => {
        state.lang = 'en';
        try {
          localStorage.setItem('organ_cloud_lang', 'en');
        } catch (_) {}
        syncLanguageUi();
        if (audio) audio.prewarmAllJourneyVoices();
      });
    }

    // 2. Light / Dark Refractive Theme Switch
    if (dom.btnThemeSwitch) {
      dom.btnThemeSwitch.addEventListener('click', () => {
        applyTheme(state.theme === 'dark' ? 'light' : 'dark', true);
      });
    }
    if (dom.btnPortalThemeQuick) {
      dom.btnPortalThemeQuick.addEventListener('click', () => {
        applyTheme(state.theme === 'dark' ? 'light' : 'dark', true);
      });
    }

    // 3. Quality Tier Slider & Cycle Buttons (ECO / HIGH / ULTRA)
    const setQualityByTier = (tier) => {
      state.userOverrodeQuality = true;
      if (engine) engine.applyQualityProfile(tier);
      syncQualityUi();
      showToast(`Graphics: ${tier.toUpperCase()}`);
    };

    const cycleQualityTier = () => {
      const cur = engine ? engine.getQualityTier() : state.qualityTier;
      const next = cur === 'ultra' ? 'high' : cur === 'high' ? 'eco' : 'ultra';
      setQualityByTier(next);
    };

    if (dom.btnCycleTierGate) dom.btnCycleTierGate.addEventListener('click', cycleQualityTier);
    if (dom.btnToggleQuality) dom.btnToggleQuality.addEventListener('click', cycleQualityTier);

    if (dom.gateQualitySlider) {
      let dragQ = false;
      const pickQ = (ev) => {
        const rect = dom.gateQualitySlider.getBoundingClientRect();
        const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
        const frac = clampVal((cx - rect.left) / Math.max(1, rect.width), 0, 1);
        const idx = frac < 0.33 ? 0 : frac < 0.68 ? 1 : 2;
        const nextTier = indexToTier(idx);
        if (nextTier !== (engine ? engine.getQualityTier() : state.qualityTier)) {
          setQualityByTier(nextTier);
        }
      };
      dom.gateQualitySlider.addEventListener('mousedown', (e) => {
        dragQ = true;
        pickQ(e);
      });
      dom.gateQualitySlider.addEventListener(
        'touchstart',
        (e) => {
          dragQ = true;
          pickQ(e);
        },
        { passive: true }
      );
      window.addEventListener('mousemove', (e) => {
        if (dragQ) pickQ(e);
      }, { passive: true });
      window.addEventListener('touchmove', (e) => {
        if (dragQ) pickQ(e);
      }, { passive: true });
      window.addEventListener('mouseup', () => {
        dragQ = false;
      });
      window.addEventListener('touchend', () => {
        dragQ = false;
      });
    }

    // 4. Hero Draggable / Tappable "SLIDE TO GO" Refractive Orb
    if (dom.goHeroTrack && dom.btnGoOrb) {
      let draggingGo = false;
      let startX = 0;
      let curX = 0;
      let maxTravel = 240;
      let movedPx = 0;

      const measureTravel = () => {
        const trW = dom.goHeroTrack.getBoundingClientRect().width || 350;
        const lbW = dom.btnGoOrb.getBoundingClientRect().width || 96;
        return Math.max(72, trW - lbW + 12);
      };

      const setKnobX = (x) => {
        curX = clampVal(x, 0, maxTravel);
        const pct = curX / Math.max(1, maxTravel);
        dom.btnGoOrb.style.setProperty('--knob-x', `${curX.toFixed(1)}px`);
        dom.goHeroTrack.style.setProperty('--slide-pct', (0.08 + pct * 0.92).toFixed(3));
      };

      const resetKnob = () => {
        dom.btnGoOrb.classList.add('is-snapping');
        dom.btnGoOrb.classList.remove('is-dragging');
        setKnobX(0);
      };

      const launchNow = () => {
        if (!state.assetsReady) return;
        maxTravel = measureTravel();
        dom.btnGoOrb.classList.add('is-snapping');
        setKnobX(maxTravel);
        startExperienceFromGate();
        setTimeout(resetKnob, 500);
      };

      const onDown = (ev) => {
        if (!state.assetsReady) return;
        draggingGo = true;
        maxTravel = measureTravel();
        const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
        startX = cx - curX;
        movedPx = 0;
        dom.btnGoOrb.classList.remove('is-snapping');
        dom.btnGoOrb.classList.add('is-dragging');
      };

      const onMove = (ev) => {
        if (!draggingGo) return;
        const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
        const nx = cx - startX;
        movedPx = Math.max(movedPx, Math.abs(nx - curX));
        setKnobX(nx);
      };

      const onUp = () => {
        if (!draggingGo) return;
        draggingGo = false;
        dom.btnGoOrb.classList.remove('is-dragging');
        const pct = curX / Math.max(1, maxTravel);
        if (pct >= 0.52 || movedPx < 8) {
          launchNow();
        } else {
          resetKnob();
        }
      };

      dom.btnGoOrb.addEventListener('mousedown', onDown);
      dom.btnGoOrb.addEventListener('touchstart', onDown, { passive: true });
      window.addEventListener('mousemove', onMove, { passive: true });
      window.addEventListener('touchmove', onMove, { passive: true });
      window.addEventListener('mouseup', onUp);
      window.addEventListener('touchend', onUp);

      dom.goHeroTrack.addEventListener('click', (ev) => {
        if (!state.assetsReady) return;
        if (ev.target === dom.btnGoOrb || dom.btnGoOrb.contains(ev.target)) return;
        launchNow();
      });

      dom.btnGoOrb.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          launchNow();
        }
      });
    }

    if (dom.btnGateQuickPlay) {
      dom.btnGateQuickPlay.addEventListener('click', () => startExperienceFromGate());
    }

    // 5. Audio & Subtitle (CC) Toggles
    const toggleAudio = () => {
      if (state.audioOn) {
        if (audio) audio.stopAllAudio(false);
        state.audioOn = false;
      } else {
        state.audioOn = true;
        if (audio) {
          audio.unlockAllAudioOnGesture();
          if (state.phase !== 'pearl_gate') {
            audio.resumeMasterCinemaBgm();
          }
        }
      }
      syncAudioUi();
    };

    const toggleSubtitles = () => {
      state.subtitlesOn = !state.subtitlesOn;
      syncSubtitlesUi();
    };

    if (dom.btnGateAudioWave) dom.btnGateAudioWave.addEventListener('click', toggleAudio);
    if (dom.btnToggleAudio) dom.btnToggleAudio.addEventListener('click', toggleAudio);
    if (dom.btnGateSparkleCC) dom.btnGateSparkleCC.addEventListener('click', toggleSubtitles);
    if (dom.btnToggleSubtitles) dom.btnToggleSubtitles.addEventListener('click', toggleSubtitles);

    // 6. Skip, Replay & Fullscreen Controls
    const skipToPortals = () => {
      if (audio) audio.unlockAllAudioOnGesture();
      enterPortalsPhase(true);
    };

    if (dom.btnGateSkip) dom.btnGateSkip.addEventListener('click', skipToPortals);
    if (dom.btnSkipIntro) dom.btnSkipIntro.addEventListener('click', skipToPortals);
    if (dom.btnReplayCinema) dom.btnReplayCinema.addEventListener('click', replayCinemaJourney);
    if (dom.btnReplayFlight) dom.btnReplayFlight.addEventListener('click', replayCinemaJourney);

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

    // 7. Gliding Drag Support on 3-Portal Rail
    if (dom.portalRailWrap) {
      let dragRail = false;
      let railStartX = 0;
      let railDeltaX = 0;

      const onRailDown = (ev) => {
        dragRail = true;
        railStartX = ev.touches ? ev.touches[0].clientX : ev.clientX;
        railDeltaX = 0;
        dom.portalRailWrap.classList.add('is-dragging');
      };
      const onRailMove = (ev) => {
        if (!dragRail) return;
        const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
        railDeltaX = cx - railStartX;
        dom.portalRailWrap.style.setProperty(
          '--rail-drag-x',
          `${clampVal(railDeltaX, -140, 140).toFixed(1)}px`
        );
      };
      const onRailUp = () => {
        if (!dragRail) return;
        dragRail = false;
        dom.portalRailWrap.classList.remove('is-dragging');
        const w = dom.portalRailWrap.getBoundingClientRect().width || 300;
        const stepW = w / 3;
        if (Math.abs(railDeltaX) > stepW * 0.35) {
          const shift = railDeltaX > 0 ? 1 : -1;
          selectPortal(state.activePortalIdx + shift);
        } else {
          dom.portalRailWrap.style.setProperty('--rail-drag-x', '0px');
        }
      };

      dom.portalRailWrap.addEventListener('mousedown', onRailDown);
      dom.portalRailWrap.addEventListener('touchstart', onRailDown, { passive: true });
      window.addEventListener('mousemove', onRailMove, { passive: true });
      window.addEventListener('touchmove', onRailMove, { passive: true });
      window.addEventListener('mouseup', onRailUp);
      window.addEventListener('touchend', onRailUp);
    }

    // 8. Credits Modal Open & Backdrop Dismiss
    if (dom.btnOpenIpModal && dom.portalIpModal) {
      dom.btnOpenIpModal.addEventListener('click', () => {
        renderCreditsModal();
        dom.portalIpModal.classList.remove('hidden');
      });
      dom.portalIpModal.addEventListener('click', (ev) => {
        if (ev.target === dom.portalIpModal) {
          dom.portalIpModal.classList.add('hidden');
        }
      });
    }

    // 9. WebGPU Performance Diagnostics HUD Toggle
    const togglePerfHud = () => {
      state.perfHudOpen = !state.perfHudOpen;
      if (dom.gpuPerfHud) dom.gpuPerfHud.classList.toggle('hidden', !state.perfHudOpen);
    };
    if (dom.fpsReadout) dom.fpsReadout.addEventListener('click', togglePerfHud);
    if (dom.btnClosePerfHud) {
      dom.btnClosePerfHud.addEventListener('click', () => {
        state.perfHudOpen = false;
        if (dom.gpuPerfHud) dom.gpuPerfHud.classList.add('hidden');
      });
    }

    // 10. Pointer Parallax & Liquid Glass Card Glare
    window.addEventListener(
      'pointermove',
      (ev) => {
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        state.mouseX = clampVal((ev.clientX / w) * 2.0 - 1.0, -1, 1);
        state.mouseY = clampVal((ev.clientY / h) * 2.0 - 1.0, -1, 1);
      },
      { passive: true }
    );

    document.querySelectorAll('.lg-card').forEach((card) => {
      card.addEventListener(
        'pointermove',
        (ev) => {
          const r = card.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            card.style.setProperty('--mx', `${(((ev.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
            card.style.setProperty('--my', `${(((ev.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
          }
        },
        { passive: true }
      );
    });

    // 11. Keyboard Shortcuts
    window.addEventListener('keydown', (ev) => {
      if (ev.target && /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return;
      const k = ev.key.toLowerCase();
      if (k === 'm') toggleAudio();
      else if (k === 'c') toggleSubtitles();
      else if (k === 'p') togglePerfHud();
      else if (k === 'f' && dom.btnToggleFullscreen) dom.btnToggleFullscreen.click();
      else if (k === 'escape' && dom.portalIpModal) dom.portalIpModal.classList.add('hidden');
      else if (state.phase === 'portals' && ev.key === 'ArrowLeft') {
        selectPortal(state.activePortalIdx - 1);
      } else if (state.phase === 'portals' && ev.key === 'ArrowRight') {
        selectPortal(state.activePortalIdx + 1);
      }
    });
  }

  bindRuntimeEvents();
  syncQualityUi();
  syncAudioUi();
  syncSubtitlesUi();
  syncLanguageUi();

  // --------------------------------------------------------------------------
  // 5G. MAIN 60 FPS ZERO-GC RENDER LOOP
  // --------------------------------------------------------------------------
  let lastFrameMs = performance.now();
  let lastHudUpdateMs = 0;
  let lastFpsText = '';
  let lastLensText = '';
  let lastAltText = '';

  const lightingOpts = {
    dronePos: null,
    sunsetStr: 1.0,
    auroraEnv: 0.0,
    spaceMode: 0.0,
    reentryHeat: 0.0,
    darkFactor: 0.0
  };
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

  function stepFrame(nowMs) {
    requestAnimationFrame(stepFrame);

    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) * 0.001));
    lastFrameMs = nowMs;
    const t = nowMs * 0.001;

    // Smooth pointer parallax
    const mAlpha = 1.0 - Math.exp(-dt * 5.2);
    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * mAlpha;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * mAlpha;

    const aspect = engine.getViewportAspect();
    everestWorld.syncResponsiveScale(aspect);

    let nextLens = 'IMAX 65mm';
    let nextAlt = 'EVEREST 8.8 KM';

    if (state.phase === 'pearl_gate') {
      const idlePose = cameraDirector.updateIdleFrame(t);
      everestWorld.updateOrbitalReveal({ t, cameraPos: idlePose.camPos, reveal01: 1.0 });
      spaceDataCenter.updateIdle({ dt, t, cameraPos: idlePose.camPos, chargeProgress: 0.5 });
      droneAero.updateIdlePose({ dt, t, idlePose, chargeProgress: 0.5, camPos: idlePose.camPos });
      diamondPortal.updateIdle();

      lightingOpts.dronePos = idlePose.dronePos;
      lightingOpts.sunsetStr = 0.85;
      lightingOpts.auroraEnv = 0.0;
      lightingOpts.spaceMode = 0.0;
      lightingOpts.reentryHeat = 0.0;
      lightingOpts.darkFactor = 0.0;
      engine.updateActLighting(lightingOpts);

      renderOpts.darkFactor = 0.0;
      renderOpts.auroraEnv = 0.0;
      renderOpts.warmGrade = 0.85;
      renderOpts.spaceMode = 0.0;
      renderOpts.aberration = 0.0;
      renderOpts.macroDof = 0.0;
      renderOpts.sunGlare = 0.0;
      renderOpts.timeSec = t;
    } else if (state.phase === 'paper_prologue') {
      state.prologueElapsed += dt;
      const dur = camMod.PAPER_PROLOGUE_DURATION || 10.6;
      const u = camMod.clamp01(state.prologueElapsed / dur);
      const extraSec = Math.max(0.0, state.prologueElapsed - dur);

      const prologueData = cameraDirector.updatePaperPrologueFrame(u, t, extraSec, dt);
      everestWorld.updatePaperPrologue({
        dt,
        t,
        prologueData,
        cameraPos: prologueData.camPos
      });
      spaceDataCenter.updateIdle({ dt, t, cameraPos: prologueData.camPos, chargeProgress: 0.0 });
      droneAero.updateIdlePose({
        dt,
        t,
        idlePose: { dronePos: prologueData.paperPos },
        chargeProgress: 0.0,
        camPos: prologueData.camPos
      });
      diamondPortal.updateIdle();

      // Fade out 1989 credit title cleanly after 3.8s
      if (state.prologueElapsed > 3.8) showOpeningCredit(false);

      if (audio && state.audioOn) {
        audio.updatePrologueWindAudio(prologueData.blizzardIntensity, true);
      }

      // Soft bright cloud transition veil at the end of 1989 prologue
      const whiteFade = camMod.smoother01((u - 0.88) / 0.12) * 0.42;
      setOverlayOpacities({ whiteout: whiteFade });

      lightingOpts.dronePos = prologueData.paperPos;
      lightingOpts.sunsetStr = 0.90;
      lightingOpts.auroraEnv = 0.0;
      lightingOpts.spaceMode = 0.0;
      lightingOpts.reentryHeat = 0.0;
      lightingOpts.darkFactor = 0.0;
      engine.updateActLighting(lightingOpts);

      renderOpts.darkFactor = 0.0;
      renderOpts.auroraEnv = 0.0;
      renderOpts.warmGrade = 0.95;
      renderOpts.spaceMode = 0.0;
      renderOpts.aberration = prologueData.blizzardIntensity * 0.10;
      renderOpts.macroDof = 0.0;
      renderOpts.sunGlare = 0.0;
      renderOpts.timeSec = t;

      nextLens = '1989 PROLOGUE';
      nextAlt = 'MOUNT EVEREST 8.8 KM';

      const voiceStillTalking =
        state.audioOn && audio && typeof audio.isPrologueVoicePlaying === 'function'
          ? audio.isPrologueVoicePlaying()
          : false;
      if (state.prologueElapsed >= dur && (!voiceStillTalking || state.prologueElapsed >= dur + 3.2)) {
        transitionPrologueToTakeoff();
      }
    } else if (state.phase === 'orbital_takeoff') {
      state.takeoffElapsed += dt;
      const dur = camMod.ORBITAL_TAKEOFF_DURATION || 52.0;
      const u = camMod.clamp01(state.takeoffElapsed / dur);

      const takeoffData = cameraDirector.updateTakeoffFrame(u, t, dt);
      const camPos = cameraDirector.currentCamPos;

      // Clear any lingering prologue whiteout smoothly in first 0.7s
      const fadeWhiteout = Math.max(0.0, 0.42 * (1.0 - camMod.smoother01(state.takeoffElapsed / 0.85)));
      setOverlayOpacities({ whiteout: fadeWhiteout });

      everestWorld.updateOrbitalReveal({
        t,
        cameraPos: camPos,
        reveal01: takeoffData.everestReveal
      });

      spaceDataCenter.updateLaunch({
        dt,
        t,
        cameraPos: camPos,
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

      droneAero.updateTakeoffPose({ dt, t, takeoffData, camPos });
      diamondPortal.updateIdle();

      // Trigger Unified 2027 3-Act Narration right as orbital space showcase opens
      if (!state.unifiedVoiceTriggered && u >= 0.365) {
        state.unifiedVoiceTriggered = true;
        if (audio && state.audioOn) {
          audio.startOrbital2027AndLegacyNarration();
        }
      }

      if (audio && state.audioOn) {
        audio.updateOrbitalLaunchAudio(takeoffData);
        // Gentle vacuum muffled low-pass during orbital breath pause right before ignition
        const vacBreath =
          takeoffData.takeoffStage === 'orbital_breath_hold'
            ? 0.55
            : takeoffData.cameraSpaceMode * 0.16;
        audio.setVacuumSilenceFactor(vacBreath);
      }

      lightingOpts.dronePos = takeoffData.dronePos;
      lightingOpts.sunsetStr = 0.82 * (1.0 - takeoffData.cameraSpaceMode);
      lightingOpts.auroraEnv = 0.0;
      lightingOpts.spaceMode = takeoffData.cameraSpaceMode;
      lightingOpts.reentryHeat = takeoffData.reentryHeat;
      lightingOpts.darkFactor = 0.0;
      engine.updateActLighting(lightingOpts);

      const sunGlare = spaceDataCenter.getSunGlare();
      renderOpts.darkFactor = 0.0;
      renderOpts.auroraEnv = 0.0;
      renderOpts.warmGrade = 0.85 * (1.0 - takeoffData.cameraSpaceMode);
      renderOpts.spaceMode = takeoffData.cameraSpaceMode;
      renderOpts.aberration = Math.max(takeoffData.sonicShock * 0.25, takeoffData.returnBeamPower * 0.14);
      renderOpts.macroDof = 0.0;
      renderOpts.sunGlare = sunGlare;
      renderOpts.timeSec = t;

      // Dynamic HUD Telemetry Readout
      if (takeoffData.takeoffStage === 'fiber_backbone' || takeoffData.takeoffStage === 'adaptive_optics_pat') {
        nextLens = 'OGS GROUND STATION';
        nextAlt = 'EVEREST 8.8 KM';
      } else if (takeoffData.takeoffStage === 'fso_uplink_ascent') {
        const km = Math.round(8.8 + camMod.clamp01((camPos.y - 22.0) / 130.0) * 540.0);
        nextLens = '1,550 NM FSO UPLINK';
        nextAlt = `ALT ${km} KM`;
      } else if (takeoffData.takeoffStage === 'oisl_datacenter' || takeoffData.takeoffStage === 'orbital_breath_hold') {
        nextLens = 'SPACE DATA CENTER • OISL';
        nextAlt = 'LEO 558 KM';
      } else {
        nextLens = '1,550 NM LASER IGNITION';
        nextAlt = 'LEO 558 KM';
      }

      if (u >= 1.0) {
        transitionTakeoffToCinemaDescent(t);
      }
    } else {
      // Phase: 'cinema_descent' or 'portals'
      state.cinemaElapsed += dt;
      if (state.phase === 'cinema_descent' && state.autoFly) {
        // Silky ~28s descent from Exosphere -> Diamond Heart -> Portals
        const speedPerSec = state.progress < 0.706 ? 0.0355 : 0.0315;
        state.targetProgress = camMod.clamp01(state.targetProgress + dt * speedPerSec);
        state.midProgress += (state.targetProgress - state.midProgress) * (1.0 - Math.exp(-dt * 4.8));
        state.progress += (state.midProgress - state.progress) * (1.0 - Math.exp(-dt * 4.5));
      }

      const p = state.phase === 'portals' ? 1.0 : state.progress;
      const cinData = cameraDirector.updateCinemaFrame({
        dt,
        t,
        p,
        onHeartImpact: () => {
          if (audio && state.audioOn) {
            audio.playHeartImpactSfx();
          }
        }
      });

      const darkFactor = camMod.smoother01((p - 0.695) / 0.14);
      const auroraEnv = Math.max(cinData.thermoAurora * 0.9, camMod.smoother01((p - 0.71) / 0.12) * 0.55);

      everestWorld.updateCinema({
        t,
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

      droneAero.updateCinemaPose({
        dt,
        t,
        p,
        activeShot: cinData.activeShot,
        showFlyingDrone: cinData.showFlyingDrone,
        droneVisibleFactor: cinData.droneVisibleFactor,
        droneWorldPos: cinData.droneWorldPos,
        droneLookTarget: cinData.droneLookTarget,
        droneScaleTarget: cinData.droneScaleTarget,
        camPos: cinData.camPos,
        scrollVel: 0.035,
        auroraEnv,
        snowWindIntensity: cinData.snowWindIntensity,
        thermoAurora: cinData.thermoAurora,
        mesospherePlasma: cinData.mesospherePlasma,
        stratoOzone: cinData.stratoOzone,
        tropoCloud: cinData.tropoCloud
      });

      const carryEase = camMod.smoother01((p - 0.805) / 0.175);
      const safeDiamondZ = cameraDirector.getSafeDiamondZ(carryEase);
      diamondPortal.updateCinema({
        t,
        p,
        auroraIn: cinData.thermoAurora,
        auroraEnv,
        darkFactor,
        impactPulse: state.impactPulse,
        impactShock: state.impactShock,
        smoothMouseX: state.smoothMouseX,
        smoothMouseY: state.smoothMouseY,
        safeDiamondZ,
        aspect
      });

      setOverlayOpacities({
        cutFlash: state.cutFlash,
        scrim: 0.0,
        whiteout: 0.0,
        veil: 0.0
      });

      if (audio && state.audioOn) {
        audio.updateDroneFlightAudio(p, 0.035, p < 0.72, 0.0, cinData.snowWindIntensity);
        const hbAct = camMod.smoother01((p - 0.715) / 0.08);
        audio.updateDiamondHeartbeatAudio(t, hbAct);
      }

      lightingOpts.dronePos = cinData.droneWorldPos;
      lightingOpts.sunsetStr = 0.0;
      lightingOpts.auroraEnv = auroraEnv;
      lightingOpts.spaceMode = 1.0 - camMod.smoother01((p - 0.25) / 0.45);
      lightingOpts.reentryHeat = cinData.mesospherePlasma;
      lightingOpts.darkFactor = darkFactor;
      engine.updateActLighting(lightingOpts);

      renderOpts.darkFactor = darkFactor;
      renderOpts.auroraEnv = auroraEnv;
      renderOpts.warmGrade = 0.20;
      renderOpts.spaceMode = lightingOpts.spaceMode;
      renderOpts.aberration = Math.max(cinData.mesospherePlasma * 0.22, state.impactPulse * 0.30);
      renderOpts.macroDof = camMod.smoother01((p - 0.72) / 0.10) * 0.45;
      renderOpts.sunGlare = 0.0;
      renderOpts.timeSec = t;

      if (p < camMod.IMPACT_PROGRESS_P && cinData.atmoLayer) {
        nextLens = `LAYER 0${cinData.atmoLayer.index + 1} • ${cinData.atmoLayer.nameEn}`;
        nextAlt = `${Math.round(cinData.atmoAltKm)} KM`;
      } else {
        nextLens = 'THE GIFT OF LIFE';
        nextAlt = 'ORGAN CLOUD 2.0';
      }

      if (state.phase === 'cinema_descent' && p >= 0.945) {
        enterPortalsPhase(false);
      }
    }

    // Render active WebGPU / WebGL2 frame
    engine.renderFrame(renderOpts);

    // Update Zero-Reflow Subtitles & Throttled Telemetry HUD (every 350ms)
    updateSubtitlesForCurrentPhase();

    if (nowMs - lastHudUpdateMs >= 350) {
      lastHudUpdateMs = nowMs;
      const stats = engine.getPerfStats();
      const fpsStr = `${stats.fps || 60} FPS`;
      if (dom.fpsReadout && fpsStr !== lastFpsText) {
        lastFpsText = fpsStr;
        dom.fpsReadout.textContent = fpsStr;
      }
      if (dom.lensReadout && nextLens !== lastLensText) {
        lastLensText = nextLens;
        dom.lensReadout.textContent = nextLens;
      }
      if (dom.altReadout && nextAlt !== lastAltText) {
        lastAltText = nextAlt;
        dom.altReadout.textContent = nextAlt;
      }

      if (state.perfHudOpen && dom.gpuPerfHudBody) {
        const caps = engine.getDeviceCapabilities();
        dom.gpuPerfHudBody.innerHTML =
          `<div>Backend : <span class="text-sky-300">${escapeHtml(engine.gpuBackendLabel)}</span> (${escapeHtml(engine.getQualityTier().toUpperCase())})</div>` +
          `<div>Frame   : <span class="text-emerald-300">${stats.avgMs.toFixed(1)} ms</span> (p95 ${stats.p95Ms.toFixed(1)} ms)</div>` +
          `<div>Draws   : ${stats.drawCalls} | Tris: ${(stats.triangles || 0).toLocaleString('en-US')}</div>` +
          `<div>DPR     : ${(caps.effectiveDpr || 1).toFixed(2)} | MaxTex: ${caps.maxTextureDimension2D}px</div>` +
          `<div>Phase   : ${escapeHtml(state.phase)} | WakeLock: ${wakeLock.isActive() ? 'ON' : 'OFF'}</div>` +
          `<div>Build   : ${BUILD_TAG}</div>`;
      }
    }
  }

  requestAnimationFrame(stepFrame);

  // --------------------------------------------------------------------------
  // 5H. AAA PRE-LOAD LOCK: HYDRATE EVEREST DEM + NASA GLBS + PRECOMPILE WGSL
  // --------------------------------------------------------------------------
  try {
    setGateLoadProgress(
      52,
      'กำลังโหลดแผนที่ดาวเทียม Everest และกองดาวเทียม NASA 3 มิติ...',
      'Streaming Everest DEM & NASA 3D Fleet...'
    );

    const safeTimeout = (ms) => new Promise((r) => setTimeout(r, ms));
    await Promise.race([
      Promise.allSettled([
        everestWorld.waitForReady(),
        spaceDataCenter.waitForReady()
      ]),
      safeTimeout(12000)
    ]);

    setGateLoadProgress(
      84,
      'กำลังคอมไพล์เชดเดอร์ WebGPU TSL เพื่อให้ภาพยนตร์ลื่น 60 FPS...',
      'Pre-compiling WebGPU TSL pipelines for locked 60 FPS...'
    );

    await engine.precompileSceneAsync(scene, camera);

    // Prewarm opening 1989 narration in background
    if (audio) audio.prewarmPrologueVoice();

    state.assetsReady = true;
    if (dom.btnGoOrb) dom.btnGoOrb.disabled = false;
    setGateLoadProgress(
      100,
      'โหลดฉาก 3 มิติและเอนจิน WebGPU พร้อม 100% — ลากหรือแตะ GO ได้เลยค่ะ',
      'All 3D models & WebGPU shaders ready — slide or tap GO!'
    );
    syncLanguageUi();
    syncQualityUi();
  } catch (warmErr) {
    console.warn('[main] Pre-load lock completed with notice:', warmErr);
    state.assetsReady = true;
    if (dom.btnGoOrb) dom.btnGoOrb.disabled = false;
    setGateLoadProgress(
      100,
      'พร้อมเข้าชม Organ Cloud 2.0 — ลากหรือแตะ GO ได้เลยค่ะ',
      'Ready to launch Organ Cloud 2.0 — slide or tap GO!'
    );
    syncLanguageUi();
  }
}

bootOrganCloudEngine();
