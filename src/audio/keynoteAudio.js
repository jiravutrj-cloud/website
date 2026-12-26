/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/audio/keynoteAudio.js (Module 9 of 10 — Pure 1,550 nm FSO
 *           Photonic Space Telecom & 24kHz Studio AI Voice Engine)
 * Build   : BUILD 19:30 (100% Full Clean Code — Continuous Apple Keynote
 *           Narration + 128 BPM Festival Space EDM + 1989 Poetic Piano +
 *           124 BPM Keynote BGM + ZERO Aircraft/Jet Sounds)
 * ============================================================================
 */

import { ENGINE_CONFIG, VOICE_PACKS } from '../config.js';

// ============================================================================
// 1. MUSICAL PROGRESSIONS & CONTINUOUS APPLE KEYNOTE VOICE SCRIPTS
// ============================================================================

// Gentle Poetic Piano & Warm Pad Progression for 1989 Paper Airplane Prologue
const PROLOGUE_SCORE_CHORDS = [
  { pad: ['C3', 'G3', 'B3', 'E4'], notes: ['E4', 'G4', 'B4', 'D5'] },
  { pad: ['A2', 'E3', 'G3', 'C4'], notes: ['C4', 'E4', 'G4', 'B4'] },
  { pad: ['F2', 'C3', 'E3', 'A3'], notes: ['A3', 'C4', 'E4', 'G4'] },
  { pad: ['G2', 'D3', 'F#3', 'B3'], notes: ['B3', 'D4', 'G4', 'A4'] }
];

// Slowed Dark Space Phonk / Brazilian Funk 2026 Progression (108 BPM • F Minor Phrygian)
// Inspired by heavy slowed Phonk/Funk energy: saturated 808 glides + iconic Phonk Cowbell + Funk bounce
const ORBITAL_PHONK_CHORDS = [
  {
    pad: ['F2', 'C3', 'F3', 'Ab3'],
    cowbell: ['F5', null, 'F5', 'Ab5', 'G5', null, 'F5', 'Eb5', 'F5', null, 'Ab5', null, 'Bb5', 'Ab5', 'G5', 'Eb5'],
    bass: ['F1', null, null, 'F1', null, null, 'Ab1', null, 'F1', null, null, 'Eb1', null, 'F1', 'Ab1', null]
  },
  {
    pad: ['Db2', 'Ab2', 'Db3', 'F3'],
    cowbell: ['Db5', null, 'F5', 'Eb5', 'Db5', null, 'C5', null, 'Db5', 'F5', 'Ab5', null, 'G5', 'F5', 'Eb5', 'C5'],
    bass: ['Db1', null, null, 'Db1', null, null, 'Eb1', null, 'Db1', null, null, 'C1', null, 'Db1', 'F1', null]
  },
  {
    pad: ['Eb2', 'Bb2', 'Eb3', 'G3'],
    cowbell: ['Eb5', null, 'G5', 'F5', 'Eb5', null, 'C5', 'Eb5', 'G5', null, 'Bb5', 'Ab5', 'G5', null, 'F5', 'Eb5'],
    bass: ['Eb1', null, null, 'Eb1', null, null, 'G1', null, 'Eb1', null, null, 'Db1', null, 'Eb1', 'G1', null]
  },
  {
    pad: ['C2', 'G2', 'C3', 'E3'],
    cowbell: ['C5', null, 'E5', 'G5', 'Ab5', null, 'G5', 'F5', 'E5', null, 'G5', 'F5', 'E5', 'Eb5', 'D5', 'C5'],
    bass: ['C1', null, null, 'C1', null, null, 'G1', null, 'C1', null, 'G1', null, 'E1', null, 'G1', null]
  }
];

// Uplifting 124 BPM Apple Keynote BGM Progression (Everest -> Diamond Heart -> Portals)
const KEYNOTE_CHORDS = [
  { pad: ['C3', 'G3', 'B3', 'E4'], bass: 'C2' },
  { pad: ['G2', 'D3', 'A3', 'B3'], bass: 'G1' },
  { pad: ['A2', 'E3', 'G3', 'C4'], bass: 'A1' },
  { pad: ['F2', 'C3', 'G3', 'A3'], bass: 'F1' }
];
const KEYNOTE_ARP = ['C5', 'D5', 'E5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6', 'G6'];
const ARP_A = [0, 2, 3, null, 5, 3, 2, null, 6, 5, 3, null, 7, 6, 5, 3];
const ARP_B = [3, 5, 6, null, 8, 6, 5, 3, 7, null, 6, 5, 3, 2, 5, null];

// 1989 Opening Prologue Narration (Paper Airplane over Everest)
const PROLOGUE_VOICE = {
  th: {
    file: '',
    text: 'หลายปีมาแล้ว ตั้งแต่ปี 1989 เมื่อโรงพยาบาลราชวิถี สามารถผ่าตัดเปลี่ยนหัวใจ และปอดพร้อมกันเป็นแห่งแรกของประเทศไทย',
    style: 'World-class Apple Keynote opening film narrator, warm prestigious Thai female voice, intimate studio clarity, unhurried poetic cadence with quiet pride and cinematic resonance'
  },
  en: {
    file: '',
    text: 'Many years ago, since 1989, when Rajavithi Hospital achieved Thailand’s first simultaneous heart and lung transplantation.',
    style: 'World-class Apple Keynote opening film narrator, warm prestigious female voice, intimate studio clarity, unhurried poetic cadence with quiet pride and cinematic resonance'
  }
};
// Unified Continuous Single-Flow Apple Keynote Narration
// Flows seamlessly from Orbital Launch -> 5 Atmospheric Layers -> Diamond Heart -> Spatial Portals!
const UNIFIED_CONTINUOUS_VOICE = {
  th: {
    file: '',
    text: 'และในวันนี้ ปี สองพันยี่สิบเจ็ด สืบสานความเป็นที่ 1 แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ ขอต้อนรับทุกท่านเข้าสู่ ออร์แกน คลาวด์ สองจุดศูนย์ ศูนย์รวมความรู้ด้านการรับบริจาคและปลูกถ่ายอวัยวะ ที่เชื่อมโยงองค์ความรู้ทางการแพทย์จากอวกาศผ่านห้าชั้นบรรยากาศลงสู่ทุกคน สำรวจกายวิภาคสามมิติ ครบทั้งแปดอวัยวะสำคัญ เพื่อการเรียนรู้ความสำคัญอย่างลึกซึ้ง พร้อมระบบอีเลิร์นนิง ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริง ในห้องปฏิบัติการ เอไอ สกิล แล็บ รวมถึงติดตามกำหนดการประชุมวิชาการ และโครงการอบรมที่จัดต่อเนื่องทุกปี เพราะการบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึงแปดชีวิต ขอเชิญทุกท่านเลือกเข้าสู่ประสบการณ์แต่ละส่วน ทั้งเว็บไซต์หลัก ห้องปฏิบัติการ เอไอ สกิล แล็บ และกำหนดการประชุมวิชาการ ได้ที่หน้าจอนี้เลยค่ะ ขอบคุณค่ะ',
    style: 'World-class Apple Keynote world premiere presenter, warm charismatic Thai female voice, seamless continuous studio flow, effortless natural breathing and inspiring emotional crescendo'
  },
  en: {
    file: '',
    text: 'And today, in 2027, continuing our legacy as Thailand’s first, the light of medical knowledge connects across orbit, by the Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services. Welcome to Organ Cloud two point zero, your central hub for organ donation and transplantation knowledge, bridging space-age innovation through all five layers of our atmosphere to every learner. Explore three-dimensional anatomy across all eight vital organs for deeper medical understanding, practice communication and real-world clinical simulations inside our e-Learning AI Skill Lab, and follow our annual academic conferences and continuing medical training programs. Because organ donation is a profound act of generosity—one donor can give a second chance at life to up to eight people. We invite you now to explore our Website, AI Skill Lab, and Academic Program right from this portal. Thank you.',
    style: 'World-class Apple Keynote world premiere presenter, warm charismatic female voice, seamless continuous studio flow, effortless natural breathing and inspiring emotional crescendo'
  }
};

