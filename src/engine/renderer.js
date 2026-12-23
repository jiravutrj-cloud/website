/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/engine/renderer.js (Module 4 of 10 — WebGPU Ultra Core & TSL Post-FX)
 * Purpose : Initializes Three.js WebGPURenderer (with automatic WebGL2 backend
 *           resilience), 2048px PCF soft shadows, TSL Bloom + Act Color Grading
 *           post-processing pipeline, responsive FOV helpers, and Error Boundary.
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
// 1. RESPONSIVE VIEWPORT & PORTRAIT-SAFE FOV HELPERS
// ============================================================================

/**
 * Computes current aspect ratio of the fullscreen stage container.
 * @param {HTMLElement} hostEl
 * @returns {number}
 */
export function getViewportAspect(hostEl) {
  const w = (hostEl && hostEl.clientWidth) || window.innerWidth || 1024;
  const h = (hostEl && hostEl.clientHeight) || window.innerHeight || 768;
  return w / Math.max(1, h);
}

/**
 * Smoothly widens vertical FOV on portrait mobile viewports so the drone
 * and IMAX mountain frames never clip at the left/right edges.
 * @param {number} baseFov
 * @param {HTMLElement} hostEl
 * @returns {number}
 */
export function getResponsiveFov(baseFov, hostEl) {
  const asp = getViewportAspect(hostEl);
  if (asp >= 1.05) return baseFov;
  const portraitT = Math.max(0, Math.min(1, (1.05 - asp) / 0.62));
  return Math.min(62, baseFov + portraitT * 17.0);
}

// ============================================================================
// 2. NON-BLOCKING LIQUID-GLASS ERROR BOUNDARY (ZERO alert())
// ============================================================================

/**
 * Renders a clean, accessible diagnostic card if GPU initialization fails.
 * @param {string} title
 * @param {string} detail
 * @param {'th'|'en'} [lang='th']
 */
export function showEngineErrorBoundary(title, detail, lang = 'th') {
  const host = document.getElementById('engineFatalNotice');
  if (!host) return;
  const isEn = lang === 'en';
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
    retryBtn.addEventListener('click', () => window.location.reload());
  }
}

// ============================================================================
// 3. WEBGPU ULTRA RENDERER, TSL POST-PROCESSING & HIMALAYAN LIGHT RIG
// ============================================================================

/**
 * Creates and initializes the core WebGPU Ultra rendering engine.
 * @param {{ hostEl: HTMLElement, state: ReturnType<import('../config.js').createInitialState> }} params
 */
