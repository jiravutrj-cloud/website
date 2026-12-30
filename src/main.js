/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : ORGAN CLOUD 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Module 10 of 10 — 100% Complete Standalone Entrypoint)
 * Build   : BUILD 20:38 (?v=20261230-1105 — Instant-Synced 1989 Prologue Voice
 *           Pre-Buffer, Zero Repeat Guard, 3 Portals Link Wiring & 1:1 Drag)
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import { ENGINE_CONFIG, QUALITY_PROFILES } from './config.js';
import {
  detectDevicePerformanceTier,
  createWebGPUUltraEngine,
  showEngineErrorBoundary
} from './engine/renderer.js';
import {
  PAPER_PROLOGUE_DURATION,
  ORBITAL_TAKEOFF_DURATION,
  IMPACT_PROGRESS_P,
  clamp01,
  smoother01,
  createCameraDirector
} from './engine/cameraDirector.js';
import {
  createHimalayanEnvMap,
  createSoftGlowTex,
  createAeroDrone
} from './world/droneAero.js';
import { createEverestWorld } from './world/everestWorld.js';
import { createSpaceDataCenter } from './world/spaceDataCenter.js';
import { createDiamondAndPortalWorld } from './world/diamondPortal.js';
import { createKeynoteAudioEngine } from './audio/keynoteAudio.js';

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
void MODULE_CACHE_VER;

// ============================================================================
// 1. PORTAL CATALOG (01 Website, 02 AI Skill Lab -> learn.coerj.com, 03 Program)
// ============================================================================
const PORTALS_CATALOG = Object.freeze([
  {
    id: 'website',
    num: '01',
    badgeTH: 'PORTAL 01 • 3D ANATOMY & KNOWLEDGE HUB',
    badgeEN: 'PORTAL 01 • 3D ANATOMY & KNOWLEDGE HUB',
    titleTH: 'เว็บไซต์หลัก',
    titleEN: 'Main Website',
    shortLabelTH: 'เว็บไซต์หลัก',
    shortLabelEN: 'Website',
    descTH:
      'สำรวจกายวิภาค 3 มิติครบทั้ง 8 อวัยวะสำคัญ เรียนรู้กระบวนการบริจาคอวัยวะ การดูแลผู้ป่วยปลูกถ่าย และคลังความรู้ดิจิทัลที่เข้าถึงได้ทุกที่ทุกเวลา',
    descEN:
      'Explore 3D anatomy across all 8 vital organs, organ donation workflows, post-transplant care, and digital knowledge resources anytime, anywhere.',
    ctaTH: 'เข้าสู่เว็บไซต์หลัก',
    ctaEN: 'Enter Main Website',
    href: './website.html',
    external: false,
    accentHex: 0x38bdf8,
    accentColor: '#38bdf8',
    ringHex: 0x2dd4bf
  },
  {
    id: 'skill-lab',
    num: '02',
    badgeTH: 'PORTAL 02 • E-LEARNING & AI SIMULATION',
    badgeEN: 'PORTAL 02 • E-LEARNING & AI SIMULATION',
    titleTH: 'AI Skill Lab',
    titleEN: 'AI Skill Lab',
    shortLabelTH: 'AI Skill Lab',
    shortLabelEN: 'AI Skill Lab',
    descTH:
      'ระบบอีเลิร์นนิงและห้องปฏิบัติการจำลองสถานการณ์ด้วย AI สำหรับบุคลากรสหวิชาชีพ ฝึกทักษะการสื่อสาร การประเมินผู้บริจาค และเทียบโอนชั่วโมงอบรม',
    descEN:
      'Interactive e-Learning and AI-powered clinical simulation lab for multidisciplinary teams to practice family communication and donor assessment.',
    ctaTH: 'เปิด AI Skill Lab',
    ctaEN: 'Open AI Skill Lab',
    href: 'https://learn.coerj.com/',
    external: true,
    accentHex: 0x2dd4bf,
    accentColor: '#2dd4bf',
    ringHex: 0x38bdf8
  },
  {
    id: 'program',
    num: '03',
    badgeTH: 'PORTAL 03 • CONFERENCE & TRAINING PROGRAM',
    badgeEN: 'PORTAL 03 • CONFERENCE & TRAINING PROGRAM',
    titleTH: 'Program',
    titleEN: 'Program',
    shortLabelTH: 'Program',
    shortLabelEN: 'Program',
    descTH:
      'ศูนย์รวมโครงการประชุมวิชาการ อบรมเชิงปฏิบัติการ เอกสารหนังสือเชิญและกำหนดการ PDF และลิงก์ลงทะเบียน Onsite โรงพยาบาลราชวิถี',
    descEN:
      'Directory of academic conferences, clinical workshops, invitation & schedule PDFs, and Onsite registration at Rajavithi Hospital.',
    ctaTH: 'ดู Program',
    ctaEN: 'Open Program',
    href: './conference.html',
    external: false,
    accentHex: 0xfbbf24,
    accentColor: '#fbbf24',
    ringHex: 0xa78bfa
  }
]);

// ============================================================================
// 2. BILINGUAL SUBTITLE CUES (TH / EN)
// ============================================================================
const PROLOGUE_SUBTITLES = Object.freeze([
  {
    start: 0.0,
    end: 5.4,
    th: 'หลายปีมาแล้ว ตั้งแต่ปี 1989 เมื่อโรงพยาบาลราชวิถี สามารถผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันได้เป็นแห่งแรกของประเทศไทย',
    en: 'Many years ago, since 1989, when Rajavithi Hospital achieved Thailand’s first simultaneous heart and lung transplantation.'
  },
  {
    start: 5.4,
    end: 12.0,
    th: 'ท่ามกลางยอดเขาหิมาลัยอันหนาวเหน็บ จุดเริ่มต้นเล็กๆ ที่เปี่ยมด้วยศรัทธา กำลังเดินทางข้ามขอบฟ้า',
    en: 'Across the high Himalayan peaks, a quiet spark of devotion sets out toward the horizon.'
  }
]);

