/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/engine/renderer.js (Module 4 of 10 — 100% Complete Full Core)
 * Build   : BUILD 20:53 (?v=20261231-0850 — Cinematic Golden-Hour Backlit
 *           Lighting & Grade strictly for 1989 Paper Airplane Prologue;
 *           All 2027 Everest, Space, Diamond & ECO Fast Path 100% Untouched!)
 * Features: 1. 100% Standalone Full File — Zero external webgpuPerfCore.js dependency
 *           2. Adapter feature/limit inspection + WebGL2 fallback + device.lost
 *           3. Built-in Zero-GC FramePacingTracker (Avg/p95/p99) & ResizeObserver
 *           4. Async pipeline pre-compilation hooks (precompileSceneAsync &
 *              precompileObjectAsync) with ECO optional-light awareness
 *           5. Hard Sci-Fi Selective HDR Bloom (threshold 1.20+), Single Hard
 *              Space Sun (3.55), Pitch-Black Zero-Bounce Shadows & Cold Grade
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
  clamp
} from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { QUALITY_PROFILES } from '../config.js';

// Unified Master Sun Vector (+0.76, +0.27, -0.34) locked across Everest & Space scenes
export const UNIFIED_SUN_DIR = new THREE.Vector3(0.76, 0.27, -0.34).normalize();
// Low backlit golden sun vector used exclusively during 1989 Paper Airplane Prologue
export const GOLDEN_PROLOGUE_SUN_DIR = new THREE.Vector3(0.46, 0.145, -0.876).normalize();

// ============================================================================
// 1. BUILT-IN ZERO-GC FRAME PACING TRACKER, TIMESTAMP PROFILER & RESIZE GUARD
// ============================================================================
class InlineFramePacingTracker {
  constructor(windowSize = 240) {
    this.windowSize = Math.max(60, windowSize);
    this.samples = new Float64Array(this.windowSize);
    this.sortScratch = new Float64Array(this.windowSize);
    this.head = 0;
    this.filled = 0;
    this.frameStartMs = 0;
    this.lastSummaryMs = 0;
    this.pendingDispatches = 0;

    // Reusable pre-allocated stats struct (mutated in-place — zero GC)
    this.stats = {
      avgMs: 16.6,
      p95Ms: 16.6,
      p99Ms: 16.6,
      fps: 60,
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
      this.stats.avgMs = avg;
      this.stats.fps = Math.min(240, Math.max(1, Math.round(1000.0 / Math.max(1.0, avg))));
      this.stats.p95Ms = sub[Math.min(n - 1, Math.floor(n * 0.95))];
      this.stats.p99Ms = sub[Math.min(n - 1, Math.floor(n * 0.99))];
    }
  }

  getStatsRef() {
    return this.stats;
  }
}

class InlineGpuTimestampProfiler {
  constructor(device) {
    this.device = device || null;
    this.supported = Boolean(
      this.device &&
        this.device.features &&
        typeof this.device.features.has === 'function' &&
        this.device.features.has('timestamp-query')
    );
    this.querySet = null;
    this.resolveBuffer = null;
    this.readbackRing = [];
    this.timings = { computeMs: -1, mainMs: -1, postMs: -1 };
  }

  dispose() {
    if (this.querySet) {
      try {
        this.querySet.destroy();
      } catch (_) {}
      this.querySet = null;
    }
    if (this.resolveBuffer) {
      try {
        this.resolveBuffer.destroy();
      } catch (_) {}
      this.resolveBuffer = null;
    }
    for (let i = 0; i < this.readbackRing.length; i++) {
      const rb = this.readbackRing[i];
      if (rb && rb.buffer) {
        try {
          rb.buffer.destroy();
        } catch (_) {}
      }
    }
    this.readbackRing.length = 0;
  }
}

function createInlineResizeController({
  hostEl,
  getMaxDpr = () => 1.75,
  getMinDpr = () => 0.82,
  getMaxTextureDim = () => 8192,
  onResize
}) {
  let lastW = -1;
  let lastH = -1;
  let lastDpr = -1;
  let observer = null;

  const evaluate = (force = false) => {
    if (!hostEl) return;
    const rawW = Math.floor(hostEl.clientWidth || window.innerWidth || 0);
    const rawH = Math.floor(hostEl.clientHeight || window.innerHeight || 0);
    if (rawW <= 0 || rawH <= 0) return;

    const maxTexDim = Math.max(1024, getMaxTextureDim());
    const maxDprCap = Math.min(2.0, Math.max(0.55, getMaxDpr()));
    const minDprFloor = Math.max(0.50, Math.min(1.0, getMinDpr()));
    const dprLimitForTex = maxTexDim / Math.max(rawW, rawH);
    const safeDpr = Math.max(
      minDprFloor,
      Math.min(window.devicePixelRatio || 1, maxDprCap, dprLimitForTex)
    );

    if (!force && rawW === lastW && rawH === lastH && Math.abs(safeDpr - lastDpr) < 0.01) {
      return;
    }
    lastW = rawW;
    lastH = rawH;
    lastDpr = safeDpr;
    if (typeof onResize === 'function') {
      onResize(rawW, rawH, safeDpr);
    }
  };

  if (typeof ResizeObserver !== 'undefined' && hostEl) {
    observer = new ResizeObserver(() => evaluate(false));
    observer.observe(hostEl);
  }
  const onWinResize = () => evaluate(false);
  window.addEventListener('resize', onWinResize, { passive: true });

  return {
    forceSync: () => evaluate(true),
    dispose() {
      if (observer) {
        try {
          observer.disconnect();
        } catch (_) {}
        observer = null;
      }
      window.removeEventListener('resize', onWinResize);
    }
  };
}

