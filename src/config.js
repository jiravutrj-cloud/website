/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/config.js (Module 3 of 10 — Core Hub Config & COERJ-YEAR-SYNC)
 * Purpose : Centralizes ecosystem years, API endpoints, WebGPU Ultra profiles,
 *           24kHz bilingual voice scripts, 3 destination portals, 3D quotes,
 *           and initial runtime state for zero-duplication maintenance.
 * ============================================================================
 */

// ============================================================================
// 1. COERJ-YEAR-SYNC — AUTOMATIC ECOSYSTEM YEAR SYNCHRONIZATION
// ============================================================================
function resolveActiveYear() {
  try {
    const qp = new URLSearchParams(window.location.search);
    const forced = parseInt(qp.get('year') || '', 10);
    if (Number.isFinite(forced) && forced >= 2027 && forced <= 2099) {
      return forced;
    }
  } catch (_) {}
  const nowYear = new Date().getFullYear();
  return Math.max(2027, nowYear);
}

export const YEAR_SYNC = Object.freeze({
  LEGACY_YEAR: 1989,
  COPYRIGHT_START: 2026,
  ACTIVE_YEAR: resolveActiveYear(),
  get RANGE_LABEL() {
    return `${this.COPYRIGHT_START}–${this.ACTIVE_YEAR}`;
  },
  get LEGACY_SPAN() {
    return `EST. ${this.LEGACY_YEAR} → ${this.ACTIVE_YEAR}`;
  }
});

// ============================================================================
// 2. CORE HUB ENDPOINTS & ENGINE CONSTANTS
// ============================================================================
export const ENGINE_CONFIG = Object.freeze({
  VERSION: '2.0.0-webgpu',
  WORKER_URL: 'https://organ-cloud-api.jiravut-rj.workers.dev',
  REMOTE_AUDIO_BASE: 'https://www.coerj.com/audio/',
  AUDIO_VER: '2027351',
  SILENT_WAV:
    'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA',
  STORAGE_LANG_KEY: 'rjcloud_lang_v2'
});

// ============================================================================
// 3. WEBGPU ULTRA & HIGH PERFORMANCE HARDWARE PROFILES
// ============================================================================
export const QUALITY_PROFILES = Object.freeze({
  ultra: Object.freeze({
    id: 'ultra',
    label: '⚡ WEBGPU ULTRA',
    dprCap: 2.0,
    shadowMapSize: 2048,
    bloomEnabled: true,
    bloomThreshold: 0.86,
    bloomStrength: 0.24,
    bloomRadius: 0.52,
    terrainSegmentsX: 200,
    terrainSegmentsZ: 156,
    plumeParticles: 1600,
    parallaxParticles: 1400,
    bridgeStarCount: 1400,
    portalStarCount: 1500,
    diamondDustCount: 820
  }),
  high: Object.freeze({
    id: 'high',
    label: '✨ HIGH',
    dprCap: 1.5,
    shadowMapSize: 1024,
    bloomEnabled: false,
    bloomThreshold: 0.92,
    bloomStrength: 0.0,
    bloomRadius: 0.35,
    terrainSegmentsX: 148,
    terrainSegmentsZ: 112,
    plumeParticles: 900,
    parallaxParticles: 640,
    bridgeStarCount: 850,
    portalStarCount: 950,
    diamondDustCount: 480
  })
});

