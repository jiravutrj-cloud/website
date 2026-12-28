/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/engine/renderer.js (Module 4 of 10 — WebGPU Ultra Core & TSL Post-FX)
 * Build   : BUILD 19:82 (IMAX 70mm Zero-Bounce Pitch-Black Space Shadows, Subtle
 *           Blue Earthshine, High-Threshold Selective Bloom & Kodak 500T Halation)
 * Purpose : Proactive GO-Gate hardware & WebGPU tier detector for BOTH PC
 *           (Windows / macOS / Linux) and Smartphone / Tablet (iOS / iPadOS /
 *           Android), plus Three.js WebGPURenderer (automatic WebGL2 fallback),
 *           NASA High-Contrast Single-Sun Lighting Rig, Selective HDR TSL Bloom
 *           + Color Grading, GO-Gate Micro-Benchmark tuning, Runtime
 *           Auto-Governor, and safe Error Boundary.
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
  max,
  sin,
  fract,
  clamp,
  pow
} from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { QUALITY_PROFILES } from '../config.js';

// Unified Master Sun Vector (+0.76, +0.27, -0.34) locked across Everest & Space scenes
export const UNIFIED_SUN_DIR = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

// ============================================================================
// 1. RESPONSIVE VIEWPORT ASPECT & PORTRAIT SMARTPHONE FOV HELPERS
// ============================================================================

export function getViewportAspect(hostEl) {
  const w = (hostEl && hostEl.clientWidth) || window.innerWidth || 1024;
  const h = (hostEl && hostEl.clientHeight) || window.innerHeight || 768;
  return w / Math.max(1, h);
}

/**
 * Dynamically expands vertical FOV on narrow portrait smartphones so wide
 * 3D landmarks (OGS Observatory, Space Data Center, Optical Glass Titles)
 * remain comfortably framed without horizontal clipping.
 */
export function getResponsiveFov(baseFov = 40, hostEl = null) {
  const aspect = getViewportAspect(hostEl);
  if (aspect >= 1.0) return baseFov;
  const portraitT = Math.max(0.0, Math.min(1.0, (1.0 - aspect) / 0.56));
  return Math.min(62, baseFov + portraitT * 15.0);
}

// ============================================================================
// 2. SAFE INLINE ERROR BOUNDARY (ZERO alert() / confirm())
// ============================================================================

export function showEngineErrorBoundary(title, detail, lang = 'th', techReason = '') {
  try {
    const safeEscape = (s) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    let host = document.getElementById('engineFatalNotice');
    if (!host) {
      host = document.createElement('div');
      host.id = 'engineFatalNotice';
      document.body.appendChild(host);
    }

    const isEn = lang === 'en';
    const safeReason = safeEscape(techReason || '');
    host.classList.remove('hidden');
    host.style.cssText =
      'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(4,10,24,0.88);backdrop-filter:blur(12px);';

    host.innerHTML = `
      <div class="engine-fatal-card space-y-4" style="max-width:520px;width:100%;padding:24px;border-radius:20px;background:rgba(10,20,40,0.92);border:1px solid rgba(125,211,252,0.28);color:#f8fafc;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="width:10px;height:10px;border-radius:9999px;background:#fbbf24;display:inline-block;"></span>
          <span style="font-family:monospace;font-size:10px;letter-spacing:0.18em;text-transform:uppercase;color:#7dd3fc;">
            ORGAN CLOUD 2.0 • WEBGPU ENGINE BOUNDARY
          </span>
        </div>
        <h2 style="font-size:20px;font-weight:600;margin:0;color:#ffffff;">${safeEscape(title)}</h2>
        <p style="font-size:13px;color:#cbd5e1;line-height:1.6;margin:0;">${safeEscape(detail)}</p>
        ${
          safeReason
            ? `<div style="font-family:monospace;font-size:11px;color:#fde68a;background:rgba(0,0,0,0.45);border:1px solid rgba(255,255,255,0.12);border-radius:10px;padding:10px 12px;word-break:break-word;">${safeReason}</div>`
            : ''
        }
        <div style="display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.14);">
          <a href="./website.html?lang=${encodeURIComponent(lang)}" style="padding:8px 16px;border-radius:9999px;background:#ffffff;color:#0f172a;font-size:12px;font-weight:600;text-decoration:none;">
            ${isEn ? 'Open Main Website →' : 'เข้าสู่หน้า Website หลัก →'}
          </a>
          <button id="btnRetryRendererBoundary" type="button" style="padding:8px 14px;border-radius:9999px;background:rgba(255,255,255,0.1);color:#f8fafc;border:1px solid rgba(255,255,255,0.2);font-size:12px;cursor:pointer;">
            ${isEn ? '↺ Reload' : '↺ โหลดใหม่'}
          </button>
        </div>
      </div>
    `;

    const rb = document.getElementById('btnRetryRendererBoundary');
    if (rb) {
      rb.addEventListener('click', () => {
        const u = new URL(window.location.href);
        u.searchParams.set('_cb', String(Date.now()));
        window.location.replace(u.toString());
      });
    }
  } catch (_) {}
}

