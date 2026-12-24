/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/droneAero.js (Module 6 of 10 — AERO-AI X1 "VALKYRIE"
 *           Unmanned Hypersonic Orbital-to-Atmospheric Lifting-Body UAV)
 * Purpose : Replaces the quadcopter with a hyper-realistic futuristic unmanned
 *           aerospace vehicle engineered for Low Earth Orbit deployment,
 *           Mach-18 atmospheric re-entry, and 8,848m Himalayan flight:
 *             • Blended-Wing Hypersonic Waverider Lifting-Body Airframe
 *             • Satin Pearl-Titanium Dorsal Composite Skin (seams, rivets, stencils)
 *             • Reinforced Carbon-Carbon (RCC) Hexagonal TPS Heat-Shield Belly
 *               with real-time incandescent thermal glow during Blazing Descent
 *             • Pressurized Dorsal Cryo-Organ Preservation Core Spine
 *             • Variable-Sweep Morphing Wings (Hypersonic Delta <-> Everest Wing)
 *             • Live-Articulated Elevons, Twin Canted V-Tails & Ruddervators
 *             • Dual Rear (-Z) 3D-Vectoring Plasma-Aerospike Engines + Mach Diamonds
 *             • Flush Dorsal Air-Breathing Scramjet/Turbofan Intake Doors & Fans
 *             • Retractable Aerospace Tricycle Landing Gear + Bay Doors
 *             • RCS Vernier Thrusters, Optical/LiDAR Chin Turret & Wingtip Contrails
 *           100% API-compatible with main.js, cameraDirector.js & spaceDataCenter.js
 *           and 100% WebGPU-safe (permanent pools using 0.0001 scale-fade).
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
  vec2,
  float,
  length,
  smoothstep,
  dot,
  fract,
  floor,
  mix
} from 'three/tsl';

// ============================================================================
// 1. PROCEDURAL HIMALAYAN ENV MAP & SHARED AEROSPACE PBR TEXTURES
// ============================================================================

export function createHimalayanEnvMap() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const ctx = cv.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0.00, '#07142e');
  bg.addColorStop(0.28, '#1b3b6f');
  bg.addColorStop(0.46, '#587aa6');
  bg.addColorStop(0.52, '#8faec9');
  bg.addColorStop(0.62, '#425d82');
  bg.addColorStop(0.82, '#1c2e48');
  bg.addColorStop(1.00, '#0c1628');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  const sunGlow = ctx.createRadialGradient(768, 236, 12, 768, 236, 256);
  sunGlow.addColorStop(0.00, 'rgba(255, 228, 198, 0.96)');
  sunGlow.addColorStop(0.28, 'rgba(246, 172, 126, 0.72)');
  sunGlow.addColorStop(0.65, 'rgba(182, 128, 134, 0.25)');
  sunGlow.addColorStop(1.00, 'rgba(30, 62, 114, 0.0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, 1024, 512);

  const snowBounce = ctx.createLinearGradient(0, 296, 0, 512);
  snowBounce.addColorStop(0.0, 'rgba(148, 188, 224, 0.44)');
  snowBounce.addColorStop(0.5, 'rgba(84, 124, 168, 0.24)');
  snowBounce.addColorStop(1.0, 'rgba(18, 34, 58, 0.0)');
  ctx.fillStyle = snowBounce;
  ctx.fillRect(0, 296, 1024, 216);

  const tex = new THREE.CanvasTexture(cv);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSoftGlowTex() {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.24, 'rgba(255, 255, 255, 0.65)');
  g.addColorStop(0.58, 'rgba(255, 255, 255, 0.16)');
  g.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates high-precision aerospace dorsal composite skin textures:
 *  - Albedo map: Pearl-titanium ceramic composite panels, recessed inspection
 *    hatches, micro-rivets, flow-aligned subtle thermal weathering & stencils.
 *  - Bump map: Crisp panel groove relief and structural fastener recesses.
 */
function createAerospaceHullTextures() {
  const size = 1024;
  const cvA = document.createElement('canvas');
  cvA.width = size;
  cvA.height = size;
  const ctxA = cvA.getContext('2d');

  const cvB = document.createElement('canvas');
  cvB.width = size;
  cvB.height = size;
  const ctxB = cvB.getContext('2d');

  // Base satin pearl-titanium ceramic coat
  const gradA = ctxA.createLinearGradient(0, 0, 0, size);
  gradA.addColorStop(0.00, '#c6d1df');
  gradA.addColorStop(0.25, '#dbe3ed');
  gradA.addColorStop(0.75, '#e2e9f2');
  gradA.addColorStop(1.00, '#cfd8e4');
  ctxA.fillStyle = gradA;
  ctxA.fillRect(0, 0, size, size);

  ctxB.fillStyle = '#888888';
  ctxB.fillRect(0, 0, size, size);

  // Subtle composite panel tone variation (aerospace modular skin tiles)
  const panelRows = 12;
  const panelCols = 8;
  const rw = size / panelCols;
  const rh = size / panelRows;

  for (let r = 0; r < panelRows; r++) {
    for (let c = 0; c < panelCols; c++) {
      const seed = Math.sin(r * 19.3 + c * 41.7) * 43758.5453;
      const f = seed - Math.floor(seed);
      const toneShift = Math.round((f - 0.5) * 14);
      ctxA.fillStyle =
        toneShift > 0
          ? `rgba(255, 255, 255, ${(toneShift / 160).toFixed(3)})`
          : `rgba(18, 30, 52, ${(Math.abs(toneShift) / 140).toFixed(3)})`;
      ctxA.fillRect(c * rw + 2, r * rh + 2, rw - 4, rh - 4);
    }
  }

  // Dark reinforced carbon-carbon nose tip & rear engine shroud thermal bands
  // UV.y = 0 (tail) -> 1 (nose); canvas y = 0 (top/nose) -> size (bottom/tail)
  const noseBand = ctxA.createLinearGradient(0, 0, 0, size * 0.14);
  noseBand.addColorStop(0.0, '#18202c');
  noseBand.addColorStop(0.62, '#222d3d');
  noseBand.addColorStop(1.0, 'rgba(34, 45, 61, 0.0)');
  ctxA.fillStyle = noseBand;
  ctxA.fillRect(0, 0, size, size * 0.14);

  const tailBand = ctxA.createLinearGradient(0, size * 0.86, 0, size);
  tailBand.addColorStop(0.0, 'rgba(26, 36, 52, 0.0)');
  tailBand.addColorStop(0.45, '#253144');
  tailBand.addColorStop(1.0, '#161f2e');
  ctxA.fillStyle = tailBand;
  ctxA.fillRect(0, size * 0.86, size, size * 0.14);

  // Subtle dark graphite chine edges on left/right UV borders (u=0 and u=1)
  const edgeL = ctxA.createLinearGradient(0, 0, size * 0.08, 0);
  edgeL.addColorStop(0.0, '#1a2333');
  edgeL.addColorStop(1.0, 'rgba(26, 35, 51, 0.0)');
  ctxA.fillStyle = edgeL;
  ctxA.fillRect(0, 0, size * 0.08, size);

  const edgeR = ctxA.createLinearGradient(size * 0.92, 0, size, 0);
  edgeR.addColorStop(0.0, 'rgba(26, 35, 51, 0.0)');
  edgeR.addColorStop(1.0, '#1a2333');
  ctxA.fillStyle = edgeR;
  ctxA.fillRect(size * 0.92, 0, size * 0.08, size);

  // Precision CNC recessed panel seams & flush fasteners
  ctxA.strokeStyle = 'rgba(24, 38, 62, 0.36)';
  ctxA.lineWidth = 2.0;
  ctxB.strokeStyle = '#383838';
  ctxB.lineWidth = 2.5;

  for (let r = 1; r < panelRows; r++) {
    const y = Math.round(r * rh) + 0.5;
    ctxA.beginPath();
    ctxA.moveTo(0, y);
    ctxA.lineTo(size, y);
    ctxA.stroke();

    ctxB.beginPath();
    ctxB.moveTo(0, y);
    ctxB.lineTo(size, y);
    ctxB.stroke();
  }

  for (let c = 1; c < panelCols; c++) {
    const x = Math.round(c * rw) + 0.5;
    ctxA.beginPath();
    ctxA.moveTo(x, 0);
    ctxA.lineTo(x, size);
    ctxA.stroke();

    ctxB.beginPath();
    ctxB.moveTo(x, 0);
    ctxB.lineTo(x, size);
    ctxB.stroke();

    // Recessed flush micro-rivet lines flanking longitudinal bulkheads
    ctxA.fillStyle = 'rgba(30, 44, 68, 0.34)';
    ctxB.fillStyle = '#4a4a4a';
    for (let ry = 18; ry < size; ry += 22) {
      ctxA.fillRect(x - 6, ry, 2, 2);
      ctxA.fillRect(x + 4, ry, 2, 2);
      ctxB.fillRect(x - 6, ry, 2, 2);
      ctxB.fillRect(x + 4, ry, 2, 2);
    }
  }

  // Sleek cyan aerospace racing/telemetry pin-stripes flanking dorsal spine
  ctxA.fillStyle = 'rgba(14, 165, 233, 0.72)';
  ctxA.fillRect(size * 0.435, size * 0.22, 4, size * 0.58);
  ctxA.fillRect(size * 0.561, size * 0.22, 4, size * 0.58);

  // Crisp aerospace hull stencils (Organ Cloud 2.0 Medical Aerospace Unit)
  ctxA.save();
  ctxA.fillStyle = 'rgba(22, 38, 62, 0.68)';
  ctxA.font = '700 18px monospace';
  ctxA.textAlign = 'center';
  ctxA.fillText('AERO-AI X1  //  ORBITAL UAV', size * 0.5, size * 0.36);
  ctxA.font = '600 13px monospace';
  ctxA.fillStyle = 'rgba(14, 116, 144, 0.78)';
  ctxA.fillText('RAJAVITHI ORGAN CLOUD 2.0  •  CRYO-BAY', size * 0.5, size * 0.39);
  ctxA.restore();

  const albedoTex = new THREE.CanvasTexture(cvA);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = 8;
  albedoTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(cvB);
  bumpTex.anisotropy = 4;
  bumpTex.needsUpdate = true;

  return { albedoTex, bumpTex };
}

/**
 * Generates authentic Reinforced Carbon-Carbon (RCC) Hexagonal TPS Heat-Shield
 * textures for the ventral belly & leading edges:
 *  - Albedo map: Interlocking black/charcoal ceramic TPS hexagonal tiles
 *  - Bump map: Deep tile relief & inter-tile thermal expansion gaps
 *  - Thermal Emissive map: Glowing incandescent orange-gold heat distribution
 *    concentrated at the nose stagnation cap, leading edges & tile seams!
 */
function createThermalTileTextures() {
  const size = 1024;
  const cvA = document.createElement('canvas');
  cvA.width = size;
  cvA.height = size;
  const ctxA = cvA.getContext('2d');

  const cvB = document.createElement('canvas');
  cvB.width = size;
  cvB.height = size;
  const ctxB = cvB.getContext('2d');

  const cvE = document.createElement('canvas');
  cvE.width = size;
  cvE.height = size;
  const ctxE = cvE.getContext('2d');

  // Thermal expansion gap base
  ctxA.fillStyle = '#090c12';
  ctxA.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#181818';
  ctxB.fillRect(0, 0, size, size);
  ctxE.fillStyle = '#000000';
  ctxE.fillRect(0, 0, size, size);

  // Draw interlocking hexagonal ceramic TPS tiles
  const hexR = 24;
  const hexW = hexR * Math.sqrt(3);
  const hexH = hexR * 1.5;

  function drawHex(ctx, cx, cy, rad) {
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (Math.PI / 3) * k - Math.PI / 6;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  for (let row = -1; row <= Math.ceil(size / hexH) + 1; row++) {
    for (let col = -1; col <= Math.ceil(size / hexW) + 1; col++) {
      const cx = col * hexW + (row % 2 === 0 ? 0 : hexW * 0.5);
      const cy = row * hexH;
      const seed = Math.sin(row * 31.7 + col * 57.3) * 43758.5453;
      const f = seed - Math.floor(seed);

      // Subtle authentic graphite/SiC reflectance variation per ceramic tile
      const v = Math.round(18 + f * 17);
      ctxA.fillStyle = `rgb(${v}, ${v + 3}, ${v + 9})`;
      drawHex(ctxA, cx, cy, hexR - 1.8);
      ctxA.fill();

      // Subtle metallic beveled rim highlight
      ctxA.strokeStyle = 'rgba(130, 152, 185, 0.14)';
      ctxA.lineWidth = 1.0;
      ctxA.stroke();

      // Raised tile height in bump map
      const bv = Math.round(175 + f * 45);
      ctxB.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
      drawHex(ctxB, cx, cy, hexR - 2.2);
      ctxB.fill();

      // Thermal heating profile: hottest at nose (top y=0) & chine edges (x=0, x=size)
      const noseProx = Math.max(0.0, 1.0 - cy / (size * 0.85));
      const edgeProx = Math.pow(Math.abs((cx / size) - 0.5) * 2.0, 1.8);
      const heatZone = Math.min(1.0, noseProx * 0.78 + edgeProx * 0.52);

      if (heatZone > 0.08) {
        // Hot ceramic glow across tile face + superheated tile seam border
        const er = Math.min(255, Math.round(255 * heatZone * (0.72 + f * 0.28)));
        const eg = Math.min(255, Math.round(132 * Math.pow(heatZone, 1.45)));
        const eb = Math.min(255, Math.round(36 * Math.pow(heatZone, 2.2)));
        ctxE.fillStyle = `rgb(${er}, ${eg}, ${eb})`;
        drawHex(ctxE, cx, cy, hexR - 1.2);
        ctxE.fill();

        ctxE.strokeStyle = `rgba(255, 198, 92, ${(heatZone * 0.75).toFixed(2)})`;
        ctxE.lineWidth = 2.0;
        ctxE.stroke();
      }
    }
  }

  const albedoTex = new THREE.CanvasTexture(cvA);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = 8;
  albedoTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(cvB);
  bumpTex.anisotropy = 4;
  bumpTex.needsUpdate = true;

  const emissiveTex = new THREE.CanvasTexture(cvE);
  emissiveTex.colorSpace = THREE.SRGBColorSpace;
  emissiveTex.needsUpdate = true;

  return { albedoTex, bumpTex, emissiveTex };
}

/**
 * Generates radial titanium turbofan compressor blade texture visible inside
 * the dorsal air-breathing intake ducts during Everest atmospheric flight.
 */
function createCompressorFanTexture() {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');

  ctx.fillStyle = '#090e18';
  ctx.fillRect(0, 0, size, size);

  ctx.translate(128, 128);
  const blades = 24;
  for (let i = 0; i < blades; i++) {
    ctx.rotate((Math.PI * 2) / blades);
    const g = ctx.createLinearGradient(0, -10, 0, -118);
    g.addColorStop(0.0, '#334155');
    g.addColorStop(0.6, '#64748b');
    g.addColorStop(1.0, '#1e293b');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-6, -18);
    ctx.lineTo(10, -116);
    ctx.lineTo(-4, -118);
    ctx.lineTo(-10, -20);
    ctx.closePath();
    ctx.fill();
  }

  // Central spinner cone
  const cg = ctx.createRadialGradient(0, 0, 4, 0, 0, 32);
  cg.addColorStop(0.0, '#94a3b8');
  cg.addColorStop(0.7, '#334155');
  cg.addColorStop(1.0, '#0f172a');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates supersonic Magnetoplasmadynamic (MPD) / Ion-Plasma jet exhaust texture
 * (white-hot throat -> electric cyan shock core -> sapphire-violet slipstream).
 */
function createPlasmaJetPlumeTex() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);

  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.00, 'rgba(245, 253, 255, 0.96)');
  g.addColorStop(0.14, 'rgba(130, 234, 255, 0.88)');
  g.addColorStop(0.42, 'rgba(38, 178, 255, 0.58)');
  g.addColorStop(0.74, 'rgba(72, 110, 248, 0.24)');
  g.addColorStop(1.00, 'rgba(30, 64, 175, 0.00)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);

  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 20; i++) {
    const x = (i / 20) * 256;
    const sg = ctx.createLinearGradient(0, 0, 0, 480);
    sg.addColorStop(0.00, 'rgba(255, 255, 255, 0.28)');
    sg.addColorStop(0.35, 'rgba(110, 232, 255, 0.16)');
    sg.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x, 0, 5 + (i % 3) * 4, 480);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 2. TSL RADIAL-SOFT CLOUD RUSH PLANE (WEBGPU NATIVE WITH SAFE FALLBACK)
