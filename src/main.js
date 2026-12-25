// ... existing code ...
// ============================================================================
// 1. GLOBAL RUNTIME REFERENCES, SAFE DEFAULTS & BUILD CACHE VERSION
// ============================================================================
const BUILD_TAG = 'BUILD 07:48';
const MODULE_CACHE_VER = '?v=20261225-0748';
const PAPER_PROLOGUE_DURATION = 11.4;
// ... existing code ...
  prologueClock: 0.0,
  prologueDuration: PAPER_PROLOGUE_DURATION,
  cutMistFade: 0.0,
  prologueDissolvePhase: 'none', // 'none' | 'in' | 'hold' | 'out'
  prologueDissolveT: 0.0,
  prologueVoiceFinished: false,
  prologueVoiceStarted: false,
  prologueAutoplayBlocked: false,
  prologueWaitGrace: 0.0,
// ... existing code ...
function setPrologueSoundHintVisible(visible) {
  const el = document.getElementById('prologueSoundHint');
  if (!el) return;
  el.textContent =
    state.lang === 'en' ? '🔊 Tap for Narration' : '🔊 แตะเพื่อเปิดเสียงเล่าเรื่อง';
  el.classList.toggle('is-show', Boolean(visible && state.phase === 'paper_prologue'));
}

function unlockAndStartPrologueNarration() {
  if (!audio || state.phase !== 'paper_prologue') {
    setPrologueSoundHintVisible(false);
    return;
  }
  state.prologueAutoplayBlocked = false;
  state.prologueVoiceStarted = true;
  setPrologueSoundHintVisible(false);
  audio.playPrologueNarration({
    fromGesture: true,
    onPlaying: () => setPrologueSoundHintVisible(false),
    onEnded: () => {
      state.prologueVoiceFinished = true;
    },
    onBlocked: () => {
      state.prologueAutoplayBlocked = true;
      setPrologueSoundHintVisible(true);
    }
  });
}

function beginContinuousJourneyFromPearlGate() {
// ... existing code ...
  state.phase = 'paper_prologue';
  state.prologueClock = 0.0;
  state.prologueWaitGrace = 0.0;
  state.prologueDissolvePhase = 'none';
  state.prologueDissolveT = 0.0;
  state.prologueVoiceFinished = false;
  state.prologueVoiceStarted = true;
  state.prologueAutoplayBlocked = false;
  state.pendingEverestWelcome = true;
  state.orbitalWelcomeStarted = false;
  state.everestBgmStarted = false;
  state.everestWelcomeStarted = false;
  setPrologueSoundHintVisible(false);
  setSeamlessDissolveVisual(0.0, 0.0, 0.0);

  audio?.prewarmAllJourneyVoices?.();

  audio?.playPrologueNarration?.({
    fromGesture: true,
    onPlaying: () => setPrologueSoundHintVisible(false),
    onEnded: () => {
      state.prologueVoiceFinished = true;
    },
    onBlocked: () => {
      state.prologueAutoplayBlocked = true;
      setPrologueSoundHintVisible(true);
    }
  });
}
// ... existing code ...
        '#dynamicCutMistOverlay {',
        '  position: fixed; inset: 0; z-index: 84; pointer-events: none; opacity: 0;',
        '  background: radial-gradient(circle at 50% 45%, rgba(248, 252, 255, 0.98) 0%, rgba(214, 232, 248, 0.95) 65%, rgba(190, 218, 242, 0.96) 100%);',
        '}',
        '#seamlessSceneDissolve {',
        '  position: fixed; inset: 0; z-index: 86; pointer-events: none; opacity: 0; visibility: hidden;',
        '  will-change: opacity, backdrop-filter;',
        '}',
        '#seamlessSceneDissolve::before, #seamlessSceneDissolve::after {',
        '  content: ""; position: absolute; inset: 0; pointer-events: none;',
        '}',
        '#seamlessSceneDissolve::before {',
        '  opacity: var(--dissolve-day, 1);',
        '  background:',
        '    radial-gradient(ellipse 92% 78% at 50% 42%, rgba(255, 255, 255, 1.0) 0%, rgba(241, 248, 255, 0.99) 46%, rgba(214, 232, 248, 0.98) 100%);',
        '}',
        '#seamlessSceneDissolve::after {',
        '  opacity: var(--dissolve-space, 0);',
        '  background:',
        '    radial-gradient(ellipse 86% 72% at 50% 46%, rgba(28, 58, 96, 0.98) 0%, rgba(13, 27, 50, 0.99) 54%, rgba(6, 14, 30, 1.0) 100%);',
        '}',
        '#dynamicImpactFlashOverlay {',