// ============================================================================
// 3. PROACTIVE PC + TABLET + SMARTPHONE WEBGPU TIER DETECTOR (AT GO GATE)
// ============================================================================

/**
 * Probes WebGPU adapter capabilities, GPU architecture/vendor, CPU cores,
 * device RAM, touch/form-factor (PC, Tablet/iPadOS, Smartphone) at the GO Gate
 * (zero permissions, non-blocking) to pick the ideal tier ('ultra' | 'high' | 'eco')
 * BEFORE the 3D journey begins.
 */
export async function detectDevicePerformanceTier() {
  const ua = navigator.userAgent || '';
  const minSide = Math.min(window.innerWidth || 1024, window.innerHeight || 768);
  const maxSide = Math.max(window.innerWidth || 1024, window.innerHeight || 768);
  const touchPoints = Number(navigator.maxTouchPoints) || 0;

  // Accurate device classification across Windows/macOS/Linux PC, iPadOS/Android Tablet, iPhone/Android Phone
  const isIPadOS = /Macintosh/i.test(ua) && touchPoints > 1;
  const isIPhone = /iPhone|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isTablet = isIPadOS || /iPad|Tablet|PlayBook|Silk/i.test(ua) || (isAndroid && !/Mobile/i.test(ua));
  const isSmartphone = isIPhone || (isAndroid && /Mobile/i.test(ua)) || (!isTablet && minSide < 680 && touchPoints > 0);
  const isMobile = isSmartphone || isTablet;
  const deviceClass = isSmartphone ? 'smartphone' : isTablet ? 'tablet' : 'pc';

  const cores = Number(navigator.hardwareConcurrency) || (isSmartphone ? 6 : 4);
  const memGb = Number(navigator.deviceMemory) || (isSmartphone ? 4 : isTablet ? 6 : 8);
  const dpr = Number(window.devicePixelRatio) || 1;
  const prefersReducedMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  let hasWebGPU = false;
  let isSoftwareGpu = false;
  let gpuLabel = '';
  let maxTexDim = 4096;
  let maxBufferSize = 0;

  // 1. Probe WebGPU Adapter info & hardware limits (PC Chrome/Edge/Safari & Modern Mobile WebGPU)
  if (typeof navigator !== 'undefined' && navigator.gpu && typeof navigator.gpu.requestAdapter === 'function') {
    try {
      const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
      if (adapter) {
        hasWebGPU = true;
        isSoftwareGpu = Boolean(adapter.isFallbackAdapter);
        if (adapter.limits) {
          if (adapter.limits.maxTextureDimension2D) {
            maxTexDim = adapter.limits.maxTextureDimension2D;
          }
          if (adapter.limits.maxBufferSize) {
            maxBufferSize = adapter.limits.maxBufferSize;
          }
        }
        const info =
          adapter.info ||
          (typeof adapter.requestAdapterInfo === 'function'
            ? await adapter.requestAdapterInfo().catch(() => null)
            : null);
        if (info) {
          const parts = [info.vendor, info.architecture, info.description].filter(Boolean);
          gpuLabel = parts.join(' ').trim();
        }
      }
    } catch (_) {}
  }

  // 2. Supplement GPU name via lightweight offscreen WebGL2 probe (especially useful on iOS/Android/Firefox)
  if (!gpuLabel) {
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
      if (gl) {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        if (dbg) {
          gpuLabel = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '').trim();
        }
        const glMaxTex = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 0;
        if (glMaxTex > maxTexDim) maxTexDim = glMaxTex;
        const lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
      }
    } catch (_) {}
  }

  // 3. Score hardware capability (0..100) tailored for BOTH PC and Smartphone/Tablet GPUs
  const gpuLow = gpuLabel.toLowerCase();
  if (/swiftshader|llvmpipe|software|basic render|angle.*warp|microsoft basic/i.test(gpuLow)) {
    isSoftwareGpu = true;
  }

  let score = isSmartphone ? 56 : isTablet ? 64 : 74;
  if (hasWebGPU) score += 12;
  if (isSoftwareGpu) score -= 58;

  // PC Discrete & Apple Silicon M-Series GPUs
  if (/apple\s*m[1-9]|rtx\s*[2-5]\d{3}|gtx\s*1[06]\d{2}|radeon\s*rx|arc\s*[ab]\d|radeon\s*[678]80m/i.test(gpuLow)) {
    score += 20;
  }
  // Smartphone & Tablet Flagship GPUs (Snapdragon Adreno 7xx/8xx, Samsung Xclipse, MediaTek Immortalis, Mali-G710+, Apple A16–A20)
  else if (/adreno\s*\(tm\)\s*[78]\d{2}|immortalis|mali-g7[12]\d|xclipse\s*9[2-9]\d|apple\s*a1[6-9]|apple\s*a2\d/i.test(gpuLow)) {
    score += 18;
  }
  // Generic Safari "Apple GPU" on modern iPhone / iPad (iOS masks exact chip name)
  else if (/^apple\s*gpu$/i.test(gpuLow) || (isIPhone || isIPadOS)) {
    if (hasWebGPU && maxTexDim >= 8192) {
      score += isIPadOS ? 18 : 16; // Modern iPhone/iPad with WebGPU -> HIGH or ULTRA
    } else if (dpr >= 3 && maxSide >= 812) {
      score += 10; // Recent Retina iPhone on WebGL2 -> HIGH
    } else {
      score -= 8; // Older iPhone -> ECO / HIGH
    }
  }
  // Mid-Range PC & Mobile GPUs (Iris Xe, Radeon Vega/Pro, Adreno 640-690, Mali-G77/G78/G68/G610)
  else if (/iris\s*xe|radeon\s*pro|radeon\s*vega|adreno\s*\(tm\)\s*6[4-9]\d|mali-g7[789]|mali-g6[18]\d/i.test(gpuLow)) {
    score += 6;
  }
  // Entry / Older Integrated PC & Budget Smartphone GPUs
  else if (/intel.*uhd|intel.*hd\s*graphics|adreno\s*\(tm\)\s*[345]\d{2}|adreno\s*\(tm\)\s*6[012]\d|mali-g5\d|mali-t\d|powervr/i.test(gpuLow)) {
    score -= 22;
  }

  // CPU & RAM scaling
  if (cores >= 8) score += 6;
  else if (cores <= 4) score -= 10;

  if (memGb >= 8) score += 5;
  else if (memGb <= 3) score -= 18;
  else if (isSmartphone && memGb <= 4) score -= 8;

  if (maxTexDim < 4096) score -= 14;
  if (maxBufferSize > 0 && maxBufferSize < 256 * 1024 * 1024) score -= 10;
  if (prefersReducedMotion) score -= 8;

  score = Math.max(5, Math.min(100, Math.round(score)));

  // Tier Thresholds:
  //   PC         : >= 76 -> ULTRA | 48..75 -> HIGH | < 48 -> ECO
  //   Tablet     : >= 80 -> ULTRA | 50..79 -> HIGH | < 50 -> ECO
  //   Smartphone : >= 84 -> ULTRA | 52..83 -> HIGH | < 52 -> ECO (thermal safety)
  let tier = 'high';
  const ultraThreshold = isSmartphone ? 84 : isTablet ? 80 : 76;
  const ecoThreshold = isSmartphone ? 52 : isTablet ? 50 : 48;

  if (!isSoftwareGpu && score >= ultraThreshold) {
    tier = 'ultra';
  } else if (isSoftwareGpu || score < ecoThreshold || (isSmartphone && memGb <= 3)) {
    tier = 'eco';
  }

  const cleanedGpu = gpuLabel
    ? gpuLabel
        .replace(/ANGLE\s*\([^,]+,\s*/i, '')
        .replace(/Direct3D.*$/i, '')
        .replace(/OpenGL.*$/i, '')
        .replace(/\)\s*$/, '')
        .trim()
        .slice(0, 26)
    : hasWebGPU
      ? 'WebGPU GPU'
      : 'WebGL2 GPU';

  const deviceTag = isSmartphone ? 'Mobile' : isTablet ? 'Tablet' : 'PC';
  const shortGpu = `${deviceTag} • ${cleanedGpu}`;

  return {
    tier,
    score,
    hasWebGPU,
    isSoftwareGpu,
    isMobile,
    isTablet,
    isSmartphone,
    deviceClass,
    cores,
    memGb,
    gpuName: shortGpu
  };
}

