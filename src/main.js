/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Module 10 of 10 — Master Orchestrator & 60–120 FPS Loop)
 * Build   : BUILD 19:74 (100% Full Clean Code — Video QA Fixes:
 *           1. Restored PORTAL_FALLBACK_COPY so right Portal card renders 100%
 *           2. Restored engine.updateActLighting() during Orbital Launch Act
 *           3. Repositioned 1989 Opening Credit to upper-third (zero airplane overlap)
 *           4. Separated THE GIFT OF LIFE caption & CC Subtitle bar (zero overlap)
 *           5. Kept Portals frame expanded so 2.39:1 bars never crowd cards)
 * ============================================================================
 */

// Signal Pre-Boot Watchdog immediately that src/main.js parsed & began execution
window.__COERJ_MAIN_BOOTED = true;

// ============================================================================
// 1. GLOBAL RUNTIME REFERENCES, SAFE DEFAULTS & BUILD CACHE VERSION
// ============================================================================
const BUILD_TAG = 'BUILD 19:84';
const MODULE_CACHE_VER = '?v=20261228-1420';
const PAPER_PROLOGUE_DURATION = 10.6;
const ORBITAL_TAKEOFF_DURATION = 38.0;
const CINEMA_AUDIO_CUE_THRESHOLDS = Object.freeze([0.004, 0.145, 0.285, 0.425, 0.560, 0.708]);

// Bilingual fallback copy for the 3 Spatial Portal cards (guarantees right card never renders empty)
const PORTAL_FALLBACK_COPY = Object.freeze([
  {
    descTh:
      'ศูนย์รวมองค์ความรู้ด้านการรับบริจาคและปลูกถ่ายอวัยวะอย่างเป็นทางการของโรงพยาบาลราชวิถี พร้อมระบบสำรวจกายวิภาค 3 มิติครบทั้ง 8 อวัยวะสำคัญ และเรื่องราวความสำเร็จตั้งแต่ปี 1989 สู่ 2027',
    descEn:
      'Official public observatory of the Center of Excellence in Organ Transplantation, Rajavithi Hospital — featuring interactive 3D anatomy of 8 vital organs, donation guides, and our 1989–2027 legacy.',
    ctaTh: 'เข้าสู่เว็บไซต์หลัก →',
    ctaEn: 'Enter Website →',
    featuresTh: ['กายวิภาค 3 มิติ 8 อวัยวะ', 'คู่มือการบริจาคอวัยวะ', 'ประวัติศาสตร์ 1989 → 2027'],
    featuresEn: ['3D 8-Organ Anatomy', 'Organ Donation Guide', 'Legacy 1989 → 2027']
  },
  {
    descTh:
      'แพลตฟอร์มอีเลิร์นนิงและห้องปฏิบัติการจำลองสถานการณ์จริงด้วย AI สำหรับบุคลากรทางการแพทย์ เพื่อฝึกฝนทักษะการสื่อสารกับญาติผู้บริจาคและกระบวนการประสานงานการปลูกถ่ายอวัยวะอย่างมืออาชีพ',
    descEn:
      'Interactive e-Learning Academy and AI-powered clinical simulation lab for healthcare professionals to practice family communication and organ donation coordination workflows.',
    ctaTh: 'เข้าสู่ AI Skill Lab →',
    ctaEn: 'Launch AI Skill Lab →',
    featuresTh: ['จำลองบทสนทนาด้วย AI', 'บทเรียนอีเลิร์นนิง', 'ประเมินทักษะคลินิก'],
    featuresEn: ['AI Clinical Simulation', 'Interactive e-Learning', 'Skill Assessment']
  },
  {
    descTh:
      'ติดตามกำหนดการประชุมวิชาการประจำปี การอบรมเชิงปฏิบัติการ และโครงการพัฒนาศักยภาพบุคลากรด้านการรับบริจาคและปลูกถ่ายอวัยวะที่จัดต่อเนื่องทุกปีโดยศูนย์ความเป็นเลิศฯ โรงพยาบาลราชวิถี',
    descEn:
      'Follow annual academic conferences, hands-on clinical workshops, and continuing medical education programs organized by the Center of Excellence in Organ Transplantation, Rajavithi Hospital.',
    ctaTh: 'ดูกำหนดการประชุมวิชาการ →',
    ctaEn: 'View Academic Program →',
    featuresTh: ['ประชุมวิชาการประจำปี', 'ตารางอบรมและเวิร์กชอป', 'ลงทะเบียนเข้าร่วมงาน'],
    featuresEn: ['Annual Conference', 'Training & Workshops', 'Event Registration']
  }
]);

// Synced Theatrical Cinema Subtitles (TH / EN) matching 24kHz Sulafat Narration
const PROLOGUE_SUBTITLES = Object.freeze([
  {
    f0: 0.00,
    f1: 0.46,
    th: 'หลายปีมาแล้ว ตั้งแต่ปี 1989...',
    en: 'Many years ago, since 1989...'
  },
  {
    f0: 0.46,
    f1: 1.00,
    th: 'เมื่อโรงพยาบาลราชวิถี สามารถผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันเป็นแห่งแรกของประเทศไทย',
    en: 'When Rajavithi Hospital achieved Thailand’s first simultaneous heart and lung transplantation.'
  }
]);

const UNIFIED_SUBTITLES = Object.freeze([
  {
    f0: 0.00,
    f1: 0.16,
    th: 'และในวันนี้ ปี 2027 สืบสานความเป็นที่ 1 แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    en: 'And today, in 2027, continuing our legacy as Thailand’s first — by the Center of Excellence in Organ Transplantation, Rajavithi Hospital.'
  },
  {
    f0: 0.16,
    f1: 0.34,
    th: 'ขอต้อนรับทุกท่านเข้าสู่ ออร์แกน คลาวด์ 2.0 ศูนย์รวมความรู้ด้านการรับบริจาคและปลูกถ่ายอวัยวะ ที่ผสานเทคโนโลยีดิจิทัลให้เข้าถึงได้ทุกที่ทุกเวลา',
    en: 'Welcome to Organ Cloud 2.0 — your central hub for organ donation and transplantation knowledge, accessible anytime, anywhere.'
  },
  {
    f0: 0.34,
    f1: 0.50,
    th: 'สำรวจกายวิภาคสามมิติ ครบทั้ง 8 อวัยวะสำคัญ เพื่อการเรียนรู้ความสำคัญอย่างลึกซึ้ง',
    en: 'Explore three-dimensional anatomy across all eight vital organs for deeper medical understanding.'
  },
  {
    f0: 0.50,
    f1: 0.67,
    th: 'พร้อมระบบอีเลิร์นนิง ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริง ในห้องปฏิบัติการ AI Skill Lab',
    en: 'Practice communication and real-world clinical simulations inside our e-Learning AI Skill Lab.'
  },
  {
    f0: 0.67,
    f1: 0.81,
    th: 'รวมถึงติดตามกำหนดการประชุมวิชาการ และโครงการอบรมที่จัดต่อเนื่องทุกปี',
    en: 'Follow our annual academic conferences and continuing medical training programs.'
  },
  {
    f0: 0.81,
    f1: 0.92,
    th: 'เพราะการบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึงแปดชีวิต',
    en: 'Because organ donation is a profound act of generosity — one donor can give a second chance at life to up to eight people.'
  },
  {
    f0: 0.92,
    f1: 1.00,
    th: 'ขอเชิญทุกท่านเลือกเข้าสู่ประสบการณ์แต่ละส่วน ทั้ง Website, AI Skill Lab และ Program ได้ที่หน้าจอนี้เลยค่ะ',
    en: 'We invite you now to explore our Website, AI Skill Lab, and Academic Program right from this portal.'
  }
]);

let engine = null;
let camDirector = null;
let drone = null;
let spaceWorld = null;
let everest = null;
let diamondPortal = null;
let audio = null;
let paperPrologue = null;

let rafId = 0;
let lastFrameMs = 0;
let smoothDt = 0.016;
let smoothCruiseSpeed = 0.022;
let toastTimer = null;
let eventsBound = false;
let headphoneObserverBound = false;
let visitorCounterStarted = false;
let isDisposed = false;
let loopErrLogged = false;

const uiCache = {
  chapter: -1,
  lens: '',
  alt: '',
  portalsInteractive: false,
  dayScrimOpacity: -1,
  audioCueIdx: -1
};

let ENGINE_CONFIG = {
  STORAGE_LANG_KEY: 'rjcloud_lang_v2',
  KIOSK_RESET_SEC: 42
};
let PORTALS = [];
let QUALITY_PROFILES = {
  ultra: { label: '⚡ WEBGPU ULTRA' },
  high: { label: '⚡ WEBGPU HIGH' }
};
let resolvePortalUrl = (portal, lang) => {
  const raw = (portal && (portal.url || portal.href)) || './website.html';
  try {
    const u = new URL(raw, window.location.href);
    u.searchParams.set('lang', lang || 'th');
    return u.toString();
  } catch (_) {
    return raw;
  }
};

const state = {
  lang: window.__COERJ_PORTAL_INIT_LANG === 'en' ? 'en' : 'th',
  ultra: true,
  qualityTier: 'ultra', // 'ultra' | 'high' | 'eco'
  detectedTier: 'ultra',
  deviceTierInfo: null,
  userOverrodeQuality: false,
  gpuBackend: 'WEBGPU',
  phase: window.__COERJ_PORTAL_SKIP_GATE ? 'cinema' : 'pearl_gate',
  autoFly: true,
  letterbox:
    typeof window !== 'undefined' &&
    window.innerWidth >= 820 &&
    window.innerWidth > window.innerHeight,
  imaxExpanded: false,
  subtitlesOn: true,
  fullscreenOn: false,
  ogsShockTraumaFired: false,
  audioOn: false,
  voicePlaying: false,
  bgmActive: false,
  headphonesDetected: false,
  audioOutputLabel: '',
  engineReady: false,

  // Real-Progress Pearl Ceramic Gate Charging State
  chargeProgress: 0.0,
  bootTargetProgress: 0.14,
  chargeReady: false,

  // 1989 Paper Airplane Prologue & 3-Stage Atmospheric Cross-Dissolve State
  prologueClock: 0.0,
  prologueDuration: PAPER_PROLOGUE_DURATION,
  prologueWaitGrace: 0.0,
  prologueDissolvePhase: 'none', // 'none' | 'in' | 'hold' | 'out'
  prologueDissolveT: 0.0,
  prologueVoiceStarted: false,
  prologueVoiceFinished: false,
  prologueAutoplayBlocked: false,

  // 38.0s Pure 1,550 nm FSO Space Telecom & 29.25° Grazing Launch State
  takeoffClock: 0.0,
  takeoffDuration: ORBITAL_TAKEOFF_DURATION,
  cutMistFade: 0.0,
  pendingEverestWelcome: true,
  orbitalWelcomeStarted: false,
  everestBgmStarted: false,
  everestWelcomeStarted: false,

  // 5-Layer Atmospheric Grazing Descent & Diamond Heart State
  progress: 0.0,
  midProgress: 0.0,
  targetProgress: 0.0,
  scrollVel: 0.0,
  cinemaElapsed: 0.0,
  activeShot: 'atmo_descent',
  lastShot: 'atmo_descent',
  camMode: 'auto',
  fpvBlend: 0.0,
  impactTriggered: false,
  impactPulse: 0.0,
  impactShock: 0.0,
  cutFlash: 0.0,

  // Interactive Portals, Kiosk Idle, Pointer Parallax & Live FPS
  activePortalIdx: 0,
  kioskIdleSec: 0.0,
  mouseX: 0.0,
  mouseY: 0.0,
  smoothMouseX: 0.0,
  smoothMouseY: 0.0,
  fpsFrames: 0,
  fpsAccum: 0.0,
  fpsDisplay: 60,
  visitorCount: null
};

// ============================================================================
// 2. MATH, ESCAPING, LOCALIZATION & TOAST HELPERS
// ============================================================================
function clamp01(x) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(x) ? x : 0.0));
}

function quinticEase(x) {
  const c = clamp01(x);
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pickLocalized(obj, key, fallback = '') {
  if (!obj) return fallback;
  const isEn = state.lang === 'en';
  const langNode = isEn ? obj.en : obj.th;
  const altLangNode = isEn ? obj.th : obj.en;
  if (langNode && typeof langNode === 'object' && typeof langNode[key] === 'string' && langNode[key].trim()) {
    return langNode[key];
  }
  const suff = isEn ? `${key}En` : `${key}Th`;
  const altSuff = isEn ? `${key}Th` : `${key}En`;
  if (typeof obj[suff] === 'string' && obj[suff].trim()) return obj[suff];
  if (typeof obj[key] === 'string' && obj[key].trim()) return obj[key];
  if (obj[key] && typeof obj[key] === 'object') {
    const nested = isEn ? obj[key].en || obj[key].th : obj[key].th || obj[key].en;
    if (typeof nested === 'string' && nested.trim()) return nested;
  }
  if (altLangNode && typeof altLangNode === 'object' && typeof altLangNode[key] === 'string' && altLangNode[key].trim()) {
    return altLangNode[key];
  }
  if (typeof obj[altSuff] === 'string' && obj[altSuff].trim()) return obj[altSuff];
  return fallback;
}

function pickLocalizedList(obj, keys) {
  if (!obj) return [];
  const isEn = state.lang === 'en';
  const langNode = isEn ? obj.en : obj.th;
  const altLangNode = isEn ? obj.th : obj.en;
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (langNode && typeof langNode === 'object' && Array.isArray(langNode[k]) && langNode[k].length) {
      return langNode[k];
    }
    const suff = isEn ? `${k}En` : `${k}Th`;
    if (Array.isArray(obj[suff]) && obj[suff].length) return obj[suff];
    if (Array.isArray(obj[k]) && obj[k].length) return obj[k];
    if (obj[k] && typeof obj[k] === 'object') {
      const arr = isEn ? obj[k].en || obj[k].th : obj[k].th || obj[k].en;
      if (Array.isArray(arr) && arr.length) return arr;
    }
    if (altLangNode && typeof altLangNode === 'object' && Array.isArray(altLangNode[k]) && altLangNode[k].length) {
      return altLangNode[k];
    }
  }
  return [];
}

function showToast(msg, durationMs = 2400) {
  const host = document.getElementById('cinemaToast');
  const txt = document.getElementById('cinemaToastText');
  if (!host) return;
  if (txt) {
    txt.textContent = String(msg || '');
  } else {
    host.textContent = String(msg || '');
  }
  // Force-strip any legacy Tailwind bottom-* / inset-* classes & lock compact pill geometry
  host.classList.remove('bottom-12', 'bottom-10', 'bottom-8', 'inset-0', 'inset-y-0');
  host.style.setProperty('top', 'max(68px, env(safe-area-inset-top, 16px) + 52px)', 'important');
  host.style.setProperty('bottom', 'auto', 'important');
  host.style.setProperty('height', 'auto', 'important');
  host.style.setProperty('min-height', '0', 'important');
  host.style.setProperty('max-height', '48px', 'important');
  host.style.setProperty('width', 'max-content', 'important');
  host.style.setProperty('max-width', 'min(90vw, 420px)', 'important');
  host.style.setProperty('display', 'inline-flex', 'important');
  host.style.setProperty('align-items', 'center', 'important');
  host.style.setProperty('justify-content', 'center', 'important');
  host.style.setProperty('white-space', 'nowrap', 'important');
  host.classList.add('is-show');
  host.style.opacity = '1';
  host.style.visibility = 'visible';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    host.classList.remove('is-show');
    host.style.opacity = '0';
    host.style.visibility = 'hidden';
  }, durationMs);
}

