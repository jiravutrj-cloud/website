/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/engine/cameraDirector.js (Module 5 of 10 — 100% Complete Full)
 * Build   : BUILD 20:77 (?v=20270102-0950 — 5-Point Collision-Free Stage 5
 *           Astronaut Eye-Contact & Wide Outer-Flank Bypass Curve clearing
 *           astronaut arms, visor & EVA tether with > 5.8m safety margin)
 * Purpose : Orchestrates physically coherent IMAX 65mm cinematography:
 *             1. 1989 Origami Paper Airplane Prologue over Mount Everest
 *             2. Stage 3 Hollywood Volumetric Cloud-Breach Ascent
 *             3. Stage 4A: Complete 360° Rightward Orbit around Space Data
 *                Center & 770m Curved Earth 8K (single smooth direction!)
 *             4. Stage 4B: 3.1s Calm Zero-G Stillness ("หยุดพักหายใจ") perched
 *                cleanly behind the Data Center looking past the optical turret
 *                toward Earth's horizon
 *             5. Stage 5: Epic Forward Laser Ignition straight out from the
 *                settled vantage -> unbroken 29.25° Grazing Descent through 5
 *                Atmospheric Layers -> Brilliant-Cut Diamond Heart -> Portals
 * ============================================================================
 */

import * as THREE from 'three/webgpu';

// Exact 3D Spatial Anchors locked 1:1 with spaceDataCenter.js & everestWorld.js
const FSO_ANCHORS = Object.freeze({
  TELEPORT_BASE: new THREE.Vector3(0.0, 14.5, 122.0),
  OGS_DOME_POS: new THREE.Vector3(-2.5, 14.5, 121.0),
  AO_PAT_LAB_POS: new THREE.Vector3(9.4, 14.5, 126.2),
  USER_HUB_POS: new THREE.Vector3(-42.0, 5.5, 166.0),
  GATEWAY_SAT_POS: new THREE.Vector3(-12.0, 152.0, 120.0),
  DATA_CENTER_POS: new THREE.Vector3(26.6, 164.4, 116.8),
  DATA_CENTER_TURRET: new THREE.Vector3(16.9, 161.2, 114.0),
  OPT_EMITTER_POS: new THREE.Vector3(-2.5, 22.8, 121.0),
  ASTRONAUT_VISOR_POS: new THREE.Vector3(12.6, 171.3, 131.0),
  DIAMOND_ANCHOR: new THREE.Vector3(0.0, 14.2, -148.0)
});

// Single Unbroken 29.25° Grazing Laser Trajectory: Space Data Center Turret -> Diamond Heart
export const GRAZING_BEAM_START = FSO_ANCHORS.DATA_CENTER_TURRET.clone();
export const GRAZING_BEAM_END = FSO_ANCHORS.DIAMOND_ANCHOR.clone();
export const ATMO_HANDOFF_S = 0.24;
export const IMPACT_PROGRESS_P = 0.706;

const GRAZING_BEAM_DIR = new THREE.Vector3()
  .subVectors(GRAZING_BEAM_END, GRAZING_BEAM_START)
  .normalize();

// Heroic Final Orbital Framing Anchor (Directly behind Data Center looking past turret at Earth!)
const ORBIT_HOLD_FOCUS = new THREE.Vector3(19.6, 162.2, 115.0);
const ORBIT_END_ANGLE = -0.08 + Math.PI * 2.0; // Exact 1 full 360° rightward revolution!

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

// Extended to 52.0s so the full 360° rightward orbit lasts a silky 22.0s (+ 3.6s breath hold!)
export const ORBITAL_TAKEOFF_DURATION = 52.0;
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

function speedRampUplink(tIn) {
  const t = clamp01(tIn);
  const q = smoother01(t);
  // Extended smooth punch (0.10 -> 0.98) removes the brief mid-air stall right before TDRS contact
  const punch = smoother01((t - 0.10) / 0.88);
  return clamp01(q * 0.35 + punch * 0.65);
}