const UNIFIED_SUBTITLES = Object.freeze([
  {
    start: 0.0,
    end: 14.0,
    th: 'และในวันนี้ ปี 2027 สืบสานความเป็นที่หนึ่ง แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    en: 'And today, in 2027, continuing our legacy as Thailand’s first, a light of knowledge connects us all—by the Center of Excellence in Organ Transplantation, Rajavithi Hospital.'
  },
  {
    start: 14.0,
    end: 31.0,
    th: 'ขอต้อนรับทุกท่านเข้าสู่ Organ Cloud 2.0 ศูนย์รวมความรู้ด้านการรับบริจาคอวัยวะและการปลูกถ่ายอวัยวะ ที่ผสานเทคโนโลยีดิจิทัลให้เข้าถึงได้ทุกที่ทุกเวลา',
    en: 'Welcome to Organ Cloud 2.0, your central hub for organ donation and organ transplantation knowledge, uniting digital technology for access anytime, anywhere.'
  },
  {
    start: 31.0,
    end: 52.0,
    th: 'สำรวจกายวิภาค 3 มิติ ครบทั้ง 8 อวัยวะ เรียนรู้ความสำคัญของการบริจาคอวัยวะ พร้อมระบบ e-Learning และ AI Skill Lab',
    en: 'Explore 3D anatomy across all eight vital organs, learn the significance of organ donation, and train in e-Learning and the AI Skill Lab.'
  },
  {
    start: 52.0,
    end: 74.0,
    th: 'ติดตามกำหนดการประชุมวิชาการและโครงการอบรมต่อเนื่อง เพราะ 1 ผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึง 8 ชีวิต',
    en: 'Follow our conferences and ongoing training programs—because one donor can give a new breath of life to up to eight people.'
  },
  {
    start: 74.0,
    end: 105.0,
    th: 'เลือกเข้าสู่ประสบการณ์ได้ทั้ง เว็บไซต์หลัก AI Skill Lab และ Program ได้ที่หน้าจอนี้เลยค่ะ ขอบคุณค่ะ',
    en: 'Choose Main Website, AI Skill Lab, or Program right here on this screen. Thank you.'
  }
]);

// ============================================================================
// 3. SAFE STORAGE, WAKE LOCK & VISITOR COUNTER HELPERS
// ============================================================================
function safeGetStorage(key, fallback = '') {
  try {
    const v = localStorage.getItem(key);
    return v !== null ? v : fallback;
  } catch (_) {
    return fallback;
  }
}

function safeSetStorage(key, value) {
  try {
    localStorage.setItem(key, String(value));
  } catch (_) {}
}

function createWakeLockManager() {
  let sentinel = null;
  let wantActive = false;

  async function acquire() {
    wantActive = true;
    try {
      if (navigator.wakeLock && typeof navigator.wakeLock.request === 'function' && !sentinel) {
        sentinel = await navigator.wakeLock.request('screen');
        sentinel.addEventListener('release', () => {
          sentinel = null;
        });
      }
    } catch (_) {}
  }

  function release() {
    wantActive = false;
    if (sentinel) {
      try {
        sentinel.release().catch(() => {});
      } catch (_) {}
      sentinel = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && wantActive && !sentinel) {
      acquire();
    }
  });

  return { acquire, release };
}