// ============================================================================
// 2. RESPONSIVE VIEWPORT ASPECT & PORTRAIT SMARTPHONE FOV HELPERS
// ============================================================================
export function getViewportAspect(hostEl) {
  const w = (hostEl && hostEl.clientWidth) || window.innerWidth || 1024;
  const h = (hostEl && hostEl.clientHeight) || window.innerHeight || 768;
  return w / Math.max(1, h);
}

export function getResponsiveFov(baseFov = 40, hostEl = null) {
  const aspect = getViewportAspect(hostEl);
  if (aspect >= 1.0) return baseFov;
  const portraitT = Math.max(0.0, Math.min(1.0, (1.0 - aspect) / 0.56));
  return Math.min(62, baseFov + portraitT * 15.0);
}

// ============================================================================
// 3. SAFE INLINE ERROR BOUNDARY (ZERO alert() / confirm())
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
// 4. PROACTIVE PC + TABLET + SMARTPHONE WEBGPU TIER DETECTOR
// ============================================================================
export async function detectDevicePerformanceTier() {
  const ua = navigator.userAgent || '';
  const minSide = Math.min(window.innerWidth || 1024, window.innerHeight || 768);
  const maxSide = Math.max(window.innerWidth || 1024, window.innerHeight || 768);
  const touchPoints = Number(navigator.maxTouchPoints) || 0;

  const isIPadOS = /Macintosh/i.test(ua) && touchPoints > 1;
  const isIPhone = /iPhone|iPod/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isTablet =
    isIPadOS || /iPad|Tablet|PlayBook|Silk/i.test(ua) || (isAndroid && !/Mobile/i.test(ua));
  const isSmartphone =
    isIPhone || (isAndroid && /Mobile/i.test(ua)) || (!isTablet && minSide < 680 && touchPoints > 0);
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

  if (
    typeof navigator !== 'undefined' &&
    navigator.gpu &&
    typeof navigator.gpu.requestAdapter === 'function'
  ) {
    try {
      const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
      if (adapter) {
        hasWebGPU = true;
        isSoftwareGpu = Boolean(adapter.isFallbackAdapter);
        if (adapter.limits) {
          if (adapter.limits.maxTextureDimension2D) {
            maxTexDim = adapter.limits.maxTextureDimension2D;
          }
          if (adapter.limits.maxBufferSize) maxBufferSize = adapter.limits.maxBufferSize;
        }
        const info =
          adapter.info ||
          (typeof adapter.requestAdapterInfo === 'function'
            ? await adapter.requestAdapterInfo().catch(() => null)
            : null);
        if (info) {
          gpuLabel = [info.vendor, info.architecture, info.description]
            .filter(Boolean)
            .join(' ')
            .trim();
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
        if (dbg) gpuLabel = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '').trim();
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

  const isDiscreteDesktopGpu =
    /apple\s*m[1-9]|rtx\s*[2-5]\d{3}|gtx\s*1[06]\d{2}|radeon\s*rx|arc\s*[ab]\d|radeon\s*[678]80m/i.test(
      gpuLow
    );

  // Conservative PC baseline prevents integrated/unknown office PCs from jumping into ULTRA
  let score = isSmartphone ? 56 : isTablet ? 64 : 62;
  if (hasWebGPU) score += 12;
  else if (!isMobile && !isDiscreteDesktopGpu) score -= 14; // WebGL2 fallback on integrated PC -> ECO
  if (isSoftwareGpu) score -= 58;

  if (isDiscreteDesktopGpu) {
    score += 24;
  } else if (
    /adreno\s*\(tm\)\s*[78]\d{2}|immortalis|mali-g7[12]\d|xclipse\s*9[2-9]\d|apple\s*a1[6-9]|apple\s*a2\d/i.test(
      gpuLow
    )
  ) {
    score += 18;
  } else if (/^apple\s*gpu$/i.test(gpuLow) || isIPhone || isIPadOS) {
    if (hasWebGPU && maxTexDim >= 8192) score += isIPadOS ? 18 : 16;
    else if (dpr >= 3 && maxSide >= 812) score += 10;
    else score -= 8;
  } else if (
    /iris\s*xe|radeon\s*pro|radeon\s*vega|adreno\s*\(tm\)\s*6[4-9]\d|mali-g7[789]|mali-g6[18]\d/i.test(
      gpuLow
    )
  ) {
    score += 4;
  } else if (
    /intel.*uhd|intel.*hd\s*graphics|intel.*graphics|adreno\s*\(tm\)\s*[345]\d{2}|adreno\s*\(tm\)\s*6[012]\d|mali-g5\d|mali-t\d|powervr/i.test(
      gpuLow
    )
  ) {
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
  const ecoThreshold = isSmartphone ? 52 : isTablet ? 50 : 52;
  if (!isSoftwareGpu && score >= ultraThreshold) tier = 'ultra';
  else if (isSoftwareGpu || score < ecoThreshold || (isSmartphone && memGb <= 3)) tier = 'eco';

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
    gpuName: `${deviceTag} • ${cleanedGpu}`
  };
}

// ============================================================================
// 5. WEBGPU ULTRA RENDERER, TSL POST-PROCESSING & UNIFIED IMAX LIGHT RIG
// ============================================================================
export async function createWebGPUUltraEngine({ hostEl, state, onDeviceLost = null }) {
  if (!hostEl) {
    throw new Error('Missing #stageHost container element.');
  }

  const width = hostEl.clientWidth || window.innerWidth || 1024;
  const height = hostEl.clientHeight || window.innerHeight || 768;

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

  const syncHtmlQualityAttr = (tier) => {
    try {
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.setAttribute('data-quality', tier);
      }
    } catch (_) {}
  };
  syncHtmlQualityAttr(activeTier);

  const safeProfiles = QUALITY_PROFILES || {};
  const getTierSpec = (tier) => {
    if (tier === 'eco') {
      // Strictly trimmed ECO budget for integrated/older office PCs & entry phones:
      // 1920x1080 scales cleanly to ~1066x600 (640k px -> 54% less fill-rate!),
      // zero Shadow Map overhead, zero HDR Bloom. HIGH & ULTRA remain 100% untouched!
      return {
        dprCap: isSmartphoneDevice ? 0.90 : 0.85,
        dprFloor: 0.55,
        maxPixels: isSmartphoneDevice ? 540000 : isMobileDevice ? 680000 : 640000,
        shadowMapSize: 512,
        enableShadows: false,
        enableBloom: false,
        bloomStrength: 0.0,
        bloomRadius: 0.25,
        bloomThreshold: 1.20
      };
    }
    if (tier === 'high') {
      return {
        dprCap: isSmartphoneDevice ? 1.15 : isMobileDevice ? 1.30 : 1.5,
        dprFloor: 0.82,
        maxPixels: isSmartphoneDevice ? 880000 : isMobileDevice ? 1400000 : 2073600,
        shadowMapSize: isMobileDevice ? 768 : 1024,
        enableShadows: !isSmartphoneDevice,
        enableBloom: false,
        bloomStrength: (safeProfiles.high && safeProfiles.high.bloomStrength) || 0.0,
        bloomRadius: (safeProfiles.high && safeProfiles.high.bloomRadius) || 0.35,
        bloomThreshold: 1.20
      };
    }
    return {
      dprCap: isSmartphoneDevice
        ? 1.35
        : isMobileDevice
          ? 1.50
          : Math.min(2.0, Math.max(1.75, (safeProfiles.ultra && safeProfiles.ultra.dprCap) || 2.0)),
      dprFloor: 0.82,
      maxPixels: isSmartphoneDevice ? 1150000 : isMobileDevice ? 1950000 : 3686400,
      shadowMapSize: isMobileDevice ? 1024 : 1536,
      enableShadows: !isSmartphoneDevice,
      enableBloom: !isMobileDevice,
      // Hard Sci-Fi Selective HDR Bloom: ONLY values > 1.20 (HDR laser core,
      // plasma entry flare & solar photosphere) bloom — Earth & spacecraft stay razor-sharp!
      bloomStrength: 0.48,
      bloomRadius: 0.54,
      bloomThreshold: 1.20
    };
  };

  const computeAdaptiveDpr = (w, h, tier) => {
    const spec = getTierSpec(tier);
    const rawDpr = window.devicePixelRatio || 1;
    const budgetDpr = Math.sqrt(spec.maxPixels / Math.max(1, w * h));
    const maxTexDpr = adapterMaxTexDim / Math.max(1, w, h);
    const floorDpr = typeof spec.dprFloor === 'number' ? spec.dprFloor : 0.82;
    return Math.max(floorDpr, Math.min(rawDpr, spec.dprCap, 2.0, budgetDpr, maxTexDpr));
  };

  let activeSpec = getTierSpec(activeTier);
  let effectiveDpr = computeAdaptiveDpr(width, height, activeTier);

  // --------------------------------------------------------------------------
  // 5A. Initialize WebGPURenderer with Automatic WebGL2 Fallback & device.lost
  //     (MSAA disabled strictly on mobile & ECO boot; HIGH/ULTRA PC keep MSAA)
  // --------------------------------------------------------------------------
  const useAntialias = !isMobileDevice && activeTier !== 'eco';
  let renderer = null;
  let isWebGPU = false;
  let gpuBackendLabel = 'WebGL2';
  let deviceLostFired = false;

  try {
    renderer = new THREE.WebGPURenderer({
      antialias: useAntialias,
      alpha: false,
      powerPreference: 'high-performance'
    });
    await renderer.init();
    isWebGPU = Boolean(renderer.backend && renderer.backend.isWebGPUBackend);
  } catch (webgpuErr) {
    console.warn('[renderer] WebGPU init fell back to WebGL2 backend:', webgpuErr);
    try {
      if (renderer && typeof renderer.dispose === 'function') renderer.dispose();
    } catch (_) {}
    renderer = new THREE.WebGPURenderer({
      forceWebGL: true,
      antialias: useAntialias,
      alpha: false,
      powerPreference: 'high-performance'
    });
    await renderer.init();
    isWebGPU = false;
  }

  gpuBackendLabel = isWebGPU ? 'WebGPU' : 'WebGL2';

  renderer.setPixelRatio(effectiveDpr);
  renderer.setSize(width, height);
  // ACESFilmic Tone Mapping preserves smooth highlight roll-off on overexposed HDR lasers
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = activeSpec.enableShadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.sortObjects = true;

  hostEl.innerHTML = '';
  hostEl.appendChild(renderer.domElement);

  const gpuDevice = (renderer.backend && renderer.backend.device) || null;
  if (gpuDevice && gpuDevice.lost && typeof gpuDevice.lost.then === 'function') {
    gpuDevice.lost.then((lossInfo) => {
      if (deviceLostFired) return;
      deviceLostFired = true;
      if (typeof onDeviceLost === 'function') {
        onDeviceLost(lossInfo || { message: 'WebGPU device lost' });
      }
    });
  }

  const perfTracker = new InlineFramePacingTracker(240);
  const gpuProfiler = new InlineGpuTimestampProfiler(gpuDevice);
  perfTracker.stats.timestampSupported = gpuProfiler.supported;

  // --------------------------------------------------------------------------
  // 5B. Master 3D Scene, Perspective Camera & Single-Sun Hard Sci-Fi Light Rig
  // --------------------------------------------------------------------------
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x040914);

  const camera = new THREE.PerspectiveCamera(
    getResponsiveFov(40, hostEl),
    width / Math.max(1, height),
    0.15,
    2200
  );
  // PerspectiveCamera (isCamera=true) ensures .lookAt() always aligns -Z forward!
  const dummyLookObj = new THREE.PerspectiveCamera();

  const activeSunDir = UNIFIED_SUN_DIR.clone();

  // Ambient Hemisphere Light (drops near zero ~0.011 in orbital vacuum for pitch-black space shadows)
  const hemiLight = new THREE.HemisphereLight(0xcde2f5, 0x98b4d0, 0.72);
  scene.add(hemiLight);

  // Primary Hard Sun Directional Light
  const sunLight = new THREE.DirectionalLight(0xfff4e4, 2.2);
  sunLight.position.copy(activeSunDir).multiplyScalar(64.0);
  sunLight.castShadow = activeSpec.enableShadows;
  sunLight.shadow.mapSize.set(activeSpec.shadowMapSize, activeSpec.shadowMapSize);
  sunLight.shadow.camera.near = 2.0;
  sunLight.shadow.camera.far = 140.0;
  sunLight.shadow.camera.left = -48.0;
  sunLight.shadow.camera.right = 48.0;
  sunLight.shadow.camera.top = 48.0;
  sunLight.shadow.camera.bottom = -48.0;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.025;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Secondary Directional Bounce Light (Alpine Snow Sky / Orbital Blue Earthshine from below)
  const fillLight = new THREE.DirectionalLight(0xb8d4ee, 0.52);
  fillLight.position.set(-12.0, -8.0, 10.0);
  fillLight.castShadow = false;
  scene.add(fillLight);
  scene.add(fillLight.target);

  // Helper: gates optional decorative PointLights cleanly OFF in ECO mode
  function syncEcoOptionalLights(tier) {
    const isEcoTier = tier === 'eco';
    scene.traverse((obj) => {
      if (obj && obj.userData && obj.userData.ecoOptional) {
        obj.visible = !isEcoTier;
      }
    });
  }

  // Pre-allocated Scratch Vectors & Palettes (Zero Per-Frame GC Allocations!)
  const tmpFillOffset = new THREE.Vector3();
  const tmpSunCol = new THREE.Color();
  const cSunAlpineDay = new THREE.Color(0xfff6ea);
  const cSunAlpenglow = new THREE.Color(0xffe1c2);
  const cSunGoldenPrologue = new THREE.Color(0xffcc7a);
  const cSunVacuum = new THREE.Color(0xffffff);
  const cSunAurora = new THREE.Color(0xbef2ff);

  const tmpHemiSky = new THREE.Color();
  const cHemiSkyCobalt = new THREE.Color(0x6fa8dc);
  const cHemiSkyEverest = new THREE.Color(0xcde2f5);
  const cHemiSkyGolden = new THREE.Color(0x8fa1b5);
  const cHemiSkySpace = new THREE.Color(0x040b18);
  const cHemiSkyAurora = new THREE.Color(0x34d399);

  const tmpHemiGnd = new THREE.Color();
  const cHemiGndSnow = new THREE.Color(0x98b4d0);
  const cHemiGndGolden = new THREE.Color(0x221b16);
  const cHemiGndSpace = new THREE.Color(0x061024);
  const cHemiGndPlasma = new THREE.Color(0xff9438);
  const cHemiGndAurora = new THREE.Color(0x0f3b4c);

  const tmpFillCol = new THREE.Color();
  const cFillSnowSky = new THREE.Color(0xb8d4ee);
  const cFillGoldenCool = new THREE.Color(0x6d8aa8);
  const cFillEarthshine = new THREE.Color(0x3b82f6);
  const cFillPlasma = new THREE.Color(0xff9b42);
  const cFillAurora = new THREE.Color(0x38bdf8);

  // --------------------------------------------------------------------------
  // 5C. TSL Post-Processing Graph (PC Desktop Ultra • Hard Sci-Fi Selective HDR)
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
      const goldenCinemaTint = vec3(1.06, 0.98, 0.86);
      const dayGradedTint = mix(alpineTint, goldenCinemaTint, uGoldenGrade);
      // Cold steel-blue shadow tint strictly in orbital vacuum
      const coldSpaceTint = vec3(0.92, 0.97, 1.06);
      const actTint = mix(dayGradedTint, coldSpaceTint, uSpaceGrade);
      let graded = vibrant.mul(actTint);

      // Cinematic Shadow Crush Toe in orbital space AND subtle chiaroscuro toe in 1989 Golden Prologue
      const spaceShadowToe = smoothstep(0.0, 0.34, luma);
      const spaceContrastScale = mix(float(0.76), float(1.06), spaceShadowToe);
      const goldShadowToe = smoothstep(0.0, 0.28, luma);
      const goldContrastScale = mix(float(0.84), float(1.05), goldShadowToe);
      const shadowGradeScale = mix(
        mix(float(1.0), goldContrastScale, uGoldenGrade),
        spaceContrastScale,
        uSpaceGrade
      );
      graded = graded.mul(shadowGradeScale);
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

      const safeCol = max(vec3(0.0), graded);
      const softRoll = safeCol.div(
        vec3(1.0).add(max(safeCol.sub(vec3(0.86)), vec3(0.0)).mul(0.42))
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
    } catch (postErr) {
      console.warn('[renderer] TSL PostProcessing unavailable, using direct render:', postErr);
      postProcessing = null;
      bloomPass = null;
    }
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

    syncEcoOptionalLights(activeTier);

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

  function applyBenchmarkAdjustment(avgFrameMs) {
    if (!Number.isFinite(avgFrameMs) || avgFrameMs <= 0) return activeTier;
    const ultraLimit = isSmartphoneDevice ? 28.0 : 25.0;
    const highLimit = isSmartphoneDevice ? 42.0 : 38.0;

    if (activeTier === 'ultra' && avgFrameMs > ultraLimit) {
      applyQualityProfile(avgFrameMs > highLimit ? 'eco' : 'high');
    } else if (activeTier === 'high' && avgFrameMs > highLimit) {
      applyQualityProfile('eco');
    }
    return activeTier;
  }

  // --------------------------------------------------------------------------
  // 5E. Unified Single-Sun Hard Sci-Fi IMAX Act Lighting Controller
  // --------------------------------------------------------------------------
  function updateActLighting(opts) {
    const dronePos = opts ? opts.dronePos : null;
    const sunsetStr = opts && typeof opts.sunsetStr === 'number' ? opts.sunsetStr : 1.0;
    const auroraEnv = opts && typeof opts.auroraEnv === 'number' ? opts.auroraEnv : 0.0;
    const spaceMode = opts && typeof opts.spaceMode === 'number' ? opts.spaceMode : 0.0;
    const reentryHeat = opts && typeof opts.reentryHeat === 'number' ? opts.reentryHeat : 0.0;
    const darkFactor = opts && typeof opts.darkFactor === 'number' ? opts.darkFactor : 0.0;
    const goldenPrologue =
      opts && typeof opts.goldenPrologue === 'number' ? opts.goldenPrologue : 0.0;

    const sunS = Math.max(0.0, Math.min(1.0, sunsetStr));
    const aur = Math.max(0.0, Math.min(1.0, auroraEnv));
    const spc = Math.max(0.0, Math.min(1.0, spaceMode));
    const heat = Math.max(0.0, Math.min(1.0, reentryHeat));
    const dark = Math.max(0.0, Math.min(1.0, darkFactor));
    const gold = Math.max(0.0, Math.min(1.0, goldenPrologue)) * (1.0 - spc);

    activeSunDir.copy(UNIFIED_SUN_DIR);
    if (gold > 0.001) {
      activeSunDir.lerp(GOLDEN_PROLOGUE_SUN_DIR, gold).normalize();
    }

    if (dronePos) {
      sunLight.target.position.copy(dronePos);
      sunLight.position.copy(dronePos).addScaledVector(activeSunDir, 34.0);
      sunLight.target.updateMatrixWorld();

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
    if (gold > 0.001) tmpSunCol.lerp(cSunGoldenPrologue, gold);
    tmpSunCol.lerp(cSunVacuum, spc * 0.98);
    tmpSunCol.lerp(cSunAurora, aur * 0.65);
    sunLight.color.copy(tmpSunCol);
    // Hard Sci-Fi Single Hard Sun in orbital vacuum; warm backlit sun strictly during 1989 Prologue
    sunLight.intensity =
      (1.85 + sunS * 0.35 + gold * 0.55 + spc * 1.35) * (1.0 - dark * 0.56) + aur * 0.45;

    tmpHemiSky.copy(cHemiSkyCobalt).lerp(cHemiSkyEverest, sunS);
    if (gold > 0.001) tmpHemiSky.lerp(cHemiSkyGolden, gold);
    tmpHemiSky.lerp(cHemiSkySpace, spc);
    tmpHemiSky.lerp(cHemiSkyAurora, aur * 0.72);
    hemiLight.color.copy(tmpHemiSky);

    tmpHemiGnd.copy(cHemiGndSnow);
    if (gold > 0.001) tmpHemiGnd.lerp(cHemiGndGolden, gold);
    tmpHemiGnd.lerp(cHemiGndSpace, spc);
    tmpHemiGnd.lerp(cHemiGndPlasma, heat * 0.85);
    tmpHemiGnd.lerp(cHemiGndAurora, aur * 0.72);
    hemiLight.groundColor.copy(tmpHemiGnd);
    // Drop ambient light near zero (~0.007) in space vacuum; crush ambient slightly in 1989 for drama
    hemiLight.intensity =
      (0.72 * (1.0 - gold * 0.52) * (1.0 - spc * 0.99) + heat * 0.42) * (1.0 - dark * 0.40);

    tmpFillCol.copy(cFillSnowSky);
    if (gold > 0.001) tmpFillCol.lerp(cFillGoldenCool, gold);
    tmpFillCol.lerp(cFillEarthshine, spc);
    tmpFillCol.lerp(cFillPlasma, heat * 0.92);
    tmpFillCol.lerp(cFillAurora, aur * 0.75);
    fillLight.color.copy(tmpFillCol);
    // Restrained directional blue Earthshine rim strictly from below (keeps shadow sides rich & deep)
    fillLight.intensity =
      0.52 * (1.0 - gold * 0.44) * (1.0 - spc) + spc * 0.16 + heat * 1.45 + aur * 0.35;

    // Deeply dim IBL environment reflection in orbital vacuum (1.0 on Everest -> 0.10 in Space)
    scene.environmentIntensity = Math.max(
      0.09,
      Math.min(1.0, (1.0 - gold * 0.32) * (1.0 - spc * 0.90) - dark * 0.36 + aur * 0.10)
    );

    // Subtle IMAX orbital exposure trim (0.93 in space, 1.0 on Everest, 1.03 in 1989 Golden Backlit)
    renderer.toneMappingExposure = 1.0 + gold * 0.03 - spc * 0.07;
  }

    tmpSunCol.copy(cSunAlpineDay).lerp(cSunAlpenglow, sunS);
    tmpSunCol.lerp(cSunVacuum, spc * 0.98);
    tmpSunCol.lerp(cSunAurora, aur * 0.65);
    sunLight.color.copy(tmpSunCol);
    // Hard Sci-Fi Single Hard Sun in orbital vacuum (crisp sunlit highlights without blowing out white hulls)
    sunLight.intensity =
      (1.85 + sunS * 0.35 + spc * 1.35) * (1.0 - dark * 0.56) + aur * 0.45;

    tmpHemiSky.copy(cHemiSkyCobalt).lerp(cHemiSkyEverest, sunS);
    tmpHemiSky.lerp(cHemiSkySpace, spc);
    tmpHemiSky.lerp(cHemiSkyAurora, aur * 0.72);
    hemiLight.color.copy(tmpHemiSky);

    tmpHemiGnd.copy(cHemiGndSnow).lerp(cHemiGndSpace, spc);
    tmpHemiGnd.lerp(cHemiGndPlasma, heat * 0.85);
    tmpHemiGnd.lerp(cHemiGndAurora, aur * 0.72);
    hemiLight.groundColor.copy(tmpHemiGnd);
    // Drop ambient light near zero (~0.007) in space vacuum for true obsidian unlit spacecraft faces
    hemiLight.intensity =
      (0.72 * (1.0 - spc * 0.99) + heat * 0.42) * (1.0 - dark * 0.40);

    tmpFillCol.copy(cFillSnowSky).lerp(cFillEarthshine, spc);
    tmpFillCol.lerp(cFillPlasma, heat * 0.92);
    tmpFillCol.lerp(cFillAurora, aur * 0.75);
    fillLight.color.copy(tmpFillCol);
    // Restrained directional blue Earthshine rim strictly from below (keeps shadow sides rich & deep)
    fillLight.intensity =
      0.52 * (1.0 - spc) + spc * 0.16 + heat * 1.45 + aur * 0.35;

    // Deeply dim IBL environment reflection in orbital vacuum (1.0 on Everest -> 0.10 in Space)
    // Preserves bright alpine snow bounce on Mount Everest while restoring IMAX Hard Sci-Fi
    // metallic depth & crisp terminator shadows on Space Data Center & EVA astronaut
    scene.environmentIntensity = Math.max(
      0.09,
      Math.min(1.0, 1.0 - spc * 0.90 - dark * 0.36 + aur * 0.10)
    );

    // Subtle IMAX orbital exposure trim (0.93 in space, 1.0 on Everest) works on ALL tiers including Mobile!
    renderer.toneMappingExposure = 1.0 - spc * 0.07;
  }

  // --------------------------------------------------------------------------
  // 5F. Unified Frame Render (Time-Based Auto-Downgrade + Frame Pacing Tracker)
  // --------------------------------------------------------------------------
  let lastRenderPerfMs = 0;
  let slowAccumMs = 0;

  const handleAsyncPostErr = (asyncPostErr) => {
    console.warn('[renderer] Async PostProcessing fallback -> direct render:', asyncPostErr);
    postProcessing = null;
    bloomPass = null;
  };
  const handleAsyncDirectErr = (asyncDirectErr) => {
    console.warn('[renderer] Direct WebGPU frame notice:', asyncDirectErr);
  };

  function renderFrame(opts) {
    if (deviceLostFired) return;

    const darkFactor = opts && typeof opts.darkFactor === 'number' ? opts.darkFactor : 0.0;
    const auroraEnv = opts && typeof opts.auroraEnv === 'number' ? opts.auroraEnv : 0.0;
    const warmGrade = opts && typeof opts.warmGrade === 'number' ? opts.warmGrade : 1.0;
    const goldenGrade = opts && typeof opts.goldenGrade === 'number' ? opts.goldenGrade : 0.0;
    const spaceMode = opts && typeof opts.spaceMode === 'number' ? opts.spaceMode : 0.0;
    const aberration = opts && typeof opts.aberration === 'number' ? opts.aberration : 0.0;
    const macroDof = opts && typeof opts.macroDof === 'number' ? opts.macroDof : 0.0;
    const sunGlare = opts && typeof opts.sunGlare === 'number' ? opts.sunGlare : 0.0;
    const timeSec = opts && typeof opts.timeSec === 'number' ? opts.timeSec : 0.0;

    const nowPerf = performance.now();
    const frameDeltaMs = lastRenderPerfMs > 0 ? nowPerf - lastRenderPerfMs : 16.6;
    if (lastRenderPerfMs > 0) {
      // Time-based auto-downgrade (~1.4s sustained lag below ~26 FPS drops down to ECO cleanly)
      const lagLimitMs = isSmartphoneDevice ? 32.0 : 38.0;
      if (frameDeltaMs > lagLimitMs && frameDeltaMs < 1500) {
        slowAccumMs += frameDeltaMs;
        if (slowAccumMs >= 1400 && !state.userOverrodeQuality && activeTier !== 'eco') {
          slowAccumMs = 0;
          const nextTier = activeTier === 'ultra' ? 'high' : 'eco';
          if (nextTier !== 'ultra') {
            postProcessing = null;
            bloomPass = null;
            bloomSwitchOn = false;
          }
          applyQualityProfile(nextTier);
        }
      } else if (frameDeltaMs < 25) {
        slowAccumMs = Math.max(0, slowAccumMs - frameDeltaMs * 1.5);
      }
    }
    lastRenderPerfMs = nowPerf;
    perfTracker.beginCpuEncode();

    const canBloom =
      activeTier === 'ultra' &&
      bloomSwitchOn &&
      activeSpec.enableBloom &&
      postProcessing &&
      bloomPass &&
      !isMobileDevice;

    if (canBloom) {
      try {
        uWarmGrade.value = warmGrade;
        uGoldenGrade.value = Math.max(0.0, Math.min(1.0, goldenGrade));
        uAuroraGrade.value = auroraEnv;
        uDarkFactor.value = darkFactor;
        uPostTime.value = timeSec || nowPerf * 0.001;
        uAberration.value = Math.max(0.0, Math.min(1.0, aberration));
        uMacroDof.value = Math.max(0.0, Math.min(1.0, macroDof));
        uSunGlare.value = Math.max(0.0, Math.min(1.0, sunGlare));

        const spc = Math.max(0.0, Math.min(1.0, spaceMode));
        uSpaceGrade.value = spc;
        const glareBoost = uSunGlare.value * uSunGlare.value;
        // Raised Selective HDR Bloom Threshold (1.50 in space) -> ONLY HDR lasers & flares bloom,
        // preventing sunlit white Space Data Center modules from blowing out into bright glare!
        bloomPass.threshold.value = 1.30 + spc * 0.20 - darkFactor * 0.18 - glareBoost * 0.04;
        bloomPass.strength.value = Math.min(
          0.62,
          0.34 +
            spc * 0.14 +
            auroraEnv * 0.14 +
            darkFactor * 0.16 +
            uMacroDof.value * 0.06 +
            glareBoost * 0.10
        );
        const postRes = postProcessing.render();
        if (postRes && typeof postRes.catch === 'function') {
          postRes.catch(handleAsyncPostErr);
        }
      } catch (postRenderErr) {
        handleAsyncPostErr(postRenderErr);
        const fallbackRes = renderer.render(scene, camera);
        if (fallbackRes && typeof fallbackRes.catch === 'function') {
          fallbackRes.catch(handleAsyncDirectErr);
        }
      }
    } else {
      try {
        const directRes = renderer.render(scene, camera);
        if (directRes && typeof directRes.catch === 'function') {
          directRes.catch(handleAsyncDirectErr);
        }
      } catch (directErr) {
        handleAsyncDirectErr(directErr);
      }
    }

    const rInfo = renderer.info && renderer.info.render;
    const drawCalls = rInfo ? rInfo.calls || 0 : 0;
    const triangles = rInfo ? rInfo.triangles || 0 : 0;
    perfTracker.endFrame(frameDeltaMs, drawCalls, triangles, performance.now());
  }

  /**
   * Pre-compiles ALL scene pipelines, WGSL shaders, CanvasTextures & GPUBindGroups
   * during the GO Gate while respecting ECO optional-light gating.
   */
  async function precompileSceneAsync(targetScene = scene, targetCamera = camera) {
    if (deviceLostFired) return;
    syncEcoOptionalLights(activeTier);
    const savedVis = [];
    const savedCulled = [];
    const savedScales = [];
    try {
      targetScene.traverse((obj) => {
        if (!obj) return;
        if (activeTier === 'eco' && obj.userData && obj.userData.ecoOptional) {
          obj.visible = false;
          return;
        }
        if (obj.visible === false) {
          savedVis.push(obj);
          obj.visible = true;
        }
        if (obj.frustumCulled === true) {
          savedCulled.push(obj);
          obj.frustumCulled = false;
        }
        if (
          obj.scale &&
          obj.scale.x < 0.01 &&
          obj.scale.y < 0.01 &&
          obj.scale.z < 0.01
        ) {
          savedScales.push({ obj, x: obj.scale.x, y: obj.scale.y, z: obj.scale.z });
          obj.scale.set(1.0, 1.0, 1.0);
        }
      });

      if (typeof renderer.compileAsync === 'function') {
        await renderer.compileAsync(targetScene, targetCamera);
      } else if (typeof renderer.compile === 'function') {
        renderer.compile(targetScene, targetCamera);
      }

      if (postProcessing && bloomPass && activeSpec.enableBloom && !isMobileDevice) {
        try {
          const ppRes = postProcessing.render();
          if (ppRes && typeof ppRes.then === 'function') {
            await ppRes;
          }
        } catch (_) {}
      }

      if (typeof renderer.renderAsync === 'function') {
        await renderer.renderAsync(targetScene, targetCamera);
      } else {
        const warmRes = renderer.render(targetScene, targetCamera);
        if (warmRes && typeof warmRes.then === 'function') {
          await warmRes;
        }
      }
    } catch (compileErr) {
      console.warn('[renderer] precompileSceneAsync notice:', compileErr);
    } finally {
      for (let i = 0; i < savedScales.length; i++) {
        const s = savedScales[i];
        s.obj.scale.set(s.x, s.y, s.z);
      }
      for (let i = 0; i < savedVis.length; i++) {
        savedVis[i].visible = false;
      }
      for (let i = 0; i < savedCulled.length; i++) {
        savedCulled[i].frustumCulled = true;
      }
    }
  }

  /** Pre-compiles a newly attached async .glb mesh before it enters the active frustum */
  async function precompileObjectAsync(obj, targetCamera = camera) {
    if (!obj || deviceLostFired) return;
    try {
      if (typeof renderer.compileAsync === 'function') {
        await renderer.compileAsync(obj, targetCamera, scene);
      }
    } catch (_) {}
  }

  function setRenderSwitches({ shadows, bloom: enableBloom } = {}) {
    if (typeof shadows === 'boolean') {
      shadowsSwitchOn = shadows && activeSpec.enableShadows;
      renderer.shadowMap.enabled = shadowsSwitchOn;
      sunLight.castShadow = shadowsSwitchOn;
    }
    if (typeof enableBloom === 'boolean') {
      bloomSwitchOn = enableBloom;
    }
  }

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
    renderer.setPixelRatio(effectiveDpr);
    renderer.setSize(w, h);
  };

  const resizeController = createInlineResizeController({
    hostEl,
    getMaxDpr: () =>
      computeAdaptiveDpr(hostEl.clientWidth || 1024, hostEl.clientHeight || 768, activeTier),
    getMinDpr: () => activeSpec.dprFloor || 0.82,
    getMaxTextureDim: () => adapterMaxTexDim,
    onResize: applyViewportSize
  });

  function resize() {
    resizeController.forceSync();
  }

  function dispose() {
    deviceLostFired = true;
    resizeController.dispose();
    gpuProfiler.dispose();
    try {
      if (sunLight.shadow && sunLight.shadow.map) {
        sunLight.shadow.map.dispose();
        sunLight.shadow.map = null;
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
    getDeviceCapabilities: () => ({
      isWebGPU,
      maxTextureDimension2D: adapterMaxTexDim,
      timestampQuery: gpuProfiler.supported,
      shaderF16: adapterSupportsF16,
      effectiveDpr
    }),
    getPerfStats: () => perfTracker.getStatsRef(),
    getQualityTier: () => activeTier,
    getViewportAspect: () => getViewportAspect(hostEl),
    getResponsiveFov: (baseFov) => getResponsiveFov(baseFov, hostEl),
    applyQualityProfile,
    applyBenchmarkAdjustment,
    precompileSceneAsync,
    precompileObjectAsync,
    setRenderSwitches,
    syncEcoOptionalLights: () => syncEcoOptionalLights(activeTier),
    updateActLighting,
    renderFrame,
    resize,
    dispose
  };
}
