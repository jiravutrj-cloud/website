/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/engine/cameraDirector.js (Module 5 of 10 — Cinema Camera Director)
 * Build   : BUILD 17:00 (100% Full Code — Elevated OGS Fiber Sweep + Open-Dome
 *           Primary Mirror Framing + Wide Space Data Center Return Launch)
 * Purpose : Orchestrates the complete end-to-end IMAX 65mm camera choreography
 *           with ZERO aircraft views and ZERO RF/Parabolic dishes:
 *             • Poetic 1989 Origami Paper Airplane Prologue over Mount Everest
 *             • 34.0s Pure 1,550 nm Free-Space Optics (FSO) Space Telecom Act:
 *                 1. Fiber Backbone (0.000–0.165): Elevated ridge-clearing sweep
 *                    over the Medical User Hub & glowing 1,550 nm fiber trunk
 *                    climbing onto the Alpine OGS Peak (ZERO mountain clipping!)
 *                 2. Adaptive Optics & PAT Lab (0.165–0.340): Intimate orbit
 *                    around the live 19-Segment Hexagonal Deformable Mirror,
 *                    Wavefront Sensor & Fast Steering Mirrors -> high-angle hero
 *                    shot looking straight into the Open Clamshell Dome at the
 *                    Large Concave Primary Mirror firing 1,550 nm + PAT Beacon!
 *                 3. FSO Laser Uplink Ascent (0.340–0.545): Climbs from the
 *                    Alpine OGS into Low Earth Orbit beside the Emerald PAT
 *                    Beacon & Volumetric 1,550 nm Laser -> LEO Gateway Satellite
 *                 4. OISL -> Space Data Center (0.545–0.725): Sweeps along the
 *                    Inter-Satellite Laser Link to a wide, unobstructed framing
 *                    of the Modular LEO Space Data Center (no close pod graze!)
 *                 5. Volumetric Real-Fire Return Plunge (0.725–1.000): Tracks
 *                    the supercharged Return Downlink Photonic Comet wrapped in
 *                    WebGPU TSL 3D Volumetric Real Fire plunging back into
 *                    Mount Everest airspace!
 *             • Mount Everest Cinema Flight: Smooth panoramic Laser Sweep tracks
 *               the 1,550 nm Photonic Return Beam through all 5 Clear Optical
 *               Glass 3D Titles -> collides directly into the Brilliant-Cut
 *               Diamond Crystal Heart -> Scene 05 Portals!
 * ============================================================================
 */

import * as THREE from 'three/webgpu';

// Exact 3D Spatial Anchors locked 1:1 with src/world/spaceDataCenter.js (BUILD 17:00)
const FSO_ANCHORS = Object.freeze({
  TELEPORT_BASE: new THREE.Vector3(0.0, 14.5, 122.0),
  OGS_DOME_POS: new THREE.Vector3(-2.5, 14.5, 121.0),
  AO_PAT_LAB_POS: new THREE.Vector3(9.4, 14.5, 126.2),
  USER_HUB_POS: new THREE.Vector3(-42.0, 5.5, 166.0),
  GATEWAY_SAT_POS: new THREE.Vector3(-12.0, 152.0, 120.0),
  DATA_CENTER_POS: new THREE.Vector3(24.0, 162.0, 114.0),
  DATA_CENTER_TURRET: new THREE.Vector3(16.9, 161.2, 114.0),
  OPT_EMITTER_POS: new THREE.Vector3(-2.5, 22.8, 121.0),
  EVEREST_RETURN_ENTRY: new THREE.Vector3(1.02, 19.3, 81.2)
});

// Unhurried IMAX 65mm Pure-FSO Space Telecom & Volumetric Return Duration (34.0s)
export const ORBITAL_TAKEOFF_DURATION = 34.0;

// Opening Poetic 1989 Paper Airplane Prologue (11.2s)
export const PAPER_PROLOGUE_DURATION = 11.2;

// ============================================================================
// 1. SMOOTH CINEMA EASING & HERMITE SPLINE TIMING HELPERS (ZERO-NaN CLAMPED)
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

