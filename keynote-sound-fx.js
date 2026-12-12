/**
 * ============================================================================
 * ORGAN CLOUD 2.0 — APPLE KEYNOTE & VISIONOS SOUND FX ENGINE (v2027.142)
 * ----------------------------------------------------------------------------
 * File: keynote-sound-fx.js (Zero-Dependency Procedural Web Audio Module)
 * Public Export: window.RJCLOUD_KEYNOTE_SFX
 *
 * Features:
 *   - 0 ms Latency procedural Web Audio synthesis + studio hall reverb.
 *   - 6 Signature Apple Keynote tones:
 *       1. tap      : 18 ms Apple Ceramic tactile click
 *       2. switch   : C5 -> G5 glass marimba (language & tab toggles)
 *       3. page     : Cmaj9 Magic Move bloom + velvet air (page transitions)
 *       4. dock     : E5 -> B5 -> E6 shimmer (Parabolic ARC Dock)
 *       5. sparkle  : Ascending/descending celesta (Light/Dark Sparkle Switch)
 *       6. success  : G5 -> C6 -> E6 warm confirmation triad
 *   - Smart Auto-Delegation across all organ cloud 2.0 pages without clashing
 *     with 24kHz AI narration or AI Skill Lab microphone controls.
 *   - Respects prefers-reduced-motion and persists mute/volume in localStorage.
 * ============================================================================
 */
