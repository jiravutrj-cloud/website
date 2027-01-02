/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Module 1 of 10 — 100% Complete Standalone Orchestrator)
 * Build   : BUILD 20:79 (?v=20270102-1510 — Restored HDR Solar Bloom + Native
 *           WebGPU MSAA Telemetry Readout & Cache Bust Sync)
 * ============================================================================
 */

const BUILD_TAG = 'BUILD 20:79';
const _urlModuleBust = (() => {
  try {
    const sp = new URLSearchParams(window.location.search || '');
    const cb = sp.get('_cb') || sp.get('v') || '';
    return cb ? `&cb=${encodeURIComponent(cb)}` : '';
  } catch (_) {
    return '';
  }
})();
const MODULE_CACHE_VER = `?v=20270102-1510${_urlModuleBust}`;
const MODULE_CACHE_VER = `?v=20270102-1430${_urlModuleBust}`;
// ============================================================================
// 1. UNIFIED THIN-STROKE SVG ICON SET (CONSISTENT ACROSS MAC / WIN / iOS / ANDROID)
// ============================================================================
const ICONS = Object.freeze({
  volumeOn:
    '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>',
  volumeOff:
    '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="22" y1="9" x2="16" y2="15"></line><line x1="16" y1="9" x2="22" y2="15"></line></svg>',
  fullscreen:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"></path><path d="M21 8V5a2 2 0 0 0-2-2h-3"></path><path d="M3 16v3a2 2 0 0 0 2 2h3"></path><path d="M16 21h3a2 2 0 0 0 2-2v-3"></path></svg>',
  exitFullscreen:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3"></path><path d="M21 8h-3a2 2 0 0 1-2-2V3"></path><path d="M3 16h3a2 2 0 0 1 2 2v3"></path><path d="M16 21v-3a2 2 0 0 1 2-2h3"></path></svg>',
  replay:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path><path d="M3 3v5h5"></path></svg>',
  moon:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>',
  sun:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>',
  info:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',
  arrowRight:
    '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>',
  close:
    '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'
});

// ============================================================================
// 2. PORTAL CATALOG & STRICT TH/EN LOCALIZATION DICTIONARY (UNIVERSAL "GO")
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
    tagTh: 'ส่วนที่ 01 • กายวิภาค 3 มิติและคลังความรู้',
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
    tabTh: 'ห้องฝึกทักษะเอไอ',
    tabEn: 'AI Skill Lab',
    tagTh: 'ส่วนที่ 02 • เรียนรู้ออนไลน์และจำลองสถานการณ์',
    tagEn: 'PORTAL 02 • E-LEARNING & AI SIMULATION',
    titleTh: 'ห้องปฏิบัติการฝึกทักษะเอไอและระบบเรียนรู้ออนไลน์',
    titleEn: 'AI Skill Lab & Interactive e-Learning Academy',
    descTh:
      'ฝึกฝนทักษะการสื่อสารกับครอบครัวผู้บริจาคอย่างเป็นระบบ จำลองสถานการณ์จริงด้วยปัญญาประดิษฐ์ และสะสมชั่วโมงเรียนรู้ออนไลน์',
    descEn:
      'Practice donor family communication with SPIKES & Decoupling, train through real-world AI simulations, and earn certified e-Learning hours.',
    ctaTh: 'เข้าสู่ห้องฝึกทักษะเอไอ',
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
    tabTh: 'กำหนดการอบรม',
    tabEn: 'Program',
    tagTh: 'ส่วนที่ 03 • ประชุมวิชาการและฝึกอบรมประจำปี',
    tagEn: 'PORTAL 03 • ACADEMIC CONFERENCE & TRAINING',
    titleTh: 'โครงการประชุมวิชาการและฝึกอบรมประจำปี',
    titleEn: 'Annual Academic Conference & Training Programs',
    descTh:
      'ติดตามกำหนดการประชุมวิชาการ โครงการอบรมเชิงปฏิบัติการ ดาวน์โหลดหนังสือเชิญและเอกสารประกอบ พร้อมลงทะเบียนเข้าร่วมงานได้ทันที',
    descEn:
      'Follow annual academic conferences and clinical workshops, download official invitation letters and schedules (PDF), and register onsite.',
    ctaTh: 'เปิดดูกำหนดการ',
    ctaEn: 'View Program'
  }
]);

const UI_TEXT = {
  th: {
    gateSubtitle: 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    themeDark: 'มืด',
    themeLight: 'สว่าง',
    themeSwitchTitle: 'สลับโหมดสว่าง / โหมดมืด',
    cycleTier: 'สลับ',
    initMain: 'กำลังเตรียมระบบ',
    initSub: 'กำลังเตรียมเอนจิน 3 มิติ',
    loadingOrbSub: 'กำลังโหลด',
    readyMain: 'เลื่อนเพื่อเริ่มต้น',
    readySub: 'เลื่อนลูกแก้วหรือแตะเพื่อเริ่มต้น',
    readyOrb: 'GO',
    readyOrbSub: 'พร้อมเริ่ม',
    statusInit: 'กำลังเริ่มต้นเอนจิน 3 มิติ...',
    statusModules: 'กำลังโหลดโมดูลฉาก 3 มิติและระบบเสียง...',
    statusAssets: 'กำลังเตรียมยอดเขาเอเวอเรสต์และสถานีภาคพื้นดิน...',
    statusCompile: 'กำลังเตรียมเชดเดอร์ 3 มิติเพื่อความลื่นไหล...',
    statusReady: 'ระบบ 3 มิติและเสียงบรรยายพร้อมทำงานแล้วค่ะ',
    audioHint: 'แนะนำเปิดเสียง หรือใส่หูฟัง เพื่อประสบการณ์ภาพยนตร์และเสียงบรรยายคมชัด',
    visitorLabel: 'ผู้เข้าชมสะสม:',
    buildLabel: 'เวอร์ชัน 20:79',
    skip: 'ข้าม',
    skipGate: 'ข้ามไปหน้าหลัก',
    replayFlight: 'ชมการเดินทางอีกครั้ง',
    creditsBtn: 'เครดิตและลิขสิทธิ์',
    footerShort:
      '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    ctaHint: 'เลื่อนลูกแก้วหรือแตะเพื่อเข้าสู่หน้าเว็บ',
    modeDark: 'โหมดมืด',
    modeLight: 'โหมดสว่าง',
    creditSup: 'โรงพยาบาลราชวิถี • ผ่าตัดเปลี่ยนหัวใจและปอดแห่งแรกของประเทศไทย',
    ccOn: 'คำบรรยาย เปิด',
    ccOff: 'คำบรรยาย ปิด',
    ccBtnShort: 'บรรยาย',
    audioOn: 'เสียงเปิด',
    audioOff: 'ปิดเสียง',
    tierNames: { eco: 'ประหยัด', high: 'สูง', ultra: 'สูงสุด' },
    qualityToastPrefix: 'คุณภาพกราฟิก:',
    audioMutedToast: 'ปิดเสียงแล้ว',
    audioOnToast: 'เปิดเสียงภาพยนตร์และเสียงบรรยายแล้ว',
    subOnToast: 'คำบรรยาย: เปิด',
    subOffToast: 'คำบรรยาย: ปิด',
    perfHudTitle: 'ข้อมูลประสิทธิภาพกราฟิก',
    tooltips: {
      quickPlay: 'เริ่มรับชมทันที',
      sparkleCc: 'เปิด/ปิดคำบรรยาย',
      audioWave: 'เปิด/ปิดเสียงภาพยนตร์และเสียงบรรยาย',
      fps: 'กดเพื่อเปิด/ปิดหน้าต่างข้อมูลประสิทธิภาพ (คีย์ P)',
      audio: 'เปิด/ปิดเสียง (M)',
      subtitles: 'เปิด/ปิดคำบรรยาย',
      quality: 'สลับระดับคุณภาพกราฟิก',
      fullscreen: 'เต็มจอ (F)',
      replay: 'เริ่มชมใหม่'
    },
    hud: {
      prologueLens: 'ปฐมบทปี 1989 • จุดเริ่มต้น',
      prologueAlt: 'ยอดเขาเอเวอเรสต์ 8.8 กม.',
      fiberLens: 'สถานีภาคพื้นดิน • หอดูดาว',
      aoPatLens: 'ระบบปรับแสงและติดตามเป้า',
      uplinkLens: 'ลำแสงเลเซอร์สื่อสารขาขึ้น',
      oislLens: 'ศูนย์ข้อมูลอวกาศ • เลเซอร์เชื่อมโยง',
      holdLens: 'วงโคจรไร้แรงโน้มถ่วง',
      evaLens: 'นักบินอวกาศปฏิบัติการนอกยาน',
      ignitionLens: 'จุดระเบิดลำแสงเลเซอร์ขาลง',
      altKm: (km) => `ความสูง ${km} กม.`,
      leoAlt: 'วงโคจร 558 กม.',
      exosphereAlt: 'เข้าสู่ชั้นบรรยากาศ',
      diamondLens: 'ออร์แกน คลาวด์ 2.0 • หัวใจเพชร',
      portalsLens: 'ออร์แกน คลาวด์ 2.0 • ทางเข้าหลัก',
      sanctuaryAlt: 'ศูนย์กลางแห่งชีวิต',
      layerTitles: [
        'ออร์แกน คลาวด์ 2.0',
        'เว็บไซต์หลัก',
        'กายวิภาค 3 มิติ',
        'ห้องฝึกทักษะเอไอ',
        'กำหนดการอบรม'
      ]
    }
  },
  en: {
    gateSubtitle: 'Center of Excellence in Organ Transplantation, Rajavithi Hospital',
    themeDark: 'Dark',
    themeLight: 'Light',
    themeSwitchTitle: 'Toggle Light / Dark Mode',
    cycleTier: 'Switch',
    initMain: 'INITIALIZING',
    initSub: 'PREPARING WEBGPU ENGINE',
    loadingOrbSub: 'LOADING',
    readyMain: 'SLIDE TO GO',
    readySub: 'DRAG ORB OR TAP TO BEGIN',
    readyOrb: 'GO',
    readyOrbSub: 'READY',
    statusInit: 'Initializing 3D WebGPU engine...',
    statusModules: 'Loading 3D scene modules & spatial audio...',
    statusAssets: 'Hydrating Everest terrain & ground station...',
    statusCompile: 'Pre-compiling WebGPU pipelines for 60 FPS...',
    statusReady: '3D WebGPU engine & 24kHz cinema narration ready.',
    audioHint: 'Sound / headphones recommended for IMAX spatial audio & 24kHz narration.',
    visitorLabel: 'Total Visitors:',
    buildLabel: BUILD_TAG,
    skip: 'Skip',
    skipGate: 'Skip to Portals',
    replayFlight: 'Replay Journey',
    creditsBtn: 'Credits & Licensing',
    footerShort:
      '© 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital',
    ctaHint: 'Slide orb or tap to enter portal',
    modeDark: 'Dark Mode',
    modeLight: 'Light Mode',
    creditSup: 'RAJAVITHI HOSPITAL • THAILAND’S FIRST HEART-LUNG TRANSPLANT',
    ccOn: 'CC ON',
    ccOff: 'CC OFF',
    ccBtnShort: 'CC',
    audioOn: 'AUDIO ON',
    audioOff: 'MUTED',
    tierNames: { eco: 'ECO', high: 'HIGH', ultra: 'ULTRA' },
    qualityToastPrefix: 'Quality:',
    audioMutedToast: 'Audio Muted',
    audioOnToast: '24kHz Cinema Audio On',
    subOnToast: 'Subtitles: ON',
    subOffToast: 'Subtitles: OFF',
    perfHudTitle: 'WEBGPU PERF HUD',
    tooltips: {
      quickPlay: 'Start Cinema Experience',
      sparkleCc: 'Toggle Subtitles (CC)',
      audioWave: 'Toggle IMAX Spatial Audio & 24kHz Narration',
      fps: 'Toggle WebGPU Performance HUD (Key P)',
      audio: 'Toggle Audio (M)',
      subtitles: 'Toggle Subtitles (CC)',
      quality: 'Switch Graphics Quality',
      fullscreen: 'Fullscreen (F)',
      replay: 'Replay Experience'
    },
    hud: {
      prologueLens: '1989 PROLOGUE • IMAX 65MM',
      prologueAlt: 'EVEREST 8.8 KM',
      fiberLens: 'GROUND COMPLEX • OGS',
      aoPatLens: 'ADAPTIVE OPTICS • PAT',
      uplinkLens: '1,550 NM FSO UPLINK',
      oislLens: 'SPACE DATA CENTER • OISL',
      holdLens: 'ORBITAL ZERO-G HOLD',
      evaLens: 'EVA EYE CONTACT • ZERO-G',
      ignitionLens: '1,550 NM LASER IGNITION',
      altKm: (km) => `ALT ${km} KM`,
      leoAlt: 'LEO 558 KM',
      exosphereAlt: 'EXOSPHERE ENTRY',
      diamondLens: 'ORGAN CLOUD 2.0 • DIAMOND HEART',
      portalsLens: 'ORGAN CLOUD 2.0 • PORTALS',
      sanctuaryAlt: 'SANCTUARY',
      layerTitles: [
        'ORGAN CLOUD 2.0',
        'WEBSITE',
        'ANATOMY',
        'AI SKILL LAB',
        'PROGRAM'
      ]
    }
  }
};

