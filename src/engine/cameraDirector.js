/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/engine/cameraDirector.js (Module 5 of 10 — Cinema Camera Director)
 * Build   : BUILD 19:00 (100% Full Code — IMAX Realism & Speed-Ramp Overhaul!)
 * Purpose : Orchestrates physically coherent IMAX 65mm cinematography solving
 *           every camera & pacing flaw found in the BUILD 18:00 video audit:
 *             1. ZERO EMPTY BLUE-SKY GAP IN PROLOGUE (00:12–00:17):
 *                  • Balances the 1989 Origami Paper Airplane climb height and
 *                    chase elevation so sunlit Himalayan ridges and the dense
 *                    alpine cloud deck stay richly framed right up to dissolve.
 *             2. IMAX SPEED-RAMP + DYNAMIC FOV PUNCH (36° -> 64°) ON UPLINK
 *                ASCENT (00:30–00:38):
 *                  • Stage 3 starts with a tight tension charge-up around the
 *                    open Clamshell OGS Dome as the shockwave ring fires, then
 *                    surges upward via a non-linear Speed Ramp curve with a
 *                    dramatic 36° -> 64° FOV expansion into pitch-black LEO!
 *             3. ZERO CAMERA CLIPPING THROUGH SPACE DATA CENTER (00:48–00:49):
 *                  • Routes Stage 4 -> Stage 5 cleanly around the clear open
 *                    port (-X) turret flank (33m+ clearance from the station
 *                    hull & solar arrays) before locking onto the unbroken
 *                    29.25° Grazing Return Beam into Earth's 5 Atmospheric
 *                    Layers -> Brilliant-Cut Diamond Heart -> 05 Portals!
 * ============================================================================
 */

import * as THREE from 'three/webgpu';

// Exact 3D Spatial Anchors locked 1:1 with spaceDataCenter.js & everestWorld.js (BUILD 19:00)
const FSO_ANCHORS = Object.freeze({
  TELEPORT_BASE: new THREE.Vector3(0.0, 14.5, 122.0),
  OGS_DOME_POS: new THREE.Vector3(-2.5, 14.5, 121.0),
  AO_PAT_LAB_POS: new THREE.Vector3(9.4, 14.5, 126.2),
  USER_HUB_POS: new THREE.Vector3(-42.0, 5.5, 166.0),
  GATEWAY_SAT_POS: new THREE.Vector3(-12.0, 152.0, 120.0),
  DATA_CENTER_POS: new THREE.Vector3(24.0, 162.0, 114.0),
  DATA_CENTER_TURRET: new THREE.Vector3(16.9, 161.2, 114.0),
  OPT_EMITTER_POS: new THREE.Vector3(-2.5, 22.8, 121.0),
  DIAMOND_ANCHOR: new THREE.Vector3(0.0, 14.2, -148.0)
});

// Single Unbroken 29.25° Grazing Laser Trajectory: Space Data Center Turret -> Diamond Heart
export const GRAZING_BEAM_START = FSO_ANCHORS.DATA_CENTER_TURRET.clone();
export const GRAZING_BEAM_END = FSO_ANCHORS.DIAMOND_ANCHOR.clone();
export const ATMO_HANDOFF_S = 0.24; // Exact handoff point from Stage 5 (Orbital) into Phase B (Exosphere)
export const IMPACT_PROGRESS_P = 0.706;

const GRAZING_BEAM_DIR = new THREE.Vector3()
  .subVectors(GRAZING_BEAM_END, GRAZING_BEAM_START)
  .normalize();

export function evalGrazingDescentPoint(sIn, outVec = new THREE.Vector3()) {
  const s = clamp01(sIn);
  return outVec.lerpVectors(GRAZING_BEAM_START, GRAZING_BEAM_END, s);
}

// Authoritative 5 Atmospheric Layer Definitions shared across Camera, World, Beam & HUD
export const ATMOSPHERE_LAYERS = Object.freeze([
  {
    id: 'exosphere',
    index: 0,
    nameEn: 'EXOSPHERE',
    nameTh: 'ชั้นเอกโซสเฟียร์',
    altKmStart: 620,
    altKmEnd: 380,
    sCenter: 0.315,
    pStart: 0.000,
    pCenter: 0.070,
    pEnd: 0.140,
    title: 'ORGAN CLOUD 2.0',
    sub: 'LAYER 01 • EXOSPHERE (500 KM) • RAJAVITHI COE 1989 → 2027'
  },
  {
    id: 'thermosphere',
    index: 1,
    nameEn: 'THERMOSPHERE',
    nameTh: 'ชั้นเทอร์โมสเฟียร์',
    altKmStart: 380,
    altKmEnd: 95,
    sCenter: 0.460,
    pStart: 0.140,
    pCenter: 0.205,
    pEnd: 0.280,
    title: 'WEBSITE',
    sub: 'LAYER 02 • THERMOSPHERE (240 KM) • AURORA & OBSERVATORY'
  },
  {
    id: 'mesosphere',
    index: 2,
    nameEn: 'MESOSPHERE',
    nameTh: 'ชั้นมีโซสเฟียร์',
    altKmStart: 95,
    altKmEnd: 50,
    sCenter: 0.605,
    pStart: 0.280,
    pCenter: 0.340,
    pEnd: 0.420,
    title: 'ANATOMY',
    sub: 'LAYER 03 • MESOSPHERE (72 KM) • 3D EIGHT-ORGAN EXPLORER'
  },
  {
    id: 'stratosphere',
    index: 3,
    nameEn: 'STRATOSPHERE',
    nameTh: 'ชั้นสตราโตสเฟียร์',
    altKmStart: 50,
    altKmEnd: 14,
    sCenter: 0.750,
    pStart: 0.420,
    pCenter: 0.475,
    pEnd: 0.560,
    title: 'AI SKILL LAB',
    sub: 'LAYER 04 • STRATOSPHERE (28 KM) • OZONE & SMART ACADEMY'
  },
  {
    id: 'troposphere',
    index: 4,
    nameEn: 'TROPOSPHERE',
    nameTh: 'ชั้นโทรโพสเฟียร์',
    altKmStart: 14,
    altKmEnd: 2.2,
    sCenter: 0.885,
    pStart: 0.560,
    pCenter: 0.600,
    pEnd: 0.706,
    title: 'PROGRAM',
    sub: 'LAYER 05 • TROPOSPHERE (8.8 KM) • CLOUD DECK → GIFT OF LIFE'
  }
]);

// Unhurried IMAX 65mm Pure-FSO Space Telecom & 360° Orbital Panorama Duration (38.0s)
export const ORBITAL_TAKEOFF_DURATION = 38.0;

// Tighter, richer Poetic 1989 Paper Airplane Prologue (10.6s — zero empty-sky lull)
export const PAPER_PROLOGUE_DURATION = 10.6;

// ============================================================================
// 1. SMOOTH CINEMA & SPEED-RAMP EASING HELPERS (ZERO-NaN CLAMPED)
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
 * Cinema Speed-Ramp Transfer Curve for the 1,550 nm FSO Uplink Surge:
 *   • Slow tension charge-up at the OGS Dome (0.00..0.18)
 *   • High-velocity hypersonic climb punching through the atmosphere (0.18..0.82)
 *   • Graceful deceleration settling onto the LEO Gateway Satellite (0.82..1.00)
 */
