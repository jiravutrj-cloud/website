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

// Cinematic Hollywood duration (seconds) for full NASA Re-Entry:
// Tunnel Exit -> Wide Orbital Approach -> Smooth Zoom + 360° Hero Orbit -> Distant Sky Plunge -> Everest Cut
export const ORBITAL_TAKEOFF_DURATION = 17.5;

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

/**
 * Strictly-monotonic C1 Hermite time-warp mapping normalized story progress p
 * onto camSpline arc-length u so that:
 *   • p = 0.00..0.56 : Sweeps smoothly over Rongbuk Glacier & tall Everest Summit
 *   • p = 0.60..0.706: Advances past the massif right up to z = -128.5 (only 19.5u
 *                      from DIAMOND_ANCHOR) for a crystal-clear close-up impact!
 *   • p = 0.71..0.87 : Lingers gracefully at Macro Diamond range (z = -129 -> -137)
 *   • p = 0.87..1.00 : Glides smoothly into 05 Portals chamber (z = -182)
 */
const SPLINE_TIME_KNOTS = [
  { p: 0.00, u: 0.000, m: 1.00 },
  { p: 0.42, u: 0.420, m: 1.05 },
  { p: 0.58, u: 0.612, m: 1.32 },
  { p: 0.71, u: 0.786, m: 0.65 },
  { p: 0.87, u: 0.846, m: 0.58 },
  { p: 1.00, u: 1.000, m: 1.28 }
];

function mapProgressToSplineU(pIn) {
  const p = clamp01(pIn);
  for (let i = 0; i < SPLINE_TIME_KNOTS.length - 1; i++) {
    const k0 = SPLINE_TIME_KNOTS[i];
    const k1 = SPLINE_TIME_KNOTS[i + 1];
    if (p <= k1.p || i === SPLINE_TIME_KNOTS.length - 2) {
      const h = Math.max(0.0001, k1.p - k0.p);
      const t = clamp01((p - k0.p) / h);
      const t2 = t * t;
      const t3 = t2 * t;
      const h00 = 2 * t3 - 3 * t2 + 1;
      const h10 = t3 - 2 * t2 + t;
      const h01 = -2 * t3 + 3 * t2;
      const h11 = t3 - t2;
      return clamp01(h00 * k0.u + h10 * h * k0.m + h01 * k1.u + h11 * h * k1.m);
    }
  }
  return p;
}

/**
 * Strictly-monotonic C1 Hermite descent speed profile for orbitalDroneSpline:
 *   • Smooth catapult exit out of Launch Bay 01 (m: 0.00 -> 0.24)
 *   • Controlled upper-atmosphere glide during Hollywood zoom & slow 360° orbit (m: 0.24 -> 0.56)
 *   • Dramatic high-G rapid downward sky-plunge acceleration (m: 0.56 -> 0.85)
 *   • Graceful pull-out & Everest atmospheric cruise handoff (m: 0.85 -> 1.00)
 */
const ORBITAL_DESCENT_KNOTS = [
  { m: 0.00, s: 0.000, d: 0.72 },
  { m: 0.24, s: 0.220, d: 0.92 },
  { m: 0.56, s: 0.490, d: 0.82 },
  { m: 0.66, s: 0.605, d: 1.55 },
  { m: 0.85, s: 0.895, d: 1.15 },
  { m: 1.00, s: 1.000, d: 0.55 }
];

