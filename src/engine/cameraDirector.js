/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/engine/cameraDirector.js (Module 5 of 10 — Cinema Camera Director)
 * Purpose : Manages Catmull-Rom flight & look splines across Everest North Face,
 *           portrait-safe responsive framing, zero-hitch takeoff handoff, and
 *           C2-continuous 4-shot Auto-Director (Chase -> Fly-By -> FPV -> Impact).
 * ============================================================================
 */

import * as THREE from 'three/webgpu';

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
  // 2A. Everest -> Stratosphere Aurora -> Diamond Heart -> Portals Splines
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

  // Fixed Diamond Heart Anchor for Impact Dive & Macro Focus
  const DIAMOND_ANCHOR = new THREE.Vector3(0.0, 14.2, -148.0);
  const IDLE_DRONE_BASE = new THREE.Vector3(1.12, 16.15, 96.6);

  // Reusable Scratch Vectors (Zero Per-Frame GC Allocations)
  const currentCamPos = new THREE.Vector3();
  const currentLookPos = new THREE.Vector3(0.0, 12.2, 62.0);
  const takeoffStartDronePos = IDLE_DRONE_BASE.clone();
  const takeoffStartCamPos = new THREE.Vector3();
  const takeoffStartLookPos = new THREE.Vector3(0.0, 12.2, 62.0);

  const droneWorldPos = new THREE.Vector3();
  const droneLookTarget = new THREE.Vector3();
  const droneAnchorTarget = new THREE.Vector3();
  const tmpV1 = new THREE.Vector3();
  const tmpV2 = new THREE.Vector3();
  const tmpV3 = new THREE.Vector3();
  const tmpV4 = new THREE.Vector3();

  // Smoothly damped camera roll (prevents 1-frame horizon snaps between shots)
  let smoothCamRoll = 0.0;

  // --------------------------------------------------------------------------
  // 2B. Portrait-Safe Idle Camera Distance & Rule-of-Thirds Drone Anchor
  // --------------------------------------------------------------------------
  function getIdleCamZ() {
    const asp = getViewportAspect();
    const fovRad = (getResponsiveFov(40) * Math.PI) / 180;
    const tanHalfV = Math.tan(fovRad * 0.5);
    const neededDistForWidth = 2.08 / Math.max(0.11, tanHalfV * asp);
    const dist = Math.max(4.8, Math.min(14.0, neededDistForWidth));
    return IDLE_DRONE_BASE.z + dist;
  }

  function evalHeroDronePose(p, t, outPos = droneWorldPos, outLook = droneLookTarget) {
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;
    const titleClear = 1.0 - clamp01((p - 0.055) / 0.055);
    const dP = Math.max(0.005, Math.min(0.68, p + 0.030 + portraitT * 0.011));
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

  currentCamPos.set(1.2, 16.6, getIdleCamZ());
  takeoffStartCamPos.copy(currentCamPos);
  camera.position.copy(currentCamPos);
  camera.lookAt(currentLookPos);

  // --------------------------------------------------------------------------
  // 2C. Phase A — Opening Idle Hover & Zero-Hitch Takeoff Choreography
  // --------------------------------------------------------------------------
  function updateIdleFrame(t) {
    const idleCamZ = getIdleCamZ();
    const isPortrait = getViewportAspect() < 0.95;
    const idleCamX = isPortrait ? IDLE_DRONE_BASE.x : 1.2;
    const idleLookX = isPortrait ? IDLE_DRONE_BASE.x : 0.0;

    currentCamPos.set(
      idleCamX + state.smoothMouseX * 0.24,
      16.6 - state.smoothMouseY * 0.12,
      idleCamZ
    );
    currentLookPos.set(idleLookX, 12.2, 62.0);

    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookPos);

    const targetIdleFov = getResponsiveFov(40);
    if (Math.abs(camera.fov - targetIdleFov) > 0.05) {
      camera.fov = targetIdleFov;
      camera.updateProjectionMatrix();
    }

    return {
      dronePos: tmpV1.set(
        IDLE_DRONE_BASE.x,
        IDLE_DRONE_BASE.y + Math.sin(t * 2.1) * 0.04,
        IDLE_DRONE_BASE.z
      ),
      droneRotX: 0.04 - state.smoothMouseY * 0.04,
      droneRotY: 0.08 + Math.sin(t * 0.45) * 0.06 + state.smoothMouseX * 0.14,
      droneRotZ: -state.smoothMouseX * 0.025
    };
  }

  function captureTakeoffStart(droneCurrentPos) {
    takeoffStartDronePos.copy(droneCurrentPos || IDLE_DRONE_BASE);
    takeoffStartCamPos.copy(camera.position);
    takeoffStartLookPos.copy(currentLookPos);
  }

  function updateTakeoffFrame(u, t) {
    const endCamPos = camSpline.getPointAt(0.0, tmpV2);
    const endLookPos = lookSpline.getPointAt(0.0, tmpV3);
    evalHeroDronePose(0.0, t, droneAnchorTarget, droneLookTarget);

    const moveEase = easeInGlide((u - 0.14) / 0.86);
    const turnEase = smoother01((u - 0.06) / 0.46);
    const hoverArcY = Math.sin(smoother01(u) * Math.PI) * 0.42;

    droneWorldPos.lerpVectors(takeoffStartDronePos, droneAnchorTarget, moveEase);
    droneWorldPos.y += hoverArcY;

    currentCamPos.lerpVectors(takeoffStartCamPos, endCamPos, easeInGlide(u));
    currentLookPos.lerpVectors(takeoffStartLookPos, endLookPos, smoother01(u));
    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookPos);

    return {
      dronePos: droneWorldPos,
      droneAnchorTarget,
      droneLookTarget,
      moveEase,
      turnEase,
      yawRad: 0.08 + turnEase * (Math.PI - 0.08),
      pitchRad: 0.04 * (1 - turnEase) + 0.14 * moveEase,
      rollRad: Math.sin(turnEase * Math.PI) * 0.10,
      alignK: u > 0.52 ? smoother01((u - 0.52) / 0.48) : 0.0,
      skidsRetract: smoother01((u - 0.08) / 0.44),
      rpm: 0.58 + smoother01(u / 0.28) * 0.42,
      cloudRushEnv: Math.sin(Math.max(0, (u - 0.34) / 0.66) * Math.PI),
      mistOpacity: Math.sin(u * Math.PI) * 0.10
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
  // 2D. Phase B — C2-Continuous 4-Shot Auto-Director (Zero Boundary Snaps!)
  // --------------------------------------------------------------------------
  function updateCinemaFrame({ dt, t, p, onHeartImpact }) {
    // 1. Determine active director shot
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

    evalHeroDronePose(p, t, droneWorldPos, droneLookTarget);

    // C2-Smooth FPV Envelope: starts cleanly at 0.0 (p=0.425) and finishes at 0.0 BEFORE p=0.585!
    let goalFpvBlend = 0.0;
    if (activeShot === 'fpv') {
      if (state.camMode === 'fpv') {
        goalFpvBlend = 1.0 - smoother01((p - 0.545) / 0.036);
      } else {
        const fpvIn = smoother01((p - 0.425) / 0.038);
        const fpvOut = 1.0 - smoother01((p - 0.542) / 0.038);
        goalFpvBlend = fpvIn * fpvOut;
      }
    }
    state.fpvBlend += (goalFpvBlend - state.fpvBlend) * (1 - Math.exp(-dt * 6.8));

    let baseGoalFov = 40;
    let camRollTarget = 0.0;
    let showFlyingDrone = p < 0.710;
    let droneScaleTarget = 0.88;

    camSpline.getPointAt(p, tmpV1);
    lookSpline.getPointAt(p, tmpV2);

    // 2. Shot-Specific Camera Framing (C2-Continuous Across All Boundaries)
    if (activeShot === 'chase') {
      tmpV1.x += (Math.sin(t * 0.42) * 0.20 + state.smoothMouseX * 0.85) * breathRamp;
      tmpV1.y += (Math.cos(t * 0.34) * 0.14 - state.smoothMouseY * 0.48) * breathRamp;
      baseGoalFov = 40;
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
      baseGoalFov = 40 + overtakeEnv * 3.0;
      camRollTarget = -flankSwing * 0.045;
    } else if (activeShot === 'fpv') {
      // Shot 3: Smoothly glide into Optical Pod FPV & glide back out to Rear Chase before 0.585
      const fb = state.fpvBlend;
      tmpV3.copy(droneWorldPos);
      tmpV3.y -= 0.18;
      tmpV1.lerp(tmpV3, fb);
      tmpV1.x += state.smoothMouseX * 0.42;
      tmpV1.y -= state.smoothMouseY * 0.26;
      tmpV2.lerp(droneLookTarget, fb);

      baseGoalFov = 40 + fb * (9.5 + Math.min(4.0, state.scrollVel * 60.0));
      camRollTarget = -Math.cos(p * Math.PI * 4.4) * 0.085 * fb;

      // Gently scale hull down to 0 while inside lens, then scale smoothly back up when exiting
      const hullFade = smoother01((fb - 0.52) / 0.24);
      droneScaleTarget = 0.88 * (1.0 - hullFade);
      showFlyingDrone = droneScaleTarget > 0.025;
    } else if (activeShot === 'impact') {
      // Shot 4: Stratosphere Aurora Dive -> AERO-AI X1 Fuses Into Diamond Crystal Heart
      const s4 = clamp01((p - 0.585) / (0.708 - 0.585));
      const impactIn = smoother01((p - 0.585) / 0.046);
      const centerEase = smoother01((p - 0.692) / 0.048);

      // Keep any tiny residual FPV blend smoothly decaying without a 1-frame snap
      if (state.fpvBlend > 0.001) {
        tmpV3.copy(droneWorldPos);
        tmpV3.y -= 0.18;
        tmpV1.lerp(tmpV3, state.fpvBlend);
      }

      tmpV1.x +=
        -2.3 * (1.0 - portraitT * 0.45) * impactIn * (1.0 - centerEase) +
        state.smoothMouseX * 0.55;
      tmpV1.y += -0.52 * impactIn * (1.0 - centerEase) - state.smoothMouseY * 0.32;
      tmpV2.lerp(DIAMOND_ANCHOR, impactIn * (1.0 - centerEase * 0.18));

      if (p < 0.710) {
        showFlyingDrone = true;
        evalHeroDronePose(0.585, t, tmpV3, droneLookTarget);
        const diveT = Math.pow(s4, 1.30);
        const arcX = Math.sin(s4 * Math.PI) * (3.0 * (1.0 - portraitT * 0.45));
        const arcY = Math.sin(s4 * Math.PI) * 1.9;
        droneWorldPos.lerpVectors(tmpV3, DIAMOND_ANCHOR, diveT);
        droneWorldPos.x += arcX;
        droneWorldPos.y += arcY;
        droneLookTarget.copy(DIAMOND_ANCHOR);

        const fuseShrink = smooth01((s4 - 0.85) / 0.15);
        droneScaleTarget = 0.88 * (1.0 - fuseShrink * 0.96);
      } else {
        showFlyingDrone = false;
      }

      if (p >= 0.706 && !state.impactTriggered) {
        state.impactTriggered = true;
        state.impactShock = 0.001;
        if (typeof onHeartImpact === 'function') onHeartImpact();
      }

      baseGoalFov = 40 + impactIn * 2.0 - centerEase * 6.0;
    } else {
      // Shot 5: Macro Diamond Heart (85mm) -> Spatial Portals Chamber (28mm)
      tmpV1.x += (Math.sin(t * 0.42) * 0.22 + state.smoothMouseX * 0.95) * breathRamp;
      tmpV1.y += (Math.cos(t * 0.34) * 0.16 - state.smoothMouseY * 0.55) * breathRamp;
      baseGoalFov = p < 0.89 ? 31 : 42;
      showFlyingDrone = false;
    }

    // 3. Smooth Attack-Decay Heart Impact Wave (Replaces Harsh 1-Frame Step & Jitter Shake!)
    if (state.impactShock > 0) {
      state.impactShock += dt * 0.68;
      if (state.impactShock >= 1.0) {
        state.impactShock = 0.0;
        state.impactPulse = 0.0;
        state.cutFlash = 0.0;
      } else {
        const s = state.impactShock;
        // Smooth rise over first 14% (~0.2s) then silky exponential decay — zero frame stutter!
        const attack = Math.sin(Math.min(1, s / 0.14) * Math.PI * 0.5);
        const decay = Math.pow(1.0 - s, 1.75);
        state.impactPulse = attack * decay;
        state.cutFlash = Math.sin(Math.min(1, s / 0.28) * Math.PI) * 0.34 * (1.0 - s);

        // Gentle cinematic shockwave lens push-back along Z (instead of jagged jitter)
        const pushBack = Math.sin(s * Math.PI) * (1.0 - s) * 0.55;
        tmpV1.z += pushBack;
      }
    } else {
      state.impactPulse = Math.max(0, state.impactPulse - dt * 2.2);
      state.cutFlash = Math.max(0, state.cutFlash - dt * 3.0);
    }

    // 4. Smooth Camera Position, LookAt Quaternion & Roll Damping
    const camPosLerp = 1 - Math.exp(-dt * 6.8);
    const camQuatLerp = 1 - Math.exp(-dt * 6.5);
    currentCamPos.lerp(tmpV1, camPosLerp);
    currentLookPos.lerp(tmpV2, camQuatLerp);
    camera.position.copy(currentCamPos);

    smoothCamRoll += (camRollTarget - smoothCamRoll) * (1 - Math.exp(-dt * 6.2));
    dummyLookObj.position.copy(currentCamPos);
    dummyLookObj.lookAt(currentLookPos);
    if (Math.abs(smoothCamRoll) > 0.0005) {
      dummyLookObj.rotateZ(smoothCamRoll);
    }
    camera.quaternion.slerp(dummyLookObj.quaternion, camQuatLerp);

    const goalFov = getResponsiveFov(baseGoalFov);
    camera.fov += (goalFov - camera.fov) * (1 - Math.exp(-dt * 4.5));
    camera.updateProjectionMatrix();

    return {
      activeShot,
      showFlyingDrone,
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