export async function createWebGPUUltraEngine({ hostEl, state }) {
  if (!hostEl) {
    throw new Error('Missing #stageHost container element.');
  }

  const width = hostEl.clientWidth || window.innerWidth || 1024;
  const height = hostEl.clientHeight || window.innerHeight || 768;
  const profile = state.ultra ? QUALITY_PROFILES.ultra : QUALITY_PROFILES.high;

  // --------------------------------------------------------------------------
  // 3A. Scene, Cameras & WebGPURenderer Initialization
  // --------------------------------------------------------------------------
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1a3d);

  const initFov = getResponsiveFov(40, hostEl);
  const camera = new THREE.PerspectiveCamera(initFov, width / Math.max(1, height), 0.1, 1100);
  const dummyLookObj = new THREE.PerspectiveCamera(initFov, 1, 0.1, 1100);

  const renderer = new THREE.WebGPURenderer({
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, profile.dprCap));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;

  // Initialize async WebGPU device/adapter (automatically falls back to WebGL2 backend if unavailable)
  await renderer.init();

  hostEl.innerHTML = '';
  hostEl.appendChild(renderer.domElement);

  const isWebGPU = Boolean(renderer.backend && renderer.backend.isWebGPUBackend);
  const gpuBackendLabel = isWebGPU ? 'WEBGPU' : 'WEBGL2';
  state.gpuBackend = gpuBackendLabel;

  // Reflect actual active GPU backend in bottom telemetry HUD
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
  // 3B. Physically-Grounded Himalayan Lighting & 2048px Self-Shadow Rig
  // --------------------------------------------------------------------------
  const hemiLight = new THREE.HemisphereLight(0x7ca6d8, 0x1c3152, 0.74);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffcb9c, 1.82);
  sunLight.position.set(8.0, 20.0, 92.0);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(profile.shadowMapSize, profile.shadowMapSize);
  sunLight.shadow.camera.near = 1.0;
  sunLight.shadow.camera.far = 24.0;
  sunLight.shadow.camera.left = -3.0;
  sunLight.shadow.camera.right = 3.0;
  sunLight.shadow.camera.top = 3.0;
  sunLight.shadow.camera.bottom = -3.0;
  sunLight.shadow.bias = -0.0006;
  sunLight.shadow.normalBias = 0.016;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const fillLight = new THREE.DirectionalLight(0x5288c4, 0.54);
  fillLight.position.set(-7.0, 3.0, 6.0);
  scene.add(fillLight);

  const activeSunDir = new THREE.Vector3(0.74, 0.44, -0.34).normalize();

  // --------------------------------------------------------------------------
  // 3C. TSL Post-Processing Graph (Bloom + Act Color Grading + Filmic Vignette)
  // --------------------------------------------------------------------------
  let postProcessing = null;
  let bloomPass = null;
  const uWarmGrade = uniform(1.0);
  const uAuroraGrade = uniform(0.0);
  const uDarkFactor = uniform(0.0);

  try {
    postProcessing = new THREE.PostProcessing(renderer);
    const scenePass = pass(scene, camera);
    const sceneColor = scenePass.getTextureNode('output');

    // HDR Selective Bloom (Highlights on Diamond Heart, Aurora & AI Cyan Visor)
    bloomPass = bloom(
      sceneColor,
      profile.bloomStrength,
      profile.bloomRadius,
      profile.bloomThreshold
    );

    // Combine scene color + soft selective bloom
    const combined = sceneColor.rgb.add(bloomPass.rgb);

    // Subtle IMAX S-Curve Vibrance & Per-Act Atmospheric Grading
    const luma = dot(combined, vec3(0.2126, 0.7152, 0.0722));
    const vibrant = mix(vec3(luma), combined, float(1.10));

    // Sunset Peach warmth vs. Crisp High-Altitude Cobalt tint
    const actTint = mix(
      vec3(0.97, 1.00, 1.04),
      vec3(1.03, 0.99, 0.96),
      uWarmGrade.mul(0.65)
    );
    let graded = vibrant.mul(actTint);

    // Subtle emerald-cyan lift in shadows during Stratosphere Polar Aurora act
    graded = graded.add(
      vec3(-0.006, 0.014, 0.020).mul(uAuroraGrade).mul(float(1.0).sub(luma.clamp(0.0, 1.0)))
    );

    // Soft highlight roll-off to keep Everest snow crisp without flat white clipping
    const safeCol = max(vec3(0.0), graded);
    const softRoll = safeCol.div(
      vec3(1.0).add(max(safeCol.sub(vec3(0.86)), vec3(0.0)).mul(0.42))
    );

    // Gentle Anamorphic Edge Vignette
    const centeredUv = uv().sub(vec2(0.5, 0.5)).mul(vec2(1.14, 1.0));
    const vig = float(1.0).sub(smoothstep(0.56, 1.28, length(centeredUv)));
    const finalRgb = softRoll.mul(mix(float(0.84), float(1.0), vig));

    postProcessing.outputNode = vec4(finalRgb, float(1.0));
  } catch (postErr) {
    console.warn('[organ cloud 2.0] TSL PostProcessing unavailable, falling back to direct render:', postErr);
    postProcessing = null;
    bloomPass = null;
  }

  // --------------------------------------------------------------------------
  // 3D. Dynamic Quality Profile Switcher (ULTRA <-> HIGH)
  // --------------------------------------------------------------------------
  function applyQualityProfile(isUltra) {
    state.ultra = Boolean(isUltra);
    const nextProfile = state.ultra ? QUALITY_PROFILES.ultra : QUALITY_PROFILES.high;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nextProfile.dprCap));
    renderer.setSize(
      hostEl.clientWidth || window.innerWidth || 1024,
      hostEl.clientHeight || window.innerHeight || 768
    );

    // Dynamically update directional shadow map resolution (2048px <-> 1024px)
    if (sunLight.shadow.mapSize.width !== nextProfile.shadowMapSize) {
      sunLight.shadow.mapSize.set(nextProfile.shadowMapSize, nextProfile.shadowMapSize);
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
  // 3E. Physically-Matched Act Lighting & Drone Self-Shadow Frustum Tracker
  // --------------------------------------------------------------------------
  function updateActLighting({ dronePos, sunsetStr = 1.0, auroraEnv = 0.0 }) {
    const sx = 0.72 * sunsetStr + -0.64 * (1.0 - sunsetStr);
    const sy = 0.44 * sunsetStr + 0.54 * (1.0 - sunsetStr);
    const sz = -0.36 * sunsetStr + 0.54 * (1.0 - sunsetStr);
    activeSunDir.set(sx, sy, sz).normalize();

    if (sunsetStr > 0.35) {
      sunLight.color.setHex(0xffc999);
      sunLight.intensity = 1.80;
      hemiLight.color.setHex(0x7ca6d8);
      hemiLight.groundColor.setHex(0x20385c);
      hemiLight.intensity = 0.72;
      fillLight.color.setHex(0x5a8ec8);
      fillLight.intensity = 0.52;
    } else if (auroraEnv > 0.25) {
      sunLight.color.setHex(0x88f0e8);
      sunLight.intensity = 1.58;
      hemiLight.color.setHex(0x3898b8);
      hemiLight.groundColor.setHex(0x0c243c);
      hemiLight.intensity = 0.66;
      fillLight.color.setHex(0x38bdf8);
      fillLight.intensity = 0.70;
    } else {
      sunLight.color.setHex(0xe8f3ff);
      sunLight.intensity = 1.72;
      hemiLight.color.setHex(0x6b9ad4);
      hemiLight.groundColor.setHex(0x233c62);
      hemiLight.intensity = 0.70;
      fillLight.color.setHex(0x5084c4);
      fillLight.intensity = 0.54;
    }

    // Keep tight 2048px shadow frustum locked onto the AERO-AI X1 drone for razor-sharp self-shadows
    if (dronePos) {
      sunLight.target.position.copy(dronePos);
      sunLight.position.copy(dronePos).addScaledVector(activeSunDir, 9.5);
      sunLight.target.updateMatrixWorld();
      fillLight.position.set(dronePos.x - 6.0, dronePos.y + 2.5, dronePos.z + 6.0);
    }
  }

  // --------------------------------------------------------------------------
  // 3F. Unified Frame Render (TSL PostProcessing in Ultra / Direct in High)
  // --------------------------------------------------------------------------
  function renderFrame({ darkFactor = 0.0, auroraEnv = 0.0, warmGrade = 1.0 } = {}) {
    if (state.ultra && postProcessing && bloomPass) {
      uWarmGrade.value = warmGrade;
      uAuroraGrade.value = auroraEnv;
      uDarkFactor.value = darkFactor;

      // Adapt bloom threshold & strength smoothly as we transition from snow into obsidian diamond act
      bloomPass.threshold.value = 0.88 - darkFactor * 0.20;
      bloomPass.strength.value = Math.min(0.42, 0.16 + auroraEnv * 0.14 + darkFactor * 0.20);
      postProcessing.render();
    } else {
      renderer.render(scene, camera);
    }
  }

  // --------------------------------------------------------------------------
  // 3G. Responsive Resize & Clean Resource Teardown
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