// Synchronized Bilingual Cinema Subtitle Timelines (Normalized 0.0 -> 1.0 of active narration)
const SUBTITLE_CUES = {
  prologue: {
    th: [
      { f0: 0.00, f1: 0.34, text: 'หลายปีมาแล้ว ตั้งแต่ปี 1989...' },
      {
        f0: 0.34,
        f1: 1.00,
        text: 'เมื่อโรงพยาบาลราชวิถี สามารถผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกัน เป็นแห่งแรกของประเทศไทย'
      }
    ],
    en: [
      { f0: 0.00, f1: 0.32, text: 'Many years ago, since 1989...' },
      {
        f0: 0.32,
        f1: 1.00,
        text: 'When Rajavithi Hospital achieved Thailand’s first simultaneous heart and lung transplantation.'
      }
    ]
  },
  unified: {
    th: [
      {
        f0: 0.00,
        f1: 0.16,
        text: 'และในวันนี้ ปี 2027 สืบสานความเป็นที่ 1 แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์'
      },
      {
        f0: 0.16,
        f1: 0.31,
        text: 'ขอต้อนรับทุกท่านเข้าสู่ Organ Cloud 2.0 ศูนย์รวมความรู้ด้านการรับบริจาคอวัยวะและการปลูกถ่ายอวัยวะ ที่ผสานเทคโนโลยีดิจิทัลให้เข้าถึงได้ทุกที่ทุกเวลา'
      },
      {
        f0: 0.31,
        f1: 0.45,
        text: 'สำรวจกายวิภาค 3 มิติครบทั้ง 8 อวัยวะ เรียนรู้ความสำคัญของการบริจาคอวัยวะ'
      },
      {
        f0: 0.45,
        f1: 0.58,
        text: 'พร้อมระบบ e-Learning ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริงในห้องปฏิบัติการ AI Skill Lab'
      },
      {
        f0: 0.58,
        f1: 0.67,
        text: 'รวมถึงติดตามกำหนดการประชุมวิชาการและโครงการอบรมที่จัดต่อเนื่องทุกปี'
      },
      {
        f0: 0.67,
        f1: 0.84,
        text: 'เพราะการบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึง 8 ชีวิต'
      },
      {
        f0: 0.84,
        f1: 1.00,
        text: 'ท่านเลือกเข้าสู่ประสบการณ์แต่ละส่วน ทั้งเว็บไซต์หลัก ห้องปฏิบัติการ AI Skill Lab และกำหนดการประชุมวิชาการ ได้ที่หน้าจอนี้เลยค่ะ ขอบคุณค่ะ'
      }
    ],
    en: [
      {
        f0: 0.00,
        f1: 0.16,
        text: 'And today, in 2027, continuing our legacy as Thailand’s first, a light of knowledge connects us all—by the Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services.'
      },
      {
        f0: 0.16,
        f1: 0.31,
        text: 'Welcome to Organ Cloud 2.0, your central hub for organ donation and organ transplantation knowledge, uniting digital technology for access anytime, anywhere.'
      },
      {
        f0: 0.31,
        f1: 0.45,
        text: 'Explore interactive 3D anatomy across all eight vital organs and learn the true significance of organ donation.'
      },
      {
        f0: 0.45,
        f1: 0.58,
        text: 'Advance through our e-Learning system to practice communication skills and real-world simulations in the AI Skill Lab.'
      },
      {
        f0: 0.58,
        f1: 0.67,
        text: 'And follow our annual academic conferences and ongoing training programs.'
      },
      {
        f0: 0.67,
        f1: 0.84,
        text: 'Because organ donation is one of the greatest acts of generosity—one donor can give a new breath of life to up to eight people.'
      },
      {
        f0: 0.84,
        f1: 1.00,
        text: 'You can explore each experience—Main Website, AI Skill Lab, and Academic Program—right here on this screen. Thank you.'
      }
    ]
  }
};

// ============================================================================
// 3. RUNTIME CINEMA MINIMAL & THAI TYPOGRAPHY GUARD STYLESHEET
//    Ensures Auto-Hide HUD & Thai letter-spacing work cleanly on any index.html
// ============================================================================
function ensureCinemaPolishStyles() {
  try {
    if (document.getElementById('coerjCinemaPolishCss')) return;
    const styleEl = document.createElement('style');
    styleEl.id = 'coerjCinemaPolishCss';
    styleEl.textContent = `
      html[lang="th"] .font-mono-clean {
        font-family: 'Anuphan', 'JetBrains Mono', ui-monospace, sans-serif;
        font-variant-numeric: tabular-nums;
      }
      html[lang="th"] #creditSup {
        letter-spacing: 0.03em !important;
        text-transform: none !important;
      }
      #cinemaHud.active.hud-idle {
        opacity: 0.22;
      }
      #cinemaHud.active.hud-idle:hover {
        opacity: 1;
      }
      #cinemaSubtitleBar {
        text-wrap: balance;
      }
    `;
    document.head.appendChild(styleEl);
  } catch (_) {}
}