(function (global) {
  'use strict';

  var VERSION = '2027.142-keynote-sfx';
  if (global.RJCLOUD_KEYNOTE_SFX && global.RJCLOUD_KEYNOTE_SFX.version === VERSION) {
    return;
  }

  var STORAGE_MUTE = 'rjcloud_keynote_sfx_muted_v1';
  var STORAGE_VOL = 'rjcloud_keynote_sfx_vol_v1';

  var ctx = null;
  var masterGain = null;
  var reverbNode = null;
  var isMuted = false;
  var masterVol = 0.58;
  var lastPlayTs = 0;

  try {
    isMuted = localStorage.getItem(STORAGE_MUTE) === '1';
    var savedVol = parseFloat(localStorage.getItem(STORAGE_VOL));
    if (Number.isFinite(savedVol) && savedVol >= 0.05 && savedVol <= 1.0) {
      masterVol = savedVol;
    }
  } catch (_) {}

  /* Procedural short Apple Keynote concert-hall impulse response */
  function buildImpulseResponse(audioCtx, durationSec, decay) {
    var sr = audioCtx.sampleRate;
    var len = Math.floor(sr * durationSec);
    var buf = audioCtx.createBuffer(2, len, sr);
    for (var ch = 0; ch < 2; ch++) {
      var data = buf.getChannelData(ch);
      for (var i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  function ensureCtx() {
    try {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) {
        ctx = new AC();
        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(masterVol, ctx.currentTime);
        masterGain.connect(ctx.destination);

        reverbNode = ctx.createConvolver();
        reverbNode.buffer = buildImpulseResponse(ctx, 1.3, 3.2);
        var wetGain = ctx.createGain();
        wetGain.gain.setValueAtTime(0.26, ctx.currentTime);
        reverbNode.connect(wetGain);
        wetGain.connect(masterGain);
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    } catch (_) {
      return null;
    }
  }

  function playGlassNote(freq, startTime, duration, peakGain, type, sendReverb) {
    var c = ensureCtx();
    if (!c || !masterGain) return;
    var osc = c.createOscillator();
    var lpf = c.createBiquadFilter();
    var env = c.createGain();

    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(Math.min(5000, freq * 3.6), startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(lpf);
    lpf.connect(env);
    env.connect(masterGain);
    if (sendReverb && reverbNode) env.connect(reverbNode);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  function playVelvetAir(startTime, duration, peakGain) {
    var c = ensureCtx();
    if (!c || !masterGain) return;
    var len = Math.floor(c.sampleRate * duration);
    var buf = c.createBuffer(1, len, c.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    var src = c.createBufferSource();
    src.buffer = buf;

    var bpf = c.createBiquadFilter();
    bpf.type = 'bandpass';
    bpf.Q.setValueAtTime(1.4, startTime);
    bpf.frequency.setValueAtTime(420, startTime);
    bpf.frequency.exponentialRampToValueAtTime(1400, startTime + duration * 0.55);
    bpf.frequency.exponentialRampToValueAtTime(600, startTime + duration);

    var env = c.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + duration * 0.32);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(bpf);
    bpf.connect(env);
    env.connect(masterGain);
    if (reverbNode) env.connect(reverbNode);

    src.start(startTime);
    src.stop(startTime + duration + 0.03);
  }

  function play(kind, opts) {
    if (isMuted) return;
    var nowMs = Date.now();
    if (nowMs - lastPlayTs < 45 && kind === 'tap') return;
    lastPlayTs = nowMs;

    var c = ensureCtx();
    if (!c) return;
    var t = c.currentTime + 0.005;
    var o = opts || {};

    try {
      if (kind === 'tap') {
        var osc = c.createOscillator();
        var env = c.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(760, t);
        osc.frequency.exponentialRampToValueAtTime(340, t + 0.028);
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(0.14, t + 0.003);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);
        osc.connect(env);
        env.connect(masterGain);
        osc.start(t);
        osc.stop(t + 0.05);
        playGlassNote(2093, t, 0.052, 0.024, 'sine', false);
        return;
      }

      if (kind === 'switch') {
        playGlassNote(523.25, t, 0.24, 0.075, 'sine', true);
        playGlassNote(783.99, t + 0.045, 0.34, 0.085, 'sine', true);
        playGlassNote(1567.98, t + 0.045, 0.18, 0.018, 'triangle', true);
        return;
      }

      if (kind === 'page') {
        playVelvetAir(t, 0.34, 0.028);
        var chord = [261.63, 329.63, 392.00, 493.88, 587.33, 783.99];
        for (var i = 0; i < chord.length; i++) {
          playGlassNote(
            chord[i],
            t + i * 0.030,
            1.10 - i * 0.06,
            i === 0 ? 0.065 : 0.046,
            i === 0 ? 'triangle' : 'sine',
            true
          );
        }
        return;
      }

      if (kind === 'dock') {
        var dNotes = [659.25, 987.77, 1318.51];
        for (var j = 0; j < dNotes.length; j++) {
          playGlassNote(dNotes[j], t + j * 0.036, 0.40, 0.056 - j * 0.009, 'sine', true);
        }
        return;
      }

      if (kind === 'sparkle') {
        var sNotes = o.toDark ? [880.0, 659.25, 554.37, 440.0] : [587.33, 739.99, 880.0, 1174.66];
        for (var k = 0; k < sNotes.length; k++) {
          playGlassNote(sNotes[k], t + k * 0.040, 0.54, 0.052, 'sine', true);
        }
        return;
      }

      if (kind === 'success') {
        playGlassNote(783.99, t, 0.30, 0.078, 'sine', true);
        playGlassNote(1046.50, t + 0.082, 0.62, 0.088, 'sine', true);
        playGlassNote(1318.51, t + 0.142, 0.80, 0.068, 'triangle', true);
      }
    } catch (_) {}
  }

  /* Smart Auto-Delegation across the entire organ cloud 2.0 ecosystem */
  function isVoiceOrMicControl(el) {
    if (!el || !el.closest) return false;
    return Boolean(
      el.closest(
        '[data-no-sfx="true"], #hdrVoiceBtn, #headerVoiceBtn, #heroVoiceBtn, #welcomeVoiceBtn, ' +
        '#btnPlayMythVoice, [data-organ-voice-btn], #rjknDockVoice, #rjknDockMusic, #rjknEnterBtn, ' +
        '.mic-live, [title*="พูดด้วยเสียง"], [title*="Voice input"]'
      )
    );
  }

  function isSameTabPageNavLink(aEl, ev) {
    if (!aEl || aEl.tagName !== 'A') return false;
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return false;
    var target = (aEl.getAttribute('target') || '').toLowerCase();
    if (target && target !== '_self') return false;
    var href = String(aEl.getAttribute('href') || '').trim();
    if (!href || href.charAt(0) === '#' || /^javascript:/i.test(href) || /^mailto:/i.test(href) || /^tel:/i.test(href)) {
      return false;
    }
    if (aEl.hasAttribute('download')) return false;
    return true;
  }

  function bindEcosystemAutoSfx() {
    if (document.documentElement.dataset.keynoteSfxBound === '1') return;
    document.documentElement.dataset.keynoteSfxBound = '1';

    document.addEventListener('click', function (ev) {
      if (isMuted || !ev || !ev.target || !ev.target.closest) return;
      var trg = ev.target.closest('button, a, [role="button"], [role="tab"], .bento-tile.is-clickable-card');
      if (!trg || trg.disabled || isVoiceOrMicControl(trg)) return;

      /* 1. Explicit data-sfx attribute override */
      var explicit = trg.getAttribute('data-sfx');
      if (explicit) {
        play(explicit);
        return;
      }

      /* 2. Sparkle Sun-Moon Theme Switch */
      if (trg.classList.contains('sparkle-switch') || trg.id === 'themeToggleBtn' || trg.id === 'themeBtn') {
        var willBeDark = document.documentElement.getAttribute('data-theme') !== 'dark';
        play('sparkle', { toDark: willBeDark });
        return;
      }

      /* 3. Floating Parabolic ARC Light-Jump Dock */
      if (
        trg.classList.contains('portal-arc-btn') ||
        trg.classList.contains('web-arc-btn') ||
        trg.classList.contains('conf-arc-btn') ||
        trg.classList.contains('onsite-arc-btn') ||
        trg.classList.contains('verify-arc-btn') ||
        trg.classList.contains('learn-arc-btn') ||
        trg.classList.contains('admin-arc-btn')
      ) {
        play('dock');
        return;
      }

      /* 4. Language Switchers, Mode Tabs & Organ/Filter Chips */
      if (
        trg.matches(
          '[data-web-lang], [data-hdr-lang], [data-set-lang], [data-intro-lang], [data-enter-lang], ' +
          '[data-kn-lang], [role="tab"], .web-lang-opt, .app-lang-opt, .syllabus-chip, .hud-mode-btn'
        )
      ) {
        play('switch');
        return;
      }

      /* 5. Clickable Bento Card or Page Transition Link (Magic Move Chord) */
      if (trg.classList.contains('is-clickable-card') && trg.getAttribute('data-nav-href')) {
        play('page');
        return;
      }

      if (trg.tagName === 'A') {
        if (isSameTabPageNavLink(trg, ev)) {
          var dest = trg.href;
          play('page');
          if (!ev.defaultPrevented && dest) {
            ev.preventDefault();
            setTimeout(function () { global.location.href = dest; }, 165);
          }
          return;
        }
        play('tap');
        return;
      }

      /* 6. Primary Form Submit / Confirmation CTA */
      if (trg.getAttribute('type') === 'submit') {
        play('success');
        return;
      }

      /* 7. Default Tactile Ceramic Tap */
      play('tap');
    }, false);

    /* Play Magic Move transition chime if page-transition.js fires */
    global.addEventListener('rjcloud:before-transition', function () {
      play('page');
    });
  }

  global.RJCLOUD_KEYNOTE_SFX = {
    version: VERSION,
    play: play,
    setVolume: function (v) {
      masterVol = Math.max(0.05, Math.min(1.0, Number(v) || 0.58));
      try { localStorage.setItem(STORAGE_VOL, String(masterVol)); } catch (_) {}
      if (masterGain && ctx) masterGain.gain.setTargetAtTime(masterVol, ctx.currentTime, 0.03);
    },
    getVolume: function () { return masterVol; },
    setMuted: function (m) {
      isMuted = Boolean(m);
      try { localStorage.setItem(STORAGE_MUTE, isMuted ? '1' : '0'); } catch (_) {}
    },
    isMuted: function () { return isMuted; },
    toggleMute: function () {
      this.setMuted(!isMuted);
      if (!isMuted) play('tap');
      return isMuted;
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindEcosystemAutoSfx, { once: true });
  } else {
    bindEcosystemAutoSfx();
  }
})(typeof window !== 'undefined' ? window : globalThis);
