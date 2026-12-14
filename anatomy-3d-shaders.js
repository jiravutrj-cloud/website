/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * organ cloud 2.0 — Vita-Lumina 3D Anatomy Engine (v6.2 — Module 2/3: GPU Shaders)
 * File: anatomy-3d-shaders.js (Protected Production Module • Zero Placeholders)
 * License: Educational & Public Health Information Use Only. Unauthorized copying,
 *          WGSL/GLSL shader extraction, reverse engineering, or commercial use is prohibited.
 *
 * Responsibilities of Module 2 (`window.__RJA3D_SHADERS`):
 *  1. Official Rajavithi Hospital IP Attribution (`COPYRIGHT_META`)
 *  2. WGSL_MUSEUM_ENV         : Full-GPU 3D World-Class Science Museum Rotunda (Pearl / Peach + Cryo)
 *  3. WGSL_ANATOMY            : Dual-Entry Fragment Shader (`fs_main` Opaque + `fs_wboit` Transparency)
 *                               Wet Tissue Dual-Lobe PBR (GGX + Clearcoat), dpdx/dpdy Micro-Normal,
 *                               Analytical Soft AO, SSS, Axial/Coronal MRI Cross-Section Slicer,
 *                               Split-Liver Couinaud Plane & Cold Chain (4°C) -> Reperfusion (37°C)
 *  4. WGSL_WBOIT_COMPOSITE    : Order-Independent Transparency Fullscreen Resolve Pass (`textureLoad`)
 *  5. WGSL_COMPUTE_PHOTONS    : Adaptive WebGPU Compute Shader (`@workgroup_size(64)`) supporting
 *                               Ultra Tier (65,536 Particles + 2-Octave 3D Curl Noise) &
 *                               Smooth Tier (4,096 Particles) with Auto Density Alpha Calibration
 *  6. WGSL_PARTICLES          : Retina-Crisp Instanced Bokeh Renderer w/ Vertex-Stage Zero-Cull
 *  7. GLSL_ENV / GLSL_VS / FS : Complete WebGL2 (GLSL ES 3.00) Layer-2 Fallback Shaders
 *
 * Strictly Mobile-GPU NaN-safe: ascending smoothstep bounds, safePow, safeNorm,
 * uniform control-flow derivatives computed prior to any discard, and premultiplied alpha.
 *
 * Load order (async = false):
 *   1. ./anatomy-3d-geometry.js
 *   2. ./anatomy-3d-shaders.js
 *   3. ./anatomy-3d-engine.js
 * ============================================================================
 */
