/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/engine/renderer.js (Module 4 of 10 — 100% Complete Full Core)
 * Build   : BUILD 20:61 (?v=20261231-1500 — Production SOTA 2026–2027 Core:
 *           Native 60–240Hz Frame Pacing, True Extended HDR (rgba16float +
 *           Display-P3 Headroom), Adaptive Thermal Dynamic Resolution Scaler
 *           (DRS) & Live TSL HDR Post-Processing Activation on ULTRA Switch!)
 * Features: 1. 100% Standalone Full File — Zero external webgpuPerfCore.js dependency
 *           2. Adapter feature/limit inspection + Extended HDR/P3 probe + WebGL2 fallback
 *           3. Built-in Zero-GC FramePacingTracker (Avg/p95/p99 + Native Hz) &
 *              Hysteresis Thermal Dynamic Resolution Scaler (prevents mobile dimming)
 *           4. Async pipeline pre-compilation hooks (precompileSceneAsync &
 *              precompileObjectAsync) with ECO optional-light awareness
 *           5. Hard Sci-Fi Selective HDR Bloom (Extended Headroom on OLED/Mini-LED),
 *              Single Hard Space Sun (3.55), Pitch-Black Shadows & Cold Grade
 * ============================================================================
 */
// ... existing code ...
    this.frameStartMs = 0;
    this.lastSummaryMs = 0;
    this.pendingDispatches = 0;
    this.minObservedMs = 16.67;

    // Reusable pre-allocated stats struct (mutated in-place — zero GC)
    this.stats = {
      avgMs: 16.6,
      p95Ms: 16.6,
      p99Ms: 16.6,
      fps: 60,
      refreshHz: 60,
      drsScale: 1.0,
      thermalState: 'COOL',
      drawCalls: 0,
      triangles: 0,
      dispatches: 0,
      cpuEncodeMs: 0,
      jankSpikes: 0,
      gpuComputeMs: -1,
      gpuMainMs: -1,
      gpuPostMs: -1,
      timestampSupported: false
    };
  }

  beginCpuEncode() {
    this.frameStartMs = performance.now();
  }

  endFrame(frameDeltaMs, drawCalls = 0, triangles = 0, nowMs = performance.now()) {
    const cpuEncodeMs = this.frameStartMs > 0 ? Math.max(0, nowMs - this.frameStartMs) : 0;
    const clampedMs = Math.max(
      0.5,
      Math.min(500, Number.isFinite(frameDeltaMs) ? frameDeltaMs : 16.6)
    );

    this.samples[this.head] = clampedMs;
    this.head = (this.head + 1) % this.windowSize;
    if (this.filled < this.windowSize) this.filled += 1;

    if (clampedMs >= 3.2 && clampedMs < this.minObservedMs) {
      this.minObservedMs = clampedMs;
    }

    if (clampedMs > 34.0) this.stats.jankSpikes += 1;
    this.stats.drawCalls = drawCalls;
    this.stats.triangles = triangles;
    this.stats.dispatches = this.pendingDispatches;
    this.stats.cpuEncodeMs = cpuEncodeMs;
    this.pendingDispatches = 0;

    if (this.filled >= 10 && nowMs - this.lastSummaryMs >= 500) {
      this.lastSummaryMs = nowMs;
      let sum = 0.0;
      const n = this.filled;
      for (let i = 0; i < n; i++) {
        const v = this.samples[i];
        sum += v;
        this.sortScratch[i] = v;
      }
      const sub = this.sortScratch.subarray(0, n);
      sub.sort();
      const avg = sum / n;
      const p10Ms = sub[Math.min(n - 1, Math.floor(n * 0.10))];
      const rawHz = 1000.0 / Math.max(3.8, Math.min(20.0, p10Ms));
      // Snap detected display refresh rate cleanly to standard hardware tiers (60–240Hz)
      const snappedHz =
        rawHz >= 215 ? 240 : rawHz >= 152 ? 165 : rawHz >= 132 ? 144 : rawHz >= 105 ? 120 : rawHz >= 82 ? 90 : 60;

      this.stats.avgMs = avg;
      this.stats.fps = Math.min(240, Math.max(1, Math.round(1000.0 / Math.max(1.0, avg))));
      this.stats.refreshHz = snappedHz;
      this.stats.p95Ms = sub[Math.min(n - 1, Math.floor(n * 0.95))];
      this.stats.p99Ms = sub[Math.min(n - 1, Math.floor(n * 0.99))];
    }
  }

  getStatsRef() {
    return this.stats;
  }
}
// ... existing code ...
  // Probe WebGPU adapter features & limits strictly before initializing renderer
  let adapterMaxTexDim = 8192;
  let adapterSupportsF16 = false;
  if (
    typeof navigator !== 'undefined' &&
    navigator.gpu &&
    typeof navigator.gpu.requestAdapter === 'function'
  ) {
    try {
      const probedAdapter = await navigator.gpu.requestAdapter({
        powerPreference: 'high-performance'
      });
      if (probedAdapter) {
        if (probedAdapter.limits && probedAdapter.limits.maxTextureDimension2D) {
          adapterMaxTexDim = probedAdapter.limits.maxTextureDimension2D;
        }
        if (probedAdapter.features) {
          adapterSupportsF16 = probedAdapter.features.has('shader-f16');
        }
      }
    } catch (_) {}
  }

  // Probe True Extended HDR (OLED / Mini-LED) & Display-P3 Wide Color Gamut Support
  const displaySupportsHdr = Boolean(
    typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(dynamic-range: high)').matches
  );
  const displaySupportsP3 = Boolean(
    typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(color-gamut: p3)').matches
  );