// ============================================================================
// 4. 24kHz STUDIO AI WELCOME VOICE SCRIPTS (TH / EN)
//    Note: Spoken scripts intentionally reference 1989 only (future-proof!).
// ============================================================================
export const VOICE_PACKS = Object.freeze({
  th: [
    {
      file: 'portal-edm-1-th.wav',
      pauseAfterMs: 420,
      style:
        'Energetic, uplifting, warm Thai female Apple Keynote host, crisp 24kHz studio brightness',
      text: 'สวัสดีค่ะ... ยินดีต้อนรับสู่ ออร์แกน คลาวด์ สองจุดศูนย์... พอร์ทัลนวัตกรรมด้านการบริจาคและการปลูกถ่ายอวัยวะแห่งอนาคต โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ค่ะ'
    },
    {
      file: 'portal-edm-2-th.wav',
      pauseAfterMs: 440,
      style:
        'Dynamic, confident, enthusiastic Thai female keynote presenter with vibrant modern momentum',
      text: 'สืบสานความเป็นที่หนึ่งแห่งแรกในประเทศไทยตั้งแต่ปี ค.ศ. 1989 เมื่อโรงพยาบาลราชวิถี สามารถทำการผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกัน... วันนี้ทุกประสบการณ์รวมอยู่ในมือคุณ... ทั้งเว็บไซต์ความรู้พร้อมกายวิภาคสามมิติครบแปดอวัยวะ... ระบบอีเลิร์นนิงยี่สิบบทเรียนพร้อมผู้ช่วยเอไอน้องน้ำ... และห้องฝึกสื่อสาร เอไอ สกิล แล็บค่ะ'
    },
    {
      file: 'portal-edm-3-th.wav',
      pauseAfterMs: 0,
      style:
        'Luminous, heartfelt, inspiring Thai female Apple Keynote finale narrator with radiant warmth',
      text: 'แพลตฟอร์มและนวัตกรรมทั้งหมดเป็นทรัพย์สินทางปัญญาของศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ จัดทำเพื่อการศึกษาและสาธารณประโยชน์ค่ะ... และสิ่งสำคัญที่สุด... เพราะหนึ่งผู้บริจาค สามารถต่อลมหายใจใหม่ได้ถึงแปดชีวิต... พร้อมแล้ว ก้าวเข้าสู่โลกแห่งการให้ชีวิตได้เลยค่ะ ขอบคุณค่ะ'
    }
  ],
  en: [
    {
      file: 'portal-edm-1-en.wav',
      pauseAfterMs: 420,
      style:
        'Energetic, uplifting, modern English female Apple Keynote host, crisp studio 24kHz clarity',
      text: 'Hello... and welcome to Organ Cloud 2.0... the next-generation innovation portal for organ donation and transplantation, by the Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services.'
    },
    {
      file: 'portal-edm-2-en.wav',
      pauseAfterMs: 440,
      style:
        'Dynamic, inspiring, confident English female keynote presenter with vibrant modern momentum',
      text: 'Continuing our pioneering legacy as Thailand’s first since 1989, when Rajavithi Hospital successfully performed combined heart and lung transplantation... today, every experience comes together in your hands... from our knowledge website featuring 3D anatomy across all eight organs... our twenty-module e-Learning system with Nong Nam AI Assistant... to our interactive AI Skill Lab.'
    },
    {
      file: 'portal-edm-3-en.wav',
      pauseAfterMs: 0,
      style:
        'Luminous, heartfelt, inspiring English female keynote finale narrator delivering a warm One More Thing close',
      text: 'This platform and all its innovations are the intellectual property of the Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services, created strictly for education and public benefit... And most importantly... because one donor can save up to eight lives... whenever you are ready, step into the world of giving life. Thank you.'
    }
  ]
});