async function fetchPersistentVisitorCount(el) {
  if (!el) return;
  const apiBase =
    (typeof window !== 'undefined' && window.__COERJ_VISITOR_API) || '';
  if (!apiBase) {
    el.textContent = 'LIVE';
    return;
  }
  try {
    const sessionKey = 'rjcloud_visitor_counted_v1';
    let alreadyHit = false;
    try {
      alreadyHit = sessionStorage.getItem(sessionKey) === '1';
    } catch (_) {}

    const action = alreadyHit ? 'get' : 'hit';
    const sep = apiBase.indexOf('?') >= 0 ? '&' : '?';
    const res = await fetch(`${apiBase}${sep}action=${action}`, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (data && typeof data.count === 'number') {
      el.textContent = data.count.toLocaleString('en-US');
      if (!alreadyHit) {
        try {
          sessionStorage.setItem(sessionKey, '1');
        } catch (_) {}
      }
      return;
    }
  } catch (_) {}
  el.textContent = '—';
}

// ============================================================================
// 4. MAIN APPLICATION BOOTSTRAP
// ============================================================================
async function bootOrganCloud() {
  const hostEl = document.getElementById('stageHost');
  const savedLang = safeGetStorage('rjcloud_lang_v2', 'th') === 'en' ? 'en' : 'th';
  const savedTheme =
    safeGetStorage('rjcloud_theme_v2', '') ||
    safeGetStorage('rjcloud_theme_v3', '') ||
    document.documentElement.getAttribute('data-theme') ||
    'light';

  const state = {
    lang: savedLang,
    theme: savedTheme === 'dark' ? 'dark' : 'light',
    qualityTier: 'ultra',
    ultra: true,
    userOverrodeQuality: false,
    deviceTierInfo: null,
    audioOn: true,
    subtitlesOn: true,
    bgmActive: false,
    voicePlaying: false,
    phase: 'pearl_gate', // 'pearl_gate' | 'paper_prologue' | 'orbital_takeoff' | 'cinema_descent' | 'portals'
    assetsLoaded: false,
    autoFly: false,
    progress: 0.0,
    midProgress: 0.0,
    targetProgress: 0.0,
    cinemaElapsed: 0.0,
    activeShot: 'atmo_descent',
    lastShot: 'atmo_descent',
    fpvBlend: 0.0,
    camMode: 'auto',
    smoothMouseX: 0.0,
    smoothMouseY: 0.0,
    rawMouseX: 0.0,
    rawMouseY: 0.0,
    impactTriggered: false,
    impactPulse: 0.0,
    impactShock: 0.0,
    cutFlash: 0.0,
    activePortalIndex: 0
  };

  // Apply initial theme
  document.documentElement.setAttribute('data-theme', state.theme);

  // Toast helper (zero alert/confirm)
  let toastTimer = null;
  function showToast(msg) {
    const box = document.getElementById('toastBox');
    if (!box) return;
    box.textContent = String(msg || '');
    box.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove('show'), 2800);
  }

  // Detect GPU performance tier
  let tierInfo = null;
  try {
    tierInfo = await Promise.race([
      detectDevicePerformanceTier(),
      new Promise((resolve) => setTimeout(() => resolve(null), 2500))
    ]);
    state.deviceTierInfo = tierInfo;
    const urlParams = new URLSearchParams(window.location.search || '');
    const qTier = (urlParams.get('tier') || '').toLowerCase();
    if (qTier === 'eco' || qTier === 'high' || qTier === 'ultra') {
      state.qualityTier = qTier;
      state.userOverrodeQuality = true;
    } else if (tierInfo && tierInfo.tier) {
      state.qualityTier = tierInfo.tier;
    }
    state.ultra = state.qualityTier === 'ultra';
  } catch (_) {}

  // Create WebGPU Ultra Engine
  let engine = null;
  try {
    engine = await createWebGPUUltraEngine({
      hostEl,
      state,
      onDeviceLost: (info) => {
        showEngineErrorBoundary(
          state.lang === 'en' ? 'WebGPU Device Lost' : 'การเชื่อมต่อ WebGPU หลุดชั่วคราว',
          state.lang === 'en'
            ? 'Your graphics driver reset the WebGPU context. Reload to resume.'
            : 'ไดรเวอร์กราฟิกมีการรีเซ็ตชั่วคราว กดโหลดใหม่เพื่อเริ่มรับชมต่อค่ะ',
          state.lang,
          (info && info.message) || 'GPU device lost'
        );
      }
    });
  } catch (err) {
    showEngineErrorBoundary(
      state.lang === 'en' ? 'WebGPU Engine Unavailable' : 'ไม่สามารถเริ่มต้นเอนจิน WebGPU ได้',
      state.lang === 'en'
        ? 'Please use a modern browser with WebGPU or WebGL2 enabled.'
        : 'กรุณาเปิดผ่านเบราว์เซอร์รุ่นใหม่ที่รองรับ WebGPU หรือ WebGL2 ค่ะ',
      state.lang,
      (err && err.message) || String(err)
    );
    return;
  }

  const { scene, camera, dummyLookObj, renderer } = engine;
  const wakeLock = createWakeLockManager();

  // Audio Engine
  let audio = null;
  function syncAudioUi() {
    const waveBars = document.getElementById('gateWaveBars');
    const waveLabel = document.getElementById('gateAudioWaveLabel');
    const hudAudioBtn = document.getElementById('btnToggleAudio');
    if (waveBars) waveBars.classList.toggle('wave-muted', !state.audioOn);
    if (waveLabel) waveLabel.textContent = state.audioOn ? '24KHZ ON' : 'MUTED';
    if (hudAudioBtn) hudAudioBtn.textContent = state.audioOn ? '🔊' : '🔇';
  }

  audio = createKeynoteAudioEngine({
    state,
    onStateChange: syncAudioUi
  });

  // World Modules
  const glowTex = createSoftGlowTex();
  const aeroDrone = createAeroDrone({ scene });
  const everestWorld = createEverestWorld({ scene, glowTex, state });
  const spaceDataCenter = createSpaceDataCenter({
    scene,
    camera,
    glowTex,
    state,
    onModelAttached: (obj) => {
      if (engine && typeof engine.precompileObjectAsync === 'function') {
        engine.precompileObjectAsync(obj, camera);
      }
    }
  });
  const diamondPortal = createDiamondAndPortalWorld({ scene, glowTex, state });

  const cameraDirector = createCameraDirector({
    camera,
    dummyLookObj,
    getViewportAspect: () => engine.getViewportAspect(),
    getResponsiveFov: (baseFov) => engine.getResponsiveFov(baseFov),
    state
  });

  // Ensure envTex stays alive
  void createHimalayanEnvMap;

  // ==========================================================================
  // 5. DOM REFERENCES & PORTAL LINK BUILDER
  // ==========================================================================
  const pearlGateEl = document.getElementById('pearlGate');
  const cinemaHudEl = document.getElementById('cinemaHud');
  const portalsOverlayEl = document.getElementById('portalsOverlay');
  const subtitleBarEl = document.getElementById('cinemaSubtitleBar');
  const openingCreditEl = document.getElementById('openingCreditOverlay');
  const dayScrimEl = document.getElementById('dayScrim');
  const whiteoutOverlayEl = document.getElementById('whiteoutOverlay');
  const cutFlashOverlayEl = document.getElementById('cutFlashOverlay');
  const sceneFadeVeilEl = document.getElementById('sceneFadeVeil');

  const btnGoOrb = document.getElementById('btnGoOrb');
  const goHeroTrack = document.getElementById('goHeroTrack');
  const gateProgressPct = document.getElementById('gateProgressPct');
  const gateOrbSub = document.getElementById('gateOrbSub');
  const goTrackMainText = document.getElementById('goTrackMainText');
  const goTrackSubText = document.getElementById('goTrackSubText');
  const gateStatusText = document.getElementById('gateStatusText');
  const gateGpuPill = document.getElementById('gateGpuPill');
  const gateGpuDot = document.getElementById('gateGpuDot');

  function buildPortalHref(portal) {
    if (!portal) return './website.html';
    if (portal.external) {
      return portal.href;
    }
    const sep = portal.href.indexOf('?') >= 0 ? '&' : '?';
    return `${portal.href}${sep}lang=${encodeURIComponent(state.lang)}&theme=${encodeURIComponent(state.theme)}`;
  }

  function applyThemeUi() {
    const isDark = state.theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    safeSetStorage('rjcloud_theme_v2', state.theme);
    safeSetStorage('rjcloud_theme_v3', state.theme);

    const sunIco = document.getElementById('themeIconSun');
    const moonIco = document.getElementById('themeIconMoon');
    if (sunIco) sunIco.classList.toggle('hidden', isDark);
    if (moonIco) moonIco.classList.toggle('hidden', !isDark);

    const portalThemeBtn = document.getElementById('btnPortalThemeQuick');
    if (portalThemeBtn) {
      portalThemeBtn.textContent = isDark ? '☀ โหมดสว่าง' : '☾ โหมดมืด';
    }
  }

  function applyLanguageUi() {
    const isEn = state.lang === 'en';
    document.documentElement.setAttribute('lang', isEn ? 'en' : 'th');
    safeSetStorage('rjcloud_lang_v2', state.lang);

    const btnTh = document.getElementById('btnLangTh');
    const btnEn = document.getElementById('btnLangEn');
    if (btnTh) {
      btnTh.className = isEn
        ? 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold opacity-70 hover:opacity-100 transition'
        : 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold bg-sky-500 text-white shadow-sm transition';
    }
    if (btnEn) {
      btnEn.className = isEn
        ? 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold bg-sky-500 text-white shadow-sm transition'
        : 'px-3.5 py-1 rounded-full text-[11.5px] font-semibold opacity-70 hover:opacity-100 transition';
    }

    const sub = document.getElementById('gateSubtitle');
    if (sub) {
      sub.textContent = isEn
        ? 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services'
        : 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์';
    }

    const skipLbl = document.getElementById('skipIntroLabel');
    if (skipLbl) skipLbl.textContent = isEn ? 'Skip' : 'ข้าม';

    const ccLbl = document.getElementById('gateCcLabel');
    if (ccLbl) ccLbl.textContent = state.subtitlesOn ? 'CC ON' : 'CC OFF';

    const hudCcBtn = document.getElementById('btnToggleSubtitles');
    if (hudCcBtn) hudCcBtn.classList.toggle('text-sky-300', state.subtitlesOn);

    syncGateReadyUi();
    renderPortalsRailAndCard();
  }

  function syncQualityUi() {
    const tier = engine.getQualityTier();
    state.qualityTier = tier;
    state.ultra = tier === 'ultra';

    const idx = tier === 'eco' ? 0 : tier === 'high' ? 1 : 2;
    const pct = idx === 0 ? 8 : idx === 1 ? 50 : 92;
    const fill = document.getElementById('gateQualityFill');
    const thumb = document.getElementById('gateQualityThumb');
    const slider = document.getElementById('gateQualitySlider');
    if (fill) fill.style.width = `${pct}%`;
    if (thumb) thumb.style.left = `${pct}%`;
    if (slider) slider.setAttribute('aria-valuenow', String(idx));

    const hudQ = document.getElementById('btnToggleQuality');
    if (hudQ) hudQ.textContent = tier.toUpperCase();

    if (gateGpuPill) {
      const gpuName = (tierInfo && tierInfo.gpuName) || engine.gpuBackendLabel;
      gateGpuPill.textContent = `${gpuName} • ${tier.toUpperCase()}`;
    }
    if (gateGpuDot) {
      gateGpuDot.className =
        tier === 'ultra'
          ? 'w-2 h-2 rounded-full bg-emerald-400 shrink-0'
          : tier === 'high'
            ? 'w-2 h-2 rounded-full bg-sky-400 shrink-0'
            : 'w-2 h-2 rounded-full bg-amber-400 shrink-0';
    }
  }

  function syncGateReadyUi() {
    const isEn = state.lang === 'en';
    if (!state.assetsLoaded) {
      if (btnGoOrb) btnGoOrb.disabled = true;
      if (gateOrbSub) gateOrbSub.textContent = 'LOADING';
      if (goTrackMainText) goTrackMainText.textContent = 'INITIALIZING';
      if (goTrackSubText) goTrackSubText.textContent = 'PREPARING WEBGPU ENGINE';
      return;
    }
    if (btnGoOrb) btnGoOrb.disabled = false;
    if (gateProgressPct) gateProgressPct.textContent = 'GO';
    if (gateOrbSub) gateOrbSub.textContent = isEn ? 'SLIDE / TAP' : 'เลื่อน / แตะ';
    if (goTrackMainText) goTrackMainText.textContent = isEn ? 'SLIDE TO GO' : 'เลื่อนเพื่อเริ่ม';
    if (goTrackSubText) {
      goTrackSubText.textContent = isEn
        ? 'OR TAP PLAY • 1989 → 2027'
        : 'หรือกดปุ่มเล่น • 1989 → 2027';
    }
    if (gateStatusText) {
      gateStatusText.textContent = isEn
        ? 'WebGPU 3D Engine ready — slide or tap GO to launch.'
        : 'เอนจิน 3 มิติ WebGPU พร้อมแล้ว เลื่อนหรือแตะ GO เพื่อเริ่มชมได้เลยค่ะ';
    }
  }

  // ==========================================================================
  // 6. PORTALS RAIL & CARD RENDERER (1:1 DRAGGABLE + CLICK SUPPORT)
  // ==========================================================================
  let railSuppressClickUntil = 0;

  function selectPortal(idx) {
    const safeIdx = ((Number(idx) || 0) % PORTALS_CATALOG.length + PORTALS_CATALOG.length) % PORTALS_CATALOG.length;
    state.activePortalIndex = safeIdx;
    const p = PORTALS_CATALOG[safeIdx];
    diamondPortal.setPortalAccent(p);
    renderPortalsRailAndCard();
  }

  function renderPortalsRailAndCard() {
    const indexCol = document.getElementById('portalIndexCol');
    const railWrap = document.getElementById('portalRailWrap');
    const cardEl = document.getElementById('liquidCard2026');
    const cardBody = document.getElementById('liquidCardBody');
    if (!indexCol || !railWrap || !cardEl || !cardBody) return;

    const isEn = state.lang === 'en';
    const curIdx = state.activePortalIndex;
    const p = PORTALS_CATALOG[curIdx] || PORTALS_CATALOG[0];

    railWrap.style.setProperty('--active-tab', String(curIdx));
    cardEl.style.setProperty('--portal-accent', p.accentColor);

    indexCol.innerHTML = PORTALS_CATALOG.map((item, idx) => {
      const active = idx === curIdx;
      const lbl = isEn ? item.shortLabelEN : item.shortLabelTH;
      return `
        <button
          type="button"
          data-portal-tab="${idx}"
          class="portal-idx-btn ${active ? 'is-active' : ''}"
          aria-selected="${active ? 'true' : 'false'}"
        >
          <span class="font-mono-clean text-[9.5px] opacity-75">${item.num}</span>
          <span class="text-[11px] sm:text-xs font-semibold truncate max-w-full">${lbl}</span>
        </button>
      `;
    }).join('');

    indexCol.querySelectorAll('[data-portal-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (performance.now() < railSuppressClickUntil) return;
        const idx = parseInt(btn.getAttribute('data-portal-tab') || '0', 10);
        selectPortal(idx);
      });
    });

    const href = buildPortalHref(p);
    const targetAttr = p.external ? ' target="_blank" rel="noopener noreferrer"' : '';
    cardBody.innerHTML = `
      <div class="flex items-center justify-between gap-2 font-mono-clean text-[10px] tracking-[0.16em] uppercase" style="color:var(--lg-text-secondary);">
        <span>${isEn ? p.badgeEN : p.badgeTH}</span>
        <span>${p.num} / 03</span>
      </div>
      <h2 class="font-display text-xl sm:text-2xl font-bold m-0" style="color:var(--lg-text-primary);">
        ${isEn ? p.titleEN : p.titleTH}
      </h2>
      <p class="text-xs sm:text-sm leading-relaxed m-0" style="color:var(--lg-text-secondary);">
        ${isEn ? p.descEN : p.descTH}
      </p>
      <div class="pt-1 flex flex-wrap items-center justify-between gap-3">
        <a
          id="portalPrimaryCta"
          href="${href}"${targetAttr}
          draggable="false"
          class="liquid-cta-primary"
          style="--cta-pct:0.10;--cta-x:0px;"
        >
          <span class="liquid-cta-wake" aria-hidden="true"></span>
          <span class="liquid-cta-orb lg-lens liquid-cta-orb.is-snapping" aria-hidden="true">→</span>
          <span>${isEn ? p.ctaEN : p.ctaTH}</span>
        </a>
        <span class="font-mono-clean text-[10px]" style="color:var(--lg-text-secondary);">
          ${isEn ? 'Slide orb or tap to open →' : 'เลื่อนลูกแก้วหรือแตะเพื่อเข้าสู่หน้าเว็บ →'}
        </span>
      </div>
    `;

    bindPortalCtaDrag(document.getElementById('portalPrimaryCta'), href, p.external);
  }

  function bindPortalCtaDrag(ctaEl, href, isExternal) {
    if (!ctaEl) return;
    const orb = ctaEl.querySelector('.liquid-cta-orb');
    let dragging = false;
    let moved = false;
    let pointerId = null;
    let startX = 0;
    let maxTravel = 110;

    ctaEl.addEventListener('dragstart', (e) => e.preventDefault());

    ctaEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      moved = false;
      pointerId = e.pointerId;
      startX = e.clientX;
      const r = ctaEl.getBoundingClientRect();
      maxTravel = Math.max(54, r.width - 66);
      if (orb) orb.classList.remove('is-snapping');
      ctaEl.classList.add('is-dragging');
      try {
        ctaEl.setPointerCapture(pointerId);
      } catch (_) {}
    });

    ctaEl.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const dx = Math.max(0, Math.min(maxTravel, e.clientX - startX));
      if (dx > 8) moved = true;
      const pct = 0.10 + (dx / maxTravel) * 0.90;
      ctaEl.style.setProperty('--cta-x', `${dx.toFixed(1)}px`);
      ctaEl.style.setProperty('--cta-pct', pct.toFixed(3));
    });

    const finishCta = (e, triggered) => {
      if (!dragging || (e && e.pointerId !== pointerId)) return;
      dragging = false;
      pointerId = null;
      ctaEl.classList.remove('is-dragging');
      if (orb) orb.classList.add('is-snapping');

      const curX = parseFloat(ctaEl.style.getPropertyValue('--cta-x') || '0') || 0;
      const shouldOpen = triggered || curX >= maxTravel * 0.62;
      ctaEl.style.setProperty('--cta-x', '0px');
      ctaEl.style.setProperty('--cta-pct', '0.10');

      if (shouldOpen) {
        if (isExternal) {
          window.open(href, '_blank', 'noopener,noreferrer');
        } else {
          window.location.href = href;
        }
      }
    };

    ctaEl.addEventListener('pointerup', (e) => finishCta(e, false));
    ctaEl.addEventListener('pointercancel', (e) => finishCta(e, false));
    ctaEl.addEventListener('click', (e) => {
      if (moved) {
        e.preventDefault();
        return;
      }
      if (!isExternal) {
        e.preventDefault();
        window.location.href = href;
      }
    });
  }

  // ==========================================================================
  // 7. PHASE TRANSITIONS & CINEMA ORCHESTRATION
  // ==========================================================================
  let prologueElapsed = 0.0;
  let prologueExtraSec = 0.0;
  let takeoffElapsed = 0.0;
  let lastSubtitleText = '';

  function setPhaseFlags(phaseName) {
    state.phase = phaseName;
    const inCinema =
      phaseName === 'paper_prologue' ||
      phaseName === 'orbital_takeoff' ||
      phaseName === 'cinema_descent';
    const inPortals = phaseName === 'portals';

    if (pearlGateEl) {
      pearlGateEl.classList.toggle('hidden-gate', phaseName !== 'pearl_gate');
    }
    if (cinemaHudEl) {
      cinemaHudEl.classList.toggle('active', inCinema || inPortals);
    }
    if (portalsOverlayEl) {
      portalsOverlayEl.classList.toggle('interactive', inPortals);
      portalsOverlayEl.setAttribute('aria-hidden', inPortals ? 'false' : 'true');
    }
    document.body.classList.toggle('cinema-letterbox', inCinema);
    document.body.classList.toggle('portals-active', inPortals);
  }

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
    audio.unlockAllAudioOnGesture();
    state.audioOn = true;
    syncAudioUi();

    prologueElapsed = 0.0;
    prologueExtraSec = 0.0;
    takeoffElapsed = 0.0;
    state.autoFly = false;
    state.progress = 0.0;
    state.midProgress = 0.0;
    state.targetProgress = 0.0;
    state.cinemaElapsed = 0.0;
    state.impactTriggered = false;
    state.impactPulse = 0.0;
    state.impactShock = 0.0;

    setPhaseFlags('paper_prologue');
    cameraDirector.captureTakeoffStart(null, true);
    audio.playImaxGoDropSfx();
    audio.startPrologueCinemaBed();

    if (openingCreditEl) openingCreditEl.classList.add('show');

    audio.playPrologueNarration({
      fromGesture: true,
      onBlocked: () => {},
      onPlaying: () => {},
      onEnded: () => {}
    });
  }

  function beginOrbitalTakeoffFromPrologue() {
    if (state.phase === 'orbital_takeoff') return;
    if (openingCreditEl) openingCreditEl.classList.remove('show');
    takeoffElapsed = 0.0;
    setPhaseFlags('orbital_takeoff');
    audio.crossfadePrologueToOrbitalLaunch();
    audio.prewarmWelcomeVoice();
  }

  function beginCinemaDescentFromTakeoff() {
    if (state.phase === 'cinema_descent') return;
    setPhaseFlags('cinema_descent');
    cameraDirector.snapToCinemaStart(performance.now() * 0.001);
    aeroDrone.handoffToCinema(cameraDirector.currentLookPos);
    audio.startKeynoteWelcomeExperience({ keepBgm: true, keepDrone: true });
  }

  function jumpDirectlyToPortals() {
    if (openingCreditEl) openingCreditEl.classList.remove('show');
    setPhaseFlags('portals');
    cameraDirector.snapToPortals();
    selectPortal(state.activePortalIndex);
    if (!state.audioOn) {
      state.audioOn = true;
      syncAudioUi();
      audio.unlockAllAudioOnGesture();
      audio.startMasterCinemaBgm({ restart: false, ducked: false });
    }
  }

  function replayFullJourney() {
    audio.stopAllAudio(false);
    state.audioOn = true;
    syncAudioUi();
    startExperienceFromGate(true);
  }

  // ==========================================================================
  // 8. INTERACTIVE CONTROLS (GO SLIDER, QUALITY SLIDER, THEME SWITCH, HUD)
  // ==========================================================================
  function bindGateControls() {
    // GO Orb Slider + Tap
    if (goHeroTrack && btnGoOrb) {
      let dragging = false;
      let moved = false;
      let pid = null;
      let startX = 0;
      let maxTravel = 240;

      const setKnob = (dx) => {
        const clamped = Math.max(0, Math.min(maxTravel, dx));
        const pct = 0.08 + (clamped / Math.max(1, maxTravel)) * 0.92;
        goHeroTrack.style.setProperty('--slide-pct', pct.toFixed(3));
        btnGoOrb.style.setProperty('--knob-x', `${clamped.toFixed(1)}px`);
      };

      goHeroTrack.addEventListener('pointerdown', (e) => {
        if (!state.assetsLoaded) return;
        dragging = true;
        moved = false;
        pid = e.pointerId;
        startX = e.clientX;
        const r = goHeroTrack.getBoundingClientRect();
        maxTravel = Math.max(120, r.width - 96);
        btnGoOrb.classList.remove('is-snapping');
        btnGoOrb.classList.add('is-dragging');
        try {
          goHeroTrack.setPointerCapture(pid);
        } catch (_) {}
      });

      goHeroTrack.addEventListener('pointermove', (e) => {
        if (!dragging || e.pointerId !== pid) return;
        const dx = e.clientX - startX;
        if (dx > 10) moved = true;
        setKnob(dx);
        if (dx >= maxTravel * 0.65) {
          dragging = false;
          pid = null;
          btnGoOrb.classList.remove('is-dragging');
          btnGoOrb.classList.add('is-snapping');
          setKnob(0);
          startExperienceFromGate(false);
        }
      });

      const endGoDrag = (e) => {
        if (!dragging || (e && e.pointerId !== pid)) return;
        dragging = false;
        pid = null;
        btnGoOrb.classList.remove('is-dragging');
        btnGoOrb.classList.add('is-snapping');
        setKnob(0);
        if (!moved) {
          startExperienceFromGate(false);
        }
      };

      goHeroTrack.addEventListener('pointerup', endGoDrag);
      goHeroTrack.addEventListener('pointercancel', endGoDrag);
      btnGoOrb.addEventListener('click', () => {
        if (!moved && state.assetsLoaded) startExperienceFromGate(false);
      });
    }

    // Quality Slider (ECO / HIGH / ULTRA)
    const qSlider = document.getElementById('gateQualitySlider');
    if (qSlider) {
      let qDrag = false;
      let qPid = null;
      const tiers = ['eco', 'high', 'ultra'];

      const applyRatio = (clientX, snap) => {
        const r = qSlider.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
        const idx = ratio < 0.30 ? 0 : ratio < 0.70 ? 1 : 2;
        const fill = document.getElementById('gateQualityFill');
        const thumb = document.getElementById('gateQualityThumb');
        const pct = snap ? (idx === 0 ? 8 : idx === 1 ? 50 : 92) : Math.max(6, Math.min(96, ratio * 100));
        if (fill) fill.style.width = `${pct}%`;
        if (thumb) thumb.style.left = `${pct}%`;
        if (snap) {
          state.userOverrodeQuality = true;
          engine.applyQualityProfile(tiers[idx]);
          syncQualityUi();
        }
      };

      qSlider.addEventListener('pointerdown', (e) => {
        qDrag = true;
        qPid = e.pointerId;
        qSlider.classList.add('is-dragging');
        try {
          qSlider.setPointerCapture(qPid);
        } catch (_) {}
        applyRatio(e.clientX, false);
      });
      qSlider.addEventListener('pointermove', (e) => {
        if (!qDrag || e.pointerId !== qPid) return;
        applyRatio(e.clientX, false);
      });
      const finishQ = (e) => {
        if (!qDrag || (e && e.pointerId !== qPid)) return;
        qDrag = false;
        qPid = null;
        qSlider.classList.remove('is-dragging');
        applyRatio(e.clientX, true);
      };
      qSlider.addEventListener('pointerup', finishQ);
      qSlider.addEventListener('pointercancel', finishQ);
    }

    // Cycle Tier button
    const btnCycle = document.getElementById('btnCycleTierGate');
    if (btnCycle) {
      btnCycle.addEventListener('click', () => {
        const order = ['eco', 'high', 'ultra'];
        const cur = engine.getQualityTier();
        const next = order[(order.indexOf(cur) + 1) % order.length];
        state.userOverrodeQuality = true;
        engine.applyQualityProfile(next);
        syncQualityUi();
      });
    }

    // Theme Switch (Light / Dark)
    const themeBtn = document.getElementById('btnThemeSwitch');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        applyThemeUi();
        renderPortalsRailAndCard();
      });
    }

    // Language Buttons
    document.getElementById('btnLangTh')?.addEventListener('click', () => {
      state.lang = 'th';
      applyLanguageUi();
    });
    document.getElementById('btnLangEn')?.addEventListener('click', () => {
      state.lang = 'en';
      applyLanguageUi();
    });

    // Gate Quick Play, CC, Audio, Skip
    document.getElementById('btnGateQuickPlay')?.addEventListener('click', () => startExperienceFromGate(false));
    document.getElementById('btnGateSparkleCC')?.addEventListener('click', () => {
      state.subtitlesOn = !state.subtitlesOn;
      applyLanguageUi();
    });
    document.getElementById('btnGateAudioWave')?.addEventListener('click', () => {
      state.audioOn = !state.audioOn;
      if (state.audioOn) {
        audio.unlockAllAudioOnGesture();
        audio.resumeMasterCinemaBgm();
      } else {
        audio.stopAllAudio(false);
      }
      syncAudioUi();
    });
    document.getElementById('btnGateSkip')?.addEventListener('click', jumpDirectlyToPortals);

    // HUD Controls
    document.getElementById('btnToggleAudio')?.addEventListener('click', () => {
      state.audioOn = !state.audioOn;
      if (state.audioOn) {
        audio.unlockAllAudioOnGesture();
        audio.resumeMasterCinemaBgm();
      } else {
        audio.stopAllAudio(false);
      }
      syncAudioUi();
    });
    document.getElementById('btnToggleSubtitles')?.addEventListener('click', () => {
      state.subtitlesOn = !state.subtitlesOn;
      applyLanguageUi();
    });
    document.getElementById('btnToggleQuality')?.addEventListener('click', () => {
      const order = ['eco', 'high', 'ultra'];
      const cur = engine.getQualityTier();
      const next = order[(order.indexOf(cur) + 1) % order.length];
      state.userOverrodeQuality = true;
      engine.applyQualityProfile(next);
      syncQualityUi();
    });
    document.getElementById('btnToggleFullscreen')?.addEventListener('click', () => {
      try {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      } catch (_) {}
    });
    document.getElementById('btnReplayCinema')?.addEventListener('click', replayFullJourney);
    document.getElementById('btnSkipIntro')?.addEventListener('click', jumpDirectlyToPortals);

    // Portal Footer Buttons
    document.getElementById('btnPortalThemeQuick')?.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyThemeUi();
      renderPortalsRailAndCard();
    });
    document.getElementById('btnReplayFlight')?.addEventListener('click', replayFullJourney);
    document.getElementById('btnOpenIpModal')?.addEventListener('click', () => {
      showToast(
        state.lang === 'en'
          ? '© 2026–2027 Rajavithi Hospital COE • NASA 3D Assets CC-BY-4.0'
          : '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ รพ.ราชวิถี • NASA 3D CC-BY-4.0'
      );
    });

    // Pointer Parallax
    window.addEventListener(
      'pointermove',
      (e) => {
        const w = Math.max(1, window.innerWidth || 1);
        const h = Math.max(1, window.innerHeight || 1);
        state.rawMouseX = (e.clientX / w) * 2.0 - 1.0;
        state.rawMouseY = (e.clientY / h) * 2.0 - 1.0;
      },
      { passive: true }
    );
  }

  // ==========================================================================
  // 9. SUBTITLE SYNCHRONIZATION & MAIN 60 FPS RENDER LOOP
  // ==========================================================================
  function updateSubtitles(tSec) {
    if (!subtitleBarEl) return;
    if (!state.subtitlesOn || state.phase === 'pearl_gate') {
      subtitleBarEl.classList.remove('visible');
      lastSubtitleText = '';
      return;
    }

    let text = '';
    if (state.phase === 'paper_prologue') {
      const cue =
        PROLOGUE_SUBTITLES.find((c) => tSec >= c.start && tSec < c.end) ||
        PROLOGUE_SUBTITLES[PROLOGUE_SUBTITLES.length - 1];
      text = state.lang === 'en' ? cue.en : cue.th;
    } else {
      const nar = audio.getNarrationState();
      const pos = nar && nar.active ? nar.currentTime : Math.min(104, tSec);
      const cue =
        UNIFIED_SUBTITLES.find((c) => pos >= c.start && pos < c.end) ||
        UNIFIED_SUBTITLES[UNIFIED_SUBTITLES.length - 1];
      text = state.lang === 'en' ? cue.en : cue.th;
    }

    if (text && text !== lastSubtitleText) {
      lastSubtitleText = text;
      subtitleBarEl.textContent = text;
    }
    subtitleBarEl.classList.toggle('visible', Boolean(text));
  }

  let lastFrameMs = performance.now();
  let totalElapsedSec = 0.0;
  let fpsAccumFrames = 0;
  let fpsAccumMs = 0.0;

  function renderLoop(nowMs) {
    requestAnimationFrame(renderLoop);
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastFrameMs) * 0.001));
    lastFrameMs = nowMs;
    totalElapsedSec += dt;

    // FPS Readout
    fpsAccumFrames += 1;
    fpsAccumMs += dt * 1000.0;
    if (fpsAccumMs >= 600) {
      const fps = Math.max(1, Math.round((fpsAccumFrames * 1000.0) / fpsAccumMs));
      const fpsEl = document.getElementById('fpsReadout');
      if (fpsEl) fpsEl.textContent = `${fps} FPS`;
      fpsAccumFrames = 0;
      fpsAccumMs = 0.0;
    }

    // Smooth pointer parallax
    state.smoothMouseX += (state.rawMouseX - state.smoothMouseX) * (1.0 - Math.exp(-dt * 4.5));
    state.smoothMouseY += (state.rawMouseY - state.smoothMouseY) * (1.0 - Math.exp(-dt * 4.5));

    everestWorld.syncResponsiveScale(engine.getViewportAspect());
    diamondPortal.syncResponsiveScale(engine.getViewportAspect());

    const lensReadout = document.getElementById('lensReadout');
    const altReadout = document.getElementById('altReadout');

    if (state.phase === 'pearl_gate') {
      const idleCam = cameraDirector.updateIdleFrame(totalElapsedSec);
      everestWorld.updatePaperPrologue({
        dt,
        t: totalElapsedSec,
        prologueData: null,
        cameraPos: idleCam.camPos
      });
      spaceDataCenter.updateIdle({
        dt,
        t: totalElapsedSec,
        cameraPos: idleCam.camPos,
        chargeProgress: 0.0
      });
      aeroDrone.updateIdlePose({
        dt,
        t: totalElapsedSec,
        idlePose: idleCam,
        chargeProgress: 0.0,
        camPos: idleCam.camPos
      });
      diamondPortal.updateIdle();
      engine.updateActLighting({
        dronePos: idleCam.dronePos,
        sunsetStr: 1.0,
        auroraEnv: 0.0,
        spaceMode: 0.0,
        reentryHeat: 0.0,
        darkFactor: 0.0
      });
      engine.renderFrame({
        timeSec: totalElapsedSec,
        warmGrade: 1.0,
        spaceMode: 0.0
      });
      updateSubtitles(totalElapsedSec);
      return;
    }

    if (state.phase === 'paper_prologue') {
      prologueElapsed += dt;
      if (prologueElapsed > PAPER_PROLOGUE_DURATION) {
        prologueExtraSec += dt;
      }
      const u = clamp01(prologueElapsed / PAPER_PROLOGUE_DURATION);
      const pData = cameraDirector.updatePaperPrologueFrame(
        u,
        totalElapsedSec,
        prologueExtraSec,
        dt
      );
      everestWorld.updatePaperPrologue({
        dt,
        t: totalElapsedSec,
        prologueData: pData,
        cameraPos: pData.camPos
      });
      spaceDataCenter.updateIdle({
        dt,
        t: totalElapsedSec,
        cameraPos: pData.camPos,
        chargeProgress: u * 0.4
      });
      diamondPortal.updateIdle();
      audio.updatePrologueWindAudio(pData.blizzardIntensity || 0.0, true);

      if (lensReadout) lensReadout.textContent = '1989 PROLOGUE • 65mm';
      if (altReadout) altReadout.textContent = 'EVEREST 8.8 KM';

      if (whiteoutOverlayEl) {
        whiteoutOverlayEl.style.opacity = String(clamp01((pData.stormWhiteout || 0.0) * 0.65));
      }

      engine.updateActLighting({
        dronePos: pData.paperPos,
        sunsetStr: 1.0,
        auroraEnv: 0.0,
        spaceMode: 0.0,
        reentryHeat: 0.0,
        darkFactor: 0.0
      });
      engine.renderFrame({
        timeSec: totalElapsedSec,
        warmGrade: 1.0,
        spaceMode: 0.0
      });
      updateSubtitles(prologueElapsed);

      if (prologueElapsed >= PAPER_PROLOGUE_DURATION + 1.2) {
        beginOrbitalTakeoffFromPrologue();
      }
      return;
    }

    if (whiteoutOverlayEl) whiteoutOverlayEl.style.opacity = '0';

    if (state.phase === 'orbital_takeoff') {
      takeoffElapsed += dt;
      const u = clamp01(takeoffElapsed / ORBITAL_TAKEOFF_DURATION);
      const tData = cameraDirector.updateTakeoffFrame(u, totalElapsedSec, dt);

      everestWorld.updateOrbitalReveal({
        t: totalElapsedSec,
        cameraPos: camera.position,
        reveal01: tData.everestReveal
      });
      spaceDataCenter.updateLaunch({
        dt,
        t: totalElapsedSec,
        cameraPos: camera.position,
        cloudBreach: tData.cloudBreach,
        sonicShock: tData.sonicShock,
        spaceFade: tData.spaceFade,
        fiberPower: tData.fiberPower,
        aoPatPower: tData.aoPatPower,
        beaconPower: tData.beaconPower,
        uplinkPower: tData.uplinkPower,
        oislPower: tData.oislPower,
        returnBeamPower: tData.returnBeamPower
      });
      aeroDrone.updateTakeoffPose({
        dt,
        t: totalElapsedSec,
        takeoffData: tData,
        camPos: camera.position
      });
      diamondPortal.updateIdle();
      audio.updateOrbitalLaunchAudio(tData);
      audio.setVacuumSilenceFactor(tData.cameraSpaceMode);

      if (lensReadout) {
        lensReadout.textContent =
          tData.takeoffStage === 'oisl_datacenter'
            ? 'SPACE DATA CENTER • OISL'
            : tData.takeoffStage === 'orbital_breath_hold'
              ? 'ORBITAL ZERO-G HOLD'
              : 'GROUND COMPLEX • OGS';
      }
      if (altReadout) {
        altReadout.textContent = tData.cameraSpaceMode > 0.45 ? 'LEO 558 KM' : 'ALT 9 KM';
      }

      engine.updateActLighting({
        dronePos: tData.dronePos,
        sunsetStr: 1.0 - tData.cameraSpaceMode * 0.65,
        auroraEnv: 0.0,
        spaceMode: tData.cameraSpaceMode,
        reentryHeat: tData.reentryHeat,
        darkFactor: 0.0
      });
      engine.renderFrame({
        timeSec: totalElapsedSec,
        warmGrade: 1.0 - tData.cameraSpaceMode * 0.7,
        spaceMode: tData.cameraSpaceMode,
        sunGlare: spaceDataCenter.getSunGlare()
      });
      updateSubtitles(totalElapsedSec);

      if (takeoffElapsed >= ORBITAL_TAKEOFF_DURATION) {
        beginCinemaDescentFromTakeoff();
      }
      return;
    }

    // cinema_descent or portals
    const isPortals = state.phase === 'portals';
    state.cinemaElapsed += dt;
    if (!isPortals) {
      state.progress = Math.min(1.0, state.progress + dt * 0.055);
      if (state.progress >= 1.0) {
        setPhaseFlags('portals');
        renderPortalsRailAndCard();
      }
    }

    const p = isPortals ? 1.0 : state.progress;
    const cData = cameraDirector.updateCinemaFrame({
      dt,
      t: totalElapsedSec,
      p,
      onHeartImpact: () => {
        audio.playHeartImpactSfx();
      }
    });

    const auroraEnv = isPortals ? 0.65 : smoother01((p - 0.65) / 0.25);
    const darkFactor = isPortals ? 0.45 : smoother01((p - 0.70) / 0.25);

    everestWorld.updateCinema({
      t: totalElapsedSec,
      p,
      cameraPos: cData.camPos,
      auroraEnv,
      darkFactor,
      thermoAurora: cData.thermoAurora,
      mesospherePlasma: cData.mesospherePlasma,
      stratoOzone: cData.stratoOzone,
      tropoCloud: cData.tropoCloud,
      tropoCloudBreach: cData.tropoCloudBreach,
      tropoCloudShock: cData.tropoCloudShock
    });
    spaceDataCenter.updateCinema();
    aeroDrone.updateCinemaPose({
      dt,
      t: totalElapsedSec,
      p,
      activeShot: cData.activeShot,
      showFlyingDrone: cData.showFlyingDrone,
      droneVisibleFactor: cData.droneVisibleFactor,
      droneWorldPos: cData.droneWorldPos,
      droneLookTarget: cData.droneLookTarget,
      droneScaleTarget: cData.droneScaleTarget,
      camPos: cData.camPos,
      scrollVel: 0.0,
      auroraEnv,
      snowWindIntensity: cData.snowWindIntensity,
      thermoAurora: cData.thermoAurora,
      mesospherePlasma: cData.mesospherePlasma,
      stratoOzone: cData.stratoOzone,
      tropoCloud: cData.tropoCloud
    });

    const carryEase = smoother01((p - 0.805) / 0.175);
    diamondPortal.updateCinema({
      t: totalElapsedSec,
      p,
      auroraIn: auroraEnv,
      auroraEnv,
      darkFactor,
      impactPulse: state.impactPulse,
      impactShock: state.impactShock,
      smoothMouseX: state.smoothMouseX,
      smoothMouseY: state.smoothMouseY,
      safeDiamondZ: cameraDirector.getSafeDiamondZ(carryEase),
      aspect: engine.getViewportAspect()
    });

    if (lensReadout) {
      lensReadout.textContent = isPortals
        ? 'ORGAN CLOUD 2.0 • PORTALS'
        : (cData.atmoLayer && cData.atmoLayer.nameEn) || 'DESCENT';
    }
    if (altReadout) {
      altReadout.textContent = isPortals
        ? 'SANCTUARY'
        : `${Math.round(cData.atmoAltKm || 0)} KM`;
    }

    if (cutFlashOverlayEl) {
      cutFlashOverlayEl.style.opacity = String(clamp01(state.cutFlash));
    }
    if (sceneFadeVeilEl) {
      sceneFadeVeilEl.style.opacity = '0';
    }
    if (dayScrimEl) {
      dayScrimEl.style.opacity = String(clamp01(darkFactor * 0.35));
    }

    engine.updateActLighting({
      dronePos: cData.droneWorldPos,
      sunsetStr: 0.3,
      auroraEnv,
      spaceMode: 1.0 - smoother01((p - 0.12) / 0.32),
      reentryHeat: cData.mesospherePlasma * 0.65,
      darkFactor
    });
    engine.renderFrame({
      timeSec: totalElapsedSec,
      warmGrade: 0.35,
      auroraEnv,
      darkFactor,
      spaceMode: 1.0 - smoother01((p - 0.12) / 0.32)
    });
    updateSubtitles(totalElapsedSec);
  }

  // ==========================================================================
  // 10. INITIALIZATION & WATCHDOG HANDOFF
  // ==========================================================================
  void QUALITY_PROFILES;
  void renderer;
  void scene;
  void camera;

  bindGateControls();
  applyThemeUi();
  applyLanguageUi();
  syncQualityUi();
  syncAudioUi();
  setPhaseFlags('pearl_gate');

  fetchPersistentVisitorCount(document.getElementById('gateVisitorCount'));

  window.__COERJ_MAIN_BOOTED = true;
  if (gateStatusText) {
    gateStatusText.textContent =
      state.lang === 'en'
        ? 'Loading 3D models & compiling WebGPU shaders...'
        : 'กำลังโหลดโมเดล 3 มิติและคอมไพล์เชดเดอร์ WebGPU...';
  }

  requestAnimationFrame(renderLoop);

  try {
    await Promise.allSettled([
      everestWorld.waitForReady(),
      spaceDataCenter.waitForReady()
    ]);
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

  state.assetsLoaded = true;
  syncGateReadyUi();
  void BUILD_TAG;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    bootOrganCloud().catch((err) => {
      if (typeof window.__COERJ_REPORT_BOOT_ERR === 'function') {
        window.__COERJ_REPORT_BOOT_ERR('[BUILD 20:38 | boot] ' + ((err && err.message) || String(err)));
      }
    });
  });
} else {
  bootOrganCloud().catch((err) => {
    if (typeof window.__COERJ_REPORT_BOOT_ERR === 'function') {
      window.__COERJ_REPORT_BOOT_ERR('[BUILD 20:38 | boot] ' + ((err && err.message) || String(err)));
    }
  });
}