/**
 * Enforces exact studio pronunciation of "organ cloud 2.0" and "ที่ 1".
 */
function normalizeTtsPronunciation(rawText, lang = 'th') {
  const txt = String(rawText || '');
  if (!txt) return '';
  if (lang === 'en') {
    return txt
      .replace(/organ\s*cloud\s*2\.0/gi, 'Organ Cloud two point zero')
      .replace(/\b2\.0\b/g, 'two point zero');
  }
  return txt
    .replace(/organ\s*cloud\s*2\.0/gi, 'ออร์แกน คลาวด์ สองจุดศูนย์')
    .replace(/ออร์แกน\s*คลาวด์\s*2\.0/gi, 'ออร์แกน คลาวด์ สองจุดศูนย์')
    .replace(/ที่\s*1(?![0-9])/g, 'ที่หนึ่ง')
    .replace(/\b2\.0\b/g, 'สองจุดศูนย์');
}

// ============================================================================
// 2. 24kHz PCM BASE64 TO WAV BLOB CONVERTER
// ============================================================================
function pcmBase64ToWavUrl(b64, sampleRate = 24000) {
  try {
    let clean = String(b64 || '')
      .replace(/^data:audio\/[^;]+;base64,/i, '')
      .replace(/[\r\n\s]+/g, '')
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    while (clean.length % 4 !== 0) clean += '=';

    const bin = atob(clean);
    const raw = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      raw[i] = bin.charCodeAt(i);
    }

    if (
      raw.length > 44 &&
      raw[0] === 0x52 &&
      raw[1] === 0x49 &&
      raw[8] === 0x57 &&
      raw[9] === 0x41
    ) {
      return URL.createObjectURL(new Blob([raw], { type: 'audio/wav' }));
    }

    const rate = sampleRate || 24000;
    const len = raw.byteLength - (raw.byteLength % 2);
    const buf = new ArrayBuffer(44 + len);
    const dv = new DataView(buf);

    const writeStr = (offset, str) => {
      for (let j = 0; j < str.length; j++) {
        dv.setUint8(offset + j, str.charCodeAt(j));
      }
    };

    writeStr(0, 'RIFF');
    dv.setUint32(4, 36 + len, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 1, true);
    dv.setUint32(24, rate, true);
    dv.setUint32(28, rate * 2, true);
    dv.setUint16(32, 2, true);
    dv.setUint16(34, 16, true);
    writeStr(36, 'data');
    dv.setUint32(40, len, true);

    new Uint8Array(buf, 44).set(raw.subarray(0, len));
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  } catch (_) {
    return '';
  }
}

// ============================================================================
// 3. PROCEDURAL PHOTONIC & ATMOSPHERIC NOISE BUFFERS
// ============================================================================
function createPhotonicNoiseBuffers(ac) {
  const sr = ac.sampleRate || 48000;
  const len = Math.floor(sr * 3.0);

  const pinkBuf = ac.createBuffer(1, len, sr);
  const pData = pinkBuf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2.0 - 1.0;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.96900 * b2 + w * 0.1538520;
    b3 = 0.86650 * b3 + w * 0.3104856;
    b4 = 0.55000 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.0168980;
    pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.15;
    b6 = w * 0.115926;
  }

  const brownBuf = ac.createBuffer(1, len, sr);
  const brData = brownBuf.getChannelData(0);
  let lastOut = 0.0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2.0 - 1.0;
    lastOut = (lastOut + 0.022 * w) / 1.022;
    brData[i] = Math.max(-1.0, Math.min(1.0, lastOut * 3.4));
  }

  return { pinkBuf, brownBuf };
}

