/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/audio/keynoteAudio.js (Module 9 of 10 — IMAX Aerospace & Voice Engine)
 * Purpose : Orchestrates 24kHz bilingual studio AI welcome narration (local/CDN/
 *           Cloudflare Worker PCM-to-WAV fallback, zero robotic TTS), 124 BPM
 *           Apple Keynote Tone.js soundtrack with auto-ducking, and a full
 *           IMAX Stealth Aerospace Sound Engine for VALKYRIE X1:
 *             • Magnetic Catapult Release + Twin 2D Stealth Plasma-Aerospike Jet
 *             • Hypersonic 1,800°C Re-Entry Sub-Bass Rumble & Ionized Sheath
 *             • Authentic Dual N-Wave Sonic Boom & Prandtl-Glauert Vapor Snap
 *             • Active Stealth Airbrake Buffet & Blowing Alpine Snow-Mist Wind
 *             • Sleek High-Altitude Stealth Turbofan Cruise (ZERO propeller chop!)
 *             • Diamond Crystal Heart Collision Sub-Impact & Shimmer Chord
 * ============================================================================
 */

import { ENGINE_CONFIG, VOICE_PACKS } from '../config.js';

// ============================================================================
// 1. APPLE KEYNOTE 124 BPM HARMONIC PROGRESSION CONSTANTS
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

// Epic IMAX Orbital Cinema Score (Interstellar / First Man Sci-Fi Progression)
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

// Orbital Barrel-Roll Scene 2027 Welcome Intro (chains directly into full original VOICE_PACKS)
const ORBITAL_2027_INTRO = {
  th: {
    file: '',
    text: 'และในวันนี้ ปี สองพันยี่สิบเจ็ด ขอต้อนรับทุกท่านเข้าสู่ Organ Cloud 2.0 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี',
    style: 'Prestigious, warm, inspiring Thai female Apple Keynote presenter voice, clear articulation and uplifting cinematic energy',
    pauseAfterMs: 600
  },
  en: {
    file: '',
    text: 'And today, in 2027, welcome to Organ Cloud 2.0, Center of Excellence in Organ Transplantation, Rajavithi Hospital.',
    style: 'Prestigious, warm, inspiring female Apple Keynote presenter voice, clear articulation and uplifting cinematic energy',
    pauseAfterMs: 600
  }
};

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

    // If payload already contains a RIFF/WAVE header, return directly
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
    dv.setUint32(16, 16, true);       // Subchunk1Size (PCM)
    dv.setUint16(20, 1, true);        // AudioFormat (1 = PCM)
    dv.setUint16(22, 1, true);        // NumChannels (Mono)
    dv.setUint32(24, rate, true);     // SampleRate
    dv.setUint32(28, rate * 2, true); // ByteRate
    dv.setUint16(32, 2, true);        // BlockAlign
    dv.setUint16(34, 16, true);       // BitsPerSample
    writeStr(36, 'data');
    dv.setUint32(40, len, true);

    new Uint8Array(buf, 44).set(raw.subarray(0, len));
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  } catch (_) {
    return '';
  }
}

// ============================================================================
// 3. PROCEDURAL AEROSPACE NOISE BUFFER GENERATORS (PINK + DEEP BROWN)
// ============================================================================
function createAerospaceNoiseBuffers(ac) {
  const sr = ac.sampleRate || 48000;
  const len = Math.floor(sr * 3.0);

  // Seamless Pink Noise (Jet exhaust, plasma sheath, alpine wind shear)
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
    pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.16;
    b6 = w * 0.115926;
  }

  // Seamless Deep Brown Noise (Hypersonic sub-bass re-entry rumble & hull pressure)
  const brownBuf = ac.createBuffer(1, len, sr);
  const brData = brownBuf.getChannelData(0);
  let lastOut = 0.0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2.0 - 1.0;
    lastOut = (lastOut + 0.024 * w) / 1.024;
    brData[i] = Math.max(-1.0, Math.min(1.0, lastOut * 3.6));
  }

  return { pinkBuf, brownBuf };
}

// ============================================================================
// 4. KEYNOTE AUDIO & IMAX STEALTH PROPULSION SFX ENGINE FACTORY
// ============================================================================

/**
 * Creates the modular IMAX Aerospace Audio & 24kHz AI Voice engine.
 * @param {{
 *   state: ReturnType<import('../config.js').createInitialState>,
 *   onStateChange?: () => void
 * }} params
 */
