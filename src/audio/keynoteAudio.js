/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/audio/keynoteAudio.js (Module 9 of 10 — Audio & Voice Engine)
 * Purpose : Orchestrates 24kHz bilingual studio AI welcome narration (local/CDN/
 *           Cloudflare Worker PCM-to-WAV fallback, zero robotic TTS), 124 BPM
 *           Apple Keynote Tone.js soundtrack with auto-ducking, realistic
 *           shrouded ducted-fan drone spool SFX, and Diamond Heart impact SFX.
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
    dv.setUint32(16, 16, true);      // Subchunk1Size (PCM)
    dv.setUint16(20, 1, true);       // AudioFormat (1 = PCM)
    dv.setUint16(22, 1, true);       // NumChannels (Mono)
    dv.setUint32(24, rate, true);    // SampleRate
    dv.setUint32(28, rate * 2, true);// ByteRate
    dv.setUint16(32, 2, true);       // BlockAlign
    dv.setUint16(34, 16, true);      // BitsPerSample
    writeStr(36, 'data');
    dv.setUint32(40, len, true);

    new Uint8Array(buf, 44).set(raw.subarray(0, len));
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  } catch (_) {
    return '';
  }
}

// ============================================================================
// 3. KEYNOTE AUDIO & DRONE SFX ENGINE FACTORY
// ============================================================================

/**
 * Creates the modular Audio & 24kHz AI Voice engine.
 * @param {{
 *   state: ReturnType<import('../config.js').createInitialState>,
 *   onStateChange?: () => void
 * }} params
 */