// ============================================================================
// 3. PEARL CERAMIC OPENING GATE, SOUNDWAVE BADGE, GPU AUTO-TIER & STATS
// ============================================================================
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
    skipBtn.textContent = isEn ? 'SKIP' : 'ข้าม';
    skipBtn.setAttribute('aria-label', isEn ? 'Skip to Portals' : 'ข้ามไปยังหน้าพอร์ทัล');
  }

  const hint = document.getElementById('pearlChargeHint');
  if (hint) {
    hint.textContent = state.chargeReady
      ? isEn
        ? 'TAP GO TO LAUNCH 1,550 NM FSO & 5-LAYER ATMOSPHERE EXPERIENCE'
        : 'แตะ GO เพื่อเปิดระบบเสียงและเริ่มการเดินทางผ่าน 5 ชั้นบรรยากาศ'
      : isEn
        ? 'CALIBRATING 1,550 NM FSO OPTICAL LINK • PREPARING 5 ATMOSPHERIC LAYERS'
        : 'กำลังปรับเทียบลำแสงเลเซอร์ 1,550 nm FSO • เตรียมฉาก 5 ชั้นบรรยากาศและระบบเสียง';
  }

  const audioBadge = document.getElementById('pearlAudioBadge');
  const audioBadgeText = document.getElementById('pearlAudioBadgeText');
  if (audioBadge && audioBadgeText) {
    const hasHp = Boolean(state.headphonesDetected);
    audioBadge.classList.toggle('is-headphones', hasHp);
    if (hasHp) {
      audioBadgeText.textContent = isEn
        ? 'Headphones Connected • Ready for Full Cinema Audio'
        : 'พร้อมรับฟังผ่านหูฟัง • เปิดเสียงบรรยายเต็มระบบเมื่อแตะ GO';
    } else {
      audioBadgeText.textContent = isEn
        ? 'Sound On / Headphones Recommended • Narration & Score'
        : 'แนะนำเปิดเสียงหรือสวมหูฟัง • เพื่อรับชมพร้อมเสียงบรรยาย';
    }
  }

  const gpuPill = document.getElementById('pearlGpuBadge');
  const gpuText = document.getElementById('pearlGpuBadgeText');
  if (gpuPill && gpuText) {
    const tier = state.qualityTier || 'ultra';
    const backend =
      state.gpuBackend ||
      (state.deviceTierInfo && state.deviceTierInfo.hasWebGPU ? 'WEBGPU' : 'WEBGL2');
    const info = state.deviceTierInfo;
    const tierUpper = tier.toUpperCase();
    gpuPill.setAttribute('data-tier', tier);

    if (!info) {
      gpuText.textContent = isEn
        ? 'Detecting PC / Mobile GPU & WebGPU Performance Tier...'
        : 'กำลังตรวจวัดความแรงการ์ดจอและปรับระดับ WebGPU อัตโนมัติ...';
    } else {
      const modeTag = state.userOverrodeQuality
        ? isEn
          ? 'Manual'
          : 'ปรับเอง'
        : isEn
          ? 'Auto'
          : 'อัตโนมัติ';
      const gpuShort = info.gpuName ? ` • ${info.gpuName}` : '';
      gpuText.textContent = isEn
        ? `${backend} ${tierUpper} (${modeTag})${gpuShort} • Tap to switch`
        : `ปรับ${modeTag}: ${backend} ${tierUpper}${gpuShort} • แตะเพื่อเปลี่ยนระดับ`;
    }
  }

  const visLabel = document.getElementById('pearlVisitorLabel');
  const visCount = document.getElementById('pearlVisitorCount');
  const visUnit = document.getElementById('pearlVisitorUnit');
  const formattedCount =
    typeof state.visitorCount === 'number' && Number.isFinite(state.visitorCount)
      ? state.visitorCount.toLocaleString('en-US')
      : '—';

  if (visLabel && visCount && visUnit) {
    visLabel.textContent = isEn ? 'Visitors' : 'ผู้เข้าชม';
    visUnit.textContent = isEn ? '' : 'ครั้ง';
    visCount.textContent = formattedCount;
  }

  // Keep visitor statistics permanently visible in Cinema Telemetry HUD & Main Portals Footer
  const hudVisLabel = document.getElementById('hudVisitorLabel');
  const hudVisCount = document.getElementById('hudVisitorCount');
  if (hudVisLabel && hudVisCount) {
    hudVisLabel.textContent = isEn ? 'VISITS' : 'ผู้เข้าชม';
    hudVisCount.textContent = formattedCount;
  }

  const portalVisLabel = document.getElementById('portalVisitorLabel');
  const portalVisCount = document.getElementById('portalVisitorCount');
  const portalVisUnit = document.getElementById('portalVisitorUnit');
  if (portalVisLabel && portalVisCount && portalVisUnit) {
    portalVisLabel.textContent = isEn ? 'Total Visits' : 'ผู้เข้าชมทั้งหมด';
    portalVisUnit.textContent = isEn ? '' : 'ครั้ง';
    portalVisCount.textContent = formattedCount;
  }

  document.querySelectorAll('[data-pearl-lang]').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-pearl-lang') === state.lang);
  });
}

/**
 * Increments and fetches the permanent global visitor count on every page load.
 * Connects directly to the Hospital's Google Apps Script + Sheets backend first.
 */
async function fetchAndUpdateRealVisitorCount() {
  if (visitorCounterStarted) return;
  visitorCounterStarted = true;

  const baseOffset = Math.max(
    0,
    Math.floor(Number(typeof window !== 'undefined' && window.__COERJ_VISITOR_BASE_OFFSET) || 0)
  );
  const customEndpoint =
    typeof window !== 'undefined' &&
    typeof window.__COERJ_VISITOR_API === 'string' &&
    window.__COERJ_VISITOR_API.trim()
      ? window.__COERJ_VISITOR_API.trim()
      : '';
  const storageKey = customEndpoint
    ? 'rjcloud_sheets_visitor_count_v1'
    : 'rjcloud_real_visitor_count_v2';

  let cachedNum = 0;
  try {
    cachedNum = parseInt(localStorage.getItem(storageKey) || '0', 10) || 0;
    if (cachedNum > 0) {
      state.visitorCount = cachedNum;
      syncPearlGateLanguageUI();
    }
  } catch (_) {}

  const candidateEndpoints = [];
  if (customEndpoint) {
    const sep = customEndpoint.indexOf('?') === -1 ? '?' : '&';
    candidateEndpoints.push({
      url: `${customEndpoint}${sep}action=hit&site=organ-cloud-2&_t=${Date.now()}`,
      isCustom: true
    });
  }
  candidateEndpoints.push(
    {
      url: 'https://api.counterapi.dev/v1/coerj-organ-cloud-2/visits/up',
      isCustom: false
    },
    {
      url: 'https://abacus.jasoncameron.dev/hit/coerj.com/organ-cloud-2',
      isCustom: false
    }
  );

  for (let i = 0; i < candidateEndpoints.length; i++) {
    const target = candidateEndpoints[i];
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, 8500) : null;
    try {
      const res = await fetch(target.url, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        redirect: 'follow',
        cache: 'no-store',
        signal: ctrl ? ctrl.signal : undefined
      });
      if (res.ok) {
        const rawText = await res.text();
        let data = null;
        try {
          data = JSON.parse(rawText);
        } catch (_) {
          const parsedNum = Number(String(rawText || '').trim());
          if (Number.isFinite(parsedNum)) data = { count: parsedNum };
        }
        const liveVal = Number(data && (data.count ?? data.value ?? data.visits ?? data.total));
        if (Number.isFinite(liveVal) && liveVal >= 0) {
          const totalWithOffset = Math.round(liveVal) + baseOffset;
          state.visitorCount = target.isCustom
            ? totalWithOffset
            : Math.max(totalWithOffset, cachedNum);
          try {
            localStorage.setItem(storageKey, String(state.visitorCount));
          } catch (_) {}
          syncPearlGateLanguageUI();
          return;
        }
      }
    } catch (_) {
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  const fallbackVal = Math.max(1 + baseOffset, cachedNum + 1);
  state.visitorCount = fallbackVal;
  try {
    localStorage.setItem(storageKey, String(fallbackVal));
  } catch (_) {}
  syncPearlGateLanguageUI();
}

/**
 * Zero-Permission Best-Effort Headphone / Bluetooth Audio Output Detector.
 */
async function detectAudioOutputSilently() {
  try {
    if (
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.enumerateDevices !== 'function'
    ) {
      return;
    }
    const devices = await navigator.mediaDevices.enumerateDevices();
    if (!Array.isArray(devices) || devices.length === 0) return;

    const hpPattern =
      /headphone|headset|airpods|earbuds?|earpods?|galaxy\s*buds|freebuds|buds|bluetooth|wireless|hands[-\s]?free|bose|wh-?1000|wf-?1000|beats|sennheiser|jbl|marshall|shokz|หูฟัง|บลูทูธ/i;

    let detected = false;
    let matchedLabel = '';
    for (let i = 0; i < devices.length; i++) {
      const dev = devices[i];
      if (!dev || dev.kind !== 'audiooutput') continue;
      const lbl = String(dev.label || '').trim();
      if (lbl && hpPattern.test(lbl)) {
        detected = true;
        matchedLabel = lbl;
        break;
      }
    }

    if (
      state.headphonesDetected !== detected ||
      state.audioOutputLabel !== matchedLabel
    ) {
      state.headphonesDetected = detected;
      state.audioOutputLabel = matchedLabel;
      syncPearlGateLanguageUI();
    }
  } catch (_) {}
}

function initSilentHeadphoneObserver() {
  detectAudioOutputSilently();
  if (headphoneObserverBound) return;
  try {
    if (
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.addEventListener === 'function'
    ) {
      headphoneObserverBound = true;
      navigator.mediaDevices.addEventListener('devicechange', () => {
        detectAudioOutputSilently();
      });
    }
  } catch (_) {}
}

function updateAmbientChargeUI(progIn) {
  const prog = clamp01(Number(progIn) || 0.0);
  const pct = Math.round(prog * 100);

  const readyNow = prog >= 0.995 && state.engineReady;
  if (readyNow && !state.chargeReady) {
    state.chargeReady = true;
  }

  const pearlInner = document.getElementById('pearlGateInner');
  const pearlBtn = document.getElementById('pearlChargeBtn');
  const pearlFill = document.getElementById('pearlChargeFill');
  const pearlLabel = document.getElementById('pearlChargeText');

  if (pearlFill) {
    pearlFill.style.height = state.chargeReady ? '100%' : `${pct}%`;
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
}

function startPearlGateChargeLoop() {
  let lastTs = performance.now();
  const tick = (now) => {
    if (isDisposed || state.phase !== 'pearl_gate') return;
    const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) * 0.001));
    lastTs = now;

    const cap = state.engineReady ? 1.0 : Math.min(0.96, state.bootTargetProgress);
    const diff = cap - state.chargeProgress;

    if (state.engineReady) {
      state.chargeProgress = Math.min(1.0, state.chargeProgress + Math.max(dt * 3.2, diff * 0.38));
    } else if (diff > 0.0005) {
      const chase = Math.max(dt * 0.45, diff * (1.0 - Math.exp(-dt * 9.5)));
      state.chargeProgress = Math.min(cap, state.chargeProgress + chase);
    }

    updateAmbientChargeUI(state.chargeProgress);

    if (!state.chargeReady) {
      requestAnimationFrame(tick);
    }
  };
  requestAnimationFrame(tick);
}

function positionSkipButton() {
  const btn = document.getElementById('btnFramelessSkip');
  if (!btn) return;

  const isCinema = state.phase === 'cinema';
  const langBtn = document.getElementById('btnLang');

  if (isCinema && langBtn && !uiCache.portalsInteractive) {
    const rect = langBtn.getBoundingClientRect();
    if (rect && rect.width > 12 && rect.height > 12 && rect.bottom > 10) {
      const topPx = Math.round(rect.bottom + 8);
      const rightPx = Math.max(10, Math.round(window.innerWidth - rect.right));
      btn.classList.add('is-cinema-row2');
      btn.style.setProperty('top', `${topPx}px`, 'important');
      btn.style.setProperty('right', `${rightPx}px`, 'important');
      btn.style.setProperty('left', 'auto', 'important');
      btn.style.setProperty('bottom', 'auto', 'important');
      btn.style.setProperty('transform', 'none', 'important');
      return;
    }
  }

  btn.classList.remove('is-cinema-row2');
  btn.style.removeProperty('top');
  btn.style.removeProperty('right');
  btn.style.removeProperty('left');
  btn.style.removeProperty('bottom');
  btn.style.removeProperty('transform');
}

