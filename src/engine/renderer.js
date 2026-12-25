/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/engine/renderer.js (Module 4 of 10 — WebGPU Ultra Core & TSL Post-FX)
 * Purpose : Initializes Three.js WebGPURenderer (with automatic WebGL2 backend
 *           resilience), 2048px PCF soft shadows (±3.8 Stealth Valkyrie frustum),
 *           Unified Single-Sun IMAX Lighting Rig (locked to Mount Everest DEM
 *           shadows across Orbit, Re-Entry, Everest & Aurora), self-healing TSL
 *           Bloom + Act Color Grading post-processing, and Error Boundary.
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  pass,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
  float,
  mix,
  dot,
  length,
  smoothstep,
  max
} from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { QUALITY_PROFILES } from '../config.js';

// ============================================================================
// 1. UNIFIED MASTER SUN DIRECTION (IDENTICAL ACROSS ORBIT, EARTH & EVEREST DEM)
//    Low-angle West-Southwest Himalayan solar vector: (+0.76, +0.27, -0.34)
// ============================================================================
export const UNIFIED_SUN_DIR = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

// ============================================================================
// 2. RESPONSIVE VIEWPORT & PORTRAIT-SAFE FOV HELPERS
// ============================================================================

export function getViewportAspect(hostEl) {
  const w = (hostEl && hostEl.clientWidth) || window.innerWidth || 1024;
  const h = (hostEl && hostEl.clientHeight) || window.innerHeight || 768;
  return w / Math.max(1, h);
}

export function getResponsiveFov(baseFov, hostEl) {
  const asp = getViewportAspect(hostEl);
  if (asp >= 1.05) return baseFov;
  const portraitT = Math.max(0, Math.min(1, (1.05 - asp) / 0.62));
  return Math.min(62, baseFov + portraitT * 17.0);
}

// ============================================================================
// 3. NON-BLOCKING LIQUID-GLASS ERROR BOUNDARY (ZERO alert())
// ============================================================================

export function showEngineErrorBoundary(title, detail, lang = 'th', techReason = '') {
  const host = document.getElementById('engineFatalNotice');
  if (!host) return;
  const isEn = lang === 'en';
  const safeReason = String(techReason || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  host.classList.remove('hidden');
  host.innerHTML = `
    <div class="engine-fatal-card space-y-4">
      <div class="flex items-center gap-2">
        <span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
        <span class="font-mono-clean text-[10px] tracking-[0.18em] uppercase text-sky-300">
          ORGAN CLOUD 2.0 • WEBGPU DIAGNOSTIC
        </span>
      </div>
      <h2 class="font-imax text-xl font-semibold text-white m-0">${title}</h2>
      <p class="text-xs sm:text-sm text-slate-300 leading-relaxed m-0">${detail}</p>
      ${safeReason ? `<div class="font-mono-clean text-[10px] text-amber-200/90 bg-black/40 border border-white/10 rounded-lg px-3 py-2 break-words">${safeReason}</div>` : ''}
      <div class="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-white/15">
        <a href="./website.html?lang=${encodeURIComponent(lang)}" class="portal-cta-btn !min-h-[38px] !py-2 !px-4 text-xs">
          ${isEn ? 'Open Main Website →' : 'เข้าสู่หน้า Website หลัก →'}
        </a>
        <button id="btnRetryWebGPU" type="button" class="hud-pill !px-4">
          ${isEn ? '↺ Reload' : '↺ โหลดใหม่'}
        </button>
      </div>
    </div>
  `;
  const retryBtn = document.getElementById('btnRetryWebGPU');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      const u = new URL(window.location.href);
      u.searchParams.set('_cb', String(Date.now()));
      window.location.replace(u.toString());
    });
  }
}

// ============================================================================
// 4. WEBGPU ULTRA RENDERER, TSL POST-PROCESSING & UNIFIED IMAX LIGHT RIG
// ============================================================================

