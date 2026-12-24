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
 * Strictly-monotonic C1 Hermite descent speed profile for orbitalDroneSpline:
 *   • Unhurried catapult release & glide out of Launch Bay 01 (m: 0.00 -> 0.22)
 *   • Majestic upper-atmosphere glide during wide view & slow hero arc (m: 0.22 -> 0.64)
 *   • Smooth, deliberate downward sky-plunge acceleration (m: 0.64 -> 0.88)
 *   • Calm pull-out & Everest atmospheric cruise handoff (m: 0.88 -> 1.00)
 */
const ORBITAL_DESCENT_KNOTS = [
  { m: 0.00, s: 0.000, d: 0.58 },
  { m: 0.22, s: 0.165, d: 0.78 },
  { m: 0.62, s: 0.465, d: 0.74 },
  { m: 0.72, s: 0.570, d: 1.38 },
  { m: 0.89, s: 0.885, d: 1.15 },
  { m: 1.00, s: 1.000, d: 0.52 }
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
  // 2E. Phase A2 — Serene, Unhurried Hollywood NASA Re-Entry Choreography
  //     Timeline u ∈ [0.0 -> 1.0] (26.0s — ZERO dizziness, ZERO camera shake!)
  //     • Shot 1–3 (0.00–0.70, ~18.2s — ONE UNBROKEN SILKY MASTER TAKE!):
  //         - 0.00–0.18: Magnetic clamps open, slow pivot facing curved Earth,
  //                      calm steady glide out of Launch Bay 01
  //         - 0.18–0.38: Camera glides gracefully back to a wide orbital shot
  //                      over Earth as Valkyrie fires rear -Z de-orbit burn &
  //                      slowly pitches into NASA +38° High-AoA; subtle plasma
  //                      ignition begins along the RCC heat shield
  //         - 0.38–0.65: Slow telephoto zoom-in to full-frame paired with a
  //                      serene ~82° sweeping arc (NEVER dizzying!) to admire
  //                      the glowing ceramic belly & soft ionized plasma sheath
  //         - 0.65–0.70: Valkyrie smoothly pitches nose-down & accelerates ahead
  //     • Shot 4 (0.70–0.89, ~5.0s): [DISTANT SKY PLUNGE] Calm long-lens ground-
  //                      to-sky track watching Valkyrie streak gracefully down
  //                      with realistic fiery wake & subtle Mach vapor cone
  //     • Shot 5 (0.89–1.00, ~2.8s): [EVEREST ENTRY] Smooth cut to rear chase
  //                      as plasma cools, stealth wings deploy over Everest
  // --------------------------------------------------------------------------
  function updateTakeoffFrame(uIn, t) {
    const u = clamp01(uIn);
    const asp = getViewportAspect();
    const portraitT = asp < 1.0 ? clamp01((1.0 - asp) / 0.58) : 0.0;

    // Exact Everest Phase B start targets for zero-hitch handoff at u = 1.0
    const endCamPos = camSpline.getPointAt(0.0, tmpV2);
    const endLookPos = lookSpline.getPointAt(0.0, tmpV3);
    evalHeroDronePose(0.0, t, droneAnchorTarget, tmpV4);

    // 1. Unhurried NASA Re-Entry Mechanical, Aerodynamic & Thermal Envelopes
    const clampRetract = smoother01(u / 0.085);
    const skidsRetract = 1.0;
    const turnEase = smoother01((u - 0.025) / 0.105);

    // Slow, majestic Earth limb expansion as Valkyrie descends toward the atmosphere
    const plungeProgress = smoother01((u - 0.16) / 0.54);

    // Twin Rear (-Z) 2D Stealth Plasma Thrusters:
    //   • Gentle de-orbit burn exiting station (0.12 -> 0.36)
    //   • Soft stabilization glow during NASA High-AoA plasma glide (0.36 -> 0.62)
    //   • Clean downward acceleration burn entering sky-plunge (0.63 -> 0.83)
    const deorbitBurn = smoother01((u - 0.12) / 0.06) * (1.0 - smoother01((u - 0.34) / 0.12));
    const plungeBoost = sineInOut01((u - 0.61) / 0.06) * (1.0 - smoother01((u - 0.81) / 0.08));
    const jetPower = clamp01(Math.max(deorbitBurn * 0.88, 0.18 * (1.0 - smoother01((u - 0.84) / 0.06)), plungeBoost * 0.90));

    // Variable-Sweep Stealth Wings remain tucked in hypersonic delta through re-entry,
    // then unfold gracefully as Valkyrie enters Everest atmosphere (u: 0.85 -> 0.96)
    const propBlend = smoother01((u - 0.85) / 0.11);
    const rpm = smoother01((u - 0.86) / 0.10);

    // Authentic NASA High-AoA Pitch Attitude (radians around local +X):
    //   Gradually pitches NOSE UP (+36° = -0.63 rad) to present flat RCC heat-shield belly,
    //   holds serenely throughout the slow hero arc, then pitches smoothly nose-down for plunge!
    const nasaAoAIn = smoother01((u - 0.22) / 0.16);
    const nasaAoAOut = smoother01((u - 0.62) / 0.09);
    const nasaHighAoA = nasaAoAIn * (1.0 - nasaAoAOut);
    const rapidPlungeNose = sineInOut01((u - 0.64) / 0.08) * (1.0 - smoother01((u - 0.86) / 0.10));

    // Gradual Photorealistic Thermal Heating Curve (never snaps on abruptly!):
    //   • Gentle cherry-red glow builds as air thickens (u: 0.28 -> 0.46)
    //   • Peak luminous 1,800°C plasma ionization during slow hero view (u: 0.46 -> 0.68)
    //   • Smooth atmospheric cooling across Sky Plunge (u: 0.72 -> 0.87)
    const heatIgnite = smoother01((u - 0.28) / 0.18);
    const heatCool = 1.0 - smoother01((u - 0.76) / 0.12);
    const reentryHeat = clamp01(heatIgnite * heatCool);

    // Volumetric fiery plasma wake (builds smoothly into Shot 4 distant sky plunge)
    const meteorTail = clamp01(
      smoother01((u - 0.36) / 0.16) * (1.0 - smoother01((u - 0.81) / 0.08))
    );

    // Subtle photorealistic Prandtl-Glauert supersonic vapor shock cone in Shot 4 (u: 0.73 -> 0.88)
    const sonicShock = clamp01(
      sineInOut01((u - 0.73) / 0.055) * (1.0 - sineInOut01((u - 0.825) / 0.060))
    );

    // Subtle warm stratospheric horizon glow only (keeps upper space dark & photorealistic!)
    const reentryBackdrop = clamp01(
      sineInOut01((u - 0.38) / 0.12) * (1.0 - sineInOut01((u - 0.68) / 0.12)) * 0.32
    );

    // Realistic Plasma Shield Temperature Readout (0°C -> 1,800°C -> 680°C)
    let plasmaTempC = 0;
    if (u >= 0.28 && u <= 0.88) {
      const rampUp = smoother01((u - 0.28) / 0.20);
      const coolDown = 1.0 - smoother01((u - 0.75) / 0.13);
      plasmaTempC = Math.round(1800 * rampUp * (0.28 + 0.72 * coolDown));
    }

    // Gentle stratosphere cloud deck entry right before Everest cruise
    const cloudBreach =
      sineInOut01((u - 0.83) / 0.055) * (1.0 - sineInOut01((u - 0.915) / 0.065));
    const cutMistPulse = Math.exp(-Math.pow((u - 0.89) / 0.022, 2.0));

    // Deep space & curved Earth remain sharp through Shots 1–3, crossfading cleanly into Everest sky
    const spaceFade = 1.0 - smoother01((u - 0.66) / 0.10);
    const everestReveal = smoother01((u - 0.68) / 0.17);

    // 2. Valkyrie World Trajectory along Unhurried C1-Monotonic Orbital Descent Spline
    const moveProgress = clamp01((u - 0.12) / 0.88);
    const clampedS = mapOrbitalDescentS(moveProgress);

    let useTangentAlign = false;
    let divePitchOffset = 0.0;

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
      orbitalDroneSpline.getPointAt(clampedS, droneWorldPos);
      const lookS = Math.min(1.0, clampedS + 0.024);
      orbitalDroneSpline.getPointAt(lookS, droneLookTarget);

      // Authentic NASA High-AoA nose-up (-0.63 rad = 36° up) -> smooth plunge nose-down (+0.15 rad)
      divePitchOffset = -0.63 * nasaHighAoA + 0.15 * rapidPlungeNose;

      const handoffBlend = smoother01((u - 0.90) / 0.10);
      if (handoffBlend > 0.0001) {
        droneWorldPos.lerp(droneAnchorTarget, handoffBlend);
        droneLookTarget.lerp(tmpV4, handoffBlend);
        divePitchOffset = divePitchOffset * (1.0 - handoffBlend) + 0.10 * handoffBlend;
      }
    }

    // Orthonormal flight basis along true velocity tangent (ZERO roll jitter!)
    orbitalDroneSpline.getTangentAt(clampedS, diveTangent).normalize();
    diveRight.crossVectors(diveTangent, worldUp);
    if (diveRight.lengthSq() < 0.0001) {
      diveRight.set(1, 0, 0);
    } else {
      diveRight.normalize();
    }
    diveUp.crossVectors(diveRight, diveTangent).normalize();

    // 3. Calm, Unhurried Hollywood IMAX Camera Choreography (ZERO Dizziness!)
    let desiredFov = 40.0;
    let band = 0; // 0 = Continuous Tunnel Exit -> Wide Orbital -> Slow Hero Zoom/Arc, 1 = Distant Sky Plunge, 2 = Everest Cut

    if (u < 0.700) {
      // CONTINUOUS UNBROKEN MASTER TAKE (u: 0.00 -> 0.70, ~18.2 seconds — ZERO jarring cuts!):
      //   • 0.00–0.125: Calm hover release & pivot inside Launch Bay 01
      //   • 0.125–0.22: Centered glide out through tunnel mouth facing curved Earth
      //   • 0.22–0.38: Camera glides gracefully back & out to a wide orbital vantage (21u)
      //   • 0.38–0.64: Slow silky telephoto zoom to full-frame (7.2u) along a calm ~82° arc
      //                so viewer savors the glowing RCC heat-shield & ionized plasma sheath!
      //   • 0.64–0.70: Valkyrie pitches nose-down and pulls gracefully ahead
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
        // Smooth continuous orbital polar coordinates around Valkyrie (never spins rapidly!)
        const clearTunnelK = smoother01((u - 0.185) / 0.155); // Expands out only AFTER clearing tunnel mouth!
        const zoomInK = smoother01((u - 0.380) / 0.170);      // Unhurried 4.4s glide into full-frame
        const gentleArcK = sineInOut01((u - 0.390) / 0.260);  // Serene 6.8s sweeping arc (~82° total!)
        const pullAwayK = easeInGlide((u - 0.640) / 0.060);   // Graceful plunge acceleration away

        // Distance: 5.8u (tunnel exit) -> 20.5u (wide orbital Earth vista) -> 7.2u (hero full-frame) -> 13.5u (plunge)
        const exitDist = 5.8 + portraitT * 1.5;
        const wideDist = 20.5 + portraitT * 4.2;
        const heroDist = 7.2 + portraitT * 2.2;
        const baseWide = exitDist * (1.0 - clearTunnelK) + wideDist * clearTunnelK;
        const distR = baseWide * (1.0 - zoomInK) + heroDist * zoomInK + pullAwayK * 6.5;

        // Calm, non-dizzying azimuthal sweep:
        // Starts directly aft (-PI = -3.14 rad) exiting tunnel -> drifts gently to aft-starboard (-2.50 rad)
        // -> glides serenely forward to a dramatic three-quarter bow/belly profile (-1.05 rad, ~82° total sweep!)
        const theta = -Math.PI + clearTunnelK * 0.64 + gentleArcK * 1.45;

        // Vertical elevation: centered in tunnel (+0.55) -> high orbital overlook (+4.4)
        // -> gentle three-quarter lower-bow reveal (-1.15) to showcase glowing RCC tiles
        const elevTunnel = 0.55;
        const elevWide = 4.4;
        const elevHero = -1.15 * Math.sin(gentleArcK * Math.PI * 0.85) + 0.55;
        const elevBase = elevTunnel * (1.0 - clearTunnelK) + elevWide * clearTunnelK;
        const elevY = elevBase * (1.0 - zoomInK) + elevHero * zoomInK + pullAwayK * 2.2;

        orbitalDiveCamPos
          .copy(droneWorldPos)
          .addScaledVector(diveRight, Math.sin(theta) * distR)
          .addScaledVector(diveTangent, Math.cos(theta) * distR)
          .addScaledVector(diveUp, elevY);

        // Keep strictly clear of Launch Bay ceiling/floor while still inside tunnel mouth (z > 235)
        if (orbitalDiveCamPos.z > 235.0) {
          orbitalDiveCamPos.y = Math.max(
            DOCK_BASE.y - 0.70,
            Math.min(DOCK_BASE.y + 0.85, orbitalDiveCamPos.y)
          );
        }

        // Look target smoothly shifts from distant Earth horizon toward dead-center Valkyrie
        const lookLead = (1.0 - clearTunnelK) * 18.0 + clearTunnelK * (1.0 - zoomInK) * 4.8 + pullAwayK * 2.5;
        orbitalDiveLookPos
          .copy(droneWorldPos)
          .addScaledVector(diveTangent, lookLead);

        // Silky cinema lens zoom: 40° -> 37° (wide orbital) -> 30° (hero compression) -> 35° (plunge)
        desiredFov = 40.0 - clearTunnelK * 3.0 - zoomInK * 7.0 + pullAwayK * 5.0;
      }
    } else if (u < 0.890) {
      // SHOT 4: CALM DISTANT SKY-PLUNGE TRACKING (Long Lens Looking Up Into The Heavens!)
      band = 1;
      const p4 = smoother01((u - 0.700) / 0.190);

      const fwdAhead = 24.5 - p4 * 12.5 + portraitT * 4.8;
      const sideWide = 13.8 - p4 * 4.2 + portraitT * 2.4;
      const belowSky = -8.8 + p4 * 9.8;

      orbitalDiveCamPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, fwdAhead)
        .addScaledVector(diveRight, sideWide)
        .addScaledVector(diveUp, belowSky);

      orbitalDiveLookPos
        .copy(droneWorldPos)
        .addScaledVector(diveTangent, -2.2 * (1.0 - p4 * 0.65));

      desiredFov = 31.0 + p4 * 5.5;
    } else {
      // SHOT 5: SERENE CUT TO EVEREST MOUNTAIN FLIGHT (Seamless C2 Handoff!)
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

    // Crisp editorial cuts ONLY between distant camera setups (Shots 3->4 and 4->5)
    const isBandCut = lastTakeoffBand !== -1 && lastTakeoffBand !== band;
    lastTakeoffBand = band;

    if (isBandCut) {
      currentCamPos.copy(orbitalDiveCamPos);
      currentLookPos.copy(orbitalDiveLookPos);
    } else {
      // Gentle Cinema Dolly Smoothing (zero twitchiness, zero nausea!)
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

    // Classify active Hollywood shot stage for Cinema Telemetry HUD
    let takeoffStage = 'dock_release';
    if (u >= 0.89) takeoffStage = 'everest_entry';
    else if (u >= 0.70) takeoffStage = 'sky_plunge';
    else if (u >= 0.38) takeoffStage = 'hero_orbit';
    else if (u >= 0.19) takeoffStage = 'orbital_wide';

    // Subtle atmospheric cloud veil strictly at Everest entry (zero whiteout!)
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
      aoaDegrees: Math.round(nasaHighAoA * 36.0),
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
