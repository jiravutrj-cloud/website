/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/engine/cameraDirector.js (Module 5 of 10 — Cinema Camera Director)
 * Build   : BUILD 08:05 (100% Complete Edition)
 * Purpose : Manages the Opening Paper Airplane Prologue (with continuous
 *           unfrozen ascent into bright upper clouds), serene Launch Bay 01
 *           dissolve-reveal & rock-steady 28s Sci-Fi Orbital Launch sequence
 *           (Space Data Center Launch Bay -> Catapult Exit -> 360° Orbital Roll
 *           -> Hypersonic Atmospheric Re-Entry -> Aerobraking Flare -> Seamless
 *           Everest Handoff), plus the monotonically-forward C2-continuous
 *           4-shot Everest Auto-Director (Chase -> Fly-By -> FPV -> Heart Impact
 *           -> Macro Diamond -> Portals).
 * ============================================================================
 */

import * as THREE from 'three/webgpu';

// Exact orbital launch bay anchor (decoupled from spaceDataCenter.js to prevent stale cache cascading)
const LAUNCH_BAY_DOCK_BASE = new THREE.Vector3(0.0, 125.0, 250.0);

// Unhurried, stately Pro IMAX 65mm Director Cut (28.0s — zero dizziness, pure awe):
// Catapult Silhouette -> Towering 4K Earth Wide -> Wing-Mounted Hard-Mount Re-Entry
// -> 135mm Telephoto Meteor Streak -> Low-G Snow-Shear Flare -> Everest Approach
export const ORBITAL_TAKEOFF_DURATION = 28.0;

// Opening Poetic IMAX Prologue (11.2s):
// Paper Airplane Gliding & Swaying in Everest Valley -> Himalayan Blizzard Updraft
// Soaring High into the Sky -> Seamless 3-Stage Atmospheric Cross-Dissolve to Data Center
export const PAPER_PROLOGUE_DURATION = 11.2;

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

// Monotonic C1 Hermite spline-time mapping for Everest -> Aurora -> Diamond -> Portals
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

