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
 *           monotonically-forward C2-continuous 4-shot Auto-Director
 *           (Chase -> Fly-By -> FPV -> Heart Impact -> Macro Diamond).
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
  const tmpV5 = new THREE.Vector3();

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
  // 2D. Phase B — Monotonically-Forward C2-Continuous 4-Shot Auto-Director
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
    //    Instead of lunging the camera forward (+9u) and pulling it backward (-9u),
    //    the CAMERA cruises steadily on camSpline(p), while the DRONE slides gently
    //    under the lens on entry and accelerates smoothly forward out into frame on exit!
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
      // Camera stays on smooth forward spline with only a gentle vertical drop (-1.05y)
      // matching the drone's under-chin optical pod altitude -> ZERO backward velocity!
      tmpV1.x += state.smoothMouseX * 0.42;
      tmpV1.y += -1.05 * fb - state.smoothMouseY * 0.26;

      // Gentle look alignment forward along drone trajectory
      tmpV2.lerp(droneLookTarget, fb * 0.65);

      // Subtle aerodynamic FPV lens widening & banking roll
      baseGoalFov = 40.0 + fb * (8.5 + Math.min(3.5, state.scrollVel * 48.0));
      camRollTarget = -Math.cos(p * Math.PI * 4.4) * 0.078 * fb;

      // Tuck drone cleanly below lens & shrink smoothly before lens reaches it (zero near-plane clip!)
      const hullHide = sineInOut01((fb - 0.18) / 0.34);
      droneWorldPos.y -= hullHide * 1.45;
      droneScaleTarget = 0.88 * (1.0 - hullHide);
    } else {
      // Continuous Unified Aurora Impact -> Macro Diamond -> 05 Portals (p: 0.585 -> 1.0)
      // Eliminates the old hard boundary jump at p = 0.735!
      const impactEnv =
        sineInOut01((p - 0.585) / 0.055) * (1.0 - sineInOut01((p - 0.695) / 0.065));
      const macroEnv =
        sineInOut01((p - 0.690) / 0.075) * (1.0 - sineInOut01((p - 0.875) / 0.070));
      const portalEnv = sineInOut01((p - 0.885) / 0.075);

      // Smooth lateral framing during Aurora dive, seamlessly centering for Diamond & Portals
      tmpV1.x +=
        -2.1 * (1.0 - portraitT * 0.45) * impactEnv +
        (Math.sin(t * 0.42) * 0.20 + state.smoothMouseX * 0.75) * (1.0 - impactEnv * 0.45);
      tmpV1.y +=
        -0.46 * impactEnv +
        (Math.cos(t * 0.34) * 0.14 - state.smoothMouseY * 0.42) * (1.0 - impactEnv * 0.45);

      // Smoothly gaze toward Diamond Heart during impact, then blend seamlessly onto lookSpline
      tmpV2.lerp(DIAMOND_ANCHOR, impactEnv * 0.85);

      // Smooth continuous FOV: 40° (entry) -> 41.5° (aurora) -> 31.5° (macro diamond) -> 42° (portals)
      baseGoalFov =
        40.0 + impactEnv * 1.5 - macroEnv * 8.5 + portalEnv * 2.0;

      // Smooth C2-Continuous Drone Dive from Cruise Trajectory into Diamond Heart Core
      if (p < 0.715) {
        const s4 = clamp01((p - 0.585) / (0.708 - 0.585));
        const diveBlend = smoother01(s4);
        // Start from current cruise trajectory so position & tangent match p=0.585 with ZERO snap!
        tmpV3.copy(droneWorldPos);
        tmpV5.copy(droneLookTarget);

        const arcX = Math.sin(s4 * Math.PI) * (2.6 * (1.0 - portraitT * 0.45));
        const arcY = Math.sin(s4 * Math.PI) * 1.65;
        droneWorldPos.lerpVectors(tmpV3, DIAMOND_ANCHOR, diveBlend);
        droneWorldPos.x += arcX;
        droneWorldPos.y += arcY;
        droneLookTarget.lerpVectors(tmpV5, DIAMOND_ANCHOR, smoother01(s4 / 0.35));

        // Silky fusion scale-down right into the diamond core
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

    // 5. Silky Heart Impact Shockwave (Purely Optical Pulse + Gentle FOV Breath — ZERO Camera Pushback!)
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
        // Gentle optical breathing instead of reversing Z motion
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

    // Keep drone mesh mounted until well after impact so WebGPU never rebuilds shadow/render lists mid-shot!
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