function setupMinimalLaunchControls() {
  try {
    if (document.body) {
      const allowBars =
        window.innerWidth >= 820 && window.innerWidth > window.innerHeight;
      document.body.classList.toggle('letterbox-on', Boolean(state.letterbox && allowBars));
    }
    if (!window.__COERJ_PORTAL_SKIP_GATE && document.body) {
      document.body.classList.add('pearl-gate-active');
      document.body.classList.remove('preboot-pearl');
    }

    if (!document.getElementById('minimalLaunchStyle') && document.head) {
      const st = document.createElement('style');
      st.id = 'minimalLaunchStyle';
      st.textContent = [
        '@media (max-width: 820px), (orientation: portrait) {',
        '  .cinema-bar { display: none !important; height: 0 !important; opacity: 0 !important; }',
        '}',
        '.bat-cell, .battery-icon, .bat-shell, .charge-bat, .charge-battery, #chargeBattery, [data-battery-hidden="1"] {',
        '  display: none !important; width: 0 !important; height: 0 !important; margin: 0 !important; padding: 0 !important; opacity: 0 !important; pointer-events: none !important;',
        '}',
        '#droneTapZone, #ambientChargeWrap, #btnJumpPortals, #camDirectorChip, #fpvHudOverlay {',
        '  display: none !important; opacity: 0 !important; visibility: hidden !important; pointer-events: none !important;',
        '}',
        'body.pearl-gate-active .top-hud, body.pearl-gate-active .chapter-rail, body.pearl-gate-active .lens-telemetry, body.pearl-gate-active #flightVoiceChip, body.pearl-gate-active .cinema-bar {',
        '  opacity: 0 !important; pointer-events: none !important;',
        '}',
        'body.prologue-active .top-hud, body.prologue-active .chapter-rail, body.prologue-active .lens-telemetry, body.prologue-active #flightVoiceChip {',
        '  opacity: 0 !important; pointer-events: none !important;',
        '}',
        'body.launch-active .top-hud, body.launch-active .chapter-rail, body.launch-active #flightVoiceChip {',
        '  opacity: 0 !important; pointer-events: none !important;',
        '}',
        '',
        '/* IMAX 1989 Opening Credit: Placed cleanly in upper-third above the paper airplane */',
        '#imaxOpeningCredit {',
        '  justify-content: flex-start !important;',
        '  padding-top: clamp(58px, 11vh, 116px) !important;',
        '  gap: 6px !important;',
        '}',
        '#imaxOpeningCredit .credit-year {',
        '  font-size: clamp(44px, 8.2vw, 102px) !important;',
        '}',
        '',
        '/* Zero-Overlap Positioning: THE GIFT OF LIFE caption floats cleanly above CC Subtitle Bar */',
        '#captionHeart {',
        '  bottom: clamp(112px, 16.5vh, 162px) !important;',
        '  padding: 12px 24px; border-radius: 20px;',
        '  background: radial-gradient(ellipse 80% 70% at 50% 50%, rgba(4, 12, 26, 0.56) 0%, rgba(4, 12, 26, 0) 100%);',
        '}',
        '#captionHeart h2, #captionHeart p {',
        '  text-shadow: 0 4px 22px rgba(2, 8, 22, 0.95), 0 1px 6px rgba(2, 8, 22, 0.85);',
        '}',
        '#imaxSubtitleBar {',
        '  left: 4vw !important; right: 4vw !important; margin-inline: auto !important;',
        '  bottom: clamp(44px, 6.2vh, 64px) !important;',
        '  width: fit-content !important; max-width: min(92vw, 720px) !important;',
        '  padding: 8px 16px !important; border-radius: 12px !important;',
        '  transform: translateY(6px) !important; line-height: 1.48 !important;',
        '}',
        '#imaxSubtitleBar.is-show {',
        '  transform: translateY(0) !important;',
        '}',
        '',
        '/* Original Satin Pearl Ceramic Opening Gate + Locked 1:1 Perfect Circle GO Orb */',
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
        '  justify-content: center; gap: clamp(10px, 2.0vh, 20px); width: 100%; max-width: 92vw;',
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
        '',
        '#pearlChargeBtn {',
        '  position: relative;',
        '  width: clamp(144px, 36vmin, 370px); height: clamp(144px, 36vmin, 370px);',
        '  aspect-ratio: 1 / 1; flex-shrink: 0; border-radius: 50%; overflow: visible;',
        '  background: rgba(255, 255, 255, 0.86); border: 2px solid rgba(186, 230, 253, 0.72);',
        '  box-shadow: 0 22px 54px -14px rgba(15, 39, 72, 0.16), 0 0 0 8px rgba(186, 230, 253, 0.14), inset 0 2px 10px rgba(255, 255, 255, 0.98);',
        '  cursor: default; outline: none; padding: 0; display: flex; align-items: center; justify-content: center;',
        '  will-change: transform, box-shadow;',
        '  transition: box-shadow 0.45s ease, border-color 0.45s ease;',
        '}',
        '.pearl-charge-clip {',
        '  position: absolute; inset: 0; border-radius: 50%; overflow: hidden; z-index: 1; pointer-events: none;',
        '}',
        '#pearlChargeFill {',
        '  position: absolute; left: 0; right: 0; bottom: 0; width: 100%; height: 0%;',
        '  background:',
        '    radial-gradient(circle at 32% 26%, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0.04) 44%, rgba(2, 132, 199, 0) 72%),',
        '    linear-gradient(135deg, #0369a1 0%, #0ea5e9 48%, #14b8a6 100%);',
        '  box-shadow: 0 -4px 24px rgba(56, 189, 248, 0.45);',
        '  transition: height 0.08s ease-out;',
        '}',
        '#pearlChargeText {',
        '  position: relative; z-index: 3; font-family: Montserrat, "JetBrains Mono", sans-serif;',
        '  font-size: clamp(32px, 7.5vmin, 64px); font-weight: 700; letter-spacing: 0.06em; padding-left: 0.06em;',
        '  color: #0c4a6e; line-height: 1;',
        '  text-shadow: 0 2px 16px rgba(255, 255, 255, 0.92), 0 0 22px rgba(255, 255, 255, 0.72);',
        '}',
        '#pearlChargeBtn.is-ready {',
        '  cursor: pointer; border: 2px solid rgba(186, 230, 253, 0.88);',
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
        '#pearlChargeBtn.is-ready #pearlChargeFill { height: 100% !important; }',
        '#pearlChargeBtn.is-ready #pearlChargeText {',
        '  color: #ffffff; font-size: clamp(64px, 17.5vmin, 180px); font-weight: 700;',
        '  letter-spacing: 0.04em; padding-left: 0.04em;',
        '  text-shadow: 0 6px 26px rgba(3, 105, 161, 0.54), 0 0 34px rgba(224, 242, 254, 0.50);',
        '  animation: pearlGoPop 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards, pearlTextBreathe 3.6s ease-in-out 0.34s infinite;',
        '}',
        '#pearlChargeBtn.is-ready:hover { filter: brightness(1.05); }',
        '#pearlChargeBtn.is-ready:active { transform: scale(0.95) !important; animation-play-state: paused; }',
        '@keyframes pearlGoPop {',
        '  0% { transform: scale(0.84); opacity: 0.85; }',
        '  100% { transform: scale(0.97); opacity: 0.96; }',
        '}',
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
        '#pearlAudioBadge {',
        '  position: relative; z-index: 2; display: inline-flex; align-items: center; justify-content: center; gap: 9px;',
        '  margin-top: -2px; padding: 8px 16px; max-width: min(92vw, 480px); border-radius: 9999px;',
        '  background: rgba(255, 255, 255, 0.74); border: 1px solid rgba(56, 189, 248, 0.34);',
        '  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);',
        '  box-shadow: 0 10px 26px -12px rgba(2, 132, 199, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.95);',
        '  color: #0f3a5c; font-family: "Anuphan", "Inter", sans-serif; font-size: clamp(11px, 1.45vmin, 13px);',
        '  font-weight: 500; letter-spacing: 0.02em; line-height: 1.35;',
        '  transition: background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease, transform 0.35s ease;',
        '}',
        '.pearl-gate-inner.is-ready #pearlAudioBadge {',
        '  border-color: rgba(14, 165, 233, 0.48);',
        '  box-shadow: 0 12px 30px -10px rgba(2, 132, 199, 0.30), 0 0 0 4px rgba(56, 189, 248, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.98);',
        '}',
        '#pearlAudioBadge.is-headphones {',
        '  background: rgba(240, 253, 250, 0.86); border-color: rgba(20, 184, 166, 0.48); color: #0f4c4c;',
        '  box-shadow: 0 12px 28px -10px rgba(13, 148, 136, 0.28), 0 0 0 4px rgba(45, 212, 191, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.96);',
        '}',
        '.pearl-audio-icon { width: 15px; height: 15px; flex-shrink: 0; color: #0284c7; transition: color 0.3s ease; }',
        '#pearlAudioBadge.is-headphones .pearl-audio-icon { color: #0d9488; }',
        '.pearl-soundwave { display: inline-flex; align-items: center; gap: 2.5px; height: 14px; flex-shrink: 0; }',
        '.pearl-wave-bar {',
        '  width: 2.5px; height: 100%; border-radius: 9999px; transform-origin: center;',
        '  background: linear-gradient(180deg, #0ea5e9 0%, #14b8a6 100%);',
        '  animation: pearlSoundWave 1.15s ease-in-out infinite;',
        '}',
        '.pearl-wave-bar:nth-child(1) { animation-delay: 0.00s; }',
        '.pearl-wave-bar:nth-child(2) { animation-delay: 0.18s; }',
        '.pearl-wave-bar:nth-child(3) { animation-delay: 0.36s; }',
        '.pearl-wave-bar:nth-child(4) { animation-delay: 0.12s; }',
        '#pearlAudioBadge.is-headphones .pearl-wave-bar {',
        '  background: linear-gradient(180deg, #0d9488 0%, #2dd4bf 100%);',
        '}',
        '@keyframes pearlSoundWave {',
        '  0%, 100% { transform: scaleY(0.28); opacity: 0.65; }',
        '  50% { transform: scaleY(1.0); opacity: 1.0; }',
        '}',
        '#pearlAudioBadgeText { text-align: left; }',
        '#pearlGpuBadge {',
        '  position: relative; z-index: 2; display: inline-flex; align-items: center; justify-content: center; gap: 7px;',
        '  margin-top: -4px; padding: 6px 14px; max-width: min(92vw, 520px); border-radius: 9999px;',
        '  background: rgba(241, 245, 249, 0.78); border: 1px solid rgba(148, 163, 184, 0.38);',
        '  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);',
        '  color: #334155; font-family: "JetBrains Mono", "Anuphan", sans-serif; font-size: clamp(9.5px, 1.25vmin, 11px);',
        '  font-weight: 500; letter-spacing: 0.03em; cursor: pointer; outline: none;',
        '  transition: background 0.25s ease, border-color 0.25s ease, transform 0.2s ease;',
        '}',
        '#pearlGpuBadge:hover { background: rgba(255, 255, 255, 0.94); border-color: rgba(14, 165, 233, 0.55); transform: translateY(-1px); }',
        '.pearl-gpu-dot { width: 7px; height: 7px; border-radius: 9999px; flex-shrink: 0; background: #0ea5e9; box-shadow: 0 0 8px rgba(14, 165, 233, 0.75); }',
        '#pearlGpuBadge[data-tier="high"] .pearl-gpu-dot { background: #14b8a6; box-shadow: 0 0 8px rgba(20, 184, 166, 0.75); }',
        '#pearlGpuBadge[data-tier="eco"] .pearl-gpu-dot { background: #f59e0b; box-shadow: 0 0 8px rgba(245, 158, 11, 0.75); }',
        '#pearlVisitorStat {',
        '  position: relative; z-index: 2; display: inline-flex; align-items: baseline; justify-content: center; gap: 6px;',
        '  margin-top: 2px; padding: 0; background: transparent; border: none; box-shadow: none;',
        '  color: #334155; font-family: "Anuphan", "Inter", sans-serif; font-size: clamp(11.5px, 1.45vmin, 13.5px);',
        '  font-weight: 500; letter-spacing: 0.03em;',
        '}',
        '#pearlVisitorCount {',
        '  color: #000000; font-family: "JetBrains Mono", "Montserrat", sans-serif;',
        '  font-size: clamp(14px, 1.9vmin, 18px); font-weight: 700; font-variant-numeric: tabular-nums;',
        '  letter-spacing: 0.04em;',
        '}',
        '',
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
        '  color: rgba(241, 248, 255, 0.90); font-family: "JetBrains Mono", "Anuphan", sans-serif;',
        '  font-size: 12px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase;',
        '  text-shadow: 0 2px 12px rgba(2, 8, 22, 0.85);',
        '  transition: color 0.28s ease, opacity 0.35s ease, background 0.25s ease, border-color 0.25s ease;',
        '}',
        'body.pearl-gate-active #btnFramelessSkip { color: rgba(30, 41, 59, 0.72); text-shadow: none; }',
        'body.pearl-gate-active #btnFramelessSkip:hover { color: #0f172a; }',
        '#btnFramelessSkip:hover { color: #ffffff; }',
        '#btnFramelessSkip.is-cinema-row2 {',
        '  padding: 5px 12px; border-radius: 9999px; font-size: 10.5px;',
        '  background: rgba(10, 22, 44, 0.64); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);',
        '  border: 1px solid rgba(186, 230, 253, 0.34); box-shadow: 0 6px 20px rgba(2, 8, 23, 0.38);',
        '  text-shadow: none;',
        '}',
        '#btnFramelessSkip.is-cinema-row2:hover { background: rgba(14, 165, 233, 0.36); border-color: rgba(186, 230, 253, 0.68); }',
        'body.portals-open #btnFramelessSkip { opacity: 0; pointer-events: none; }',
        '',
        '#cinemaDayContrastScrim {',
        '  position: fixed; inset: 0; z-index: 38; pointer-events: none; opacity: 0;',
        '  background:',
        '    linear-gradient(180deg, rgba(6, 15, 32, 0.54) 0%, rgba(6, 15, 32, 0.16) 14%, rgba(6, 15, 32, 0) 28%, rgba(6, 15, 32, 0) 78%, rgba(6, 15, 32, 0.48) 100%),',
        '    linear-gradient(270deg, rgba(6, 15, 32, 0.30) 0%, rgba(6, 15, 32, 0) 18%);',
        '  transition: opacity 0.35s ease;',
        '}',
        'body.cinema-active .top-hud .brand-title-line, body.cinema-active #engineTagSub {',
        '  color: #f8fbff !important;',
        '  text-shadow: 0 2px 14px rgba(3, 10, 24, 0.88), 0 1px 4px rgba(3, 10, 24, 0.72);',
        '}',
        'body.cinema-active #engineTagSub { color: rgba(186, 230, 253, 0.84) !important; }',
        'body.cinema-active .chapter-rail .chapter-dot-btn {',
        '  text-shadow: 0 1px 10px rgba(3, 10, 24, 0.92), 0 0 4px rgba(3, 10, 24, 0.75);',
        '  color: rgba(241, 248, 255, 0.88);',
        '}',
        'body.cinema-active .chapter-rail .chapter-dot-btn.is-active { color: #ffffff; }',
        'body.cinema-active .lens-telemetry, body.launch-active .lens-telemetry {',
        '  text-shadow: 0 1px 10px rgba(3, 10, 24, 0.95), 0 0 4px rgba(3, 10, 24, 0.80);',
        '  color: rgba(241, 248, 255, 0.92);',
        '}',
        '',
        '#prologueSoundHint {',
        '  position: fixed; left: 50%; bottom: max(24px, env(safe-area-inset-bottom)); transform: translateX(-50%); z-index: 94;',
        '  background: rgba(10, 22, 42, 0.68); backdrop-filter: blur(12px); border: 1px solid rgba(186, 230, 253, 0.34);',
        '  border-radius: 9999px; outline: none; padding: 8px 16px; cursor: pointer;',
        '  color: rgba(240, 249, 255, 0.94); font-size: 12.5px; font-weight: 500; letter-spacing: 0.06em;',
        '  opacity: 0; pointer-events: none; transition: opacity 0.32s ease;',
        '}',
        '#prologueSoundHint.is-show { opacity: 1; pointer-events: auto; }',
        '#dynamicCutMistOverlay {',
        '  position: fixed; inset: 0; z-index: 84; pointer-events: none; opacity: 0;',
        '  background: radial-gradient(circle at 50% 45%, rgba(248, 252, 255, 0.98) 0%, rgba(214, 232, 248, 0.95) 65%, rgba(190, 218, 242, 0.96) 100%);',
        '}',
        '#seamlessSceneDissolve {',
        '  position: fixed; inset: 0; z-index: 86; pointer-events: none; opacity: 0; visibility: hidden;',
        '  will-change: opacity, backdrop-filter;',
        '}',
        '#seamlessSceneDissolve::before, #seamlessSceneDissolve::after {',
        '  content: ""; position: absolute; inset: 0; pointer-events: none;',
        '}',
        '#seamlessSceneDissolve::before {',
        '  opacity: var(--dissolve-day, 1);',
        '  background: radial-gradient(ellipse 92% 78% at 50% 42%, rgba(255, 255, 255, 1.0) 0%, rgba(241, 248, 255, 0.99) 46%, rgba(214, 232, 248, 0.98) 100%);',
        '}',
        '#seamlessSceneDissolve::after {',
        '  opacity: var(--dissolve-space, 0);',
        '  background: radial-gradient(ellipse 86% 72% at 50% 46%, rgba(28, 58, 96, 0.98) 0%, rgba(13, 27, 50, 0.99) 54%, rgba(6, 14, 30, 1.0) 100%);',
        '}',
        '#dynamicImpactFlashOverlay {',
        '  position: fixed; inset: 0; z-index: 83; pointer-events: none; opacity: 0;',
        '  background: radial-gradient(circle at 50% 50%, rgba(224, 248, 255, 0.95) 0%, rgba(56, 189, 248, 0.45) 55%, rgba(15, 23, 42, 0) 100%);',
        '}',
        '',
        '#portalsOverlay .portal-shell-2026 {',
        '  display: grid; grid-template-columns: minmax(250px, 340px) minmax(0, 1fr);',
        '  gap: clamp(16px, 2.4vw, 28px); align-items: stretch; width: 100%;',
        '}',
        '#portalsOverlay {',
        '  overflow-y: auto; -webkit-overflow-scrolling: touch; overscroll-behavior: contain;',
        '}',
        '@media (max-width: 820px), (max-height: 760px) {',
        '  #portalsOverlay {',
        '    justify-content: flex-start !important;',
        '    padding-top: calc(max(124px, 15vh) + env(safe-area-inset-top)) !important;',
        '    padding-bottom: calc(36px + env(safe-area-inset-bottom)) !important;',
        '  }',
        '  #portalsOverlay .portal-shell-2026 { grid-template-columns: 1fr; gap: 12px; }',
        '  #portalsOverlay .portal-index-col { gap: 8px; }',
        '  .portal-idx-btn { padding: 10px 14px !important; border-radius: 14px !important; gap: 11px !important; }',
        '  .portal-idx-num { width: 30px !important; height: 30px !important; font-size: 12px !important; }',
        '  .portal-idx-title { font-size: 14.5px !important; }',
        '  #portalsOverlay #liquidCard2026 { padding: 18px 18px 20px !important; border-radius: 20px !important; }',
        '  #portalsOverlay footer { border-radius: 20px !important; padding: 10px 16px !important; width: 100%; }',
        '  body.portals-open .top-hud {',
        '    top: 0 !important; left: 0 !important; right: 0 !important;',
        '    padding: calc(12px + env(safe-area-inset-top)) 16px 14px !important;',
        '    background: linear-gradient(180deg, rgba(4, 10, 22, 0.90) 0%, rgba(4, 10, 22, 0.68) 72%, rgba(4, 10, 22, 0) 100%);',
        '    backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);',
        '  }',
        '}',
        '#portalsOverlay .portal-index-col {',
        '  display: flex; flex-direction: column; gap: 10px; justify-content: center;',
        '}',
        '.portal-idx-btn {',
        '  position: relative; width: 100%; display: flex; align-items: center; gap: 14px;',
        '  padding: 14px 18px; border-radius: 18px; text-align: left; cursor: pointer; outline: none;',
        '  background: rgba(7, 16, 32, 0.68); border: 1px solid rgba(186, 230, 253, 0.16);',
        '  backdrop-filter: blur(18px) saturate(140%); -webkit-backdrop-filter: blur(18px) saturate(140%);',
        '  box-shadow: 0 12px 32px -12px rgba(2, 8, 23, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.10);',
        '  color: rgba(226, 238, 252, 0.84);',
        '  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), background 0.28s ease, border-color 0.28s ease, box-shadow 0.28s ease;',
        '}',
        '.portal-idx-btn::before {',
        '  content: ""; position: absolute; left: 0; top: 18%; bottom: 18%; width: 3px; border-radius: 999px;',
        '  background: var(--item-accent, #38bdf8); opacity: 0; transition: opacity 0.25s ease;',
        '}',
        '.portal-idx-btn:hover {',
        '  background: rgba(12, 26, 52, 0.82); border-color: rgba(186, 230, 253, 0.36);',
        '  transform: translateX(4px); color: #ffffff;',
        '}',
        '.portal-idx-btn.is-active {',
        '  background: linear-gradient(135deg, rgba(12, 32, 62, 0.88) 0%, rgba(8, 22, 44, 0.84) 100%);',
        '  border-color: rgba(125, 211, 252, 0.58); color: #ffffff; transform: translateX(6px);',
        '  box-shadow: 0 18px 42px -12px rgba(2, 132, 199, 0.42), 0 0 0 1px rgba(125, 211, 252, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.24);',
        '}',
        '.portal-idx-btn.is-active::before { opacity: 1; }',
        '.portal-idx-num {',
        '  font-family: "JetBrains Mono", monospace; font-size: 13px; font-weight: 700; letter-spacing: 0.08em;',
        '  width: 34px; height: 34px; border-radius: 11px; flex-shrink: 0;',
        '  display: inline-flex; align-items: center; justify-content: center;',
        '  background: rgba(255, 255, 255, 0.07); border: 1px solid rgba(255, 255, 255, 0.14);',
        '  color: #7dd3fc; transition: background 0.25s ease, color 0.25s ease;',
        '}',
        '.portal-idx-btn.is-active .portal-idx-num {',
        '  background: linear-gradient(135deg, #0284c7 0%, #14b8a6 100%);',
        '  border-color: rgba(224, 242, 254, 0.6); color: #ffffff;',
        '  box-shadow: 0 4px 14px rgba(14, 165, 233, 0.45);',
        '}',
        '.portal-idx-meta { display: flex; flex-direction: column; gap: 3px; min-width: 0; }',
        '.portal-idx-title {',
        '  font-family: "Montserrat", "Anuphan", sans-serif; font-size: 16px; font-weight: 600;',
        '  letter-spacing: 0.03em; color: #f8fbff; line-height: 1.25;',
        '}',
        '.portal-idx-sub {',
        '  font-family: "JetBrains Mono", monospace; font-size: 9.5px; letter-spacing: 0.12em;',
        '  text-transform: uppercase; color: rgba(186, 230, 253, 0.72); line-height: 1.35;',
        '  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;',
        '}',
        '#portalsOverlay #liquidCard2026 {',
        '  position: relative; padding: clamp(24px, 3.2vw, 38px); border-radius: 26px; overflow: hidden;',
        '  background: linear-gradient(145deg, rgba(8, 18, 36, 0.78) 0%, rgba(10, 24, 48, 0.70) 55%, rgba(6, 14, 30, 0.82) 100%) !important;',
        '  border: 1px solid rgba(186, 230, 253, 0.28) !important;',
        '  backdrop-filter: blur(22px) saturate(155%) !important; -webkit-backdrop-filter: blur(22px) saturate(155%) !important;',
        '  box-shadow: 0 28px 72px -18px rgba(2, 8, 23, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.08), inset 0 1.5px 0 rgba(255, 255, 255, 0.26) !important;',
        '}',
        '#portalsOverlay .portal-cta-btn {',
        '  display: inline-flex; align-items: center; justify-content: center; gap: 8px;',
        '  padding: 12px 26px; border-radius: 9999px; font-weight: 600; font-size: 13.5px;',
        '  letter-spacing: 0.04em; text-decoration: none; color: #071324; background: #ffffff;',
        '  box-shadow: 0 12px 30px -8px rgba(56, 189, 248, 0.45), inset 0 1px 0 #ffffff;',
        '  transition: transform 0.24s ease, box-shadow 0.24s ease, background 0.24s ease;',
        '}',
        '#portalsOverlay .portal-cta-btn:hover {',
        '  transform: translateY(-2px); background: #f0f9ff;',
        '  box-shadow: 0 18px 38px -8px rgba(56, 189, 248, 0.68);',
        '}',
        '#portalsOverlay footer {',
        '  display: inline-flex; flex-direction: column; align-items: center; align-self: center; gap: 6px;',
        '  padding: 10px 24px; border-radius: 9999px; color: rgba(241, 248, 255, 0.92) !important;',
        '  background: rgba(6, 14, 28, 0.76); border: 1px solid rgba(186, 230, 253, 0.24);',
        '  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);',
        '  box-shadow: 0 12px 32px -10px rgba(2, 8, 23, 0.62);',
        '}',
        '#portalsOverlay .portal-footer-copy {',
        '  color: rgba(226, 238, 252, 0.88) !important; font-size: 11.5px; text-align: center;',
        '}',
        '#portalsOverlay .portal-footer-links {',
        '  display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 10px; font-size: 11.5px;',
        '  color: rgba(186, 230, 253, 0.88) !important;',
        '}',
        '#portalsOverlay .portal-visitor-stat {',
        '  display: inline-flex; align-items: baseline; gap: 5px; color: rgba(226, 238, 252, 0.88) !important;',
        '}',
        '#portalsOverlay .portal-visitor-stat strong {',
        '  color: #ffffff !important; font-family: "JetBrains Mono", "Montserrat", sans-serif;',
        '  font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: 0.03em;',
        '}',
        '#portalsOverlay .portal-link-btn {',
        '  background: transparent; border: none; padding: 2px 6px; cursor: pointer;',
        '  color: #bae6fd !important; font-weight: 500; transition: color 0.2s ease;',
        '}',
        '#portalsOverlay .portal-link-btn:hover { color: #ffffff !important; text-decoration: underline; }',
        '#cinemaToast {',
        '  top: max(68px, env(safe-area-inset-top, 16px) + 52px) !important;',
        '  bottom: auto !important; height: auto !important; max-height: 48px !important;',
        '  width: max-content !important; max-width: min(90vw, 420px) !important;',
        '  display: inline-flex !important; align-items: center !important; justify-content: center !important;',
        '  white-space: nowrap !important;',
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
          <div id="pearlChargeHint">กำลังปรับเทียบลำแสงเลเซอร์ 1,550 nm FSO • เตรียมฉาก 5 ชั้นบรรยากาศและระบบเสียง</div>
          <div id="pearlAudioBadge" role="status" aria-live="polite">
            <svg class="pearl-audio-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
              <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
            </svg>
            <span class="pearl-soundwave" aria-hidden="true">
              <span class="pearl-wave-bar"></span>
              <span class="pearl-wave-bar"></span>
              <span class="pearl-wave-bar"></span>
              <span class="pearl-wave-bar"></span>
            </span>
            <span id="pearlAudioBadgeText">แนะนำเปิดเสียงหรือสวมหูฟัง • เพื่อรับชมพร้อมเสียงบรรยาย</span>
          </div>
          <button id="pearlGpuBadge" type="button" data-tier="ultra" aria-label="Switch GPU Quality Tier">
            <span class="pearl-gpu-dot" aria-hidden="true"></span>
            <span id="pearlGpuBadgeText">กำลังตรวจวัดความแรงการ์ดจอและปรับระดับ WebGPU อัตโนมัติ...</span>
          </button>
          <div id="pearlVisitorStat" aria-live="polite">
            <span id="pearlVisitorLabel">ผู้เข้าชม</span>
            <strong id="pearlVisitorCount">—</strong>
            <span id="pearlVisitorUnit">ครั้ง</span>
          </div>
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

      const gpuBtn = gate.querySelector('#pearlGpuBadge');
      if (gpuBtn) {
        gpuBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          cycleQualityTierManual();
        });
      }

      const pBtn = gate.querySelector('#pearlChargeBtn');
      if (pBtn) {
        pBtn.addEventListener('click', () => beginContinuousJourneyFromPearlGate());
      }
      syncPearlGateLanguageUI();
      initSilentHeadphoneObserver();
      startPearlGateChargeLoop();
    }

    // Count & display permanent visitor statistics on ALL entry paths (including ?skip=1)
    fetchAndUpdateRealVisitorCount();

    if (!document.getElementById('cinemaDayContrastScrim') && document.body) {
      const scrim = document.createElement('div');
      scrim.id = 'cinemaDayContrastScrim';
      scrim.setAttribute('aria-hidden', 'true');
      document.body.appendChild(scrim);
    }

    if (!document.getElementById('btnFramelessSkip') && document.body) {
      const skipBtn = document.createElement('button');
      skipBtn.id = 'btnFramelessSkip';
      skipBtn.type = 'button';
      skipBtn.textContent = state.lang === 'en' ? 'SKIP' : 'ข้าม';
      skipBtn.setAttribute(
        'aria-label',
        state.lang === 'en' ? 'Skip to Portals' : 'ข้ามไปยังหน้าพอร์ทัล'
      );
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
      mist.setAttribute('aria-hidden', 'true');
      document.body.appendChild(mist);
    }

    if (!document.getElementById('seamlessSceneDissolve') && document.body) {
      const dissolve = document.createElement('div');
      dissolve.id = 'seamlessSceneDissolve';
      dissolve.setAttribute('aria-hidden', 'true');
      document.body.appendChild(dissolve);
    }

    if (!document.getElementById('dynamicImpactFlashOverlay') && document.body) {
      const flash = document.createElement('div');
      flash.id = 'dynamicImpactFlashOverlay';
      flash.setAttribute('aria-hidden', 'true');
      document.body.appendChild(flash);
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
      document.body.appendChild(host);
    }
    const isEn = lang === 'en';
    const safeReason = escapeHtml(techReason || '');
    host.classList.remove('hidden');
    host.style.cssText =
      'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(4,10,24,0.88);backdrop-filter:blur(12px);';
    host.innerHTML = `
      <div class="engine-fatal-card space-y-4" style="max-width:520px;width:100%;padding:24px;border-radius:20px;background:rgba(10,20,40,0.92);border:1px solid rgba(125,211,252,0.28);color:#f8fafc;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="width:10px;height:10px;border-radius:9999px;background:#fbbf24;display:inline-block;"></span>
          <span style="font-family:monospace;font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#7dd3fc;">
            ORGAN CLOUD 2.0 • BOOT DIAGNOSTIC (${BUILD_TAG})
          </span>
        </div>
        <h2 style="font-size:20px;font-weight:600;margin:0;color:#ffffff;">${escapeHtml(title)}</h2>
        <p style="font-size:13px;color:#cbd5e1;line-height:1.6;margin:0;">${escapeHtml(detail)}</p>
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

// ============================================================================
// 4. HUD SYNC, IMAX CREDITS, SUBTITLES, LIQUID-GLASS PORTALS & CREDITS MODAL
// ============================================================================
function syncAutoFlyBtn() {
  const btn = document.getElementById('btnAutoFly');
  if (!btn) return;
  const isEn = state.lang === 'en';
  const fullLabel = state.autoFly
    ? isEn
      ? '❚❚ Pause Fly'
      : '❚❚ หยุดเล่น'
    : isEn
      ? '▶ Auto-Fly'
      : '▶ เล่นอัตโนมัติ';
  const shortLabel = state.autoFly ? '❚❚' : '▶';
  btn.classList.toggle('is-active', Boolean(state.autoFly));
  btn.innerHTML = `<span class="hud-lbl-full">${fullLabel}</span><span class="hud-lbl-short">${shortLabel}</span>`;
}

function syncAudioBtn() {
  const btn = document.getElementById('btnAudio');
  if (!btn) return;
  const isEn = state.lang === 'en';
  const active = Boolean(state.audioOn || state.voicePlaying || state.bgmActive);
  const fullLabel = active
    ? isEn
      ? '🔊 Keynote ON'
      : '🔊 เสียงเปิด'
    : isEn
      ? '🔇 Audio OFF'
      : '🔇 เสียงปิด';
  const shortLabel = active ? '🔊' : '🔇';
  btn.classList.toggle('is-active', active);
  btn.innerHTML = `<span class="hud-lbl-full">${fullLabel}</span><span class="hud-lbl-short">${shortLabel}</span>`;
}

function setImaxExpanded(expanded) {
  const allowBars =
    Boolean(state.letterbox) &&
    window.innerWidth >= 820 &&
    window.innerWidth > window.innerHeight;
  const next = Boolean(expanded && allowBars);
  if (state.imaxExpanded === next) return;
  state.imaxExpanded = next;
  if (document.body) {
    document.body.classList.toggle('imax-expanded', next);
  }
}

function syncSubtitlesBtn() {
  const btn = document.getElementById('btnSubtitles');
  if (btn) {
    btn.classList.toggle('is-active', Boolean(state.subtitlesOn));
  }
}

function syncFullscreenBtn() {
  const isFs = Boolean(
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.msFullscreenElement
  );
  state.fullscreenOn = isFs;
  const btn = document.getElementById('btnFullscreen');
  if (btn) {
    btn.classList.toggle('is-active', isFs);
    btn.textContent = isFs ? '✕ IMAX' : '⛶ IMAX';
  }
}

function toggleImaxFullscreen() {
  try {
    const docEl = document.documentElement;
    const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    if (!isFs) {
      const req = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
      if (typeof req === 'function') {
        Promise.resolve(req.call(docEl)).catch(() => {
          showToast(
            state.lang === 'en'
              ? 'Fullscreen unavailable on this browser'
              : 'เบราว์เซอร์นี้ไม่รองรับโหมดเต็มจอ'
          );
        });
      }
    } else {
      const ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (typeof ex === 'function') {
        Promise.resolve(ex.call(document)).catch(() => {});
      }
    }
  } catch (_) {}
}

function updateImaxOpeningCredit(prologueSec = -1) {
  const host = document.getElementById('imaxOpeningCredit');
  const kickerEl = document.getElementById('imaxCreditKicker');
  const yearEl = document.getElementById('imaxCreditYear');
  if (!host || !kickerEl || !yearEl) return;

  if (state.phase !== 'paper_prologue' || prologueSec < 0.35 || prologueSec > 7.4) {
    host.classList.remove('is-visible');
    return;
  }

  const isEn = state.lang === 'en';
  if (prologueSec < 3.4) {
    kickerEl.textContent = isEn
      ? 'RAJAVITHI HOSPITAL COE PRESENTS'
      : 'ศูนย์ความเป็นเลิศฯ โรงพยาบาลราชวิถี นำเสนอ';
    yearEl.textContent = '';
    host.classList.add('is-visible');
  } else if (prologueSec < 3.9) {
    host.classList.remove('is-visible');
  } else {
    kickerEl.textContent = isEn
      ? 'THAILAND’S FIRST HEART & LUNG TRANSPLANT'
      : 'ปฐมบทการปลูกถ่ายหัวใจและปอดแห่งแรกของไทย';
    yearEl.textContent = '1989';
    host.classList.add('is-visible');
  }
}

let lastSubtitleText = '';
function updateCinemaSubtitles() {
  const bar = document.getElementById('imaxSubtitleBar');
  if (!bar) return;

  // Enforce sleek wide cinema bar geometry even if a browser caches older index.html CSS
  bar.style.setProperty('left', '4vw', 'important');
  bar.style.setProperty('right', '4vw', 'important');
  bar.style.setProperty('margin-inline', 'auto', 'important');
  bar.style.setProperty('width', 'fit-content', 'important');
  bar.style.setProperty('max-width', 'min(92vw, 720px)', 'important');
  bar.style.setProperty('padding', '8px 16px', 'important');
  bar.style.setProperty('border-radius', '12px', 'important');

  if (
    !state.subtitlesOn ||
    state.phase === 'pearl_gate' ||
    uiCache.portalsInteractive
  ) {
    if (lastSubtitleText !== '') {
      lastSubtitleText = '';
      bar.classList.remove('is-show');
    }
    return;
  }

  const isEn = state.lang === 'en';
  const narr =
    audio && typeof audio.getNarrationState === 'function' ? audio.getNarrationState() : null;
  let cueText = '';

  if (narr && narr.active && narr.duration > 0.5) {
    const frac = clamp01(narr.currentTime / narr.duration);
    const list = narr.phase === 'prologue' ? PROLOGUE_SUBTITLES : UNIFIED_SUBTITLES;
    for (let i = 0; i < list.length; i++) {
      if (frac >= list[i].f0 && frac <= list[i].f1) {
        cueText = isEn ? list[i].en : list[i].th;
        break;
      }
    }
  } else if (
    state.phase === 'paper_prologue' &&
    state.prologueClock >= 0.4 &&
    state.prologueClock <= 9.6
  ) {
    const frac = clamp01(state.prologueClock / 9.2);
    for (let i = 0; i < PROLOGUE_SUBTITLES.length; i++) {
      if (frac >= PROLOGUE_SUBTITLES[i].f0 && frac <= PROLOGUE_SUBTITLES[i].f1) {
        cueText = isEn ? PROLOGUE_SUBTITLES[i].en : PROLOGUE_SUBTITLES[i].th;
        break;
      }
    }
  } else if (state.phase === 'cinema' && state.progress < 0.87) {
    const pC = clamp01(state.progress / 0.86);
    const idx = Math.min(UNIFIED_SUBTITLES.length - 1, Math.floor(pC * UNIFIED_SUBTITLES.length));
    cueText = isEn ? UNIFIED_SUBTITLES[idx].en : UNIFIED_SUBTITLES[idx].th;
  }

  if (cueText !== lastSubtitleText) {
    lastSubtitleText = cueText;
    if (cueText) {
      bar.textContent = cueText;
      bar.classList.add('is-show');
    } else {
      bar.classList.remove('is-show');
    }
  }
}

function syncQualityBtn() {
  const btn = document.getElementById('btnQuality');
  const tier = String(state.qualityTier || (state.ultra ? 'ultra' : 'high')).toUpperCase();
  const backend = state.gpuBackend || 'WEBGPU';
  if (btn) {
    btn.classList.toggle('is-active', tier === 'ULTRA');
    btn.textContent = `⚡ ${backend} ${tier}`;
  }
  syncPearlGateLanguageUI();
}

function cycleQualityTierManual() {
  const order = ['ultra', 'high', 'eco'];
  const curIdx = order.indexOf(state.qualityTier || 'ultra');
  const nextTier = order[(curIdx + 1) % order.length];
  state.userOverrodeQuality = true;
  state.qualityTier = nextTier;
  state.ultra = nextTier === 'ultra';
  if (engine && typeof engine.applyQualityProfile === 'function') {
    engine.applyQualityProfile(nextTier);
  }
  syncQualityBtn();
  showToast(`⚡ ${state.gpuBackend || 'WEBGPU'} ${nextTier.toUpperCase()}`);
}

function syncTapVoiceHint() {
  const chip = document.getElementById('flightVoiceChip');
  const btn = document.getElementById('btnForceVoiceChip');
  if (!chip || !btn) return;
  const isEn = state.lang === 'en';
  btn.textContent = isEn
    ? '🔊 Tap to Enable 24kHz AI Keynote Voice'
    : '🔊 แตะหน้าจอเพื่อเปิดเสียง AI ต้อนรับ (24kHz)';
  const shouldShow =
    state.phase === 'cinema' &&
    !state.audioOn &&
    !state.voicePlaying &&
    !state.bgmActive &&
    !uiCache.portalsInteractive &&
    state.progress > 0.02 &&
    state.progress < 0.86;
  chip.classList.toggle('is-show', shouldShow);
  chip.style.opacity = shouldShow ? '1' : '0';
  chip.style.pointerEvents = shouldShow ? 'auto' : 'none';
}

function selectPortalCard(idx) {
  if (!Array.isArray(PORTALS) || PORTALS.length === 0) return;
  const clamped = ((idx % PORTALS.length) + PORTALS.length) % PORTALS.length;
  state.activePortalIdx = clamped;
  renderPortals2026();
}

function renderPortals2026() {
  try {
    const indexCol = document.getElementById('portalIndexCol');
    const cardBody = document.getElementById('liquidCardBody');
    const cardShell = document.getElementById('liquidCard2026');
    if (!indexCol || !cardBody || !Array.isArray(PORTALS) || PORTALS.length === 0) return;

    const isEn = state.lang === 'en';
    const activeIdx = Math.max(0, Math.min(PORTALS.length - 1, state.activePortalIdx));
    state.activePortalIdx = activeIdx;

    indexCol.innerHTML = PORTALS.map((p, idx) => {
      const num = p.num || `0${idx + 1}`;
      const label = pickLocalized(p, 'title', pickLocalized(p, 'name', `Portal ${num}`));
      const shortTag = pickLocalized(
        p,
        'tag',
        pickLocalized(p, 'badge', pickLocalized(p, 'subtitle', 'ORGAN CLOUD 2.0'))
      );
      const accent =
        typeof p.accentHex === 'number'
          ? `#${p.accentHex.toString(16).padStart(6, '0')}`
          : p.accentColor || '#38bdf8';
      const isAct = idx === activeIdx;
      return `
        <button type="button" class="portal-idx-btn ${isAct ? 'is-active' : ''}" data-portal-idx="${idx}" style="--item-accent:${accent};">
          <span class="portal-idx-num">${escapeHtml(num)}</span>
          <span class="portal-idx-meta">
            <span class="portal-idx-title">${escapeHtml(label)}</span>
            <span class="portal-idx-sub">${escapeHtml(shortTag)}</span>
          </span>
        </button>
      `;
    }).join('');

    indexCol.querySelectorAll('.portal-idx-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-portal-idx') || '0', 10) || 0;
        if (idx !== state.activePortalIdx) {
          selectPortalCard(idx);
        }
      });
    });

    const active = PORTALS[activeIdx];
    const fb =
      PORTAL_FALLBACK_COPY[activeIdx % PORTAL_FALLBACK_COPY.length] || PORTAL_FALLBACK_COPY[0];
    const eyebrow = pickLocalized(
      active,
      'tag',
      pickLocalized(active, 'badge', pickLocalized(active, 'subtitle', 'ORGAN CLOUD 2.0'))
    );
    const title = pickLocalized(active, 'title', pickLocalized(active, 'name', 'ORGAN CLOUD 2.0'));
    const desc =
      pickLocalized(active, 'desc', '') ||
      pickLocalized(active, 'description', '') ||
      pickLocalized(active, 'summary', '') ||
      pickLocalized(active, 'body', '') ||
      pickLocalized(active, 'detail', '') ||
      pickLocalized(active, 'sub', '') ||
      (isEn ? fb.descEn : fb.descTh);
    const ctaText =
      pickLocalized(active, 'cta', '') ||
      pickLocalized(active, 'ctaLabel', '') ||
      (isEn ? fb.ctaEn : fb.ctaTh);
    const foundFeatures = pickLocalizedList(active, [
      'features',
      'highlights',
      'bullets',
      'tags',
      'chips',
      'pills'
    ]);
    const features = foundFeatures.length
      ? foundFeatures
      : isEn
        ? fb.featuresEn
        : fb.featuresTh;
    const href = resolvePortalUrl(active, state.lang);

    const accentHexStr =
      typeof active.accentHex === 'number'
        ? `#${active.accentHex.toString(16).padStart(6, '0')}`
        : active.accentColor || '#38bdf8';

    if (cardShell) {
      cardShell.style.setProperty('--portal-accent', accentHexStr);
    }
    diamondPortal?.setPortalAccent?.(active);

    const pillsHtml = features.length
      ? `<div class="flex flex-wrap gap-2 mt-4">
          ${features
            .map(
              (f) =>
                `<span class="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium bg-sky-400/12 border border-sky-200/25 text-sky-100">${escapeHtml(f)}</span>`
            )
            .join('')}
        </div>`
      : '';

    const targetAttrs =
      active.external || active.target === '_blank'
        ? ' target="_blank" rel="noopener noreferrer"'
        : '';

    cardBody.innerHTML = `
      <div class="space-y-3.5 text-left">
        <div class="flex items-center justify-between gap-3">
          <span class="font-mono-clean text-[11px] font-medium tracking-[0.20em] uppercase text-sky-300">
            ${escapeHtml(active.num || `0${activeIdx + 1}`)} • ${escapeHtml(eyebrow)}
          </span>
          <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${accentHexStr};box-shadow:0 0 14px ${accentHexStr};"></span>
        </div>
        <h2 class="font-imax text-2xl sm:text-4xl font-semibold tracking-[0.04em] text-white m-0 drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)]">
          ${escapeHtml(title)}
        </h2>
        <p class="text-xs sm:text-[15px] text-slate-100/90 leading-relaxed m-0 max-w-[60ch]">
          ${escapeHtml(desc)}
        </p>
        ${pillsHtml}
        <div class="pt-5 flex flex-wrap items-center gap-3">
          <a href="${escapeHtml(href)}"${targetAttrs} class="portal-cta-btn">
            <span>${escapeHtml(ctaText)}</span>
          </a>
        </div>
      </div>
    `;
  } catch (err) {
    console.warn('[organ cloud 2.0] renderPortals2026 notice:', err);
  }
}

