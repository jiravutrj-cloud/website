/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/audio/keynoteAudio.js (Module 9 of 10 — Pure 1,550 nm FSO
 *           Photonic Space Telecom, IMAX 70mm Spatial Audio & 24kHz Studio AI
 *           Voice Engine)
 * Build   : BUILD 19:73 (100% Full Clean Code — Zero Placeholders:
 *           24kHz Sulafat Gemini TTS via ENGINE_CONFIG.WORKER_URL +
 *           Continuous MP3 Score + Auto-Ducking + Vacuum Silence Low-Pass
 *           Filter Sweep + 3D Stereo Panning + Sub-Bass LFE Drops + Living
 *           Cardiac Heartbeat Sub-Bass + Synced Subtitle Telemetry)
 * ============================================================================
 */

import { ENGINE_CONFIG } from '../config.js';

// ============================================================================
// 1. CONTINUOUS APPLE KEYNOTE VOICE SCRIPTS (TH / EN) & BGM RESOLVER
// ============================================================================

const DEFAULT_BGM_URL = './src/audio/leberch-space-626368.mp3';

/**
 * Resolves the continuous cinema MP3 score path from window globals or default.
 */
function resolveBgmUrl() {
  try {
    if (typeof window !== 'undefined') {
      if (typeof window.__COERJ_BGM_URL === 'string' && window.__COERJ_BGM_URL.trim()) {
        return window.__COERJ_BGM_URL.trim();
      }
      if (
        window.__COERJ_AUDIO_ASSETS &&
        typeof window.__COERJ_AUDIO_ASSETS.bgm === 'string' &&
        window.__COERJ_AUDIO_ASSETS.bgm.trim()
      ) {
        return window.__COERJ_AUDIO_ASSETS.bgm.trim();
      }
    }
  } catch (_) {}
  return DEFAULT_BGM_URL;
}

// 1989 Opening Prologue Narration (Paper Airplane over Everest)
const PROLOGUE_VOICE = {
  th: {
    file: '',
    text: 'หลายปีมาแล้ว ตั้งแต่ปี 1989 เมื่อโรงพยาบาลราชวิถี สามารถผ่าตัดเปลี่ยนหัวใจ และปอดพร้อมกันเป็นแห่งแรกของประเทศไทย',
    style:
      'World-class Apple Keynote opening film narrator, warm prestigious Thai female voice, intimate studio clarity, unhurried poetic cadence with quiet pride and cinematic resonance'
  },
  en: {
    file: '',
    text: 'Many years ago, since 1989, when Rajavithi Hospital achieved Thailand’s first simultaneous heart and lung transplantation.',
    style:
      'World-class Apple Keynote opening film narrator, warm prestigious female voice, intimate studio clarity, unhurried poetic cadence with quiet pride and cinematic resonance'
  }
};