// ============================================================================
// 5. OFFICIAL 3 DESTINATION PORTALS (SCENE 05 LIQUID-GLASS SHOWCASE)
// ============================================================================
export const PORTALS = [
  {
    id: 'website',
    num: '01',
    tag: `PUBLIC OBSERVATORY • ${YEAR_SYNC.LEGACY_SPAN}`,
    title: 'Website',
    subTH: 'เว็บไซต์หลัก & หอสังเกตการณ์กายวิภาค 3 มิติ 8 อวัยวะ',
    subEN: 'Official Website & Vita-Lumina 8-Organ 3D Observatory',
    descTH:
      'สำรวจกายวิภาค 3 มิติครบ 8 อวัยวะพร้อมเครื่องสแกน 3.0T MRI, สถิติจริงจากศูนย์รับบริจาคอวัยวะ สภากาชาดไทย, ไข 4 ข้อข้องใจ และคลังวิดีโอทีมสหวิชาชีพ MDT',
    descEN:
      'Explore interactive 8-organ 3D anatomy with 3.0T MRI simulation, live Thai Red Cross statistics, Myth vs. Fact, and MDT specialist video libraries.',
    highlightsTH: ['กายวิภาค 3 มิติ 8 อวัยวะ', 'สถิติจริงสภากาชาดไทย', 'คลังวิดีโอทีม MDT'],
    highlightsEN: ['8-Organ 3D Anatomy', 'Thai Red Cross Stats', 'MDT Video Library'],
    ctaTH: 'เข้าสู่หน้า Website หลัก →',
    ctaEN: 'Open Main Website →',
    urlReal: './website.html',
    urlFallback: 'https://www.coerj.com/website.html',
    accentHex: 0x2dd4bf,
    ringHex: 0x38bdf8
  },
  {
    id: 'skilllab',
    num: '02',
    tag: 'E-LEARNING ACADEMY • LEARN.COERJ.COM',
    title: 'AI Skill Lab',
    subTH: 'สถาบันเรียนรู้ออนไลน์ 20 บทเรียน & ห้องฝึก 3 มิติคุณฌิชา',
    subEN: '20-Module Clinical Academy & 3D Khun Nicha Skill Lab',
    descTH:
      'เรียนรู้ครบ 5 ขั้นตอน 20 บทเรียนคลินิก ฝึกสื่อสาร SPIKES & Decoupling กับคุณฌิชาและสายคุณแม่มาลีแบบ 3 มิติ พร้อมประเมินผล OSCE 5 แกน และใบประกาศฯ QR 2 ภาษา',
    descEN:
      'Complete 20 bilingual clinical modules, practice 10-step SPIKES & Decoupling with 3D Khun Nicha and Mother Malee, 5-axis OSCE grading, and QR certification.',
    highlightsTH: ['20 บทเรียนคลินิก 2 ภาษา', 'ฝึกสื่อสาร 3 มิติ คุณฌิชา', 'ใบประกาศฯ QR & หนังสือรับรอง'],
    highlightsEN: ['20 Bilingual Modules', '3D Khun Nicha OSCE', 'QR Cert & A4 Letter'],
    ctaTH: 'เข้าสู่ AI Skill Lab →',
    ctaEN: 'Enter AI Skill Lab →',
    urlReal: 'https://learn.coerj.com/',
    urlFallback: 'https://learn.coerj.com/',
    accentHex: 0x818cf8,
    ringHex: 0x38bdf8
  },
  {
    id: 'program',
    num: '03',
    tag: 'ACADEMIC CONFERENCE • RAJAVITHI COE',
    title: 'Program',
    subTH: 'โครงการอบรมและประชุมวิชาการเครือข่ายปลูกถ่ายอวัยวะ',
    subEN: 'National Organ Donation & Transplantation Conference',
    descTH: `ลงทะเบียนเข้าร่วมโครงการอบรมเชิงปฏิบัติการและประชุมวิชาการเครือข่ายรับบริจาคและปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ มาตรฐานปี ${YEAR_SYNC.ACTIVE_YEAR}`,
    descEN: `Register for national clinical workshops and academic conferences by the Center of Excellence in Organ Transplantation, Rajavithi Hospital (${YEAR_SYNC.ACTIVE_YEAR} Standard).`,
    highlightsTH: ['ลงทะเบียนประชุมวิชาการ', 'กำหนดการ & วิทยากร', 'หน่วยคะแนนวิชาการ'],
    highlightsEN: ['Conference Registration', 'Schedule & Faculty', 'Academic Credits'],
    ctaTH: 'ลงทะเบียน Program →',
    ctaEN: 'Register Program →',
    urlReal: './conference.html',
    urlFallback: 'https://www.coerj.com/conference.html',
    accentHex: 0xfbbf24,
    ringHex: 0xf59e0b
  }
];

/**
 * Resolves destination portal URL with active language & theme query params.
 */
export function resolvePortalUrl(portal, lang) {
  const isRealHost = Boolean(window.__COERJ_IS_REAL_HOST);
  const base = isRealHost ? portal.urlReal : portal.urlFallback;
  const q = `?lang=${encodeURIComponent(lang === 'en' ? 'en' : 'th')}&theme=dark`;
  return `${base}${q}`;
}

// ============================================================================
// 6. 3D DEPTH-OCCLUDED IMAX QUOTE PLANES (AUTO-SYNCED WITH YEAR_SYNC)
// ============================================================================
export const IMAX_QUOTES = Object.freeze({
  ridge: {
    line1: '“A VISION OF',
    line2: 'LIFE BEYOND LIMITS”',
    subLine: 'ORGAN CLOUD 2.0  •  RAJAVITHI HOSPITAL',
    width: 26,
    height: 8.2,
    position: [0.0, 21.5, 48.0]
  },
  panorama: {
    line1: '“BREATHTAKING”',
    line2: '',
    subLine: `CENTER OF EXCELLENCE  •  ${YEAR_SYNC.LEGACY_SPAN}`,
    width: 26,
    height: 8.2,
    position: [-1.4, 23.2, -32.0]
  },
  everest: {
    line1: '“ORGAN CLOUD 2.0',
    line2: 'ONE DONOR. EIGHT LIVES.”',
    subLine: 'RAJAVITHI HOSPITAL  •  MOUNT EVEREST 8,848.86M',
    width: 24,
    height: 7.6,
    position: [-2.0, 23.2, -72.0]
  },
  bridge: {
    line1: '“FROM THE SUMMIT',
    line2: 'TO THE GIFT OF LIFE”',
    subLine: '1 DONOR  =  8 LIVES  •  RAJAVITHI HOSPITAL',
    width: 22,
    height: 6.9,
    position: [0.0, 23.2, -114.0]
  }
});

