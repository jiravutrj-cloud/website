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

// Recommended cinematic duration (seconds) for full Orbital -> Earth Plunge -> Blazing Descent -> Everest
export const ORBITAL_TAKEOFF_DURATION = 14.5;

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
  let lastTakeoffBand = -1;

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
    lastTakeoffBand = -1;
  }

  // --------------------------------------------------------------------------
  // 2E. Phase A2 — Reference-Clip Orbital Plunge & Blazing Descent Choreography
  //     Timeline u ∈ [0.0 -> 1.0] (14.5s — ZERO camera shake, ZERO vibration!)
  //     • 0.00–0.14 : Space Data Center dock release, skids fold, 180° pivot
  //     • 0.14–0.40 : [35MM ORBIT TO EARTH] Catapult launch + rear (-Z) plasma
  //                   burn diving straight toward Earth as clouds fill screen
  //     • 0.40–0.82 : [50MM BLAZING DESCENT] Front-low belly-up hero tracking
  //                   inside fiery 1,800°C golden plasma sheath with 2 dramatic
  //                   macro close-up sweeps across nose/pod & ducted shrouds
  //     • 0.82–1.00 : [28MM EVEREST ENTRY] Cool stratosphere cloud breach,
  //                   plasma cutoff -> 4 Scimitar rotors spool up -> seamless
  //                   C2 handoff into Everest camSpline(0.0)
  // --------------------------------------------------------------------------
  function updateTakeoffFrame(uIn, t) {
    const u = clamp01(uIn);
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    // Exact Everest Phase B start targets for zero-hitch handoff at u = 1.0
    const endCamPos = camSpline.getPointAt(0.0, tmpV2);
    const endLookPos = lookSpline.getPointAt(0.0, tmpV3);
    evalHeroDronePose(0.0, t, droneAnchorTarget, tmpV4);

    // 1. Sub-Stage Mechanical & Atmospheric Envelopes
    const clampRetract = smoother01(u / 0.10);
    const skidsRetract = smoother01((u - 0.02) / 0.12);
    const turnEase = smoother01((u - 0.02) / 0.12);

    // Earth Plunge progression (drives Planet Earth swelling to fill screen 00:05-00:15)
    const plungeProgress = smoother01((u - 0.13) / 0.27);

    // Twin Rear (-Z) Plasma Jet Thrusters: ignite at airlock exit -> extinguish on cloud breach
    const jetIgnite = smoother01((u - 0.14) / 0.07);
    const jetCutoff = 1.0 - smoother01((u - 0.77) / 0.08);
    const jetPower = jetIgnite * jetCutoff;

    // Aero-Iris Shutters Open & 4 Scimitar Propellers Deploy smoothly after re-entry cools
    const propBlend = smoother01((u - 0.77) / 0.11);
    const rpm = smoother01((u - 0.78) / 0.12);

    // Blazing Descent Fiery Golden Plasma Sheath & Warm Backdrop (u: 0.40 -> 0.82)
    const rNorm = clamp01((u - 0.40) / 0.42);
    const reentryIn = sineInOut01((u - 0.39) / 0.05);
    const reentryOut = 1.0 - sineInOut01((u - 0.74) / 0.09);
    const reentryHeat = reentryIn * reentryOut;
    const reentryBackdrop =
      sineInOut01((u - 0.39) / 0.04) * (1.0 - sineInOut01((u - 0.77) / 0.07));

    // Realistic Plasma Shield Temperature Curve matching clip (1,021°C -> 1,800°C -> 699°C)
    let plasmaTempC = 0;
    if (u >= 0.39 && u <= 0.85) {
      const rampUp = smoother01((u - 0.39) / 0.09);
      const coolDown = 1.0 - smoother01((u - 0.72) / 0.13);
      plasmaTempC = Math.round(1800 * rampUp * (0.28 + 0.72 * coolDown));
    }

    // Two clean cloud transition veils matching clip cuts:
    // (1) Upper cloud-entry veil at u = 0.40 (00:15 -> 00:16)
    // (2) Stratosphere cool mist veil at u = 0.82 (00:26 -> 00:28)
    const entryVeil = Math.exp(-Math.pow((u - 0.40) / 0.026, 2.0));
    const breachVeil = Math.exp(-Math.pow((u - 0.825) / 0.036, 2.0));
    const cloudBreach =
      sineInOut01((u - 0.75) / 0.07) * (1.0 - sineInOut01((u - 0.87) / 0.08));

    // Space/Earth visible through u = 0.41 -> Golden Re-Entry -> Real-DEM Everest unveiled at u >= 0.80
    const spaceFade = 1.0 - smoother01((u - 0.39) / 0.05);
    const everestReveal = smoother01((u - 0.79) / 0.11);

    // 2. Drone World Trajectory along Rock-Steady Orbital Descent Spline
    const moveProgress = clamp01((u - 0.12) / 0.88);
    const splineS = sineInOut01(moveProgress) * 0.50 + easeInGlide(moveProgress) * 0.50;
    const clampedS = clamp01(splineS);

    let useTangentAlign = false;
    let divePitchOffset = 0.0;

    if (u < 0.13) {
      const hoverLift = smoother01(u / 0.12) * 0.34;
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

      // Blend final 14% smoothly onto exact dynamic evalHeroDronePose(0.0, t)
      const handoffBlend = smoother01((u - 0.86) / 0.14);
      if (handoffBlend > 0.0001) {
        droneWorldPos.lerp(droneAnchorTarget, handoffBlend);
        droneLookTarget.lerp(tmpV4, handoffBlend);
        divePitchOffset = handoffBlend * 0.14;
      }
    }

    // Build orthonormal flight basis along dive trajectory
    orbitalDroneSpline.getTangentAt(clampedS, diveTangent).normalize();
    diveRight.crossVectors(diveTangent, worldUp);
    if (diveRight.lengthSq() < 0.0001) {
      diveRight.set(1, 0, 0);
    } else {
      diveRight.normalize();
    }
    diveUp.crossVectors(diveRight, diveTangent).normalize();

    // 3. Multi-Beat Reference-Clip Camera Choreography (Zero Shake, Zero Clip!)
    let desiredFov = 40.0;
    let band = 0; // 0 = Space/Earth Plunge, 1 = Blazing Descent Front-Low, 2 = Everest Emergence

    if (u < 0.13) {
      // Beat 1: Inside Space Data Center Launch Bay 01
      band = 0;
      const bayK = smoother01(u / 0.13);
      orbitalDiveCamPos.set(
        takeoffStartCamPos.x * (1.0 - bayK * 0.35),
        takeoffStartCamPos.y + bayK * 0.35,
        takeoffStartCamPos.z + bayK * 0.75
      );
      orbitalDiveLookPos.lerpVectors(
        takeoffStartLookPos,
        tmpV5.set(DOCK_BASE.x, DOCK_BASE.y - 2.0, DOCK_BASE.z - 38.0),
        bayK
      );
      desiredFov = 40.0;
    } else if (u < 0.40) {
      // Beat 2 (Clip 00:01–00:15): 35MM ORBIT TO EARTH — High trailing orbital angle
      // framing the luminous drone streaking straight into swelling Planet Earth!
      band = 0;
      const pK = smoother01((u - 0.13) / 0.27);
      const backDist = 6.2 + pK * 5.8 + portraitT * 1.8;
      const upDist = 2.0 + pK * 3.4;
      const sideDist = (-1.6 + pK * 2.2) * (1.0 - portraitT * 0.35);

      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, -backDist)
        .addScaledVector(diveUp, upDist)
        .addScaledVector(diveRight, sideDist);

      // Gaze slightly ahead of the drone straight into Planet Earth's glowing cloud limb
      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, 16.0 + pK * 28.0);
      desiredFov = 36.0 + pK * 6.0;
    } else if (u < 0.825) {
      // Beat 3 (Clip 00:16–00:26): 50MM BLAZING DESCENT — Front-Low Belly-Up Hero Shot
      // with 2 dramatic rock-steady macro close-up sweeps across nose/pod & ducts!
      band = 1;

      // Two smooth Gaussian close-up sweep envelopes matching 00:17-00:18 and 00:24-00:25
      const macroSweep1 = Math.exp(-Math.pow((rNorm - 0.22) / 0.095, 2.0));
      const macroSweep2 = Math.exp(-Math.pow((rNorm - 0.72) / 0.095, 2.0));
      const macroAmt = Math.max(macroSweep1, macroSweep2);

      // Portrait-safe hero framing distance: pulls wide (~5.4u) for full X1 silhouette (00:16, 00:20-00:23, 00:26)
      // and sweeps cleanly in (~2.35u) for dramatic macro hull/pod/duct close-ups (00:17-00:18, 00:24-00:25)
      const heroFwd = 3.55 + portraitT * 1.55;
      const heroBelow = -2.85 - portraitT * 0.95;

      // Subtle lateral drift: right-front during Sweep 1 -> centered/left-front for Hero -> left-front for Sweep 2
      const baseSide = Math.sin(rNorm * Math.PI * 1.65 - 0.45) * (1.35 - portraitT * 0.45);
      const sweepSide = macroSweep1 * 0.75 - macroSweep2 * 1.15;

      const fwdDist = heroFwd * (1.0 - macroAmt * 0.52) + macroAmt * 0.35;
      const belowDist = heroBelow * (1.0 - macroAmt * 0.56);
      const sideDist = baseSide * (1.0 - macroAmt * 0.45) + sweepSide;

      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, fwdDist)
        .addScaledVector(diveUp, belowDist)
        .addScaledVector(diveRight, sideDist);

      // Look steadily up at the drone's center/nose (shifts subtly onto front optical pod during macro sweeps)
      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, 0.25 + macroSweep1 * 0.45 - macroSweep2 * 0.15)
        .addScaledVector(diveRight, -macroSweep2 * 0.38);

      // Crisp 50mm cinema telephoto look widening subtly to 44mm on macro sweeps
      desiredFov = 46.0 - (1.0 - macroAmt) * 8.0 + macroAmt * 4.0;
    } else {
      // Beat 4 (Clip 00:27–00:30): 28MM EVEREST EMERGENCE — Rear chase emerging out of
      // cool stratosphere mist above the snow-capped Mount Everest massif!
      band = 2;
      const emK = smoother01((u - 0.825) / 0.175);
      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, -(6.8 + portraitT * 1.8))
        .addScaledVector(diveUp, 1.85);
      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, 14.0);

      orbitalDiveCamPos.lerp(endCamPos, emK);
      orbitalDiveLookPos.lerp(endLookPos, emK);
      desiredFov = 42.0 - emK * 2.0;
    }

    // Snap cleanly across the 2 cloud-veil cinematic cuts (zero awkward swing through hull!)
    const isBandCut = lastTakeoffBand !== -1 && lastTakeoffBand !== band;
    lastTakeoffBand = band;

    if (isBandCut) {
      currentCamPos.copy(orbitalDiveCamPos);
      currentLookPos.copy(orbitalDiveLookPos);
    } else {
      currentCamPos.lerp(orbitalDiveCamPos, 0.28);
      currentLookPos.lerp(orbitalDiveLookPos, 0.28);
    }

    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookPos);

    const targetFov = getResponsiveFov(desiredFov);
    if (isBandCut) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    } else if (Math.abs(camera.fov - targetFov) > 0.02) {
      camera.fov += (targetFov - camera.fov) * 0.18;
      camera.updateProjectionMatrix();
    }

    // Classify active phase for Cinema Telemetry HUD
    let takeoffStage = 'dock_release';
    if (u >= 0.83) takeoffStage = 'everest_entry';
    else if (u >= 0.76) takeoffStage = 'prop_morph';
    else if (u >= 0.40) takeoffStage = 'reentry';
    else if (u >= 0.14) takeoffStage = 'earth_plunge';

    // Controlled mist opacity: gentle white-gold cloud flash at u=0.40 & cool mist at u=0.825 (never whiteout)
    const mistOpacity = Math.min(0.42, entryVeil * 0.36 + breachVeil * 0.34);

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
      plungeProgress,
      reentryHeat,
      reentryBackdrop,
      plasmaTempC,
      cloudBreach,
      spaceFade,
      everestReveal,
      cloudRushEnv: cloudBreach,
      mistOpacity,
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
