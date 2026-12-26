/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/audio/keynoteAudio.js (Module 9 of 10 — Master Audio & Voice Engine)
 * Build   : BUILD 19:62 (100% Complete Full File — Continuous MP3 BGM from GO
 *           to Portals, Grounded Apple-Keynote Narration & Balanced Studio Mix)
 * Purpose : Orchestrates all audio layers with zero external dependency crashes:
 *             1. Continuous Master Cinema BGM (`./src/audio/leberch-space-626368.mp3`)
 *                playing seamlessly from tapping GO all the way to Spatial Portals,
 *                with smooth Auto-Ducking (0.16 during narration / 0.48 during rests).
 *             2. Bilingual 24kHz Studio Narration via Google Gemini TTS Proxy
 *                (with clean Web Speech API fallback if offline/proxy unavailable).
 *             3. Subtle Pure-FSO Photonic Optical Hum, Alpine Blizzard Wind,
 *                Mesospheric Plasma Friction & Crystal Diamond Heart Impact SFX
 *                synthesized via Web Audio API (zero aircraft/jet noise).
 * ============================================================================
 */

// Default continuous cinema score path (can be overridden via window.__COERJ_AUDIO_ASSETS.bgm)
const DEFAULT_BGM_URL = './src/audio/leberch-space-626368.mp3';

// Gemini 24kHz TTS Proxy Endpoints
// หมายเหตุ: นำ URL ของ Cloudflare Worker / TTS Proxy เดิมจาก GitHub History มาวางแทนบรรทัดแรกนี้
const TTS_PROXY_ENDPOINTS = [
  (typeof window !== 'undefined' && window.__COERJ_TTS_ENDPOINT) || '',
  'https://coerj-tts-proxy.jiravutrj.workers.dev',
  '/api/tts'
].filter(Boolean);

// 1989 Origami Paper Airplane Prologue Narration
const PROLOGUE_VOICE = {
  th: {
    file: '',
    voice: 'Aoede',
    text: 'หลายปีมาแล้ว ตั้งแต่ปี 1989 เมื่อโรงพยาบาลราชวิถี สามารถผ่าตัดเปลี่ยนหัวใจ และปอดพร้อมกันเป็นแห่งแรกของประเทศไทย',
    style:
      'World-class Apple Keynote opening film narrator, warm prestigious Thai female voice, intimate studio clarity, unhurried poetic cadence with quiet pride and cinematic resonance'
  },
  en: {
    file: '',
    voice: 'Aoede',
    text: 'Many years ago, since 1989, when Rajavithi Hospital achieved Thailand’s first simultaneous heart and lung transplantation.',
    style:
      'World-class Apple Keynote opening film narrator, warm prestigious female voice, intimate studio clarity, unhurried poetic cadence with quiet pride and cinematic resonance'
  }
};

// Unified Continuous Single-Flow Apple Keynote Narration
// Flows seamlessly from Orbital Launch -> 5 Atmospheric Layers -> Diamond Heart -> Spatial Portals!
const UNIFIED_CONTINUOUS_VOICE = {
  th: {
    file: '',
    voice: 'Aoede',
    text: 'และในวันนี้ ปี สองพันยี่สิบเจ็ด สืบสานความเป็นที่ 1 แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ ขอต้อนรับทุกท่านเข้าสู่ ออร์แกน คลาวด์ สองจุดศูนย์ ศูนย์รวมความรู้ด้านการรับบริจาคและปลูกถ่ายอวัยวะ ที่ผสานเทคโนโลยีดิจิทัลสมัยใหม่ ส่งต่อองค์ความรู้ทางการแพทย์ให้เข้าถึงได้ทุกที่ทุกเวลา สำรวจกายวิภาคสามมิติ ครบทั้งแปดอวัยวะสำคัญ เพื่อการเรียนรู้ความสำคัญอย่างลึกซึ้ง พร้อมระบบอีเลิร์นนิง ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริง ในห้องปฏิบัติการ เอไอ สกิล แล็บ รวมถึงติดตามกำหนดการประชุมวิชาการ และโครงการอบรมที่จัดต่อเนื่องทุกปี เพราะการบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึงแปดชีวิต ขอเชิญทุกท่านเลือกเข้าสู่ประสบการณ์แต่ละส่วน ทั้งเว็บไซต์หลัก ห้องปฏิบัติการ เอไอ สกิล แล็บ และกำหนดการประชุมวิชาการ ได้ที่หน้าจอนี้เลยค่ะ ขอบคุณค่ะ',
    style:
      'World-class Apple Keynote world premiere presenter, warm charismatic Thai female voice, seamless continuous studio flow, effortless natural breathing and inspiring emotional crescendo'
  },
  en: {
    file: '',
    voice: 'Aoede',
    text: 'And today, in 2027, continuing our legacy as Thailand’s first, the light of medical knowledge connects forward, by the Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services. Welcome to Organ Cloud two point zero, your central hub for organ donation and transplantation knowledge, uniting modern digital innovation to make medical insight accessible anytime, anywhere. Explore three-dimensional anatomy across all eight vital organs for deeper medical understanding, practice communication and real-world clinical simulations inside our e-Learning AI Skill Lab, and follow our annual academic conferences and continuing medical training programs. Because organ donation is a profound act of generosity—one donor can give a second chance at life to up to eight people. We invite you now to explore our Website, AI Skill Lab, and Academic Program right from this portal. Thank you.',
    style:
      'World-class Apple Keynote world premiere presenter, warm charismatic female voice, seamless continuous studio flow, effortless natural breathing and inspiring emotional crescendo'
  }
};