// ============================================================================
// 7. BILINGUAL UI COPY & CINEMA TELEMETRY HELPERS
// ============================================================================
export const UI_COPY = Object.freeze({
  th: {
    chargeState: 'กำลังชาร์จ X1',
    chargeHintLoading: 'กำลังชาร์จพลังงาน AERO-AI X1 • WEBGPU ULTRA',
    chargeHintReady: 'พลังงานเต็ม 100% • แตะ GO เพื่อทะยานขึ้นบิน',
    ridgeHeroSub: 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ • โรงพยาบาลราชวิถี',
    heartCaptionSub: `หนึ่งผู้บริจาค ต่อลมหายใจใหม่ได้ถึงแปดชีวิต — สืบสานความหวังแห่งการปลูกถ่ายอวัยวะตั้งแต่ ค.ศ. ${YEAR_SYNC.LEGACY_YEAR} สู่ ${YEAR_SYNC.ACTIVE_YEAR}`,
    forceVoiceChip: '🔊 แตะหน้าจอเพื่อเปิดเสียง AI ต้อนรับ (24kHz)',
    jumpFull: 'ไปหน้าปลายทาง ↓',
    jumpShort: 'ข้าม ↓',
    pauseFull: '❚❚ หยุดบิน',
    flyFull: '▶ บินอัตโนมัติ',
    audioOnFull: '🔊 เสียง Keynote',
    audioOffFull: '🔇 เสียง',
    audioStoppedToast: 'หยุดเสียงต้อนรับและดนตรี Keynote แล้วค่ะ',
    replayFlight: '↺ บินชมฉาก Everest ใหม่',
    footerShort: `© ${YEAR_SYNC.RANGE_LABEL} ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ • สงวนลิขสิทธิ์`,
    ipBtn: '© รายละเอียดลิขสิทธิ์และข้อกำหนดการใช้งาน',
    ipModalTitle: 'ลิขสิทธิ์และข้อกำหนดการใช้งาน',
    ipModalBody: `© ${YEAR_SYNC.RANGE_LABEL} ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ • สงวนลิขสิทธิ์<br/><br/>พอร์ทัล organ cloud 2.0, เอนจิน 3 มิติ WebGPU Ultra, หอสังเกตการณ์กายวิภาค 3 มิติ, สถาบันเรียนรู้ออนไลน์ e-Learning, ดนตรีประกอบ Keynote และชุดเสียงบรรยาย 24kHz สองภาษา เป็นทรัพย์สินทางปัญญาของศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ จัดทำเพื่อการศึกษาและสาธารณประโยชน์เท่านั้น`,
    ipModalOk: 'รับทราบและปิดหน้าต่าง',
    camToasts: {
      auto: '🎬 โหมดสลับมุมกล้องอัตโนมัติ (ตามหลัง → แซงผ่านหน้า → FPV → ชนหัวใจ)',
      chase: '🎥 ล็อกมุมกล้อง: ตามหลังโดรน (Chase)',
      flyby: '🎥 ล็อกมุมกล้อง: พุ่งแซงมองหน้าโดรน (Fly-By)',
      fpv: '🎥 ล็อกมุมกล้อง: ภาพจากเลนส์โดรน (FPV)'
    },
    qualityToasts: {
      ultra: '⚡ เปิดโหมด WebGPU Ultra (Native 2x • 2048px Shadows • Bloom)',
      high: '✨ สลับเป็นโหมด High Performance (ประหยัดพลังงาน)'
    }
  },
  en: {
    chargeState: 'CHARGING X1',
    chargeHintLoading: 'CHARGING AERO-AI X1 • WEBGPU ULTRA',
    chargeHintReady: 'BATTERY 100% • TAP GO TO LAUNCH',
    ridgeHeroSub: 'CENTER OF EXCELLENCE IN ORGAN TRANSPLANTATION • RAJAVITHI HOSPITAL',
    heartCaptionSub: `One donor can save up to eight lives — advancing organ transplantation excellence from ${YEAR_SYNC.LEGACY_YEAR} to ${YEAR_SYNC.ACTIVE_YEAR}.`,
    forceVoiceChip: '🔊 Tap to play 24kHz AI Welcome Voice',
    jumpFull: 'Portals ↓',
    jumpShort: 'Skip ↓',
    pauseFull: '❚❚ Pause Fly',
    flyFull: '▶ Auto-Fly',
    audioOnFull: '🔊 Keynote ON',
    audioOffFull: '🔇 Sound',
    audioStoppedToast: 'Keynote narration stopped.',
    replayFlight: '↺ Replay Everest Flight',
    footerShort: `© ${YEAR_SYNC.RANGE_LABEL} Center of Excellence in Organ Transplantation, Rajavithi Hospital • All Rights Reserved`,
    ipBtn: '© Intellectual Property & Terms of Use',
    ipModalTitle: 'Copyright & Terms of Use',
    ipModalBody: `© ${YEAR_SYNC.RANGE_LABEL} Center of Excellence in Organ Transplantation, Rajavithi Hospital • All Rights Reserved.<br/><br/>The Organ Cloud 2.0 Portal, WebGPU Ultra 3D Engine, Interactive 3D Anatomy Observatory, e-Learning Academy, Keynote soundtrack, and bilingual 24kHz audio guides are proprietary intellectual property of Rajavithi Hospital, provided strictly for education and public health awareness.`,
    ipModalOk: 'Understood',
    camToasts: {
      auto: '🎬 Auto-Director: Chase → Fly-By → FPV → Heart Impact',
      chase: '🎥 Locked: Rear Chase View',
      flyby: '🎥 Locked: Overtake & Front Fly-By View',
      fpv: '🎥 Locked: AERO-AI X1 Optical FPV'
    },
    qualityToasts: {
      ultra: '⚡ WebGPU Ultra Mode Enabled (Native 2x • 2048px Shadows • Bloom)',
      high: '✨ Switched to High Performance Mode'
    }
  }
});

