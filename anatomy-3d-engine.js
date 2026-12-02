/**
 * organ cloud 2.0 — Vita-Lumina 3D Anatomy & World-Class Science Museum Engine (v5.2 Phase 2)
 * Center of Excellence in Organ Transplantation, Rajavithi Hospital
 * Dual-Backend GPU Renderer: Native WebGPU (WGSL) + Automatic WebGL2 (GLSL ES 3.00)
 *
 * Phase 1 & Phase 2 Upgrades Integrated in This Standalone Zero-Build Module:
 * 1. Wet Living Tissue Dual-Lobe PBR (GGX + Wet Serosa Clearcoat) + Procedural Micro-Normal Relief
 *    (dpdx/dpdy in WGSL & dFdx/dFdy in GLSL) + Analytical Organ-to-Organ Soft AO + Enhanced SSS
 * 2. Smooth Mouse Wheel Zoom & Mobile 2-Finger Pinch-to-Zoom (1-Finger pan-y Vertical Scroll Safe)
 * 3. True 3D Ray-Sphere Picking sorted by closest intersection (tNear) across all 360° angles
 * 4. Spring-Physics 3D Exploded View separating all 8 organs with live Bio-Photon alignment
 * 5. Full-GPU 3D World-Class Science Museum Rotunda Environment (Pearl / Peach + Light / Dark)
 * 6. Unobtrusive 2-Column Frosted Glass Organ Selector Overlay (Left 4 + Right 4) with TH / EN Toggle
 * 7. [Phase 2] True Interactive MRI Cross-Section Slicer (Axial & Coronal GPU Clipping + Internal Anatomy)
 * 8. [Phase 2] Cold Chain (4°C) -> Reperfusion (37°C) Living Thermal & Hemodynamic Wave Simulator
 * 9. [Phase 2] Transplant Anatomy Mode: Split-Liver Couinaud Plane & Heterotopic Right Iliac Fossa Kidney
 *
 * Public API:
 *   window.RJCLOUD_ANATOMY_3D.mount({
 *     hostEl, onSelectOrgan, onLanguageChange, onEngineReady, isDark, initialOrganId,
 *     initialLang, showOrganOverlay, scanEnabled, photonsEnabled, domeMood, showMuseumEnv,
 *     initialExplode, initialZoom, initialSliceMode, initialThermalMode, initialTransplantView
 *   })
 *
 * Returns Controller: {
 *   selectOrgan(id, alignCamera),
 *   setLanguage(lang),
 *   getLanguage(),
 *   setSoloMode(bool),
 *   setExplode(ratio),
 *   toggleExplode(),
 *   getExplode(),
 *   setSliceMode(mode),
 *   setSlicePos(val),
 *   getSliceState(),
 *   setThermalMode(mode),
 *   triggerReperfusion(),
 *   getThermalMode(),
 *   setTransplantView(bool),
 *   toggleTransplantView(),
 *   getTransplantView(),
 *   setZoom(factor),
 *   zoomBy(deltaFactor),
 *   setScanRing(bool),
 *   setPhotons(bool),
 *   setDomeMood(mood),
 *   setMuseumEnv(bool),
 *   rotateToBack(),
 *   resetCamera(),
 *   setTheme(isDark),
 *   getOrgansData(),
 *   evalTelemetryWave(organId, timeSec),
 *   destroy()
 * }
 */