// ============================================================================
function tslHash21(p) {
  const q = fract(p.mul(vec2(123.34, 456.21)));
  const d = dot(q, q.add(45.32));
  const r = q.add(d);
  return fract(r.x.mul(r.y));
}

function tslValueNoise(p) {
  const i = floor(p);
  const f = fract(p);
  const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0)));
  const a = tslHash21(i);
  const b = tslHash21(i.add(vec2(1.0, 0.0)));
  const c = tslHash21(i.add(vec2(0.0, 1.0)));
  const d = tslHash21(i.add(vec2(1.0, 1.0)));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

function createLaunchCloudRushPlane(w, h, tintHex, seedVal, fallbackGlowTex) {
  const uTime = uniform(0.0);
  const uOpacity = uniform(0.0);
  const uSeed = uniform(seedVal);
  const uColor = uniform(new THREE.Color(tintHex));

  let mat;
  let isTsl = false;
  try {
    const pUv = uv();
    const centered = pUv.sub(vec2(0.5, 0.5)).mul(vec2(1.0, 1.15));
    const radialFade = float(1.0).sub(smoothstep(0.06, 0.46, length(centered)));

    const flow1 = pUv.mul(3.6).add(vec2(uTime.mul(0.11).add(uSeed.mul(2.3)), uTime.mul(-0.03)));
    const flow2 = pUv.mul(7.1).add(vec2(uTime.mul(-0.07).add(uSeed), uTime.mul(0.04)));
    const n = tslValueNoise(flow1).mul(0.65).add(tslValueNoise(flow2).mul(0.35));

    const softMask = radialFade.mul(radialFade).mul(smoothstep(0.24, 0.78, n));
    const finalAlpha = softMask.mul(uOpacity);

    mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    mat.colorNode = uColor;
    mat.opacityNode = finalAlpha;
    isTsl = true;
  } catch (err) {
    console.warn('[droneAero] Cloud rush TSL fallback activated:', err);
    mat = new THREE.MeshBasicMaterial({
      map: fallbackGlowTex,
      color: tintHex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.visible = true;
  mesh.scale.setScalar(0.0001);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  mesh.userData = { uTime, uOpacity, isTsl, mat };
  return mesh;
}

// ============================================================================
// 3. PARAMETRIC HYPERSONIC AEROSPACE GEOMETRY BUILDERS
//    Nose = +Z (+1.82) | Tail & Plasma Thrusters = -Z (-1.48) | Dorsal = +Y
// ============================================================================

/**
 * Builds the blended-wing hypersonic waverider lifting-body fuselage:
 *  - isUpper = true  : Sculpted Pearl-Titanium aerodynamic upper carapace with
 *                      sharp lateral shock-riding chines & raised dorsal spine.
 *  - isUpper = false : Flat-cambered RCC hexagonal heat-shield belly optimized
 *                      for Mach-18 atmospheric re-entry lift-to-drag ratio.
 */
function createWaveriderBodyGeo(isUpper) {
  const segsZ = 48;
  const segsR = 36;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segsZ; i++) {
    const t = i / segsZ; // 0.0 = tail (-1.48), 1.0 = needle-chined nose (+1.82)
    const z = -1.48 + t * 3.30;

    // Hypersonic ogive-delta planform half-width rx(t)
    const noseTaper = Math.pow(Math.max(0.0, 1.0 - t), 0.64);
    const tailPinch = 0.72 + 0.28 * Math.min(1.0, t / 0.24);
    const strakeFlare = 0.24 * Math.exp(-Math.pow((t - 0.30) / 0.24, 2.0));
    let rx = (0.64 * noseTaper * tailPinch) + strakeFlare * (1.0 - Math.pow(t, 2.6));
    if (t > 0.96) rx *= Math.max(0.015, (1.0 - t) / 0.04);
    rx = Math.max(0.006, rx);

    // Sculpted upper lifting-body camber vs flattened re-entry TPS belly
    const domeEnv = Math.pow(Math.sin(Math.min(1.0, t * 0.96 + 0.04) * Math.PI), 0.74);
    const dorsalArch = Math.max(0.004, domeEnv * (0.275 + 0.065 * Math.exp(-Math.pow((t - 0.44) / 0.22, 2.0))));
    const bellyDepth = Math.max(0.004, Math.pow(Math.sin(Math.min(1.0, t * 0.94 + 0.06) * Math.PI), 0.65) * 0.145);

    // Slight aerodynamic nose droop (+Z) & raised tail boat-tail (-Z)
    const chineY = -0.025 + Math.sin(t * Math.PI) * 0.022 + (1.0 - t) * 0.028 - Math.pow(t, 3.0) * 0.04;

    for (let j = 0; j <= segsR; j++) {
      const u = j / segsR;
      const ang = isUpper ? u * Math.PI : Math.PI + u * Math.PI;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);

      // Sharp chine pinch near horizontal edges (|ca| -> 1)
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.94);
      const vx = sx * rx;

      let vy;
      if (isUpper) {
        // Blended wing-body S-curve cross section with pronounced central avionics ridge
        const mainArch = Math.pow(Math.max(0, sa), 1.32) * dorsalArch;
        const spineRidge = Math.exp(-Math.pow(ca / 0.26, 2.0)) * 0.055 * domeEnv;
        const shoulderBump =
          Math.exp(-Math.pow((Math.abs(ca) - 0.56) / 0.16, 2.0)) *
          0.032 *
          Math.exp(-Math.pow((t - 0.26) / 0.24, 2.0));
        vy = chineY + mainArch + spineRidge + shoulderBump;
      } else {
        // Flattened hypersonic TPS belly (superellipse flat bottom for clean heat-shield tiling)
        const flatBelly = Math.pow(Math.max(0, -sa), 0.58) * bellyDepth;
        // Slight recessed nose-gear/sensor tunnel chamfer along centerline
        const keelFlat = Math.exp(-Math.pow(ca / 0.42, 2.0)) * 0.012 * domeEnv;
        vy = chineY - flatBelly + keelFlat;
      }

      positions.push(vx, vy, z);
      uvs.push(u, t);
    }
  }

  const rowLen = segsR + 1;
  for (let iz = 0; iz < segsZ; iz++) {
    for (let ir = 0; ir < segsR; ir++) {
      const p00 = iz * rowLen + ir;
      const p10 = (iz + 1) * rowLen + ir;
      const p01 = iz * rowLen + (ir + 1);
      const p11 = (iz + 1) * rowLen + (ir + 1);
      // Outward-facing CCW winding verified for both upper (+Y) and lower (-Y) shells
      indices.push(p00, p01, p11, p00, p11, p10);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a genuine supersonic double-wedge / supercritical lofted airfoil wing
 * or tail surface across arbitrary 3D span stations with guaranteed outward normals.
 *
 * @param {Array<{ x: number, y: number, zLead: number, chord: number, thick: number }>} stations
 * @param {number} sideSign +1 if stations increase toward +X (Port), -1 if toward -X (Starboard)
 */
function createLoftedAirfoilGeo(stations, sideSign = 1) {
  // Normalized airfoil loop in (chordFrac [0=LE -> 1=TE], yThickFrac)
  // Ordered along Upper surface (LE -> TE) then Lower surface (TE -> LE)
  const profile = [
    [0.00,  0.000],
    [0.06,  0.260],
    [0.18,  0.460],
    [0.36,  0.540],
    [0.58,  0.450],
    [0.82,  0.240],
    [1.00,  0.025],
    [1.00, -0.025],
    [0.82, -0.140],
    [0.54, -0.220],
    [0.24, -0.220],
    [0.06, -0.150],
    [0.00,  0.000]
  ];

  const numS = stations.length;
  const numP = profile.length;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let s = 0; s < numS; s++) {
    const st = stations[s];
    const vSpan = s / Math.max(1, numS - 1);
    for (let p = 0; p < numP; p++) {
      const cf = profile[p][0];
      const tf = profile[p][1];
      const vz = st.zLead - cf * st.chord; // LE toward +Z, TE toward -Z
      const vy = st.y + tf * st.thick;
      positions.push(st.x, vy, vz);
      uvs.push(p / (numP - 1), vSpan);
    }
  }

  for (let s = 0; s < numS - 1; s++) {
    for (let p = 0; p < numP - 1; p++) {
      const a = s * numP + p;
      const b = (s + 1) * numP + p;
      const c = s * numP + (p + 1);
      const d = (s + 1) * numP + (p + 1);
      // Enforce consistent outward winding regardless of +X or -X span direction
      if (sideSign > 0) {
        indices.push(a, c, d, a, d, b);
      } else {
        indices.push(a, d, c, a, b, d);
      }
    }
  }

  // Cap root and tip ends cleanly
  const capEnds = [
    { idx: 0, flip: sideSign > 0 },
    { idx: numS - 1, flip: sideSign < 0 }
  ];
  for (let ce = 0; ce < capEnds.length; ce++) {
    const stIdx = capEnds[ce].idx;
    const st = stations[stIdx];
    const centerIdx = positions.length / 3;
    positions.push(st.x, st.y, st.zLead - st.chord * 0.45);
    uvs.push(0.5, stIdx === 0 ? 0 : 1);

    const baseOff = stIdx * numP;
    for (let p = 0; p < numP - 1; p++) {
      const v0 = baseOff + p;
      const v1 = baseOff + p + 1;
      if (capEnds[ce].flip) {
        indices.push(centerIdx, v1, v0);
      } else {
        indices.push(centerIdx, v0, v1);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a sculpted 3D-vectoring Inconel-Titanium aerospace plasma nozzle bell
 * oriented strictly rearward along -Z.
 */
function createVectoringNozzleGeo() {
  const pts = [
    new THREE.Vector2(0.165,  0.22),
    new THREE.Vector2(0.172,  0.10),
    new THREE.Vector2(0.128,  0.00),
    new THREE.Vector2(0.148, -0.10),
    new THREE.Vector2(0.166, -0.24),
    new THREE.Vector2(0.140, -0.24),
    new THREE.Vector2(0.108, -0.02),
    new THREE.Vector2(0.138,  0.20)
  ];
  const geo = new THREE.LatheGeometry(pts, 32);
  geo.rotateX(Math.PI / 2); // Nozzle exit points strictly rearward (-Z)
  geo.computeVertexNormals();
  return geo;
}

/**
 * Aerodynamic plasma exhaust plume envelope extending strictly rearward along -Z.
 */
function createPlasmaPlumeGeo(lengthZ, maxRadius) {
  const pts = [
    new THREE.Vector2(maxRadius * 0.66,  0.00),
    new THREE.Vector2(maxRadius * 1.00, -lengthZ * 0.14),
    new THREE.Vector2(maxRadius * 0.86, -lengthZ * 0.42),
    new THREE.Vector2(maxRadius * 0.48, -lengthZ * 0.74),
    new THREE.Vector2(0.004,            -lengthZ)
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.rotateX(Math.PI / 2);
  return geo;
}

// ============================================================================
// 4. AERO-AI X1 "VALKYRIE" UNMANNED ORBITAL SPACECRAFT FACTORY
// ============================================================================

export function createAeroDrone({ scene }) {
  const envTex = createHimalayanEnvMap();
  scene.environment = envTex;

  const studioGroup = new THREE.Group();
  studioGroup.visible = true;
  scene.add(studioGroup);

  const glowTex = createSoftGlowTex();
  const hullTextures = createAerospaceHullTextures();
  const tpsTextures = createThermalTileTextures();
  const compressorTex = createCompressorFanTexture();
  const plasmaPlumeTex = createPlasmaJetPlumeTex();

  const cloudRushPlanes = [];
  for (let cr = 0; cr < 5; cr++) {
    const cp = createLaunchCloudRushPlane(
      14 + cr * 2.5,
      8 + cr * 1.6,
      0xeef5fc,
      cr * 1.3 + 0.5,
      glowTex
    );
    studioGroup.add(cp);
    cloudRushPlanes.push(cp);
  }

  const droneRig = new THREE.Group();
  scene.add(droneRig);

  // --------------------------------------------------------------------------
  // 4A. Aerospace Engineering Materials (Ceramic Skin + Carbon-Carbon TPS)
  // --------------------------------------------------------------------------
  const matDorsalHull = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: hullTextures.albedoTex,
    bumpMap: hullTextures.bumpTex,
    bumpScale: 0.006,
    roughness: 0.28,
    metalness: 0.24,
    clearcoat: 0.78,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1.05
  });

  const matWingCeramic = new THREE.MeshPhysicalMaterial({
    color: 0xd9e2ec,
    bumpMap: hullTextures.bumpTex,
    bumpScale: 0.004,
    roughness: 0.26,
    metalness: 0.22,
    clearcoat: 0.80,
    clearcoatRoughness: 0.15,
    envMapIntensity: 1.02
  });

  // Reinforced Carbon-Carbon (RCC) Hexagonal Heat-Shield Belly (glows at 1,800°C!)
  const matTpsBelly = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tpsTextures.albedoTex,
    bumpMap: tpsTextures.bumpTex,
    bumpScale: 0.012,
    emissive: new THREE.Color(0xff6b1a),
    emissiveMap: tpsTextures.emissiveTex,
    emissiveIntensity: 0.0,
    roughness: 0.52,
    metalness: 0.34,
    envMapIntensity: 0.78
  });

  // Carbon-Carbon Leading Edges & Nose Cap (glow incandescent orange during re-entry)
  const matRccLeadingEdge = new THREE.MeshStandardMaterial({
    color: 0x161c26,
    emissive: new THREE.Color(0xff7426),
    emissiveIntensity: 0.0,
    roughness: 0.44,
    metalness: 0.42,
    envMapIntensity: 0.85
  });

  const matTitaniumDark = new THREE.MeshStandardMaterial({
    color: 0x263244,
    roughness: 0.28,
    metalness: 0.86,
    envMapIntensity: 1.18
  });

  const matInconelNozzle = new THREE.MeshStandardMaterial({
    color: 0x3b353c,
    roughness: 0.34,
    metalness: 0.90,
    envMapIntensity: 1.25
  });

  const matChromeStrut = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.12,
    metalness: 0.96,
    envMapIntensity: 1.35
  });

  const matRubberTire = new THREE.MeshStandardMaterial({
    color: 0x14171e,
    roughness: 0.88,
    metalness: 0.08
  });

  const matSensorCanopy = new THREE.MeshPhysicalMaterial({
    color: 0x050a14,
    roughness: 0.04,
    metalness: 0.90,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.65
  });

  const matSapphireLens = new THREE.MeshPhysicalMaterial({
    color: 0x072038,
    emissive: 0x0c385e,
    emissiveIntensity: 0.45,
    roughness: 0.03,
    metalness: 0.94,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.75
  });

  const matAiCyan = new THREE.MeshStandardMaterial({
    color: 0xd4f4ff,
    emissive: new THREE.Color(0x22d3ee),
    emissiveIntensity: 1.95,
    roughness: 0.16
  });

  const matCryoTeal = new THREE.MeshStandardMaterial({
    color: 0xccfbf1,
    emissive: new THREE.Color(0x2dd4bf),
    emissiveIntensity: 1.65,
    roughness: 0.18
  });

  const matNavPortRed = new THREE.MeshStandardMaterial({
    color: 0xffd6de,
    emissive: new THREE.Color(0xf43f5e),
    emissiveIntensity: 2.0,
    roughness: 0.20
  });

  const matNavStbdGreen = new THREE.MeshStandardMaterial({
    color: 0xd1fae5,
    emissive: new THREE.Color(0x10b981),
    emissiveIntensity: 2.0,
    roughness: 0.20
  });

  const matPlasmaCore = new THREE.MeshStandardMaterial({
    color: 0xd6f6ff,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.1
  });

  const matCompressorFan = new THREE.MeshStandardMaterial({
    map: compressorTex,
    roughness: 0.30,
    metalness: 0.82
  });

  const droneAiMats = [matAiCyan];
  const droneGlowSprites = [];

  function addHalo(parent, x, y, z, sx, sy, baseOp, colorHex) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: colorHex,
        transparent: true,
        opacity: baseOp,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    sp.position.set(x, y, z);
    sp.scale.set(sx, sy, 1);
    parent.add(sp);
    droneGlowSprites.push({
      sprite: sp,
      baseOp,
      baseSx: sx,
      baseSy: sy,
      phase: Math.random() * 6.28
    });
  }

  // --------------------------------------------------------------------------
  // 4B. Hypersonic Waverider Blended-Wing Lifting Body + RCC Nose Cap
  // --------------------------------------------------------------------------
  const upperHullMesh = new THREE.Mesh(createWaveriderBodyGeo(true), matDorsalHull);
  droneRig.add(upperHullMesh);

  const lowerBellyMesh = new THREE.Mesh(createWaveriderBodyGeo(false), matTpsBelly);
  droneRig.add(lowerBellyMesh);

  // Reinforced Carbon-Carbon Hypersonic Nose Cone Tip (+Z = +1.82)
  const noseCapGeo = new THREE.ConeGeometry(0.115, 0.34, 24);
  noseCapGeo.rotateX(Math.PI / 2);
  noseCapGeo.scale(1.25, 0.54, 1.0);
  const noseCapMesh = new THREE.Mesh(noseCapGeo, matRccLeadingEdge);
  noseCapMesh.position.set(0, -0.042, 1.72);
  droneRig.add(noseCapMesh);

  // Autonomous Multi-Spectral Stealth Sensor Canopy (No Cockpit — Pure AI UAV!)
  const canopyGeo = new THREE.SphereGeometry(0.24, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52);
  canopyGeo.scale(0.86, 0.44, 2.55);
  const canopyMesh = new THREE.Mesh(canopyGeo, matSensorCanopy);
  canopyMesh.position.set(0, 0.145, 0.62);
  canopyMesh.rotation.x = 0.08;
  droneRig.add(canopyMesh);

  // Neural Avionics Optical Visor Strip wrapped sleekly around sensor canopy
  const aiVisorCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 0.162, 0.88),
    new THREE.Vector3(-0.11, 0.158, 1.12),
    new THREE.Vector3( 0.00, 0.152, 1.22),
    new THREE.Vector3( 0.11, 0.158, 1.12),
    new THREE.Vector3( 0.18, 0.162, 0.88)
  ]);
  droneRig.add(new THREE.Mesh(new THREE.TubeGeometry(aiVisorCurve, 28, 0.009, 8, false), matAiCyan));
  addHalo(droneRig, 0, 0.155, 1.24, 0.62, 0.18, 0.45, 0x22d3ee);

  const droneVisorSweep = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), matAiCyan);
  droneVisorSweep.userData.curve = aiVisorCurve;
  droneRig.add(droneVisorSweep);

  // Dorsal Pressurized Cryo-Organ Preservation Core Bay (Organ Cloud 2.0 Mission Core)
  const cryoHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.055, 0.78),
    matTitaniumDark
  );
  cryoHousing.position.set(0, 0.255, -0.08);
  droneRig.add(cryoHousing);

  const cryoGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.032, 0.66),
    matSensorCanopy
  );
  cryoGlass.position.set(0, 0.278, -0.08);
  droneRig.add(cryoGlass);

  const cryoCoreRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.009, 10, 28),
    matCryoTeal
  );
  cryoCoreRing.rotation.x = Math.PI / 2;
  cryoCoreRing.position.set(0, 0.292, -0.06);
  droneRig.add(cryoCoreRing);

  const cryoSpineBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.016, 0.014, 0.56),
    matAiCyan
  );
  cryoSpineBar.position.set(0, 0.294, -0.08);
  droneRig.add(cryoSpineBar);

  // --------------------------------------------------------------------------
  // 4C. Variable-Geometry Morphing Wings + Blended Winglets + Live Elevons
  //     • Space / Mach-18 Re-Entry (propBlend = 0): Swept-back Hypersonic Delta
  //     • Everest 8,848m Atmosphere (propBlend = 1): Extended High-Lift Cruiser
  // --------------------------------------------------------------------------
  const morphWings = [];
  const controlElevons = [];
  const wingtipMarkers = [];

  [-1, 1].forEach((side) => {
    // 1. Fixed Inboard Blended Strake (LERX — Leading-Edge Root Extension)
    const strakeStations = [
      { x: side * 0.42, y: -0.010, zLead:  0.86, chord: 2.18, thick: 0.22 },
      { x: side * 0.72, y: -0.012, zLead:  0.34, chord: 1.68, thick: 0.15 },
      { x: side * 0.94, y: -0.008, zLead: -0.02, chord: 1.32, thick: 0.11 }
    ];
    const strakeMesh = new THREE.Mesh(
      createLoftedAirfoilGeo(strakeStations, side),
      matWingCeramic
    );
    droneRig.add(strakeMesh);

    // Dark Carbon-Carbon Thermal Leading Edge along Fixed Strake
    const strakeLeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.34, -0.020,  1.06),
      new THREE.Vector3(side * 0.64, -0.018,  0.46),
      new THREE.Vector3(side * 0.94, -0.010, -0.02)
    ]);
    droneRig.add(
      new THREE.Mesh(new THREE.TubeGeometry(strakeLeCurve, 16, 0.032, 8, false), matRccLeadingEdge)
    );

    // Titanium Wing-Sweep Hinge Fairing Collar
    const hingeFairing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.09, 18),
      matTitaniumDark
    );
    hingeFairing.position.set(side * 0.76, 0.015, -0.34);
    droneRig.add(hingeFairing);

    // 2. Variable-Sweep Outboard Morphing Wing Assembly
    const wingPivot = new THREE.Group();
    wingPivot.position.set(side * 0.76, 0.005, -0.34);
    droneRig.add(wingPivot);

    // Airfoil stations in pivot-local space (extends outward along side * +X)
    const outerStations = [
      { x: 0.0,         y:  0.000, zLead:  0.32, chord: 0.92, thick: 0.095 },
      { x: side * 0.56, y:  0.018, zLead:  0.04, chord: 0.66, thick: 0.068 },
      { x: side * 1.12, y:  0.045, zLead: -0.22, chord: 0.36, thick: 0.038 }
    ];
    const outerWingMesh = new THREE.Mesh(
      createLoftedAirfoilGeo(outerStations, side),
      matWingCeramic
    );
    wingPivot.add(outerWingMesh);

    // Ventral TPS Carbon Armor Strip under Morphing Wing
    const wingBellyPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.014, 0.44),
      matTpsBelly
    );
    wingBellyPlate.position.set(side * 0.52, -0.016, -0.26);
    wingBellyPlate.rotation.y = side * 0.42;
    wingPivot.add(wingBellyPlate);

    // Carbon-Carbon Leading Edge on Morphing Wing
    const wingLeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0,         -0.002,  0.32),
      new THREE.Vector3(side * 0.56,  0.018,  0.04),
      new THREE.Vector3(side * 1.12,  0.045, -0.22)
    ]);
    wingPivot.add(
      new THREE.Mesh(new THREE.TubeGeometry(wingLeCurve, 14, 0.022, 8, false), matRccLeadingEdge)
    );

    // Sleek Aerodynamic Glowing Cyan Telemetry Strip on Upper Wing
    const wingLedCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.14, 0.044, -0.10),
      new THREE.Vector3(side * 0.62, 0.052, -0.26),
      new THREE.Vector3(side * 1.06, 0.064, -0.40)
    ]);
    wingPivot.add(
      new THREE.Mesh(new THREE.TubeGeometry(wingLedCurve, 12, 0.007, 6, false), matAiCyan)
    );

    // Upward-Canted Blended Supersonic Winglet (reduces induced drag at 8,848m!)
    const wingletStations = [
      { x: side * 1.10, y: 0.045, zLead: -0.22, chord: 0.36, thick: 0.034 },
      { x: side * 1.24, y: 0.250, zLead: -0.42, chord: 0.18, thick: 0.018 }
    ];
    wingPivot.add(
      new THREE.Mesh(createLoftedAirfoilGeo(wingletStations, side), matTitaniumDark)
    );

    // Aviation Wingtip Strobe (Port +X = Red, Starboard -X = Emerald Green)
    const strobeMat = side > 0 ? matNavPortRed : matNavStbdGreen;
    const strobeColor = side > 0 ? 0xf43f5e : 0x10b981;
    const strobeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), strobeMat);
    strobeMesh.position.set(side * 1.24, 0.255, -0.46);
    wingPivot.add(strobeMesh);
    addHalo(wingPivot, side * 1.24, 0.255, -0.46, 0.36, 0.36, 0.44, strobeColor);

    // World-Space Contrail Emitter Anchor at Winglet Tip
    const tipMarker = new THREE.Object3D();
    tipMarker.position.set(side * 1.25, 0.25, -0.58);
    wingPivot.add(tipMarker);
    wingtipMarkers.push(tipMarker);

    // Articulated Trailing-Edge Elevon (live aerodynamic roll + pitch control!)
    const elevonPivot = new THREE.Group();
    elevonPivot.position.set(side * 0.56, 0.012, -0.60);
    elevonPivot.rotation.y = side * 0.36;
    const elevonMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.022, 0.16),
      matTitaniumDark
    );
    elevonMesh.position.set(0, 0, -0.07);
    elevonPivot.add(elevonMesh);
    wingPivot.add(elevonPivot);

    controlElevons.push({ pivot: elevonPivot, side });
    morphWings.push({ pivot: wingPivot, side });
  });

  // --------------------------------------------------------------------------
  // 4D. Twin Outward-Canted V-Tail Stabilizers + Live Ruddervators
  // --------------------------------------------------------------------------
  const vTailRudders = [];
  [-1, 1].forEach((side) => {
    const tailBase = new THREE.Group();
    tailBase.position.set(side * 0.44, 0.09, -0.96);
    // Outward canted 38° stealth V-tail geometry
    tailBase.rotation.z = -side * 0.66;
    droneRig.add(tailBase);

    // Construct vertical fin vertically along +X in fin-local, then rotate
    const finGeo = createLoftedAirfoilGeo(
      [
        { x: 0.00, y: 0.0, zLead:  0.34, chord: 0.88, thick: 0.056 },
        { x: 0.62, y: 0.0, zLead: -0.08, chord: 0.38, thick: 0.026 }
      ],
      1
    );
    // Rotate span from +X to +Y so fin rises cleanly upward
    finGeo.rotateZ(Math.PI / 2);
    const finMesh = new THREE.Mesh(finGeo, matWingCeramic);
    tailBase.add(finMesh);

    // Carbon-Carbon Leading Edge on V-Tail
    const finLe = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.02,  0.34),
      new THREE.Vector3(0, 0.62, -0.08)
    ]);
    tailBase.add(
      new THREE.Mesh(new THREE.TubeGeometry(finLe, 10, 0.018, 8, false), matRccLeadingEdge)
    );

    // Articulated Ruddervator Trailing Flap
    const rudderPivot = new THREE.Group();
    rudderPivot.position.set(0, 0.30, -0.48);
    const rudderMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.020, 0.44, 0.14),
      matTitaniumDark
    );
    rudderMesh.position.set(0, 0, -0.06);
    rudderPivot.add(rudderMesh);
    tailBase.add(rudderPivot);
    vTailRudders.push({ pivot: rudderPivot, side });

    // Subtle white/cyan anti-collision beacon at V-tail crest
    const tailTipLed = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), matAiCyan);
    tailTipLed.position.set(0, 0.62, -0.44);
    tailBase.add(tailTipLed);
  });

  // --------------------------------------------------------------------------
  // 4E. Flush Dorsal Air-Breathing Scramjet/Turbofan Intake Doors & Compressors
  //     (Sealed flush in Space/Re-Entry -> Open smoothly in Everest Atmosphere!)
  // --------------------------------------------------------------------------
  const dorsalIntakes = [];
  [-1, 1].forEach((side) => {
    const intakeGroup = new THREE.Group();
    intakeGroup.position.set(side * 0.28, 0.185, -0.22);
    droneRig.add(intakeGroup);

    // Sculpted stealth trapezoid intake cowl
    const cowlFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.09, 0.56),
      matTitaniumDark
    );
    intakeGroup.add(cowlFrame);

    // Recessed dark intake throat cavity facing forward (+Z)
    const ductInner = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.065, 0.48),
      matSensorCanopy
    );
    ductInner.position.set(0, 0.0, 0.05);
    intakeGroup.add(ductInner);

    // Spinning multi-stage Titanium Compressor Turbine Disc inside throat
    const fanDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.068, 22),
      matCompressorFan
    );
    fanDisc.position.set(0, 0.0, 0.25);
    intakeGroup.add(fanDisc);

    // Subtle cyan airflow sensor glow inside open intake
    const intakeLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.008, 0.012),
      matAiCyan
    );
    intakeLed.position.set(0, 0.036, 0.275);
    intakeGroup.add(intakeLed);

    // Flush Titanium Thermal Door (hinged at rear, closes flush during orbit/re-entry)
    const doorPivot = new THREE.Group();
    doorPivot.position.set(0, 0.048, -0.24);
    const doorPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.016, 0.52),
      matWingCeramic
    );
    doorPlate.position.set(0, 0, 0.26);
    doorPivot.add(doorPlate);
    intakeGroup.add(doorPivot);

    dorsalIntakes.push({ doorPivot, fanDisc, intakeLed, side, angle: Math.random() * 6.28 });
  });

  // --------------------------------------------------------------------------
  // 4F. Dual Rear (-Z) 3D-Vectoring Plasma-Aerospike Engines & Mach Diamonds
  //     Fires STRICTLY rearward along local -Z with articulated nozzle petals!
  // --------------------------------------------------------------------------
  const nozzleGeo = createVectoringNozzleGeo();
  const outerPlumeGeo = createPlasmaPlumeGeo(4.4, 0.24);
  const innerPlumeGeo = createPlasmaPlumeGeo(2.8, 0.125);

  const plasmaThrusters = [];
  const thrusterOffsets = [
    { x: -0.24, y: 0.025, z: -1.36 },
    { x:  0.24, y: 0.025, z: -1.36 }
  ];

  for (let ti = 0; ti < thrusterOffsets.length; ti++) {
    const to = thrusterOffsets[ti];
    const tGroup = new THREE.Group();
    tGroup.position.set(to.x, to.y, to.z);
    droneRig.add(tGroup);

    // Outer Inconel thermal engine shroud
    const shroud = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.195, 0.34, 24, 1, true),
      matTitaniumDark
    );
    shroud.rotation.x = Math.PI / 2;
    shroud.position.z = 0.04;
    tGroup.add(shroud);

    // Gimbaled Vectoring Nozzle Assembly (tilts subtly with pitch/bank!)
    const vectorPivot = new THREE.Group();
    tGroup.add(vectorPivot);

    const bellMesh = new THREE.Mesh(nozzleGeo, matInconelNozzle);
    vectorPivot.add(bellMesh);

    // 10 Articulated Ceramic Thrust-Vectoring Petals around Nozzle Rim
    for (let pk = 0; pk < 10; pk++) {
      const a = (pk / 10) * Math.PI * 2.0;
      const petal = new THREE.Mesh(
        new THREE.BoxGeometry(0.048, 0.012, 0.18),
        matTitaniumDark
      );
      petal.position.set(Math.cos(a) * 0.162, Math.sin(a) * 0.162, -0.14);
      petal.rotation.z = a + Math.PI / 2;
      vectorPivot.add(petal);
    }

    // Incandescent Magnetic Plasma Chamber Throat Core
    const chamberDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.112, 24),
      matPlasmaCore
    );
    chamberDisc.rotation.y = Math.PI; // Face rearward (-Z)
    chamberDisc.position.set(0, 0, -0.06);
    vectorPivot.add(chamberDisc);

    // Central Aerospike Pintle Cone inside Plasma Throat
    const spikeGeo = new THREE.ConeGeometry(0.052, 0.24, 18);
    spikeGeo.rotateX(-Math.PI / 2); // Point rearward (-Z)
    const spikeMesh = new THREE.Mesh(spikeGeo, matInconelNozzle);
    spikeMesh.position.set(0, 0, -0.14);
    vectorPivot.add(spikeMesh);

    // Ionized Magnetic Containment Ring around Nozzle Lip
    const lipRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.152, 0.008, 8, 28),
      matAiCyan
    );
    lipRing.position.set(0, 0, -0.23);
    vectorPivot.add(lipRing);

    // Permanently-mounted Supersonic Plasma Plume Rig (scale 0.0001 when off!)
    const plumeRig = new THREE.Group();
    plumeRig.position.set(0, 0, -0.23);
    plumeRig.scale.setScalar(0.0001);
    vectorPivot.add(plumeRig);

    const outerPlumeMat = new THREE.MeshBasicMaterial({
      map: plasmaPlumeTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
      depthWrite: false
    });
    const outerPlume = new THREE.Mesh(outerPlumeGeo, outerPlumeMat);
    outerPlume.renderOrder = 4;
    plumeRig.add(outerPlume);

    const innerPlumeMat = new THREE.MeshBasicMaterial({
      map: plasmaPlumeTex,
      color: 0xeafcff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
      depthWrite: false
    });
    const innerPlume = new THREE.Mesh(innerPlumeGeo, innerPlumeMat);
    innerPlume.renderOrder = 4;
    plumeRig.add(innerPlume);

    // 3 Supersonic Mach Shock Diamonds strictly aligned along -Z
    const machDiamonds = [];
    const diamondZ = [-0.52, -1.18, -1.96];
    for (let md = 0; md < diamondZ.length; md++) {
      const mdMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: md === 0 ? 0xf2fdff : 0x60d5ff,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        fog: false,
        depthWrite: false
      });
      const mdSp = new THREE.Sprite(mdMat);
      mdSp.position.set(0, 0, diamondZ[md]);
      const dSize = 0.42 - md * 0.09;
      mdSp.scale.set(dSize, dSize, 1);
      mdSp.renderOrder = 5;
      plumeRig.add(mdSp);
      machDiamonds.push({ sprite: mdSp, mat: mdMat, baseZ: diamondZ[md], baseSize: dSize });
    }

    const exitHaloMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0x7ce6ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      fog: false,
      depthWrite: false
    });
    const exitHalo = new THREE.Sprite(exitHaloMat);
    exitHalo.position.set(0, 0, -0.12);
    exitHalo.scale.set(0.88, 0.88, 1);
    exitHalo.renderOrder = 5;
    plumeRig.add(exitHalo);

    plasmaThrusters.push({
      vectorPivot,
      plumeRig,
      outerPlume,
      outerPlumeMat,
      innerPlume,
      innerPlumeMat,
      machDiamonds,
      exitHaloMat
    });
  }

  // Rear Aerospace Thruster Dynamic Illumination
  const jetThrusterLight = new THREE.PointLight(0x38bdf8, 0.0, 9.0, 1.8);
  jetThrusterLight.position.set(0, 0.04, -2.1);
  droneRig.add(jetThrusterLight);

  // --------------------------------------------------------------------------
  // 4G. Retractable Aerospace Tricycle Landing Gear (Nose + Dual Main Bogies)
  // --------------------------------------------------------------------------
  const landingGear = [];
  const gearSpecs = [
    { x:  0.00, y: -0.11, z:  0.96, isNose: true,  foldDir: -1 },
    { x: -0.52, y: -0.10, z: -0.34, isNose: false, foldDir: -1 },
    { x:  0.52, y: -0.10, z: -0.34, isNose: false, foldDir: -1 }
  ];

  for (let gi = 0; gi < gearSpecs.length; gi++) {
    const gs = gearSpecs[gi];
    const pivot = new THREE.Group();
    pivot.position.set(gs.x, gs.y, gs.z);
    droneRig.add(pivot);

    const strutLen = gs.isNose ? 0.36 : 0.38;
    const upperStrut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.024, strutLen * 0.62, 12),
      matTitaniumDark
    );
    upperStrut.position.y = -strutLen * 0.30;
    pivot.add(upperStrut);

    // Chrome oleo-pneumatic shock piston
    const piston = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, strutLen * 0.52, 12),
      matChromeStrut
    );
    piston.position.y = -strutLen * 0.72;
    pivot.add(piston);

    // Torque scissor link
    const scissor = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.08, 0.05),
      matTitaniumDark
    );
    scissor.position.set(0, -strutLen * 0.66, -0.028);
    pivot.add(scissor);

    // Dual Aerospace Tires + Titanium Hubs
    const wheelR = gs.isNose ? 0.064 : 0.082;
    const wheelW = gs.isNose ? 0.030 : 0.038;
    const wheelGeo = new THREE.CylinderGeometry(wheelR, wheelR, wheelW, 18);
    wheelGeo.rotateZ(Math.PI / 2);

    [-1, 1].forEach((ws) => {
      const tire = new THREE.Mesh(wheelGeo, matRubberTire);
      tire.position.set(ws * (wheelW * 0.72), -strutLen, 0);
      pivot.add(tire);
    });

    landingGear.push({ pivot, isNose: gs.isNose });
  }

  // --------------------------------------------------------------------------
  // 4H. Recessed Multi-Spectral Electro-Optical & LiDAR Chin Turret (FPV Pod)
  // --------------------------------------------------------------------------
  const podMount = new THREE.Group();
  podMount.position.set(0, -0.115, 1.18);
  droneRig.add(podMount);

  const podFairing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.070, 0.06, 20),
    matTitaniumDark
  );
  podMount.add(podFairing);

  const droneOpticalPod = new THREE.Group();
  droneOpticalPod.position.set(0, -0.075, 0.03);
  podMount.add(droneOpticalPod);

  const podBody = new THREE.Mesh(new THREE.SphereGeometry(0.095, 22, 16), matTitaniumDark);
  podBody.scale.set(1.02, 0.88, 1.24);
  droneOpticalPod.add(podBody);

  const lensBezel = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.008, 10, 24), matInconelNozzle);
  lensBezel.position.set(0, 0, 0.110);
  droneOpticalPod.add(lensBezel);

  const lensAiRing = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.004, 8, 24), matAiCyan);
  lensAiRing.position.set(0, 0, 0.108);
  droneOpticalPod.add(lensAiRing);

  const mainGlass = new THREE.Mesh(new THREE.SphereGeometry(0.052, 20, 14), matSapphireLens);
  mainGlass.scale.set(1.0, 1.0, 0.34);
  mainGlass.position.set(0, 0, 0.104);
  droneOpticalPod.add(mainGlass);

  // RCS Reaction Control Vernier Thruster Ports (4 nose attitude ports)
  const rcsPorts = [];
  [
    { x: -0.24, y:  0.03, z: 1.24 },
    { x:  0.24, y:  0.03, z: 1.24 },
    { x: -0.24, y: -0.05, z: 1.24 },
    { x:  0.24, y: -0.05, z: 1.24 }
  ].forEach((rp) => {
    const port = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.03, 10), matInconelNozzle);
    port.rotation.z = Math.PI / 2;
    port.position.set(rp.x, rp.y, rp.z);
    droneRig.add(port);

    const puffMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xdcf4ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const puff = new THREE.Sprite(puffMat);
    puff.position.set(rp.x + Math.sign(rp.x) * 0.09, rp.y, rp.z);
    puff.scale.set(0.28, 0.12, 1);
    droneRig.add(puff);
    rcsPorts.push({ puff, mat: puffMat, phase: Math.random() * 6.28 });
  });

  // Compact On-Craft Rim & Status Lights
  const droneAmbientLight = new THREE.PointLight(0x7cb2e8, 0.44, 6.0, 2.0);
  droneAmbientLight.position.set(0, -0.72, 0.10);
  droneRig.add(droneAmbientLight);

  const droneFrontLight = new THREE.PointLight(0x22d3ee, 0.54, 4.0, 2.0);
  droneFrontLight.position.set(0, 0.14, 1.52);
  droneRig.add(droneFrontLight);

  const droneTailLight = new THREE.PointLight(0x38bdf8, 0.48, 4.2, 2.0);
  droneTailLight.position.set(0, 0.16, -1.62);
  droneRig.add(droneTailLight);

  // Cast shadows only on opaque airframe meshes (keep additive plumes shadow-free!)
  droneRig.traverse((obj) => {
    if (obj && obj.isMesh) {
      const isTransparentFx = obj.material && obj.material.transparent;
      obj.castShadow = !isTransparentFx;
      obj.receiveShadow = !isTransparentFx;
    }
  });

  // --------------------------------------------------------------------------
  // 4I. WebGPU-Safe Wingtip Contrail & Plasma Ion Wake Pool (Permanently Mounted)
  // --------------------------------------------------------------------------
  const trailGroup = new THREE.Group();
  trailGroup.visible = true;
  scene.add(trailGroup);

  const TRAIL_POOL_SIZE = 56;
  const trailSprites = [];
  let trailCursor = 0;
  let wingtipToggle = 0;

  for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
    const spMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xcfe4ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(spMat);
    sp.visible = true;
    sp.position.set(0, -9999, 0);
    sp.scale.setScalar(0.0001);
    trailGroup.add(sp);
    trailSprites.push({ sprite: sp, mat: spMat, life: 0.0, maxLife: 0.95 });
  }

  const droneSmoothPos = new THREE.Vector3(1.12, 16.15, 96.6);
  const droneSmoothLook = new THREE.Vector3(0, 14, 70);
  const droneLastTrailPos = droneSmoothPos.clone();
  const droneDummy = new THREE.Object3D();
  const tmpBackDir = new THREE.Vector3();
  const tmpTrailSpawn = new THREE.Vector3();
  let droneSmoothBank = 0.0;
  let droneSmoothPitch = 0.14;
  let droneLastTrailDist = 0.0;
  let currentJetPower = 0.0;
  let currentPropBlend = 1.0;

  droneRig.position.copy(droneSmoothPos);
  droneRig.rotation.set(0.04, 0.08, 0);
  droneRig.scale.setScalar(0.88);

  // --------------------------------------------------------------------------
  // 4J. Aerospace Actuators: Gear, Variable-Sweep Wings, TPS Heat & Vector Jets
  // --------------------------------------------------------------------------
  function setSkidsRetract(retract01) {
    const r = Math.max(0, Math.min(1, retract01));
    const easeR = r * r * (3.0 - 2.0 * r);
    for (let i = 0; i < landingGear.length; i++) {
      const lg = landingGear[i];
      // Fold tricycle gear cleanly rearward into recessed TPS belly bays
      lg.pivot.rotation.x = -easeR * 1.56;
      lg.pivot.position.y = (lg.isNose ? -0.11 : -0.10) + easeR * 0.08;
      lg.pivot.scale.setScalar(Math.max(0.0001, 1.0 - easeR * 0.99));
    }
  }

  /**
   * Drives the dual-mode propulsion, variable-sweep morphing wings, dorsal
   * air-breathing intake doors, live aerodynamic control surfaces, and
   * Carbon-Carbon TPS heat-shield thermal glow (zero WebGPU visibility churn!).
   */
  function setPropulsionState(
    jetPower,
    propBlend,
    t,
    visFactor = 1.0,
    reentryHeat = 0.0,
    bankRad = 0.0,
    pitchRad = 0.0
  ) {
    const jp = Math.max(0.0, Math.min(1.0, jetPower)) * visFactor;
    const pb = Math.max(0.0, Math.min(1.0, propBlend));
    const heat = Math.max(0.0, Math.min(1.0, reentryHeat)) * visFactor;
    currentJetPower = jp;
    currentPropBlend = pb;

    const morphEase = pb * pb * (3.0 - 2.0 * pb);

    // 1. Variable-Sweep Morphing Wings:
    //    pb = 0 (Space / Mach-18 Re-Entry): swept sharply back into hypersonic delta (+0.44 rad)
    //    pb = 1 (Everest 8,848m Atmosphere): swung smoothly outward into high-lift wing (-0.05 rad)
    for (let w = 0; w < morphWings.length; w++) {
      const mw = morphWings[w];
      mw.pivot.rotation.y = mw.side * (0.44 * (1.0 - morphEase) - 0.05 * morphEase);
    }

    // 2. Live Aerodynamic Control Surfaces (Elevons + V-Tail Ruddervators)
    for (let e = 0; e < controlElevons.length; e++) {
      const ev = controlElevons[e];
      const rollDeflect = bankRad * ev.side * 0.55;
      const pitchDeflect = (pitchRad - 0.14) * 0.45;
      ev.pivot.rotation.x = Math.max(-0.32, Math.min(0.32, rollDeflect + pitchDeflect));
    }
    for (let v = 0; v < vTailRudders.length; v++) {
      const vr = vTailRudders[v];
      vr.pivot.rotation.y = Math.max(-0.28, Math.min(0.28, bankRad * 0.48));
    }

    // 3. Flush Dorsal Air-Breathing Scramjet/Turbofan Intake Doors & Spinning Fans
    for (let d = 0; d < dorsalIntakes.length; d++) {
      const di = dorsalIntakes[d];
      // Door opens upward/inward cleanly as atmospheric density returns (pb: 0 -> 1)
      di.doorPivot.rotation.x = -morphEase * 0.42;
      di.doorPivot.position.y = 0.048 - morphEase * 0.025;
      di.angle += (0.04 + morphEase * 0.45) * di.side;
      di.fanDisc.rotation.z = di.angle;
      di.intakeLed.scale.setScalar(Math.max(0.0001, morphEase));
    }

    // 4. Incandescent Carbon-Carbon TPS Heat-Shield Belly & Leading Edges (1,800°C Re-Entry!)
    matTpsBelly.emissiveIntensity = heat * 2.45;
    matRccLeadingEdge.emissiveIntensity = heat * 2.15;

    // 5. Dual Rear (-Z) 3D-Vectoring Plasma-Aerospike Thrusters
    //    Active at full power in Space/Re-Entry (jp -> 1), and transitions into a sleek,
    //    restrained blue-cyan high-altitude scramjet cruise core during Everest flight (pb -> 1)!
    const cruiseCore = pb * 0.30 * visFactor;
    const effectiveBurn = Math.max(jp, cruiseCore);
    matPlasmaCore.emissiveIntensity = (0.35 + effectiveBurn * 3.4) * visFactor;
    jetThrusterLight.intensity = jp * 2.6 + cruiseCore * 0.85;

    if (effectiveBurn > 0.01) {
      plasmaPlumeTex.offset.y = -(t * (2.6 + jp * 2.8)) % 1.0;
      const harmonic = 0.94 + 0.06 * Math.sin(t * 26.0);
      const lenScale = (0.24 + jp * 1.18 + cruiseCore * 0.34) * harmonic;
      const radScale = 0.56 + jp * 0.48 + cruiseCore * 0.16;

      for (let i = 0; i < plasmaThrusters.length; i++) {
        const pt = plasmaThrusters[i];
        // Subtle 3D nozzle thrust vectoring matching live flight bank/pitch
        pt.vectorPivot.rotation.x = Math.max(-0.14, Math.min(0.14, (pitchRad - 0.14) * 0.35));
        pt.vectorPivot.rotation.y = Math.max(-0.14, Math.min(0.14, -bankRad * 0.32));

        pt.plumeRig.scale.set(radScale, radScale, lenScale);
        pt.outerPlume.rotation.z = t * (i === 0 ? 4.8 : -4.8);
        pt.innerPlume.rotation.z = -t * (i === 0 ? 7.2 : -7.2);

        // Strictly balanced additive opacity so twin plumes stay crisp, never blown out
        pt.outerPlumeMat.opacity = (0.54 * jp + 0.32 * cruiseCore) * visFactor;
        pt.innerPlumeMat.opacity = (0.68 * jp + 0.42 * cruiseCore) * visFactor;
        pt.exitHaloMat.opacity = (0.44 * jp + 0.22 * cruiseCore) * harmonic * visFactor;

        for (let m = 0; m < pt.machDiamonds.length; m++) {
          const md = pt.machDiamonds[m];
          const pulse = 0.88 + 0.12 * Math.sin(t * 22.0 + m * 1.9);
          md.sprite.position.z = md.baseZ * (0.42 + jp * 0.62 + cruiseCore * 0.18);
          const sc = md.baseSize * (0.52 + jp * 0.56 + cruiseCore * 0.20) * pulse;
          md.sprite.scale.set(sc, sc, 1);
          md.mat.opacity = (0.56 - m * 0.15) * (jp + cruiseCore * 0.45) * visFactor;
        }
      }
    } else {
      for (let i = 0; i < plasmaThrusters.length; i++) {
        const pt = plasmaThrusters[i];
        pt.plumeRig.scale.setScalar(0.0001);
        pt.outerPlumeMat.opacity = 0.0;
        pt.innerPlumeMat.opacity = 0.0;
        pt.exitHaloMat.opacity = 0.0;
        for (let m = 0; m < pt.machDiamonds.length; m++) {
          pt.machDiamonds[m].mat.opacity = 0.0;
        }
      }
    }

    // 6. Subtle Cold-Gas RCS Vernier Micro-Puffs in Vacuum (when pb < 0.3)
    const rcsActive = (1.0 - morphEase) * (0.15 + jp * 0.35) * visFactor;
    for (let r = 0; r < rcsPorts.length; r++) {
      const rp = rcsPorts[r];
      const burst = Math.max(0, Math.sin(t * 5.2 + rp.phase) - 0.68) * 3.1;
      rp.mat.opacity = Math.min(0.32, rcsActive * burst);
    }
  }

  function resetTrail() {
    droneLastTrailDist = 0;
    for (let i = 0; i < trailSprites.length; i++) {
      trailSprites[i].life = 0;
      trailSprites[i].sprite.position.set(0, -9999, 0);
      trailSprites[i].sprite.scale.setScalar(0.0001);
      trailSprites[i].mat.opacity = 0;
    }
  }

  function updateTrailPool({ dt, spawnActive, spawnInterval, isPlasmaMode, camPos }) {
    if (spawnActive) {
      droneLastTrailDist += droneRig.position.distanceTo(droneLastTrailPos);
      droneLastTrailPos.copy(droneRig.position);

      if (droneLastTrailDist >= spawnInterval) {
        droneLastTrailDist = 0;

        if (isPlasmaMode) {
          // Spawn ionized plasma slipstream strictly behind the rear (-Z) aerospike nozzles
          const slot = trailSprites[trailCursor];
          trailCursor = (trailCursor + 1) % TRAIL_POOL_SIZE;
          slot.life = 0.58;
          slot.maxLife = 0.58;

          tmpBackDir.set(0, 0, -1).applyQuaternion(droneRig.quaternion);
          tmpTrailSpawn.copy(droneRig.position).addScaledVector(tmpBackDir, 1.95);
          slot.sprite.position.set(
            tmpTrailSpawn.x + (Math.random() - 0.5) * 0.28,
            tmpTrailSpawn.y + (Math.random() - 0.5) * 0.14,
            tmpTrailSpawn.z + (Math.random() - 0.5) * 0.28
          );
          slot.mat.color.setHex(0x68d8ff);
          slot.sprite.scale.setScalar(0.44);
        } else {
          // Spawn crisp twin high-altitude Wingtip Condensation Contrails over Mount Everest!
          const tipMarker = wingtipMarkers[wingtipToggle % wingtipMarkers.length];
          wingtipToggle++;
          tipMarker.getWorldPosition(tmpTrailSpawn);

          const slot = trailSprites[trailCursor];
          trailCursor = (trailCursor + 1) % TRAIL_POOL_SIZE;
          slot.life = 1.05;
          slot.maxLife = 1.05;
          slot.sprite.position.copy(tmpTrailSpawn);
          slot.mat.color.setHex(0xdceeff);
          slot.sprite.scale.setScalar(0.24);
        }
      }
    } else {
      droneLastTrailPos.copy(droneRig.position);
      droneLastTrailDist = 0;
    }

    for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
      const slot = trailSprites[i];
      if (slot.life <= 0) continue;
      slot.life -= dt;
      if (slot.life <= 0) {
        slot.sprite.position.set(0, -9999, 0);
        slot.sprite.scale.setScalar(0.0001);
        slot.mat.opacity = 0;
        continue;
      }
      const age01 = 1.0 - slot.life / slot.maxLife;
      const distCam = camPos ? slot.sprite.position.distanceTo(camPos) : 12.0;
      const nearFade = Math.max(0, Math.min(1, (distCam - 2.6) / 3.8));
      const farFade = 1.0 - Math.max(0, Math.min(1, (distCam - 28.0) / 75.0));
      const lifeAlpha = Math.sin(age01 * Math.PI) * 0.24;
      slot.mat.opacity = lifeAlpha * nearFade * farFade;
      slot.sprite.scale.setScalar(0.24 + age01 * 0.68);
    }
  }

  function updateAmbientPulse({ t, chargeProgress = 1.0, isIdle = false, visFactor = 1.0 }) {
    if (droneVisorSweep && droneVisorSweep.userData.curve) {
      droneVisorSweep.userData.curve.getPointAt(
        0.5 + 0.44 * Math.sin(t * 2.4),
        droneVisorSweep.position
      );
    }
    const ledBreath = 0.72 + 0.28 * Math.sin(t * 3.0);
    const emissiveGoal = isIdle
      ? 0.85 + chargeProgress * (1.35 + ledBreath * 0.85)
      : 1.95 + ledBreath * 0.85;
    for (let am = 0; am < droneAiMats.length; am++) {
      droneAiMats[am].emissiveIntensity = emissiveGoal * visFactor;
    }
    matCryoTeal.emissiveIntensity = (1.1 + chargeProgress * 0.75 + ledBreath * 0.45) * visFactor;

    for (let gi = 0; gi < droneGlowSprites.length; gi++) {
      const gs = droneGlowSprites[gi];
      const pulseK = 0.74 + 0.26 * Math.sin(t * 3.2 + gs.phase);
      gs.sprite.material.opacity = gs.baseOp * pulseK * visFactor;
      const scK = (0.92 + pulseK * 0.20) * Math.max(0.001, visFactor);
      gs.sprite.scale.set(gs.baseSx * scK, gs.baseSy * scK, 1);
    }
    droneFrontLight.intensity = 0.54 * visFactor;
    droneTailLight.intensity = 0.48 * visFactor;
  }

  // --------------------------------------------------------------------------
  // 4K. Phase A1 — Space Data Center Launch Bay Idle Pose
  // --------------------------------------------------------------------------
  function updateIdlePose({ dt, t, idlePose, chargeProgress }) {
    studioGroup.visible = true;
    droneRig.visible = true;
    droneRig.scale.setScalar(0.88);
    setSkidsRetract(0.0);

    const isSpaceDock = Boolean(idlePose && idlePose.inSpace);
    const propBlend = isSpaceDock ? 0.0 : 1.0;
    const idleJetPreGlow = isSpaceDock ? chargeProgress * 0.16 : 0.0;

    setPropulsionState(idleJetPreGlow, propBlend, t, 1.0, 0.0, 0.0, 0.0);

    droneRig.rotation.order = 'YXZ';
    droneRig.position.copy(idlePose.dronePos);
    droneRig.rotation.set(idlePose.droneRotX, idlePose.droneRotY, idlePose.droneRotZ);

    droneAmbientLight.color.setHex(isSpaceDock ? 0x38bdf8 : 0x88bce8);
    droneAmbientLight.intensity = isSpaceDock ? 0.62 : 0.44;

    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      cloudRushPlanes[rc].scale.setScalar(0.0001);
    }
    updateAmbientPulse({ t, chargeProgress, isIdle: true, visFactor: 1.0 });
    void dt;
  }

  // --------------------------------------------------------------------------
  // 4L. Phase A2 — Orbital Release -> Rear (-Z) Plasma Burn -> Blazing Descent
  //                (Incandescent TPS Belly) -> Variable-Sweep Wing Deployment
  // --------------------------------------------------------------------------
  function updateTakeoffPose({ dt, t, takeoffData, camPos }) {
    studioGroup.visible = true;
    droneRig.visible = true;
    droneRig.scale.setScalar(0.88);

    const jetPower =
      typeof takeoffData.jetPower === 'number' ? takeoffData.jetPower : 0.0;
    const propBlend =
      typeof takeoffData.propBlend === 'number' ? takeoffData.propBlend : 1.0;
    const reentryHeat =
      typeof takeoffData.reentryHeat === 'number' ? takeoffData.reentryHeat : 0.0;

    setPropulsionState(
      jetPower,
      propBlend,
      t,
      1.0,
      reentryHeat,
      takeoffData.rollRad || 0.0,
      takeoffData.divePitchOffset || 0.0
    );

    droneRig.position.copy(takeoffData.dronePos);
    setSkidsRetract(takeoffData.skidsRetract);

    if (takeoffData.useTangentAlign && takeoffData.droneLookTarget) {
      droneDummy.position.copy(takeoffData.dronePos);
      droneDummy.lookAt(takeoffData.droneLookTarget);
      if (typeof takeoffData.divePitchOffset === 'number') {
        droneDummy.rotateX(takeoffData.divePitchOffset);
      }
      if (typeof takeoffData.rollRad === 'number') {
        droneDummy.rotateZ(takeoffData.rollRad);
      }
      droneRig.quaternion.slerp(droneDummy.quaternion, 1 - Math.exp(-dt * 11.0));
    } else {
      droneRig.rotation.order = 'YXZ';
      droneDummy.position.copy(takeoffData.droneAnchorTarget || takeoffData.dronePos);
      if (takeoffData.droneLookTarget) {
        droneDummy.lookAt(takeoffData.droneLookTarget);
      }
      droneDummy.rotateX(0.14);

      droneRig.rotation.set(takeoffData.pitchRad || 0, takeoffData.yawRad || 0, takeoffData.rollRad || 0);
      if (takeoffData.alignK > 0.001) {
        droneRig.quaternion.slerp(droneDummy.quaternion, takeoffData.alignK);
      }
    }

    if (droneOpticalPod) {
      droneOpticalPod.rotation.x = -0.05 * propBlend;
      droneOpticalPod.rotation.z = 0.0;
    }

    // Dynamic ambient under-glow: plasma cyan -> fiery re-entry amber -> Everest snow bounce
    if (reentryHeat > 0.15) {
      droneAmbientLight.color.setHex(0xff8c42);
      droneAmbientLight.intensity = 0.65 + reentryHeat * 0.95;
    } else if (jetPower > 0.2) {
      droneAmbientLight.color.setHex(0x38bdf8);
      droneAmbientLight.intensity = 0.55 + jetPower * 0.45;
    } else {
      droneAmbientLight.color.setHex(0x88bce8);
      droneAmbientLight.intensity = 0.44;
    }

    updateTrailPool({
      dt,
      spawnActive: jetPower > 0.25,
      spawnInterval: 0.42,
      isPlasmaMode: true,
      camPos
    });

    const rushEnv = takeoffData.cloudRushEnv || 0.0;
    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      const rp = cloudRushPlanes[rc];
      if (rushEnv > 0.01) {
        rp.scale.setScalar(1.0);
        rp.position.set(
          takeoffData.dronePos.x + (rc - 2) * 2.4,
          takeoffData.dronePos.y - 4.0 + (rc - 2) * 1.2,
          takeoffData.dronePos.z - 6.0 - rc * 3.5
        );
        const opVal = rushEnv * Math.max(0.03, 0.16 - rc * 0.025);
        if (rp.userData.isTsl) {
          rp.userData.uTime.value = t;
          rp.userData.uOpacity.value = opVal;
        } else {
          rp.userData.mat.opacity = opVal;
        }
      } else {
        rp.scale.setScalar(0.0001);
      }
    }

    updateAmbientPulse({ t, chargeProgress: 1.0, isIdle: false, visFactor: 1.0 });
  }

  // --------------------------------------------------------------------------
  // 4M. Phase B — Everest Atmospheric Flight -> Aurora Dive -> Diamond Fusion
  // --------------------------------------------------------------------------
  function handoffToCinema(initialLook) {
    studioGroup.visible = true;
    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      cloudRushPlanes[rc].scale.setScalar(0.0001);
    }
    droneRig.visible = true;
    droneRig.scale.setScalar(0.88);
    droneSmoothPos.copy(droneRig.position);
    droneLastTrailPos.copy(droneRig.position);
    if (initialLook) droneSmoothLook.copy(initialLook);
    droneSmoothBank = 0.0;
    droneSmoothPitch = 0.14;
    setSkidsRetract(1.0);
    setPropulsionState(0.0, 1.0, 0.0, 1.0, 0.0, 0.0, 0.14);
    resetTrail();
  }

  function updateCinemaPose({
    dt,
    t,
    activeShot,
    showFlyingDrone,
    droneVisibleFactor = 1.0,
    droneWorldPos,
    droneLookTarget,
    droneScaleTarget,
    camPos,
    scrollVel,
    auroraEnv
  }) {
    setSkidsRetract(1.0);
    const visFactor = showFlyingDrone ? Math.max(0, Math.min(1, droneVisibleFactor)) : 0.0;
    droneRig.visible = showFlyingDrone;

    if (auroraEnv > 0.25) {
      droneAmbientLight.color.setHex(0x5eead4);
      droneAmbientLight.intensity = 0.64 * visFactor;
    } else {
      droneAmbientLight.color.setHex(0x88bce8);
      droneAmbientLight.intensity = 0.44 * visFactor;
    }

    const jumpReset = droneSmoothPos.distanceTo(droneWorldPos) > 18.0;
    const dronePosLerp = jumpReset ? 1.0 : 1 - Math.exp(-dt * 8.2);
    droneSmoothPos.lerp(droneWorldPos, dronePosLerp);
    droneSmoothLook.lerp(droneLookTarget, jumpReset ? 1.0 : 1 - Math.exp(-dt * 7.5));

    const rawTurn = droneLookTarget.x - droneWorldPos.x;
    const targetBank = Math.max(-0.38, Math.min(0.38, -rawTurn * 0.16));
    const targetPitch =
      activeShot === 'impact' ? 0.22 : 0.10 + Math.min(0.09, scrollVel * 1.4);

    droneSmoothBank += (targetBank - droneSmoothBank) * (1 - Math.exp(-dt * 5.2));
    droneSmoothPitch += (targetPitch - droneSmoothPitch) * (1 - Math.exp(-dt * 5.2));

    // Wings fully deployed in atmospheric flight; subtle plasma booster surge during Aurora dive!
    const auroraBoost = activeShot === 'impact' ? 0.55 : 0.0;
    setPropulsionState(
      auroraBoost,
      1.0,
      t,
      visFactor,
      0.0,
      droneSmoothBank,
      droneSmoothPitch
    );

    droneRig.position.copy(droneSmoothPos);
    droneDummy.position.copy(droneSmoothPos);
    droneDummy.lookAt(droneSmoothLook);
    droneDummy.rotateX(droneSmoothPitch);
    droneDummy.rotateZ(droneSmoothBank);

    if (jumpReset) {
      droneRig.quaternion.copy(droneDummy.quaternion);
    } else {
      droneRig.quaternion.slerp(droneDummy.quaternion, 1 - Math.exp(-dt * 8.0));
    }

    droneRig.scale.setScalar(Math.max(0.0001, droneScaleTarget));

    if (visFactor > 0.01 && droneOpticalPod) {
      droneOpticalPod.rotation.x = -droneSmoothPitch * 0.72;
      droneOpticalPod.rotation.z = -droneSmoothBank * 0.72;
    }

    // Crisp atmospheric wingtip condensation trails over Mount Everest
    updateTrailPool({
      dt,
      spawnActive: visFactor > 0.35 && activeShot !== 'fpv',
      spawnInterval: 0.22,
      isPlasmaMode: false,
      camPos
    });

    updateAmbientPulse({ t, chargeProgress: 1.0, isIdle: false, visFactor });
  }

  function getTelemetryState() {
    return {
      bank: droneSmoothBank,
      pitch: droneSmoothPitch,
      jetPower: currentJetPower,
      propBlend: currentPropBlend,
      position: droneRig.position,
      quaternion: droneRig.quaternion
    };
  }

  function dispose() {
    try {
      envTex.dispose();
      glowTex.dispose();
      hullTextures.albedoTex.dispose();
      hullTextures.bumpTex.dispose();
      tpsTextures.albedoTex.dispose();
      tpsTextures.bumpTex.dispose();
      tpsTextures.emissiveTex.dispose();
      compressorTex.dispose();
      plasmaPlumeTex.dispose();
    } catch (_) {}
  }

  return {
    droneRig,
    studioGroup,
    envTex,
    glowTex,
    setSkidsRetract,
    setPropulsionState,
    resetTrail,
    handoffToCinema,
    updateIdlePose,
    updateTakeoffPose,
    updateCinemaPose,
    getTelemetryState,
    dispose
  };
}