function openIpModal() {
  const modal = document.getElementById('portalIpModal');
  if (!modal) return;
  const isEn = state.lang === 'en';
  const title = isEn
    ? 'Credits, Licenses & Terms of Use'
    : 'เครดิตหน่วยงาน ซอฟต์แวร์โอเพนซอร์ส และข้อกำหนดการใช้งาน';
  const body = isEn
    ? '© 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services, Ministry of Public Health, Thailand. Developed for medical education and public benefit.'
    : '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ กระทรวงสาธารณสุข • จัดทำขึ้นเพื่อการศึกษาทางการแพทย์และสาธารณประโยชน์';
  const creditsTitle = isEn
    ? 'Third-Party Public Domain, Geospatial & Open-Source Credits'
    : 'เครดิตสื่อสาธารณะ ข้อมูลภูมิสารสนเทศ และโอเพนซอร์สภายนอก';
  const creditsList = isEn
    ? [
        '<strong>NASA 3D Resources (Public Domain):</strong> 3D spacecraft models (TDRS, Gateway Lunar Space Station, GOES-R, Landsat 8) courtesy of NASA (science.nasa.gov). Use does not imply NASA endorsement, sponsorship, or affiliation.',
        '<strong>Celestial 3D Models (CC BY 4.0):</strong> "Earth 8K" &amp; "Galaxy Collision 2 - Milky Way x Andromeda" by ADITYA 3D (Sketchfab), licensed under Creative Commons Attribution 4.0.',
        '<strong>Ground Observatory 3D Model (CC BY-SA 4.0):</strong> "Observatory Telescope" by 不修仙众人类 (Sketchfab), optimized for real-time WebGPU rendering and licensed under Creative Commons Attribution-ShareAlike 4.0.',
        '<strong>Esri World Imagery &amp; AWS Open Data Terrarium DEM:</strong> Himalayan satellite imagery courtesy of Esri; elevation tiles via Mapzen / AWS Terrarium (SRTM, GMTED, USGS, NASA).',
        '<strong>Open-Source Engines &amp; Audio:</strong> Three.js WebGPU (MIT), Google Draco 3D Compression (Apache 2.0), Tone.js (MIT), Tailwind CSS (MIT).',
        '<strong>Cinematic Score (Pixabay License):</strong> Music by Nikita Kondrashev from Pixabay.',
        '<strong>Typography (Google Fonts / SIL OFL 1.1):</strong> Anuphan (Cadson Demak), Montserrat, Inter, JetBrains Mono.',
        '<strong>Voice Synthesis:</strong> Bilingual studio narration powered by Google Gemini TTS.'
      ]
    : [
        '<strong>NASA 3D Resources (สาธารณสมบัติ / Public Domain):</strong> โมเดลยานอวกาศ 3 มิติ (TDRS, Gateway Lunar Space Station, GOES-R, Landsat 8) จาก NASA (science.nasa.gov) การนำมาใช้มิได้สื่อถึงการรับรอง การสนับสนุน หรือความเชื่อมโยงอย่างเป็นทางการจาก NASA',
        '<strong>โมเดลวัตถุท้องฟ้า 3 มิติ (CC BY 4.0):</strong> "Earth 8K" และ "Galaxy Collision 2 - Milky Way x Andromeda" โดย ADITYA 3D (Sketchfab) ภายใต้สัญญาอนุญาต Creative Commons Attribution 4.0',
        '<strong>โมเดลหอดูดาวภาคพื้นดิน (CC BY-SA 4.0):</strong> "Observatory Telescope" โดย 不修仙众人类 (Sketchfab) ปรับแต่งเพื่อการแสดงผล WebGPU ภายใต้สัญญาอนุญาต Creative Commons Attribution-ShareAlike 4.0',
        '<strong>Esri World Imagery และ AWS Terrarium DEM:</strong> ภาพถ่ายดาวเทียมเทือกเขาหิมาลัยจาก Esri และข้อมูลระดับความสูงจาก Mapzen / AWS Open Data (SRTM, GMTED, USGS, NASA)',
        '<strong>ซอฟต์แวร์โอเพนซอร์ส 3 มิติและเสียง:</strong> Three.js WebGPU (MIT), Google Draco 3D Compression (Apache 2.0), Tone.js (MIT), Tailwind CSS (MIT)',
        '<strong>ดนตรีประกอบภาพยนตร์ (Pixabay License):</strong> ดนตรีโดย Nikita Kondrashev จาก Pixabay',
        '<strong>แบบอักษร (Google Fonts / SIL OFL 1.1):</strong> Anuphan (Cadson Demak), Montserrat, Inter, JetBrains Mono',
        '<strong>ระบบสังเคราะห์เสียงบรรยาย:</strong> เสียงบรรยายสองภาษาผ่าน Google Gemini TTS'
      ];

  modal.classList.remove('hidden');
  modal.style.cssText =
    'position:fixed;inset:0;z-index:120;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(4,10,22,0.78);backdrop-filter:blur(14px);';
  modal.innerHTML = `
    <div class="w-full max-w-[560px] max-h-[86vh] overflow-y-auto rounded-2xl border border-white/20 bg-slate-950/94 p-6 text-slate-100 shadow-2xl space-y-4">
      <div class="font-mono-clean text-[10px] tracking-[0.2em] uppercase text-sky-300">
        ORGAN CLOUD 2.0 • RAJAVITHI HOSPITAL COE
      </div>
      <h3 class="font-imax text-lg font-semibold text-white m-0">${escapeHtml(title)}</h3>
      <p class="text-xs sm:text-sm text-slate-300 leading-relaxed m-0">${escapeHtml(body)}</p>
      <div class="rounded-xl bg-white/5 border border-sky-200/15 p-3.5 space-y-2">
        <div class="font-mono-clean text-[10px] tracking-[0.14em] uppercase text-teal-300">
          ${escapeHtml(creditsTitle)}
        </div>
        <ul class="m-0 pl-4 space-y-1.5 text-[11.5px] sm:text-xs text-slate-300/90 leading-relaxed">
          ${creditsList.map((item) => `<li>${item}</li>`).join('')}
        </ul>
      </div>
      <div class="pt-2 flex justify-end border-t border-white/15">
        <button id="btnCloseIpModal" type="button" class="hud-pill !px-5">
          ${isEn ? 'Close' : 'ปิดหน้าต่าง'}
        </button>
      </div>
    </div>
  `;
  const closeBtn = document.getElementById('btnCloseIpModal');
  if (closeBtn) closeBtn.addEventListener('click', closeIpModal);
}