// ... existing code ...
    if (!document.getElementById('dynamicCutMistOverlay') && document.body) {
      const mist = document.createElement('div');
      mist.id = 'dynamicCutMistOverlay';
      document.body.appendChild(mist);
    }

    if (!document.getElementById('seamlessSceneDissolve') && document.body) {
      const dissolve = document.createElement('div');
      dissolve.id = 'seamlessSceneDissolve';
      dissolve.setAttribute('aria-hidden', 'true');
      document.body.appendChild(dissolve);
    }

    if (!document.getElementById('dynamicImpactFlashOverlay') && document.body) {
// ... existing code ...
function setScreenMistOpacity(op) {
  const val = Math.max(0.0, Math.min(1.0, Number(op) || 0.0));
  const str = val > 0.004 ? val.toFixed(3) : '0';
  const el =
    document.getElementById('whiteMistVeil') ||
    document.getElementById('cutMistOverlay') ||
    document.getElementById('dynamicCutMistOverlay');
  if (el) el.style.opacity = str;
}

/**
 * Drives the film-grade 3-Stage Atmospheric Dissolve Veil:
 *   • opacity01 : overall veil opacity (0 -> 1 -> 0 with quintic S-curve)
 *   • tone01    : 0 = luminous alpine sky cloud -> 1 = deep cool orbital space mist
 *   • blurPx    : soft optical dreamy lens defocus (0 -> 14px -> 0)
 */
function setSeamlessDissolveVisual(opacity01, tone01 = 0.0, blurPx = 0.0) {
  const el = document.getElementById('seamlessSceneDissolve');
  if (!el) return;
  const op = Math.max(0.0, Math.min(1.0, Number(opacity01) || 0.0));
  const tn = Math.max(0.0, Math.min(1.0, Number(tone01) || 0.0));
  const bl = Math.max(0.0, Math.min(18.0, Number(blurPx) || 0.0));

  if (op <= 0.003) {
    el.style.opacity = '0';
    el.style.visibility = 'hidden';
    el.style.backdropFilter = 'none';
    el.style.webkitBackdropFilter = 'none';
    return;
  }

  el.style.visibility = 'visible';
  el.style.opacity = op.toFixed(4);
  el.style.setProperty('--dissolve-day', (1.0 - tn).toFixed(3));
  el.style.setProperty('--dissolve-space', tn.toFixed(3));
  const blurStr = bl > 0.25 ? `blur(${bl.toFixed(1)}px)` : 'none';
  el.style.backdropFilter = blurStr;
  el.style.webkitBackdropFilter = blurStr;
}

function quinticEase(x) {
  const c = Math.max(0.0, Math.min(1.0, x));
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
}

function setImpactFlashOpacity(op) {
// ... existing code ...
function createPaperPrologueController({ stateRef }) {
  return {
    update(dt, t) {
      const dur = Math.max(1.0, stateRef.prologueDuration);
      const u = Math.max(0.0, Math.min(1.0, stateRef.prologueClock / dur));
      const extraSec = Math.max(0.0, stateRef.prologueClock - dur);

      spaceWorld?.updateCinema?.();
      diamondPortal?.updateIdle?.();
      if (drone && drone.droneRig) {
        drone.droneRig.scale.setScalar(0.0001);
      }

      const prologueData = camDirector.updatePaperPrologueFrame(u, t, extraSec);
      everest.updatePaperPrologue({
        dt,
        t,
        prologueData,
        cameraPos: prologueData.camPos
      });

      engine.updateActLighting({
        dronePos: prologueData.paperPos,
        sunsetStr: 1.0 - prologueData.blizzardIntensity * 0.55,
        auroraEnv: 0.0,
        spaceMode: 0.0,
        reentryHeat: 0.0,
        darkFactor: 0.0
      });

      const dissolveFadeWind =
        stateRef.prologueDissolvePhase === 'in'
          ? Math.max(0.15, 1.0 - stateRef.prologueDissolveT * 0.65)
          : 1.0;
      audio?.updatePrologueWindAudio?.(prologueData.blizzardIntensity * dissolveFadeWind, true);
      setScreenMistOpacity(prologueData.stormWhiteout);

      engine.renderFrame({
        darkFactor: 0.0,
        auroraEnv: 0.0,
        warmGrade: 1.0 - prologueData.blizzardIntensity * 0.65
      });

      return prologueData;
    },
    hide() {
      audio?.stopPrologueWindAudio?.();
      setScreenMistOpacity(0.0);
      setSeamlessDissolveVisual(0.0, 0.0, 0.0);
    }
  };
}

function enterOrbitalLaunchFromPrologue() {
  if (state.phase === 'orbital_takeoff' || state.phase === 'cinema') return;

  setPrologueSoundHintVisible(false);
  setScreenMistOpacity(0.0);

  document.body.classList.remove('preboot-pearl');
  document.body.classList.remove('pearl-gate-active');
  document.body.classList.remove('prologue-active');
  document.body.classList.add('launch-active');

  state.phase = 'orbital_takeoff';
  state.takeoffClock = 0.0;
  state.takeoffDuration = ORBITAL_TAKEOFF_DURATION;
  state.cutMistFade = 0.0;
  state.prologueDissolvePhase = 'hold';
  state.prologueDissolveT = 0.0;
  state.orbitalWelcomeStarted = false;
  state.everestBgmStarted = false;
  state.everestWelcomeStarted = false;
  state.pendingEverestWelcome = true;

  camDirector.captureTakeoffStart(null, true);

  if (state.audioOn) {
    if (typeof audio?.crossfadePrologueToOrbitalLaunch === 'function') {
      audio.crossfadePrologueToOrbitalLaunch();
    } else {
      audio?.stopPrologueWindAudio?.();
      audio?.stopPrologueCinemaBed?.(0.85);
      audio?.playOrbitalLaunchSfxOnly?.();
    }
  }
}
// ... existing code ...
function skipDirectlyToPortals() {
  audio?.stopPrologueWindAudio?.();
  audio?.stopPrologueCinemaBed?.(0.25);
  audio?.stopOrbitalCinemaScore?.(0.25);
  audio?.stopDroneRotorSfx?.();
  setPrologueSoundHintVisible(false);
  setScreenMistOpacity(0.0);
  setSeamlessDissolveVisual(0.0, 0.0, 0.0);
  state.prologueDissolvePhase = 'none';
  state.prologueDissolveT = 0.0;
  setImpactFlashOpacity(0.0);
// ... existing code ...
  state.phase = 'paper_prologue';
  state.prologueClock = 0.0;
  state.prologueWaitGrace = 0.0;
  state.prologueDissolvePhase = 'none';
  state.prologueDissolveT = 0.0;
  state.prologueVoiceFinished = false;
  state.takeoffClock = 0.0;
// ... existing code ...
  setScreenMistOpacity(0.0);
  setSeamlessDissolveVisual(0.0, 0.0, 0.0);
  setImpactFlashOpacity(0.0);
  const titleLayer = document.getElementById('everestCinemaTitleLayer');
  if (titleLayer) titleLayer.style.opacity = '0';
  uiCache.mountainTitleIdx = -1;

  audio?.playPrologueNarration?.({
    fromGesture: true,
    onEnded: () => {
      state.prologueVoiceFinished = true;
    }
  });
  syncAutoFlyBtn();
  syncAudioBtn();
}
// ... existing code ...
  if (state.phase === 'paper_prologue') {
    state.prologueClock += dt;
    paperPrologue.update(dt, t);

    const voiceStillSpeaking = Boolean(audio?.isPrologueVoicePlaying?.());

    // Start the ethereal 1.25s cloud-dissolve once the paper airplane has soared high
    // AND the 1989 narration has gracefully concluded (or reached the safety cap)
    if (state.prologueDissolvePhase === 'none') {
      if (state.prologueClock >= state.prologueDuration - 0.65) {
        if (!voiceStillSpeaking) {
          state.prologueWaitGrace += dt;
        }
        const readyToDissolve =
          (!voiceStillSpeaking && (state.prologueVoiceFinished || state.prologueWaitGrace >= 0.45)) ||
          state.prologueClock >= state.prologueDuration + 7.5;
        if (readyToDissolve) {
          state.prologueDissolvePhase = 'in';
          state.prologueDissolveT = 0.0;
        }
      }
    } else if (state.prologueDissolvePhase === 'in') {
      const DISSOLVE_IN_SEC = 1.25;
      state.prologueDissolveT = Math.min(1.0, state.prologueDissolveT + dt / DISSOLVE_IN_SEC);
      const easeIn = quinticEase(state.prologueDissolveT);
      // Warm alpine pearl cloud blooms softly with dreamy optical lens blur
      setSeamlessDissolveVisual(easeIn, easeIn * 0.14, easeIn * 14.0);
      if (state.prologueDissolveT >= 1.0) {
        enterOrbitalLaunchFromPrologue();
      }
    }
    return;
  }
// ... existing code ...
  if (state.phase === 'orbital_takeoff') {
    // Stage 2 ('hold'): 0.36s invisible WebGPU warmup breath behind opaque veil while
    // tone shifts smoothly from luminous alpine pearl cloud -> cool deep orbital mist!
    // Stage 3 ('out'): 1.75s silky quintic dissolve-reveal into Launch Bay 01!
    if (state.prologueDissolvePhase === 'hold') {
      const HOLD_SEC = 0.36;
      state.prologueDissolveT = Math.min(1.0, state.prologueDissolveT + dt / HOLD_SEC);
      const toneShift = 0.14 + quinticEase(state.prologueDissolveT) * 0.86;
      setSeamlessDissolveVisual(1.0, toneShift, 14.0);
      // Advance takeoff clock only very subtly during hold so Launch Bay pre-renders cleanly
      state.takeoffClock += dt * 0.12;
      if (state.prologueDissolveT >= 1.0) {
        state.prologueDissolvePhase = 'out';
        state.prologueDissolveT = 0.0;
      }
    } else if (state.prologueDissolvePhase === 'out') {
      const DISSOLVE_OUT_SEC = 1.75;
      state.prologueDissolveT = Math.min(1.0, state.prologueDissolveT + dt / DISSOLVE_OUT_SEC);
      const revealEase = quinticEase(state.prologueDissolveT);
      const remainingOp = 1.0 - revealEase;
      setSeamlessDissolveVisual(remainingOp, 1.0, remainingOp * 14.0);
      state.takeoffClock += dt;
      if (state.prologueDissolveT >= 1.0) {
        state.prologueDissolvePhase = 'none';
        setSeamlessDissolveVisual(0.0, 1.0, 0.0);
      }
    } else {
      state.takeoffClock += dt;
    }

    const u = Math.min(1.0, state.takeoffClock / Math.max(1.0, state.takeoffDuration));
    const takeoffData = camDirector.updateTakeoffFrame(u, t);

    if (state.cutMistFade > 0.002) {
      state.cutMistFade = Math.max(0.0, state.cutMistFade - dt * 1.65);
    }
    setScreenMistOpacity(Math.max(state.cutMistFade, takeoffData.mistOpacity || 0.0));
// ... existing code ...
        phase: window.__COERJ_PORTAL_SKIP_GATE ? 'cinema' : 'pearl_gate',
        takeoffDuration: ORBITAL_TAKEOFF_DURATION,
        engineReady: false,
        bootTargetProgress: 0.48,
        prologueClock: 0.0,
        prologueDuration: PAPER_PROLOGUE_DURATION,
        prologueWaitGrace: 0.0,
        prologueDissolvePhase: 'none',
        prologueDissolveT: 0.0,
        prologueVoiceFinished: false,
        cutMistFade: 0.0,
// ... existing code ...
