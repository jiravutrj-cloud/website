/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/engine/cameraDirector.js (Module 5 of 10 — Cinema Camera Director)
 * Build   : BUILD 14:40 (100% Complete — Zero-Spin Orbital Horizon Glide Cut)
 * Purpose : Orchestrates every IMAX 65mm camera trajectory with zero jarring
 *           hard cuts:
 *             • Poetic 1989 Paper Airplane Prologue with silky, graceful
 *               blizzard-updraft climb (eliminates rapid twitch/roll jitter)
 *             • 32.0s Orbital Launch Bay 01 Showcase (9.5s full bay choreography):
 *                 1. Grounded Front Parked Reveal (0.0s–4.0s): VALKYRIE X1
 *                    parked solidly on Launch Bay 01 deck facing directly at
 *                    the camera (+Z) with 4K Earth gleaming behind airlock
 *                 2. Hydraulic Unclamp & Vertical Hover Lift-Off (4.0s–6.4s):
 *                    Docking gantry arms retract as VALKYRIE X1 rises smoothly
 *                    +1.38m straight off the magnetic launch deck
 *                 3. Stately 180° Mid-Air Turnaround (6.4s–9.5s): Smooth pivot
 *                    to face 4K Earth airlock while twin 3D blue plasma plumes
 *                    ignite and camera sweeps into rear-3/4 launch framing
 *                 4. Twin-Nozzle Catapult Blast into Low Earth Orbit
 *                 5. Majestic ~5.9s Orbital Horizon Glide & Low-to-High
 *                    Panoramic Fly-Past over 4K Earth (ZERO 360° barrel roll!)
 *                 6. Sweeping 3/4 Volumetric Real-Fire Tracking (zero wing cut)
 *                 7. Seamless Cloud-Deck Breach & Safe-Distance Everest Handoff
 *             • Monotonically-forward C2-continuous 4-shot Everest Auto-Director
 *               (Chase -> Fly-By -> Optical FPV -> Aurora Impact -> Living
 *               Macro Diamond Orbit -> 05 Spatial Portals)
 * ============================================================================
 */

import * as THREE from 'three/webgpu';

// Exact orbital launch bay anchor (matches spaceDataCenter.js SPACE_CONSTANTS.DOCK_BASE)
const LAUNCH_BAY_DOCK_BASE = new THREE.Vector3(0.0, 125.0, 250.0);

// Grounded parked offset on the Launch Bay 01 magnetic catapult deck
const PARKED_OFFSET_Y = -0.84;
const PARKED_OFFSET_Z = 0.40;

// Unhurried, stately Pro IMAX 65mm Director Cut (32.0s total — 4.0s full parked reveal!)
export const ORBITAL_TAKEOFF_DURATION = 32.0;

// Opening Poetic IMAX Prologue (11.2s)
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
  { p: 0.87, u: 0.858, m: 0.66 },
  { p: 1.00, u: 1.000, m: 1.24 }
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