// ... existing code ...
  gpuBackendLabel = isWebGPU ? 'WebGPU' : 'WebGL2';

  // Attempt True Extended HDR (rgba16float + display-p3 + extended toneMapping) on HDR WebGPU Displays
  let hdrActive = false;
  let wideGamutP3 = false;
  let colorSpaceLabel = 'sRGB SDR';
  if (isWebGPU && displaySupportsHdr && renderer.domElement) {
    try {
      const gpuDev = renderer.backend && renderer.backend.device;
      const webgpuCtx = renderer.domElement.getContext('webgpu');
      if (gpuDev && webgpuCtx && typeof webgpuCtx.configure === 'function') {
        const hdrCfg = {
          device: gpuDev,
          format: 'rgba16float',
          alphaMode: 'opaque',
          toneMapping: { mode: 'extended' }
        };
        if (displaySupportsP3) {
          hdrCfg.colorSpace = 'display-p3';
        }
        webgpuCtx.configure(hdrCfg);
        hdrActive = true;
        wideGamutP3 = displaySupportsP3;
        colorSpaceLabel = wideGamutP3 ? 'HDR16F • Display-P3' : 'HDR16F • Extended';
      }
    } catch (_) {
      // Safe automatic fallback to standard WebGPU swapchain (zero flicker or crash)
      hdrActive = false;
      wideGamutP3 = displaySupportsP3;
      colorSpaceLabel = displaySupportsP3 ? 'Display-P3 SDR' : 'sRGB SDR';
    }
  } else if (displaySupportsP3) {
    wideGamutP3 = true;
    colorSpaceLabel = 'Display-P3 SDR';
  }

  // Adaptive Thermal Dynamic Resolution Scaler (DRS) State — Zero per-frame allocation
  let drsScale = 1.0;
  let drsThermalState = 'COOL';
  let drsLastEvalMs = performance.now() + 2600; // 2.6s boot warmup before evaluating thermal pacing
  let drsHotStreak = 0;
  let drsCoolStreak = 0;

  renderer.setPixelRatio(effectiveDpr * drsScale);
  renderer.setSize(width, height);
