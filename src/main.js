/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Module 1 of 10 — 100% Complete Standalone Orchestrator)
 * Build   : BUILD 20:57 (?v=20261231-1045 — Ultra-Smooth GPU-Composited
 *           3-Stop Locked Quality Slider [ECO / HIGH / ULTRA] & Zero-Stutter Switch)
 * ============================================================================
 */

const BUILD_TAG = 'BUILD 20:57';
const _urlModuleBust = (() => {
  try {
    const sp = new URLSearchParams(window.location.search || '');
    const cb = sp.get('_cb') || sp.get('v') || '';
    return cb ? `&cb=${encodeURIComponent(cb)}` : '';
  } catch (_) {
    return '';
  }
})();
const MODULE_CACHE_VER = `?v=20261231-1045${_urlModuleBust}`;

// Mark main module parsed immediately so Pre-Boot Watchdog tracks real init errors
try {
  window.__COERJ_MAIN_BOOTED = true;
} catch (_) {}

function reportFatalToBoundary(stageLabel, err) {
  const msg = (err && (err.message || String(err))) || 'Unknown engine error';
  console.error(`[main.js | ${BUILD_TAG} | ${stageLabel}]`, err);
  if (typeof window.__COERJ_REPORT_BOOT_ERR === 'function') {
    window.__COERJ_REPORT_BOOT_ERR(`[${BUILD_TAG} | ${stageLabel}] ${msg}`);
  }
}

// ============================================================================
// 1. AUTHORITATIVE 3-PORTAL DIRECTORY & BILINGUAL UI / SUBTITLE SCRIPTS
// ============================================================================
const PORTALS_CATALOG = Object.freeze([
  {
    id: 'website',
    indexLabel: '01',
    url: './website.html',
    external: false,
    accentColor: '#38bdf8',
    accentHex: 0x38bdf8,
    ringHex: 0x7dd3fc,
    tabTh: 'เว็บไซต์หลัก',
    tabEn: 'Main Website',
    tagTh: 'PORTAL 01 • 3D ANATOMY & KNOWLEDGE HUB',
    tagEn: 'PORTAL 01 • 3D ANATOMY & KNOWLEDGE HUB',
    titleTh: 'ศูนย์รวมความรู้การบริจาคและปลูกถ่ายอวัยวะ',
    titleEn: 'Organ Donation & Transplantation Knowledge Hub',
    descTh:
      'สำรวจกายวิภาค 3 มิติครบทั้ง 8 อวัยวะสำคัญ เรียนรู้กระบวนการบริจาคอวัยวะ การดูแลผู้ป่วยปลูกถ่าย และคลังความรู้ดิจิทัลที่เข้าถึงได้ทุกที่ทุกเวลา',
    descEn:
      'Explore interactive 3D anatomy across all eight vital organs, learn organ donation pathways, transplant care, and digital clinical resources anytime, anywhere.',
    ctaTh: 'เข้าสู่เว็บไซต์หลัก',
    ctaEn: 'Enter Main Website'
  },
  {
    id: 'aiskilllab',
    indexLabel: '02',
    url: 'https://learn.coerj.com/',
    external: true,
    accentColor: '#2dd4bf',
    accentHex: 0x2dd4bf,
    ringHex: 0x5eead4,
    tabTh: 'AI Skill Lab',
    tabEn: 'AI Skill Lab',
    tagTh: 'PORTAL 02 • E-LEARNING & AI SIMULATION',
    tagEn: 'PORTAL 02 • E-LEARNING & AI SIMULATION',
    titleTh: 'ห้องปฏิบัติการ AI Skill Lab และระบบ e-Learning',
    titleEn: 'AI Skill Lab & Interactive e-Learning Academy',
    descTh:
      'ฝึกฝนทักษะการสื่อสารกับครอบครัวผู้บริจาคด้วยหลัก SPIKES & Decoupling จำลองสถานการณ์จริงด้วย AI อัจฉริยะ และสะสมชั่วโมงเรียนออนไลน์',
    descEn:
      'Practice donor family communication with SPIKES & Decoupling, train through real-world AI simulations, and earn certified e-Learning hours.',
    ctaTh: 'เข้าสู่ AI Skill Lab',
    ctaEn: 'Open AI Skill Lab'
  },
  {
    id: 'program',
    indexLabel: '03',
    url: './conference.html',
    external: false,
    accentColor: '#818cf8',
    accentHex: 0x818cf8,
    ringHex: 0xa5b4fc,
    tabTh: 'Program',
    tabEn: 'Program',
    tagTh: 'PORTAL 03 • ACADEMIC CONFERENCE & TRAINING',
    tagEn: 'PORTAL 03 • ACADEMIC CONFERENCE & TRAINING',
    titleTh: 'โครงการประชุมวิชาการและฝึกอบรมประจำปี',
    titleEn: 'Annual Academic Conference & Training Programs',
    descTh:
      'ติดตามกำหนดการประชุมวิชาการ โครงการอบรมเชิงปฏิบัติการ ดาวน์โหลดหนังสือเชิญและเอกสาร PDF พร้อมลิงก์ลงทะเบียน Onsite ได้ทันที',
    descEn:
      'Follow annual academic conferences and clinical workshops, download official invitation letters and schedules (PDF), and register onsite.',
    ctaTh: 'เปิดดู Program',
    ctaEn: 'View Program'
  }
]);

// Synchronized Prologue Subtitles (0.00 -> 1.00 of 1989 Paper Airplane Prologue)
const PROLOGUE_SUBTITLES = {
  th: [
    {
      start: 0.00,
      end: 0.44,
      text: 'หลายปีมาแล้ว ตั้งแต่ปี 1989...'
    },
    {
      start: 0.44,
      end: 1.00,
      text: 'เมื่อโรงพยาบาลราชวิถี สามารถผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันเป็นแห่งแรกของประเทศไทย'
    }
  ],
  en: [
    {
      start: 0.00,
      end: 0.36,
      text: 'Many years ago, since 1989...'
    },
    {
      start: 0.36,
      end: 1.00,
      text: 'when Rajavithi Hospital achieved Thailand’s first simultaneous heart and lung transplantation.'
    }
  ]
};

// Synchronized 3-Act Unified Subtitles (0.00 -> 1.00 aligned 1:1 with keynoteAudio.js acts)
const UNIFIED_SUBTITLES = {
  th: [
    {
      start: 0.00,
      end: 0.16,
      text: 'และในวันนี้ ปี 2027 สืบสานความเป็นที่หนึ่ง แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์'
    },
    {
      start: 0.16,
      end: 0.31,
      text: 'ขอต้อนรับทุกท่านเข้าสู่ Organ Cloud 2.0 ศูนย์รวมความรู้ด้านการรับบริจาคอวัยวะและการปลูกถ่ายอวัยวะ ที่ผสานเทคโนโลยีดิจิทัลให้เข้าถึงได้ทุกที่ทุกเวลา'
    },
    {
      start: 0.31,
      end: 0.44,
      text: 'สำรวจกายวิภาค 3 มิติ ครบทั้ง 8 อวัยวะ และเรียนรู้ความสำคัญของการบริจาคอวัยวะ'
    },
    {
      start: 0.44,
      end: 0.57,
      text: 'พร้อมระบบ e-Learning ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริงในห้องปฏิบัติการ AI Skill Lab'
    },
    {
      start: 0.57,
      end: 0.67,
      text: 'รวมถึงติดตามกำหนดการประชุมวิชาการ และโครงการอบรมที่จัดต่อเนื่องทุกปี'
    },
    {
      start: 0.67,
      end: 0.84,
      text: 'เพราะการบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึง 8 ชีวิต'
    },
    {
      start: 0.84,
      end: 1.00,
      text: 'ท่านเลือกเข้าสู่ประสบการณ์แต่ละส่วน ทั้งเว็บไซต์หลัก AI Skill Lab และ Program ได้ที่หน้าจอนี้เลยค่ะ ขอบคุณค่ะ'
    }
  ],
  en: [
    {
      start: 0.00,
      end: 0.16,
      text: 'And today, in 2027, continuing our legacy as Thailand’s first, a light of knowledge connects us all—by the Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services.'
    },
    {
      start: 0.16,
      end: 0.31,
      text: 'Welcome to Organ Cloud 2.0, your central hub for organ donation and organ transplantation knowledge, uniting digital technology for access anytime, anywhere.'
    },
    {
      start: 0.31,
      end: 0.44,
      text: 'Explore three-dimensional anatomy across all eight vital organs and learn the true significance of organ donation.'
    },
    {
      start: 0.44,
      end: 0.57,
      text: 'Advance through our e-Learning system to practice communication skills and real-world simulations in the AI Skill Lab,'
    },
    {
      start: 0.57,
      end: 0.67,
      text: 'and follow our annual academic conferences and ongoing training programs.'
    },
    {
      start: 0.67,
      end: 0.84,
      text: 'Because organ donation is one of the greatest acts of generosity—one donor can give a new breath of life to up to eight people.'
    },
    {
      start: 0.84,
      end: 1.00,
      text: 'You can explore each experience—our Main Website, the AI Skill Lab, and the Program—right here on this screen. Thank you.'
    }
  ]
};

const UI_TEXT = {
  th: {
    gateSubtitle: 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    cycleTier: 'สลับ',
    readyMain: 'SLIDE TO GO',
    readySub: 'เลื่อนลูกแก้วหรือแตะเพื่อเริ่มต้น',
    readyOrb: 'GO',
    readyOrbSub: 'READY',
    statusReady: 'เอนจิน 3 มิติและเสียงบรรยายพร้อมทำงาน 100% แล้วค่ะ',
    audioHint: 'แนะนำเปิดเสียง / ใส่หูฟัง เพื่อประสบการณ์ภาพยนตร์ IMAX และเสียงบรรยาย 24kHz',
    visitorLabel: 'ผู้เข้าชมสะสม:',
    skip: 'ข้าม',
    skipGate: 'ข้าม →',
    replayFlight: '↺ ชมการเดินทางอีกครั้ง',
    creditsBtn: '© เครดิตและข้อกำหนดการใช้งาน',
    footerShort:
      '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ • สงวนลิขสิทธิ์',
    ctaHint: 'เลื่อนลูกแก้วหรือแตะเพื่อเข้าสู่หน้าเว็บ →',
    modeDark: '☾ โหมดมืด',
    modeLight: '☀ โหมดสว่าง',
    creditSup: 'โรงพยาบาลราชวิถี • ผ่าตัดเปลี่ยนหัวใจและปอดแห่งแรกของประเทศไทย'
  },
  en: {
    gateSubtitle: 'Center of Excellence in Organ Transplantation, Rajavithi Hospital',
    cycleTier: 'Switch',
    readyMain: 'SLIDE TO GO',
    readySub: 'DRAG ORB OR TAP TO BEGIN',
    readyOrb: 'GO',
    readyOrbSub: 'READY',
    statusReady: '3D WebGPU engine & 24kHz cinema narration ready.',
    audioHint: 'Sound / headphones recommended for IMAX spatial audio & 24kHz narration.',
    visitorLabel: 'Total Visitors:',
    skip: 'Skip',
    skipGate: 'Skip →',
    replayFlight: '↺ Replay Journey',
    creditsBtn: '© Credits & Licensing',
    footerShort:
      '© 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital • All Rights Reserved',
    ctaHint: 'Slide orb or tap to enter portal →',
    modeDark: '☾ Dark Mode',
    modeLight: '☀ Light Mode',
    creditSup: 'RAJAVITHI HOSPITAL • THAILAND’S FIRST HEART-LUNG TRANSPLANT'
  }
};