// ============================================================================
// 1. PCM-TO-WAV ENCODER & AUDIO HELPERS
// ============================================================================
function clamp01(x) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(x) ? x : 0.0));
}

function base64ToUint8Array(b64) {
  const clean = String(b64 || '').replace(/[^A-Za-z0-9+/=]/g, '');
  const binStr = atob(clean);
  const len = binStr.length;
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = binStr.charCodeAt(i);
  }
  return out;
}

function wrapPcm16AsWavBlob(pcmBytes, sampleRate = 24000, numChannels = 1) {
  const byteLength = pcmBytes.byteLength;
  const header = new ArrayBuffer(44);
  const view = new DataView(header);
  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + byteLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, byteLength, true);
  return new Blob([header, pcmBytes], { type: 'audio/wav' });
}

function resolveBgmUrl() {
  try {
    const cfg = typeof window !== 'undefined' ? window.__COERJ_AUDIO_ASSETS : null;
    if (cfg && typeof cfg.bgm === 'string' && cfg.bgm.trim()) {
      return cfg.bgm.trim();
    }
  } catch (_) {}
  return DEFAULT_BGM_URL;
}

// ============================================================================
// 2. MAIN KEYNOTE AUDIO ENGINE FACTORY
// ============================================================================
export function createKeynoteAudioEngine({ state, onStateChange } = {}) {
  const notifyChange = () => {
    try {
      if (typeof onStateChange === 'function') onStateChange();
    } catch (_) {}
  };

  let isDisposed = false;
  let audioCtx = null;

  // Master Continuous MP3 BGM Element + Smooth Volume Ramp State
  const bgmAudioEl = new Audio();
  bgmAudioEl.loop = true;
  bgmAudioEl.preload = 'auto';
  bgmAudioEl.crossOrigin = 'anonymous';
  bgmAudioEl.volume = 0.0;
  bgmAudioEl.src = resolveBgmUrl();

  let bgmFileActive = false;
  let bgmFadeRaf = 0;
  let bgmTargetVol = 0.0;

  // Dedicated Narration HTMLAudioElement + Blob Cache
  const voiceAudioEl = new Audio();
  voiceAudioEl.preload = 'auto';
  voiceAudioEl.crossOrigin = 'anonymous';
  const voiceUrlCache = new Map();
  const voiceFetchInFlight = new Map();

  let voiceToken = 0;
  let voiceUnlocked = false;
  let prologuePlaying = false;
  let orbitalScoreActive = false;
  let lastCinemaCueIdx = -1;

  // Synthesized Subtle Web Audio SFX Nodes (Wind, Pure-FSO Photonic Hum, Plasma & Impact)
  let windEngine = null;
  let photonicEngine = null;
  let activeSfxNoiseBuf = null;

  // --------------------------------------------------------------------------
  // 2A. WEB AUDIO CONTEXT & SMOOTH MP3 VOLUME FADER
  // --------------------------------------------------------------------------
  function ensureAudioContext() {
    if (isDisposed) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        audioCtx = new AC();
      } catch (_) {
        return null;
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function getWhiteNoiseBuffer(ctx) {
    if (activeSfxNoiseBuf) return activeSfxNoiseBuf;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2.0 - 1.0;
    }
    activeSfxNoiseBuf = buf;
    return buf;
  }

  function fadeMasterBgmVolume(targetVol, durationSec = 0.8) {
    const goal = clamp01(Number(targetVol) || 0.0);
    bgmTargetVol = goal;
    if (bgmFadeRaf) {
      cancelAnimationFrame(bgmFadeRaf);
      bgmFadeRaf = 0;
    }

    const startVol = Number.isFinite(bgmAudioEl.volume) ? bgmAudioEl.volume : 0.0;
    const durMs = Math.max(40, (Number(durationSec) || 0.6) * 1000);
    const t0 = performance.now();

    const step = (now) => {
      if (isDisposed) return;
      const frac = clamp01((now - t0) / durMs);
      const ease = frac * frac * (3.0 - 2.0 * frac);
      try {
        bgmAudioEl.volume = clamp01(startVol + (goal - startVol) * ease);
      } catch (_) {}
      if (frac < 1.0) {
        bgmFadeRaf = requestAnimationFrame(step);
      } else {
        bgmFadeRaf = 0;
        if (goal <= 0.002 && !bgmFileActive) {
          try {
            bgmAudioEl.pause();
          } catch (_) {}
        }
      }
    };
    bgmFadeRaf = requestAnimationFrame(step);
  }

  function startMasterCinemaBgm({ restart = false, ducked = false } = {}) {
    if (isDisposed) return false;
    try {
      const desiredSrc = resolveBgmUrl();
      if (!bgmAudioEl.src || !bgmAudioEl.src.endsWith(desiredSrc.replace(/^\.\//, ''))) {
        bgmAudioEl.src = desiredSrc;
      }
      if (restart) {
        bgmAudioEl.currentTime = 0;
        bgmAudioEl.volume = 0.001;
      }
      bgmAudioEl.muted = false;
      bgmFileActive = true;
      state.bgmActive = true;
      const goalVol = ducked ? 0.16 : 0.48;
      const p = bgmAudioEl.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          fadeMasterBgmVolume(goalVol, restart ? 1.6 : 0.85);
        }).catch((err) => {
          console.warn('[keynoteAudio] Master BGM file play notice:', err);
        });
      } else {
        fadeMasterBgmVolume(goalVol, restart ? 1.6 : 0.85);
      }
      notifyChange();
      return true;
    } catch (err) {
      console.warn('[keynoteAudio] startMasterCinemaBgm warning:', err);
      return false;
    }
  }

  function stopMasterCinemaBgm(fadeSec = 0.65) {
    bgmFileActive = false;
    state.bgmActive = false;
    fadeMasterBgmVolume(0.0, fadeSec);
    notifyChange();
  }

  function resumeMasterCinemaBgm() {
    startMasterCinemaBgm({ restart: false, ducked: Boolean(state.voicePlaying) });
  }

  // --------------------------------------------------------------------------
  // 2B. SUBTLE WEB AUDIO SFX: ALPINE BLIZZARD WIND & PURE-FSO PHOTONIC HUM
  // --------------------------------------------------------------------------
  function ensureWindEngine() {
    const ctx = ensureAudioContext();
    if (!ctx) return null;
    if (windEngine) return windEngine;

    try {
      const src = ctx.createBufferSource();
      src.buffer = getWhiteNoiseBuffer(ctx);
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 340;
      filter.Q.value = 1.6;

      const gain = ctx.createGain();
      gain.gain.value = 0.0001;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();

      windEngine = { src, filter, gain };
      return windEngine;
    } catch (_) {
      return null;
    }
  }

  function updatePrologueWindAudio(intensity01, active = true) {
    if (!state.audioOn || !active) {
      stopPrologueWindAudio();
      return;
    }
    const w = ensureWindEngine();
    if (!w || !audioCtx) return;
    const now = audioCtx.currentTime;
    const val = clamp01(intensity01);
    const voiceDuck = state.voicePlaying ? 0.45 : 1.0;
    w.filter.frequency.setTargetAtTime(260 + val * 620, now, 0.16);
    w.gain.gain.setTargetAtTime(Math.max(0.0001, val * 0.032 * voiceDuck), now, 0.18);
  }

  function stopPrologueWindAudio() {
    if (!windEngine || !audioCtx) return;
    try {
      windEngine.gain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.18);
    } catch (_) {}
  }

  function ensurePhotonicEngine() {
    const ctx = ensureAudioContext();
    if (!ctx) return null;
    if (photonicEngine) return photonicEngine;

    try {
      const master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);

      // 1. Fiber Backbone Harmonic Shimmer (soft crystalline sine)
      const fiberOsc = ctx.createOscillator();
      fiberOsc.type = 'sine';
      fiberOsc.frequency.value = 220;
      const fiberGain = ctx.createGain();
      fiberGain.gain.value = 0.0001;
      fiberOsc.connect(fiberGain);
      fiberGain.connect(master);
      fiberOsc.start();

      // 2. 1,550 nm Optical Laser Carrier (pure warm fifth harmonic)
      const laserOsc = ctx.createOscillator();
      laserOsc.type = 'triangle';
      laserOsc.frequency.value = 329.63;
      const laserFilter = ctx.createBiquadFilter();
      laserFilter.type = 'lowpass';
      laserFilter.frequency.value = 720;
      const laserGain = ctx.createGain();
      laserGain.gain.value = 0.0001;
      laserOsc.connect(laserFilter);
      laserFilter.connect(laserGain);
      laserGain.connect(master);
      laserOsc.start();

      // 3. Adaptive Optics & OISL High Shimmer
      const shimmerOsc = ctx.createOscillator();
      shimmerOsc.type = 'sine';
      shimmerOsc.frequency.value = 659.25;
      const shimmerGain = ctx.createGain();
      shimmerGain.gain.value = 0.0001;
      shimmerOsc.connect(shimmerGain);
      shimmerGain.connect(master);
      shimmerOsc.start();

      // 4. Mesosphere Plasma Low Rumble & Ionized Crackle (filtered noise)
      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = getWhiteNoiseBuffer(ctx);
      noiseSrc.loop = true;

      const flameLowFilter = ctx.createBiquadFilter();
      flameLowFilter.type = 'lowpass';
      flameLowFilter.frequency.value = 180;
      const flameLowGain = ctx.createGain();
      flameLowGain.gain.value = 0.0001;
      noiseSrc.connect(flameLowFilter);
      flameLowFilter.connect(flameLowGain);
      flameLowGain.connect(master);

      const flameCrackleFilter = ctx.createBiquadFilter();
      flameCrackleFilter.type = 'bandpass';
      flameCrackleFilter.frequency.value = 1450;
      flameCrackleFilter.Q.value = 2.0;
      const flameCrackleGain = ctx.createGain();
      flameCrackleGain.gain.value = 0.0001;
      noiseSrc.connect(flameCrackleFilter);
      flameCrackleFilter.connect(flameCrackleGain);
      flameCrackleGain.connect(master);

      const alpineAirFilter = ctx.createBiquadFilter();
      alpineAirFilter.type = 'bandpass';
      alpineAirFilter.frequency.value = 460;
      alpineAirFilter.Q.value = 1.2;
      const alpineAirGain = ctx.createGain();
      alpineAirGain.gain.value = 0.0001;
      noiseSrc.connect(alpineAirFilter);
      alpineAirFilter.connect(alpineAirGain);
      alpineAirGain.connect(master);

      noiseSrc.start();

      photonicEngine = {
        master,
        fiberOsc,
        fiberGain,
        laserOsc,
        laserGain,
        shimmerOsc,
        shimmerGain,
        noiseSrc,
        flameLowGain,
        flameCrackleGain,
        alpineAirGain
      };
      return photonicEngine;
    } catch (_) {
      return null;
    }
  }

  function updateOrbitalLaunchAudio(takeoffData = {}) {
    if (!state.audioOn) {
      stopDroneRotorSfx();
      return;
    }
    const pe = ensurePhotonicEngine();
    if (!pe || !audioCtx) return;

    const now = audioCtx.currentTime;
    const fPow = clamp01(takeoffData.fiberPower || 0.0);
    const aoPow = clamp01(takeoffData.aoPatPower || 0.0);
    const bPow = clamp01(takeoffData.beaconPower || 0.0);
    const uPow = clamp01(takeoffData.uplinkPower || 0.0);
    const oPow = clamp01(takeoffData.oislPower || 0.0);
    const retPow = clamp01(takeoffData.returnBeamPower || 0.0);
    const heat = clamp01(takeoffData.reentryHeat || 0.0);
    const wind = clamp01(takeoffData.snowWindIntensity || 0.0);

    // Subtle studio-balanced photonic texture under the MP3 cinema score
    const voiceDuck = state.voicePlaying ? 0.34 : 0.72;
    pe.master.gain.setTargetAtTime(0.46 * voiceDuck, now, 0.20);

    const groundOptics = Math.max(fPow * 0.72, aoPow);
    pe.fiberGain.gain.setTargetAtTime(Math.max(0.0001, groundOptics * 0.014), now, 0.20);

    const beamEnergy = Math.max(bPow * 0.45, uPow, oPow * 0.92, retPow * 0.78);
    pe.laserGain.gain.setTargetAtTime(Math.max(0.0001, beamEnergy * 0.016), now, 0.22);
    pe.shimmerGain.gain.setTargetAtTime(
      Math.max(0.0001, (aoPow * 0.35 + beamEnergy * 0.85) * 0.012),
      now,
      0.20
    );
    pe.flameLowGain.gain.setTargetAtTime(Math.max(0.0001, heat * 0.095), now, 0.18);
    pe.flameCrackleGain.gain.setTargetAtTime(Math.max(0.0001, heat * 0.036), now, 0.16);
    pe.alpineAirGain.gain.setTargetAtTime(Math.max(0.0001, wind * 0.020), now, 0.22);
  }

  function updateDroneFlightAudio(p, scrollVel, active, airbrake = 0.0, snowWind = 0.0) {
    void scrollVel;
    void airbrake;
    if (!state.audioOn || !active) {
      stopDroneRotorSfx();
      return;
    }
    const pe = ensurePhotonicEngine();
    if (!pe || !audioCtx) return;

    const now = audioCtx.currentTime;
    const pC = clamp01(p);
    // Layer 3 Mesosphere Plasma Envelope (0.27..0.42)
    const mesoHeat =
      clamp01((pC - 0.265) / 0.045) * (1.0 - clamp01((pC - 0.375) / 0.055));
    const voiceDuck = state.voicePlaying ? 0.34 : 0.70;

    pe.master.gain.setTargetAtTime(0.42 * voiceDuck, now, 0.22);
    pe.fiberGain.gain.setTargetAtTime(0.0001, now, 0.20);
    pe.laserGain.gain.setTargetAtTime(0.012, now, 0.22);
    pe.shimmerGain.gain.setTargetAtTime(0.008, now, 0.22);
    pe.flameLowGain.gain.setTargetAtTime(Math.max(0.0001, mesoHeat * 0.09), now, 0.18);
    pe.flameCrackleGain.gain.setTargetAtTime(Math.max(0.0001, mesoHeat * 0.032), now, 0.16);
    pe.alpineAirGain.gain.setTargetAtTime(Math.max(0.0001, clamp01(snowWind) * 0.022), now, 0.22);
  }

  function stopDroneRotorSfx() {
    if (!photonicEngine || !audioCtx) return;
    try {
      photonicEngine.master.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.22);
    } catch (_) {}
  }

  function playHeartImpactSfx() {
    if (!state.audioOn) return;
    const ctx = ensureAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      // Warm crystalline harmonic chime + subtle sub resonance
      [523.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.055 / (1 + idx * 0.45), now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4 - idx * 0.2);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 2.5);
      });

      const sub = ctx.createOscillator();
      const subG = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(92, now);
      sub.frequency.exponentialRampToValueAtTime(38, now + 0.9);
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
      sub.connect(subG);
      subG.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 1.3);
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // 2C. BILINGUAL 24KHZ STUDIO NARRATION LOADER & PLAYBACK
  // --------------------------------------------------------------------------
  async function fetchOrSynthesizeVoiceUrl(cacheKey, spec) {
    if (!spec || !spec.text) return null;
    if (spec.file && spec.file.trim()) return spec.file.trim();
    if (voiceUrlCache.has(cacheKey)) return voiceUrlCache.get(cacheKey);
    if (voiceFetchInFlight.has(cacheKey)) return voiceFetchInFlight.get(cacheKey);

    const reqPromise = (async () => {
      for (let i = 0; i < TTS_PROXY_ENDPOINTS.length; i++) {
        const endpoint = TTS_PROXY_ENDPOINTS[i];
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: spec.text,
              lang: state.lang === 'en' ? 'en' : 'th',
              voice: spec.voice || 'Aoede',
              voiceName: spec.voice || 'Aoede',
              style: spec.style || ''
            })
          });
          if (!res.ok) continue;

          const ct = String(res.headers.get('content-type') || '').toLowerCase();
          if (ct.includes('audio/')) {
            const blob = await res.blob();
            if (blob && blob.size > 1000) {
              const objUrl = URL.createObjectURL(blob);
              voiceUrlCache.set(cacheKey, objUrl);
              return objUrl;
            }
          } else {
            const json = await res.json().catch(() => null);
            const b64 =
              json &&
              (json.audioContent ||
                json.audioBase64 ||
                json.data ||
                (json.candidates &&
                  json.candidates[0] &&
                  json.candidates[0].content &&
                  json.candidates[0].content.parts &&
                  json.candidates[0].content.parts[0] &&
                  json.candidates[0].content.parts[0].inlineData &&
                  json.candidates[0].content.parts[0].inlineData.data));
            if (b64) {
              const bytes = base64ToUint8Array(b64);
              const mime =
                (json && json.mimeType) ||
                (json &&
                  json.candidates &&
                  json.candidates[0]?.content?.parts?.[0]?.inlineData?.mimeType) ||
                'audio/pcm';
              const blob = mime.includes('wav') || mime.includes('mp3') || mime.includes('mpeg')
                ? new Blob([bytes], { type: mime })
                : wrapPcm16AsWavBlob(bytes, 24000, 1);
              const objUrl = URL.createObjectURL(blob);
              voiceUrlCache.set(cacheKey, objUrl);
              return objUrl;
            }
          }
        } catch (_) {}
      }
      return null;
    })();

    voiceFetchInFlight.set(cacheKey, reqPromise);
    try {
      return await reqPromise;
    } finally {
      voiceFetchInFlight.delete(cacheKey);
    }
  }

  function speakWebSpeechFallback(text, lang, onEnded) {
    try {
      if (typeof window === 'undefined' || !window.speechSynthesis) {
        if (typeof onEnded === 'function') onEnded();
        return;
      }
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(String(text || ''));
      const isEn = lang === 'en';
      utt.lang = isEn ? 'en-US' : 'th-TH';
      utt.rate = 0.94;
      utt.pitch = 1.02;

      // Pick the most natural available Neural/Online voice instead of default robotic OS voice
      const voices = window.speechSynthesis.getVoices() || [];
      if (voices.length > 0) {
        const preferred = isEn
          ? voices.find((v) => /natural|neural|google us english|samantha|aria/i.test(v.name) && /^en/i.test(v.lang))
          : voices.find((v) => /premwadee.*natural|premwadee|google.*ไทย|google.*th|kanya/i.test(v.name) && /^th/i.test(v.lang)) ||
            voices.find((v) => /^th/i.test(v.lang));
        if (preferred) utt.voice = preferred;
      }

      utt.onend = () => {
        if (typeof onEnded === 'function') onEnded();
      };
      utt.onerror = () => {
        if (typeof onEnded === 'function') onEnded();
      };
      window.speechSynthesis.speak(utt);
    } catch (_) {
      if (typeof onEnded === 'function') onEnded();
    }
  }

  function prewarmAllJourneyVoices() {
    const lang = state.lang === 'en' ? 'en' : 'th';
    fetchOrSynthesizeVoiceUrl(`prologue_${lang}`, PROLOGUE_VOICE[lang]).catch(() => {});
    fetchOrSynthesizeVoiceUrl(`unified_${lang}`, UNIFIED_CONTINUOUS_VOICE[lang]).catch(() => {});
  }

  function prewarmWelcomeVoice() {
    const lang = state.lang === 'en' ? 'en' : 'th';
    fetchOrSynthesizeVoiceUrl(`unified_${lang}`, UNIFIED_CONTINUOUS_VOICE[lang]).catch(() => {});
  }

  async function playPrologueNarration({ fromGesture = false, onPlaying, onEnded, onBlocked } = {}) {
    void fromGesture;
    if (isDisposed || !state.audioOn) return;
    const myTok = ++voiceToken;
    const lang = state.lang === 'en' ? 'en' : 'th';
    const spec = PROLOGUE_VOICE[lang] || PROLOGUE_VOICE.th;

    const url = await fetchOrSynthesizeVoiceUrl(`prologue_${lang}`, spec);
    if (isDisposed || voiceToken !== myTok || !state.audioOn) return;

    if (url && voiceAudioEl) {
      voiceUnlocked = true;
      prologuePlaying = true;
      state.voicePlaying = true;
      fadeMasterBgmVolume(0.16, 0.55);
      notifyChange();
      if (typeof onPlaying === 'function') onPlaying();

      voiceAudioEl.onended = () => {
        if (voiceToken === myTok) {
          prologuePlaying = false;
          state.voicePlaying = false;
          fadeMasterBgmVolume(0.48, 1.05);
          notifyChange();
          if (typeof onEnded === 'function') onEnded();
        }
      };
      voiceAudioEl.onerror = () => {
        if (voiceToken === myTok) {
          prologuePlaying = false;
          state.voicePlaying = false;
          fadeMasterBgmVolume(0.48, 0.9);
          notifyChange();
          if (typeof onEnded === 'function') onEnded();
        }
      };
      voiceAudioEl.muted = false;
      voiceAudioEl.volume = 1.0;
      voiceAudioEl.src = url;

      try {
        await voiceAudioEl.play();
      } catch (_) {
        prologuePlaying = false;
        state.voicePlaying = false;
        notifyChange();
        if (typeof onBlocked === 'function') onBlocked();
      }
      return;
    }

    // Offline / Fallback Speech Synthesis
    prologuePlaying = true;
    state.voicePlaying = true;
    fadeMasterBgmVolume(0.16, 0.55);
    notifyChange();
    if (typeof onPlaying === 'function') onPlaying();
    speakWebSpeechFallback(spec.text, lang, () => {
      if (voiceToken === myTok) {
        prologuePlaying = false;
        state.voicePlaying = false;
        fadeMasterBgmVolume(0.48, 1.0);
        notifyChange();
        if (typeof onEnded === 'function') onEnded();
      }
    });
  }

  async function startOrbital2027AndLegacyNarration() {
    if (isDisposed || !state.audioOn) return;
    const myTok = ++voiceToken;
    const lang = state.lang === 'en' ? 'en' : 'th';
    const spec = UNIFIED_CONTINUOUS_VOICE[lang] || UNIFIED_CONTINUOUS_VOICE.th;

    state.voicePlaying = true;
    notifyChange();

    const url = await fetchOrSynthesizeVoiceUrl(`unified_${lang}`, spec);
    if (isDisposed || voiceToken !== myTok || !state.audioOn) return;

    if (url && voiceAudioEl) {
      fadeMasterBgmVolume(0.16, 0.55);
      await new Promise((resolve) => {
        voiceAudioEl.onended = resolve;
        voiceAudioEl.onerror = resolve;
        voiceAudioEl.muted = false;
        voiceAudioEl.volume = 1.0;
        voiceAudioEl.src = url;
        voiceAudioEl.play().catch(resolve);
      });
    } else {
      fadeMasterBgmVolume(0.16, 0.55);
      await new Promise((resolve) => {
        speakWebSpeechFallback(spec.text, lang, resolve);
      });
    }

    if (voiceToken === myTok) {
      state.voicePlaying = false;
      fadeMasterBgmVolume(0.46, 1.05);
      notifyChange();
    }
  }

  // --------------------------------------------------------------------------
  // 2D. PUBLIC LIFECYCLE & PHASE HANDOFF METHODS (100% MAIN.JS COMPATIBLE)
  // --------------------------------------------------------------------------
  function unlockAllAudioOnGesture() {
    voiceUnlocked = true;
    ensureAudioContext();
    try {
      bgmAudioEl.muted = false;
    } catch (_) {}
  }

  function startPrologueCinemaBed() {
    startMasterCinemaBgm({ restart: true, ducked: false });
  }

  function stopPrologueCinemaBed(fadeSec = 0.75) {
    // Keep continuous MP3 BGM alive if transitioning into orbital launch; only stop if audio muted
    if (!state.audioOn) {
      stopMasterCinemaBgm(fadeSec);
    }
  }

  function crossfadePrologueToOrbitalLaunch() {
    stopPrologueWindAudio();
    startOrbitalCinemaScore(false);
  }

  function playOrbitalLaunchSfxOnly() {
    startOrbitalCinemaScore(false);
  }

  async function startOrbitalCinemaScore(ambientOnly = false) {
    void ambientOnly;
    orbitalScoreActive = true;
    state.audioOn = true;
    if (!bgmFileActive || (bgmAudioEl && bgmAudioEl.paused)) {
      startMasterCinemaBgm({ restart: false, ducked: Boolean(state.voicePlaying) });
    } else {
      fadeMasterBgmVolume(state.voicePlaying ? 0.16 : 0.48, 0.95);
    }
    notifyChange();
  }

  function stopOrbitalCinemaScore(fadeSec = 0.65) {
    orbitalScoreActive = false;
    if (!state.audioOn) {
      stopMasterCinemaBgm(fadeSec);
    }
  }

  function duckOrbitalScore(targetVol, rampSec = 0.45) {
    if (!bgmFileActive) return;
    const mapped = targetVol < 0.22 ? 0.16 : 0.48;
    fadeMasterBgmVolume(mapped, rampSec);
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

  function startEverestKeynoteBgm() {
    startKeynoteBgm(0.001, 1.0, 0.46);
  }

  function duckKeynoteBgm(targetVol = 0.11, rampSec = 0.4) {
    if (!bgmFileActive) return;
    const mapped = targetVol < 0.18 ? 0.16 : 0.46;
    fadeMasterBgmVolume(mapped, rampSec);
  }

  function startEverestWelcomeNarration() {
    startOrbital2027AndLegacyNarration();
  }

  function startKeynoteWelcomeExperience({ keepDrone = true, keepBgm = true } = {}) {
    void keepDrone;
    if (keepBgm) {
      resumeMasterCinemaBgm();
    }
    if (!state.voicePlaying) {
      startOrbital2027AndLegacyNarration();
    }
  }

  function resetCinemaLayerCues() {
    lastCinemaCueIdx = -1;
  }

  function isPrologueVoicePlaying() {
    return Boolean(prologuePlaying);
  }

  function stopAllAudio(keepWind = false) {
    voiceToken += 1;
    prologuePlaying = false;
    orbitalScoreActive = false;
    state.audioOn = false;
    state.voicePlaying = false;
    state.bgmActive = false;

    stopMasterCinemaBgm(0.32);
    stopDroneRotorSfx();
    if (!keepWind) stopPrologueWindAudio();

    try {
      voiceAudioEl.pause();
      voiceAudioEl.currentTime = 0;
    } catch (_) {}
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch (_) {}

    notifyChange();
  }

  function dispose() {
    isDisposed = true;
    stopAllAudio(false);
    if (bgmFadeRaf) {
      cancelAnimationFrame(bgmFadeRaf);
      bgmFadeRaf = 0;
    }
    voiceUrlCache.forEach((url) => {
      try {
        URL.revokeObjectURL(url);
      } catch (_) {}
    });
    voiceUrlCache.clear();
    try {
      if (audioCtx && typeof audioCtx.close === 'function') {
        audioCtx.close().catch(() => {});
      }
    } catch (_) {}
  }

  return {
    unlockAllAudioOnGesture,
    prewarmAllJourneyVoices,
    prewarmWelcomeVoice,
    startPrologueCinemaBed,
    stopPrologueCinemaBed,
    playPrologueNarration,
    isPrologueVoicePlaying,
    updatePrologueWindAudio,
    stopPrologueWindAudio,
    crossfadePrologueToOrbitalLaunch,
    playOrbitalLaunchSfxOnly,
    startOrbitalCinemaScore,
    stopOrbitalCinemaScore,
    duckOrbitalScore,
    startOrbital2027AndLegacyNarration,
    updateOrbitalLaunchAudio,
    startKeynoteBgm,
    startEverestKeynoteBgm,
    duckKeynoteBgm,
    startEverestWelcomeNarration,
    startKeynoteWelcomeExperience,
    resumeMasterCinemaBgm,
    updateDroneFlightAudio,
    stopDroneRotorSfx,
    playHeartImpactSfx,
    resetCinemaLayerCues,
    stopAllAudio,
    dispose,
    get unlocked() {
      return voiceUnlocked;
    },
    get lastCue() {
      return lastCinemaCueIdx;
    }
  };
}
