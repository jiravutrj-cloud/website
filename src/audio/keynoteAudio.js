/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/audio/keynoteAudio.js (Module 9 of 10 — 5-Layer Cinema Sound
 *           Architecture + 3-Act Directed 24kHz Studio AI Voice + IMAX Engine)
 * Build   : BUILD 20:26 (Master Score switched to leberch-cinematic.mp3 +
 *           Apple Keynote World Velvet Vocal Edition + Restored ENGINE_CONFIG
 *           & resolveBgmUrl header)
 * ============================================================================
 */

import { ENGINE_CONFIG } from '../config.js';

// ============================================================================
// 1. CONTINUOUS APPLE KEYNOTE VOICE SCRIPTS (TH / EN) & BGM RESOLVER
// ============================================================================
const DEFAULT_BGM_URL = './src/audio/leberch-cinematic.mp3';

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

// 1989 Opening Prologue Narration (Paper Airplane over Everest — Clean Single Read)
const PROLOGUE_VOICE = {
  th: {
    id: 'prologue_1989_v4_clean',
    file: '',
    text: 'หลายปีมาแล้ว ตั้งแต่ปี หนึ่งพันเก้าร้อยแปดสิบเก้า เมื่อโรงพยาบาลราชวิถี สามารถผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันได้เป็นแห่งแรกของประเทศไทย',
    style:
      'Warm clear Thai female documentary narrator, gentle natural cadence, smooth single reading'
  },
  en: {
    id: 'prologue_1989_v4_clean',
    file: '',
    text: 'Many years ago, since 1989, when Rajavithi Hospital achieved Thailand’s first simultaneous heart and lung transplantation.',
    style:
      'Warm clear female documentary narrator, gentle natural cadence, smooth single reading'
  }
};

/**
 * 3-Act Apple Keynote World Premiere Voice Architecture:
 *   • Act 1 (0.00–0.31): Silky, prestigious, poised welcome with resonant grace
 *   • Act 2 (0.31–0.67): Bright, melodic, inspiring Apple Keynote innovation flow
 *   • Act 3 (0.67–1.00): Deeply heartfelt, velvety warm emotional crescendo on
 *                        "เพราะการบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึงแปดชีวิต"
 *
 * NOTE: Style strings intentionally stay concise pure-English descriptors
 * (no quoted phrases, no negative instructions) so Gemini TTS NEVER leaks
 * prompt text into audio output.
 */
const UNIFIED_VOICE_ACTS = {
  th: [
    {
      id: 'unified_act1_premiere_v3_keynote',
      file: '',
      fracStart: 0.00,
      fracEnd: 0.31,
      pauseAfterMs: 320,
      eqPreset: 'premiere',
      stinger: 'orbital_reveal',
      text: 'และในวันนี้ ปี สองพันยี่สิบเจ็ด สืบสานความเป็นที่หนึ่ง แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ ขอต้อนรับทุกท่านเข้าสู่ ออร์แกน คลาวด์ สองจุดศูนย์ ศูนย์รวมความรู้ด้านการรับบริจาคอวัยวะ และการปลูกถ่ายอวัยวะ ที่ผสานเทคโนโลยีดิจิทัลให้เข้าถึงได้ทุกที่ทุกเวลา',
      style:
        'World-class Apple Keynote world premiere presenter, silky smooth warm Thai female voice, melodious prestigious elegance, effortless resonant power, gentle natural breathing and uplifting flow'
    },
    {
      id: 'unified_act2_discovery_v3_keynote',
      file: '',
      fracStart: 0.31,
      fracEnd: 0.67,
      pauseAfterMs: 420,
      eqPreset: 'discovery',
      stinger: '',
      text: 'สำรวจกายวิภาคสามมิติ ครบทั้งแปดอวัยวะ เรียนรู้ความสำคัญของการบริจาคอวัยวะ พร้อมระบบอีเลิร์นนิง ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริง ในห้องปฏิบัติการ เอไอ สกิล แล็บ รวมถึงติดตามกำหนดการประชุมวิชาการ และโครงการอบรมที่จัดต่อเนื่องทุกปี',
      style:
        'World-class Apple Keynote presenter, graceful charming Thai female voice, clear melodic articulation, warm confident optimism, smooth effortless pacing'
    },
    {
      id: 'unified_act3_climax_v3_keynote',
      file: '',
      fracStart: 0.67,
      fracEnd: 1.00,
      pauseAfterMs: 0,
      eqPreset: 'heart_climax',
      stinger: 'emotional_climax',
      text: 'เพราะการบริจาคอวัยวะ เป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึงแปดชีวิต ท่านเลือกเข้าสู่ประสบการณ์แต่ละส่วน ทั้งเว็บไซต์หลัก ห้องปฏิบัติการ เอไอ สกิล แล็บ และกำหนดการประชุมวิชาการ ได้ที่หน้าจอนี้เลยค่ะ ขอบคุณค่ะ',
      style:
        'World-class Apple Keynote emotional finale, deeply heartfelt velvety warm Thai female voice, tender resonant strength, gentle inspiring crescendo and gracious warm smile'
    }
  ],
  en: [
    {
      id: 'unified_act1_premiere_v3_keynote',
      file: '',
      fracStart: 0.00,
      fracEnd: 0.31,
      pauseAfterMs: 320,
      eqPreset: 'premiere',
      stinger: 'orbital_reveal',
      text: 'And today, in 2027, continuing our legacy as Thailand’s first, a light of knowledge connects us all, by the Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services. Welcome to Organ Cloud two point zero, your central hub for organ donation and organ transplantation knowledge, uniting digital technology for access anytime, anywhere.',
      style:
        'World-class Apple Keynote world premiere presenter, silky smooth warm female voice, melodious prestigious elegance, effortless resonant power, gentle natural breathing'
    },
    {
      id: 'unified_act2_discovery_v3_keynote',
      file: '',
      fracStart: 0.31,
      fracEnd: 0.67,
      pauseAfterMs: 420,
      eqPreset: 'discovery',
      stinger: '',
      text: 'Explore three-dimensional anatomy across all eight vital organs and learn the true significance of organ donation. Advance through our e-Learning system to practice communication skills and real-world simulations in the AI Skill Lab, and follow our annual academic conferences and ongoing training programs.',
      style:
        'World-class Apple Keynote presenter, graceful charming female voice, clear melodic articulation, warm confident optimism, smooth effortless pacing'
    },
    {
      id: 'unified_act3_climax_v3_keynote',
      file: '',
      fracStart: 0.67,
      fracEnd: 1.00,
      pauseAfterMs: 0,
      eqPreset: 'heart_climax',
      stinger: 'emotional_climax',
      text: 'Because organ donation is one of the greatest acts of generosity, one donor can give a new breath of life to up to eight people. You can explore each experience, our Main Website, the AI Skill Lab, and the Academic Program, right here on this screen. Thank you.',
      style:
        'World-class Apple Keynote emotional finale, deeply heartfelt velvety warm female voice, tender resonant strength, gentle inspiring crescendo and gracious warm smile'
    }
  ]
};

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
// 2. 24kHz PCM BASE64 TO WAV BLOB CONVERTER & ANALOG TAPE SATURATION CURVE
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

/**
 * Gentle soft-clipping Analog Tape Saturation curve for warm low-mid cohesion
 * and zero harsh digital clipping at cinematic peaks.
 */
function createAnalogTapeCurve(drive = 1.35) {
  const n = 2048;
  const curve = new Float32Array(n);
  const norm = Math.tanh(drive);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / (n - 1) - 1;
    curve[i] = Math.tanh(x * drive) / norm;
  }
  return curve;
}