// ============================================================================
// 2. SAFE UTILITY HELPERS
// ============================================================================
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function withTimeout(promise, ms, fallbackVal = null) {
  let timer = null;
  return Promise.race([
    Promise.resolve(promise).catch(() => fallbackVal),
    new Promise((resolve) => {
      timer = setTimeout(() => resolve(fallbackVal), ms);
    })
  ]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function buildPortalHref(portal, lang, theme) {
  if (!portal || !portal.url) return './website.html';
  if (portal.external) {
    // External AI Skill Lab URL stays exact https://learn.coerj.com/
    return portal.url;
  }
  try {
    const u = new URL(portal.url, window.location.href);
    u.searchParams.set('lang', lang);
    u.searchParams.set('theme', theme);
    return `${portal.url}${u.search}`;
  } catch (_) {
    return `${portal.url}?lang=${encodeURIComponent(lang)}&theme=${encodeURIComponent(theme)}`;
  }
}

/**
 * YouTube-Style Dual-Layer Mobile Screen Keep-Awake Controller:
 *   1) Primary : Native Screen Wake Lock API (`navigator.wakeLock.request('screen')`)
 *                with automatic re-acquisition on `visibilitychange`, `fullscreenchange`,
 *                window focus, and next user gesture if OS drops the lock.
 *   2) Fallback: Silent 1-FPS hidden inline `<video playsinline muted>` activated ONLY
 *                when native Wake Lock is unsupported/rejected (e.g. older iOS / LINE / FB WebView).
 */
function createScreenWakeLockController() {
  let wakeLockSentinel = null;
  let wantAwake = false;
  let fallbackVideo = null;
  let fallbackTimer = null;
  let modeLabel = 'OFF'; // 'NATIVE' | 'VIDEO_FALLBACK' | 'OFF'
  let acquiring = false;

  function stopVideoFallback() {
    if (fallbackTimer) {
      clearInterval(fallbackTimer);
      fallbackTimer = null;
    }
    if (fallbackVideo) {
      try {
        fallbackVideo.pause();
        fallbackVideo.srcObject = null;
        if (fallbackVideo.parentNode) fallbackVideo.parentNode.removeChild(fallbackVideo);
      } catch (_) {}
      fallbackVideo = null;
    }
  }

  function startVideoFallback() {
    if (fallbackVideo) {
      try {
        if (fallbackVideo.paused) fallbackVideo.play().catch(() => {});
      } catch (_) {}
      return true;
    }
    try {
      const cv = document.createElement('canvas');
      cv.width = 2;
      cv.height = 2;
      const ctx = cv.getContext('2d');
      if (!ctx || typeof cv.captureStream !== 'function') return false;

      let toggle = false;
      const tickPixel = () => {
        toggle = !toggle;
        ctx.fillStyle = toggle ? '#010101' : '#020202';
        ctx.fillRect(0, 0, 2, 2);
      };
      tickPixel();

      const stream = cv.captureStream(1);
      const vid = document.createElement('video');
      vid.setAttribute('playsinline', '');
      vid.setAttribute('webkit-playsinline', '');
      vid.muted = true;
      vid.autoplay = true;
      vid.loop = true;
      vid.srcObject = stream;
      vid.style.cssText =
        'position:fixed;width:1px;height:1px;opacity:0.001;pointer-events:none;bottom:0;right:0;z-index:-1;';
      document.body.appendChild(vid);

      const p = vid.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (wantAwake && !wakeLockSentinel) {
            modeLabel = 'VIDEO_FALLBACK';
          }
        }).catch(() => {
          stopVideoFallback();
        });
      }
      fallbackVideo = vid;
      fallbackTimer = setInterval(tickPixel, 4000);
      modeLabel = 'VIDEO_FALLBACK';
      return true;
    } catch (_) {
      stopVideoFallback();
      return false;
    }
  }

  async function requestNativeWakeLock() {
    if (!wantAwake || document.visibilityState !== 'visible') return false;
    if (wakeLockSentinel && !wakeLockSentinel.released) {
      modeLabel = 'NATIVE';
      return true;
    }
    if (acquiring) return false;
    if (!navigator.wakeLock || typeof navigator.wakeLock.request !== 'function') {
      return false;
    }
    acquiring = true;
    try {
      const sentinel = await navigator.wakeLock.request('screen');
      if (!wantAwake) {
        try {
          await sentinel.release();
        } catch (_) {}
        return false;
      }
      wakeLockSentinel = sentinel;
      modeLabel = 'NATIVE';
      stopVideoFallback();
      sentinel.addEventListener('release', () => {
        if (wakeLockSentinel === sentinel) {
          wakeLockSentinel = null;
          if (!fallbackVideo) modeLabel = 'OFF';
        }
      });
      return true;
    } catch (_) {
      return false;
    } finally {
      acquiring = false;
    }
  }

  function enable() {
    wantAwake = true;
    // If native Screen Wake Lock API is missing, invoke video fallback synchronously inside user gesture
    if (!navigator.wakeLock || typeof navigator.wakeLock.request !== 'function') {
      if (document.visibilityState === 'visible') {
        startVideoFallback();
      }
      return;
    }
    requestNativeWakeLock().then((ok) => {
      if (!ok && wantAwake && document.visibilityState === 'visible') {
        startVideoFallback();
      }
    });
  }

  function disable() {
    wantAwake = false;
    modeLabel = 'OFF';
    stopVideoFallback();
    if (wakeLockSentinel) {
      const s = wakeLockSentinel;
      wakeLockSentinel = null;
      try {
        s.release().catch(() => {});
      } catch (_) {}
    }
  }

  function handleVisibilityChange() {
    if (document.visibilityState === 'visible' && wantAwake) {
      enable();
    }
  }

  function handleUserInteraction() {
    if (!wantAwake) return;
    if ((!wakeLockSentinel || wakeLockSentinel.released) && !fallbackVideo) {
      enable();
    } else if (fallbackVideo && fallbackVideo.paused) {
      try {
        fallbackVideo.play().catch(() => {});
      } catch (_) {}
    }
  }

  document.addEventListener('visibilitychange', handleVisibilityChange);
  document.addEventListener('fullscreenchange', handleVisibilityChange);
  window.addEventListener('focus', handleVisibilityChange);
  window.addEventListener('pointerdown', handleUserInteraction, { passive: true });
  window.addEventListener('touchstart', handleUserInteraction, { passive: true });

  return {
    enable,
    disable,
    getStatus: () => modeLabel,
    dispose() {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('fullscreenchange', handleVisibilityChange);
      window.removeEventListener('focus', handleVisibilityChange);
      window.removeEventListener('pointerdown', handleUserInteraction);
      window.removeEventListener('touchstart', handleUserInteraction);
      disable();
    }
  };
}

