/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/engine/cameraDirector.js (Module 5 of 10 — Cinema Camera Director)
 * Build   : BUILD 15:35 (100% Complete — Pure 1,550 nm FSO Space Telecom Cut)
 * Purpose : Orchestrates the complete end-to-end IMAX 65mm camera choreography
 *           with ZERO aircraft and ZERO RF/Parabolic dishes:
 *             • Poetic 1989 Origami Paper Airplane Prologue over Mount Everest
 *             • 34.0s Pure 1,550 nm Free-Space Optics (FSO) Space Telecom Act:
 *                 1. Fiber Backbone (0.000–0.165): Subterranean 1,550 nm fiber
 *                    pulses racing from Medical Hub -> Alpine OGS Observatory
 *                 2. Adaptive Optics & PAT Lab (0.165–0.340): Close-up around
 *                    the live 19-Segment Hexagonal Deformable Mirror, Wavefront
 *                    Sensor, Fast Steering Mirrors & Coudé relay -> OGS Dome
 *                    Large Concave Primary Mirror Telescope
 *                 3. FSO Laser Uplink Ascent (0.340–0.545): Climbs from ground
 *                    into Low Earth Orbit alongside the PAT Beacon Laser &
 *                    WebGPU TSL 3D Volumetric 1,550 nm Uplink Laser -> Gateway
 *                 4. OISL -> Space Data Center (0.545–0.725): Sweeps along the
 *                    Inter-Satellite Laser Link to the realistic Modular LEO
 *                    Space Data Center (no floating heart on top!)
 *                 5. Volumetric Real-Fire Return Plunge (0.725–1.000): Tracks
 *                    the supercharged Return Downlink Photonic Comet wrapped in
 *                    WebGPU TSL 3D Volumetric Real Fire plunging back into
 *                    Mount Everest airspace!
 *             • Mount Everest Cinema Flight: Photonic Return Beam rockets
 *               through the 5 Giant 3D Alpine Snow Titles -> collides directly
 *               into the Brilliant-Cut Diamond Crystal Heart -> 05 Portals!
 * ============================================================================
 */

import * as THREE from 'three/webgpu';