// ============================================================================
// 3. PROCEDURAL PHOTONIC, TRANSIENT & ATMOSPHERIC NOISE BUFFERS
// ============================================================================
function createPhotonicNoiseBuffers(ac) {
  const sr = ac.sampleRate || 48000;
  const len = Math.floor(sr * 3.0);

  // Pink noise for airy mountain wind & high-frequency optical shimmer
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

  // Brown noise for deep seismic rumble & mesospheric friction roar
  const brownBuf = ac.createBuffer(1, len, sr);
  const brData = brownBuf.getChannelData(0);
  let lastOut = 0.0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2.0 - 1.0;
    lastOut = (lastOut + 0.022 * w) / 1.022;
    brData[i] = Math.max(-1.0, Math.min(1.0, lastOut * 3.4));
  }

  // Crisp short white-noise transient buffer (120 ms) for mechanical/optical Foley clicks
  const snapLen = Math.floor(sr * 0.12);
  const transientBuf = ac.createBuffer(1, snapLen, sr);
  const trData = transientBuf.getChannelData(0);
  for (let i = 0; i < snapLen; i++) {
    const env = Math.exp((-i / snapLen) * 11.0);
    trData[i] = (Math.random() * 2.0 - 1.0) * env;
  }

  return { pinkBuf, brownBuf, transientBuf };
}