// Unified Continuous Single-Flow Apple Keynote Narration
// Flows seamlessly from Orbital Panorama -> 5 Atmospheric Layers -> Diamond Heart -> Portals
const UNIFIED_CONTINUOUS_VOICE = {
  th: {
    file: '',
    text: 'และในวันนี้ ปี สองพันยี่สิบเจ็ด สืบสานความเป็นที่ 1 แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ ขอต้อนรับทุกท่านเข้าสู่ ออร์แกน คลาวด์ สองจุดศูนย์ ศูนย์รวมความรู้ด้านการรับบริจาคและปลูกถ่ายอวัยวะ ที่ผสานเทคโนโลยีดิจิทัลให้เข้าถึงได้ทุกที่ทุกเวลา สำรวจกายวิภาคสามมิติ ครบทั้งแปดอวัยวะสำคัญ เพื่อการเรียนรู้ความสำคัญอย่างลึกซึ้ง พร้อมระบบอีเลิร์นนิง ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริง ในห้องปฏิบัติการ เอไอ สกิล แล็บ รวมถึงติดตามกำหนดการประชุมวิชาการ และโครงการอบรมที่จัดต่อเนื่องทุกปี เพราะการบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึงแปดชีวิต ขอเชิญทุกท่านเลือกเข้าสู่ประสบการณ์แต่ละส่วน ทั้งเว็บไซต์หลัก ห้องปฏิบัติการ เอไอ สกิล แล็บ และกำหนดการประชุมวิชาการ ได้ที่หน้าจอนี้เลยค่ะ ขอบคุณค่ะ',
    style:
      'World-class Apple Keynote world premiere presenter, warm charismatic Thai female voice, seamless continuous studio flow, effortless natural breathing and inspiring emotional crescendo'
  },
  en: {
    file: '',
    text: 'And today, in 2027, continuing our legacy as Thailand’s first, by the Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services. Welcome to Organ Cloud two point zero, your central hub for organ donation and transplantation knowledge, blending modern digital technology so every learner can access it anytime, anywhere. Explore three-dimensional anatomy across all eight vital organs for deeper medical understanding, practice communication and real-world clinical simulations inside our e-Learning AI Skill Lab, and follow our annual academic conferences and continuing medical training programs. Because organ donation is a profound act of generosity—one donor can give a second chance at life to up to eight people. We invite you now to explore our Website, AI Skill Lab, and Academic Program right from this portal. Thank you.',
    style:
      'World-class Apple Keynote world premiere presenter, warm charismatic female voice, seamless continuous studio flow, effortless natural breathing and inspiring emotional crescendo'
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

    // If payload already includes a RIFF/WAVE header, return directly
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
// 4. KEYNOTE AUDIO & IMAX 70mm SPATIAL SOUND ENGINE FACTORY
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

  // Master Continuous Cinema BGM Audio File (plays from GO click all the way to Portals)
  let bgmAudioEl = null;
  let bgmTargetVol = 0.0;
  let bgmFadeRaf = 0;
  let bgmFileActive = false;
  let orbitalScoreActive = false;

  // IMAX Web Audio Spatial & Vacuum Silence Filter State
  let bgmSourceNode = null;
  let bgmFilterNode = null;
  let bgmGraphConnected = false;
  let bgmVacuumFactor = 0.0;
  let activeVoicePhase = 'idle'; // 'idle' | 'prologue' | 'unified'
  let ogsSubTriggered = false;
  let lastHeartbeatIndex = -1;

  try {
    voiceAudioEl = new Audio();
    voiceAudioEl.playsInline = true;
  } catch (_) {
    voiceAudioEl = null;
  }

  try {
    bgmAudioEl = new Audio();
    if (
      typeof window !== 'undefined' &&
      (window.location.protocol === 'https:' || window.location.protocol === 'http:')
    ) {
      bgmAudioEl.crossOrigin = 'anonymous';
    }
    bgmAudioEl.playsInline = true;
    bgmAudioEl.loop = true;
    bgmAudioEl.preload = 'auto';
    bgmAudioEl.volume = 0.0;
    bgmAudioEl.src = resolveBgmUrl();
  } catch (_) {
    bgmAudioEl = null;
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

  /**
   * Routes the continuous MP3 score through a Web Audio BiquadFilterNode so we can
   * perform an Interstellar-style Vacuum Silence low-pass filter sweep entering orbit.
   */
  function ensureBgmFilterGraph() {
    if (bgmGraphConnected || !bgmAudioEl) return;
    const ac = ensureAudioCtx();
    if (!ac) return;
    try {
      bgmSourceNode = ac.createMediaElementSource(bgmAudioEl);
      bgmFilterNode = ac.createBiquadFilter();
      bgmFilterNode.type = 'lowpass';
      bgmFilterNode.frequency.setValueAtTime(20000, ac.currentTime);
      bgmFilterNode.Q.value = 0.85;
      bgmSourceNode.connect(bgmFilterNode);
      bgmFilterNode.connect(ac.destination);
      bgmGraphConnected = true;
    } catch (_) {
      bgmGraphConnected = false;
    }
  }

  /**
   * Interstellar-style Vacuum Silence Low-Pass Filter Sweep:
   *   vac01 = 0 -> full crystalline cinema frequency range (20,000 Hz)
   *   vac01 = 1 -> muffled deep-space vacuum hush (310 Hz) right before Earth 8K blooms
   */
  function setVacuumSilenceFactor(vac01 = 0.0) {
    const v = Math.max(0.0, Math.min(1.0, Number(vac01) || 0.0));
    bgmVacuumFactor = v;
    if (bgmFilterNode && audioCtx && audioCtx.state === 'running') {
      try {
        const now = audioCtx.currentTime;
        const targetFreq = 20000.0 * Math.pow(310.0 / 20000.0, v);
        bgmFilterNode.frequency.setTargetAtTime(targetFreq, now, 0.14);
      } catch (_) {}
    } else if (bgmAudioEl && bgmFileActive && !bgmFadeRaf) {
      const baseGoal = state.voicePlaying || prologuePlaying ? 0.16 : 0.48;
      bgmAudioEl.volume = Math.max(0.04, baseGoal * (1.0 - v * 0.65));
    }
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
      const nextVol = startVol + (bgmTargetVol - startVol) * ease;
      const vacFallbackAtten = bgmGraphConnected ? 1.0 : 1.0 - bgmVacuumFactor * 0.65;
      bgmAudioEl.volume = Math.max(0.0, Math.min(1.0, nextVol * vacFallbackAtten));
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
      ensureBgmFilterGraph();
      const rawBgmUrl = resolveBgmUrl();
      if (!bgmAudioEl.src || bgmAudioEl.src.indexOf(rawBgmUrl.replace(/^\.\//, '')) === -1) {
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
      // Balanced IMAX music bed: 0.16 beneath 24kHz Sulafat voice, 0.48 during pure cinema peaks
      const goalVol = ducked ? 0.16 : 0.48;
      const p = bgmAudioEl.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          fadeMasterBgmVolume(goalVol, restart ? 1.4 : 0.75);
        }).catch((err) => {
          console.warn('[keynoteAudio] Master BGM play notice:', err);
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
    startMasterCinemaBgm({
      restart: false,
      ducked: Boolean(state.voicePlaying || prologuePlaying)
    });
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
        if (ENGINE_CONFIG && ENGINE_CONFIG.SILENT_WAV) {
          voiceAudioEl.src = ENGINE_CONFIG.SILENT_WAV;
        }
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
  // 4A. CONTINUOUS MASTER BGM BRIDGES (PROLOGUE -> ORBITAL -> EVEREST/PORTALS)
  // --------------------------------------------------------------------------
  async function startPrologueCinemaBed() {
    startMasterCinemaBgm({ restart: true, ducked: true });
  }

  function stopPrologueCinemaBed(fadeSec = 0.65) {
    void fadeSec;
  }

  async function startOrbitalCinemaScore(ambientOnly = false) {
    void ambientOnly;
    orbitalScoreActive = true;
    state.audioOn = true;
    if (!bgmFileActive || (bgmAudioEl && bgmAudioEl.paused)) {
      startMasterCinemaBgm({ restart: false, ducked: Boolean(state.voicePlaying) });
    } else {
      fadeMasterBgmVolume(state.voicePlaying ? 0.16 : 0.48, 0.9);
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

  async function startKeynoteBgm(startVol = 0.001, rampSec = 1.2, goalVol = 0.24) {
    void startVol;
    void goalVol;
    if (!bgmFileActive || (bgmAudioEl && bgmAudioEl.paused)) {
      startMasterCinemaBgm({ restart: false, ducked: Boolean(state.voicePlaying) });
    } else {
      fadeMasterBgmVolume(state.voicePlaying ? 0.16 : 0.46, rampSec);
    }
    state.bgmActive = true;
    notifyChange();
  }

  function stopKeynoteBgm(fadeSec = 0.55) {
    void fadeSec;
    state.bgmActive = false;
  }

  // --------------------------------------------------------------------------
  // 4B. 24kHz STUDIO AI VOICE FETCHER (GEMINI TTS — SULAFAT VIA WORKER_URL)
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
        `./audio/${encodeURIComponent(seg.file)}?v=${ENGINE_CONFIG.AUDIO_VER || '1'}`
      );
      if (localUrl) {
        audioCache[key] = localUrl;
        return localUrl;
      }
    }

    if (seg.file && ENGINE_CONFIG && ENGINE_CONFIG.REMOTE_AUDIO_BASE) {
      const cdnUrl = await tryFetchStaticAudio(
        `${ENGINE_CONFIG.REMOTE_AUDIO_BASE}${encodeURIComponent(seg.file)}?v=${ENGINE_CONFIG.AUDIO_VER || '1'}`
      );
      if (cdnUrl) {
        audioCache[key] = cdnUrl;
        return cdnUrl;
      }
    }

    if (!spokenText || !ENGINE_CONFIG || !ENGINE_CONFIG.WORKER_URL) return '';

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
  // 4B-PROLOGUE. 1989 PAPER AIRPLANE NARRATION & BINAURAL BLIZZARD WIND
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
          if (eng.panner) eng.panner.disconnect();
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

        const panner =
          typeof ac.createStereoPanner === 'function' ? ac.createStereoPanner() : null;
        if (panner) {
          master.connect(panner);
          panner.connect(ac.destination);
        } else {
          master.connect(ac.destination);
        }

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

        prologueWindEngine = { ctx: ac, master, src, filt, panner };
      }

      const blz = Math.max(0.0, Math.min(1.0, blizzard01));
      const voiceDuck = prologuePlaying ? 0.45 : 0.82;
      const targetGain = (0.018 + blz * 0.11) * voiceDuck;
      const targetFreq = 420 + blz * 680;

      prologueWindEngine.master.gain.setTargetAtTime(Math.max(0.0001, targetGain), now, 0.14);
      prologueWindEngine.filt.frequency.setTargetAtTime(targetFreq, now, 0.14);
      if (prologueWindEngine.panner) {
        // Gentle binaural stereo wind sweep across headphones as the paper airplane glides
        prologueWindEngine.panner.pan.setTargetAtTime(
          Math.sin(now * 0.65) * 0.48 * (0.4 + blz * 0.6),
          now,
          0.18
        );
      }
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
      activeVoicePhase = 'prologue';
      state.voicePlaying = true;
      fadeMasterBgmVolume(0.16, 0.45);
      notifyChange();
      if (typeof onPlaying === 'function') onPlaying();

      voiceAudioEl.onended = () => {
        if (voiceToken === myTok) {
          prologuePlaying = false;
          activeVoicePhase = 'idle';
          state.voicePlaying = false;
          fadeMasterBgmVolume(0.48, 0.95);
          notifyChange();
          if (typeof onEnded === 'function') onEnded();
        }
      };
      voiceAudioEl.onerror = () => {
        if (voiceToken === myTok) {
          prologuePlaying = false;
          activeVoicePhase = 'idle';
          state.voicePlaying = false;
          fadeMasterBgmVolume(0.48, 0.85);
          notifyChange();
        }
      };
      return 'playing';
    } catch (_) {
      prologuePlaying = false;
      activeVoicePhase = 'idle';
      if (typeof onBlocked === 'function') onBlocked();
      return 'blocked';
    }
  }

  // --------------------------------------------------------------------------
  // 4C. PURE 1,550 NM FSO PHOTONIC LASER, SPATIAL SFX & IMAX SUB-BASS LFE
  // --------------------------------------------------------------------------
  function stopDroneRotorSfx() {
    patLockTriggered = false;
    plasmaEntryTriggered = false;
    ogsSubTriggered = false;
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
    ogsSubTriggered = false;

    try {
      const now = ac.currentTime;
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 20;
      comp.ratio.value = 3.5;
      comp.connect(ac.destination);

      const master = ac.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.82, now + 0.35);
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
      const duck = state.voicePlaying ? 0.45 : 0.85;
      const pans = [-0.42, 0.0, 0.42];
      [587.33, 880.0, 1479.98].forEach((hz, idx) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        const st = now + idx * 0.065;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime((0.024 / (1 + idx * 0.25)) * duck, st + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 0.95);
        osc.connect(g);
        if (typeof ac.createStereoPanner === 'function') {
          const p = ac.createStereoPanner();
          p.pan.setValueAtTime(pans[idx] || 0, st);
          g.connect(p);
          p.connect(ac.destination);
        } else {
          g.connect(ac.destination);
        }
        osc.start(st);
        osc.stop(st + 1.0);
      });
    } catch (_) {}
  }

  /**
   * Velvety IMAX Theatrical Sub-Bass LFE Drop on clicking GO (safe 34–58 Hz warm sine).
   */
  function playImaxGoDropSfx() {
    const ac = ensureAudioCtx();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const filt = ac.createBiquadFilter();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(58, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 1.15);
      filt.type = 'highpass';
      filt.frequency.value = 30;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.20, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
      osc.connect(filt);
      filt.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 1.4);
    } catch (_) {}
  }

  /**
   * Tight Sub-Bass Pressure Thump when the OGS Observatory Dome fires the 1,550 nm shockwave ring.
   */
  function playOgsIgnitionSubSfx() {
    if (!state.audioOn) return;
    const ac = ensureAudioCtx();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const duck = state.voicePlaying ? 0.55 : 0.90;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(92, now);
      osc.frequency.exponentialRampToValueAtTime(36, now + 0.72);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.18 * duck, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.90);
    } catch (_) {}
  }

  /**
   * Living Theatrical Cardiac Heartbeat Sub-Bass ("Lub-Dub") locked 1:1 to diamondPortal.js's
   * `(t * 1.12) % 1.0` optical pulse cycle so viewers feel the Diamond Heart alive.
   */
  function updateDiamondHeartbeatAudio(tSec, active01 = 0.0) {
    const act = Math.max(0.0, Math.min(1.0, Number(active01) || 0.0));
    if (!state.audioOn || act <= 0.08) {
      lastHeartbeatIndex = -1;
      return;
    }
    const ac = ensureAudioCtx();
    if (!ac || ac.state !== 'running') return;

    const cycleNum = Math.floor((tSec || 0) * 1.12);
    const phase = ((tSec || 0) * 1.12) % 1.0;
    if (phase >= 0.12 && phase < 0.24 && cycleNum !== lastHeartbeatIndex) {
      lastHeartbeatIndex = cycleNum;
      try {
        const now = ac.currentTime;
        const duck = (state.voicePlaying ? 0.52 : 0.90) * act;
        // Lub (0ms) + Dub (+155ms)
        [
          { delay: 0.0, f0: 66, f1: 38, amp: 0.16 * duck, dur: 0.22 },
          { delay: 0.155, f0: 56, f1: 35, amp: 0.11 * duck, dur: 0.20 }
        ].forEach((b) => {
          const osc = ac.createOscillator();
          const g = ac.createGain();
          const st = now + b.delay;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(b.f0, st);
          osc.frequency.exponentialRampToValueAtTime(b.f1, st + b.dur);
          g.gain.setValueAtTime(0.0001, st);
          g.gain.linearRampToValueAtTime(b.amp, st + 0.022);
          g.gain.exponentialRampToValueAtTime(0.0001, st + b.dur + 0.04);
          osc.connect(g);
          g.connect(ac.destination);
          osc.start(st);
          osc.stop(st + b.dur + 0.06);
        });
      } catch (_) {}
    }
  }

  function playSonicBoomSfx() {
    if (!state.audioOn) return;
    const ac = ensureAudioCtx();
    if (!ac || !noiseBuffers) return;
    try {
      const now = ac.currentTime;
      const duck = state.voicePlaying ? 0.45 : 0.85;
      const sub = ac.createOscillator();
      const subG = ac.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(110, now);
      sub.frequency.exponentialRampToValueAtTime(44, now + 0.85);
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(0.12 * duck, now + 0.14);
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
      const aoPow = Math.max(
        0.0,
        Math.min(1.0, takeoffData.aoPatPower || takeoffData.modPower || 0.0)
      );
      const bPow = Math.max(0.0, Math.min(1.0, takeoffData.beaconPower || 0.0));
      const uPow = Math.max(0.0, Math.min(1.0, takeoffData.uplinkPower || 0.0));
      const oPow = Math.max(0.0, Math.min(1.0, takeoffData.oislPower || 0.0));
      const retPow = Math.max(0.0, Math.min(1.0, takeoffData.returnBeamPower || 0.0));
      const heat = Math.max(0.0, Math.min(1.0, takeoffData.reentryHeat || 0.0));
      const cloud = Math.max(
        0.0,
        Math.min(1.0, takeoffData.cloudBreach || takeoffData.sonicShock || 0.0)
      );
      const wind = Math.max(0.0, Math.min(1.0, takeoffData.snowWindIntensity || 0.0));

      const voiceDuck = state.voicePlaying ? 0.36 : 0.85;
      photonicEngine.master.gain.setTargetAtTime(0.82 * voiceDuck, now, 0.18);

      const groundOptics = Math.max(fPow * 0.72, aoPow);
      photonicEngine.fiberGain.gain.setTargetAtTime(
        Math.max(0.0001, groundOptics * 0.022),
        now,
        0.18
      );

      const beamEnergy = Math.max(bPow * 0.45, uPow, oPow * 0.92, retPow * 0.78);
      photonicEngine.laserGain.gain.setTargetAtTime(
        Math.max(0.0001, beamEnergy * 0.026),
        now,
        0.20
      );
      photonicEngine.shimmerGain.gain.setTargetAtTime(
        Math.max(0.0001, (aoPow * 0.35 + beamEnergy * 0.85) * 0.020),
        now,
        0.18
      );
      photonicEngine.flameLowGain.gain.setTargetAtTime(
        Math.max(0.0001, heat * 0.13),
        now,
        0.16
      );
      photonicEngine.flameCrackleGain.gain.setTargetAtTime(
        Math.max(0.0001, heat * 0.056),
        now,
        0.14
      );
      photonicEngine.alpineAirGain.gain.setTargetAtTime(
        Math.max(0.0001, wind * 0.028),
        now,
        0.20
      );

      if (bPow > 0.35 && !patLockTriggered) {
        patLockTriggered = true;
        playPatOpticalLockSfx();
      } else if (bPow < 0.02 && takeoffData.takeoffStage === 'fiber_backbone') {
        patLockTriggered = false;
      }

      if (uPow > 0.20 && !ogsSubTriggered) {
        ogsSubTriggered = true;
        playOgsIgnitionSubSfx();
      } else if (uPow < 0.02 && takeoffData.takeoffStage === 'fiber_backbone') {
        ogsSubTriggered = false;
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

      const voiceDuck = state.voicePlaying ? 0.36 : 0.85;
      const spdBoost = Math.min(1.0, (speed || 0) * 12.0);
      const wind = Math.max(0.0, Math.min(1.0, snowWindIntensity || 0.35));
      const auroraApproach = p > 0.54 ? Math.min(1.0, (p - 0.54) / 0.12) : 0.0;

      photonicEngine.master.gain.setTargetAtTime(0.78 * voiceDuck * exitFade, now, 0.20);
      photonicEngine.fiberGain.gain.setTargetAtTime(0.0001, now, 0.25);
      photonicEngine.flameLowGain.gain.setTargetAtTime(0.0001, now, 0.25);
      photonicEngine.flameCrackleGain.gain.setTargetAtTime(0.0001, now, 0.25);

      photonicEngine.laserGain.gain.setTargetAtTime(
        Math.max(0.0001, 0.012 + spdBoost * 0.009 + auroraApproach * 0.015),
        now,
        0.22
      );
      photonicEngine.shimmerGain.gain.setTargetAtTime(
        Math.max(0.0001, 0.010 + spdBoost * 0.008 + auroraApproach * 0.012),
        now,
        0.20
      );
      photonicEngine.alpineAirGain.gain.setTargetAtTime(
        Math.max(0.0001, (0.009 + wind * 0.015) * (1.0 - auroraApproach * 0.85)),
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
      subG.gain.linearRampToValueAtTime(0.28, now + 0.018);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.80);
      sub.connect(subG);
      subG.connect(ac.destination);
      sub.start(now);
      sub.stop(now + 0.84);

      // 3D Binaural Spatial Stereo Chimes shimmering left-to-right across headphones
      const stereoPans = [-0.62, -0.22, 0.22, 0.62];
      [523.25, 783.99, 987.77, 1318.51].forEach((hz, idx) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        const st = now + idx * 0.028;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(0.056 / (1 + idx * 0.18), st + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 1.55);
        osc.connect(g);
        if (typeof ac.createStereoPanner === 'function') {
          const p = ac.createStereoPanner();
          p.pan.setValueAtTime(stereoPans[idx] || 0, st);
          g.connect(p);
          p.connect(ac.destination);
        } else {
          g.connect(ac.destination);
        }
        osc.start(st);
        osc.stop(st + 1.60);
      });
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // 4D. MASTER AUDIO ORCHESTRATION, CONTINUOUS NARRATION & SUBTITLE TELEMETRY
  // --------------------------------------------------------------------------
  function stopAllAudio(keepDrone = false) {
    clearCrossfadeTimers();
    voiceToken += 1;
    prologuePlaying = false;
    activeVoicePhase = 'idle';
    ogsSubTriggered = false;
    lastHeartbeatIndex = -1;
    state.voicePlaying = false;
    state.audioOn = false;
    setVacuumSilenceFactor(0.0);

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
    activeVoicePhase = 'unified';
    state.voicePlaying = true;
    notifyChange();

    const unifiedSeg =
      state.lang === 'en' ? UNIFIED_CONTINUOUS_VOICE.en : UNIFIED_CONTINUOUS_VOICE.th;
    const url = await fetchVoiceUrl(unifiedSeg);
    if (voiceToken !== myTok || !state.audioOn) return;

    if (url && voiceAudioEl) {
      fadeMasterBgmVolume(0.16, 0.45);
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
      activeVoicePhase = 'idle';
      state.voicePlaying = false;
      fadeMasterBgmVolume(0.46, 0.95);
      notifyChange();
    }
  }

  /**
   * Exposes live narration playback progress so main.js can synchronize Cinema Subtitles (CC).
   */
  function getNarrationState() {
    const isPlaying = Boolean(
      voiceAudioEl &&
        !voiceAudioEl.paused &&
        !voiceAudioEl.ended &&
        (state.voicePlaying || prologuePlaying)
    );
    return {
      active: isPlaying,
      phase: isPlaying ? activeVoicePhase : 'idle',
      currentTime:
        isPlaying && Number.isFinite(voiceAudioEl.currentTime) ? voiceAudioEl.currentTime : 0,
      duration:
        isPlaying && Number.isFinite(voiceAudioEl.duration) && voiceAudioEl.duration > 0
          ? voiceAudioEl.duration
          : 0,
      lang: state.lang
    };
  }

  async function startKeynoteWelcomeExperience(opts = {}) {
    if (!opts.keepBgm) {
      stopAllAudio(Boolean(opts.keepDrone));
      unlockAllAudioOnGesture();
      startKeynoteBgm(0.001, 0.65, 0.16);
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
    activeVoicePhase = 'idle';
    state.voicePlaying = false;
    state.audioOn = true;
    notifyChange();

    prewarmAllJourneyVoices();
    stopPrologueWindAudio(1.95);
    startOrbitalCinemaScore(false);
    playDroneSpoolSfx();
  }

  function startEverestKeynoteBgm() {
    if (!state.audioOn || state.bgmActive) return;
    stopOrbitalCinemaScore(0.95);
    startKeynoteBgm(0.001, 1.45, state.voicePlaying ? 0.16 : 0.46);
  }

  function startEverestWelcomeNarration() {
    if (!state.audioOn) return;
    if (!state.bgmActive) {
      startKeynoteBgm(0.001, 1.10, state.voicePlaying ? 0.16 : 0.46);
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
        startKeynoteBgm(0.001, 1.5, 0.46);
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
    playImaxGoDropSfx,
    playOgsIgnitionSubSfx,
    setVacuumSilenceFactor,
    updateDiamondHeartbeatAudio,
    getNarrationState,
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