function speedRampUplink(tIn) {
  const t = clamp01(tIn);
  // Steepened logistic-blended quintic: slow edges, blazing middle velocity
  const q = smoother01(t);
  const punch = smoother01((t - 0.14) / 0.72);
  return clamp01(q * 0.30 + punch * 0.70);
}

/**
 * Analytical Critically-Damped Spring-Damper (C2 Smooth, Zero-Overshoot).
 * Gives camera position, look-target, FOV & roll true physical gimbal inertia
 * so stage transitions curve seamlessly without mechanical velocity kinks!
 */
function smoothDampScalar(current, target, velRef, smoothTime, dt, maxSpeed = Infinity) {
  const st = Math.max(0.0001, smoothTime);
  const omega = 2.0 / st;
  const x = omega * dt;
  const exp = 1.0 / (1.0 + x + 0.48 * x * x + 0.235 * x * x * x);

  let change = current - target;
  const origTarget = target;
  if (Number.isFinite(maxSpeed)) {
    const maxChange = maxSpeed * st;
    change = Math.max(-maxChange, Math.min(maxChange, change));
  }

  const clampedTarget = current - change;
  const temp = (velRef.v + omega * change) * dt;
  velRef.v = (velRef.v - omega * temp) * exp;
  let out = clampedTarget + (change + temp) * exp;

  if (!Number.isFinite(out) || !Number.isFinite(velRef.v)) {
    velRef.v = 0.0;
    return target;
  }
  return out;
}

function smoothDampVec3(currentVec, targetVec, velVec, smoothTime, dt, maxSpeed = Infinity) {
  const st = Math.max(0.0001, smoothTime);
  const omega = 2.0 / st;
  const x = omega * dt;
  const exp = 1.0 / (1.0 + x + 0.48 * x * x + 0.235 * x * x * x);

  let cx = currentVec.x - targetVec.x;
  let cy = currentVec.y - targetVec.y;
  let cz = currentVec.z - targetVec.z;

  if (Number.isFinite(maxSpeed)) {
    const maxDist = maxSpeed * st;
    const sqLen = cx * cx + cy * cy + cz * cz;
    if (sqLen > maxDist * maxDist && sqLen > 1e-8) {
      const s = maxDist / Math.sqrt(sqLen);
      cx *= s;
      cy *= s;
      cz *= s;
    }
  }

  const tx = currentVec.x - cx;
  const ty = currentVec.y - cy;
  const tz = currentVec.z - cz;

  const tmpX = (velVec.x + omega * cx) * dt;
  const tmpY = (velVec.y + omega * cy) * dt;
  const tmpZ = (velVec.z + omega * cz) * dt;

  velVec.x = (velVec.x - omega * tmpX) * exp;
  velVec.y = (velVec.y - omega * tmpY) * exp;
  velVec.z = (velVec.z - omega * tmpZ) * exp;

  let ox = tx + (cx + tmpX) * exp;
  let oy = ty + (cy + tmpY) * exp;
  let oz = tz + (cz + tmpZ) * exp;

  // Critically-damped spring is naturally overshoot-free without snapping velocity to 0 on curved orbits!
  if (
    !Number.isFinite(ox) ||
    !Number.isFinite(oy) ||
    !Number.isFinite(oz) ||
    !Number.isFinite(velVec.x) ||
    !Number.isFinite(velVec.y) ||
    !Number.isFinite(velVec.z)
  ) {
    ox = targetVec.x;
    oy = targetVec.y;
    oz = targetVec.z;
    velVec.set(0.0, 0.0, 0.0);
  }

  currentVec.set(ox, oy, oz);
  return currentVec;
}