export function createKeynoteAudioEngine({ state, onStateChange } = {}) {
  let audioCtx = null;
  let noiseBuffers = null;
  let propulsionEngine = null;
  let prologueWindEngine = null;
  let sonicBoomTriggered = false;

  let voiceAudioEl = null;
  let voiceToken = 0;
  let voiceUnlocked = false;
  let prologuePlaying = false;
  let everestWelcomeTok = 0;
  const audioCache = Object.create(null);
  const crossfadeTimers = [];

  // Tone.js Synthesizer State
  let keynoteRig = null;
  let keynoteMasterGain = null;
  let keynoteSeqId = null;
  let keynoteStep = 0;
  let keynoteBar = 0;

  // Epic IMAX Orbital Cinema Score State (plays during Launch Bay, Orbit & Re-Entry)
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
        noiseBuffers = createAerospaceNoiseBuffers(audioCtx);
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
          // Warm audible poetic underscore from the exact moment GO is pressed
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
  // 4A-ORBITAL. EPIC IMAX ORBITAL CINEMA SCORE (LAUNCH BAY -> 4K EARTH -> RE-ENTRY)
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

      // Warm Interstellar-style orchestral organ / string swell
      const organPad = new ToneLib.PolySynth(ToneLib.Synth, {
        maxPolyphony: 8,
        oscillator: { type: 'fatsawtooth', count: 3, spread: 20 },
        envelope: { attack: 0.65, decay: 0.45, sustain: 0.72, release: 1.8 }
      }).connect(new ToneLib.Filter({ frequency: 1350, type: 'lowpass', Q: 0.9 }).connect(reverb));

      // Shimmering crystalline orbital ostinato arpeggio
      const cosmicArp = new ToneLib.PolySynth(ToneLib.FMSynth, {
        maxPolyphony: 8,
        harmonicity: 2.0,
        modulationIndex: 1.4,
        oscillator: { type: 'sine' },
        modulation: { type: 'triangle' },
        envelope: { attack: 0.012, decay: 0.34, sustain: 0.06, release: 0.55 }
      }).connect(delay);

      // Deep cinematic sub-bass pulse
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

      // Clear any previous Keynote or Prologue loop before starting Orbital Score
      if (keynoteSeqId !== null) {
        ToneLib.Transport.clear(keynoteSeqId);
        keynoteSeqId = null;
      }
      state.bgmActive = false;

      const targetBpm = ambientOnly ? 78 : 96;
      if (prologueScoreActive && ToneLib.Transport.state === 'started') {
        // Glide tempo smoothly from Poetic Piano (74 BPM) into Orbital Score (96 BPM)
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

          // Majestic wide organ-string swell at start of every bar
          if (s === 0) {
            orbitalScoreRig.organPad.triggerAttackRelease(ch.organ, '1m', time, 0.28);
            orbitalScoreRig.subPulse.triggerAttackRelease(ch.bass, '2n', time, 0.54);
          } else if (s === 4 && !ambientOnly) {
            orbitalScoreRig.subPulse.triggerAttackRelease(ch.bass, '4n', time, 0.36);
          }

          // Crystalline Hans Zimmer-style pulsing orbital arpeggio
          const note = ch.arp[s % ch.arp.length];
          if (note && (!ambientOnly || s % 2 === 0)) {
            const vel = s % 4 === 0 ? 0.38 : 0.24;
            orbitalScoreRig.cosmicArp.triggerAttackRelease(note, '8n', time, vel);
          }

          orbitalStep = (s + 1) % 8;
          if (orbitalStep === 0) orbitalBar += 1;
        }, '8n');
      }
      const goalVol = ambientOnly ? 0.16 : 0.30;
      const fadeInSec = ambientOnly ? 1.8 : (prologueScoreActive ? 2.6 : 1.15);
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
    const key = seg.file || `tts_${seg.text.slice(0, 48)}`;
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

    if (!seg.text) return '';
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
            text: seg.text,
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
      const pack = state.lang === 'en' ? VOICE_PACKS.en : VOICE_PACKS.th;
      if (pack && pack[0]) {
        fetchVoiceUrl(pack[0]).catch(() => {});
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

  /**
   * Pre-caches the 1989 Prologue, 2027 Barrel-Roll Welcome, and the full
   * original VOICE_PACKS (Website, Anatomy, AI Skill Lab, IP) for instant playback.
   */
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
  // 4B-PROLOGUE. 1989 PAPER AIRPLANE NARRATION & ALPINE BLIZZARD WIND ENGINE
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
      const targetGain = (0.018 + blz * 0.145) * voiceDuck;
      const targetFreq = 480 + blz * 640;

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
      // Browser autoplay policy blocked unmuted playback before user gesture
      prologuePlaying = false;
      if (typeof onBlocked === 'function') onBlocked();
      return 'blocked';
    }
  }

  // --------------------------------------------------------------------------
  // 4C. IMAX STEALTH PLASMA-AEROSPIKE JET, RE-ENTRY ROAR, SONIC BOOM & WIND
  //     (Replaces old drone propeller sound completely — ZERO rotor chop!)
  // --------------------------------------------------------------------------
  function stopDroneRotorSfx() {
    sonicBoomTriggered = false;
    if (!propulsionEngine) return;
    const eng = propulsionEngine;
    propulsionEngine = null;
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
   * Builds and ignites the live multi-layer Stealth Valkyrie X1 Aerospace Audio
   * Engine (Magnetic Catapult Release -> Twin 2D Plasma-Aerospike Jet Ignition
   * -> Hypersonic Re-Entry Plasma Bus -> Stealth Airbrake Wind Shear Bus).
   */
  function playDroneSpoolSfx(useFadeSequence = true) {
    stopDroneRotorSfx();
    const ac = ensureAudioCtx();
    if (!ac || !noiseBuffers) return;

    sonicBoomTriggered = false;

    try {
      const now = ac.currentTime;

      // Soft master compressor prevents harsh digital clipping during Sonic Boom & Re-entry
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 18;
      comp.ratio.value = 4.5;
      comp.attack.value = 0.008;
      comp.release.value = 0.18;
      comp.connect(ac.destination);

      const master = ac.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.linearRampToValueAtTime(0.92, now + 0.18);
      master.connect(comp);

      // ----------------------------------------------------------------------
      // ONE-SHOT 1: Orbital Launch Bay Magnetic Clamp Release & Railgun Pulse
      // ----------------------------------------------------------------------
      const lockSub = ac.createOscillator();
      const lockSubG = ac.createGain();
      lockSub.type = 'sine';
      lockSub.frequency.setValueAtTime(145, now);
      lockSub.frequency.exponentialRampToValueAtTime(38, now + 0.42);
      lockSubG.gain.setValueAtTime(0.0001, now);
      lockSubG.gain.linearRampToValueAtTime(0.24, now + 0.015);
      lockSubG.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
      lockSub.connect(lockSubG);
      lockSubG.connect(master);
      lockSub.start(now);
      lockSub.stop(now + 0.50);

      // Crisp orbital telemetry release chime (deep resonant Sci-Fi triad, not a toy ESC beep)
      [392.0, 587.33, 783.99].forEach((hz, idx) => {
        const chime = ac.createOscillator();
        const cg = ac.createGain();
        const st = now + idx * 0.075;
        chime.type = 'triangle';
        chime.frequency.setValueAtTime(hz, st);
        cg.gain.setValueAtTime(0.0001, st);
        cg.gain.linearRampToValueAtTime(0.036, st + 0.014);
        cg.gain.exponentialRampToValueAtTime(0.0001, st + 0.24);
        chime.connect(cg);
        cg.connect(master);
        chime.start(st);
        chime.stop(st + 0.26);
      });

      // ----------------------------------------------------------------------
      // LAYER 1: TWIN 2D STEALTH PLASMA-AEROSPIKE / TURBOFAN JET ENGINE
      // ----------------------------------------------------------------------
      const jetNoise = ac.createBufferSource();
      jetNoise.buffer = noiseBuffers.pinkBuf;
      jetNoise.loop = true;

      const jetFilter = ac.createBiquadFilter();
      jetFilter.type = 'lowpass';
      jetFilter.frequency.setValueAtTime(240, now);
      jetFilter.frequency.exponentialRampToValueAtTime(1380, now + 1.9);
      jetFilter.Q.value = 1.15;

      const jetRoarGain = ac.createGain();
      jetRoarGain.gain.setValueAtTime(0.0001, now);
      jetRoarGain.gain.linearRampToValueAtTime(0.20, now + 1.65);
      if (useFadeSequence) {
        jetRoarGain.gain.linearRampToValueAtTime(0.11, now + 3.2);
      }

      jetNoise.connect(jetFilter);
      jetFilter.connect(jetRoarGain);
      jetRoarGain.connect(master);

      // Deep Aerospike Plasma Sub-Core Hum (54Hz -> 78Hz smooth harmonic)
      const jetCoreOsc = ac.createOscillator();
      jetCoreOsc.type = 'triangle';
      jetCoreOsc.frequency.setValueAtTime(46, now);
      jetCoreOsc.frequency.exponentialRampToValueAtTime(76, now + 1.85);

      const jetCoreFilter = ac.createBiquadFilter();
      jetCoreFilter.type = 'lowpass';
      jetCoreFilter.frequency.value = 190;

      const jetCoreGain = ac.createGain();
      jetCoreGain.gain.setValueAtTime(0.0001, now);
      jetCoreGain.gain.linearRampToValueAtTime(0.14, now + 1.65);

      jetCoreOsc.connect(jetCoreFilter);
      jetCoreFilter.connect(jetCoreGain);
      jetCoreGain.connect(master);

      // Sleek Dual-Spool Stealth Compressor Turbine Whine (smooth sine pair, F-22 / SR-72 style)
      const turbOsc1 = ac.createOscillator();
      const turbOsc2 = ac.createOscillator();
      turbOsc1.type = 'sine';
      turbOsc2.type = 'sine';
      turbOsc1.frequency.setValueAtTime(340, now);
      turbOsc2.frequency.setValueAtTime(345, now);
      turbOsc1.frequency.exponentialRampToValueAtTime(780, now + 2.1);
      turbOsc2.frequency.exponentialRampToValueAtTime(791, now + 2.1);

      const turbFilter = ac.createBiquadFilter();
      turbFilter.type = 'bandpass';
      turbFilter.frequency.setValueAtTime(760, now);
      turbFilter.Q.value = 2.4;

      const turbGain = ac.createGain();
      turbGain.gain.setValueAtTime(0.0001, now);
      turbGain.gain.linearRampToValueAtTime(0.022, now + 1.9);

      turbOsc1.connect(turbFilter);
      turbOsc2.connect(turbFilter);
      turbFilter.connect(turbGain);
      turbGain.connect(master);

      // ----------------------------------------------------------------------
      // LAYER 2: HYPERSONIC 1,800°C RE-ENTRY PLASMA SUB-BASS & IONIZED SHEATH
      // ----------------------------------------------------------------------
      const reentrySubSrc = ac.createBufferSource();
      reentrySubSrc.buffer = noiseBuffers.brownBuf;
      reentrySubSrc.loop = true;

      const reentrySubFilter = ac.createBiquadFilter();
      reentrySubFilter.type = 'lowpass';
      reentrySubFilter.frequency.value = 155;
      reentrySubFilter.Q.value = 1.9;

      const reentrySubGain = ac.createGain();
      reentrySubGain.gain.setValueAtTime(0.0001, now);

      reentrySubSrc.connect(reentrySubFilter);
      reentrySubFilter.connect(reentrySubGain);
      reentrySubGain.connect(master);

      // High-energy ionized plasma bow-shock hiss & turbulent flutter
      const plasmaHissSrc = ac.createBufferSource();
      plasmaHissSrc.buffer = noiseBuffers.pinkBuf;
      plasmaHissSrc.loop = true;

      const plasmaHissFilter = ac.createBiquadFilter();
      plasmaHissFilter.type = 'bandpass';
      plasmaHissFilter.frequency.value = 1150;
      plasmaHissFilter.Q.value = 0.95;

      const plasmaHissGain = ac.createGain();
      plasmaHissGain.gain.setValueAtTime(0.0001, now);

      plasmaHissSrc.connect(plasmaHissFilter);
      plasmaHissFilter.connect(plasmaHissGain);
      plasmaHissGain.connect(master);

      // ----------------------------------------------------------------------
      // LAYER 3: ACTIVE STEALTH AIRBRAKE BUFFET & BLOWING ALPINE SNOW-MIST WIND
      // ----------------------------------------------------------------------
      const windSrc = ac.createBufferSource();
      windSrc.buffer = noiseBuffers.pinkBuf;
      windSrc.loop = true;

      const windFilter = ac.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 740;
      windFilter.Q.value = 1.25;

      const windGain = ac.createGain();
      windGain.gain.setValueAtTime(0.0001, now);

      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(master);

      // Start all continuous loops cleanly
      jetNoise.start(now + 0.04);
      jetCoreOsc.start(now + 0.04);
      turbOsc1.start(now + 0.04);
      turbOsc2.start(now + 0.04);
      reentrySubSrc.start(now + 0.04);
      plasmaHissSrc.start(now + 0.04);
      windSrc.start(now + 0.04);

      propulsionEngine = {
        ctx: ac,
        master,
        jetFilter,
        jetRoarGain,
        jetCoreOsc,
        jetCoreGain,
        turbOsc1,
        turbOsc2,
        turbFilter,
        turbGain,
        reentrySubFilter,
        reentrySubGain,
        plasmaHissFilter,
        plasmaHissGain,
        windFilter,
        windGain,
        ignitionHoldUntil: now + 1.45,
        nodes: [
          jetNoise,
          jetCoreOsc,
          turbOsc1,
          turbOsc2,
          reentrySubSrc,
          plasmaHissSrc,
          windSrc
        ]
      };
    } catch (_) {}
  }

  /**
   * Fires an authentic Dual N-Wave Supersonic Sonic Boom (Nose Shock + Tail
   * Shock separated by 115ms) + Prandtl-Glauert Vapor Condensation Snap!
   */
  function playSonicBoomSfx() {
    if (!state.audioOn) return;
    const ac = ensureAudioCtx();
    if (!ac || !noiseBuffers) return;

    try {
      const now = ac.currentTime;
      const duck = state.voicePlaying ? 0.58 : 1.0;

      // Dual N-Wave Sonic Boom impulses (t=0.0s nose shock, t=0.115s tail shock)
      [0.0, 0.115].forEach((delaySec, idx) => {
        const st = now + delaySec;
        const amp = (idx === 0 ? 0.34 : 0.24) * duck;

        // Deep chest-thumping sub-bass pressure wave
        const sub = ac.createOscillator();
        const subG = ac.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(idx === 0 ? 94 : 78, st);
        sub.frequency.exponentialRampToValueAtTime(24, st + 0.62);
        subG.gain.setValueAtTime(0.0001, st);
        subG.gain.linearRampToValueAtTime(amp, st + 0.012);
        subG.gain.exponentialRampToValueAtTime(0.0001, st + 0.72);
        sub.connect(subG);
        subG.connect(ac.destination);
        sub.start(st);
        sub.stop(st + 0.76);

        // High-pressure atmospheric shock crack
        const crack = ac.createBufferSource();
        crack.buffer = noiseBuffers.pinkBuf;
        const cFilt = ac.createBiquadFilter();
        cFilt.type = 'lowpass';
        cFilt.frequency.setValueAtTime(idx === 0 ? 2800 : 1900, st);
        cFilt.frequency.exponentialRampToValueAtTime(180, st + 0.55);
        const cGain = ac.createGain();
        cGain.gain.setValueAtTime(0.0001, st);
        cGain.gain.linearRampToValueAtTime(amp * 0.78, st + 0.008);
        cGain.gain.exponentialRampToValueAtTime(0.0001, st + 0.60);
        crack.connect(cFilt);
        cFilt.connect(cGain);
        cGain.connect(ac.destination);
        crack.start(st);
        crack.stop(st + 0.64);
      });

      // Prandtl-Glauert Vapor Cone condensation swoosh tail
      const vapor = ac.createBufferSource();
      vapor.buffer = noiseBuffers.pinkBuf;
      const vFilt = ac.createBiquadFilter();
      vFilt.type = 'bandpass';
      vFilt.frequency.setValueAtTime(1450, now + 0.08);
      vFilt.frequency.exponentialRampToValueAtTime(520, now + 1.35);
      vFilt.Q.value = 1.3;
      const vGain = ac.createGain();
      vGain.gain.setValueAtTime(0.0001, now + 0.05);
      vGain.gain.linearRampToValueAtTime(0.11 * duck, now + 0.22);
      vGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);
      vapor.connect(vFilt);
      vFilt.connect(vGain);
      vGain.connect(ac.destination);
      vapor.start(now + 0.05);
      vapor.stop(now + 1.50);
    } catch (_) {}
  }

  /**
   * Real-time telemetry audio driver for Phase A2 (Pro IMAX 28s Orbital Launch):
   *   • Shot 1–2 (Orbital Bay & Wide Earth): Twin 2D Plasma-Aerospike Jet burn
   *   • Shot 3 (Wing Hard-Mount): Visceral 1,800°C Plasma Sub-Bass & Ionized Sheath
   *   • Shot 4 (Telephoto Meteor): Distant roaring meteor plasma trail
   *   • Shot 5 (Low-G Flare): Dual N-Wave Sonic Boom + Airbrake Snow-Mist Wind Shear
   *   • Shot 6 (Everest Entry): Smooth transition to sleek Stealth Turbofan Cruise
   */
  function updateOrbitalLaunchAudio(takeoffData) {
    if (!state.audioOn) {
      if (propulsionEngine && propulsionEngine.ctx) {
        propulsionEngine.master.gain.setTargetAtTime(0.0001, propulsionEngine.ctx.currentTime, 0.20);
      }
      return;
    }
    if (!propulsionEngine) {
      playDroneSpoolSfx(false);
    }
    if (!propulsionEngine || !propulsionEngine.ctx || !takeoffData) return;

    try {
      const ac = propulsionEngine.ctx;
      const now = ac.currentTime;
      if (now < (propulsionEngine.ignitionHoldUntil || 0)) return;

      const jp = Math.max(0.0, Math.min(1.0, takeoffData.jetPower || 0.0));
      const heat = Math.max(0.0, Math.min(1.0, takeoffData.reentryHeat || 0.0));
      const tail = Math.max(0.0, Math.min(1.0, takeoffData.meteorTail || 0.0));
      const shock = Math.max(0.0, Math.min(1.0, takeoffData.sonicShock || 0.0));
      const brake = Math.max(0.0, Math.min(1.0, takeoffData.airbrakeDeploy || 0.0));
      const wind = Math.max(0.0, Math.min(1.0, takeoffData.snowWindIntensity || 0.0));
      const prop = Math.max(0.0, Math.min(1.0, takeoffData.propBlend || 0.0));
      const stage = takeoffData.takeoffStage || 'dock_release';

      // Auto-duck smoothly under the 24kHz AI welcome voice so narration is 100% intelligible
      const voiceDuck = state.voicePlaying ? 0.44 : 1.0;

      // Camera proximity weighting per IMAX shot (visceral on Wing Hard-Mount, airy on 135mm Telephoto!)
      const proximity =
        stage === 'wing_hardmount'
          ? 1.18
          : stage === 'telephoto_meteor'
            ? 0.72
            : stage === 'orbital_wide'
              ? 0.80
              : 0.94;

      propulsionEngine.master.gain.setTargetAtTime(0.92 * voiceDuck, now, 0.16);

      // 1. Twin 2D Stealth Plasma-Aerospike Jet / Alpine Turbofan Cruise
      const jetAmt = Math.max(jp, prop * 0.34);
      propulsionEngine.jetRoarGain.gain.setTargetAtTime(
        Math.max(0.0001, (0.03 + jetAmt * 0.15) * proximity),
        now,
        0.14
      );
      propulsionEngine.jetFilter.frequency.setTargetAtTime(
        340 + jp * 1350 + prop * 460,
        now,
        0.14
      );
      propulsionEngine.jetCoreGain.gain.setTargetAtTime(
        Math.max(0.0001, (0.02 + jp * 0.11 + prop * 0.04) * proximity),
        now,
        0.14
      );
      propulsionEngine.jetCoreOsc.frequency.setTargetAtTime(
        52 + jp * 36 + prop * 18,
        now,
        0.16
      );

      // Subtle high-tech turbine compressor whine during jet thrust & alpine cruise
      const turbVol = Math.max(0.0001, (jp * 0.016 + prop * 0.018) * proximity);
      propulsionEngine.turbGain.gain.setTargetAtTime(turbVol, now, 0.16);
      const tFreq = 580 + jp * 340 + prop * 260;
      propulsionEngine.turbOsc1.frequency.setTargetAtTime(tFreq, now, 0.16);
      propulsionEngine.turbOsc2.frequency.setTargetAtTime(tFreq * 1.014, now, 0.16);
      propulsionEngine.turbFilter.frequency.setTargetAtTime(tFreq, now, 0.16);

      // 2. Hypersonic 1,800°C Re-Entry Plasma Sub-Bass & Ionized Sheath
      const plasmaAmt = Math.max(heat, tail * 0.75);
      propulsionEngine.reentrySubGain.gain.setTargetAtTime(
        Math.max(0.0001, plasmaAmt * 0.28 * proximity),
        now,
        0.14
      );
      propulsionEngine.reentrySubFilter.frequency.setTargetAtTime(
        115 + plasmaAmt * 185 + (stage === 'wing_hardmount' ? 60 : 0),
        now,
        0.14
      );
      propulsionEngine.plasmaHissGain.gain.setTargetAtTime(
        Math.max(0.0001, plasmaAmt * 0.11 * proximity),
        now,
        0.12
      );
      propulsionEngine.plasmaHissFilter.frequency.setTargetAtTime(
        920 + heat * 980,
        now,
        0.14
      );

      // 3. Active Stealth Airbrake Buffet & Blowing Alpine Snow-Mist Wind Shear
      const aeroAmt = Math.max(wind * 0.65, brake * 0.95);
      propulsionEngine.windGain.gain.setTargetAtTime(
        Math.max(0.0001, aeroAmt * 0.16 * proximity),
        now,
        0.12
      );
      // Deploying speedbrakes deepens the aerodynamic buffet frequency & widens roar
      propulsionEngine.windFilter.frequency.setTargetAtTime(
        980 - brake * 420 + wind * 240,
        now,
        0.14
      );

      // 4. Trigger Dual N-Wave Sonic Boom once as Valkyrie punches through Mach 1!
      if (shock > 0.14 && !sonicBoomTriggered) {
        sonicBoomTriggered = true;
        playSonicBoomSfx();
      } else if (shock < 0.01 && stage === 'dock_release') {
        sonicBoomTriggered = false;
      }
    } catch (_) {}
  }

  /**
   * Real-time audio driver for Phase B (Everest Stealth Jet Cruise + Airbrake
   * Wind Shear during Fly-By -> Aurora Afterburner Dive -> Diamond Silence).
   */
  function updateDroneFlightAudio(
    p,
    speed,
    active,
    airbrakeDeploy = 0.0,
    snowWindIntensity = 0.35
  ) {
    if (!propulsionEngine || !propulsionEngine.ctx) return;
    try {
      const ac = propulsionEngine.ctx;
      const now = ac.currentTime;
      if (!active || !state.audioOn) {
        propulsionEngine.master.gain.setTargetAtTime(0.0001, now, 0.24);
        return;
      }

      const exitFade = 1.0 - Math.max(0, Math.min(1, (p - 0.63) / 0.09));
      if (exitFade <= 0.01) {
        stopDroneRotorSfx();
        return;
      }

      const voiceDuck = state.voicePlaying ? 0.45 : 1.0;
      const spdBoost = Math.min(1.0, (speed || 0) * 14.0);
      const brake = Math.max(0.0, Math.min(1.0, airbrakeDeploy || 0.0));
      const wind = Math.max(0.0, Math.min(1.0, snowWindIntensity || 0.35));
      const auroraDive = p > 0.56 ? Math.min(1.0, (p - 0.56) / 0.10) : 0.0;

      propulsionEngine.master.gain.setTargetAtTime(0.88 * voiceDuck * exitFade, now, 0.18);

      // Sleek Stealth Turbofan / Scramjet Everest Cruise (ZERO helicopter/propeller chop!)
      propulsionEngine.jetRoarGain.gain.setTargetAtTime(
        Math.max(0.0001, 0.038 + spdBoost * 0.036 + auroraDive * 0.065),
        now,
        0.18
      );
      propulsionEngine.jetFilter.frequency.setTargetAtTime(
        640 + spdBoost * 580 + auroraDive * 740,
        now,
        0.18
      );
      propulsionEngine.jetCoreGain.gain.setTargetAtTime(
        Math.max(0.0001, 0.024 + spdBoost * 0.020 + auroraDive * 0.048),
        now,
        0.18
      );
      propulsionEngine.jetCoreOsc.frequency.setTargetAtTime(
        64 + spdBoost * 20 + auroraDive * 26,
        now,
        0.18
      );

      // Refined turbine whistle
      const tFreq = 720 + spdBoost * 240 + auroraDive * 280;
      propulsionEngine.turbGain.gain.setTargetAtTime(
        Math.max(0.0001, 0.011 + spdBoost * 0.008 + auroraDive * 0.010),
        now,
        0.18
      );
      propulsionEngine.turbOsc1.frequency.setTargetAtTime(tFreq, now, 0.18);
      propulsionEngine.turbOsc2.frequency.setTargetAtTime(tFreq * 1.012, now, 0.18);
      propulsionEngine.turbFilter.frequency.setTargetAtTime(tFreq, now, 0.18);

      // Silence re-entry plasma layer during Everest atmospheric cruise
      propulsionEngine.reentrySubGain.gain.setTargetAtTime(0.0001, now, 0.22);
      propulsionEngine.plasmaHissGain.gain.setTargetAtTime(0.0001, now, 0.22);

      // Active Airbrake buffet & alpine snow-mist rushing past the wings on Fly-By!
      propulsionEngine.windGain.gain.setTargetAtTime(
        Math.max(0.0001, (0.018 + wind * 0.032 + brake * 0.075) * (1.0 - auroraDive * 0.7)),
        now,
        0.16
      );
      propulsionEngine.windFilter.frequency.setTargetAtTime(
        920 - brake * 360 + spdBoost * 260,
        now,
        0.16
      );
    } catch (_) {}
  }

  function playHeartImpactSfx() {
    if (!state.audioOn) return;
    const ac = ensureAudioCtx();
    if (!ac) return;
    try {
      const now = ac.currentTime;

      // Deep cinematic sub-bass impact thump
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
  function stopAllAudio(keepDrone = false) {
    clearCrossfadeTimers();
    voiceToken += 1;
    everestWelcomeTok = 0;
    prologuePlaying = false;
    state.voicePlaying = false;
    state.audioOn = false;
    stopPrologueWindAudio();
    stopPrologueCinemaBed(0.25);
    stopOrbitalCinemaScore(0.25);
    if (!keepDrone) stopDroneRotorSfx();

    if (voiceAudioEl) {
      try {
        voiceAudioEl.onended = null;
        voiceAudioEl.onerror = null;
        voiceAudioEl.pause();
        voiceAudioEl.currentTime = 0;
      } catch (_) {}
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
   * Starts the Orbital Launch & Re-Entry aerospace SFX + Epic IMAX Orbital
   * Cinema Score on automatic Match-Cut from Paper Airplane (or GO click),
   * deferring the 124 BPM Apple Keynote BGM & Welcome Voice until Valkyrie
   * descends into the Himalayan mountain range!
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

    playDroneSpoolSfx(false);
    // Launch inspiring Interstellar-style Orbital Cinema Score during Space & Re-Entry!
    startOrbitalCinemaScore(false);
  }

  /**
   * Seamless emotional audio crossfade from the 1989 Paper Airplane Prologue
   * into Orbital Data Center Launch Bay 01:
   *   • Sustains & gently fades out the Poetic Piano/Pad (2.3s) + Alpine Wind (1.9s)
   *   • Crossfades in the warm Orbital Cinema Organ/Arp (2.6s) with zero Transport cut
   *   • Delays hydraulic clamp release & stealth thruster spool (1.45s) so sound
   *     blooms naturally right as the mist dissolves to reveal VALKYRIE X1!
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

    // 1. Gently dissolve blizzard wind & start overlapping Orbital Cinema Score
    stopPrologueWindAudio(1.95);
    startOrbitalCinemaScore(false);

    // 2. Smoothly fade out the poetic 1989 piano/pad beneath the rising orbital score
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

    // 3. Ignite hydraulic clamp release & twin stealth thrusters smoothly after veil clears
    crossfadeTimers.push(
      setTimeout(() => {
        if (voiceToken === myTok && state.audioOn) {
          playDroneSpoolSfx(false);
        }
      }, 1450)
    );
  }

  /**
   * Smoothly crossfades out the Orbital Cinema Score and fades in the original
   * 124 BPM Apple Keynote BGM as Valkyrie descends toward Mount Everest.
   */
  function startEverestKeynoteBgm() {
    if (!state.audioOn || state.bgmActive) return;
    stopOrbitalCinemaScore(0.95);
    startKeynoteBgm(0.001, 1.45, state.voicePlaying ? 0.11 : 0.26);
  }

  /**
   * Plays the 2027 Welcome Intro right as VALKYRIE X1 performs its 360° orbital
   * barrel roll above Earth, then seamlessly chains ALL original VOICE_PACKS
   * segments (สืบสานความเป็นที่ 1, Website, Anatomy, AI Skill Lab & ทรัพย์สินทางปัญญา).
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

  /**
   * Begins the original 24kHz Studio AI Welcome Narration right as the
   * spacecraft glides down into the Mount Everest mountain corridor.
   */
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

  /**
   * Choreographed Orbital Launch Audio Sequence (legacy immediate mode):
   *   t = 0.00s : Magnetic Catapult Release + Twin 2D Stealth Plasma Jet ignition
   *   t = 2.00s : Fade in 124 BPM Apple Keynote BGM cleanly beneath propulsion
   *   t = 3.20s : Duck BGM & propulsion -> Launch 24kHz Studio AI Welcome Voice
   */
  function playDroneThenFadeToKeynote() {
    stopAllAudio(false);
    unlockAllAudioOnGesture();
    const myTok = ++voiceToken;
    state.audioOn = true;
    notifyChange();

    const pack = state.lang === 'en' ? VOICE_PACKS.en : VOICE_PACKS.th;
    if (pack && pack[0]) fetchVoiceUrl(pack[0]).catch(() => {});
    if (pack && pack[1]) fetchVoiceUrl(pack[1]).catch(() => {});

    playDroneSpoolSfx(true);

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

  /**
   * Cleanly stops all active audio buses, timers, Web Audio contexts, and
   * revokes cached Blob URLs on page teardown.
   */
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
    playDroneSpoolSfx,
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