// Smooth orbital descent pacing knots (gives Launch Bay 01 a calm reveal breath before exit)
const ORBITAL_DESCENT_KNOTS = [
  { m: 0.00, s: 0.000, d: 0.08 },
  { m: 0.06, s: 0.022, d: 0.65 },
  { m: 0.16, s: 0.148, d: 1.12 },
  { m: 0.36, s: 0.345, d: 0.78 },
  { m: 0.56, s: 0.525, d: 0.85 },
  { m: 0.73, s: 0.695, d: 1.02 },
  { m: 0.88, s: 0.885, d: 0.86 },
  { m: 1.00, s: 1.000, d: 0.42 }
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
export function createCameraDirector({
  camera,
  dummyLookObj,
  getViewportAspect,
  getResponsiveFov,
  state
}) {
  const DOCK_BASE = LAUNCH_BAY_DOCK_BASE.clone();

  // Primary Everest Rongbuk Glacier -> North Col -> Summit -> Aurora -> Diamond -> Portals rails
  const camSpline = new THREE.CatmullRomCurve3([
    new THREE.Vector3( 1.2, 18.2,   92.0),
    new THREE.Vector3( 0.8, 22.4,   72.0),
    new THREE.Vector3(-0.6, 29.2,   44.0),
    new THREE.Vector3(-1.4, 35.0,   10.0),
    new THREE.Vector3(-1.8, 36.2,  -22.0),
    new THREE.Vector3(-1.6, 37.8,  -50.0),
    new THREE.Vector3(-1.0, 39.2,  -74.0),
    new THREE.Vector3( 0.0, 28.5, -104.0),
    new THREE.Vector3( 0.0, 17.4, -126.0),
    new THREE.Vector3( 0.0, 15.0, -133.5),
    new THREE.Vector3( 0.0, 11.4, -182.0)
  ]);

  const lookSpline = new THREE.CatmullRomCurve3([
    new THREE.Vector3( 0.0, 15.6,   54.0),
    new THREE.Vector3( 0.0, 21.0,   36.0),
    new THREE.Vector3(-0.8, 26.8,   -6.0),
    new THREE.Vector3(-1.2, 30.2,  -30.0),
    new THREE.Vector3(-1.8, 32.0,  -64.0),
    new THREE.Vector3(-1.6, 34.4,  -78.0),
    new THREE.Vector3( 0.0, 25.0, -114.0),
    new THREE.Vector3( 0.0, 16.2, -138.0),
    new THREE.Vector3( 0.0, 14.3, -148.0),
    new THREE.Vector3( 0.0, 14.0, -152.0),
    new THREE.Vector3( 0.0, 11.2, -204.0)
  ]);

  // Orbital Launch Bay 01 -> Low Earth Orbit -> Hypersonic Re-Entry -> Everest Approach
  const orbitalDroneSpline = new THREE.CatmullRomCurve3([
    new THREE.Vector3(DOCK_BASE.x,       DOCK_BASE.y + 0.34, DOCK_BASE.z),
    new THREE.Vector3(DOCK_BASE.x,       DOCK_BASE.y + 0.20, DOCK_BASE.z - 16.0),
    new THREE.Vector3(DOCK_BASE.x + 0.4, DOCK_BASE.y - 6.5,  DOCK_BASE.z - 42.0),
    new THREE.Vector3(DOCK_BASE.x + 0.9, DOCK_BASE.y - 26.0, DOCK_BASE.z - 76.0),
    new THREE.Vector3(DOCK_BASE.x + 1.1, DOCK_BASE.y - 56.0, DOCK_BASE.z - 108.0),
    new THREE.Vector3(1.18,              40.0,               122.0),
    new THREE.Vector3(1.12,              17.8,                96.6)
  ]);

  const DIAMOND_ANCHOR = new THREE.Vector3(0.0, 14.2, -148.0);
  const IDLE_DRONE_BASE = DOCK_BASE.clone();

  // Pre-allocated scratch vectors (zero per-frame GC allocations)
  const currentCamPos = new THREE.Vector3();
  const currentLookPos = new THREE.Vector3(DOCK_BASE.x, DOCK_BASE.y - 0.3, DOCK_BASE.z - 32.0);
  const takeoffStartDronePos = IDLE_DRONE_BASE.clone();
  const takeoffStartCamPos = new THREE.Vector3();
  const takeoffStartLookPos = currentLookPos.clone();

  const droneWorldPos = new THREE.Vector3();
  const droneLookTarget = new THREE.Vector3();
  const droneAnchorTarget = new THREE.Vector3();
  const tmpV1 = new THREE.Vector3();
  const tmpV2 = new THREE.Vector3();
  const tmpV3 = new THREE.Vector3();
  const tmpV5 = new THREE.Vector3();

  const orbitalDiveCamPos = new THREE.Vector3();
  const orbitalDiveLookPos = new THREE.Vector3();
  const diveTangent = new THREE.Vector3(0, -0.25, -1).normalize();
  const diveRight = new THREE.Vector3(1, 0, 0);
  const diveUp = new THREE.Vector3(0, 1, 0);
  const worldUp = new THREE.Vector3(0, 1, 0);

  const tmpAirframeObj = new THREE.Object3D();
  const tmpLocalOff = new THREE.Vector3();
  const tmpLocalLook = new THREE.Vector3();

  const paperWorldPos = new THREE.Vector3();
  const paperLookPos = new THREE.Vector3();
  const paperCamPos = new THREE.Vector3();
  const paperCamLook = new THREE.Vector3();

  let smoothCamRoll = 0.0;
  let lastTakeoffBand = -1;

  function getIdleCamZ() {
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;
    return Math.min(DOCK_BASE.z + 7.15, DOCK_BASE.z + 5.8 + portraitT * 1.55);
  }

  /**
   * Evaluates Valkyrie X1's lead position and forward look target along the
   * Everest canyon spline during atmospheric flight.
   */
  function evalHeroDronePose(u, t, outPos, outLook, leadScale = 1.0) {
    const uClamped = clamp01(u);
    const aheadU = clamp01(uClamped + 0.034 * leadScale);
    const lookU = clamp01(uClamped + 0.095);

    camSpline.getPointAt(aheadU, outPos);
    camSpline.getPointAt(lookU, outLook);

    const sway = Math.sin(uClamped * Math.PI * 4.4) * 1.10 * leadScale;
    const lookSway = Math.sin(lookU * Math.PI * 4.4) * 1.10;
    const floatY = Math.sin(t * 1.45) * 0.10 * leadScale;

    outPos.x += sway;
    outPos.y += -1.05 * leadScale + floatY;
    outLook.x += lookSway;
    outLook.y += -0.45 * leadScale + floatY * 0.5;
    return outLook;
  }

  /**
   * Evaluates the 1989 Origami Paper Airplane trajectory soaring over the
   * Everest valley. Uses `extraSec` so it NEVER freezes mid-air if narration
   * extends past 11.2s — it continues gliding smoothly up into the bright clouds!
   */
  function evalPaperTrajectory(uVal, portraitT, outVec, extraSec = 0.0) {
    const uC = clamp01(uVal);
    const soarT = smoother01((uC - 0.50) / 0.45);
    const splineT = Math.min(0.32, 0.04 + uC * 0.23 + extraSec * 0.012);
    camSpline.getPointAt(splineT, tmpV1);

    const swayPhase = uC * Math.PI * 3.4 + extraSec * 0.65;
    const calmSwayX = Math.sin(swayPhase) * (3.2 - portraitT * 0.95) * (1.0 - soarT * 0.62);
    const stormSpiralX =
      Math.sin(soarT * Math.PI * 2.1 + extraSec * 0.85) * (3.2 + soarT * 2.4) * soarT;

    const calmBobY = Math.sin(uC * Math.PI * 5.8 + extraSec * 1.4) * 0.58 * (1.0 - soarT * 0.8);
    // Continues rising smoothly into the bright upper clouds even if narration extends past 11s
    const stormClimbY = Math.pow(soarT, 1.52) * 44.0 + extraSec * 4.8;

    outVec.set(
      tmpV1.x + calmSwayX + stormSpiralX,
      tmpV1.y + 1.55 + calmBobY + stormClimbY,
      tmpV1.z
    );
    return outVec;
  }

  /**
   * Drives the Opening Poetic Paper Airplane Prologue camera and aircraft pose.
   */
  function updatePaperPrologueFrame(uIn, t, extraSec = 0.0) {
    const u = clamp01(uIn);
    const extra = Math.max(0.0, Number(extraSec) || 0.0);
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    const blizzardIn = smoother01((u - 0.44) / 0.18);
    const soarT = smoother01((u - 0.50) / 0.45);
    // Gentle atmospheric horizon glow only; full 3-stage cross-dissolve is driven smoothly in main.js
    const stormWhiteout = smoother01((u - 0.78) / 0.22) * 0.34;

    evalPaperTrajectory(u, portraitT, paperWorldPos, extra);
    const uAhead = Math.min(1.0, u + 0.018);
    const extraAhead = u >= 0.985 ? extra + 0.22 : extra;
    evalPaperTrajectory(uAhead, portraitT, paperLookPos, extraAhead);

    const latSlope =
      (paperLookPos.x - paperWorldPos.x) /
      Math.max(0.01, uAhead - u + (extraAhead - extra) * 0.08);
    const calmBank = Math.max(-0.52, Math.min(0.52, -latSlope * 0.036));
    const gustFlutterRoll =
      blizzardIn * (Math.sin(t * 9.5) * 0.14 + Math.cos(t * 14.2) * 0.08 + soarT * 0.42);
    const paperRoll = calmBank * (1.0 - soarT * 0.35) + gustFlutterRoll;
    const paperPitch =
      0.04 + Math.sin(t * 2.4) * 0.03 * (1.0 - blizzardIn) + soarT * 0.30;

    const sideSweep =
      Math.cos(u * Math.PI * 2.2 + extra * 0.45) *
      (1.85 - portraitT * 0.55) *
      (1.0 - soarT * 0.7);
    const trailBack = 4.6 + portraitT * 1.45 + soarT * 5.8 + extra * 0.65;
    const camElevOffset = 0.72 - soarT * 5.8 - extra * 0.55 + Math.sin(t * 0.9) * 0.12;

    paperCamPos.set(
      paperWorldPos.x * (0.68 - soarT * 0.30) + sideSweep + state.smoothMouseX * 0.55,
      Math.max(19.2, paperWorldPos.y + camElevOffset - state.smoothMouseY * 0.28),
      paperWorldPos.z + trailBack
    );

    paperCamLook.set(
      paperWorldPos.x * 0.88 + (paperLookPos.x - paperWorldPos.x) * 1.2,
      paperWorldPos.y + 0.12 + soarT * 1.35 + extra * 0.35,
      paperWorldPos.z - 1.6 * (1.0 - soarT * 0.6)
    );

    if (u <= 0.004) {
      currentCamPos.copy(paperCamPos);
      currentLookPos.copy(paperCamLook);
      smoothCamRoll = 0.0;
    } else {
      currentCamPos.lerp(paperCamPos, 0.14);
      currentLookPos.lerp(paperCamLook, 0.18);
      smoothCamRoll += (-paperRoll * 0.06 - smoothCamRoll) * 0.10;
    }

    camera.position.copy(currentCamPos);
    dummyLookObj.position.copy(currentCamPos);
    dummyLookObj.lookAt(currentLookPos);
    if (Math.abs(smoothCamRoll) > 0.0005) {
      dummyLookObj.rotateZ(smoothCamRoll);
    }
    camera.quaternion.copy(dummyLookObj.quaternion);

    const targetFov = getResponsiveFov(38.0 + soarT * 8.0);
    if (Math.abs(camera.fov - targetFov) > 0.02) {
      camera.fov += (targetFov - camera.fov) * 0.10;
      camera.updateProjectionMatrix();
    }

    return {
      paperPos: paperWorldPos,
      paperLook: paperLookPos,
      paperRoll,
      paperPitch,
      blizzardIntensity: blizzardIn,
      soarProgress: soarT,
      stormWhiteout,
      camPos: currentCamPos
    };
  }

  /**
   * Drives the calm Space Data Center Launch Bay 01 standby camera.
   */
  function updateIdleFrame(t) {
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;
    const idleCamZ = getIdleCamZ();

    const bobY = Math.sin(t * 1.55) * 0.035;
    droneWorldPos.set(
      IDLE_DRONE_BASE.x,
      IDLE_DRONE_BASE.y + 0.04 + bobY,
      IDLE_DRONE_BASE.z
    );

    const camGoalX =
      DOCK_BASE.x +
      Math.sin(t * 0.34) * 0.24 +
      state.smoothMouseX * (0.58 - portraitT * 0.24);
    const camGoalY =
      DOCK_BASE.y +
      0.34 +
      Math.cos(t * 0.28) * 0.06 -
      state.smoothMouseY * 0.24;

    currentCamPos.set(camGoalX, camGoalY, idleCamZ);
    currentLookPos.set(
      DOCK_BASE.x + state.smoothMouseX * 0.14,
      DOCK_BASE.y - 0.14 - state.smoothMouseY * 0.08,
      DOCK_BASE.z - 14.0
    );

    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookPos);

    const targetFov = getResponsiveFov(40.0);
    if (Math.abs(camera.fov - targetFov) > 0.02) {
      camera.fov += (targetFov - camera.fov) * 0.12;
      camera.updateProjectionMatrix();
    }

    return {
      dronePos: droneWorldPos,
      droneRotX: 0.03 + Math.sin(t * 0.9) * 0.008,
      droneRotY: 0.12 + Math.cos(t * 0.7) * 0.014,
      droneRotZ: Math.sin(t * 0.8) * 0.012,
      inSpace: true
    };
  }

  /**
   * Locks initial Launch Bay coordinates cleanly when entering Orbital Launch
   * (especially after the 3-stage cross-dissolve from the Paper Airplane scene).
   */
  function captureTakeoffStart(curDronePos, fromPrologueCut = false) {
    if (curDronePos) {
      takeoffStartDronePos.copy(curDronePos);
    } else {
      takeoffStartDronePos.copy(IDLE_DRONE_BASE);
    }

    if (fromPrologueCut) {
      const idleZ = getIdleCamZ();
      currentCamPos.set(DOCK_BASE.x, DOCK_BASE.y + 0.34, idleZ);
      currentLookPos.set(DOCK_BASE.x, DOCK_BASE.y - 0.14, DOCK_BASE.z - 14.0);
    }

    takeoffStartCamPos.copy(currentCamPos);
    takeoffStartLookPos.copy(currentLookPos);
    smoothCamRoll = 0.0;
    lastTakeoffBand = -1;
  }

  /**
   * Drives the 28-second Pro IMAX 65mm Orbital Launch & Re-Entry Sequence:
   *   1. dock_release     (0.00–0.16): Calm reveal breath -> Hydraulic clamp release -> Catapult exit
   *   2. orbital_wide     (0.16–0.36): Towering 4K Earth wide + 360° Orbital Barrel Roll
   *   3. wing_hardmount   (0.36–0.56): Hard-mounted wing camera during 1,800°C Re-Entry
   *   4. telephoto_meteor (0.56–0.73): 135mm Telephoto meteor fire-wake streak
   *   5. aerobrake_flare  (0.73–0.88): Sonic Boom + Low-G Snow-Shear Airbrake Flare
   *   6. everest_entry    (0.88–1.00): Seamless handoff into Rongbuk Glacier Valley
   */
  function updateTakeoffFrame(uIn, t) {
    const u = clamp01(uIn);
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    const s = mapOrbitalDescentS(u);
    orbitalDroneSpline.getPointAt(s, droneWorldPos);

    const dockBlend = smoother01(u / 0.06);
    droneWorldPos.lerpVectors(takeoffStartDronePos, droneWorldPos, dockBlend);

    const sAhead = Math.min(1.0, s + 0.025);
    if (s < 0.992) {
      orbitalDroneSpline.getPointAt(sAhead, droneLookTarget);
      diveTangent.subVectors(droneLookTarget, droneWorldPos);
    } else {
      evalHeroDronePose(0.0, t, droneAnchorTarget, droneLookTarget);
      diveTangent.subVectors(droneLookTarget, droneWorldPos);
    }
    if (diveTangent.lengthSq() < 0.0001) {
      diveTangent.set(0, -0.25, -1);
    }
    diveTangent.normalize();

    diveRight.crossVectors(diveTangent, worldUp);
    if (diveRight.lengthSq() < 0.0001) diveRight.set(1, 0, 0);
    diveRight.normalize();
    diveUp.crossVectors(diveRight, diveTangent).normalize();

    let takeoffStage = 'dock_release';
    let bandIdx = 0;
    if (u < 0.16) {
      takeoffStage = 'dock_release';
      bandIdx = 0;
    } else if (u < 0.36) {
      takeoffStage = 'orbital_wide';
      bandIdx = 1;
    } else if (u < 0.56) {
      takeoffStage = 'wing_hardmount';
      bandIdx = 2;
    } else if (u < 0.73) {
      takeoffStage = 'telephoto_meteor';
      bandIdx = 3;
    } else if (u < 0.88) {
      takeoffStage = 'aerobrake_flare';
      bandIdx = 4;
    } else {
      takeoffStage = 'everest_entry';
      bandIdx = 5;
    }

    const isHardCut = lastTakeoffBand !== -1 && lastTakeoffBand !== bandIdx && bandIdx <= 4;
    lastTakeoffBand = bandIdx;

    // Give Launch Bay 01 a serene 1.4s dissolve-reveal breath before clamps open & thrusters ignite
    const clampRetract = smoother01((u - 0.052) / 0.062);
    const plungeProgress = smoother01((u - 0.14) / 0.76);

    const jetRampIn = smoother01((u - 0.066) / 0.055);
    const jetShutdown = 1.0 - smoother01((u - 0.225) / 0.050);
    const jetPower = clamp01(jetRampIn * jetShutdown);

    const rollT = smoother01((u - 0.17) / 0.135);
    const orbitalBarrelRoll = rollT * Math.PI * 2.0;

    const aoaIn = smoother01((u - 0.25) / 0.085);
    const aoaOut = 1.0 - smoother01((u - 0.72) / 0.125);
    const aoaFactor = clamp01(aoaIn * aoaOut);
    const aoaDegrees = aoaFactor * 36.0;
    const divePitchOffset = -((aoaDegrees * Math.PI) / 180.0) + (1.0 - aoaFactor) * 0.06;

    const flareBank = Math.sin(clamp01((u - 0.74) / 0.18) * Math.PI) * -0.14;
    const rollRad = orbitalBarrelRoll + flareBank;

    const heatIn = smoother01((u - 0.29) / 0.09);
    const heatOut = 1.0 - smoother01((u - 0.70) / 0.11);
    const reentryHeat = clamp01(heatIn * heatOut);
    const meteorTail = clamp01(
      smoother01((u - 0.32) / 0.10) * (1.0 - smoother01((u - 0.72) / 0.10))
    );
    const plasmaTempC = reentryHeat * 1840.0;

    const sonicShock =
      sineInOut01((u - 0.73) / 0.045) * (1.0 - sineInOut01((u - 0.80) / 0.055));
    const propBlend = smoother01((u - 0.71) / 0.15);
    const airbrakeDeploy = clamp01(
      sineInOut01((u - 0.74) / 0.06) * (1.0 - sineInOut01((u - 0.88) / 0.09)) * 0.92
    );
    const snowWindIntensity = clamp01(smoother01((u - 0.75) / 0.14) * 0.85);
    const cloudBreach =
      sineInOut01((u - 0.77) / 0.05) * (1.0 - sineInOut01((u - 0.85) / 0.06));
    const cloudRushEnv = cloudBreach * 0.78;
    const aeroLoadG = 1.0 + reentryHeat * 2.4 + airbrakeDeploy * 1.1;

    const spaceFade = 1.0 - smoother01((u - 0.73) / 0.15);
    const everestReveal = smoother01((u - 0.71) / 0.17);
    const reentryBackdrop = reentryHeat;
    const mistOpacity = cloudBreach * 0.36;

    let goalFov = 40.0;
    let camRollGoal = 0.0;

    if (takeoffStage === 'dock_release') {
      const subU = clamp01(u / 0.16);
      // Serene floating breath during dissolve-reveal, then smooth electromagnetic glide-out
      const glideTrack = smoother01((subU - 0.18) / 0.82);
      const revealDrift = smoother01(subU / 0.36);
      orbitalDiveCamPos.set(
        takeoffStartCamPos.x * (1.0 - glideTrack * 0.35),
        takeoffStartCamPos.y + 0.18 * (1.0 - revealDrift) + glideTrack * 0.32,
        takeoffStartCamPos.z + 0.55 * (1.0 - revealDrift) - glideTrack * 9.5
      );
      orbitalDiveLookPos.copy(droneWorldPos);
      orbitalDiveLookPos.z -= 3.2;
      goalFov = 37.5 + revealDrift * 1.5 + glideTrack * 4.5;
    } else if (takeoffStage === 'orbital_wide') {
      const subU = clamp01((u - 0.16) / 0.20);
      const distOut = 9.2 + portraitT * 2.4 + subU * 2.8;
      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveRight, distOut * 0.82)
        .addScaledVector(diveUp, 2.2 + subU * 1.4)
        .addScaledVector(diveTangent, -4.4 + subU * 2.2);
      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveRight, -1.6)
        .addScaledVector(diveUp, -0.35);
      goalFov = 35.0;
    } else if (takeoffStage === 'wing_hardmount') {
      const subU = clamp01((u - 0.36) / 0.20);
      tmpAirframeObj.position.copy(droneWorldPos);
      tmpAirframeObj.lookAt(droneLookTarget);
      tmpAirframeObj.rotateX(divePitchOffset);
      tmpAirframeObj.rotateZ(rollRad);
      tmpAirframeObj.updateMatrixWorld();

      tmpLocalOff.set(
        2.35 + portraitT * 0.45 - subU * 0.18,
        0.64 + subU * 0.10,
        -1.58 + subU * 0.16
      );
      tmpLocalLook.set(-0.48, -0.04, 2.15);

      orbitalDiveCamPos.copy(tmpLocalOff).applyMatrix4(tmpAirframeObj.matrixWorld);
      orbitalDiveLookPos.copy(tmpLocalLook).applyMatrix4(tmpAirframeObj.matrixWorld);

      const vibe = reentryHeat * 0.014;
      orbitalDiveCamPos.x += Math.sin(t * 42.0) * vibe;
      orbitalDiveCamPos.y += Math.cos(t * 53.0) * vibe;
      goalFov = 45.0;
    } else if (takeoffStage === 'telephoto_meteor') {
      const subU = clamp01((u - 0.56) / 0.17);
      const panOffset = (subU - 0.5) * 14.0;
      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveRight, 26.0 + portraitT * 6.0)
        .addScaledVector(diveUp, 4.5 - subU * 3.0)
        .addScaledVector(diveTangent, 8.0 - panOffset);
      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, -3.2);
      goalFov = 19.5;
    } else if (takeoffStage === 'aerobrake_flare') {
      const subU = clamp01((u - 0.73) / 0.15);
      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveRight, (6.4 - subU * 4.6) * (1.0 - portraitT * 0.25))
        .addScaledVector(diveUp, 2.1 - subU * 0.6)
        .addScaledVector(diveTangent, -7.2 - subU * 1.4);
      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, 2.8);
      goalFov = 36.0 + subU * 4.0;
      camRollGoal = -flareBank * 0.25;
    } else {
      const subU = smoother01((u - 0.88) / 0.12);
      camSpline.getPointAt(0.0, tmpV1);
      lookSpline.getPointAt(0.0, tmpV2);
      evalHeroDronePose(0.0, t, droneAnchorTarget, tmpV3);

      droneWorldPos.lerp(droneAnchorTarget, subU);
      droneLookTarget.lerp(tmpV3, subU);

      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveRight, 1.8 * (1.0 - subU))
        .addScaledVector(diveUp, 1.5)
        .addScaledVector(diveTangent, -8.6);
      orbitalDiveCamPos.lerp(tmpV1, subU);

      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, 4.0);
      orbitalDiveLookPos.lerp(tmpV2, subU);
      goalFov = 40.0;
    }

    if (isHardCut || takeoffStage === 'wing_hardmount') {
      currentCamPos.copy(orbitalDiveCamPos);
      currentLookPos.copy(orbitalDiveLookPos);
      smoothCamRoll = camRollGoal;
      camera.fov = getResponsiveFov(goalFov);
      camera.updateProjectionMatrix();
    } else {
      currentCamPos.lerp(orbitalDiveCamPos, 0.14);
      currentLookPos.lerp(orbitalDiveLookPos, 0.18);
      smoothCamRoll += (camRollGoal - smoothCamRoll) * 0.12;
      const targetFov = getResponsiveFov(goalFov);
      if (Math.abs(camera.fov - targetFov) > 0.02) {
        camera.fov += (targetFov - camera.fov) * 0.12;
        camera.updateProjectionMatrix();
      }
    }

    camera.position.copy(currentCamPos);
    dummyLookObj.position.copy(currentCamPos);
    dummyLookObj.lookAt(currentLookPos);
    if (Math.abs(smoothCamRoll) > 0.0005) {
      dummyLookObj.rotateZ(smoothCamRoll);
    }
    camera.quaternion.copy(dummyLookObj.quaternion);

    return {
      takeoffStage,
      dronePos: droneWorldPos,
      droneLookTarget,
      droneAnchorTarget,
      velDir: diveTangent,
      useTangentAlign: true,
      divePitchOffset,
      pitchRad: divePitchOffset,
      yawRad: 0.0,
      rollRad,
      alignK: 1.0,
      skidsRetract: 1.0,
      clampRetract,
      plungeProgress,
      jetPower,
      propBlend,
      reentryHeat,
      meteorTail,
      plasmaTempC,
      aoaDegrees,
      aeroLoadG,
      sonicShock,
      reentryBackdrop,
      airbrakeDeploy,
      snowWindIntensity,
      cloudBreach,
      cloudRushEnv,
      spaceFade,
      everestReveal,
      mistOpacity
    };
  }

  /**
   * Resets camera & progress seamlessly to the start of the Everest flight rail.
   */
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

  /**
   * Jumps immediately to Scene 05 (Spatial Portals Showcase).
   */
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

  /**
   * Drives the 4-shot Everest Auto-Director (Chase -> Fly-By -> FPV ->
   * Diamond Heart Collision -> Macro Diamond -> 05 Portals).
   */
  function updateCinemaFrame({ dt, t, p, onHeartImpact }) {
    const splineU = mapProgressToSplineU(p);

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

    const droneLeadScale = 1.0 - fb * 0.88;
    evalHeroDronePose(splineU, t, droneWorldPos, droneLookTarget, droneLeadScale);

    camSpline.getPointAt(splineU, tmpV1);
    lookSpline.getPointAt(splineU, tmpV2);

    let baseGoalFov = 40.0;
    let camRollTarget = 0.0;
    let droneScaleTarget = 0.88;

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
      tmpV2.lerp(droneLookTarget, fb * 0.52);
      tmpV2.y += 1.45 * fb;

      baseGoalFov = 40.0 + fb * (7.5 + Math.min(3.0, state.scrollVel * 42.0));
      camRollTarget = -Math.cos(splineU * Math.PI * 4.4) * 0.068 * fb;

      const hullHide = sineInOut01((fb - 0.18) / 0.34);
      droneWorldPos.y -= hullHide * 1.65;
      droneScaleTarget = 0.88 * (1.0 - hullHide);
    } else {
      const impactEnv =
        sineInOut01((p - 0.578) / 0.048) * (1.0 - sineInOut01((p - 0.708) / 0.055));
      const macroEnv =
        sineInOut01((p - 0.704) / 0.060) * (1.0 - sineInOut01((p - 0.870) / 0.065));
      const portalEnv = sineInOut01((p - 0.885) / 0.075);

      tmpV1.x +=
        -1.65 * (1.0 - portraitT * 0.45) * impactEnv +
        (Math.sin(t * 0.42) * 0.18 + state.smoothMouseX * 0.70) * (1.0 - impactEnv * 0.55);
      tmpV1.y +=
        1.15 * impactEnv +
        (Math.cos(t * 0.34) * 0.12 - state.smoothMouseY * 0.38) * (1.0 - impactEnv * 0.55);

      tmpV2.lerp(DIAMOND_ANCHOR, Math.min(1.0, impactEnv * 0.96 + macroEnv * 0.92));

      baseGoalFov = 40.0 + impactEnv * 1.5 - macroEnv * 7.0 + portalEnv * 2.0;

      if (p < 0.714) {
        const s4 = clamp01((p - 0.578) / (0.708 - 0.578));
        const diveBlend = smoother01(s4);
        tmpV3.copy(droneWorldPos);
        tmpV5.copy(droneLookTarget);

        const arcX = Math.sin(s4 * Math.PI) * (2.4 * (1.0 - portraitT * 0.42));
        const arcY = -Math.sin(s4 * Math.PI) * 1.15;
        droneWorldPos.lerpVectors(tmpV3, DIAMOND_ANCHOR, diveBlend);
        droneWorldPos.x += arcX;
        droneWorldPos.y += arcY;

        droneLookTarget.lerpVectors(tmpV5, DIAMOND_ANCHOR, smoother01(s4 / 0.28));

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

    const keepDroneMounted = p < 0.76;

    const entryBrake = (1.0 - smoother01(p / 0.09)) * 0.35;
    const flybyBrake =
      activeShot === 'flyby'
        ? sineInOut01((p - 0.175) / 0.075) * (1.0 - sineInOut01((p - 0.355) / 0.065)) * 0.82
        : 0.0;
    const cinemaAirbrake = activeShot === 'impact' ? 0.0 : clamp01(Math.max(entryBrake, flybyBrake));
    const cinemaSnowWind = activeShot === 'impact' ? 0.0 : clamp01(0.42 + cinemaAirbrake * 0.58);

    return {
      activeShot,
      showFlyingDrone: keepDroneMounted,
      droneVisibleFactor: droneScaleTarget / 0.88,
      droneWorldPos,
      droneLookTarget,
      droneScaleTarget,
      airbrakeDeploy: cinemaAirbrake,
      snowWindIntensity: cinemaSnowWind,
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
    updatePaperPrologueFrame,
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