// ============================================================================
// 4. KEYNOTE AUDIO & PURE 1,550 NM FSO PHOTONIC SOUND ENGINE FACTORY
// ============================================================================
export function createKeynoteAudioEngine({ state, onStateChange } = {}) {
  let audioCtx = null;
  let noiseBuffers = null;
  let photonicEngine = null;
  let prologueWindEngine = null;

  let patLockTriggered = false;
  let plasmaEntryTriggered = false;

  let voiceAudioEl = null;
  let voiceToken = 0;
  let voiceUnlocked = false;
  let prologuePlaying = false;
  const audioCache = Object.create(null);
  const crossfadeTimers = [];

  // Master Continuous Cinema BGM Audio File (plays from GO click all the way to Portals!)
  let bgmAudioEl = null;
  let bgmTargetVol = 0.0;
  let bgmFadeRaf = 0;
  let bgmFileActive = false;

  // 1989 Poetic Piano Underscore State
  let prologueScoreRig = null;
  let prologueScoreGain = null;
  let prologueSeqId = null;
  let prologueStep = 0;
  let prologueBar = 0;
  let prologueScoreActive = false;

  // 128 BPM Festival / Progressive Space EDM Score State
  let orbitalScoreRig = null;
  let orbitalScoreGain = null;
  let orbitalSeqId = null;
  let orbitalStep = 0;
  let orbitalBar = 0;
  let orbitalScoreActive = false;

  // 124 BPM Apple Keynote BGM State
  let keynoteRig = null;
  let keynoteMasterGain = null;
  let keynoteSeqId = null;
  let keynoteStep = 0;
  let keynoteBar = 0;

  try {
    voiceAudioEl = new Audio();
    voiceAudioEl.playsInline = true;
  } catch (_) {
    voiceAudioEl = null;
  }

  try {
    bgmAudioEl = new Audio();
    bgmAudioEl.playsInline = true;
    bgmAudioEl.loop = true;
    bgmAudioEl.preload = 'auto';
    bgmAudioEl.volume = 0.0;
    const rawBgmUrl =
      (typeof window !== 'undefined' && window.__COERJ_BGM_URL) || './audio/bgm.mp3';
    bgmAudioEl.src = rawBgmUrl;
  } catch (_) {
    bgmAudioEl = null;
  }

  function fadeMasterBgmVolume(targetVol, durationSec = 0.8) {
    if (!bgmAudioEl) return;
    bgmTargetVol = Math.max(0.0, Math.min(1.0, Number(targetVol) || 0.0));
    if (bgmFadeRaf) cancelAnimationFrame(bgmFadeRaf);

    const startVol = bgmAudioEl.volume;
    const startMs = performance.now();
    const durMs = Math.max(60, (Number(durationSec) || 0.8) * 1000);

    const stepFade = (nowMs) => {
      if (!bgmAudioEl) return;
      const frac = Math.min(1.0, (nowMs - startMs) / durMs);
      const ease = frac * frac * (3.0 - 2.0 * frac);
      bgmAudioEl.volume = Math.max(0.0, Math.min(1.0, startVol + (bgmTargetVol - startVol) * ease));
      if (frac < 1.0) {
        bgmFadeRaf = requestAnimationFrame(stepFade);
      } else {
        bgmFadeRaf = 0;
        if (bgmTargetVol <= 0.002 && !bgmFileActive) {
          try {
            bgmAudioEl.pause();
          } catch (_) {}
        }
      }
    };
    bgmFadeRaf = requestAnimationFrame(stepFade);
  }

  function startMasterCinemaBgm({ restart = false, ducked = false } = {}) {
    if (!bgmAudioEl) return false;
    try {
      const rawBgmUrl =
        (typeof window !== 'undefined' && window.__COERJ_BGM_URL) || './audio/bgm.mp3';
      if (!bgmAudioEl.src || bgmAudioEl.src.indexOf(rawBgmUrl.replace('./', '')) === -1) {
        bgmAudioEl.src = rawBgmUrl;
      }
      if (restart) {
        try {
          bgmAudioEl.currentTime = 0;
        } catch (_) {}
      }
      bgmAudioEl.muted = false;
      bgmFileActive = true;
      state.bgmActive = true;
      const goalVol = ducked ? 0.24 : 0.56;
      const p = bgmAudioEl.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          fadeMasterBgmVolume(goalVol, restart ? 1.4 : 0.75);
        }).catch((err) => {
          console.warn('[keynoteAudio] Master BGM file play notice (upload ./audio/bgm.mp3):', err);
        });
      } else {
        fadeMasterBgmVolume(goalVol, restart ? 1.4 : 0.75);
      }
      notifyChange();
      return true;
    } catch (_) {
      return false;
    }
  }

  function resumeMasterCinemaBgm() {
    if (!bgmAudioEl) return;
    startMasterCinemaBgm({ restart: false, ducked: Boolean(state.voicePlaying || prologuePlaying) });
  }

  function stopMasterCinemaBgm(fadeSec = 0.45, resetTime = false) {
    bgmFileActive = false;
    if (!bgmAudioEl) return;
    fadeMasterBgmVolume(0.0, fadeSec);
    if (resetTime) {
      setTimeout(() => {
        if (!bgmFileActive && bgmAudioEl) {
          try {
            bgmAudioEl.pause();
            bgmAudioEl.currentTime = 0;
          } catch (_) {}
        }
      }, Math.round(Math.max(0.08, fadeSec) * 1000) + 60);
    }
  }

  function notifyChange() {
    if (typeof onStateChange === 'function') {
      try {
        onStateChange();
      } catch (_) {}
    }
  }

  function clearCrossfadeTimers() {
    while (crossfadeTimers.length > 0) {
      clearTimeout(crossfadeTimers.pop());
    }
  }

  function ensureAudioCtx() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      if (!noiseBuffers && audioCtx) {
        noiseBuffers = createPhotonicNoiseBuffers(audioCtx);
      }
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function unlockAllAudioOnGesture() {
    ensureAudioCtx();
    const ToneLib = window.Tone;
    if (ToneLib && typeof ToneLib.start === 'function') {
      try {
        const tp = ToneLib.start();
        if (tp && typeof tp.catch === 'function') tp.catch(() => {});
      } catch (_) {}
    }

    if (!voiceUnlocked && voiceAudioEl) {
      voiceUnlocked = true;
      try {
        voiceAudioEl.muted = true;
        voiceAudioEl.src = ENGINE_CONFIG.SILENT_WAV;
        const vp = voiceAudioEl.play();
        if (vp && typeof vp.then === 'function') {
          vp.then(() => {
            try {
              voiceAudioEl.pause();
              voiceAudioEl.currentTime = 0;
            } catch (_) {}
            voiceAudioEl.muted = false;
          }).catch(() => {
            voiceAudioEl.muted = false;
          });
        } else {
          voiceAudioEl.muted = false;
        }
      } catch (_) {
        try {
          voiceAudioEl.muted = false;
        } catch (__) {}
      }
    }
  }

  // --------------------------------------------------------------------------
  // 4A-1. CONTINUOUS MASTER BGM FILE TRACK (REPLACES PROCEDURAL TONE.JS BGM)
  // --------------------------------------------------------------------------
  function ensurePrologueScoreSynth() {
    return false;
  }

  async function startPrologueCinemaBed() {
    // Launch the single continuous cinema audio file right on GO click!
    startMasterCinemaBgm({ restart: true, ducked: true });
  }

  function stopPrologueCinemaBed(fadeSec = 0.65) {
    // Keep the continuous cinema BGM track playing seamlessly across all acts!
    void fadeSec;
    prologueScoreActive = false;
  }

  // --------------------------------------------------------------------------
  // 4A-2. ORBITAL ACT SCORE BRIDGE (SEAMLESS CONTINUATION OF MASTER BGM FILE)
  // --------------------------------------------------------------------------
  function ensureOrbitalScoreSynth() {
    return false;
  }

  async function startOrbitalCinemaScore(ambientOnly = false) {
    void ambientOnly;
    orbitalScoreActive = true;
    state.audioOn = true;
    if (!bgmFileActive || (bgmAudioEl && bgmAudioEl.paused)) {
      startMasterCinemaBgm({ restart: false, ducked: Boolean(state.voicePlaying) });
    } else {
      fadeMasterBgmVolume(state.voicePlaying ? 0.24 : 0.56, 0.9);
    }
    notifyChange();
  }

  function stopOrbitalCinemaScore(fadeSec = 0.65) {
    void fadeSec;
    orbitalScoreActive = false;
  }

  function startOrbitalAmbientIfUnlocked() {
    if (!voiceUnlocked) return;
    if (!bgmFileActive) startMasterCinemaBgm({ restart: false, ducked: false });
  }

  function duckOrbitalScore(targetVol, rampSec = 0.45) {
    if (!bgmFileActive) return;
    const mapped = targetVol < 0.22 ? 0.24 : 0.56;
    fadeMasterBgmVolume(mapped, rampSec);
  }

  // --------------------------------------------------------------------------
  // 4A-3. CINEMA & PORTALS SCORE BRIDGE (SEAMLESS CONTINUATION OF MASTER BGM)
  // --------------------------------------------------------------------------
  function ensureKeynoteBgmSynth() {
    return false;
  }

  async function startKeynoteBgm(startVol = 0.001, rampSec = 1.2, goalVol = 0.24) {
    void startVol;
    void goalVol;
    if (!bgmFileActive || (bgmAudioEl && bgmAudioEl.paused)) {
      startMasterCinemaBgm({ restart: false, ducked: Boolean(state.voicePlaying) });
    } else {
      fadeMasterBgmVolume(state.voicePlaying ? 0.24 : 0.54, rampSec);
    }
    state.bgmActive = true;
    notifyChange();
  }

  function duckKeynoteBgm(targetVol = 0.11, rampSec = 0.4) {
    if (!bgmFileActive) return;
    const mapped = targetVol < 0.18 ? 0.24 : 0.54;
    fadeMasterBgmVolume(mapped, rampSec);
  }

  function stopKeynoteBgm(fadeSec = 0.55) {
    void fadeSec;
    state.bgmActive = false;
  }

  // --------------------------------------------------------------------------
  // 4A-2. SLOWED DARK SPACE PHONK / BRAZILIAN FUNK 2026 ENGINE (108 BPM)
  // --------------------------------------------------------------------------
  function ensureOrbitalScoreSynth() {
    if (orbitalScoreRig) return true;
    const ToneLib = window.Tone;
    if (!ToneLib) return false;
    try {
      orbitalScoreGain = new ToneLib.Gain(0.0001).toDestination();
      const limiter = new ToneLib.Limiter(-1.0).connect(orbitalScoreGain);
      const darkReverb = new ToneLib.JCReverb({ roomSize: 0.72, wet: 0.34 }).connect(limiter);
      const phonkDist = new ToneLib.Distortion({ distortion: 0.42, wet: 0.48 }).connect(limiter);

      // Dark atmospheric space pad for depth
      const darkPad = new ToneLib.PolySynth(ToneLib.Synth, {
        maxPolyphony: 6,
        oscillator: { type: 'fatsawtooth', count: 3, spread: 22 },
        envelope: { attack: 0.35, decay: 0.45, sustain: 0.55, release: 0.9 }
      }).connect(new ToneLib.Filter({ frequency: 1200, type: 'lowpass' }).connect(darkReverb));

      // Iconic Metallic 808 Phonk Cowbell / Dark Synth Lead
      const phonkCowbell = new ToneLib.PolySynth(ToneLib.FMSynth, {
        maxPolyphony: 6,
        harmonicity: 1.48,
        modulationIndex: 4.8,
        oscillator: { type: 'square' },
        modulation: { type: 'triangle' },
        envelope: { attack: 0.003, decay: 0.22, sustain: 0.06, release: 0.24 }
      }).connect(
        new ToneLib.Filter({ frequency: 2450, type: 'bandpass', Q: 1.25 }).connect(darkReverb)
      );

      // Heavy Distorted Slowed 808 Sub-Bass Glide
      const bass808 = new ToneLib.MonoSynth({
        portamento: 0.055,
        oscillator: { type: 'triangle' },
        filter: { type: 'lowpass', frequency: 260, Q: 1.6 },
        envelope: { attack: 0.006, decay: 0.32, sustain: 0.58, release: 0.24 }
      }).connect(phonkDist);

      // Hard-Hitting Slowed Phonk / Funk Kick
      const phonkKick = new ToneLib.MembraneSynth({
        pitchDecay: 0.048,
        octaves: 7.0,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.001, decay: 0.28, sustain: 0.01, release: 0.14 }
      }).connect(phonkDist);

      // Syncopated Brazilian Funk Percussion / Snare Clap
      const funkClap = new ToneLib.NoiseSynth({
        noise: { type: 'pink' },
        envelope: { attack: 0.002, decay: 0.16, sustain: 0.0, release: 0.10 }
      }).connect(new ToneLib.Filter({ frequency: 1650, type: 'bandpass', Q: 1.3 }).connect(darkReverb));

      // Crisp Trap / Phonk Hi-Hat Rolls
      const phonkHat = new ToneLib.NoiseSynth({
        noise: { type: 'white' },
        envelope: { attack: 0.001, decay: 0.045, sustain: 0.0, release: 0.025 }
      }).connect(new ToneLib.Filter({ frequency: 8800, type: 'highpass' }).connect(limiter));

      orbitalScoreRig = { darkPad, phonkCowbell, bass808, phonkKick, funkClap, phonkHat };
      return true;
    } catch (_) {
      orbitalScoreRig = null;
      return false;
    }
  }

  async function startOrbitalCinemaScore(ambientOnly = false) {
    const ToneLib = window.Tone;
    if (!ToneLib) return;
    try {
      await ToneLib.start();
      if (!ensureOrbitalScoreSynth()) return;

      if (keynoteSeqId !== null) {
        ToneLib.Transport.clear(keynoteSeqId);
        keynoteSeqId = null;
      }
      state.bgmActive = false;

      // Slowed Phonk / Brazilian Funk 2026 Tempo (108 BPM heavy slowed groove!)
      const targetBpm = ambientOnly ? 98 : 108;
      if (prologueScoreActive && ToneLib.Transport.state === 'started') {
        try {
          ToneLib.Transport.bpm.rampTo(targetBpm, 1.8);
        } catch (_) {
          ToneLib.Transport.bpm.value = targetBpm;
        }
      } else {
        if (prologueSeqId !== null) {
          ToneLib.Transport.clear(prologueSeqId);
          prologueSeqId = null;
        }
        prologueScoreActive = false;
        ToneLib.Transport.bpm.value = targetBpm;
      }

      if (orbitalSeqId === null) {
        orbitalStep = 0;
        orbitalBar = 0;
        orbitalSeqId = ToneLib.Transport.scheduleRepeat((time) => {
          const s = orbitalStep;
          const b = orbitalBar;
          const ch = ORBITAL_PHONK_CHORDS[b % ORBITAL_PHONK_CHORDS.length];

          // Dark Slowed Pad on Bar Downbeat
          if (s === 0) {
            orbitalScoreRig.darkPad.triggerAttackRelease(ch.pad, '1m', time, 0.24);
          }
          // Heavy Phonk / Brazilian Funk Syncopated Kick Pattern (1, 4, 7, 9, 13)
          if (!ambientOnly && (s === 0 || s === 3 || s === 6 || s === 8 || s === 12)) {
            orbitalScoreRig.phonkKick.triggerAttackRelease(
              'C1',
              '8n',
              time,
              s === 0 || s === 8 ? 0.94 : 0.72
            );
          }
          // Brazilian Funk / Phonk Clap & Rim Bounce on Backbeats & Offbeats
          if (!ambientOnly && (s === 4 || s === 10 || s === 12)) {
            orbitalScoreRig.funkClap.triggerAttackRelease('16n', time, s === 4 || s === 12 ? 0.54 : 0.34);
          }
          // Crisp Phonk Trap Hi-Hat & Triplet-Style Roll on step 14-15
          if (s % 2 === 0 || (!ambientOnly && (s === 7 || s === 14 || s === 15))) {
            orbitalScoreRig.phonkHat.triggerAttackRelease('32n', time, s === 14 || s === 15 ? 0.24 : 0.16);
          }
          // Heavy Distorted 808 Sub-Bass Glides
          const bassNote = ch.bass[s];
          if (bassNote) {
            orbitalScoreRig.bass808.triggerAttackRelease(bassNote, '8n', time, 0.76);
          }
          // Iconic Metallic 808 Phonk Cowbell Hook
          const bellNote = ch.cowbell[s];
          if (bellNote && (!ambientOnly || s % 4 === 0)) {
            orbitalScoreRig.phonkCowbell.triggerAttackRelease(
              bellNote,
              '16n',
              time,
              s === 0 || s === 8 ? 0.56 : 0.42
            );
          }

          orbitalStep = (s + 1) % 16;
          if (orbitalStep === 0) orbitalBar += 1;
        }, '16n');
      }

      const goalVol = ambientOnly ? 0.16 : 0.34;
      const fadeInSec = ambientOnly ? 1.4 : prologueScoreActive ? 1.8 : 0.85;
      if (orbitalScoreGain) {
        try {
          orbitalScoreGain.gain.cancelScheduledValues(ToneLib.now());
          orbitalScoreGain.gain.setValueAtTime(
            Math.max(0.0001, orbitalScoreGain.gain.value || 0.0001),
            ToneLib.now()
          );
          orbitalScoreGain.gain.rampTo(goalVol, fadeInSec);
        } catch (_) {}
      }

      if (ToneLib.Transport.state !== 'started') {
        ToneLib.Transport.start('+0.04');
      }

      orbitalScoreActive = true;
      state.audioOn = true;
      notifyChange();
    } catch (_) {}
  }

  function stopOrbitalCinemaScore(fadeSec = 0.65) {
    orbitalScoreActive = false;
    try {
      const ToneLib = window.Tone;
      if (orbitalScoreGain) {
        orbitalScoreGain.gain.rampTo(0.0001, Math.max(0.05, fadeSec));
      }
      if (ToneLib && orbitalSeqId !== null) {
        ToneLib.Transport.clear(orbitalSeqId);
        orbitalSeqId = null;
      }
      if (ToneLib && !state.bgmActive && !prologueScoreActive && keynoteSeqId === null) {
        setTimeout(() => {
          if (!orbitalScoreActive && !state.bgmActive && !prologueScoreActive) {
            try {
              ToneLib.Transport.stop();
              ToneLib.Transport.position = 0;
            } catch (_) {}
          }
        }, Math.round(fadeSec * 1000) + 80);
      }
    } catch (_) {}
  }

  function startOrbitalAmbientIfUnlocked() {
    if (!voiceUnlocked) return;
    if (orbitalScoreActive || state.bgmActive) return;
    startOrbitalCinemaScore(true);
  }

  function duckOrbitalScore(targetVol, rampSec = 0.45) {
    if (!orbitalScoreGain || !orbitalScoreActive) return;
    try {
      orbitalScoreGain.gain.rampTo(Math.max(0.0001, Number(targetVol) || 0.14), rampSec);
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // 4A-3. 124 BPM APPLE KEYNOTE UPLIFTING BGM (5 LAYERS -> DIAMOND -> PORTALS)
  // --------------------------------------------------------------------------
  function ensureKeynoteBgmSynth() {
    if (keynoteRig) return true;
    const ToneLib = window.Tone;
    if (!ToneLib) return false;
    try {
      keynoteMasterGain = new ToneLib.Gain(0.0001).toDestination();
      const limiter = new ToneLib.Limiter(-1.5).connect(keynoteMasterGain);
      const reverb = new ToneLib.JCReverb({ roomSize: 0.68, wet: 0.36 }).connect(limiter);

      const pad = new ToneLib.PolySynth(ToneLib.Synth, {
        maxPolyphony: 6,
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.45, decay: 0.35, sustain: 0.65, release: 1.2 }
      }).connect(reverb);

      const arp = new ToneLib.PolySynth(ToneLib.Synth, {
        maxPolyphony: 6,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.008, decay: 0.24, sustain: 0.05, release: 0.32 }
      }).connect(reverb);

      const bass = new ToneLib.MonoSynth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.01, decay: 0.22, sustain: 0.45, release: 0.25 }
      }).connect(limiter);

      const kick = new ToneLib.MembraneSynth({
        pitchDecay: 0.04,
        octaves: 4.5,
        envelope: { attack: 0.002, decay: 0.20, sustain: 0.01, release: 0.12 }
      }).connect(limiter);

      keynoteRig = { pad, arp, bass, kick };
      return true;
    } catch (_) {
      keynoteRig = null;
      return false;
    }
  }

  async function startKeynoteBgm(startVol = 0.001, rampSec = 1.2, goalVol = 0.24) {
    const ToneLib = window.Tone;
    if (!ToneLib) return;
    try {
      await ToneLib.start();
      if (!ensureKeynoteBgmSynth()) return;

      ToneLib.Transport.bpm.rampTo(124, 1.0);
      if (keynoteSeqId === null) {
        keynoteStep = 0;
        keynoteBar = 0;
        keynoteSeqId = ToneLib.Transport.scheduleRepeat((time) => {
          const s = keynoteStep;
          const b = keynoteBar;
          const ch = KEYNOTE_CHORDS[b % KEYNOTE_CHORDS.length];
          const pat = b % 2 === 0 ? ARP_A : ARP_B;

          if (s === 0) {
            keynoteRig.pad.triggerAttackRelease(ch.pad, '1m', time, 0.28);
            keynoteRig.bass.triggerAttackRelease(ch.bass, '2n', time, 0.42);
          }
          if (s % 4 === 0) {
            keynoteRig.kick.triggerAttackRelease('C1', '8n', time, 0.46);
          }
          const idx = pat[s];
          if (idx !== null && idx !== undefined) {
            keynoteRig.arp.triggerAttackRelease(KEYNOTE_ARP[idx], '16n', time, 0.34);
          }

          keynoteStep = (s + 1) % 16;
          if (keynoteStep === 0) keynoteBar += 1;
        }, '16n');
      }

      if (keynoteMasterGain) {
        keynoteMasterGain.gain.cancelScheduledValues(ToneLib.now());
        keynoteMasterGain.gain.setValueAtTime(Math.max(0.0001, startVol), ToneLib.now());
        keynoteMasterGain.gain.rampTo(goalVol, rampSec);
      }
      if (ToneLib.Transport.state !== 'started') {
        ToneLib.Transport.start('+0.04');
      }
      state.bgmActive = true;
      notifyChange();
    } catch (_) {}
  }

  function duckKeynoteBgm(targetVol = 0.11, rampSec = 0.4) {
    if (!keynoteMasterGain || !state.bgmActive) return;
    try {
      keynoteMasterGain.gain.rampTo(Math.max(0.0001, targetVol), rampSec);
    } catch (_) {}
  }

  function stopKeynoteBgm(fadeSec = 0.55) {
    state.bgmActive = false;
    try {
      const ToneLib = window.Tone;
      if (keynoteMasterGain) {
        keynoteMasterGain.gain.rampTo(0.0001, Math.max(0.05, fadeSec));
      }
      if (ToneLib && keynoteSeqId !== null) {
        ToneLib.Transport.clear(keynoteSeqId);
        keynoteSeqId = null;
      }
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // 4B. 24kHz STUDIO AI VOICE FETCHER (GEMINI TTS)
  // --------------------------------------------------------------------------
  async function tryFetchStaticAudio(url) {
    try {
      const r = await fetch(url, { cache: 'force-cache' });
      const ct = String(r.headers.get('content-type') || '').toLowerCase();
      if (r.ok && ct.indexOf('text/html') === -1) {
        const blob = await r.blob();
        if (blob && blob.size > 2000) {
          return URL.createObjectURL(blob);
        }
      }
    } catch (_) {}
    return '';
  }

  async function fetchVoiceUrl(seg) {
    if (!seg) return '';
    const spokenText = normalizeTtsPronunciation(seg.text || '', state.lang);
    const key = seg.file || `tts_${state.lang}_${spokenText.slice(0, 56)}`;
    if (audioCache[key]) return audioCache[key];

    if (seg.file && window.__COERJ_IS_REAL_HOST) {
      const localUrl = await tryFetchStaticAudio(
        `./audio/${encodeURIComponent(seg.file)}?v=${ENGINE_CONFIG.AUDIO_VER}`
      );
      if (localUrl) {
        audioCache[key] = localUrl;
        return localUrl;
      }
    }

    if (seg.file) {
      const cdnUrl = await tryFetchStaticAudio(
        `${ENGINE_CONFIG.REMOTE_AUDIO_BASE}${encodeURIComponent(seg.file)}?v=${ENGINE_CONFIG.AUDIO_VER}`
      );
      if (cdnUrl) {
        audioCache[key] = cdnUrl;
        return cdnUrl;
      }
    }

    if (!spokenText) return '';
    for (let attempt = 0; attempt < 2; attempt++) {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tm = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, 18000) : null;
      try {
        const res = await fetch(ENGINE_CONFIG.WORKER_URL, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'callGeminiTTS',
            text: spokenText,
            style: seg.style || '',
            voiceName: 'Sulafat',
            bypassCache: false
          }),
          signal: ctrl ? ctrl.signal : undefined
        });

        if (res.ok) {
          const data = JSON.parse((await res.text()) || '{}');
          const b64 = (data.inlineData && data.inlineData.data) || data.audioBase64 || '';
          if (b64) {
            const mimeStr = String((data.inlineData && data.inlineData.mimeType) || '');
            const srMatch = mimeStr.match(/rate=(\d+)/i);
            const sr = srMatch && srMatch[1] ? parseInt(srMatch[1], 10) || 24000 : 24000;
            const wavUrl = pcmBase64ToWavUrl(b64, sr);
            if (wavUrl) {
              audioCache[key] = wavUrl;
              return wavUrl;
            }
          }
        }
      } catch (_) {
      } finally {
        if (tm) clearTimeout(tm);
      }
    }

    return '';
  }

  function prewarmWelcomeVoice() {
    try {
      const seg = state.lang === 'en' ? UNIFIED_CONTINUOUS_VOICE.en : UNIFIED_CONTINUOUS_VOICE.th;
      if (seg) fetchVoiceUrl(seg).catch(() => {});
    } catch (_) {}
  }

  function prewarmPrologueVoice() {
    try {
      const seg = state.lang === 'en' ? PROLOGUE_VOICE.en : PROLOGUE_VOICE.th;
      if (seg) fetchVoiceUrl(seg).catch(() => {});
    } catch (_) {}
  }

  function prewarmAllJourneyVoices() {
    try {
      prewarmPrologueVoice();
      prewarmWelcomeVoice();
    } catch (_) {}
  }

  function isPrologueVoicePlaying() {
    return Boolean(prologuePlaying);
  }

  // --------------------------------------------------------------------------
  // 4B-PROLOGUE. 1989 PAPER AIRPLANE NARRATION & IMAX BLIZZARD WIND
  // --------------------------------------------------------------------------
  function stopPrologueWindAudio(fadeSec = 0.55) {
    if (!prologueWindEngine) return;
    const eng = prologueWindEngine;
    prologueWindEngine = null;
    const sec = Math.max(0.12, Number(fadeSec) || 0.55);
    try {
      const ac = eng.ctx;
      const now = ac.currentTime;
      eng.master.gain.cancelScheduledValues(now);
      eng.master.gain.setValueAtTime(Math.max(0.0001, eng.master.gain.value), now);
      eng.master.gain.exponentialRampToValueAtTime(0.0001, now + sec);
      setTimeout(() => {
        try {
          eng.src.stop();
          eng.src.disconnect();
          eng.master.disconnect();
        } catch (_) {}
      }, Math.round(sec * 1000) + 90);
    } catch (_) {}
  }

  function updatePrologueWindAudio(blizzard01 = 0.0, active = true) {
    if (!active) {
      stopPrologueWindAudio();
      return;
    }
    if (!audioCtx || audioCtx.state !== 'running' || !noiseBuffers) return;

    try {
      const ac = audioCtx;
      const now = ac.currentTime;
      if (!prologueWindEngine) {
        const master = ac.createGain();
        master.gain.setValueAtTime(0.0001, now);
        master.connect(ac.destination);

        const src = ac.createBufferSource();
        src.buffer = noiseBuffers.pinkBuf;
        src.loop = true;

        const filt = ac.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(520, now);
        filt.Q.value = 1.65;

        src.connect(filt);
        filt.connect(master);
        src.start(now);

        prologueWindEngine = { ctx: ac, master, src, filt };
      }

      const blz = Math.max(0.0, Math.min(1.0, blizzard01));
      const voiceDuck = prologuePlaying ? 0.58 : 1.0;
      const targetGain = (0.024 + blz * 0.165) * voiceDuck;
      const targetFreq = 420 + blz * 740;

      prologueWindEngine.master.gain.setTargetAtTime(Math.max(0.0001, targetGain), now, 0.14);
      prologueWindEngine.filt.frequency.setTargetAtTime(targetFreq, now, 0.14);
    } catch (_) {}
  }

  async function playPrologueNarration({ fromGesture = false, onBlocked, onPlaying, onEnded } = {}) {
    if (fromGesture) {
      unlockAllAudioOnGesture();
      state.audioOn = true;
      startPrologueCinemaBed();
    }
    const myTok = ++voiceToken;
    const seg = state.lang === 'en' ? PROLOGUE_VOICE.en : PROLOGUE_VOICE.th;

    const url = await fetchVoiceUrl(seg);
    if (voiceToken !== myTok || !url || !voiceAudioEl) {
      return 'unavailable';
    }

    try {
      voiceAudioEl.onended = null;
      voiceAudioEl.onerror = null;
      voiceAudioEl.muted = false;
      voiceAudioEl.volume = 1.0;
      voiceAudioEl.src = url;

      const playPromise = voiceAudioEl.play();
      if (playPromise && typeof playPromise.then === 'function') {
        await playPromise;
      }

      if (voiceToken !== myTok) {
        try {
          voiceAudioEl.pause();
        } catch (_) {}
        return 'cancelled';
      }

      voiceUnlocked = true;
      prologuePlaying = true;
      state.voicePlaying = true;
      fadeMasterBgmVolume(0.24, 0.45);
      notifyChange();
      if (typeof onPlaying === 'function') onPlaying();

      voiceAudioEl.onended = () => {
        if (voiceToken === myTok) {
          prologuePlaying = false;
          state.voicePlaying = false;
          fadeMasterBgmVolume(0.56, 0.85);
          notifyChange();
          if (typeof onEnded === 'function') onEnded();
        }
      };
      voiceAudioEl.onerror = () => {
        if (voiceToken === myTok) {
          prologuePlaying = false;
          state.voicePlaying = false;
          notifyChange();
        }
      };
      return 'playing';
    } catch (_) {
      prologuePlaying = false;
      if (typeof onBlocked === 'function') onBlocked();
      return 'blocked';
    }
  }

  // --------------------------------------------------------------------------
  // 4C. PURE 1,550 NM FSO PHOTONIC LASER, ADAPTIVE OPTICS & PLASMA FLAME SFX
  // --------------------------------------------------------------------------
  function stopDroneRotorSfx() {
    patLockTriggered = false;
    plasmaEntryTriggered = false;
    if (!photonicEngine) return;
    const eng = photonicEngine;
    photonicEngine = null;
    try {
      const ac = eng.ctx;
      const now = ac.currentTime;
      eng.master.gain.cancelScheduledValues(now);
      eng.master.gain.setValueAtTime(Math.max(0.0001, eng.master.gain.value), now);
      eng.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

      setTimeout(() => {
        for (let i = 0; i < eng.nodes.length; i++) {
          try {
            eng.nodes[i].stop();
            eng.nodes[i].disconnect();
          } catch (_) {}
        }
        try {
          eng.master.disconnect();
        } catch (_) {}
      }, 480);
    } catch (_) {}
  }

  function playDroneSpoolSfx() {
    stopDroneRotorSfx();
    const ac = ensureAudioCtx();
    if (!ac || !noiseBuffers) return;

    patLockTriggered = false;
    plasmaEntryTriggered = false;

    try {
      const now = ac.currentTime;
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 20;
      comp.ratio.value = 3.5;
      comp.connect(ac.destination);

      const master = ac.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.85, now + 0.35);
      master.connect(comp);

      const fiberOscA = ac.createOscillator();
      const fiberOscB = ac.createOscillator();
      fiberOscA.type = 'sine';
      fiberOscB.type = 'triangle';
      fiberOscA.frequency.setValueAtTime(293.66, now);
      fiberOscB.frequency.setValueAtTime(440.0, now);

      const fiberLfo = ac.createOscillator();
      const fiberLfoDepth = ac.createGain();
      fiberLfo.type = 'sine';
      fiberLfo.frequency.setValueAtTime(4.2, now);
      fiberLfoDepth.gain.setValueAtTime(0.008, now);

      const fiberFilter = ac.createBiquadFilter();
      fiberFilter.type = 'lowpass';
      fiberFilter.frequency.setValueAtTime(1150, now);

      const fiberGain = ac.createGain();
      fiberGain.gain.setValueAtTime(0.0001, now);

      fiberLfo.connect(fiberLfoDepth);
      fiberLfoDepth.connect(fiberGain.gain);
      fiberOscA.connect(fiberFilter);
      fiberOscB.connect(fiberFilter);
      fiberFilter.connect(fiberGain);
      fiberGain.connect(master);

      const laserSubOsc = ac.createOscillator();
      const laserMidOsc = ac.createOscillator();
      const laserAirOsc = ac.createOscillator();
      laserSubOsc.type = 'sine';
      laserMidOsc.type = 'sine';
      laserAirOsc.type = 'triangle';
      laserSubOsc.frequency.setValueAtTime(73.42, now);
      laserMidOsc.frequency.setValueAtTime(220.0, now);
      laserAirOsc.frequency.setValueAtTime(587.33, now);

      const laserFilter = ac.createBiquadFilter();
      laserFilter.type = 'lowpass';
      laserFilter.frequency.setValueAtTime(1400, now);

      const laserGain = ac.createGain();
      laserGain.gain.setValueAtTime(0.0001, now);

      laserSubOsc.connect(laserFilter);
      laserMidOsc.connect(laserFilter);
      laserAirOsc.connect(laserFilter);
      laserFilter.connect(laserGain);
      laserGain.connect(master);

      const shimmerNoise = ac.createBufferSource();
      shimmerNoise.buffer = noiseBuffers.pinkBuf;
      shimmerNoise.loop = true;

      const shimmerFilter = ac.createBiquadFilter();
      shimmerFilter.type = 'bandpass';
      shimmerFilter.frequency.setValueAtTime(2800, now);
      shimmerFilter.Q.value = 2.6;

      const shimmerGain = ac.createGain();
      shimmerGain.gain.setValueAtTime(0.0001, now);
      shimmerNoise.connect(shimmerFilter);
      shimmerFilter.connect(shimmerGain);
      shimmerGain.connect(master);

      const flameLowSrc = ac.createBufferSource();
      flameLowSrc.buffer = noiseBuffers.brownBuf;
      flameLowSrc.loop = true;
      const flameLowFilter = ac.createBiquadFilter();
      flameLowFilter.type = 'lowpass';
      flameLowFilter.frequency.setValueAtTime(165, now);
      const flameLowGain = ac.createGain();
      flameLowGain.gain.setValueAtTime(0.0001, now);
      flameLowSrc.connect(flameLowFilter);
      flameLowFilter.connect(flameLowGain);
      flameLowGain.connect(master);

      const flameCrackleSrc = ac.createBufferSource();
      flameCrackleSrc.buffer = noiseBuffers.pinkBuf;
      flameCrackleSrc.loop = true;
      const flameCrackleFilter = ac.createBiquadFilter();
      flameCrackleFilter.type = 'bandpass';
      flameCrackleFilter.frequency.setValueAtTime(860, now);
      const flameCrackleGain = ac.createGain();
      flameCrackleGain.gain.setValueAtTime(0.0001, now);
      flameCrackleSrc.connect(flameCrackleFilter);
      flameCrackleFilter.connect(flameCrackleGain);
      flameCrackleGain.connect(master);

      const alpineAirSrc = ac.createBufferSource();
      alpineAirSrc.buffer = noiseBuffers.pinkBuf;
      alpineAirSrc.loop = true;
      const alpineAirFilter = ac.createBiquadFilter();
      alpineAirFilter.type = 'bandpass';
      alpineAirFilter.frequency.setValueAtTime(640, now);
      const alpineAirGain = ac.createGain();
      alpineAirGain.gain.setValueAtTime(0.0001, now);
      alpineAirSrc.connect(alpineAirFilter);
      alpineAirFilter.connect(alpineAirGain);
      alpineAirGain.connect(master);

      const startAt = now + 0.03;
      const nodes = [
        fiberOscA,
        fiberOscB,
        fiberLfo,
        laserSubOsc,
        laserMidOsc,
        laserAirOsc,
        shimmerNoise,
        flameLowSrc,
        flameCrackleSrc,
        alpineAirSrc
      ];
      nodes.forEach((n) => n.start(startAt));

      photonicEngine = {
        ctx: ac,
        master,
        fiberOscA,
        fiberOscB,
        fiberLfo,
        fiberFilter,
        fiberGain,
        laserSubOsc,
        laserMidOsc,
        laserAirOsc,
        laserFilter,
        laserGain,
        shimmerFilter,
        shimmerGain,
        flameLowFilter,
        flameLowGain,
        flameCrackleFilter,
        flameCrackleGain,
        alpineAirFilter,
        alpineAirGain,
        nodes
      };
    } catch (_) {}
  }

  function playPatOpticalLockSfx() {
    if (!state.audioOn) return;
    const ac = ensureAudioCtx();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const duck = state.voicePlaying ? 0.55 : 1.0;
      [587.33, 880.0, 1479.98].forEach((hz, idx) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        const st = now + idx * 0.065;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime((0.032 / (1 + idx * 0.25)) * duck, st + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 0.95);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(st);
        osc.stop(st + 1.0);
      });
    } catch (_) {}
  }

  function playSonicBoomSfx() {
    if (!state.audioOn) return;
    const ac = ensureAudioCtx();
    if (!ac || !noiseBuffers) return;
    try {
      const now = ac.currentTime;
      const duck = state.voicePlaying ? 0.52 : 1.0;
      const sub = ac.createOscillator();
      const subG = ac.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(110, now);
      sub.frequency.exponentialRampToValueAtTime(44, now + 0.85);
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(0.14 * duck, now + 0.14);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
      sub.connect(subG);
      subG.connect(ac.destination);
      sub.start(now);
      sub.stop(now + 1.2);
    } catch (_) {}
  }

  function updateOrbitalLaunchAudio(takeoffData) {
    if (!state.audioOn) {
      if (photonicEngine && photonicEngine.ctx) {
        photonicEngine.master.gain.setTargetAtTime(0.0001, photonicEngine.ctx.currentTime, 0.22);
      }
      return;
    }
    if (!takeoffData) return;
    if (!photonicEngine) playDroneSpoolSfx();
    if (!photonicEngine || !photonicEngine.ctx) return;

    try {
      const ac = photonicEngine.ctx;
      const now = ac.currentTime;

      const fPow = Math.max(0.0, Math.min(1.0, takeoffData.fiberPower || 0.0));
      const aoPow = Math.max(0.0, Math.min(1.0, takeoffData.aoPatPower || takeoffData.modPower || 0.0));
      const bPow = Math.max(0.0, Math.min(1.0, takeoffData.beaconPower || 0.0));
      const uPow = Math.max(0.0, Math.min(1.0, takeoffData.uplinkPower || 0.0));
      const oPow = Math.max(0.0, Math.min(1.0, takeoffData.oislPower || 0.0));
      const retPow = Math.max(0.0, Math.min(1.0, takeoffData.returnBeamPower || 0.0));
      const heat = Math.max(0.0, Math.min(1.0, takeoffData.reentryHeat || 0.0));
      const cloud = Math.max(0.0, Math.min(1.0, takeoffData.cloudBreach || takeoffData.sonicShock || 0.0));
      const wind = Math.max(0.0, Math.min(1.0, takeoffData.snowWindIntensity || 0.0));

      const voiceDuck = state.voicePlaying ? 0.42 : 1.0;
      photonicEngine.master.gain.setTargetAtTime(0.85 * voiceDuck, now, 0.18);

      const groundOptics = Math.max(fPow * 0.72, aoPow);
      photonicEngine.fiberGain.gain.setTargetAtTime(Math.max(0.0001, groundOptics * 0.026), now, 0.18);

      const beamEnergy = Math.max(bPow * 0.45, uPow, oPow * 0.92, retPow * 0.78);
      photonicEngine.laserGain.gain.setTargetAtTime(Math.max(0.0001, beamEnergy * 0.032), now, 0.20);
      photonicEngine.shimmerGain.gain.setTargetAtTime(
        Math.max(0.0001, (aoPow * 0.35 + beamEnergy * 0.85) * 0.024),
        now,
        0.18
      );
      photonicEngine.flameLowGain.gain.setTargetAtTime(Math.max(0.0001, heat * 0.16), now, 0.16);
      photonicEngine.flameCrackleGain.gain.setTargetAtTime(Math.max(0.0001, heat * 0.068), now, 0.14);
      photonicEngine.alpineAirGain.gain.setTargetAtTime(Math.max(0.0001, wind * 0.034), now, 0.20);

      if (bPow > 0.35 && !patLockTriggered) {
        patLockTriggered = true;
        playPatOpticalLockSfx();
      } else if (bPow < 0.02 && takeoffData.takeoffStage === 'fiber_backbone') {
        patLockTriggered = false;
      }

      if (cloud > 0.22 && !plasmaEntryTriggered) {
        plasmaEntryTriggered = true;
        playSonicBoomSfx();
      } else if (cloud < 0.01 && takeoffData.takeoffStage === 'fiber_backbone') {
        plasmaEntryTriggered = false;
      }
    } catch (_) {}
  }

  function updateDroneFlightAudio(p, speed, active, airbrakeDeploy = 0.0, snowWindIntensity = 0.35) {
    void airbrakeDeploy;
    if (!photonicEngine || !photonicEngine.ctx) return;
    try {
      const ac = photonicEngine.ctx;
      const now = ac.currentTime;
      if (!active || !state.audioOn) {
        photonicEngine.master.gain.setTargetAtTime(0.0001, now, 0.24);
        return;
      }

      const exitFade = 1.0 - Math.max(0, Math.min(1, (p - 0.63) / 0.09));
      if (exitFade <= 0.01) {
        stopDroneRotorSfx();
        return;
      }

      const voiceDuck = state.voicePlaying ? 0.42 : 1.0;
      const spdBoost = Math.min(1.0, (speed || 0) * 12.0);
      const wind = Math.max(0.0, Math.min(1.0, snowWindIntensity || 0.35));
      const auroraApproach = p > 0.54 ? Math.min(1.0, (p - 0.54) / 0.12) : 0.0;

      photonicEngine.master.gain.setTargetAtTime(0.82 * voiceDuck * exitFade, now, 0.20);
      photonicEngine.fiberGain.gain.setTargetAtTime(0.0001, now, 0.25);
      photonicEngine.flameLowGain.gain.setTargetAtTime(0.0001, now, 0.25);
      photonicEngine.flameCrackleGain.gain.setTargetAtTime(0.0001, now, 0.25);

      photonicEngine.laserGain.gain.setTargetAtTime(
        Math.max(0.0001, 0.014 + spdBoost * 0.010 + auroraApproach * 0.018),
        now,
        0.22
      );
      photonicEngine.shimmerGain.gain.setTargetAtTime(
        Math.max(0.0001, 0.012 + spdBoost * 0.010 + auroraApproach * 0.014),
        now,
        0.20
      );
      photonicEngine.alpineAirGain.gain.setTargetAtTime(
        Math.max(0.0001, (0.010 + wind * 0.018) * (1.0 - auroraApproach * 0.85)),
        now,
        0.20
      );
    } catch (_) {}
  }

  function playHeartImpactSfx() {
    if (!state.audioOn) return;
    const ac = ensureAudioCtx();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const sub = ac.createOscillator();
      const subG = ac.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(118, now);
      sub.frequency.exponentialRampToValueAtTime(32, now + 0.62);
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(0.30, now + 0.018);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.80);
      sub.connect(subG);
      subG.connect(ac.destination);
      sub.start(now);
      sub.stop(now + 0.84);

      [523.25, 783.99, 987.77, 1318.51].forEach((hz, idx) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        const st = now + idx * 0.028;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(0.068 / (1 + idx * 0.18), st + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 1.55);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(st);
        osc.stop(st + 1.60);
      });
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // 4D. MASTER AUDIO ORCHESTRATION & CONTINUOUS NARRATION FLOW
  // --------------------------------------------------------------------------
  function stopAllAudio(keepDrone = false) {
    clearCrossfadeTimers();
    voiceToken += 1;
    prologuePlaying = false;
    state.voicePlaying = false;
    state.audioOn = false;

    if (voiceAudioEl) {
      try {
        voiceAudioEl.onended = null;
        voiceAudioEl.onerror = null;
        voiceAudioEl.pause();
        voiceAudioEl.currentTime = 0;
      } catch (_) {}
    }
    if (!keepDrone) stopDroneRotorSfx();
    stopPrologueWindAudio(0.25);
    stopMasterCinemaBgm(0.35, false);
    stopPrologueCinemaBed(0.25);
    stopOrbitalCinemaScore(0.25);
    stopKeynoteBgm(0.25);
    notifyChange();
  }

  function resetCinemaLayerCues() {}
  function triggerCinemaLayerCue() {}

  async function startOrbital2027AndLegacyNarration() {
    if (!state.audioOn) return;
    const myTok = ++voiceToken;
    prologuePlaying = false;
    state.voicePlaying = true;
    notifyChange();

    const unifiedSeg =
      state.lang === 'en' ? UNIFIED_CONTINUOUS_VOICE.en : UNIFIED_CONTINUOUS_VOICE.th;
    const url = await fetchVoiceUrl(unifiedSeg);
    if (voiceToken !== myTok || !state.audioOn) return;

    if (url && voiceAudioEl) {
      fadeMasterBgmVolume(0.24, 0.45);
      await new Promise((resolve) => {
        voiceAudioEl.onended = resolve;
        voiceAudioEl.onerror = resolve;
        voiceAudioEl.muted = false;
        voiceAudioEl.volume = 1.0;
        voiceAudioEl.src = url;
        voiceAudioEl.play().catch(resolve);
      });
    }

    if (voiceToken === myTok) {
      state.voicePlaying = false;
      fadeMasterBgmVolume(0.54, 0.85);
      notifyChange();
    }
  }

  async function startKeynoteWelcomeExperience(opts = {}) {
    if (!opts.keepBgm) {
      stopAllAudio(Boolean(opts.keepDrone));
      unlockAllAudioOnGesture();
      startKeynoteBgm(0.001, 0.65, 0.14);
    }
    state.audioOn = true;
    notifyChange();
    startOrbital2027AndLegacyNarration();
  }

  function playOrbitalLaunchSfxOnly() {
    stopAllAudio(false);
    unlockAllAudioOnGesture();
    state.audioOn = true;
    state.voicePlaying = false;
    notifyChange();

    prewarmAllJourneyVoices();
    playDroneSpoolSfx();
    startOrbitalCinemaScore(false);
  }

  function crossfadePrologueToOrbitalLaunch() {
    clearCrossfadeTimers();
    unlockAllAudioOnGesture();
    prologuePlaying = false;
    state.voicePlaying = false;
    state.audioOn = true;
    notifyChange();

    prewarmAllJourneyVoices();
    stopPrologueWindAudio(1.95);
    startOrbitalCinemaScore(false);
    playDroneSpoolSfx();
  }
      crossfadeTimers.push(
        setTimeout(() => {
          prologueScoreActive = false;
          if (ToneLib && prologueSeqId !== null) {
            try {
              ToneLib.Transport.clear(prologueSeqId);
            } catch (_) {}
            prologueSeqId = null;
          }
        }, 2450)
      );
    } catch (_) {}
  }

  function startEverestKeynoteBgm() {
    if (!state.audioOn || state.bgmActive) return;
    stopOrbitalCinemaScore(0.95);
    startKeynoteBgm(0.001, 1.45, state.voicePlaying ? 0.11 : 0.24);
  }

  function startEverestWelcomeNarration() {
    if (!state.audioOn) return;
    if (!state.bgmActive) {
      startKeynoteBgm(0.001, 1.10, state.voicePlaying ? 0.11 : 0.24);
    }
    if (!state.voicePlaying) {
      startOrbital2027AndLegacyNarration();
    }
  }

  function playDroneThenFadeToKeynote() {
    stopAllAudio(false);
    unlockAllAudioOnGesture();
    const myTok = ++voiceToken;
    state.audioOn = true;
    notifyChange();
    playDroneSpoolSfx();

    crossfadeTimers.push(
      setTimeout(() => {
        if (voiceToken !== myTok || !state.audioOn) return;
        startKeynoteBgm(0.001, 1.5, 0.24);
      }, 1800)
    );
    crossfadeTimers.push(
      setTimeout(() => {
        if (voiceToken !== myTok || !state.audioOn) return;
        startOrbital2027AndLegacyNarration();
      }, 2600)
    );
  }

  function dispose() {
    stopAllAudio(false);
    if (bgmFadeRaf) cancelAnimationFrame(bgmFadeRaf);
    try {
      const keys = Object.keys(audioCache);
      for (let i = 0; i < keys.length; i++) {
        const u = audioCache[keys[i]];
        if (u && u.startsWith('blob:')) URL.revokeObjectURL(u);
        delete audioCache[keys[i]];
      }
    } catch (_) {}
    try {
      if (audioCtx && typeof audioCtx.close === 'function') {
        audioCtx.close().catch(() => {});
      }
    } catch (_) {}
  }

  return {
    unlockAllAudioOnGesture,
    prewarmWelcomeVoice,
    prewarmPrologueVoice,
    prewarmAllJourneyVoices,
    isPrologueVoicePlaying,
    playPrologueNarration,
    startMasterCinemaBgm,
    resumeMasterCinemaBgm,
    stopMasterCinemaBgm,
    startPrologueCinemaBed,
    stopPrologueCinemaBed,
    updatePrologueWindAudio,
    stopPrologueWindAudio,
    startOrbitalCinemaScore,
    stopOrbitalCinemaScore,
    startOrbitalAmbientIfUnlocked,
    playOrbitalLaunchSfxOnly,
    crossfadePrologueToOrbitalLaunch,
    startOrbital2027AndLegacyNarration,
    startEverestKeynoteBgm,
    startEverestWelcomeNarration,
    triggerCinemaLayerCue,
    resetCinemaLayerCues,
    playDroneSpoolSfx,
    playPatOpticalLockSfx,
    playSonicBoomSfx,
    updateOrbitalLaunchAudio,
    updateDroneFlightAudio,
    stopDroneRotorSfx,
    playHeartImpactSfx,
    startKeynoteWelcomeExperience,
    playDroneThenFadeToKeynote,
    stopAllAudio,
    dispose
  };
}