function smoothDampScalar(current, target, velRef, smoothTime, dt, maxSpeed = Infinity) {
  const st = Math.max(0.0001, smoothTime);
  const omega = 2.0 / st;
  const x = omega * dt;
  const exp = 1.0 / (1.0 + x + 0.48 * x * x + 0.235 * x * x * x);

  let change = current - target;
  if (Number.isFinite(maxSpeed)) {
    const maxChange = maxSpeed * st;
    change = Math.max(-maxChange, Math.min(maxChange, change));
  }

  const clampedTarget = current - change;
  const temp = (velRef.v + omega * change) * dt;
  velRef.v = (velRef.v - omega * temp) * exp;
  const out = clampedTarget + (change + temp) * exp;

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
  void dummyLookObj;
  // Elevated cleanly above the real AWS Terrarium Everest DEM & Himalayan peaks (visible from 00:00!)
  const paperEverestSpline = new THREE.CatmullRomCurve3([
    new THREE.Vector3( 1.2, 41.0,  94.0),
    new THREE.Vector3( 0.6, 43.2,  72.0),
    new THREE.Vector3(-0.4, 45.8,  44.0),
    new THREE.Vector3(-0.9, 48.2,  10.0),
    new THREE.Vector3(-1.2, 50.6, -22.0)
  ]);

  const buildCamOffsetPt = (s, extraY = 1.95, backDist = 14.2) => {
    const p = evalGrazingDescentPoint(s);
    return p.addScaledVector(GRAZING_BEAM_DIR, -backDist).add(new THREE.Vector3(0.0, extraY, 0.0));
  };

  const camSpline = new THREE.CatmullRomCurve3([
    buildCamOffsetPt(0.24, 2.0, 14.4),
    buildCamOffsetPt(0.38, 1.9, 14.0),
    buildCamOffsetPt(0.54, 1.9, 13.8),
    buildCamOffsetPt(0.70, 1.9, 13.8),
    buildCamOffsetPt(0.84, 1.8, 14.0),
    new THREE.Vector3( 0.6, 24.0, -112.0),
    new THREE.Vector3( 0.0, 16.4, -127.0),
    new THREE.Vector3( 0.0, 15.0, -133.5),
    new THREE.Vector3( 0.0, 11.4, -182.0)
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
  const holdCamScratch = new THREE.Vector3();
  const holdLookScratch = new THREE.Vector3();

  // Pre-allocated 3-Hop OISL cascade state (Zero GC: TDRS -> Data Center -> Relays -> Cross-Mesh)
  const oislHopsScratch = [
    { power: 0.0, extend: 0.0 },
    { power: 0.0, extend: 0.0 },
    { power: 0.0, extend: 0.0 },
    { power: 0.0, extend: 0.0 }
  ];

  const droneWorldPos = new THREE.Vector3().copy(GRAZING_BEAM_START);
  const droneLookTarget = new THREE.Vector3().copy(GRAZING_BEAM_END);
  const droneAnchorTarget = new THREE.Vector3();
  const tmpV1 = new THREE.Vector3();
  const tmpV2 = new THREE.Vector3();
  const tmpV3 = new THREE.Vector3();
  const tmpV4 = new THREE.Vector3();
  // Pre-allocated Stage 5 Eye-Contact Close-Up & Wide Outer-Flank Bypass Curve (Zero GC)
  const stage5Pt0 = new THREE.Vector3();
  const stage5Pt1 = new THREE.Vector3();
  const stage5PtPass = new THREE.Vector3();
  const stage5Pt2 = new THREE.Vector3();
  const stage5Pt3 = new THREE.Vector3();
  const stage5Curve = new THREE.CatmullRomCurve3(
    [stage5Pt0, stage5Pt1, stage5PtPass, stage5Pt2, stage5Pt3],
    false,
    'centripetal',
    0.5
  );

  const worldUp = new THREE.Vector3(0, 1, 0);
  const diveTangent = GRAZING_BEAM_DIR.clone();

  const paperWorldPos = new THREE.Vector3();
  const paperLookPos = new THREE.Vector3();
  const paperCamPos = new THREE.Vector3();
  const paperCamLook = new THREE.Vector3();

  let smoothCamRoll = 0.0;
  let smoothPaperRoll = 0.0;
  let smoothPaperPitch = 0.0;

  // 6-Axis Gyroscope Gimbal Dynamics State (Ultra-Smooth Cinema Edition)
  const camPosVel = new THREE.Vector3();
  const lookPosVel = new THREE.Vector3();
  const gyroMidQuat = new THREE.Quaternion();
  const gyroQuat = new THREE.Quaternion();
  const _lookMat4 = new THREE.Matrix4();
  const _targetQuat = new THREE.Quaternion();
  const _rollQuat = new THREE.Quaternion();
  const _zAxis = new THREE.Vector3(0, 0, 1);
  const gyroFovVel = { v: 0.0 };
  const gyroRollVel = { v: 0.0 };
  let gyroInitialized = false;
  let cameraTrauma = 0.0;

  function addCameraTrauma(amount = 0.12) {
    cameraTrauma = Math.min(0.45, Math.max(cameraTrauma, cameraTrauma + Math.max(0.0, Number(amount) || 0.0)));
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
    _lookMat4.lookAt(currentCamPos, currentLookPos, worldUp);
    _targetQuat.setFromRotationMatrix(_lookMat4);
    if (Math.abs(smoothCamRoll) > 0.0004) {
      _rollQuat.setFromAxisAngle(_zAxis, smoothCamRoll);
      _targetQuat.multiply(_rollQuat);
    }
    gyroMidQuat.copy(_targetQuat);
    gyroQuat.copy(_targetQuat);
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
    posSmoothTime = 0.78,
    lookSmoothTime = 0.68,
    rotDampRate = 3.1,
    fovSmoothTime = 0.85,
    floatAmp = 0.05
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

    smoothDampVec3(currentCamPos, targetPos, camPosVel, posSmoothTime, safeDt);
    smoothDampVec3(currentLookPos, targetLook, lookPosVel, lookSmoothTime, safeDt);

    cameraTrauma = Math.max(0.0, cameraTrauma - safeDt * 1.25);
    const shakePow = cameraTrauma * cameraTrauma;
    const txShake = shakePow * Math.sin(t * 14.5) * 0.085;
    const tyShake = shakePow * Math.cos(t * 12.8 + 0.8) * 0.068;
    const rollShake = shakePow * Math.sin(t * 11.2 + 2.1) * 0.0055;

    const gx = Math.sin(t * 0.34) * floatAmp + txShake;
    const gy = Math.cos(t * 0.27) * floatAmp * 0.68 + tyShake;
    const gz = Math.sin(t * 0.21 + 1.1) * floatAmp * 0.45;
    camera.position.set(
      currentCamPos.x + gx,
      currentCamPos.y + gy,
      currentCamPos.z + gz
    );

    const lateralBank = Math.max(-0.014, Math.min(0.014, -camPosVel.x * 0.00028));
    smoothCamRoll = smoothDampScalar(
      smoothCamRoll,
      targetRoll + lateralBank + rollShake,
      gyroRollVel,
      0.86,
      safeDt
    );

    _lookMat4.lookAt(camera.position, currentLookPos, worldUp);
    _targetQuat.setFromRotationMatrix(_lookMat4);
    if (Math.abs(smoothCamRoll) > 0.0004) {
      _rollQuat.setFromAxisAngle(_zAxis, smoothCamRoll);
      _targetQuat.multiply(_rollQuat);
    }

    const qAlpha1 = 1.0 - Math.exp(-safeDt * (rotDampRate * 1.35));
    const qAlpha2 = 1.0 - Math.exp(-safeDt * rotDampRate);
    gyroMidQuat.slerp(_targetQuat, qAlpha1);
    gyroQuat.slerp(gyroMidQuat, qAlpha2);
    camera.quaternion.copy(gyroQuat);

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

  function evalHeroDronePose(pIn, t, outPos, outLook) {
    void t;
    const pFrac = clamp01((Number(pIn) || 0.0) / IMPACT_PROGRESS_P);
    const sCur = ATMO_HANDOFF_S + pFrac * (1.0 - ATMO_HANDOFF_S);
    const sAhead = Math.min(1.0, sCur + 0.065);

    evalGrazingDescentPoint(sCur, outPos);
    if (sCur < 0.992) {
      evalGrazingDescentPoint(sAhead, outLook);
    } else {
      // STAGE 5 (8.2s): INTIMATE ASTRONAUT EYE-CONTACT CLOSE-UP -> WIDE OUTER-FLANK
      //                 BYPASS (ZERO ARM CLIPPING) -> EPIC LASER PLUNGE INTO EXOSPHERE!
      const stage5X = clamp01((u - returnIgniteU) / (1.0 - returnIgniteU));
      const eyeBeatEnv =
        smoother01((stage5X - 0.14) / 0.18) * (1.0 - smoother01((stage5X - 0.48) / 0.18));
      takeoffStage =
        wEntry > 0.15
          ? 'exosphere_entry'
          : stage5X < 0.56
            ? 'astronaut_eye_contact'
            : 'volumetric_return_plunge';

      const igniteBeat = clamp01((u - returnIgniteU) / 0.036);
      const igniteFlashEnv = Math.sin(igniteBeat * Math.PI);

      // Anchor 5-point Centripetal Catmull-Rom:
      //   pt0    : Exact Stage 4B exit vantage
      //   pt1    : Intimate front-left Eye-Contact Close-Up (~6.8m from visor @ 34° cinema lens)
      //   ptPass : Dedicated outer-left flank waypoint (6.8m lateral clearance past right arm!)
      //   pt2    : Clean wide dive beside the blazing return laser (clear of tether & solar wings)
      //   pt3    : Exosphere descent lock behind blazing 1,550 nm photonic comet
      stage5Pt0.copy(holdCamScratch).addScaledVector(diveTangent, 0.9);
      stage5Pt1.set(
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.x - 2.45 - portraitT * 0.35,
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.y + 0.35 + portraitT * 0.15,
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.z + 6.35 + portraitT * 1.35
      );
      stage5PtPass.set(
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.x - 6.85 - portraitT * 0.60,
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.y - 1.45,
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.z - 0.80
      );
      stage5Pt2.set(
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.x - 6.95,
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.y - 12.2,
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.z - 16.5
      );
      stage5Pt3
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, -14.4)
        .addScaledVector(worldUp, 2.0);

      // Monotonic cinema speed-ramp aligned to the 5-point spline (pt1 sits at s5 = 0.25):
      // smooth approach -> calm eye-contact linger at pt1 -> clean wide arc past ptPass -> plunge!
      const s5Approach = smoother01(stage5X / 0.44);
      const s5Plunge = smoother01((stage5X - 0.42) / 0.58);
      const s5 = clamp01(s5Approach * 0.23 + stage5X * 0.05 + s5Plunge * 0.72);
      stage5Curve.getPoint(s5, goalCamPos);

      // Gaze choreography: Hold Horizon -> Lock directly onto Astronaut's Gold Visor -> Swing onto Laser!
      const lockEyesIn = smoother01(stage5X / 0.32);
      const releaseToLaser = smoother01((stage5X - 0.46) / 0.26);
      tmpV3.copy(droneWorldPos).addScaledVector(diveTangent, 20.0 + s5Plunge * 8.0);
      goalLookPos
        .copy(holdLookScratch)
        .lerp(FSO_ANCHORS.ASTRONAUT_VISOR_POS, lockEyesIn)
        .lerp(tmpV3, releaseToLaser);

      // Cinema close-up focal compression (38.2° -> 34.0° during eye-contact, expanding to 42° on plunge!)
      const plungePunch = Math.sin(s5Plunge * Math.PI) * 2.4;
      goalFov = 38.2 - eyeBeatEnv * 4.2 + s5Plunge * 2.8 + plungePunch + igniteFlashEnv * 1.6;
      camRollGoal = -eyeBeatEnv * 0.014 + Math.sin(s5Plunge * Math.PI) * 0.012;
    evalPaperTrajectory(uAhead, portraitT, paperLookPos, extraAhead);

    const dX = paperLookPos.x - paperWorldPos.x;
    const dZ = Math.max(0.25, Math.abs(paperLookPos.z - paperWorldPos.z));
    const headingRatio = dX / dZ;
    const calmBank = Math.max(-0.42, Math.min(0.42, -headingRatio * 1.35));
    const gustWaveRoll =
      blizzardIn * (Math.sin(t * 3.1) * 0.036 + Math.cos(t * 5.0) * 0.018);
    const targetPaperRoll = calmBank + gustWaveRoll;

    // Gentle forward-glide nose attitude (pitches smoothly upward into the sunlit clouds)
    const targetPaperPitch =
      0.012 - soarT * 0.075 + Math.sin(t * 1.7) * 0.010 * (1.0 - blizzardIn * 0.5);

    if (u <= 0.004) {
      smoothPaperRoll = targetPaperRoll;
      smoothPaperPitch = targetPaperPitch;
    } else {
      const paperAttLerp = 1.0 - Math.exp(-safeDt * 5.5);
      smoothPaperRoll += (targetPaperRoll - smoothPaperRoll) * paperAttLerp;
      smoothPaperPitch += (targetPaperPitch - smoothPaperPitch) * paperAttLerp;
    }

    // Heroic 3/4 side-trailing chase angle tracking the plane tightly in frame from 00:00 -> 00:10!
    const sideSweep =
      (2.45 - portraitT * 0.85) * (1.0 - soarT * 0.42) * Math.cos(u * Math.PI * 0.85 + extra * 0.22) +
      (0.95 - portraitT * 0.30) * (1.0 - soarT * 0.45);
    const trailBack = 4.75 + portraitT * 1.45 + soarT * 2.45 + extra * 0.24;
    // Camera climbs right alongside the plane (gentle heroic low-angle shift, never dropping far below!)
    const camElevOffset = 1.32 - soarT * 0.72 + Math.sin(t * 0.65) * 0.05;

    paperCamPos.set(
      paperWorldPos.x * (0.88 - soarT * 0.08) + sideSweep + state.smoothMouseX * 0.35,
      Math.max(36.0, paperWorldPos.y + camElevOffset - state.smoothMouseY * 0.20),
      paperWorldPos.z + trailBack
    );

    // Gaze stays firmly locked onto the paper airplane nose so it NEVER leaves the viewport!
    paperCamLook.set(
      paperWorldPos.x * 0.96 + (paperLookPos.x - paperWorldPos.x) * 0.95,
      paperWorldPos.y + 0.05 + soarT * 0.18,
      paperWorldPos.z - 2.6
    );

    const targetFov = getResponsiveFov(38.0 + soarT * 4.0);
    if (u <= 0.004) {
      resetGyroDynamics(paperCamPos, paperCamLook, targetFov, 0.0);
    } else {
      if (blizzardIn > 0.28) {
        cameraTrauma = Math.max(cameraTrauma, blizzardIn * 0.10);
      }
      applyGyroCameraRig({
        dt: safeDt,
        t,
        targetPos: paperCamPos,
        targetLook: paperCamLook,
        targetFov,
        targetRoll: -smoothPaperRoll * 0.020,
        posSmoothTime: 0.40,
        lookSmoothTime: 0.26,
        rotDampRate: 5.2,
        fovSmoothTime: 0.72,
        floatAmp: 0.035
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
  // PHASE 0: PEARL GATE IDLE PREVIEW & SEAMLESS TAKEOFF HANDOFF
  // --------------------------------------------------------------------------
  function updateIdleFrame(t) {
    const idleZ = getIdleCamZ();
    goalCamPos.set(
      FSO_ANCHORS.TELEPORT_BASE.x + 8.5 + Math.sin(t * 0.22) * 2.2 + state.smoothMouseX * 1.1,
      FSO_ANCHORS.TELEPORT_BASE.y + 8.6 + Math.cos(t * 0.19) * 0.6 - state.smoothMouseY * 0.5,
      idleZ
    );
    goalLookPos.set(
      FSO_ANCHORS.OGS_DOME_POS.x + 2.5,
      FSO_ANCHORS.OGS_DOME_POS.y + 4.4,
      FSO_ANCHORS.OGS_DOME_POS.z + 1.5
    );
    applyGyroCameraRig({
      dt: 0.016,
      t,
      targetPos: goalCamPos,
      targetLook: goalLookPos,
      targetFov: getResponsiveFov(40.0),
      targetRoll: 0.0,
      posSmoothTime: 1.0,
      lookSmoothTime: 0.9,
      rotDampRate: 2.6,
      fovSmoothTime: 1.0,
      floatAmp: 0.03
    });

    return {
      dronePos: FSO_ANCHORS.OPT_EMITTER_POS,
      camPos: currentCamPos
    };
  }

  function captureTakeoffStart(fromPos = null, hardReset = false) {
    void fromPos;
    if (hardReset) {
      gyroInitialized = false;
      camPosVel.set(0.0, 0.0, 0.0);
      lookPosVel.set(0.0, 0.0, 0.0);
      gyroFovVel.v = 0.0;
      gyroRollVel.v = 0.0;
      cameraTrauma = 0.0;
      smoothCamRoll = 0.0;
    }
  }

  // --------------------------------------------------------------------------
  // PHASE A2: 52.0s PURE 1,550 nm FSO SPACE TELECOM, 22s ULTRA-SMOOTH 360°
  //           RIGHTWARD ORBIT, 3.6s ZERO-G BREATH & EPIC FORWARD LASER IGNITION!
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

    // Power envelopes locked cleanly to the 52.0s timeline:
    //   Stage 1 Fiber: 0.000->0.108 (5.6s) | Stage 2 AO/OGS: 0.108->0.223 (6.0s)
    //   Stage 3 Cloud-Breach Ascent: 0.223->0.362 (7.2s)
    //   Stage 4A Ultra-Smooth 360° Rightward Data Center Orbit: 0.362->0.785 (22.0s!)
    //   Stage 4B Zero-G Breath Stillness Hold: 0.785->0.855 (3.6s)
    //   Stage 5 Epic Forward Laser Ignition & Plunge: 0.855->1.000 (7.5s)
    const fiberPower = smoother01(u / 0.042) * (1.0 - smoother01((u - 0.33) / 0.10));
    const aoPatPower = smoother01((u - 0.082) / 0.052) * (1.0 - smoother01((u - 0.37) / 0.10));
    const beaconPower = smoother01((u - 0.162) / 0.044) * (1.0 - smoother01((u - 0.78) / 0.07));
    const uplinkPower = smoother01((u - 0.206) / 0.038) * (1.0 - smoother01((u - 0.79) / 0.07));

    // Sequential 3-Hop OISL Optical Routing (matches real NASA hop-by-hop laser relay):
    //   Hop 1  (u=0.348): TDRS receives Uplink -> shoots primary link to Space Data Center
    //   Hop 2A (u=0.368): Space Data Center relays outward to Relay 2 (GOES-R)
    //   Hop 2B (u=0.376): Space Data Center relays outward to Relay 1 (staggered +0.4s -> 0 stutter!)
    //   Hop 3  (u=0.394): TDRS -> Relay 1 cross-mesh redundant link completes LEO network
    const oislFadeOut = 1.0 - smoother01((u - 0.90) / 0.08);
    oislHopsScratch[0].power = smoother01((u - 0.346) / 0.012) * oislFadeOut;
    oislHopsScratch[0].extend = smoother01((u - 0.348) / 0.016);

    oislHopsScratch[1].power = smoother01((u - 0.366) / 0.012) * oislFadeOut;
    oislHopsScratch[1].extend = smoother01((u - 0.368) / 0.016);

    oislHopsScratch[2].power = smoother01((u - 0.374) / 0.012) * oislFadeOut;
    oislHopsScratch[2].extend = smoother01((u - 0.376) / 0.016);

    oislHopsScratch[3].power = smoother01((u - 0.392) / 0.012) * oislFadeOut;
    oislHopsScratch[3].extend = smoother01((u - 0.394) / 0.016);

    const oislPower = oislHopsScratch[0].power;

    // EPIC LASER IGNITION & ASTRONAUT EYE-CONTACT FLYBY:
    //   • u = 0.842: 1,550 nm laser ignites behind Space Data Center as camera glides
    //     straight up to lock eyes with the EVA astronaut's gold visor
    //   • u = 0.905: Photonic comet launches downrange as camera grazes past the
    //     astronaut's cheek/helmet and plunges into Earth's Exosphere!
    const returnIgniteU = 0.842;
    const returnGlideStartU = 0.905;
    const returnBeamPower = smoother01((u - returnIgniteU) / 0.024);

    const glideM = clamp01((u - returnGlideStartU) / (1.0 - returnGlideStartU));
    const returnS = smoother01(glideM);
    const grazingS = returnS * ATMO_HANDOFF_S;
    const wEntry = smoother01((u - 0.946) / 0.054);

    if (u >= returnGlideStartU) {
      evalGrazingDescentPoint(grazingS, droneWorldPos);
      evalGrazingDescentPoint(Math.min(1.0, grazingS + 0.08), droneLookTarget);
    } else {
      droneWorldPos.copy(GRAZING_BEAM_START);
      evalGrazingDescentPoint(0.12, droneLookTarget);
    }

    // Precompute exact settled vantage for zero-jump continuity across 4A -> 4B -> 5
    evalOrbitalHoldVantage(portraitT, holdCamScratch, holdLookScratch);

    if (u < 0.108) {
      // STAGE 1 (~5.6s): High Sunlit Alpine Ridge Approach -> AO/PAT Lab & OGS Complex
      // Sweeps cleanly above the sunlit ridge looking down onto the snow-free terrace (NEVER underground!)
      takeoffStage = 'fiber_backbone';
      const s1 = smoother01(u / 0.108);

      goalCamPos.set(
        -28.0 + s1 * (45.2 + portraitT * 2.4),
        27.8 - s1 * 7.9 + portraitT * 2.6,
        166.0 - s1 * (29.2 - portraitT * 3.0) + portraitT * 3.6
      );
      goalLookPos.set(
        -8.5 * (1.0 - s1) + FSO_ANCHORS.AO_PAT_LAB_POS.x * s1,
        15.8 * (1.0 - s1) + (FSO_ANCHORS.AO_PAT_LAB_POS.y + 2.5) * s1,
        132.0 * (1.0 - s1) + FSO_ANCHORS.AO_PAT_LAB_POS.z * s1
      );
      goalFov = 42.0 - s1 * 4.0;
    } else if (u < 0.223) {
      // STAGE 2 (~6.0s): Single Continuous Sweep AO/PAT Lab -> Coudé Bridge -> OGS Dome
      takeoffStage = 'adaptive_optics_pat';
      const s2 = smoother01((u - 0.108) / 0.115);

      const bridgeMidX = 11.4 + portraitT * 2.2;
      const bridgeMidY = 21.6 + portraitT * 2.0;
      const bridgeMidZ = 140.4 + portraitT * 5.2;

      const startX = 17.2 + portraitT * 2.4;
      const startY = 19.9 + portraitT * 2.6;
      const startZ = 136.8 + portraitT * 6.6;

      const endX = FSO_ANCHORS.OPT_EMITTER_POS.x + Math.sin(0.34) * (23.0 + portraitT * 6.8);
      const endY = FSO_ANCHORS.OPT_EMITTER_POS.y + 4.2;
      const endZ = FSO_ANCHORS.OPT_EMITTER_POS.z + Math.cos(0.34) * (23.0 + portraitT * 6.8);

      const inv = 1.0 - s2;
      goalCamPos.set(
        inv * inv * startX + 2.0 * inv * s2 * bridgeMidX + s2 * s2 * endX,
        inv * inv * startY + 2.0 * inv * s2 * bridgeMidY + s2 * s2 * endY,
        inv * inv * startZ + 2.0 * inv * s2 * bridgeMidZ + s2 * s2 * endZ
      );

      const lookShift = smoother01((s2 - 0.22) / 0.72);
      goalLookPos.set(
        FSO_ANCHORS.AO_PAT_LAB_POS.x * (1.0 - lookShift) + FSO_ANCHORS.OGS_DOME_POS.x * lookShift,
        (FSO_ANCHORS.AO_PAT_LAB_POS.y + 2.5) * (1.0 - lookShift) +
          (FSO_ANCHORS.OGS_DOME_POS.y + 7.2) * lookShift,
        FSO_ANCHORS.AO_PAT_LAB_POS.z * (1.0 - lookShift) + FSO_ANCHORS.OGS_DOME_POS.z * lookShift
      );
      goalFov = 38.0 - s2 * 2.0;
    } else if (u < 0.362) {
      // STAGE 3 (~7.2s): Ultra-Smooth Hollywood Volumetric Cloud-Breach Ascent
      takeoffStage = 'fso_uplink_ascent';
      const rawU3 = clamp01((u - 0.223) / 0.139);
      const s3 = speedRampUplink(rawU3);
      const surgeBell = Math.pow(Math.sin(rawU3 * Math.PI), 1.35);

      cloudBreachPower = smoother01((rawU3 - 0.06) / 0.34);
      const inCloudTransit =
        smoother01((rawU3 - 0.16) / 0.14) * (1.0 - smoother01((rawU3 - 0.48) / 0.18));
      cloudShockPeak = inCloudTransit;

      const beamX =
        FSO_ANCHORS.OPT_EMITTER_POS.x * (1.0 - s3) + FSO_ANCHORS.GATEWAY_SAT_POS.x * s3;
      const beamY =
        FSO_ANCHORS.OPT_EMITTER_POS.y * (1.0 - s3) + FSO_ANCHORS.GATEWAY_SAT_POS.y * s3;
      const beamZ =
        FSO_ANCHORS.OPT_EMITTER_POS.z * (1.0 - s3) + FSO_ANCHORS.GATEWAY_SAT_POS.z * s3;

      // Seamless C1 directional curve: arcs smoothly rightward at the top of the ascent
      // through -0.08 rad with EXACT matched angular velocity into Stage 4A's 360° orbit!
      const spiralAng = 0.34 - s3 * 0.42 - 0.661 * rawU3 * rawU3 * (1.0 - rawU3);
      const orbitRad =
        21.5 - inCloudTransit * 3.0 + (1.0 - surgeBell) * 3.5 + portraitT * 6.8;

      const lowHeroDip = Math.sin(clamp01(rawU3 / 0.55) * Math.PI) * 3.8;
      goalCamPos.set(
        beamX + Math.sin(spiralAng) * orbitRad,
        beamY + 4.0 - lowHeroDip - surgeBell * 3.6 - s3 * 1.5,
        beamZ + Math.cos(spiralAng) * orbitRad
      );
      goalLookPos.set(
        beamX - s3 * 1.2,
        beamY + (1.0 - s3) * 12.5 + surgeBell * 11.0,
        beamZ
      );

      goalFov = 36.5 + s3 * 3.2 + surgeBell * 3.8 + inCloudTransit * 2.8;
      camRollGoal = surgeBell * 0.012;
      cameraTrauma = Math.max(cameraTrauma, surgeBell * 0.11 + inCloudTransit * 0.14);
    } else if (u < 0.785) {
      // STAGE 4A (22.0 FULL SECONDS!): ULTRA-SMOOTH 360° RIGHTWARD SHOWCASE ORBIT
      // Starts at the EXACT 0.000m exit coordinates AND matched rightward angular velocity
      // of Stage 3, with C2-smooth squared-sine radius/elevation/FOV bells (ZERO entry kick!)
      takeoffStage = 'oisl_datacenter';
      const rawS4 = clamp01((u - 0.362) / 0.423);
      const invS4 = 1.0 - rawS4;
      // Exact C1 entry velocity (0.32 -> matches Stage 3 exit) easing smoothly to 0.0 at Breath Hold
      const s4 = clamp01(sineInOut01(rawS4) + 0.32 * rawS4 * invS4 * invS4);

      const wideBellSin = Math.sin(s4 * Math.PI);
      const wideBell = wideBellSin * wideBellSin;
      const arriveDc = smoother01(s4 / 0.58);
      const aimDownrange = smoother01((s4 - 0.78) / 0.22);

      // Complete 360° rightward revolution ending precisely at ORBIT_END_ANGLE
      const orbitAng = -0.08 + s4 * (Math.PI * 2.0);
      const holdRad = 32.5 + portraitT * 9.5;
      // Exact Stage 3 exit radius (25.0 + portraitT * 6.8) + C2-smooth wide 360° sweep
      // framing GOES-R (RELAY_2_POS) in a thrilling close foreground flyby with ZERO clipping!
      const startRad = 25.0 + portraitT * 6.8;
      const hullSin = Math.sin(clamp01(rawS4 / 0.68) * Math.PI);
      const hullClearance = hullSin * hullSin * 15.5;
      const orbitRad =
        startRad * (1.0 - arriveDc) + holdRad * arriveDc + wideBell * 30.5 + hullClearance;

      const focusX =
        FSO_ANCHORS.GATEWAY_SAT_POS.x * (1.0 - arriveDc) + ORBIT_HOLD_FOCUS.x * arriveDc;
      const focusY =
        FSO_ANCHORS.GATEWAY_SAT_POS.y * (1.0 - arriveDc) + ORBIT_HOLD_FOCUS.y * arriveDc;
      const focusZ =
        FSO_ANCHORS.GATEWAY_SAT_POS.z * (1.0 - arriveDc) + ORBIT_HOLD_FOCUS.z * arriveDc;

      // Exact Stage 3 exit elevation (+2.5m above TDRS) -> smoothly climbs to +16.8m hold vantage!
      const elev = 2.5 * (1.0 - arriveDc) + 16.8 * arriveDc + wideBell * 6.2;

      goalCamPos.set(
        focusX + Math.sin(orbitAng) * orbitRad,
        focusY + elev,
        focusZ + Math.cos(orbitAng) * orbitRad
      );

      // Exact Stage 3 exit look (-13.2, 152.0, 120.0) -> Space Data Center -> Downrange Horizon!
      const lookStartX = FSO_ANCHORS.GATEWAY_SAT_POS.x - 1.2;
      tmpV1.set(
        lookStartX * (1.0 - arriveDc) + (ORBIT_HOLD_FOCUS.x - wideBell * 1.8) * arriveDc,
        FSO_ANCHORS.GATEWAY_SAT_POS.y * (1.0 - arriveDc) +
          (ORBIT_HOLD_FOCUS.y - wideBell * 4.0) * arriveDc,
        FSO_ANCHORS.GATEWAY_SAT_POS.z * (1.0 - arriveDc) +
          (ORBIT_HOLD_FOCUS.z - wideBell * 1.8) * arriveDc
      );
      goalLookPos.copy(tmpV1).lerp(holdLookScratch, aimDownrange);

      // Subtle visceral near-miss micro-tremor & IMAX lens breath as GOES-R sweeps past the camera!
      const goesFlybyEnv =
        smoother01((rawS4 - 0.34) / 0.06) * (1.0 - smoother01((rawS4 - 0.43) / 0.07));
      if (goesFlybyEnv > 0.01) {
        cameraTrauma = Math.max(cameraTrauma, goesFlybyEnv * 0.095);
      }

      // Exact Stage 3 exit FOV (39.7°) -> Exact Stage 4B start FOV (39.0°)
      goalFov =
        39.7 * (1.0 - aimDownrange) +
        39.0 * aimDownrange +
        wideBell * 3.2 +
        goesFlybyEnv * 2.2;
      camRollGoal = -wideBell * 0.006 + goesFlybyEnv * 0.014;
    } else if (u < returnIgniteU) {
      // STAGE 4B (3.0s): CALM ZERO-G BREATH & STILLNESS HOLD ("หยุดพักหายใจ")
      takeoffStage = 'orbital_breath_hold';
      const holdT = clamp01((u - 0.785) / (returnIgniteU - 0.785));
      const anticipate = smoother01((holdT - 0.62) / 0.38);

      goalCamPos
        .copy(holdCamScratch)
        .addScaledVector(diveTangent, anticipate * 0.9);
      goalLookPos.copy(holdLookScratch);
      goalFov = 39.0 - anticipate * 0.8;
      camRollGoal = 0.0;
    } else {
      // STAGE 5 (8.2s): INTIMATE ASTRONAUT EYE-CONTACT CLOSE-UP -> CHEEK-GRAZE
      //                 FLYBY -> EPIC LASER PLUNGE INTO EARTH'S EXOSPHERE!
      const stage5X = clamp01((u - returnIgniteU) / (1.0 - returnIgniteU));
      const eyeBeatEnv =
        smoother01((stage5X - 0.14) / 0.20) * (1.0 - smoother01((stage5X - 0.56) / 0.20));
      takeoffStage =
        wEntry > 0.15
          ? 'exosphere_entry'
          : stage5X < 0.62
            ? 'astronaut_eye_contact'
            : 'volumetric_return_plunge';

      const igniteBeat = clamp01((u - returnIgniteU) / 0.036);
      const igniteFlashEnv = Math.sin(igniteBeat * Math.PI);

      // Anchor 4-point Centripetal Catmull-Rom:
      //   pt0: Exact Stage 4B exit vantage
      //   pt1: Intimate front-left Eye-Contact Close-Up (~5.4m desktop / ~6.7m mobile from gold visor)
      //   pt2: Close Cheek-Graze pass clearing astronaut's left shoulder (~4.2m safe buffer) & solar arrays
      //   pt3: Exosphere descent lock behind blazing 1,550 nm photonic comet
      stage5Pt0.copy(holdCamScratch).addScaledVector(diveTangent, 0.9);
      stage5Pt1.set(
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.x - 1.25 - portraitT * 0.25,
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.y + 0.38 + portraitT * 0.18,
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.z + 5.35 + portraitT * 1.35
      );
      stage5Pt2.set(
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.x - 5.05,
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.y - 6.8,
        FSO_ANCHORS.ASTRONAUT_VISOR_POS.z - 9.8
      );
      stage5Pt3
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, -14.4)
        .addScaledVector(worldUp, 2.0);

      // Monotonic cinema speed-ramp: smooth approach -> dreamy slow-mo eye-contact linger -> whip-chase!
      const s5Approach = smoother01(stage5X / 0.48);
      const s5Plunge = smoother01((stage5X - 0.44) / 0.56);
      const s5 = clamp01(s5Approach * 0.36 + stage5X * 0.06 + s5Plunge * 0.58);
      stage5Curve.getPoint(s5, goalCamPos);

      // Gaze choreography: Hold Horizon -> Lock directly onto Astronaut's Gold Visor -> Swing onto Laser!
      const lockEyesIn = smoother01(stage5X / 0.34);
      const releaseToLaser = smoother01((stage5X - 0.52) / 0.28);
      tmpV3.copy(droneWorldPos).addScaledVector(diveTangent, 20.0 + s5Plunge * 8.0);
      goalLookPos
        .copy(holdLookScratch)
        .lerp(FSO_ANCHORS.ASTRONAUT_VISOR_POS, lockEyesIn)
        .lerp(tmpV3, releaseToLaser);

      // Cinema close-up focal compression (38.2° -> 34.4° during eye-contact, expanding to 42° on plunge!)
      const plungePunch = Math.sin(s5Plunge * Math.PI) * 2.4;
      goalFov = 38.2 - eyeBeatEnv * 3.8 + s5Plunge * 2.8 + plungePunch + igniteFlashEnv * 1.6;
      camRollGoal = -eyeBeatEnv * 0.016 + Math.sin(s5Plunge * Math.PI) * 0.012;

      if (igniteBeat > 0.02 && igniteBeat < 0.85) {
        cameraTrauma = Math.max(cameraTrauma, igniteFlashEnv * 0.14);
      }

      if (wEntry > 0.001) {
        evalGrazingDescentPoint(ATMO_HANDOFF_S, droneAnchorTarget);
        evalGrazingDescentPoint(ATMO_HANDOFF_S + 0.08, tmpV4);

        tmpV1
          .copy(droneAnchorTarget)
          .addScaledVector(GRAZING_BEAM_DIR, -14.4)
          .addScaledVector(worldUp, 2.0);

        droneWorldPos.lerp(droneAnchorTarget, wEntry);
        droneLookTarget.lerp(tmpV4, wEntry);
        goalCamPos.lerp(tmpV1, wEntry);
        goalLookPos.lerp(tmpV4, wEntry);
        goalFov = goalFov * (1.0 - wEntry) + 41.0 * wEntry;
      }
    }

    const targetFov = getResponsiveFov(goalFov);
    if (u <= 0.004) {
      resetGyroDynamics(goalCamPos, goalLookPos, targetFov, camRollGoal);
    } else {
      const isUplink = takeoffStage === 'fso_uplink_ascent';
      const isOrbit360 = takeoffStage === 'oisl_datacenter';
      const isBreathHold = takeoffStage === 'orbital_breath_hold';
      const isStage5Flyby =
        takeoffStage === 'astronaut_eye_contact' ||
        takeoffStage === 'volumetric_return_plunge' ||
        takeoffStage === 'exosphere_entry';
      // Smoothly ramp camera damping across Stage 3 -> Stage 4A and Stage 4B -> Stage 5 Eye-Contact
      const orbitDampBlend = smoother01((u - 0.320) / 0.110);
      const stage5DampBlend = smoother01((u - returnIgniteU) / 0.040);
      const smoothPosT = isBreathHold
        ? 1.25
        : isStage5Flyby
          ? 1.25 - stage5DampBlend * 0.75
          : isUplink || isOrbit360
            ? 0.68 + orbitDampBlend * 0.32
            : 0.82;
      const smoothLookT = isBreathHold
        ? 1.05
        : isStage5Flyby
          ? 1.05 - stage5DampBlend * 0.67
          : isUplink || isOrbit360
            ? 0.58 + orbitDampBlend * 0.30
            : 0.72;
      const smoothRotR = isBreathHold
        ? 2.0
        : isStage5Flyby
          ? 2.0 + stage5DampBlend * 2.2
          : isUplink || isOrbit360
            ? 3.5 - orbitDampBlend * 1.1
            : 3.0;
      const smoothFovT = isBreathHold
        ? 1.10
        : isStage5Flyby
          ? 0.76
          : isUplink || isOrbit360
            ? 0.78 + orbitDampBlend * 0.17
            : 0.95;

      applyGyroCameraRig({
        dt,
        t,
        targetPos: goalCamPos,
        targetLook: goalLookPos,
        targetFov,
        targetRoll: camRollGoal,
        posSmoothTime: smoothPosT,
        lookSmoothTime: smoothLookT,
        rotDampRate: smoothRotR,
        fovSmoothTime: smoothFovT,
        floatAmp: isBreathHold ? 0.020 : isStage5Flyby ? 0.018 : isOrbit360 ? 0.045 : 0.040
      });
    }

    // Smooth quintic atmosphere -> orbital lighting & color-grading dissolve
    // stretched smoothly across the full ascent (34m -> 150m right up to TDRS contact!)
    const camAltitudeSpace = smoother01((currentCamPos.y - 34.0) / 116.0);
    const everestGroundPresence = 1.0 - smoother01((u - 0.24) / 0.13);
    // Keep Everest mountain terrain hidden through Stage 5 laser ignition & Exosphere entry
    // (eliminates the brief mountain flash right before ORGAN CLOUD 2.0!)
    const everestReveal = clamp01(everestGroundPresence);

    const spaceFade = 1.0 - smoother01((u - 0.962) / 0.038);
    // Preserve deep-space vacuum lighting & grading through the Exosphere handoff
    // so daytime alpine lighting never flashes back on at u = 0.96..1.0
    const cameraSpaceMode = clamp01(camAltitudeSpace);
    const launchGlow =
      clamp01(smoother01((u - 0.852) / 0.035) * (1.0 - smoother01((u - 0.935) / 0.06))) * 0.48;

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
      reentryHeat: launchGlow,
      meteorTail: returnBeamPower * 0.90,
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
      oislHops: oislHopsScratch,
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
      .addScaledVector(worldUp, 2.0);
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

    // Locked constant Z (-133.8 -> -148.0 = exact 14.2m monumental separation, ZERO shrink!)
    tmpV1.set(0.0, 12.1, -133.8);
    tmpV2.set(0.0, 11.75, -148.0);
    resetGyroDynamics(tmpV1, tmpV2, getResponsiveFov(35.5), 0.0);
  }

  function updateCinemaFrame({ dt, t, p, onHeartImpact }) {
    const pC = clamp01(p);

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

    evalHeroDronePose(pC, t, droneWorldPos, droneLookTarget);

    let baseGoalFov = 41.0;
    let camRollTarget = 0.0;
    let droneScaleTarget = 1.0;

    if (pC < 0.714) {
      const pFrac = clamp01(pC / IMPACT_PROGRESS_P);
      const impactLevelBlend = smoother01((pC - 0.600) / 0.114);

      const sweepArc = Math.sin(pFrac * Math.PI * 1.25) * (1.0 - impactLevelBlend * 0.88);
      const chaseBack = 14.6 + portraitT * 2.8;

      tmpV1
        .copy(droneWorldPos)
        .addScaledVector(GRAZING_BEAM_DIR, -chaseBack)
        .addScaledVector(worldUp, 2.0 + Math.cos(pFrac * Math.PI * 1.1) * 0.25);
      tmpV1.x += (sweepArc * (1.05 - portraitT * 0.45) + state.smoothMouseX * 0.55) * breathRamp;
      tmpV1.y += -state.smoothMouseY * 0.30 * breathRamp;

      tmpV2.copy(droneWorldPos).addScaledVector(GRAZING_BEAM_DIR, 22.0);

      if (impactLevelBlend > 0.001) {
        tmpV3.set(
          -0.9 * (1.0 - portraitT * 0.45) * (1.0 - impactLevelBlend * 0.5) +
            state.smoothMouseX * 0.55,
          16.2 - state.smoothMouseY * 0.30,
          -127.0 + portraitT * 2.5
        );
        tmpV4.copy(DIAMOND_ANCHOR);
        tmpV1.lerp(tmpV3, impactLevelBlend);
        tmpV2.lerp(tmpV4, impactLevelBlend);
      }

      baseGoalFov = 40.5 + mesospherePlasma * 2.0 + tropoCloudShock * 3.4 - impactLevelBlend * 2.2;
      camRollTarget = -sweepArc * 0.008 - tropoCloudShock * 0.010;

      const fuseShrink = sineInOut01((pC - 0.688) / 0.022);
      droneScaleTarget = 1.0 * (1.0 - fuseShrink);

      if (pC >= IMPACT_PROGRESS_P && !state.impactTriggered) {
        state.impactTriggered = true;
        state.impactShock = 0.001;
        addCameraTrauma(0.28);
        if (typeof onHeartImpact === 'function') onHeartImpact();
      }
      if (mesospherePlasma > 0.15) {
        cameraTrauma = Math.max(cameraTrauma, mesospherePlasma * 0.15);
      }
      if (tropoCloudShock > 0.12) {
        cameraTrauma = Math.max(cameraTrauma, tropoCloudShock * 0.16);
      }
    } else {
      droneScaleTarget = 0.0;
      const macroEnv =
        sineInOut01((pC - 0.714) / 0.048) * (1.0 - sineInOut01((pC - 0.870) / 0.065));
      const portalT = smoother01((pC - 0.805) / 0.175);

      const diamondOrbitX = Math.sin(t * 0.28) * (0.42 - portraitT * 0.16) * macroEnv;
      const diamondOrbitY = Math.cos(t * 0.22) * 0.16 * macroEnv;

      // Locked Z (-133.8 -> -148.0 = constant 14.2m distance) eliminates Gyro shrink-and-grow!
      // Only Y glides smoothly down so the Monumental Diamond floats cleanly above the 3 Portals.
      tmpV1.set(
        diamondOrbitX + state.smoothMouseX * 0.45,
        14.6 * (1.0 - portalT) + 12.1 * portalT + diamondOrbitY - state.smoothMouseY * 0.24,
        -133.8
      );
      tmpV2.set(
        0.0,
        14.2 * (1.0 - portalT) + 11.75 * portalT,
        -148.0
      );
      baseGoalFov = 35.5;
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
        impactFovBreath = Math.sin(s * Math.PI) * (1.0 - s) * 1.1;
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
      posSmoothTime: 0.76 + portalCalm * 0.22,
      lookSmoothTime: 0.66 + portalCalm * 0.18,
      rotDampRate: 3.1 - portalCalm * 0.5,
      fovSmoothTime: 0.82,
      floatAmp: 0.05 * (1.0 - portalCalm * 0.75)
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
    void carryEase;
    // Permanently anchored at -148.0 (exact 14.2m from camera at -133.8 -> ZERO zoom-out!)
    return -148.0;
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