function closeIpModal() {
  const modal = document.getElementById('portalIpModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.style.display = 'none';
}

function applyLanguageTexts() {
  const isEn = state.lang === 'en';
  document.documentElement.setAttribute('lang', state.lang);
  try {
    localStorage.setItem(ENGINE_CONFIG.STORAGE_LANG_KEY || 'rjcloud_lang_v2', state.lang);
  } catch (_) {}

  const heartSub = document.getElementById('heartCaptionSub');
  if (heartSub) {
    heartSub.textContent = isEn
      ? 'One Donor Can Save Up to Eight Lives — Continuing the Gift of Life from 1989 to 2027'
      : 'หนึ่งผู้บริจาค ต่อลมหายใจใหม่ได้ถึงแปดชีวิต — สืบสานความหวังแห่งการปลูกถ่ายอวัยวะตั้งแต่ ค.ศ. 1989 สู่ 2027';
  }

  const footerShort = document.getElementById('portalFooterShort');
  if (footerShort) {
    footerShort.textContent = isEn
      ? '© 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital • All Rights Reserved'
      : '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ • สงวนลิขสิทธิ์';
  }

  const replayBtn = document.getElementById('btnReplayFlight');
  if (replayBtn) {
    replayBtn.textContent = isEn ? '↺ Replay Journey' : '↺ ชมการเดินทางอีกครั้ง';
  }

  const ipBtn = document.getElementById('btnOpenIpModal');
  if (ipBtn) {
    ipBtn.textContent = isEn ? '© Credits & Terms' : '© เครดิตและข้อกำหนดการใช้งาน';
  }

  const langBtn = document.getElementById('btnLang');
  if (langBtn) {
    langBtn.textContent = isEn ? 'TH / EN' : 'ไทย / EN';
  }

  syncPearlGateLanguageUI();
  syncAutoFlyBtn();
  syncAudioBtn();
  syncSubtitlesBtn();
  syncFullscreenBtn();
  syncQualityBtn();
  syncTapVoiceHint();
  renderPortals2026();
}

// ============================================================================
// 5. ATMOSPHERIC VEILS & LIVE 5-LAYER ATMOSPHERIC TELEMETRY UPDATERS
// ============================================================================
function setScreenMistOpacity(op) {
  const val = clamp01(Number(op) || 0.0);
  const str = val > 0.004 ? val.toFixed(3) : '0';
  const el =
    document.getElementById('whiteMistVeil') ||
    document.getElementById('dynamicCutMistOverlay');
  if (el) el.style.opacity = str;
}

function setSeamlessDissolveVisual(opacity01, tone01 = 0.0, blurPx = 0.0) {
  void blurPx;
  const el = document.getElementById('seamlessSceneDissolve');
  if (!el) return;
  const op = clamp01(Number(opacity01) || 0.0);
  const tn = clamp01(Number(tone01) || 0.0);

  if (op <= 0.003) {
    el.style.opacity = '0';
    el.style.visibility = 'hidden';
    return;
  }

  el.style.visibility = 'visible';
  el.style.opacity = op.toFixed(4);
  el.style.setProperty('--dissolve-day', (1.0 - tn).toFixed(3));
  el.style.setProperty('--dissolve-space', tn.toFixed(3));
}

function setImpactFlashOpacity(op) {
  const val = clamp01(Number(op) || 0.0);
  const str = val > 0.004 ? val.toFixed(3) : '0';
  const el =
    document.getElementById('cinemaCutFlash') ||
    document.getElementById('dynamicImpactFlashOverlay');
  if (el) el.style.opacity = str;
}

function setDaylightContrastScrim(opacity01) {
  const op = clamp01(Number(opacity01) || 0.0);
  if (Math.abs(uiCache.dayScrimOpacity - op) < 0.02) return;
  uiCache.dayScrimOpacity = op;
  const el = document.getElementById('cinemaDayContrastScrim');
  if (el) {
    el.style.opacity = op > 0.01 ? op.toFixed(3) : '0';
  }
}

function setPrologueSoundHintVisible(visible) {
  const el = document.getElementById('prologueSoundHint');
  if (!el) return;
  el.textContent =
    state.lang === 'en' ? '🔊 Tap for Narration' : '🔊 แตะเพื่อเปิดเสียงเล่าเรื่อง';
  el.classList.toggle('is-show', Boolean(visible && state.phase === 'paper_prologue'));
}

function updateFsoLaunchTelemetry(stage, u) {
  let lensStr = '1,550 NM FIBER BACKBONE • MEDICAL HUB → OGS';
  let altStr = 'OPTICAL TRUNK • 400 GBPS';

  if (stage === 'adaptive_optics_pat') {
    lensStr = 'ADAPTIVE OPTICS (DM-19) • PAT µRAD LOCK';
    altStr = 'OGS OBSERVATORY • CONCAVE PRIMARY MIRROR';
  } else if (stage === 'fso_uplink_ascent') {
    const km = Math.round(5 + clamp01((u - 0.31) / 0.185) * 403);
    lensStr = 'PURE 1,550 NM FSO LASER • PAT BEACON';
    altStr = `ALT ${km} KM • 200 GBPS → LEO GATEWAY`;
  } else if (stage === 'oisl_datacenter') {
    lensStr = 'OISL INTER-SATELLITE MESH • SPACE DATA CENTER';
    altStr = 'LEO 408 KM • MODULAR COMPUTE VAULT';
  } else if (stage === 'volumetric_return_plunge' || stage === 'exosphere_entry') {
    lensStr = '29.25° GRAZING RETURN • 1,550 NM LASER';
    altStr = 'LEO ORBIT → LAYER 01 EXOSPHERE (620 KM)';
  }

  if (uiCache.lens !== lensStr) {
    uiCache.lens = lensStr;
    const el = document.getElementById('lensReadout');
    if (el) el.textContent = lensStr;
  }
  if (uiCache.alt !== altStr) {
    uiCache.alt = altStr;
    const el = document.getElementById('altReadout');
    if (el) el.textContent = altStr;
  }
}

function computeLiveTelemetryStrings(p, activeShot, cinemaFrame) {
  if (p >= 0.892) {
    return {
      lensStr: '28MM SPATIAL PORTALS',
      altStr: 'ORGAN CLOUD 2.0 • SPATIAL PORTALS'
    };
  }
  if (activeShot === 'diamond' || p >= 0.714) {
    return {
      lensStr: '50MM MACRO DIAMOND • n=2.417',
      altStr: 'THE GIFT OF LIFE • CRYSTAL HEART'
    };
  }

  const idx =
    cinemaFrame && typeof cinemaFrame.atmoLayerIdx === 'number' ? cinemaFrame.atmoLayerIdx : 0;
  const altKm =
    cinemaFrame && typeof cinemaFrame.atmoAltKm === 'number' ? cinemaFrame.atmoAltKm : 500;
  const altLabel = altKm >= 20 ? `${Math.round(altKm)} KM` : `${altKm.toFixed(1)} KM`;

  if (idx === 0) {
    return {
      lensStr: 'LAYER 01 • EXOSPHERE (29.25° LASER)',
      altStr: `ALT ${altLabel} • VACUUM ORBIT`
    };
  }
  if (idx === 1) {
    return {
      lensStr: 'LAYER 02 • THERMOSPHERE (POLAR AURORA)',
      altStr: `ALT ${altLabel} • IONOSPHERE`
    };
  }
  if (idx === 2) {
    return {
      lensStr: 'LAYER 03 • MESOSPHERE (1,800°C PLASMA)',
      altStr: `ALT ${altLabel} • NOCTILUCENT ZONE`
    };
  }
  if (idx === 3) {
    return {
      lensStr: 'LAYER 04 • STRATOSPHERE (OZONE / EVEREST)',
      altStr: `ALT ${altLabel} • HIMALAYAS BELOW`
    };
  }
  return {
    lensStr: 'LAYER 05 • TROPOSPHERE (CLOUD DECK)',
    altStr: `ALT ${altLabel} • DIAMOND IMPACT LOCK`
  };
}

function updateStoryUI(p, telem, darkFactor = 0.0, cinemaFrame = null) {
  void telem;
  const pClamped = clamp01(Number(p) || 0.0);

  const ridgeHero = document.getElementById('captionRidgeHero');
  if (ridgeHero) {
    ridgeHero.style.opacity = '0';
    ridgeHero.style.pointerEvents = 'none';
  }

  const brightAtmo =
    cinemaFrame && state.phase === 'cinema' && pClamped < 0.892
      ? Math.max((cinemaFrame.stratoOzone || 0.0) * 0.55, (cinemaFrame.tropoCloud || 0.0) * 0.85) *
        (1.0 - darkFactor * 0.72)
      : 0.0;
  setDaylightContrastScrim(brightAtmo);

  // Diamond Heart "THE GIFT OF LIFE" Caption
  const captionHeart = document.getElementById('captionHeart');
  if (captionHeart) {
    const heartIn = quinticEase(clamp01((pClamped - 0.708) / 0.042));
    const heartOut = 1.0 - quinticEase(clamp01((pClamped - 0.842) / 0.042));
    const heartOp = state.phase === 'cinema' ? heartIn * heartOut : 0.0;
    captionHeart.style.opacity = heartOp > 0.005 ? heartOp.toFixed(3) : '0';
    captionHeart.classList.toggle('is-visible', heartOp > 0.05);
  }

  // Scene 07 Liquid-Glass 3-Portal Showcase Overlay (#portalsOverlay)
  const portalsEl = document.getElementById('portalsOverlay');
  const openPortals = state.phase === 'cinema' && pClamped >= 0.892;
  if (portalsEl) {
    const portalAlpha = openPortals ? quinticEase(clamp01((pClamped - 0.892) / 0.055)) : 0.0;
    portalsEl.classList.toggle('is-open', openPortals);
    portalsEl.classList.toggle('is-visible', openPortals);
    portalsEl.classList.toggle('is-interactive', openPortals && portalAlpha > 0.35);
    portalsEl.style.opacity = portalAlpha > 0.004 ? portalAlpha.toFixed(3) : '0';
    portalsEl.style.visibility = portalAlpha > 0.004 ? 'visible' : 'hidden';
    portalsEl.style.pointerEvents = openPortals && portalAlpha > 0.35 ? 'auto' : 'none';
  }
  if (uiCache.portalsInteractive !== openPortals) {
    uiCache.portalsInteractive = openPortals;
    document.body.classList.toggle('portals-open', openPortals);
    document.body.classList.toggle('portals-active', openPortals);
    if (openPortals) {
      renderPortals2026();
    }
    positionSkipButton();
    syncTapVoiceHint();
  }

  const fpvEl = document.getElementById('fpvHudOverlay');
  if (fpvEl) {
    fpvEl.style.opacity = '0';
    fpvEl.style.display = 'none';
  }

  // Right 7-Chapter Vertical Rail
  let chapIdx = 0;
  if (pClamped >= 0.892) chapIdx = 6;
  else if (pClamped >= 0.706) chapIdx = 5;
  else if (pClamped >= 0.560) chapIdx = 4;
  else if (pClamped >= 0.420) chapIdx = 3;
  else if (pClamped >= 0.280) chapIdx = 2;
  else if (pClamped >= 0.140) chapIdx = 1;
  if (uiCache.chapter !== chapIdx) {
    uiCache.chapter = chapIdx;
    document.querySelectorAll('.chapter-dot-btn').forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx === chapIdx);
    });
  }

  const { lensStr, altStr } = computeLiveTelemetryStrings(pClamped, state.activeShot, cinemaFrame);
  if (uiCache.lens !== lensStr) {
    uiCache.lens = lensStr;
    const el = document.getElementById('lensReadout');
    if (el) el.textContent = lensStr;
  }
  if (uiCache.alt !== altStr) {
    uiCache.alt = altStr;
    const el = document.getElementById('altReadout');
    if (el) el.textContent = altStr;
  }

  syncTapVoiceHint();
}