// ============================================================================
// 4. DUAL-LAYER YOUTUBE-STYLE SCREEN WAKE LOCK CONTROLLER (ZERO BATTERY DRAIN)
//    • Layer 1: Native Screen Wake Lock API (Android Chrome / iOS Safari 16.4+)
//    • Layer 2: Silent 1 FPS Canvas-Stream Video Fallback ONLY when native API
//               is unavailable (LINE / Facebook In-App Browsers & older phones)
// ============================================================================
function createScreenWakeLockController() {
  let activeWanted = false;
  let sentinel = null;
  let fallbackVideo = null;
  let fallbackCanvas = null;
  let fallbackInterval = 0;
  let mode = 'OFF'; // 'OFF' | 'NATIVE' | 'VIDEO_FALLBACK'

  async function startVideoFallback() {
    if (fallbackVideo && !fallbackVideo.paused) {
      mode = 'VIDEO_FALLBACK';
      return true;
    }
    try {
      if (!fallbackCanvas) {
        fallbackCanvas = document.createElement('canvas');
        fallbackCanvas.width = 16;
        fallbackCanvas.height = 16;
      }
      const ctx = fallbackCanvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 16, 16);
      }

      if (typeof fallbackCanvas.captureStream !== 'function') return false;
      const stream = fallbackCanvas.captureStream(1);

      if (!fallbackVideo) {
        fallbackVideo = document.createElement('video');
        fallbackVideo.muted = true;
        fallbackVideo.playsInline = true;
        fallbackVideo.loop = true;
        fallbackVideo.setAttribute('playsinline', '');
        fallbackVideo.setAttribute('muted', '');
        fallbackVideo.setAttribute('aria-hidden', 'true');
        fallbackVideo.style.cssText =
          'position:fixed;width:1px;height:1px;opacity:0.001;pointer-events:none;left:-10px;top:-10px;';
        document.body.appendChild(fallbackVideo);
      }
      fallbackVideo.srcObject = stream;
      await fallbackVideo.play();

      if (fallbackInterval) clearInterval(fallbackInterval);
      let tick = 0;
      fallbackInterval = setInterval(() => {
        if (!activeWanted || !ctx) return;
        tick = (tick + 1) % 2;
        ctx.fillStyle = tick === 0 ? '#000000' : '#010101';
        ctx.fillRect(0, 0, 16, 16);
      }, 1000);

      mode = 'VIDEO_FALLBACK';
      return true;
    } catch (_) {
      return false;
    }
  }

  function stopVideoFallback() {
    if (fallbackInterval) {
      clearInterval(fallbackInterval);
      fallbackInterval = 0;
    }
    if (fallbackVideo) {
      try {
        fallbackVideo.pause();
        const s = fallbackVideo.srcObject;
        if (s && typeof s.getTracks === 'function') {
          s.getTracks().forEach((tr) => tr.stop());
        }
        fallbackVideo.srcObject = null;
      } catch (_) {}
    }
  }

  async function requestNativeWakeLock() {
    if (typeof navigator === 'undefined' || !navigator.wakeLock || !navigator.wakeLock.request) {
      return false;
    }
    if (document.visibilityState !== 'visible') return false;
    try {
      if (sentinel && !sentinel.released) {
        mode = 'NATIVE';
        return true;
      }
      sentinel = await navigator.wakeLock.request('screen');
      mode = 'NATIVE';
      sentinel.addEventListener('release', () => {
        sentinel = null;
        if (mode === 'NATIVE') mode = 'OFF';
        if (activeWanted && document.visibilityState === 'visible') {
          acquire();
        }
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  async function acquire() {
    activeWanted = true;
    const okNative = await requestNativeWakeLock();
    if (okNative) {
      stopVideoFallback();
      return 'NATIVE';
    }
    const okFallback = await startVideoFallback();
    if (okFallback) return 'VIDEO_FALLBACK';
    mode = 'OFF';
    return 'OFF';
  }

  async function release() {
    activeWanted = false;
    stopVideoFallback();
    if (sentinel) {
      try {
        await sentinel.release();
      } catch (_) {}
      sentinel = null;
    }
    mode = 'OFF';
  }

  function handleReacquireEvent() {
    if (activeWanted && document.visibilityState === 'visible') {
      acquire();
    }
  }

  document.addEventListener('visibilitychange', handleReacquireEvent);
  document.addEventListener('fullscreenchange', handleReacquireEvent);
  window.addEventListener('pointerdown', handleReacquireEvent, { passive: true });
  window.addEventListener('touchstart', handleReacquireEvent, { passive: true });

  return {
    acquire,
    release,
    getStatus: () => mode,
    dispose() {
      document.removeEventListener('visibilitychange', handleReacquireEvent);
      document.removeEventListener('fullscreenchange', handleReacquireEvent);
      window.removeEventListener('pointerdown', handleReacquireEvent);
      window.removeEventListener('touchstart', handleReacquireEvent);
      release();
    }
  };
}

// ============================================================================
// 5. SAFE DYNAMIC MODULE LOADER WITH PER-FILE ERROR REPORTING
// ============================================================================
async function importEngineModule(relPath) {
  const fullUrl = `${relPath}${MODULE_CACHE_VER}`;
  try {
    return await import(fullUrl);
  } catch (err) {
    const msg = (err && err.message) || String(err);
    throw new Error(`${fullUrl} -> ${msg}`);
  }
}

// ============================================================================
// 6. MAIN APPLICATION ORCHESTRATOR BOOTSTRAP
// ============================================================================
async function bootOrganCloudEngine() {
  // Mark booted immediately so index.html's pre-boot watchdog knows main.js loaded
  window.__COERJ_MAIN_BOOTED = true;
  ensureCinemaPolishStyles();

  // --------------------------------------------------------------------------
  // 6A. DOM Element References (Null-Safe Across Classic & Cinema Minimal HTML)
  // --------------------------------------------------------------------------
  const dom = {
    stageHost: document.getElementById('stageHost'),
    dayScrim: document.getElementById('dayScrim'),
    whiteoutOverlay: document.getElementById('whiteoutOverlay'),
    cutFlashOverlay: document.getElementById('cutFlashOverlay'),
    sceneFadeVeil: document.getElementById('sceneFadeVeil'),
    openingCreditOverlay: document.getElementById('openingCreditOverlay'),
    creditSup: document.getElementById('creditSup'),
    creditYear: document.getElementById('creditYear'),

    pearlGate: document.getElementById('pearlGate'),
    btnLangTh: document.getElementById('btnLangTh'),
    btnLangEn: document.getElementById('btnLangEn'),
    btnThemeSwitch: document.getElementById('btnThemeSwitch'),
    themeLabelDark: document.getElementById('themeLabelDark'),
    themeLabelLight: document.getElementById('themeLabelLight'),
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
    gateBuildTag: document.getElementById('gateBuildTag'),

    cinemaHud: document.getElementById('cinemaHud'),
    fpsReadout: document.getElementById('fpsReadout'),
    lensReadout: document.getElementById('lensReadout'),
    altReadout: document.getElementById('altReadout'),
    btnToggleAudio: document.getElementById('btnToggleAudio'),
    btnToggleSubtitles: document.getElementById('btnToggleSubtitles'),
    hudCcText: document.getElementById('hudCcText'),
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
    gpuPerfHudTitle: document.getElementById('gpuPerfHudTitle'),
    btnClosePerfHud: document.getElementById('btnClosePerfHud'),
    gpuPerfHudBody: document.getElementById('gpuPerfHudBody'),
    toastBox: document.getElementById('toastBox')
  };

  // --------------------------------------------------------------------------
  // 6B. Persistent Application State
  // --------------------------------------------------------------------------
  const savedLang = (() => {
    try {
      const qs = new URLSearchParams(window.location.search || '');
      const urlLang = (qs.get('lang') || '').toLowerCase();
      if (urlLang === 'en' || urlLang === 'th') return urlLang;
      const stored = localStorage.getItem('rjcloud_lang_v2');
      if (stored === 'en' || stored === 'th') return stored;
    } catch (_) {}
    return 'th';
  })();

  const savedTheme = (() => {
    try {
      const stored = localStorage.getItem('rjcloud_theme_v2');
      if (stored === 'dark' || stored === 'light') return stored;
    } catch (_) {}
    return 'light';
  })();

  const state = {
    lang: savedLang,
    theme: savedTheme,
    qualityTier: 'ultra',
    ultra: true,
    userOverrodeQuality: false,
    deviceTierInfo: null,

    engineReady: false,
    loadPct: 0,
    phase: 'pearl_gate', // 'pearl_gate' | 'paper_prologue' | 'orbital_takeoff' | 'cinema_descent' | 'portals'

    audioOn: true,
    subtitlesOn: true,
    bgmActive: false,
    voicePlaying: false,
    perfHudOpen: false,

    activePortalIdx: 0,
    autoFly: true,
    progress: 0.0,
    midProgress: 0.0,
    targetProgress: 0.0,
    cinemaElapsed: 0.0,
    activeShot: 'atmo_descent',
    lastShot: 'atmo_descent',
    fpvBlend: 0.0,
    impactTriggered: false,
    impactPulse: 0.0,
    impactShock: 0.0,
    cutFlash: 0.0,

    prologueElapsed: 0.0,
    prologueNarrationDoneAt: -1,
    takeoffElapsed: 0.0,
    orbitalNarrationStarted: false,
    takeoffHandoffDone: false,

    mouseX: 0.0,
    mouseY: 0.0,
    smoothMouseX: 0.0,
    smoothMouseY: 0.0,
    camMode: 'auto'
  };

  let engine = null;
  let cameraDirector = null;
  let everestWorld = null;
  let spaceWorld = null;
  let aeroDrone = null;
  let diamondWorld = null;
  let audio = null;
  let tierInfo = {
    tier: 'high',
    hasWebGPU: false,
    isMobile: false,
    isTablet: false,
    isSmartphone: false,
    gpuName: 'GPU'
  };

  const screenWakeLock = createScreenWakeLockController();

  // --------------------------------------------------------------------------
  // 6C. Auto-Hide Cinema HUD Activity Manager (Cinema Minimal Experience)
  // --------------------------------------------------------------------------
  let hudIdleTimer = 0;

  function wakeCinemaHud() {
    if (!dom.cinemaHud) return;
    dom.cinemaHud.classList.remove('hud-idle');
    clearTimeout(hudIdleTimer);
    const inCinemaFlow =
      state.phase === 'paper_prologue' ||
      state.phase === 'orbital_takeoff' ||
      state.phase === 'cinema_descent';
    if (inCinemaFlow && !state.perfHudOpen) {
      hudIdleTimer = setTimeout(() => {
        const stillInCinema =
          state.phase === 'paper_prologue' ||
          state.phase === 'orbital_takeoff' ||
          state.phase === 'cinema_descent';
        if (stillInCinema && !state.perfHudOpen && dom.cinemaHud) {
          dom.cinemaHud.classList.add('hud-idle');
        }
      }, 3200);
    }
  }

  // --------------------------------------------------------------------------
  // 6D. Toast, Progress, Theme, Language, SVG Icons & Visitor Counter Helpers
  // --------------------------------------------------------------------------
  let toastTimer = 0;
  function showToast(msg) {
    if (!dom.toastBox) return;
    dom.toastBox.textContent = String(msg || '');
    dom.toastBox.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (dom.toastBox) dom.toastBox.classList.remove('show');
    }, 2200);
  }

  function setBootProgress(pct, statusKeyOrText) {
    state.loadPct = Math.max(state.loadPct, Math.min(100, Math.round(pct)));
    const t = UI_TEXT[state.lang] || UI_TEXT.th;
    if (!state.engineReady && dom.gateProgressPct) {
      dom.gateProgressPct.textContent = `${state.loadPct}%`;
    }
    if (dom.goHeroTrack && !state.engineReady) {
      dom.goHeroTrack.style.setProperty('--slide-pct', String(Math.max(0.08, state.loadPct / 100)));
    }
    if (dom.gateStatusText && statusKeyOrText) {
      dom.gateStatusText.textContent = t[statusKeyOrText] || statusKeyOrText;
    }
  }

  function applyTheme(nextTheme, persist = true) {
    state.theme = nextTheme === 'dark' ? 'dark' : 'light';
    const isDark = state.theme === 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);

    if (dom.themeIconSun) dom.themeIconSun.classList.toggle('hidden', isDark);
    if (dom.themeIconMoon) dom.themeIconMoon.classList.toggle('hidden', !isDark);
    if (dom.btnThemeSwitch) {
      dom.btnThemeSwitch.style.removeProperty('--theme-x');
    }

    const t = UI_TEXT[state.lang] || UI_TEXT.th;
    if (dom.btnPortalThemeQuick) {
      dom.btnPortalThemeQuick.innerHTML = `<span class="inline-flex items-center gap-1.5">${
        isDark ? ICONS.sun : ICONS.moon
      }<span>${isDark ? t.modeLight : t.modeDark}</span></span>`;
    }

    if (persist) {
      try {
        localStorage.setItem('rjcloud_theme_v2', state.theme);
      } catch (_) {}
    }
  }

  function syncFullscreenIcon() {
    if (!dom.btnToggleFullscreen) return;
    dom.btnToggleFullscreen.innerHTML = document.fullscreenElement
      ? ICONS.exitFullscreen
      : ICONS.fullscreen;
  }

  function syncAudioAndCcUI() {
    const t = UI_TEXT[state.lang] || UI_TEXT.th;
    if (dom.btnToggleAudio) {
      dom.btnToggleAudio.innerHTML = state.audioOn ? ICONS.volumeOn : ICONS.volumeOff;
      dom.btnToggleAudio.setAttribute('aria-pressed', state.audioOn ? 'true' : 'false');
    }
    if (dom.btnReplayCinema) {
      dom.btnReplayCinema.innerHTML = ICONS.replay;
    }
    syncFullscreenIcon();

    if (dom.gateWaveBars) {
      dom.gateWaveBars.classList.toggle('wave-muted', !state.audioOn);
    }
    if (dom.gateAudioWaveLabel) {
      dom.gateAudioWaveLabel.textContent = state.audioOn ? t.audioOn : t.audioOff;
    }
    if (dom.gateCcLabel) {
      dom.gateCcLabel.textContent = state.subtitlesOn ? t.ccOn : t.ccOff;
    }
    if (dom.btnToggleSubtitles) {
      if (dom.hudCcText) {
        dom.hudCcText.textContent = t.ccBtnShort;
      } else {
        dom.btnToggleSubtitles.textContent = t.ccBtnShort;
      }
      dom.btnToggleSubtitles.style.opacity = state.subtitlesOn ? '1' : '0.45';
      dom.btnToggleSubtitles.setAttribute('aria-pressed', state.subtitlesOn ? 'true' : 'false');
    }
    if (!state.subtitlesOn && dom.cinemaSubtitleBar) {
      dom.cinemaSubtitleBar.classList.remove('visible');
    }
  }

  function syncQualityUI(previewTier = null) {
    const tier = previewTier || state.qualityTier;
    const t = UI_TEXT[state.lang] || UI_TEXT.th;
    const displayLabel = (t.tierNames && t.tierNames[tier]) || tier.toUpperCase();
    const shiftCss = tier === 'eco' ? '0%' : tier === 'high' ? '50%' : '100%';
    const fillScale = tier === 'eco' ? '0.07' : tier === 'high' ? '0.5' : '1';
    const valNum = tier === 'eco' ? 0 : tier === 'high' ? 1 : 2;

    if (dom.gateQualitySlider) {
      dom.gateQualitySlider.style.setProperty('--q-shift', shiftCss);
      dom.gateQualitySlider.style.setProperty('--q-fill', fillScale);
      dom.gateQualitySlider.setAttribute('aria-valuenow', String(valNum));
      dom.gateQualitySlider.setAttribute('aria-valuetext', displayLabel);
    }
    if (dom.gateQualityLabels && dom.gateQualityLabels.length) {
      for (let i = 0; i < dom.gateQualityLabels.length; i++) {
        const btn = dom.gateQualityLabels[i];
        const stepKey = btn.getAttribute('data-quality-step');
        if (stepKey && t.tierNames && t.tierNames[stepKey]) {
          btn.textContent = t.tierNames[stepKey];
        }
        btn.classList.toggle('is-active', stepKey === tier);
      }
    }
    if (dom.btnToggleQuality) dom.btnToggleQuality.textContent = displayLabel;
    if (dom.gateGpuPill) {
      const backend = engine ? engine.gpuBackendLabel : tierInfo.hasWebGPU ? 'WebGPU' : 'WebGL2';
      if (state.lang === 'th') {
        const devLabel = tierInfo.isSmartphone
          ? 'มือถือ'
          : tierInfo.isTablet
            ? 'แท็บเล็ต'
            : 'คอมพิวเตอร์';
        dom.gateGpuPill.textContent = `กราฟิก ${displayLabel} • ${devLabel}`;
      } else {
        dom.gateGpuPill.textContent = `${backend} • ${displayLabel} • ${tierInfo.gpuName || 'GPU'}`;
      }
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

  let qualityCommitTimer = 0;
  function commitQualityTierSmooth(nextTier, immediate = false) {
    const clean =
      nextTier === 'eco' || nextTier === 'high' || nextTier === 'ultra' ? nextTier : 'high';
    state.userOverrodeQuality = true;
    const changed = state.qualityTier !== clean;
    state.qualityTier = clean;
    state.ultra = clean === 'ultra';
    syncQualityUI(clean);

    clearTimeout(qualityCommitTimer);
    const applyNow = () => {
      if (engine && changed) {
        engine.applyQualityProfile(clean);
        syncQualityUI(clean);
      }
    };

    if (immediate) {
      applyNow();
    } else {
      qualityCommitTimer = setTimeout(applyNow, 180);
    }
  }

  // Persistent Cloudflare Worker KV Visitor Counter (Real ORGAN_CLOUD_VISITORS)
  async function hydrateVisitorCounter() {
    if (!dom.gateVisitorCount) return;
    const rawApi =
      (typeof window !== 'undefined' && window.__COERJ_VISITOR_API) ||
      'https://raspy-resonance-1eb8.jiravut-rj.workers.dev';
    const baseUrl = String(rawApi || '').trim().replace(/\/+$/, '');
    if (!baseUrl) return;

    const seenKey = 'rjcloud_visited_session_v2';
    const lastRealKey = 'rjcloud_visitor_last_real_v2';

    let cachedReal = 0;
    try {
      const saved = Number(localStorage.getItem(lastRealKey) || 0);
      if (Number.isFinite(saved) && saved > 0) {
        cachedReal = Math.floor(saved);
        dom.gateVisitorCount.textContent = cachedReal.toLocaleString('en-US');
      }
    } catch (_) {}

    const extractCount = (rawText) => {
      const txt = String(rawText || '').trim();
      if (!txt) return NaN;
      if (/^\d+$/.test(txt)) return Number(txt);
      try {
        const parsed = JSON.parse(txt);
        if (typeof parsed === 'number') return parsed;
        if (parsed && typeof parsed === 'object') {
          const nested = parsed.data && typeof parsed.data === 'object' ? parsed.data : null;
          const candidates = [
            parsed.total,
            parsed.count,
            parsed.visits,
            parsed.visitors,
            parsed.totalVisitors,
            parsed.total_visitors,
            parsed.value,
            parsed.hits,
            parsed.n,
            nested && nested.total,
            nested && nested.count,
            nested && nested.visits,
            nested && nested.visitors,
            nested && nested.value
          ];
          for (let i = 0; i < candidates.length; i++) {
            const num = Number(candidates[i]);
            if (Number.isFinite(num) && num >= 0) return num;
          }
        }
      } catch (_) {}
      return NaN;
    };

    const queryWorker = async (url, initOpts) => {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tm = ctrl
        ? setTimeout(() => {
            try {
              ctrl.abort();
            } catch (_) {}
          }, 6000)
        : null;
      try {
        const res = await fetch(url, {
          cache: 'no-store',
          ...initOpts,
          signal: ctrl ? ctrl.signal : undefined
        });
        if (!res.ok) return NaN;
        return extractCount(await res.text());
      } catch (_) {
        return NaN;
      } finally {
        if (tm) clearTimeout(tm);
      }
    };

    let alreadyCounted = false;
    try {
      alreadyCounted = Boolean(sessionStorage.getItem(seenKey));
    } catch (_) {}

    const attempts = alreadyCounted
      ? [
          { url: `${baseUrl}?action=get&mode=get`, init: { method: 'GET' } },
          { url: `${baseUrl}/count`, init: { method: 'GET' } },
          { url: `${baseUrl}/get`, init: { method: 'GET' } },
          { url: baseUrl, init: { method: 'GET' } }
        ]
      : [
          {
            url: baseUrl,
            init: {
              method: 'POST',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body: JSON.stringify({ action: 'hit' })
            }
          },
          { url: `${baseUrl}?action=hit&hit=1`, init: { method: 'GET' } },
          { url: `${baseUrl}/hit`, init: { method: 'GET' } },
          { url: baseUrl, init: { method: 'GET' } }
        ];

    for (let i = 0; i < attempts.length; i++) {
      const liveCount = await queryWorker(attempts[i].url, attempts[i].init);
      if (Number.isFinite(liveCount) && liveCount > 0) {
        const cleanCount = Math.floor(liveCount);
        dom.gateVisitorCount.textContent = cleanCount.toLocaleString('en-US');
        try {
          sessionStorage.setItem(seenKey, '1');
          localStorage.setItem(lastRealKey, String(cleanCount));
        } catch (_) {}
        return;
      }
    }

    if (cachedReal <= 0) {
      dom.gateVisitorCount.textContent = '—';
    }
  }

  // --------------------------------------------------------------------------
  // 6E. 3-Portal Rail & Liquid Glass Detail Card Renderer + Draggable CTA
  // --------------------------------------------------------------------------
  function renderPortalRailButtons() {
    if (!dom.portalIndexCol) return;
    const isEn = state.lang === 'en';
    dom.portalIndexCol.innerHTML = PORTALS_CATALOG.map((p, idx) => {
      const active = idx === state.activePortalIdx;
      return `
        <button
          type="button"
          data-portal-idx="${idx}"
          class="portal-idx-btn ${active ? 'is-active' : ''}"
          aria-pressed="${active ? 'true' : 'false'}"
        >
          <span class="font-mono-clean text-[10.5px] opacity-75 leading-none">${p.indexLabel}</span>
          <span class="text-xs sm:text-[13px] font-semibold truncate max-w-full py-0.5 leading-snug">
            ${isEn ? p.tabEn : p.tabTh}
          </span>
        </button>
      `;
    }).join('');

    if (dom.portalRailWrap) {
      dom.portalRailWrap.style.setProperty('--active-tab', String(state.activePortalIdx));
    }

    dom.portalIndexCol.querySelectorAll('[data-portal-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-portal-idx') || '0', 10);
        selectPortalTab(idx);
      });
    });
  }

  function wireDraggablePortalCta(ctaEl, portalObj) {
    if (!ctaEl || !portalObj) return;
    const orbEl = ctaEl.querySelector('.liquid-cta-orb');
    let dragging = false;
    let moved = false;
    let startX = 0;
    let maxTravel = 140;
    let curX = 0;

    const navigatePortal = () => {
      if (portalObj.external) {
        window.open(portalObj.url, '_blank', 'noopener,noreferrer');
      } else {
        const sep = portalObj.url.includes('?') ? '&' : '?';
        window.location.href = `${portalObj.url}${sep}lang=${encodeURIComponent(state.lang)}`;
      }
    };

    const setOrb = (px) => {
      curX = Math.max(0, Math.min(maxTravel, px));
      ctaEl.style.setProperty('--cta-x', `${curX.toFixed(1)}px`);
      ctaEl.style.setProperty('--cta-pct', String(Math.max(0.10, curX / Math.max(1, maxTravel))));
    };

    ctaEl.addEventListener('pointerdown', (e) => {
      dragging = true;
      moved = false;
      startX = e.clientX;
      maxTravel = Math.max(70, ctaEl.clientWidth - 52);
      ctaEl.classList.add('is-dragging');
      if (orbEl) orbEl.classList.remove('is-snapping');
      try {
        ctaEl.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    ctaEl.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) moved = true;
      setOrb(dx);
    });

    const finishDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      ctaEl.classList.remove('is-dragging');
      if (orbEl) orbEl.classList.add('is-snapping');
      try {
        ctaEl.releasePointerCapture(e.pointerId);
      } catch (_) {}

      const ratio = curX / Math.max(1, maxTravel);
      if (!moved || ratio >= 0.58) {
        setOrb(maxTravel);
        setTimeout(() => {
          navigatePortal();
          setTimeout(() => setOrb(0), 400);
        }, 120);
      } else {
        setOrb(0);
      }
    };

    ctaEl.addEventListener('pointerup', finishDrag);
    ctaEl.addEventListener('pointercancel', finishDrag);
    ctaEl.addEventListener('click', (e) => {
      e.preventDefault();
    });
  }

  function renderActivePortalCard() {
    if (!dom.liquidCardBody) return;
    const p = PORTALS_CATALOG[state.activePortalIdx] || PORTALS_CATALOG[0];
    const isEn = state.lang === 'en';
    const t = UI_TEXT[state.lang] || UI_TEXT.th;

    if (dom.liquidCard2026) {
      dom.liquidCard2026.style.setProperty('--portal-accent', p.accentColor);
    }
    if (diamondWorld) {
      diamondWorld.setPortalAccent(p);
    }

    const tagClass = isEn
      ? 'font-mono-clean text-[11px] font-semibold tracking-[0.14em] uppercase'
      : 'text-xs font-semibold tracking-[0.02em]';

    dom.liquidCardBody.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="${tagClass}" style="color:${p.accentColor};">
          ${isEn ? p.tagEn : p.tagTh}
        </span>
        <span class="font-mono-clean text-[11px] opacity-70" style="color:var(--lg-text-secondary);">
          ${p.indexLabel} / 03
        </span>
      </div>
      <h2 class="font-display text-lg sm:text-xl font-bold leading-snug m-0" style="color:var(--lg-text-primary);text-wrap:balance;">
        ${isEn ? p.titleEn : p.titleTh}
      </h2>
      <p class="text-[13px] sm:text-sm leading-relaxed m-0" style="color:var(--lg-text-secondary);">
        ${isEn ? p.descEn : p.descTh}
      </p>
      <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
        <a
          id="btnActivePortalCta"
          href="${p.url}"
          class="liquid-cta-primary"
          style="--cta-x:0px;--cta-pct:0.10;"
        >
          <span class="liquid-cta-wake" aria-hidden="true"></span>
          <span class="lg-lens liquid-cta-orb is-snapping" aria-hidden="true">${ICONS.arrowRight}</span>
          <span class="relative z-[2]">${isEn ? p.ctaEn : p.ctaTh}</span>
        </a>
        <span class="text-xs opacity-75 inline-flex items-center gap-1" style="color:var(--lg-text-secondary);">
          <span>${t.ctaHint}</span>
        </span>
      </div>
    `;

    const ctaBtn = document.getElementById('btnActivePortalCta');
    wireDraggablePortalCta(ctaBtn, p);
  }

  function selectPortalTab(idx) {
    const safeIdx = Math.max(0, Math.min(PORTALS_CATALOG.length - 1, idx | 0));
    state.activePortalIdx = safeIdx;
    renderPortalRailButtons();
    renderActivePortalCard();
  }

  // Credits, Engine Build Info & CC-BY-4.0 Attribution Modal
  function renderIpModalContent() {
    if (!dom.portalIpModal) return;
    const isEn = state.lang === 'en';
    const t = UI_TEXT[state.lang] || UI_TEXT.th;
    const backendLabel = engine ? engine.gpuBackendLabel : tierInfo.hasWebGPU ? 'WebGPU' : 'WebGL2';
    const tierLabel = (t.tierNames && t.tierNames[state.qualityTier]) || state.qualityTier;
    const badgeClass = isEn
      ? 'font-mono-clean text-[10.5px] tracking-[0.16em] uppercase text-sky-400'
      : 'text-xs font-semibold tracking-[0.02em] text-sky-400';

    dom.portalIpModal.innerHTML = `
      <div class="lg-card w-full max-w-lg rounded-[28px] p-6 space-y-4 text-left relative">
        <div class="flex items-center justify-between gap-2 border-b border-white/20 pb-3">
          <div>
            <div class="${badgeClass}">
              ${isEn ? `ORGAN CLOUD 2.0 • ${BUILD_TAG}` : `ออร์แกน คลาวด์ 2.0 • ${t.buildLabel}`}
            </div>
            <h3 class="font-display text-lg font-bold m-0 mt-0.5" style="color:var(--lg-text-primary);">
              ${isEn ? 'Credits, 3D Assets & Usage Terms' : 'เครดิต ข้อมูลลิขสิทธิ์ และข้อกำหนดการใช้งาน'}
            </h3>
          </div>
          <button id="btnCloseIpModal" type="button" class="lg-icon-btn w-8 h-8 rounded-full" aria-label="Close">
            ${ICONS.close}
          </button>
        </div>
        <div class="text-[13px] leading-relaxed space-y-2.5 max-h-[60vh] overflow-y-auto pr-1" style="color:var(--lg-text-secondary);">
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
            ${
              isEn
                ? 'NASA 3D Resources (TDRS, GOES-R, Landsat 8, Lunar Gateway Core), Esri World Imagery &amp; AWS Elevation Tiles (Mount Everest 27.9881°N 86.9250°E), Astronaut 3D model (CC-BY-4.0), and WebGPU TSL Procedural Shaders.'
                : 'คลังโมเดลอวกาศองค์การนาซา (ดาวเทียมสื่อสารและสถานีอวกาศ), แผนที่ดาวเทียมและความสูงภูมิประเทศยอดเขาเอเวอเรสต์, โมเดลนักบินอวกาศ 3 มิติ (สัญญาอนุญาตครีเอทีฟคอมมอนส์ 4.0) และระบบประมวลผลภาพ 3 มิติ'
            }
          </p>
          <p class="m-0">
            <strong style="color:var(--lg-text-primary);">${isEn ? 'Rendering Engine:' : 'ระบบประมวลผลกราฟิก:'}</strong>
            ${backendLabel} • ${tierLabel} • ${isEn ? BUILD_TAG : t.buildLabel}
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

  function applyLanguage(nextLang, persist = true) {
    state.lang = nextLang === 'en' ? 'en' : 'th';
    document.documentElement.setAttribute('lang', state.lang);
    const t = UI_TEXT[state.lang] || UI_TEXT.th;
    const isEn = state.lang === 'en';

    if (dom.btnLangTh && dom.btnLangEn) {
      dom.btnLangTh.className = isEn
        ? 'px-3.5 py-1 rounded-full text-xs font-semibold opacity-70 hover:opacity-100 transition'
        : 'px-3.5 py-1 rounded-full text-xs font-semibold bg-sky-500 text-white shadow-sm transition';
      dom.btnLangEn.className = isEn
        ? 'px-3.5 py-1 rounded-full text-xs font-semibold bg-sky-500 text-white shadow-sm transition'
        : 'px-3.5 py-1 rounded-full text-xs font-semibold opacity-70 hover:opacity-100 transition';
    }

    if (dom.themeLabelDark) dom.themeLabelDark.textContent = t.themeDark;
    if (dom.themeLabelLight) dom.themeLabelLight.textContent = t.themeLight;
    if (dom.btnThemeSwitch) dom.btnThemeSwitch.title = t.themeSwitchTitle;
    if (dom.gateSubtitle) dom.gateSubtitle.textContent = t.gateSubtitle;
    if (dom.btnCycleTierGate) dom.btnCycleTierGate.textContent = t.cycleTier;
    if (dom.gateAudioHint) dom.gateAudioHint.textContent = t.audioHint;
    if (dom.btnGateSkip) {
      dom.btnGateSkip.innerHTML = `<span class="inline-flex items-center gap-1"><span>${t.skipGate}</span>${ICONS.arrowRight}</span>`;
    }
    if (dom.gateBuildTag) dom.gateBuildTag.textContent = t.buildLabel;
    if (dom.skipIntroLabel) dom.skipIntroLabel.textContent = t.skip;
    if (dom.hudCcText) {
      dom.hudCcText.textContent = t.ccBtnShort;
    } else if (dom.btnToggleSubtitles) {
      dom.btnToggleSubtitles.textContent = t.ccBtnShort;
    }
    if (dom.btnReplayFlight) {
      dom.btnReplayFlight.innerHTML = `<span class="inline-flex items-center gap-1.5">${ICONS.replay}<span>${t.replayFlight}</span></span>`;
    }
    if (dom.btnOpenIpModal) {
      dom.btnOpenIpModal.innerHTML = `<span class="inline-flex items-center gap-1.5">${ICONS.info}<span>${t.creditsBtn}</span></span>`;
    }
    if (dom.portalFooterShort) dom.portalFooterShort.textContent = t.footerShort;
    if (dom.creditSup) dom.creditSup.textContent = t.creditSup;
    if (dom.gpuPerfHudTitle) dom.gpuPerfHudTitle.textContent = t.perfHudTitle;
    if (dom.btnPortalThemeQuick) {
      const isDark = state.theme === 'dark';
      dom.btnPortalThemeQuick.innerHTML = `<span class="inline-flex items-center gap-1.5">${
        isDark ? ICONS.sun : ICONS.moon
      }<span>${isDark ? t.modeLight : t.modeDark}</span></span>`;
    }

    if (t.tooltips) {
      if (dom.btnGateQuickPlay) dom.btnGateQuickPlay.title = t.tooltips.quickPlay;
      if (dom.btnGateSparkleCC) dom.btnGateSparkleCC.title = t.tooltips.sparkleCc;
      if (dom.btnGateAudioWave) dom.btnGateAudioWave.title = t.tooltips.audioWave;
      if (dom.fpsReadout) dom.fpsReadout.title = t.tooltips.fps;
      if (dom.btnToggleAudio) dom.btnToggleAudio.title = t.tooltips.audio;
      if (dom.btnToggleSubtitles) dom.btnToggleSubtitles.title = t.tooltips.subtitles;
      if (dom.btnToggleQuality) dom.btnToggleQuality.title = t.tooltips.quality;
      if (dom.btnToggleFullscreen) dom.btnToggleFullscreen.title = t.tooltips.fullscreen;
      if (dom.btnReplayCinema) dom.btnReplayCinema.title = t.tooltips.replay;
    }

    if (dom.gateQualityLabels && dom.gateQualityLabels.length) {
      for (let i = 0; i < dom.gateQualityLabels.length; i++) {
        const btn = dom.gateQualityLabels[i];
        const stepKey = btn.getAttribute('data-quality-step');
        if (stepKey && t.tierNames[stepKey]) {
          btn.textContent = t.tierNames[stepKey];
        }
      }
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
    } else {
      if (dom.goTrackMainText) dom.goTrackMainText.textContent = t.initMain;
      if (dom.goTrackSubText) dom.goTrackSubText.textContent = t.initSub;
      if (dom.gateOrbSub) dom.gateOrbSub.textContent = t.loadingOrbSub;
    }

    if (state.phase === 'portals') {
      if (dom.lensReadout) dom.lensReadout.textContent = t.hud.portalsLens;
      if (dom.altReadout) dom.altReadout.textContent = t.hud.sanctuaryAlt;
    }

    if (persist) {
      try {
        localStorage.setItem('rjcloud_lang_v2', state.lang);
      } catch (_) {}
    }

    syncQualityUI();
    syncAudioAndCcUI();
    renderPortalRailButtons();
    renderActivePortalCard();
    if (audio && state.phase === 'pearl_gate') {
      audio.prewarmPrologueVoice();
      audio.prewarmWelcomeVoice();
    }
  }

  // Apply initial Theme & Language immediately on Pearl Gate before modules finish loading
  applyTheme(state.theme, false);
  applyLanguage(state.lang, false);
  setBootProgress(8, 'statusModules');
  hydrateVisitorCounter();

  // --------------------------------------------------------------------------
  // 6F. Load All 7 Engine & World Modules Dynamically (Exact Per-File Errors)
  // --------------------------------------------------------------------------
  let rendererMod;
  let cameraMod;
  let everestMod;
  let spaceMod;
  let droneMod;
  let diamondMod;
  let audioMod;

  try {
    [rendererMod, cameraMod, everestMod, spaceMod, droneMod, diamondMod, audioMod] =
      await Promise.all([
        importEngineModule('./engine/renderer.js'),
        importEngineModule('./engine/cameraDirector.js'),
        importEngineModule('./world/everestWorld.js'),
        importEngineModule('./world/spaceDataCenter.js'),
        importEngineModule('./world/droneAero.js'),
        importEngineModule('./world/diamondPortal.js'),
        importEngineModule('./audio/keynoteAudio.js')
      ]);
  } catch (modErr) {
    const msg = (modErr && modErr.message) || String(modErr);
    if (typeof window.__COERJ_REPORT_BOOT_ERR === 'function') {
      window.__COERJ_REPORT_BOOT_ERR(`[${BUILD_TAG} | import:modules] ${msg}`);
    }
    return;
  }

  const {
    createWebGPUUltraEngine,
    detectDevicePerformanceTier,
    showEngineErrorBoundary,
    GOLDEN_PROLOGUE_SUN_DIR
  } = rendererMod;
  const {
    createCameraDirector,
    IMPACT_PROGRESS_P,
    ORBITAL_TAKEOFF_DURATION,
    PAPER_PROLOGUE_DURATION,
    clamp01,
    smoother01
  } = cameraMod;
  const { createEverestWorld } = everestMod;
  const { createSpaceDataCenter } = spaceMod;
  const { createAeroDrone } = droneMod;
  const { createDiamondAndPortalWorld } = diamondMod;
  const { createKeynoteAudioEngine } = audioMod;

  setBootProgress(24, 'statusInit');

  // --------------------------------------------------------------------------
  // 6G. Detect Hardware Performance Tier & Initialize WebGPU Ultra Engine
  // --------------------------------------------------------------------------
  try {
    tierInfo = await detectDevicePerformanceTier();
    state.deviceTierInfo = tierInfo;
    state.qualityTier = tierInfo.tier || 'high';
    state.ultra = state.qualityTier === 'ultra';
    syncQualityUI();

    engine = await createWebGPUUltraEngine({
      hostEl: dom.stageHost,
      state,
      onDeviceLost: (lossInfo) => {
        showEngineErrorBoundary(
          state.lang === 'en' ? 'WebGPU Device Interrupted' : 'การเชื่อมต่อการ์ดจอ 3 มิติถูกตัดชั่วคราว',
          state.lang === 'en'
            ? 'Please reload to restore the 3D experience or proceed directly to the main website.'
            : 'กรุณากดโหลดหน้าใหม่เพื่อรีสตาร์ตฉาก 3 มิติ หรือเข้าสู่หน้าเว็บไซต์หลักได้ทันทีค่ะ',
          state.lang,
          (lossInfo && lossInfo.message) || 'GPU device lost'
        );
      }
    });
    syncQualityUI();
  } catch (initErr) {
    const msg = (initErr && initErr.message) || String(initErr);
    if (typeof window.__COERJ_REPORT_BOOT_ERR === 'function') {
      window.__COERJ_REPORT_BOOT_ERR(`[${BUILD_TAG} | boot] ${msg}`);
    } else if (typeof showEngineErrorBoundary === 'function') {
      showEngineErrorBoundary('WebGPU Boot Error', msg, state.lang, msg);
    }
    return;
  }

  setBootProgress(46, 'statusAssets');

  // Wait briefly for web fonts (Anuphan / Montserrat) before creating 3D canvas titles
  // so 3D layer headings render with crisp typography instead of system fallback fonts
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready.catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 850))
    ]);
  }

  // --------------------------------------------------------------------------
  // 6H. Construct All 3D Worlds, Camera Director & 5-Layer Keynote Audio
  // --------------------------------------------------------------------------
  try {
    audio = createKeynoteAudioEngine({
      state,
      onStateChange: () => syncAudioAndCcUI()
    });

    cameraDirector = createCameraDirector({
      camera: engine.camera,
      dummyLookObj: engine.dummyLookObj,
      getViewportAspect: engine.getViewportAspect,
      getResponsiveFov: engine.getResponsiveFov,
      state
    });

    aeroDrone = createAeroDrone({ scene: engine.scene, state });
    const glowTex = aeroDrone.glowTex;

    everestWorld = createEverestWorld({
      scene: engine.scene,
      glowTex,
      state
    });

    spaceWorld = createSpaceDataCenter({
      scene: engine.scene,
      camera: engine.camera,
      renderer: engine.renderer,
      glowTex,
      state
    });

    diamondWorld = createDiamondAndPortalWorld({
      scene: engine.scene,
      glowTex,
      state
    });

    everestWorld.syncResponsiveScale(engine.getViewportAspect());
    diamondWorld.syncResponsiveScale(engine.getViewportAspect());
    diamondWorld.setPortalAccent(PORTALS_CATALOG[state.activePortalIdx]);
  } catch (worldErr) {
    const msg = (worldErr && worldErr.message) || String(worldErr);
    if (typeof window.__COERJ_REPORT_BOOT_ERR === 'function') {
      window.__COERJ_REPORT_BOOT_ERR(`[${BUILD_TAG} | boot] ${msg}`);
    }
    return;
  }

  setBootProgress(72, 'statusCompile');

  // Prewarm voice narration tracks asynchronously in parallel
  if (audio) {
    audio.prewarmPrologueVoice();
    audio.prewarmWelcomeVoice();
  }

  // --------------------------------------------------------------------------
  // 6I. TRUE PROGRESSIVE BOOT GATE (FAST WAVE-1 UNLOCK + BACKGROUND STREAMING)
  //     Waits only for Wave-1 (Everest DEM + Ground Station) up to 2.6s so mobile
  //     4G unlocks GO swiftly, while Wave-2 & Wave-3 orbital GLBs + 8K Earth
  //     continue streaming seamlessly in the background!
  // --------------------------------------------------------------------------
  const spaceWave1Promise =
    typeof spaceWorld.waitForWave1Ready === 'function'
      ? spaceWorld.waitForWave1Ready()
      : typeof spaceWorld.waitForGroundReady === 'function'
        ? spaceWorld.waitForGroundReady()
        : spaceWorld.waitForReady();

  await Promise.race([
    Promise.allSettled([everestWorld.waitForReady(), spaceWave1Promise]),
    new Promise((resolve) => setTimeout(resolve, 2600))
  ]);

  // Kick off background orbital waves if exposed by progressive spaceDataCenter
  if (typeof spaceWorld.startBackgroundWaves === 'function') {
    try {
      spaceWorld.startBackgroundWaves();
    } catch (_) {}
  }

  setBootProgress(88, 'statusCompile');

  // Pre-compile WebGPU/Metal pipelines upfront (including PostProcessing rgba16float
  // HDR targets for OISL beams, Solar Coverglass, Astronaut & 8K Earth) while behind
  // Pearl Gate, then synchronously render the clean Everest idle frame!
  const initIdlePose = cameraDirector.updateIdleFrame(0.0);
  try {
    if (typeof spaceWorld.setWarmupVisible === 'function') spaceWorld.setWarmupVisible(true);
    if (typeof aeroDrone.setWarmupVisible === 'function') aeroDrone.setWarmupVisible(true);
    if (typeof diamondWorld.setWarmupVisible === 'function') diamondWorld.setWarmupVisible(true);
    await engine.precompileSceneAsync(engine.scene, engine.camera);
  } catch (_) {
  } finally {
    if (typeof spaceWorld.setWarmupVisible === 'function') spaceWorld.setWarmupVisible(false);
    if (typeof aeroDrone.setWarmupVisible === 'function') aeroDrone.setWarmupVisible(false);
    if (typeof diamondWorld.setWarmupVisible === 'function') diamondWorld.setWarmupVisible(false);
    spaceWorld.updateIdle({ dt: 0.016, t: 0.0, cameraPos: initIdlePose.camPos, chargeProgress: 0.0 });
    everestWorld.updateOrbitalReveal({ t: 0.0, cameraPos: initIdlePose.camPos, reveal01: 1.0 });
    diamondWorld.updateIdle();
    aeroDrone.updateIdlePose({
      dt: 0.016,
      t: 0.0,
      idlePose: initIdlePose,
      chargeProgress: 0.0,
      camPos: initIdlePose.camPos
    });
    engine.updateActLighting({ dronePos: initIdlePose.dronePos });
    engine.renderFrame({ warmGrade: 1.0, timeSec: 0.0 });
  }

  // Mark Engine Ready! Unlock Universal "GO" Orb
  state.engineReady = true;
  setBootProgress(100, 'statusReady');
  if (dom.btnGoOrb) dom.btnGoOrb.disabled = false;
  if (dom.goHeroTrack) dom.goHeroTrack.style.setProperty('--slide-pct', '0.08');
  applyLanguage(state.lang, false);

  // --------------------------------------------------------------------------
  // 6J. Cinema Phase Transitions (Prologue -> Takeoff -> Descent -> Portals)
  // --------------------------------------------------------------------------
  function hideOverlaysForPhase() {
    if (dom.whiteoutOverlay) dom.whiteoutOverlay.style.opacity = '0';
    if (dom.cutFlashOverlay) dom.cutFlashOverlay.style.opacity = '0';
    if (dom.sceneFadeVeil) dom.sceneFadeVeil.style.opacity = '0';
    if (dom.dayScrim) dom.dayScrim.style.opacity = '0';
  }

  function enterPaperPrologue(fromGesture = true) {
    if (!state.engineReady) return;
    screenWakeLock.acquire();

    state.phase = 'paper_prologue';
    state.prologueElapsed = 0.0;
    state.prologueNarrationDoneAt = -1;
    state.takeoffElapsed = 0.0;
    state.orbitalNarrationStarted = false;
    state.takeoffHandoffDone = false;
    state.progress = 0.0;
    state.midProgress = 0.0;
    state.targetProgress = 0.0;
    state.autoFly = true;

    document.body.classList.remove('portals-active');
    document.body.classList.add('cinema-letterbox');
    document.body.classList.remove('imax-open');

    if (dom.pearlGate) dom.pearlGate.classList.add('hidden-gate');
    if (dom.cinemaHud) dom.cinemaHud.classList.add('active');
    if (dom.btnSkipIntro) dom.btnSkipIntro.classList.remove('hidden');
    if (dom.portalsOverlay) {
      dom.portalsOverlay.classList.remove('interactive');
      dom.portalsOverlay.setAttribute('aria-hidden', 'true');
    }

    hideOverlaysForPhase();
    diamondWorld.updateIdle();
    spaceWorld.updateCinema();
    aeroDrone.resetTrail();
    wakeCinemaHud();

    const tUi = UI_TEXT[state.lang] || UI_TEXT.th;
    if (dom.lensReadout) dom.lensReadout.textContent = tUi.hud.prologueLens;
    if (dom.altReadout) dom.altReadout.textContent = tUi.hud.prologueAlt;

    if (audio) {
      if (fromGesture) audio.unlockAllAudioOnGesture();
      if (state.audioOn) {
        audio.playImaxGoDropSfx();
        audio.playPrologueNarration({
          fromGesture,
          onEnded: () => {
            if (state.phase === 'paper_prologue' && state.prologueNarrationDoneAt < 0) {
              state.prologueNarrationDoneAt = state.prologueElapsed;
            }
          }
        });
      }
    }
  }

  function transitionToOrbitalTakeoff() {
    if (state.phase === 'orbital_takeoff') return;
    state.phase = 'orbital_takeoff';
    state.takeoffElapsed = 0.0;
    state.orbitalNarrationStarted = false;
    state.takeoffHandoffDone = false;

    if (dom.openingCreditOverlay) dom.openingCreditOverlay.classList.remove('show');
    cameraDirector.captureTakeoffStart(null, true);
    diamondWorld.updateIdle();

    if (audio && state.audioOn) {
      audio.crossfadePrologueToOrbitalLaunch();
    }
  }

  function transitionToCinemaDescent(nowSec) {
    if (state.phase === 'cinema_descent') return;
    state.phase = 'cinema_descent';
    document.body.classList.add('imax-open');

    const initLook = cameraDirector.snapToCinemaStart(nowSec);
    aeroDrone.handoffToCinema(initLook);
    spaceWorld.updateCinema();
    if (dom.whiteoutOverlay) dom.whiteoutOverlay.style.opacity = '0';

    if (audio && state.audioOn) {
      audio.startEverestKeynoteBgm();
    }
  }

  function enterPortalsImmediate(fromSkip = false) {
    const alreadyPortals = state.phase === 'portals';
    state.phase = 'portals';
    state.autoFly = false;
    screenWakeLock.acquire();

    document.body.classList.add('portals-active');
    document.body.classList.remove('cinema-letterbox');
    document.body.classList.remove('imax-open');

    if (dom.pearlGate) dom.pearlGate.classList.add('hidden-gate');
    if (dom.cinemaHud) {
      dom.cinemaHud.classList.add('active');
      dom.cinemaHud.classList.remove('hud-idle');
      clearTimeout(hudIdleTimer);
    }
    if (dom.btnSkipIntro) dom.btnSkipIntro.classList.add('hidden');
    if (dom.openingCreditOverlay) dom.openingCreditOverlay.classList.remove('show');

    hideOverlaysForPhase();

    if (fromSkip) {
      cameraDirector.snapToPortals();
      spaceWorld.updateCinema();
      aeroDrone.updateCinemaPose({
        dt: 0.016,
        t: 0.0,
        p: 1.0,
        activeShot: 'diamond',
        showFlyingDrone: false,
        droneVisibleFactor: 0.0,
        droneWorldPos: cameraDirector.currentLookPos,
        droneLookTarget: cameraDirector.currentLookPos,
        droneScaleTarget: 0.0,
        camPos: cameraDirector.currentCamPos,
        scrollVel: 0.0
      });
      if (audio) {
        audio.stopPrologueWindAudio(0.25);
        audio.stopDroneRotorSfx();
        audio.setVacuumSilenceFactor(0.0);
        if (state.audioOn) {
          audio.unlockAllAudioOnGesture();
          audio.resumeMasterCinemaBgm();
        }
      }
    }

    if (dom.portalsOverlay) {
      dom.portalsOverlay.classList.add('interactive');
      dom.portalsOverlay.setAttribute('aria-hidden', 'false');
    }

    const t = UI_TEXT[state.lang] || UI_TEXT.th;
    if (dom.lensReadout) dom.lensReadout.textContent = t.hud.portalsLens;
    if (dom.altReadout) dom.altReadout.textContent = t.hud.sanctuaryAlt;

    if (!alreadyPortals || !dom.liquidCardBody || !dom.liquidCardBody.innerHTML.trim()) {
      renderPortalRailButtons();
      renderActivePortalCard();
    }
  }

  function replayFullExperience() {
    if (audio) {
      audio.stopAllAudio(false);
      state.audioOn = true;
      syncAudioAndCcUI();
    }
    enterPaperPrologue(true);
  }

  // --------------------------------------------------------------------------
  // 6K. Interactive Liquid Glass UI Bindings (GO Orb, Quality Slider, Theme, Rail)
  // --------------------------------------------------------------------------

  // 1. Language Toggle Buttons
  if (dom.btnLangTh) dom.btnLangTh.addEventListener('click', () => applyLanguage('th', true));
  if (dom.btnLangEn) dom.btnLangEn.addEventListener('click', () => applyLanguage('en', true));

  // 2. Draggable / Tappable Sun-Moon Theme Switch
  if (dom.btnThemeSwitch) {
    let tDragging = false;
    let tMoved = false;
    let tStartX = 0;
    let tStartPos = 0;
    let tCurX = 0;
    const THEME_MAX = 56;

    dom.btnThemeSwitch.addEventListener('pointerdown', (e) => {
      tDragging = true;
      tMoved = false;
      tStartX = e.clientX;
      tStartPos = state.theme === 'dark' ? THEME_MAX : 0;
      tCurX = tStartPos;
      dom.btnThemeSwitch.classList.add('is-dragging');
      try {
        dom.btnThemeSwitch.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    dom.btnThemeSwitch.addEventListener('pointermove', (e) => {
      if (!tDragging) return;
      const dx = e.clientX - tStartX;
      if (Math.abs(dx) > 4) tMoved = true;
      tCurX = Math.max(0, Math.min(THEME_MAX, tStartPos + dx));
      dom.btnThemeSwitch.style.setProperty('--theme-x', `${tCurX.toFixed(1)}px`);
    });

    const finishTheme = (e) => {
      if (!tDragging) return;
      tDragging = false;
      dom.btnThemeSwitch.classList.remove('is-dragging');
      try {
        dom.btnThemeSwitch.releasePointerCapture(e.pointerId);
      } catch (_) {}
      const next = tMoved
        ? tCurX >= THEME_MAX * 0.5
          ? 'dark'
          : 'light'
        : state.theme === 'dark'
          ? 'light'
          : 'dark';
      applyTheme(next, true);
    };

    dom.btnThemeSwitch.addEventListener('pointerup', finishTheme);
    dom.btnThemeSwitch.addEventListener('pointercancel', finishTheme);
  }

  // 3. Hero Refractive "SLIDE / TAP TO GO" Optical Orb Slider
  if (dom.goHeroTrack && dom.btnGoOrb) {
    let goDragging = false;
    let goMoved = false;
    let goStartX = 0;
    let goMax = 240;
    let goCurX = 0;

    const setGoKnob = (px) => {
      goCurX = Math.max(0, Math.min(goMax, px));
      dom.btnGoOrb.style.setProperty('--knob-x', `${goCurX.toFixed(1)}px`);
      dom.goHeroTrack.style.setProperty('--slide-pct', String(Math.max(0.08, goCurX / Math.max(1, goMax))));
    };

    const launchWithSnap = () => {
      setGoKnob(goMax);
      setTimeout(() => {
        enterPaperPrologue(true);
        setTimeout(() => setGoKnob(0), 650);
      }, 110);
    };

    const onGoDown = (e) => {
      if (!state.engineReady || state.phase !== 'pearl_gate') return;
      goDragging = true;
      goMoved = false;
      goStartX = e.clientX;
      goMax = Math.max(120, dom.goHeroTrack.clientWidth - 84);
      dom.btnGoOrb.classList.add('is-dragging');
      dom.btnGoOrb.classList.remove('is-snapping');
      try {
        dom.goHeroTrack.setPointerCapture(e.pointerId);
      } catch (_) {}
    };

    const onGoMove = (e) => {
      if (!goDragging) return;
      const dx = e.clientX - goStartX;
      if (Math.abs(dx) > 6) goMoved = true;
      setGoKnob(dx);
    };

    const onGoUp = (e) => {
      if (!goDragging) return;
      goDragging = false;
      dom.btnGoOrb.classList.remove('is-dragging');
      dom.btnGoOrb.classList.add('is-snapping');
      try {
        dom.goHeroTrack.releasePointerCapture(e.pointerId);
      } catch (_) {}

      const ratio = goCurX / Math.max(1, goMax);
      if (!goMoved || ratio >= 0.48) {
        launchWithSnap();
      } else {
        setGoKnob(0);
      }
    };

    dom.goHeroTrack.addEventListener('pointerdown', onGoDown);
    dom.goHeroTrack.addEventListener('pointermove', onGoMove);
    dom.goHeroTrack.addEventListener('pointerup', onGoUp);
    dom.goHeroTrack.addEventListener('pointercancel', onGoUp);
  }

  if (dom.btnGateQuickPlay) {
    dom.btnGateQuickPlay.addEventListener('click', () => {
      if (state.engineReady) enterPaperPrologue(true);
    });
  }

  // 4. Tactile 3-Stop Locked Quality Slider (ECO | HIGH | ULTRA)
  if (dom.gateQualitySlider) {
    let qDragging = false;
    let qPreviewTier = state.qualityTier;

    const pickTierFromClientX = (clientX) => {
      const rect = dom.gateQualitySlider.getBoundingClientRect();
      const frac = clamp01((clientX - rect.left) / Math.max(1, rect.width));
      return frac < 0.333 ? 'eco' : frac < 0.667 ? 'high' : 'ultra';
    };

    dom.gateQualitySlider.addEventListener('pointerdown', (e) => {
      qDragging = true;
      dom.gateQualitySlider.classList.add('is-dragging');
      qPreviewTier = pickTierFromClientX(e.clientX);
      syncQualityUI(qPreviewTier);
      try {
        dom.gateQualitySlider.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    dom.gateQualitySlider.addEventListener('pointermove', (e) => {
      if (!qDragging) return;
      const next = pickTierFromClientX(e.clientX);
      if (next !== qPreviewTier) {
        qPreviewTier = next;
        syncQualityUI(qPreviewTier);
      }
    });

    const finishQualityDrag = (e) => {
      if (!qDragging) return;
      qDragging = false;
      dom.gateQualitySlider.classList.remove('is-dragging');
      try {
        dom.gateQualitySlider.releasePointerCapture(e.pointerId);
      } catch (_) {}
      commitQualityTierSmooth(qPreviewTier, false);
      const t = UI_TEXT[state.lang] || UI_TEXT.th;
      showToast(`${t.qualityToastPrefix} ${t.tierNames[qPreviewTier]}`);
    };

    dom.gateQualitySlider.addEventListener('pointerup', finishQualityDrag);
    dom.gateQualitySlider.addEventListener('pointercancel', finishQualityDrag);

    dom.gateQualitySlider.addEventListener('keydown', (e) => {
      const order = ['eco', 'high', 'ultra'];
      const curIdx = Math.max(0, order.indexOf(state.qualityTier));
      if (e.key === 'ArrowLeft' && curIdx > 0) {
        e.preventDefault();
        commitQualityTierSmooth(order[curIdx - 1], false);
      } else if (e.key === 'ArrowRight' && curIdx < 2) {
        e.preventDefault();
        commitQualityTierSmooth(order[curIdx + 1], false);
      }
    });
  }

  dom.gateQualityLabels.forEach((btn) => {
    btn.addEventListener('click', () => {
      const stepKey = btn.getAttribute('data-quality-step');
      if (!stepKey) return;
      commitQualityTierSmooth(stepKey, false);
      const t = UI_TEXT[state.lang] || UI_TEXT.th;
      showToast(`${t.qualityToastPrefix} ${t.tierNames[stepKey]}`);
    });
  });

  if (dom.btnCycleTierGate) {
    dom.btnCycleTierGate.addEventListener('click', () => {
      const next =
        state.qualityTier === 'ultra' ? 'high' : state.qualityTier === 'high' ? 'eco' : 'ultra';
      commitQualityTierSmooth(next, false);
      const t = UI_TEXT[state.lang] || UI_TEXT.th;
      showToast(`${t.qualityToastPrefix} ${t.tierNames[next]}`);
    });
  }

  if (dom.btnToggleQuality) {
    dom.btnToggleQuality.addEventListener('click', () => {
      wakeCinemaHud();
      const next =
        state.qualityTier === 'ultra' ? 'high' : state.qualityTier === 'high' ? 'eco' : 'ultra';
      commitQualityTierSmooth(next, true);
      const t = UI_TEXT[state.lang] || UI_TEXT.th;
      showToast(`${t.qualityToastPrefix} ${t.tierNames[next]}`);
    });
  }

  // 5. Audio Mute & Subtitles Toggles (Gate + In-Cinema HUD)
  function toggleAudioMute() {
    wakeCinemaHud();
    const t = UI_TEXT[state.lang] || UI_TEXT.th;
    if (state.audioOn) {
      if (audio) audio.stopAllAudio(false);
      state.audioOn = false;
      showToast(t.audioMutedToast);
    } else {
      state.audioOn = true;
      if (audio) {
        audio.unlockAllAudioOnGesture();
        if (state.phase !== 'pearl_gate') {
          audio.resumeMasterCinemaBgm();
        }
      }
      showToast(t.audioOnToast);
    }
    syncAudioAndCcUI();
  }

  function toggleSubtitles() {
    wakeCinemaHud();
    const t = UI_TEXT[state.lang] || UI_TEXT.th;
    state.subtitlesOn = !state.subtitlesOn;
    syncAudioAndCcUI();
    showToast(state.subtitlesOn ? t.subOnToast : t.subOffToast);
  }

  if (dom.btnGateAudioWave) dom.btnGateAudioWave.addEventListener('click', toggleAudioMute);
  if (dom.btnToggleAudio) dom.btnToggleAudio.addEventListener('click', toggleAudioMute);
  if (dom.btnGateSparkleCC) dom.btnGateSparkleCC.addEventListener('click', toggleSubtitles);
  if (dom.btnToggleSubtitles) dom.btnToggleSubtitles.addEventListener('click', toggleSubtitles);

  // 6. Skip, Replay, Fullscreen, Perf HUD & Credits Modal Buttons
  if (dom.btnGateSkip) {
    dom.btnGateSkip.addEventListener('click', () => enterPortalsImmediate(true));
  }
  if (dom.btnSkipIntro) {
    dom.btnSkipIntro.addEventListener('click', () => enterPortalsImmediate(true));
  }
  if (dom.btnReplayCinema) dom.btnReplayCinema.addEventListener('click', replayFullExperience);
  if (dom.btnReplayFlight) dom.btnReplayFlight.addEventListener('click', replayFullExperience);

  if (dom.btnPortalThemeQuick) {
    dom.btnPortalThemeQuick.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark', true);
    });
  }

  if (dom.btnOpenIpModal) {
    dom.btnOpenIpModal.addEventListener('click', () => {
      renderIpModalContent();
      if (dom.portalIpModal) dom.portalIpModal.classList.remove('hidden');
    });
  }
  if (dom.portalIpModal) {
    dom.portalIpModal.addEventListener('click', (e) => {
      if (e.target === dom.portalIpModal) dom.portalIpModal.classList.add('hidden');
    });
  }

  function toggleFullscreen() {
    wakeCinemaHud();
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    } catch (_) {}
  }
  if (dom.btnToggleFullscreen) dom.btnToggleFullscreen.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', syncFullscreenIcon);

  function togglePerfHud() {
    state.perfHudOpen = !state.perfHudOpen;
    if (dom.gpuPerfHud) dom.gpuPerfHud.classList.toggle('hidden', !state.perfHudOpen);
    wakeCinemaHud();
  }
  if (dom.fpsReadout) dom.fpsReadout.addEventListener('click', togglePerfHud);
  if (dom.btnClosePerfHud) dom.btnClosePerfHud.addEventListener('click', togglePerfHud);

  // 7. Gliding Drag Gesture on 3-Tab Portal Rail
  if (dom.portalRailWrap) {
    let rDragging = false;
    let rStartX = 0;
    let rSlotW = 120;

    dom.portalRailWrap.addEventListener('pointerdown', (e) => {
      rDragging = true;
      rStartX = e.clientX;
      rSlotW = Math.max(60, (dom.portalRailWrap.clientWidth - 8) / 3);
      dom.portalRailWrap.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!rDragging) return;
      const dx = Math.max(-rSlotW * 2, Math.min(rSlotW * 2, e.clientX - rStartX));
      dom.portalRailWrap.style.setProperty('--rail-drag-x', `${dx.toFixed(1)}px`);
    });

    const endRailDrag = (e) => {
      if (!rDragging) return;
      rDragging = false;
      dom.portalRailWrap.classList.remove('is-dragging');
      dom.portalRailWrap.style.setProperty('--rail-drag-x', '0px');
      const dx = e.clientX - rStartX;
      if (Math.abs(dx) > rSlotW * 0.35) {
        const shift = dx > 0 ? 1 : -1;
        selectPortalTab(state.activePortalIdx + shift);
      }
    };
    window.addEventListener('pointerup', endRailDrag);
    window.addEventListener('pointercancel', endRailDrag);
  }

  // 8. Mouse Parallax, Auto-Hide HUD Wake & Liquid-Glass Glare Tracking
  const glareCards = Array.from(document.querySelectorAll('.lg-card'));
  window.addEventListener(
    'pointermove',
    (e) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      state.mouseX = (e.clientX / w - 0.5) * 2.0;
      state.mouseY = (e.clientY / h - 0.5) * 2.0;
      wakeCinemaHud();

      for (let i = 0; i < glareCards.length; i++) {
        const card = glareCards[i];
        const rect = card.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;
        const mx = (((e.clientX - rect.left) / rect.width) * 100).toFixed(1);
        const my = (((e.clientY - rect.top) / rect.height) * 100).toFixed(1);
        card.style.setProperty('--mx', `${mx}%`);
        card.style.setProperty('--my', `${my}%`);
      }
    },
    { passive: true }
  );

  window.addEventListener('touchstart', wakeCinemaHud, { passive: true });

  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    wakeCinemaHud();
    const key = (e.key || '').toLowerCase();
    if (key === 'm') {
      toggleAudioMute();
    } else if (key === 'f') {
      toggleFullscreen();
    } else if (key === 'p') {
      togglePerfHud();
    } else if (key === 'escape') {
      if (dom.portalIpModal && !dom.portalIpModal.classList.contains('hidden')) {
        dom.portalIpModal.classList.add('hidden');
      }
    } else if (state.phase === 'portals') {
      if (e.key === 'ArrowLeft') selectPortalTab(state.activePortalIdx - 1);
      else if (e.key === 'ArrowRight') selectPortalTab(state.activePortalIdx + 1);
    }
  });

  // Honor early Skip click captured on GO screen before engine finished booting
  if (window.__COERJ_PENDING_SKIP) {
    window.__COERJ_PENDING_SKIP = false;
    enterPortalsImmediate(true);
  }

  // --------------------------------------------------------------------------
  // 6L. Synchronized Bilingual Cinema Subtitles & Live GPU Telemetry HUD
  // --------------------------------------------------------------------------
  let lastSubText = '';
  let lastSubVisible = false;

  function updateCinemaSubtitles() {
    if (!dom.cinemaSubtitleBar) return;
    if (!state.subtitlesOn || state.phase === 'pearl_gate' || !audio) {
      if (lastSubVisible) {
        lastSubVisible = false;
        dom.cinemaSubtitleBar.classList.remove('visible');
      }
      return;
    }

    const nar = audio.getNarrationState();
    if (!nar || !nar.active || !nar.duration || nar.phase === 'idle') {
      if (lastSubVisible) {
        lastSubVisible = false;
        dom.cinemaSubtitleBar.classList.remove('visible');
      }
      return;
    }

    const frac = clamp01(nar.currentTime / Math.max(0.01, nar.duration));
    const phaseBank = SUBTITLE_CUES[nar.phase];
    const cueList = phaseBank ? phaseBank[nar.lang] || phaseBank.th : null;
    if (!Array.isArray(cueList)) return;

    let activeText = '';
    for (let i = 0; i < cueList.length; i++) {
      const c = cueList[i];
      if (frac >= c.f0 && frac <= c.f1 + 0.005) {
        activeText = c.text;
        break;
      }
    }

    if (activeText) {
      if (activeText !== lastSubText) {
        lastSubText = activeText;
        dom.cinemaSubtitleBar.textContent = activeText;
      }
      if (!lastSubVisible) {
        lastSubVisible = true;
        dom.cinemaSubtitleBar.classList.add('visible');
      }
    } else if (lastSubVisible) {
      lastSubVisible = false;
      dom.cinemaSubtitleBar.classList.remove('visible');
    }
  }

  let lastHudUpdateMs = 0;
  function updatePerfTelemetryUI(nowMs) {
    if (!engine || nowMs - lastHudUpdateMs < 350) return;
    lastHudUpdateMs = nowMs;

    const stats = engine.getPerfStats();
    const caps = engine.getDeviceCapabilities();
    if (dom.fpsReadout) {
      // Preserve minimal SVG telemetry button in Cinema Minimal index.html (avoid overwriting icon)
      if (dom.fpsReadout.querySelector('svg')) {
        const baseTip =
          (UI_TEXT[state.lang] && UI_TEXT[state.lang].tooltips && UI_TEXT[state.lang].tooltips.fps) ||
          'Perf HUD (P)';
        dom.fpsReadout.title = `${stats.fps} FPS • ${baseTip}`;
      } else {
        dom.fpsReadout.textContent = `${stats.fps} FPS`;
      }
    }

    if (state.perfHudOpen && dom.gpuPerfHudBody) {
      const t = UI_TEXT[state.lang] || UI_TEXT.th;
      const tierLabel = (t.tierNames && t.tierNames[state.qualityTier]) || state.qualityTier;
      const isEn = state.lang === 'en';
      const hdrLabel = caps.colorSpaceLabel || (caps.hdrActive ? 'HDR16F' : 'sRGB SDR');
      const hzVal = stats.refreshHz || caps.refreshHz || 60;
      const drsPct = Math.round((stats.drsScale || caps.drsScale || 1.0) * 100);
      const casPct = Math.round((stats.casStrength || caps.casStrength || 0.0) * 100);
      const bloomOn = Boolean(caps.bloomActive);
      const msaaOn = Boolean(caps.msaaActive);
      const thermLabel = stats.thermalState || 'COOL';
      const thermTh =
        thermLabel === 'COOL' ? 'ปกติ' : thermLabel === 'ADAPTIVE' ? 'ปรับสมดุล' : 'โหมดกันร้อน';

      const ktx2On = Boolean(spaceWorld && typeof spaceWorld.isKtx2Ready === 'function' && spaceWorld.isKtx2Ready());
      const prog =
        spaceWorld && typeof spaceWorld.getHydrationProgress === 'function'
          ? spaceWorld.getHydrationProgress()
          : { wave1Done: true, wave2Done: true, wave3Done: true };
      const waveCount = (prog.wave1Done ? 1 : 0) + (prog.wave2Done ? 1 : 0) + (prog.wave3Done ? 1 : 0);
      const hwFlags = [caps.shaderF16 ? 'F16' : '', caps.timestampQuery ? 'TS' : '']
        .filter(Boolean)
        .join('/') || 'STD';

      dom.gpuPerfHudBody.innerHTML = isEn
        ? `<div>Backend: <span class="text-sky-300">${caps.isWebGPU ? 'WebGPU' : 'WebGL2'}</span> (${hwFlags}) • Tier: <span class="text-emerald-300">${tierLabel}</span></div>
           <div>Display: <span class="text-amber-300">${hdrLabel}</span> • ${hzVal}Hz</div>
           <div>FPS: <span class="text-white">${stats.fps}</span> • Avg: ${stats.avgMs.toFixed(1)}ms • p95: ${stats.p95Ms.toFixed(1)}ms</div>
           <div>DRS: <span class="text-cyan-300">${drsPct}% (${thermLabel})</span> • CAS: ${casPct}% • Bloom: ${bloomOn ? 'ON' : 'OFF'} • MSAA: ${msaaOn ? 'ON' : 'OFF'}</div>
           <div>Stream: <span class="text-emerald-300">KTX2 ${ktx2On ? 'READY' : 'OFF'}</span> • Waves: ${waveCount}/3 • DPR: ${caps.effectiveDpr.toFixed(2)}</div>
           <div>Draws: ${stats.drawCalls} • Tris: ${stats.triangles.toLocaleString()} • Wake: ${screenWakeLock.getStatus()}</div>`
        : `<div>ระบบประมวลผล: <span class="text-sky-300">${caps.isWebGPU ? 'WebGPU' : 'WebGL2'}</span> (${hwFlags}) • ระดับ: <span class="text-emerald-300">${tierLabel}</span></div>
           <div>จอภาพ: <span class="text-amber-300">${hdrLabel}</span> • ${hzVal}Hz</div>
           <div>เฟรมเรต: <span class="text-white">${stats.fps} FPS</span> • เฉลี่ย: ${stats.avgMs.toFixed(1)} ms • p95: ${stats.p95Ms.toFixed(1)} ms</div>
           <div>ปรับความละเอียด: <span class="text-cyan-300">${drsPct}% (${thermTh})</span> • CAS: ${casPct}% • Bloom: ${bloomOn ? 'เปิด' : 'ปิด'} • MSAA: ${msaaOn ? 'เปิด' : 'ปิด'}</div>
           <div>สตรีมมิ่ง: <span class="text-emerald-300">KTX2 ${ktx2On ? 'พร้อม' : 'ปิด'}</span> • โหลดฉาก: ${waveCount}/3 • DPR: ${caps.effectiveDpr.toFixed(2)}</div>
           <div>คำสั่งวาด: ${stats.drawCalls} • สามเหลี่ยม: ${stats.triangles.toLocaleString()} • กันจอดับ: ${screenWakeLock.getStatus()}</div>`;
    }
  }

  // --------------------------------------------------------------------------
  // 6M. MASTER 60–240 FPS WEBGPU CINEMA ORCHESTRATION LOOP
  // --------------------------------------------------------------------------
  const camFwdScratch = new engine.THREE.Vector3();
  const renderOpts = {
    darkFactor: 0.0,
    auroraEnv: 0.0,
    warmGrade: 1.0,
    goldenGrade: 0.0,
    spaceMode: 0.0,
    aberration: 0.0,
    macroDof: 0.0,
    sunGlare: 0.0,
    timeSec: 0.0
  };
  const lightOpts = {
    dronePos: null,
    sunsetStr: 1.0,
    auroraEnv: 0.0,
    spaceMode: 0.0,
    reentryHeat: 0.0,
    darkFactor: 0.0,
    goldenPrologue: 0.0
  };

  let lastFrameMs = performance.now();
  let smoothDt = 1.0 / 60.0;
  let dtFilterReady = false;
  let totalSec = 0.0;
  let animRafId = 0;

  function tick(nowMs) {
    animRafId = requestAnimationFrame(tick);
    const rawDt = Math.max(0.001, (nowMs - lastFrameMs) * 0.001);
    lastFrameMs = nowMs;
    const clampedDt = Math.min(0.05, rawDt);

    // Frame-Delta EMA Filter (Silk Smoothness Pass):
    // Eliminates 1–3ms browser RAF cadence jitter (micro-judder) on 60–240Hz
    // displays while snapping immediately on tab resume or real load shifts
    if (!dtFilterReady || rawDt > 0.065 || Math.abs(clampedDt - smoothDt) > 0.014) {
      smoothDt = clampedDt;
      dtFilterReady = true;
    } else {
      smoothDt += (clampedDt - smoothDt) * 0.30;
    }

    const dt = smoothDt;
    const clockDt = rawDt <= 0.05 ? smoothDt : Math.min(0.25, rawDt);
    totalSec += dt;

    const mLerp = 1.0 - Math.exp(-dt * 5.0);
    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * mLerp;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * mLerp;

    renderOpts.darkFactor = 0.0;
    renderOpts.auroraEnv = 0.0;
    renderOpts.warmGrade = 1.0;
    renderOpts.goldenGrade = 0.0;
    renderOpts.spaceMode = 0.0;
    renderOpts.aberration = 0.0;
    renderOpts.macroDof = 0.0;
    renderOpts.sunGlare = 0.0;
    renderOpts.timeSec = totalSec;

    lightOpts.sunsetStr = 1.0;
    lightOpts.auroraEnv = 0.0;
    lightOpts.spaceMode = 0.0;
    lightOpts.reentryHeat = 0.0;
    lightOpts.darkFactor = 0.0;
    lightOpts.goldenPrologue = 0.0;

    if (state.phase === 'pearl_gate') {
      const idlePose = cameraDirector.updateIdleFrame(totalSec, dt);
      spaceWorld.updateIdle({
        dt,
        t: totalSec,
        cameraPos: idlePose.camPos,
        chargeProgress: state.loadPct / 100
      });
      everestWorld.updateOrbitalReveal({
        t: totalSec,
        cameraPos: idlePose.camPos,
        reveal01: 1.0
      });
      aeroDrone.updateIdlePose({
        dt,
        t: totalSec,
        idlePose,
        chargeProgress: state.loadPct / 100,
        camPos: idlePose.camPos
      });
      diamondWorld.updateIdle();
      lightOpts.dronePos = idlePose.dronePos;
    } else if (state.phase === 'paper_prologue') {
      state.prologueElapsed += clockDt;
      const u = clamp01(state.prologueElapsed / PAPER_PROLOGUE_DURATION);
      const extraSec = Math.max(0.0, state.prologueElapsed - PAPER_PROLOGUE_DURATION);

      const goldenIn = smoother01(state.prologueElapsed / 0.55);
      const prologueData = cameraDirector.updatePaperPrologueFrame(u, totalSec, extraSec, dt);
      const goldenMix = goldenIn * (1.0 - prologueData.stormWhiteout * 0.72);

      if (dom.openingCreditOverlay) {
        const showCred = state.prologueElapsed >= 0.8 && state.prologueElapsed <= 6.2;
        dom.openingCreditOverlay.classList.toggle('show', showCred);
      }

      if (dom.whiteoutOverlay) {
        dom.whiteoutOverlay.style.opacity = String(clamp01(prologueData.stormWhiteout));
      }

      everestWorld.updatePaperPrologue({
        dt,
        t: totalSec,
        prologueData,
        cameraPos: prologueData.camPos,
        goldenMix
      });
      spaceWorld.updateCinema();
      diamondWorld.updateIdle();

      if (audio) {
        audio.updatePrologueWindAudio(prologueData.blizzardIntensity, state.audioOn);
      }

      engine.camera.getWorldDirection(camFwdScratch);
      const goldSunAlign = clamp01((camFwdScratch.dot(GOLDEN_PROLOGUE_SUN_DIR) - 0.55) / 0.45);

      lightOpts.dronePos = prologueData.paperPos;
      lightOpts.goldenPrologue = goldenMix;
      renderOpts.goldenGrade = goldenMix;
      renderOpts.sunGlare = goldSunAlign * goldenMix * 0.24;

      const tUi = UI_TEXT[state.lang] || UI_TEXT.th;
      if (dom.lensReadout) dom.lensReadout.textContent = tUi.hud.prologueLens;
      if (dom.altReadout) dom.altReadout.textContent = tUi.hud.prologueAlt;

      const voiceStillPlaying =
        state.audioOn && audio && typeof audio.isPrologueVoicePlaying === 'function'
          ? audio.isPrologueVoicePlaying()
          : false;
      const doneWaitingVoice =
        !voiceStillPlaying || state.prologueElapsed >= PAPER_PROLOGUE_DURATION + 3.2;

      if (state.prologueElapsed >= PAPER_PROLOGUE_DURATION && doneWaitingVoice) {
        transitionToOrbitalTakeoff();
      }
    } else if (state.phase === 'orbital_takeoff') {
      state.takeoffElapsed += clockDt;
      const u = clamp01(state.takeoffElapsed / ORBITAL_TAKEOFF_DURATION);

      if (dom.whiteoutOverlay) {
        const wFade = 1.0 - smoother01(state.takeoffElapsed / 0.92);
        dom.whiteoutOverlay.style.opacity = String(clamp01(wFade * 0.90));
      }

      const takeoffData = cameraDirector.updateTakeoffFrame(u, totalSec, dt);

      everestWorld.updateOrbitalReveal({
        t: totalSec,
        cameraPos: cameraDirector.currentCamPos,
        reveal01: takeoffData.everestReveal
      });

      spaceWorld.updateLaunch({
        dt,
        t: totalSec,
        cameraPos: cameraDirector.currentCamPos,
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
        t: totalSec,
        takeoffData,
        camPos: cameraDirector.currentCamPos
      });

      diamondWorld.updateIdle();

      if (u >= 0.402 && !state.orbitalNarrationStarted) {
        state.orbitalNarrationStarted = true;
        if (audio && state.audioOn) {
          audio.startOrbital2027AndLegacyNarration();
        }
      }

      if (audio) {
        audio.updateOrbitalLaunchAudio(takeoffData);
        const vacSilence = smoother01((u - 0.785) / 0.045) * (1.0 - smoother01((u - 0.855) / 0.045));
        audio.setVacuumSilenceFactor(vacSilence * 0.55);
      }

      if (dom.lensReadout && dom.altReadout) {
        const h = (UI_TEXT[state.lang] || UI_TEXT.th).hud;
        if (takeoffData.takeoffStage === 'fiber_backbone') {
          dom.lensReadout.textContent = h.fiberLens;
          dom.altReadout.textContent = h.altKm(9);
        } else if (takeoffData.takeoffStage === 'adaptive_optics_pat') {
          dom.lensReadout.textContent = h.aoPatLens;
          dom.altReadout.textContent = h.altKm(9);
        } else if (takeoffData.takeoffStage === 'fso_uplink_ascent') {
          dom.lensReadout.textContent = h.uplinkLens;
          dom.altReadout.textContent = h.altKm(Math.round(9 + takeoffData.cameraSpaceMode * 549));
        } else if (takeoffData.takeoffStage === 'oisl_datacenter') {
          dom.lensReadout.textContent = h.oislLens;
          dom.altReadout.textContent = h.leoAlt;
        } else if (takeoffData.takeoffStage === 'orbital_breath_hold') {
          dom.lensReadout.textContent = h.holdLens;
          dom.altReadout.textContent = h.leoAlt;
        } else if (takeoffData.takeoffStage === 'astronaut_eye_contact') {
          dom.lensReadout.textContent = h.evaLens;
          dom.altReadout.textContent = h.leoAlt;
        } else {
          dom.lensReadout.textContent = h.ignitionLens;
          dom.altReadout.textContent = h.exosphereAlt;
        }
      }

      lightOpts.dronePos = takeoffData.dronePos;
      lightOpts.spaceMode = takeoffData.cameraSpaceMode;
      lightOpts.reentryHeat = takeoffData.reentryHeat;
      renderOpts.spaceMode = takeoffData.cameraSpaceMode;
      renderOpts.aberration = takeoffData.sonicShock * 0.45;
      renderOpts.sunGlare = spaceWorld.getSunGlare();

      if (u >= 0.998 && !state.takeoffHandoffDone) {
        state.takeoffHandoffDone = true;
        transitionToCinemaDescent(totalSec);
      }
    } else if (state.phase === 'cinema_descent' || state.phase === 'portals') {
      state.cinemaElapsed += clockDt;
      if (state.phase === 'cinema_descent' && state.autoFly) {
        const stepP = clockDt / 33.5;
        state.targetProgress = clamp01(state.targetProgress + stepP);
        state.midProgress += (state.targetProgress - state.midProgress) * (1.0 - Math.exp(-dt * 8.0));
        state.progress += (state.midProgress - state.progress) * (1.0 - Math.exp(-dt * 8.0));
      } else {
        state.progress = 1.0;
        state.midProgress = 1.0;
        state.targetProgress = 1.0;
      }

      const p = state.progress;
      const cinemaData = cameraDirector.updateCinemaFrame({
        dt,
        t: totalSec,
        p,
        onHeartImpact: () => {
          if (audio && state.audioOn) {
            audio.playHeartImpactSfx();
          }
        }
      });

      const auroraIn = smoother01((p - 0.64) / 0.14);
      const darkFactor = smoother01((p - 0.62) / 0.14);
      const carryEase = smoother01((p - 0.805) / 0.175);
      const safeDiamondZ = cameraDirector.getSafeDiamondZ(carryEase);

      everestWorld.updateCinema({
        t: totalSec,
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
        t: totalSec,
        p,
        activeShot: cinemaData.activeShot,
        showFlyingDrone: cinemaData.showFlyingDrone,
        droneVisibleFactor: cinemaData.droneVisibleFactor,
        droneWorldPos: cinemaData.droneWorldPos,
        droneLookTarget: cinemaData.droneLookTarget,
        droneScaleTarget: cinemaData.droneScaleTarget,
        camPos: cinemaData.camPos,
        scrollVel: state.autoFly ? 0.03 : 0.0,
        auroraEnv: auroraIn,
        snowWindIntensity: cinemaData.snowWindIntensity,
        thermoAurora: cinemaData.thermoAurora,
        mesospherePlasma: cinemaData.mesospherePlasma,
        stratoOzone: cinemaData.stratoOzone,
        tropoCloud: cinemaData.tropoCloud
      });

      diamondWorld.updateCinema({
        t: totalSec,
        p,
        auroraIn,
        auroraEnv: auroraIn,
        darkFactor,
        impactPulse: state.impactPulse,
        impactShock: state.impactShock,
        smoothMouseX: state.smoothMouseX,
        smoothMouseY: state.smoothMouseY,
        safeDiamondZ,
        aspect: engine.getViewportAspect()
      });

      if (dom.cutFlashOverlay) {
        dom.cutFlashOverlay.style.opacity = String(clamp01(state.cutFlash));
      }

      if (audio) {
        audio.updateDroneFlightAudio(
          p,
          state.autoFly ? 0.03 : 0.0,
          state.phase === 'cinema_descent' && p < 0.72,
          0.0,
          cinemaData.snowWindIntensity
        );
      }

      if (state.phase === 'cinema_descent' && dom.lensReadout && dom.altReadout) {
        const h = (UI_TEXT[state.lang] || UI_TEXT.th).hud;
        if (p < IMPACT_PROGRESS_P && cinemaData.atmoLayer) {
          const layerName =
            state.lang === 'en' ? cinemaData.atmoLayer.nameEn : cinemaData.atmoLayer.nameTh;
          const layerTitle =
            (h.layerTitles && h.layerTitles[cinemaData.atmoLayer.index]) ||
            cinemaData.atmoLayer.title;
          dom.lensReadout.textContent = `${layerName} • ${layerTitle}`;
          dom.altReadout.textContent = h.altKm(Math.max(1, Math.round(cinemaData.atmoAltKm)));
        } else {
          dom.lensReadout.textContent = h.diamondLens;
          dom.altReadout.textContent = h.sanctuaryAlt;
        }
      }

      const spaceRemain = 1.0 - smoother01((p - 0.10) / 0.36);
      lightOpts.dronePos = cinemaData.droneWorldPos;
      lightOpts.sunsetStr = 0.0;
      lightOpts.auroraEnv = Math.max(cinemaData.thermoAurora * 0.7, auroraIn * 0.6);
      lightOpts.spaceMode = spaceRemain;
      lightOpts.reentryHeat = cinemaData.mesospherePlasma;
      lightOpts.darkFactor = darkFactor;

      renderOpts.darkFactor = darkFactor;
      renderOpts.auroraEnv = lightOpts.auroraEnv;
      renderOpts.warmGrade = 0.0;
      renderOpts.spaceMode = spaceRemain;
      renderOpts.aberration = Math.max(
        state.impactPulse * 0.65,
        cinemaData.tropoCloudShock * 0.35
      );
      renderOpts.macroDof = smoother01((p - 0.72) / 0.16);

      if (state.phase === 'cinema_descent' && p >= 0.965) {
        enterPortalsImmediate(false);
      }
    }

    engine.updateActLighting(lightOpts);
    if (spaceWorld && typeof spaceWorld.tickWarmup === 'function') {
      spaceWorld.tickWarmup(engine.camera);
    }
    engine.renderFrame(renderOpts);
    updateCinemaSubtitles();
    updatePerfTelemetryUI(nowMs);
  }

  animRafId = requestAnimationFrame(tick);

  // Clean shutdown on page unload
  window.addEventListener('beforeunload', () => {
    clearTimeout(hudIdleTimer);
    cancelAnimationFrame(animRafId);
    screenWakeLock.dispose();
    if (audio) audio.dispose();
    if (diamondWorld) diamondWorld.dispose();
    if (spaceWorld) spaceWorld.dispose();
    if (everestWorld) everestWorld.dispose();
    if (aeroDrone) aeroDrone.dispose();
    if (engine) engine.dispose();
  });
}

bootOrganCloudEngine().catch((fatalErr) => {
  const msg = (fatalErr && fatalErr.message) || String(fatalErr);
  if (typeof window.__COERJ_REPORT_BOOT_ERR === 'function') {
    window.__COERJ_REPORT_BOOT_ERR(`[${BUILD_TAG} | fatal] ${msg}`);
  }
});