function mapOrbitalDescentS(mIn) {
  const m = clamp01(mIn);
  for (let i = 0; i < ORBITAL_DESCENT_KNOTS.length - 1; i++) {
    const k0 = ORBITAL_DESCENT_KNOTS[i];
    const k1 = ORBITAL_DESCENT_KNOTS[i + 1];
    if (m <= k1.m || i === ORBITAL_DESCENT_KNOTS.length - 2) {
      const h = Math.max(0.0001, k1.m - k0.m);
      const t = clamp01((m - k0.m) / h);
      const t2 = t * t;
      const t3 = t2 * t;
      const h00 = 2 * t3 - 3 * t2 + 1;
      const h10 = t3 - 2 * t2 + t;
      const h01 = -2 * t3 + 3 * t2;
      const h11 = t3 - t2;
      return clamp01(h00 * k0.s + h10 * h * k0.d + h01 * k1.s + h11 * h * k1.d);
    }
  }
  return m;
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
  //     Calibrated for taller, razor-sharp Real-DEM Himalayan relief & unobstructed
  //     close-up Diamond Heart collision at z = -128.5 (19.5u from anchor).
  // --------------------------------------------------------------------------
  const camSpline = new THREE.CatmullRomCurve3([
    new THREE.Vector3( 1.2, 18.2,   92.0),
    new THREE.Vector3( 0.8, 22.8,   68.0),
    new THREE.Vector3(-0.6, 29.0,   38.0),
    new THREE.Vector3(-1.4, 34.8,    2.0),
    new THREE.Vector3(-1.8, 36.2,  -34.0),
    new THREE.Vector3(-1.4, 39.2,  -70.0),
    new THREE.Vector3(-0.4, 28.5, -102.0),
    new THREE.Vector3( 0.0, 17.8, -128.0),
    new THREE.Vector3( 0.0, 15.0, -135.5),
    new THREE.Vector3( 0.0, 13.4, -150.0),
    new THREE.Vector3( 0.0, 11.4, -182.0)
  ]);

  const lookSpline = new THREE.CatmullRomCurve3([
    new THREE.Vector3( 0.0, 14.8,   56.0),
    new THREE.Vector3( 0.0, 20.4,   34.0),
    new THREE.Vector3(-0.8, 26.2,   -6.0),
    new THREE.Vector3(-1.2, 29.4,  -38.0),
    new THREE.Vector3(-2.4, 32.2,  -72.0),
    new THREE.Vector3(-1.2, 26.0,  -98.0),
    new THREE.Vector3( 0.0, 18.2, -132.0),
    new THREE.Vector3( 0.0, 14.2, -148.0),
    new THREE.Vector3( 0.0, 14.2, -148.0),
    new THREE.Vector3( 0.0, 12.6, -172.0),
    new THREE.Vector3( 0.0, 11.2, -204.0)
  ]);

  // --------------------------------------------------------------------------
  // 2B. Phase A Spline — Space Data Center -> Atmospheric Dive -> Everest Entry
  //     Precision rock-steady Catmull-Rom corridor (ZERO shake, ZERO jitter!)
  // --------------------------------------------------------------------------
  const DOCK_BASE = SPACE_CONSTANTS.DOCK_POS;
  const EVEREST_START_DRONE_EST = new THREE.Vector3(0.95, 18.1, 83.8);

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
    splineU,
    t,
    outPos = droneWorldPos,
    outLook = droneLookTarget,
    leadScale = 1.0
  ) {
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;
    const titleClear = 1.0 - clamp01((splineU - 0.055) / 0.055);
    const baseLead = (0.030 + portraitT * 0.011) * leadScale;
    const dP = Math.max(0.005, Math.min(0.76, splineU + baseLead));
    const lP = Math.min(0.80, dP + 0.032);

    camSpline.getPointAt(dP, outPos);
    camSpline.getPointAt(lP, outLook);

    const weaveAmp = 1.12 * (1.0 - portraitT * 0.50);
    const weave = Math.sin(splineU * Math.PI * 4.4) * weaveAmp * (1.0 - titleClear * 0.80);
    const vOff = -1.35 - portraitT * 0.36 - titleClear * 0.42 + Math.sin(t * 1.45) * 0.06;

    outPos.x += weave;
    outPos.y += vOff;
    outLook.x += weave * 0.65;
    outLook.y += vOff - 0.20;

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
  // 2E. Phase A2 — Hollywood NASA Atmospheric Re-Entry Master Choreography
  //     Timeline u ∈ [0.0 -> 1.0] (17.5s — ZERO camera shake, ZERO vibration!)
  //     • Shot 1 (0.00–0.16): Launch Bay 01 clamp release, 180° pivot facing
  //                           Earth ahead, clean exit out of tunnel mouth
  //     • Shot 2 (0.16–0.34): [WIDE ORBITAL ESTABLISHING] Long shot from afar;
  //                           Valkyrie fires rear -Z de-orbit burn, pitches into
  //                           real NASA +38° High-AoA heat-shield attitude as
  //                           plasma ignition begins along its RCC belly
  //     • Shot 3 (0.34–0.64): [CONTINUOUS ZOOM + SLOW HERO ORBIT] Seamless zoom
  //                           to full-frame + silky 235° slow orbit around the
  //                           blazing 1,800°C craft before pitching nose-down
  //                           for a rapid downward plunge!
  //     • Shot 4 (0.64–0.86): [DISTANT SKY PLUNGE] Cut to distant lower vantage
  //                           watching Valkyrie streak down from the heavens
  //                           with blazing fire trail & Supersonic Mach Shock
  //                           Cone / Prandtl-Glauert Vapor Disc!
  //     • Shot 5 (0.86–1.00): [CUT TO EVEREST] Clean cut to rear chase as fire
  //                           fades, stealth wings unfold & Everest cruise begins
  // --------------------------------------------------------------------------
  function updateTakeoffFrame(uIn, t) {
    const u = clamp01(uIn);
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    // Exact Everest Phase B start targets for zero-hitch handoff at u = 1.0
    const endCamPos = camSpline.getPointAt(0.0, tmpV2);
    const endLookPos = lookSpline.getPointAt(0.0, tmpV3);
    evalHeroDronePose(0.0, t, droneAnchorTarget, tmpV4);

    // 1. Authentic NASA Re-Entry Mechanical, Aerodynamic & Thermal Envelopes
    const clampRetract = smoother01(u / 0.08);
    const skidsRetract = smoother01((u - 0.02) / 0.10);
    const turnEase = smoother01((u - 0.02) / 0.10);

    // Earth Plunge swell during wide orbital approach & hero orbit (u: 0.14 -> 0.64)
    const plungeProgress = smoother01((u - 0.14) / 0.48);

    // Twin Rear (-Z) 2D Stealth Plasma Thrusters:
    //   • Strong de-orbit burn exiting tunnel (0.12 -> 0.34)
    //   • Lower stabilization burn during peak NASA High-AoA plasma friction (0.34 -> 0.56)
    //   • Dramatic re-ignition boost for the rapid sky-plunge dive (0.57 -> 0.80)
    const deorbitBurn = smoother01((u - 0.11) / 0.05) * (1.0 - smoother01((u - 0.32) / 0.10));
    const plungeBoost = sineInOut01((u - 0.55) / 0.06) * (1.0 - smoother01((u - 0.78) / 0.08));
    const jetPower = clamp01(Math.max(deorbitBurn * 0.95, 0.22 * (1.0 - smoother01((u - 0.82) / 0.06)), plungeBoost));

    // Variable-Sweep Stealth Wings & Dorsal DSI Intakes stay tucked in hypersonic diamond
    // through re-entry & sky-plunge, then smoothly deploy for Everest flight (u: 0.83 -> 0.95)
    const propBlend = smoother01((u - 0.83) / 0.12);
    const rpm = smoother01((u - 0.84) / 0.11);

    // Authentic NASA High-AoA Pitch Attitude (radians around local +X):
    //   Negative X rotation = NOSE UP (+38° = -0.66 rad), exposing flat RCC belly into oncoming wind!
    //   Positive X rotation = NOSE DOWN (+10° = +0.17 rad) for rapid aerodynamic sky-plunge!
    const nasaAoAIn = smoother01((u - 0.21) / 0.13);
    const nasaAoAOut = smoother01((u - 0.57) / 0.08);
    const nasaHighAoA = nasaAoAIn * (1.0 - nasaAoAOut);
    const rapidPlungeNose = sineInOut01((u - 0.59) / 0.07) * (1.0 - smoother01((u - 0.84) / 0.10));

    // Plasma Ignition & Thermal Heating Curve:
    //   • Starts glowing on RCC belly & leading edges in Shot 2 wide view (u = 0.24)
    //   • Peaks at 1,800°C full blazing fire sheath during Shot 3 Hero Orbit (u: 0.36 -> 0.62)
    //   • Streams into a long blazing meteor trail in Shot 4 Sky Plunge (u: 0.64 -> 0.84)
    const heatIgnite = smoother01((u - 0.24) / 0.14);
    const heatCool = 1.0 - smoother01((u - 0.78) / 0.09);
    const reentryHeat = clamp01(heatIgnite * heatCool);

    // Long blazing meteor wake intensity (visible in wide orbital plunge & distant sky-plunge)
    const meteorTail = clamp01(
      smoother01((u - 0.32) / 0.12) * (1.0 - smoother01((u - 0.80) / 0.08))
    );

    // Supersonic / Ultrasonic Mach Shockwave Cone + Prandtl-Glauert Vapor Disc
    // Slams around Valkyrie as it rockets down through the stratosphere in Shot 4 (u: 0.69 -> 0.86)!
    const sonicShock = clamp01(
      sineInOut01((u - 0.685) / 0.055) * (1.0 - sineInOut01((u - 0.805) / 0.065))
    );

    // Warm golden plasma sky backdrop softens cleanly so Earth & Everest sky read with rich contrast
    const reentryBackdrop = clamp01(
      sineInOut01((u - 0.35) / 0.09) * (1.0 - sineInOut01((u - 0.63) / 0.10)) * 0.62
    );

    // Realistic Plasma Shield Temperature Curve (0°C -> 1,800°C -> 680°C)
    let plasmaTempC = 0;
    if (u >= 0.24 && u <= 0.87) {
      const rampUp = smoother01((u - 0.24) / 0.16);
      const coolDown = 1.0 - smoother01((u - 0.75) / 0.12);
      plasmaTempC = Math.round(1800 * rampUp * (0.26 + 0.74 * coolDown));
    }

    // Subtle stratosphere cloud deck rush right as Valkyrie cuts into Everest atmosphere
    const cloudBreach =
      sineInOut01((u - 0.81) / 0.05) * (1.0 - sineInOut01((u - 0.90) / 0.07));
    const cutMistPulse = Math.exp(-Math.pow((u - 0.86) / 0.022, 2.0));

    // Space & curved Earth stay crisp through Shots 1–3, then transition smoothly into
    // high-altitude deep cobalt sky + Google Earth Everest peaks emerging below in Shot 4!
    const spaceFade = 1.0 - smoother01((u - 0.60) / 0.10);
    const everestReveal = smoother01((u - 0.63) / 0.18);

    // 2. Valkyrie World Trajectory along C1-Monotonic Orbital Descent Spline
    const moveProgress = clamp01((u - 0.11) / 0.89);
    const clampedS = mapOrbitalDescentS(moveProgress);

    let useTangentAlign = false;
    let divePitchOffset = 0.0;

    if (u < 0.115) {
      const hoverLift = smoother01(u / 0.11) * 0.34;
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

      // Authentic NASA High-AoA nose-up (-0.66 rad = 38° up!) -> rapid plunge nose-down (+0.16 rad)
      divePitchOffset = -0.66 * nasaHighAoA + 0.16 * rapidPlungeNose;

      // Blend final 12% seamlessly onto exact dynamic evalHeroDronePose(0.0, t)
      const handoffBlend = smoother01((u - 0.88) / 0.12);
      if (handoffBlend > 0.0001) {
        droneWorldPos.lerp(droneAnchorTarget, handoffBlend);
        droneLookTarget.lerp(tmpV4, handoffBlend);
        divePitchOffset = divePitchOffset * (1.0 - handoffBlend) + 0.10 * handoffBlend;
      }
    }

    // Build orthonormal flight basis along true velocity tangent (ZERO roll jitter!)
    orbitalDroneSpline.getTangentAt(clampedS, diveTangent).normalize();
    diveRight.crossVectors(diveTangent, worldUp);
    if (diveRight.lengthSq() < 0.0001) {
      diveRight.set(1, 0, 0);
    } else {
      diveRight.normalize();
    }
    diveUp.crossVectors(diveRight, diveTangent).normalize();

    // 3. Hollywood 5-Shot Camera Choreography (Rock-Steady, Zero Shake, True Scale!)
    let desiredFov = 40.0;
    let band = 0; // 0 = Launch Bay Exit, 1 = Wide Orbital -> Smooth Zoom + Hero Orbit, 2 = Distant Sky Plunge, 3 = Everest Cut

    if (u < 0.165) {
      // SHOT 1: Space Data Center Release -> 180° Pivot Facing Earth -> Clean Tunnel Exit
      band = 0;
      const exitK = smoother01((u - 0.09) / 0.075);
      if (u < 0.115) {
        const bayK = smoother01(u / 0.115);
        orbitalDiveCamPos.set(
          takeoffStartCamPos.x * (1.0 - bayK * 0.35),
          takeoffStartCamPos.y + bayK * 0.25,
          takeoffStartCamPos.z + bayK * 0.65
        );
        orbitalDiveLookPos.lerpVectors(
          takeoffStartLookPos,
          tmpV5.set(DOCK_BASE.x, DOCK_BASE.y - 1.6, DOCK_BASE.z - 42.0),
          bayK
        );
      } else {
        // Stay cleanly centered inside tunnel height while trailing Valkyrie out toward Earth
        const backDist = 5.6 + exitK * 3.8 + portraitT * 1.6;
        orbitalDiveCamPos
          .copy(droneWorldPos)
          .addScaledVector(diveTangent, -backDist)
          .addScaledVector(diveUp, 0.55);
        if (orbitalDiveCamPos.z > 234.0) {
          orbitalDiveCamPos.y = Math.max(
            DOCK_BASE.y - 0.75,
            Math.min(DOCK_BASE.y + 0.90, orbitalDiveCamPos.y)
          );
        }
        orbitalDiveLookPos
          .copy(droneWorldPos)
          .addScaledVector(diveTangent, 24.0);
      }
      desiredFov = 40.0 - exitK * 2.0;
    } else if (u < 0.645) {
      // SHOT 2 -> SHOT 3 (CONTINUOUS UNBROKEN HOLLYWOOD MASTER TAKE):
      //   • u 0.165–0.34: Distant Wide Orbital Establishing Shot (Earth limb + plasma ignition)
      //   • u 0.340–0.60: Silky Telephoto Zoom-In to Full-Frame + Slow 235° Hero Orbit around
      //                   the blazing NASA 38° nose-up Stealth Valkyrie
      //   • u 0.600–0.645: Valkyrie pitches nose-down & rockets rapidly away from the lens!
      band = 1;
      const approachK = smoother01((u - 0.165) / 0.175);
      const zoomK = smoother01((u - 0.335) / 0.135);
      const orbitK = sineInOut01((u - 0.355) / 0.245);
      const plungeAwayK = easeInGlide((u - 0.595) / 0.050);

      // Camera range: Wide distant orbital (25u -> 19u) -> Smooth zoom to full-frame (6.2u) -> Plunge away (14.5u)
      const wideDist = 25.0 - approachK * 6.0 + portraitT * 4.5;
      const heroFullDist = 6.2 + portraitT * 2.35;
      const distR =
        wideDist * (1.0 - zoomK) +
        heroFullDist * zoomK +
        plungeAwayK * 8.6;

      // Smooth slow azimuthal orbit around Valkyrie:
      // Starts aft-left (-2.38 rad) looking across Valkyrie toward Earth -> sweeps smoothly around
      // the blazing nose & 1,800°C RCC heat-shield belly (0.0 rad) -> side-right stealth profile (+1.72 rad)!
      const theta = -2.38 + approachK * 0.26 + orbitK * 3.84;

      // Graceful vertical elevation curve:
      // High orbital angle (+6.2) -> dips slightly under the blazing belly (-1.85) -> rises to stealth spine (+1.6)
      const elevWide = 6.2 - approachK * 2.4;
      const elevOrbit = -1.95 * Math.sin(orbitK * Math.PI) + 1.45 * Math.cos(orbitK * Math.PI);
      const elevY = elevWide * (1.0 - zoomK) + elevOrbit * zoomK + plungeAwayK * 3.2;

      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveRight, Math.sin(theta) * distR)
        .addScaledVector(diveTangent, Math.cos(theta) * distR)
        .addScaledVector(diveUp, elevY);

      // Lead slightly ahead toward Earth during wide establishing shot, then lock dead-center on Valkyrie
      const lookLead = (1.0 - zoomK) * 4.2 + plungeAwayK * 2.8;
      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, lookLead);

      // Smooth Cinema Telephoto Zoom: 36° wide orbital -> 29° full-frame hero compression -> 36° plunge!
      desiredFov = 36.0 - zoomK * 7.0 + plungeAwayK * 7.0;
    } else if (u < 0.860) {
      // SHOT 4: DISTANT SKY-TO-GROUND PLUNGE (Long Telephoto Tracking from Afar!)
      // Camera sits far ahead, low & wide looking UP into the sky as Valkyrie streaks down
      // from the heavens trailing blazing plasma fire & slamming through a Mach Shockwave Cone!
      band = 2;
      const p4 = smoother01((u - 0.645) / 0.215);

      const fwdAhead = 25.0 - p4 * 15.5 + portraitT * 5.0;
      const sideWide = 13.5 - p4 * 5.0 + portraitT * 2.5;
      const belowSky = -9.5 + p4 * 11.2;

      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, fwdAhead)
        .addScaledVector(diveRight, sideWide)
        .addScaledVector(diveUp, belowSky);

      // Frame slightly aft of nose so the entire blazing meteor tail & Mach shock cone shine in frame!
      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, -2.4 * (1.0 - p4 * 0.65));

      desiredFov = 31.0 + p4 * 6.5;
    } else {
      // SHOT 5: CLEAN CUT TO EVEREST MOUNTAIN FLIGHT (Seamless C2 Handoff!)
      band = 3;
      const emK = smoother01((u - 0.860) / 0.140);
      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, -(7.2 + portraitT * 1.8))
        .addScaledVector(diveUp, 1.95);
      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, 16.0);

      orbitalDiveCamPos.lerp(endCamPos, emK);
      orbitalDiveLookPos.lerp(endLookPos, emK);
      desiredFov = 42.0 - emK * 2.0;
    }

    // Crisp Hollywood editorial cuts between distinct camera setups (ZERO camera whip through hull!)
    const isBandCut = lastTakeoffBand !== -1 && lastTakeoffBand !== band;
    lastTakeoffBand = band;

    if (isBandCut) {
      currentCamPos.copy(orbitalDiveCamPos);
      currentLookPos.copy(orbitalDiveLookPos);
    } else {
      currentCamPos.lerp(orbitalDiveCamPos, 0.26);
      currentLookPos.lerp(orbitalDiveLookPos, 0.26);
    }

    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookPos);

    const targetFov = getResponsiveFov(desiredFov);
    if (isBandCut) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    } else if (Math.abs(camera.fov - targetFov) > 0.02) {
      camera.fov += (targetFov - camera.fov) * 0.16;
      camera.updateProjectionMatrix();
    }

    // Classify active Hollywood shot stage for Cinema Telemetry HUD
    let takeoffStage = 'dock_release';
    if (u >= 0.86) takeoffStage = 'everest_entry';
    else if (u >= 0.645) takeoffStage = 'sky_plunge';
    else if (u >= 0.335) takeoffStage = 'hero_orbit';
    else if (u >= 0.165) takeoffStage = 'orbital_wide';

    // Subtle atmospheric veil only right at the Everest stratosphere cut (never whites out!)
    const mistOpacity = Math.min(0.28, cutMistPulse * 0.26);

    return {
      dronePos: droneWorldPos,
      droneAnchorTarget,
      droneLookTarget,
      velDir: diveTangent,
      moveEase: clampedS,
      turnEase,
      yawRad: 0.12 + turnEase * (Math.PI - 0.12),
      pitchRad: 0.03 * (1.0 - turnEase),
      rollRad: 0.0, // Rock-steady Hollywood zero-shake camera & spacecraft
      alignK: 0.0,
      useTangentAlign,
      divePitchOffset,
      aoaDegrees: Math.round(nasaHighAoA * 38.0),
      skidsRetract,
      clampRetract,
      jetPower,
      propBlend,
      rpm,
      plungeProgress,
      reentryHeat,
      meteorTail,
      sonicShock,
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
  //     Guaranteed: ZERO camera backward reversals, ZERO top-edge clip, and a
  //     dramatic unobstructed close-up Valkyrie -> Diamond Heart Core collision!
  // --------------------------------------------------------------------------
  function updateCinemaFrame({ dt, t, p, onHeartImpact }) {
    const splineU = mapProgressToSplineU(p);

    // 1. Determine active director shot label
    let activeShot = 'diamond';
    if (p < 0.728) {
      if (state.camMode === 'auto') {
        if (p < 0.165) activeShot = 'chase';
        else if (p < 0.425) activeShot = 'flyby';
        else if (p < 0.578) activeShot = 'fpv';
        else activeShot = 'impact';
      } else if (p >= 0.578) {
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

    // 2. Smooth FPV Envelope (exits cleanly over Everest Summit before impact dive!)
    let goalFpvBlend = 0.0;
    if (state.camMode === 'fpv' && p < 0.578) {
      goalFpvBlend = 1.0 - sineInOut01((p - 0.525) / 0.050);
    } else if (state.camMode === 'auto' && p >= 0.425 && p < 0.578) {
      const fpvIn = sineInOut01((p - 0.425) / 0.048);
      const fpvOut = 1.0 - sineInOut01((p - 0.528) / 0.048);
      goalFpvBlend = fpvIn * fpvOut;
    }
    state.fpvBlend += (goalFpvBlend - state.fpvBlend) * (1 - Math.exp(-dt * 5.8));
    const fb = state.fpvBlend;

    // 3. Evaluate Valkyrie pose cleanly along arc-length warped splineU
    const droneLeadScale = 1.0 - fb * 0.88;
    evalHeroDronePose(splineU, t, droneWorldPos, droneLookTarget, droneLeadScale);

    // Base steady forward rail
    camSpline.getPointAt(splineU, tmpV1);
    lookSpline.getPointAt(splineU, tmpV2);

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
      const camU2 = Math.max(0.0, Math.min(0.72, splineU + overtakeDelta));
      camSpline.getPointAt(camU2, tmpV1);
      tmpV1.x += flankSwing * (6.2 - portraitT * 1.65) + state.smoothMouseX * 0.40;
      tmpV1.y += (-1.10 + overtakeEnv * 0.35) * sin1 - state.smoothMouseY * 0.22;

      tmpV3.subVectors(tmpV1, droneWorldPos);
      const sep = tmpV3.length();
      if (sep < 6.8 && sep > 0.01) {
        tmpV1.copy(droneWorldPos).addScaledVector(tmpV3.normalize(), 6.8);
      }

      const trackBlend = smoother01(s2 / 0.18) * smoother01((1.0 - s2) / 0.18);
      tmpV2.lerpVectors(tmpV2, droneWorldPos, trackBlend);
      tmpV2.y += 0.20 * trackBlend;
      baseGoalFov = 40.0 + overtakeEnv * 3.0;
      camRollTarget = -flankSwing * 0.045;
    } else if (activeShot === 'fpv') {
      tmpV1.x += state.smoothMouseX * 0.42;
      tmpV1.y += -0.65 * fb - state.smoothMouseY * 0.26;
      // Keep FPV horizon lifted slightly toward Everest North Face & summit pyramid!
      tmpV2.lerp(droneLookTarget, fb * 0.52);
      tmpV2.y += 1.45 * fb;

      baseGoalFov = 40.0 + fb * (7.5 + Math.min(3.0, state.scrollVel * 42.0));
      camRollTarget = -Math.cos(splineU * Math.PI * 4.4) * 0.068 * fb;

      const hullHide = sineInOut01((fb - 0.18) / 0.34);
      droneWorldPos.y -= hullHide * 1.65;
      droneScaleTarget = 0.88 * (1.0 - hullHide);
    } else {
      // Unified Close-Up Aurora Dive -> Direct Heart Core Collision -> Macro Diamond -> 05 Portals
      const impactEnv =
        sineInOut01((p - 0.578) / 0.048) * (1.0 - sineInOut01((p - 0.708) / 0.055));
      const macroEnv =
        sineInOut01((p - 0.704) / 0.060) * (1.0 - sineInOut01((p - 0.870) / 0.065));
      const portalEnv = sineInOut01((p - 0.885) / 0.075);

      // Keep camera slightly higher & cleanly offset behind-left of Valkyrie's dive
      // so Valkyrie enters in the lower-center frame (NEVER clipped at top edge!)
      tmpV1.x +=
        -1.65 * (1.0 - portraitT * 0.45) * impactEnv +
        (Math.sin(t * 0.42) * 0.18 + state.smoothMouseX * 0.70) * (1.0 - impactEnv * 0.55);
      tmpV1.y +=
        1.15 * impactEnv +
        (Math.cos(t * 0.34) * 0.12 - state.smoothMouseY * 0.38) * (1.0 - impactEnv * 0.55);

      // Lock gaze cleanly onto the Diamond Heart core ahead during the collision approach
      tmpV2.lerp(DIAMOND_ANCHOR, Math.min(1.0, impactEnv * 0.96 + macroEnv * 0.92));

      // Smooth continuous FOV: 40° -> 41.5° (impact dive) -> 33° (macro diamond) -> 42° (portals)
      baseGoalFov =
        40.0 + impactEnv * 1.5 - macroEnv * 7.0 + portalEnv * 2.0;

      // Dramatic C2-Continuous Stealth Valkyrie Dive STRAIGHT into Diamond Heart Core!
      if (p < 0.714) {
        const s4 = clamp01((p - 0.578) / (0.708 - 0.578));
        const diveBlend = smoother01(s4);
        tmpV3.copy(droneWorldPos);
        tmpV5.copy(droneLookTarget);

        // Sweeping lower-right banking approach curving dead-center into DIAMOND_ANCHOR
        const arcX = Math.sin(s4 * Math.PI) * (2.4 * (1.0 - portraitT * 0.42));
        const arcY = -Math.sin(s4 * Math.PI) * 1.15;
        droneWorldPos.lerpVectors(tmpV3, DIAMOND_ANCHOR, diveBlend);
        droneWorldPos.x += arcX;
        droneWorldPos.y += arcY;

        // Keep nose pointed directly at the Diamond Heart core for unmistakable impact trajectory
        droneLookTarget.lerpVectors(tmpV5, DIAMOND_ANCHOR, smoother01(s4 / 0.28));

        // Keep Valkyrie at full crisp size right up until piercing the core (s4: 0.91 -> 1.00)!
        const fuseShrink = sineInOut01((s4 - 0.91) / 0.09);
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
