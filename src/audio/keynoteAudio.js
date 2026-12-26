/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/audio/keynoteAudio.js (Module 9 of 10 — Pure 1,550 nm FSO
 *           Photonic Space Telecom & 24kHz Studio AI Voice Engine)
 * Build   : BUILD 17:15 (100% Full Code — ZERO Aircraft / Jet / Turbine /
 *           Sonic-Boom Sounds! Pure Photonic Laser, PAT Lock & Plasma Flame)
 * Purpose : Orchestrates 24kHz bilingual studio AI welcome narration (exact
 *           "ออร์แกน คลาวด์ สองจุดศูนย์" / "Organ Cloud two point zero"
 *           pronunciation), three seamlessly crossfading Tone.js musical scores
 *           (1989 Poetic Piano -> Orbital Cinema Organ/Arp -> 124 BPM Apple
 *           Keynote BGM), and a brand-new Pure 1,550 nm Free-Space Optics
 *           (FSO) Photonic Sound Design Engine:
 *             • Stage 1 (Fiber Backbone): Crystalline glass-fiber data pulse
 *               resonance gliding from Medical Hub to Alpine OGS Peak
 *             • Stage 2 (Adaptive Optics & PAT): Micro-piezo glass mirror
 *               shimmer + Emerald PAT Optical Acquisition Lock Chime
 *             • Stage 3–4 (1,550 nm FSO Uplink & OISL): Ethereal pure harmonic
 *               photonic beam carrier (zero jet roar, zero turbine whine!)
 *             • Stage 5 (Volumetric Real-Fire Return): Warm crackling plasma
 *               flame shimmer & deep thermal bloom plunging to Mount Everest
 *             • Mount Everest Cinema Sweep: Whisper-clean crystalline photonic
 *               light-stream glide + soft alpine breeze piercing the 5 Clear
 *               Optical Glass 3D Titles -> Diamond Crystal Heart Impact Chord
 * ============================================================================
 */

import { ENGINE_CONFIG, VOICE_PACKS } from '../config.js';

// ============================================================================
// 1. APPLE KEYNOTE 124 BPM & CINEMA SCORE HARMONIC PROGRESSION CONSTANTS
// ============================================================================
const KEYNOTE_CHORDS = [
  { pad: ['C3', 'G3', 'B3', 'D4', 'E4'], piano: ['C4', 'E4', 'G4', 'B4', 'D5'], bass: 'C2', bassHi: 'C3' },
  { pad: ['B2', 'G3', 'A3', 'D4', 'G4'], piano: ['B3', 'D4', 'G4', 'A4', 'D5'], bass: 'B1', bassHi: 'B2' },
  { pad: ['A2', 'E3', 'G3', 'B3', 'C4'], piano: ['A3', 'C4', 'E4', 'G4', 'B4'], bass: 'A1', bassHi: 'A2' },
  { pad: ['F2', 'C3', 'E3', 'G3', 'A3'], piano: ['F3', 'A3', 'C4', 'E4', 'G4'], bass: 'F1', bassHi: 'F2' }
];

const KEYNOTE_ARP = ['C5', 'D5', 'E5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6', 'G6'];
const ARP_A = [0, 2, 3, null, 5, 3, 2, null, 6, 5, 3, null, 7, 6, 5, 3];
const ARP_B = [3, 5, 6, null, 8, 6, 5, 3, 7, null, 6, 5, 3, 2, 5, null];

// Epic IMAX Orbital Cinema Score (Interstellar / Space Telecom Progression)
const ORBITAL_SCORE_CHORDS = [
  { organ: ['D2', 'A2', 'D3', 'F3', 'A3'], arp: ['A4', 'D5', 'E5', 'F5', 'A5', 'E5', 'D5', 'A4'], bass: 'D1' },
  { organ: ['Bb1', 'F2', 'Bb2', 'D3', 'F3'], arp: ['F4', 'Bb4', 'C5', 'D5', 'F5', 'D5', 'C5', 'Bb4'], bass: 'Bb1' },
  { organ: ['C2', 'G2', 'C3', 'E3', 'G3'], arp: ['G4', 'C5', 'D5', 'E5', 'G5', 'E5', 'D5', 'C5'], bass: 'C2' },
  { organ: ['A1', 'E2', 'A2', 'C3', 'E3'], arp: ['E4', 'A4', 'B4', 'C5', 'E5', 'C5', 'B4', 'A4'], bass: 'A1' }
];

// Gentle Poetic Piano & Warm Pad Progression for 1989 Paper Airplane Prologue
const PROLOGUE_SCORE_CHORDS = [
  { pad: ['C3', 'G3', 'B3', 'E4'], notes: ['E4', 'G4', 'B4', 'D5'] },
  { pad: ['A2', 'E3', 'G3', 'C4'], notes: ['C4', 'E4', 'G4', 'B4'] },
  { pad: ['F2', 'C3', 'E3', 'A3'], notes: ['A3', 'C4', 'E4', 'G4'] },
  { pad: ['G2', 'D3', 'F#3', 'B3'], notes: ['B3', 'D4', 'G4', 'A4'] }
];

// Opening Paper Airplane Prologue 24kHz Studio AI Narration (1989 Rajavithi Milestone)
const PROLOGUE_VOICE = {
  th: {
    file: '',
    text: 'หลายปีมาแล้ว ตั้งแต่ปี 1989 เมื่อโรงพยาบาลราชวิถี สามารถผ่าตัดเปลี่ยนหัวใจ และปอดพร้อมกันเป็นแห่งแรกของประเทศไทย',
    style: 'Warm, poetic, calm Thai female documentary narrator voice, unhurried cinematic storytelling with gentle reverence and pride'
  },
  en: {
    file: '',
    text: 'Many years ago, since 1989, when Rajavithi Hospital achieved Thailand’s first simultaneous heart and lung transplantation.',
    style: 'Warm, poetic, calm female documentary narrator voice, unhurried cinematic storytelling with gentle reverence and pride'
  }
};

// Short Orbital Bridge Narration (plays during Stage 3-4 FSO Uplink & finishes cleanly before Layer 01)
const ORBITAL_BRIDGE_VOICE = {
  th: {
    file: '',
    text: 'และในวันนี้ ปี สองพันยี่สิบเจ็ด แสงแห่งองค์ความรู้พร้อมเชื่อมโยงจากวงโคจรอวกาศ กลับสู่หัวใจของทุกคน',
    style: 'Inspiring, warm, cinematic Thai female keynote presenter voice, poised and uplifting'
  },
  en: {
    file: '',
    text: 'And today, in 2027, the light of medical knowledge connects from orbit back to every heart.',
    style: 'Inspiring, warm, cinematic female keynote presenter voice, poised and uplifting'
  }
};