(function (global) {
  'use strict';

  var STYLE_ID = 'rjcloud-anatomy-3d-style-v5-phase2';
// ... existing code ...
      '.rja3d-reset-btn:active{transform:scale(0.94);}',
      '.rja3d-wrap.rja3d-dark .rja3d-reset-btn{background:rgba(20,28,40,0.52);color:#5eead4;text-shadow:0 1px 8px rgba(8,12,20,0.95);}',
      '.rja3d-wrap.rja3d-dark .rja3d-reset-btn:hover{color:#fda4af;background:rgba(30,42,58,0.78);}',
      '.rja3d-phase2-dock{position:absolute;left:8px;bottom:4px;z-index:12;display:flex;flex-wrap:wrap;align-items:center;gap:4px;max-width:calc(100% - 92px);pointer-events:none;}',
      '.rja3d-p2-btn{height:28px;padding:0 9px;border-radius:9999px;border:1px solid rgba(255,255,255,0.52);background:rgba(255,255,255,0.44);backdrop-filter:blur(10px) saturate(140%);-webkit-backdrop-filter:blur(10px) saturate(140%);color:#1e4e4a;opacity:0.94;display:inline-flex;align-items:center;justify-content:center;gap:4px;font-family:inherit;font-size:10px;font-weight:700;line-height:1;cursor:pointer;pointer-events:auto;text-shadow:0 1px 6px rgba(255,255,255,0.92);box-shadow:0 3px 10px rgba(15,30,50,0.08);transition:opacity 0.18s ease,transform 0.16s ease,color 0.18s ease,background-color 0.18s ease,border-color 0.18s ease;}',
      '.rja3d-p2-btn:hover{opacity:1;color:#d9486b;background:rgba(255,255,255,0.82);transform:translateY(-1px);}',
      '.rja3d-p2-btn:active{transform:scale(0.95);}',
      '.rja3d-p2-btn.rja3d-is-exploded,.rja3d-p2-btn.rja3d-p2-rose{background:rgba(217,72,107,0.20);border-color:rgba(217,72,107,0.58);color:#c2254d;}',
      '.rja3d-p2-btn.rja3d-p2-teal{background:rgba(36,120,112,0.22);border-color:rgba(36,120,112,0.62);color:#145952;}',
      '.rja3d-p2-btn.rja3d-p2-ice{background:rgba(14,165,233,0.22);border-color:rgba(14,165,233,0.65);color:#0369a1;}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn{background:rgba(18,26,38,0.56);border-color:rgba(255,255,255,0.16);color:#5eead4;text-shadow:0 1px 8px rgba(8,12,20,0.95);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn:hover,.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-is-exploded,.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-rose{color:#fda4af;border-color:rgba(253,164,175,0.55);background:rgba(52,24,38,0.78);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-teal{color:#5eead4;border-color:rgba(94,234,212,0.62);background:rgba(16,52,50,0.76);}',
      '.rja3d-wrap.rja3d-dark .rja3d-p2-btn.rja3d-p2-ice{color:#7dd3fc;border-color:rgba(125,211,252,0.65);background:rgba(12,44,68,0.78);}',
      '.rja3d-slice-panel{position:absolute;left:8px;bottom:38px;z-index:13;display:none;align-items:center;gap:7px;padding:5px 10px;border-radius:9999px;background:rgba(255,255,255,0.52);backdrop-filter:blur(12px) saturate(145%);-webkit-backdrop-filter:blur(12px) saturate(145%);border:1px solid rgba(36,120,112,0.44);box-shadow:0 6px 16px rgba(15,30,50,0.10);color:#162230;font-family:inherit;font-size:10px;font-weight:700;pointer-events:auto;max-width:calc(100% - 16px);}',
      '.rja3d-slice-panel.rja3d-slice-open{display:inline-flex;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-panel{background:rgba(16,24,36,0.64);border-color:rgba(94,234,212,0.45);color:#f4f7fb;}',
      '.rja3d-slice-range{width:108px;accent-color:#247870;cursor:pointer;height:16px;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-range{accent-color:#5eead4;}',
      '.rja3d-slice-axis-btn{border:none;border-radius:9999px;padding:3px 7px;background:rgba(36,120,112,0.16);color:#1b615a;font-family:inherit;font-size:9.5px;font-weight:700;cursor:pointer;}',
      '.rja3d-wrap.rja3d-dark .rja3d-slice-axis-btn{background:rgba(94,234,212,0.18);color:#5eead4;}',
      '.rja3d-lang-bar{position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:13;display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:9999px;background:rgba(255,255,255,0.34);backdrop-filter:blur(12px) saturate(145%);-webkit-backdrop-filter:blur(12px) saturate(145%);border:1px solid rgba(255,255,255,0.58);box-shadow:0 4px 12px rgba(15,30,50,0.08),inset 0 1px 0 rgba(255,255,255,0.68);pointer-events:auto;}',
// ... existing code ...
      '.rja3d-wrap.rja3d-compact .rja3d-glass-name{font-size:9.5px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-glass-sub{display:none;}',
      '.rja3d-wrap.rja3d-compact .rja3d-p2-btn{height:26px;padding:0 7px;font-size:9.5px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-slice-panel{bottom:70px;padding:4px 8px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-slice-range{width:84px;}',
      '.rja3d-wrap.rja3d-micro .rja3d-organ-col{top:64px;gap:4px;}',
// ... existing code ...
  function mat4Translate(x, y, z) {
    var m = mat4Identity();
    m[12] = x; m[13] = y; m[14] = z;
    return m;
  }

  function mat4CoronalRing(yCenter, zPos) {
    var m = new Float32Array(16);
    m[0] = 1;
    m[6] = 1;
    m[9] = -1;
    m[13] = yCenter;
    m[14] = zPos;
    m[15] = 1;
    return m;
  }

  function mat4ScaleAbout(pivot, sx, sy, sz) {
// ... existing code ...
  var URETER_R = [[-0.195, -0.20, -0.10], [-0.195, -0.28, -0.10], [-0.15, -0.30, -0.09], [-0.11, -0.50, -0.06], [-0.055, -0.79, 0.0]];
  var TX_KIDNEY_PATH = [[0.015, -0.58, -0.05], [-0.105, -0.76, -0.015], [-0.178, -0.68, 0.080], [-0.135, -0.78, 0.072], [-0.032, -0.88, 0.055]];
  var PANCREAS_PATH = [[0.255, -0.068, -0.042], [0.16, -0.098, -0.01], [0.05, -0.132, 0.025], [-0.05, -0.165, 0.035], [-0.14, -0.185, 0.025], [-0.12, -0.255, 0.025]];
// ... existing code ...
    // E. Volumetric Diagnostic MRI Scanner Halo Ring
    (function () {
      var b = createMeshBuilder();
      b.addTorus(0, 0, 0, 0.74, 0.0085, 64, 10, 0, 0);
      b.addTorus(0, 0, 0, 0.62, 0.004, 48, 8, 0, 0);
      meshes.scanRing = b.build();
    })();

    // F. [Phase 2] Heterotopic Transplant Kidney Graft in Right Iliac Fossa
    //    Includes End-to-Side External Iliac Arterial/Venous Anastomoses + Surgical Rings + Ureteroneocystostomy
    (function () {
      var b = createMeshBuilder();
      var kx = -0.178, ky = -0.68, kz = 0.080;
      // Donor Kidney Graft angled gently in Right Iliac Fossa (Anatomical Right = -X)
      b.addEllipsoid(kx, ky, kz, 0.072, 0.112, 0.060, 24, 20, function (x, y, z, nx, ny) {
        var medial = nx;
        var indent = medial > 0 ? Math.exp(-ny * ny * 3.8) * medial * 0.036 : 0;
        var tiltX = x - ny * 0.018;
        return [tiltX - indent, y, z];
      }, { subTag: 0.0 });
      // Donor Renal Artery -> Right External Iliac Artery Anastomosis (subTag 2.0)
      b.addTube([
        [-0.105, -0.76, -0.015],
        [-0.125, -0.72,  0.032],
        [kx + 0.048, ky + 0.012, kz - 0.004]
      ], 0.011, 10, { subTag: 2.0 });
      // Luminous Arterial Anastomosis Suture Ring (subTag 6.0)
      b.addTorus(-0.112, -0.745, 0.005, 0.018, 0.0048, 20, 8, 0.55, 0.35, { subTag: 6.0 });
      // Donor Renal Vein -> Right External Iliac Vein Anastomosis (subTag 1.0)
      b.addTube([
        [-0.088, -0.79, -0.022],
        [-0.116, -0.74,  0.026],
        [kx + 0.048, ky - 0.014, kz - 0.006]
      ], 0.012, 10, { subTag: 1.0 });
      // Luminous Venous Anastomosis Suture Ring (subTag 6.0)
      b.addTorus(-0.098, -0.770, -0.002, 0.019, 0.0048, 20, 8, 0.55, 0.35, { subTag: 6.0 });
      // Short Transplant Ureter -> Urinary Bladder Dome (Ureteroneocystostomy, subTag 4.0)
      b.addTube([
        [kx + 0.042, ky - 0.028, kz + 0.004],
        [-0.115, -0.80, 0.068],
        [-0.032, -0.88, 0.055]
      ], 0.010, 10, { subTag: 4.0 });
      meshes.transplantKidney = b.build();
    })();

    cachedMeshes = meshes;
    return meshes;
  }

  // ==========================================================================
  // 5. WEBGPU WGSL SHADERS:
  //    A. FULL-GPU 3D WORLD-CLASS SCIENCE MUSEUM ROTUNDA ENVIRONMENT (PASS 0)
  //    B. VITA-LUMINA 3D ANATOMY + WET PBR + MRI SLICER + 4°C/37°C + 420 PHOTONS
  //    (Mobile GPU NaN-Safe, strictly ascending smoothstep bounds)
  // ==========================================================================
  var WGSL_MUSEUM_ENV = /* wgsl */`
    struct SceneUniforms {
      viewProj      : mat4x4<f32>,
      camPos_time   : vec4<f32>, // xyz = camPos, w = time
      lightDir_mode : vec4<f32>, // xyz = lightDir, w = isDark
      scanParams    : vec4<f32>, // x = scanY, y = scanBlend, z = isPeach, w = aspect
      camRight      : vec4<f32>, // xyz = camRight, w = tanHalfY
      camUp         : vec4<f32>, // xyz = camUp, w = 0
      camFwd        : vec4<f32>, // xyz = camFwd, w = 0
      clipParams    : vec4<f32>, // x = clipEnable, y = clipAxis (0=Y,1=Z), z = clipPos, w = transplantOverlay
      thermalParams : vec4<f32>, // x = coldBlend (0..1), y = reperfY, z = reperfActive, w = physioTime
    };
    @group(0) @binding(0) var<uniform> scene : SceneUniforms;
// ... existing code ...
      let fogAmt = clamp(1.0 - exp(-hitT * 0.022), 0.0, 0.24);
      let fogCol = mix(
        mix(vec3<f32>(0.91, 0.94, 0.97), vec3<f32>(0.95, 0.92, 0.94), isPeach),
        vec3<f32>(0.09, 0.12, 0.17),
        isDark
      );
      col = mix(col, fogCol, fogAmt);

      // Subtle cryo ambient harmony during Cold Chain 4°C mode
      let cryoTint = mix(vec3<f32>(0.80, 0.93, 1.0), vec3<f32>(0.06, 0.16, 0.26), isDark);
      col = mix(col, mix(col * vec3<f32>(0.88, 0.96, 1.06), cryoTint, 0.22), clamp(scene.thermalParams.x, 0.0, 1.0) * 0.45);

      return vec4<f32>(clamp(col, vec3<f32>(0.0), vec3<f32>(1.0)), 1.0);
    }
  `;

  var WGSL_ANATOMY = /* wgsl */`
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
    struct ObjectUniforms {
// ... existing code ...
    @vertex
    fn vs_main(in : VSIn) -> VSOut {
      var p = in.pos;
      let t = scene.thermalParams.w;
      let oType = obj.animMeta.x;
      let amt = obj.animMeta.y;
      let ph1 = obj.animMeta.z;
// ... existing code ...
    @fragment
    fn fs_main(in : VSOut, @builtin(front_facing) isFront : bool) -> @location(0) vec4<f32> {
      // Uniform control-flow screen-space derivatives MUST run before any discard/branch
      let lp = in.localPos;
      let hMicro = sin(lp.x * 50.0 + sin(lp.y * 36.0)) * cos(lp.z * 50.0 + cos(lp.x * 30.0))
                 + 0.55 * sin(lp.y * 62.0 - lp.z * 42.0) * cos(lp.x * 44.0 + lp.y * 26.0);
      let dPdx = dpdx(in.worldPos);
      let dPdy = dpdy(in.worldPos);
      let dHdx = dpdx(hMicro);
      let dHdy = dpdy(hMicro);

      // Phase 2: True Interactive MRI Cross-Section Clipping Plane (Axial Y / Coronal Z)
      let clipEnabled = scene.clipParams.x;
      let clipAxis = scene.clipParams.y;
      let clipPos = scene.clipParams.z;
      let sliceCoord = mix(in.worldPos.y, in.worldPos.z, clipAxis);
      let canSlice = clipEnabled > 0.5 && obj.fxMeta.z < 0.5;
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
      let geomN = select(-in.worldNorm, in.worldNorm, isFront);
      let baseN = safeNorm(geomN);
      let reliefStrength = obj.fxMeta.x * (1.0 - isShell) * 0.048;
      let N = safeNorm(baseN - clampedGrad * reliefStrength);

      let V = safeNorm(scene.camPos_time.xyz - in.worldPos);
      let L1 = safeNorm(scene.lightDir_mode.xyz);
      let L2 = safeNorm(vec3<f32>(-0.78, 0.55, 0.45));
      let Ltop = vec3<f32>(0.0, 1.0, 0.0);
      let t = scene.thermalParams.w;
      let isDark = scene.lightDir_mode.w;
      let subTag = in.uvData.y;

      var matBase = obj.baseColor.rgb;
      var matRim = obj.rimColor.rgb;
      let oType = obj.animMeta.x;
// ... existing code ...
      // Micro-capillary albedo modulation
      let cellAmt = obj.fxMeta.x;
      if (cellAmt > 0.01) {
        let veinLine = safePow(1.0 - clamp(abs(hMicro) * 0.58, 0.0, 1.0), 5.0);
        matBase = mix(matBase, matBase * 0.76 + matRim * 0.28, veinLine * cellAmt * 0.48);
      }

      // Phase 2: Split-Liver Couinaud Resection Plane (Left Lateral Pediatric vs Right Adult)
      let txOverlay = scene.clipParams.w;
      var splitLineGlow = 0.0;
      if (oType > 2.5 && oType < 3.5 && txOverlay > 0.01 && abs(subTag) < 0.25) {
        let splitX = -0.083 + (lp.y - 0.05) * 0.14;
        let isPediatricLobe = smoothstep(splitX - 0.012, splitX + 0.012, lp.x);
        let pedTint = vec3<f32>(0.84, 0.36, 0.24);
        matBase = mix(matBase, pedTint, isPediatricLobe * txOverlay * 0.42);
        let dSplit = (lp.x - splitX) / 0.011;
        splitLineGlow = exp(-(dSplit * dSplit)) * txOverlay;
      }

      // Phase 2: Cold Chain (4°C) Frost & Reperfusion (37°C) Thermal Wave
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

      // Dual-Lobe Wet Mucosa PBR (Broad Tissue GGX + Crisp Serosa Clearcoat)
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

      // Analytical Organ-to-Organ Soft Ambient Occlusion (skipped on glass shell, plinth & rings)
      let aoCore = mix(0.82, 1.0, smoothstep(0.06, 0.68, length(in.worldPos - vec3<f32>(0.0, 0.14, -0.02))));
      let softAO = mix(aoCore, 1.0, clamp(isShell + obj.fxMeta.z, 0.0, 1.0));

      var col = matBase * (hemi * 0.52 + diff1 * 0.66 + diff2) * softAO;
      col = col + matRim * fresnel * (0.42 + isSelected * 0.54 + pulseGlow * 0.34);
      col = col + vec3<f32>(1.0, 0.99, 0.97) * (specBase + specWetCoat);

      // Phase 2: Internal Anatomical Cross-Section Shading on Sliced Backfaces
      if (!isFront && canSlice && isShell < 0.5) {
        var innerCol = matBase * 0.58 + vec3<f32>(0.08, 0.04, 0.06);
        if (oType > 0.5 && oType < 1.5) {
          // Heart interior: ventricular chambers & muscular septum bands
          let septum = exp(-safePow((lp.x - 0.055) / 0.018, 2.0));
          let chamber = smoothstep(0.04, 0.09, length(lp.xz - vec2<f32>(0.055, 0.085)));
          innerCol = mix(vec3<f32>(0.24, 0.04, 0.09), vec3<f32>(0.84, 0.24, 0.34), clamp(chamber * 0.72 + septum * 0.65, 0.0, 1.0));
        } else if (oType > 1.5 && oType < 2.5) {
          // Lung interior: alveolar honeycomb + glowing cyan bronchioles
          let alv = 0.5 + 0.5 * sin(lp.x * 76.0) * sin(lp.y * 76.0) * cos(lp.z * 76.0);
          innerCol = mix(vec3<f32>(0.42, 0.18, 0.28), vec3<f32>(0.54, 0.92, 0.96), safePow(alv, 3.0) * 0.68);
        } else if (oType > 2.5 && oType < 3.5) {
          // Liver interior: hepatic lobules + bright portal triad vessels
          let lob = safePow(0.5 + 0.5 * sin(lp.x * 58.0) * cos(lp.z * 58.0), 4.0);
          innerCol = mix(vec3<f32>(0.36, 0.11, 0.06), vec3<f32>(0.96, 0.64, 0.30), lob * 0.55);
        } else if (oType > 3.5 && oType < 4.5) {
          // Kidney interior: cortex, medullary pyramids & renal pelvis
          let kRad = length(vec2<f32>(abs(lp.x) - 0.195, lp.z + 0.10));
          let pyramid = smoothstep(0.025, 0.055, kRad) * (0.5 + 0.5 * sin(atan2(lp.y + 0.25, abs(lp.x) - 0.195) * 7.0));
          innerCol = mix(vec3<f32>(0.88, 0.76, 0.44), vec3<f32>(0.54, 0.18, 0.72), clamp(pyramid + kRad * 6.0, 0.0, 1.0));
        }
        let mriGrid = safePow(abs(sin(in.worldPos.x * 48.0) * sin(in.worldPos.z * 48.0)), 6.0) * 0.18;
        col = innerCol * (0.78 + 0.22 * hemi) + vec3<f32>(0.36, 0.96, 0.90) * mriGrid;
      }

      // Split-Liver luminous surgical plane & Reperfusion warm blood surge
      if (splitLineGlow > 0.005) {
        col = col + vec3<f32>(0.36, 1.0, 0.82) * splitLineGlow * 0.95;
      }
      if (reperfWaveGlow > 0.005) {
        col = col + vec3<f32>(1.0, 0.46, 0.26) * reperfWaveGlow * 0.92;
      }
      if (effCold > 0.01 && isShell < 0.5) {
        col = col + vec3<f32>(0.58, 0.92, 1.0) * fresnel * effCold * 0.62;
      }

      // Crisp Glowing MRI Cross-Section Cut Rim along the active slice boundary
      if (canSlice) {
        let cutDist = max(clipPos - sliceCoord, 0.0);
        let cutRim = exp(-safePow(cutDist / 0.018, 2.0));
        let cutCol = mix(vec3<f32>(0.24, 0.96, 0.88), vec3<f32>(0.56, 0.92, 1.0), effCold);
        col = col + cutCol * cutRim * select(0.98, 0.65, isShell > 0.5);
      }

      // Physically-Inspired Subsurface Scattering (SSS) warm living-tissue translucency
      let sssAmt = obj.fxMeta.w * (1.0 - isShell) * (1.0 - effCold * 0.72);
      let wrapLight = clamp((dot(N, L1) + 0.52) / 1.52, 0.0, 1.0);
      let backScatter = safePow(clamp(dot(-L1, V) * 0.5 + 0.5, 0.0, 1.0), 2.2);
      col = col + mix(matRim, vec3<f32>(1.0, 0.36, 0.44), 0.32) * (backScatter * 0.24 + wrapLight * 0.11 + fresnel * 0.14) * sssAmt;

      let amt = obj.animMeta.y * (1.0 - effCold * 0.88);
// ... existing code ...
      let scanY = scene.scanParams.x;
      let scanActive = scene.scanParams.y * (1.0 - clipEnabled);
      var scanAlphaBoost = 0.0;
// ... existing code ...
  var WGSL_PARTICLES = /* wgsl */`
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
// ... existing code ...
    uniform vec4 uCamRight;
    uniform vec4 uCamUp;
    uniform vec4 uCamFwd;
    uniform vec4 uThermalParams;

    float envSafePow(float b, float e) { return pow(max(b, 0.0001), e); }
// ... existing code ...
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
    layout(location = 0) in vec3 aPos;
    layout(location = 1) in vec3 aNorm;
    layout(location = 2) in vec2 aUv;
    uniform mat4 uViewProj;
    uniform mat4 uModel;
    uniform vec4 uCamPosTime;
    uniform vec4 uAnimMeta;
    uniform vec4 uThermalParams;
    out vec3 vWorldPos;
// ... existing code ...
    void main() {
      vec3 p = aPos;
      float t = uThermalParams.w;
      float oType = uAnimMeta.x;
      float amt = uAnimMeta.y;
      float ph1 = uAnimMeta.z;
// ... existing code ...
    uniform vec4 uParams;
    uniform vec4 uAnimMeta;
    uniform vec4 uFxMeta;
    uniform vec4 uClipParams;
    uniform vec4 uThermalParams;

    vec3 safeNorm(vec3 v) {
// ... existing code ...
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
// ... existing code ...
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

      if (splitLineGlow > 0.005) {
        col += vec3(0.36, 1.0, 0.82) * splitLineGlow * 0.95;
      }
      if (reperfWaveGlow > 0.005) {
        col += vec3(1.0, 0.46, 0.26) * reperfWaveGlow * 0.92;
      }
      if (effCold > 0.01 && isShell < 0.5) {
        col += vec3(0.58, 0.92, 1.0) * fresnel * effCold * 0.62;
      }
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
// ... existing code ...
      float scanY = uScanParams.x;
      float scanActive = uScanParams.y * (1.0 - clipEnabled);
      float scanAlphaBoost = 0.0;
// ... existing code ...
  // ==========================================================================
  // 7. 420 REAL-TIME BIO-PHOTON PATHWAY UPDATER (ZERO PER-FRAME ALLOCATION)
  // ==========================================================================
  function fillBioPhotons(targetBuf, timeSec, selectedId, isDark, enabled, explodeOffset, phase2Fx) {
    if (!enabled) {
      for (var z = 0; z < PHOTON_COUNT; z++) {
        targetBuf[z * 8 + 3] = 0.0;
        targetBuf[z * 8 + 7] = 0.0;
      }
      return;
    }

    var coldBlend = (phase2Fx && phase2Fx.coldBlend) || 0.0;
    var reperfAct = (phase2Fx && phase2Fx.reperfActive) || 0.0;
    var txBlend = (phase2Fx && phase2Fx.transplantBlend) || 0.0;
    var alphaBoost = isDark ? 0.92 : 0.78;
    var ox = (selectedId && explodeOffset) ? explodeOffset[0] : 0.0;
    var oy = (selectedId && explodeOffset) ? explodeOffset[1] : 0.0;
    var oz = (selectedId && explodeOffset) ? explodeOffset[2] : 0.0;
    var flowRate = lerp(1.0, 0.18, coldBlend);

    for (var i = 0; i < PHOTON_COUNT; i++) {
      var s = PHOTON_SEEDS[i];
      var u = (s.phase + timeSec * s.speed * flowRate) % 1.0;
      var x = 0, y = 0, zPos = 0;
      var r = 0.14, g = 0.68, b = 0.64;
      var a = Math.sin(u * Math.PI) * alphaBoost;
      var sz = s.sizeBase * (0.75 + 0.55 * Math.sin(u * Math.PI));

      if (txBlend > 0.2 && (selectedId === 'kidneys' || !selectedId) && s.lane === 5) {
        // Dedicated live perfusion stream into Heterotopic Right Iliac Fossa Transplant Kidney
        var ptTx = samplePolyline(TX_KIDNEY_PATH, u);
        x = ptTx[0] + s.jitterA * 0.032;
        y = ptTx[1] + s.jitterB * 0.032;
        zPos = ptTx[2] + Math.sin(timeSec * 3.0 + i) * 0.024;
        r = 0.18; g = 0.94; b = 0.78;
        sz *= 1.15;
      } else if (!selectedId) {
// ... existing code ...
      var base = i * 8;
      if (coldBlend > 0.01) {
        r = lerp(r, 0.54, coldBlend * 0.78);
        g = lerp(g, 0.90, coldBlend * 0.78);
        b = lerp(b, 1.00, coldBlend * 0.78);
      }
      if (reperfAct > 0.05) {
        r = lerp(r, 1.00, reperfAct * 0.55);
        g = lerp(g, 0.52, reperfAct * 0.45);
        b = lerp(b, 0.24, reperfAct * 0.45);
        sz *= (1.0 + reperfAct * 0.28);
      }
      targetBuf[base]     = x + ox;
      targetBuf[base + 1] = y + oy;
      targetBuf[base + 2] = zPos + oz;
      targetBuf[base + 3] = sz;
      targetBuf[base + 4] = r;
      targetBuf[base + 5] = g;
      targetBuf[base + 6] = b;
      targetBuf[base + 7] = a;
    }
  }
// ... existing code ...
    var explodeBtn = document.createElement('button');
    explodeBtn.type = 'button';
    explodeBtn.className = 'rja3d-p2-btn';
    explodeBtn.title = 'ขยายแยกทั้ง 8 อวัยวะแบบ 3D Exploded View';
    explodeBtn.setAttribute('aria-label', 'ขยายแยกทั้ง 8 อวัยวะแบบ 3D Exploded View');
    explodeBtn.setAttribute('aria-pressed', 'false');
    explodeBtn.textContent = '💥 แยก 8';

    // Phase 2 Frosted Glass Clinical Dock: Explode + MRI Slicer + Cold Chain 4°C/37°C + Transplant View
    var phase2Dock = document.createElement('div');
    phase2Dock.className = 'rja3d-phase2-dock';
    phase2Dock.setAttribute('aria-label', 'เครื่องมือคลินิก 3 มิติ / Phase 2 Clinical Controls');

    var sliceBtn = document.createElement('button');
    sliceBtn.type = 'button';
    sliceBtn.className = 'rja3d-p2-btn';
    sliceBtn.setAttribute('aria-pressed', 'false');
    sliceBtn.textContent = '🔪 ผ่า MRI';

    var thermalBtn = document.createElement('button');
    thermalBtn.type = 'button';
    thermalBtn.className = 'rja3d-p2-btn';
    thermalBtn.setAttribute('aria-pressed', 'false');
    thermalBtn.textContent = '❄️ 4°C';

    var txBtn = document.createElement('button');
    txBtn.type = 'button';
    txBtn.className = 'rja3d-p2-btn';
    txBtn.setAttribute('aria-pressed', 'false');
    txBtn.textContent = '🏥 ปลูกถ่าย';

    phase2Dock.appendChild(explodeBtn);
    phase2Dock.appendChild(sliceBtn);
    phase2Dock.appendChild(thermalBtn);
    phase2Dock.appendChild(txBtn);

    // Interactive Cross-Section Slicer Slider Pill (appears when MRI Slicer is active)
    var slicePanel = document.createElement('div');
    slicePanel.className = 'rja3d-slice-panel';
    slicePanel.setAttribute('aria-label', 'แถบเลื่อนระนาบผ่าตัดขวาง MRI');

    var sliceAxisBtn = document.createElement('button');
    sliceAxisBtn.type = 'button';
    sliceAxisBtn.className = 'rja3d-slice-axis-btn';
    sliceAxisBtn.textContent = 'Axial';

    var sliceRange = document.createElement('input');
    sliceRange.type = 'range';
    sliceRange.className = 'rja3d-slice-range';
    sliceRange.min = '-110';
    sliceRange.max = '165';
    sliceRange.value = '38';
    sliceRange.setAttribute('aria-label', 'เลื่อนตำแหน่งระนาบตัดขวาง');

    var sliceValLabel = document.createElement('span');
    sliceValLabel.textContent = '+0.38';

    slicePanel.appendChild(sliceAxisBtn);
    slicePanel.appendChild(sliceRange);
    slicePanel.appendChild(sliceValLabel);

    // Bilingual TH / EN Glass Switcher + Flanking 2-Column Frosted Glass Organ Buttons
// ... existing code ...
    wrapEl.appendChild(hudBottom);
    wrapEl.appendChild(slicePanel);
    wrapEl.appendChild(phase2Dock);
    wrapEl.appendChild(resetBtn);
    hostEl.appendChild(wrapEl);

    var photonInstanceData = new Float32Array(PHOTON_COUNT * 8);
    var initExplode = clamp(Number(options.initialExplode) || 0.0, 0.0, 1.0);
    var initZoom = clamp(Number(options.initialZoom) || 1.0, 0.42, 1.45);
    var initSliceMode = (options.initialSliceMode === 'axial' || options.initialSliceMode === 'coronal') ? options.initialSliceMode : 'off';
    var initThermalMode = options.initialThermalMode === 'cold' ? 'cold' : 'living';
    var initTxView = Boolean(options.initialTransplantView);

    var state = {
      lang: initialLang,
      selectedOrganId: initialOrgan ? initialOrgan.id : null,
      isSoloMode: false,
      targetExplode: initExplode,
      explodeBlend: initExplode,
      explodeVel: 0.0,
      sliceMode: initSliceMode,
      slicePosY: 0.38,
      slicePosZ: 0.06,
      thermalMode: initThermalMode,
      coldBlend: initThermalMode === 'cold' ? 1.0 : 0.0,
      reperfActive: 0.0,
      reperfProgress: 1.0,
      reperfY: 2.0,
      physioTime: 0.0,
      transplantView: initTxView,
      transplantBlend: initTxView ? 1.0 : 0.0,
      zoomFactor: initZoom,
      scanEnabled: options.scanEnabled !== undefined ? Boolean(options.scanEnabled) : true,
// ... existing code ...
    function syncExplodeBtnUi() {
      var active = state.targetExplode > 0.1;
      var isEn = state.lang === 'en';
      explodeBtn.classList.toggle('rja3d-is-exploded', active);
      explodeBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      explodeBtn.textContent = isEn
        ? (active ? '💥 Assemble' : '💥 Explode 8')
        : (active ? '💥 รวมกลับ' : '💥 แยก 8');
      explodeBtn.title = isEn
        ? 'Toggle 3D Exploded View of all 8 organs'
        : 'ขยายแยกทั้ง 8 อวัยวะแบบ 3D Exploded View';
      resetBtn.title = isEn
        ? 'Reset camera & zoom'
        : 'รีเซ็ตกลับมุมหน้าตรงและซูมปกติ';
    }

    function syncPhase2ControlsUi() {
      var isEn = state.lang === 'en';
      var isSlicing = state.sliceMode !== 'off';
      sliceBtn.classList.toggle('rja3d-p2-teal', isSlicing);
      sliceBtn.setAttribute('aria-pressed', isSlicing ? 'true' : 'false');
      sliceBtn.textContent = isSlicing
        ? (state.sliceMode === 'coronal' ? (isEn ? '🔪 Coronal' : '🔪 ผ่าตั้ง') : (isEn ? '🔪 Axial' : '🔪 ผ่าขวาง'))
        : (isEn ? '🔪 MRI Slice' : '🔪 ผ่า MRI');
      sliceBtn.title = isEn
        ? 'Toggle Interactive MRI Cross-Section Slicer (Axial / Coronal)'
        : 'เปิดระนาบผ่าตัดขวาง MRI (แนวขวาง / แนวตั้ง) ดูโครงสร้างภายใน';

      slicePanel.classList.toggle('rja3d-slice-open', isSlicing);
      if (state.sliceMode === 'coronal') {
        sliceAxisBtn.textContent = isEn ? 'Coronal Z' : 'แนวตั้ง Z';
        sliceRange.min = '-28';
        sliceRange.max = '30';
        sliceRange.value = String(Math.round(state.slicePosZ * 100));
        sliceValLabel.textContent = (state.slicePosZ >= 0 ? '+' : '') + state.slicePosZ.toFixed(2);
      } else {
        sliceAxisBtn.textContent = isEn ? 'Axial Y' : 'แนวขวาง Y';
        sliceRange.min = '-110';
        sliceRange.max = '165';
        sliceRange.value = String(Math.round(state.slicePosY * 100));
        sliceValLabel.textContent = (state.slicePosY >= 0 ? '+' : '') + state.slicePosY.toFixed(2);
      }

      var isCold = state.thermalMode === 'cold';
      thermalBtn.classList.toggle('rja3d-p2-ice', isCold);
      thermalBtn.classList.toggle('rja3d-p2-rose', !isCold && state.reperfActive > 0.05);
      thermalBtn.setAttribute('aria-pressed', isCold ? 'true' : 'false');
      thermalBtn.textContent = isCold
        ? (isEn ? '🔥 Reperfuse 37°C' : '🔥 คืนชีพ 37°C')
        : (isEn ? '❄️ Cold 4°C' : '❄️ แช่ 4°C');
      thermalBtn.title = isEn
        ? 'Simulate Cold Chain (2–4°C) vs Reperfusion (37°C) living wave'
        : 'จำลองสภาวะ Cold Chain (4°C) และคลื่นเลือดอุ่นคืนชีพ Reperfusion (37°C)';

      txBtn.classList.toggle('rja3d-p2-teal', state.transplantView);
      txBtn.setAttribute('aria-pressed', state.transplantView ? 'true' : 'false');
      txBtn.textContent = isEn
        ? (state.transplantView ? '🏥 Tx View: ON' : '🏥 Tx View')
        : (state.transplantView ? '🏥 ปลูกถ่าย: เปิด' : '🏥 ปลูกถ่าย');
      txBtn.title = isEn
        ? 'Highlight Split-Liver Couinaud Plane & Heterotopic Right Iliac Kidney Graft'
        : 'แสดงแนวแบ่งกลีบตับ Split-Liver และตำแหน่งวางไตปลูกถ่ายที่แอ่งเชิงกรานขวา';
    }
// ... existing code ...
      });
      syncExplodeBtnUi();
      syncPhase2ControlsUi();
    }
    syncOrganOverlayUi();
// ... existing code ...
      state.scanBlend += ((state.scanEnabled ? 1.0 : 0.0) - state.scanBlend) * (1 - Math.exp(-dt * 6.0));
      state.scanY = 0.16 + Math.sin(timeSec * 0.78) * 1.54;

      // Phase 2: Cold Chain (4°C) <-> Reperfusion (37°C) Thermal & Physiological Speed Physics
      if (state.thermalMode === 'cold') {
        state.coldBlend += (1.0 - state.coldBlend) * (1 - Math.exp(-dt * 3.8));
        state.reperfActive = Math.max(0.0, state.reperfActive - dt * 2.5);
      } else {
        if (state.reperfProgress < 1.0) {
          state.reperfProgress = Math.min(1.0, state.reperfProgress + dt * 0.30);
          state.reperfY = -1.25 + state.reperfProgress * 3.15;
          state.reperfActive = Math.sin(state.reperfProgress * Math.PI);
          state.coldBlend = Math.max(0.0, 1.0 - state.reperfProgress * 1.05);
          if (state.reperfProgress >= 1.0) {
            state.coldBlend = 0.0;
            state.reperfActive = 0.0;
            syncPhase2ControlsUi();
          }
        } else {
          state.coldBlend += (0.0 - state.coldBlend) * (1 - Math.exp(-dt * 4.5));
          state.reperfActive = 0.0;
        }
      }

      var physioSpeed = lerp(1.0, 0.07, state.coldBlend);
      state.physioTime += dt * physioSpeed;

      // Phase 2: Transplant View blend (Split-Liver Couinaud Plane & Right Iliac Kidney Graft)
      state.transplantBlend += ((state.transplantView ? 1.0 : 0.0) - state.transplantBlend) * (1 - Math.exp(-dt * 6.5));

      var hasSel = Boolean(state.selectedOrganId);
      for (var i = 0; i < EIGHT_ORGANS.length; i++) {
        var o = EIGHT_ORGANS[i];
        var isSel = o.id === state.selectedOrganId;
        var targetA = 0.96;
        if (!hasSel) targetA = o.id === 'tissues' ? 0.34 : 0.94;
        else if (isSel) targetA = 1.0;
        else targetA = state.isSoloMode ? 0.0 : 0.16;
        state.organAlpha[o.id] += (targetA - state.organAlpha[o.id]) * (1 - Math.exp(-dt * 8.5));

        var idleLiving = (!hasSel && (o.id === 'heart' || o.id === 'lungs')) ? 0.38 : 0.0;
        var targetAnim = isSel ? 1.0 : idleLiving;
        state.organAnimBlend[o.id] += (targetAnim - state.organAnimBlend[o.id]) * (1 - Math.exp(-dt * 6.5));

        var targetS = isSel ? 1.06 : 1.0;
        state.organScale[o.id] += (targetS - state.organScale[o.id]) * (1 - Math.exp(-dt * 9.0));
      }

      var selOrganObj = resolveOrgan(state.selectedOrganId);
      var photonOff = selOrganObj ? getOrganExplodeOffset(selOrganObj) : null;
      fillBioPhotons(
        photonInstanceData,
        timeSec,
        state.selectedOrganId,
        state.isDark,
        state.photonsEnabled,
        photonOff,
        {
          coldBlend: state.coldBlend,
          reperfActive: state.reperfActive,
          transplantBlend: state.transplantBlend
        }
      );
    }

    function buildRenderItems(timeSec, cam) {
      var opaque = [];
      var transparent = [];
      var dark = state.isDark;
      var physT = state.physioTime;
// ... existing code ...
        var animBlend = state.organAnimBlend[o.id] || 0.0;
        var ph = computeOrganPhysioPhases(o.id, physT);
        var pulse = isSel ? (0.35 + 0.45 * ph[0]) : 0.0;
// ... existing code ...
        if (alpha >= 0.92 && o.id !== 'pancreas') opaque.push(item);
        else transparent.push(item);
      }

      // 3B. [Phase 2] Heterotopic Transplant Kidney Graft in Right Iliac Fossa
      if (state.transplantBlend > 0.015) {
        var txFocus = (!state.selectedOrganId || state.selectedOrganId === 'kidneys');
        var txAlpha = state.transplantBlend * (txFocus ? 0.98 : (state.isSoloMode ? 0.0 : 0.28));
        if (txAlpha > 0.015) {
          var txPh = computeOrganPhysioPhases('kidneys', physT);
          var txPos = [-0.178, -0.68, 0.080];
          var dTx = v3Sub(txPos, cam.eye);
          var txItem = {
            key: 'transplantKidney',
            model: mat4Identity(),
            baseColor: [0.16, 0.68, 0.62, txAlpha],
            rimColor: [0.46, 0.98, 0.88, 1.9],
            params: [txAlpha < 0.65 ? 0.55 : 0.0, 0.42 + 0.35 * txPh[0], 1.18, txFocus ? 1.0 : 0.35],
            animMeta: [4.0, 0.95, txPh[0], txPh[1]],
            fxMeta: [0.95, 0.0, 0.0, 0.92],
            distSq: v3Dot(dTx, dTx)
          };
          if (txAlpha >= 0.92) opaque.push(txItem);
          else transparent.push(txItem);
        }
      }

      // 4. Translucent Holographic Human Glass Sculpture (fades softly as Exploded View opens)
// ... existing code ...
      // 5. Volumetric Diagnostic MRI Scanner Halo Ring (Locks to active Slicer Plane when slicing)
      if (state.sliceMode !== 'off') {
        var sliceModel = state.sliceMode === 'coronal'
          ? mat4CoronalRing(0.12, state.slicePosZ)
          : mat4Translate(0, state.slicePosY, 0);
        transparent.push({
          key: 'scanRing',
          model: sliceModel,
          baseColor: dark ? [0.36, 0.98, 0.90, 0.72] : [0.10, 0.66, 0.60, 0.64],
          rimColor: [0.76, 1.0, 0.96, 1.1],
          params: [0.0, 0.85, 0.6, 1.0],
          animMeta: [0.0, 0.0, 0.0, 0.0],
          fxMeta: [0.0, 0.0, 1.0, 0.0],
          distSq: -2
        });
      } else if (state.scanBlend > 0.01) {
        transparent.push({
          key: 'scanRing',
          model: mat4Translate(0, state.scanY, 0),
          baseColor: dark ? [0.36, 0.96, 0.88, 0.55 * state.scanBlend] : [0.14, 0.62, 0.58, 0.48 * state.scanBlend],
          rimColor: [0.68, 1.0, 0.96, 1.2],
          params: [0.0, 0.65, 0.5, 1.0],
          animMeta: [0.0, 0.0, 0.0, 0.0],
          fxMeta: [0.0, 0.0, 1.0, 0.0],
          distSq: -2
        });
      }

      transparent.sort(function (a, b) { return b.distSq - a.distSq; });
// ... existing code ...
    function onExplodeClick(e) {
      e.stopPropagation();
      controller.toggleExplode();
    }

    function onSliceBtnClick(e) {
      e.stopPropagation();
      var nextMode = state.sliceMode === 'off' ? 'axial' : (state.sliceMode === 'axial' ? 'coronal' : 'off');
      controller.setSliceMode(nextMode);
    }

    function onSliceAxisClick(e) {
      e.stopPropagation();
      controller.setSliceMode(state.sliceMode === 'coronal' ? 'axial' : 'coronal');
    }

    function onSliceRangeInput(e) {
      e.stopPropagation();
      controller.setSlicePos((parseFloat(sliceRange.value) || 0) / 100.0);
    }

    function onThermalBtnClick(e) {
      e.stopPropagation();
      if (state.thermalMode === 'cold') {
        controller.triggerReperfusion();
      } else {
        controller.setThermalMode('cold');
      }
    }

    function onTxBtnClick(e) {
      e.stopPropagation();
      controller.toggleTransplantView();
    }

    function onStopPropDown(e) {
      e.stopPropagation();
    }

    function onLangBarDown(e) {
// ... existing code ...
    canvasHost.addEventListener('wheel', onWheelZoom, { passive: false });
    resetBtn.addEventListener('click', onResetClick);
    explodeBtn.addEventListener('click', onExplodeClick);
    sliceBtn.addEventListener('click', onSliceBtnClick);
    sliceAxisBtn.addEventListener('click', onSliceAxisClick);
    sliceRange.addEventListener('input', onSliceRangeInput);
    thermalBtn.addEventListener('click', onThermalBtnClick);
    txBtn.addEventListener('click', onTxBtnClick);
    phase2Dock.addEventListener('pointerdown', onStopPropDown);
    slicePanel.addEventListener('pointerdown', onStopPropDown);
    langBar.addEventListener('pointerdown', onLangBarDown);
// ... existing code ...
      var opaquePipeline = await device.createRenderPipelineAsync({
        layout: pipeLayout,
        vertex: { module: anatomyMod, entryPoint: 'vs_main', buffers: vertexLayout },
        fragment: { module: anatomyMod, entryPoint: 'fs_main', targets: [{ format: format }] },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' }
      });
// ... existing code ...
      var valErr = await device.popErrorScope();
      if (valErr || state.destroyed) return false;

      var sceneUniformBuf = device.createBuffer({ size: 192, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      var sceneBindGroup = device.createBindGroup({ layout: sceneBgl, entries: [{ binding: 0, resource: { buffer: sceneUniformBuf } }] });
// ... existing code ...
      var sceneArr = new Float32Array(48);
      var lastTs = performance.now();
// ... existing code ...
        sceneArr[36] = cam.fwd[0]; sceneArr[37] = cam.fwd[1]; sceneArr[38] = cam.fwd[2]; sceneArr[39] = 0.0;
        var isSlicing = state.sliceMode !== 'off';
        var isCoronal = state.sliceMode === 'coronal';
        sceneArr[40] = isSlicing ? 1.0 : 0.0;
        sceneArr[41] = isCoronal ? 1.0 : 0.0;
        sceneArr[42] = isCoronal ? state.slicePosZ : state.slicePosY;
        sceneArr[43] = state.transplantBlend;
        sceneArr[44] = state.coldBlend;
        sceneArr[45] = state.reperfY;
        sceneArr[46] = state.reperfActive;
        sceneArr[47] = state.physioTime;
        device.queue.writeBuffer(sceneUniformBuf, 0, sceneArr);
// ... existing code ...
      var envLocs = {
        uCamPosTime: gl.getUniformLocation(envProg, 'uCamPosTime'),
        uLightDirMode: gl.getUniformLocation(envProg, 'uLightDirMode'),
        uScanParams: gl.getUniformLocation(envProg, 'uScanParams'),
        uCamRight: gl.getUniformLocation(envProg, 'uCamRight'),
        uCamUp: gl.getUniformLocation(envProg, 'uCamUp'),
        uCamFwd: gl.getUniformLocation(envProg, 'uCamFwd'),
        uThermalParams: gl.getUniformLocation(envProg, 'uThermalParams')
      };
      var envVao = gl.createVertexArray();

      var locs = {
        uViewProj: gl.getUniformLocation(prog, 'uViewProj'),
        uModel: gl.getUniformLocation(prog, 'uModel'),
        uCamPosTime: gl.getUniformLocation(prog, 'uCamPosTime'),
        uLightDirMode: gl.getUniformLocation(prog, 'uLightDirMode'),
        uScanParams: gl.getUniformLocation(prog, 'uScanParams'),
        uBaseColor: gl.getUniformLocation(prog, 'uBaseColor'),
        uRimColor: gl.getUniformLocation(prog, 'uRimColor'),
        uParams: gl.getUniformLocation(prog, 'uParams'),
        uAnimMeta: gl.getUniformLocation(prog, 'uAnimMeta'),
        uFxMeta: gl.getUniformLocation(prog, 'uFxMeta'),
        uClipParams: gl.getUniformLocation(prog, 'uClipParams'),
        uThermalParams: gl.getUniformLocation(prog, 'uThermalParams')
      };
// ... existing code ...
          gl.uniform4f(envLocs.uCamRight, cam.right[0], cam.right[1], cam.right[2], TAN_HALF_Y);
          gl.uniform4f(envLocs.uCamUp, cam.up[0], cam.up[1], cam.up[2], 0.0);
          gl.uniform4f(envLocs.uCamFwd, cam.fwd[0], cam.fwd[1], cam.fwd[2], 0.0);
          gl.uniform4f(envLocs.uThermalParams, state.coldBlend, state.reperfY, state.reperfActive, state.physioTime);
          gl.bindVertexArray(envVao);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }

        // Pass 1: Opaque Museum Plinth & Multi-Part Organs (Double-sided when MRI Slicer is open)
        var isSlicingGL = state.sliceMode !== 'off';
        var isCoronalGL = state.sliceMode === 'coronal';
        gl.depthFunc(gl.LESS);
        if (isSlicingGL) {
          gl.disable(gl.CULL_FACE);
        } else {
          gl.enable(gl.CULL_FACE);
          gl.cullFace(gl.BACK);
        }
        gl.frontFace(gl.CCW);
        gl.depthMask(true);

        gl.useProgram(prog);
        gl.uniformMatrix4fv(locs.uViewProj, false, vp);
        gl.uniform4f(locs.uCamPosTime, cam.eye[0], cam.eye[1], cam.eye[2], t);
        gl.uniform4f(locs.uLightDirMode, 0.55, 0.88, 0.65, state.isDark ? 1.0 : 0.0);
        gl.uniform4f(locs.uScanParams, state.scanY, state.scanBlend, 0.0, 0.0);
        gl.uniform4f(
          locs.uClipParams,
          isSlicingGL ? 1.0 : 0.0,
          isCoronalGL ? 1.0 : 0.0,
          isCoronalGL ? state.slicePosZ : state.slicePosY,
          state.transplantBlend
        );
        gl.uniform4f(locs.uThermalParams, state.coldBlend, state.reperfY, state.reperfActive, state.physioTime);

        var list = buildRenderItems(t, cam);

        gl.disable(gl.BLEND);
        gl.depthMask(true);
        list.opaque.forEach(function (it) {
          var gm = glMeshes[it.key];
          gl.uniformMatrix4fv(locs.uModel, false, it.model);
          gl.uniform4fv(locs.uBaseColor, it.baseColor);
          gl.uniform4fv(locs.uRimColor, it.rimColor);
          gl.uniform4fv(locs.uParams, it.params);
          gl.uniform4fv(locs.uAnimMeta, it.animMeta);
          gl.uniform4fv(locs.uFxMeta, it.fxMeta);
          gl.bindVertexArray(gm.vao);
          gl.drawElements(gl.TRIANGLES, gm.indexCount, gl.UNSIGNED_INT, 0);
        });

        // Pass 2: Translucent Premultiplied Holographic Glass, Vascular Tree, Pedestal & MRI Scan Ring
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.enable(gl.BLEND);
// ... existing code ...
      getExplode: function () {
        return state.targetExplode;
      },

      setSliceMode: function (mode) {
        var next = (mode === 'axial' || mode === 'coronal') ? mode : 'off';
        state.sliceMode = next;
        syncPhase2ControlsUi();
        return state.sliceMode;
      },

      setSlicePos: function (val) {
        var n = Number(val);
        if (!isFinite(n)) return;
        if (state.sliceMode === 'coronal') {
          state.slicePosZ = clamp(n, -0.28, 0.30);
        } else {
          state.slicePosY = clamp(n, -1.10, 1.65);
        }
        syncPhase2ControlsUi();
      },

      getSliceState: function () {
        return {
          mode: state.sliceMode,
          posY: state.slicePosY,
          posZ: state.slicePosZ
        };
      },

      setThermalMode: function (mode) {
        if (mode === 'cold') {
          state.thermalMode = 'cold';
          state.reperfProgress = 1.0;
          state.reperfActive = 0.0;
        } else {
          if (state.thermalMode === 'cold' || state.coldBlend > 0.25) {
            state.thermalMode = 'living';
            state.reperfProgress = 0.0;
            state.reperfY = -1.25;
            state.reperfActive = 0.1;
          } else {
            state.thermalMode = 'living';
          }
        }
        syncPhase2ControlsUi();
        return state.thermalMode;
      },

      triggerReperfusion: function () {
        state.thermalMode = 'living';
        state.coldBlend = Math.max(state.coldBlend, 0.92);
        state.reperfProgress = 0.0;
        state.reperfY = -1.25;
        state.reperfActive = 0.15;
        syncPhase2ControlsUi();
        return true;
      },

      getThermalMode: function () {
        return state.thermalMode;
      },

      setTransplantView: function (bool) {
        state.transplantView = Boolean(bool);
        syncPhase2ControlsUi();
        return state.transplantView;
      },

      toggleTransplantView: function () {
        return controller.setTransplantView(!state.transplantView);
      },

      getTransplantView: function () {
        return state.transplantView;
      },

      setZoom: function (factor) {
// ... existing code ...
        canvasHost.removeEventListener('wheel', onWheelZoom);
        resetBtn.removeEventListener('click', onResetClick);
        explodeBtn.removeEventListener('click', onExplodeClick);
        sliceBtn.removeEventListener('click', onSliceBtnClick);
        sliceAxisBtn.removeEventListener('click', onSliceAxisClick);
        sliceRange.removeEventListener('input', onSliceRangeInput);
        thermalBtn.removeEventListener('click', onThermalBtnClick);
        txBtn.removeEventListener('click', onTxBtnClick);
        phase2Dock.removeEventListener('pointerdown', onStopPropDown);
        slicePanel.removeEventListener('pointerdown', onStopPropDown);
        langBar.removeEventListener('pointerdown', onLangBarDown);
// ... existing code ...
      if (!started && !state.destroyed) {
        hudBottom.style.display = 'none';
        resetBtn.style.display = 'none';
        phase2Dock.style.display = 'none';
        slicePanel.style.display = 'none';
        langBar.style.display = 'none';
        leftColEl.style.display = 'none';
        rightColEl.style.display = 'none';
// ... existing code ...
  global.RJCLOUD_ANATOMY_3D = {
    version: '5.2.0-phase2-clinical-slicer-transplant',
    mount: mount,
    getOrgansData: cloneOrgansData,
    evalTelemetryWave: evalTelemetryWave
  };
})(typeof window !== 'undefined' ? window : globalThis);
