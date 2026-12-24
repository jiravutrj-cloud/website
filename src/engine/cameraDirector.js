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

// Unhurried, stately Hollywood IMAX duration (26s) for serene zero-dizziness pacing:
// Tunnel Release -> Wide Earth Approach -> Slow Telephoto Hero Arc -> Distant Sky Plunge -> Everest
export const ORBITAL_TAKEOFF_DURATION = 26.0;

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
 * Strictly-monotonic C1 Hermite descent speed profile for Low-G Aerobraking Glide:
 *   • Unhurried catapult release & glide out of Launch Bay 01 (m: 0.00 -> 0.22)
 *   • Majestic shallow upper-atmosphere glide during wide view & slow hero arc (m: 0.22 -> 0.62)
 *   • Smooth sustained-G shallow aerobraking flare bleeding off Mach velocity (m: 0.62 -> 0.88)
 *   • Calm tangential level-off into Everest alpine cruise (m: 0.88 -> 1.00 — ZERO snap pull-up!)
 */
const ORBITAL_DESCENT_KNOTS = [
  { m: 0.00, s: 0.000, d: 0.58 },
  { m: 0.22, s: 0.165, d: 0.78 },
  { m: 0.62, s: 0.480, d: 0.82 },
  { m: 0.76, s: 0.640, d: 1.18 },
  { m: 0.90, s: 0.880, d: 0.92 },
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

  let smoothCamRoll = 0.0;
  let lastTakeoffBand = -1;

  // --------------------------------------------------------------------------
  // 2B. Portrait-Safe Idle Camera Distance inside Orbital Launch Bay 01
  // --------------------------------------------------------------------------
  function getIdleCamZ() {
    const asp = getViewportAspect();
    const fovRad = (getResponsiveFov(40) * Math.PI) / 180;
    const tanHalfV = Math.tan(fovRad * 0.5);
    const neededDistForWidth = 2.38 / Math.max(0.11, tanHalfV * asp);
    const dist = Math.max(5.4, Math.min(11.6, neededDistForWidth));
    return IDLE_DRONE_BASE.z + dist;
  }

  // --------------------------------------------------------------------------
  // 2C. Rule-of-Thirds Hero Spacecraft Pose Along Everest Flight Spline
  // --------------------------------------------------------------------------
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
    const dP = Math.max(0.005, Math.min(0.72, p + baseLead));
    const lP = Math.min(0.76, dP + 0.032);

    camSpline.getPointAt(dP, outPos);
    camSpline.getPointAt(lP, outLook);

    const weaveAmp = 1.12 * (1.0 - portraitT * 0.50);
    const weave = Math.sin(p * Math.PI * 4.4) * weaveAmp * (1.0 - titleClear * 0.80);
    const vOff = -1.25 - portraitT * 0.36 - titleClear * 0.46 + Math.sin(t * 1.45) * 0.06;

    outPos.x += weave;
    outPos.y += vOff;
    outLook.x += weave * 0.65;
    outLook.y += vOff - 0.18;

    return { pos: outPos, look: outLook };
  }

  // Initialize camera immediately inside Orbital Launch Bay 01 facing Valkyrie & Earth
  currentCamPos.set(DOCK_BASE.x, DOCK_BASE.y + 0.18, getIdleCamZ());
  takeoffStartCamPos.copy(currentCamPos);
  camera.position.copy(currentCamPos);
  camera.lookAt(currentLookPos);

  // --------------------------------------------------------------------------
  // 2D. Phase A1 — Space Data Center Idle Hover & Takeoff Capture
  // --------------------------------------------------------------------------
  function updateIdleFrame(t) {
    const idleCamZ = getIdleCamZ();

    currentCamPos.set(
      DOCK_BASE.x + state.smoothMouseX * 0.28,
      DOCK_BASE.y + 0.18 - state.smoothMouseY * 0.14,
      idleCamZ
    );
    currentLookPos.set(
      DOCK_BASE.x,
      DOCK_BASE.y - 0.26,
      DOCK_BASE.z - 34.0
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
        IDLE_DRONE_BASE.x,
        IDLE_DRONE_BASE.y + Math.sin(t * 1.85) * 0.035,
        IDLE_DRONE_BASE.z
      ),
      droneRotX: 0.03 - state.smoothMouseY * 0.035,
      droneRotY: 0.12 + Math.sin(t * 0.42) * 0.05 + state.smoothMouseX * 0.12,
      droneRotZ: -state.smoothMouseX * 0.02
    };
  }

  function captureTakeoffStart(droneCurrentPos) {
    takeoffStartDronePos.copy(droneCurrentPos || IDLE_DRONE_BASE);
    takeoffStartCamPos.copy(camera.position);
    takeoffStartLookPos.copy(currentLookPos);
    lastTakeoffBand = -1;
  }

  // --------------------------------------------------------------------------
  // 2E. Phase A2 — Realistic NASA Shallow Atmospheric Glide & Low-G Flare
  //     (ZERO unrealistic vertical plunge or high-G snap pull-up!)
  //     Timeline u ∈ [0.0 -> 1.0] (26.0s):
  //       • 0.00–0.18: Launch Bay 01 release, slow pivot facing curved Earth
  //       • 0.18–0.38: Wide orbital shot — shallow de-orbit glide & NASA +36° AoA
  //       • 0.38–0.65: Slow telephoto zoom-in & calm ~82° arc over RCC heat shield
  //       • 0.65–0.89: [LOW-G AEROBRAKING FLARE ≤ 2.9G] Long shallow asymptotic
  //                    glide descent; Stealth Airbrakes & V-Tail split-rudders
  //                    deploy to bleed off Mach energy while high-altitude wind
  //                    & blowing snow-mist rush over the wings & braking panels
  //       • 0.89–1.00: Tangential level-off into Everest cruise with airbrakes
  //                    gradually retracting from alpine approach braking
  // --------------------------------------------------------------------------
  function updateTakeoffFrame(uIn, t) {
    const u = clamp01(uIn);
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    // Exact Everest Phase B start targets for zero-hitch tangential handoff at u = 1.0
    const endCamPos = camSpline.getPointAt(0.0, tmpV2);
    const endLookPos = lookSpline.getPointAt(0.0, tmpV3);
    evalHeroDronePose(0.0, t, droneAnchorTarget, tmpV4);

    // 1. Realistic Aerospace Mechanical, Low-G Aerobraking & Thermal Envelopes
    const clampRetract = smoother01(u / 0.085);
    const skidsRetract = 1.0;
    const turnEase = smoother01((u - 0.025) / 0.105);

    const plungeProgress = smoother01((u - 0.16) / 0.54);

    // Rear (-Z) 2D Stealth Plasma Thrusters:
    //   De-orbit burn out of Launch Bay -> shut down during atmospheric aerobraking!
    //   (Real spacecraft NEVER fire engines forward while opening airbrakes to slow down!)
    const deorbitBurn = smoother01((u - 0.12) / 0.06) * (1.0 - smoother01((u - 0.34) / 0.12));
    const idleStab = 0.16 * (1.0 - smoother01((u - 0.66) / 0.08));
    const jetPower = clamp01(Math.max(deorbitBurn * 0.88, idleStab));

    // Variable-Sweep Stealth Wings unfold EARLY before the lower-atmosphere aerobraking flare
    // (u: 0.72 -> 0.86) to generate wide-wing aerodynamic lift & keep peak G-load <= 2.9G!
    const propBlend = smoother01((u - 0.72) / 0.14);
    const rpm = smoother01((u - 0.74) / 0.12);

    // Active Stealth Airbrakes + Split V-Tail Decelerons:
    //   Deploy smoothly during the shallow aerobraking flare (u: 0.70 -> 0.82 -> 0.96 -> 0.30)
    //   to bleed supersonic energy into Everest alpine cruise without any sharp pull-up!
    const brakeOpen = smoother01((u - 0.69) / 0.11);
    const brakeEaseOff = smoother01((u - 0.91) / 0.09);
    const airbrakeDeploy = clamp01(brakeOpen * (1.0 - brakeEaseOff * 0.65));

    // High-speed alpine wind & blowing snow-mist intensity impacting the braking airframe
    const snowWindIntensity = clamp01(
      smoother01((u - 0.73) / 0.10) * (0.72 + airbrakeDeploy * 0.28)
    );

    // Physically realistic sustained G-load telemetry (1.0G cruise -> smooth 2.8G max flare!)
    const flareBell = sineInOut01((u - 0.66) / 0.13) * (1.0 - sineInOut01((u - 0.84) / 0.13));
    const aeroLoadG = 1.0 + flareBell * 1.85;

    // Authentic NASA Aerodynamic Pitch Attitude (NO nose-down steep dive!):
    //   • +36° nose-up High-AoA during hypersonic thermal braking (u: 0.22 -> 0.64)
    //   • Smoothly relaxes to a gentle +14° -> +6° shallow lifting-flare AoA during
    //     atmospheric airbraking so lift smoothly curves the flight path horizontal!
    const nasaAoAIn = smoother01((u - 0.22) / 0.16);
    const nasaAoAOut = smoother01((u - 0.62) / 0.14);
    const nasaHighAoA = nasaAoAIn * (1.0 - nasaAoAOut);
    const gentleFlareAoA = flareBell * 0.24; // Gentle +13.5° lifting-body flare attitude!

    // Gradual Photorealistic Thermal Heating Curve (cools cleanly BEFORE airbrake/snow phase!)
    const heatIgnite = smoother01((u - 0.28) / 0.18);
    const heatCool = 1.0 - smoother01((u - 0.69) / 0.13);
    const reentryHeat = clamp01(heatIgnite * heatCool);

    const meteorTail = clamp01(
      smoother01((u - 0.36) / 0.16) * (1.0 - smoother01((u - 0.74) / 0.10))
    );

    // Transonic Prandtl-Glauert moisture condensation cone right as airbrakes decelerate through Mach 1!
    const sonicShock = clamp01(
      sineInOut01((u - 0.71) / 0.055) * (1.0 - sineInOut01((u - 0.825) / 0.060))
    );

    const reentryBackdrop = clamp01(
      sineInOut01((u - 0.38) / 0.12) * (1.0 - sineInOut01((u - 0.66) / 0.12)) * 0.30
    );

    // Realistic Plasma Shield Temperature Readout (0°C -> 1,800°C -> cools to cold alpine air)
    let plasmaTempC = 0;
    if (u >= 0.28 && u <= 0.82) {
      const rampUp = smoother01((u - 0.28) / 0.20);
      const coolDown = 1.0 - smoother01((u - 0.68) / 0.14);
      plasmaTempC = Math.round(1800 * rampUp * Math.max(0.0, coolDown));
    }

    const cloudBreach =
      sineInOut01((u - 0.80) / 0.060) * (1.0 - sineInOut01((u - 0.915) / 0.065));
    const cutMistPulse = Math.exp(-Math.pow((u - 0.89) / 0.022, 2.0));

    const spaceFade = 1.0 - smoother01((u - 0.65) / 0.10);
    const everestReveal = smoother01((u - 0.67) / 0.16);

    // 2. Valkyrie Trajectory: Shallow, Wide-Radius Asymptotic Low-G Glide & Flare
    //    Replaces abrupt steep vertical drop with a physically continuous shallow descent
    //    (max descent slope ~17° -> asymptotic quadratic flare smoothly meeting Everest rail!)
    const moveProgress = clamp01((u - 0.12) / 0.88);
    const clampedS = mapOrbitalDescentS(moveProgress);

    let useTangentAlign = false;
    let divePitchOffset = 0.0;

    // Helper: evaluates shallow low-G asymptotic glide coordinates from Launch Bay -> Everest Start
    const evalShallowLowGPos = (sVal, outVec) => {
      orbitalDroneSpline.getPointAt(sVal, outVec);
      // Smoothly lift and flatten the steep mid-to-late vertical drop into an asymptotic
      // shallow glide curve (y decays quadratically toward droneAnchorTarget.y -> zero snap!)
      const startY = DOCK_BASE.y + 0.34;
      const targetY = droneAnchorTarget.y;
      const shallowRem = Math.pow(Math.max(0.0, 1.0 - sVal), 1.85);
      const asymptoticY = targetY + (startY - targetY) * shallowRem;
      const flattenBlend = smoother01((sVal - 0.16) / 0.34);
      outVec.y = outVec.y * (1.0 - flattenBlend) + asymptoticY * flattenBlend;
      return outVec;
    };

    if (u < 0.125) {
      const hoverLift = smoother01(u / 0.12) * 0.34;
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

      // Authentic NASA High-AoA (-0.63 rad = 36° nose-up) -> gentle aerobraking flare (-0.24 rad = +14° nose-up)
      // NEVER dives vertically nose-down or snaps abruptly!
      divePitchOffset = -0.63 * nasaHighAoA - gentleFlareAoA;

      const handoffBlend = smoother01((u - 0.89) / 0.11);
      if (handoffBlend > 0.0001) {
        droneWorldPos.lerp(droneAnchorTarget, handoffBlend);
        droneLookTarget.lerp(tmpV4, handoffBlend);
        divePitchOffset = divePitchOffset * (1.0 - handoffBlend) + 0.06 * handoffBlend;
      }
    }

    // True shallow-glide velocity tangent computed directly from our low-G glide curve!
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

    // 3. Calm, Unhurried Hollywood IMAX Camera Choreography (ZERO Dizziness!)
    let desiredFov = 40.0;
    let band = 0;

    if (u < 0.700) {
      band = 0;

      if (u < 0.125) {
        const bayK = smoother01(u / 0.125);
        orbitalDiveCamPos.set(
          takeoffStartCamPos.x * (1.0 - bayK * 0.30),
          takeoffStartCamPos.y + bayK * 0.18,
          takeoffStartCamPos.z + bayK * 0.55
        );
        orbitalDiveLookPos.lerpVectors(
          takeoffStartLookPos,
          tmpV5.set(DOCK_BASE.x, DOCK_BASE.y - 1.4, DOCK_BASE.z - 42.0),
          bayK
        );
        desiredFov = 40.0;
      } else {
        const clearTunnelK = smoother01((u - 0.185) / 0.155);
        const zoomInK = smoother01((u - 0.380) / 0.170);
        const gentleArcK = sineInOut01((u - 0.390) / 0.260);
        const pullAwayK = easeInGlide((u - 0.640) / 0.060);

        const exitDist = 5.8 + portraitT * 1.5;
        const wideDist = 20.5 + portraitT * 4.2;
        const heroDist = 7.2 + portraitT * 2.2;
        const baseWide = exitDist * (1.0 - clearTunnelK) + wideDist * clearTunnelK;
        const distR = baseWide * (1.0 - zoomInK) + heroDist * zoomInK + pullAwayK * 5.2;

        const theta = -Math.PI + clearTunnelK * 0.64 + gentleArcK * 1.45;

        const elevTunnel = 0.55;
        const elevWide = 4.4;
        const elevHero = -1.15 * Math.sin(gentleArcK * Math.PI * 0.85) + 0.55;
        const elevBase = elevTunnel * (1.0 - clearTunnelK) + elevWide * clearTunnelK;
        const elevY = elevBase * (1.0 - zoomInK) + elevHero * zoomInK + pullAwayK * 1.6;

        orbitalDiveCamPos
          .copy(droneWorldPos)
          .addScaledVector(diveRight, Math.sin(theta) * distR)
          .addScaledVector(diveTangent, Math.cos(theta) * distR)
          .addScaledVector(diveUp, elevY);

        if (orbitalDiveCamPos.z > 235.0) {
          orbitalDiveCamPos.y = Math.max(
            DOCK_BASE.y - 0.70,
            Math.min(DOCK_BASE.y + 0.85, orbitalDiveCamPos.y)
          );
        }

        const lookLead = (1.0 - clearTunnelK) * 18.0 + clearTunnelK * (1.0 - zoomInK) * 4.8 + pullAwayK * 2.2;
        orbitalDiveLookPos
          .copy(droneWorldPos)
          .addScaledVector(diveTangent, lookLead);

        desiredFov = 40.0 - clearTunnelK * 3.0 - zoomInK * 7.0 + pullAwayK * 4.0;
      }
    } else if (u < 0.890) {
      // SHOT 4: LOW-G SHALLOW AEROBRAKING FLARE & AIRBRAKE SHOWCASE
      // Clean three-quarter high-side tracking camera showing Valkyrie gliding shallowly
      // across the alpine sky with dorsal speedbrake & wing spoilerons deployed into wind & snow mist!
      band = 1;
      const p4 = smoother01((u - 0.700) / 0.190);

      const fwdAhead = 15.5 - p4 * 11.0 + portraitT * 3.8;
      const sideWide = 11.4 - p4 * 3.6 + portraitT * 2.2;
      const elevFlare = 1.4 + p4 * 2.4;

      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, fwdAhead)
        .addScaledVector(diveRight, sideWide)
        .addScaledVector(diveUp, elevFlare);

      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, -1.2 * (1.0 - p4 * 0.65));

      desiredFov = 33.0 + p4 * 5.0;
    } else {
      // SHOT 5: TANGENTIAL EVEREST MOUNTAIN APPROACH (Airbrakes ease smoothly into cruise!)
      band = 2;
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
      desiredFov = 42.0 - emK * 2.0;
    }

    const isBandCut = lastTakeoffBand !== -1 && lastTakeoffBand !== band;
    lastTakeoffBand = band;

    if (isBandCut) {
      currentCamPos.copy(orbitalDiveCamPos);
      currentLookPos.copy(orbitalDiveLookPos);
    } else {
      currentCamPos.lerp(orbitalDiveCamPos, 0.14);
      currentLookPos.lerp(orbitalDiveLookPos, 0.16);
    }

    camera.position.copy(currentCamPos);
    camera.lookAt(currentLookPos);

    const targetFov = getResponsiveFov(desiredFov);
    if (isBandCut) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    } else if (Math.abs(camera.fov - targetFov) > 0.02) {
      camera.fov += (targetFov - camera.fov) * 0.10;
      camera.updateProjectionMatrix();
    }

    let takeoffStage = 'dock_release';
    if (u >= 0.89) takeoffStage = 'everest_entry';
    else if (u >= 0.70) takeoffStage = 'aerobrake_flare';
    else if (u >= 0.38) takeoffStage = 'hero_orbit';
    else if (u >= 0.19) takeoffStage = 'orbital_wide';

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