/**
 * Returns Cinema Lens Telemetry label based on active shot & scroll progress.
 */
export function getLensReadout(shot, progress) {
  if (shot === 'chase') return '28MM REAR CHASE • AERO-AI X1';
  if (shot === 'flyby') return '35MM OVERTAKE FLY-BY • REVERSE PAN';
  if (shot === 'fpv') return '18MM DRONE FPV • OPTICAL POD';
  if (shot === 'impact') return '40MM AURORA • HEART IMPACT';
  return progress < 0.90 ? '85MM MACRO DIAMOND' : '28MM SPATIAL PORTALS';
}

/**
 * Returns Everest real-world altitude & landmark readout along flight spline.
 */
export function getAltitudeReadout(progress) {
  if (progress < 0.165) return 'ALT 7,028M • NORTH COL GLACIER';
  if (progress < 0.36) return 'ALT 7,790M • CAMP 2 RIDGE';
  if (progress < 0.50) return 'ALT 8,400M • YELLOW BAND';
  if (progress < 0.595) return 'ALT 8,848.86M • SUMMIT TRAVERSE';
  if (progress < 0.735) return 'ALT 12,400M • AURORA FUSION';
  return progress < 0.90 ? 'REFRACTION n=2.417' : 'ORGAN CLOUD 2.0';
}

// ============================================================================
// 8. INITIAL RUNTIME STATE FACTORY (ALL FIELDS EXPLICITLY INITIALIZED)
// ============================================================================
export function createInitialState() {
  const initLang = window.__COERJ_PORTAL_INIT_LANG === 'en' ? 'en' : 'th';
  return {
    phase: 'studio_idle', // 'studio_idle' | 'takeoff' | 'cinema'
    takeoffClock: 0,
    takeoffDuration: 2.95,
    lang: initLang,
    ultra: true,
    autoFly: true,
    letterbox: true,
    audioOn: false,
    voicePlaying: false,
    bgmActive: false,
    activePortalIdx: 0,
    targetProgress: 0.0,
    midProgress: 0.0,
    progress: 0.0,
    scrollVel: 0.0,
    cinemaElapsed: 0.0,
    mouseX: 0,
    mouseY: 0,
    smoothMouseX: 0,
    smoothMouseY: 0,
    fpsFrames: 0,
    fpsAccum: 0,
    fpsDisplay: 60,
    gpuBackend: 'WEBGPU',
    camMode: 'auto',      // 'auto' | 'chase' | 'flyby' | 'fpv'
    activeShot: 'chase',  // 'chase' | 'flyby' | 'fpv' | 'impact' | 'diamond'
    lastShot: 'chase',
    fpvBlend: 0.0,
    impactTriggered: false,
    impactPulse: 0.0,
    impactShock: 0.0,
    cutFlash: 0.0,
    chargeProgress: 0.0,
    chargeReady: false,
    kioskIdleSec: 0.0
  };
}