// Exact 3D Spatial Anchors locked 1:1 with src/world/spaceDataCenter.js (BUILD 15:35)
const FSO_ANCHORS = Object.freeze({
  TELEPORT_BASE: new THREE.Vector3(0.0, 23.0, 122.0),
  OGS_DOME_POS: new THREE.Vector3(-2.5, 23.0, 121.0),
  AO_PAT_LAB_POS: new THREE.Vector3(9.4, 23.0, 126.2),
  USER_HUB_POS: new THREE.Vector3(-44.0, 14.5, 168.0),
  GATEWAY_SAT_POS: new THREE.Vector3(-12.0, 152.0, 120.0),
  DATA_CENTER_POS: new THREE.Vector3(24.0, 162.0, 114.0),
  DATA_CENTER_TURRET: new THREE.Vector3(17.6, 161.4, 114.0),
  OPT_EMITTER_POS: new THREE.Vector3(-2.5, 29.8, 121.0),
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
    new THREE.Vector3(14.5, 134.0, 108.0),
    new THREE.Vector3(10.2, 102.0, 101.0),
    new THREE.Vector3( 6.4,  68.0,  94.5),
    new THREE.Vector3( 3.2,  39.5,  88.0),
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
   * streaking through Mount Everest's 3D Alpine Snow Titles toward the Diamond Heart.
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
  // PHASE A1: IDLE FALLBACK VIEW OF HIGH-ALTITUDE OGS OBSERVATORY
  // --------------------------------------------------------------------------
  function updateIdleFrame(t) {
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    droneWorldPos.copy(FSO_ANCHORS.OPT_EMITTER_POS);
    currentCamPos.set(
      FSO_ANCHORS.TELEPORT_BASE.x + Math.sin(t * 0.22) * 14.0 + state.smoothMouseX * 3.0,
      FSO_ANCHORS.TELEPORT_BASE.y + 12.5 - state.smoothMouseY * 2.0,
      FSO_ANCHORS.TELEPORT_BASE.z + 24.0 + portraitT * 8.0
    );
    currentLookPos.set(
      FSO_ANCHORS.TELEPORT_BASE.x + 2.0,
      FSO_ANCHORS.TELEPORT_BASE.y + 4.0,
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
   * Snaps camera cleanly to the User Medical Hub & Subterranean 1,550 nm Fiber
   * Backbone right behind the cloud dissolve from the Paper Airplane Prologue!
   */
  function captureTakeoffStart(curDronePos, fromPrologueCut = false) {
    void curDronePos;
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    if (fromPrologueCut) {
      currentCamPos.set(
        FSO_ANCHORS.USER_HUB_POS.x - 10.0,
        FSO_ANCHORS.USER_HUB_POS.y + 22.0,
        FSO_ANCHORS.USER_HUB_POS.z + 20.0 + portraitT * 8.0
      );
      currentLookPos.set(
        FSO_ANCHORS.USER_HUB_POS.x + 12.0,
        FSO_ANCHORS.USER_HUB_POS.y + 4.5,
        FSO_ANCHORS.USER_HUB_POS.z - 14.0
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
  //   Stage 1 (0.000–0.165): Subterranean 1,550 nm Fiber Backbone -> OGS Complex
  //   Stage 2 (0.165–0.340): Adaptive Optics (19-Segment Deformable Mirror + WFS)
  //                          & PAT (Fast Steering Mirrors) -> OGS Telescope Dome
  //   Stage 3 (0.340–0.545): PAT Beacon + 1,550 nm FSO Volumetric Laser Uplink
  //                          Ascent from Alpine Ridge -> LEO Gateway Satellite
  //   Stage 4 (0.545–0.725): OISL Inter-Satellite Mesh -> Realistic Modular Space
  //                          Data Center (Zero Heart on Top!)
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
      // STAGE 1: User Medical Hub -> Subterranean 1,550 nm Optical Fiber Backbone -> OGS Complex
      takeoffStage = 'fiber_backbone';
      const s1 = smoother01(u / 0.165);

      goalCamPos.set(
        -54.0 + s1 * 72.0,
        36.5 - s1 * 5.2,
        188.0 - s1 * 48.0 + portraitT * 7.0
      );
      goalLookPos.set(
        -32.0 * (1.0 - s1) + FSO_ANCHORS.AO_PAT_LAB_POS.x * s1,
        18.5 * (1.0 - s1) + 25.4 * s1,
        154.0 * (1.0 - s1) + FSO_ANCHORS.AO_PAT_LAB_POS.z * s1
      );
      goalFov = 42.0 - s1 * 4.0;
    } else if (u < 0.340) {
      // STAGE 2: Adaptive Optics (19-Segment Deformable Mirror + Wavefront Sensor)
      //          & PAT (Fast Steering Mirrors) Lab -> Pan along Coudé Relay to OGS Telescope Dome!
      takeoffStage = 'adaptive_optics_pat';
      const s2 = smoother01((u - 0.165) / 0.175);
      const labPhase = smoother01(s2 / 0.58);
      const domeShift = smoother01((s2 - 0.50) / 0.50);

      // Orbit gracefully around the Glass AO/PAT Lab exposing the live Deformable Mirror
      const labAng = 0.52 - labPhase * 1.15;
      const labRad = 11.4 + portraitT * 3.8 + domeShift * 7.5;
      const labCamX = FSO_ANCHORS.AO_PAT_LAB_POS.x + Math.sin(labAng) * labRad;
      const labCamY = 28.4 + labPhase * 2.2 + domeShift * 8.2;
      const labCamZ = FSO_ANCHORS.AO_PAT_LAB_POS.z + Math.cos(labAng) * labRad;

      // Transition smoothly over to hero framing of the OGS Geodesic Dome & Concave Primary Mirror
      const domeCamX = FSO_ANCHORS.OGS_DOME_POS.x + 11.5 + portraitT * 3.2;
      const domeCamY = 34.8;
      const domeCamZ = FSO_ANCHORS.OGS_DOME_POS.z + 17.5 + portraitT * 4.5;

      goalCamPos.set(
        labCamX * (1.0 - domeShift) + domeCamX * domeShift,
        labCamY * (1.0 - domeShift) + domeCamY * domeShift,
        labCamZ * (1.0 - domeShift) + domeCamZ * domeShift
      );
      goalLookPos.set(
        FSO_ANCHORS.AO_PAT_LAB_POS.x * (1.0 - domeShift) + FSO_ANCHORS.OGS_DOME_POS.x * domeShift,
        25.6 * (1.0 - domeShift) + 29.0 * domeShift,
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

      const spiralAng = 0.58 - s3 * 1.15;
      const orbitRad = 21.0 + Math.sin(s3 * Math.PI) * 14.0 + portraitT * 7.5;

      goalCamPos.set(
        beamX + Math.sin(spiralAng) * orbitRad,
        beamY + 4.5 - s3 * 2.0,
        beamZ + Math.cos(spiralAng) * orbitRad
      );
      goalLookPos.set(
        beamX - s3 * 1.5,
        beamY + (1.0 - s3) * 8.0,
        beamZ
      );
      goalFov = 41.0 + Math.sin(s3 * Math.PI) * 4.5;
      camRollGoal = Math.sin(s3 * Math.PI) * 0.035;
    } else if (u < 0.725) {
      // STAGE 4: All-Optical Gateway Satellite -> OISL Laser Mesh -> Realistic Modular Space Data Center
      takeoffStage = 'oisl_datacenter';
      const s4 = smoother01((u - 0.545) / 0.180);

      const panT = smoother01(s4 / 0.62);
      const orbitAng = -0.58 + s4 * 1.24;
      const orbitRad = 28.0 + Math.sin(s4 * Math.PI) * 11.0 + portraitT * 9.5;

      const focusX =
        FSO_ANCHORS.GATEWAY_SAT_POS.x * (1.0 - panT) + FSO_ANCHORS.DATA_CENTER_POS.x * panT;
      const focusY =
        FSO_ANCHORS.GATEWAY_SAT_POS.y * (1.0 - panT) + FSO_ANCHORS.DATA_CENTER_POS.y * panT;
      const focusZ =
        FSO_ANCHORS.GATEWAY_SAT_POS.z * (1.0 - panT) + FSO_ANCHORS.DATA_CENTER_POS.z * panT;

      goalCamPos.set(
        focusX + Math.sin(orbitAng) * orbitRad,
        focusY + 4.0 + Math.sin(s4 * Math.PI) * 5.5,
        focusZ + Math.cos(orbitAng) * orbitRad
      );
      goalLookPos.set(focusX, focusY - 0.6, focusZ);
      goalFov = 39.0 - Math.sin(s4 * Math.PI) * 2.5;
      camRollGoal = -Math.sin(s4 * Math.PI) * 0.028;
    } else {
      // STAGE 5: Supercharged Return Downlink Laser + WebGPU TSL 3D Volumetric Real Fire Plunging to Everest!
      takeoffStage = wEntry > 0.08 ? 'everest_entry' : 'volumetric_return_plunge';
      const s5 = smoother01((u - 0.725) / 0.275);

      const sideRight = (8.8 + portraitT * 2.8) * (1.0 - s5 * 0.65);
      const sideUp = 2.6 + Math.sin(s5 * Math.PI) * 2.2;
      const sideBack = -12.5 - s5 * 3.5;

      goalCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveRight, sideRight)
        .addScaledVector(diveUp, sideUp)
        .addScaledVector(diveTangent, sideBack);

      goalLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, 4.5);

      goalFov = 42.0 + Math.sin(s5 * Math.PI) * 4.0;
      camRollGoal = Math.sin(s5 * Math.PI) * 0.04;

      // Subtle atmospheric entry turbulence vibration during peak volumetric fire
      const fireVib =
        smoother01((u - 0.76) / 0.06) * (1.0 - smoother01((u - 0.89) / 0.07)) * 0.025;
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

        // Enforce generous separation behind the returning photonic fire pulse
        tmpV4.subVectors(goalCamPos, droneWorldPos);
        const sepDist = tmpV4.length();
        const minSafeSep = 8.2;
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
    //    • When camera is near Alpine OGS (y < 68), Mount Everest terrain is visible
    //    • As camera climbs into LEO (y > 72), 2K ESRI Earth & Rayleigh Halo take over
    //    • As Volumetric Fire Return plunges below y < 105, Everest terrain re-emerges!
    const camAltitudeSpace = clamp01((currentCamPos.y - 58.0) / 42.0);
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
  // PHASE B: MOUNT EVEREST RETURN BEAM FLIGHT -> 3D SNOW TITLES -> DIAMOND HEART
  // --------------------------------------------------------------------------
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
    let droneScaleTarget = 1.0;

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

      const coreHide = sineInOut01((fb - 0.18) / 0.34);
      droneWorldPos.y -= coreHide * 1.45;
      droneScaleTarget = 1.0 * (1.0 - coreHide);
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