function isWebGL2Supported() {
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl2', { powerPreference: 'high-performance' }) ||
      testCanvas.getContext('webgl2');
    return Boolean(gl);
  } catch (_) {
    return false;
  }
}

export async function createWebGPUUltraEngine({ hostEl, state }) {
  if (!hostEl) {
    throw new Error('Missing #stageHost container element.');
  }

  const width = hostEl.clientWidth || window.innerWidth || 1024;
  const height = hostEl.clientHeight || window.innerHeight || 768;
  const isMobileDevice =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  const profile = state.ultra ? QUALITY_PROFILES.ultra : QUALITY_PROFILES.high;
  const effectiveDprCap = isMobileDevice ? Math.min(1.5, profile.dprCap) : profile.dprCap;
  const effectiveShadowSize = isMobileDevice
    ? Math.min(1024, profile.shadowMapSize)
    : profile.shadowMapSize;

  // --------------------------------------------------------------------------
  // 4A. Scene, Cameras & WebGPURenderer Initialization (Safe WebGL2 Fallback)
  // --------------------------------------------------------------------------
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040914);

  const initFov = getResponsiveFov(40, hostEl);
  const camera = new THREE.PerspectiveCamera(initFov, width / Math.max(1, height), 0.1, 1200);
  const dummyLookObj = new THREE.PerspectiveCamera(initFov, 1, 0.1, 1200);

  const configureRenderer = (r) => {
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, effectiveDprCap));
    r.setSize(width, height);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 0.98;
    return r;
  };

  let renderer = null;
  const hasWebGPU = typeof navigator !== 'undefined' && 'gpu' in navigator;

  // 1. Try native WebGPU first if available in browser
  if (hasWebGPU) {
    try {
      renderer = configureRenderer(
        new THREE.WebGPURenderer({
          antialias: true,
          powerPreference: 'high-performance'
        })
      );
      await renderer.init();
    } catch (gpuInitErr) {
      console.warn('[renderer] WebGPU init failed, falling back to WebGL2:', gpuInitErr);
      try {
        if (renderer) renderer.dispose();
      } catch (_) {}
      renderer = null;
    }
  }

  // 2. Fallback to WebGL2 if WebGPU is unavailable or failed to initialize
  if (!renderer) {
    if (!isWebGL2Supported()) {
      throw new Error(
        'เบราว์เซอร์หรืออุปกรณ์นี้ไม่รองรับทั้ง WebGPU และ WebGL2 (กรุณาเปิดใช้งาน Hardware Acceleration ในการตั้งค่าเบราว์เซอร์)'
      );
    }

    const fallbackCanvas = document.createElement('canvas');
    hostEl.innerHTML = '';
    hostEl.appendChild(fallbackCanvas);

    renderer = configureRenderer(
      new THREE.WebGPURenderer({
        canvas: fallbackCanvas,
        antialias: !isMobileDevice,
        forceWebGL: true
      })
    );
    await renderer.init();
  }

  if (!hostEl.contains(renderer.domElement)) {
    hostEl.innerHTML = '';
    hostEl.appendChild(renderer.domElement);
  }

  const isWebGPU = Boolean(renderer.backend && renderer.backend.isWebGPUBackend);
  const gpuBackendLabel = isWebGPU ? 'WEBGPU' : 'WEBGL2';
  state.gpuBackend = gpuBackendLabel;

  const gpuBadge = document.getElementById('gpuBackendReadout');
  if (gpuBadge) {
    gpuBadge.textContent = gpuBackendLabel;
    gpuBadge.classList.toggle('text-teal-300', isWebGPU);
    gpuBadge.classList.toggle('text-sky-300', !isWebGPU);
  }
  const subTag = document.getElementById('engineTagSub');
  if (subTag) {
    subTag.textContent = isWebGPU
      ? 'RAJAVITHI HOSPITAL COE • WEBGPU ULTRA ENGINE'
      : 'RAJAVITHI HOSPITAL COE • ULTRA ENGINE (WEBGL2 FALLBACK)';
  }

  // --------------------------------------------------------------------------
  // 4B. Unified Single-Sun IMAX Lighting & Expanded ±3.8 Self-Shadow Rig
  // --------------------------------------------------------------------------
  const hemiLight = new THREE.HemisphereLight(0x7aa4d6, 0x20385c, 0.72);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffcfa0, 2.05);
  sunLight.position.copy(UNIFIED_SUN_DIR).multiplyScalar(12.0);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(effectiveShadowSize, effectiveShadowSize);
  sunLight.shadow.camera.near = 1.0;
  sunLight.shadow.camera.far = 28.0;
  sunLight.shadow.camera.left = -3.8;
  sunLight.shadow.camera.right = 3.8;
  sunLight.shadow.camera.top = 3.8;
  sunLight.shadow.camera.bottom = -3.8;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.018;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const fillLight = new THREE.DirectionalLight(0x5a8ec8, 0.56);
  fillLight.position.set(-6.0, -3.5, 4.0);
  scene.add(fillLight);
  scene.add(fillLight.target);

  const activeSunDir = UNIFIED_SUN_DIR.clone();

  // Pre-allocated scratch colors & vectors (ZERO per-frame GC allocations)
  const cSunAlpenglow = new THREE.Color(0xffcfa0);
  const cSunAlpineDay = new THREE.Color(0xf2f7ff);
  const cSunVacuum = new THREE.Color(0xfffaf2);
  const cSunAurora = new THREE.Color(0x7be8e6);

  const cHemiSkyEverest = new THREE.Color(0x7ca6d8);
  const cHemiSkyCobalt = new THREE.Color(0x6394d4);
  const cHemiSkySpace = new THREE.Color(0x162a48);
  const cHemiSkyAurora = new THREE.Color(0x2e8cb0);

  const cHemiGndSnow = new THREE.Color(0x3a567d);
  const cHemiGndSpace = new THREE.Color(0x1e4d82);
  const cHemiGndPlasma = new THREE.Color(0x9a3d14);
  const cHemiGndAurora = new THREE.Color(0x0b2238);

  const cFillSnowSky = new THREE.Color(0x6fa0d6);
  const cFillEarthshine = new THREE.Color(0x3894e8);
  const cFillPlasma = new THREE.Color(0xff7e30);
  const cFillAurora = new THREE.Color(0x38bdf8);

  const tmpSunCol = new THREE.Color();
  const tmpHemiSky = new THREE.Color();
  const tmpHemiGnd = new THREE.Color();
  const tmpFillCol = new THREE.Color();
  const tmpFillOffset = new THREE.Vector3();

  // --------------------------------------------------------------------------
  // 4C. TSL Post-Processing Graph (Desktop Ultra • Skipped on Mobile for Safety)
  // --------------------------------------------------------------------------
  let postProcessing = null;
  let bloomPass = null;
  const uWarmGrade = uniform(1.0);
  const uAuroraGrade = uniform(0.0);
  const uDarkFactor = uniform(0.0);

  if (!isMobileDevice) {
    try {
      postProcessing = new THREE.PostProcessing(renderer);
      const scenePass = pass(scene, camera);
      const sceneColor = scenePass.getTextureNode('output');

      bloomPass = bloom(
        sceneColor,
        profile.bloomStrength,
        profile.bloomRadius,
        profile.bloomThreshold
      );

      const combined = sceneColor.rgb.add(bloomPass.rgb);
      const luma = dot(combined, vec3(0.2126, 0.7152, 0.0722));
      const vibrant = mix(vec3(luma), combined, float(1.10));

      const actTint = mix(
        vec3(0.97, 1.00, 1.04),
        vec3(1.03, 0.99, 0.96),
        uWarmGrade.mul(0.65)
      );
      let graded = vibrant.mul(actTint);

      graded = graded.add(
        vec3(-0.006, 0.014, 0.020).mul(uAuroraGrade).mul(float(1.0).sub(luma.clamp(0.0, 1.0)))
      );

      const safeCol = max(vec3(0.0), graded);
      const softRoll = safeCol.div(
        vec3(1.0).add(max(safeCol.sub(vec3(0.86)), vec3(0.0)).mul(0.42))
      );

      const centeredUv = uv().sub(vec2(0.5, 0.5)).mul(vec2(1.14, 1.0));
      const vig = float(1.0).sub(smoothstep(0.56, 1.28, length(centeredUv)));
      const finalRgb = softRoll.mul(mix(float(0.84), float(1.0), vig));

      postProcessing.outputNode = vec4(finalRgb, float(1.0));
    } catch (postErr) {
      console.warn('[organ cloud 2.0] TSL PostProcessing unavailable, falling back to direct render:', postErr);
      postProcessing = null;
      bloomPass = null;
    }
  }

  // --------------------------------------------------------------------------
  // 4D. Dynamic Quality Profile Switcher (ULTRA <-> HIGH)
  // --------------------------------------------------------------------------
  function applyQualityProfile(isUltra) {
    state.ultra = Boolean(isUltra);
    const nextProfile = state.ultra ? QUALITY_PROFILES.ultra : QUALITY_PROFILES.high;
    const nextDpr = isMobileDevice ? Math.min(1.5, nextProfile.dprCap) : nextProfile.dprCap;
    const nextShadow = isMobileDevice
      ? Math.min(1024, nextProfile.shadowMapSize)
      : nextProfile.shadowMapSize;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nextDpr));
    renderer.setSize(
      hostEl.clientWidth || window.innerWidth || 1024,
      hostEl.clientHeight || window.innerHeight || 768
    );

    if (sunLight.shadow.mapSize.width !== nextShadow) {
      sunLight.shadow.mapSize.set(nextShadow, nextShadow);
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
      }
      sunLight.shadow.needsUpdate = true;
    }

    if (bloomPass) {
      bloomPass.strength.value = nextProfile.bloomStrength;
      bloomPass.radius.value = nextProfile.bloomRadius;
      bloomPass.threshold.value = nextProfile.bloomThreshold;
    }

    return nextProfile;
  }

  // --------------------------------------------------------------------------
  // 4E. Unified Single-Sun IMAX Lighting & Self-Shadow Frustum Tracker
  // --------------------------------------------------------------------------
  function updateActLighting({
    dronePos = null,
    sunsetStr = 1.0,
    auroraEnv = 0.0,
    spaceMode = 0.0,
    reentryHeat = 0.0,
    darkFactor = 0.0
  } = {}) {
    const sunS = Math.max(0.0, Math.min(1.0, sunsetStr));
    const aur = Math.max(0.0, Math.min(1.0, auroraEnv));
    const spc = Math.max(0.0, Math.min(1.0, spaceMode));
    const heat = Math.max(0.0, Math.min(1.0, reentryHeat));
    const dark = Math.max(0.0, Math.min(1.0, darkFactor));

    activeSunDir.copy(UNIFIED_SUN_DIR);

    tmpSunCol.copy(cSunAlpineDay).lerp(cSunAlpenglow, sunS);
    tmpSunCol.lerp(cSunVacuum, spc * 0.92);
    tmpSunCol.lerp(cSunAurora, aur * 0.70);
    sunLight.color.copy(tmpSunCol);

    const baseSunInt = 1.92 + sunS * 0.20 + spc * 0.42;
    sunLight.intensity = baseSunInt * (1.0 - dark * 0.74) + aur * 0.35;

    tmpHemiSky.copy(cHemiSkyCobalt).lerp(cHemiSkyEverest, sunS);
    tmpHemiSky.lerp(cHemiSkySpace, spc);
    tmpHemiSky.lerp(cHemiSkyAurora, aur * 0.85);

    tmpHemiGnd.copy(cHemiGndSnow).lerp(cHemiGndSpace, spc);
    tmpHemiGnd.lerp(cHemiGndPlasma, heat * 0.92);
    tmpHemiGnd.lerp(cHemiGndAurora, aur * 0.78);

    hemiLight.color.copy(tmpHemiSky);
    hemiLight.groundColor.copy(tmpHemiGnd);
    hemiLight.intensity =
      (0.76 * (1.0 - spc) + 0.24 * spc + heat * 0.28) * (1.0 - dark * 0.42) + aur * 0.22;

    tmpFillCol.copy(cFillSnowSky).lerp(cFillEarthshine, spc);
    tmpFillCol.lerp(cFillPlasma, heat * 0.95);
    tmpFillCol.lerp(cFillAurora, aur * 0.85);
    fillLight.color.copy(tmpFillCol);

    fillLight.intensity = Math.max(
      0.18,
      0.56 * (1.0 - spc * 0.25) + spc * 0.48 + heat * 1.15 + aur * 0.32 - dark * 0.20
    );

    tmpFillOffset.set(
      -6.2 * (1.0 - spc) + 0.4 * spc,
      -2.8 * (1.0 - spc) - 6.8 * spc - 2.4 * heat,
      3.6 * (1.0 - spc) - 3.2 * spc + 4.8 * heat
    );

    if (dronePos) {
      sunLight.target.position.copy(dronePos);
      sunLight.position.copy(dronePos).addScaledVector(activeSunDir, 11.5);
      sunLight.target.updateMatrixWorld();

      fillLight.target.position.copy(dronePos);
      fillLight.position.copy(dronePos).add(tmpFillOffset);
      fillLight.target.updateMatrixWorld();
    }
  }

  // --------------------------------------------------------------------------
  // 4F. Unified Frame Render (Self-Healing PostProcessing -> Direct Render)
  // --------------------------------------------------------------------------
  function renderFrame({ darkFactor = 0.0, auroraEnv = 0.0, warmGrade = 1.0 } = {}) {
    if (state.ultra && postProcessing && bloomPass && !isMobileDevice) {
      try {
        uWarmGrade.value = warmGrade;
        uAuroraGrade.value = auroraEnv;
        uDarkFactor.value = darkFactor;

        bloomPass.threshold.value = 0.88 - darkFactor * 0.20;
        bloomPass.strength.value = Math.min(0.42, 0.16 + auroraEnv * 0.14 + darkFactor * 0.20);
        postProcessing.render();
        return;
      } catch (postRenderErr) {
        console.warn('[renderer] PostProcessing runtime fallback -> direct render:', postRenderErr);
        postProcessing = null;
        bloomPass = null;
      }
    }
    renderer.render(scene, camera);
  }

  // --------------------------------------------------------------------------
  // 4G. Responsive Resize & Clean Resource Teardown
  // --------------------------------------------------------------------------
  function resize() {
    const w = hostEl.clientWidth || window.innerWidth || 1024;
    const h = hostEl.clientHeight || window.innerHeight || 768;
    camera.aspect = w / Math.max(1, h);
    if (state.phase === 'studio_idle') {
      camera.fov = getResponsiveFov(40, hostEl);
    }
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function dispose() {
    try {
      if (sunLight.shadow && sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
      }
      renderer.dispose();
    } catch (_) {}
  }

  return {
    THREE,
    hostEl,
    scene,
    camera,
    dummyLookObj,
    renderer,
    postProcessing,
    lights: { hemiLight, sunLight, fillLight, activeSunDir },
    isWebGPU,
    gpuBackendLabel,
    getViewportAspect: () => getViewportAspect(hostEl),
    getResponsiveFov: (baseFov) => getResponsiveFov(baseFov, hostEl),
    applyQualityProfile,
    updateActLighting,
    renderFrame,
    resize,
    dispose
  };
}