// ... existing code ...
  // --------------------------------------------------------------------------
  // 5C. TSL Post-Processing Graph (PC Desktop Ultra • Hard Sci-Fi Selective HDR)
  //     Supports Extended HDR Headroom (>1.0 peak white on OLED/Mini-LED) and
  //     lazy live activation whenever user upgrades tier -> ULTRA mid-session!
  // --------------------------------------------------------------------------
  let postProcessing = null;
  let bloomPass = null;
  const uWarmGrade = uniform(1.0);
  const uGoldenGrade = uniform(0.0);
  const uAuroraGrade = uniform(0.0);
  const uDarkFactor = uniform(0.0);
  const uSpaceGrade = uniform(0.0);
  const uPostTime = uniform(0.0);
  const uAberration = uniform(0.0);
  const uMacroDof = uniform(0.0);
  const uSunGlare = uniform(0.0);
  const uHdrHeadroom = uniform(hdrActive ? 1.0 : 0.0);

  function ensurePostProcessingGraph() {
    if (postProcessing || isMobileDevice || !isWebGPU) return Boolean(postProcessing);
    try {
      postProcessing = new THREE.PostProcessing(renderer);
      const scenePass = pass(scene, camera);
      const sceneColor = scenePass.getTextureNode('output');

      bloomPass = bloom(
        sceneColor,
        activeSpec.bloomStrength,
        activeSpec.bloomRadius,
        activeSpec.bloomThreshold
      );

      const pUv = uv();
      const centeredUv = pUv.sub(vec2(0.5, 0.5)).mul(vec2(1.14, 1.0));
      const edgeDist = length(centeredUv);
      const edgeMask = smoothstep(0.28, 0.92, edgeDist);

      const dofOuterGlow = bloomPass.rgb.mul(edgeMask.mul(uMacroDof).mul(0.55));
      const combined = sceneColor.rgb.add(bloomPass.rgb).add(dofOuterGlow);
      const luma = dot(combined, vec3(0.2126, 0.7152, 0.0722));
      // Desaturate slightly in deep space (0.90) for Hard Sci-Fi Cold Realism (Interstellar / Ad Astra)
      const satTarget = mix(float(1.10), float(0.90), uSpaceGrade);
      const vibrant = mix(vec3(luma), combined, satTarget);

      const alpineTint = mix(
        vec3(0.97, 1.00, 1.04),
        vec3(1.03, 0.99, 0.96),
        uWarmGrade.mul(0.65)
      );
      const goldenCinemaTint = vec3(1.02, 1.00, 0.96);
      const dayGradedTint = mix(alpineTint, goldenCinemaTint, uGoldenGrade);
      // Cold steel-blue shadow tint strictly in orbital vacuum
      const coldSpaceTint = vec3(0.92, 0.97, 1.06);
      const actTint = mix(dayGradedTint, coldSpaceTint, uSpaceGrade);
      let graded = vibrant.mul(actTint);

      // Cinematic Shadow Crush Toe in orbital space AND subtle chiaroscuro toe in 1989 Golden Prologue
      const spaceShadowToe = smoothstep(0.0, 0.34, luma);
      const spaceContrastScale = mix(float(0.76), float(1.06), spaceShadowToe);
      const goldShadowToe = smoothstep(0.0, 0.28, luma);
      const goldContrastScale = mix(float(0.86), float(1.04), goldShadowToe);
      const shadowGradeScale = mix(
        mix(float(1.0), goldContrastScale, uGoldenGrade),
        spaceContrastScale,
        uSpaceGrade
      );
      graded = graded.mul(shadowGradeScale);

      // Subtle Chromatic Aberration fringe during shock/impact
      const fringePow = edgeMask.mul(uAberration).mul(0.95);
      const radialDirX = centeredUv.x;
      const chromaShift = vec3(
        radialDirX.mul(0.065),
        float(-0.010),
        radialDirX.negate().mul(0.065)
      )
        .mul(fringePow)
        .mul(float(0.35).add(clamp(luma, 0.0, 1.4)));
      graded = graded.add(chromaShift);

      // Kodak Vision3 500T Halation on HDR peaks
      const bloomLuma = dot(bloomPass.rgb, vec3(0.2126, 0.7152, 0.0722));
      const halationMask = smoothstep(0.18, 0.95, bloomLuma);
      const kodakHalation = vec3(0.22, 0.075, 0.020).mul(halationMask).mul(bloomLuma);
      graded = graded.add(kodakHalation);

      // Restrained Astrophysical Solar Ocular Radiance
      const glareSq = uSunGlare.mul(uSunGlare);
      const ocularVeil = vec3(0.11, 0.085, 0.045)
        .mul(glareSq)
        .mul(float(0.30).add(edgeMask.mul(0.70)));
      const thermalHighlight = vec3(0.18, 0.14, 0.08)
        .mul(glareSq)
        .mul(smoothstep(0.85, 1.85, luma));
      graded = graded.add(ocularVeil).add(thermalHighlight);

      // Adaptive SDR vs True Extended HDR Highlight Shoulder:
      // On HDR displays (uHdrHeadroom = 1.0), lasers & solar flares preserve luminance > 1.0!
      const safeCol = max(vec3(0.0), graded);
      const kneeStart = mix(float(0.86), float(1.38), uHdrHeadroom);
      const rollSlope = mix(float(0.42), float(0.18), uHdrHeadroom);
      const softRoll = safeCol.div(
        vec3(1.0).add(max(safeCol.sub(vec3(kneeStart)), vec3(0.0)).mul(rollSlope))
      );

      const vig = float(1.0).sub(smoothstep(0.56, 1.28, edgeDist));
      let finalRgb = softRoll.mul(mix(float(0.84), float(1.0), vig));

      // IMAX 70mm Fine Micro Film Grain
      const grainSeed = dot(
        pUv.add(vec2(fract(uPostTime.mul(0.73)), fract(uPostTime.mul(1.17)))),
        vec2(12.9898, 78.233)
      );
      const filmGrain = fract(sin(grainSeed).mul(43758.5453)).sub(0.5);
      const grainWeight = mix(float(0.018), float(0.011), clamp(luma, 0.0, 1.0));
      finalRgb = max(vec3(0.0), finalRgb.add(vec3(filmGrain.mul(grainWeight))));

      postProcessing.outputNode = vec4(finalRgb, float(1.0));
      return true;
    } catch (postErr) {
      console.warn('[renderer] TSL PostProcessing unavailable, using direct render:', postErr);
      postProcessing = null;
      bloomPass = null;
      return false;
    }
  }

  if (activeSpec.enableBloom) {
    ensurePostProcessingGraph();
  }

  // --------------------------------------------------------------------------
  // 5D. Dynamic 3-Tier Quality Profile Switcher ('ultra' <-> 'high' <-> 'eco')
  // --------------------------------------------------------------------------
  let shadowsSwitchOn = activeSpec.enableShadows;
  let bloomSwitchOn = activeSpec.enableBloom;

  function applyQualityProfile(tierOrUltra) {
    activeTier = normalizeTier(tierOrUltra);
    activeSpec = getTierSpec(activeTier);
    state.qualityTier = activeTier;
    state.ultra = activeTier === 'ultra';
    shadowsSwitchOn = activeSpec.enableShadows;
    bloomSwitchOn = activeSpec.enableBloom;
    syncHtmlQualityAttr(activeTier);

    // Reset thermal DRS smoothly to 1.0 whenever user or tier switches profile
    drsScale = 1.0;
    drsHotStreak = 0;
    drsCoolStreak = 0;
    drsThermalState = 'COOL';
    drsLastEvalMs = performance.now() + 1800;

    if (activeSpec.enableBloom && !postProcessing) {
      ensurePostProcessingGraph();
    }

    const w = hostEl.clientWidth || window.innerWidth || 1024;
    const h = hostEl.clientHeight || window.innerHeight || 768;
    effectiveDpr = computeAdaptiveDpr(w, h, activeTier);

    renderer.setPixelRatio(effectiveDpr * drsScale);
    renderer.setSize(w, h);
// ... existing code ...
    const nowPerf = performance.now();
    const frameDeltaMs = lastRenderPerfMs > 0 ? nowPerf - lastRenderPerfMs : 16.6;
    if (lastRenderPerfMs > 0) {
      // 1) Adaptive Thermal & Dynamic Resolution Scaler (DRS):
      //    Gently trims resolution scale before thermal throttling or mobile screen dimming hits!
      if (nowPerf - drsLastEvalMs >= 1200) {
        drsLastEvalMs = nowPerf;
        const pStats = perfTracker.getStatsRef();
        const hzCap = Math.min(120, Math.max(60, pStats.refreshHz || 60));
        const idealMs = 1000.0 / hzCap;
        const hotThreshold = isMobileDevice ? idealMs * 1.18 : idealMs * 1.24;
        const coolThreshold = idealMs * 0.78;
        const minDrs = activeTier === 'eco' ? 0.72 : isMobileDevice ? 0.76 : 0.80;

        if (pStats.p95Ms > hotThreshold && pStats.p95Ms < 400) {
          drsHotStreak += 1;
          drsCoolStreak = 0;
          if (drsHotStreak >= 2 && drsScale > minDrs + 0.005) {
            drsHotStreak = 0;
            drsScale = Math.max(minDrs, Math.round((drsScale - 0.06) * 100) / 100);
            drsThermalState = drsScale <= minDrs + 0.01 ? 'ECO_GUARD' : 'ADAPTIVE';
            renderer.setPixelRatio(Math.max(0.50, effectiveDpr * drsScale));
          }
        } else if (pStats.p95Ms < coolThreshold) {
          drsCoolStreak += 1;
          drsHotStreak = 0;
          if (drsCoolStreak >= 3 && drsScale < 0.995) {
            drsCoolStreak = 0;
            drsScale = Math.min(1.0, Math.round((drsScale + 0.06) * 100) / 100);
            drsThermalState = drsScale >= 0.995 ? 'COOL' : 'ADAPTIVE';
            renderer.setPixelRatio(Math.max(0.50, effectiveDpr * drsScale));
          }
        } else {
          drsHotStreak = 0;
          drsCoolStreak = 0;
        }
        pStats.drsScale = drsScale;
        pStats.thermalState = drsThermalState;
      }

      // 2) Time-based auto-downgrade (~1.4s sustained severe lag below ~26 FPS drops tier cleanly)
      const lagLimitMs = isSmartphoneDevice ? 32.0 : 38.0;
      if (frameDeltaMs > lagLimitMs && frameDeltaMs < 1500) {
        slowAccumMs += frameDeltaMs;
        if (slowAccumMs >= 1400 && !state.userOverrodeQuality && activeTier !== 'eco') {
          slowAccumMs = 0;
          const nextTier = activeTier === 'ultra' ? 'high' : 'eco';
          if (nextTier !== 'ultra') {
            bloomSwitchOn = false;
          }
          applyQualityProfile(nextTier);
        }
      } else if (frameDeltaMs < 25) {
        slowAccumMs = Math.max(0, slowAccumMs - frameDeltaMs * 1.5);
      }
    }
    lastRenderPerfMs = nowPerf;
// ... existing code ...
  // --------------------------------------------------------------------------
  // 5G. Zero-Churn ResizeObserver & Clean Resource Teardown
  // --------------------------------------------------------------------------
  const applyViewportSize = (w, h, nextDpr) => {
    effectiveDpr = nextDpr;
    camera.aspect = w / Math.max(1, h);
    if (state.phase === 'studio_idle' || state.phase === 'pearl_gate') {
      camera.fov = getResponsiveFov(40, hostEl);
    }
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.max(0.50, effectiveDpr * drsScale));
    renderer.setSize(w, h);
  };
// ... existing code ...
    getDeviceCapabilities: () => ({
      isWebGPU,
      maxTextureDimension2D: adapterMaxTexDim,
      timestampQuery: gpuProfiler.supported,
      shaderF16: adapterSupportsF16,
      effectiveDpr: effectiveDpr * drsScale,
      baseDpr: effectiveDpr,
      drsScale,
      hdrActive,
      wideGamutP3,
      colorSpaceLabel,
      refreshHz: perfTracker.getStatsRef().refreshHz
    }),
    getPerfStats: () => perfTracker.getStatsRef(),
// ... existing code ...