// Exact Cue-Synced Narration for the 5 Atmospheric 3D Titles + Diamond Heart
// (ZERO copyright, ZERO innovation, ZERO intellectual property phrasing!)
const CINEMA_LAYER_CUES = {
  th: [
    {
      id: 'cue_0_organ_cloud',
      pTrigger: 0.004,
      text: 'ขอต้อนรับทุกท่านเข้าสู่ ออร์แกน คลาวด์ สองจุดศูนย์ โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ค่ะ',
      style: 'Warm, welcoming, prestigious Thai female Apple Keynote presenter voice, clear and friendly'
    },
    {
      id: 'cue_1_website',
      pTrigger: 0.145,
      text: 'เว็บไซต์ศูนย์รวมองค์ความรู้ด้านการบริจาคและปลูกถ่ายอวัยวะ พร้อมอีเลิร์นนิง ยี่สิบบทเรียน และผู้ช่วยเอไอน้องน้ำ',
      style: 'Clear, engaging Thai female presenter voice, smooth natural pacing'
    },
    {
      id: 'cue_2_anatomy',
      pTrigger: 0.285,
      text: 'สำรวจกายวิภาคสามมิติเสมือนจริง ครบทั้งแปดอวัยวะสำคัญ เพื่อการเรียนรู้ทางการแพทย์อย่างลึกซึ้ง',
      style: 'Clear, engaging Thai female presenter voice, smooth natural pacing'
    },
    {
      id: 'cue_3_ai_skill_lab',
      pTrigger: 0.425,
      text: 'ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริง ในห้องปฏิบัติการ เอไอ สกิล แล็บ',
      style: 'Clear, confident Thai female presenter voice, modern educational tone'
    },
    {
      id: 'cue_4_program',
      pTrigger: 0.560,
      text: 'ติดตามกำหนดการประชุมวิชาการ และโครงการพัฒนาเครือข่ายการปลูกถ่ายอวัยวะระดับประเทศ',
      style: 'Clear, inspiring Thai female presenter voice, warm cadence'
    },
    {
      id: 'cue_5_gift_of_life',
      pTrigger: 0.708,
      text: 'หนึ่งผู้บริจาค ต่อลมหายใจใหม่ได้ถึงแปดชีวิต สืบสานความหวังแห่งการให้ ตั้งแต่ปี 1989 สู่ปี 2027 เพื่อการศึกษาและสาธารณประโยชน์ค่ะ',
      style: 'Heartfelt, warm, inspiring Thai female keynote closing voice, gentle emotional resonance'
    }
  ],
  en: [
    {
      id: 'cue_0_organ_cloud',
      pTrigger: 0.004,
      text: 'Welcome to Organ Cloud two point zero, by the Center of Excellence in Organ Transplantation, Rajavithi Hospital.',
      style: 'Warm, welcoming, prestigious female Apple Keynote presenter voice, clear and friendly'
    },
    {
      id: 'cue_1_website',
      pTrigger: 0.145,
      text: 'Our official website gathers organ donation knowledge, twenty e-Learning lessons, and our AI assistant Nong Nam.',
      style: 'Clear, engaging female presenter voice, smooth natural pacing'
    },
    {
      id: 'cue_2_anatomy',
      pTrigger: 0.285,
      text: 'Explore interactive three-dimensional anatomy across all eight vital organs for deeper medical learning.',
      style: 'Clear, engaging female presenter voice, smooth natural pacing'
    },
    {
      id: 'cue_3_ai_skill_lab',
      pTrigger: 0.425,
      text: 'Practice real-world communication and clinical simulations inside the AI Skill Lab.',
      style: 'Clear, confident female presenter voice, modern educational tone'
    },
    {
      id: 'cue_4_program',
      pTrigger: 0.560,
      text: 'Follow national academic conferences and nationwide organ transplantation network programs.',
      style: 'Clear, inspiring female presenter voice, warm cadence'
    },
    {
      id: 'cue_5_gift_of_life',
      pTrigger: 0.708,
      text: 'One donor can save up to eight lives, carrying forward the gift of life from 1989 to 2027, for education and public benefit.',
      style: 'Heartfelt, warm, inspiring female keynote closing voice, gentle emotional resonance'
    }
  ]
};