// ============================================================================
// 4. WEBGPU ULTRA RENDERER, TSL POST-PROCESSING & UNIFIED IMAX LIGHT RIG
// ============================================================================

export async function createWebGPUUltraEngine({ hostEl, state }) {
  if (!hostEl) {
    throw new Error('Missing #stageHost container element.');
  }

  const width = hostEl.clientWidth || window.innerWidth || 1024;
  const height = hostEl.clientHeight || window.innerHeight || 768;

  const detectedInfo = state.deviceTierInfo || null;
  const isSmartphoneDevice = detectedInfo
    ? Boolean(detectedInfo.isSmartphone)
    : /Android.*Mobile|iPhone|iPod/i.test(navigator.userAgent || '') ||
      Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 680;
  const isMobileDevice = detectedInfo
    ? Boolean(detectedInfo.isMobile)
    : /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
      Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  // Resolve initial quality tier ('ultra' | 'high' | 'eco') from GO-Gate detector
  const normalizeTier = (tIn) => {
    if (tIn === 'eco' || tIn === 'high' || tIn === 'ultra') return tIn;
    return tIn === false ? 'high' : 'ultra';
  };
  let activeTier = normalizeTier(state.qualityTier || (state.ultra ? 'ultra' : 'high'));
  state.qualityTier = activeTier;
  state.ultra = activeTier === 'ultra';

  const getTierSpec = (tier) => {
    if (tier === 'eco') {
      return {
        dprCap: 1.0,
        maxPixels: isSmartphoneDevice ? 680000 : isMobileDevice ? 840000 : 1050000,
        shadowMapSize: 512,
        enableShadows: !isSmartphoneDevice && !(detectedInfo && detectedInfo.isSoftwareGpu),
        enableBloom: false,
        bloomStrength: 0.0,
        bloomRadius: 0.25,
        bloomThreshold: 0.95
      };
    }
    if (tier === 'high') {
      return {
        dprCap: isSmartphoneDevice ? 1.4 : isMobileDevice ? 1.45 : 1.5,
        maxPixels: isSmartphoneDevice ? 1280000 : isMobileDevice ? 1850000 : 2073600,
        shadowMapSize: isMobileDevice ? 768 : 1024,
        enableShadows: !isSmartphoneDevice,
        enableBloom: false,
        bloomStrength: (QUALITY_PROFILES.high && QUALITY_PROFILES.high.bloomStrength) || 0.0,
        bloomRadius: (QUALITY_PROFILES.high && QUALITY_PROFILES.high.bloomRadius) || 0.35,
        bloomThreshold: (QUALITY_PROFILES.high && QUALITY_PROFILES.high.bloomThreshold) || 0.90
      };
    }
    return {
      // 2K QHD Crispness (2560x1440 = 3,686,400 px on PC | Retina 2K on Flagship Smartphones & Tablets)
      dprCap: isSmartphoneDevice
        ? 1.85
        : isMobileDevice
          ? 1.75
          : Math.min(2.0, Math.max(1.75, (QUALITY_PROFILES.ultra && QUALITY_PROFILES.ultra.dprCap) || 2.0)),
      maxPixels: isSmartphoneDevice ? 1850000 : isMobileDevice ? 2764800 : 3686400,
      shadowMapSize: isMobileDevice ? 1024 : 1536,
      enableShadows: !isSmartphoneDevice,
      // Desktop PC Ultra gets Selective HDR TSL Bloom (triggers ONLY on HDR > 1.0 lasers & diamond fire)
      enableBloom: !isMobileDevice,
      bloomStrength: 0.28,
      bloomRadius: 0.46,
      bloomThreshold: 0.94
    };
  };

  // Adaptive Pixel-Budget DPR Cap driven by the detected PC/Smartphone Tier
  const computeAdaptiveDpr = (w, h, tier) => {
    const spec = getTierSpec(tier);
    const rawDpr = window.devicePixelRatio || 1;
    const budgetDpr = Math.sqrt(spec.maxPixels / Math.max(1, w * h));
    return Math.max(0.82, Math.min(rawDpr, spec.dprCap, budgetDpr));
  };

  let activeSpec = getTierSpec(activeTier);
  let effectiveDpr = computeAdaptiveDpr(width, height, activeTier);

  // --------------------------------------------------------------------------
  // 4A. Scene, Cameras & WebGPURenderer Initialization (with WebGL2 Resilience)
  // --------------------------------------------------------------------------
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040914);

  const initFov = getResponsiveFov(40, hostEl);
  const camera = new THREE.PerspectiveCamera(initFov, width / Math.max(1, height), 0.1, 2600);
  const dummyLookObj = new THREE.PerspectiveCamera(initFov, 1, 0.1, 2600);

  const configureRenderer = (r) => {
    r.setPixelRatio(effectiveDpr);
    r.setSize(width, height);
    r.shadowMap.enabled = activeSpec.enableShadows;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 0.98;
    return r;
  };

  let renderer = configureRenderer(
    new THREE.WebGPURenderer({
      antialias: !isSmartphoneDevice || activeTier !== 'eco',
      powerPreference: 'high-performance'
    })
  );

  let isWebGLFallback = false;

  try {
    await renderer.init();
  } catch (gpuInitErr) {
    console.warn('[renderer] WebGPU init failed, retrying with clean WebGL2 backend:', gpuInitErr);
    try {
      renderer.dispose();
    } catch (_) {}

    const fallbackCanvas = document.createElement('canvas');
    renderer = configureRenderer(
      new THREE.WebGPURenderer({
        canvas: fallbackCanvas,
        antialias: !isSmartphoneDevice || activeTier !== 'eco',
        forceWebGL: true,
        powerPreference: 'high-performance'
      })
    );

    try {
      await renderer.init();
    } catch (webglInitErr) {
      console.warn('[renderer] WebGLBackend.init failed in Three WebGPU build, trying direct context guard:', webglInitErr);
      isWebGLFallback = true;
      const glCtx =
        fallbackCanvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' }) ||
        fallbackCanvas.getContext('webgl', { antialias: true, powerPreference: 'high-performance' });
      if (!glCtx) {
        throw new Error(
          `WebGPU & WebGL2 contexts unavailable: ${webglInitErr && webglInitErr.message ? webglInitErr.message : webglInitErr}`
        );
      }
    }
  }

  hostEl.innerHTML = '';
  hostEl.appendChild(renderer.domElement);

  const isWebGPU = Boolean(!isWebGLFallback && renderer.backend && renderer.backend.isWebGPUBackend);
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
      ? `RAJAVITHI HOSPITAL COE • WEBGPU ${activeTier.toUpperCase()} ENGINE`
      : `RAJAVITHI HOSPITAL COE • ${activeTier.toUpperCase()} ENGINE (WEBGL2)`;
  }

  // --------------------------------------------------------------------------
  // 4B. Unified Single-Sun IMAX Lighting Rig (OGS -> Orbit -> Everest -> Aurora)
  // --------------------------------------------------------------------------
  const activeSunDir = UNIFIED_SUN_DIR.clone();

  const hemiLight = new THREE.HemisphereLight(0xbce0ff, 0x263b5a, 0.72);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffe6cc, 2.0);
  sunLight.position.copy(activeSunDir).multiplyScalar(34.0);
  sunLight.castShadow = activeSpec.enableShadows;
  sunLight.shadow.mapSize.set(activeSpec.shadowMapSize, activeSpec.shadowMapSize);
  sunLight.shadow.camera.near = 2.0;
  sunLight.shadow.camera.far = 96.0;
  sunLight.shadow.camera.left = -26.0;
  sunLight.shadow.camera.right = 26.0;
  sunLight.shadow.camera.top = 26.0;
  sunLight.shadow.camera.bottom = -26.0;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.03;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const fillLight = new THREE.DirectionalLight(0x8ec5ff, 0.52);
  fillLight.position.set(-8.0, -4.0, 6.0);
  scene.add(fillLight);
  scene.add(fillLight.target);

  // Pre-allocated color & scratch vectors (zero per-frame GC allocations)
  const tmpFillOffset = new THREE.Vector3();
  const tmpSunCol = new THREE.Color();
  const tmpHemiSky = new THREE.Color();
  const tmpHemiGnd = new THREE.Color();
  const tmpFillCol = new THREE.Color();

  const cSunAlpineDay = new THREE.Color(0xf6f9ff);
  const cSunAlpenglow = new THREE.Color(0xffe1be);
  const cSunVacuum = new THREE.Color(0xffffff);
  const cSunAurora = new THREE.Color(0x9be7ff);

  const cHemiSkyCobalt = new THREE.Color(0x6398d6);
  const cHemiSkyEverest = new THREE.Color(0xbce0ff);
  const cHemiSkySpace = new THREE.Color(0x02050d);
  const cHemiSkyAurora = new THREE.Color(0x2dd4bf);

  const cHemiGndSnow = new THREE.Color(0x4b6a8c);
  const cHemiGndSpace = new THREE.Color(0x0c2856);
  const cHemiGndPlasma = new THREE.Color(0xff7a2f);
  const cHemiGndAurora = new THREE.Color(0x0f2e4a);

  const cFillSnowSky = new THREE.Color(0x8ec5ff);
  const cFillEarthshine = new THREE.Color(0x2e82ff);
  const cFillPlasma = new THREE.Color(0xff9238);
  const cFillAurora = new THREE.Color(0x34d399);

  // --------------------------------------------------------------------------
  // 4C. TSL Post-Processing Graph (PC Desktop Ultra • Skipped on Mobile/High/Eco)
  // --------------------------------------------------------------------------
  let postProcessing = null;
  let bloomPass = null;
  const uWarmGrade = uniform(1.0);
  const uAuroraGrade = uniform(0.0);
  const uDarkFactor = uniform(0.0);
  const uPostTime = uniform(0.0);
  const uAberration = uniform(0.0);
  const uMacroDof = uniform(0.0);
  const uSunGlare = uniform(0.0);

  if (!isMobileDevice && isWebGPU && activeSpec.enableBloom) {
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

      // Soft Macro Lens Perimeter Focus (blends subtle optical bokeh halo around outer frame during close-ups)
      const dofOuterGlow = bloomPass.rgb.mul(edgeMask.mul(uMacroDof).mul(0.55));
      const combined = sceneColor.rgb.add(bloomPass.rgb).add(dofOuterGlow);
      const luma = dot(combined, vec3(0.2126, 0.7152, 0.0722));
      const vibrant = mix(vec3(luma), combined, float(1.10));

      const actTint = mix(
        vec3(0.97, 1.00, 1.04),
        vec3(1.03, 0.99, 0.96),
        uWarmGrade.mul(0.65)
      );
      let graded = vibrant.mul(actTint);

      graded = graded.add(
        vec3(-0.006, 0.014, 0.020).mul(uAuroraGrade).mul(float(1.0).sub(clamp(luma, 0.0, 1.0)))
      );

      // Speed-Ramp & Mesosphere Edge Spectral Halation / Chromatic Fringe (zero extra texture fetch overhead!)
      const fringePow = edgeMask.mul(edgeMask).mul(uAberration);
      const radialDirX = clamp(pUv.x.sub(0.5).mul(2.0), -1.0, 1.0);
      const chromaShift = vec3(
        radialDirX.mul(0.055),
        float(-0.010),
        radialDirX.negate().mul(0.065)
      ).mul(fringePow).mul(float(0.35).add(clamp(luma, 0.0, 1.4)));
      graded = graded.add(chromaShift);

      // Kodak Vision3 500T Optical Halation (delicate warm red-amber film-base glow strictly on HDR > 1.18 peaks)
      const bloomLuma = dot(bloomPass.rgb, vec3(0.2126, 0.7152, 0.0722));
      const halationMask = smoothstep(0.18, 0.95, bloomLuma);
      const kodakHalation = vec3(0.22, 0.075, 0.020).mul(halationMask).mul(bloomLuma);
      graded = graded.add(kodakHalation);

      // Restrained Astrophysical Solar Ocular Radiance (preserves deep black shadow contrast!)
      const glareSq = uSunGlare.mul(uSunGlare);
      const ocularVeil = vec3(0.11, 0.085, 0.045)
        .mul(glareSq)
        .mul(float(0.30).add(edgeMask.mul(0.70)));
      const thermalHighlight = vec3(0.18, 0.14, 0.08)
        .mul(glareSq)
        .mul(smoothstep(0.85, 1.85, luma));
      graded = graded.add(ocularVeil).add(thermalHighlight);

      const safeCol = max(vec3(0.0), graded);
      const softRoll = safeCol.div(
        vec3(1.0).add(max(safeCol.sub(vec3(0.86)), vec3(0.0)).mul(0.42))
      );

      const vig = float(1.0).sub(smoothstep(0.56, 1.28, edgeDist));
      let finalRgb = softRoll.mul(mix(float(0.84), float(1.0), vig));

      // IMAX 70mm Organic Micro Film Grain (1.6% fine grain eliminates 8-bit sky banding!)
      const grainSeed = dot(
        pUv.add(vec2(fract(uPostTime.mul(0.73)), fract(uPostTime.mul(1.17)))),
        vec2(12.9898, 78.233)
      );
      const filmGrain = fract(sin(grainSeed).mul(43758.5453)).sub(0.5);
      const grainWeight = mix(float(0.018), float(0.011), clamp(luma, 0.0, 1.0));
      finalRgb = max(vec3(0.0), finalRgb.add(vec3(filmGrain.mul(grainWeight))));

      postProcessing.outputNode = vec4(finalRgb, float(1.0));
    } catch (postErr) {
      console.warn('[organ cloud 2.0] TSL PostProcessing unavailable, falling back to direct render:', postErr);
      postProcessing = null;
      bloomPass = null;
    }
  }

  // --------------------------------------------------------------------------
  // 4D. Dynamic 3-Tier Quality Profile Switcher ('ultra' <-> 'high' <-> 'eco')
  // --------------------------------------------------------------------------
  function applyQualityProfile(tierOrUltra) {
    activeTier = normalizeTier(tierOrUltra);
    activeSpec = getTierSpec(activeTier);
    state.qualityTier = activeTier;
    state.ultra = activeTier === 'ultra';

    const w = hostEl.clientWidth || window.innerWidth || 1024;
    const h = hostEl.clientHeight || window.innerHeight || 768;
    effectiveDpr = computeAdaptiveDpr(w, h, activeTier);

    renderer.setPixelRatio(effectiveDpr);
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = activeSpec.enableShadows;
    sunLight.castShadow = activeSpec.enableShadows;

    if (activeSpec.enableShadows && sunLight.shadow.mapSize.width !== activeSpec.shadowMapSize) {
      sunLight.shadow.mapSize.set(activeSpec.shadowMapSize, activeSpec.shadowMapSize);
      if (sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
      }
      sunLight.shadow.needsUpdate = true;
    }

    if (bloomPass) {
      bloomPass.strength.value = activeSpec.bloomStrength;
      bloomPass.radius.value = activeSpec.bloomRadius;
      bloomPass.threshold.value = activeSpec.bloomThreshold;
    }

    const tag = document.getElementById('engineTagSub');
    if (tag) {
      tag.textContent = isWebGPU
        ? `RAJAVITHI HOSPITAL COE • WEBGPU ${activeTier.toUpperCase()} ENGINE`
        : `RAJAVITHI HOSPITAL COE • ${activeTier.toUpperCase()} ENGINE (WEBGL2)`;
    }

    return activeSpec;
  }

  /**
   * Called after the GO-Gate warmup micro-benchmark measures real GPU frame ms
   * on BOTH PC and Smartphone. Automatically steps down if frame time is high.
   */
  function applyBenchmarkAdjustment(avgFrameMs) {
    if (!Number.isFinite(avgFrameMs) || avgFrameMs <= 0) return activeTier;
    const ultraLimit = isSmartphoneDevice ? 28.0 : 25.0;
    const highLimit = isSmartphoneDevice ? 42.0 : 38.0;

    if (activeTier === 'ultra' && avgFrameMs > ultraLimit) {
      const next = avgFrameMs > highLimit ? 'eco' : 'high';
      console.warn(`[renderer] GO-Gate benchmark (${avgFrameMs.toFixed(1)}ms) -> auto-tuning ${next.toUpperCase()}`);
      applyQualityProfile(next);
    } else if (activeTier === 'high' && avgFrameMs > highLimit) {
      console.warn(`[renderer] GO-Gate benchmark (${avgFrameMs.toFixed(1)}ms) -> auto-tuning ECO`);
      applyQualityProfile('eco');
    }
    return activeTier;
  }

  // --------------------------------------------------------------------------
  // 4E. Unified Single-Sun IMAX Act Lighting Controller (OGS -> Orbit -> Everest)
  // --------------------------------------------------------------------------
  function updateActLighting({
    dronePos,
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

    if (dronePos) {
      sunLight.target.position.copy(dronePos);
      sunLight.position.copy(dronePos).addScaledVector(activeSunDir, 34.0);
      sunLight.target.updateMatrixWorld();

      // In LEO Space (spc -> 1.0), move fillLight strictly BELOW the spacecraft so
      // subtle blue Earthshine kisses ONLY the nadir-facing underside while upper shadow sides stay pitch-black!
      tmpFillOffset.set(
        -6.0 * (1.0 - spc * 0.96),
        -3.5 - spc * 18.5 - heat * 2.5,
        4.0 * (1.0 - spc * 0.88)
      );
      fillLight.target.position.copy(dronePos);
      fillLight.position.copy(dronePos).add(tmpFillOffset);
      fillLight.target.updateMatrixWorld();
    }

    tmpSunCol.copy(cSunAlpineDay).lerp(cSunAlpenglow, sunS);
    tmpSunCol.lerp(cSunVacuum, spc * 0.96);
    tmpSunCol.lerp(cSunAurora, aur * 0.65);
    sunLight.color.copy(tmpSunCol);
    // Keep sunLight.castShadow constant during playback (toggling castShadow mid-flight
    // forces WebGPU r172 pipeline recompilation and stalls Android/Mobile GPUs at Layer 03->04!)
    // Harsh NASA directional orbital sunlight tuned to avoid blowing out white station modules (00:17–00:19)
    sunLight.intensity =
      (1.85 + sunS * 0.35 + spc * 0.95) * (1.0 - dark * 0.56) + aur * 0.45;

    tmpHemiSky.copy(cHemiSkyCobalt).lerp(cHemiSkyEverest, sunS);
    tmpHemiSky.lerp(cHemiSkySpace, spc);
    tmpHemiSky.lerp(cHemiSkyAurora, aur * 0.72);
    hemiLight.color.copy(tmpHemiSky);

    tmpHemiGnd.copy(cHemiGndSnow).lerp(cHemiGndSpace, spc);
    tmpHemiGnd.lerp(cHemiGndPlasma, heat * 0.85);
    tmpHemiGnd.lerp(cHemiGndAurora, aur * 0.72);
    hemiLight.groundColor.copy(tmpHemiGnd);
    // Collapse vacuum ambient fill by 97% in LEO space for authentic pitch-black zero-bounce shadows (00:15)
    hemiLight.intensity =
      (0.72 * (1.0 - spc * 0.97) + heat * 0.42) * (1.0 - dark * 0.40);

    tmpFillCol.copy(cFillSnowSky).lerp(cFillEarthshine, spc);
    tmpFillCol.lerp(cFillPlasma, heat * 0.92);
    tmpFillCol.lerp(cFillAurora, aur * 0.75);
    fillLight.color.copy(tmpFillCol);
    // Restrained nadir blue Earthshine (~0.36 in orbit) kissing only Earth-facing edges without lifting shadows
    fillLight.intensity =
      0.52 * (1.0 - spc) + spc * 0.36 + heat * 1.45 + aur * 0.35;
  }

    tmpSunCol.copy(cSunAlpineDay).lerp(cSunAlpenglow, sunS);
    tmpSunCol.lerp(cSunVacuum, spc * 0.96);
    tmpSunCol.lerp(cSunAurora, aur * 0.65);
    sunLight.color.copy(tmpSunCol);
    // Keep sunLight.castShadow constant during playback (toggling castShadow mid-flight
    // forces WebGPU r172 pipeline recompilation and stalls Android/Mobile GPUs at Layer 03->04!)
    // NASA / IMAX High-Contrast Orbital Sunlight: blazing stark white key light on lit flank
    sunLight.intensity =
      (1.85 + sunS * 0.35 + spc * 1.80) * (1.0 - dark * 0.56) + aur * 0.45;

    tmpHemiSky.copy(cHemiSkyCobalt).lerp(cHemiSkyEverest, sunS);
    tmpHemiSky.lerp(cHemiSkySpace, spc);
    tmpHemiSky.lerp(cHemiSkyAurora, aur * 0.72);
    hemiLight.color.copy(tmpHemiSky);

    tmpHemiGnd.copy(cHemiGndSnow).lerp(cHemiGndSpace, spc);
    tmpHemiGnd.lerp(cHemiGndPlasma, heat * 0.85);
    tmpHemiGnd.lerp(cHemiGndAurora, aur * 0.72);
    hemiLight.groundColor.copy(tmpHemiGnd);
    // Collapse vacuum ambient fill by 88% in space so unlit faces exhibit true NASA deep-space contrast
    hemiLight.intensity =
      (0.72 * (1.0 - spc * 0.88) + heat * 0.42) * (1.0 - dark * 0.40);

    tmpFillCol.copy(cFillSnowSky).lerp(cFillEarthshine, spc);
    tmpFillCol.lerp(cFillPlasma, heat * 0.92);
    tmpFillCol.lerp(cFillAurora, aur * 0.75);
    fillLight.color.copy(tmpFillCol);
    fillLight.intensity =
      0.52 * (1.0 - spc * 0.45) + spc * 0.72 + heat * 1.45 + aur * 0.35;
  }

  // --------------------------------------------------------------------------
  // 4F. Unified Frame Render (Self-Healing PostProcessing + Auto Lag Governor)
  // --------------------------------------------------------------------------
  let lastRenderPerfMs = 0;
  let slowFrameStreak = 0;

  function renderFrame({
    darkFactor = 0.0,
    auroraEnv = 0.0,
    warmGrade = 1.0,
    spaceMode = 0.0,
    aberration = 0.0,
    macroDof = 0.0,
    sunGlare = 0.0,
    timeSec = 0.0
  } = {}) {
    const nowPerf = performance.now();
    if (lastRenderPerfMs > 0) {
      const frameMs = nowPerf - lastRenderPerfMs;
      const lagLimitMs = isSmartphoneDevice ? 38.0 : 34.0;
      if (frameMs > lagLimitMs && frameMs < 400) {
        slowFrameStreak += 1;
        if (slowFrameStreak >= 45 && !state.userOverrodeQuality && activeTier !== 'eco') {
          slowFrameStreak = 0;
          const nextTier = activeTier === 'ultra' ? 'high' : 'eco';
          console.warn(
            `[renderer] Sustained slow frames (${frameMs.toFixed(1)}ms) -> auto-stepping to ${nextTier.toUpperCase()}`
          );
          if (nextTier !== 'ultra') {
            postProcessing = null;
            bloomPass = null;
          }
          applyQualityProfile(nextTier);
        }
      } else if (frameMs < 24) {
        slowFrameStreak = Math.max(0, slowFrameStreak - 2);
      }
    }
    lastRenderPerfMs = nowPerf;

    if (activeTier === 'ultra' && activeSpec.enableBloom && postProcessing && bloomPass && !isMobileDevice) {
      try {
        uWarmGrade.value = warmGrade;
        uAuroraGrade.value = auroraEnv;
        uDarkFactor.value = darkFactor;
        uPostTime.value = timeSec || nowPerf * 0.001;
        uAberration.value = Math.max(0.0, Math.min(1.0, Number(aberration) || 0.0));
        uMacroDof.value = Math.max(0.0, Math.min(1.0, Number(macroDof) || 0.0));
        uSunGlare.value = Math.max(0.0, Math.min(1.0, Number(sunGlare) || 0.0));

        const spc = Math.max(0.0, Math.min(1.0, spaceMode));
        const glareBoost = uSunGlare.value * uSunGlare.value;
        // High-Threshold Selective HDR Bloom in LEO Space (threshold 1.08):
        // Prevents white space station hulls from blooming into glare (00:17–00:19) while
        // keeping white-hot 1,550 nm laser cores (>3.0 HDR) & solar photosphere (>4.5 HDR) crisp!
        bloomPass.threshold.value = 0.96 + spc * 0.12 - darkFactor * 0.14 - glareBoost * 0.04;
        bloomPass.strength.value = Math.min(
          0.52,
          0.20 + spc * 0.06 + auroraEnv * 0.14 + darkFactor * 0.16 + uMacroDof.value * 0.06 + glareBoost * 0.12
        );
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
    effectiveDpr = computeAdaptiveDpr(w, h, activeTier);
    camera.aspect = w / Math.max(1, h);
    if (state.phase === 'studio_idle' || state.phase === 'pearl_gate') {
      camera.fov = getResponsiveFov(40, hostEl);
    }
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(effectiveDpr);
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
    getQualityTier: () => activeTier,
    getViewportAspect: () => getViewportAspect(hostEl),
    getResponsiveFov: (baseFov) => getResponsiveFov(baseFov, hostEl),
    applyQualityProfile,
    applyBenchmarkAdjustment,
    updateActLighting,
    renderFrame,
    resize,
    dispose
  };
}
