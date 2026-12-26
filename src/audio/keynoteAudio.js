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
// Exciting 128 BPM Festival / Progressive Space EDM Progression (Am -> F -> C -> G)
const ORBITAL_EDM_CHORDS = [
  {
    saw: ['A3', 'C4', 'E4', 'A4'],
    lead: ['A5', null, 'C6', 'B5', 'A5', null, 'E5', 'G5', 'A5', null, 'C6', 'D6', 'E6', null, 'C6', 'B5'],
    bass: 'A1',
    bassHi: 'A2'
  },
  {
    saw: ['F3', 'A3', 'C4', 'F4'],
    lead: ['F5', null, 'A5', 'G5', 'F5', null, 'C5', 'E5', 'F5', null, 'A5', 'C6', 'D6', null, 'C6', 'A5'],
    bass: 'F1',
    bassHi: 'F2'
  },
  {
    saw: ['C3', 'G3', 'C4', 'E4'],
    lead: ['G5', null, 'E5', 'G5', 'C6', null, 'B5', 'G5', 'E5', null, 'G5', 'C6', 'E6', null, 'D6', 'C6'],
    bass: 'C2',
    bassHi: 'C3'
  },
  {
    saw: ['G3', 'B3', 'D4', 'G4'],
    lead: ['B5', null, 'G5', 'A5', 'B5', null, 'D6', 'B5', 'G5', null, 'A5', 'B5', 'D6', 'E6', 'D6', 'B5'],
    bass: 'G1',
    bassHi: 'G2'
  }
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
// Unified Continuous Single-Flow Apple Keynote Narration (ZERO choppy pauses or cue breaks!)
// Plays smoothly from Space Uplink across all 5 Atmospheric Layers -> Diamond Heart
const UNIFIED_CONTINUOUS_VOICE = {
  th: {
    file: '',
    text: 'และในวันนี้ ปี สองพันยี่สิบเจ็ด สืบสานความเป็นที่ 1 แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ ขอต้อนรับทุกท่านเข้าสู่ ออร์แกน คลาวด์ สองจุดศูนย์ ศูนย์รวมความรู้ด้านการรับบริจาคและปลูกถ่ายอวัยวะ สำรวจกายวิภาคสามมิติ ครบทั้งแปดอวัยวะสำคัญ เพื่อการเรียนรู้ความสำคัญอย่างลึกซึ้ง พร้อมระบบอีเลิร์นนิง ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริง ในห้องปฏิบัติการ เอไอ สกิล แล็บ รวมถึงติดตามกำหนดการประชุมวิชาการ และโครงการอบรมที่จัดต่อเนื่องทุกปี เพราะการบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ หนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึงแปดชีวิต ขอบคุณค่ะ',
    style: 'World-class Apple Keynote world premiere presenter, warm charismatic Thai female voice, seamless continuous studio flow, effortless natural breathing and inspiring emotional crescendo'
  },
  en: {
    file: '',
    text: 'And today, in 2027, continuing our legacy as Thailand’s first, the light of medical knowledge connects across orbit, by the Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services. Welcome to Organ Cloud two point zero, your central hub for organ donation and transplantation knowledge. Explore three-dimensional anatomy across all eight vital organs for deeper medical understanding, practice communication and real-world clinical simulations inside our e-Learning AI Skill Lab, and follow our annual academic conferences and continuing medical training programs. Because organ donation is a profound act of generosity—one donor can give a second chance at life to up to eight people. Thank you.',
    style: 'World-class Apple Keynote world premiere presenter, warm charismatic female voice, seamless continuous studio flow, effortless natural breathing and inspiring emotional crescendo'
  }
};

// Short Orbital Bridge Narration (plays during Stage 3-4 FSO Uplink & finishes cleanly before Layer 01)
const ORBITAL_BRIDGE_VOICE = {
  th: {
    file: '',
    text: 'และในวันนี้ ปี สองพันยี่สิบเจ็ด สืบสานความเป็นที่ 1 แสงแห่งความรู้พร้อมเชื่อมโยง โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    style: 'World-class Apple Keynote global stage presenter, visionary confident Thai female voice, crisp studio articulation, inspiring upward momentum and refined elegance'
  },
  en: {
    file: '',
    text: 'And today, in 2027, continuing our legacy as Thailand’s first, the light of medical knowledge connects across orbit, by the Center of Excellence in Organ Transplantation, Rajavithi Hospital, Department of Medical Services.',
    style: 'World-class Apple Keynote global stage presenter, visionary confident female voice, crisp studio articulation, inspiring upward momentum and refined elegance'
  }
};

// Exact Cue-Synced Narration for the 5 Atmospheric 3D Titles + Diamond Heart
// (Apple Keynote World Stage vocal direction • ZERO copyright/IP phrasing)
const CINEMA_LAYER_CUES = {
  th: [
    {
      id: 'cue_0_organ_cloud',
      pTrigger: 0.004,
      text: 'ขอต้อนรับทุกท่านเข้าสู่ ออร์แกน คลาวด์ สองจุดศูนย์',
      style: 'World-class Apple Keynote world premiere reveal voice, charismatic warm Thai female presenter, crisp studio presence, welcoming and iconic'
    },
    {
      id: 'cue_1_website',
      pTrigger: 0.145,
      text: 'ศูนย์รวมความรู้ด้านการรับบริจาคและปลูกถ่ายอวัยวะ',
      style: 'World-class Apple Keynote product showcase voice, polished clear Thai female presenter, effortless poise and warm clarity'
    },
    {
      id: 'cue_2_anatomy',
      pTrigger: 0.285,
      text: 'สำรวจกายวิภาคสามมิติ ครบทั้งแปดอวัยวะสำคัญ เพื่อการเรียนรู้ ความสำคัญอย่างลึกซึ้ง',
      style: 'World-class Apple Keynote innovation showcase voice, articulate awe-inspired Thai female presenter, smooth natural pacing with studio warmth'
    },
    {
      id: 'cue_3_ai_skill_lab',
      pTrigger: 0.425,
      text: 'ระบบอีเลิร์นนิง ฝึกฝนทักษะการสื่อสารและจำลองสถานการณ์จริง ในห้องปฏิบัติการ เอไอ สกิล แล็บ',
      style: 'World-class Apple Keynote AI feature presenter, confident modern Thai female voice, crisp energetic clarity and approachable authority'
    },
    {
      id: 'cue_4_program',
      pTrigger: 0.560,
      text: 'ท่านสามารถติดตามกำหนดการประชุมวิชาการ และโครงการอบรมที่จัดต่อเนื่องทุกปี',
      style: 'World-class Apple Keynote presenter voice, gracious clear Thai female host, smooth refined cadence and welcoming warmth'
    },
    {
      id: 'cue_5_gift_of_life',
      pTrigger: 0.708,
      text: 'การบริจาคอวัยวะเป็นการสร้างกุศลที่ยิ่งใหญ่ เพราะหนึ่งผู้บริจาค ช่วยต่อลมหายใจใหม่ได้ถึงแปดชีวิต ขอบคุณค่ะ',
      style: 'World-class Apple Keynote emotional finale voice, deeply heartfelt sincere Thai female speaker, gentle inspiring warmth, luminous closing cadence'
    }
  ],
  en: [
    {
      id: 'cue_0_organ_cloud',
      pTrigger: 0.004,
      text: 'Welcome to Organ Cloud two point zero.',
      style: 'World-class Apple Keynote world premiere reveal voice, charismatic warm female presenter, crisp studio presence, welcoming and iconic'
    },
    {
      id: 'cue_1_website',
      pTrigger: 0.145,
      text: 'Your central hub for organ donation and transplantation knowledge.',
      style: 'World-class Apple Keynote product showcase voice, polished clear female presenter, effortless poise and warm clarity'
    },
    {
      id: 'cue_2_anatomy',
      pTrigger: 0.285,
      text: 'Explore three-dimensional anatomy across all eight vital organs for deeper medical understanding.',
      style: 'World-class Apple Keynote innovation showcase voice, articulate awe-inspired female presenter, smooth natural pacing with studio warmth'
    },
    {
      id: 'cue_3_ai_skill_lab',
      pTrigger: 0.425,
      text: 'An e-Learning platform to practice communication and real-world clinical simulations inside the AI Skill Lab.',
      style: 'World-class Apple Keynote AI feature presenter, confident modern female voice, crisp energetic clarity and approachable authority'
    },
    {
      id: 'cue_4_program',
      pTrigger: 0.560,
      text: 'Follow our annual academic conferences and continuing medical training programs.',
      style: 'World-class Apple Keynote presenter voice, gracious clear female host, smooth refined cadence and welcoming warmth'
    },
    {
      id: 'cue_5_gift_of_life',
      pTrigger: 0.708,
      text: 'Organ donation is a profound act of generosity—because one donor can give a second chance at life to up to eight people. Thank you.',
      style: 'World-class Apple Keynote emotional finale voice, deeply heartfelt sincere female speaker, gentle inspiring warmth, luminous closing cadence'
    }
  ]
};

/**
 * Enforces exact studio pronunciation of "organ cloud 2.0" and "ที่ 1"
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
  // 4A-ORBITAL. EXCITING 128 BPM FESTIVAL / PROGRESSIVE SPACE EDM ENGINE
  // --------------------------------------------------------------------------
  function ensureOrbitalScoreSynth() {
    if (orbitalScoreRig) return true;
    const ToneLib = window.Tone;
    if (!ToneLib) return false;
    try {
      orbitalScoreGain = new ToneLib.Gain(0.0001).toDestination();
      const limiter = new ToneLib.Limiter(-1.0).connect(orbitalScoreGain);
      const reverb = new ToneLib.JCReverb({ roomSize: 0.62, wet: 0.30 }).connect(limiter);
      const delay = new ToneLib.PingPongDelay({
        delayTime: '8n.',
        feedback: 0.32,
        wet: 0.24
      }).connect(reverb);

      // Euphoric Supersaw EDM Pad/Chords (pumping on syncopated EDM beats)
      const supersaw = new ToneLib.PolySynth(ToneLib.Synth, {
        maxPolyphony: 8,
        oscillator: { type: 'fatsawtooth', count: 4, spread: 28 },
        envelope: { attack: 0.015, decay: 0.24, sustain: 0.32, release: 0.38 }
      }).connect(new ToneLib.Filter({ frequency: 3400, type: 'lowpass', Q: 1.4 }).connect(reverb));

      // Bright Festival Pluck / Synth Lead
      const edmLead = new ToneLib.PolySynth(ToneLib.FMSynth, {
        maxPolyphony: 6,
        harmonicity: 2.0,
        modulationIndex: 2.4,
        oscillator: { type: 'sawtooth' },
        modulation: { type: 'square' },
        envelope: { attack: 0.004, decay: 0.18, sustain: 0.04, release: 0.22 }
      }).connect(delay);

      // Driving Rolling 16th-Note EDM Bass
      const edmBass = new ToneLib.MonoSynth({
        oscillator: { type: 'sawtooth' },
        filter: { type: 'lowpass', Q: 2.4 },
        filterEnvelope: {
          attack: 0.004,
          decay: 0.12,
          sustain: 0.18,
          baseFrequency: 130,
          octaves: 3.1
        },
        envelope: { attack: 0.004, decay: 0.14, sustain: 0.38, release: 0.10 }
      }).connect(limiter);

      // Punchy Four-on-the-Floor EDM Kick
      const edmKick = new ToneLib.MembraneSynth({
        pitchDecay: 0.036,
        octaves: 6.2,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.001, decay: 0.22, sustain: 0.01, release: 0.10 }
      }).connect(limiter);

      // Snappy EDM Clap / Snare on Beats 2 & 4
      const edmClap = new ToneLib.NoiseSynth({
        noise: { type: 'pink' },
        envelope: { attack: 0.002, decay: 0.14, sustain: 0.0, release: 0.08 }
      }).connect(new ToneLib.Filter({ frequency: 1850, type: 'bandpass', Q: 1.1 }).connect(reverb));

      // Crisp Off-Beat EDM Hi-Hat
      const edmHat = new ToneLib.NoiseSynth({
        noise: { type: 'white' },
        envelope: { attack: 0.001, decay: 0.055, sustain: 0.0, release: 0.03 }
      }).connect(new ToneLib.Filter({ frequency: 9200, type: 'highpass' }).connect(limiter));

      orbitalScoreRig = { supersaw, edmLead, edmBass, edmKick, edmClap, edmHat };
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

      const targetBpm = ambientOnly ? 116 : 128;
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
          const ch = ORBITAL_EDM_CHORDS[b % ORBITAL_EDM_CHORDS.length];

          // 1. Punchy 4-on-the-Floor EDM Kick
          if (!ambientOnly && s % 4 === 0) {
            orbitalScoreRig.edmKick.triggerAttackRelease('C1', '8n', time, 0.88);
          }

          // 2. Snappy EDM Clap on Beats 2 & 4
          if (!ambientOnly && (s === 4 || s === 12)) {
            orbitalScoreRig.edmClap.triggerAttackRelease('16n', time, 0.44);
          }

          // 3. Driving Off-Beat & 16th EDM Hi-Hats
          if (s % 4 === 2) {
            orbitalScoreRig.edmHat.triggerAttackRelease('16n', time, 0.28);
          } else if (!ambientOnly && s % 2 === 1) {
            orbitalScoreRig.edmHat.triggerAttackRelease('32n', time, 0.12);
          }

          // 4. Sidechain-Style Pumping Supersaw EDM Chords
          if (s === 0 || s === 3 || s === 6 || s === 10 || s === 12) {
            orbitalScoreRig.supersaw.triggerAttackRelease(
              ch.saw,
              s === 0 || s === 10 ? '8n.' : '16n',
              time,
              s === 0 ? 0.30 : 0.24
            );
          }

          // 5. Rolling Off-Beat Octave EDM Bassline
          if (s % 2 === 1 || s === 0 || s === 6 || s === 14) {
            const note = s % 4 === 2 || s === 3 || s === 11 ? ch.bassHi : ch.bass;
            orbitalScoreRig.edmBass.triggerAttackRelease(note, '16n', time, s % 4 === 0 ? 0.56 : 0.66);
          }

          // 6. Euphoric Space EDM Pluck Lead Melody
          const leadNote = ch.lead[s];
          if (leadNote && (!ambientOnly || s % 4 === 0)) {
            orbitalScoreRig.edmLead.triggerAttackRelease(
              leadNote,
              '16n',
              time,
              s % 4 === 0 ? 0.52 : 0.38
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
      const seg = state.lang === 'en' ? UNIFIED_CONTINUOUS_VOICE.en : UNIFIED_CONTINUOUS_VOICE.th;
      if (seg) {
        fetchVoiceUrl(seg).catch(() => {});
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
      const unifiedSeg =
        state.lang === 'en' ? UNIFIED_CONTINUOUS_VOICE.en : UNIFIED_CONTINUOUS_VOICE.th;
      if (unifiedSeg) fetchVoiceUrl(unifiedSeg).catch(() => {});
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
    stopPrologueCinemaBed(0.25);
    stopOrbitalCinemaScore(0.25);
    stopKeynoteBgm();
    notifyChange();
  }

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
    startOrbital2027AndLegacyNarration();
  }
    }
    triggerCinemaLayerCue(activeCue, { force: true });
  }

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

  async function startOrbital2027AndLegacyNarration() {
    if (!state.audioOn) return;
    const myTok = ++voiceToken;
    everestWelcomeTok = myTok;
    prologuePlaying = false;
    state.voicePlaying = true;
    notifyChange();

    const unifiedSeg =
      state.lang === 'en' ? UNIFIED_CONTINUOUS_VOICE.en : UNIFIED_CONTINUOUS_VOICE.th;
    const url = await fetchVoiceUrl(unifiedSeg);
    if (voiceToken !== myTok || !state.audioOn) return;

    if (url && voiceAudioEl) {
      if (orbitalScoreActive) duckOrbitalScore(0.16, 0.40);
      if (state.bgmActive) duckKeynoteBgm(0.11, 0.40);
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
      if (orbitalScoreActive) duckOrbitalScore(0.34, 0.55);
      if (state.bgmActive) duckKeynoteBgm(0.24, 0.55);
      notifyChange();
    }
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

  function startEverestWelcomeNarration() {
    if (!state.audioOn) return;
    if (!state.bgmActive) {
      startKeynoteBgm(0.001, 1.10, 0.14);
    }
    triggerCinemaLayerCue(0, { force: true });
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