// ============================================================================
// 3. MAIN ASYNC BOOTSTRAPPER
// ============================================================================
async function bootOrganCloudEngine() {
  // 3A. Load All Modular Engine & World Files with Synchronized Cache-Busting
  let rendererMod;
  let camMod;
  let droneMod;
  let everestMod;
  let spaceMod;
  let diamondMod;
  let audioMod;

  const importTagged = async (relPath) => {
    const fullPath = `${relPath}${MODULE_CACHE_VER}`;
    try {
      return await import(fullPath);
    } catch (e) {
      const m = (e && (e.message || String(e))) || 'Import failed';
      throw new Error(`${fullPath} -> ${m}`);
    }
  };

  try {
    [
      rendererMod,
      camMod,
      droneMod,
      everestMod,
      spaceMod,
      diamondMod,
      audioMod
    ] = await Promise.all([
      importTagged('./engine/renderer.js'),
      importTagged('./engine/cameraDirector.js'),
      importTagged('./world/droneAero.js'),
      importTagged('./world/everestWorld.js'),
      importTagged('./world/spaceDataCenter.js'),
      importTagged('./world/diamondPortal.js'),
      importTagged('./audio/keynoteAudio.js')
    ]);
  } catch (importErr) {
    reportFatalToBoundary('import:modules', importErr);
    return;
  }

  const {
    detectDevicePerformanceTier,
    createWebGPUUltraEngine,
    showEngineErrorBoundary
  } = rendererMod;
  const {
    createCameraDirector,
    ORBITAL_TAKEOFF_DURATION,
    PAPER_PROLOGUE_DURATION,
    ATMOSPHERE_LAYERS,
    IMPACT_PROGRESS_P,
    clamp01,
    smoother01
  } = camMod;
  const { createAeroDrone } = droneMod;
  const { createEverestWorld } = everestMod;
  const { createSpaceDataCenter } = spaceMod;
  const { createDiamondAndPortalWorld } = diamondMod;
  const { createKeynoteAudioEngine } = audioMod;

  // 3B. DOM References
  const dom = {
    stageHost: document.getElementById('stageHost'),
    dayScrim: document.getElementById('dayScrim'),
    whiteoutOverlay: document.getElementById('whiteoutOverlay'),
    cutFlashOverlay: document.getElementById('cutFlashOverlay'),
    sceneFadeVeil: document.getElementById('sceneFadeVeil'),
    openingCreditOverlay: document.getElementById('openingCreditOverlay'),
    creditSup: document.getElementById('creditSup'),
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
    gateQualityLabels: Array.from(document.querySelectorAll('[data-quality-step]')),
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
    gpuPerfHud: document.getElementById('gpuPerfHud'),
    btnClosePerfHud: document.getElementById('btnClosePerfHud'),
    gpuPerfHudBody: document.getElementById('gpuPerfHudBody'),
    toastBox: document.getElementById('toastBox')
  };

  // 3C. Read Initial URL & LocalStorage Preferences (Supports ?view=cards, ?lang=, ?theme=)
  const urlParams = new URLSearchParams(window.location.search || '');
  const paramLang = String(urlParams.get('lang') || '').toLowerCase();
  const savedLang = (() => {
    try {
      return localStorage.getItem('rjcloud_lang_v2') || 'th';
    } catch (_) {
      return 'th';
    }
  })();
  const initialLang =
    paramLang === 'en' || paramLang === 'th' ? paramLang : savedLang === 'en' ? 'en' : 'th';

  const paramTheme = String(urlParams.get('theme') || '').toLowerCase();
  const savedTheme = (() => {
    try {
      return localStorage.getItem('rjcloud_theme_v2') || localStorage.getItem('rjcloud_theme_v3') || 'light';
    } catch (_) {
      return 'light';
    }
  })();
  const initialTheme =
    paramTheme === 'dark' || paramTheme === 'light'
      ? paramTheme
      : savedTheme === 'dark'
        ? 'dark'
        : 'light';

  const startDirectlyAtPortals =
    urlParams.get('view') === 'cards' || urlParams.get('skip') === '1';

  // 3D. Authoritative Application State
  const state = {
    lang: initialLang,
    theme: initialTheme,
    phase: 'pearl_gate', // 'pearl_gate' | 'paper_prologue' | 'orbital_takeoff' | 'cinema_descent' | 'portals'
    engineReady: false,
    qualityTier: 'ultra',
    ultra: true,
    userOverrodeQuality: false,
    deviceTierInfo: null,
    audioOn: true,
    bgmActive: false,
    voicePlaying: false,
    subtitlesOn: true,
    activePortalIdx: 0,
    perfHudOpen: false,

    // Cinema Timeline & Physics State
    autoFly: true,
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
    camMode: 'auto',
    impactTriggered: false,
    impactPulse: 0.0,
    impactShock: 0.0,
    cutFlash: 0.0,
    orbitalVoiceTriggered: false,

    // Pointer Parallax
    mouseX: 0.0,
    mouseY: 0.0,
    smoothMouseX: 0.0,
    smoothMouseY: 0.0
  };

  let toastTimer = null;
  function showToast(msg) {
    if (!dom.toastBox) return;
    dom.toastBox.textContent = String(msg || '');
    dom.toastBox.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toastBox.classList.remove('show');
    }, 2400);
  }

  function setLoadProgress(pct, statusTh, statusEn) {
    const p = Math.max(0, Math.min(100, Math.round(pct)));
    if (dom.gateProgressPct && !state.engineReady) {
      dom.gateProgressPct.textContent = `${p}%`;
    }
    if (dom.goHeroTrack && !state.engineReady) {
      dom.goHeroTrack.style.setProperty('--slide-pct', (0.08 + (p / 100) * 0.22).toFixed(3));
    }
    if (dom.gateStatusText && (statusTh || statusEn)) {
      dom.gateStatusText.textContent = state.lang === 'en' ? statusEn || statusTh : statusTh;
    }
  }

  // 3E. Theme & Language Synchronization
  function applyTheme(nextTheme, persist = true) {
    state.theme = nextTheme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#040914' : '#e6ebf0');
    }
    if (dom.themeIconSun) dom.themeIconSun.classList.toggle('hidden', state.theme === 'dark');
    if (dom.themeIconMoon) dom.themeIconMoon.classList.toggle('hidden', state.theme !== 'dark');
    if (dom.btnThemeSwitch) {
      dom.btnThemeSwitch.style.removeProperty('--theme-x');
      dom.btnThemeSwitch.setAttribute('aria-pressed', state.theme === 'dark' ? 'true' : 'false');
    }
    if (dom.btnPortalThemeQuick) {
      const t = UI_TEXT[state.lang] || UI_TEXT.th;
      dom.btnPortalThemeQuick.textContent = state.theme === 'dark' ? t.modeLight : t.modeDark;
    }
    if (persist) {
      try {
        localStorage.setItem('rjcloud_theme_v2', state.theme);
        localStorage.setItem('rjcloud_theme_v3', state.theme);
      } catch (_) {}
    }
    if (state.phase === 'portals') {
      renderActivePortalCard();
    }
  }

  function applyLanguage(nextLang, persist = true) {
    state.lang = nextLang === 'en' ? 'en' : 'th';
    document.documentElement.setAttribute('lang', state.lang);
    const t = UI_TEXT[state.lang] || UI_TEXT.th;

    if (dom.btnLangTh && dom.btnLangEn) {
      const isEn = state.lang === 'en';
      dom.btnLangTh.className = isEn
        ? 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold opacity-70 hover:opacity-100 transition'
        : 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold bg-sky-500 text-white shadow-sm transition';
      dom.btnLangEn.className = isEn
        ? 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold bg-sky-500 text-white shadow-sm transition'
        : 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold opacity-70 hover:opacity-100 transition';
    }

    if (dom.gateSubtitle) dom.gateSubtitle.textContent = t.gateSubtitle;
    if (dom.btnCycleTierGate) dom.btnCycleTierGate.textContent = t.cycleTier;
    if (dom.gateAudioHint) dom.gateAudioHint.textContent = t.audioHint;
    if (dom.btnGateSkip) dom.btnGateSkip.textContent = t.skipGate;
    if (dom.skipIntroLabel) dom.skipIntroLabel.textContent = t.skip;
    if (dom.btnReplayFlight) dom.btnReplayFlight.textContent = t.replayFlight;
    if (dom.btnOpenIpModal) dom.btnOpenIpModal.textContent = t.creditsBtn;
    if (dom.portalFooterShort) dom.portalFooterShort.textContent = t.footerShort;
    if (dom.creditSup) dom.creditSup.textContent = t.creditSup;
    if (dom.btnPortalThemeQuick) {
      dom.btnPortalThemeQuick.textContent = state.theme === 'dark' ? t.modeLight : t.modeDark;
    }

    if (dom.gateVisitorWrap) {
      const sp = dom.gateVisitorWrap.querySelector('span');
      if (sp) sp.textContent = t.visitorLabel;
    }

    if (state.engineReady) {
      if (dom.goTrackMainText) dom.goTrackMainText.textContent = t.readyMain;
      if (dom.goTrackSubText) dom.goTrackSubText.textContent = t.readySub;
      if (dom.gateProgressPct) dom.gateProgressPct.textContent = t.readyOrb;
      if (dom.gateOrbSub) dom.gateOrbSub.textContent = t.readyOrbSub;
      if (dom.gateStatusText) dom.gateStatusText.textContent = t.statusReady;
    }

    if (persist) {
      try {
        localStorage.setItem('rjcloud_lang_v2', state.lang);
      } catch (_) {}
    }

    renderPortalRailButtons();
    renderActivePortalCard();
    if (audio && state.phase === 'pearl_gate') {
      audio.prewarmPrologueVoice();
      audio.prewarmWelcomeVoice();
    }
  }

  // Apply initial theme & language right away before heavy GPU work
  applyTheme(state.theme, false);

  // 3F. Visitor Counter Hydration (Cloudflare Worker KV)
  async function hydrateVisitorCounter() {
    const apiBase = window.__COERJ_VISITOR_API;
    if (!apiBase || !dom.gateVisitorCount) {
      if (dom.gateVisitorWrap) dom.gateVisitorWrap.classList.add('hidden');
      return;
    }
    try {
      let alreadyHit = false;
      try {
        alreadyHit = sessionStorage.getItem('rjcloud_visited_v2') === '1';
      } catch (_) {}
      const action = alreadyHit ? 'get' : 'hit';
      const res = await withTimeout(fetch(`${apiBase}?action=${action}`), 4000, null);
      if (res && res.ok) {
        const data = await res.json();
        if (data && typeof data.count === 'number') {
          dom.gateVisitorCount.textContent = data.count.toLocaleString();
          if (!alreadyHit) {
            try {
              sessionStorage.setItem('rjcloud_visited_v2', '1');
            } catch (_) {}
          }
          return;
        }
      }
      dom.gateVisitorCount.textContent = '2,027+';
    } catch (_) {
      dom.gateVisitorCount.textContent = '2,027+';
    }
  }
  hydrateVisitorCounter();

  // 3G. Detect Device GPU Performance Tier (Bounded to 2.5s so boot never stalls)
  setLoadProgress(12, 'กำลังตรวจสอบการ์ดจอ WebGPU...', 'Detecting WebGPU hardware tier...');
  const fallbackTierInfo = {
    tier: 'high',
    score: 68,
    hasWebGPU: Boolean(navigator.gpu),
    isSoftwareGpu: false,
    isMobile: /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || ''),
    isSmartphone: /Android.*Mobile|iPhone|iPod/i.test(navigator.userAgent || ''),
    gpuName: navigator.gpu ? 'WebGPU GPU' : 'WebGL2 GPU'
  };
  const tierInfo =
    (await withTimeout(detectDevicePerformanceTier(), 2500, fallbackTierInfo)) || fallbackTierInfo;
  state.deviceTierInfo = tierInfo;
  state.qualityTier = tierInfo.tier || 'high';
  state.ultra = state.qualityTier === 'ultra';

  let pendingQualityTimer = null;
  let pendingQualityTarget = null;

  function syncQualityUI(previewTier = null) {
    const tier = previewTier || state.qualityTier;
    const label = tier.toUpperCase();
    const shiftCss = tier === 'eco' ? '0%' : tier === 'high' ? '50%' : '100%';
    const fillScale = tier === 'eco' ? '0.07' : tier === 'high' ? '0.5' : '1';
    const valNum = tier === 'eco' ? 0 : tier === 'high' ? 1 : 2;

    if (dom.gateQualitySlider) {
      dom.gateQualitySlider.style.setProperty('--q-shift', shiftCss);
      dom.gateQualitySlider.style.setProperty('--q-fill', fillScale);
      dom.gateQualitySlider.setAttribute('aria-valuenow', String(valNum));
      dom.gateQualitySlider.setAttribute('aria-valuetext', label);
    }
    if (dom.gateQualityLabels && dom.gateQualityLabels.length) {
      for (let i = 0; i < dom.gateQualityLabels.length; i++) {
        const btn = dom.gateQualityLabels[i];
        btn.classList.toggle('is-active', btn.getAttribute('data-quality-step') === tier);
      }
    }
    if (dom.btnToggleQuality) dom.btnToggleQuality.textContent = label;
    if (dom.gateGpuPill) {
      const backend = engine ? engine.gpuBackendLabel : tierInfo.hasWebGPU ? 'WebGPU' : 'WebGL2';
      dom.gateGpuPill.textContent = `${backend} • ${label} • ${tierInfo.gpuName || 'GPU'}`;
    }
    if (dom.gateGpuDot) {
      dom.gateGpuDot.className =
        tier === 'ultra'
          ? 'w-2 h-2 rounded-full bg-sky-400 shrink-0'
          : tier === 'high'
            ? 'w-2 h-2 rounded-full bg-emerald-400 shrink-0'
            : 'w-2 h-2 rounded-full bg-amber-400 shrink-0';
    }
  }

  // Commits heavy WebGPU swapchain resize AFTER the 60/120 FPS spring animation glides into lock
  function commitQualityTierSmooth(nextTier, immediate = false) {
    if (nextTier !== 'eco' && nextTier !== 'high' && nextTier !== 'ultra') return;
    state.userOverrodeQuality = true;
    state.qualityTier = nextTier;
    state.ultra = nextTier === 'ultra';
    syncQualityUI(nextTier);

    if (pendingQualityTimer) {
      clearTimeout(pendingQualityTimer);
      pendingQualityTimer = null;
    }
    pendingQualityTarget = null;

    if (!engine || engine.getQualityTier() === nextTier) return;

    if (immediate) {
      engine.applyQualityProfile(nextTier);
      syncQualityUI(state.qualityTier);
      return;
    }

    pendingQualityTarget = nextTier;
    pendingQualityTimer = setTimeout(() => {
      const target = pendingQualityTarget;
      pendingQualityTimer = null;
      pendingQualityTarget = null;
      if (!target || !engine || engine.getQualityTier() === target) return;
      requestAnimationFrame(() => {
        engine.applyQualityProfile(target);
        syncQualityUI(state.qualityTier);
      });
    }, 190);
  }

  function flushPendingQualityTier() {
    if (!pendingQualityTimer) return;
    clearTimeout(pendingQualityTimer);
    pendingQualityTimer = null;
    const target = pendingQualityTarget;
    pendingQualityTarget = null;
    if (target && engine && engine.getQualityTier() !== target) {
      engine.applyQualityProfile(target);
      syncQualityUI(state.qualityTier);
    }
  }

  // 3H. Initialize WebGPU Ultra Engine, Worlds & Studio Audio
  setLoadProgress(28, 'กำลังสร้างเอนจินภาพยนตร์ WebGPU 3 มิติ...', 'Initializing WebGPU 3D Engine...');
  let engine;
  try {
    engine = await createWebGPUUltraEngine({
      hostEl: dom.stageHost,
      state,
      onDeviceLost: (info) => {
        showEngineErrorBoundary(
          state.lang === 'en' ? 'Graphics Context Interrupted' : 'การเชื่อมต่อการ์ดจอถูกขัดจังหวะ',
          state.lang === 'en'
            ? 'Please reload to restore the 3D WebGPU experience.'
            : 'กรุณากดโหลดใหม่เพื่อคืนค่าฉาก 3 มิติ WebGPU ค่ะ',
          state.lang,
          (info && info.message) || 'WebGPU device lost'
        );
      }
    });
  } catch (engineErr) {
    reportFatalToBoundary('init:renderer', engineErr);
    return;
  }

  syncQualityUI();

  setLoadProgress(44, 'กำลังสร้างภูมิประเทศยอดเขาเอเวอเรสต์และสถานีอวกาศ...', 'Building Everest & Orbital Space Worlds...');
  const cameraDirector = createCameraDirector({
    camera: engine.camera,
    dummyLookObj: engine.dummyLookObj,
    getViewportAspect: engine.getViewportAspect,
    getResponsiveFov: engine.getResponsiveFov,
    state
  });
  const aeroDrone = createAeroDrone({ scene: engine.scene, state });
  const everestWorld = createEverestWorld({
    scene: engine.scene,
    glowTex: aeroDrone.glowTex,
    state
  });
  const spaceWorld = createSpaceDataCenter({
    scene: engine.scene,
    camera: engine.camera,
    glowTex: aeroDrone.glowTex,
    state,
    onModelAttached: (wrapper) => {
      engine.precompileObjectAsync(wrapper);
    }
  });
  const diamondWorld = createDiamondAndPortalWorld({
    scene: engine.scene,
    glowTex: aeroDrone.glowTex,
    state
  });
  diamondWorld.setPortalAccent(PORTALS_CATALOG[0]);
  if (typeof engine.syncEcoOptionalLights === 'function') {
    engine.syncEcoOptionalLights();
  }

  function syncAudioAndCcUI() {
    if (dom.btnToggleAudio) {
      dom.btnToggleAudio.textContent = state.audioOn ? '🔊' : '🔇';
    }
    if (dom.gateWaveBars) {
      dom.gateWaveBars.classList.toggle('wave-muted', !state.audioOn);
    }
    if (dom.gateAudioWaveLabel) {
      dom.gateAudioWaveLabel.textContent = state.audioOn ? '24KHZ ON' : 'AUDIO OFF';
    }
    if (dom.gateCcLabel) {
      dom.gateCcLabel.textContent = state.subtitlesOn ? 'CC ON' : 'CC OFF';
    }
    if (dom.btnToggleSubtitles) {
      dom.btnToggleSubtitles.style.opacity = state.subtitlesOn ? '1' : '0.45';
    }
    if (!state.subtitlesOn && dom.cinemaSubtitleBar) {
      dom.cinemaSubtitleBar.classList.remove('visible');
    }
  }

  const audio = createKeynoteAudioEngine({
    state,
    onStateChange: syncAudioAndCcUI
  });
  syncAudioAndCcUI();
  applyLanguage(state.lang, false);

  // Initialize YouTube-Style Screen Wake Lock (locks immediately on Android Chrome,
  // and locks/re-locks inside user gesture on iOS Safari & mobile WebViews)
  const screenWakeLock = createScreenWakeLockController();
  screenWakeLock.enable();

  // ============================================================================
  // 4. BILINGUAL SUBTITLE ENGINE (ZERO-REFLOW, ZERO-DRIFT)
  // ============================================================================
  let lastSubtitleText = '';

  function setSubtitleDisplay(text) {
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

  function pickCueText(cues, frac) {
    if (!Array.isArray(cues)) return '';
    for (let i = 0; i < cues.length; i++) {
      const c = cues[i];
      if (frac >= c.start && frac <= c.end) return c.text;
    }
    return '';
  }

  function updateSubtitlesForFrame() {
    if (!state.subtitlesOn || state.phase === 'pearl_gate') {
      setSubtitleDisplay('');
      return;
    }

    const nar = audio.getNarrationState();
    if (nar && nar.active && nar.phase === 'unified' && nar.duration > 0) {
      const frac = clamp01(nar.currentTime / nar.duration);
      const list = state.lang === 'en' ? UNIFIED_SUBTITLES.en : UNIFIED_SUBTITLES.th;
      setSubtitleDisplay(pickCueText(list, frac));
      return;
    }

    if (state.phase === 'paper_prologue') {
      let frac = clamp01(state.prologueElapsed / PAPER_PROLOGUE_DURATION);
      if (nar && nar.active && nar.phase === 'prologue' && nar.duration > 0.5) {
        frac = clamp01(nar.currentTime / nar.duration);
      }
      const list = state.lang === 'en' ? PROLOGUE_SUBTITLES.en : PROLOGUE_SUBTITLES.th;
      setSubtitleDisplay(pickCueText(list, frac));
      return;
    }

    // Fallback subtitle window when muted during orbital takeoff / descent
    if (!state.audioOn) {
      if (state.phase === 'orbital_takeoff') {
        const u = clamp01(state.takeoffElapsed / ORBITAL_TAKEOFF_DURATION);
        if (u >= 0.35) {
          const frac = clamp01((u - 0.35) / 0.65) * 0.44;
          const list = state.lang === 'en' ? UNIFIED_SUBTITLES.en : UNIFIED_SUBTITLES.th;
          setSubtitleDisplay(pickCueText(list, frac));
          return;
        }
      } else if (state.phase === 'cinema_descent') {
        const frac = 0.44 + clamp01(state.progress) * 0.56;
        const list = state.lang === 'en' ? UNIFIED_SUBTITLES.en : UNIFIED_SUBTITLES.th;
        setSubtitleDisplay(pickCueText(list, frac));
        return;
      }
    }

    setSubtitleDisplay('');
  }

  // ============================================================================
  // 5. ENDING 3-PORTALS RAIL, CARD RENDERER & 1:1 DRAGGABLE LIQUID GLASS UI
  // ============================================================================
  let railSuppressClickUntil = 0;

  function selectPortal(idx, silent = false) {
    const clamped = Math.max(0, Math.min(PORTALS_CATALOG.length - 1, idx | 0));
    state.activePortalIdx = clamped;

    if (dom.portalRailWrap) {
      dom.portalRailWrap.style.setProperty('--active-tab', String(clamped));
      dom.portalRailWrap.style.setProperty('--rail-drag-x', '0px');
    }

    if (dom.portalIndexCol) {
      const btns = dom.portalIndexCol.querySelectorAll('.portal-idx-btn');
      btns.forEach((b, i) => {
        b.classList.toggle('is-active', i === clamped);
        b.setAttribute('aria-selected', i === clamped ? 'true' : 'false');
      });
    }

    const activePortal = PORTALS_CATALOG[clamped];
    diamondWorld.setPortalAccent(activePortal);
    if (!silent) {
      renderActivePortalCard();
    }
  }

  function renderPortalRailButtons() {
    if (!dom.portalIndexCol) return;
    const isEn = state.lang === 'en';
    dom.portalIndexCol.innerHTML = PORTALS_CATALOG.map((p, i) => {
      const act = i === state.activePortalIdx;
      const lbl = isEn ? p.tabEn : p.tabTh;
      return `
        <button
          type="button"
          class="portal-idx-btn ${act ? 'is-active' : ''}"
          data-portal-idx="${i}"
          role="tab"
          aria-selected="${act ? 'true' : 'false'}"
        >
          <span class="font-mono-clean text-[9.5px] opacity-70">${escapeHtml(p.indexLabel)}</span>
          <span class="text-[11px] sm:text-xs font-semibold truncate max-w-full">${escapeHtml(lbl)}</span>
        </button>
      `;
    }).join('');

    dom.portalIndexCol.querySelectorAll('[data-portal-idx]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        if (performance.now() < railSuppressClickUntil) {
          ev.preventDefault();
          return;
        }
        const idx = parseInt(btn.getAttribute('data-portal-idx'), 10) || 0;
        selectPortal(idx);
      });
    });

    if (dom.portalRailWrap) {
      dom.portalRailWrap.style.setProperty('--active-tab', String(state.activePortalIdx));
    }
  }

  function navigateToPortal(portal) {
    if (!portal) return;
    const href = buildPortalHref(portal, state.lang, state.theme);
    window.location.href = href;
  }

  function bindDraggablePortalCta(ctaEl, portal) {
    if (!ctaEl || !portal) return;
    const orb = ctaEl.querySelector('.liquid-cta-orb');
    let down = false;
    let dragged = false;
    let pid = null;
    let startX = 0;
    let maxTravel = 140;
    let curX = 0;
    let suppressClickUntil = 0;

    ctaEl.setAttribute('draggable', 'false');
    ctaEl.addEventListener('dragstart', (ev) => ev.preventDefault());

    const resetOrb = () => {
      down = false;
      dragged = false;
      pid = null;
      ctaEl.classList.remove('is-dragging');
      if (orb) orb.classList.add('is-snapping');
      ctaEl.style.setProperty('--cta-x', '0px');
      ctaEl.style.setProperty('--cta-pct', '0.10');
    };

    ctaEl.addEventListener('pointerdown', (ev) => {
      if (ev.button !== undefined && ev.button !== 0) return;
      down = true;
      dragged = false;
      pid = ev.pointerId;
      startX = ev.clientX;
      curX = 0;
      const rect = ctaEl.getBoundingClientRect();
      const orbW = orb ? orb.getBoundingClientRect().width : 56;
      maxTravel = Math.max(48, rect.width - orbW + 8);
      ctaEl.classList.add('is-dragging');
      if (orb) orb.classList.remove('is-snapping');
      try {
        ctaEl.setPointerCapture(pid);
      } catch (_) {}
    });

    ctaEl.addEventListener('pointermove', (ev) => {
      if (!down || ev.pointerId !== pid) return;
      const dx = ev.clientX - startX;
      if (Math.abs(dx) > 6) dragged = true;
      curX = Math.max(0, Math.min(maxTravel, dx));
      const pct = clamp01(curX / maxTravel);
      ctaEl.style.setProperty('--cta-x', `${curX.toFixed(1)}px`);
      ctaEl.style.setProperty('--cta-pct', (0.10 + pct * 0.90).toFixed(3));
    });

    const finish = (ev) => {
      if (!down || (ev && ev.pointerId !== pid)) return;
      const wasDragged = dragged;
      down = false;
      dragged = false;
      pid = null;
      ctaEl.classList.remove('is-dragging');
      if (orb) orb.classList.add('is-snapping');

      const pct = clamp01(curX / maxTravel);
      if (!wasDragged || pct >= 0.45) {
        suppressClickUntil = performance.now() + 400;
        ctaEl.style.setProperty('--cta-x', `${maxTravel.toFixed(1)}px`);
        ctaEl.style.setProperty('--cta-pct', '1');
        setTimeout(() => navigateToPortal(portal), 140);
      } else {
        ctaEl.style.setProperty('--cta-x', '0px');
        ctaEl.style.setProperty('--cta-pct', '0.10');
      }
    };

    ctaEl.addEventListener('pointerup', finish);
    ctaEl.addEventListener('pointercancel', resetOrb);
    ctaEl.addEventListener('click', (ev) => {
      // Prevent duplicate trigger after pointerup slide/tap, while keeping keyboard Enter working
      if (performance.now() < suppressClickUntil) {
        ev.preventDefault();
        return;
      }
      ev.preventDefault();
      navigateToPortal(portal);
    });
  }

  function renderActivePortalCard() {
    if (!dom.liquidCard2026 || !dom.liquidCardBody) return;
    const p = PORTALS_CATALOG[state.activePortalIdx] || PORTALS_CATALOG[0];
    const isEn = state.lang === 'en';
    const t = UI_TEXT[state.lang] || UI_TEXT.th;
    const href = buildPortalHref(p, state.lang, state.theme);

    dom.liquidCard2026.style.setProperty('--portal-accent', p.accentColor);

    dom.liquidCardBody.innerHTML = `
      <div class="flex items-center justify-between gap-2 font-mono-clean text-[10px] tracking-[0.16em] uppercase">
        <span style="color:${escapeHtml(p.accentColor)};">${escapeHtml(isEn ? p.tagEn : p.tagTh)}</span>
        <span style="color:var(--lg-text-secondary);">${escapeHtml(p.indexLabel)} / 03</span>
      </div>
      <h2 class="font-display text-lg sm:text-2xl font-bold leading-snug m-0" style="color:var(--lg-text-primary);">
        ${escapeHtml(isEn ? p.titleEn : p.titleTh)}
      </h2>
      <p class="text-xs sm:text-[13.5px] leading-relaxed m-0" style="color:var(--lg-text-secondary);">
        ${escapeHtml(isEn ? p.descEn : p.descTh)}
      </p>
      <div class="pt-1.5 flex flex-wrap items-center justify-between gap-3">
        <a
          id="portalPrimaryCta"
          href="${escapeHtml(href)}"
          draggable="false"
          class="liquid-cta-primary"
          style="--cta-x:0px;--cta-pct:0.10;"
        >
          <span class="liquid-cta-wake" aria-hidden="true"></span>
          <span class="lg-lens lg-refract-filter liquid-cta-orb is-snapping" aria-hidden="true">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14"></path>
              <path d="M13 6l6 6-6 6"></path>
            </svg>
          </span>
          <span class="relative z-[2]">${escapeHtml(isEn ? p.ctaEn : p.ctaTh)}</span>
        </a>
        <span class="font-mono-clean text-[10px] opacity-70" style="color:var(--lg-text-secondary);">
          ${escapeHtml(t.ctaHint)}
        </span>
      </div>
    `;

    const ctaEl = document.getElementById('portalPrimaryCta');
    bindDraggablePortalCta(ctaEl, p);
  }

  // 1:1 Pointer-Captured Gliding 3-Tab Portal Rail (Click, Tap & Drag Safe)
  function initDraggablePortalRail() {
    const rail = dom.portalRailWrap;
    if (!rail) return;
    let down = false;
    let dragging = false;
    let pid = null;
    let startX = 0;
    let startIdx = 0;
    let tabWidth = 120;
    let previewIdx = 0;

    const getTabIndexFromClientX = (clientX) => {
      const rect = rail.getBoundingClientRect();
      const innerW = Math.max(1, rect.width - 8);
      const relX = clientX - rect.left - 4;
      const frac = relX / innerW;
      return Math.max(
        0,
        Math.min(PORTALS_CATALOG.length - 1, Math.floor(frac * PORTALS_CATALOG.length))
      );
    };

    rail.addEventListener('pointerdown', (ev) => {
      if (ev.button !== undefined && ev.button !== 0) return;
      down = true;
      dragging = false;
      pid = ev.pointerId;
      startX = ev.clientX;
      startIdx = state.activePortalIdx;
      previewIdx = startIdx;
      const rect = rail.getBoundingClientRect();
      tabWidth = Math.max(40, (rect.width - 8) / PORTALS_CATALOG.length);
    });

    rail.addEventListener('pointermove', (ev) => {
      if (!down || ev.pointerId !== pid) return;
      const dx = ev.clientX - startX;
      if (!dragging && Math.abs(dx) > 6) {
        dragging = true;
        rail.classList.add('is-dragging');
        // Capture pointer ONLY once drag threshold is crossed so normal clicks never get swallowed
        try {
          rail.setPointerCapture(pid);
        } catch (_) {}
      }
      if (!dragging) return;

      const minDrag = -startIdx * tabWidth;
      const maxDrag = (PORTALS_CATALOG.length - 1 - startIdx) * tabWidth;
      const clampedDx = Math.max(minDrag, Math.min(maxDrag, dx));
      rail.style.setProperty('--rail-drag-x', `${clampedDx.toFixed(1)}px`);

      const exactIdx = startIdx + clampedDx / tabWidth;
      const nearest = Math.max(0, Math.min(PORTALS_CATALOG.length - 1, Math.round(exactIdx)));
      if (nearest !== previewIdx) {
        previewIdx = nearest;
        diamondWorld.setPortalAccent(PORTALS_CATALOG[nearest]);
        if (dom.portalIndexCol) {
          dom.portalIndexCol.querySelectorAll('.portal-idx-btn').forEach((b, i) => {
            b.classList.toggle('is-active', i === nearest);
          });
        }
      }
    });

    const finish = (ev) => {
      if (!down || (ev && ev.pointerId !== pid)) return;
      const wasDragging = dragging;
      down = false;
      dragging = false;
      pid = null;
      rail.classList.remove('is-dragging');

      railSuppressClickUntil = performance.now() + 300;
      if (wasDragging) {
        selectPortal(previewIdx);
      } else if (ev) {
        const btn = ev.target && ev.target.closest ? ev.target.closest('[data-portal-idx]') : null;
        const tappedIdx = btn
          ? parseInt(btn.getAttribute('data-portal-idx'), 10)
          : getTabIndexFromClientX(ev.clientX);
        selectPortal(Number.isFinite(tappedIdx) ? tappedIdx : state.activePortalIdx);
      }
    };

    const cancel = () => {
      if (!down) return;
      down = false;
      dragging = false;
      pid = null;
      rail.classList.remove('is-dragging');
      rail.style.setProperty('--rail-drag-x', '0px');
      selectPortal(state.activePortalIdx, true);
    };

    rail.addEventListener('pointerup', finish);
    rail.addEventListener('pointercancel', cancel);
  }

  // Credits & CC-BY-4.0 Attribution Modal
  function renderIpModalContent() {
    if (!dom.portalIpModal) return;
    const isEn = state.lang === 'en';
    dom.portalIpModal.innerHTML = `
      <div class="lg-card w-full max-w-lg rounded-[28px] p-6 space-y-4 text-left relative">
        <div class="flex items-center justify-between gap-2 border-b border-white/20 pb-3">
          <div>
            <div class="font-mono-clean text-[10px] tracking-[0.18em] uppercase text-sky-400">
              ORGAN CLOUD 2.0 • ${BUILD_TAG}
            </div>
            <h3 class="font-display text-lg font-bold m-0 mt-0.5" style="color:var(--lg-text-primary);">
              ${isEn ? 'Credits, 3D Assets & Usage Terms' : 'เครดิต ข้อมูลลิขสิทธิ์ และข้อกำหนดการใช้งาน'}
            </h3>
          </div>
          <button id="btnCloseIpModal" type="button" class="lg-icon-btn w-8 h-8 rounded-full text-xs">✕</button>
        </div>
        <div class="text-xs leading-relaxed space-y-2.5 max-h-[60vh] overflow-y-auto pr-1" style="color:var(--lg-text-secondary);">
          <p class="m-0">
            <strong style="color:var(--lg-text-primary);">${isEn ? 'Owner:' : 'เจ้าของโครงการ:'}</strong>
            ${
              isEn
                ? 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services, Ministry of Public Health, Thailand.'
                : 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ กระทรวงสาธารณสุข'
            }
          </p>
          <p class="m-0">
            <strong style="color:var(--lg-text-primary);">${isEn ? '3D Spacecraft & Scientific Imagery:' : 'โมเดล 3 มิติและข้อมูลวิทยาศาสตร์:'}</strong>
            NASA 3D Resources (TDRS, GOES-R, Landsat 8, Lunar Gateway Core), Esri World Imagery &amp; AWS Elevation Tiles (Mount Everest 27.9881°N 86.9250°E), Astronaut 3D model (CC-BY-4.0), and WebGPU TSL Procedural Shaders.
          </p>
          <p class="m-0">
            <strong style="color:var(--lg-text-primary);">${isEn ? 'Educational Use:' : 'วัตถุประสงค์เพื่อการศึกษา:'}</strong>
            ${
              isEn
                ? 'Created to advance public awareness and multidisciplinary clinical education in organ donation and transplantation.'
                : 'พัฒนาขึ้นเพื่อเผยแพร่องค์ความรู้และสนับสนุนการศึกษาบุคลากรทางการแพทย์ด้านการรับบริจาคและปลูกถ่ายอวัยวะ'
            }
          </p>
        </div>
      </div>
    `;
    const closeBtn = document.getElementById('btnCloseIpModal');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => dom.portalIpModal.classList.add('hidden'));
    }
  }

  // ============================================================================
  // 6. PEARL GATE 1:1 DRAGGABLE CONTROLS (GO ORB, QUALITY SLIDER, THEME SWITCH)
  // ============================================================================
  let prologueLaunchLocked = false;

  function initDraggableGoSlider() {
    const track = dom.goHeroTrack;
    const orb = dom.btnGoOrb;
    if (!track || !orb) return;

    let down = false;
    let dragged = false;
    let pid = null;
    let startX = 0;
    let maxTravel = 240;
    let curX = 0;

    orb.setAttribute('draggable', 'false');
    track.addEventListener('dragstart', (ev) => ev.preventDefault());

    const begin = (ev) => {
      if (!state.engineReady || state.phase !== 'pearl_gate' || prologueLaunchLocked) return;
      if (ev.button !== undefined && ev.button !== 0) return;
      down = true;
      dragged = false;
      pid = ev.pointerId;
      startX = ev.clientX;
      curX = 0;
      const trRect = track.getBoundingClientRect();
      const orbRect = orb.getBoundingClientRect();
      maxTravel = Math.max(80, trRect.width - orbRect.width + 12);
      orb.classList.add('is-dragging');
      orb.classList.remove('is-snapping');
      try {
        track.setPointerCapture(pid);
      } catch (_) {}
    };

    const move = (ev) => {
      if (!down || ev.pointerId !== pid) return;
      const dx = ev.clientX - startX;
      if (Math.abs(dx) > 6) dragged = true;
      curX = Math.max(0, Math.min(maxTravel, dx));
      const pct = clamp01(curX / maxTravel);
      orb.style.setProperty('--knob-x', `${curX.toFixed(1)}px`);
      track.style.setProperty('--slide-pct', (0.08 + pct * 0.92).toFixed(3));
    };

    const end = (ev) => {
      if (!down || (ev && ev.pointerId !== pid)) return;
      down = false;
      pid = null;
      orb.classList.remove('is-dragging');
      orb.classList.add('is-snapping');

      const pct = clamp01(curX / maxTravel);
      if (!dragged || pct >= 0.45) {
        orb.style.setProperty('--knob-x', `${maxTravel.toFixed(1)}px`);
        track.style.setProperty('--slide-pct', '1');
        startExperience();
      } else {
        orb.style.setProperty('--knob-x', '0px');
        track.style.setProperty('--slide-pct', '0.08');
      }
    };

    const cancel = () => {
      if (!down) return;
      down = false;
      dragged = false;
      pid = null;
      orb.classList.remove('is-dragging');
      orb.classList.add('is-snapping');
      orb.style.setProperty('--knob-x', '0px');
      track.style.setProperty('--slide-pct', '0.08');
    };

    track.addEventListener('pointerdown', begin);
    track.addEventListener('pointermove', move);
    track.addEventListener('pointerup', end);
    track.addEventListener('pointercancel', cancel);
  }

  function initDraggableQualitySlider() {
    const slider = dom.gateQualitySlider;
    if (!slider) return;
    const TIERS = ['eco', 'high', 'ultra'];
    let down = false;
    let pid = null;
    let lockedTier = state.qualityTier || 'ultra';

    const tierFromClientX = (clientX) => {
      const r = slider.getBoundingClientRect();
      const frac = clamp01((clientX - r.left) / Math.max(1, r.width));
      return frac < 0.333 ? 'eco' : frac < 0.667 ? 'high' : 'ultra';
    };

    const previewLockedStep = (nextTier) => {
      if (nextTier === lockedTier) return;
      lockedTier = nextTier;
      syncQualityUI(nextTier);
    };

    slider.addEventListener('pointerdown', (ev) => {
      if (ev.button !== undefined && ev.button !== 0) return;
      down = true;
      pid = ev.pointerId;
      lockedTier = state.qualityTier || 'ultra';
      slider.classList.add('is-dragging');
      previewLockedStep(tierFromClientX(ev.clientX));
      try {
        slider.setPointerCapture(pid);
      } catch (_) {}
    });

    slider.addEventListener('pointermove', (ev) => {
      if (!down || ev.pointerId !== pid) return;
      previewLockedStep(tierFromClientX(ev.clientX));
    });

    const finish = (ev) => {
      if (!down || (ev && ev.pointerId !== pid)) return;
      down = false;
      pid = null;
      slider.classList.remove('is-dragging');
      const finalTier = ev ? tierFromClientX(ev.clientX) : lockedTier;
      lockedTier = finalTier;
      commitQualityTierSmooth(finalTier, false);
    };

    const cancel = () => {
      if (!down) return;
      down = false;
      pid = null;
      slider.classList.remove('is-dragging');
      syncQualityUI(state.qualityTier);
    };

    slider.addEventListener('pointerup', finish);
    slider.addEventListener('pointercancel', cancel);

    // Keyboard Left/Right support locked cleanly to ECO / HIGH / ULTRA
    slider.addEventListener('keydown', (ev) => {
      const curIdx = Math.max(0, TIERS.indexOf(state.qualityTier));
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        commitQualityTierSmooth(TIERS[Math.min(2, curIdx + 1)], false);
      } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') {
        ev.preventDefault();
        commitQualityTierSmooth(TIERS[Math.max(0, curIdx - 1)], false);
      }
    });

    // Direct tap/click on ECO, HIGH, ULTRA labels underneath the locked rail
    if (dom.gateQualityLabels && dom.gateQualityLabels.length) {
      dom.gateQualityLabels.forEach((btn) => {
        btn.addEventListener('click', () => {
          const tStep = btn.getAttribute('data-quality-step');
          if (tStep) commitQualityTierSmooth(tStep, false);
        });
      });
    }
  }

  function initDraggableThemeSwitch() {
    const sw = dom.btnThemeSwitch;
    if (!sw) return;
    let down = false;
    let dragged = false;
    let pid = null;
    let startX = 0;
    let startPos = 0;
    let curX = 0;
    const MAX_X = 56;

    sw.addEventListener('pointerdown', (ev) => {
      if (ev.button !== undefined && ev.button !== 0) return;
      down = true;
      dragged = false;
      pid = ev.pointerId;
      startX = ev.clientX;
      startPos = state.theme === 'dark' ? MAX_X : 0;
      curX = startPos;
      try {
        sw.setPointerCapture(pid);
      } catch (_) {}
    });

    sw.addEventListener('pointermove', (ev) => {
      if (!down || ev.pointerId !== pid) return;
      const dx = ev.clientX - startX;
      if (!dragged && Math.abs(dx) > 5) {
        dragged = true;
        sw.classList.add('is-dragging');
      }
      if (!dragged) return;
      curX = Math.max(0, Math.min(MAX_X, startPos + dx));
      sw.style.setProperty('--theme-x', `${curX.toFixed(1)}px`);
    });

    const finish = (ev) => {
      if (!down || (ev && ev.pointerId !== pid)) return;
      const wasDrag = dragged;
      down = false;
      dragged = false;
      pid = null;
      sw.classList.remove('is-dragging');
      sw.style.removeProperty('--theme-x');

      if (wasDrag) {
        applyTheme(curX >= MAX_X * 0.5 ? 'dark' : 'light');
      } else {
        applyTheme(state.theme === 'dark' ? 'light' : 'dark');
      }
    };

    const cancel = () => {
      if (!down) return;
      down = false;
      dragged = false;
      pid = null;
      sw.classList.remove('is-dragging');
      sw.style.removeProperty('--theme-x');
    };

    sw.addEventListener('pointerup', finish);
    sw.addEventListener('pointercancel', cancel);
  }

  // ============================================================================
  // 7. CINEMA PHASE TRANSITIONS (PEARL GATE -> PROLOGUE -> TAKEOFF -> DESCENT -> PORTALS)
  // ============================================================================
  let animLoopStarted = false;

  function ensureAnimationLoopStarted() {
    if (animLoopStarted) return;
    animLoopStarted = true;
    lastPerfNow = performance.now();
    requestAnimationFrame(animate);
  }

  function hidePearlGate() {
    if (dom.pearlGate) dom.pearlGate.classList.add('hidden-gate');
    if (dom.cinemaHud) dom.cinemaHud.classList.add('active');
    document.body.classList.add('cinema-letterbox');
  }

  function showPortalsInteractive() {
    const alreadyPortals = state.phase === 'portals';
    state.phase = 'portals';
    document.body.classList.add('imax-open', 'portals-active');
    if (dom.pearlGate) dom.pearlGate.classList.add('hidden-gate');
    if (dom.cinemaHud) dom.cinemaHud.classList.add('active');
    if (dom.btnSkipIntro) dom.btnSkipIntro.classList.add('hidden');
    if (dom.openingCreditOverlay) dom.openingCreditOverlay.classList.remove('show');
    if (dom.whiteoutOverlay) dom.whiteoutOverlay.style.opacity = '0';
    if (dom.cutFlashOverlay) dom.cutFlashOverlay.style.opacity = '0';
    if (dom.sceneFadeVeil) dom.sceneFadeVeil.style.opacity = '0';
    if (dom.dayScrim) dom.dayScrim.style.opacity = '0';

    if (dom.portalsOverlay) {
      dom.portalsOverlay.classList.add('interactive');
      dom.portalsOverlay.setAttribute('aria-hidden', 'false');
    }
    if (dom.lensReadout) dom.lensReadout.textContent = 'ORGAN CLOUD 2.0 • PORTALS';
    if (dom.altReadout) dom.altReadout.textContent = 'SANCTUARY';

    if (!alreadyPortals || !dom.liquidCardBody || !dom.liquidCardBody.innerHTML.trim()) {
      renderPortalRailButtons();
      renderActivePortalCard();
    }
  }

  function startExperience() {
    if (!state.engineReady || prologueLaunchLocked || state.phase !== 'pearl_gate') return;
    prologueLaunchLocked = true;
    flushPendingQualityTier();

    hidePearlGate();
    if (dom.btnSkipIntro) dom.btnSkipIntro.classList.remove('hidden');
    document.body.classList.remove('imax-open', 'portals-active');
    if (dom.portalsOverlay) {
      dom.portalsOverlay.classList.remove('interactive');
      dom.portalsOverlay.setAttribute('aria-hidden', 'true');
    }

    state.phase = 'paper_prologue';
    state.autoFly = true;
    state.progress = 0.0;
    state.midProgress = 0.0;
    state.targetProgress = 0.0;
    state.cinemaElapsed = 0.0;
    state.prologueElapsed = 0.0;
    state.prologueExtraSec = 0.0;
    state.takeoffElapsed = 0.0;
    state.orbitalVoiceTriggered = false;
    state.impactTriggered = false;
    state.impactPulse = 0.0;
    state.impactShock = 0.0;
    state.cutFlash = 0.0;

    cameraDirector.captureTakeoffStart(null, true);
    aeroDrone.resetTrail();
    ensureAnimationLoopStarted();
    screenWakeLock.enable();

    if (state.audioOn) {
      audio.unlockAllAudioOnGesture();
      audio.playImaxGoDropSfx();
      audio.playPrologueNarration({ fromGesture: true });
      audio.prewarmWelcomeVoice();
    } else {
      audio.stopAllAudio(false);
    }
  }

  function transitionToOrbitalTakeoff() {
    if (state.phase === 'orbital_takeoff') return;
    state.phase = 'orbital_takeoff';
    state.takeoffElapsed = 0.0;
    state.orbitalVoiceTriggered = false;
    document.body.classList.add('imax-open');

    if (dom.openingCreditOverlay) dom.openingCreditOverlay.classList.remove('show');

    cameraDirector.captureTakeoffStart(null, true);
    if (state.audioOn) {
      audio.crossfadePrologueToOrbitalLaunch();
    }
  }

  function transitionToCinemaDescent() {
    if (state.phase === 'cinema_descent') return;
    state.phase = 'cinema_descent';
    const initLook = cameraDirector.snapToCinemaStart(performance.now() * 0.001);
    aeroDrone.handoffToCinema(initLook);
    if (state.audioOn) {
      audio.startEverestKeynoteBgm();
    }
  }

  function skipToPortalsNow() {
    try {
      window.__COERJ_PENDING_SKIP = false;
    } catch (_) {}

    prologueLaunchLocked = false;
    state.engineReady = true;
    state.autoFly = false;
    state.progress = 1.0;
    state.midProgress = 1.0;
    state.targetProgress = 1.0;
    state.orbitalVoiceTriggered = true;
    state.impactTriggered = true;
    state.impactPulse = 0.0;
    state.impactShock = 0.0;
    state.cutFlash = 0.0;

    hidePearlGate();
    setSubtitleDisplay('');

    // Wrap each 3D & audio transition step independently so NOTHING can block reaching the final page
    try {
      cameraDirector.snapToPortals();
    } catch (e) {
      console.warn('[skipToPortalsNow] snapToPortals notice:', e);
    }
    try {
      aeroDrone.resetTrail();
    } catch (_) {}
    try {
      spaceWorld.updateCinema();
    } catch (_) {}
    try {
      const nowSec = performance.now() * 0.001;
      everestWorld.updateCinema({
        t: nowSec,
        p: 1.0,
        cameraPos: engine.camera.position,
        dronePos: diamondWorld.rootGroup.position,
        auroraEnv: 1.0,
        darkFactor: 1.0,
        thermoAurora: 0.0,
        mesospherePlasma: 0.0,
        stratoOzone: 0.0,
        tropoCloud: 0.0,
        tropoCloudBreach: 0.0,
        tropoCloudShock: 0.0
      });
      diamondWorld.updateCinema({
        t: nowSec,
        p: 1.0,
        auroraIn: 1.0,
        auroraEnv: 1.0,
        darkFactor: 1.0,
        impactPulse: 0.0,
        impactShock: 0.0,
        smoothMouseX: 0.0,
        smoothMouseY: 0.0,
        safeDiamondZ: -148.0,
        aspect: engine.getViewportAspect()
      });
    } catch (_) {}

    try {
      const keepAudioOn = Boolean(state.audioOn);
      // Stop any active 1989/Space narration, wind & laser SFX cleanly before opening Portals
      audio.stopAllAudio(false);
      if (keepAudioOn) {
        state.audioOn = true;
        audio.unlockAllAudioOnGesture();
        audio.startMasterCinemaBgm({ restart: false, ducked: false });
      }
      syncAudioAndCcUI();
    } catch (_) {}

    showPortalsInteractive();
    ensureAnimationLoopStarted();
    screenWakeLock.enable();
  }

  function replayJourneyFromStart() {
    prologueLaunchLocked = false;
    if (dom.portalsOverlay) {
      dom.portalsOverlay.classList.remove('interactive');
      dom.portalsOverlay.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('portals-active', 'imax-open');
    state.phase = 'pearl_gate';
    if (dom.btnGoOrb) dom.btnGoOrb.style.setProperty('--knob-x', '0px');
    if (dom.goHeroTrack) dom.goHeroTrack.style.setProperty('--slide-pct', '0.08');
    audio.stopAllAudio(false);
    state.audioOn = true;
    syncAudioAndCcUI();
    startExperience();
  }

  // ============================================================================
  // 8. BUTTONS, POINTER PARALLAX, PERF HUD & KEYBOARD SHORTCUTS
  // ============================================================================
  if (dom.btnLangTh) dom.btnLangTh.addEventListener('click', () => applyLanguage('th'));
  if (dom.btnLangEn) dom.btnLangEn.addEventListener('click', () => applyLanguage('en'));
  if (dom.btnCycleTierGate) {
    dom.btnCycleTierGate.addEventListener('click', () => {
      const next =
        state.qualityTier === 'ultra' ? 'high' : state.qualityTier === 'high' ? 'eco' : 'ultra';
      commitQualityTierSmooth(next, false);
      showToast(`Quality: ${next.toUpperCase()}`);
    });
  }
  if (dom.btnToggleQuality) {
    dom.btnToggleQuality.addEventListener('click', () => {
      const next =
        state.qualityTier === 'ultra' ? 'high' : state.qualityTier === 'high' ? 'eco' : 'ultra';
      commitQualityTierSmooth(next, true);
      showToast(`Quality: ${next.toUpperCase()}`);
    });
  }
  if (dom.btnGateQuickPlay) {
    dom.btnGateQuickPlay.addEventListener('click', () => startExperience());
  }
  if (dom.btnGateSkip) {
    dom.btnGateSkip.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      skipToPortalsNow();
    });
  }
  if (dom.btnSkipIntro) {
    dom.btnSkipIntro.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (state.phase === 'portals') {
        navigateToPortal(PORTALS_CATALOG[state.activePortalIdx] || PORTALS_CATALOG[0]);
      } else {
        skipToPortalsNow();
      }
    });
  }
  if (dom.btnReplayCinema) {
    dom.btnReplayCinema.addEventListener('click', () => replayJourneyFromStart());
  }
  if (dom.btnReplayFlight) {
    dom.btnReplayFlight.addEventListener('click', () => replayJourneyFromStart());
  }
  if (dom.btnPortalThemeQuick) {
    dom.btnPortalThemeQuick.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });
  }
  if (dom.btnOpenIpModal) {
    dom.btnOpenIpModal.addEventListener('click', () => {
      renderIpModalContent();
      if (dom.portalIpModal) dom.portalIpModal.classList.remove('hidden');
    });
  }
  if (dom.portalIpModal) {
    dom.portalIpModal.addEventListener('click', (ev) => {
      if (ev.target === dom.portalIpModal) dom.portalIpModal.classList.add('hidden');
    });
  }

  function toggleAudioMute() {
    if (state.audioOn) {
      audio.stopAllAudio(false);
      state.audioOn = false;
      showToast(state.lang === 'en' ? 'Audio Muted' : 'ปิดเสียงแล้ว');
    } else {
      state.audioOn = true;
      audio.unlockAllAudioOnGesture();
      if (state.phase !== 'pearl_gate') {
        audio.resumeMasterCinemaBgm();
      }
      showToast(state.lang === 'en' ? '24kHz Cinema Audio On' : 'เปิดเสียงภาพยนตร์ 24kHz แล้ว');
    }
    syncAudioAndCcUI();
  }

  function toggleSubtitles() {
    state.subtitlesOn = !state.subtitlesOn;
    syncAudioAndCcUI();
    showToast(
      state.subtitlesOn
        ? state.lang === 'en'
          ? 'Subtitles: ON'
          : 'คำบรรยาย: เปิด'
        : state.lang === 'en'
          ? 'Subtitles: OFF'
          : 'คำบรรยาย: ปิด'
    );
  }

  function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch (_) {}
  }

  function togglePerfHud() {
    state.perfHudOpen = !state.perfHudOpen;
    if (dom.gpuPerfHud) dom.gpuPerfHud.classList.toggle('hidden', !state.perfHudOpen);
  }

  if (dom.btnGateAudioWave) dom.btnGateAudioWave.addEventListener('click', toggleAudioMute);
  if (dom.btnToggleAudio) dom.btnToggleAudio.addEventListener('click', toggleAudioMute);
  if (dom.btnGateSparkleCC) dom.btnGateSparkleCC.addEventListener('click', toggleSubtitles);
  if (dom.btnToggleSubtitles) dom.btnToggleSubtitles.addEventListener('click', toggleSubtitles);
  if (dom.btnToggleFullscreen) dom.btnToggleFullscreen.addEventListener('click', toggleFullscreen);
  if (dom.fpsReadout) dom.fpsReadout.addEventListener('click', togglePerfHud);
  if (dom.btnClosePerfHud) dom.btnClosePerfHud.addEventListener('click', togglePerfHud);

  // Subtle Mouse/Touch Parallax + Card Glare Tracking
  window.addEventListener(
    'pointermove',
    (ev) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      state.mouseX = (ev.clientX / w - 0.5) * 2.0;
      state.mouseY = (ev.clientY / h - 0.5) * 2.0;

      if (dom.liquidCard2026 && state.phase === 'portals') {
        const r = dom.liquidCard2026.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          dom.liquidCard2026.style.setProperty(
            '--mx',
            `${(((ev.clientX - r.left) / r.width) * 100).toFixed(1)}%`
          );
          dom.liquidCard2026.style.setProperty(
            '--my',
            `${(((ev.clientY - r.top) / r.height) * 100).toFixed(1)}%`
          );
        }
      }
    },
    { passive: true }
  );

  // Keyboard Shortcuts
  window.addEventListener('keydown', (ev) => {
    const k = ev.key;
    if (k === 'm' || k === 'M') toggleAudioMute();
    else if (k === 'f' || k === 'F') toggleFullscreen();
    else if (k === 'p' || k === 'P') togglePerfHud();
    else if (k === 'Escape' && dom.portalIpModal && !dom.portalIpModal.classList.contains('hidden')) {
      dom.portalIpModal.classList.add('hidden');
    } else if (state.phase === 'portals' && k === 'ArrowRight') {
      selectPortal((state.activePortalIdx + 1) % PORTALS_CATALOG.length);
    } else if (state.phase === 'portals' && k === 'ArrowLeft') {
      selectPortal((state.activePortalIdx - 1 + PORTALS_CATALOG.length) % PORTALS_CATALOG.length);
    }
  });

  // Bind all 1:1 Liquid Glass Draggable Controls
  initDraggableGoSlider();
  initDraggableQualitySlider();
  initDraggableThemeSwitch();
  initDraggablePortalRail();
  renderPortalRailButtons();
  renderActivePortalCard();

  // If user already tapped Skip on GO page during early boot (or came via ?view=cards),
  // jump straight to the final Portals & Diamond Heart immediately without waiting!
  const wantsImmediatePortals = () =>
    Boolean(startDirectlyAtPortals || window.__COERJ_PENDING_SKIP || state.phase === 'portals');

  if (wantsImmediatePortals()) {
    skipToPortalsNow();
  } else {
    // ============================================================================
    // 9. AAA PRE-LOAD LOCK (DEM + NASA GLBs + WGSL PRECOMPILE + 1989 VOICE BUFFER)
    // ============================================================================
    setLoadProgress(
      60,
      'กำลังโหลดแผนที่ดาวเทียม Everest และกองยานอวกาศ NASA...',
      'Loading Everest DEM & NASA 3D fleet...'
    );
    await withTimeout(
      Promise.allSettled([everestWorld.waitForReady(), spaceWorld.waitForReady()]),
      9000
    );

    if (!wantsImmediatePortals()) {
      setLoadProgress(
        78,
        'กำลังคอมไพล์เชดเดอร์ WebGPU และเตรียมเสียงพากย์ 24kHz...',
        'Pre-compiling WebGPU pipelines & buffering 24kHz narration...'
      );
      // Start voice pre-buffer in parallel with WGSL shader precompilation so 1989 voice plays at 0.00s!
      const prologueVoiceWarm = withTimeout(audio.prewarmPrologueVoice(), 4500, '');
      audio.prewarmWelcomeVoice();
      if (!wantsImmediatePortals()) {
        await withTimeout(engine.precompileSceneAsync(), 5500);
      }
      if (!wantsImmediatePortals()) {
        await prologueVoiceWarm;
      }
    }
  }

  // Unlock Launch Gate (100% Ready!)
  state.engineReady = true;
  if (dom.btnGoOrb) dom.btnGoOrb.disabled = false;
  if (state.phase === 'pearl_gate') {
    applyLanguage(state.lang, false);
    if (dom.goHeroTrack) dom.goHeroTrack.style.setProperty('--slide-pct', '0.08');
  }

  if (wantsImmediatePortals()) {
    skipToPortalsNow();
  }

  // ============================================================================
  // 10. 60 FPS CINEMA RENDER & ORCHESTRATION LOOP
  // ============================================================================
  const CINEMA_DESCENT_DURATION = 34.0;
  let lastPerfNow = performance.now();
  let lastHudUpdateMs = 0;

  function updateHudAndPerf(nowMs, pStats) {
    if (nowMs - lastHudUpdateMs < 240) return;
    lastHudUpdateMs = nowMs;

    if (dom.fpsReadout && pStats) {
      dom.fpsReadout.textContent = `${pStats.fps || 60} FPS`;
    }

    if (state.perfHudOpen && dom.gpuPerfHudBody && pStats) {
      const caps = engine.getDeviceCapabilities();
      dom.gpuPerfHudBody.innerHTML = `
        <div>BUILD: <span class="text-sky-300">${BUILD_TAG}</span> (${engine.gpuBackendLabel})</div>
        <div>TIER: <span class="text-emerald-300">${state.qualityTier.toUpperCase()}</span> | DPR: ${caps.effectiveDpr.toFixed(2)}</div>
        <div>FPS: <strong>${pStats.fps}</strong> | Avg: ${pStats.avgMs.toFixed(1)}ms | p95: ${pStats.p95Ms.toFixed(1)}ms</div>
        <div>Draws: ${pStats.drawCalls} | Tris: ${pStats.triangles.toLocaleString()}</div>
        <div>Phase: <span class="text-amber-200">${state.phase}</span> | Wake: <span class="text-sky-300">${screenWakeLock.getStatus()}</span></div>
      `;
    }
  }

  function animate(nowMs) {
    requestAnimationFrame(animate);

    const rawDt = Math.max(0.001, (nowMs - lastPerfNow) * 0.001);
    const dt = Math.min(0.05, rawDt);
    // Keep story clocks synced to real time up to 0.25s/frame so low-FPS ECO PCs never play in slow-motion
    const timelineDt = Math.min(0.25, rawDt);
    lastPerfNow = nowMs;
    const t = nowMs * 0.001;

    // Smooth Pointer Parallax
    const mLerp = 1.0 - Math.exp(-dt * 5.0);
    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * mLerp;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * mLerp;

    const aspect = engine.getViewportAspect();
    everestWorld.syncResponsiveScale(aspect);

    let renderOpts = {
      darkFactor: 0.0,
      auroraEnv: 0.0,
      warmGrade: 1.0,
      goldenGrade: 0.0,
      spaceMode: 0.0,
      aberration: 0.0,
      macroDof: 0.0,
      sunGlare: 0.0,
      timeSec: t
    };

    if (state.phase === 'pearl_gate') {
      const idlePose = cameraDirector.updateIdleFrame(t);
      everestWorld.updateOrbitalReveal({
        t,
        cameraPos: idlePose.camPos,
        reveal01: 1.0
      });
      spaceWorld.updateIdle({
        dt,
        t,
        cameraPos: idlePose.camPos,
        chargeProgress: 0.35
      });
      aeroDrone.updateIdlePose({
        dt,
        t,
        idlePose,
        chargeProgress: 0.35,
        camPos: idlePose.camPos
      });
      diamondWorld.updateIdle();

      engine.updateActLighting({
        dronePos: idlePose.dronePos,
        sunsetStr: 0.35,
        auroraEnv: 0.0,
        spaceMode: 0.0,
        reentryHeat: 0.0,
        darkFactor: 0.0
      });
    } else if (state.phase === 'paper_prologue') {
      state.prologueElapsed += timelineDt;
      const u = clamp01(state.prologueElapsed / PAPER_PROLOGUE_DURATION);
      if (state.prologueElapsed > PAPER_PROLOGUE_DURATION) {
        state.prologueExtraSec += timelineDt;
      }

      const prologueData = cameraDirector.updatePaperPrologueFrame(
        u,
        t,
        state.prologueExtraSec,
        dt
      );

      // Smooth golden-hour backlit envelope strictly during 1989 Paper Airplane Prologue
      const goldenMix =
        smoother01(state.prologueElapsed / 0.55) *
        (1.0 - smoother01((u - 0.84) / 0.16) * 0.55);

      everestWorld.updatePaperPrologue({
        dt,
        t,
        prologueData,
        cameraPos: prologueData.camPos,
        goldenMix
      });
      spaceWorld.updateCinema();
      aeroDrone.updateIdlePose({
        dt,
        t,
        idlePose: null,
        chargeProgress: 0.0,
        camPos: prologueData.camPos
      });
      diamondWorld.updateIdle();

      if (state.audioOn) {
        audio.updatePrologueWindAudio(prologueData.blizzardIntensity, true);
      }

      // Opening 1989 Credit Overlay (fades in smoothly 0.6s -> 6.4s)
      if (dom.openingCreditOverlay) {
        const showCredit = state.prologueElapsed > 0.6 && state.prologueElapsed < 6.4;
        dom.openingCreditOverlay.classList.toggle('show', showCredit);
      }

      // Whiteout Cloud Veil right at the end of 1989 Prologue
      if (dom.whiteoutOverlay) {
        dom.whiteoutOverlay.style.opacity = String(clamp01(prologueData.stormWhiteout));
      }

      if (dom.lensReadout) dom.lensReadout.textContent = '1989 PROLOGUE • IMAX 65MM';
      if (dom.altReadout) dom.altReadout.textContent = 'EVEREST 8.8 KM';

      engine.updateActLighting({
        dronePos: prologueData.paperPos,
        sunsetStr: 0.55,
        auroraEnv: 0.0,
        spaceMode: 0.0,
        reentryHeat: 0.0,
        darkFactor: 0.0,
        goldenPrologue: goldenMix
      });

      renderOpts.warmGrade = 1.0;
      renderOpts.goldenGrade = goldenMix;
      renderOpts.sunGlare = 0.24 * goldenMix;

      const voiceStillPlaying = state.audioOn && audio.isPrologueVoicePlaying();
      const readyForDome =
        state.prologueElapsed >= PAPER_PROLOGUE_DURATION &&
        (!voiceStillPlaying || state.prologueExtraSec >= 3.2);
      if (readyForDome) {
        transitionToOrbitalTakeoff();
      }
    } else if (state.phase === 'orbital_takeoff') {
      state.takeoffElapsed += timelineDt;
      const u = clamp01(state.takeoffElapsed / ORBITAL_TAKEOFF_DURATION);
      const takeoffData = cameraDirector.updateTakeoffFrame(u, t, dt);

      everestWorld.updateOrbitalReveal({
        t,
        cameraPos: engine.camera.position,
        reveal01: takeoffData.everestReveal
      });
      spaceWorld.updateLaunch({
        dt,
        t,
        cameraPos: engine.camera.position,
        cloudBreach: takeoffData.cloudBreach,
        sonicShock: takeoffData.sonicShock,
        spaceFade: takeoffData.spaceFade,
        fiberPower: takeoffData.fiberPower,
        aoPatPower: takeoffData.aoPatPower,
        beaconPower: takeoffData.beaconPower,
        uplinkPower: takeoffData.uplinkPower,
        oislPower: takeoffData.oislPower,
        oislHops: takeoffData.oislHops,
        returnBeamPower: takeoffData.returnBeamPower
      });
      aeroDrone.updateTakeoffPose({
        dt,
        t,
        takeoffData,
        camPos: engine.camera.position
      });
      diamondWorld.updateIdle();

      // Trigger 3-Act Orbital-to-Portal Studio Narration at u = 0.372 (decoupled ~0.9s
      // after TDRS contact & Stage 4A handoff so audio decode never collides with frame turn!)
      if (u >= 0.372 && !state.orbitalVoiceTriggered) {
        state.orbitalVoiceTriggered = true;
        if (state.audioOn) {
          audio.startOrbital2027AndLegacyNarration();
        }
      }

      if (state.audioOn) {
        audio.updateOrbitalLaunchAudio(takeoffData);
        const vacFade = smoother01((u - 0.34) / 0.14) * (1.0 - smoother01((u - 0.86) / 0.10));
        audio.setVacuumSilenceFactor(vacFade * 0.55);
      }

      // Gently dissolve the 1989 cloud-whiteout mist to reveal the Everest Ground Complex
      if (dom.whiteoutOverlay) {
        const whiteoutExit = (1.0 - smoother01(u / 0.036)) * 0.90;
        dom.whiteoutOverlay.style.opacity = whiteoutExit > 0.004 ? whiteoutExit.toFixed(3) : '0';
      }

      // HUD Stage Readout
      if (dom.lensReadout && dom.altReadout) {
        if (takeoffData.takeoffStage === 'fiber_backbone') {
          dom.lensReadout.textContent = 'GROUND COMPLEX • OGS';
          dom.altReadout.textContent = 'ALT 9 KM';
        } else if (takeoffData.takeoffStage === 'adaptive_optics_pat') {
          dom.lensReadout.textContent = 'ADAPTIVE OPTICS • PAT';
          dom.altReadout.textContent = 'ALT 9 KM';
        } else if (takeoffData.takeoffStage === 'fso_uplink_ascent') {
          dom.lensReadout.textContent = '1,550 NM FSO UPLINK';
          dom.altReadout.textContent = `ALT ${Math.round(9 + takeoffData.cameraSpaceMode * 549)} KM`;
        } else if (takeoffData.takeoffStage === 'oisl_datacenter') {
          dom.lensReadout.textContent = 'SPACE DATA CENTER • OISL';
          dom.altReadout.textContent = 'LEO 558 KM';
        } else if (takeoffData.takeoffStage === 'orbital_breath_hold') {
          dom.lensReadout.textContent = 'ORBITAL ZERO-G HOLD';
          dom.altReadout.textContent = 'LEO 558 KM';
        } else if (takeoffData.takeoffStage === 'astronaut_eye_contact') {
          dom.lensReadout.textContent = 'EVA EYE CONTACT • ZERO-G';
          dom.altReadout.textContent = 'LEO 558 KM';
        } else {
          dom.lensReadout.textContent = '1,550 NM LASER IGNITION';
          dom.altReadout.textContent = 'EXOSPHERE ENTRY';
        }
      }

      engine.updateActLighting({
        dronePos: takeoffData.dronePos,
        sunsetStr: 0.35 * (1.0 - takeoffData.cameraSpaceMode),
        auroraEnv: 0.0,
        spaceMode: takeoffData.cameraSpaceMode,
        reentryHeat: takeoffData.reentryHeat,
        darkFactor: 0.0
      });

      renderOpts.spaceMode = takeoffData.cameraSpaceMode;
      renderOpts.warmGrade = 1.0 - takeoffData.cameraSpaceMode * 0.75;
      renderOpts.aberration = takeoffData.sonicShock * 0.55;
      renderOpts.sunGlare = spaceWorld.getSunGlare();

      if (u >= 0.998) {
        transitionToCinemaDescent();
      }
    } else if (state.phase === 'cinema_descent' || state.phase === 'portals') {
      state.cinemaElapsed += timelineDt;

      if (state.phase === 'cinema_descent' && state.autoFly) {
        // Gentle pacing: steady descent -> slightly slower savoring through diamond reveal
        const paceMul = state.progress > 0.70 ? 0.72 : 1.0;
        state.targetProgress = clamp01(
          state.targetProgress + (timelineDt / CINEMA_DESCENT_DURATION) * paceMul
        );
        state.midProgress += (state.targetProgress - state.midProgress) * (1.0 - Math.exp(-dt * 4.5));
        state.progress += (state.midProgress - state.progress) * (1.0 - Math.exp(-dt * 4.0));
      } else if (state.phase === 'portals') {
        state.progress = 1.0;
      }

      const p = clamp01(state.progress);
      const cinemaData = cameraDirector.updateCinemaFrame({
        dt,
        t,
        p,
        onHeartImpact: () => {
          if (state.audioOn) {
            audio.playHeartImpactSfx();
          }
        }
      });

      const auroraIn = smoother01((p - 0.68) / 0.14);
      const darkFactor = smoother01((p - 0.74) / 0.18);
      const carryEase = smoother01((p - 0.805) / 0.175);
      const safeDiamondZ = cameraDirector.getSafeDiamondZ(carryEase);

      spaceWorld.updateCinema();
      everestWorld.updateCinema({
        t,
        p,
        cameraPos: cinemaData.camPos,
        dronePos: cinemaData.droneWorldPos,
        auroraEnv: auroraIn,
        darkFactor,
        thermoAurora: cinemaData.thermoAurora,
        mesospherePlasma: cinemaData.mesospherePlasma,
        stratoOzone: cinemaData.stratoOzone,
        tropoCloud: cinemaData.tropoCloud,
        tropoCloudBreach: cinemaData.tropoCloudBreach,
        tropoCloudShock: cinemaData.tropoCloudShock
      });

      aeroDrone.updateCinemaPose({
        dt,
        t,
        p,
        activeShot: cinemaData.activeShot,
        showFlyingDrone: cinemaData.showFlyingDrone,
        droneVisibleFactor: cinemaData.droneVisibleFactor,
        droneWorldPos: cinemaData.droneWorldPos,
        droneLookTarget: cinemaData.droneLookTarget,
        droneScaleTarget: cinemaData.droneScaleTarget,
        camPos: cinemaData.camPos,
        scrollVel: 0.04,
        auroraEnv: auroraIn,
        snowWindIntensity: cinemaData.snowWindIntensity,
        thermoAurora: cinemaData.thermoAurora,
        mesospherePlasma: cinemaData.mesospherePlasma,
        stratoOzone: cinemaData.stratoOzone,
        tropoCloud: cinemaData.tropoCloud
      });

      diamondWorld.updateCinema({
        t,
        p,
        auroraIn,
        auroraEnv: auroraIn,
        darkFactor,
        impactPulse: state.impactPulse,
        impactShock: state.impactShock,
        smoothMouseX: state.smoothMouseX,
        smoothMouseY: state.smoothMouseY,
        safeDiamondZ,
        aspect
      });

      // Audio flight dynamics (heartbeat stays disabled for pure ultra-smooth 360° diamond showcase)
      if (state.audioOn) {
        audio.setVacuumSilenceFactor(0.0);
        audio.updateDroneFlightAudio(
          p,
          0.035,
          p < 0.72 && state.phase === 'cinema_descent',
          0.0,
          cinemaData.snowWindIntensity
        );
        audio.updateDiamondHeartbeatAudio(t, 0.0);
      }

      if (dom.cutFlashOverlay) {
        dom.cutFlashOverlay.style.opacity = String(clamp01(state.cutFlash));
      }

      if (state.phase === 'cinema_descent' && dom.lensReadout && dom.altReadout) {
        if (p < IMPACT_PROGRESS_P && cinemaData.atmoLayer) {
          dom.lensReadout.textContent = `${cinemaData.atmoLayer.nameEn} • ${cinemaData.atmoLayer.title}`;
          dom.altReadout.textContent = `ALT ${Math.max(1, Math.round(cinemaData.atmoAltKm))} KM`;
        } else {
          dom.lensReadout.textContent = 'ORGAN CLOUD 2.0 • DIAMOND HEART';
          dom.altReadout.textContent = 'SANCTUARY';
        }
      }

      engine.updateActLighting({
        dronePos: p < IMPACT_PROGRESS_P ? cinemaData.droneWorldPos : diamondWorld.rootGroup.position,
        sunsetStr: 0.0,
        auroraEnv: Math.max(cinemaData.thermoAurora * 0.75, auroraIn),
        spaceMode: 1.0 - smoother01((p - 0.45) / 0.25) * 0.25,
        reentryHeat: cinemaData.mesospherePlasma * 0.85,
        darkFactor
      });

      renderOpts.darkFactor = darkFactor;
      renderOpts.auroraEnv = Math.max(cinemaData.thermoAurora * 0.6, auroraIn * 0.28);
      renderOpts.warmGrade = 0.25;
      renderOpts.spaceMode = 0.88;
      renderOpts.aberration = Math.max(cinemaData.tropoCloudShock * 0.45, state.impactPulse * 0.35);
      renderOpts.macroDof = auroraIn * 0.25;

      // Unlock Interactive 3-Portal Glass Cards smoothly once Monumental Diamond Heart settles
      if (state.phase === 'cinema_descent' && p >= 0.92) {
        showPortalsInteractive();
      }
    }

    updateSubtitlesForFrame();
    engine.renderFrame(renderOpts);
    updateHudAndPerf(nowMs, engine.getPerfStats());
  }

  ensureAnimationLoopStarted();

  // Clean Teardown on Unload
  window.addEventListener('beforeunload', () => {
    try {
      screenWakeLock.dispose();
      audio.dispose();
      diamondWorld.dispose();
      spaceWorld.dispose();
      everestWorld.dispose();
      aeroDrone.dispose();
      engine.dispose();
    } catch (_) {}
  });
}

// Launch Main Engine with Safe Top-Level Catch
bootOrganCloudEngine().catch((err) => {
  reportFatalToBoundary('boot', err);
});