// ============================================================================
// 6. PAPER AIRPLANE PROLOGUE CONTROLLER & SEAMLESS PHASE TRANSITIONS
// ============================================================================
function createPaperPrologueController({ stateRef }) {
  return {
    update(dt, t) {
      const dur = Math.max(1.0, stateRef.prologueDuration);
      const u = clamp01(stateRef.prologueClock / dur);
      const extraSec = Math.max(0.0, stateRef.prologueClock - dur);

      spaceWorld?.updateCinema?.();
      diamondPortal?.updateIdle?.();
      if (drone && drone.droneRig) {
        drone.droneRig.scale.setScalar(0.0001);
      }

      const prologueData = camDirector.updatePaperPrologueFrame(u, t, extraSec, dt);
      everest.updatePaperPrologue({
        dt,
        t,
        prologueData,
        cameraPos: prologueData.camPos
      });

      engine.updateActLighting({
        dronePos: prologueData.paperPos,
        sunsetStr: 1.0 - prologueData.blizzardIntensity * 0.55,
        auroraEnv: 0.0,
        spaceMode: 0.0,
        reentryHeat: 0.0,
        darkFactor: 0.0
      });

      const dissolveWindFade =
        stateRef.prologueDissolvePhase === 'in'
          ? Math.max(0.15, 1.0 - stateRef.prologueDissolveT * 0.65)
          : 1.0;
      audio?.updatePrologueWindAudio?.(prologueData.blizzardIntensity * dissolveWindFade, true);
      setScreenMistOpacity(prologueData.stormWhiteout);

      engine.renderFrame({
        darkFactor: 0.0,
        auroraEnv: 0.0,
        warmGrade: 1.0 - prologueData.blizzardIntensity * 0.65,
        timeSec: t
      });

      return prologueData;
    },
    hide() {
      audio?.stopPrologueWindAudio?.();
      setScreenMistOpacity(0.0);
      setSeamlessDissolveVisual(0.0, 0.0, 0.0);
    }
  };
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
    onEnded: () => {
      state.prologueVoiceFinished = true;
    },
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

  audio?.unlockAllAudioOnGesture?.();
  state.audioOn = true;
  audio?.playImaxGoDropSfx?.();
  audio?.startPrologueCinemaBed?.();

  const gate = document.getElementById('pearlCeramicGate');
  if (gate) {
    gate.classList.add('is-exiting');
    setTimeout(() => {
      if (state.phase !== 'pearl_gate') gate.classList.add('is-gone');
    }, 760);
  }

  document.body.classList.remove('preboot-pearl');
  document.body.classList.remove('pearl-gate-active');
  document.body.classList.add('prologue-active');

  state.phase = 'paper_prologue';
  state.prologueClock = 0.0;
  state.prologueDuration = PAPER_PROLOGUE_DURATION;
  state.prologueWaitGrace = 0.0;
  state.prologueDissolvePhase = 'none';
  state.prologueDissolveT = 0.0;
  state.prologueVoiceStarted = true;
  state.prologueVoiceFinished = false;
  state.prologueAutoplayBlocked = false;
  state.pendingEverestWelcome = true;
  state.orbitalWelcomeStarted = false;
  state.everestBgmStarted = false;
  state.everestWelcomeStarted = false;
  state.ogsShockTraumaFired = false;
  setImaxExpanded(false);

  setPrologueSoundHintVisible(false);
  setScreenMistOpacity(0.0);
  setSeamlessDissolveVisual(0.0, 0.0, 0.0);
  setImpactFlashOpacity(0.0);
  setDaylightContrastScrim(0.0);

  audio?.prewarmAllJourneyVoices?.();
  audio?.playPrologueNarration?.({
    fromGesture: true,
    onPlaying: () => setPrologueSoundHintVisible(false),
    onEnded: () => {
      state.prologueVoiceFinished = true;
    },
    onBlocked: () => {
      state.prologueAutoplayBlocked = true;
      setPrologueSoundHintVisible(true);
    }
  });

  syncAudioBtn();
  positionSkipButton();
}

function enterOrbitalLaunchFromPrologue() {
  if (state.phase === 'orbital_takeoff' || state.phase === 'cinema') return;

  setPrologueSoundHintVisible(false);
  setScreenMistOpacity(0.0);
  setDaylightContrastScrim(0.0);

  document.body.classList.remove('preboot-pearl');
  document.body.classList.remove('pearl-gate-active');
  document.body.classList.remove('prologue-active');
  document.body.classList.add('launch-active');

  state.phase = 'orbital_takeoff';
  state.takeoffClock = 0.0;
  state.takeoffDuration = ORBITAL_TAKEOFF_DURATION;
  state.cutMistFade = 0.0;
  state.prologueDissolvePhase = 'hold';
  state.prologueDissolveT = 0.0;
  state.orbitalWelcomeStarted = false;
  state.everestBgmStarted = false;
  state.everestWelcomeStarted = false;
  state.pendingEverestWelcome = true;

  camDirector.captureTakeoffStart(null, true);

  if (state.audioOn) {
    if (typeof audio?.crossfadePrologueToOrbitalLaunch === 'function') {
      audio.crossfadePrologueToOrbitalLaunch();
    } else {
      audio?.stopPrologueWindAudio?.();
      audio?.stopPrologueCinemaBed?.(0.85);
      audio?.playOrbitalLaunchSfxOnly?.();
    }
  }

  positionSkipButton();
}

function enterHimalayanCinemaSeamless(t) {
  if (state.phase === 'cinema') return;

  document.body.classList.remove('preboot-pearl');
  document.body.classList.remove('pearl-gate-active');
  document.body.classList.remove('prologue-active');
  document.body.classList.remove('launch-active');
  document.body.classList.add('cinema-active');

  state.phase = 'cinema';
  state.autoFly = true;
  state.kioskIdleSec = 0.0;
  state.prologueDissolvePhase = 'none';
  uiCache.audioCueIdx = -1;
  audio?.resetCinemaLayerCues?.();
  setScreenMistOpacity(0.0);
  setSeamlessDissolveVisual(0.78, 0.52, 0.0);

  const initialHero = camDirector.snapToCinemaStart(
    Number.isFinite(t) ? t : performance.now() * 0.001
  );
  drone?.handoffToCinema?.(initialHero);

  if (state.audioOn && !state.everestBgmStarted) {
    state.everestBgmStarted = true;
    audio?.startEverestKeynoteBgm?.();
  }

  if (state.audioOn && !state.orbitalWelcomeStarted && !state.everestWelcomeStarted) {
    state.everestWelcomeStarted = true;
    audio?.startEverestWelcomeNarration?.();
  }

  syncAutoFlyBtn();
  syncAudioBtn();
  syncTapVoiceHint();

  positionSkipButton();
  requestAnimationFrame(positionSkipButton);
  setTimeout(positionSkipButton, 260);
  setTimeout(positionSkipButton, 620);
}

function skipDirectlyToPortals() {
  audio?.stopPrologueWindAudio?.();
  audio?.stopPrologueCinemaBed?.(0.25);
  audio?.stopOrbitalCinemaScore?.(0.25);
  audio?.stopDroneRotorSfx?.();

  setPrologueSoundHintVisible(false);
  setScreenMistOpacity(0.0);
  setSeamlessDissolveVisual(0.0, 0.0, 0.0);
  setImpactFlashOpacity(0.0);
  setDaylightContrastScrim(0.0);
  // Keep frame cleanly expanded on Portals so 2.39:1 bars never crowd the glass cards
  setImaxExpanded(true);
  updateImaxOpeningCredit(-1);
  updateCinemaSubtitles();

  document.body.classList.remove('preboot-pearl');
  document.body.classList.remove('pearl-gate-active');
  document.body.classList.remove('prologue-active');
  document.body.classList.remove('launch-active');
  document.body.classList.add('cinema-active');

  state.prologueDissolvePhase = 'none';
  state.prologueDissolveT = 0.0;
  state.phase = 'cinema';
  state.autoFly = false;

  camDirector?.snapToPortals?.();
  spaceWorld?.updateCinema?.();
  renderPortals2026();
  syncAutoFlyBtn();
  syncAudioBtn();
  updateStoryUI(1.0, drone ? drone.getTelemetryState() : null, 1.0, null);
  positionSkipButton();
}