/**
 * Enforces exact studio pronunciation of "organ cloud 2.0" as
 * "ออร์แกน คลาวด์ สองจุดศูนย์" (Thai) or "Organ Cloud two point zero" (English)
 * across every Gemini 24kHz TTS segment.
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
// 3. PROCEDURAL PHOTONIC & ATMOSPHERIC NOISE BUFFERS (SOFT SILKY AIR & FLAME)
// ============================================================================
function createPhotonicNoiseBuffers(ac) {
  const sr = ac.sampleRate || 48000;
  const len = Math.floor(sr * 3.0);

  // Silky Pink Noise (gentle high-altitude alpine air & crystalline photonic shimmer)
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

  // Deep Warm Brown Noise (subtle volumetric fire thermal swell — zero jet roar!)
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

/**
 * Creates the modular Pure 1,550 nm FSO Photonic SFX & 24kHz AI Voice engine.
 * Preserves 100% API compatibility with src/main.js while removing every trace
 * of aircraft/jet/turbine/propeller/sonic-boom audio!
 *
 * @param {{
 *   state: ReturnType<import('../config.js').createInitialState>,
 *   onStateChange?: () => void
 * }} params
 */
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
  let everestWelcomeTok = 0;
  let lastTriggeredCueIdx = -1;
  const audioCache = Object.create(null);
  const crossfadeTimers = [];

  // Tone.js 124 BPM Apple Keynote BGM State
  let keynoteRig = null;
  let keynoteMasterGain = null;
  let keynoteSeqId = null;
  let keynoteStep = 0;
  let keynoteBar = 0;

  // Epic IMAX Orbital Cinema Score State (plays during FSO Uplink, OISL & Fire Return)
  let orbitalScoreRig = null;
  let orbitalScoreGain = null;
  let orbitalSeqId = null;
  let orbitalStep = 0;
  let orbitalBar = 0;
  let orbitalScoreActive = false;

  // Poetic 1989 Paper Airplane Prologue Underscore State
  let prologueScoreRig = null;
  let prologueScoreGain = null;
  let prologueSeqId = null;
  let prologueStep = 0;
  let prologueBar = 0;
  let prologueScoreActive = false;

  try {
    voiceAudioEl = new Audio();
    voiceAudioEl.playsInline = true;
  } catch (_) {
    voiceAudioEl = null;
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
   * Unlocks Web Audio, Tone.js, and HTMLAudioElement cleanly inside a user gesture.
   */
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
  // 4A. 124 BPM APPLE KEYNOTE SYNTHESIZER (TONE.JS)
  // --------------------------------------------------------------------------
  function ensureKeynoteSynth() {
    if (keynoteRig) return true;
    const ToneLib = window.Tone;
    if (!ToneLib) return false;
    try {
      keynoteMasterGain = new ToneLib.Gain(0.001).toDestination();
      const limiter = new ToneLib.Limiter(-1.2).connect(keynoteMasterGain);
      const reverb = new ToneLib.JCReverb({ roomSize: 0.54, wet: 0.26 }).connect(limiter);
      const delay = new ToneLib.PingPongDelay({
        delayTime: '8n.',
        feedback: 0.26,
        wet: 0.22
      }).connect(reverb);

      const pluck = new ToneLib.PolySynth(ToneLib.FMSynth, {
        maxPolyphony: 8,
        harmonicity: 2.0,
        modulationIndex: 2.1,
        oscillator: { type: 'sine' },
        modulation: { type: 'triangle' },
        envelope: { attack: 0.004, decay: 0.22, sustain: 0.02, release: 0.28 }
      }).connect(delay);

      const piano = new ToneLib.PolySynth(ToneLib.Synth, {
        maxPolyphony: 6,
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.015, decay: 0.56, sustain: 0.14, release: 0.85 }
      }).connect(reverb);

      const pad = new ToneLib.PolySynth(ToneLib.Synth, {
        maxPolyphony: 6,
        oscillator: { type: 'fatsawtooth', count: 3, spread: 24 },
        envelope: { attack: 0.14, decay: 0.36, sustain: 0.52, release: 0.85 }
      }).connect(new ToneLib.Filter({ frequency: 1900, type: 'lowpass', Q: 1.1 }).connect(reverb));

      const bass = new ToneLib.MonoSynth({
        oscillator: { type: 'sawtooth' },
        filter: { type: 'lowpass', Q: 2.0 },
        filterEnvelope: {
          attack: 0.005,
          decay: 0.14,
          sustain: 0.20,
          baseFrequency: 110,
          octaves: 2.6
        },
        envelope: { attack: 0.006, decay: 0.18, sustain: 0.42, release: 0.14 }
      }).connect(limiter);

      const kick = new ToneLib.MembraneSynth({
        pitchDecay: 0.042,
        octaves: 5.4,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.002, decay: 0.24, sustain: 0.01, release: 0.12 }
      }).connect(limiter);

      const hat = new ToneLib.NoiseSynth({
        noise: { type: 'white' },
        envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.02 }
      }).connect(new ToneLib.Filter({ frequency: 8200, type: 'highpass' }).connect(limiter));

      keynoteRig = { pluck, piano, pad, bass, kick, hat };
      return true;
    } catch (_) {
      keynoteRig = null;
      return false;
    }
  }

  function duckKeynoteBgm(targetVol, rampSec = 0.35) {
    if (!keynoteMasterGain || !state.bgmActive) return;
    try {
      keynoteMasterGain.gain.rampTo(Math.max(0.0001, Number(targetVol) || 0.14), rampSec);
    } catch (_) {}
  }

  async function startKeynoteBgm(initialVol, fadeSec, fadeToVol) {
    const ToneLib = window.Tone;
    if (!ToneLib) return;
    try {
      await ToneLib.start();
      if (!ensureKeynoteSynth()) return;

      ToneLib.Transport.bpm.value = 124;
      if (keynoteSeqId === null) {
        keynoteStep = 0;
        keynoteBar = 0;
        keynoteSeqId = ToneLib.Transport.scheduleRepeat((time) => {
          const s = keynoteStep;
          const b = keynoteBar;
          const ch = KEYNOTE_CHORDS[b % KEYNOTE_CHORDS.length];

          if (s === 0 || s === 8) {
            keynoteRig.pad.triggerAttackRelease(ch.pad, '2n', time, s === 0 ? 0.22 : 0.17);
            keynoteRig.piano.triggerAttackRelease(ch.piano.slice(0, 4), '4n', time, s === 0 ? 0.34 : 0.24);
          }
          if (s === 0 || s === 3 || s === 6 || s === 8 || s === 11 || s === 14) {
            keynoteRig.bass.triggerAttackRelease(
              s === 3 || s === 11 ? ch.bassHi : ch.bass,
              '16n',
              time,
              s % 4 === 0 ? 0.60 : 0.44
            );
          }
          const deg = (b % 2 === 1 ? ARP_B : ARP_A)[s];
          if (deg !== null && KEYNOTE_ARP[deg]) {
            keynoteRig.pluck.triggerAttackRelease(KEYNOTE_ARP[deg], '16n', time, s % 4 === 0 ? 0.58 : 0.42);
          }
          if (s % 4 === 0) keynoteRig.kick.triggerAttackRelease('C1', '8n', time, 0.70);
          if (s % 2 === 1 || s === 14) keynoteRig.hat.triggerAttackRelease('32n', time, 0.18);

          keynoteStep = (s + 1) % 16;
          if (keynoteStep === 0) keynoteBar += 1;
        }, '16n');
      }

      const startGain = initialVol !== undefined ? Math.max(0.0001, Number(initialVol)) : 0.28;
      const goalGain = fadeToVol !== undefined ? Math.max(0.0001, Number(fadeToVol)) : startGain;
      const rampDuration = fadeSec !== undefined ? Math.max(0.05, Number(fadeSec)) : 0.45;

      if (keynoteMasterGain) {
        try {
          keynoteMasterGain.gain.cancelScheduledValues(ToneLib.now());
          keynoteMasterGain.gain.setValueAtTime(startGain, ToneLib.now());
        } catch (_) {}
      }

      if (ToneLib.Transport.state !== 'started') {
        ToneLib.Transport.start('+0.04');
      }

      state.bgmActive = true;
      state.audioOn = true;
      duckKeynoteBgm(goalGain, rampDuration);
      notifyChange();
    } catch (_) {}
  }

  function stopKeynoteBgm() {
    state.bgmActive = false;
    try {
      if (keynoteMasterGain) keynoteMasterGain.gain.rampTo(0.0001, 0.25);
      const ToneLib = window.Tone;
      if (ToneLib) {
        if (keynoteSeqId !== null) {
          ToneLib.Transport.clear(keynoteSeqId);
          keynoteSeqId = null;
        }
        if (!orbitalScoreActive && !prologueScoreActive) {
          ToneLib.Transport.stop();
          ToneLib.Transport.position = 0;
        }
      }
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // 4A-PROLOGUE. POETIC 1989 PAPER AIRPLANE PIANO & WARM PAD UNDERSCORE
  // --------------------------------------------------------------------------
  function ensurePrologueScoreSynth() {
    if (prologueScoreRig) return true;
    const ToneLib = window.Tone;
    if (!ToneLib) return false;
    try {
      prologueScoreGain = new ToneLib.Gain(0.0001).toDestination();
      const limiter = new ToneLib.Limiter(-2.0).connect(prologueScoreGain);
      const reverb = new ToneLib.JCReverb({ roomSize: 0.82, wet: 0.48 }).connect(limiter);

      const softPad = new ToneLib.PolySynth(ToneLib.Synth, {
        maxPolyphony: 6,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.9, decay: 0.6, sustain: 0.68, release: 2.2 }
      }).connect(reverb);

      const feltPiano = new ToneLib.PolySynth(ToneLib.Synth, {
        maxPolyphony: 6,
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.025, decay: 1.05, sustain: 0.18, release: 1.45 }
      }).connect(new ToneLib.Filter({ frequency: 1750, type: 'lowpass', Q: 0.7 }).connect(reverb));

      const warmStrings = new ToneLib.PolySynth(ToneLib.Synth, {
        maxPolyphony: 6,
        oscillator: { type: 'fatsawtooth', count: 3, spread: 22 },
        envelope: { attack: 0.85, decay: 0.55, sustain: 0.65, release: 1.9 }
      }).connect(new ToneLib.Filter({ frequency: 980, type: 'lowpass', Q: 0.8 }).connect(reverb));

      const chimeBell = new ToneLib.PolySynth(ToneLib.FMSynth, {
        maxPolyphony: 4,
        harmonicity: 2.0,
        modulationIndex: 1.1,
        oscillator: { type: 'sine' },
        modulation: { type: 'triangle' },
        envelope: { attack: 0.015, decay: 0.72, sustain: 0.04, release: 1.1 }
      }).connect(reverb);

      prologueScoreRig = { softPad, feltPiano, warmStrings, chimeBell };
      return true;
    } catch (_) {
      prologueScoreRig = null;
      return false;
    }
  }

  async function startPrologueCinemaBed() {
    const ToneLib = window.Tone;
    if (!ToneLib) return;
    try {
      await ToneLib.start();
      if (!ensurePrologueScoreSynth()) return;

      if (keynoteSeqId !== null) {
        ToneLib.Transport.clear(keynoteSeqId);
        keynoteSeqId = null;
      }
      if (orbitalSeqId !== null) {
        ToneLib.Transport.clear(orbitalSeqId);
        orbitalSeqId = null;
      }
      state.bgmActive = false;
      orbitalScoreActive = false;

      ToneLib.Transport.bpm.value = 74;
      if (prologueSeqId === null) {
        prologueStep = 0;
        prologueBar = 0;
        prologueSeqId = ToneLib.Transport.scheduleRepeat((time) => {
          const s = prologueStep;
          const b = prologueBar;
          const ch = PROLOGUE_SCORE_CHORDS[b % PROLOGUE_SCORE_CHORDS.length];

          if (s === 0) {
            prologueScoreRig.softPad.triggerAttackRelease(ch.pad, '1m', time, 0.28);
            prologueScoreRig.warmStrings.triggerAttackRelease(ch.pad, '1m', time, 0.16);
          }
          const note = ch.notes[s % ch.notes.length];
          if (note && (s === 0 || s === 2 || s === 3 || s === 5 || s === 6 || s === 7)) {
            prologueScoreRig.feltPiano.triggerAttackRelease(note, '2n', time, s === 0 ? 0.36 : 0.24);
          }
          if (s === 0 || s === 4) {
            const hiNote = ch.notes[(s / 2 + 2) % ch.notes.length];
            if (hiNote) {
              prologueScoreRig.chimeBell.triggerAttackRelease(hiNote, '2n', time, 0.16);
            }
          }

          prologueStep = (s + 1) % 8;
          if (prologueStep === 0) prologueBar += 1;
        }, '8n');
      }

      if (prologueScoreGain) {
        try {
          prologueScoreGain.gain.cancelScheduledValues(ToneLib.now());
          prologueScoreGain.gain.setValueAtTime(0.0001, ToneLib.now());
          prologueScoreGain.gain.rampTo(0.30, 0.95);
        } catch (_) {}
      }

      if (ToneLib.Transport.state !== 'started') {
        ToneLib.Transport.start('+0.04');
      }

      prologueScoreActive = true;
      state.audioOn = true;
      notifyChange();
    } catch (_) {}
  }

  function stopPrologueCinemaBed(fadeSec = 0.75) {
    prologueScoreActive = false;
    try {
      const ToneLib = window.Tone;
      if (prologueScoreGain) {
        prologueScoreGain.gain.rampTo(0.0001, Math.max(0.05, fadeSec));
      }
      if (ToneLib && prologueSeqId !== null) {
        ToneLib.Transport.clear(prologueSeqId);
        prologueSeqId = null;
      }
      if (ToneLib && !orbitalScoreActive && !state.bgmActive && keynoteSeqId === null) {
        setTimeout(() => {
          if (!prologueScoreActive && !orbitalScoreActive && !state.bgmActive) {
            try {
              ToneLib.Transport.stop();
              ToneLib.Transport.position = 0;
            } catch (_) {}
          }
        }, Math.round(fadeSec * 1000) + 80);
      }
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // 4A-ORBITAL. EPIC IMAX ORBITAL CINEMA SCORE (FSO UPLINK -> OISL -> RETURN)
  // --------------------------------------------------------------------------
  function ensureOrbitalScoreSynth() {
    if (orbitalScoreRig) return true;
    const ToneLib = window.Tone;
    if (!ToneLib) return false;
    try {
      orbitalScoreGain = new ToneLib.Gain(0.0001).toDestination();
      const limiter = new ToneLib.Limiter(-1.5).connect(orbitalScoreGain);
      const reverb = new ToneLib.JCReverb({ roomSize: 0.78, wet: 0.44 }).connect(limiter);
      const delay = new ToneLib.PingPongDelay({
        delayTime: '8n.',
        feedback: 0.34,
        wet: 0.28
      }).connect(reverb);

      const organPad = new ToneLib.PolySynth(ToneLib.Synth, {
        maxPolyphony: 8,
        oscillator: { type: 'fatsawtooth', count: 3, spread: 20 },
        envelope: { attack: 0.65, decay: 0.45, sustain: 0.72, release: 1.8 }
      }).connect(new ToneLib.Filter({ frequency: 1350, type: 'lowpass', Q: 0.9 }).connect(reverb));

      const cosmicArp = new ToneLib.PolySynth(ToneLib.FMSynth, {
        maxPolyphony: 8,
        harmonicity: 2.0,
        modulationIndex: 1.4,
        oscillator: { type: 'sine' },
        modulation: { type: 'triangle' },
        envelope: { attack: 0.012, decay: 0.34, sustain: 0.06, release: 0.55 }
      }).connect(delay);

      const subPulse = new ToneLib.MonoSynth({
        oscillator: { type: 'triangle' },
        filter: { type: 'lowpass', frequency: 180, Q: 1.2 },
        envelope: { attack: 0.08, decay: 0.35, sustain: 0.55, release: 0.75 }
      }).connect(limiter);

      orbitalScoreRig = { organPad, cosmicArp, subPulse };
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

      const targetBpm = ambientOnly ? 78 : 96;
      if (prologueScoreActive && ToneLib.Transport.state === 'started') {
        try {
          ToneLib.Transport.bpm.rampTo(targetBpm, 2.8);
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
          const ch = ORBITAL_SCORE_CHORDS[b % ORBITAL_SCORE_CHORDS.length];

          if (s === 0) {
            orbitalScoreRig.organPad.triggerAttackRelease(ch.organ, '1m', time, 0.28);
            orbitalScoreRig.subPulse.triggerAttackRelease(ch.bass, '2n', time, 0.52);
          } else if (s === 4 && !ambientOnly) {
            orbitalScoreRig.subPulse.triggerAttackRelease(ch.bass, '4n', time, 0.34);
          }

          const note = ch.arp[s % ch.arp.length];
          if (note && (!ambientOnly || s % 2 === 0)) {
            const vel = s % 4 === 0 ? 0.36 : 0.22;
            orbitalScoreRig.cosmicArp.triggerAttackRelease(note, '8n', time, vel);
          }

          orbitalStep = (s + 1) % 8;
          if (orbitalStep === 0) orbitalBar += 1;
        }, '8n');
      }

      const goalVol = ambientOnly ? 0.16 : 0.30;
      const fadeInSec = ambientOnly ? 1.8 : prologueScoreActive ? 2.6 : 1.15;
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

  // --------------------------------------------------------------------------
  // 4B. 24kHz STUDIO AI WELCOME VOICE LOADER (ZERO ROBOTIC TTS)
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
      const cues = state.lang === 'en' ? CINEMA_LAYER_CUES.en : CINEMA_LAYER_CUES.th;
      if (cues && cues[0]) {
        fetchVoiceUrl(cues[0]).catch(() => {});
      }
    } catch (_) {}
  }

  function prewarmPrologueVoice() {
    try {
      const seg = state.lang === 'en' ? PROLOGUE_VOICE.en : PROLOGUE_VOICE.th;
      if (seg) {
        fetchVoiceUrl(seg).catch(() => {});
      }
    } catch (_) {}
  }

  function prewarmAllJourneyVoices() {
    try {
      prewarmPrologueVoice();
      const bridgeSeg = state.lang === 'en' ? ORBITAL_BRIDGE_VOICE.en : ORBITAL_BRIDGE_VOICE.th;
      if (bridgeSeg) fetchVoiceUrl(bridgeSeg).catch(() => {});

      const cues = state.lang === 'en' ? CINEMA_LAYER_CUES.en : CINEMA_LAYER_CUES.th;
      if (Array.isArray(cues)) {
        cues.forEach((seg, idx) => {
          setTimeout(() => {
            if (seg) fetchVoiceUrl(seg).catch(() => {});
          }, idx * 220);
        });
      }
    } catch (_) {}
  }

  function prewarmPrologueVoice() {
    try {
      const seg = state.lang === 'en' ? PROLOGUE_VOICE.en : PROLOGUE_VOICE.th;
      if (seg) {
        fetchVoiceUrl(seg).catch(() => {});
      }
    } catch (_) {}
  }

  function prewarmAllJourneyVoices() {
    try {
      prewarmPrologueVoice();
      const introSeg = state.lang === 'en' ? ORBITAL_2027_INTRO.en : ORBITAL_2027_INTRO.th;
      if (introSeg) fetchVoiceUrl(introSeg).catch(() => {});

      const legacyPack = state.lang === 'en' ? VOICE_PACKS.en : VOICE_PACKS.th;
      if (Array.isArray(legacyPack)) {
        if (legacyPack[0]) fetchVoiceUrl(legacyPack[0]).catch(() => {});
        if (legacyPack[1]) fetchVoiceUrl(legacyPack[1]).catch(() => {});
      }
    } catch (_) {}
  }

  function isPrologueVoicePlaying() {
    return Boolean(prologuePlaying);
  }

  function duckOrbitalScore(targetVol, rampSec = 0.45) {
    if (!orbitalScoreGain || !orbitalScoreActive) return;
    try {
      orbitalScoreGain.gain.rampTo(Math.max(0.0001, Number(targetVol) || 0.14), rampSec);
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // 4B-PROLOGUE. 1989 PAPER AIRPLANE NARRATION & GENTLE ALPINE WIND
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
      const voiceDuck = prologuePlaying ? 0.55 : 1.0;
      const targetGain = (0.014 + blz * 0.115) * voiceDuck;
      const targetFreq = 480 + blz * 580;

      prologueWindEngine.master.gain.setTargetAtTime(Math.max(0.0001, targetGain), now, 0.16);
      prologueWindEngine.filt.frequency.setTargetAtTime(targetFreq, now, 0.16);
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
      if (prologueScoreGain && prologueScoreActive) {
        try {
          prologueScoreGain.gain.rampTo(0.20, 0.35);
        } catch (_) {}
      }
      notifyChange();
      if (typeof onPlaying === 'function') onPlaying();

      voiceAudioEl.onended = () => {
        if (voiceToken === myTok) {
          prologuePlaying = false;
          state.voicePlaying = false;
          if (prologueScoreGain && prologueScoreActive) {
            try {
              prologueScoreGain.gain.rampTo(0.34, 0.65);
            } catch (_) {}
          }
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
  //     (100% ZERO Aircraft / Jet Engine / Turbine Whine / Sonic Boom!)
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

  /**
   * Initializes the 4-layer Pure 1,550 nm FSO Photonic Soundscape (exported
   * under `playDroneSpoolSfx` for 100% compatibility with existing callers):
   *   • Layer 1: Optical Fiber & Adaptive Optics Crystalline Glass Resonance
   *   • Layer 2: 1,550 nm FSO Laser & OISL Ethereal Harmonic Light Carrier
   *   • Layer 3: Volumetric Real-Fire Plasma Entry Flame (Stage 5 fire plunge ONLY)
   *   • Layer 4: High-Altitude Himalayan Air & Optical Glass Shimmer (Everest Sweep)
   */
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
      comp.attack.value = 0.010;
      comp.release.value = 0.22;
      comp.connect(ac.destination);

      const master = ac.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.85, now + 0.35);
      master.connect(comp);

      // ----------------------------------------------------------------------
      // LAYER 1: FIBER-OPTIC DATA STREAM & ADAPTIVE OPTICS GLASS RESONANCE
      //          (Warm pure sine-glass harmonic with gentle LFO shimmer)
      // ----------------------------------------------------------------------
      const fiberOscA = ac.createOscillator();
      const fiberOscB = ac.createOscillator();
      fiberOscA.type = 'sine';
      fiberOscB.type = 'triangle';
      fiberOscA.frequency.setValueAtTime(293.66, now); // D4
      fiberOscB.frequency.setValueAtTime(440.0, now);  // A4

      const fiberLfo = ac.createOscillator();
      const fiberLfoDepth = ac.createGain();
      fiberLfo.type = 'sine';
      fiberLfo.frequency.setValueAtTime(4.2, now);
      fiberLfoDepth.gain.setValueAtTime(0.008, now);

      const fiberFilter = ac.createBiquadFilter();
      fiberFilter.type = 'lowpass';
      fiberFilter.frequency.setValueAtTime(1150, now);
      fiberFilter.Q.value = 1.2;

      const fiberGain = ac.createGain();
      fiberGain.gain.setValueAtTime(0.0001, now);

      fiberLfo.connect(fiberLfoDepth);
      fiberLfoDepth.connect(fiberGain.gain);
      fiberOscA.connect(fiberFilter);
      fiberOscB.connect(fiberFilter);
      fiberFilter.connect(fiberGain);
      fiberGain.connect(master);

      // ----------------------------------------------------------------------
      // LAYER 2: 1,550 NM FSO OPTICAL LASER & OISL HARMONIC LIGHT CARRIER
      //          (Smooth resonant space-light triad — zero jet/turbine noise!)
      // ----------------------------------------------------------------------
      const laserSubOsc = ac.createOscillator();
      const laserMidOsc = ac.createOscillator();
      const laserAirOsc = ac.createOscillator();
      laserSubOsc.type = 'sine';
      laserMidOsc.type = 'sine';
      laserAirOsc.type = 'triangle';
      laserSubOsc.frequency.setValueAtTime(73.42, now);  // D2 deep optical energy
      laserMidOsc.frequency.setValueAtTime(220.0, now);  // A3 pure light carrier
      laserAirOsc.frequency.setValueAtTime(587.33, now); // D5 crystalline shimmer

      const laserFilter = ac.createBiquadFilter();
      laserFilter.type = 'lowpass';
      laserFilter.frequency.setValueAtTime(1400, now);
      laserFilter.Q.value = 0.85;

      const laserGain = ac.createGain();
      laserGain.gain.setValueAtTime(0.0001, now);

      laserSubOsc.connect(laserFilter);
      laserMidOsc.connect(laserFilter);
      laserAirOsc.connect(laserFilter);
      laserFilter.connect(laserGain);
      laserGain.connect(master);

      // High crystalline photonic sparkle air (ultra-soft high-band shimmer)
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

      // ----------------------------------------------------------------------
      // LAYER 3: VOLUMETRIC REAL-FIRE PLASMA ENTRY FLAME (STAGE 5 ONLY)
      //          (Warm organic atmospheric flame swell — zero mechanical roar!)
      // ----------------------------------------------------------------------
      const flameLowSrc = ac.createBufferSource();
      flameLowSrc.buffer = noiseBuffers.brownBuf;
      flameLowSrc.loop = true;

      const flameLowFilter = ac.createBiquadFilter();
      flameLowFilter.type = 'lowpass';
      flameLowFilter.frequency.setValueAtTime(165, now);
      flameLowFilter.Q.value = 1.4;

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
      flameCrackleFilter.Q.value = 0.9;

      const flameCrackleGain = ac.createGain();
      flameCrackleGain.gain.setValueAtTime(0.0001, now);

      flameCrackleSrc.connect(flameCrackleFilter);
      flameCrackleFilter.connect(flameCrackleGain);
      flameCrackleGain.connect(master);

      // ----------------------------------------------------------------------
      // LAYER 4: WHISPER-CLEAN ALPINE AIR GLIDE (EVEREST RETURN SWEEP)
      // ----------------------------------------------------------------------
      const alpineAirSrc = ac.createBufferSource();
      alpineAirSrc.buffer = noiseBuffers.pinkBuf;
      alpineAirSrc.loop = true;

      const alpineAirFilter = ac.createBiquadFilter();
      alpineAirFilter.type = 'bandpass';
      alpineAirFilter.frequency.setValueAtTime(640, now);
      alpineAirFilter.Q.value = 1.8;

      const alpineAirGain = ac.createGain();
      alpineAirGain.gain.setValueAtTime(0.0001, now);

      alpineAirSrc.connect(alpineAirFilter);
      alpineAirFilter.connect(alpineAirGain);
      alpineAirGain.connect(master);

      // Start all continuous optical/atmospheric layers cleanly
      const startAt = now + 0.03;
      fiberOscA.start(startAt);
      fiberOscB.start(startAt);
      fiberLfo.start(startAt);
      laserSubOsc.start(startAt);
      laserMidOsc.start(startAt);
      laserAirOsc.start(startAt);
      shimmerNoise.start(startAt);
      flameLowSrc.start(startAt);
      flameCrackleSrc.start(startAt);
      alpineAirSrc.start(startAt);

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
        nodes: [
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
        ]
      };
    } catch (_) {}
  }

  /**
   * Crisp Emerald PAT Acquisition Lock Chime when OGS locks onto LEO Gateway Satellite.
   */
  function playPatOpticalLockSfx() {
    if (!state.audioOn) return;
    const ac = ensureAudioCtx();
    if (!ac) return;

    try {
      const now = ac.currentTime;
      const duck = state.voicePlaying ? 0.55 : 1.0;

      // Pure crystalline optical harmonic triad (D5 -> A5 -> F#6)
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

  /**
   * Warm Stratospheric Photonic Cloud-Breach Swell (replaces old supersonic jet
   * sonic boom — exported under `playSonicBoomSfx` for 100% API compatibility).
   */
  function playSonicBoomSfx() {
    if (!state.audioOn) return;
    const ac = ensureAudioCtx();
    if (!ac || !noiseBuffers) return;

    try {
      const now = ac.currentTime;
      const duck = state.voicePlaying ? 0.52 : 1.0;

      // Deep warm photonic energy swell (smooth, never harsh or gun-like)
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

      // Silky crystalline cloud-parting shimmer sweep
      const mist = ac.createBufferSource();
      mist.buffer = noiseBuffers.pinkBuf;
      const mFilt = ac.createBiquadFilter();
      mFilt.type = 'bandpass';
      mFilt.frequency.setValueAtTime(1850, now);
      mFilt.frequency.exponentialRampToValueAtTime(620, now + 1.45);
      mFilt.Q.value = 1.6;
      const mGain = ac.createGain();
      mGain.gain.setValueAtTime(0.0001, now);
      mGain.gain.linearRampToValueAtTime(0.075 * duck, now + 0.22);
      mGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.55);
      mist.connect(mFilt);
      mFilt.connect(mGain);
      mGain.connect(ac.destination);
      mist.start(now);
      mist.stop(now + 1.6);
    } catch (_) {}
  }

  /**
   * Real-time Pure 1,550 nm FSO Space Telecom Audio Driver for Phase A2:
   *   • Stage 1 (Fiber Backbone): Crystalline optical fiber glass resonance
   *   • Stage 2 (Adaptive Optics & PAT): Deformable-mirror shimmer + PAT Lock Chime
   *   • Stage 3–4 (FSO Uplink & OISL): Ethereal space laser harmonic beam
   *   • Stage 5 (Volumetric Real-Fire Return): Warm plasma fire bloom -> Everest mist swell
   */
  function updateOrbitalLaunchAudio(takeoffData) {
    if (!state.audioOn) {
      if (photonicEngine && photonicEngine.ctx) {
        photonicEngine.master.gain.setTargetAtTime(0.0001, photonicEngine.ctx.currentTime, 0.22);
      }
      return;
    }
    if (!takeoffData) return;

    if (!photonicEngine) {
      playDroneSpoolSfx();
    }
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

      // Auto-duck smoothly under the 24kHz AI welcome voice so narration is crystal clear
      const voiceDuck = state.voicePlaying ? 0.42 : 1.0;
      photonicEngine.master.gain.setTargetAtTime(0.85 * voiceDuck, now, 0.18);

      // 1. Optical Fiber & Adaptive Optics Lab Glass Resonance (Stages 1 & 2)
      const groundOptics = Math.max(fPow * 0.72, aoPow);
      photonicEngine.fiberGain.gain.setTargetAtTime(
        Math.max(0.0001, groundOptics * 0.026),
        now,
        0.18
      );
      photonicEngine.fiberOscA.frequency.setTargetAtTime(293.66 + aoPow * 36.0, now, 0.22);
      photonicEngine.fiberOscB.frequency.setTargetAtTime(440.0 + aoPow * 54.0, now, 0.22);
      photonicEngine.fiberLfo.frequency.setTargetAtTime(3.6 + aoPow * 4.4, now, 0.22);

      // 2. Pure 1,550 nm FSO Optical Laser & OISL Space Carrier (Stages 3, 4 & 5)
      const beamEnergy = Math.max(bPow * 0.45, uPow, oPow * 0.92, retPow * 0.78);
      photonicEngine.laserGain.gain.setTargetAtTime(
        Math.max(0.0001, beamEnergy * 0.032),
        now,
        0.20
      );
      photonicEngine.laserSubOsc.frequency.setTargetAtTime(73.42 + oPow * 9.0 + retPow * 12.0, now, 0.24);
      photonicEngine.laserMidOsc.frequency.setTargetAtTime(220.0 + uPow * 26.0 + oPow * 42.0, now, 0.24);
      photonicEngine.laserAirOsc.frequency.setTargetAtTime(587.33 + uPow * 72.0 + oPow * 110.0, now, 0.24);
      photonicEngine.laserFilter.frequency.setTargetAtTime(950 + beamEnergy * 1100, now, 0.22);

      // Delicate crystalline photonic sparkle
      photonicEngine.shimmerGain.gain.setTargetAtTime(
        Math.max(0.0001, (aoPow * 0.35 + beamEnergy * 0.85) * 0.024),
        now,
        0.18
      );
      photonicEngine.shimmerFilter.frequency.setTargetAtTime(
        2400 + uPow * 950 + oPow * 1250,
        now,
        0.20
      );

      // 3. Volumetric Real-Fire Plasma Entry Flame (ONLY active during Stage 5 fire plunge!)
      photonicEngine.flameLowGain.gain.setTargetAtTime(
        Math.max(0.0001, heat * 0.16),
        now,
        0.16
      );
      photonicEngine.flameLowFilter.frequency.setTargetAtTime(125 + heat * 140, now, 0.16);
      photonicEngine.flameCrackleGain.gain.setTargetAtTime(
        Math.max(0.0001, heat * 0.068),
        now,
        0.14
      );
      photonicEngine.flameCrackleFilter.frequency.setTargetAtTime(720 + heat * 680, now, 0.16);

      // 4. Soft Alpine Air Transition upon descending into Everest airspace
      photonicEngine.alpineAirGain.gain.setTargetAtTime(
        Math.max(0.0001, wind * 0.034),
        now,
        0.20
      );
      photonicEngine.alpineAirFilter.frequency.setTargetAtTime(620 + wind * 240, now, 0.20);

      // One-Shot 1: Emerald PAT Optical Lock Chime when Beacon locks onto LEO Gateway
      if (bPow > 0.35 && !patLockTriggered) {
        patLockTriggered = true;
        playPatOpticalLockSfx();
      } else if (bPow < 0.02 && takeoffData.takeoffStage === 'fiber_backbone') {
        patLockTriggered = false;
      }

      // One-Shot 2: Smooth Stratospheric Photonic Cloud-Breach Swell (NO sonic boom!)
      if (cloud > 0.22 && !plasmaEntryTriggered) {
        plasmaEntryTriggered = true;
        playSonicBoomSfx();
      } else if (cloud < 0.01 && takeoffData.takeoffStage === 'fiber_backbone') {
        plasmaEntryTriggered = false;
      }
    } catch (_) {}
  }

  /**
   * Real-time audio driver for Phase B (Mount Everest 1,550 nm Photonic Return
   * Sweep through the 5 Clear Optical Glass 3D Titles -> Diamond Heart Silence).
   * ZERO aircraft engine, ZERO turbine whine, ZERO propeller chop!
   */
  function updateDroneFlightAudio(
    p,
    speed,
    active,
    airbrakeDeploy = 0.0,
    snowWindIntensity = 0.35
  ) {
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

      // Silence ground fiber & atmospheric entry fire buses cleanly over Mount Everest
      photonicEngine.fiberGain.gain.setTargetAtTime(0.0001, now, 0.25);
      photonicEngine.flameLowGain.gain.setTargetAtTime(0.0001, now, 0.25);
      photonicEngine.flameCrackleGain.gain.setTargetAtTime(0.0001, now, 0.25);

      // Whisper-pure 1,550 nm Photonic Light-Stream Harmonic (swells gently before Diamond impact)
      photonicEngine.laserGain.gain.setTargetAtTime(
        Math.max(0.0001, 0.014 + spdBoost * 0.010 + auroraApproach * 0.018),
        now,
        0.22
      );
      photonicEngine.laserSubOsc.frequency.setTargetAtTime(73.42 + auroraApproach * 14.0, now, 0.24);
      photonicEngine.laserMidOsc.frequency.setTargetAtTime(261.63 + auroraApproach * 68.0, now, 0.24); // C4 -> E4
      photonicEngine.laserAirOsc.frequency.setTargetAtTime(659.25 + auroraApproach * 124.0, now, 0.24); // E5 -> G5
      photonicEngine.laserFilter.frequency.setTargetAtTime(1250 + auroraApproach * 900, now, 0.22);

      // Crystalline light shimmer piercing the Clear Optical Glass 3D Titles
      photonicEngine.shimmerGain.gain.setTargetAtTime(
        Math.max(0.0001, 0.012 + spdBoost * 0.010 + auroraApproach * 0.014),
        now,
        0.20
      );
      photonicEngine.shimmerFilter.frequency.setTargetAtTime(
        2900 + spdBoost * 750 + auroraApproach * 900,
        now,
        0.20
      );

      // Soft Himalayan high-altitude air breeze (never harsh or aircraft-like)
      photonicEngine.alpineAirGain.gain.setTargetAtTime(
        Math.max(0.0001, (0.010 + wind * 0.018) * (1.0 - auroraApproach * 0.85)),
        now,
        0.20
      );
      photonicEngine.alpineAirFilter.frequency.setTargetAtTime(680 + spdBoost * 180, now, 0.20);
    } catch (_) {}
  }

  function playHeartImpactSfx() {
    if (!state.audioOn) return;
    const ac = ensureAudioCtx();
    if (!ac) return;
    try {
      const now = ac.currentTime;

      // Deep cinematic sub-bass impact bloom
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

      // Crystalline diamond harmonic shimmer chord (C5-G5-B5-E6)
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
  // 4D. MASTER AUDIO ORCHESTRATION & SEAMLESS CROSSFADES
  // --------------------------------------------------------------------------
  function stopAllAudio(keepDrone = false) {
    clearCrossfadeTimers();
    voiceToken += 1;
    everestWelcomeTok = 0;
    lastTriggeredCueIdx = -1;
    prologuePlaying = false;
    state.voicePlaying = false;
    state.audioOn = false;
  function resetCinemaLayerCues() {
    lastTriggeredCueIdx = -1;
  }

  /**
   * Plays the exact synchronized 24kHz AI voice cue matched 1:1 with the
   * currently appearing 3D Atmospheric Layer Title or Diamond Heart.
   */
  async function triggerCinemaLayerCue(cueIdx, { force = false } = {}) {
    if (!state.audioOn) return;
    const cues = state.lang === 'en' ? CINEMA_LAYER_CUES.en : CINEMA_LAYER_CUES.th;
    if (!Array.isArray(cues) || cueIdx < 0 || cueIdx >= cues.length) return;
    if (!force && cueIdx === lastTriggeredCueIdx) return;

    lastTriggeredCueIdx = cueIdx;
    const myTok = ++voiceToken;
    const seg = cues[cueIdx];

    // Prewarm next cue immediately for zero-gap transitions
    if (cueIdx + 1 < cues.length && cues[cueIdx + 1]) {
      fetchVoiceUrl(cues[cueIdx + 1]).catch(() => {});
    }

    const url = await fetchVoiceUrl(seg);
    if (voiceToken !== myTok || !state.audioOn || !url || !voiceAudioEl) return;

    try {
      voiceAudioEl.onended = null;
      voiceAudioEl.onerror = null;
      voiceAudioEl.pause();
      voiceAudioEl.currentTime = 0;
      voiceAudioEl.muted = false;
      voiceAudioEl.volume = 1.0;
      voiceAudioEl.src = url;

      state.voicePlaying = true;
      if (state.bgmActive) duckKeynoteBgm(0.10, 0.35);
      notifyChange();

      await new Promise((resolve) => {
        voiceAudioEl.onended = resolve;
        voiceAudioEl.onerror = resolve;
        voiceAudioEl.play().catch(resolve);
      });

      if (voiceToken === myTok) {
        state.voicePlaying = false;
        if (state.bgmActive) duckKeynoteBgm(0.24, 0.45);
        notifyChange();
      }
    } catch (_) {
      if (voiceToken === myTok) {
        state.voicePlaying = false;
        notifyChange();
      }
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

    // Sync immediately to whichever 3D layer title is currently on screen
    const p = Number(state.progress) || 0.0;
    const cues = state.lang === 'en' ? CINEMA_LAYER_CUES.en : CINEMA_LAYER_CUES.th;
    let activeCue = 0;
    for (let i = cues.length - 1; i >= 0; i--) {
      if (p >= cues[i].pTrigger) {
        activeCue = i;
        break;
      }
    }
    triggerCinemaLayerCue(activeCue, { force: true });
  }

  /**
   * Starts the Pure 1,550 nm FSO Photonic SFX + Epic IMAX Orbital Cinema Score
   * on immediate launch, prewarming all 6 layer-synced cues for Phase B.
   */
  function playOrbitalLaunchSfxOnly() {
    stopAllAudio(false);
    unlockAllAudioOnGesture();
    const myTok = ++voiceToken;
    everestWelcomeTok = myTok;
    state.audioOn = true;
    state.voicePlaying = false;
    notifyChange();

    prewarmAllJourneyVoices();
    playDroneSpoolSfx();
    startOrbitalCinemaScore(false);
  }

  /**
   * Seamless emotional audio crossfade from the 1989 Paper Airplane Prologue
   * into the Alpine OGS 1,550 nm Optical Fiber & Space Telecom Act.
   */
  function crossfadePrologueToOrbitalLaunch() {
    clearCrossfadeTimers();
    unlockAllAudioOnGesture();
    const myTok = ++voiceToken;
    everestWelcomeTok = myTok;
    lastTriggeredCueIdx = -1;
    prologuePlaying = false;
    state.voicePlaying = false;
    state.audioOn = true;
    notifyChange();

    prewarmAllJourneyVoices();

    stopPrologueWindAudio(1.95);
    startOrbitalCinemaScore(false);
    playDroneSpoolSfx();

    try {
      const ToneLib = window.Tone;
      if (prologueScoreGain) {
        prologueScoreGain.gain.rampTo(0.0001, 2.35);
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

  /**
   * Plays ONLY the brief 2027 Orbital Bridge line during Stage 3-4 FSO Uplink,
   * finishing cleanly before Layer 01 Exosphere so "Welcome to Organ Cloud 2.0"
   * fires at the exact moment the 3D title "ORGAN CLOUD 2.0" appears!
   */
  async function startOrbital2027AndLegacyNarration() {
    if (!state.audioOn) return;
    const myTok = ++voiceToken;
    everestWelcomeTok = myTok;
    prologuePlaying = false;
    state.voicePlaying = true;
    notifyChange();

    const bridgeSeg = state.lang === 'en' ? ORBITAL_BRIDGE_VOICE.en : ORBITAL_BRIDGE_VOICE.th;
    const url = await fetchVoiceUrl(bridgeSeg);
    if (voiceToken !== myTok || !state.audioOn) return;

    if (url && voiceAudioEl) {
      if (orbitalScoreActive) duckOrbitalScore(0.14, 0.40);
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
      if (orbitalScoreActive) duckOrbitalScore(0.30, 0.55);
      notifyChange();
    }
  }

  function startEverestWelcomeNarration() {
    if (!state.audioOn) return;
    if (!state.bgmActive) {
      startKeynoteBgm(0.001, 1.10, 0.14);
    }
    triggerCinemaLayerCue(0, { force: true });
  }

    stopKeynoteBgm();
    notifyChange();
  }

  async function startKeynoteWelcomeExperience(opts = {}) {
    let myTok;
    if (opts.keepBgm && opts.existingToken) {
      myTok = opts.existingToken;
    } else {
      stopAllAudio(Boolean(opts.keepDrone));
      unlockAllAudioOnGesture();
      myTok = ++voiceToken;
      startKeynoteBgm(0.001, 0.65, 0.11);
    }

    state.voicePlaying = true;
    state.audioOn = true;
    notifyChange();

    const pack = state.lang === 'en' ? VOICE_PACKS.en : VOICE_PACKS.th;
    for (let i = 0; i < pack.length; i++) {
      if (voiceToken !== myTok) return;
      const seg = pack[i];
      if (i + 1 < pack.length) {
        fetchVoiceUrl(pack[i + 1]).catch(() => {});
      }

      const url = await fetchVoiceUrl(seg);
      if (voiceToken !== myTok) return;

      if (url && voiceAudioEl) {
        if (state.bgmActive) duckKeynoteBgm(0.10, 0.42);
        await new Promise((resolve) => {
          voiceAudioEl.onended = resolve;
          voiceAudioEl.onerror = resolve;
          voiceAudioEl.src = url;
          voiceAudioEl.play().catch(resolve);
        });
      } else if (state.bgmActive) {
        duckKeynoteBgm(0.24, 0.35);
      }

      if (voiceToken !== myTok) return;
      if (seg.pauseAfterMs > 0) {
        if (state.bgmActive) duckKeynoteBgm(0.22, 0.35);
        await new Promise((resolve) => setTimeout(resolve, seg.pauseAfterMs));
      }
    }

    if (voiceToken === myTok) {
      state.voicePlaying = false;
      if (state.bgmActive) {
        duckKeynoteBgm(0.28, 0.55);
        crossfadeTimers.push(
          setTimeout(() => {
            if (voiceToken === myTok && !state.voicePlaying) {
              stopKeynoteBgm();
              state.audioOn = false;
              notifyChange();
            }
          }, 3400)
        );
      } else {
        state.audioOn = false;
        notifyChange();
      }
    }
  }

  /**
   * Starts the Pure 1,550 nm FSO Photonic SFX + Epic IMAX Orbital Cinema Score
   * on immediate launch, deferring 124 BPM Apple Keynote BGM until Everest entry.
   */
  function playOrbitalLaunchSfxOnly() {
    stopAllAudio(false);
    unlockAllAudioOnGesture();
    const myTok = ++voiceToken;
    everestWelcomeTok = myTok;
    state.audioOn = true;
    state.voicePlaying = false;
    notifyChange();

    const introSeg = state.lang === 'en' ? ORBITAL_2027_INTRO.en : ORBITAL_2027_INTRO.th;
    if (introSeg) fetchVoiceUrl(introSeg).catch(() => {});

    const pack = state.lang === 'en' ? VOICE_PACKS.en : VOICE_PACKS.th;
    if (pack && pack[0]) fetchVoiceUrl(pack[0]).catch(() => {});
    if (pack && pack[1]) fetchVoiceUrl(pack[1]).catch(() => {});

    playDroneSpoolSfx();
    startOrbitalCinemaScore(false);
  }

  /**
   * Seamless emotional audio crossfade from the 1989 Paper Airplane Prologue
   * into the Alpine OGS 1,550 nm Optical Fiber & Space Telecom Act:
   *   • Gently dissolves alpine prologue wind (1.95s) & piano pad (2.35s)
   *   • Crossfades smoothly into the Orbital Cinema Score (2.6s)
   *   • Initializes the silent-ready Photonic SFX bus (driven cleanly by live
   *     fiberPower, aoPatPower, beaconPower, uplinkPower, oislPower & reentryHeat!)
   */
  function crossfadePrologueToOrbitalLaunch() {
    clearCrossfadeTimers();
    unlockAllAudioOnGesture();
    const myTok = ++voiceToken;
    everestWelcomeTok = myTok;
    prologuePlaying = false;
    state.voicePlaying = false;
    state.audioOn = true;
    notifyChange();

    const introSeg = state.lang === 'en' ? ORBITAL_2027_INTRO.en : ORBITAL_2027_INTRO.th;
    if (introSeg) fetchVoiceUrl(introSeg).catch(() => {});

    const pack = state.lang === 'en' ? VOICE_PACKS.en : VOICE_PACKS.th;
    if (pack && pack[0]) fetchVoiceUrl(pack[0]).catch(() => {});
    if (pack && pack[1]) fetchVoiceUrl(pack[1]).catch(() => {});

    stopPrologueWindAudio(1.95);
    startOrbitalCinemaScore(false);
    playDroneSpoolSfx();

    try {
      const ToneLib = window.Tone;
      if (prologueScoreGain) {
        prologueScoreGain.gain.rampTo(0.0001, 2.35);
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
    startKeynoteBgm(0.001, 1.45, state.voicePlaying ? 0.11 : 0.26);
  }

  /**
   * Plays the 2027 Welcome Intro right as the 1,550 nm FSO Uplink climbs into
   * LEO Orbit, then seamlessly chains ALL original VOICE_PACKS segments.
   */
  async function startOrbital2027AndLegacyNarration() {
    if (!state.audioOn) return;
    const myTok = ++voiceToken;
    everestWelcomeTok = myTok;
    prologuePlaying = false;
    state.voicePlaying = true;
    notifyChange();

    const introSeg = state.lang === 'en' ? ORBITAL_2027_INTRO.en : ORBITAL_2027_INTRO.th;
    const legacyPack = (state.lang === 'en' ? VOICE_PACKS.en : VOICE_PACKS.th) || [];
    const fullQueue = introSeg ? [introSeg, ...legacyPack] : [...legacyPack];

    for (let i = 0; i < fullQueue.length; i++) {
      if (voiceToken !== myTok || !state.audioOn) return;
      const seg = fullQueue[i];
      if (!seg) continue;

      if (i + 1 < fullQueue.length && fullQueue[i + 1]) {
        fetchVoiceUrl(fullQueue[i + 1]).catch(() => {});
      }

      const url = await fetchVoiceUrl(seg);
      if (voiceToken !== myTok || !state.audioOn) return;

      if (url && voiceAudioEl) {
        if (orbitalScoreActive) duckOrbitalScore(0.14, 0.40);
        if (state.bgmActive) duckKeynoteBgm(0.10, 0.40);
        await new Promise((resolve) => {
          voiceAudioEl.onended = resolve;
          voiceAudioEl.onerror = resolve;
          voiceAudioEl.muted = false;
          voiceAudioEl.volume = 1.0;
          voiceAudioEl.src = url;
          voiceAudioEl.play().catch(resolve);
        });
      }

      if (voiceToken !== myTok || !state.audioOn) return;
      if (seg.pauseAfterMs > 0) {
        if (orbitalScoreActive) duckOrbitalScore(0.24, 0.35);
        if (state.bgmActive) duckKeynoteBgm(0.20, 0.35);
        await new Promise((resolve) => setTimeout(resolve, seg.pauseAfterMs));
      }
    }

    if (voiceToken === myTok) {
      state.voicePlaying = false;
      if (orbitalScoreActive) duckOrbitalScore(0.32, 0.55);
      if (state.bgmActive) duckKeynoteBgm(0.26, 0.55);
      notifyChange();
    }
  }

  function startEverestWelcomeNarration() {
    if (!state.audioOn || state.voicePlaying) return;
    const tok = everestWelcomeTok || ++voiceToken;
    if (!state.bgmActive) {
      startKeynoteBgm(0.001, 1.10, 0.14);
    }
    startKeynoteWelcomeExperience({
      keepDrone: true,
      keepBgm: true,
      existingToken: tok
    });
  }

  function playDroneThenFadeToKeynote() {
    stopAllAudio(false);
    unlockAllAudioOnGesture();
    const myTok = ++voiceToken;
    state.audioOn = true;
    notifyChange();

    const pack = state.lang === 'en' ? VOICE_PACKS.en : VOICE_PACKS.th;
    if (pack && pack[0]) fetchVoiceUrl(pack[0]).catch(() => {});
    if (pack && pack[1]) fetchVoiceUrl(pack[1]).catch(() => {});

    playDroneSpoolSfx();

    crossfadeTimers.push(
      setTimeout(() => {
        if (voiceToken !== myTok || !state.audioOn) return;
        startKeynoteBgm(0.001, 1.5, 0.28);
      }, 2000)
    );

    crossfadeTimers.push(
      setTimeout(() => {
        if (voiceToken !== myTok || !state.audioOn) return;
        startKeynoteWelcomeExperience({
          keepDrone: true,
          keepBgm: true,
          existingToken: myTok
        });
      }, 3200)
    );
  }

  function dispose() {
    stopAllAudio(false);
    try {
      const keys = Object.keys(audioCache);
      for (let i = 0; i < keys.length; i++) {
        const u = audioCache[keys[i]];
        if (u && u.startsWith('blob:')) {
          URL.revokeObjectURL(u);
        }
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
