/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/engine/cameraDirector.js (Module 5 of 10 — Cinema Camera Director)
 * Purpose : Manages the rock-steady, zero-shake Sci-Fi Orbital Launch sequence
 *           (Space Data Center Launch Bay -> Catapult Exit -> Rear -Z Plasma
 *           Ignition -> Hypersonic Atmospheric Re-Entry -> Stratosphere Cloud
 *           Breach & Propeller Morph -> Seamless Everest Handoff) plus the
 *           monotonically-forward C2-continuous 4-shot Everest Auto-Director
 *           (Chase -> Fly-By -> FPV -> Heart Impact -> Macro Diamond -> Portals).
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import { SPACE_CONSTANTS } from '../world/spaceDataCenter.js';

// Recommended cinematic duration (seconds) for full Orbital -> Everest descent
export const ORBITAL_TAKEOFF_DURATION = 9.6;

// ============================================================================
// 1. SMOOTH CINEMA EASING HELPERS (ZERO-NaN CLAMPED)
// ============================================================================
export function clamp01(x) {
  return Math.max(0, Math.min(1, Number.isFinite(x) ? x : 0));
}

export function smooth01(x) {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
}

export function smoother01(x) {
  const c = clamp01(x);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

export function sineInOut01(x) {
  const c = clamp01(x);
  return 0.5 - 0.5 * Math.cos(c * Math.PI);
}

export function easeInGlide(x) {
  const c = clamp01(x);
  return c * c * (1.42 - 0.42 * c);
}

// ============================================================================
// 2. CAMERA DIRECTOR & MULTI-SHOT CHOREOGRAPHY FACTORY
// ============================================================================

/**
 * Creates the 3D Cinema Camera Director controller.
 * @param {{
 *   camera: THREE.PerspectiveCamera,
 *   dummyLookObj: THREE.PerspectiveCamera,
 *   getViewportAspect: () => number,
 *   getResponsiveFov: (baseFov: number) => number,
 *   state: ReturnType<import('../config.js').createInitialState>
 * }} params
 */
export function createCameraDirector({
  camera,
  dummyLookObj,
  getViewportAspect,
  getResponsiveFov,
  state
}) {
  // --------------------------------------------------------------------------
  // 2A. Phase B Splines — Everest -> Stratosphere Aurora -> Diamond -> Portals
  // --------------------------------------------------------------------------
  const camSpline = new THREE.CatmullRomCurve3([
    new THREE.Vector3( 1.2, 16.6,   92.0),
    new THREE.Vector3( 0.8, 19.8,   74.0),
    new THREE.Vector3(-0.6, 26.2,   48.0),
    new THREE.Vector3(-1.4, 31.5,   12.0),
    new THREE.Vector3(-1.8, 30.8,  -18.0),
    new THREE.Vector3(-1.6, 25.4,  -46.0),
    new THREE.Vector3(-1.2, 34.6,  -73.0),
    new THREE.Vector3( 0.0, 27.5,  -98.0),
    new THREE.Vector3( 0.0, 21.0, -118.0),
    new THREE.Vector3( 0.0, 15.2, -133.5),
    new THREE.Vector3( 0.0, 11.4, -182.0)
  ]);

  const lookSpline = new THREE.CatmullRomCurve3([
    new THREE.Vector3( 0.0, 13.8,   56.0),
    new THREE.Vector3( 0.0, 18.2,   40.0),
    new THREE.Vector3(-0.8, 22.8,   -6.0),
    new THREE.Vector3(-1.2, 23.6,  -28.0),
    new THREE.Vector3(-1.8, 22.4,  -64.0),
    new THREE.Vector3(-1.6, 23.8,  -78.0),
    new THREE.Vector3( 0.0, 23.2, -112.0),
    new THREE.Vector3( 0.0, 18.4, -132.0),
    new THREE.Vector3( 0.0, 14.4, -148.0),
    new THREE.Vector3( 0.0, 14.0, -152.0),
    new THREE.Vector3( 0.0, 11.2, -204.0)
  ]);

  // --------------------------------------------------------------------------
  // 2B. Phase A Spline — Space Data Center -> Atmospheric Dive -> Everest Entry
  //     Precision rock-steady Catmull-Rom corridor (ZERO shake, ZERO jitter!)
  // --------------------------------------------------------------------------
  const DOCK_BASE = SPACE_CONSTANTS.DOCK_POS;
  const EVEREST_START_DRONE_EST = new THREE.Vector3(0.95, 16.45, 84.8);

  const orbitalDroneSpline = new THREE.CatmullRomCurve3([
    DOCK_BASE.clone().add(new THREE.Vector3(0.0, 0.34,  0.0)),
    SPACE_CONSTANTS.AIRLOCK_EXIT_POS.clone(),
    SPACE_CONSTANTS.IGNITION_POS.clone(),
    new THREE.Vector3(0.70, 212.0, 178.0),
    SPACE_CONSTANTS.REENTRY_PEAK_POS.clone(),
    new THREE.Vector3(1.05, 116.0, 132.0),
    SPACE_CONSTANTS.CLOUD_BREACH_POS.clone(),
    new THREE.Vector3(1.05,  36.0,  97.5),
    EVEREST_START_DRONE_EST.clone()
  ]);

  const DIAMOND_ANCHOR = new THREE.Vector3(0.0, 14.2, -148.0);

  // Reusable Scratch Vectors (Zero Per-Frame GC Allocations)
  const currentCamPos = new THREE.Vector3();
  const currentLookPos = new THREE.Vector3(0.0, 259.65, 232.0);
  const takeoffStartDronePos = DOCK_BASE.clone();
  const takeoffStartCamPos = new THREE.Vector3();
  const takeoffStartLookPos = new THREE.Vector3(0.0, 259.65, 232.0);

  const droneWorldPos = new THREE.Vector3();
  const droneLookTarget = new THREE.Vector3();
  const droneAnchorTarget = new THREE.Vector3();
  const orbitalDiveCamPos = new THREE.Vector3();
  const orbitalDiveLookPos = new THREE.Vector3();
  const diveTangent = new THREE.Vector3();
  const diveRight = new THREE.Vector3();
  const diveUp = new THREE.Vector3();
  const worldUp = new THREE.Vector3(0, 1, 0);

  const tmpV1 = new THREE.Vector3();
  const tmpV2 = new THREE.Vector3();
  const tmpV3 = new THREE.Vector3();
  const tmpV4 = new THREE.Vector3();
  const tmpV5 = new THREE.Vector3();

  let smoothCamRoll = 0.0;

  // --------------------------------------------------------------------------
  // 2C. Portrait-Safe Orbital Idle Camera Distance & Hero Drone Anchor
  // --------------------------------------------------------------------------
  function getIdleCamDist() {
    const asp = getViewportAspect();
    const fovRad = (getResponsiveFov(40) * Math.PI) / 180;
    const tanHalfV = Math.tan(fovRad * 0.5);
    const neededDistForWidth = 2.05 / Math.max(0.11, tanHalfV * asp);
    return Math.max(4.8, Math.min(11.4, neededDistForWidth));
  }

  function getIdleCamZ() {
    return DOCK_BASE.z + getIdleCamDist();
  }

  function evalHeroDronePose(
    p,
    t,
    outPos = droneWorldPos,
    outLook = droneLookTarget,
    leadScale = 1.0
  ) {
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;
    const titleClear = 1.0 - clamp01((p - 0.055) / 0.055);
    const baseLead = (0.030 + portraitT * 0.011) * leadScale;
    const dP = Math.max(0.005, Math.min(0.68, p + baseLead));
    const lP = Math.min(0.715, dP + 0.032);

    camSpline.getPointAt(dP, outPos);
    camSpline.getPointAt(lP, outLook);

    const weaveAmp = 1.12 * (1.0 - portraitT * 0.50);
    const weave = Math.sin(p * Math.PI * 4.4) * weaveAmp * (1.0 - titleClear * 0.80);
    const vOff = -1.25 - portraitT * 0.36 - titleClear * 0.46 + Math.sin(t * 1.45) * 0.08;

    outPos.x += weave;
    outPos.y += vOff;
    outLook.x += weave * 0.65;
    outLook.y += vOff - 0.22;

    return { pos: outPos, look: outLook };
  }

  // Initialize camera cleanly inside Orbital Space Data Center Launch Bay 01
  currentCamPos.set(DOCK_BASE.x, DOCK_BASE.y + 0.48, getIdleCamZ());
  takeoffStartCamPos.copy(currentCamPos);
  camera.position.copy(currentCamPos);
  camera.lookAt(currentLookPos);

  // --------------------------------------------------------------------------
  // 2D. Phase A1 — Space Data Center Dock Idle (CHARGING X1 -> GO)
  // --------------------------------------------------------------------------
  function updateIdleFrame(t) {
    const idleCamZ = getIdleCamZ();

    // Gentle parallax framing inside Launch Bay 01 with curved Earth visible ahead (-Z)
    currentCamPos.set(
      DOCK_BASE.x + state.smoothMouseX * 0.22,
      DOCK_BASE.y + 0.48 - state.smoothMouseY * 0.10,
      idleCamZ
    );
    currentLookPos.set(
      DOCK_BASE.x,
      DOCK_BASE.y - 0.35,
      DOCK_BASE.z - 28.0
    );

    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookPos);

    const targetIdleFov = getResponsiveFov(40);
    if (Math.abs(camera.fov - targetIdleFov) > 0.05) {
      camera.fov = targetIdleFov;
      camera.updateProjectionMatrix();
    }

    return {
      inSpace: true,
      dronePos: tmpV1.set(
        DOCK_BASE.x,
        DOCK_BASE.y + Math.sin(t * 1.8) * 0.03,
        DOCK_BASE.z
      ),
      droneRotX: 0.03 - state.smoothMouseY * 0.03,
      droneRotY: 0.12 + Math.sin(t * 0.42) * 0.05 + state.smoothMouseX * 0.12,
      droneRotZ: -state.smoothMouseX * 0.02
    };
  }

  function captureTakeoffStart(droneCurrentPos) {
    takeoffStartDronePos.copy(droneCurrentPos || DOCK_BASE);
    takeoffStartCamPos.copy(camera.position);
    takeoffStartLookPos.copy(currentLookPos);
  }

  // --------------------------------------------------------------------------
  // 2E. Phase A2 — Rock-Steady Orbital Release -> Plasma Dive -> Propeller Morph
  //     Timeline u ∈ [0.0 -> 1.0] (ZERO camera shake, ZERO drone vibration!)
  //     • 0.00–0.16 : Docking clamps release, skids fold, drone pivots 180° to Earth
  //     • 0.16–0.34 : Catapult exit past Orbital Ring + twin rear (-Z) plasma ignition
  //     • 0.34–0.72 : Hypersonic Sci-Fi atmospheric re-entry dive (bow-shock + slipstream)
  //     • 0.72–0.88 : Stratosphere cloud breach -> plasma off, 4 Scimitar rotors morph on
  //     • 0.88–1.00 : Level-out & exact C2 handoff into camSpline(0.0) over Everest
  // --------------------------------------------------------------------------
  function updateTakeoffFrame(uIn, t) {
    const u = clamp01(uIn);
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    // Exact Everest Phase B start targets for zero-hitch handoff at u = 1.0
    const endCamPos = camSpline.getPointAt(0.0, tmpV2);
    const endLookPos = lookSpline.getPointAt(0.0, tmpV3);
    evalHeroDronePose(0.0, t, droneAnchorTarget, tmpV4);

    // 1. Sub-Stage Mechanical & Visual Envelopes (All C2-Smooth!)
    const clampRetract = smoother01(u / 0.12);
    const skidsRetract = smoother01((u - 0.03) / 0.14);
    const turnEase = smoother01((u - 0.03) / 0.14);

    // Rear (-Z) Twin Plasma Jet Burn: ignites at airlock exit -> cuts cleanly after cloud breach
    const jetIgnite = smoother01((u - 0.17) / 0.09);
    const jetCutoff = 1.0 - smoother01((u - 0.69) / 0.09);
    const jetPower = jetIgnite * jetCutoff;

    // Aero-Iris Shutters Open & 4 Scimitar Propellers Deploy smoothly after atmospheric braking
    const propBlend = smoother01((u - 0.72) / 0.14);
    const rpm = smoother01((u - 0.73) / 0.16);

    // Sci-Fi Atmospheric Re-Entry Bow-Shock & Hypersonic Slipstream envelope
    const reentryIn = sineInOut01((u - 0.35) / 0.12);
    const reentryOut = 1.0 - sineInOut01((u - 0.62) / 0.11);
    const reentryHeat = reentryIn * reentryOut;

    // Upper-Stratosphere Cloud Breach Deck (conceals Space -> Everest horizon crossfade)
    const breachIn = sineInOut01((u - 0.61) / 0.09);
    const breachOut = 1.0 - sineInOut01((u - 0.78) / 0.10);
    const cloudBreach = breachIn * breachOut;

    // Deep Space / Curved Earth -> Real-DEM Everest Sky Crossfade
    const spaceFade = 1.0 - smoother01((u - 0.62) / 0.16);
    const everestReveal = 1.0 - spaceFade;

    // 2. Drone World Trajectory along Rock-Steady Orbital Descent Spline
    const moveProgress = clamp01((u - 0.14) / 0.86);
    // Smooth acceleration out of launch bay, steady hypersonic dive, graceful deceleration over Everest
    const splineS = sineInOut01(moveProgress) * 0.55 + easeInGlide(moveProgress) * 0.45;
    const clampedS = clamp01(splineS);

    let useTangentAlign = false;
    let divePitchOffset = 0.0;

    if (u < 0.15) {
      // Levitate gently in place inside Launch Bay 01 while clamps retract & drone pivots 180°
      const hoverLift = smoother01(u / 0.14) * 0.34;
      droneWorldPos.set(
        takeoffStartDronePos.x,
        takeoffStartDronePos.y + hoverLift,
        takeoffStartDronePos.z
      );
      droneLookTarget.set(DOCK_BASE.x, DOCK_BASE.y - 0.5, DOCK_BASE.z - 32.0);
      useTangentAlign = false;
    } else {
      useTangentAlign = true;
      orbitalDroneSpline.getPointAt(clampedS, droneWorldPos);
      const lookS = Math.min(1.0, clampedS + 0.024);
      orbitalDroneSpline.getPointAt(lookS, droneLookTarget);

      // Blend final 16% smoothly onto exact dynamic evalHeroDronePose(0.0, t) for zero-snap handoff
      const handoffBlend = smoother01((u - 0.84) / 0.16);
      if (handoffBlend > 0.0001) {
        droneWorldPos.lerp(droneAnchorTarget, handoffBlend);
        droneLookTarget.lerp(tmpV4, handoffBlend);
        divePitchOffset = handoffBlend * 0.14;
      }
    }

    // 3. Rock-Steady Cinema Chase Camera Rail (Zero Shake, Zero Vibration!)
    //    Follows cleanly behind and slightly offset from the diving drone so both
    //    the twin rear (-Z) plasma jets AND the nose re-entry bow-shock are hero-framed!
    if (u < 0.15) {
      // Subtle push-in & pull-back anticipation inside the Space Data Center launch bay
      const bayK = smoother01(u / 0.15);
      orbitalDiveCamPos.set(
        takeoffStartCamPos.x * (1.0 - bayK * 0.35),
        takeoffStartCamPos.y + bayK * 0.35,
        takeoffStartCamPos.z + bayK * 0.85
      );
      orbitalDiveLookPos.lerpVectors(
        takeoffStartLookPos,
        tmpV5.set(DOCK_BASE.x, DOCK_BASE.y - 2.0, DOCK_BASE.z - 38.0),
        bayK
      );
    } else {
      orbitalDroneSpline.getTangentAt(clampedS, diveTangent).normalize();
      diveRight.crossVectors(diveTangent, worldUp);
      if (diveRight.lengthSq() < 0.0001) {
        diveRight.set(1, 0, 0);
      } else {
        diveRight.normalize();
      }
      diveUp.crossVectors(diveRight, diveTangent).normalize();

      // Gentle cinematic flank arc during atmospheric dive to showcase plasma jets + bow-shock
      const diveArcEnv = Math.sin(clamp01((u - 0.22) / 0.56) * Math.PI);
      const flankOffset = (2.35 - portraitT * 1.15) * diveArcEnv;
      const followBack = 6.2 + portraitT * 2.4 + diveArcEnv * 1.45;
      const followUp = 1.45 + diveArcEnv * 0.55;

      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, -followBack)
        .addScaledVector(diveUp, followUp)
        .addScaledVector(diveRight, flankOffset);

      // Keep camera gaze locked calmly slightly ahead of the drone nose toward Earth/Everest
      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, 10.5);
    }

    // Smooth entry blend from idle camera and smooth exit blend into Everest camSpline(0.0)
    const exitBlend = smoother01((u - 0.84) / 0.16);
    currentCamPos.lerpVectors(orbitalDiveCamPos, endCamPos, exitBlend);
    currentLookPos.lerpVectors(orbitalDiveLookPos, endLookPos, exitBlend);

    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookPos);

    // Subtle speed-responsive FOV breathing (40° -> 48° hypersonic dive -> 40° Everest entry)
    const speedFovBoost = sineInOut01((u - 0.20) / 0.18) * (1.0 - sineInOut01((u - 0.68) / 0.22)) * 8.0;
    const targetFov = getResponsiveFov(40.0 + speedFovBoost);
    if (Math.abs(camera.fov - targetFov) > 0.02) {
      camera.fov += (targetFov - camera.fov) * 0.18;
      camera.updateProjectionMatrix();
    }

    // Classify current orbital launch phase for telemetry HUD
    let takeoffStage = 'dock_release';
    if (u >= 0.86) takeoffStage = 'everest_entry';
    else if (u >= 0.70) takeoffStage = 'prop_morph';
    else if (u >= 0.36) takeoffStage = 'reentry';
    else if (u >= 0.16) takeoffStage = 'plasma_burn';

    return {
      dronePos: droneWorldPos,
      droneAnchorTarget,
      droneLookTarget,
      moveEase: clampedS,
      turnEase,
      yawRad: 0.12 + turnEase * (Math.PI - 0.12),
      pitchRad: 0.03 * (1.0 - turnEase),
      rollRad: 0.0, // Guaranteed zero roll shake during orbital dive
      alignK: 0.0,
      useTangentAlign,
      divePitchOffset,
      skidsRetract,
      clampRetract,
      jetPower,
      propBlend,
      rpm,
      reentryHeat,
      cloudBreach,
      spaceFade,
      everestReveal,
      cloudRushEnv: cloudBreach,
      // Subtle translucent white mist flash only at peak stratosphere cloud breach (never whiteout)
      mistOpacity: Math.pow(cloudBreach, 1.4) * 0.14,
      takeoffStage
    };
  }

  function snapToCinemaStart(t) {
    state.progress = 0.0;
    state.midProgress = 0.002;
    state.targetProgress = 0.005;
    state.cinemaElapsed = 0.0;
    state.activeShot = 'chase';
    state.lastShot = 'chase';
    state.fpvBlend = 0.0;
    state.impactTriggered = false;
    state.impactPulse = 0.0;
    state.impactShock = 0.0;
    state.cutFlash = 0.0;
    smoothCamRoll = 0.0;

    camSpline.getPointAt(0.0, currentCamPos);
    lookSpline.getPointAt(0.0, currentLookPos);
    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookPos);
    camera.fov = getResponsiveFov(40);
    camera.updateProjectionMatrix();

    return evalHeroDronePose(0.0, t, droneAnchorTarget, droneLookTarget);
  }

  function snapToPortals() {
    state.autoFly = false;
    state.targetProgress = 1.0;
    state.midProgress = 1.0;
    state.progress = 1.0;
    state.cinemaElapsed = 3.0;
    state.activeShot = 'diamond';
    state.lastShot = 'diamond';
    state.fpvBlend = 0.0;
    smoothCamRoll = 0.0;

    camSpline.getPointAt(1.0, currentCamPos);
    lookSpline.getPointAt(1.0, currentLookPos);
    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookPos);
    camera.fov = getResponsiveFov(42);
    camera.updateProjectionMatrix();
  }

  // --------------------------------------------------------------------------
  // 2F. Phase B — Monotonically-Forward C2-Continuous 4-Shot Auto-Director
  //     Guaranteed: ZERO camera backward reversals, ZERO FOV jumps, ZERO snaps!
  // --------------------------------------------------------------------------
  function updateCinemaFrame({ dt, t, p, onHeartImpact }) {
    // 1. Determine active director shot label
    let activeShot = 'diamond';
    if (p < 0.735) {
      if (state.camMode === 'auto') {
        if (p < 0.165) activeShot = 'chase';
        else if (p < 0.425) activeShot = 'flyby';
        else if (p < 0.585) activeShot = 'fpv';
        else activeShot = 'impact';
      } else if (p >= 0.585) {
        activeShot = 'impact';
      } else {
        activeShot = state.camMode;
      }
    }
    state.activeShot = activeShot;
    state.lastShot = activeShot;

    if (p < 0.65) {
      state.impactTriggered = false;
      state.impactShock = 0.0;
      state.impactPulse = 0.0;
      state.cutFlash = 0.0;
    }

    const aspNow = getViewportAspect();
    const portraitT = aspNow < 1.0 ? clamp01((1.0 - aspNow) / 0.58) : 0.0;
    const breathRamp = Math.min(1.0, state.cinemaElapsed / 1.4);

    // 2. Smooth FPV Envelope (Sine-In-Out over wide windows so camera NEVER surges or reverses!)
    let goalFpvBlend = 0.0;
    if (state.camMode === 'fpv' && p < 0.585) {
      goalFpvBlend = 1.0 - sineInOut01((p - 0.530) / 0.052);
    } else if (state.camMode === 'auto' && p >= 0.425 && p < 0.585) {
      const fpvIn = sineInOut01((p - 0.425) / 0.048);
      const fpvOut = 1.0 - sineInOut01((p - 0.532) / 0.050);
      goalFpvBlend = fpvIn * fpvOut;
    }
    state.fpvBlend += (goalFpvBlend - state.fpvBlend) * (1 - Math.exp(-dt * 5.8));
    const fb = state.fpvBlend;

    // 3. Key Trick for Zero-Stutter FPV Entry & Exit:
    //    Camera cruises steadily on camSpline(p) while drone slides gently
    //    under the lens on entry and accelerates forward out into frame on exit!
    const droneLeadScale = 1.0 - fb * 0.88;
    evalHeroDronePose(p, t, droneWorldPos, droneLookTarget, droneLeadScale);

    // Base steady forward rail
    camSpline.getPointAt(p, tmpV1);
    lookSpline.getPointAt(p, tmpV2);

    let baseGoalFov = 40.0;
    let camRollTarget = 0.0;
    let droneScaleTarget = 0.88;

    // 4. Shot Framing Layers (All C2-Continuous Across Boundaries!)
    if (activeShot === 'chase') {
      tmpV1.x += (Math.sin(t * 0.42) * 0.20 + state.smoothMouseX * 0.85) * breathRamp;
      tmpV1.y += (Math.cos(t * 0.34) * 0.14 - state.smoothMouseY * 0.48) * breathRamp;
      baseGoalFov = 40.0;
    } else if (activeShot === 'flyby') {
      const s2 =
        state.camMode === 'flyby'
          ? (p % 0.26) / 0.26
          : clamp01((p - 0.165) / 0.26);
      const sin1 = Math.sin(s2 * Math.PI);
      const overtakeEnv = Math.pow(sin1, 1.55);
      const flankSwing = Math.sin(s2 * Math.PI * 2.0) * sin1;

      const overtakeDelta = (0.072 + portraitT * 0.016) * overtakeEnv;
      const camP2 = Math.max(0.0, Math.min(0.70, p + overtakeDelta));
      camSpline.getPointAt(camP2, tmpV1);
      tmpV1.x += flankSwing * (5.8 - portraitT * 1.65) + state.smoothMouseX * 0.40;
      tmpV1.y += (-1.35 + overtakeEnv * 0.35) * sin1 - state.smoothMouseY * 0.22;

      tmpV3.subVectors(tmpV1, droneWorldPos);
      const sep = tmpV3.length();
      if (sep < 6.4 && sep > 0.01) {
        tmpV1.copy(droneWorldPos).addScaledVector(tmpV3.normalize(), 6.4);
      }

      const trackBlend = smoother01(s2 / 0.18) * smoother01((1.0 - s2) / 0.18);
      tmpV2.lerpVectors(tmpV2, droneWorldPos, trackBlend);
      tmpV2.y += 0.25 * trackBlend;
      baseGoalFov = 40.0 + overtakeEnv * 3.0;
      camRollTarget = -flankSwing * 0.045;
    } else if (activeShot === 'fpv') {
      tmpV1.x += state.smoothMouseX * 0.42;
      tmpV1.y += -1.05 * fb - state.smoothMouseY * 0.26;
      tmpV2.lerp(droneLookTarget, fb * 0.65);

      baseGoalFov = 40.0 + fb * (8.5 + Math.min(3.5, state.scrollVel * 48.0));
      camRollTarget = -Math.cos(p * Math.PI * 4.4) * 0.078 * fb;

      const hullHide = sineInOut01((fb - 0.18) / 0.34);
      droneWorldPos.y -= hullHide * 1.45;
      droneScaleTarget = 0.88 * (1.0 - hullHide);
    } else {
      // Continuous Unified Aurora Impact -> Macro Diamond -> 05 Portals (p: 0.585 -> 1.0)
      const impactEnv =
        sineInOut01((p - 0.585) / 0.055) * (1.0 - sineInOut01((p - 0.695) / 0.065));
      const macroEnv =
        sineInOut01((p - 0.690) / 0.075) * (1.0 - sineInOut01((p - 0.875) / 0.070));
      const portalEnv = sineInOut01((p - 0.885) / 0.075);

      tmpV1.x +=
        -2.1 * (1.0 - portraitT * 0.45) * impactEnv +
        (Math.sin(t * 0.42) * 0.20 + state.smoothMouseX * 0.75) * (1.0 - impactEnv * 0.45);
      tmpV1.y +=
        -0.46 * impactEnv +
        (Math.cos(t * 0.34) * 0.14 - state.smoothMouseY * 0.42) * (1.0 - impactEnv * 0.45);

      tmpV2.lerp(DIAMOND_ANCHOR, impactEnv * 0.85);

      baseGoalFov =
        40.0 + impactEnv * 1.5 - macroEnv * 8.5 + portalEnv * 2.0;

      if (p < 0.715) {
        const s4 = clamp01((p - 0.585) / (0.708 - 0.585));
        const diveBlend = smoother01(s4);
        tmpV3.copy(droneWorldPos);
        tmpV5.copy(droneLookTarget);

        const arcX = Math.sin(s4 * Math.PI) * (2.6 * (1.0 - portraitT * 0.45));
        const arcY = Math.sin(s4 * Math.PI) * 1.65;
        droneWorldPos.lerpVectors(tmpV3, DIAMOND_ANCHOR, diveBlend);
        droneWorldPos.x += arcX;
        droneWorldPos.y += arcY;
        droneLookTarget.lerpVectors(tmpV5, DIAMOND_ANCHOR, smoother01(s4 / 0.35));

        const fuseShrink = sineInOut01((s4 - 0.80) / 0.20);
        droneScaleTarget = 0.88 * (1.0 - fuseShrink);
      } else {
        droneScaleTarget = 0.0;
      }

      if (p >= 0.706 && !state.impactTriggered) {
        state.impactTriggered = true;
        state.impactShock = 0.001;
        if (typeof onHeartImpact === 'function') onHeartImpact();
      }
    }

    // 5. Silky Heart Impact Shockwave (Purely Optical Pulse + Gentle FOV Breath)
    let impactFovBreath = 0.0;
    if (state.impactShock > 0) {
      state.impactShock += dt * 0.65;
      if (state.impactShock >= 1.0) {
        state.impactShock = 0.0;
        state.impactPulse = 0.0;
        state.cutFlash = 0.0;
      } else {
        const s = state.impactShock;
        const attack = Math.sin(Math.min(1, s / 0.16) * Math.PI * 0.5);
        const decay = Math.pow(1.0 - s, 1.75);
        state.impactPulse = attack * decay;
        state.cutFlash = Math.sin(Math.min(1, s / 0.32) * Math.PI) * 0.26 * (1.0 - s);
        impactFovBreath = Math.sin(s * Math.PI) * (1.0 - s) * 1.6;
      }
    } else {
      state.impactPulse = Math.max(0, state.impactPulse - dt * 2.2);
      state.cutFlash = Math.max(0, state.cutFlash - dt * 3.0);
    }

    // 6. Smooth Exponential Camera Damping
    const camPosLerp = 1 - Math.exp(-dt * 6.5);
    const camQuatLerp = 1 - Math.exp(-dt * 6.2);
    currentCamPos.lerp(tmpV1, camPosLerp);
    currentLookPos.lerp(tmpV2, camQuatLerp);
    camera.position.copy(currentCamPos);

    smoothCamRoll += (camRollTarget - smoothCamRoll) * (1 - Math.exp(-dt * 5.8));
    dummyLookObj.position.copy(currentCamPos);
    dummyLookObj.lookAt(currentLookPos);
    if (Math.abs(smoothCamRoll) > 0.0005) {
      dummyLookObj.rotateZ(smoothCamRoll);
    }
    camera.quaternion.slerp(dummyLookObj.quaternion, camQuatLerp);

    const goalFov = getResponsiveFov(baseGoalFov + impactFovBreath);
    camera.fov += (goalFov - camera.fov) * (1 - Math.exp(-dt * 4.2));
    camera.updateProjectionMatrix();

    // Keep drone mesh mounted until well after impact so WebGPU never rebuilds render lists mid-shot!
    const keepDroneMounted = p < 0.76;

    return {
      activeShot,
      showFlyingDrone: keepDroneMounted,
      droneVisibleFactor: droneScaleTarget / 0.88,
      droneWorldPos,
      droneLookTarget,
      droneScaleTarget,
      camPos: currentCamPos
    };
  }

  function getSafeDiamondZ(carryEase) {
    return Math.min(currentCamPos.z - 14.5, -148.0 + (-202.0 - -148.0) * carryEase);
  }

  function cycleCamMode() {
    const order = ['auto', 'chase', 'flyby', 'fpv'];
    const nextIdx = (order.indexOf(state.camMode) + 1) % order.length;
    state.camMode = order[nextIdx];
    return state.camMode;
  }

  return {
    camSpline,
    lookSpline,
    orbitalDroneSpline,
    currentCamPos,
    currentLookPos,
    getIdleCamZ,
    evalHeroDronePose,
    updateIdleFrame,
    captureTakeoffStart,
    updateTakeoffFrame,
    snapToCinemaStart,
    snapToPortals,
    updateCinemaFrame,
    getSafeDiamondZ,
    cycleCamMode
  };
}