function replayFullFlight() {
  audio?.stopAllAudio?.(false);
  state.audioOn = true;
  audio?.unlockAllAudioOnGesture?.();
  audio?.startPrologueCinemaBed?.();

  const gate = document.getElementById('pearlCeramicGate');
  if (gate) gate.classList.add('is-gone');

  document.body.classList.remove('preboot-pearl');
  document.body.classList.remove('pearl-gate-active');
  document.body.classList.remove('cinema-active');
  document.body.classList.remove('launch-active');
  document.body.classList.remove('portals-open');
  document.body.classList.remove('portals-active');
  document.body.classList.add('prologue-active');

  const portalsEl = document.getElementById('portalsOverlay');
  if (portalsEl) {
    portalsEl.classList.remove('is-open', 'is-visible', 'is-interactive');
    portalsEl.style.opacity = '0';
    portalsEl.style.visibility = 'hidden';
    portalsEl.style.pointerEvents = 'none';
  }
  uiCache.portalsInteractive = false;

  state.phase = 'paper_prologue';
  state.prologueClock = 0.0;
  state.prologueDuration = PAPER_PROLOGUE_DURATION;
  state.prologueWaitGrace = 0.0;
  state.prologueDissolvePhase = 'none';
  state.prologueDissolveT = 0.0;
  state.prologueVoiceFinished = false;
  state.takeoffClock = 0.0;
  state.takeoffDuration = ORBITAL_TAKEOFF_DURATION;
  state.progress = 0.0;
  state.midProgress = 0.0;
  state.targetProgress = 0.0;
  state.autoFly = true;
  state.orbitalWelcomeStarted = false;
  state.everestBgmStarted = false;
  state.everestWelcomeStarted = false;
  state.ogsShockTraumaFired = false;
  state.impactTriggered = false;
  state.impactPulse = 0.0;
  state.impactShock = 0.0;
  state.cutFlash = 0.0;
  setImaxExpanded(false);
  uiCache.audioCueIdx = -1;
  audio?.resetCinemaLayerCues?.();
  setScreenMistOpacity(0.0);
  setSeamlessDissolveVisual(0.0, 0.0, 0.0);
  setImpactFlashOpacity(0.0);
  setDaylightContrastScrim(0.0);

  audio?.playPrologueNarration?.({
    fromGesture: true,
    onEnded: () => {
      state.prologueVoiceFinished = true;
    }
  });

  syncAutoFlyBtn();
  syncAudioBtn();
  positionSkipButton();
}