// ============================================================================
// 2. PURE 1,550 nm FSO TELECOM & EVEREST CAMERA DIRECTOR FACTORY
// ============================================================================
export function createCameraDirector({
  camera,
  dummyLookObj,
  getViewportAspect,
  getResponsiveFov,
  state
}) {
  // Primary Mount Everest -> Rongbuk Glacier -> North Col -> Summit -> Aurora -> Diamond -> Portals rails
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

  // Supercharged Return Downlink Volumetric Real-Fire Plunge Spline:
  // Modular Space Data Center OISL Turret -> Stratosphere Re-Entry -> Exact Mount Everest Entry!
  const orbitalDroneSpline = new THREE.CatmullRomCurve3([
    FSO_ANCHORS.DATA_CENTER_TURRET.clone(),
    new THREE.Vector3(14.0, 134.0, 108.0),
    new THREE.Vector3(10.0, 102.0, 101.0),
    new THREE.Vector3( 6.2,  68.0,  94.5),
    new THREE.Vector3( 3.1,  39.5,  88.0),
    FSO_ANCHORS.EVEREST_RETURN_ENTRY.clone()
  ]);

  const DIAMOND_ANCHOR = new THREE.Vector3(0.0, 14.2, -148.0);

  // Pre-allocated scratch vectors (zero per-frame GC allocations)
  const currentCamPos = new THREE.Vector3();
  const currentLookPos = new THREE.Vector3().copy(FSO_ANCHORS.TELEPORT_BASE);
  const goalCamPos = new THREE.Vector3();
  const goalLookPos = new THREE.Vector3();

  const droneWorldPos = new THREE.Vector3().copy(FSO_ANCHORS.DATA_CENTER_TURRET);
  const droneLookTarget = new THREE.Vector3().copy(FSO_ANCHORS.EVEREST_RETURN_ENTRY);
  const droneAnchorTarget = new THREE.Vector3();
  const tmpV1 = new THREE.Vector3();
  const tmpV2 = new THREE.Vector3();
  const tmpV3 = new THREE.Vector3();
  const tmpV4 = new THREE.Vector3();
  const tmpV5 = new THREE.Vector3();

  const diveTangent = new THREE.Vector3(0, -0.8, -0.6).normalize();
  const diveRight = new THREE.Vector3(1, 0, 0);
  const diveUp = new THREE.Vector3(0, 1, 0);
  const worldUp = new THREE.Vector3(0, 1, 0);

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
    return FSO_ANCHORS.TELEPORT_BASE.z + 24.0 + portraitT * 8.0;
  }

  /**
   * Evaluates the position and forward look vector of the Photonic Return Pulse
   * streaking through Mount Everest's Clear Optical Glass 3D Titles toward the Diamond Heart.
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

  // --------------------------------------------------------------------------
  // PHASE 1: 1989 ORIGAMI PAPER AIRPLANE PROLOGUE OVER MOUNT EVEREST
  // --------------------------------------------------------------------------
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

  // --------------------------------------------------------------------------
  // PHASE A1: IDLE FALLBACK VIEW OF HIGH-ALTITUDE OGS OBSERVATORY PEAK
  // --------------------------------------------------------------------------
  function updateIdleFrame(t) {
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    droneWorldPos.copy(FSO_ANCHORS.OPT_EMITTER_POS);
    currentCamPos.set(
      FSO_ANCHORS.TELEPORT_BASE.x + Math.sin(t * 0.22) * 14.0 + state.smoothMouseX * 3.0,
      FSO_ANCHORS.TELEPORT_BASE.y + 13.5 - state.smoothMouseY * 2.0,
      FSO_ANCHORS.TELEPORT_BASE.z + 25.0 + portraitT * 8.0
    );
    currentLookPos.set(
      FSO_ANCHORS.TELEPORT_BASE.x + 2.0,
      FSO_ANCHORS.TELEPORT_BASE.y + 3.8,
      FSO_ANCHORS.TELEPORT_BASE.z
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
      droneRotX: 0.0,
      droneRotY: 0.0,
      droneRotZ: 0.0,
      inSpace: false
    };
  }

  /**
   * Snaps camera high and clear above the Himalayan ridge behind the Medical Hub
   * & 1,550 nm Fiber Backbone so ZERO terrain clipping occurs after cloud dissolve!
   */
  function captureTakeoffStart(curDronePos, fromPrologueCut = false) {
    void curDronePos;
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    if (fromPrologueCut) {
      currentCamPos.set(
        FSO_ANCHORS.USER_HUB_POS.x - 10.0,
        29.5 + portraitT * 4.0,
        FSO_ANCHORS.USER_HUB_POS.z + 20.0 + portraitT * 8.0
      );
      currentLookPos.set(
        FSO_ANCHORS.USER_HUB_POS.x + 14.0,
        FSO_ANCHORS.USER_HUB_POS.y + 3.0,
        FSO_ANCHORS.USER_HUB_POS.z - 16.0
      );
      camera.position.copy(currentCamPos);
      camera.lookAt(currentLookPos);
    }

    droneWorldPos.copy(FSO_ANCHORS.DATA_CENTER_TURRET);
    droneLookTarget.copy(FSO_ANCHORS.EVEREST_RETURN_ENTRY);
    smoothCamRoll = 0.0;
  }

  // --------------------------------------------------------------------------
  // PHASE A2: 34.0s PURE 1,550 nm FSO SPACE TELECOM & VOLUMETRIC FIRE RETURN
  //   Stage 1 (0.000–0.165): High-Clearance Sweep over Medical Hub & 1,550 nm
  //                          Fiber Backbone climbing to the Alpine OGS Peak
  //   Stage 2 (0.165–0.340): Adaptive Optics (19-Segment Deformable Mirror + WFS)
  //                          & PAT Lab -> High-Angle Hero View looking straight
  //                          into Open Clamshell OGS Dome & Concave Primary Mirror
  //   Stage 3 (0.340–0.545): PAT Beacon + 1,550 nm FSO Volumetric Laser Uplink
  //                          Ascent from Alpine OGS -> LEO Gateway Satellite
  //   Stage 4 (0.545–0.725): All-Optical Gateway -> OISL Mesh -> Wide Unobstructed
  //                          Framing of the Modular LEO Space Data Center
  //   Stage 5 (0.725–1.000): Supercharged Volumetric Real-Fire Return Downlink
  //                          Plunging through Stratosphere -> Mount Everest!
  // --------------------------------------------------------------------------
  function updateTakeoffFrame(uIn, t, dtIn = 0.016) {
    const u = clamp01(uIn);
    const dt = Math.min(0.05, Math.max(0.004, Number(dtIn) || 0.016));
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    let takeoffStage = 'fiber_backbone';
    let goalFov = 42.0;
    let camRollGoal = 0.0;

    // 1. Pure 1,550 nm FSO Power Envelopes (passed straight into spaceDataCenter.js)
    const fiberPower = smoother01(u / 0.065) * (1.0 - smoother01((u - 0.52) / 0.14));
    const aoPatPower = smoother01((u - 0.13) / 0.08) * (1.0 - smoother01((u - 0.58) / 0.14));
    const beaconPower = smoother01((u - 0.25) / 0.065) * (1.0 - smoother01((u - 0.72) / 0.12));
    const uplinkPower = smoother01((u - 0.315) / 0.055) * (1.0 - smoother01((u - 0.75) / 0.12));
    const oislPower = smoother01((u - 0.525) / 0.065) * (1.0 - smoother01((u - 0.86) / 0.09));
    const returnBeamPower = smoother01((u - 0.705) / 0.055);

    // 2. Return Downlink Photonic Energy Head Trajectory (active during Stage 5)
    const returnStartU = 0.725;
    const returnM = clamp01((u - returnStartU) / (1.0 - returnStartU));
    const returnS = smoother01(returnM);
    const wEntry = smoother01((u - 0.910) / 0.090);

    if (u >= returnStartU) {
      orbitalDroneSpline.getPointAt(returnS, droneWorldPos);
      const sAhead = Math.min(1.0, returnS + 0.025);
      if (returnS < 0.992) {
        orbitalDroneSpline.getPointAt(sAhead, droneLookTarget);
        diveTangent.subVectors(droneLookTarget, droneWorldPos);
      } else {
        evalHeroDronePose(0.0, t, droneAnchorTarget, droneLookTarget);
        diveTangent.subVectors(droneLookTarget, droneWorldPos);
      }
      if (diveTangent.lengthSq() < 0.0001) diveTangent.set(0, -0.8, -0.6);
      diveTangent.normalize();

      diveRight.crossVectors(diveTangent, worldUp);
      if (diveRight.lengthSq() < 0.0001) diveRight.set(1, 0, 0);
      diveRight.normalize();
      diveUp.crossVectors(diveRight, diveTangent).normalize();
    } else {
      droneWorldPos.copy(FSO_ANCHORS.DATA_CENTER_TURRET);
      droneLookTarget.copy(FSO_ANCHORS.EVEREST_RETURN_ENTRY);
      diveTangent.subVectors(droneLookTarget, droneWorldPos).normalize();
      diveRight.crossVectors(diveTangent, worldUp).normalize();
      diveUp.crossVectors(diveRight, diveTangent).normalize();
    }

    // 3. Five-Stage Continuous Camera Rail
    if (u < 0.165) {
      // STAGE 1: Ridge-Clearing Aerial Sweep over Medical User Hub & 1,550 nm Fiber Backbone -> Alpine OGS Peak
      takeoffStage = 'fiber_backbone';
      const s1 = smoother01(u / 0.165);

      goalCamPos.set(
        -52.0 + s1 * 71.0,
        29.5 - s1 * 5.2 + portraitT * 3.5,
        186.0 - s1 * 46.0 + portraitT * 7.5
      );
      goalLookPos.set(
        -30.0 * (1.0 - s1) + FSO_ANCHORS.AO_PAT_LAB_POS.x * s1,
        7.8 * (1.0 - s1) + (FSO_ANCHORS.AO_PAT_LAB_POS.y + 2.4) * s1,
        152.0 * (1.0 - s1) + FSO_ANCHORS.AO_PAT_LAB_POS.z * s1
      );
      goalFov = 42.0 - s1 * 4.5;
    } else if (u < 0.340) {
      // STAGE 2: Adaptive Optics (19-Segment Deformable Mirror + Wavefront Sensor)
      //          & PAT Lab -> High-Angle Hero View into Open Clamshell OGS Dome & Concave Primary Mirror!
      takeoffStage = 'adaptive_optics_pat';
      const s2 = smoother01((u - 0.165) / 0.175);
      const labPhase = smoother01(s2 / 0.54);
      const domeShift = smoother01((s2 - 0.46) / 0.54);

      // Orbit tightly around the glass Adaptive Optics & PAT pavilion at y = 14.5
      const labAng = 0.56 - labPhase * 1.08;
      const labRad = 11.2 + portraitT * 3.8 + domeShift * 4.5;
      const labCamX = FSO_ANCHORS.AO_PAT_LAB_POS.x + Math.sin(labAng) * labRad;
      const labCamY = FSO_ANCHORS.AO_PAT_LAB_POS.y + 5.2 + labPhase * 2.4;
      const labCamZ = FSO_ANCHORS.AO_PAT_LAB_POS.z + Math.cos(labAng) * labRad;

      // High-Angle Observatory Hero View looking directly down into the wide-open Clamshell Zenith Slit
      // so the Concave Primary Mirror, Serrurier Truss & 1,550 nm Emitter are crystal clear!
      const domeCamX = FSO_ANCHORS.OGS_DOME_POS.x + 8.5 + portraitT * 2.8;
      const domeCamY = FSO_ANCHORS.OGS_DOME_POS.y + 16.5;
      const domeCamZ = FSO_ANCHORS.OGS_DOME_POS.z + 13.8 + portraitT * 4.2;

      goalCamPos.set(
        labCamX * (1.0 - domeShift) + domeCamX * domeShift,
        labCamY * (1.0 - domeShift) + domeCamY * domeShift,
        labCamZ * (1.0 - domeShift) + domeCamZ * domeShift
      );
      goalLookPos.set(
        FSO_ANCHORS.AO_PAT_LAB_POS.x * (1.0 - domeShift) + FSO_ANCHORS.OGS_DOME_POS.x * domeShift,
        (FSO_ANCHORS.AO_PAT_LAB_POS.y + 2.4) * (1.0 - domeShift) +
          (FSO_ANCHORS.OGS_DOME_POS.y + 6.4) * domeShift,
        FSO_ANCHORS.AO_PAT_LAB_POS.z * (1.0 - domeShift) + FSO_ANCHORS.OGS_DOME_POS.z * domeShift
      );
      goalFov = 36.0 + domeShift * 5.0;
    } else if (u < 0.545) {
      // STAGE 3: Pure 1,550 nm FSO Laser & Emerald PAT Beacon Ascent -> LEO Gateway Satellite
      takeoffStage = 'fso_uplink_ascent';
      const s3 = smoother01((u - 0.340) / 0.205);

      const beamX =
        FSO_ANCHORS.OPT_EMITTER_POS.x * (1.0 - s3) + FSO_ANCHORS.GATEWAY_SAT_POS.x * s3;
      const beamY =
        FSO_ANCHORS.OPT_EMITTER_POS.y * (1.0 - s3) + FSO_ANCHORS.GATEWAY_SAT_POS.y * s3;
      const beamZ =
        FSO_ANCHORS.OPT_EMITTER_POS.z * (1.0 - s3) + FSO_ANCHORS.GATEWAY_SAT_POS.z * s3;

      const spiralAng = 0.55 - s3 * 1.12;
      const orbitRad = 21.5 + Math.sin(s3 * Math.PI) * 14.0 + portraitT * 7.5;

      goalCamPos.set(
        beamX + Math.sin(spiralAng) * orbitRad,
        beamY + 6.0 - s3 * 3.0,
        beamZ + Math.cos(spiralAng) * orbitRad
      );
      goalLookPos.set(
        beamX - s3 * 1.5,
        beamY + (1.0 - s3) * 7.0,
        beamZ
      );
      goalFov = 41.0 + Math.sin(s3 * Math.PI) * 4.5;
      camRollGoal = Math.sin(s3 * Math.PI) * 0.035;
    } else if (u < 0.725) {
      // STAGE 4: All-Optical Gateway -> OISL Mesh -> Wide Unobstructed Modular Space Data Center
      takeoffStage = 'oisl_datacenter';
      const s4 = smoother01((u - 0.545) / 0.180);

      const panT = smoother01(s4 / 0.62);
      const orbitAng = -0.54 + s4 * 1.02;
      // Generous orbital standoff radius (34..48m) so rotating server pods NEVER block the lens!
      const orbitRad = 34.0 + Math.sin(s4 * Math.PI) * 11.5 + s4 * 5.0 + portraitT * 10.5;

      const focusX =
        FSO_ANCHORS.GATEWAY_SAT_POS.x * (1.0 - panT) + FSO_ANCHORS.DATA_CENTER_POS.x * panT;
      const focusY =
        FSO_ANCHORS.GATEWAY_SAT_POS.y * (1.0 - panT) + FSO_ANCHORS.DATA_CENTER_POS.y * panT;
      const focusZ =
        FSO_ANCHORS.GATEWAY_SAT_POS.z * (1.0 - panT) + FSO_ANCHORS.DATA_CENTER_POS.z * panT;

      goalCamPos.set(
        focusX + Math.sin(orbitAng) * orbitRad,
        focusY + 6.5 + Math.sin(s4 * Math.PI) * 5.0,
        focusZ + Math.cos(orbitAng) * orbitRad
      );
      goalLookPos.set(focusX - s4 * 3.2, focusY - 0.8, focusZ);
      goalFov = 40.0 - Math.sin(s4 * Math.PI) * 2.0;
      camRollGoal = -Math.sin(s4 * Math.PI) * 0.025;
    } else {
      // STAGE 5: Supercharged Return Downlink Laser + WebGPU TSL 3D Volumetric Real Fire Plunging to Everest!
      takeoffStage = wEntry > 0.08 ? 'everest_entry' : 'volumetric_return_plunge';
      const s5 = smoother01((u - 0.725) / 0.275);

      // Start with wide clear standoff past the Space Data Center turret, then tighten smoothly toward Everest
      const sideRight = (14.5 + portraitT * 3.5) * (1.0 - s5 * 0.68);
      const sideUp = 4.2 + Math.sin(s5 * Math.PI) * 2.4;
      const sideBack = -17.5 - s5 * 2.5;

      goalCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveRight, sideRight)
        .addScaledVector(diveUp, sideUp)
        .addScaledVector(diveTangent, sideBack);

      goalLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, 5.2);

      goalFov = 42.5 + Math.sin(s5 * Math.PI) * 4.0;
      camRollGoal = Math.sin(s5 * Math.PI) * 0.036;

      // Subtle atmospheric entry turbulence vibration during peak volumetric fire
      const fireVib =
        smoother01((u - 0.76) / 0.06) * (1.0 - smoother01((u - 0.89) / 0.07)) * 0.022;
      if (fireVib > 0.002) {
        goalCamPos.x += Math.sin(t * 36.0) * fireVib;
        goalCamPos.y += Math.cos(t * 44.0) * fireVib;
      }

      // Seamless final handoff onto Mount Everest Cinema spline (ZERO visual pop!)
      if (wEntry > 0.001) {
        camSpline.getPointAt(0.0, tmpV1);
        lookSpline.getPointAt(0.0, tmpV2);
        evalHeroDronePose(0.0, t, droneAnchorTarget, tmpV3);

        droneWorldPos.lerp(droneAnchorTarget, wEntry);
        droneLookTarget.lerp(tmpV3, wEntry);
        goalCamPos.lerp(tmpV1, wEntry);
        goalLookPos.lerp(tmpV2, wEntry);

        tmpV4.subVectors(goalCamPos, droneWorldPos);
        const sepDist = tmpV4.length();
        const minSafeSep = 8.4;
        if (sepDist < minSafeSep && sepDist > 0.01) {
          goalCamPos
            .copy(droneWorldPos)
            .addScaledVector(tmpV4.divideScalar(sepDist), minSafeSep);
        }
        goalFov = goalFov * (1.0 - wEntry) + 40.0 * wEntry;
      }
    }

    // Apply smooth critically-damped camera tracking
    const posLerp = u <= 0.004 ? 1.0 : 1.0 - Math.exp(-dt * 5.2);
    const lookLerp = u <= 0.004 ? 1.0 : 1.0 - Math.exp(-dt * 5.8);
    currentCamPos.lerp(goalCamPos, posLerp);
    currentLookPos.lerp(goalLookPos, lookLerp);
    smoothCamRoll += (camRollGoal - smoothCamRoll) * (1.0 - Math.exp(-dt * 4.5));

    camera.position.copy(currentCamPos);
    dummyLookObj.position.copy(currentCamPos);
    dummyLookObj.lookAt(currentLookPos);
    if (Math.abs(smoothCamRoll) > 0.0005) {
      dummyLookObj.rotateZ(smoothCamRoll);
    }
    camera.quaternion.copy(dummyLookObj.quaternion);

    const targetFov = getResponsiveFov(goalFov);
    camera.fov += (targetFov - camera.fov) * (1.0 - Math.exp(-dt * 4.5));
    camera.updateProjectionMatrix();

    // 4. Atmospheric, Thermal & Seamless World Blending Envelopes
    const camAltitudeSpace = clamp01((currentCamPos.y - 60.0) / 42.0);
    const everestGroundPresence = 1.0 - smoother01((u - 0.35) / 0.14);
    const everestReturnReveal = smoother01((u - 0.83) / 0.11);
    const everestReveal = clamp01(Math.max(everestGroundPresence, everestReturnReveal));

    const spaceFade = 1.0 - smoother01((u - 0.875) / 0.095);
    const cameraSpaceMode = clamp01(camAltitudeSpace * spaceFade);

    const reentryHeat = clamp01(
      smoother01((u - 0.745) / 0.065) * (1.0 - smoother01((u - 0.905) / 0.075))
    );
    const meteorTail = clamp01(
      smoother01((u - 0.735) / 0.055) * (1.0 - smoother01((u - 0.920) / 0.070))
    );
    const sonicShock =
      sineInOut01((u - 0.865) / 0.036) * (1.0 - sineInOut01((u - 0.915) / 0.038));
    const cloudBreach =
      smoother01((u - 0.868) / 0.042) * (1.0 - smoother01((u - 0.922) / 0.046));

    return {
      takeoffStage,
      dronePos: droneWorldPos,
      droneLookTarget,
      droneAnchorTarget,
      velDir: diveTangent,
      useTangentAlign: true,
      divePitchOffset: 0.0,
      pitchRad: 0.0,
      yawRad: 0.0,
      rollRad: 0.0,
      alignK: 0.0,
      skidsRetract: 1.0,
      clampRetract: uplinkPower,
      plungeProgress: returnS,
      jetPower: Math.max(uplinkPower * 0.45, returnBeamPower * 0.95),
      propBlend: smoother01((u - 0.86) / 0.12),
      reentryHeat,
      meteorTail,
      plasmaTempC: reentryHeat * 1840.0,
      aoaDegrees: 0.0,
      aeroLoadG: 1.0 + reentryHeat * 2.2,
      sonicShock,
      reentryBackdrop: reentryHeat,
      airbrakeDeploy: 0.0,
      snowWindIntensity: clamp01(smoother01((u - 0.87) / 0.11) * 0.72),
      cloudBreach,
      cloudRushEnv: cloudBreach * 0.86,
      spaceFade,
      everestReveal,
      cameraSpaceMode,
      mistOpacity: cloudBreach * 0.58,
      // Explicit Pure 1,550 nm FSO Space Telecom Envelopes
      fiberPower,
      aoPatPower,
      modPower: aoPatPower,
      beaconPower,
      uplinkPower,
      oislPower,
      returnBeamPower
    };
  }

  // --------------------------------------------------------------------------
  // PHASE B: MOUNT EVEREST RETURN BEAM FLIGHT -> 3D OPTICAL GLASS TITLES -> DIAMOND HEART
  //          (ZERO old aircraft CHASE / FLY-BY / FPV views!)
  // --------------------------------------------------------------------------
  function snapToCinemaStart(t) {
    state.progress = 0.0;
    state.midProgress = 0.002;
    state.targetProgress = 0.005;
    state.cinemaElapsed = 0.0;
    state.activeShot = 'laser_sweep';
    state.lastShot = 'laser_sweep';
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

    // Pure FSO Optical Return Beam Cinematography (ALL old aircraft views removed!)
    let activeShot = 'diamond';
    if (p < 0.578) {
      activeShot = 'laser_sweep';
    } else if (p < 0.728) {
      activeShot = 'impact';
    }
    state.activeShot = activeShot;
    state.lastShot = activeShot;
    state.fpvBlend = 0.0;

    if (p < 0.65) {
      state.impactTriggered = false;
      state.impactShock = 0.0;
      state.impactPulse = 0.0;
      state.cutFlash = 0.0;
    }

    const aspNow = getViewportAspect();
    const portraitT = aspNow < 1.0 ? clamp01((1.0 - aspNow) / 0.58) : 0.0;
    const breathRamp = Math.min(1.0, state.cinemaElapsed / 1.4);

    evalHeroDronePose(splineU, t, droneWorldPos, droneLookTarget, 1.0);

    camSpline.getPointAt(splineU, tmpV1);
    lookSpline.getPointAt(splineU, tmpV2);

    let baseGoalFov = 41.0;
    let camRollTarget = 0.0;
    let droneScaleTarget = 1.0;

    if (activeShot === 'laser_sweep') {
      // Sweeping IMAX panoramic tracking following the 1,550 nm Photonic Return Beam
      // cleanly through all 5 Clear Optical Glass 3D Titles!
      const sweepArc = Math.sin(p * Math.PI * 2.2);
      tmpV1.x += (sweepArc * (2.6 - portraitT * 1.1) + state.smoothMouseX * 0.75) * breathRamp;
      tmpV1.y += (1.15 + Math.cos(p * Math.PI * 2.6) * 0.65 - state.smoothMouseY * 0.42) * breathRamp;
      tmpV2.lerp(droneLookTarget, 0.34);
      baseGoalFov = 41.0 + Math.sin(clamp01(p / 0.578) * Math.PI) * 2.5;
      camRollTarget = -sweepArc * 0.022;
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

      baseGoalFov = 41.0 + impactEnv * 1.5 - macroEnv * 7.0 + portalEnv * 1.5;

      // Return Photonic Energy Beam arcs cleanly straight into the Diamond Crystal Heart!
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
        droneScaleTarget = 1.0 * (1.0 - fuseShrink);
      } else {
        droneScaleTarget = 0.0;
      }

      // Impact Ignition: Photonic Laser Pulse strikes the Diamond Crystal Heart!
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

    const keepBeamMounted = p < 0.76;
    const cinemaSnowWind = activeShot === 'impact' ? 0.0 : 0.65;

    return {
      activeShot,
      showFlyingDrone: keepBeamMounted,
      droneVisibleFactor: droneScaleTarget,
      droneWorldPos,
      droneLookTarget,
      droneScaleTarget,
      airbrakeDeploy: 0.0,
      snowWindIntensity: cinemaSnowWind,
      camPos: currentCamPos
    };
  }

  function getSafeDiamondZ(carryEase) {
    return Math.min(currentCamPos.z - 14.5, -148.0 + (-202.0 - -148.0) * carryEase);
  }

  function cycleCamMode() {
    state.camMode = 'auto';
    return 'optical';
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
