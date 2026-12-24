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

// Unhurried, stately Pro IMAX 65mm Director Cut (28.0s — zero dizziness, pure awe):
// Catapult Silhouette -> Towering 4K Earth Wide -> Wing-Mounted Hard-Mount Re-Entry
// -> 135mm Telephoto Meteor Streak -> Low-G Snow-Shear Flare -> Everest Approach
export const ORBITAL_TAKEOFF_DURATION = 28.0;

// Opening Poetic IMAX Prologue (9.4s):
// Paper Airplane Gliding & Swaying in Everest Valley -> Himalayan Blizzard Updraft
// Soaring High into the Sky -> Seamless Storm-Whiteout Match-Cut to Data Center
export const PAPER_PROLOGUE_DURATION = 9.4;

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
 * Strictly-monotonic C1 Hermite descent speed profile calibrated to IMAX beats:
 *   • Clears Launch Bay 01 mouth (z=234) right at u≈0.175 -> Towering 4K Earth cut
 *   • Holds high over real 4K Satellite Himalayas during Wing-Mount & Meteor cuts
 *   • Smooth sustained-G shallow aerobraking flare into Everest alpine cruise
 */
const ORBITAL_DESCENT_KNOTS = [
  { m: 0.00, s: 0.000, d: 0.72 },
  { m: 0.12, s: 0.168, d: 1.05 },
  { m: 0.34, s: 0.340, d: 0.74 },
  { m: 0.55, s: 0.515, d: 0.84 },
  { m: 0.72, s: 0.680, d: 1.05 },
  { m: 0.88, s: 0.885, d: 0.86 },
  { m: 1.00, s: 1.000, d: 0.44 }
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
  // 2A. Orbital Launch Bay -> Everest North Face -> Diamond Heart -> Portals
  // --------------------------------------------------------------------------
  const DOCK_BASE = (
    SPACE_CONSTANTS && SPACE_CONSTANTS.DOCK_BASE
      ? SPACE_CONSTANTS.DOCK_BASE
      : new THREE.Vector3(0.0, 125.0, 250.0)
  ).clone();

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

  // Shallow orbital glide corridor from Launch Bay 01 (408km LEO) -> Everest North Corridor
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

  // Reusable Scratch Vectors (Zero Per-Frame GC Allocations)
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
  const tmpV4 = new THREE.Vector3();
  const tmpV5 = new THREE.Vector3();

  const orbitalDiveCamPos = new THREE.Vector3();
  const orbitalDiveLookPos = new THREE.Vector3();
  const diveTangent = new THREE.Vector3(0, -0.25, -1).normalize();
  const diveRight = new THREE.Vector3(1, 0, 0);
  const diveUp = new THREE.Vector3(0, 1, 0);
  const worldUp = new THREE.Vector3(0, 1, 0);

  // Scratch transform objects for zero-lag Wing-Mounted Hard-Mount camera lock
  const tmpAirframeObj = new THREE.Object3D();
  const targetDroneQuat = new THREE.Quaternion();
  const tmpLocalOff = new THREE.Vector3();
  const tmpLocalLook = new THREE.Vector3();

  // Scratch vectors for the Opening Paper Airplane & Blizzard Prologue
  const paperWorldPos = new THREE.Vector3();
  const paperLookPos = new THREE.Vector3();
  const paperCamPos = new THREE.Vector3();
  const paperCamLook = new THREE.Vector3();

  let smoothCamRoll = 0.0;
  let lastTakeoffBand = -1;

  // --------------------------------------------------------------------------
  // 2B. Portrait-Safe Idle Camera Distance inside Orbital Launch Bay 01
  // --------------------------------------------------------------------------
  function getIdleCamZ() {
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;
    return Math.min(DOCK_BASE.z + 7.15, DOCK_BASE.z + 5.8 + portraitT * 1.55);
  }

  // --------------------------------------------------------------------------
  // 2C. Hero Everest Flight Path Evaluator (Chase / Fly-By / FPV / Handoff)
  // --------------------------------------------------------------------------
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
    outLook.y -= 0.85;

    return { pos: outPos, look: outLook };
  }

  // --------------------------------------------------------------------------
  // 2C-PROLOGUE. Opening Paper Airplane Mountain Glide -> Blizzard Updraft
  //              -> Soaring Into The Sky -> Match-Cut to Orbital Data Center
  // --------------------------------------------------------------------------
  function evalPaperTrajectory(uVal, portraitT, outVec) {
    const uC = clamp01(uVal);
    const soarT = smoother01((uC - 0.50) / 0.45);
    const splineT = 0.04 + uC * 0.23;
    camSpline.getPointAt(splineT, tmpV1);

    // Gentle side-to-side alpine glide sway ("ลอยเอนไปเอนมา") fading into blizzard spiral
    const swayPhase = uC * Math.PI * 3.4;
    const calmSwayX = Math.sin(swayPhase) * (3.2 - portraitT * 0.95) * (1.0 - soarT * 0.62);
    const stormSpiralX = Math.sin(soarT * Math.PI * 2.1) * (3.2 + soarT * 2.4) * soarT;

    // Gentle thermal buoyancy in valley -> dramatic blizzard updraft soaring skyward
    const calmBobY = Math.sin(uC * Math.PI * 5.8) * 0.58 * (1.0 - soarT * 0.8);
    const stormClimbY = Math.pow(soarT, 1.52) * 44.0;

    outVec.set(
      tmpV1.x + calmSwayX + stormSpiralX,
      tmpV1.y + 1.55 + calmBobY + stormClimbY,
      tmpV1.z
    );
    return outVec;
  }

  function updatePaperPrologueFrame(uIn, t) {
    const u = clamp01(uIn);
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    const blizzardIn = smoother01((u - 0.44) / 0.18);
    const soarT = smoother01((u - 0.50) / 0.45);
    const stormWhiteout = smoother01((u - 0.85) / 0.12) * 0.96;

    // Evaluate paper airplane position & analytical tangent ahead
    evalPaperTrajectory(u, portraitT, paperWorldPos);
    const uAhead = Math.min(1.0, u + 0.018);
    evalPaperTrajectory(uAhead, portraitT, paperLookPos);

    // Compute natural aerodynamic banking roll from lateral curve + blizzard gust roll
    const latSlope = (paperLookPos.x - paperWorldPos.x) / Math.max(0.01, uAhead - u);
    const calmBank = Math.max(-0.52, Math.min(0.52, -latSlope * 0.036));
    const gustFlutterRoll =
      blizzardIn * (Math.sin(t * 9.5) * 0.14 + Math.cos(t * 14.2) * 0.08 + soarT * 0.42);
    const paperRoll = calmBank * (1.0 - soarT * 0.35) + gustFlutterRoll;

    // Extra aerodynamic nose-up angle-of-attack as blizzard updraft lifts plane skyward
    const paperPitch =
      0.04 + Math.sin(t * 2.4) * 0.03 * (1.0 - blizzardIn) + soarT * 0.30;

    // Camera choreography:
    //   • Beat 1 (u < 0.50): Serene 3/4 tracking shot gliding alongside the paper plane in Everest canyon
    //   • Beat 2 (u >= 0.50): Camera drops slightly beneath the updraft and tilts skyward watching it soar!
    const sideSweep = Math.cos(u * Math.PI * 2.2) * (1.85 - portraitT * 0.55) * (1.0 - soarT * 0.7);
    const trailBack = 4.6 + portraitT * 1.45 + soarT * 5.8;
    const camElevOffset = (0.72 - soarT * 5.8) + Math.sin(t * 0.9) * 0.12;

    paperCamPos.set(
      paperWorldPos.x * (0.68 - soarT * 0.30) + sideSweep + state.smoothMouseX * 0.55,
      Math.max(19.2, paperWorldPos.y + camElevOffset - state.smoothMouseY * 0.28),
      paperWorldPos.z + trailBack
    );

    // Keep gaze locked on the paper airplane while leading gently into the Himalayan peaks / storm zenith
    paperCamLook.set(
      paperWorldPos.x * 0.88 + (paperLookPos.x - paperWorldPos.x) * 1.2,
      paperWorldPos.y + 0.12 + soarT * 1.35,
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

  // --------------------------------------------------------------------------
  // 2D. Phase A1 — Space Data Center Launch Bay Idle Camera & Takeoff Snapshot
  // --------------------------------------------------------------------------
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
    dummyLookObj.position.copy(currentCamPos);
    dummyLookObj.lookAt(currentLookPos);
    camera.quaternion.copy(dummyLookObj.quaternion);

    const idleFov = getResponsiveFov(40.0);
    if (Math.abs(camera.fov - idleFov) > 0.02) {
      camera.fov = idleFov;
      camera.updateProjectionMatrix();
    }

    return {
      dronePos: droneWorldPos,
      droneRotX: 0.03 + Math.sin(t * 1.1) * 0.008,
      droneRotY: 0.12 + Math.sin(t * 0.65) * 0.028,
      droneRotZ: Math.sin(t * 0.82) * 0.014,
      inSpace: true
    };
  }

  function captureTakeoffStart(curDronePos) {
    if (curDronePos) {
      takeoffStartDronePos.copy(curDronePos);
    } else {
      takeoffStartDronePos.copy(IDLE_DRONE_BASE);
    }
    takeoffStartCamPos.copy(camera.position);
    takeoffStartLookPos.copy(currentLookPos);
    lastTakeoffBand = -1;
    smoothCamRoll = 0.0;
  }

  // --------------------------------------------------------------------------
  // 2E. Phase A2 — Pro IMAX 65mm Director Cut (Interstellar × Top Gun: Maverick)
  //     Rock-steady, zero camera shake, zero dizzy orbiting, ≤ 2.9G low-G flare!
  //     Timeline u ∈ [0.0 -> 1.0] (28.0s across 6 distinct cinematic beats):
  //       • 0.000–0.175 [Shot 1]: Catapult Release Silhouette vs 4K Earth limb
  //       • 0.175–0.380 [Shot 2]: Towering 4K Earth Wide & NASA +36° AoA pitch
  //       • 0.380–0.580 [Shot 3]: Wing-Mounted Hard-Mount Re-Entry Cam (outer
  //                               starboard arm gliding outside the 3-layer
  //                               violet/amber ionized plasma bow-shock!)
  //       • 0.580–0.740 [Shot 4]: 135mm Telephoto Meteor Streak (36u fire wake)
  //       • 0.740–0.890 [Shot 5]: Low-G Snow-Shear Aerobraking Flare & Mach Cone
  //       • 0.890–1.000 [Shot 6]: Tangential Everest Golden Alpenglow Handoff
  // --------------------------------------------------------------------------
  function updateTakeoffFrame(uIn, t) {
    const u = clamp01(uIn);
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    // Exact Everest Phase B start targets for zero-hitch tangential handoff at u = 1.0
    const endCamPos = camSpline.getPointAt(0.0, tmpV2);
    const endLookPos = lookSpline.getPointAt(0.0, tmpV3);
    evalHeroDronePose(0.0, t, droneAnchorTarget, tmpV4);

    // 1. Synchronized Aerospace Mechanical, Low-G Aerobraking & Thermal Envelopes
    const clampRetract = smoother01(u / 0.080);
    const skidsRetract = 1.0;
    const turnEase = smoother01((u - 0.020) / 0.095);

    const plungeProgress = smoother01((u - 0.14) / 0.56);

    // Rear (-Z) 2D Stealth Plasma Thrusters:
    //   Fire cleanly during catapult exit & orbital de-orbit burn (u: 0.065 -> 0.24),
    //   then shut down completely BEFORE atmospheric plasma ignition (u >= 0.25) so
    //   blue thruster beams never fork awkwardly against the +36° orange re-entry wake!
    const deorbitBurn = smoother01((u - 0.065) / 0.050) * (1.0 - smoother01((u - 0.205) / 0.045));
    const idleStab = 0.14 * (1.0 - smoother01((u - 0.230) / 0.035));
    const jetPower = clamp01(Math.max(deorbitBurn * 0.92, idleStab));

    // Variable-Sweep Stealth Wings unfold early prior to Low-G Flare (u: 0.74 -> 0.87)
    const propBlend = smoother01((u - 0.74) / 0.13);
    const rpm = smoother01((u - 0.75) / 0.12);

    // Active Stealth Airbrakes + Split V-Tail Decelerons deploy on cue for Shot 5
    const brakeOpen = smoother01((u - 0.71) / 0.10);
    const brakeEaseOff = smoother01((u - 0.91) / 0.09);
    const airbrakeDeploy = clamp01(brakeOpen * (1.0 - brakeEaseOff * 0.65));

    // Blowing alpine wind & snow-mist rushing across unfolded wings & airbrakes
    const snowWindIntensity = clamp01(
      smoother01((u - 0.73) / 0.10) * (0.72 + airbrakeDeploy * 0.28)
    );

    // Physically realistic sustained G-load telemetry (1.0G -> 2.8G max flare)
    const flareBell = sineInOut01((u - 0.69) / 0.12) * (1.0 - sineInOut01((u - 0.85) / 0.12));
    const aeroLoadG = 1.0 + flareBell * 1.82;

    // Authentic NASA Aerodynamic Pitch Attitude:
    //   • Ramps smoothly into +36° nose-up High-AoA during Shot 2
    //   • Holds rock-steady through Shot 3 (Wing Hard-Mount) & Shot 4 (Telephoto Meteor)
    //   • Relaxes cleanly into gentle +13.5° lifting-body flare in Shot 5
    const nasaAoAIn = smoother01((u - 0.18) / 0.14);
    const nasaAoAOut = smoother01((u - 0.62) / 0.14);
    const nasaHighAoA = nasaAoAIn * (1.0 - nasaAoAOut);
    const gentleFlareAoA = flareBell * 0.24;

    // Thermal Heating Envelope peaking squarely across Shot 3 (Hard-Mount) & Shot 4 (Meteor)
    const heatIgnite = smoother01((u - 0.25) / 0.15);
    const heatCool = 1.0 - smoother01((u - 0.69) / 0.10);
    const reentryHeat = clamp01(heatIgnite * heatCool);

    // Grand 36-unit volumetric fire wake + 96 ablation streaks peak in Shot 3 & Shot 4
    const meteorTail = clamp01(
      smoother01((u - 0.34) / 0.14) * (1.0 - smoother01((u - 0.71) / 0.08))
    );

    // Double Supersonic Mach Shock Cones + Prandtl-Glauert Vapor Burst right at Shot 5 cut!
    const sonicShock = clamp01(
      sineInOut01((u - 0.725) / 0.050) * (1.0 - sineInOut01((u - 0.840) / 0.060))
    );

    const reentryBackdrop = clamp01(
      sineInOut01((u - 0.36) / 0.12) * (1.0 - sineInOut01((u - 0.68) / 0.12)) * 0.28
    );

    // Realistic Plasma Shield Temperature Readout (0°C -> 1,800°C -> icy alpine air)
    let plasmaTempC = 0;
    if (u >= 0.25 && u <= 0.80) {
      const rampUp = smoother01((u - 0.25) / 0.18);
      const coolDown = 1.0 - smoother01((u - 0.68) / 0.12);
      plasmaTempC = Math.round(1800 * rampUp * Math.max(0.0, coolDown));
    }

    const cloudBreach =
      sineInOut01((u - 0.81) / 0.060) * (1.0 - sineInOut01((u - 0.925) / 0.060));
    const cutMistPulse = Math.exp(-Math.pow((u - 0.895) / 0.022, 2.0));

    // Keep monumental 4K Real Satellite Earth crisp through Shot 2, Shot 3 & early Shot 4!
    const spaceFade = 1.0 - smoother01((u - 0.67) / 0.09);
    const everestReveal = smoother01((u - 0.66) / 0.15);

    // 2. Valkyrie Trajectory: Continuous Shallow Low-G Glide & Flare (ZERO abrupt pull-up)
    const moveProgress = clamp01((u - 0.065) / 0.935);
    const clampedS = mapOrbitalDescentS(moveProgress);

    let useTangentAlign = false;
    let divePitchOffset = 0.0;

    const evalShallowLowGPos = (sVal, outVec) => {
      orbitalDroneSpline.getPointAt(sVal, outVec);
      const startY = DOCK_BASE.y + 0.34;
      const targetY = droneAnchorTarget.y;
      const shallowRem = Math.pow(Math.max(0.0, 1.0 - sVal), 1.85);
      const asymptoticY = targetY + (startY - targetY) * shallowRem;
      const flattenBlend = smoother01((sVal - 0.16) / 0.34);
      outVec.y = outVec.y * (1.0 - flattenBlend) + asymptoticY * flattenBlend;
      return outVec;
    };

    if (u < 0.065) {
      const hoverLift = smoother01(u / 0.065) * 0.34;
      droneWorldPos.set(
        takeoffStartDronePos.x,
        takeoffStartDronePos.y + hoverLift,
        takeoffStartDronePos.z
      );
      droneLookTarget.set(DOCK_BASE.x, DOCK_BASE.y - 0.5, DOCK_BASE.z - 32.0);
      useTangentAlign = false;
    } else {
      useTangentAlign = true;
      evalShallowLowGPos(clampedS, droneWorldPos);
      const lookS = Math.min(1.0, clampedS + 0.024);
      evalShallowLowGPos(lookS, droneLookTarget);

      divePitchOffset = -0.63 * nasaHighAoA - gentleFlareAoA;

      const handoffBlend = smoother01((u - 0.895) / 0.105);
      if (handoffBlend > 0.0001) {
        droneWorldPos.lerp(droneAnchorTarget, handoffBlend);
        droneLookTarget.lerp(tmpV4, handoffBlend);
        divePitchOffset = divePitchOffset * (1.0 - handoffBlend) + 0.06 * handoffBlend;
      }
    }

    // Compute exact flight-path tangent & local orthonormal basis
    evalShallowLowGPos(Math.max(0.0, clampedS - 0.008), tmpV1);
    evalShallowLowGPos(Math.min(1.0, clampedS + 0.008), tmpV5);
    diveTangent.subVectors(tmpV5, tmpV1);
    if (diveTangent.lengthSq() < 0.0001) {
      diveTangent.set(0, -0.25, -1).normalize();
    } else {
      diveTangent.normalize();
    }

    diveRight.crossVectors(diveTangent, worldUp);
    if (diveRight.lengthSq() < 0.0001) {
      diveRight.set(1, 0, 0);
    } else {
      diveRight.normalize();
    }
    diveUp.crossVectors(diveRight, diveTangent).normalize();

    // Compute target airframe quaternion (exact match to droneAero.js) for rigid Hard-Mount Cam
    tmpAirframeObj.position.copy(droneWorldPos);
    tmpAirframeObj.lookAt(droneLookTarget);
    if (useTangentAlign) {
      tmpAirframeObj.rotateX(divePitchOffset);
    }
    targetDroneQuat.copy(tmpAirframeObj.quaternion);

    // 3. Pro IMAX 65mm 6-Beat Director Cut Framing (ZERO Shake, ZERO Dizziness!)
    let desiredFov = 40.0;
    let desiredCamRoll = 0.0;
    let band = 0;

    if (u < 0.175) {
      // SHOT 1: CATAPULT RELEASE SILHOUETTE (Launch Bay 01 -> 4K Earth Limb)
      band = 0;
      const bayK = smoother01(u / 0.175);
      // Camera holds steadily back behind catapult rails framing Valkyrie blasting out into Earthlight
      const trailBack = 5.8 + bayK * 6.4 + portraitT * 1.6;
      orbitalDiveCamPos.set(
        takeoffStartCamPos.x * (1.0 - bayK * 0.5) + droneWorldPos.x * (bayK * 0.5),
        Math.max(DOCK_BASE.y - 0.55, Math.min(DOCK_BASE.y + 0.62, DOCK_BASE.y + 0.04 + bayK * 0.24)),
        Math.max(DOCK_BASE.z - 2.0, droneWorldPos.z + trailBack)
      );
      orbitalDiveLookPos.set(
        droneWorldPos.x,
        DOCK_BASE.y - 0.85 - bayK * 1.1,
        droneWorldPos.z - 24.0
      );
      desiredFov = 40.0 - bayK * 2.0;
    } else if (u < 0.380) {
      // SHOT 2: TOWERING 4K EARTH WIDE (Interstellar Monumental Orbital Scale)
      band = 1;
      const p2 = smoother01((u - 0.175) / 0.205);
      const wideBack = 16.5 - p2 * 4.8 + portraitT * 3.8;
      const wideLeft = -(10.2 - p2 * 2.6 + portraitT * 2.2);
      const wideUp = 5.4 - p2 * 1.4;

      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, -wideBack)
        .addScaledVector(diveRight, wideLeft)
        .addScaledVector(diveUp, wideUp);

      // Lead slightly ahead and down so the immense curving 4K Satellite Earth dominates frame
      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, 7.5 - p2 * 3.5)
        .addScaledVector(diveUp, -1.6 + p2 * 0.8);

      desiredFov = 35.0 - p2 * 3.0;
    } else if (u < 0.580) {
      // SHOT 3: WING-MOUNTED HARD-MOUNT RE-ENTRY CAM (Interstellar × Top Gun: Maverick!)
      // Rigidly bolted outside Valkyrie's starboard wing/chine just clear of the 2.85u outer
      // violet plasma veil — zero lag, subtle 2.6° Dutch roll, pure adrenaline!
      band = 2;
      const p3 = sineInOut01((u - 0.380) / 0.200);

      // Subtle slow creep outward along the rigid arm so the plasma shock widens majestically
      const armX = 3.22 + p3 * 0.34 + portraitT * 1.15;
      const armY = 0.86 + p3 * 0.16 + portraitT * 0.32;
      const armZ = -2.18 - p3 * 0.36 - portraitT * 0.88;

      tmpLocalOff.set(armX, armY, armZ).applyQuaternion(targetDroneQuat);
      orbitalDiveCamPos.copy(droneWorldPos).add(tmpLocalOff);

      // Glances forward across dorsal spine, right wing leading edge, glowing RCC nose & 4K Earth
      tmpLocalLook.set(-0.28, -0.10, 2.38).applyQuaternion(targetDroneQuat);
      orbitalDiveLookPos.copy(droneWorldPos).add(tmpLocalLook);

      desiredFov = 46.0 - p3 * 3.0;
      desiredCamRoll = 0.045; // Subtle 2.6° IMAX Dutch tilt for cinematic dynamism (zero shake!)
    } else if (u < 0.740) {
      // SHOT 4: 135MM TELEPHOTO METEOR STREAK (Apollo 13 / Starship Long-Lens Compression)
      // Ahead, slightly below & wide-port looking back up across the full 36-unit blazing wake!
      band = 3;
      const p4 = smoother01((u - 0.580) / 0.160);

      const teleFwd = 26.0 - p4 * 11.5 + portraitT * 4.5;
      const teleSide = -(18.5 - p4 * 5.8 + portraitT * 2.5);
      const teleElev = -2.8 + p4 * 3.6;

      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, teleFwd)
        .addScaledVector(diveRight, teleSide)
        .addScaledVector(diveUp, teleElev);

      // Rule-of-thirds aft lead frames Valkyrie + massive trailing fire tail & sparks cleanly
      const tailLead = portraitT > 0.3 ? 2.4 : 4.2;
      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, -tailLead);

      desiredFov = 24.0 + p4 * 3.0;
    } else if (u < 0.890) {
      // SHOT 5: LOW-G SNOW-SHEAR AEROBRAKING FLARE & DOUBLE MACH CONE
      band = 4;
      const p5 = smoother01((u - 0.740) / 0.150);

      const fwdAhead = 14.8 - p5 * 10.4 + portraitT * 3.6;
      const sideWide = 10.8 - p5 * 3.4 + portraitT * 2.0;
      const elevFlare = 1.2 + p5 * 2.5;

      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, fwdAhead)
        .addScaledVector(diveRight, sideWide)
        .addScaledVector(diveUp, elevFlare);

      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, -1.2 * (1.0 - p5 * 0.65));

      desiredFov = 33.0 + p5 * 5.0;
    } else {
      // SHOT 6: TANGENTIAL EVEREST GOLDEN ALPENGLOW APPROACH (Zero-Hitch Handoff)
      band = 5;
      const emK = smoother01((u - 0.890) / 0.110);
      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, -(7.2 + portraitT * 1.8))
        .addScaledVector(diveUp, 1.95);
      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, 16.0);

      orbitalDiveCamPos.lerp(endCamPos, emK);
      orbitalDiveLookPos.lerp(endLookPos, emK);
      desiredFov = 41.0 - emK * 1.0;
    }

    const isBandCut = lastTakeoffBand !== -1 && lastTakeoffBand !== band;
    const isHardMount = band === 2;
    lastTakeoffBand = band;

    if (isBandCut || isHardMount) {
      // Rigid steel-arm lock on Shot 3 (Wing Hard-Mount) and razor-clean instant editorial cuts!
      currentCamPos.copy(orbitalDiveCamPos);
      currentLookPos.copy(orbitalDiveLookPos);
      smoothCamRoll = desiredCamRoll;
    } else {
      currentCamPos.lerp(orbitalDiveCamPos, 0.16);
      currentLookPos.lerp(orbitalDiveLookPos, 0.18);
      smoothCamRoll += (desiredCamRoll - smoothCamRoll) * 0.14;
    }

    camera.position.copy(currentCamPos);
    dummyLookObj.position.copy(currentCamPos);
    dummyLookObj.lookAt(currentLookPos);
    if (Math.abs(smoothCamRoll) > 0.0005) {
      dummyLookObj.rotateZ(smoothCamRoll);
    }
    camera.quaternion.copy(dummyLookObj.quaternion);

    const targetFov = getResponsiveFov(desiredFov);
    if (isBandCut || isHardMount) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    } else if (Math.abs(camera.fov - targetFov) > 0.02) {
      camera.fov += (targetFov - camera.fov) * 0.10;
      camera.updateProjectionMatrix();
    }

    let takeoffStage = 'dock_release';
    if (u >= 0.890) takeoffStage = 'everest_entry';
    else if (u >= 0.740) takeoffStage = 'aerobrake_flare';
    else if (u >= 0.580) takeoffStage = 'telephoto_meteor';
    else if (u >= 0.380) takeoffStage = 'wing_hardmount';
    else if (u >= 0.175) takeoffStage = 'orbital_wide';

    const mistOpacity = Math.min(0.24, cutMistPulse * 0.22);

    return {
      dronePos: droneWorldPos,
      droneAnchorTarget,
      droneLookTarget,
      velDir: diveTangent,
      moveEase: clampedS,
      turnEase,
      yawRad: 0.12 + turnEase * (Math.PI - 0.12),
      pitchRad: 0.03 * (1.0 - turnEase),
      rollRad: 0.0,
      alignK: 0.0,
      useTangentAlign,
      divePitchOffset,
      aoaDegrees: Math.round(nasaHighAoA * 36.0 + gentleFlareAoA * 57.3),
      aeroLoadG,
      airbrakeDeploy,
      snowWindIntensity,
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

    // Realistic atmospheric airbraking & alpine snow-mist wash over Everest ridges:
    //   • Residual approach airbraking eases off on entry (p: 0.00 -> 0.09)
    //   • Aerodynamic deceleration braking during scenic Fly-By showcase (p: 0.18 -> 0.40)
    //     matching the exact hero angle where snow mist & wind rush across the airbrakes!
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