// ============================================================================
// 7. INTERACTIVE EVENTS, WHEEL/TOUCH SCRUBBING, SHORTCUTS & RESIZE
// ============================================================================
function bindEvents() {
  if (eventsBound) return;
  eventsBound = true;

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

  window.addEventListener(
    'pointerdown',
    () => {
      state.kioskIdleSec = 0.0;
      if (state.phase === 'paper_prologue' && state.prologueAutoplayBlocked) {
        unlockAndStartPrologueNarration();
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'wheel',
    (ev) => {
      if (state.phase !== 'cinema') return;
      const modal = document.getElementById('portalIpModal');
      if (modal && !modal.classList.contains('hidden')) return;
      if (
        uiCache.portalsInteractive &&
        ev.target &&
        ev.target.closest &&
        ev.target.closest('#portalsOverlay')
      ) {
        return;
      }
      state.kioskIdleSec = 0.0;
      const delta = ev.deltaY * 0.00018;
      if (Math.abs(delta) > 0.0001) {
        state.autoFly = false;
        state.targetProgress = clamp01(state.targetProgress + delta);
        syncAutoFlyBtn();
      }
    },
    { passive: true }
  );

  let lastTouchY = null;
  let touchStartedInPortals = false;
  window.addEventListener(
    'touchstart',
    (ev) => {
      state.kioskIdleSec = 0.0;
      touchStartedInPortals = Boolean(
        uiCache.portalsInteractive &&
          ev.target &&
          ev.target.closest &&
          ev.target.closest('#portalsOverlay')
      );
      if (!touchStartedInPortals && ev.touches && ev.touches.length === 1) {
        lastTouchY = ev.touches[0].clientY;
      } else {
        lastTouchY = null;
      }
    },
    { passive: true }
  );
  window.addEventListener(
    'touchmove',
    (ev) => {
      if (
        touchStartedInPortals ||
        state.phase !== 'cinema' ||
        lastTouchY === null ||
        !ev.touches ||
        ev.touches.length !== 1
      ) {
        return;
      }
      const curY = ev.touches[0].clientY;
      const dy = lastTouchY - curY;
      lastTouchY = curY;
      if (Math.abs(dy) > 2) {
        state.autoFly = false;
        state.targetProgress = clamp01(state.targetProgress + dy * 0.00065);
        syncAutoFlyBtn();
      }
    },
    { passive: true }
  );
  window.addEventListener(
    'touchend',
    () => {
      lastTouchY = null;
      touchStartedInPortals = false;
    },
    { passive: true }
  );

  const handleViewportResize = () => {
    const allowBars = window.innerWidth >= 820 && window.innerWidth > window.innerHeight;
    document.body.classList.toggle('letterbox-on', Boolean(state.letterbox && allowBars));
    if (!engine) return;
    engine.resize();
    const asp = engine.getViewportAspect();
    everest?.syncResponsiveScale?.(asp);
    diamondPortal?.syncResponsiveScale?.(asp);
    positionSkipButton();
  };
  window.addEventListener('resize', handleViewportResize);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', handleViewportResize);
  }

  const bindClick = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  };

  bindClick('btnAutoFly', () => {
    if (state.phase !== 'cinema') return;
    state.autoFly = !state.autoFly;
    if (state.autoFly && state.progress >= 0.995) {
      state.progress = 0.0;
      state.midProgress = 0.0;
      state.targetProgress = 0.0;
    }
    syncAutoFlyBtn();
  });

  bindClick('btnAudio', () => {
    const isPlaying = Boolean(state.audioOn || state.voicePlaying || state.bgmActive);
    if (isPlaying) {
      audio?.stopAllAudio?.(false);
      showToast(state.lang === 'en' ? '🔇 Audio Muted' : '🔇 ปิดเสียงแล้ว');
    } else {
      audio?.unlockAllAudioOnGesture?.();
      state.audioOn = true;
      audio?.resumeMasterCinemaBgm?.();
      if (state.phase === 'paper_prologue') {
        audio?.playPrologueNarration?.({ fromGesture: true });
      } else if (state.phase === 'orbital_takeoff') {
        audio?.playOrbitalLaunchSfxOnly?.();
      } else {
        audio?.startKeynoteWelcomeExperience?.({ keepDrone: true, keepBgm: true });
      }
      showToast(state.lang === 'en' ? '🔊 Keynote Audio ON' : '🔊 เปิดระบบเสียง Keynote แล้ว');
    }
    syncAudioBtn();
    syncTapVoiceHint();
  });

  bindClick('btnForceVoiceChip', () => {
    audio?.unlockAllAudioOnGesture?.();
    state.audioOn = true;
    audio?.startKeynoteWelcomeExperience?.({ keepDrone: true });
    syncAudioBtn();
    syncTapVoiceHint();
  });

  bindClick('btnQuality', () => {
    cycleQualityTierManual();
  });

  bindClick('btnLang', () => {
    state.lang = state.lang === 'en' ? 'th' : 'en';
    applyLanguageTexts();
    audio?.prewarmAllJourneyVoices?.();
    showToast(state.lang === 'en' ? '🌐 English' : '🌐 ภาษาไทย');
    requestAnimationFrame(positionSkipButton);
  });

  bindClick('btnLetterbox', () => {
    state.letterbox = !state.letterbox;
    document.body.classList.toggle('letterbox-on', state.letterbox);
    if (!state.letterbox) setImaxExpanded(false);
    const btn = document.getElementById('btnLetterbox');
    if (btn) btn.classList.toggle('is-active', state.letterbox);
    requestAnimationFrame(positionSkipButton);
  });

  bindClick('btnSubtitles', () => {
    state.subtitlesOn = !state.subtitlesOn;
    syncSubtitlesBtn();
    updateCinemaSubtitles();
    showToast(
      state.subtitlesOn
        ? state.lang === 'en'
          ? 'CC Subtitles ON'
          : 'เปิดคำบรรยายภาพยนตร์ (CC)'
        : state.lang === 'en'
          ? 'CC Subtitles OFF'
          : 'ปิดคำบรรยายภาพยนตร์ (CC)'
    );
  });

  bindClick('btnFullscreen', () => {
    toggleImaxFullscreen();
  });

  document.addEventListener('fullscreenchange', syncFullscreenBtn);
  document.addEventListener('webkitfullscreenchange', syncFullscreenBtn);

  bindClick('btnJumpPortals', () => skipDirectlyToPortals());
  bindClick('btnReplayFlight', () => replayFullFlight());
  bindClick('btnOpenIpModal', () => openIpModal());

  document.querySelectorAll('.chapter-dot-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.phase !== 'cinema') return;
      const jump = parseFloat(btn.getAttribute('data-jump') || '0');
      if (Number.isFinite(jump)) {
        state.targetProgress = clamp01(jump);
        state.autoFly = jump < 0.96;
        uiCache.audioCueIdx = -1;
        audio?.resetCinemaLayerCues?.();
        syncAutoFlyBtn();
      }
    });
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      closeIpModal();
    } else if (ev.key === ' ' && state.phase === 'cinema') {
      ev.preventDefault();
      state.autoFly = !state.autoFly;
      syncAutoFlyBtn();
    } else if (ev.key === 'Enter' && state.phase === 'pearl_gate' && state.chargeReady) {
      beginContinuousJourneyFromPearlGate();
    }
  });

  window.addEventListener('beforeunload', () => {
    isDisposed = true;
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
// 8. MASTER 60–120 FPS WEBGPU ULTRA ANIMATION LOOP (5-LAYER ATMOSPHERE DESCENT)
// ============================================================================
function animateLoop(nowMs) {
  if (isDisposed) return;
  rafId = requestAnimationFrame(animateLoop);
  if (!engine || !camDirector) return;

  try {
    animateLoopInner(nowMs);
  } catch (loopErr) {
    if (!loopErrLogged) {
      loopErrLogged = true;
      console.error('[organ cloud 2.0] Render loop error caught:', loopErr);
      showToast('⚠️ ตรวจพบข้อผิดพลาดกราฟิก กำลังฟื้นฟูเฟรมอัตโนมัติ', 3200);
    }
  }
}

function animateLoopInner(nowMs) {
  if (!lastFrameMs) lastFrameMs = nowMs;
  const rawDt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) * 0.001));
  lastFrameMs = nowMs;
  smoothDt += (rawDt - smoothDt) * 0.22;
  const dt = smoothDt;
  const t = nowMs * 0.001;

  // Smooth Mouse Parallax
  const mouseAlpha = 1.0 - Math.exp(-dt * 5.2);
  state.smoothMouseX += (state.mouseX - state.smoothMouseX) * mouseAlpha;
  state.smoothMouseY += (state.mouseY - state.smoothMouseY) * mouseAlpha;

  // Live FPS Counter & Auto-Governor Tier Sync
  state.fpsFrames += 1;
  state.fpsAccum += rawDt;
  if (state.fpsAccum >= 0.65) {
    state.fpsDisplay = Math.min(120, Math.max(1, Math.round(state.fpsFrames / state.fpsAccum)));
    state.fpsFrames = 0;
    state.fpsAccum = 0.0;
    const fpsEl = document.getElementById('fpsReadout');
    if (fpsEl) fpsEl.textContent = `${state.fpsDisplay} FPS`;
    if (engine && typeof engine.getQualityTier === 'function') {
      const liveTier = engine.getQualityTier();
      if (liveTier && liveTier !== state.qualityTier) {
        state.qualityTier = liveTier;
        state.ultra = liveTier === 'ultra';
        syncQualityBtn();
      }
    }
  }

  // PHASE 0: SATIN PEARL CERAMIC OPENING GATE
  if (state.phase === 'pearl_gate') {
    return;
  }

  // PHASE 1: OPENING 1989 PAPER AIRPLANE PROLOGUE + STAGE 1 CLOUD DISSOLVE
  if (state.phase === 'paper_prologue') {
    state.prologueClock += dt;
    setImaxExpanded(false);
    updateImaxOpeningCredit(state.prologueClock);
    updateCinemaSubtitles();
    audio?.setVacuumSilenceFactor?.(0.0);
    audio?.updateDiamondHeartbeatAudio?.(t, 0.0);
    paperPrologue.update(dt, t);

    const voiceStillSpeaking = Boolean(audio?.isPrologueVoicePlaying?.());

    if (state.prologueDissolvePhase === 'none') {
      if (state.prologueClock >= state.prologueDuration - 0.65) {
        if (!voiceStillSpeaking) {
          state.prologueWaitGrace += dt;
        }
        const readyToDissolve =
          (!voiceStillSpeaking && (state.prologueVoiceFinished || state.prologueWaitGrace >= 0.45)) ||
          state.prologueClock >= state.prologueDuration + 7.5;
        if (readyToDissolve) {
          state.prologueDissolvePhase = 'in';
          state.prologueDissolveT = 0.0;
        }
      }
    } else if (state.prologueDissolvePhase === 'in') {
      const DISSOLVE_IN_SEC = 1.25;
      state.prologueDissolveT = Math.min(1.0, state.prologueDissolveT + dt / DISSOLVE_IN_SEC);
      const easeIn = quinticEase(state.prologueDissolveT);
      setSeamlessDissolveVisual(easeIn, easeIn * 0.14, easeIn * 14.0);
      if (state.prologueDissolveT >= 1.0) {
        enterOrbitalLaunchFromPrologue();
      }
    }
    return;
  }

  // PHASE A1: GROUNDED OGS PEAK IDLE (DIRECT FALLBACK)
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
    everest.updateOrbitalReveal({ t, cameraPos: engine.camera.position, reveal01: 1.0 });
    diamondPortal.updateIdle();
    engine.updateActLighting({
      dronePos: idlePose.dronePos,
      sunsetStr: 0.78,
      auroraEnv: 0.0,
      spaceMode: 0.0,
      reentryHeat: 0.0,
      darkFactor: 0.05
    });
    engine.renderFrame({ darkFactor: 0.05, auroraEnv: 0.0, warmGrade: 0.78, timeSec: t });
    return;
  }

  // PHASE A2: 38.0s PURE 1,550 NM FSO SPACE TELECOM & 29.25° GRAZING LAUNCH
  if (state.phase === 'orbital_takeoff') {
    if (state.prologueDissolvePhase === 'hold') {
      const HOLD_SEC = 0.34;
      state.prologueDissolveT = Math.min(1.0, state.prologueDissolveT + dt / HOLD_SEC);
      const toneShift = 0.14 + quinticEase(state.prologueDissolveT) * 0.42;
      setSeamlessDissolveVisual(1.0, toneShift, 12.0);
      if (state.prologueDissolveT >= 1.0) {
        state.prologueDissolvePhase = 'out';
        state.prologueDissolveT = 0.0;
      }
    } else if (state.prologueDissolvePhase === 'out') {
      const DISSOLVE_OUT_SEC = 1.35;
      state.prologueDissolveT = Math.min(1.0, state.prologueDissolveT + dt / DISSOLVE_OUT_SEC);
      const revealEase = quinticEase(state.prologueDissolveT);
      const remainingOp = 1.0 - revealEase;
      setSeamlessDissolveVisual(remainingOp, 0.56 * remainingOp, remainingOp * 12.0);
      if (state.prologueDissolveT >= 1.0) {
        state.prologueDissolvePhase = 'none';
        setSeamlessDissolveVisual(0.0, 0.0, 0.0);
      }
    } else {
      state.takeoffClock += dt;
    }

    const u = Math.min(1.0, state.takeoffClock / Math.max(1.0, state.takeoffDuration));
    const takeoffData = camDirector.updateTakeoffFrame(u, t, dt);

    updateImaxOpeningCredit(-1);
    updateCinemaSubtitles();

    // Dynamic IMAX Aspect Ratio Shift: open 2.39:1 bars smoothly into full IMAX frame entering space
    setImaxExpanded(u >= 0.34);

    // One-Shot OGS Dome Firing Shockwave Trauma Shake
    if (takeoffData.uplinkPower > 0.20 && !state.ogsShockTraumaFired) {
      state.ogsShockTraumaFired = true;
      camDirector?.addCameraTrauma?.(0.46);
    }

    // Interstellar-style Vacuum Silence Low-Pass Filter Sweep crossing into LEO Vacuum
    const vacWindow = clamp01((u - 0.445) / 0.075);
    const vacBell = u >= 0.445 && u <= 0.520 ? Math.sin(vacWindow * Math.PI) : 0.0;
    audio?.setVacuumSilenceFactor?.(vacBell);
    audio?.updateDiamondHeartbeatAudio?.(t, 0.0);

    if (state.cutMistFade > 0.002) {
      state.cutMistFade = Math.max(0.0, state.cutMistFade - dt * 1.65);
    }
    setScreenMistOpacity(Math.max(state.cutMistFade, takeoffData.mistOpacity || 0.0));
    updateFsoLaunchTelemetry(takeoffData.takeoffStage, u);

    if (state.prologueDissolvePhase === 'none' && u >= 0.915) {
      const exoBlend = quinticEase(clamp01((u - 0.915) / 0.085));
      setSeamlessDissolveVisual(exoBlend * 0.78, 0.52, exoBlend * 8.0);
    }

    if (u >= 0.42 && !state.orbitalWelcomeStarted && state.audioOn) {
      state.orbitalWelcomeStarted = true;
      audio?.startOrbital2027AndLegacyNarration?.();
    }

    if (u >= 0.86 && !state.everestBgmStarted && state.audioOn) {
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
      spaceFade: takeoffData.spaceFade,
      fiberPower: takeoffData.fiberPower,
      aoPatPower: takeoffData.aoPatPower,
      modPower: takeoffData.modPower,
      beaconPower: takeoffData.beaconPower,
      uplinkPower: takeoffData.uplinkPower,
      oislPower: takeoffData.oislPower,
      returnBeamPower: takeoffData.returnBeamPower
    });

    everest.updateOrbitalReveal({
      t,
      cameraPos: engine.camera.position,
      reveal01: takeoffData.everestReveal
    });
    diamondPortal.updateIdle();

    audio?.updateOrbitalLaunchAudio?.(takeoffData);

    const camSpace =
      typeof takeoffData.cameraSpaceMode === 'number'
        ? takeoffData.cameraSpaceMode
        : takeoffData.spaceFade;

    // Restored NASA High-Contrast Single-Sun Lighting & Upward Earthshine throughout Orbital Act!
    const lightFocusPos = u < 0.780 ? camDirector.currentLookPos : takeoffData.dronePos;
    engine.updateActLighting({
      dronePos: lightFocusPos,
      sunsetStr: 0.78 * (1.0 - camSpace),
      auroraEnv: 0.0,
      spaceMode: camSpace,
      reentryHeat: takeoffData.reentryHeat || 0.0,
      darkFactor: camSpace * 0.24
    });

    const speedRampAberration =
      takeoffData.takeoffStage === 'fso_uplink_ascent'
        ? Math.sin(clamp01((u - 0.310) / 0.185) * Math.PI) * 0.72
        : 0.0;
    const aoLabMacroDof =
      takeoffData.takeoffStage === 'adaptive_optics_pat'
        ? clamp01(takeoffData.aoPatPower * 0.85)
        : 0.0;

    engine.renderFrame({
      darkFactor: camSpace * 0.24,
      auroraEnv: 0.0,
      warmGrade: 0.12 + (1.0 - camSpace) * 0.88,
      spaceMode: camSpace,
      aberration: speedRampAberration,
      macroDof: aoLabMacroDof,
      sunGlare: spaceWorld && typeof spaceWorld.getSunGlare === 'function' ? spaceWorld.getSunGlare() : 0.0,
      timeSec: t
    });

    if (u >= 1.0) {
      enterHimalayanCinemaSeamless(t);
    }
    return;
  }

  // PHASE B: UNBROKEN 29.25° GRAZING DESCENT THROUGH EARTH'S 5 ATMOSPHERIC LAYERS
  //          -> 5 CLEAR OPTICAL GLASS 3D TITLES -> DIAMOND HEART -> SPATIAL PORTALS
  state.cinemaElapsed += dt;

  if (state.cinemaElapsed < 1.35) {
    const fadeInRem = 1.0 - quinticEase(clamp01(state.cinemaElapsed / 1.35));
    setSeamlessDissolveVisual(fadeInRem * 0.78, 0.52, fadeInRem * 8.0);
  } else if (state.prologueDissolvePhase === 'none') {
    setSeamlessDissolveVisual(0.0, 0.0, 0.0);
  }

  if (state.autoFly && state.targetProgress < 1.0) {
    let goalPace = 0.0215;
    if (state.progress < 0.14) goalPace = 0.0205;
    else if (state.progress < 0.28) goalPace = 0.0215;
    else if (state.progress < 0.42) goalPace = 0.0220;
    else if (state.progress < 0.56) goalPace = 0.0220;
    else if (state.progress < 0.706) goalPace = 0.0235;
    else if (state.progress < 0.89) goalPace = 0.0255;
    else goalPace = 0.0290;

    smoothCruiseSpeed += (goalPace - smoothCruiseSpeed) * (1.0 - Math.exp(-dt * 2.4));
    state.targetProgress = Math.min(1.0, state.targetProgress + dt * smoothCruiseSpeed);
    if (state.targetProgress >= 0.999) {
      state.targetProgress = 1.0;
      state.autoFly = false;
      syncAutoFlyBtn();
    }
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

  const thermoAurora = cinemaFrame.thermoAurora || 0.0;
  const mesospherePlasma = cinemaFrame.mesospherePlasma || 0.0;
  const stratoOzone = cinemaFrame.stratoOzone || 0.0;
  const tropoCloud = cinemaFrame.tropoCloud || 0.0;

  const sunsetStr = clamp01(tropoCloud * 0.65 + stratoOzone * 0.25);
  const cobaltStr = clamp01(stratoOzone * 0.85);
  const auroraIn = quinticEase(clamp01((p - 0.55) / 0.14));
  const auroraEnv = auroraIn * (1.0 - quinticEase(clamp01((p - 0.78) / 0.15))) * 0.80;
  const darkFactor = quinticEase(clamp01((p - 0.61) / 0.14));
  const upperSpaceMode = 1.0 - quinticEase(clamp01((p - 0.24) / 0.18));

  const carryRaw = clamp01((p - 0.805) / 0.175);
  const carryEase = carryRaw * carryRaw * (3.0 - 2.0 * carryRaw);
  const safeDiamondZ = camDirector.getSafeDiamondZ(carryEase);

  spaceWorld.updateCinema();

  drone.updateCinemaPose({
    dt,
    t,
    p,
    activeShot: cinemaFrame.activeShot,
    showFlyingDrone: cinemaFrame.showFlyingDrone,
    droneVisibleFactor: cinemaFrame.droneVisibleFactor,
    droneWorldPos: cinemaFrame.droneWorldPos,
    droneLookTarget: cinemaFrame.droneLookTarget,
    droneScaleTarget: cinemaFrame.droneScaleTarget,
    camPos: cinemaFrame.camPos,
    scrollVel: state.scrollVel,
    auroraEnv,
    snowWindIntensity: cinemaFrame.snowWindIntensity,
    thermoAurora,
    mesospherePlasma,
    stratoOzone,
    tropoCloud
  });

  everest.updateCinema({
    t,
    p,
    cameraPos: cinemaFrame.camPos,
    dronePos: cinemaFrame.droneWorldPos,
    sunsetStr,
    cobaltStr,
    auroraEnv,
    darkFactor,
    thermoAurora,
    mesospherePlasma,
    stratoOzone,
    tropoCloud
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
    0.0,
    cinemaFrame.snowWindIntensity
  );

  setImpactFlashOpacity(state.cutFlash);
  updateStoryUI(p, drone.getTelemetryState(), darkFactor, cinemaFrame);
  updateImaxOpeningCredit(-1);
  updateCinemaSubtitles();

  // Keep full IMAX frame expanded throughout 5 Layers, Diamond Heart & Portals (clean card breathing room)
  setImaxExpanded(true);

  // Sync Living Cardiac Lub-Dub Sub-Bass to the Brilliant-Cut Diamond Heart Showcase
  const heartAudioEnv =
    quinticEase(clamp01((p - 0.69) / 0.04)) * (1.0 - quinticEase(clamp01((p - 0.88) / 0.06)));
  audio?.setVacuumSilenceFactor?.(0.0);
  audio?.updateDiamondHeartbeatAudio?.(t, heartAudioEnv);

  engine.updateActLighting({
    dronePos: cinemaFrame.droneWorldPos,
    sunsetStr,
    auroraEnv: Math.max(auroraEnv, thermoAurora * 0.85),
    spaceMode: upperSpaceMode,
    reentryHeat: mesospherePlasma,
    darkFactor: Math.max(darkFactor, upperSpaceMode * 0.45)
  });

  const diamondMacroDof =
    quinticEase(clamp01((p - 0.71) / 0.05)) * (1.0 - quinticEase(clamp01((p - 0.87) / 0.06)));

  engine.renderFrame({
    darkFactor: Math.max(darkFactor, upperSpaceMode * 0.35),
    auroraEnv: Math.max(auroraEnv, thermoAurora * 0.75),
    warmGrade: Math.max(sunsetStr, mesospherePlasma * 0.65),
    spaceMode: upperSpaceMode,
    aberration: clamp01(mesospherePlasma * 0.78 + state.impactPulse * 0.88),
    macroDof: diamondMacroDof * 0.85,
    timeSec: t
  });

  if (window.__COERJ_KIOSK_MODE && p >= 0.995) {
    state.kioskIdleSec += dt;
    if (state.kioskIdleSec >= (ENGINE_CONFIG.KIOSK_RESET_SEC || 42)) {
      state.kioskIdleSec = 0.0;
      replayFullFlight();
    }
  }
}

// ============================================================================
// 9. NON-BLOCKING BACKGROUND WEBGPU PIPELINE WARMUP & PC/MOBILE BENCHMARK
// ============================================================================
function scheduleBackgroundPipelineWarmup(targetEngine) {
  if (!targetEngine || !targetEngine.renderer) return;

  const { camera } = targetEngine;
  const runWarmup = async () => {
    if (isDisposed || state.phase !== 'pearl_gate') return;

    const savedPos = camera.position.clone();
    const savedQuat = camera.quaternion.clone();
    const frameTimesMs = [];

    const timedWarmupShot = (pos, look, renderOpts) => {
      camera.position.set(pos[0], pos[1], pos[2]);
      camera.lookAt(look[0], look[1], look[2]);
      camera.updateMatrixWorld();
      const t0 = performance.now();
      targetEngine.renderFrame(renderOpts);
      const elapsed = performance.now() - t0;
      if (Number.isFinite(elapsed) && elapsed > 0 && elapsed < 1000) {
        frameTimesMs.push(elapsed);
      }
    };

    try {
      timedWarmupShot([1.2, 18.2, 92.0], [0.0, 15.6, 54.0], {
        darkFactor: 0.0,
        auroraEnv: 0.0,
        warmGrade: 1.0
      });

      await new Promise((r) => setTimeout(r, 80));
      if (isDisposed || state.phase !== 'pearl_gate') return;

      timedWarmupShot([16.0, 26.0, 146.0], [0.0, 16.5, 122.0], {
        darkFactor: 0.05,
        auroraEnv: 0.0,
        warmGrade: 0.80
      });

      await new Promise((r) => setTimeout(r, 80));
      if (isDisposed || state.phase !== 'pearl_gate') return;

      timedWarmupShot([0.0, 166.0, 154.0], [16.0, 160.0, 116.0], {
        darkFactor: 0.24,
        auroraEnv: 0.0,
        warmGrade: 0.08
      });

      await new Promise((r) => setTimeout(r, 80));
      if (isDisposed || state.phase !== 'pearl_gate') return;

      timedWarmupShot([0.0, 15.2, -130.0], [0.0, 14.2, -148.0], {
        darkFactor: 0.85,
        auroraEnv: 0.75,
        warmGrade: 0.0
      });

      if (
        !state.userOverrodeQuality &&
        frameTimesMs.length >= 3 &&
        typeof targetEngine.applyBenchmarkAdjustment === 'function'
      ) {
        const steadyShots = frameTimesMs.slice(2);
        const avgSteadyMs = steadyShots.reduce((a, b) => a + b, 0) / steadyShots.length;
        const adjustedTier = targetEngine.applyBenchmarkAdjustment(avgSteadyMs);
        state.qualityTier = adjustedTier;
        state.ultra = adjustedTier === 'ultra';
        syncQualityBtn();
      }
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
// 10. ASYNC WEBGPU ULTRA BOOTSTRAP (PARALLEL IMPORTS & REAL-SPEED SWEEP)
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

    if (window.__COERJ_KIOSK_MODE && document.body) {
      document.body.classList.add('kiosk-mode');
    }

    setupMinimalLaunchControls();
    state.bootTargetProgress = 0.14;

    bootStep = 'import:parallel-modules';
    let importedCount = 0;
    const totalImports = 8;
    const trackImport = (promise) =>
      promise.then((mod) => {
        importedCount += 1;
        state.bootTargetProgress = Math.max(
          state.bootTargetProgress,
          0.14 + (importedCount / totalImports) * 0.36
        );
        return mod;
      });

    const [
      configMod,
      rendererMod,
      camDirMod,
      spaceMod,
      droneMod,
      everestMod,
      diamondMod,
      audioMod
    ] = await Promise.all([
      trackImport(import(`./config.js${MODULE_CACHE_VER}`)),
      trackImport(import(`./engine/renderer.js${MODULE_CACHE_VER}`)),
      trackImport(import(`./engine/cameraDirector.js${MODULE_CACHE_VER}`)),
      trackImport(import(`./world/spaceDataCenter.js${MODULE_CACHE_VER}`)),
      trackImport(import(`./world/droneAero.js${MODULE_CACHE_VER}`)),
      trackImport(import(`./world/everestWorld.js${MODULE_CACHE_VER}`)),
      trackImport(import(`./world/diamondPortal.js${MODULE_CACHE_VER}`)),
      trackImport(
        import(`./audio/keynoteAudio.js${MODULE_CACHE_VER}`).catch((audioImportErr) => {
          console.warn('[organ cloud 2.0] Non-fatal audio module import warning:', audioImportErr);
          return null;
        })
      )
    ]);

    ENGINE_CONFIG = configMod.ENGINE_CONFIG || ENGINE_CONFIG;
    PORTALS = Array.isArray(configMod.PORTALS) ? configMod.PORTALS : PORTALS;
    QUALITY_PROFILES = configMod.QUALITY_PROFILES || QUALITY_PROFILES;
    if (typeof configMod.resolvePortalUrl === 'function') {
      resolvePortalUrl = configMod.resolvePortalUrl;
    }
    if (typeof rendererMod.showEngineErrorBoundary === 'function') {
      showBoundaryFn = rendererMod.showEngineErrorBoundary;
    }

    if (typeof configMod.createInitialState === 'function') {
      Object.assign(state, configMod.createInitialState(), {
        lang: state.lang,
        phase: window.__COERJ_PORTAL_SKIP_GATE ? 'cinema' : 'pearl_gate',
        engineReady: false,
        bootTargetProgress: 0.54,
        takeoffDuration: ORBITAL_TAKEOFF_DURATION,
        prologueDuration: PAPER_PROLOGUE_DURATION,
        prologueClock: 0.0,
        prologueWaitGrace: 0.0,
        prologueDissolvePhase: 'none',
        prologueDissolveT: 0.0,
        prologueVoiceStarted: false,
        prologueVoiceFinished: false,
        prologueAutoplayBlocked: false,
        cutMistFade: 0.0,
        pendingEverestWelcome: true,
        orbitalWelcomeStarted: false,
        everestBgmStarted: false,
        everestWelcomeStarted: false,
        headphonesDetected: state.headphonesDetected,
        audioOutputLabel: state.audioOutputLabel
      });
    }

    applyLanguageTexts();
    bindEvents();

    bootStep = 'init:gpu-autodetect';
    if (typeof rendererMod.detectDevicePerformanceTier === 'function') {
      try {
        const gpuProfile = await rendererMod.detectDevicePerformanceTier();
        state.deviceTierInfo = gpuProfile;
        state.detectedTier = gpuProfile.tier;
        if (!state.userOverrodeQuality) {
          state.qualityTier = gpuProfile.tier;
          state.ultra = gpuProfile.tier === 'ultra';
        }
        state.gpuBackend = gpuProfile.hasWebGPU ? 'WEBGPU' : 'WEBGL2';
        syncQualityBtn();
      } catch (detErr) {
        console.warn('[organ cloud 2.0] GPU auto-detect notice:', detErr);
      }
    }
    state.bootTargetProgress = 0.60;

    bootStep = 'init:renderer';
    engine = await rendererMod.createWebGPUUltraEngine({ hostEl, state });
    state.bootTargetProgress = 0.68;
    await yieldFrame();

    bootStep = 'init:camDirector';
    camDirector = camDirMod.createCameraDirector({
      camera: engine.camera,
      dummyLookObj: engine.dummyLookObj,
      getViewportAspect: engine.getViewportAspect,
      getResponsiveFov: engine.getResponsiveFov,
      state
    });

    bootStep = 'init:photonicReturnCore';
    drone = droneMod.createAeroDrone({ scene: engine.scene });
    state.bootTargetProgress = 0.78;
    await yieldFrame();

    bootStep = 'init:fsoSpaceTelecom';
    spaceWorld = spaceMod.createSpaceDataCenter({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });
    state.bootTargetProgress = 0.86;
    await yieldFrame();

    bootStep = 'init:fiveAtmosphereEverest';
    everest = everestMod.createEverestWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });
    state.bootTargetProgress = 0.93;
    await yieldFrame();

    bootStep = 'init:diamondPortal';
    diamondPortal = diamondMod.createDiamondAndPortalWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });

    bootStep = 'init:paperPrologue';
    paperPrologue = createPaperPrologueController({ stateRef: state });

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
    state.bootTargetProgress = 1.0;
    state.engineReady = true;
    syncQualityBtn();

    if (window.__COERJ_PORTAL_SKIP_GATE) {
      document.body.classList.remove('preboot-pearl');
      document.body.classList.remove('pearl-gate-active');
      document.body.classList.remove('prologue-active');
      const gateEl = document.getElementById('pearlCeramicGate');
      if (gateEl) gateEl.classList.add('is-gone');
      paperPrologue?.hide();
      skipDirectlyToPortals();
    } else {
      updateAmbientChargeUI(state.chargeProgress);
      scheduleBackgroundPipelineWarmup(engine);
    }

    rafId = requestAnimationFrame(animateLoop);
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
