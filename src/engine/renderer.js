/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.5 IMAX)
 * File    : src/engine/renderer.js (Module 1 of 7 — IMAX WebGPU Core & TSL Post-FX)
 * Build   : IMAX ULTRA UPGRADE (NASA Vacuum Contrast • Golden Alpenglow • HDR Laser Bloom)
 * Purpose : Proactive GO-Gate hardware & WebGPU tier detector for BOTH PC
 *           (Windows / macOS / Linux) and Smartphone / Tablet (iOS / iPadOS /
 *           Android), plus Three.js WebGPURenderer (automatic WebGL2 fallback),
 *           Dual-World IMAX Lighting Rig (Everest Alpenglow vs NASA Space Vacuum
 *           with Earthshine & Dynamic 1,550 nm Optical Laser Bounce Light),
 *           Selective HDR Bloom + Filmic Space Contrast TSL Post-FX, GO-Gate
 *           Micro-Benchmark tuning, Runtime Auto-Governor, and Error Boundary.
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
  return Math.min(64, baseFov + portraitT * 15.0);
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

export async function detectDevicePerformanceTier() {
  const ua = navigator.userAgent || '';
  const minSide = Math.min(window.innerWidth || 1024, window.innerHeight || 768);
  const maxSide = Math.max(window.innerWidth || 1024, window.innerHeight || 768);
  const touchPoints = Number(navigator.maxTouchPoints) || 0;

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

  if (typeof navigator !== 'undefined' && navigator.gpu && typeof navigator.gpu.requestAdapter === 'function') {
    try {
      const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
      if (adapter) {
        hasWebGPU = true;
        isSoftwareGpu = Boolean(adapter.isFallbackAdapter);
        if (adapter.limits) {
          if (adapter.limits.maxTextureDimension2D) maxTexDim = adapter.limits.maxTextureDimension2D;
          if (adapter.limits.maxBufferSize) maxBufferSize = adapter.limits.maxBufferSize;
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

  const gpuLow = gpuLabel.toLowerCase();
  if (/swiftshader|llvmpipe|software|basic render|angle.*warp|microsoft basic/i.test(gpuLow)) {
    isSoftwareGpu = true;
  }

  let score = isSmartphone ? 56 : isTablet ? 64 : 74;
  if (hasWebGPU) score += 12;
  if (isSoftwareGpu) score -= 58;

  if (/apple\s*m[1-9]|rtx\s*[2-5]\d{3}|gtx\s*1[06]\d{2}|radeon\s*rx|arc\s*[ab]\d|radeon\s*[678]80m/i.test(gpuLow)) {
    score += 20;
  } else if (/adreno\s*\(tm\)\s*[78]\d{2}|immortalis|mali-g7[12]\d|xclipse\s*9[2-9]\d|apple\s*a1[6-9]|apple\s*a2\d/i.test(gpuLow)) {
    score += 18;
  } else if (/^apple\s*gpu$/i.test(gpuLow) || isIPhone || isIPadOS) {
    if (hasWebGPU && maxTexDim >= 8192) {
      score += isIPadOS ? 18 : 16;
    } else if (dpr >= 3 && maxSide >= 812) {
      score += 10;
    } else {
      score -= 8;
    }
  } else if (/iris\s*xe|radeon\s*pro|radeon\s*vega|adreno\s*\(tm\)\s*6[4-9]\d|mali-g7[789]|mali-g6[18]\d/i.test(gpuLow)) {
    score += 6;
  } else if (/intel.*uhd|intel.*hd\s*graphics|adreno\s*\(tm\)\s*[345]\d{2}|adreno\s*\(tm\)\s*6[012]\d|mali-g5\d|mali-t\d|powervr/i.test(gpuLow)) {
    score -= 22;
  }

  if (cores >= 8) score += 6;
  else if (cores <= 4) score -= 10;

  if (memGb >= 8) score += 5;
  else if (memGb <= 3) score -= 18;
  else if (isSmartphone && memGb <= 4) score -= 8;

  if (maxTexDim < 4096) score -= 14;
  if (maxBufferSize > 0 && maxBufferSize < 256 * 1024 * 1024) score -= 10;
  if (prefersReducedMotion) score -= 8;

  score = Math.max(5, Math.min(100, Math.round(score)));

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
        .replace(/ANGLE\s*\([^,]+,\s*/i, '') .replace(/Direct3D.*$/i, '') .replace(/OpenGL.*$/i, '') .replace(/\)\s*$/, '')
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
// 4. IMAX HIGH-CONTRAST PROCEDURAL PBR ENVIRONMENT MAP (SPACE + EVEREST)
// ============================================================================

/**
 * Generates a high-contrast equirectangular IBL texture with a blazing solar
 * highlight, crisp stratospheric cobalt band, and deep shadowed nadir so
 * OGS Observatory domes, Gold MLI Foil satellites, and the Diamond Heart
 * exhibit sharp, cinematic specular reflections immediately.
 */
export function createIMAXEnvironmentMap() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const ctx = cv.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0.00, '#01040c'); // Deep stratospheric / cosmic zenith
  bg.addColorStop(0.24, '#081733');
  bg.addColorStop(0.45, '#3b6ea5'); // Crisp Rayleigh blue horizon
  bg.addColorStop(0.51, '#d8e9fa'); // Luminous alpine scatter band
  bg.addColorStop(0.58, '#28456c'); // Earthshine / glacial bounce
  bg.addColorStop(0.80, '#0c192e');
  bg.addColorStop(1.00, '#02050c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  // Razor-sharp solar specular hotspot aligned with UNIFIED_SUN_DIR
  const sun = ctx.createRadialGradient(784, 218, 4, 784, 218, 175);
  sun.addColorStop(0.00, 'rgba(255, 252, 244, 1.0)');
  sun.addColorStop(0.10, 'rgba(255, 232, 198, 0.94)');
  sun.addColorStop(0.32, 'rgba(255, 176, 118, 0.45)');
  sun.addColorStop(1.00, 'rgba(20, 48, 96, 0.0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle cyan Earthshine band at lower hemisphere for orbital metallic undersides
  const earthBounce = ctx.createRadialGradient(340, 385, 20, 340, 385, 260);
  earthBounce.addColorStop(0.00, 'rgba(56, 189, 248, 0.42)');
  earthBounce.addColorStop(0.50, 'rgba(30, 96, 178, 0.18)');
  earthBounce.addColorStop(1.00, 'rgba(4, 12, 28, 0.0)');
  ctx.fillStyle = earthBounce;
  ctx.fillRect(0, 0, 1024, 512);

  const tex = new THREE.CanvasTexture(cv);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 5. WEBGPU ULTRA RENDERER, TSL SELECTIVE HDR BLOOM & DUAL-WORLD IMAX LIGHT RIG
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
        enableShadows: !(detectedInfo && detectedInfo.isSoftwareGpu),
        enableBloom: false,
        bloomStrength: 0.0,
        bloomRadius: 0.25,
        bloomThreshold: 1.05
      };
    }
    if (tier === 'high') {
      return {
        dprCap: isSmartphoneDevice ? 1.18 : isMobileDevice ? 1.24 : 1.32,
        maxPixels: isSmartphoneDevice ? 1080000 : isMobileDevice ? 1280000 : 1650000,
        shadowMapSize: isSmartphoneDevice ? 1024 : 1024,
        enableShadows: true,
        enableBloom: false,
        bloomStrength: (QUALITY_PROFILES.high && QUALITY_PROFILES.high.bloomStrength) || 0.0,
        bloomRadius: (QUALITY_PROFILES.high && QUALITY_PROFILES.high.bloomRadius) || 0.35,
        bloomThreshold: (QUALITY_PROFILES.high && QUALITY_PROFILES.high.bloomThreshold) || 1.02
      };
    }
    // ULTRA Tier: Sharp 2048px shadows on PC + Selective HDR Bloom tuned for 1,550 nm Laser & Diamond
    return {
      dprCap: isSmartphoneDevice
        ? 1.35
        : isMobileDevice
          ? 1.45
          : Math.min(1.65, (QUALITY_PROFILES.ultra && QUALITY_PROFILES.ultra.dprCap) || 1.6),
      maxPixels: isSmartphoneDevice ? 1420000 : isMobileDevice ? 1720000 : 2500000,
      shadowMapSize: isSmartphoneDevice ? 1024 : 2048,
      enableShadows: true,
      // Enable Selective HDR Bloom on Desktop PC & Tablet Ultra (smartphones stay thermal-safe)
      enableBloom: !isSmartphoneDevice,
      bloomStrength: Math.max(0.28, (QUALITY_PROFILES.ultra && QUALITY_PROFILES.ultra.bloomStrength) || 0.30),
      bloomRadius: (QUALITY_PROFILES.ultra && QUALITY_PROFILES.ultra.bloomRadius) || 0.48,
      // High threshold (1.04) keeps snow crisp while letting HDR lasers (>2.0) bloom cinematically
      bloomThreshold: 1.04
    };
  };

  const computeAdaptiveDpr = (w, h, tier) => {
    const spec = getTierSpec(tier);
    const rawDpr = window.devicePixelRatio || 1;
    const budgetDpr = Math.sqrt(spec.maxPixels / Math.max(1, w * h));
    return Math.max(0.85, Math.min(rawDpr, spec.dprCap, budgetDpr));
  };

  let activeSpec = getTierSpec(activeTier);
  let effectiveDpr = computeAdaptiveDpr(width, height, activeTier);

  // --------------------------------------------------------------------------
  // 5A. Scene, Extended IMAX Cameras (far: 6500) & WebGPURenderer Bootstrap
  // --------------------------------------------------------------------------
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x02050e);

  const imaxEnvTex = createIMAXEnvironmentMap();
  scene.environment = imaxEnvTex;
  if ('environmentIntensity' in scene) {
    scene.environmentIntensity = 0.92;
  }

  // Extended far plane (6500) eliminates mid-screen Everest/Earth horizon slicing;
  // near plane (0.25) gives high depth precision to stop Z-fighting on OGS & satellites.
  const initFov = getResponsiveFov(40, hostEl);
  const camera = new THREE.PerspectiveCamera(initFov, width / Math.max(1, height), 0.25, 6500);
  const dummyLookObj = new THREE.PerspectiveCamera(initFov, 1, 0.25, 6500);

  const configureRenderer = (r) => {
    r.setPixelRatio(effectiveDpr);
    r.setSize(width, height);
    r.