// ============================================================================
// 4. 5-LAYER CINEMA SOUND ARCHITECTURE & IMAX SPATIAL AUDIO ENGINE FACTORY
// ============================================================================
export function createKeynoteAudioEngine({ state, onStateChange } = {}) {
  let audioCtx = null;
  let noiseBuffers = null;
  let photonicEngine = null;
  let prologueWindEngine = null;

  // 5-Layer Master Bus Architecture Nodes
  let busGraphReady = false;
  let masterInput = null;
  let lfeBus = null;           // Layer 1: Sub-Bass & LFE (30–145 Hz)
  let sfxBus = null;           // Layer 2: Foley & Hard SFX (sidechain ducked)
  let ambienceBus = null;      // Layer 3: Ambience & Bed (sidechain ducked)
  let voiceBus = null;         // Layer 4: Dialogue / Dynamic Act Vocal Forward EQ
  let bgmBus = null;           // Layer 5: Cinematic Score (Lowpass + Ducking)

  // Dynamic Layer-4 Vocal Shaper Nodes (automated per Cinema Act!)
  let voiceWarmFilter = null;
  let voicePresenceFilter = null;
  let voiceAirShelf = null;
  let voiceRoomSendGain = null;

  let bgmDuckGain = null;
  let sfxDuckGain = null;
  let bgmFilterNode = null;
  let bgmWarmShelf = null;
  let bgmSourceNode = null;
  let bgmGraphConnected = false;

  let voiceSourceNode = null;
  let voiceGraphConnected = false;

  let patLockTriggered = false;
  let plasmaEntryTriggered = false;
  let ogsSubTriggered = false;
  let lastHeartbeatIndex = -1;

  let voiceAudioEl = null;
  let voiceToken = 0;
  let voiceUnlocked = false;
  let prologueStarting = false;
  let prologuePlaying = false;
  let activeVoicePhase = 'idle'; // 'idle' | 'prologue' | 'unified'
  let activeMixPreset = 'alpine_prologue';

  // 3-Act Unified Narration Telemetry State (for zero-drift subtitle sync)
  let unifiedSequenceActive = false;
  let activeUnifiedAct = null;
  let lastUnifiedMappedFrac = 0.0;

  const audioCache = Object.create(null);
  const inFlightVoice = Object.create(null);
  const crossfadeTimers = [];

  // Master Continuous Cinema BGM Audio Element
  let bgmAudioEl = null;
  let bgmTargetVol = 0.0;
  let bgmFadeRaf = 0;
  let bgmFileActive = false;
  let bgmVacuumFactor = 0.0;
  let bgmSilenceCutActive = false;

  try {
    voiceAudioEl = new Audio();
    voiceAudioEl.playsInline = true;
    voiceAudioEl.loop = false;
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

  // --------------------------------------------------------------------------
  // 4A. MASTER 5-LAYER MIXER GRAPH (TAPE SATURATION + DYNAMIC VOCAL CHAIN)
  // --------------------------------------------------------------------------
  function ensureMasterBusGraph(ac) {
    if (busGraphReady || !ac) return;
    try {
      const now = ac.currentTime;

      // Master Chain: masterInput -> 30Hz Sub Safety HP -> Analog Tape Saturation -> Limiter
      masterInput = ac.createGain();
      masterInput.gain.setValueAtTime(0.95, now);

      const subGuardHp = ac.createBiquadFilter();
      subGuardHp.type = 'highpass';
      subGuardHp.frequency.setValueAtTime(30.0, now);
      subGuardHp.Q.value = 0.72;

      const tapeSat = ac.createWaveShaper();
      tapeSat.curve = createAnalogTapeCurve(1.24);
      tapeSat.oversample = '2x';

      const masterLimiter = ac.createDynamicsCompressor();
      masterLimiter.threshold.setValueAtTime(-3.2, now);
      masterLimiter.knee.setValueAtTime(8.0, now);
      masterLimiter.ratio.setValueAtTime(10.0, now);
      masterLimiter.attack.setValueAtTime(0.003, now);
      masterLimiter.release.setValueAtTime(0.14, now);

      masterInput.connect(subGuardHp);
      subGuardHp.connect(tapeSat);
      tapeSat.connect(masterLimiter);
      masterLimiter.connect(ac.destination);

      // Layer 1: Sub-Bass & LFE Bus (clean low-pass at 145Hz so bass never muddies vocal mids)
      lfeBus = ac.createGain();
      lfeBus.gain.setValueAtTime(0.94, now);
      const lfeLp = ac.createBiquadFilter();
      lfeLp.type = 'lowpass';
      lfeLp.frequency.setValueAtTime(145.0, now);
      lfeLp.Q.value = 0.7;
      lfeBus.connect(lfeLp);
      lfeLp.connect(masterInput);

      // Shared Sidechain Ducking Gain for SFX & Ambience under Dialogue
      sfxDuckGain = ac.createGain();
      sfxDuckGain.gain.setValueAtTime(1.0, now);
      sfxDuckGain.connect(masterInput);

      // Layer 2: Foley & Hard SFX Bus (crystal clear high-end sheen)
      sfxBus = ac.createGain();
      sfxBus.gain.setValueAtTime(0.92, now);
      const sfxAir = ac.createBiquadFilter();
      sfxAir.type = 'highshelf';
      sfxAir.frequency.setValueAtTime(4800, now);
      sfxAir.gain.setValueAtTime(1.6, now);
      sfxBus.connect(sfxAir);
      sfxAir.connect(sfxDuckGain);

      // Layer 3: Ambience & Bed Bus (high-pass to keep LFE pocket clean)
      ambienceBus = ac.createGain();
      ambienceBus.gain.setValueAtTime(0.86, now);
      const ambHp = ac.createBiquadFilter();
      ambHp.type = 'highpass';
      ambHp.frequency.setValueAtTime(95, now);
      ambienceBus.connect(ambHp);
      ambHp.connect(sfxDuckGain);

      // Layer 4: Dialogue / Vocal Forward Apple Keynote Studio Mix Bus
      //   • Velvety warm low-mid (190 Hz), smooth non-harsh presence (2.7 kHz),
      //     silky airy sheen (9.5 kHz) & gentle optical-style vocal leveling
      voiceBus = ac.createGain();
      voiceBus.gain.setValueAtTime(1.04, now);

      const vHp = ac.createBiquadFilter();
      vHp.type = 'highpass';
      vHp.frequency.setValueAtTime(80, now);

      voiceWarmFilter = ac.createBiquadFilter();
      voiceWarmFilter.type = 'lowshelf';
      voiceWarmFilter.frequency.setValueAtTime(190, now);
      voiceWarmFilter.gain.setValueAtTime(1.8, now);

      voicePresenceFilter = ac.createBiquadFilter();
      voicePresenceFilter.type = 'peaking';
      voicePresenceFilter.frequency.setValueAtTime(2700, now);
      voicePresenceFilter.Q.value = 0.85;
      voicePresenceFilter.gain.setValueAtTime(1.1, now);

      voiceAirShelf = ac.createBiquadFilter();
      voiceAirShelf.type = 'highshelf';
      voiceAirShelf.frequency.setValueAtTime(9500, now);
      voiceAirShelf.gain.setValueAtTime(1.3, now);

      const vComp = ac.createDynamicsCompressor();
      vComp.threshold.setValueAtTime(-19.5, now);
      vComp.knee.setValueAtTime(14, now);
      vComp.ratio.setValueAtTime(2.3, now);
      vComp.attack.setValueAtTime(0.014, now);
      vComp.release.setValueAtTime(0.20, now);

      voiceBus.connect(vHp);
      vHp.connect(voiceWarmFilter);
      voiceWarmFilter.connect(voicePresenceFilter);
      voicePresenceFilter.connect(voiceAirShelf);
      voiceAirShelf.connect(vComp);
      vComp.connect(masterInput);

      // Subtle Parallel IMAX Cinema Hall Sheen (zero-mud 26ms/39ms filtered stereo reflections)
      voiceRoomSendGain = ac.createGain();
      voiceRoomSendGain.gain.setValueAtTime(0.052, now);
      const roomLp = ac.createBiquadFilter();
      roomLp.type = 'lowpass';
      roomLp.frequency.setValueAtTime(2400, now);
      const roomHp = ac.createBiquadFilter();
      roomHp.type = 'highpass';
      roomHp.frequency.setValueAtTime(320, now);

      vComp.connect(voiceRoomSendGain);
      voiceRoomSendGain.connect(roomHp);
      roomHp.connect(roomLp);

      [
        { delaySec: 0.026, pan: -0.58 },
        { delaySec: 0.039, pan: 0.58 }
      ].forEach((tap) => {
        const dNode = ac.createDelay(0.12);
        dNode.delayTime.setValueAtTime(tap.delaySec, now);
        roomLp.connect(dNode);
        if (typeof ac.createStereoPanner === 'function') {
          const pNode = ac.createStereoPanner();
          pNode.pan.setValueAtTime(tap.pan, now);
          dNode.connect(pNode);
          pNode.connect(masterInput);
        } else {
          dNode.connect(masterInput);
        }
      });

      // Layer 5: Cinematic Score Bus (Vacuum Low-Pass + Warm Low-Mid + Sidechain Ducking)
      bgmBus = ac.createGain();
      bgmBus.gain.setValueAtTime(1.0, now);

      bgmFilterNode = ac.createBiquadFilter();
      bgmFilterNode.type = 'lowpass';
      bgmFilterNode.frequency.setValueAtTime(20000, now);
      bgmFilterNode.Q.value = 0.85;

      bgmWarmShelf = ac.createBiquadFilter();
      bgmWarmShelf.type = 'lowshelf';
      bgmWarmShelf.frequency.setValueAtTime(260, now);
      bgmWarmShelf.gain.setValueAtTime(1.5, now);

      bgmDuckGain = ac.createGain();
      bgmDuckGain.gain.setValueAtTime(1.0, now);

      bgmBus.connect(bgmFilterNode);
      bgmFilterNode.connect(bgmWarmShelf);
      bgmWarmShelf.connect(bgmDuckGain);
      bgmDuckGain.connect(masterInput);

      busGraphReady = true;
    } catch (_) {
      busGraphReady = false;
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
      if (!busGraphReady && audioCtx) {
        ensureMasterBusGraph(audioCtx);
      }
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function ensureBgmFilterGraph() {
    if (bgmGraphConnected || !bgmAudioEl) return;
    const ac = ensureAudioCtx();
    if (!ac || !bgmBus) return;
    try {
      bgmSourceNode = ac.createMediaElementSource(bgmAudioEl);
      bgmSourceNode.connect(bgmBus);
      bgmGraphConnected = true;
    } catch (_) {
      bgmGraphConnected = false;
    }
  }

  function ensureVoiceProcessingGraph() {
    if (voiceGraphConnected || !voiceAudioEl) return;
    const ac = ensureAudioCtx();
    if (!ac || !voiceBus) return;
    try {
      voiceSourceNode = ac.createMediaElementSource(voiceAudioEl);
      voiceSourceNode.connect(voiceBus);
      voiceGraphConnected = true;
    } catch (_) {
      voiceGraphConnected = false;
    }
  }

  /**
   * Dynamically sculpts the vocal EQ & IMAX room sheen per Cinema Act so each
   * story beat has unmistakable sonic weight and emotional progression:
   *   • 'prologue'     : Warm intimate storytelling
   *   • 'premiere'     : Bold, commanding orbital authority (+2.8dB chest, +3.2dB presence)
   *   • 'discovery'    : Bright, clean, articulate innovation
   *   • 'heart_climax' : Deep soulful chest warmth (+3.5dB@195Hz) + lush cinema sheen
   */
  function applyVoiceActPreset(preset = 'premiere') {
    if (!audioCtx || !busGraphReady || audioCtx.state !== 'running') return;
    const now = audioCtx.currentTime;
    try {
      if (preset === 'premiere') {
        voiceBus.gain.setTargetAtTime(1.06, now, 0.16);
        voiceWarmFilter.gain.setTargetAtTime(2.0, now, 0.18);
        voicePresenceFilter.gain.setTargetAtTime(1.2, now, 0.18);
        voiceAirShelf.gain.setTargetAtTime(1.4, now, 0.18);
        voiceRoomSendGain.gain.setTargetAtTime(0.062, now, 0.20);
      } else if (preset === 'discovery') {
        voiceBus.gain.setTargetAtTime(1.04, now, 0.16);
        voiceWarmFilter.gain.setTargetAtTime(1.5, now, 0.18);
        voicePresenceFilter.gain.setTargetAtTime(1.3, now, 0.18);
        voiceAirShelf.gain.setTargetAtTime(1.4, now, 0.18);
        voiceRoomSendGain.gain.setTargetAtTime(0.048, now, 0.20);
      } else if (preset === 'heart_climax') {
        voiceBus.gain.setTargetAtTime(1.08, now, 0.16);
        voiceWarmFilter.gain.setTargetAtTime(2.6, now, 0.20);
        voicePresenceFilter.gain.setTargetAtTime(1.1, now, 0.20);
        voiceAirShelf.gain.setTargetAtTime(1.6, now, 0.20);
        voiceRoomSendGain.gain.setTargetAtTime(0.075, now, 0.22);
      } else {
        // Prologue default — silky close-mic warmth
        voiceBus.gain.setTargetAtTime(1.04, now, 0.16);
        voiceWarmFilter.gain.setTargetAtTime(1.9, now, 0.18);
        voicePresenceFilter.gain.setTargetAtTime(1.0, now, 0.18);
        voiceAirShelf.gain.setTargetAtTime(1.2, now, 0.18);
        voiceRoomSendGain.gain.setTargetAtTime(0.052, now, 0.20);
      }
    } catch (_) {}
  }

  /**
   * True Audio-Rate Sidechain Ducking under Dialogue:
   *   • Fast musical attack (0.14s) when narration enters
   *   • Smooth breathing release (0.85s) when narration pauses or completes
   *   • Supports custom bgmDuckLevel so emotional beats let the score swell closer!
   */
  function applySidechainDucking(isSpeaking, releaseSec = 0.85, bgmDuckLevel = 0.36) {
    const ac = audioCtx;
    if (ac && ac.state === 'running' && bgmDuckGain && sfxDuckGain && !bgmSilenceCutActive) {
      const now = ac.currentTime;
      const tc = isSpeaking ? 0.14 : Math.max(0.20, releaseSec * 0.35);
      bgmDuckGain.gain.setTargetAtTime(isSpeaking ? bgmDuckLevel : 1.0, now, tc);
      sfxDuckGain.gain.setTargetAtTime(isSpeaking ? 0.42 : 1.0, now, tc);
    }
    if (!bgmGraphConnected && bgmFileActive) {
      const fallbackVol = isSpeaking ? Math.max(0.14, bgmDuckLevel * 0.46) : 0.48;
      fadeMasterBgmVolume(fallbackVol, isSpeaking ? 0.35 : releaseSec);
    }
  }

  function setMixPreset(presetName = 'alpine_prologue') {
    activeMixPreset = presetName;
    if (!audioCtx || !busGraphReady || audioCtx.state !== 'running') return;
    const now = audioCtx.currentTime;
    try {
      if (presetName === 'alpine_prologue') {
        lfeBus.gain.setTargetAtTime(0.88, now, 0.25);
        ambienceBus.gain.setTargetAtTime(0.92, now, 0.25);
        bgmWarmShelf.gain.setTargetAtTime(1.4, now, 0.30);
      } else if (presetName === 'vacuum_transition') {
        lfeBus.gain.setTargetAtTime(1.04, now, 0.25);
        ambienceBus.gain.setTargetAtTime(0.68, now, 0.25);
        bgmWarmShelf.gain.setTargetAtTime(2.6, now, 0.30);
      } else if (presetName === 'impact_sanctuary') {
        lfeBus.gain.setTargetAtTime(1.08, now, 0.22);
        ambienceBus.gain.setTargetAtTime(0.76, now, 0.25);
        bgmWarmShelf.gain.setTargetAtTime(1.8, now, 0.30);
      }
    } catch (_) {}
  }

  function setVacuumSilenceFactor(vac01 = 0.0) {
    const v = Math.max(0.0, Math.min(1.0, Number(vac01) || 0.0));
    bgmVacuumFactor = v;
    if (bgmFilterNode && audioCtx && audioCtx.state === 'running') {
      try {
        const now = audioCtx.currentTime;
        const targetFreq = 20000.0 * Math.pow(290.0 / 20000.0, v);
        bgmFilterNode.frequency.setTargetAtTime(targetFreq, now, 0.14);
        bgmFilterNode.Q.setTargetAtTime(0.85 + v * 0.65, now, 0.16);
      } catch (_) {}
    } else if (bgmAudioEl && bgmFileActive && !bgmFadeRaf) {
      const baseGoal = state.voicePlaying || prologuePlaying ? 0.16 : 0.48;
      bgmAudioEl.volume = Math.max(0.04, baseGoal * (1.0 - v * 0.68));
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
      const vacFallbackAtten = bgmGraphConnected ? 1.0 : 1.0 - bgmVacuumFactor * 0.68;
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

      const goalVol = bgmGraphConnected ? 0.50 : ducked ? 0.16 : 0.48;
      applySidechainDucking(Boolean(ducked), 0.75);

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
      const unlockTok = voiceToken;
      try {
        voiceAudioEl.loop = false;
        voiceAudioEl.muted = true;
        if (ENGINE_CONFIG && ENGINE_CONFIG.SILENT_WAV) {
          voiceAudioEl.src = ENGINE_CONFIG.SILENT_WAV;
        }
        const vp = voiceAudioEl.play();
        if (vp && typeof vp.then === 'function') {
          vp.then(() => {
            // Only pause/reset if no real narration has already taken over voiceAudioEl!
            const stillSilent =
              voiceToken === unlockTok &&
              ENGINE_CONFIG &&
              voiceAudioEl.src === ENGINE_CONFIG.SILENT_WAV;
            if (stillSilent) {
              try {
                voiceAudioEl.pause();
                voiceAudioEl.currentTime = 0;
              } catch (_) {}
              voiceAudioEl.muted = false;
            }
          }).catch(() => {
            if (voiceToken === unlockTok) voiceAudioEl.muted = false;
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
  // 4B. CONTINUOUS MASTER BGM BRIDGES & CINEMATIC STINGERS (ACT 1 & ACT 3)
  // --------------------------------------------------------------------------

  /**
   * Act 1 Grand Orbital Reveal Stinger (Hans Zimmer / IMAX Space Premiere):
   *   • Deep velvet LFE sub-bloom (55 Hz -> 36.7 Hz) + warm harmonic fifth pad
   *     (D3, A3, D4, F#4) sweeping open right as the space narration begins!
   */
  function playOrbitalRevealStinger() {
    if (!state.audioOn) return;
    const ac = ensureAudioCtx();
    if (!ac || ac.state !== 'running') return;
    try {
      const now = ac.currentTime;
      const destLfe = lfeBus || ac.destination;
      const destScore = masterInput || ac.destination;

      // 1. Deep Monumental Sub-Bass Swell (LFE)
      const subOsc = ac.createOscillator();
      const subHarm = ac.createOscillator();
      const subG = ac.createGain();
      const subHarmG = ac.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(55.0, now);
      subOsc.frequency.exponentialRampToValueAtTime(36.71, now + 2.4);
      subHarm.type = 'triangle';
      subHarm.frequency.setValueAtTime(110.0, now);
      subHarm.frequency.exponentialRampToValueAtTime(73.42, now + 2.4);
      subHarmG.gain.setValueAtTime(0.22, now);

      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(0.20, now + 0.35);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

      subOsc.connect(subG);
      subHarm.connect(subHarmG);
      subHarmG.connect(subG);
      subG.connect(destLfe);
      subOsc.start(now);
      subHarm.start(now);
      subOsc.stop(now + 3.3);
      subHarm.stop(now + 3.3);

      // 2. Warm Sweeping Brass/String Fifth Reveal Pad (D3, A3, D4, F#4)
      const padFilter = ac.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(320, now);
      padFilter.frequency.exponentialRampToValueAtTime(1380, now + 1.15);
      padFilter.frequency.exponentialRampToValueAtTime(420, now + 4.4);
      padFilter.Q.value = 0.9;

      const padMaster = ac.createGain();
      padMaster.gain.setValueAtTime(0.0001, now);
      padMaster.gain.linearRampToValueAtTime(0.095, now + 0.65);
      padMaster.gain.exponentialRampToValueAtTime(0.0001, now + 4.5);
      padFilter.connect(padMaster);
      padMaster.connect(destScore);

      [
        { hz: 146.83, pan: -0.45, type: 'sawtooth', amp: 0.24 },
        { hz: 220.00, pan: 0.45, type: 'triangle', amp: 0.32 },
        { hz: 293.66, pan: -0.22, type: 'sine', amp: 0.34 },
        { hz: 369.99, pan: 0.22, type: 'sine', amp: 0.20 }
      ].forEach((v) => {
        const osc = ac.createOscillator();
        const vg = ac.createGain();
        osc.type = v.type;
        osc.frequency.setValueAtTime(v.hz, now);
        vg.gain.setValueAtTime(v.amp, now);
        osc.connect(vg);
        if (typeof ac.createStereoPanner === 'function') {
          const p = ac.createStereoPanner();
          p.pan.setValueAtTime(v.pan, now);
          vg.connect(p);
          p.connect(padFilter);
        } else {
          vg.connect(padFilter);
        }
        osc.start(now);
        osc.stop(now + 4.6);
      });
    } catch (_) {}
  }

  /**
   * Act 3 Emotional Climax Harmonic Swell:
   *   • Cradles "เพราะการบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึงแปดชีวิต"
   *   • Lush slow-blooming Dadd9 string pad + gentle living heartbeat pulse underneath!
   */
  function playEmotionalKeyPhraseSwell() {
    if (!state.audioOn) return;
    const ac = ensureAudioCtx();
    if (!ac || ac.state !== 'running') return;
    try {
      const now = ac.currentTime;
      const destLfe = lfeBus || ac.destination;
      const destScore = masterInput || ac.destination;

      // 1. Slow-Blooming Uplifting Dadd9 Celestial String Pad (6.8s warm arc)
      const padFilter = ac.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.frequency.setValueAtTime(280, now);
      padFilter.frequency.exponentialRampToValueAtTime(1150, now + 2.8);
      padFilter.frequency.exponentialRampToValueAtTime(360, now + 6.8);
      padFilter.Q.value = 0.7;

      const padMaster = ac.createGain();
      padMaster.gain.setValueAtTime(0.0001, now);
      padMaster.gain.linearRampToValueAtTime(0.088, now + 1.4);
      padMaster.gain.setValueAtTime(0.088, now + 3.8);
      padMaster.gain.exponentialRampToValueAtTime(0.0001, now + 7.2);
      padFilter.connect(padMaster);
      padMaster.connect(destScore);

      [
        { hz: 146.83, pan: -0.52, amp: 0.28 }, // D3
        { hz: 220.00, pan: 0.52, amp: 0.26 },  // A3
        { hz: 329.63, pan: -0.26, amp: 0.24 }, // E4 (add9 warmth!)
        { hz: 369.99, pan: 0.26, amp: 0.22 },  // F#4
        { hz: 587.33, pan: 0.0, amp: 0.12 }    // D5 shimmer
      ].forEach((v) => {
        const osc = ac.createOscillator();
        const vg = ac.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(v.hz, now);
        vg.gain.setValueAtTime(v.amp, now);
        osc.connect(vg);
        if (typeof ac.createStereoPanner === 'function') {
          const p = ac.createStereoPanner();
          p.pan.setValueAtTime(v.pan, now);
          vg.connect(p);
          p.connect(padFilter);
        } else {
          vg.connect(padFilter);
        }
        osc.start(now);
        osc.stop(now + 7.4);
      });

      // 2. Tender Living Cardiac Heartbeat Pulses right underneath "หนึ่งผู้บริจาค... แปดชีวิต"
      [0.35, 1.85, 3.35].forEach((baseDelay) => {
        [
          { d: 0.0, f0: 62, f1: 36, amp: 0.13, dur: 0.24 },
          { d: 0.17, f0: 54, f1: 34, amp: 0.095, dur: 0.22 }
        ].forEach((b) => {
          const st = now + baseDelay + b.d;
          const osc = ac.createOscillator();
          const g = ac.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(b.f0, st);
          osc.frequency.exponentialRampToValueAtTime(b.f1, st + b.dur);
          g.gain.setValueAtTime(0.0001, st);
          g.gain.linearRampToValueAtTime(b.amp, st + 0.025);
          g.gain.exponentialRampToValueAtTime(0.0001, st + b.dur + 0.05);
          osc.connect(g);
          g.connect(destLfe);
          osc.start(st);
          osc.stop(st + b.dur + 0.07);
        });
      });
    } catch (_) {}
  }

  async function startPrologueCinemaBed() {
    setMixPreset('alpine_prologue');
    startMasterCinemaBgm({ restart: true, ducked: true });
  }

  function stopPrologueCinemaBed(fadeSec = 0.65) {
    void fadeSec;
  }

  async function startOrbitalCinemaScore(ambientOnly = false) {
    void ambientOnly;
    setMixPreset('vacuum_transition');
    state.audioOn = true;
    if (!bgmFileActive || (bgmAudioEl && bgmAudioEl.paused)) {
      startMasterCinemaBgm({ restart: false, ducked: Boolean(state.voicePlaying) });
    } else {
      applySidechainDucking(Boolean(state.voicePlaying), 0.9);
    }
    notifyChange();
  }

  function stopOrbitalCinemaScore(fadeSec = 0.65) {
    void fadeSec;
  }

  function startOrbitalAmbientIfUnlocked() {
    if (!voiceUnlocked) return;
    if (!bgmFileActive) startMasterCinemaBgm({ restart: false, ducked: false });
  }

  async function startKeynoteBgm(startVol = 0.001, rampSec = 1.2, goalVol = 0.24) {
    void startVol;
    void goalVol;
    setMixPreset('impact_sanctuary');
    if (!bgmFileActive || (bgmAudioEl && bgmAudioEl.paused)) {
      startMasterCinemaBgm({ restart: false, ducked: Boolean(state.voicePlaying) });
    } else {
      applySidechainDucking(Boolean(state.voicePlaying), rampSec);
    }
    state.bgmActive = true;
    notifyChange();
  }

  function stopKeynoteBgm(fadeSec = 0.55) {
    void fadeSec;
    state.bgmActive = false;
  }

  // --------------------------------------------------------------------------
  // 4C. LAYER 4 — 24kHz STUDIO AI VOICE FETCHER (GEMINI TTS — SULAFAT)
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
    const key = seg.file || `tts_${state.lang}_${seg.id || spokenText.slice(0, 56)}`;
    if (audioCache[key]) return audioCache[key];
    if (inFlightVoice[key]) return inFlightVoice[key];

    const work = (async () => {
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
    })();

    inFlightVoice[key] = work;
    try {
      return await work;
    } finally {
      delete inFlightVoice[key];
    }
  }

  function prewarmWelcomeVoice() {
    try {
      const acts = state.lang === 'en' ? UNIFIED_VOICE_ACTS.en : UNIFIED_VOICE_ACTS.th;
      if (Array.isArray(acts)) {
        return Promise.allSettled(acts.map((seg) => fetchVoiceUrl(seg)));
      }
    } catch (_) {}
    return Promise.resolve();
  }

  function prewarmPrologueVoice() {
    try {
      const seg = state.lang === 'en' ? PROLOGUE_VOICE.en : PROLOGUE_VOICE.th;
      if (seg) return fetchVoiceUrl(seg).catch(() => '');
    } catch (_) {}
    return Promise.resolve('');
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
      const acts = state.lang === 'en' ? UNIFIED_VOICE_ACTS.en : UNIFIED_VOICE_ACTS.th;
      if (Array.isArray(acts)) {
        acts.forEach((seg) => {
          fetchVoiceUrl(seg).catch(() => {});
        });
      }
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
  // 4D. LAYER 3 — BINAURAL DUAL-BAND HIMALAYAN WIND BED (1989 PROLOGUE)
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
          eng.srcHigh.stop();
          eng.srcLow.stop();
          eng.srcHigh.disconnect();
          eng.srcLow.disconnect();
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
      const dest = ambienceBus || ac.destination;

      if (!prologueWindEngine) {
        const master = ac.createGain();
        master.gain.setValueAtTime(0.0001, now);

        const panner =
          typeof ac.createStereoPanner === 'function' ? ac.createStereoPanner() : null;
        if (panner) {
          master.connect(panner);
          panner.connect(dest);
        } else {
          master.connect(dest);
        }

        const srcHigh = ac.createBufferSource();
        srcHigh.buffer = noiseBuffers.pinkBuf;
        srcHigh.loop = true;
        const filtHigh = ac.createBiquadFilter();
        filtHigh.type = 'bandpass';
        filtHigh.frequency.setValueAtTime(620, now);
        filtHigh.Q.value = 1.8;
        const gainHigh = ac.createGain();
        gainHigh.gain.setValueAtTime(0.72, now);
        srcHigh.connect(filtHigh);
        filtHigh.connect(gainHigh);
        gainHigh.connect(master);

        const srcLow = ac.createBufferSource();
        srcLow.buffer = noiseBuffers.brownBuf;
        srcLow.loop = true;
        const filtLow = ac.createBiquadFilter();
        filtLow.type = 'bandpass';
        filtLow.frequency.setValueAtTime(190, now);
        filtLow.Q.value = 1.1;
        const gainLow = ac.createGain();
        gainLow.gain.setValueAtTime(0.45, now);
        srcLow.connect(filtLow);
        filtLow.connect(gainLow);
        gainLow.connect(master);

        srcHigh.start(now);
        srcLow.start(now);

        prologueWindEngine = {
          ctx: ac,
          master,
          srcHigh,
          srcLow,
          filtHigh,
          filtLow,
          panner
        };
      }

      const blz = Math.max(0.0, Math.min(1.0, blizzard01));
      const targetGain = 0.024 + blz * 0.125;
      prologueWindEngine.master.gain.setTargetAtTime(Math.max(0.0001, targetGain), now, 0.14);
      prologueWindEngine.filtHigh.frequency.setTargetAtTime(480 + blz * 840, now, 0.14);
      prologueWindEngine.filtLow.frequency.setTargetAtTime(160 + blz * 140, now, 0.18);
      if (prologueWindEngine.panner) {
        prologueWindEngine.panner.pan.setTargetAtTime(
          Math.sin(now * 0.65) * 0.52 * (0.4 + blz * 0.6),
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
    // Strict guard against accidental double-playback or concurrent starts of the 1989 opening line
    if (
      prologueStarting ||
      (prologuePlaying && activeVoicePhase === 'prologue' && voiceAudioEl && !voiceAudioEl.paused)
    ) {
      return 'playing';
    }
    prologueStarting = true;
    const myTok = ++voiceToken;
    const seg = state.lang === 'en' ? PROLOGUE_VOICE.en : PROLOGUE_VOICE.th;

    if (voiceAudioEl) {
      try {
        voiceAudioEl.loop = false;
        voiceAudioEl.onended = null;
        voiceAudioEl.onerror = null;
        voiceAudioEl.pause();
        voiceAudioEl.currentTime = 0;
      } catch (_) {}
    }

    const url = await fetchVoiceUrl(seg);
    if (voiceToken !== myTok || !url || !voiceAudioEl) {
      prologueStarting = false;
      return 'unavailable';
    }

    try {
      ensureVoiceProcessingGraph();
      applyVoiceActPreset('prologue');
      voiceAudioEl.loop = false;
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
        prologueStarting = false;
        try {
          voiceAudioEl.pause();
        } catch (_) {}
        return 'cancelled';
      }

      voiceUnlocked = true;
      prologueStarting = false;
      prologuePlaying = true;
      unifiedSequenceActive = false;
      activeUnifiedAct = null;
      activeVoicePhase = 'prologue';
      state.voicePlaying = true;
      applySidechainDucking(true, 0.5);
      notifyChange();
      if (typeof onPlaying === 'function') onPlaying();

      voiceAudioEl.onended = () => {
        if (voiceToken === myTok) {
          prologuePlaying = false;
          activeVoicePhase = 'idle';
          state.voicePlaying = false;
          applySidechainDucking(false, 0.95);
          notifyChange();
          if (typeof onEnded === 'function') onEnded();
        }
      };
      voiceAudioEl.onerror = () => {
        if (voiceToken === myTok) {
          prologuePlaying = false;
          activeVoicePhase = 'idle';
          state.voicePlaying = false;
          applySidechainDucking(false, 0.85);
          notifyChange();
        }
      };
      return 'playing';
    } catch (_) {
      prologueStarting = false;
      prologuePlaying = false;
      activeVoicePhase = 'idle';
      if (typeof onBlocked === 'function') onBlocked();
      return 'blocked';
    }
  }

  // --------------------------------------------------------------------------
  // 4E. LAYER 1 (LFE) + LAYER 2 (HARD FOLEY SFX) + LAYER 3 (5-LAYER AMBIENCE)
  // --------------------------------------------------------------------------
  function playOpticalTransientClick(ac, startTime, freqHz = 2400, gainAmp = 0.08, panVal = 0.0) {
    if (!ac || !noiseBuffers) return;
    try {
      const dest = sfxBus || ac.destination;
      const src = ac.createBufferSource();
      src.buffer = noiseBuffers.transientBuf;

      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freqHz, startTime);
      bp.Q.value = 3.2;

      const g = ac.createGain();
      g.gain.setValueAtTime(gainAmp, startTime);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.085);

      src.connect(bp);
      bp.connect(g);
      if (typeof ac.createStereoPanner === 'function') {
        const p = ac.createStereoPanner();
        p.pan.setValueAtTime(panVal, startTime);
        g.connect(p);
        p.connect(dest);
      } else {
        g.connect(dest);
      }
      src.start(startTime);
    } catch (_) {}
  }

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
      if (eng.lfeRumbleGain) {
        eng.lfeRumbleGain.gain.cancelScheduledValues(now);
        eng.lfeRumbleGain.gain.setValueAtTime(Math.max(0.0001, eng.lfeRumbleGain.gain.value), now);
        eng.lfeRumbleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      }

      setTimeout(() => {
        for (let i = 0; i < eng.nodes.length; i++) {
          try {
            eng.nodes[i].stop();
            eng.nodes[i].disconnect();
          } catch (_) {}
        }
        try {
          eng.master.disconnect();
          if (eng.lfeRumbleGain) eng.lfeRumbleGain.disconnect();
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
      const destSfx = sfxBus || ac.destination;
      const destAmb = ambienceBus || ac.destination;
      const destLfe = lfeBus || ac.destination;

      const master = ac.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.86, now + 0.35);
      master.connect(destSfx);

      const lfeRumbleOsc = ac.createOscillator();
      lfeRumbleOsc.type = 'sine';
      lfeRumbleOsc.frequency.setValueAtTime(48.0, now);
      const lfeHarmOsc = ac.createOscillator();
      lfeHarmOsc.type = 'triangle';
      lfeHarmOsc.frequency.setValueAtTime(96.0, now);
      const lfeHarmGain = ac.createGain();
      lfeHarmGain.gain.setValueAtTime(0.28, now);
      const lfeRumbleGain = ac.createGain();
      lfeRumbleGain.gain.setValueAtTime(0.0001, now);
      lfeRumbleOsc.connect(lfeRumbleGain);
      lfeHarmOsc.connect(lfeHarmGain);
      lfeHarmGain.connect(lfeRumbleGain);
      lfeRumbleGain.connect(destLfe);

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
      fiberLfoDepth.gain.setValueAtTime(0.007, now);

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
      laserFilter.frequency.setValueAtTime(1450, now);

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
      flameLowFilter.frequency.setValueAtTime(170, now);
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
      flameCrackleFilter.frequency.setValueAtTime(920, now);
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
      alpineAirFilter.Q.value = 1.4;
      const alpineAirGain = ac.createGain();
      alpineAirGain.gain.setValueAtTime(0.0001, now);
      alpineAirSrc.connect(alpineAirFilter);
      alpineAirFilter.connect(alpineAirGain);
      alpineAirGain.connect(destAmb);

      const startAt = now + 0.03;
      const nodes = [
        lfeRumbleOsc,
        lfeHarmOsc,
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
        lfeRumbleOsc,
        lfeRumbleGain,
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
      const dest = sfxBus || ac.destination;
      const pans = [-0.46, 0.0, 0.46];

      playOpticalTransientClick(ac, now, 3100, 0.075, -0.18);
      playOpticalTransientClick(ac, now + 0.065, 4200, 0.055, 0.18);

      [587.33, 880.0, 1479.98].forEach((hz, idx) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        const st = now + idx * 0.065;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(0.026 / (1 + idx * 0.25), st + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 0.95);
        osc.connect(g);
        if (typeof ac.createStereoPanner === 'function') {
          const p = ac.createStereoPanner();
          p.pan.setValueAtTime(pans[idx] || 0, st);
          g.connect(p);
          p.connect(dest);
        } else {
          g.connect(dest);
        }
        osc.start(st);
        osc.stop(st + 1.0);
      });
    } catch (_) {}
  }

  function playImaxGoDropSfx() {
    const ac = ensureAudioCtx();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const destLfe = lfeBus || ac.destination;

      const osc = ac.createOscillator();
      const harm = ac.createOscillator();
      const g = ac.createGain();
      const harmG = ac.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(58, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 1.15);

      harm.type = 'triangle';
      harm.frequency.setValueAtTime(116, now);
      harm.frequency.exponentialRampToValueAtTime(68, now + 1.05);
      harmG.gain.setValueAtTime(0.24, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.22, now + 0.045);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

      osc.connect(g);
      harm.connect(harmG);
      harmG.connect(g);
      g.connect(destLfe);

      osc.start(now);
      harm.start(now);
      osc.stop(now + 1.5);
      harm.stop(now + 1.5);
    } catch (_) {}
  }

  function playOgsIgnitionSubSfx() {
    if (!state.audioOn) return;
    const ac = ensureAudioCtx();
    if (!ac) return;
    try {
      const now = ac.currentTime;
      const destLfe = lfeBus || ac.destination;

      playOpticalTransientClick(ac, now, 1850, 0.11, 0.0);

      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(94, now);
      osc.frequency.exponentialRampToValueAtTime(35, now + 0.78);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.20, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);
      osc.connect(g);
      g.connect(destLfe);
      osc.start(now);
      osc.stop(now + 0.98);
    } catch (_) {}
  }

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
        const destLfe = lfeBus || ac.destination;
        const duck = (state.voicePlaying ? 0.56 : 0.94) * act;

        [
          { delay: 0.0, f0: 66, f1: 38, amp: 0.17 * duck, dur: 0.22 },
          { delay: 0.155, f0: 56, f1: 35, amp: 0.12 * duck, dur: 0.20 }
        ].forEach((b) => {
          const osc = ac.createOscillator();
          const g = ac.createGain();
          const st = now + b.delay;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(b.f0, st);
          osc.frequency.exponentialRampToValueAtTime(b.f1, st + b.dur);
          g.gain.setValueAtTime(0.0001, st);
          g.gain.linearRampToValueAtTime(b.amp, st + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, st + b.dur + 0.045);
          osc.connect(g);
          g.connect(destLfe);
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
      const destLfe = lfeBus || ac.destination;
      const sub = ac.createOscillator();
      const subG = ac.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(112, now);
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.88);
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(0.15, now + 0.12);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
      sub.connect(subG);
      subG.connect(destLfe);
      sub.start(now);
      sub.stop(now + 1.25);
    } catch (_) {}
  }

  function updateOrbitalLaunchAudio(takeoffData) {
    if (!state.audioOn) {
      if (photonicEngine && photonicEngine.ctx) {
        photonicEngine.master.gain.setTargetAtTime(0.0001, photonicEngine.ctx.currentTime, 0.22);
        photonicEngine.lfeRumbleGain.gain.setTargetAtTime(0.0001, photonicEngine.ctx.currentTime, 0.22);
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

      photonicEngine.master.gain.setTargetAtTime(0.86, now, 0.18);

      const rumbleEnergy = Math.max(uPow * 0.72, retPow * 0.60, heat * 0.85);
      const rumbleDuck = state.voicePlaying ? 0.45 : 0.90;
      photonicEngine.lfeRumbleGain.gain.setTargetAtTime(
        Math.max(0.0001, rumbleEnergy * 0.075 * rumbleDuck),
        now,
        0.22
      );
      photonicEngine.lfeRumbleOsc.frequency.setTargetAtTime(
        42.0 + uPow * 16.0 + heat * 12.0,
        now,
        0.25
      );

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
        photonicEngine.lfeRumbleGain.gain.setTargetAtTime(0.0001, now, 0.24);
        return;
      }

      const exitFade = 1.0 - Math.max(0, Math.min(1, (p - 0.63) / 0.09));
      if (exitFade <= 0.01) {
        stopDroneRotorSfx();
        return;
      }

      const spdBoost = Math.min(1.0, (speed || 0) * 12.0);
      const wind = Math.max(0.0, Math.min(1.0, snowWindIntensity || 0.35));
      const auroraApproach = p > 0.54 ? Math.min(1.0, (p - 0.54) / 0.12) : 0.0;

      const mesoEnv =
        p > 0.26 && p < 0.43
          ? Math.sin(((p - 0.26) / 0.17) * Math.PI)
          : 0.0;
      const atmoAirDensity = Math.max(0.0, Math.min(1.0, (p - 0.38) / 0.26));

      photonicEngine.master.gain.setTargetAtTime(0.80 * exitFade, now, 0.20);
      photonicEngine.fiberGain.gain.setTargetAtTime(0.0001, now, 0.25);

      photonicEngine.lfeRumbleGain.gain.setTargetAtTime(
        Math.max(0.0001, (0.016 + mesoEnv * 0.068) * exitFade),
        now,
        0.18
      );
      photonicEngine.flameLowGain.gain.setTargetAtTime(
        Math.max(0.0001, mesoEnv * 0.095 * exitFade),
        now,
        0.18
      );
      photonicEngine.flameCrackleGain.gain.setTargetAtTime(
        Math.max(0.0001, mesoEnv * 0.042 * exitFade),
        now,
        0.16
      );

      photonicEngine.laserGain.gain.setTargetAtTime(
        Math.max(0.0001, 0.012 + spdBoost * 0.009 + auroraApproach * 0.016),
        now,
        0.22
      );
      photonicEngine.shimmerGain.gain.setTargetAtTime(
        Math.max(0.0001, 0.010 + spdBoost * 0.008 + auroraApproach * 0.014),
        now,
        0.20
      );
      photonicEngine.shimmerFilter.frequency.setTargetAtTime(
        2200 + p * 1800,
        now,
        0.22
      );

      photonicEngine.alpineAirGain.gain.setTargetAtTime(
        Math.max(0.0001, (atmoAirDensity * 0.022 + wind * 0.014) * (1.0 - auroraApproach * 0.80)),
        now,
        0.20
      );
      photonicEngine.alpineAirFilter.frequency.setTargetAtTime(
        380 + atmoAirDensity * 560,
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
      const destLfe = lfeBus || ac.destination;
      const destSfx = sfxBus || ac.destination;

      setMixPreset('impact_sanctuary');

      if (bgmDuckGain && bgmGraphConnected) {
        bgmSilenceCutActive = true;
        bgmDuckGain.gain.cancelScheduledValues(now);
        bgmDuckGain.gain.setValueAtTime(Math.max(0.001, bgmDuckGain.gain.value), now);
        bgmDuckGain.gain.exponentialRampToValueAtTime(0.04, now + 0.04);
        bgmDuckGain.gain.setValueAtTime(0.04, now + 0.20);
        const resumeLevel = state.voicePlaying ? 0.42 : 1.0;
        bgmDuckGain.gain.exponentialRampToValueAtTime(resumeLevel, now + 1.35);
        setTimeout(() => {
          bgmSilenceCutActive = false;
        }, 1400);
      }

      const sub = ac.createOscillator();
      const subG = ac.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(118, now);
      sub.frequency.exponentialRampToValueAtTime(32, now + 0.70);
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(0.30, now + 0.015);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
      sub.connect(subG);
      subG.connect(destLfe);
      sub.start(now);
      sub.stop(now + 1.0);

      playOpticalTransientClick(ac, now, 5400, 0.08, 0.0);

      const stereoPans = [-0.68, -0.26, 0.26, 0.68];
      [523.25, 783.99, 987.77, 1318.51].forEach((hz, idx) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        const st = now + 0.03 + idx * 0.032;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(0.060 / (1 + idx * 0.16), st + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 2.85);
        osc.connect(g);
        if (typeof ac.createStereoPanner === 'function') {
          const p = ac.createStereoPanner();
          p.pan.setValueAtTime(stereoPans[idx] || 0, st);
          g.connect(p);
          p.connect(destSfx);
        } else {
          g.connect(destSfx);
        }
        osc.start(st);
        osc.stop(st + 2.95);
      });
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // 4F. MASTER AUDIO ORCHESTRATION, 3-ACT NARRATION & ZERO-DRIFT SUBTITLE SYNC
  // --------------------------------------------------------------------------
  function stopAllAudio(keepDrone = false) {
    clearCrossfadeTimers();
    voiceToken += 1;
    prologueStarting = false;
    prologuePlaying = false;
    unifiedSequenceActive = false;
    activeUnifiedAct = null;
    lastUnifiedMappedFrac = 0.0;
    activeVoicePhase = 'idle';
    ogsSubTriggered = false;
    lastHeartbeatIndex = -1;
    bgmSilenceCutActive = false;
    state.voicePlaying = false;
    state.audioOn = false;
    setVacuumSilenceFactor(0.0);
    applySidechainDucking(false, 0.35);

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

  function waitCancelableMs(ms, myTok) {
    return new Promise((resolve) => {
      const tid = setTimeout(resolve, Math.max(0, ms));
      crossfadeTimers.push(tid);
      if (voiceToken !== myTok) {
        clearTimeout(tid);
        resolve();
      }
    });
  }

  /**
   * Plays all 3 Directed Orbital-to-Portal Voice Acts sequentially on the single
   * unlocked voiceAudioEl (100% iOS/Android safe), triggering per-act EQ presets,
   * the Orbital Premiere Stinger (Act 1), and the Emotional Heart Climax Swell (Act 3).
   */
  async function startOrbital2027AndLegacyNarration() {
    if (!state.audioOn) return;
    const myTok = ++voiceToken;
    prologuePlaying = false;
    unifiedSequenceActive = true;
    activeVoicePhase = 'unified';
    lastUnifiedMappedFrac = 0.0;
    state.voicePlaying = true;
    notifyChange();

    const acts = state.lang === 'en' ? UNIFIED_VOICE_ACTS.en : UNIFIED_VOICE_ACTS.th;
    // Fetch all 3 acts concurrently (instant cache hit if prewarmed during Prologue/GO!)
    const urlPromises = acts.map((act) => fetchVoiceUrl(act));

    for (let i = 0; i < acts.length; i++) {
      const act = acts[i];
      const url = await urlPromises[i];
      if (voiceToken !== myTok || !state.audioOn) return;

      activeUnifiedAct = act;
      lastUnifiedMappedFrac = act.fracStart;

      // Apply bespoke vocal EQ & theater presence for this emotional act
      ensureVoiceProcessingGraph();
      applyVoiceActPreset(act.eqPreset || 'premiere');

      // Fire cinematic musical stinger right on key emotional beats
      if (act.stinger === 'orbital_reveal') {
        playOrbitalRevealStinger();
      } else if (act.stinger === 'emotional_climax') {
        playEmotionalKeyPhraseSwell();
      }

      // Let the cinema score cradle Act 3 slightly closer (0.44) vs tight clarity in Act 1/2 (0.36)
      const duckLvl = act.eqPreset === 'heart_climax' ? 0.44 : 0.36;
      applySidechainDucking(true, 0.45, duckLvl);

      if (url && voiceAudioEl) {
        await new Promise((resolve) => {
          voiceAudioEl.onended = resolve;
          voiceAudioEl.onerror = resolve;
          voiceAudioEl.muted = false;
          voiceAudioEl.volume = 1.0;
          voiceAudioEl.src = url;
          const pp = voiceAudioEl.play();
          if (pp && typeof pp.catch === 'function') {
            pp.catch(resolve);
          }
        });
      }

      if (voiceToken !== myTok || !state.audioOn) return;
      lastUnifiedMappedFrac = act.fracEnd;

      // Intentional dramatic breath pause between acts (score briefly swells up!)
      if (act.pauseAfterMs > 0 && i < acts.length - 1) {
        applySidechainDucking(true, 0.30, 0.58);
        await waitCancelableMs(act.pauseAfterMs, myTok);
        if (voiceToken !== myTok || !state.audioOn) return;
      }
    }

    if (voiceToken === myTok) {
      unifiedSequenceActive = false;
      activeUnifiedAct = null;
      activeVoicePhase = 'idle';
      state.voicePlaying = false;
      applySidechainDucking(false, 1.05);
      notifyChange();
    }
  }

  /**
   * Returns exact synchronized narration telemetry for src/main.js subtitles.
   * For the 3-Act Unified sequence, maps each act's real audio playback progress
   * directly into its [fracStart, fracEnd] window -> ZERO subtitle drift!
   */
  function getNarrationState() {
    if (activeVoicePhase === 'unified' && unifiedSequenceActive) {
      let mapped = lastUnifiedMappedFrac;
      if (
        activeUnifiedAct &&
        voiceAudioEl &&
        !voiceAudioEl.paused &&
        !voiceAudioEl.ended &&
        Number.isFinite(voiceAudioEl.duration) &&
        voiceAudioEl.duration > 0.25 &&
        Number.isFinite(voiceAudioEl.currentTime)
      ) {
        const localFrac = Math.max(
          0.0,
          Math.min(1.0, voiceAudioEl.currentTime / voiceAudioEl.duration)
        );
        mapped =
          activeUnifiedAct.fracStart +
          localFrac * (activeUnifiedAct.fracEnd - activeUnifiedAct.fracStart);
        lastUnifiedMappedFrac = mapped;
      }
      return {
        active: true,
        phase: 'unified',
        currentTime: mapped * 100.0,
        duration: 100.0,
        lang: state.lang
      };
    }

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
    voiceToken += 1;
    prologueStarting = false;
    prologuePlaying = false;
    unifiedSequenceActive = false;
    activeUnifiedAct = null;
    activeVoicePhase = 'idle';
    state.voicePlaying = false;
    state.audioOn = true;
    if (voiceAudioEl) {
      try {
        voiceAudioEl.onended = null;
        voiceAudioEl.onerror = null;
        voiceAudioEl.pause();
        voiceAudioEl.currentTime = 0;
      } catch (_) {}
    }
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
    setMixPreset,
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