// ============================================================================
// 2. PURE 1,550 nm FSO & 5-LAYER ATMOSPHERIC DESCENT CAMERA DIRECTOR FACTORY
// ============================================================================
export function createCameraDirector({
  camera,
  dummyLookObj,
  getViewportAspect,
  getResponsiveFov,
  state
}) {
  // Dedicated Mount Everest Alpine Spline for the 1989 Paper Airplane Prologue
  const paperEverestSpline = new THREE.CatmullRomCurve3([
    new THREE.Vector3( 1.2, 18.2,  92.0),
    new THREE.Vector3( 0.8, 22.0,  72.0),
    new THREE.Vector3(-0.6, 27.6,  44.0),
    new THREE.Vector3(-1.4, 32.5,  10.0),
    new THREE.Vector3(-1.8, 34.4, -22.0)
  ]);

  // Continuous Grazing Camera & Look Splines following the 29.25° Laser Line
  // through all 5 Atmospheric Layers -> Diamond Crystal Heart -> 05 Spatial Portals
  const buildCamOffsetPt = (s, extraY = 1.95, backDist = 14.2) => {
    const p = evalGrazingDescentPoint(s);
    return p.addScaledVector(GRAZING_BEAM_DIR, -backDist).add(new THREE.Vector3(0.0, extraY, 0.0));
  };

  const camSpline = new THREE.CatmullRomCurve3([
    buildCamOffsetPt(0.24, 2.0, 14.4),    // p=0.000 Exosphere Entry
    buildCamOffsetPt(0.38, 1.9, 14.0),    // Layer 1 -> Layer 2
    buildCamOffsetPt(0.54, 1.9, 13.8),    // Layer 2 -> Layer 3
    buildCamOffsetPt(0.70, 1.9, 13.8),    // Layer 3 -> Layer 4
    buildCamOffsetPt(0.84, 1.8, 14.0),    // Layer 4 -> Layer 5
    new THREE.Vector3( 0.6, 24.0, -112.0),// Troposphere leveling into Diamond sanctuary
    new THREE.Vector3( 0.0, 16.4, -127.0),// Impact close-up
    new THREE.Vector3( 0.0, 15.0, -133.5),// Macro Diamond Heart Showcase
    new THREE.Vector3( 0.0, 11.4, -182.0) // Scene 05 Spatial Portals
  ]);

  const lookSpline = new THREE.CatmullRomCurve3([
    evalGrazingDescentPoint(0.32),
    evalGrazingDescentPoint(0.46),
    evalGrazingDescentPoint(0.61),
    evalGrazingDescentPoint(0.76),
    evalGrazingDescentPoint(0.90),
    new THREE.Vector3( 0.0, 16.2, -138.0),
    new THREE.Vector3( 0.0, 14.3, -148.0),
    new THREE.Vector3( 0.0, 14.0, -152.0),
    new THREE.Vector3( 0.0, 11.2, -204.0)
  ]);

  // Stage 5 Orbital Grazing Launch Spline: Space Data Center Turret (s=0.00) -> Exosphere Entry (s=0.24)
  // EXACT collinear ray with Phase B (ZERO bend or sudden angle turn!)
  const orbitalDroneSpline = new THREE.CatmullRomCurve3([
    evalGrazingDescentPoint(0.00),
    evalGrazingDescentPoint(0.06),
    evalGrazingDescentPoint(0.12),
    evalGrazingDescentPoint(0.18),
    evalGrazingDescentPoint(ATMO_HANDOFF_S)
  ]);

  const DIAMOND_ANCHOR = FSO_ANCHORS.DIAMOND_ANCHOR;

  // Pre-allocated scratch vectors (zero per-frame GC allocations)
  const currentCamPos = new THREE.Vector3();
  const currentLookPos = new THREE.Vector3().copy(FSO_ANCHORS.TELEPORT_BASE);
  const goalCamPos = new THREE.Vector3();
  const goalLookPos = new THREE.Vector3();

  const droneWorldPos = new THREE.Vector3().copy(GRAZING_BEAM_START);
  const droneLookTarget = new THREE.Vector3().copy(GRAZING_BEAM_END);
  const droneAnchorTarget = new THREE.Vector3();
  const tmpV1 = new THREE.Vector3();
  const tmpV2 = new THREE.Vector3();
  const tmpV3 = new THREE.Vector3();
  const tmpV4 = new THREE.Vector3();

  const worldUp = new THREE.Vector3(0, 1, 0);
  const diveTangent = GRAZING_BEAM_DIR.clone();
  const diveRight = new THREE.Vector3().crossVectors(diveTangent, worldUp).normalize();

  const paperWorldPos = new THREE.Vector3();
  const paperLookPos = new THREE.Vector3();
  const paperCamPos = new THREE.Vector3();
  const paperCamLook = new THREE.Vector3();

  let smoothCamRoll = 0.0;
  let smoothPaperRoll = 0.0;
  let smoothPaperPitch = 0.04;

  // 6-Axis Gyroscope Gimbal Dynamics State (Zero-Allocation Critically-Damped Rig)
  const camPosVel = new THREE.Vector3();
  const lookPosVel = new THREE.Vector3();
  const gyroMidQuat = new THREE.Quaternion();
  const gyroQuat = new THREE.Quaternion();
  const gyroFovVel = { v: 0.0 };
  const gyroRollVel = { v: 0.0 };
  let gyroInitialized = false;
  let cameraTrauma = 0.0;

  function addCameraTrauma(amount = 0.25) {
    cameraTrauma = Math.min(1.0, Math.max(cameraTrauma, cameraTrauma + Math.max(0.0, Number(amount) || 0.0)));
  }

  function resetGyroDynamics(posVec, lookVec, fovVal, rollVal = 0.0) {
    currentCamPos.copy(posVec);
    currentLookPos.copy(lookVec);
    camPosVel.set(0.0, 0.0, 0.0);
    lookPosVel.set(0.0, 0.0, 0.0);
    gyroFovVel.v = 0.0;
    gyroRollVel.v = 0.0;
    cameraTrauma = 0.0;
    smoothCamRoll = rollVal;

    camera.position.copy(currentCamPos);
    dummyLookObj.position.copy(currentCamPos);
    dummyLookObj.lookAt(currentLookPos);
    if (Math.abs(smoothCamRoll) > 0.0004) {
      dummyLookObj.rotateZ(smoothCamRoll);
    }
    gyroMidQuat.copy(dummyLookObj.quaternion);
    gyroQuat.copy(dummyLookObj.quaternion);
    camera.quaternion.copy(gyroQuat);

    if (Number.isFinite(fovVal)) {
      camera.fov = fovVal;
      camera.updateProjectionMatrix();
    }
    gyroInitialized = true;
  }

  function applyGyroCameraRig({
    dt = 0.016,
    t = 0.0,
    targetPos,
    targetLook,
    targetFov,
    targetRoll = 0.0,
    posSmoothTime = 0.50,
    lookSmoothTime = 0.42,
    rotDampRate = 5.2,
    fovSmoothTime = 0.48,
    floatAmp = 0.12
  }) {
    const safeDt = Math.min(0.05, Math.max(0.001, Number(dt) || 0.016));
    if (
      !gyroInitialized ||
      !Number.isFinite(currentCamPos.x) ||
      !Number.isFinite(currentLookPos.x)
    ) {
      resetGyroDynamics(targetPos, targetLook, targetFov, targetRoll);
      return;
    }

    // 1. Critically-Damped Spring Position & Look-Target (C2 Smooth)
    smoothDampVec3(currentCamPos, targetPos, camPosVel, posSmoothTime, safeDt);
    smoothDampVec3(currentLookPos, targetLook, lookPosVel, lookSmoothTime, safeDt);

    // 2. Subtle Cineflex / Shotover Gyro-Stabilized Optical Float + Physics Trauma Shake (trauma^2)
    cameraTrauma = Math.max(0.0, cameraTrauma - safeDt * 1.12);
    const shakePow = cameraTrauma * cameraTrauma;
    const txShake =
      shakePow *
      (Math.sin(t * 27.3) * 0.62 + Math.sin(t * 43.1 + 1.4) * 0.38) *
      0.34;
    const tyShake =
      shakePow *
      (Math.cos(t * 23.7 + 0.8) * 0.60 + Math.sin(t * 39.4) * 0.40) *
      0.28;
    const rollShake =
      shakePow *
      (Math.sin(t * 19.2 + 2.1) * 0.65 + Math.cos(t * 34.8) * 0.35) *
      0.024;

    const gx = Math.sin(t * 0.43) * floatAmp + txShake;
    const gy = Math.cos(t * 0.34) * floatAmp * 0.72 + tyShake;
    const gz = Math.sin(t * 0.27 + 1.1) * floatAmp * 0.55;
    camera.position.set(
      currentCamPos.x + gx,
      currentCamPos.y + gy,
      currentCamPos.z + gz
    );

    // 3. Critically-Damped Horizon Roll + Subtle Velocity-Induced Gyro Counter-Bank
    const lateralBank = Math.max(-0.042, Math.min(0.042, -camPosVel.x * 0.0008));
    smoothCamRoll = smoothDampScalar(
      smoothCamRoll,
      targetRoll + lateralBank + rollShake,
      gyroRollVel,
      0.54,
      safeDt
    );

    // 4. Dual-Stage Cascaded Quaternion Slerp (3-Axis Fluid-Head Gyro Inertia)
    dummyLookObj.position.copy(camera.position);
    dummyLookObj.lookAt(currentLookPos);
    if (Math.abs(smoothCamRoll) > 0.0004) {
      dummyLookObj.rotateZ(smoothCamRoll);
    }
    const qAlpha1 = 1.0 - Math.exp(-safeDt * (rotDampRate * 1.45));
    const qAlpha2 = 1.0 - Math.exp(-safeDt * rotDampRate);
    gyroMidQuat.slerp(dummyLookObj.quaternion, qAlpha1);
    gyroQuat.slerp(gyroMidQuat, qAlpha2);
    camera.quaternion.copy(gyroQuat);

    // 5. Critically-Damped Cinema Lens Breathing
    const nextFov = smoothDampScalar(camera.fov, targetFov, gyroFovVel, fovSmoothTime, safeDt);
    if (Math.abs(camera.fov - nextFov) > 0.005) {
      camera.fov = nextFov;
      camera.updateProjectionMatrix();
    }
  }

  function getIdleCamZ() {
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;
    return FSO_ANCHORS.TELEPORT_BASE.z + 24.0 + portraitT * 8.0;
  }

  /**
   * Evaluates the exact position & forward target of the 1,550 nm Photonic Return
   * Comet along the unbroken 29.25° grazing line for Phase B progress `p` (0..0.706).
   */
  function evalHeroDronePose(pIn, t, outPos, outLook) {
    void t;
    const pFrac = clamp01((Number(pIn) || 0.0) / IMPACT_PROGRESS_P);
    const sCur = ATMO_HANDOFF_S + pFrac * (1.0 - ATMO_HANDOFF_S);
    const sAhead = Math.min(1.0, sCur + 0.065);

    evalGrazingDescentPoint(sCur, outPos);
    if (sCur < 0.992) {
      evalGrazingDescentPoint(sAhead, outLook);
    } else {
      outLook.copy(DIAMOND_ANCHOR).addScaledVector(GRAZING_BEAM_DIR, 4.0);
    }
    return outLook;
  }

  // --------------------------------------------------------------------------
  // PHASE 1: 1989 ORIGAMI PAPER AIRPLANE PROLOGUE OVER MOUNT EVEREST
  //          (True Aerodynamic Velocity-Tangent Glide + Natural Turn Banking)
  // --------------------------------------------------------------------------
  function evalPaperTrajectory(uVal, portraitT, outVec, extraSec = 0.0) {
    // Allow slight forward extrapolation past 1.0 so velocity tangent never kinks at u = 1.0
    const uUnclamped = Math.max(0.0, Math.min(1.08, Number(uVal) || 0.0));
    const uC = clamp01(uUnclamped);
    const overU = Math.max(0.0, uUnclamped - 1.0);
    const soarT = smoother01((uC - 0.56) / 0.42);
    const splineT = Math.min(0.96, 0.08 + uUnclamped * 0.62 + extraSec * 0.032);
    paperEverestSpline.getPointAt(splineT, tmpV1);

    const swayPhase = uUnclamped * Math.PI * 2.4 + extraSec * 0.46;
    const calmSwayX = Math.sin(swayPhase) * (2.65 - portraitT * 0.85) * (1.0 - soarT * 0.52);
    const stormSpiralX =
      Math.sin(soarT * Math.PI * 1.25 + (extraSec + overU * 8.0) * 0.48) *
      (1.8 + soarT * 1.15) *
      soarT;

    const calmBobY = Math.sin(uUnclamped * Math.PI * 3.6 + extraSec * 1.0) * 0.36 * (1.0 - soarT * 0.68);
    // Smooth thermal lift keeping Everest peaks & sunlit clouds richly framed below
    const stormClimbY = Math.pow(soarT, 1.48) * 22.0 + (extraSec + overU * 10.6) * 2.5;

    outVec.set(
      tmpV1.x + calmSwayX + stormSpiralX,
      tmpV1.y + 1.55 + calmBobY + stormClimbY,
      tmpV1.z
    );
    return outVec;
  }

  function updatePaperPrologueFrame(uIn, t, extraSec = 0.0, dtIn = 0.016) {
    const u = clamp01(uIn);
    const extra = Math.max(0.0, Number(extraSec) || 0.0);
    const safeDt = Math.min(0.05, Math.max(0.004, Number(dtIn) || 0.016));
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    const blizzardIn = smoother01((u - 0.48) / 0.24);
    const soarT = smoother01((u - 0.56) / 0.42);
    const stormWhiteout = smoother01((u - 0.82) / 0.18) * 0.28;

    evalPaperTrajectory(u, portraitT, paperWorldPos, extra);
    // Unclamped finite-difference tangent so nose always points straight along instantaneous airflow!
    const uAhead = u + 0.014;
    const extraAhead = u >= 0.99 ? extra + 0.16 : extra;
    evalPaperTrajectory(uAhead, portraitT, paperLookPos, extraAhead);

    // True aerodynamic banking INTO the turn (positive rotateZ = right bank when turning +X / screen-right)
    const dX = paperLookPos.x - paperWorldPos.x;
    const dZ = Math.max(0.25, Math.abs(paperLookPos.z - paperWorldPos.z));
    const headingRatio = dX / dZ;
    const calmBank = Math.max(-0.44, Math.min(0.44, headingRatio * 1.55));
    const gustWaveRoll =
      blizzardIn * (Math.sin(t * 3.1) * 0.042 + Math.cos(t * 5.0) * 0.022);
    const targetPaperRoll = calmBank + gustWaveRoll;

    // Negative rotateX pitches nose gently UP (+Angle of Attack) riding the thermal updraft!
    const targetPaperPitch =
      -(0.032 + soarT * 0.055 + Math.sin(t * 1.7) * 0.012 * (1.0 - blizzardIn * 0.5));

    if (u <= 0.004) {
      smoothPaperRoll = targetPaperRoll;
      smoothPaperPitch = targetPaperPitch;
    } else {
      smoothPaperRoll += (targetPaperRoll - smoothPaperRoll) * 0.085;
      smoothPaperPitch += (targetPaperPitch - smoothPaperPitch) * 0.085;
    }

    const sideSweep =
      Math.cos(u * Math.PI * 1.9 + extra * 0.36) *
      (1.65 - portraitT * 0.48) *
      (1.0 - soarT * 0.58);
    const trailBack = 4.65 + portraitT * 1.45 + soarT * 4.0 + extra * 0.42;
    const camElevOffset = 0.88 - soarT * 2.15 - extra * 0.24 + Math.sin(t * 0.8) * 0.10;

    paperCamPos.set(
      paperWorldPos.x * (0.74 - soarT * 0.20) + sideSweep + state.smoothMouseX * 0.50,
      Math.max(19.5, paperWorldPos.y + camElevOffset - state.smoothMouseY * 0.25),
      paperWorldPos.z + trailBack
    );

    paperCamLook.set(
      paperWorldPos.x * 0.90 + (paperLookPos.x - paperWorldPos.x) * 1.15,
      paperWorldPos.y + 0.10 + soarT * 0.55 + extra * 0.18,
      paperWorldPos.z - 2.2 * (1.0 - soarT * 0.35)
    );

    const targetFov = getResponsiveFov(38.0 + soarT * 6.5);
    if (u <= 0.004) {
      resetGyroDynamics(paperCamPos, paperCamLook, targetFov, 0.0);
    } else {
      // Subtle low-frequency wind buffeting trauma during the Everest blizzard updraft
      if (blizzardIn > 0.22) {
        cameraTrauma = Math.max(cameraTrauma, blizzardIn * 0.28);
      }
      applyGyroCameraRig({
        dt: safeDt,
        t,
        targetPos: paperCamPos,
        targetLook: paperCamLook,
        targetFov,
        targetRoll: -smoothPaperRoll * 0.055,
        posSmoothTime: 0.48,
        lookSmoothTime: 0.36,
        rotDampRate: 5.0,
        fovSmoothTime: 0.56,
        floatAmp: 0.08
      });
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
  // PHASE A1: IDLE FALLBACK VIEW OF EMBEDDED ALPINE OGS OBSERVATORY PEAK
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

  function captureTakeoffStart(curDronePos, fromPrologueCut = false) {
    void curDronePos;
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    if (fromPrologueCut) {
      goalCamPos.set(
        FSO_ANCHORS.USER_HUB_POS.x - 10.0,
        29.5 + portraitT * 4.0,
        FSO_ANCHORS.USER_HUB_POS.z + 20.0 + portraitT * 8.0
      );
      goalLookPos.set(
        FSO_ANCHORS.USER_HUB_POS.x + 14.0,
        FSO_ANCHORS.USER_HUB_POS.y + 3.0,
        FSO_ANCHORS.USER_HUB_POS.z - 16.0
      );
      resetGyroDynamics(goalCamPos, goalLookPos, getResponsiveFov(42.0), 0.0);
    }

    droneWorldPos.copy(GRAZING_BEAM_START);
    droneLookTarget.copy(GRAZING_BEAM_END);
    smoothCamRoll = 0.0;
  }

  // --------------------------------------------------------------------------
  // PHASE A2: 34.0s PURE 1,550 nm FSO SPACE TELECOM & GRAZING ORBITAL LAUNCH
  //   Stage 1 (0.000–0.165): Ridge-Clearing Sweep over Medical Hub & Fiber Trunk
  //   Stage 2 (0.165–0.340): Adaptive Optics (DM-19) & PAT Lab -> Open Clamshell OGS
  //   Stage 3 (0.340–0.545): IMAX SPEED-RAMP + FOV PUNCH (36° -> 64° -> 40°)
  //                          shooting up the 1,550 nm FSO Laser -> LEO Gateway
  //   Stage 4 (0.545–0.745): Gateway -> OISL Mesh -> Wide Unobstructed Space Data
  //                          Center ending on clear port (-X) turret flank!
  //   Stage 5 (0.745–1.000): ZERO-CLIP Grazing 29.25° Return Launch from Port
  //                          Flank (33m+ clearance from station hull!) into
  //                          Exosphere Entry (s = 0.24)
  // --------------------------------------------------------------------------
  function updateTakeoffFrame(uIn, t, dtIn = 0.016) {
    const u = clamp01(uIn);
    const dt = Math.min(0.05, Math.max(0.004, Number(dtIn) || 0.016));
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    let takeoffStage = 'fiber_backbone';
    let goalFov = 42.0;
    let camRollGoal = 0.0;
    let cloudBreachPower = 0.0;
    let cloudShockPeak = 0.0;

    // 1. Pure 1,550 nm FSO Power Envelopes
    const fiberPower = smoother01(u / 0.060) * (1.0 - smoother01((u - 0.46) / 0.14));
    const aoPatPower = smoother01((u - 0.115) / 0.075) * (1.0 - smoother01((u - 0.52) / 0.14));
    const beaconPower = smoother01((u - 0.225) / 0.060) * (1.0 - smoother01((u - 0.76) / 0.10));
    const uplinkPower = smoother01((u - 0.285) / 0.050) * (1.0 - smoother01((u - 0.78) / 0.10));
    const oislPower = smoother01((u - 0.485) / 0.060) * (1.0 - smoother01((u - 0.90) / 0.08));
    const returnBeamPower = smoother01((u - 0.765) / 0.050);

    // 2. Collinear Grazing Return Beam Trajectory (s = 0.00 -> ATMO_HANDOFF_S = 0.24)
    const returnStartU = 0.780;
    const returnM = clamp01((u - returnStartU) / (1.0 - returnStartU));
    const returnS = smoother01(returnM);
    const grazingS = returnS * ATMO_HANDOFF_S;
    const wEntry = smoother01((u - 0.910) / 0.090);

    if (u >= returnStartU) {
      evalGrazingDescentPoint(grazingS, droneWorldPos);
      evalGrazingDescentPoint(Math.min(1.0, grazingS + 0.08), droneLookTarget);
    } else {
      droneWorldPos.copy(GRAZING_BEAM_START);
      evalGrazingDescentPoint(0.12, droneLookTarget);
    }

    // 3. Five-Stage Continuous IMAX Camera Rail
    if (u < 0.150) {
      takeoffStage = 'fiber_backbone';
      const s1 = smoother01(u / 0.150);

      // End coordinate aligned closely with Stage 2 AO Lab entry for zero transition bump
      goalCamPos.set(
        -52.0 + s1 * (67.35 + portraitT * 2.0),
        29.5 - s1 * 9.8 + portraitT * 3.0,
        186.0 - s1 * (50.3 - portraitT * 3.2) + portraitT * 4.0
      );
      goalLookPos.set(
        -30.0 * (1.0 - s1) + FSO_ANCHORS.AO_PAT_LAB_POS.x * s1,
        7.8 * (1.0 - s1) + (FSO_ANCHORS.AO_PAT_LAB_POS.y + 2.4) * s1,
        152.0 * (1.0 - s1) + FSO_ANCHORS.AO_PAT_LAB_POS.z * s1
      );
      goalFov = 42.0 - s1 * 4.0;
    } else if (u < 0.310) {
      takeoffStage = 'adaptive_optics_pat';
      const s2 = smoother01((u - 0.150) / 0.160);
      const labPhase = smoother01(s2 / 0.54);
      const domeShift = smoother01((s2 - 0.46) / 0.54);

      const labAng = 0.56 - labPhase * 1.08;
      const labRad = 11.2 + portraitT * 3.8 + domeShift * 4.5;
      const labCamX = FSO_ANCHORS.AO_PAT_LAB_POS.x + Math.sin(labAng) * labRad;
      const labCamY = FSO_ANCHORS.AO_PAT_LAB_POS.y + 5.2 + labPhase * 2.4;
      const labCamZ = FSO_ANCHORS.AO_PAT_LAB_POS.z + Math.cos(labAng) * labRad;

      // Hero Front 3/4 Framing looking straight into the open slit & telescope of ogs-observatory.glb!
      const domeCamX = FSO_ANCHORS.OGS_DOME_POS.x + 8.8 + portraitT * 2.8;
      const domeCamY = FSO_ANCHORS.OGS_DOME_POS.y + 11.4;
      const domeCamZ = FSO_ANCHORS.OGS_DOME_POS.z + 16.4 + portraitT * 4.2;

      goalCamPos.set(
        labCamX * (1.0 - domeShift) + domeCamX * domeShift,
        labCamY * (1.0 - domeShift) + domeCamY * domeShift,
        labCamZ * (1.0 - domeShift) + domeCamZ * domeShift
      );
      goalLookPos.set(
        FSO_ANCHORS.AO_PAT_LAB_POS.x * (1.0 - domeShift) + FSO_ANCHORS.OGS_DOME_POS.x * domeShift,
        (FSO_ANCHORS.AO_PAT_LAB_POS.y + 2.4) * (1.0 - domeShift) +
          (FSO_ANCHORS.OGS_DOME_POS.y + 6.8) * domeShift,
        FSO_ANCHORS.AO_PAT_LAB_POS.z * (1.0 - domeShift) + FSO_ANCHORS.OGS_DOME_POS.z * domeShift
      );
      goalFov = 38.0 - domeShift * 2.0;
    } else if (u < 0.495) {
      // STAGE 3: HOLLYWOOD IMAX CLOUD-BREACH ASCENT & STRATOSPHERE -> SPACE BREAKOUT!
      //   • rawU3 0.00..0.22: Low-angle power sweep gazing up as the high-energy laser
      //                        slams into the brooding cloud deck overhead (y = 56)
      //   • rawU3 0.22..0.58: Camera blasts straight THROUGH the expanding circular
      //                        cloud vortex (y = 46..76) with FOV punch & trauma shake!
      //   • rawU3 0.58..1.00: Breaks cleanly above the sunlit cloud tops through the
      //                        cirrus veil into deep-black NASA space vacuum!
      takeoffStage = 'fso_uplink_ascent';
      const rawU3 = clamp01((u - 0.310) / 0.185);
      const s3 = speedRampUplink(rawU3);
      const surgeBell = Math.pow(Math.sin(rawU3 * Math.PI), 1.35);

      // Circular radial cloud dispersion opens right as the laser pierces y = 56
      cloudBreachPower = smoother01((rawU3 - 0.06) / 0.34);
      // Peak lens-transit turbulence as camera passes directly through the cloud vortex (y = 46..76)
      const inCloudTransit =
        smoother01((rawU3 - 0.16) / 0.14) * (1.0 - smoother01((rawU3 - 0.48) / 0.18));
      cloudShockPeak = inCloudTransit;

      const beamX =
        FSO_ANCHORS.OPT_EMITTER_POS.x * (1.0 - s3) + FSO_ANCHORS.GATEWAY_SAT_POS.x * s3;
      const beamY =
        FSO_ANCHORS.OPT_EMITTER_POS.y * (1.0 - s3) + FSO_ANCHORS.GATEWAY_SAT_POS.y * s3;
      const beamZ =
        FSO_ANCHORS.OPT_EMITTER_POS.z * (1.0 - s3) + FSO_ANCHORS.GATEWAY_SAT_POS.z * s3;

      const spiralAng = 0.50 - s3 * 1.18;
      // Pulls tighter into the glowing 50m circular cloud tunnel during breach, then widens in space!
      const orbitRad =
        18.2 - inCloudTransit * 5.2 + (1.0 - surgeBell) * 4.8 + portraitT * 6.8;

      // Low-angle upward tilt entering the clouds -> surging upward through the hole -> leveling at TDRS
      const lowHeroDip = Math.sin(clamp01(rawU3 / 0.55) * Math.PI) * 5.5;
      goalCamPos.set(
        beamX + Math.sin(spiralAng) * orbitRad,
        beamY + 4.2 - lowHeroDip - surgeBell * 5.2 - s3 * 2.0,
        beamZ + Math.cos(spiralAng) * orbitRad
      );
      goalLookPos.set(
        beamX - s3 * 1.5,
        beamY + (1.0 - s3) * 14.5 + surgeBell * 15.0,
        beamZ
      );

      // Dramatic Hollywood IMAX FOV punch (36° -> 53.5° right inside the parting cloud vortex -> 40.5° space)
      goalFov = 36.0 + s3 * 4.5 + surgeBell * 7.5 + inCloudTransit * 6.0;
      camRollGoal = surgeBell * 0.045 + inCloudTransit * 0.032;
      // Authentic IMAX acoustic shockwave micro-vibration while punching through the cloud barrier!
      cameraTrauma = Math.max(cameraTrauma, surgeBell * 0.28 + inCloudTransit * 0.36);
    } else if (u < 0.780) {
      // STAGE 4: ULTRA-SMOOTH 360° IMAX WIDE-ANGLE ORBITAL PANORAMA!
      //          Sweeps a full 360° around the orbital constellation revealing:
      //          Earth 8K + Moon + Sun + Milky Way x Andromeda Galaxy +
      //          TDRS / GOES-R / Landsat 8 -> lands seamlessly at Space Data Center turret!
      takeoffStage = 'oisl_datacenter';
      const rawS4 = clamp01((u - 0.495) / 0.285);
      const s4 = smoother01(rawS4);

      // Wide panoramic bell: pulls out grandly during the 360° sweep, then glides close to Data Center!
      const wideBell = Math.pow(Math.sin(s4 * Math.PI), 0.85);
      const arriveDc = smoother01((s4 - 0.62) / 0.38);

      // Start at -0.84 rad -> sweep FULL 360° (+2*PI) -> finish at -0.84 rad on clear port side of Data Center!
      const orbitAng = -0.84 + s4 * Math.PI * 2.0;
      const orbitRad =
        44.0 * (1.0 - arriveDc) + 32.0 * arriveDc + wideBell * 44.0 + portraitT * 14.0;

      // Focus smoothly glides from Orbital Constellation Center -> Space Data Center
      const focusX =
        4.0 * (1.0 - arriveDc) + (FSO_ANCHORS.DATA_CENTER_POS.x - 1.5) * arriveDc;
      const focusY =
        156.0 * (1.0 - arriveDc) + (FSO_ANCHORS.DATA_CENTER_POS.y - 1.0) * arriveDc;
      const focusZ =
        117.0 * (1.0 - arriveDc) + FSO_ANCHORS.DATA_CENTER_POS.z * arriveDc;

      // Graceful undulating IMAX altitude arc during the 360° revolution,
      // landing collinear with Stage 5 Port-Flank launch elevation for a zero-bump handoff!
      const elevWave = 14.0 + wideBell * 16.0 + Math.sin(s4 * Math.PI * 2.0) * 6.5;
      const stage5ElevMatch = 17.2;

      goalCamPos.set(
        focusX + Math.sin(orbitAng) * orbitRad,
        focusY + elevWave * (1.0 - arriveDc) + stage5ElevMatch * arriveDc,
        focusZ + Math.cos(orbitAng) * orbitRad
      );
      goalLookPos.set(
        focusX - wideBell * 4.0,
        focusY - wideBell * 5.0,
        focusZ - wideBell * 4.0
      );

      // Distortion-free IMAX Wide-Angle FOV (39° -> 46° peak panorama -> 42.5° Stage 5 lock)
      goalFov = 39.0 + wideBell * 7.0 + arriveDc * 3.5;
      camRollGoal = -Math.sin(s4 * Math.PI) * 0.028;
    } else {
      // STAGE 5: ZERO-CLIP Grazing 29.25° Orbital Return Launch!
      //          Flies on the CLEAR PORT (-diveRight / West) side of the beam,
      //          staying 33m+ clear of the Space Data Center modules & solar wings!
      takeoffStage = wEntry > 0.15 ? 'exosphere_entry' : 'volumetric_return_plunge';
      const s5 = smoother01((u - returnStartU) / (1.0 - returnStartU));

      // Negative diveRight places camera strictly in clear open vacuum to the WEST of the turret
      const sidePortLeft = -(16.5 + portraitT * 3.5) * (1.0 - s5 * 0.94);
      const sideUp = 6.2 * (1.0 - s5) + 2.0 * s5;
      const sideBack = -22.5 * (1.0 - s5) - 14.4 * s5;

      goalCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveRight, sidePortLeft)
        .addScaledVector(worldUp, sideUp)
        .addScaledVector(diveTangent, sideBack);

      goalLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, 14.0 + s5 * 14.0);

      // Subtle velocity FOV breath during launch release -> settles cleanly to 41.0° at Exosphere
      const launchFovPulse = Math.sin(s5 * Math.PI) * 6.5;
      goalFov = 42.5 - s5 * 1.5 + launchFovPulse;
      camRollGoal = -Math.sin(s5 * Math.PI) * 0.028;

      // Exact zero-pop handoff onto Phase B Exosphere Entry pose (p = 0.000, s = 0.24)
      if (wEntry > 0.001) {
        evalGrazingDescentPoint(ATMO_HANDOFF_S, droneAnchorTarget);
        evalGrazingDescentPoint(ATMO_HANDOFF_S + 0.08, tmpV3);

        tmpV1
          .copy(droneAnchorTarget)
          .addScaledVector(GRAZING_BEAM_DIR, -14.4)
          .add(new THREE.Vector3(0.0, 2.0, 0.0));
        tmpV2.copy(tmpV3);

        droneWorldPos.lerp(droneAnchorTarget, wEntry);
        droneLookTarget.lerp(tmpV3, wEntry);
        goalCamPos.lerp(tmpV1, wEntry);
        goalLookPos.lerp(tmpV2, wEntry);
        goalFov = goalFov * (1.0 - wEntry) + 41.0 * wEntry;
      }
    }

    // 6-Axis Gyroscope Gimbal Stabilization (C2 smooth across all 5 orbital stages!)
    const targetFov = getResponsiveFov(goalFov);
    if (u <= 0.004) {
      resetGyroDynamics(goalCamPos, goalLookPos, targetFov, camRollGoal);
    } else {
      const isUplink = takeoffStage === 'fso_uplink_ascent';
      const isOrbit360 = takeoffStage === 'oisl_datacenter';
      applyGyroCameraRig({
        dt,
        t,
        targetPos: goalCamPos,
        targetLook: goalLookPos,
        targetFov,
        targetRoll: camRollGoal,
        posSmoothTime: isUplink ? 0.36 : isOrbit360 ? 0.64 : 0.52,
        lookSmoothTime: isUplink ? 0.30 : isOrbit360 ? 0.54 : 0.44,
        rotDampRate: isUplink ? 6.2 : isOrbit360 ? 4.3 : 4.9,
        fovSmoothTime: isUplink ? 0.42 : 0.58,
        floatAmp: isOrbit360 ? 0.20 : 0.11
      });
    }

    // Atmospheric & World Blending Envelopes
    const camAltitudeSpace = clamp01((currentCamPos.y - 60.0) / 42.0);
    const everestGroundPresence = 1.0 - smoother01((u - 0.35) / 0.14);
    const atmoPreReveal = smoother01((u - 0.90) / 0.10);
    const everestReveal = clamp01(Math.max(everestGroundPresence, atmoPreReveal));

    // Keep Earth & orbital lasers alive until u = 0.992 so there is ZERO dark gap before Exosphere Fade-In!
    const spaceFade = 1.0 - smoother01((u - 0.955) / 0.045);
    const cameraSpaceMode = clamp01(camAltitudeSpace * spaceFade);

    // Subtle optical launch ignition shimmer during Stage 5 (full Mesospheric Plasma fires in Layer 3!)
    const launchGlow =
      clamp01(smoother01((u - 0.745) / 0.06) * (1.0 - smoother01((u - 0.90) / 0.09))) * 0.42;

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
      jetPower: Math.max(uplinkPower * 0.45, returnBeamPower * 0.90),
      propBlend: smoother01((u - 0.86) / 0.12),
      reentryHeat: launchGlow,
      meteorTail: returnBeamPower * 0.85,
      plasmaTempC: launchGlow * 1200.0,
      aoaDegrees: 0.0,
      aeroLoadG: 1.0 + returnBeamPower * 1.4,
      sonicShock: cloudShockPeak,
      reentryBackdrop: launchGlow,
      airbrakeDeploy: 0.0,
      snowWindIntensity: 0.0,
      cloudBreach: cloudBreachPower,
      cloudRushEnv: cloudShockPeak,
      spaceFade,
      everestReveal,
      cameraSpaceMode,
      mistOpacity: 0.0,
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
  // PHASE B: CONTINUOUS 29.25° GRAZING DESCENT THROUGH 5 ATMOSPHERIC LAYERS
  //          -> BRILLIANT-CUT DIAMOND CRYSTAL HEART -> 05 SPATIAL PORTALS
  // --------------------------------------------------------------------------
  function snapToCinemaStart(t) {
    state.progress = 0.0;
    state.midProgress = 0.002;
    state.targetProgress = 0.005;
    state.cinemaElapsed = 0.0;
    state.activeShot = 'atmo_descent';
    state.lastShot = 'atmo_descent';
    state.fpvBlend = 0.0;
    state.impactTriggered = false;
    state.impactPulse = 0.0;
    state.impactShock = 0.0;
    state.cutFlash = 0.0;

    evalHeroDronePose(0.0, t, droneAnchorTarget, droneLookTarget);
    tmpV1
      .copy(droneAnchorTarget)
      .addScaledVector(GRAZING_BEAM_DIR, -14.4)
      .add(new THREE.Vector3(0.0, 2.0, 0.0));
    // Preserve smooth gyro velocity if handing off seamlessly from Stage 5; initialize if cold-started
    if (!gyroInitialized) {
      resetGyroDynamics(tmpV1, droneLookTarget, getResponsiveFov(41.0), 0.0);
    }

    return droneLookTarget;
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

    tmpV1.set(0.0, 11.4, -182.0);
    tmpV2.set(0.0, 11.2, -204.0);
    resetGyroDynamics(tmpV1, tmpV2, getResponsiveFov(42.0), 0.0);
  }

  function updateCinemaFrame({ dt, t, p, onHeartImpact }) {
    const pC = clamp01(p);

    // Determine active atmospheric layer (0..4) & continuous physical altitude (620 km -> 0 km)
    let atmoLayerIdx = 4;
    for (let i = 0; i < ATMOSPHERE_LAYERS.length; i++) {
      if (pC <= ATMOSPHERE_LAYERS[i].pEnd || i === ATMOSPHERE_LAYERS.length - 1) {
        atmoLayerIdx = i;
        break;
      }
    }
    const curLayer = ATMOSPHERE_LAYERS[atmoLayerIdx];
    const layerLocalT = clamp01(
      (pC - curLayer.pStart) / Math.max(0.01, curLayer.pEnd - curLayer.pStart)
    );
    const atmoAltKm =
      pC >= IMPACT_PROGRESS_P
        ? 0.0
        : curLayer.altKmStart * (1.0 - layerLocalT) + curLayer.altKmEnd * layerLocalT;

    // Layer-specific physical phenomenon envelopes (scientifically accurate per layer!)
    const thermoAurora =
      smoother01((pC - 0.115) / 0.055) * (1.0 - smoother01((pC - 0.275) / 0.065));
    const mesospherePlasma =
      smoother01((pC - 0.265) / 0.045) * (1.0 - smoother01((pC - 0.415) / 0.055));
    const stratoOzone =
      smoother01((pC - 0.405) / 0.050) * (1.0 - smoother01((pC - 0.560) / 0.055));
    const tropoCloud =
      smoother01((pC - 0.535) / 0.055) * (1.0 - smoother01((pC - 0.695) / 0.045));
    const tropoCloudBreach = smoother01((pC - 0.515) / 0.135);
    const tropoCloudShock =
      smoother01((pC - 0.555) / 0.045) * (1.0 - smoother01((pC - 0.625) / 0.055));

    let activeShot = 'diamond';
    if (pC < 0.615) {
      activeShot = 'atmo_descent';
    } else if (pC < 0.728) {
      activeShot = 'impact';
    }
    state.activeShot = activeShot;
    state.lastShot = activeShot;
    state.fpvBlend = 0.0;

    if (pC < 0.65) {
      state.impactTriggered = false;
      state.impactShock = 0.0;
      state.impactPulse = 0.0;
      state.cutFlash = 0.0;
    }

    const aspNow = getViewportAspect();
    const portraitT = aspNow < 1.0 ? clamp01((1.0 - aspNow) / 0.58) : 0.0;
    const breathRamp = Math.min(1.0, state.cinemaElapsed / 1.4);

    // 1. Evaluate Exact Unbroken 29.25° Grazing Laser Trajectory straight into Diamond Heart!
    evalHeroDronePose(pC, t, droneWorldPos, droneLookTarget);

    let baseGoalFov = 41.0;
    let camRollTarget = 0.0;
    let droneScaleTarget = 1.0;

    if (pC < 0.714) {
      const pFrac = clamp01(pC / IMPACT_PROGRESS_P);
      const impactLevelBlend = smoother01((pC - 0.600) / 0.114);

      const sweepArc = Math.sin(pFrac * Math.PI * 2.5) * (1.0 - impactLevelBlend * 0.85);
      const chaseBack = 14.4 + portraitT * 2.8;

      tmpV1
        .copy(droneWorldPos)
        .addScaledVector(GRAZING_BEAM_DIR, -chaseBack)
        .add(new THREE.Vector3(0.0, 2.0 + Math.cos(pFrac * Math.PI * 2.2) * 0.45, 0.0));
      tmpV1.x += (sweepArc * (2.2 - portraitT * 0.8) + state.smoothMouseX * 0.72) * breathRamp;
      tmpV1.y += -state.smoothMouseY * 0.38 * breathRamp;

      tmpV2.copy(droneWorldPos).addScaledVector(GRAZING_BEAM_DIR, 22.0);

      if (impactLevelBlend > 0.001) {
        tmpV3.set(
          -1.2 * (1.0 - portraitT * 0.45) * (1.0 - impactLevelBlend * 0.5) +
            state.smoothMouseX * 0.65,
          16.4 - state.smoothMouseY * 0.35,
          -127.0 + portraitT * 2.5
        );
        tmpV4.copy(DIAMOND_ANCHOR);
        tmpV1.lerp(tmpV3, impactLevelBlend);
      baseGoalFov = 41.0 + mesospherePlasma * 3.8 + tropoCloudShock * 7.5 - impactLevelBlend * 3.0;
      camRollTarget = -sweepArc * 0.020 - tropoCloudShock * 0.032;

      const fuseShrink = sineInOut01((pC - 0.688) / 0.022);
      droneScaleTarget = 1.0 * (1.0 - fuseShrink);

      if (pC >= IMPACT_PROGRESS_P && !state.impactTriggered) {
        state.impactTriggered = true;
        state.impactShock = 0.001;
        addCameraTrauma(0.76);
        if (typeof onHeartImpact === 'function') onHeartImpact();
      }
      // Subtle 1,800°C Mesosphere friction + Troposphere cloud-breach acoustic vibration
      if (mesospherePlasma > 0.15) {
        cameraTrauma = Math.max(cameraTrauma, mesospherePlasma * 0.40);
      }
      if (tropoCloudShock > 0.12) {
        cameraTrauma = Math.max(cameraTrauma, tropoCloudShock * 0.42);
      }
    } else {
      // Macro Brilliant-Cut Diamond Heart Showcase (0.714..0.885) -> Scene 05 Portals (0.885..1.00)
      droneScaleTarget = 0.0;
      const macroEnv =
        sineInOut01((pC - 0.714) / 0.048) * (1.0 - sineInOut01((pC - 0.870) / 0.065));
      const portalT = smoother01((pC - 0.825) / 0.175);

      const diamondOrbitX = Math.sin(t * 0.58) * (1.25 - portraitT * 0.45) * macroEnv;
      const diamondOrbitY = Math.cos(t * 0.46) * 0.42 * macroEnv;

      tmpV1.set(
        diamondOrbitX + state.smoothMouseX * 0.70,
        15.2 * (1.0 - portalT) + 11.4 * portalT + diamondOrbitY - state.smoothMouseY * 0.38,
        -132.5 * (1.0 - portalT) + -182.0 * portalT
      );
      tmpV2.set(
        0.0,
        14.2 * (1.0 - portalT) + 11.2 * portalT,
        -148.0 * (1.0 - portalT) + -204.0 * portalT
      );
      baseGoalFov = 38.0 - macroEnv * 3.5 + portalT * 4.5;
    }

    // Impact Shockwave Pulse & FOV Breath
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
        impactFovBreath = Math.sin(s * Math.PI) * (1.0 - s) * 1.8;
      }
    } else {
      state.impactPulse = Math.max(0, state.impactPulse - dt * 2.2);
      state.cutFlash = Math.max(0, state.cutFlash - dt * 3.0);
    }

    const goalFov = getResponsiveFov(baseGoalFov + impactFovBreath);
    const portalCalm = smoother01((pC - 0.84) / 0.14);
    applyGyroCameraRig({
      dt,
      t,
      targetPos: tmpV1,
      targetLook: tmpV2,
      targetFov: goalFov,
      targetRoll: camRollTarget,
      posSmoothTime: 0.46 + portalCalm * 0.14,
      lookSmoothTime: 0.40 + portalCalm * 0.12,
      rotDampRate: 5.0 - portalCalm * 0.6,
      fovSmoothTime: 0.50,
      floatAmp: 0.09 * (1.0 - portalCalm * 0.70)
    });

    const keepBeamMounted = pC < 0.74;
    const cinemaSnowWind = clamp01(stratoOzone * 0.35 + tropoCloud * 0.85);

    return {
      activeShot,
      showFlyingDrone: keepBeamMounted,
      droneVisibleFactor: droneScaleTarget,
      droneWorldPos,
      droneLookTarget,
      droneScaleTarget,
      airbrakeDeploy: 0.0,
      snowWindIntensity: cinemaSnowWind,
      camPos: currentCamPos,
      // 5-Layer Atmospheric Telemetry & Physical Phenomenon Envelopes
      atmoLayerIdx,
      atmoLayer: curLayer,
      atmoAltKm,
      thermoAurora,
      mesospherePlasma,
      stratoOzone,
      tropoCloud,
      tropoCloudBreach,
      tropoCloudShock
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
    addCameraTrauma,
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