// Smooth orbital descent pacing knots for post-turnaround Launch & Re-Entry spline
const ORBITAL_DESCENT_KNOTS = [
  { m: 0.00, s: 0.000, d: 0.34 },
  { m: 0.12, s: 0.108, d: 1.08 },
  { m: 0.34, s: 0.318, d: 0.90 },
  { m: 0.62, s: 0.588, d: 0.96 },
  { m: 0.85, s: 0.856, d: 0.90 },
  { m: 1.00, s: 1.000, d: 0.48 }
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

  // Orbital Launch Bay 01 -> Low Earth Orbit -> Hypersonic Re-Entry -> Exact Everest Entry
  const orbitalDroneSpline = new THREE.CatmullRomCurve3([
    new THREE.Vector3(DOCK_BASE.x,       DOCK_BASE.y + 0.42, DOCK_BASE.z),
    new THREE.Vector3(DOCK_BASE.x,       DOCK_BASE.y + 0.24, DOCK_BASE.z - 16.0),
    new THREE.Vector3(DOCK_BASE.x + 0.4, DOCK_BASE.y - 6.5,  DOCK_BASE.z - 42.0),
    new THREE.Vector3(DOCK_BASE.x + 0.9, DOCK_BASE.y - 26.0, DOCK_BASE.z - 76.0),
    new THREE.Vector3(DOCK_BASE.x + 1.1, DOCK_BASE.y - 56.0, DOCK_BASE.z - 110.0),
    new THREE.Vector3(1.14,              37.5,               112.0),
    new THREE.Vector3(1.02,              19.3,                81.2)
  ]);

  const DIAMOND_ANCHOR = new THREE.Vector3(0.0, 14.2, -148.0);
  const IDLE_DRONE_BASE = new THREE.Vector3(
    DOCK_BASE.x,
    DOCK_BASE.y + PARKED_OFFSET_Y,
    DOCK_BASE.z + PARKED_OFFSET_Z
  );

  // Pre-allocated scratch vectors (zero per-frame GC allocations)
  const currentCamPos = new THREE.Vector3();
  const currentLookPos = new THREE.Vector3(DOCK_BASE.x, DOCK_BASE.y - 0.55, DOCK_BASE.z);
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
  const diveTangent = new THREE.Vector3(0, 0, -1);
  const diveRight = new THREE.Vector3(1, 0, 0);
  const diveUp = new THREE.Vector3(0, 1, 0);
  const worldUp = new THREE.Vector3(0, 1, 0);
  const smoothRelOffset = new THREE.Vector3(0.95, 0.44, 5.25);
  const targetRelOffset = new THREE.Vector3(0.95, 0.44, 5.25);
  const smoothLookBias = new THREE.Vector3(0, 0.10, -0.30);
  const targetLookBias = new THREE.Vector3(0, 0.10, -0.30);

  const paperWorldPos = new THREE.Vector3();
  const paperLookPos = new THREE.Vector3();
  const paperCamPos = new THREE.Vector3();
  const paperCamLook = new THREE.Vector3();

  let smoothCamRoll = 0.0;
  let smoothPaperRoll = 0.0;
  let smoothPaperPitch = 0.04;

  function getIdleCamZ() {
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;
    return Math.min(DOCK_BASE.z + 7.15, DOCK_BASE.z + 5.65 + portraitT * 1.45);
  }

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

  function evalPaperTrajectory(uVal, portraitT, outVec, extraSec = 0.0) {
    const uC = clamp01(uVal);
    const soarT = smoother01((uC - 0.52) / 0.44);
    const splineT = Math.min(0.32, 0.04 + uC * 0.22 + extraSec * 0.011);
    camSpline.getPointAt(splineT, tmpV1);

    const swayPhase = uC * Math.PI * 2.8 + extraSec * 0.48;
    const calmSwayX = Math.sin(swayPhase) * (2.65 - portraitT * 0.85) * (1.0 - soarT * 0.65);
    const stormSpiralX =
      Math.sin(soarT * Math.PI * 1.45 + extraSec * 0.55) * (2.15 + soarT * 1.55) * soarT;

    const calmBobY = Math.sin(uC * Math.PI * 4.2 + extraSec * 1.1) * 0.46 * (1.0 - soarT * 0.78);
    const stormClimbY = Math.pow(soarT, 1.58) * 38.0 + extraSec * 4.2;

    outVec.set(
      tmpV1.x + calmSwayX + stormSpiralX,
      tmpV1.y + 1.65 + calmBobY + stormClimbY,
      tmpV1.z
    );
    return outVec;
  }

  function updatePaperPrologueFrame(uIn, t, extraSec = 0.0) {
    const u = clamp01(uIn);
    const extra = Math.max(0.0, Number(extraSec) || 0.0);
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    const blizzardIn = smoother01((u - 0.46) / 0.22);
    const soarT = smoother01((u - 0.52) / 0.44);
    const stormWhiteout = smoother01((u - 0.80) / 0.20) * 0.30;

    evalPaperTrajectory(u, portraitT, paperWorldPos, extra);
    const uAhead = Math.min(1.0, u + 0.020);
    const extraAhead = u >= 0.985 ? extra + 0.24 : extra;
    evalPaperTrajectory(uAhead, portraitT, paperLookPos, extraAhead);

    const latSlope =
      (paperLookPos.x - paperWorldPos.x) /
      Math.max(0.012, uAhead - u + (extraAhead - extra) * 0.08);
    const calmBank = Math.max(-0.34, Math.min(0.34, -latSlope * 0.026));
    const gustWaveRoll =
      blizzardIn * (Math.sin(t * 4.1) * 0.055 + Math.cos(t * 6.4) * 0.030 + soarT * 0.16);
    const targetPaperRoll = calmBank * (1.0 - soarT * 0.40) + gustWaveRoll;
    const targetPaperPitch =
      0.045 + Math.sin(t * 1.9) * 0.022 * (1.0 - blizzardIn * 0.6) + soarT * 0.22;

    if (u <= 0.004) {
      smoothPaperRoll = targetPaperRoll;
      smoothPaperPitch = targetPaperPitch;
    } else {
      smoothPaperRoll += (targetPaperRoll - smoothPaperRoll) * 0.10;
      smoothPaperPitch += (targetPaperPitch - smoothPaperPitch) * 0.10;
    }

    const sideSweep =
      Math.cos(u * Math.PI * 1.9 + extra * 0.36) *
      (1.65 - portraitT * 0.48) *
      (1.0 - soarT * 0.68);
    const trailBack = 4.65 + portraitT * 1.45 + soarT * 5.2 + extra * 0.55;
    const camElevOffset = 0.78 - soarT * 5.1 - extra * 0.45 + Math.sin(t * 0.8) * 0.10;

    paperCamPos.set(
      paperWorldPos.x * (0.72 - soarT * 0.26) + sideSweep + state.smoothMouseX * 0.50,
      Math.max(19.5, paperWorldPos.y + camElevOffset - state.smoothMouseY * 0.25),
      paperWorldPos.z + trailBack
    );

    paperCamLook.set(
      paperWorldPos.x * 0.90 + (paperLookPos.x - paperWorldPos.x) * 1.15,
      paperWorldPos.y + 0.14 + soarT * 1.25 + extra * 0.30,
      paperWorldPos.z - 1.5 * (1.0 - soarT * 0.55)
    );

    if (u <= 0.004) {
      currentCamPos.copy(paperCamPos);
      currentLookPos.copy(paperCamLook);
      smoothCamRoll = 0.0;
    } else {
      currentCamPos.lerp(paperCamPos, 0.11);
      currentLookPos.lerp(paperCamLook, 0.15);
      smoothCamRoll += (-smoothPaperRoll * 0.045 - smoothCamRoll) * 0.08;
    }

    camera.position.copy(currentCamPos);
    dummyLookObj.position.copy(currentCamPos);
    dummyLookObj.lookAt(currentLookPos);
    if (Math.abs(smoothCamRoll) > 0.0005) {
      dummyLookObj.rotateZ(smoothCamRoll);
    }
    camera.quaternion.copy(dummyLookObj.quaternion);

    const targetFov = getResponsiveFov(38.0 + soarT * 7.0);
    if (Math.abs(camera.fov - targetFov) > 0.02) {
      camera.fov += (targetFov - camera.fov) * 0.09;
      camera.updateProjectionMatrix();
    }

    return {
      paperPos: paperWorldPos,
      paperLook: paperLookPos,
      paperRoll: smoothPaperRoll,
      paperPitch: smoothPaperPitch,
      blizzardIntensity: blizzardIn,
      soarProgress: soarT,
      stormWhiteout,
      camPos: currentCamPos
    };
  }

  function updateIdleFrame(t) {
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;
    const idleCamZ = getIdleCamZ();

    droneWorldPos.set(
      IDLE_DRONE_BASE.x,
      IDLE_DRONE_BASE.y,
      IDLE_DRONE_BASE.z
    );

    const camGoalX =
      DOCK_BASE.x +
      Math.sin(t * 0.34) * 0.24 +
      state.smoothMouseX * (0.58 - portraitT * 0.24);
    const camGoalY =
      IDLE_DRONE_BASE.y +
      0.46 +
      Math.cos(t * 0.28) * 0.05 -
      state.smoothMouseY * 0.24;

    currentCamPos.set(camGoalX, camGoalY, idleCamZ);
    currentLookPos.set(
      DOCK_BASE.x + state.smoothMouseX * 0.14,
      IDLE_DRONE_BASE.y + 0.12 - state.smoothMouseY * 0.08,
      DOCK_BASE.z - 2.0
    );

    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookPos);

    const targetFov = getResponsiveFov(38.0);
    if (Math.abs(camera.fov - targetFov) > 0.02) {
      camera.fov += (targetFov - camera.fov) * 0.12;
      camera.updateProjectionMatrix();
    }

    return {
      dronePos: droneWorldPos,
      droneRotX: 0.02,
      droneRotY: 0.0,
      droneRotZ: 0.0,
      inSpace: true
    };
  }

  /**
   * Locks initial Launch Bay coordinates directly in front of the parked
   * VALKYRIE X1 (+Z nose & glowing cyan AI visor facing straight at camera,
   * with the ORGAN CLOUD 2.0 Data Center banner & 4K Earth framed behind).
   */
  function captureTakeoffStart(curDronePos, fromPrologueCut = false) {
    if (curDronePos) {
      takeoffStartDronePos.copy(curDronePos);
    } else {
      takeoffStartDronePos.set(
        DOCK_BASE.x,
        DOCK_BASE.y + PARKED_OFFSET_Y,
        DOCK_BASE.z + PARKED_OFFSET_Z
      );
    }

    if (fromPrologueCut) {
      const asp = getViewportAspect();
      const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;
      currentCamPos.set(
        takeoffStartDronePos.x + 0.95,
        takeoffStartDronePos.y + 0.46,
        takeoffStartDronePos.z + 5.25 + portraitT * 1.45
      );
      currentLookPos.set(
        takeoffStartDronePos.x,
        takeoffStartDronePos.y + 0.14,
        takeoffStartDronePos.z - 0.35
      );
    }

    takeoffStartCamPos.copy(currentCamPos);
    takeoffStartLookPos.copy(currentLookPos);
    smoothRelOffset.subVectors(takeoffStartCamPos, takeoffStartDronePos);
    smoothLookBias.subVectors(takeoffStartLookPos, takeoffStartDronePos);
    smoothCamRoll = 0.0;
  }

  /**
   * Drives the 32.0-second Pro IMAX 65mm Orbital Launch & Re-Entry Sequence:
   *   1. front_parked     (0.000–0.125 | 4.0s): VALKYRIE X1 parked solidly on
   *                                             the Data Center Launch Bay deck
   *                                             facing directly at the camera (+Z)
   *   2. hover_liftoff    (0.125–0.200 | 2.4s): Hydraulic clamps open -> smooth
   *                                             +1.38m vertical hover lift-off
   *   3. turnaround_180   (0.200–0.295 | 3.0s): Stately 180° mid-air pivot to
   *                                             face 4K Earth + twin plasma ignition
   *   4. catapult_launch  (0.295–0.380 | 2.7s): Full afterburner blast into LEO
   *   5. orbital_wide     (0.380–0.565 | 5.9s): Orbital Horizon Glide & Low-to-High
   *                                             Panoramic Fly-Past (ZERO 360° spin!)
   *   6. volumetric_fire  (0.565–0.775 | 6.7s): Sweeping 3/4 Volumetric Real Fire
   *   7. aerobrake_flare  (0.775–0.905 | 4.2s): Sonic Boom + Cloud-Deck Breach
   *   8. everest_entry    (0.905–1.000 | 3.0s): Safe-Distance Everest Handoff
   */
  function updateTakeoffFrame(uIn, t, dtIn = 0.016) {
    const u = clamp01(uIn);
    const dt = Math.min(0.05, Math.max(0.004, Number(dtIn) || 0.016));
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    const LAUNCH_START_U = 0.295;
    const isInBayManeuver = u < LAUNCH_START_U;

    const liftT = smoother01((u - 0.125) / 0.075);
    const turnT = smoother01((u - 0.200) / 0.095);
    const settleToRailT = smoother01((u - 0.235) / 0.060);

    let useTangentAlign = false;
    let pitchRad = 0.0;
    let yawRad = 0.0;
    let rollRad = 0.0;
    let divePitchOffset = 0.0;

    if (isInBayManeuver) {
      // Beat 1 (u <= 0.125): Parked rock-steady on Launch Bay deck (ZERO premature bob!)
      // Beat 2 (u 0.125->0.200): Smooth +1.38m vertical hover lift-off
      // Beat 3 (u 0.200->0.295): 180° mid-air turnaround settling onto rail (y = +0.42, z = 0)
      const hoverBreath = Math.sin(t * 2.6) * 0.026 * liftT * (1.0 - settleToRailT * 0.85);
      const liftY = PARKED_OFFSET_Y + liftT * 1.38 - settleToRailT * 0.12 + hoverBreath;
      const curZ = PARKED_OFFSET_Z * (1.0 - settleToRailT) + Math.sin(turnT * Math.PI) * 0.18;

      droneWorldPos.set(
        DOCK_BASE.x + Math.sin(turnT * Math.PI) * 0.10,
        DOCK_BASE.y + liftY,
        DOCK_BASE.z + curZ
      );

      // Nose faces camera directly (yaw = 0.0) throughout parked showcase & vertical rise,
      // then executes a crisp, stately 180° turnaround (0 -> Math.PI) facing 4K Earth!
      const liftNoseUp = -0.048 * Math.sin(clamp01((u - 0.125) / 0.15) * Math.PI);
      const parkedPoise = 0.018 * (1.0 - liftT);
      const turnBank = -0.18 * Math.sin(turnT * Math.PI);

      useTangentAlign = false;
      pitchRad = parkedPoise + liftNoseUp;
      yawRad = turnT * Math.PI;
      rollRad = turnBank;
      divePitchOffset = pitchRad;

      // Hangar reference basis: +Z is toward camera (rear of bay), -Z is out the airlock
      diveTangent.set(0.0, 0.0, -1.0);
      diveRight.set(1.0, 0.0, 0.0);
      diveUp.set(0.0, 1.0, 0.0);
      droneLookTarget.set(DOCK_BASE.x, DOCK_BASE.y + 0.42, DOCK_BASE.z - 16.0);
    } else {
      // Beat 4–8: VALKYRIE X1 blasts cleanly out of Launch Bay 01 along orbitalDroneSpline
      const launchM = clamp01((u - LAUNCH_START_U) / (1.0 - LAUNCH_START_U));
      const s = mapOrbitalDescentS(launchM);
      orbitalDroneSpline.getPointAt(s, droneWorldPos);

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

      // Majestic ~5.9s Orbital Horizon Glide over 4K Earth (u: 0.380 -> 0.565)
      // Zero 360° barrel roll: smooth, poised 14° stealth wing-dip banking toward Himalayas
      const glideT = smoother01((u - 0.380) / 0.185);
      const orbitalHorizonBank = -Math.sin(glideT * Math.PI) * 0.24;

      const aoaIn = smoother01((u - 0.515) / 0.070);
      const aoaOut = 1.0 - smoother01((u - 0.790) / 0.115);
      const aoaFactor = clamp01(aoaIn * aoaOut);
      const aoaDegrees = aoaFactor * 34.0;
      divePitchOffset = -((aoaDegrees * Math.PI) / 180.0) + (1.0 - aoaFactor) * 0.05;

      const flareBank = Math.sin(clamp01((u - 0.785) / 0.150) * Math.PI) * -0.14;
      useTangentAlign = true;
      pitchRad = divePitchOffset;
      yawRad = Math.PI;
      rollRad = orbitalHorizonBank + flareBank;
    }

    let takeoffStage = 'dock_release';
    if (u < 0.380) {
      takeoffStage = 'dock_release';
    } else if (u < 0.565) {
      takeoffStage = 'orbital_wide';
    } else if (u < 0.775) {
      takeoffStage = 'wing_hardmount';
    } else if (u < 0.905) {
      takeoffStage = 'aerobrake_flare';
    } else {
      takeoffStage = 'everest_entry';
    }

    // Hydraulic docking clamps remain locked while parked, then retract cleanly right before lift-off
    const clampRetract = smoother01((u - 0.095) / 0.050);
    const plungeProgress = smoother01((u - 0.320) / 0.585);

    // Thruster power: standby blue glow when parked -> hover spool -> 180° ignite -> 100% catapult blast
    const parkedStandby = 0.06;
    const hoverPreGlow = smoother01((u - 0.120) / 0.055) * 0.24;
    const turnSpool = smoother01((u - 0.215) / 0.075) * 0.70;
    const launchSurge = smoother01((u - 0.285) / 0.038) * 1.0;
    const jetShutdown = 1.0 - smoother01((u - 0.505) / 0.075);
    const jetPower = clamp01(
      Math.max(parkedStandby, hoverPreGlow + turnSpool, launchSurge) * jetShutdown
    );

    const aoaInNow = smoother01((u - 0.515) / 0.070);
    const aoaOutNow = 1.0 - smoother01((u - 0.790) / 0.115);
    const aoaDegrees = clamp01(aoaInNow * aoaOutNow) * 34.0;

    const heatIn = smoother01((u - 0.545) / 0.062);
    const heatOut = 1.0 - smoother01((u - 0.775) / 0.092);
    const reentryHeat = clamp01(heatIn * heatOut);
    const meteorTail = clamp01(
      smoother01((u - 0.560) / 0.072) * (1.0 - smoother01((u - 0.798) / 0.088))
    );
    const plasmaTempC = reentryHeat * 1840.0;

    const sonicShock =
      sineInOut01((u - 0.785) / 0.042) * (1.0 - sineInOut01((u - 0.852) / 0.046));
    const propBlend = smoother01((u - 0.775) / 0.130);
    const airbrakeDeploy = clamp01(
      sineInOut01((u - 0.792) / 0.052) * (1.0 - sineInOut01((u - 0.910) / 0.078)) * 0.92
    );
    const snowWindIntensity = clamp01(smoother01((u - 0.798) / 0.120) * 0.85);

    const cloudBreach =
      smoother01((u - 0.798) / 0.046) * (1.0 - smoother01((u - 0.858) / 0.054));
    const cloudRushEnv = cloudBreach * 0.88;
    const aeroLoadG = 1.0 + reentryHeat * 2.4 + airbrakeDeploy * 1.1;

    const spaceFade = 1.0 - smoother01((u - 0.802) / 0.088);
    const everestReveal = smoother01((u - 0.792) / 0.108);
    const reentryBackdrop = reentryHeat;
    const mistOpacity = cloudBreach * 0.62;

    // ------------------------------------------------------------------------
    // Continuous Spacecraft-Locked IMAX Camera Choreography (ZERO hard cuts!)
    // ------------------------------------------------------------------------
    const wLift = smoother01((u - 0.120) / 0.065);
    const wTurn = smoother01((u - 0.195) / 0.085);
    const wShoot = smoother01((u - 0.288) / 0.062);
    const wRoll = smoother01((u - 0.370) / 0.075);
    const wFire = smoother01((u - 0.550) / 0.078);
    const wFlare = smoother01((u - 0.760) / 0.078);
    const wEntry = smoother01((u - 0.892) / 0.108);

    // Stage 0: Full 4.0s Grounded Front Hero Dolly across nose & cyan visor
    const frontArc = smoother01(u / 0.125);
    const right0 = 0.95 - frontArc * 1.50;
    const up0 = 0.46 - frontArc * 0.14;
    const back0 = -(5.25 + portraitT * 1.45) + frontArc * 0.40;

    // Stage 1: Vertical Hover Lift-Off (heroic slightly low angle emphasizing upward rise)
    const right1 = -0.55;
    const up1 = 0.06;
    const back1 = -(5.55 + portraitT * 1.45);

    // Stage 2: 180° Turnaround Showcase (glides smoothly into wide rear-3/4 stealth framing)
    const right2 = 1.75 + portraitT * 0.45;
    const up2 = 0.72;
    const back2 = -(6.15 + portraitT * 1.45);

    // Stage 3: Catapult Blast-Out Chase through pressurized airlock into Low Earth Orbit
    const right3 = 2.45 + portraitT * 0.55;
    const up3 = 1.25;
    const back3 = -(6.65 + portraitT * 1.45);

    // Stage 4: Heroic Low-to-High Panoramic Orbital Fly-Past over 4K Earth Horizon
    // Sweeps from low starboard profile (framing stealth silhouette & twin blue plumes
    // against Earth's glowing blue limb) up into a commanding forward-3/4 horizon reveal!
    const glideArc = smoother01((u - 0.380) / 0.190);
    const right4 = 4.65 + portraitT * 1.45 + glideArc * 1.45;
    const up4 = -0.58 + glideArc * 2.55;
    const back4 = -2.35 + glideArc * 6.45;

    // Stage 5: Sweeping Hero 3/4 Volumetric Real Fire Tracking
    const fireArc = smoother01((u - 0.565) / 0.210);
    const right5 = 6.25 + portraitT * 1.75 + fireArc * 1.45;
    const up5 = 1.75 + fireArc * 0.85;
    const back5 = 3.10 - fireArc * 6.80;

    // Stage 6: Sonic Boom & Snow-Shear Aerobraking Chase (generous safe separation behind tail!)
    const flareArc = smoother01((u - 0.775) / 0.130);
    const right6 = 4.60 * (1.0 - flareArc * 0.76) + portraitT * 0.55;
    const up6 = 2.05 - flareArc * 0.40;
    const back6 = -7.85 - flareArc * 2.15;

    let rOff = right0 * (1.0 - wLift) + right1 * wLift;
    let uOff = up0 * (1.0 - wLift) + up1 * wLift;
    let bOff = back0 * (1.0 - wLift) + back1 * wLift;

    rOff = rOff * (1.0 - wTurn) + right2 * wTurn;
    uOff = uOff * (1.0 - wTurn) + up2 * wTurn;
    bOff = bOff * (1.0 - wTurn) + back2 * wTurn;

    rOff = rOff * (1.0 - wShoot) + right3 * wShoot;
    uOff = uOff * (1.0 - wShoot) + up3 * wShoot;
    bOff = bOff * (1.0 - wShoot) + back3 * wShoot;

    rOff = rOff * (1.0 - wRoll) + right4 * wRoll;
    uOff = uOff * (1.0 - wRoll) + up4 * wRoll;
    bOff = bOff * (1.0 - wRoll) + back4 * wRoll;

    rOff = rOff * (1.0 - wFire) + right5 * wFire;
    uOff = uOff * (1.0 - wFire) + up5 * wFire;
    bOff = bOff * (1.0 - wFire) + back5 * wFire;

    rOff = rOff * (1.0 - wFlare) + right6 * wFlare;
    uOff = uOff * (1.0 - wFlare) + up6 * wFlare;
    bOff = bOff * (1.0 - wFlare) + back6 * wFlare;

    targetRelOffset
      .set(0, 0, 0)
      .addScaledVector(diveRight, rOff)
      .addScaledVector(diveUp, uOff)
      .addScaledVector(diveTangent, bOff);

    // During parked reveal, aim slightly above the nose to frame both VALKYRIE X1 & 4K Earth behind!
    const forwardBias =
      0.35 * (1.0 - wShoot) +
      wShoot * (1.0 - wRoll) * 1.85 +
      wFlare * 2.10;
    const lookUpBias = 0.16 * (1.0 - wTurn) + 0.08 * wTurn;

    targetLookBias
      .set(0, 0, 0)
      .addScaledVector(diveTangent, forwardBias)
      .addScaledVector(diveUp, lookUpBias);

    const relAlpha = u <= 0.004 ? 1.0 : 1.0 - Math.exp(-dt * 4.8);
    smoothRelOffset.lerp(targetRelOffset, relAlpha);
    smoothLookBias.lerp(targetLookBias, relAlpha);

    orbitalDiveCamPos.copy(droneWorldPos).add(smoothRelOffset);
    orbitalDiveLookPos.copy(droneWorldPos).add(smoothLookBias);

    if (reentryHeat > 0.05) {
      const vibe = reentryHeat * 0.012;
      orbitalDiveCamPos.x += Math.sin(t * 38.0) * vibe;
      orbitalDiveCamPos.y += Math.cos(t * 47.0) * vibe;
    }

    let goalFov =
      36.0 +
      wLift * 2.0 +
      wShoot * 3.0 -
      wRoll * 4.5 +
      wFire * 4.0 -
      wFlare * 1.5 +
      wEntry * 2.0;

    const horizonCinemaTilt =
      Math.sin(glideArc * Math.PI) * 0.024 * wRoll * (1.0 - wFire);
    const camRollGoal = isInBayManeuver
      ? 0.0
      : horizonCinemaTilt - Math.sin(clamp01((u - 0.785) / 0.150) * Math.PI) * -0.032;

    if (wEntry > 0.001) {
      camSpline.getPointAt(0.0, tmpV1);
      lookSpline.getPointAt(0.0, tmpV2);
      evalHeroDronePose(0.0, t, droneAnchorTarget, tmpV3);

      droneWorldPos.lerp(droneAnchorTarget, wEntry);
      droneLookTarget.lerp(tmpV3, wEntry);

      orbitalDiveCamPos.lerp(tmpV1, wEntry);
      orbitalDiveLookPos.lerp(tmpV2, wEntry);

      tmpV4.subVectors(orbitalDiveCamPos, droneWorldPos);
      const sepDist = tmpV4.length();
      const minSafeTailSep = 7.4;
      if (sepDist < minSafeTailSep && sepDist > 0.01) {
        orbitalDiveCamPos
          .copy(droneWorldPos)
          .addScaledVector(tmpV4.divideScalar(sepDist), minSafeTailSep);
      }

      goalFov = goalFov * (1.0 - wEntry) + 40.0 * wEntry;
    }

    currentCamPos.copy(orbitalDiveCamPos);
    currentLookPos.copy(orbitalDiveLookPos);
    smoothCamRoll += (camRollGoal - smoothCamRoll) * (1.0 - Math.exp(-dt * 4.5));

    const targetFov = getResponsiveFov(goalFov);
    camera.fov += (targetFov - camera.fov) * (1.0 - Math.exp(-dt * 4.5));
    camera.updateProjectionMatrix();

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
      useTangentAlign,
      divePitchOffset,
      pitchRad,
      yawRad,
      rollRad,
      alignK: 0.0,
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

      const diamondOrbitX = Math.sin(t * 0.58) * (1.25 - portraitT * 0.45) * macroEnv;
      const diamondOrbitY = Math.cos(t * 0.46) * 0.42 * macroEnv;

      tmpV1.x +=
        -1.65 * (1.0 - portraitT * 0.45) * impactEnv +
        diamondOrbitX +
        (Math.sin(t * 0.42) * 0.18 + state.smoothMouseX * 0.70) * (1.0 - impactEnv * 0.55);
      tmpV1.y +=
        1.15 * impactEnv +
        diamondOrbitY +
        (Math.cos(t * 0.34) * 0.12 - state.smoothMouseY * 0.38) * (1.0 - impactEnv * 0.55);

      tmpV2.lerp(DIAMOND_ANCHOR, Math.min(1.0, impactEnv * 0.96 + macroEnv * 0.92));

      baseGoalFov = 40.0 + impactEnv * 1.5 - macroEnv * 6.5 + portalEnv * 2.0;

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