(function (global) {
  'use strict';

  var COPYRIGHT_META = Object.freeze({
    ownerTH: 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    ownerEN: 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Thailand',
    shortTH: '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ รพ.ราชวิถี • Anatomy 3D Shaders',
    shortEN: '© 2026–2027 Rajavithi Hospital COE in Organ Transplantation • Anatomy 3D Shaders',
    license: 'Educational & Public Health Use Only — All Rights Reserved (Copyright Act B.E. 2537)',
    module: 'anatomy-3d-shaders.js',
    version: '6.2.0-ip-protected'
  });

  // ==========================================================================
  // 1. WEBGPU WGSL — PASS 0: 3D WORLD-CLASS SCIENCE MUSEUM ROTUNDA ENVIRONMENT
  // ==========================================================================
  var WGSL_MUSEUM_ENV = /* wgsl */`
    // Copyright (c) 2026-2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
    struct SceneUniforms {
      viewProj      : mat4x4<f32>,
      camPos_time   : vec4<f32>, // xyz = camPos, w = time
      lightDir_mode : vec4<f32>, // xyz = lightDir, w = isDark
      scanParams    : vec4<f32>, // x = scanY, y = scanBlend, z = isPeach, w = aspect
      camRight      : vec4<f32>, // xyz = camRight, w = tanHalfY
      camUp         : vec4<f32>, // xyz = camUp, w = 0
      camFwd        : vec4<f32>, // xyz = camFwd, w = 0
      clipParams    : vec4<f32>, // x = clipEnabled, y = clipAxis, z = clipPos, w = txBlend
      thermalParams : vec4<f32>, // x = coldBlend, y = reperfY, z = reperfActive, w = physioTime
    };
    @group(0) @binding(0) var<uniform> scene : SceneUniforms;

    struct EnvOut {
      @builtin(position) clipPos : vec4<f32>,
      @location(0) ndc           : vec2<f32>,
    };

    fn envSafePow(b : f32, e : f32) -> f32 {
      return pow(max(b, 0.0001), e);
    }

    fn envSafeNorm(v : vec3<f32>) -> vec3<f32> {
      let l = length(v);
      return select(vec3<f32>(0.0, 1.0, 0.0), v / l, l > 0.0001);
    }

    fn envHash21(p : vec2<f32>) -> f32 {
      let q = fract(p * vec2<f32>(123.34, 456.21));
      let d = dot(q, q + vec2<f32>(45.32));
      return fract(d * (q.x + q.y));
    }

    fn evalDomeWall(p : vec3<f32>, t : f32, isDark : f32, isPeach : f32, forReflection : f32) -> vec3<f32> {
      let domeCenter = vec3<f32>(0.0, -1.09, 0.0);
      let domeRad = vec3<f32>(8.8, 7.4, 8.8);
      let N = envSafeNorm(-(p - domeCenter) / (domeRad * domeRad));
      let theta = atan2(p.z, p.x);
      let rHoriz = length(p.xz);
      let yFloor = -1.64;
      let h = max(p.y - yFloor, 0.0);

      let lightBase = mix(vec3<f32>(0.91, 0.935, 0.962), vec3<f32>(0.955, 0.925, 0.935), isPeach);
      let lightZenith = mix(vec3<f32>(0.985, 0.992, 1.0), vec3<f32>(1.0, 0.975, 0.980), isPeach);
      let darkBase = mix(vec3<f32>(0.105, 0.140, 0.190), vec3<f32>(0.145, 0.125, 0.165), isPeach);
      let darkZenith = mix(vec3<f32>(0.165, 0.215, 0.285), vec3<f32>(0.215, 0.175, 0.230), isPeach);

      let wallLow = mix(lightBase, darkBase, isDark);
      let wallHigh = mix(lightZenith, darkZenith, isDark);
      let elev = clamp(h / 6.8, 0.0, 1.0);

      let keyDir = envSafeNorm(vec3<f32>(0.38, 0.72, 0.58));
      let rimDir = envSafeNorm(vec3<f32>(-0.62, 0.48, -0.52));
      let hemi = 0.76 + 0.24 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
      let keyWrap = clamp((dot(N, keyDir) + 0.55) / 1.55, 0.0, 1.0);
      let rimWrap = clamp((dot(N, rimDir) + 0.45) / 1.45, 0.0, 1.0);

      var col = mix(wallLow, wallHigh, smoothstep(0.0, 0.85, elev));
      col *= (hemi * 0.78 + keyWrap * 0.22 + rimWrap * 0.10);

      // 16 radial architectural panel joints
      let panelPhase = abs(sin(theta * 8.0));
      let ribGroove = 1.0 - smoothstep(0.0, 0.018, panelPhase);
      let ribBevel = (1.0 - smoothstep(0.014, 0.042, panelPhase)) * smoothstep(0.008, 0.018, panelPhase);
      let seamFade = smoothstep(0.06, 0.40, h) * (1.0 - smoothstep(4.6, 6.2, h));
      col *= (1.0 - ribGroove * mix(0.075, 0.24, isDark) * seamFade);
      col += vec3<f32>(1.0, 1.0, 1.0) * ribBevel * mix(0.045, 0.035, isDark) * seamFade;

      let cornice = exp(-envSafePow((p.y - 2.38) / 0.026, 2.0));
      let lowerDado = exp(-envSafePow((p.y + 0.82) / 0.022, 2.0));
      col *= (1.0 - (cornice * 0.085 + lowerDado * 0.055) * mix(1.0, 1.8, isDark));

      // 6 recessed glass science exhibition alcoves around 360 degrees
      let bayCoord = (theta / 3.14159265) * 3.0;
      let bayFrac = fract(bayCoord) - 0.5;
      let bayIdx = floor(bayCoord);
      let inBayX = 1.0 - smoothstep(0.275, 0.305, abs(bayFrac));
      let inBayY = smoothstep(-0.78, -0.71, p.y) * (1.0 - smoothstep(1.62, 1.69, p.y));
      let bayMask = inBayX * inBayY;

      let frameOuterX = 1.0 - smoothstep(0.295, 0.335, abs(bayFrac));
      let frameOuterY = smoothstep(-0.84, -0.76, p.y) * (1.0 - smoothstep(1.66, 1.75, p.y));
      let frameRing = clamp(frameOuterX * frameOuterY - bayMask, 0.0, 1.0);
      col *= (1.0 - frameRing * mix(0.11, 0.32, isDark));

      if (bayMask > 0.005) {
        let localU = (bayFrac / 0.29) * 0.5 + 0.5;
        let localV = clamp((p.y + 0.75) / 2.40, 0.0, 1.0);
        let accentTeal = mix(vec3<f32>(0.14, 0.54, 0.52), vec3<f32>(0.32, 0.88, 0.82), isDark);
        let accentPeach = mix(vec3<f32>(0.84, 0.38, 0.52), vec3<f32>(0.98, 0.64, 0.74), isDark);
        let bayTint = mix(accentTeal, accentPeach, isPeach * 0.55);

        var panelCol = mix(
          mix(vec3<f32>(0.86, 0.91, 0.95), vec3<f32>(0.93, 0.89, 0.92), isPeach),
          mix(vec3<f32>(0.08, 0.14, 0.20), vec3<f32>(0.13, 0.11, 0.17), isPeach),
          isDark
        );
        let backGlow = exp(-envSafePow((localU - 0.5) / 0.42, 2.0)) * (0.45 + 0.55 * smoothstep(0.0, 0.85, localV));
        panelCol += bayTint * backGlow * mix(0.16, 0.26, isDark);

        let waveY = 0.52 + 0.08 * sin(localU * 10.0 + bayIdx * 1.4 + t * 0.65) * cos(localU * 4.5 - t * 0.35);
        let waveLine = exp(-envSafePow((localV - waveY) / 0.012, 2.0));
        let circleD = abs(length(vec2<f32>((localU - 0.5) * 1.35, localV - 0.54)) - 0.22);
        let diagramRing = exp(-envSafePow(circleD / 0.008, 2.0));
        let gridH = exp(-envSafePow(abs(fract(localV * 8.0) - 0.5) / 0.04, 2.0)) * 0.18;
        let graphic = clamp(waveLine * 0.55 + diagramRing * 0.38 + gridH, 0.0, 1.0);
        panelCol += mix(bayTint, vec3<f32>(1.0, 1.0, 1.0), 0.38) * graphic * mix(0.32, 0.55, isDark);

        let nicheLed = exp(-envSafePow((localV - 0.965) / 0.035, 2.0));
        panelCol += mix(vec3<f32>(1.0, 1.0, 1.0), bayTint, 0.22) * nicheLed * mix(0.45, 0.65, isDark);

        let glassSheen = exp(-envSafePow((localU * 0.85 - localV * 0.55 - 0.08) / 0.16, 2.0));
        panelCol += vec3<f32>(1.0, 1.0, 1.0) * glassSheen * mix(0.16, 0.09, isDark);

        col = mix(col, panelCol, bayMask * 0.88);
      }

      // 12 recessed ceiling spotlights casting soft scalloped wall washes
      let spotCoord = (theta / 3.14159265) * 6.0;
      let spotDist = abs(fract(spotCoord + 0.5) - 0.5) * 2.0;
      let dySpot = max(2.95 - p.y, 0.0);
      let coneWidth = 0.22 + dySpot * 0.17;
      let washX = exp(-envSafePow(spotDist / coneWidth, 2.0));
      let washY = (1.0 - smoothstep(2.65, 3.25, p.y)) * smoothstep(-1.35, 1.55, p.y);
      let spotCol = mix(
        mix(vec3<f32>(1.0, 0.995, 0.985), vec3<f32>(1.0, 0.94, 0.95), isPeach),
        mix(vec3<f32>(0.68, 0.94, 0.96), vec3<f32>(0.98, 0.78, 0.86), isPeach),
        isDark
      );
      col += spotCol * (washX * washY) * mix(0.18, 0.22, isDark);

      let fixDist = length(vec2<f32>(spotDist * 1.15, (p.y - 3.18) * 1.45));
      let fixCore = 1.0 - smoothstep(0.055, 0.11, fixDist);
      let fixHalo = exp(-envSafePow(fixDist / 0.24, 2.0));
      col += mix(vec3<f32>(1.0, 1.0, 1.0), spotCol, 0.25) * (fixCore * 0.85 + fixHalo * 0.22);

      // Clean radial zenith architectural skylight rings
      let skyRing1 = exp(-envSafePow((rHoriz - 3.45) / 0.42, 2.0)) * smoothstep(4.2, 5.2, p.y);
      let skyRing2 = exp(-envSafePow((rHoriz - 1.55) / 0.36, 2.0)) * smoothstep(5.4, 6.0, p.y);
      let skyCore = (1.0 - smoothstep(0.75, 1.15, rHoriz)) * smoothstep(5.8, 6.2, p.y);
      let skylight = clamp(skyRing1 * 0.62 + skyRing2 * 0.55 + skyCore * 0.48, 0.0, 1.0);
      col += mix(vec3<f32>(1.0, 1.0, 1.0), spotCol, 0.30) * skylight * mix(0.32, 0.46, isDark);

      // Continuous floor-wall cove LED strip
      let coveCore = exp(-envSafePow((h - 0.07) / 0.042, 2.0));
      let coveWash = exp(-h * 1.65);
      let coveTint = mix(
        mix(vec3<f32>(0.78, 0.98, 0.96), vec3<f32>(1.0, 0.84, 0.90), isPeach),
        mix(vec3<f32>(0.36, 0.96, 0.88), vec3<f32>(0.99, 0.66, 0.78), isPeach),
        isDark
      );
      col += coveTint * coveWash * mix(0.24, 0.38, isDark);
      col += mix(vec3<f32>(1.0, 1.0, 1.0), coveTint, 0.30) * coveCore * mix(0.68, 0.82, isDark);

      let wallBottomAO = exp(-envSafePow((h - 0.26) / 0.16, 2.0)) * 0.045 * (1.0 - forReflection);
      col *= (1.0 - wallBottomAO);
      return col;
    }

    @vertex
    fn vs_env(@builtin(vertex_index) vid : u32) -> EnvOut {
      var pts = array<vec2<f32>, 3>(
        vec2<f32>(-1.0, -1.0),
        vec2<f32>( 3.0, -1.0),
        vec2<f32>(-1.0,  3.0)
      );
      let ndc = pts[vid];
      var out : EnvOut;
      out.clipPos = vec4<f32>(ndc, 0.9999, 1.0);
      out.ndc = ndc;
      return out;
    }

    @fragment
    fn fs_env(in : EnvOut) -> @location(0) vec4<f32> {
      let ro = scene.camPos_time.xyz;
      let t = scene.camPos_time.w;
      let isDark = scene.lightDir_mode.w;
      let isPeach = scene.scanParams.z;
      let aspect = max(scene.scanParams.w, 0.1);
      let tanHalfY = scene.camRight.w;

      let rd = envSafeNorm(
        scene.camFwd.xyz
        + scene.camRight.xyz * (in.ndc.x * tanHalfY * aspect)
        + scene.camUp.xyz    * (in.ndc.y * tanHalfY)
      );

      let domeCenter = vec3<f32>(0.0, -1.09, 0.0);
      let domeRad = vec3<f32>(8.8, 7.4, 8.8);
      let yFloor = -1.64;

      let roS = (ro - domeCenter) / domeRad;
      let rdS = rd / domeRad;
      let qa = dot(rdS, rdS);
      let qb = dot(roS, rdS);
      let qc = dot(roS, roS) - 1.0;
      let disc = max(qb * qb - qa * qc, 0.0);
      let tDome = max((-qb + sqrt(disc)) / max(qa, 0.0001), 0.01);

      var hitFloor = false;
      var tFloor = 1e6;
      if (rd.y < -0.0005) {
        let tf = (yFloor - ro.y) / rd.y;
        if (tf > 0.01 && tf < tDome) {
          tFloor = tf;
          hitFloor = true;
        }
      }

      var col = vec3<f32>(0.0);
      var hitT = tDome;

      if (hitFloor) {
        hitT = tFloor;
        let p = ro + rd * tFloor;
        let r = length(p.xz);
        let ang = atan2(p.z, p.x);

        let flLight = mix(vec3<f32>(0.835, 0.865, 0.898), vec3<f32>(0.862, 0.848, 0.875), isPeach);
        let flDark = mix(vec3<f32>(0.092, 0.122, 0.165), vec3<f32>(0.120, 0.106, 0.142), isPeach);
        var flCol = mix(flLight, flDark, isDark);

        let distFade = exp(-tFloor * 0.10);
        flCol += vec3<f32>((envHash21(floor(p.xz * 24.0)) - 0.5) * 0.022 * distFade);

        let ring1 = exp(-envSafePow((r - 1.18) / 0.014, 2.0));
        let ring2 = exp(-envSafePow((r - 2.38) / 0.016, 2.0));
        let ring3 = exp(-envSafePow((r - 4.20) / 0.018, 2.0));
        let ring4 = exp(-envSafePow((r - 6.60) / 0.020, 2.0));
        let radialJoint = (1.0 - smoothstep(0.0, 0.009, abs(sin(ang * 4.0)))) * smoothstep(1.18, 1.35, r);
        let inlays = clamp((ring1 + ring2 + ring3 + ring4) * 0.65 + radialJoint * 0.35, 0.0, 1.0) * distFade;
        let inlayCol = mix(vec3<f32>(0.68, 0.74, 0.80), vec3<f32>(0.26, 0.36, 0.46), isDark);
        flCol = mix(flCol, inlayCol, inlays * 0.45);

        flCol += mix(vec3<f32>(0.12, 0.13, 0.14), vec3<f32>(0.06, 0.11, 0.13), isDark) * exp(-r * r * 0.085);

        let wallEdgeDist = max(8.77 - r, 0.0);
        let coveTint = mix(
          mix(vec3<f32>(0.76, 0.98, 0.95), vec3<f32>(1.0, 0.84, 0.90), isPeach),
          mix(vec3<f32>(0.34, 0.94, 0.86), vec3<f32>(0.98, 0.64, 0.76), isPeach),
          isDark
        );
        flCol += coveTint * exp(-wallEdgeDist * 0.72) * mix(0.28, 0.34, isDark);

        // Real-time Schlick Fresnel reflection of the curved museum dome
        let reflRd = vec3<f32>(rd.x, -rd.y, rd.z);
        let rRoS = (p - domeCenter) / domeRad;
        let rRdS = reflRd / domeRad;
        let ra = dot(rRdS, rRdS);
        let rb = dot(rRoS, rRdS);
        let rc = dot(rRoS, rRoS) - 1.0;
        let tRefl = max((-rb + sqrt(max(rb * rb - ra * rc, 0.0))) / max(ra, 0.0001), 0.01);
        let reflCol = evalDomeWall(p + reflRd * tRefl, t, isDark, isPeach, 1.0);

        let fresnel = 0.09 + 0.36 * envSafePow(1.0 - clamp(-rd.y, 0.0, 1.0), 3.6);
        flCol = mix(flCol, reflCol, fresnel);

        let plinthRim = exp(-envSafePow((r - 1.03) / 0.16, 2.0));
        flCol += mix(vec3<f32>(0.14, 0.62, 0.58), vec3<f32>(0.36, 0.96, 0.88), isDark) * plinthRim * mix(0.18, 0.36, isDark);

        let shadowMask = 1.0 - (exp(-r * r * 1.15) * mix(0.24, 0.52, isDark) + exp(-r * r * 0.24) * mix(0.08, 0.18, isDark));
        col = flCol * shadowMask;
      } else {
        col = evalDomeWall(ro + rd * tDome, t, isDark, isPeach, 0.0);
      }

      // Subtle overhead volumetric gallery spotlight shaft
      let tAxis = clamp(-dot(ro.xz, rd.xz) / max(dot(rd.xz, rd.xz), 0.0001), 0.0, hitT);
      let pAxis = ro + rd * tAxis;
      let coneR = 0.95 + max(pAxis.y - yFloor, 0.0) * 0.22;
      let radialBeam = exp(-envSafePow(length(pAxis.xz) / coneR, 2.0));
      let vertBeam = smoothstep(yFloor - 0.1, 0.2, pAxis.y) * (1.0 - smoothstep(1.8, 6.2, pAxis.y));
      let beamCol = mix(
        mix(vec3<f32>(1.0, 1.0, 1.0), vec3<f32>(1.0, 0.92, 0.95), isPeach),
        mix(vec3<f32>(0.42, 0.94, 0.92), vec3<f32>(0.98, 0.72, 0.82), isPeach),
        isDark
      );
      col += beamCol * radialBeam * vertBeam * mix(0.055, 0.085, isDark);

      // Gentle atmospheric depth harmony + Cold Chain 4°C cryo tint
      let fogAmt = clamp(1.0 - exp(-hitT * 0.022), 0.0, 0.24);
      let fogCol = mix(
        mix(vec3<f32>(0.91, 0.94, 0.97), vec3<f32>(0.95, 0.92, 0.94), isPeach),
        vec3<f32>(0.09, 0.12, 0.17),
        isDark
      );
      col = mix(col, fogCol, fogAmt);

      let cryoTint = mix(vec3<f32>(0.80, 0.93, 1.0), vec3<f32>(0.06, 0.16, 0.26), isDark);
      col = mix(col, mix(col * vec3<f32>(0.88, 0.96, 1.06), cryoTint, 0.22), clamp(scene.thermalParams.x, 0.0, 1.0) * 0.45);

      return vec4<f32>(clamp(col, vec3<f32>(0.0), vec3<f32>(1.0)), 1.0);
    }
  `;

  // ==========================================================================
  // 2. WEBGPU WGSL — ANATOMY PBR + MICRO-NORMAL + MRI SLICER + WBOIT PASS
  // ==========================================================================
  var WGSL_ANATOMY = /* wgsl */`
    // Copyright (c) 2026-2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
    struct SceneUniforms {
      viewProj      : mat4x4<f32>,
      camPos_time   : vec4<f32>,
      lightDir_mode : vec4<f32>,
      scanParams    : vec4<f32>,
      camRight      : vec4<f32>,
      camUp         : vec4<f32>,
      camFwd        : vec4<f32>,
      clipParams    : vec4<f32>, // x: clipEnabled, y: clipAxis (0:Y, 1:Z), z: clipPos, w: txBlend
      thermalParams : vec4<f32>, // x: coldBlend, y: reperfY, z: reperfActive, w: physioTime
    };
    struct ObjectUniforms {
      model     : mat4x4<f32>,
      baseColor : vec4<f32>,
      rimColor  : vec4<f32>,
      params    : vec4<f32>, // x: isShell, y: pulseGlow, z: wetness, w: isSelected
      animMeta  : vec4<f32>, // x: organType (0..8), y: animIntensity, z: ph1, w: ph2
      fxMeta    : vec4<f32>, // x: cellularAmt, y: useFadeAttr, z: isEnvObj, w: sssAmt
    };
    @group(0) @binding(0) var<uniform> scene : SceneUniforms;
    @group(1) @binding(0) var<uniform> obj   : ObjectUniforms;

    struct VSIn {
      @location(0) pos  : vec3<f32>,
      @location(1) norm : vec3<f32>,
      @location(2) uv   : vec2<f32>,
    };
    struct VSOut {
      @builtin(position) clipPos : vec4<f32>,
      @location(0) worldPos      : vec3<f32>,
      @location(1) worldNorm     : vec3<f32>,
      @location(2) localPos      : vec3<f32>,
      @location(3) uvData        : vec2<f32>,
    };
    struct WboitOut {
      @location(0) accum  : vec4<f32>,
      @location(1) reveal : vec4<f32>,
    };

    fn safeNorm(v : vec3<f32>) -> vec3<f32> {
      let l = length(v);
      return select(vec3<f32>(0.0, 1.0, 0.0), v / l, l > 0.0001);
    }
    fn safePow(b : f32, e : f32) -> f32 {
      return pow(max(b, 0.0001), e);
    }
    fn ggxNdf(ndoth : f32, rough : f32) -> f32 {
      let a = rough * rough;
      let a2 = a * a;
      let d = ndoth * ndoth * (a2 - 1.0) + 1.0;
      return a2 / max(3.14159265 * d * d, 0.0001);
    }

    @vertex
    fn vs_main(in : VSIn) -> VSOut {
      var p = in.pos;
      let t = scene.thermalParams.w;
      let oType = obj.animMeta.x;
      let amt = obj.animMeta.y;
      let ph1 = obj.animMeta.z;

      if (amt > 0.001) {
        if (oType > 0.5 && oType < 1.5) {
          let c = vec3<f32>(0.055, 0.355, 0.085);
          let rel = p - c;
          let vm = clamp((0.46 - p.y) / 0.24, 0.0, 1.0);
          let bt = ph1 * amt;
          let sqXZ = 1.0 + bt * (0.11 * vm - 0.025);
          let sqY = 1.0 + bt * (0.065 - 0.02 * vm);
          let tw = bt * 0.14 * vm;
          let ct = cos(tw);
          let st = sin(tw);
          let rx = rel.x * sqXZ;
          let rz = rel.z * sqXZ;
          p = c + vec3<f32>(rx * ct - rz * st, rel.y * sqY, rx * st + rz * ct);
        } else if (oType > 1.5 && oType < 2.5) {
          let br = (ph1 - 0.35) * amt * clamp((0.66 - p.y) / 0.24, 0.0, 1.0);
          p.x *= (1.0 + br * 0.115);
          p.z *= (1.0 + br * 0.135);
          p.y -= br * 0.045 * clamp((0.52 - p.y) / 0.34, 0.0, 1.0);
        } else if (oType > 2.5 && oType < 3.5) {
          p += in.norm * (sin(p.x * 11.0 - t * 3.0) * 0.008 + ph1 * 0.0065) * amt;
          p.y += sin(t * 1.63) * 0.009 * amt;
        } else if (oType > 3.5 && oType < 4.5) {
          let isU = clamp((-0.36 - p.y) / 0.08, 0.0, 1.0);
          p += in.norm * (ph1 * 0.011 * (1.0 - isU) + max(0.0, sin(p.y * 24.0 + t * 6.2)) * 0.0065 * isU) * amt;
        } else if (oType > 4.5 && oType < 5.5) {
          p += in.norm * ((0.5 + 0.5 * sin(p.x * 18.0 + t * 4.4)) * 0.008 * amt);
        } else if (oType > 5.5 && oType < 6.5) {
          let pr = sin(p.y * 26.0 + t * 5.2 + p.x * 5.5);
          p += in.norm * ((0.5 + 0.5 * pr) * 0.0125 * amt);
          p.x += cos(p.y * 18.0 + t * 4.0) * 0.0085 * amt;
          p.z += sin(p.y * 20.0 + t * 4.5) * 0.007 * amt;
        } else if (oType > 6.5 && oType < 7.5) {
          p.z += sin(t * 2.8) * 0.0065 * clamp((p.z - 0.22) / 0.035, 0.0, 1.0) * amt;
        } else if (oType > 7.5 && oType < 8.5) {
          let vm = clamp(1.0 - length(p - vec3<f32>(0.055, 0.375, 0.115)) / 0.10, 0.0, 1.0);
          p += in.norm * (ph1 * 0.015 * vm + sin(p.y * 4.5 - t * 3.0) * 0.003 * (1.0 - vm)) * amt;
        }
      }

      let wp = (obj.model * vec4<f32>(p, 1.0)).xyz;
      var out : VSOut;
      out.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);
      out.worldPos = wp;
      out.worldNorm = safeNorm((obj.model * vec4<f32>(in.norm, 0.0)).xyz);
      out.localPos = in.pos;
      out.uvData = in.uv;
      return out;
    }

    // Shared PBR + Clinical Slicer Evaluator (returns straight RGB + alpha; derivatives run in uniform control flow)
    fn evalAnatomyColor(in : VSOut, isFront : bool) -> vec4<f32> {
      let lp = in.localPos;
      let hMicro = sin(lp.x * 50.0 + sin(lp.y * 36.0)) * cos(lp.z * 50.0 + cos(lp.x * 30.0))
                 + 0.55 * sin(lp.y * 62.0 - lp.z * 42.0) * cos(lp.x * 44.0 + lp.y * 26.0);
      let dPdx = dpdx(in.worldPos);
      let dPdy = dpdy(in.worldPos);
      let dHdx = dpdx(hMicro);
      let dHdy = dpdy(hMicro);

      let clipEnabled = scene.clipParams.x;
      let clipAxis = scene.clipParams.y;
      let clipPos = scene.clipParams.z;
      let sliceCoord = mix(in.worldPos.y, in.worldPos.z, clipAxis);
      let canSlice = (clipEnabled > 0.5 && obj.fxMeta.z < 0.5);
      if (canSlice && sliceCoord > clipPos) {
        discard;
      }

      let isShell = obj.params.x;
      let pulseGlow = obj.params.y;
      let wetness = obj.params.z;
      let isSelected = obj.params.w;

      let rawGrad = dPdx * dHdx + dPdy * dHdy;
      let gradLen = length(rawGrad);
      let clampedGrad = select(rawGrad, rawGrad * (1.8 / max(gradLen, 0.0001)), gradLen > 1.8);
      let baseN = safeNorm(select(-in.worldNorm, in.worldNorm, isFront));
      let reliefStrength = obj.fxMeta.x * (1.0 - isShell) * 0.048;
      let N = safeNorm(baseN - clampedGrad * reliefStrength);

      let V = safeNorm(scene.camPos_time.xyz - in.worldPos);
      let L1 = safeNorm(scene.lightDir_mode.xyz);
      let L2 = safeNorm(vec3<f32>(-0.78, 0.55, 0.45));
      let Ltop = vec3<f32>(0.0, 1.0, 0.0);
      let t = scene.thermalParams.w;
      let isDark = scene.lightDir_mode.w;
      let subTag = in.uvData.y;
      let oType = obj.animMeta.x;

      var matBase = obj.baseColor.rgb;
      var matRim = obj.rimColor.rgb;

      if (abs(subTag - 1.0) < 0.25) {
        if (oType > 1.5 && oType < 2.5) {
          matBase = vec3<f32>(0.34, 0.74, 0.78);
          matRim = vec3<f32>(0.72, 0.96, 0.98);
        } else if (oType > 6.5 && oType < 7.5) {
          matBase = vec3<f32>(0.88, 0.93, 0.97);
          matRim = vec3<f32>(0.68, 0.90, 1.0);
        } else {
          matBase = vec3<f32>(0.22, 0.42, 0.76);
          matRim = vec3<f32>(0.52, 0.76, 1.0);
        }
      } else if (abs(subTag - 2.0) < 0.25) {
        if (oType > 4.5 && oType < 5.5) {
          matBase = vec3<f32>(0.78, 0.56, 0.96);
          matRim = vec3<f32>(0.96, 0.86, 1.0);
        } else if (oType > 6.5 && oType < 7.5) {
          matBase = vec3<f32>(0.36, 0.84, 0.98);
          matRim = vec3<f32>(0.84, 0.98, 1.0);
        } else {
          matBase = vec3<f32>(0.94, 0.24, 0.34);
          matRim = vec3<f32>(1.0, 0.70, 0.76);
        }
      } else if (abs(subTag - 3.0) < 0.25) {
        matBase = vec3<f32>(0.08, 0.64, 0.42);
        matRim = vec3<f32>(0.44, 0.96, 0.76);
      } else if (abs(subTag - 4.0) < 0.25) {
        matBase = vec3<f32>(0.88, 0.66, 0.20);
        matRim = vec3<f32>(1.0, 0.92, 0.56);
      } else if (abs(subTag - 5.0) < 0.25) {
        matBase = vec3<f32>(0.82, 0.48, 0.40);
        matRim = vec3<f32>(1.0, 0.76, 0.68);
      } else if (abs(subTag - 6.0) < 0.25) {
        matBase = vec3<f32>(0.94, 0.42, 0.60);
        matRim = vec3<f32>(1.0, 0.80, 0.86);
      }

      let cellAmt = obj.fxMeta.x;
      if (cellAmt > 0.01) {
        let veinLine = safePow(1.0 - clamp(abs(hMicro) * 0.58, 0.0, 1.0), 5.0);
        matBase = mix(matBase, matBase * 0.76 + matRim * 0.28, veinLine * cellAmt * 0.48);
      }

      // Split-Liver Couinaud Plane highlight when Transplant View is active
      let txOverlay = scene.clipParams.w;
      var splitLineGlow = 0.0;
      if (oType > 2.5 && oType < 3.5 && txOverlay > 0.01 && abs(subTag) < 0.25) {
        let splitX = -0.083 + (lp.y - 0.05) * 0.14;
        let isPediatricLobe = smoothstep(splitX - 0.012, splitX + 0.012, lp.x);
        matBase = mix(matBase, vec3<f32>(0.84, 0.36, 0.24), isPediatricLobe * txOverlay * 0.42);
        let dSplit = (lp.x - splitX) / 0.011;
        splitLineGlow = exp(-(dSplit * dSplit)) * txOverlay;
      }

      // Cold Chain (4°C) cryo frost -> Reperfusion (37°C) ascending thaw wave
      let rawCold = scene.thermalParams.x;
      let reperfY = scene.thermalParams.y;
      let reperfAct = scene.thermalParams.z;
      let thawMask = smoothstep(reperfY - 0.22, reperfY + 0.16, in.worldPos.y);
      let effCold = clamp(mix(rawCold, rawCold * thawMask, reperfAct), 0.0, 1.0) * (1.0 - obj.fxMeta.z);
      let dReperf = (in.worldPos.y - reperfY) / 0.13;
      let reperfWaveGlow = exp(-(dReperf * dReperf)) * reperfAct * (1.0 - isShell) * (1.0 - obj.fxMeta.z);

      if (effCold > 0.01 && isShell < 0.5) {
        let frostCrystal = safePow(0.5 + 0.5 * sin(lp.x * 84.0 + lp.y * 62.0) * cos(lp.z * 78.0), 3.0);
        matBase = mix(matBase, vec3<f32>(0.48, 0.80, 0.94), effCold * (0.50 + frostCrystal * 0.18));
        matRim = mix(matRim, vec3<f32>(0.76, 0.96, 1.0), effCold * 0.82);
      }

      let ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
      let fresnel = safePow(1.0 - ndotv, max(1.0, obj.rimColor.a));
      let fresCoat = 0.04 + 0.96 * safePow(1.0 - ndotv, 5.0);
      let diff1 = max(dot(N, L1), 0.0);
      let diff2 = max(dot(N, L2), 0.0) * 0.40;
      let hemi = 0.48 + 0.52 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
      let H1 = safeNorm(L1 + V);
      let Htop = safeNorm(Ltop + V);
      let specBase = ggxNdf(max(dot(N, H1), 0.0), 0.42) * 0.14 * wetness;
      let specWetCoat = (ggxNdf(max(dot(N, H1), 0.0), 0.12) * 0.24 + ggxNdf(max(dot(N, Htop), 0.0), 0.15) * 0.16) * wetness * (0.45 + fresCoat);

      let aoCore = mix(0.82, 1.0, smoothstep(0.06, 0.68, length(in.worldPos - vec3<f32>(0.0, 0.14, -0.02))));
      let softAO = mix(aoCore, 1.0, clamp(isShell + obj.fxMeta.z, 0.0, 1.0));

      var col = matBase * (hemi * 0.52 + diff1 * 0.66 + diff2) * softAO;
      col += matRim * fresnel * (0.42 + isSelected * 0.54 + pulseGlow * 0.34);
      col += vec3<f32>(1.0, 0.99, 0.97) * (specBase + specWetCoat);

      // MRI Cross-Section Interior Parenchyma Shading on Sliced Backfaces
      if (!isFront && canSlice && isShell < 0.5) {
        var innerCol = matBase * 0.58 + vec3<f32>(0.08, 0.04, 0.06);
        if (oType > 0.5 && oType < 1.5) {
          let septum = exp(-safePow((lp.x - 0.055) / 0.018, 2.0));
          let chamber = smoothstep(0.04, 0.09, length(lp.xz - vec2<f32>(0.055, 0.085)));
          innerCol = mix(vec3<f32>(0.24, 0.04, 0.09), vec3<f32>(0.84, 0.24, 0.34), clamp(chamber * 0.72 + septum * 0.65, 0.0, 1.0));
        } else if (oType > 1.5 && oType < 2.5) {
          let alv = 0.5 + 0.5 * sin(lp.x * 76.0) * sin(lp.y * 76.0) * cos(lp.z * 76.0);
          innerCol = mix(vec3<f32>(0.42, 0.18, 0.28), vec3<f32>(0.54, 0.92, 0.96), safePow(alv, 3.0) * 0.68);
        } else if (oType > 2.5 && oType < 3.5) {
          let lob = safePow(0.5 + 0.5 * sin(lp.x * 58.0) * cos(lp.z * 58.0), 4.0);
          innerCol = mix(vec3<f32>(0.36, 0.11, 0.06), vec3<f32>(0.96, 0.64, 0.30), lob * 0.55);
        } else if (oType > 3.5 && oType < 4.5) {
          let kRad = length(vec2<f32>(abs(lp.x) - 0.195, lp.z + 0.10));
          let pyramid = smoothstep(0.025, 0.055, kRad) * (0.5 + 0.5 * sin(atan2(lp.y + 0.25, abs(lp.x) - 0.195) * 7.0));
          innerCol = mix(vec3<f32>(0.88, 0.76, 0.44), vec3<f32>(0.54, 0.18, 0.72), clamp(pyramid + kRad * 6.0, 0.0, 1.0));
        }
        let mriGrid = safePow(abs(sin(in.worldPos.x * 48.0) * sin(in.worldPos.z * 48.0)), 6.0) * 0.18;
        col = innerCol * (0.78 + 0.22 * hemi) + vec3<f32>(0.36, 0.96, 0.90) * mriGrid;
      }

      if (splitLineGlow > 0.005) { col += vec3<f32>(0.36, 1.0, 0.82) * splitLineGlow * 0.95; }
      if (reperfWaveGlow > 0.005) { col += vec3<f32>(1.0, 0.46, 0.26) * reperfWaveGlow * 0.92; }
      if (effCold > 0.01 && isShell < 0.5) { col += vec3<f32>(0.58, 0.92, 1.0) * fresnel * effCold * 0.62; }
      if (canSlice) {
        let cutDist = max(clipPos - sliceCoord, 0.0);
        let cutRim = exp(-safePow(cutDist / 0.018, 2.0));
        let cutCol = mix(vec3<f32>(0.24, 0.96, 0.88), vec3<f32>(0.56, 0.92, 1.0), effCold);
        col += cutCol * cutRim * select(0.98, 0.65, isShell > 0.5);
      }

      // Physically-Inspired Subsurface Scattering (SSS)
      let sssAmt = obj.fxMeta.w * (1.0 - isShell) * (1.0 - effCold * 0.72);
      let wrapLight = clamp((dot(N, L1) + 0.52) / 1.52, 0.0, 1.0);
      let backScatter = safePow(clamp(dot(-L1, V) * 0.5 + 0.5, 0.0, 1.0), 2.2);
      col += mix(matRim, vec3<f32>(1.0, 0.36, 0.44), 0.32) * (backScatter * 0.24 + wrapLight * 0.11 + fresnel * 0.14) * sssAmt;

      // Living Organ Physiological Glows
      let amt = obj.animMeta.y * (1.0 - effCold * 0.88);
      let ph1 = obj.animMeta.z;
      let ph2 = obj.animMeta.w;
      if (amt > 0.001) {
        if (oType > 0.5 && oType < 1.5) {
          let dH = (lp.y - (0.20 + ph2 * 0.50)) / 0.085;
          col += vec3<f32>(1.0, 0.42, 0.54) * (ph1 * 0.28 + exp(-(dH * dH)) * 0.46) * amt;
        } else if (oType > 1.5 && oType < 2.5) {
          let dL = (length(lp - vec3<f32>(0.0, 0.66, 0.0)) - ph1 * 0.48) / 0.11;
          col += vec3<f32>(0.42, 0.90, 0.98) * (exp(-(dL * dL)) * 0.46 + ph1 * 0.15) * amt;
        } else if (oType > 2.5 && oType < 3.5) {
          let mb = safePow(0.5 + 0.5 * sin(lp.x * 16.0 - t * 3.8 + lp.y * 8.0), 4.0);
          col += select(vec3<f32>(1.0, 0.70, 0.28), vec3<f32>(0.32, 0.98, 0.72), abs(subTag - 3.0) < 0.25) * mb * 0.46 * amt;
        } else if (oType > 3.5 && oType < 4.5) {
          col += vec3<f32>(0.44, 0.92, 0.98) * safePow(0.5 + 0.5 * sin(lp.y * 24.0 + t * 6.2), 5.0) * 0.56 * amt;
        } else if (oType > 4.5 && oType < 5.5) {
          let spk = safePow(0.5 + 0.5 * sin(lp.x * 32.0 + t * 4.8) * cos(lp.y * 36.0 - t * 3.0), 4.0);
          let df = safePow(0.5 + 0.5 * sin(lp.x * 16.0 + t * 5.2), 5.0);
          col += vec3<f32>(1.0, 0.94, 0.58) * (spk * 0.36 + df * 0.42) * amt;
        } else if (oType > 5.5 && oType < 6.5) {
          col += vec3<f32>(1.0, 0.84, 0.46) * safePow(0.5 + 0.5 * sin(lp.y * 26.0 + t * 5.2 + lp.x * 5.5), 4.0) * 0.44 * amt;
        } else if (oType > 6.5 && oType < 7.5) {
          let ed = length(vec2<f32>(abs(lp.x) - 0.095, lp.y - 1.44));
          col += vec3<f32>(0.64, 0.95, 1.0) * (safePow(0.5 + 0.5 * sin(ed * 110.0 - t * 5.8), 4.0) * 0.60 + 0.16) * amt;
        } else if (oType > 7.5 && oType < 8.5) {
          let rb = safePow(0.5 + 0.5 * sin(lp.y * 5.2 - t * 3.4), 5.0);
          let vg = clamp(1.0 - length(lp - vec3<f32>(0.055, 0.375, 0.115)) / 0.10, 0.0, 1.0) * ph1;
          col += vec3<f32>(0.36, 0.96, 0.88) * rb * 0.44 * amt + vec3<f32>(1.0, 0.68, 0.82) * vg * 0.76 * amt;
        }
      }

      // Volumetric MRI Scan Laser Sweep (when not slicing)
      let scanActive = scene.scanParams.y * (1.0 - clipEnabled);
      var scanBoost = 0.0;
      if (scanActive > 0.01 && obj.fxMeta.z < 0.5) {
        let dy = abs(in.worldPos.y - scene.scanParams.x);
        let lc = exp(-((dy / 0.022) * (dy / 0.022)));
        let lh = exp(-((dy / 0.12) * (dy / 0.12)));
        let sCol = mix(vec3<f32>(0.12, 0.62, 0.58), vec3<f32>(0.36, 0.96, 0.90), isDark);
        col += sCol * (lc * 0.92 + lh * 0.22) * scanActive;
        scanBoost = lc * 0.24 * scanActive * isShell;
      }

      let fadeAttr = mix(1.0, clamp(in.uvData.x, 0.0, 1.0), obj.fxMeta.y);
      let shellAlpha = clamp((obj.baseColor.a * (0.20 + fresnel * 1.92) + scanBoost) * fadeAttr, 0.0, 0.88);
      var alpha = clamp(mix(obj.baseColor.a * fadeAttr, shellAlpha, isShell), 0.0, 1.0);
      if (abs(subTag - 5.0) < 0.25) { alpha *= 0.46; }

      let finalRgb = clamp(col * mix(1.0, 1.08, isDark), vec3<f32>(0.0), vec3<f32>(1.0));
      return vec4<f32>(finalRgb, alpha);
    }

    @fragment
    fn fs_main(in : VSOut, @builtin(front_facing) isFront : bool) -> @location(0) vec4<f32> {
      let rgba = evalAnatomyColor(in, isFront);
      return vec4<f32>(rgba.rgb * rgba.a, rgba.a);
    }

    @fragment
    fn fs_wboit(in : VSOut, @builtin(front_facing) isFront : bool) -> WboitOut {
      let rgba = evalAnatomyColor(in, isFront);
      let a = rgba.a;
      let z = clamp(in.clipPos.z, 0.0, 0.9999);
      let depthFactor = safePow(1.0 - z, 3.0);
      let weight = clamp(safePow(a + 0.01, 1.4) * max(0.01, 2400.0 * depthFactor), 0.01, 3000.0);
      var out : WboitOut;
      out.accum = vec4<f32>(rgba.rgb * a * weight, a * weight);
      out.reveal = vec4<f32>(a, a, a, a);
      return out;
    }
  `;

  // ==========================================================================
  // 3. WEBGPU WGSL — WBOIT ORDER-INDEPENDENT TRANSPARENCY COMPOSITE PASS
  // ==========================================================================
  var WGSL_WBOIT_COMPOSITE = /* wgsl */`
    // Copyright (c) 2026-2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
    @group(0) @binding(0) var accumTex  : texture_2d<f32>;
    @group(0) @binding(1) var revealTex : texture_2d<f32>;

    @vertex
    fn vs_comp(@builtin(vertex_index) vid : u32) -> @builtin(position) vec4<f32> {
      var pts = array<vec2<f32>, 3>(
        vec2<f32>(-1.0, -1.0),
        vec2<f32>( 3.0, -1.0),
        vec2<f32>(-1.0,  3.0)
      );
      return vec4<f32>(pts[vid], 0.0, 1.0);
    }

    @fragment
    fn fs_comp(@builtin(position) fragCoord : vec4<f32>) -> @location(0) vec4<f32> {
      let coord = vec2<i32>(fragCoord.xy);
      let accum = textureLoad(accumTex, coord, 0);
      let reveal = clamp(textureLoad(revealTex, coord, 0).r, 0.0, 1.0);
      if (reveal >= 0.9995 || accum.a <= 0.00001) {
        discard;
      }
      let avgRgb = clamp(accum.rgb / max(accum.a, 0.0001), vec3<f32>(0.0), vec3<f32>(1.0));
      let outAlpha = clamp(1.0 - reveal, 0.0, 1.0);
      return vec4<f32>(avgRgb * outAlpha, outAlpha);
    }
  `;

  // ==========================================================================
  // 4. WEBGPU WGSL — ADAPTIVE COMPUTE SHADER (ULTRA 65,536 + 3D CURL / SMOOTH 4,096)
  // ==========================================================================
  var WGSL_COMPUTE_PHOTONS = /* wgsl */`
    // Copyright (c) 2026-2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
    struct ComputeParams {
      timeParams    : vec4<f32>, // x = timeSec, y = physioTime, z = organIdx (0..8), w = isDark
      fxParams      : vec4<f32>, // x = enabled, y = coldBlend, z = reperfActive, w = txBlend
      explodeOffset : vec4<f32>, // xyz = selected organ explode offset, w = activeParticleCount (4096 | 65536)
      pulseParams   : vec4<f32>, // x = systoleBoost, y = flowRate, z = breathPhase, w = curlStrength (0..1)
    };
    struct SeedData {
      seedA : vec4<f32>, // phase, speed, lane, sizeBase
      seedB : vec4<f32>, // jitterA, jitterB, randA, sideSign
    };
    struct ParticleOut {
      posSize  : vec4<f32>, // xyz = world pos, w = size
      colAlpha : vec4<f32>, // rgb = color, w = alpha
    };

    @group(0) @binding(0) var<uniform> cp : ComputeParams;
    @group(0) @binding(1) var<storage, read> splineLut : array<vec4<f32>>;
    @group(0) @binding(2) var<storage, read> seeds : array<SeedData>;
    @group(0) @binding(3) var<storage, read_write> outParticles : array<ParticleOut>;

    // Path Index Map (matches anatomy-3d-geometry.js buildSplineLutData):
    // 0: AORTA, 1: BRONCHI_L, 2: BRONCHI_R, 3: URETER_L, 4: URETER_R,
    // 5: PANCREAS, 6: INTESTINE, 7: OPTIC_L, 8: TX_KIDNEY
    fn sampleLut(pathIdx : u32, uIn : f32) -> vec3<f32> {
      let u = clamp(uIn, 0.0, 0.9999);
      let f = u * 31.0;
      let i0 = u32(floor(f));
      let i1 = min(31u, i0 + 1u);
      let frac = f - f32(i0);
      let base = pathIdx * 32u;
      return mix(splineLut[base + i0].xyz, splineLut[base + i1].xyz, frac);
    }

    // 2-Octave Analytic Divergence-Free 3D Curl Noise Field (Zero Texture Lookups)
    fn evalCurlNoise3D(p : vec3<f32>, t : f32, fineAmt : f32) -> vec3<f32> {
      let q = p * 3.1 + vec3<f32>(t * 0.42, -t * 0.34, t * 0.28);
      let cx1 = cos(q.y) * sin(q.z) - sin(q.z * 1.4 + t * 0.6) * cos(q.x * 1.2);
      let cy1 = cos(q.z) * sin(q.x) - sin(q.x * 1.4 - t * 0.5) * cos(q.y * 1.2);
      let cz1 = cos(q.x) * sin(q.y) - sin(q.y * 1.4 + t * 0.5) * cos(q.z * 1.2);

      let q2 = p * 6.6 - vec3<f32>(t * 0.68, t * 0.52, -t * 0.60);
      let cx2 = (cos(q2.y + q2.z) - sin(q2.z - q2.x)) * 0.24 * fineAmt;
      let cy2 = (cos(q2.z + q2.x) - sin(q2.x - q2.y)) * 0.24 * fineAmt;
      let cz2 = (cos(q2.x + q2.y) - sin(q2.y - q2.z)) * 0.24 * fineAmt;

      return vec3<f32>(cx1 + cx2, cy1 + cy2, cz1 + cz2) * 0.5;
    }

    @compute @workgroup_size(64)
    fn cs_photons(@builtin(global_invocation_id) gid : vec3<u32>) {
      let idx = gid.x;
      let count = u32(cp.explodeOffset.w);
      if (idx >= count) { return; }

      if (cp.fxParams.x < 0.5) {
        outParticles[idx].posSize = vec4<f32>(0.0, 0.0, 0.0, 0.0);
        outParticles[idx].colAlpha = vec4<f32>(0.0, 0.0, 0.0, 0.0);
        return;
      }

      let sd = seeds[idx];
      let phase = sd.seedA.x;
      let speed = sd.seedA.y;
      let lane = u32(sd.seedA.z + 0.5);
      let sizeBase = sd.seedA.w;
      let jitterA = sd.seedB.x;
      let jitterB = sd.seedB.y;
      let randA = sd.seedB.z;
      let sideSign = sd.seedB.w;

      let timeSec = cp.timeParams.x;
      let organIdx = u32(cp.timeParams.z + 0.5);
      let isDark = cp.timeParams.w;
      let coldBlend = cp.fxParams.y;
      let reperfAct = cp.fxParams.z;
      let txBlend = cp.fxParams.w;
      let systoleBoost = cp.pulseParams.x;
      let flowRate = cp.pulseParams.y;
      let breathPhase = cp.pulseParams.z;
      let curlStrength = clamp(cp.pulseParams.w, 0.0, 1.25);

      let isUltra = clamp((cp.explodeOffset.w - 4096.0) / 61440.0, 0.0, 1.0);
      let densityAlphaScale = mix(1.0, 0.30, isUltra);
      let densitySizeScale = mix(1.28, 0.88, isUltra);

      let fi = f32(idx);
      let u = fract(phase + timeSec * speed * flowRate);
      let alphaBoost = select(0.56, 0.74, isDark > 0.5) * densityAlphaScale;
      var a = sin(u * 3.14159265) * alphaBoost;
      var sz = sizeBase * densitySizeScale * (0.72 + 0.56 * sin(u * 3.14159265));
      var pos = vec3<f32>(0.0);
      var col = vec3<f32>(0.14, 0.68, 0.64);
      var curlAmp = 0.036;

      if (txBlend > 0.2 && (organIdx == 0u || organIdx == 4u) && lane == 5u) {
        let ptTx = sampleLut(8u, u);
        pos = ptTx + vec3<f32>(jitterA * 0.032, jitterB * 0.032, sin(timeSec * 3.0 + fi * 0.37) * 0.022);
        col = vec3<f32>(0.18, 0.96, 0.80);
        sz *= 1.16;
        curlAmp = 0.022;
      } else if (organIdx == 0u) {
        if (lane <= 1u) {
          let uSys = fract(phase + timeSec * speed * flowRate * 1.28);
          let ptA = sampleLut(0u, uSys);
          pos = ptA + vec3<f32>(jitterA * 0.044, 0.0, jitterB * 0.044);
          col = vec3<f32>(0.96, 0.24, 0.42);
          sz *= (0.84 + 0.28 * systoleBoost);
          a = sin(uSys * 3.14159265) * alphaBoost;
          curlAmp = 0.026;
        } else if (lane <= 3u) {
          let ptB = sampleLut(select(2u, 1u, lane == 2u), u);
          pos = ptB + vec3<f32>(jitterA * 0.15 * u, jitterB * 0.13 * u, sin(timeSec * 2.0 + fi * 0.41) * 0.065);
          col = vec3<f32>(0.08, 0.70, 0.88);
          curlAmp = 0.048;
        } else {
          let ang = u * 18.84955 + f32(lane) * 3.14159 + randA * 0.6;
          let rad = 0.56 + 0.11 * sin(u * 6.28318);
          pos = vec3<f32>(cos(ang) * rad, -1.35 + u * 3.05, sin(ang) * rad * 0.62);
          col = select(vec3<f32>(0.14, 0.56, 0.54), vec3<f32>(0.38, 0.94, 0.86), isDark > 0.5);
          a *= 0.54;
          curlAmp = 0.062;
        }
      } else if (organIdx == 1u) {
        let uH = fract(phase + timeSec * speed * flowRate * 1.42);
        let ptH = sampleLut(0u, uH);
        let swirl = 0.036 + 0.022 * sin(uH * 3.14159);
        pos = ptH + vec3<f32>(jitterA * swirl, jitterB * 0.03, sin(fi * 0.5 + timeSec * 4.2) * swirl);
        col = mix(vec3<f32>(0.98, 0.18, 0.36), vec3<f32>(1.0, 0.56, 0.62), randA * 0.45);
        sz *= (0.82 + 0.34 * systoleBoost);
        a = sin(uH * 3.14159265) * alphaBoost;
        curlAmp = 0.024 * systoleBoost;
      } else if (organIdx == 2u) {
        let ptL = sampleLut(select(2u, 1u, sideSign > 0.0), u);
        let bl = u * (0.14 + 0.085 * breathPhase);
        pos = ptL + vec3<f32>(jitterA * bl, jitterB * bl, sin(fi * 0.7 + timeSec * 2.5) * bl * 0.85);
        col = select(vec3<f32>(0.06, 0.64, 0.94), vec3<f32>(0.45, 0.94, 1.0), isDark > 0.5);
        curlAmp = 0.056 * (0.5 + 0.5 * breathPhase);
      } else if (organIdx == 3u) {
        if (lane == 0u) {
          let ag = timeSec * 1.85 + fi * 0.23;
          pos = vec3<f32>(-0.155 + cos(ag) * 0.056, -0.055 + sin(ag * 1.3) * 0.056, 0.125 + sin(ag) * 0.042);
          col = vec3<f32>(0.10, 0.86, 0.54);
          curlAmp = 0.018;
        } else {
          pos = vec3<f32>(
            -0.34 + u * 0.44,
            0.04 + jitterA * 0.16 * (1.0 - u * 0.55) + sin(u * 6.0 + timeSec * 2.2) * 0.018,
            0.07 + jitterB * 0.16 * (1.0 - u * 0.40)
          );
          col = vec3<f32>(0.96, 0.64, 0.12);
          curlAmp = 0.042;
        }
      } else if (organIdx == 4u) {
        let ptK = sampleLut(select(4u, 3u, sideSign > 0.0), u);
        let cs = select(0.022, 0.088, u < 0.35);
        pos = ptK + vec3<f32>(jitterA * cs, jitterB * select(0.016, 0.092, u < 0.35), cos(fi * 0.3 + timeSec * 3.0) * cs * 0.72);
        col = select(vec3<f32>(0.20, 0.84, 0.94), vec3<f32>(0.70, 0.32, 0.98), u < 0.35);
        curlAmp = select(0.018, 0.036, u < 0.35);
      } else if (organIdx == 5u) {
        let ptP = sampleLut(5u, u);
        let spk = 0.5 + 0.5 * sin(timeSec * 6.5 + fi * 0.31);
        pos = ptP + vec3<f32>(jitterA * 0.056, jitterB * 0.052, sin(fi * 0.43 + timeSec * 4.5) * 0.046);
        col = mix(vec3<f32>(0.84, 0.52, 0.98), vec3<f32>(1.0, 0.90, 0.32), spk);
        sz *= (0.78 + 0.48 * spk);
        curlAmp = 0.030;
      } else if (organIdx == 6u) {
        let ptI = sampleLut(6u, u);
        pos = ptI + vec3<f32>(jitterA * 0.054, jitterB * 0.044, cos(fi * 0.29 + timeSec * 4.0) * 0.044);
        col = vec3<f32>(0.98, 0.56, 0.20);
        curlAmp = 0.026;
      } else if (organIdx == 7u) {
        var ptE = sampleLut(7u, u);
        ptE.x *= sideSign;
        let cn = (1.0 - u) * 0.068;
        pos = ptE + vec3<f32>(cos(fi * 0.41 + timeSec * 2.4) * cn, sin(fi * 0.41 + timeSec * 2.4) * cn, 0.0);
        col = vec3<f32>(0.22, 0.82, 1.0);
        curlAmp = 0.014 * (1.0 - u);
      } else {
        if (lane == 0u) {
          let angV = timeSec * 3.2 + fi * 0.19;
          let radV = 0.036 + 0.046 * u;
          pos = vec3<f32>(0.055 + cos(angV) * radV, 0.375 + sin(angV) * radV, 0.115 + sin(angV * 2.0) * 0.024);
          col = vec3<f32>(1.0, 0.44, 0.64);
          curlAmp = 0.020;
        } else {
          let angT = u * 15.70796 + f32(lane) * 1.25;
          pos = vec3<f32>(cos(angT) * 0.44, -0.85 + u * 1.85, sin(angT) * 0.26);
          col = select(vec3<f32>(0.12, 0.66, 0.60), vec3<f32>(0.36, 0.96, 0.88), isDark > 0.5);
          curlAmp = 0.052;
        }
      }

      if (curlStrength > 0.01) {
        let curlVec = evalCurlNoise3D(pos, timeSec * flowRate + randA * 0.35, isUltra);
        let curlMod = curlAmp * curlStrength * (1.0 - coldBlend * 0.78) * (0.65 + 0.65 * sin(u * 3.14159265));
        pos += curlVec * curlMod;
        let curlEnergy = clamp(length(curlVec) * 0.65, 0.0, 1.0);
        col = mix(col, min(col * 1.25 + vec3<f32>(0.14, 0.18, 0.20), vec3<f32>(1.0)), curlEnergy * isUltra * 0.34);
      }

      if (coldBlend > 0.01) {
        col = mix(col, vec3<f32>(0.54, 0.90, 1.0), coldBlend * 0.78);
      }
      if (reperfAct > 0.05) {
        col = mix(col, vec3<f32>(1.0, 0.52, 0.24), reperfAct * 0.52);
        sz *= (1.0 + reperfAct * 0.26);
      }

      if (organIdx > 0u) {
        pos += cp.explodeOffset.xyz;
      }

      outParticles[idx].posSize = vec4<f32>(pos, sz);
      outParticles[idx].colAlpha = vec4<f32>(col, a);
    }
  `;

  // ==========================================================================
  // 5. WEBGPU WGSL — RETINA INSTANCED BOKEH BIO-PHOTON RENDERER (UP TO 65,536)
  // ==========================================================================
  var WGSL_PARTICLES = /* wgsl */`
    // Copyright (c) 2026-2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
    struct SceneUniforms {
      viewProj      : mat4x4<f32>,
      camPos_time   : vec4<f32>,
      lightDir_mode : vec4<f32>,
      scanParams    : vec4<f32>,
      camRight      : vec4<f32>,
      camUp         : vec4<f32>,
      camFwd        : vec4<f32>,
      clipParams    : vec4<f32>,
      thermalParams : vec4<f32>,
    };
    @group(0) @binding(0) var<uniform> scene : SceneUniforms;

    struct PIn {
      @location(0) corner   : vec2<f32>,
      @location(1) posSize  : vec4<f32>,
      @location(2) colAlpha : vec4<f32>,
    };
    struct POut {
      @builtin(position) clipPos : vec4<f32>,
      @location(0) uv            : vec2<f32>,
      @location(1) colAlpha      : vec4<f32>,
    };

    @vertex
    fn vs_p(in : PIn) -> POut {
      var out : POut;
      if (in.posSize.w <= 0.0001 || in.colAlpha.a <= 0.001) {
        out.clipPos = vec4<f32>(2.0, 2.0, 2.0, 1.0);
        out.uv = vec2<f32>(2.0, 2.0);
        out.colAlpha = vec4<f32>(0.0);
        return out;
      }
      let wp = in.posSize.xyz
             + scene.camRight.xyz * (in.corner.x * in.posSize.w)
             + scene.camUp.xyz    * (in.corner.y * in.posSize.w);
      out.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);
      out.uv = in.corner;
      out.colAlpha = in.colAlpha;
      return out;
    }

    @fragment
    fn fs_p(in : POut) -> @location(0) vec4<f32> {
      let d = length(in.uv);
      if (d > 1.0) { discard; }
      let core = exp(-(d * d) * 7.2);
      let bokeh = (1.0 - smoothstep(0.40, 1.0, d)) * (0.56 + 0.44 * smoothstep(0.54, 0.82, d));
      let alpha = clamp((core * 0.88 + bokeh * 0.42) * in.colAlpha.a, 0.0, 1.0);
      let rgb = mix(in.colAlpha.rgb, vec3<f32>(1.0, 0.99, 0.99), core * 0.58);
      return vec4<f32>(rgb * alpha, alpha);
    }
  `;

  // ==========================================================================
  // 6. WEBGL2 (GLSL ES 3.00) LAYER-2 FALLBACK SHADERS (IDENTICAL CLINICAL FX)
  // ==========================================================================
  var GLSL_ENV_VS = `#version 300 es
    // Copyright (c) 2026-2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
    out vec2 vNdc;
    void main() {
      vec2 pts[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
      vec2 ndc = pts[gl_VertexID];
      vNdc = ndc;
      gl_Position = vec4(ndc, 0.9999, 1.0);
    }`;

  var GLSL_ENV_FS = `#version 300 es
    // Copyright (c) 2026-2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
    precision highp float;
    in vec2 vNdc;
    out vec4 fragColor;
    uniform vec4 uCamPosTime;
    uniform vec4 uLightDirMode;
    uniform vec4 uScanParams;
    uniform vec4 uCamRight;
    uniform vec4 uCamUp;
    uniform vec4 uCamFwd;
    uniform vec4 uThermalParams;

    float envSafePow(float b, float e) { return pow(max(b, 0.0001), e); }
    vec3 envSafeNorm(vec3 v) { float l = length(v); return l > 0.0001 ? (v / l) : vec3(0.0, 1.0, 0.0); }
    float envHash21(vec2 p) {
      vec2 q = fract(p * vec2(123.34, 456.21));
      float d = dot(q, q + vec2(45.32));
      return fract(d * (q.x + q.y));
    }

    vec3 evalDomeWall(vec3 p, float t, float isDark, float isPeach, float forRefl) {
      vec3 domeCenter = vec3(0.0, -1.09, 0.0);
      vec3 domeRad = vec3(8.8, 7.4, 8.8);
      vec3 N = envSafeNorm(-(p - domeCenter) / (domeRad * domeRad));
      float theta = atan(p.z, p.x);
      float rHoriz = length(p.xz);
      float yFloor = -1.64;
      float h = max(p.y - yFloor, 0.0);

      vec3 lightBase = mix(vec3(0.91, 0.935, 0.962), vec3(0.955, 0.925, 0.935), isPeach);
      vec3 lightZenith = mix(vec3(0.985, 0.992, 1.0), vec3(1.0, 0.975, 0.980), isPeach);
      vec3 darkBase = mix(vec3(0.105, 0.140, 0.190), vec3(0.145, 0.125, 0.165), isPeach);
      vec3 darkZenith = mix(vec3(0.165, 0.215, 0.285), vec3(0.215, 0.175, 0.230), isPeach);

      vec3 wallLow = mix(lightBase, darkBase, isDark);
      vec3 wallHigh = mix(lightZenith, darkZenith, isDark);
      float elev = clamp(h / 6.8, 0.0, 1.0);

      vec3 keyDir = envSafeNorm(vec3(0.38, 0.72, 0.58));
      vec3 rimDir = envSafeNorm(vec3(-0.62, 0.48, -0.52));
      float hemi = 0.76 + 0.24 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
      float keyWrap = clamp((dot(N, keyDir) + 0.55) / 1.55, 0.0, 1.0);
      float rimWrap = clamp((dot(N, rimDir) + 0.45) / 1.45, 0.0, 1.0);

      vec3 col = mix(wallLow, wallHigh, smoothstep(0.0, 0.85, elev));
      col *= (hemi * 0.78 + keyWrap * 0.22 + rimWrap * 0.10);

      float panelPhase = abs(sin(theta * 8.0));
      float ribGroove = 1.0 - smoothstep(0.0, 0.018, panelPhase);
      float ribBevel = (1.0 - smoothstep(0.014, 0.042, panelPhase)) * smoothstep(0.008, 0.018, panelPhase);
      float seamFade = smoothstep(0.06, 0.40, h) * (1.0 - smoothstep(4.6, 6.2, h));
      col *= (1.0 - ribGroove * mix(0.075, 0.24, isDark) * seamFade);
      col += vec3(1.0) * ribBevel * mix(0.045, 0.035, isDark) * seamFade;

      float cornice = exp(-envSafePow((p.y - 2.38) / 0.026, 2.0));
      float lowerDado = exp(-envSafePow((p.y + 0.82) / 0.022, 2.0));
      col *= (1.0 - (cornice * 0.085 + lowerDado * 0.055) * mix(1.0, 1.8, isDark));

      float bayCoord = (theta / 3.14159265) * 3.0;
      float bayFrac = fract(bayCoord) - 0.5;
      float bayIdx = floor(bayCoord);
      float inBayX = 1.0 - smoothstep(0.275, 0.305, abs(bayFrac));
      float inBayY = smoothstep(-0.78, -0.71, p.y) * (1.0 - smoothstep(1.62, 1.69, p.y));
      float bayMask = inBayX * inBayY;

      float frameOuterX = 1.0 - smoothstep(0.295, 0.335, abs(bayFrac));
      float frameOuterY = smoothstep(-0.84, -0.76, p.y) * (1.0 - smoothstep(1.66, 1.75, p.y));
      float frameRing = clamp(frameOuterX * frameOuterY - bayMask, 0.0, 1.0);
      col *= (1.0 - frameRing * mix(0.11, 0.32, isDark));

      if (bayMask > 0.005) {
        float localU = (bayFrac / 0.29) * 0.5 + 0.5;
        float localV = clamp((p.y + 0.75) / 2.40, 0.0, 1.0);
        vec3 accentTeal = mix(vec3(0.14, 0.54, 0.52), vec3(0.32, 0.88, 0.82), isDark);
        vec3 accentPeach = mix(vec3(0.84, 0.38, 0.52), vec3(0.98, 0.64, 0.74), isDark);
        vec3 bayTint = mix(accentTeal, accentPeach, isPeach * 0.55);

        vec3 panelCol = mix(
          mix(vec3(0.86, 0.91, 0.95), vec3(0.93, 0.89, 0.92), isPeach),
          mix(vec3(0.08, 0.14, 0.20), vec3(0.13, 0.11, 0.17), isPeach),
          isDark
        );
        float backGlow = exp(-envSafePow((localU - 0.5) / 0.42, 2.0)) * (0.45 + 0.55 * smoothstep(0.0, 0.85, localV));
        panelCol += bayTint * backGlow * mix(0.16, 0.26, isDark);

        float waveY = 0.52 + 0.08 * sin(localU * 10.0 + bayIdx * 1.4 + t * 0.65) * cos(localU * 4.5 - t * 0.35);
        float waveLine = exp(-envSafePow((localV - waveY) / 0.012, 2.0));
        float circleD = abs(length(vec2((localU - 0.5) * 1.35, localV - 0.54)) - 0.22);
        float diagramRing = exp(-envSafePow(circleD / 0.008, 2.0));
        float gridH = exp(-envSafePow(abs(fract(localV * 8.0) - 0.5) / 0.04, 2.0)) * 0.18;
        float graphic = clamp(waveLine * 0.55 + diagramRing * 0.38 + gridH, 0.0, 1.0);
        panelCol += mix(bayTint, vec3(1.0), 0.38) * graphic * mix(0.32, 0.55, isDark);

        float nicheLed = exp(-envSafePow((localV - 0.965) / 0.035, 2.0));
        panelCol += mix(vec3(1.0), bayTint, 0.22) * nicheLed * mix(0.45, 0.65, isDark);

        float glassSheen = exp(-envSafePow((localU * 0.85 - localV * 0.55 - 0.08) / 0.16, 2.0));
        panelCol += vec3(1.0) * glassSheen * mix(0.16, 0.09, isDark);

        col = mix(col, panelCol, bayMask * 0.88);
      }

      float spotCoord = (theta / 3.14159265) * 6.0;
      float spotDist = abs(fract(spotCoord + 0.5) - 0.5) * 2.0;
      float dySpot = max(2.95 - p.y, 0.0);
      float coneWidth = 0.22 + dySpot * 0.17;
      float washX = exp(-envSafePow(spotDist / coneWidth, 2.0));
      float washY = (1.0 - smoothstep(2.65, 3.25, p.y)) * smoothstep(-1.35, 1.55, p.y);
      vec3 spotCol = mix(
        mix(vec3(1.0, 0.995, 0.985), vec3(1.0, 0.94, 0.95), isPeach),
        mix(vec3(0.68, 0.94, 0.96), vec3(0.98, 0.78, 0.86), isPeach),
        isDark
      );
      col += spotCol * (washX * washY) * mix(0.18, 0.22, isDark);

      float fixDist = length(vec2(spotDist * 1.15, (p.y - 3.18) * 1.45));
      float fixCore = 1.0 - smoothstep(0.055, 0.11, fixDist);
      float fixHalo = exp(-envSafePow(fixDist / 0.24, 2.0));
      col += mix(vec3(1.0), spotCol, 0.25) * (fixCore * 0.85 + fixHalo * 0.22);

      float skyRing1 = exp(-envSafePow((rHoriz - 3.45) / 0.42, 2.0)) * smoothstep(4.2, 5.2, p.y);
      float skyRing2 = exp(-envSafePow((rHoriz - 1.55) / 0.36, 2.0)) * smoothstep(5.4, 6.0, p.y);
      float skyCore = (1.0 - smoothstep(0.75, 1.15, rHoriz)) * smoothstep(5.8, 6.2, p.y);
      float skylight = clamp(skyRing1 * 0.62 + skyRing2 * 0.55 + skyCore * 0.48, 0.0, 1.0);
      col += mix(vec3(1.0), spotCol, 0.30) * skylight * mix(0.32, 0.46, isDark);

      float coveCore = exp(-envSafePow((h - 0.07) / 0.042, 2.0));
      float coveWash = exp(-h * 1.65);
      vec3 coveTint = mix(
        mix(vec3(0.78, 0.98, 0.96), vec3(1.0, 0.84, 0.90), isPeach),
        mix(vec3(0.36, 0.96, 0.88), vec3(0.99, 0.66, 0.78), isPeach),
        isDark
      );
      col += coveTint * coveWash * mix(0.24, 0.38, isDark);
      col += mix(vec3(1.0), coveTint, 0.30) * coveCore * mix(0.68, 0.82, isDark);

      float wallBottomAO = exp(-envSafePow((h - 0.26) / 0.16, 2.0)) * 0.045 * (1.0 - forRefl);
      col *= (1.0 - wallBottomAO);
      return col;
    }

    void main() {
      vec3 ro = uCamPosTime.xyz;
      float t = uCamPosTime.w;
      float isDark = uLightDirMode.w;
      float isPeach = uScanParams.z;
      float aspect = max(uScanParams.w, 0.1);
      float tanHalfY = uCamRight.w;

      vec3 rd = envSafeNorm(
        uCamFwd.xyz
        + uCamRight.xyz * (vNdc.x * tanHalfY * aspect)
        + uCamUp.xyz    * (vNdc.y * tanHalfY)
      );

      vec3 domeCenter = vec3(0.0, -1.09, 0.0);
      vec3 domeRad = vec3(8.8, 7.4, 8.8);
      float yFloor = -1.64;

      vec3 roS = (ro - domeCenter) / domeRad;
      vec3 rdS = rd / domeRad;
      float qa = dot(rdS, rdS);
      float qb = dot(roS, rdS);
      float qc = dot(roS, roS) - 1.0;
      float tDome = max((-qb + sqrt(max(qb * qb - qa * qc, 0.0))) / max(qa, 0.0001), 0.01);

      bool hitFloor = false;
      float tFloor = 1e6;
      if (rd.y < -0.0005) {
        float tf = (yFloor - ro.y) / rd.y;
        if (tf > 0.01 && tf < tDome) { tFloor = tf; hitFloor = true; }
      }

      vec3 col = vec3(0.0);
      float hitT = tDome;

      if (hitFloor) {
        hitT = tFloor;
        vec3 p = ro + rd * tFloor;
        float r = length(p.xz);
        float ang = atan(p.z, p.x);

        vec3 flLight = mix(vec3(0.835, 0.865, 0.898), vec3(0.862, 0.848, 0.875), isPeach);
        vec3 flDark = mix(vec3(0.092, 0.122, 0.165), vec3(0.120, 0.106, 0.142), isPeach);
        vec3 flCol = mix(flLight, flDark, isDark);

        float distFade = exp(-tFloor * 0.10);
        flCol += vec3((envHash21(floor(p.xz * 24.0)) - 0.5) * 0.022 * distFade);

        float ring1 = exp(-envSafePow((r - 1.18) / 0.014, 2.0));
        float ring2 = exp(-envSafePow((r - 2.38) / 0.016, 2.0));
        float ring3 = exp(-envSafePow((r - 4.20) / 0.018, 2.0));
        float ring4 = exp(-envSafePow((r - 6.60) / 0.020, 2.0));
        float radialJoint = (1.0 - smoothstep(0.0, 0.009, abs(sin(ang * 4.0)))) * smoothstep(1.18, 1.35, r);
        float inlays = clamp((ring1 + ring2 + ring3 + ring4) * 0.65 + radialJoint * 0.35, 0.0, 1.0) * distFade;
        vec3 inlayCol = mix(vec3(0.68, 0.74, 0.80), vec3(0.26, 0.36, 0.46), isDark);
        flCol = mix(flCol, inlayCol, inlays * 0.45);

        flCol += mix(vec3(0.12, 0.13, 0.14), vec3(0.06, 0.11, 0.13), isDark) * exp(-r * r * 0.085);

        float wallEdgeDist = max(8.77 - r, 0.0);
        vec3 coveTint = mix(
          mix(vec3(0.76, 0.98, 0.95), vec3(1.0, 0.84, 0.90), isPeach),
          mix(vec3(0.34, 0.94, 0.86), vec3(0.98, 0.64, 0.76), isPeach),
          isDark
        );
        flCol += coveTint * exp(-wallEdgeDist * 0.72) * mix(0.28, 0.34, isDark);

        vec3 reflRd = vec3(rd.x, -rd.y, rd.z);
        vec3 rRoS = (p - domeCenter) / domeRad;
        vec3 rRdS = reflRd / domeRad;
        float ra = dot(rRdS, rRdS), rb = dot(rRoS, rRdS), rc = dot(rRoS, rRoS) - 1.0;
        float tRefl = max((-rb + sqrt(max(rb * rb - ra * rc, 0.0))) / max(ra, 0.0001), 0.01);
        vec3 reflCol = evalDomeWall(p + reflRd * tRefl, t, isDark, isPeach, 1.0);

        float fresnel = 0.09 + 0.36 * envSafePow(1.0 - clamp(-rd.y, 0.0, 1.0), 3.6);
        flCol = mix(flCol, reflCol, fresnel);

        float plinthRim = exp(-envSafePow((r - 1.03) / 0.16, 2.0));
        flCol += mix(vec3(0.14, 0.62, 0.58), vec3(0.36, 0.96, 0.88), isDark) * plinthRim * mix(0.18, 0.36, isDark);

        float shadowMask = 1.0 - (exp(-r * r * 1.15) * mix(0.24, 0.52, isDark) + exp(-r * r * 0.24) * mix(0.08, 0.18, isDark));
        col = flCol * shadowMask;
      } else {
        col = evalDomeWall(ro + rd * tDome, t, isDark, isPeach, 0.0);
      }

      float tAxis = clamp(-dot(ro.xz, rd.xz) / max(dot(rd.xz, rd.xz), 0.0001), 0.0, hitT);
      vec3 pAxis = ro + rd * tAxis;
      float coneR = 0.95 + max(pAxis.y - yFloor, 0.0) * 0.22;
      float radialBeam = exp(-envSafePow(length(pAxis.xz) / coneR, 2.0));
      float vertBeam = smoothstep(yFloor - 0.1, 0.2, pAxis.y) * (1.0 - smoothstep(1.8, 6.2, pAxis.y));
      vec3 beamCol = mix(
        mix(vec3(1.0), vec3(1.0, 0.92, 0.95), isPeach),
        mix(vec3(0.42, 0.94, 0.92), vec3(0.98, 0.72, 0.82), isPeach),
        isDark
      );
      col += beamCol * radialBeam * vertBeam * mix(0.055, 0.085, isDark);

      float fogAmt = clamp(1.0 - exp(-hitT * 0.022), 0.0, 0.24);
      vec3 fogCol = mix(
        mix(vec3(0.91, 0.94, 0.97), vec3(0.95, 0.92, 0.94), isPeach),
        vec3(0.09, 0.12, 0.17),
        isDark
      );
      col = mix(col, fogCol, fogAmt);
      vec3 cryoTint = mix(vec3(0.80, 0.93, 1.0), vec3(0.06, 0.16, 0.26), isDark);
      col = mix(col, mix(col * vec3(0.88, 0.96, 1.06), cryoTint, 0.22), clamp(uThermalParams.x, 0.0, 1.0) * 0.45);
      fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }`;

  var GLSL_VS = `#version 300 es
    // Copyright (c) 2026-2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
    layout(location = 0) in vec3 aPos;
    layout(location = 1) in vec3 aNorm;
    layout(location = 2) in vec2 aUv;
    uniform mat4 uViewProj;
    uniform mat4 uModel;
    uniform vec4 uCamPosTime;
    uniform vec4 uAnimMeta;
    uniform vec4 uThermalParams;
    out vec3 vWorldPos;
    out vec3 vWorldNorm;
    out vec3 vLocalPos;
    out vec2 vUvData;

    vec3 safeNorm(vec3 v) {
      float l = length(v);
      return l > 0.0001 ? (v / l) : vec3(0.0, 1.0, 0.0);
    }

    void main() {
      vec3 p = aPos;
      float t = uThermalParams.w;
      float oType = uAnimMeta.x;
      float amt = uAnimMeta.y;
      float ph1 = uAnimMeta.z;

      if (amt > 0.001) {
        if (oType > 0.5 && oType < 1.5) {
          vec3 c = vec3(0.055, 0.355, 0.085);
          vec3 rel = p - c;
          float vm = clamp((0.46 - p.y) / 0.24, 0.0, 1.0);
          float bt = ph1 * amt;
          float sqXZ = 1.0 + bt * (0.11 * vm - 0.025);
          float sqY = 1.0 + bt * (0.065 - 0.02 * vm);
          float tw = bt * 0.14 * vm;
          float ct = cos(tw), st = sin(tw);
          float rx = rel.x * sqXZ, rz = rel.z * sqXZ;
          p = c + vec3(rx * ct - rz * st, rel.y * sqY, rx * st + rz * ct);
        } else if (oType > 1.5 && oType < 2.5) {
          float br = (ph1 - 0.35) * amt * clamp((0.66 - p.y) / 0.24, 0.0, 1.0);
          p.x *= (1.0 + br * 0.115);
          p.z *= (1.0 + br * 0.135);
          p.y -= br * 0.045 * clamp((0.52 - p.y) / 0.34, 0.0, 1.0);
        } else if (oType > 2.5 && oType < 3.5) {
          p += aNorm * (sin(p.x * 11.0 - t * 3.0) * 0.008 + ph1 * 0.0065) * amt;
          p.y += sin(t * 1.63) * 0.009 * amt;
        } else if (oType > 3.5 && oType < 4.5) {
          float isU = clamp((-0.36 - p.y) / 0.08, 0.0, 1.0);
          p += aNorm * (ph1 * 0.011 * (1.0 - isU) + max(0.0, sin(p.y * 24.0 + t * 6.2)) * 0.0065 * isU) * amt;
        } else if (oType > 4.5 && oType < 5.5) {
          p += aNorm * ((0.5 + 0.5 * sin(p.x * 18.0 + t * 4.4)) * 0.008 * amt);
        } else if (oType > 5.5 && oType < 6.5) {
          float pr = sin(p.y * 26.0 + t * 5.2 + p.x * 5.5);
          p += aNorm * ((0.5 + 0.5 * pr) * 0.0125 * amt);
          p.x += cos(p.y * 18.0 + t * 4.0) * 0.0085 * amt;
          p.z += sin(p.y * 20.0 + t * 4.5) * 0.007 * amt;
        } else if (oType > 6.5 && oType < 7.5) {
          p.z += sin(t * 2.8) * 0.0065 * clamp((p.z - 0.22) / 0.035, 0.0, 1.0) * amt;
        } else if (oType > 7.5 && oType < 8.5) {
          float vm = clamp(1.0 - length(p - vec3(0.055, 0.375, 0.115)) / 0.10, 0.0, 1.0);
          p += aNorm * (ph1 * 0.015 * vm + sin(p.y * 4.5 - t * 3.0) * 0.003 * (1.0 - vm)) * amt;
        }
      }

      vec4 wp = uModel * vec4(p, 1.0);
      vWorldPos = wp.xyz;
      vWorldNorm = safeNorm((uModel * vec4(aNorm, 0.0)).xyz);
      vLocalPos = aPos;
      vUvData = aUv;
      gl_Position = uViewProj * wp;
    }`;

  var GLSL_FS = `#version 300 es
    // Copyright (c) 2026-2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
    precision highp float;
    in vec3 vWorldPos;
    in vec3 vWorldNorm;
    in vec3 vLocalPos;
    in vec2 vUvData;
    out vec4 fragColor;
    uniform vec4 uCamPosTime;
    uniform vec4 uLightDirMode;
    uniform vec4 uScanParams;
    uniform vec4 uBaseColor;
    uniform vec4 uRimColor;
    uniform vec4 uParams;
    uniform vec4 uAnimMeta;
    uniform vec4 uFxMeta;
    uniform vec4 uClipParams;
    uniform vec4 uThermalParams;

    vec3 safeNorm(vec3 v) { float l = length(v); return l > 0.0001 ? (v / l) : vec3(0.0, 1.0, 0.0); }
    float safePow(float b, float e) { return pow(max(b, 0.0001), e); }
    float ggxNdf(float ndoth, float rough) {
      float a = rough * rough;
      float a2 = a * a;
      float d = ndoth * ndoth * (a2 - 1.0) + 1.0;
      return a2 / max(3.14159265 * d * d, 0.0001);
    }

    void main() {
      vec3 lp = vLocalPos;
      float hMicro = sin(lp.x * 50.0 + sin(lp.y * 36.0)) * cos(lp.z * 50.0 + cos(lp.x * 30.0))
                   + 0.55 * sin(lp.y * 62.0 - lp.z * 42.0) * cos(lp.x * 44.0 + lp.y * 26.0);
      vec3 dPdx = dFdx(vWorldPos);
      vec3 dPdy = dFdy(vWorldPos);
      float dHdx = dFdx(hMicro);
      float dHdy = dFdy(hMicro);

      float clipEnabled = uClipParams.x;
      float clipAxis = uClipParams.y;
      float clipPos = uClipParams.z;
      float sliceCoord = mix(vWorldPos.y, vWorldPos.z, clipAxis);
      bool canSlice = (clipEnabled > 0.5 && uFxMeta.z < 0.5);
      if (canSlice && sliceCoord > clipPos) {
        discard;
      }

      float isShell = uParams.x;
      float pulseGlow = uParams.y;
      float wetness = uParams.z;
      float isSelected = uParams.w;

      vec3 rawGrad = dPdx * dHdx + dPdy * dHdy;
      float gradLen = length(rawGrad);
      vec3 clampedGrad = gradLen > 1.8 ? (rawGrad * (1.8 / max(gradLen, 0.0001))) : rawGrad;
      vec3 baseN = safeNorm(gl_FrontFacing ? vWorldNorm : -vWorldNorm);
      float reliefStrength = uFxMeta.x * (1.0 - isShell) * 0.048;
      vec3 N = safeNorm(baseN - clampedGrad * reliefStrength);

      vec3 V = safeNorm(uCamPosTime.xyz - vWorldPos);
      vec3 L1 = safeNorm(uLightDirMode.xyz);
      vec3 L2 = safeNorm(vec3(-0.78, 0.55, 0.45));
      vec3 Ltop = vec3(0.0, 1.0, 0.0);
      float t = uThermalParams.w;
      float isDark = uLightDirMode.w;
      float subTag = vUvData.y;
      float oType = uAnimMeta.x;

      vec3 matBase = uBaseColor.rgb;
      vec3 matRim = uRimColor.rgb;
      if (abs(subTag - 1.0) < 0.25) {
        if (oType > 1.5 && oType < 2.5) { matBase = vec3(0.34, 0.74, 0.78); matRim = vec3(0.72, 0.96, 0.98); }
        else if (oType > 6.5 && oType < 7.5) { matBase = vec3(0.88, 0.93, 0.97); matRim = vec3(0.68, 0.90, 1.0); }
        else { matBase = vec3(0.22, 0.42, 0.76); matRim = vec3(0.52, 0.76, 1.0); }
      } else if (abs(subTag - 2.0) < 0.25) {
        if (oType > 4.5 && oType < 5.5) { matBase = vec3(0.78, 0.56, 0.96); matRim = vec3(0.96, 0.86, 1.0); }
        else if (oType > 6.5 && oType < 7.5) { matBase = vec3(0.36, 0.84, 0.98); matRim = vec3(0.84, 0.98, 1.0); }
        else { matBase = vec3(0.94, 0.24, 0.34); matRim = vec3(1.0, 0.70, 0.76); }
      } else if (abs(subTag - 3.0) < 0.25) { matBase = vec3(0.08, 0.64, 0.42); matRim = vec3(0.44, 0.96, 0.76); }
      else if (abs(subTag - 4.0) < 0.25) { matBase = vec3(0.88, 0.66, 0.20); matRim = vec3(1.0, 0.92, 0.56); }
      else if (abs(subTag - 5.0) < 0.25) { matBase = vec3(0.82, 0.48, 0.40); matRim = vec3(1.0, 0.76, 0.68); }
      else if (abs(subTag - 6.0) < 0.25) { matBase = vec3(0.94, 0.42, 0.60); matRim = vec3(1.0, 0.80, 0.86); }

      float cellAmt = uFxMeta.x;
      if (cellAmt > 0.01) {
        float veinLine = safePow(1.0 - clamp(abs(hMicro) * 0.58, 0.0, 1.0), 5.0);
        matBase = mix(matBase, matBase * 0.76 + matRim * 0.28, veinLine * cellAmt * 0.48);
      }

      float txOverlay = uClipParams.w;
      float splitLineGlow = 0.0;
      if (oType > 2.5 && oType < 3.5 && txOverlay > 0.01 && abs(subTag) < 0.25) {
        float splitX = -0.083 + (lp.y - 0.05) * 0.14;
        float isPediatricLobe = smoothstep(splitX - 0.012, splitX + 0.012, lp.x);
        matBase = mix(matBase, vec3(0.84, 0.36, 0.24), isPediatricLobe * txOverlay * 0.42);
        float dSplit = (lp.x - splitX) / 0.011;
        splitLineGlow = exp(-(dSplit * dSplit)) * txOverlay;
      }

      float rawCold = uThermalParams.x;
      float reperfY = uThermalParams.y;
      float reperfAct = uThermalParams.z;
      float thawMask = smoothstep(reperfY - 0.22, reperfY + 0.16, vWorldPos.y);
      float effCold = clamp(mix(rawCold, rawCold * thawMask, reperfAct), 0.0, 1.0) * (1.0 - uFxMeta.z);
      float dReperf = (vWorldPos.y - reperfY) / 0.13;
      float reperfWaveGlow = exp(-(dReperf * dReperf)) * reperfAct * (1.0 - isShell) * (1.0 - uFxMeta.z);

      if (effCold > 0.01 && isShell < 0.5) {
        float frostCrystal = safePow(0.5 + 0.5 * sin(lp.x * 84.0 + lp.y * 62.0) * cos(lp.z * 78.0), 3.0);
        matBase = mix(matBase, vec3(0.48, 0.80, 0.94), effCold * (0.50 + frostCrystal * 0.18));
        matRim = mix(matRim, vec3(0.76, 0.96, 1.0), effCold * 0.82);
      }

      float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
      float fresnel = safePow(1.0 - ndotv, max(1.0, uRimColor.a));
      float fresCoat = 0.04 + 0.96 * safePow(1.0 - ndotv, 5.0);
      float diff1 = max(dot(N, L1), 0.0);
      float diff2 = max(dot(N, L2), 0.0) * 0.40;
      float hemi = 0.48 + 0.52 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
      vec3 H1 = safeNorm(L1 + V);
      vec3 Htop = safeNorm(Ltop + V);
      float specBase = ggxNdf(max(dot(N, H1), 0.0), 0.42) * 0.14 * wetness;
      float specWetCoat = (ggxNdf(max(dot(N, H1), 0.0), 0.12) * 0.24 + ggxNdf(max(dot(N, Htop), 0.0), 0.15) * 0.16) * wetness * (0.45 + fresCoat);

      float aoCore = mix(0.82, 1.0, smoothstep(0.06, 0.68, length(vWorldPos - vec3(0.0, 0.14, -0.02))));
      float softAO = mix(aoCore, 1.0, clamp(isShell + uFxMeta.z, 0.0, 1.0));

      vec3 col = matBase * (hemi * 0.52 + diff1 * 0.66 + diff2) * softAO;
      col += matRim * fresnel * (0.42 + isSelected * 0.54 + pulseGlow * 0.34);
      col += vec3(1.0, 0.99, 0.97) * (specBase + specWetCoat);

      if (!gl_FrontFacing && canSlice && isShell < 0.5) {
        vec3 innerCol = matBase * 0.58 + vec3(0.08, 0.04, 0.06);
        if (oType > 0.5 && oType < 1.5) {
          float septum = exp(-safePow((lp.x - 0.055) / 0.018, 2.0));
          float chamber = smoothstep(0.04, 0.09, length(lp.xz - vec2(0.055, 0.085)));
          innerCol = mix(vec3(0.24, 0.04, 0.09), vec3(0.84, 0.24, 0.34), clamp(chamber * 0.72 + septum * 0.65, 0.0, 1.0));
        } else if (oType > 1.5 && oType < 2.5) {
          float alv = 0.5 + 0.5 * sin(lp.x * 76.0) * sin(lp.y * 76.0) * cos(lp.z * 76.0);
          innerCol = mix(vec3(0.42, 0.18, 0.28), vec3(0.54, 0.92, 0.96), safePow(alv, 3.0) * 0.68);
        } else if (oType > 2.5 && oType < 3.5) {
          float lob = safePow(0.5 + 0.5 * sin(lp.x * 58.0) * cos(lp.z * 58.0), 4.0);
          innerCol = mix(vec3(0.36, 0.11, 0.06), vec3(0.96, 0.64, 0.30), lob * 0.55);
        } else if (oType > 3.5 && oType < 4.5) {
          float kRad = length(vec2(abs(lp.x) - 0.195, lp.z + 0.10));
          float pyramid = smoothstep(0.025, 0.055, kRad) * (0.5 + 0.5 * sin(atan(lp.y + 0.25, abs(lp.x) - 0.195) * 7.0));
          innerCol = mix(vec3(0.88, 0.76, 0.44), vec3(0.54, 0.18, 0.72), clamp(pyramid + kRad * 6.0, 0.0, 1.0));
        }
        float mriGrid = safePow(abs(sin(vWorldPos.x * 48.0) * sin(vWorldPos.z * 48.0)), 6.0) * 0.18;
        col = innerCol * (0.78 + 0.22 * hemi) + vec3(0.36, 0.96, 0.90) * mriGrid;
      }

      if (splitLineGlow > 0.005) { col += vec3(0.36, 1.0, 0.82) * splitLineGlow * 0.95; }
      if (reperfWaveGlow > 0.005) { col += vec3(1.0, 0.46, 0.26) * reperfWaveGlow * 0.92; }
      if (effCold > 0.01 && isShell < 0.5) { col += vec3(0.58, 0.92, 1.0) * fresnel * effCold * 0.62; }
      if (canSlice) {
        float cutDist = max(clipPos - sliceCoord, 0.0);
        float cutRim = exp(-safePow(cutDist / 0.018, 2.0));
        vec3 cutCol = mix(vec3(0.24, 0.96, 0.88), vec3(0.56, 0.92, 1.0), effCold);
        col += cutCol * cutRim * (isShell > 0.5 ? 0.65 : 0.98);
      }

      float sssAmt = uFxMeta.w * (1.0 - isShell) * (1.0 - effCold * 0.72);
      float wrapLight = clamp((dot(N, L1) + 0.52) / 1.52, 0.0, 1.0);
      float backScatter = safePow(clamp(dot(-L1, V) * 0.5 + 0.5, 0.0, 1.0), 2.2);
      col += mix(matRim, vec3(1.0, 0.36, 0.44), 0.32) * (backScatter * 0.24 + wrapLight * 0.11 + fresnel * 0.14) * sssAmt;

      float amt = uAnimMeta.y * (1.0 - effCold * 0.88);
      float ph1 = uAnimMeta.z;
      float ph2 = uAnimMeta.w;
      if (amt > 0.001) {
        if (oType > 0.5 && oType < 1.5) {
          float dH = (lp.y - (0.20 + ph2 * 0.50)) / 0.085;
          col += vec3(1.0, 0.42, 0.54) * (ph1 * 0.28 + exp(-(dH * dH)) * 0.46) * amt;
        } else if (oType > 1.5 && oType < 2.5) {
          float dL = (length(lp - vec3(0.0, 0.66, 0.0)) - ph1 * 0.48) / 0.11;
          col += vec3(0.42, 0.90, 0.98) * (exp(-(dL * dL)) * 0.46 + ph1 * 0.15) * amt;
        } else if (oType > 2.5 && oType < 3.5) {
          float mb = safePow(0.5 + 0.5 * sin(lp.x * 16.0 - t * 3.8 + lp.y * 8.0), 4.0);
          col += (abs(subTag - 3.0) < 0.25 ? vec3(0.32, 0.98, 0.72) : vec3(1.0, 0.70, 0.28)) * mb * 0.46 * amt;
        } else if (oType > 3.5 && oType < 4.5) {
          col += vec3(0.44, 0.92, 0.98) * safePow(0.5 + 0.5 * sin(lp.y * 24.0 + t * 6.2), 5.0) * 0.56 * amt;
        } else if (oType > 4.5 && oType < 5.5) {
          float spk = safePow(0.5 + 0.5 * sin(lp.x * 32.0 + t * 4.8) * cos(lp.y * 36.0 - t * 3.0), 4.0);
          float df = safePow(0.5 + 0.5 * sin(lp.x * 16.0 + t * 5.2), 5.0);
          col += vec3(1.0, 0.94, 0.58) * (spk * 0.36 + df * 0.42) * amt;
        } else if (oType > 5.5 && oType < 6.5) {
          col += vec3(1.0, 0.84, 0.46) * safePow(0.5 + 0.5 * sin(lp.y * 26.0 + t * 5.2 + lp.x * 5.5), 4.0) * 0.44 * amt;
        } else if (oType > 6.5 && oType < 7.5) {
          float ed = length(vec2(abs(lp.x) - 0.095, lp.y - 1.44));
          col += vec3(0.64, 0.95, 1.0) * (safePow(0.5 + 0.5 * sin(ed * 110.0 - t * 5.8), 4.0) * 0.60 + 0.16) * amt;
        } else if (oType > 7.5 && oType < 8.5) {
          float rb = safePow(0.5 + 0.5 * sin(lp.y * 5.2 - t * 3.4), 5.0);
          float vg = clamp(1.0 - length(lp - vec3(0.055, 0.375, 0.115)) / 0.10, 0.0, 1.0) * ph1;
          col += vec3(0.36, 0.96, 0.88) * rb * 0.44 * amt + vec3(1.0, 0.68, 0.82) * vg * 0.76 * amt;
        }
      }

      float scanActive = uScanParams.y * (1.0 - clipEnabled);
      float scanBoost = 0.0;
      if (scanActive > 0.01 && uFxMeta.z < 0.5) {
        float dy = abs(vWorldPos.y - uScanParams.x);
        float lc = exp(-((dy / 0.022) * (dy / 0.022)));
        float lh = exp(-((dy / 0.12) * (dy / 0.12)));
        vec3 sCol = mix(vec3(0.12, 0.62, 0.58), vec3(0.36, 0.96, 0.90), isDark);
        col += sCol * (lc * 0.92 + lh * 0.22) * scanActive;
        scanBoost = lc * 0.24 * scanActive * isShell;
      }

      float fadeAttr = mix(1.0, clamp(vUvData.x, 0.0, 1.0), uFxMeta.y);
      float shellAlpha = clamp((uBaseColor.a * (0.20 + fresnel * 1.92) + scanBoost) * fadeAttr, 0.0, 0.88);
      float alpha = clamp(mix(uBaseColor.a * fadeAttr, shellAlpha, isShell), 0.0, 1.0);
      if (abs(subTag - 5.0) < 0.25) { alpha *= 0.46; }

      vec3 finalRgb = clamp(col * mix(1.0, 1.08, isDark), 0.0, 1.0);
      fragColor = vec4(finalRgb * alpha, alpha);
    }`;

  var GLSL_P_VS = `#version 300 es
    // Copyright (c) 2026-2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
    layout(location = 0) in vec2 aCorner;
    layout(location = 1) in vec4 aPosSize;
    layout(location = 2) in vec4 aColAlpha;
    uniform mat4 uViewProj;
    uniform vec3 uCamRight;
    uniform vec3 uCamUp;
    out vec2 vUv;
    out vec4 vColAlpha;
    void main() {
      if (aPosSize.w <= 0.0001 || aColAlpha.a <= 0.001) {
        vUv = vec2(2.0);
        vColAlpha = vec4(0.0);
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        return;
      }
      vec3 wp = aPosSize.xyz + uCamRight * (aCorner.x * aPosSize.w) + uCamUp * (aCorner.y * aPosSize.w);
      vUv = aCorner;
      vColAlpha = aColAlpha;
      gl_Position = uViewProj * vec4(wp, 1.0);
    }`;

  var GLSL_P_FS = `#version 300 es
    // Copyright (c) 2026-2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
    precision highp float;
    in vec2 vUv;
    in vec4 vColAlpha;
    out vec4 fragColor;
    void main() {
      float d = length(vUv);
      if (d > 1.0) discard;
      float core = exp(-(d * d) * 6.8);
      float bokeh = (1.0 - smoothstep(0.42, 1.0, d)) * (0.55 + 0.45 * smoothstep(0.55, 0.82, d));
      float alpha = clamp((core * 0.85 + bokeh * 0.42) * vColAlpha.a, 0.0, 1.0);
      vec3 rgb = mix(vColAlpha.rgb, vec3(1.0, 0.99, 0.99), core * 0.56);
      fragColor = vec4(rgb * alpha, alpha);
    }`;

  // Export clean namespace for Module 3 (Engine v6.2)
  global.__RJA3D_SHADERS = {
    version: '6.2.0-adaptive-ultra65k-curl-wboit-shaders-ip',
    COPYRIGHT_META: COPYRIGHT_META,
    WGSL_MUSEUM_ENV: WGSL_MUSEUM_ENV,
    WGSL_ANATOMY: WGSL_ANATOMY,
    WGSL_WBOIT_COMPOSITE: WGSL_WBOIT_COMPOSITE,
    WGSL_COMPUTE_PHOTONS: WGSL_COMPUTE_PHOTONS,
    WGSL_PARTICLES: WGSL_PARTICLES,
    GLSL_ENV_VS: GLSL_ENV_VS,
    GLSL_ENV_FS: GLSL_ENV_FS,
    GLSL_VS: GLSL_VS,
    GLSL_FS: GLSL_FS,
    GLSL_P_VS: GLSL_P_VS,
    GLSL_P_FS: GLSL_P_FS
  };
})(typeof window !== 'undefined' ? window : globalThis);