export function createKeynoteAudioEngine({ state, onStateChange } = {}) {
  let audioCtx = null;
  let droneRotorEngine = null;
  let voiceAudioEl = null;
  let voiceToken = 0;
  let voiceUnlocked = false;
  const audioCache = Object.create(null);
  const crossfadeTimers = [];

  // Tone.js Synthesizer State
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
  // 3A. 124 BPM APPLE KEYNOTE SYNTHESIZER (TONE.JS)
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
        ToneLib.Transport.stop();
        ToneLib.Transport.position = 0;
      }
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // 3B. 24kHz STUDIO AI WELCOME VOICE LOADER (ZERO ROBOTIC TTS)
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

    // 1. Try local static audio on coerj.com / GitHub Pages / localhost
    if (seg.file && window.__COERJ_IS_REAL_HOST) {
      const localUrl = await tryFetchStaticAudio(
        `./audio/${encodeURIComponent(seg.file)}?v=${ENGINE_CONFIG.AUDIO_VER}`
      );
      if (localUrl) {
        audioCache[key] = localUrl;
        return localUrl;
      }
    }

    // 2. Try official COERJ CDN audio mirror
    if (seg.file) {
      const cdnUrl = await tryFetchStaticAudio(
        `${ENGINE_CONFIG.REMOTE_AUDIO_BASE}${encodeURIComponent(seg.file)}?v=${ENGINE_CONFIG.AUDIO_VER}`
      );
      if (cdnUrl) {
        audioCache[key] = cdnUrl;
        return cdnUrl;
      }
    }

    // 3. Fallback: Live 24kHz Gemini TTS via Organ Cloud Core Worker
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

  // --------------------------------------------------------------------------
  // 3C. DRONE DUCTED-FAN ROTOR SFX & DIAMOND HEART IMPACT SFX
  // --------------------------------------------------------------------------
  function stopDroneRotorSfx() {
    if (!droneRotorEngine) return;
    const eng = droneRotorEngine;
    droneRotorEngine = null;
    try {
      const ac = eng.ctx;
      const now = ac.currentTime;
      eng.master.gain.cancelScheduledValues(now);
      eng.master.gain.setValueAtTime(Math.max(0.0001, eng.master.gain.value), now);
      eng.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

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
      }, 420);
    } catch (_) {}
  }

  function playDroneSpoolSfx(useFadeSequence = true) {
    stopDroneRotorSfx();
    const ac = ensureAudioCtx();
    if (!ac) return;

    try {
      const now = ac.currentTime;

      // 3-Tone High-Tech Electric ESC Armed Beep
      [1174.66, 1479.98, 1760.0].forEach((hz, idx) => {
        const bo = ac.createOscillator();
        const bg = ac.createGain();
        const st = now + idx * 0.068;
        bo.type = 'sine';
        bo.frequency.setValueAtTime(hz, st);
        bg.gain.setValueAtTime(0.0001, st);
        bg.gain.linearRampToValueAtTime(0.06, st + 0.01);
        bg.gain.exponentialRampToValueAtTime(0.0001, st + 0.062);
        bo.connect(bg);
        bg.connect(ac.destination);
        bo.start(st);
        bo.stop(st + 0.07);
      });

      const master = ac.createGain();
      master.gain.setValueAtTime(0.0001, now);
      master.gain.setValueAtTime(0.0001, now + 0.12);
      master.gain.linearRampToValueAtTime(0.17, now + 0.78);
      master.gain.linearRampToValueAtTime(0.25, now + 1.80);
      if (useFadeSequence) {
        master.gain.setValueAtTime(0.25, now + 1.85);
        master.gain.exponentialRampToValueAtTime(0.022, now + 3.85);
      } else {
        master.gain.linearRampToValueAtTime(0.065, now + 3.6);
      }
      master.connect(ac.destination);

      // Filtered Pink-Noise Airflow + Rotor Chop LFO
      const bufLen = Math.floor(ac.sampleRate * 2.0);
      const noiseBuf = ac.createBuffer(1, bufLen, ac.sampleRate);
      const chData = noiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufLen; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        chData[i] = (b0 + b1 + b2 + w * 0.18) * 1.4;
      }

      const airSrc = ac.createBufferSource();
      airSrc.buffer = noiseBuf;
      airSrc.loop = true;

      const airFilter = ac.createBiquadFilter();
      airFilter.type = 'bandpass';
      airFilter.frequency.setValueAtTime(240, now + 0.12);
      airFilter.frequency.exponentialRampToValueAtTime(1080, now + 1.85);
      if (useFadeSequence) {
        airFilter.frequency.exponentialRampToValueAtTime(640, now + 3.85);
      }
      airFilter.Q.value = 1.15;

      const chopGain = ac.createGain();
      chopGain.gain.value = 0.62;
      const chopLfo = ac.createOscillator();
      chopLfo.type = 'sine';
      chopLfo.frequency.setValueAtTime(14, now + 0.12);
      chopLfo.frequency.exponentialRampToValueAtTime(48, now + 1.85);
      if (useFadeSequence) {
        chopLfo.frequency.exponentialRampToValueAtTime(28, now + 3.85);
      }
      const chopDepth = ac.createGain();
      chopDepth.gain.value = 0.28;
      chopLfo.connect(chopDepth);
      chopDepth.connect(chopGain.gain);

      airSrc.connect(airFilter);
      airFilter.connect(chopGain);
      chopGain.connect(master);

      // 4-Motor Detuned Ducted Thruster Harmonics
      const rotorFilter = ac.createBiquadFilter();
      rotorFilter.type = 'bandpass';
      rotorFilter.frequency.setValueAtTime(220, now + 0.12);
      rotorFilter.frequency.exponentialRampToValueAtTime(680, now + 1.85);
      if (useFadeSequence) {
        rotorFilter.frequency.exponentialRampToValueAtTime(440, now + 3.85);
      }
      rotorFilter.Q.value = 1.85;

      const rGain = ac.createGain();
      rGain.gain.value = 0.34;
      rotorFilter.connect(rGain);
      rGain.connect(master);

      const motorSpecs = [
        { type: 'sawtooth', f0: 62,  f1: 196, f2: 152 },
        { type: 'sawtooth', f0: 65,  f1: 204, f2: 158 },
        { type: 'triangle', f0: 124, f1: 394, f2: 304 },
        { type: 'triangle', f0: 129, f1: 409, f2: 316 }
      ];
      const oscs = [];
      for (let m = 0; m < motorSpecs.length; m++) {
        const sp = motorSpecs[m];
        const o = ac.createOscillator();
        o.type = sp.type;
        o.frequency.setValueAtTime(sp.f0, now + 0.12);
        o.frequency.exponentialRampToValueAtTime(sp.f1, now + 1.85);
        if (useFadeSequence) {
          o.frequency.exponentialRampToValueAtTime(sp.f2, now + 3.85);
        }
        o.connect(rotorFilter);
        o.start(now + 0.12);
        oscs.push(o);
      }

      airSrc.start(now + 0.12);
      chopLfo.start(now + 0.12);

      droneRotorEngine = {
        ctx: ac,
        master,
        airFilter,
        rotorFilter,
        fadeDoneAt: useFadeSequence ? now + 4.0 : now + 2.4,
        nodes: oscs.concat([airSrc, chopLfo])
      };
    } catch (_) {}
  }

  function updateDroneFlightAudio(p, speed, active) {
    if (!droneRotorEngine || !droneRotorEngine.ctx) return;
    try {
      const ac = droneRotorEngine.ctx;
      const now = ac.currentTime;
      if (!active || !state.audioOn) {
        droneRotorEngine.master.gain.setTargetAtTime(0.0001, now, 0.25);
        return;
      }
      if (now < (droneRotorEngine.fadeDoneAt || 0)) return;

      const exitFade = 1.0 - Math.max(0, Math.min(1, (p - 0.58) / 0.10));
      const voiceDuck = state.voicePlaying ? 0.55 : 1.0;
      const targetVol = Math.max(
        0.0001,
        (0.024 + Math.min(0.018, speed * 0.22)) * exitFade * voiceDuck
      );
      droneRotorEngine.master.gain.setTargetAtTime(targetVol, now, 0.22);
      droneRotorEngine.airFilter.frequency.setTargetAtTime(
        620 + Math.min(360, speed * 3200),
        now,
        0.18
      );
      if (exitFade <= 0.01) stopDroneRotorSfx();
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
      sub.frequency.exponentialRampToValueAtTime(34, now + 0.55);
      subG.gain.setValueAtTime(0.0001, now);
      subG.gain.linearRampToValueAtTime(0.28, now + 0.018);
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      sub.connect(subG);
      subG.connect(ac.destination);
      sub.start(now);
      sub.stop(now + 0.75);

      // Crystalline diamond harmonic shimmer chord (C5-G5-B5-E6)
      [523.25, 783.99, 987.77, 1318.51].forEach((hz, idx) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        const st = now + idx * 0.028;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(hz, st);
        g.gain.setValueAtTime(0.0001, st);
        g.gain.linearRampToValueAtTime(0.065 / (1 + idx * 0.18), st + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 1.45);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(st);
        osc.stop(st + 1.5);
      });
    } catch (_) {}
  }

  // --------------------------------------------------------------------------
  // 3D. MASTER PLAYBACK ORCHESTRATORS
  // --------------------------------------------------------------------------
  function stopAllAudio(keepDrone = false) {
    clearCrossfadeTimers();
    voiceToken += 1;
    state.voicePlaying = false;
    state.audioOn = false;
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
   * Choreographed Launch Sequence:
   * 0.00s: Drone ESC beep + rotor spool-up
   * 1.85s: Apple Keynote 124 BPM soundtrack fades in
   * 2.90s: 24kHz Studio AI Welcome Voice begins while soundtrack auto-ducks
   */
  function playDroneThenFadeToKeynote() {
    stopAllAudio(false);
    unlockAllAudioOnGesture();
    const myTok = ++voiceToken;
    state.audioOn = true;
    state.voicePlaying = false;
    notifyChange();

    const pack = state.lang === 'en' ? VOICE_PACKS.en : VOICE_PACKS.th;
    if (pack && pack[0]) fetchVoiceUrl(pack[0]).catch(() => {});
    if (pack && pack[1]) fetchVoiceUrl(pack[1]).catch(() => {});

    playDroneSpoolSfx(true);

    crossfadeTimers.push(
      setTimeout(() => {
        if (voiceToken !== myTok) return;
        startKeynoteBgm(0.001, 1.35, 0.28);
      }, 1850)
    );

    crossfadeTimers.push(
      setTimeout(() => {
        if (voiceToken !== myTok) return;
        startKeynoteWelcomeExperience({
          keepDrone: true,
          keepBgm: true,
          existingToken: myTok
        });
      }, 2900)
    );
  }

  function dispose() {
    stopAllAudio(false);
    try {
      Object.keys(audioCache).forEach((k) => {
        if (audioCache[k]) URL.revokeObjectURL(audioCache[k]);
      });
    } catch (_) {}
    if (audioCtx && typeof audioCtx.close === 'function') {
      audioCtx.close().catch(() => {});
    }
  }

  return {
    unlockAllAudioOnGesture,
    prewarmWelcomeVoice,
    playDroneSpoolSfx,
    updateDroneFlightAudio,
    stopDroneRotorSfx,
    playHeartImpactSfx,
    startKeynoteWelcomeExperience,
    playDroneThenFadeToKeynote,
    stopAllAudio,
    dispose
  };
}
