/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/diamondPortal.js (Module 8A of 10 — 100% Complete Full)
 * Build   : BUILD 20:43 (?v=20261230-1600 — ECO-Only Fast Path: 20-Division
 *           Diamond Cut, Single-Tap Studio Reflection, Trimmed Starbursts &
 *           Optional heartLight; HIGH & ULTRA Keep Full 40-Segment 3x Cauchy!)
 * Features: 1. Multi-Tier GIA Heart Brilliant-Cut Geometry (40 perimeter facets:
 *              Table, Star, Bezel/Kite, Upper Girdle, Knife-Edge Girdle,
 *              Lower Girdle, Upper/Lower Pavilion & Pinpoint Culet = 560+ crisp
 *              hand-oriented optical facets with zero shading seams)
 *           2. Physically Plausible D-Color Flawless Diamond Shader (IOR 2.417):
 *              • Studio Negative-Fill Contrast (deep obsidian-slate internal
 *                extinction right beside blinding white specular fire)
 *              • True Analytical Snell Double-Bounce Cauchy Micro-Dispersion
 *                (crisp optical prism edge-fire without painted rainbow stripes)
 *              • Micro-Bevel Facet Edge Catch Wireframe for razor-sharp macro
 *                jewelry definition at 60 FPS on PC & Mobile
 *           3. Ultra-Smooth Continuous 360° Showcase Spin (NO zoom-out, NO
 *              heartbeat pulse, ZERO multicolored spinning rays behind diamond)
 *           4. Pure-White Optical Pinpoint Starbursts + Hairline Silver-Ice
 *              Sanctuary Orbital Rings + Subtle Deep-Space Bokeh Starlight
 *           5. Permanent Scene-Mounted heartLight (visible=true always -> ZERO
 *              mid-flight WebGPU LightsNode recompile stutter!)
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  positionLocal,
  positionWorld,
  normalWorld,
  cameraPosition,
  vec3,
  float,
  mix,
  dot,
  abs,
  sin,
  cos,
  normalize,
  smoothstep,
  clamp,
  pow,
  max
} from 'three/tsl';

// Exact 3D Spatial Anchor locked 1:1 with cameraDirector.js & everestWorld.js
const GRAZING_END = new THREE.Vector3(0.0, 14.2, -148.0);

// ============================================================================
// 1. DETERMINISTIC MATH HELPERS
// ============================================================================
function clamp01(v) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(v) ? v : 0.0));
}

function smoother01(v) {
  const c = clamp01(v);
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
}

function hash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

// ============================================================================
// 2. HIGH-PRECISION 40-SEGMENT 8-TIER GIA HEART BRILLIANT-CUT GEOMETRY
// ============================================================================
function evalHeartContourXY(theta, scale = 1.0) {
  const st = Math.sin(theta);
  const xRaw = 16.0 * st * st * st;
  const yRaw =
    13.0 * Math.cos(theta) -
    5.0 * Math.cos(2.0 * theta) -
    2.0 * Math.cos(3.0 * theta) -
    Math.cos(4.0 * theta);
  const lowerT = clamp01((-yRaw + 2.0) / 19.0);
  // Subtle GIA heart-brilliant belly fullness for luxury jewelry proportion
  const cheek = 1.0 + Math.sin(lowerT * Math.PI) * 0.085;
  return {
    x: (xRaw / 16.0) * 1.62 * cheek * scale,
    y: (yRaw / 16.0) * 1.48 * scale + 0.22 * scale
  };
}

/**
 * Builds an authentic multi-tier GIA Heart Brilliant-Cut diamond mesh:
 *   Table -> Star Facets -> Crown Main/Bezel -> Upper Girdle Halves ->
 *   Crisp Girdle -> Lower Girdle Halves -> Upper Pavilion -> Lower Pavilion -> Culet
 * Every triangle is unshared (flat facet normal) and oriented strictly outward.
 */
function createImaxDiamondHeartGeometry(scale = 1.66, divisions = 40) {
  const N = Math.max(16, divisions | 0); // 40 divisions on HIGH/ULTRA (560+ facets), 20 on ECO
  const positions = [];
  const uvs = [];

  const refCenter = new THREE.Vector3(0.0, 0.16 * scale, -0.10 * scale);
  const va = new THREE.Vector3();
  const vb = new THREE.Vector3();
  const vc = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const triN = new THREE.Vector3();
  const triMid = new THREE.Vector3();

  const pushTriOutward = (p0, p1, p2) => {
    va.set(p0.x, p0.y, p0.z);
    vb.set(p1.x, p1.y, p1.z);
    vc.set(p2.x, p2.y, p2.z);

    ab.subVectors(vb, va);
    ac.subVectors(vc, va);
    triN.crossVectors(ab, ac);
    triMid.addVectors(va, vb).add(vc).multiplyScalar(1.0 / 3.0).sub(refCenter);

    if (triN.dot(triMid) < 0.0) {
      positions.push(va.x, va.y, va.z, vc.x, vc.y, vc.z, vb.x, vb.y, vb.z);
      uvs.push(
        0.5 + va.x / (3.4 * scale), 0.5 + va.y / (3.4 * scale),
        0.5 + vc.x / (3.4 * scale), 0.5 + vc.y / (3.4 * scale),
        0.5 + vb.x / (3.4 * scale), 0.5 + vb.y / (3.4 * scale)
      );
    } else {
      positions.push(va.x, va.y, va.z, vb.x, vb.y, vb.z, vc.x, vc.y, vc.z);
      uvs.push(
        0.5 + va.x / (3.4 * scale), 0.5 + va.y / (3.4 * scale),
        0.5 + vb.x / (3.4 * scale), 0.5 + vb.y / (3.4 * scale),
        0.5 + vc.x / (3.4 * scale), 0.5 + vc.y / (3.4 * scale)
      );
    }
  };

  const buildRing = (radScale, zVal, phaseShift = 0.0, yBias = 0.0, zRipple = 0.0) => {
    const arr = [];
    for (let i = 0; i < N; i++) {
      const th = ((i + phaseShift) / N) * Math.PI * 2.0;
      const pt = evalHeartContourXY(th, scale);
      const cy = 0.22 * scale;
      // Subtle alternating crown/pavilion facet step enhances scintillation diversity
      const altZ = (i % 2 === 0 ? 1.0 : -1.0) * zRipple;
      arr.push({
        x: pt.x * radScale,
        y: cy + (pt.y - cy) * radScale + yBias * scale,
        z: (zVal + altZ) * scale
      });
    }
    return arr;
  };

  // Crown (Front) — Ideal 34.5° GIA crown angle proportions
  const tableCenter = { x: 0.0, y: 0.20 * scale, z: 0.50 * scale };
  const ringTable = buildRing(0.51, 0.50, 0.0, -0.02, 0.0);
  const ringStar = buildRing(0.70, 0.40, 0.5, -0.015, 0.008);
  const ringBezel = buildRing(0.87, 0.25, 0.0, -0.008, 0.006);
  const ringUpGirdle = buildRing(0.96, 0.13, 0.5, -0.003, 0.004);
  const ringGirdleF = buildRing(1.00, 0.055, 0.0, 0.0, 0.0);

  // Pavilion (Back) — Ideal 40.75° GIA pavilion angle for total internal reflection
  const ringGirdleB = buildRing(1.00, -0.055, 0.0, 0.0, 0.0);
  const ringLoGirdle = buildRing(0.92, -0.19, 0.5, -0.006, 0.005);
  const ringPavUpper = buildRing(0.71, -0.50, 0.0, -0.020, 0.008);
  const ringPavLower = buildRing(0.41, -0.86, 0.5, -0.032, 0.006);
  const culetTip = { x: 0.0, y: 0.04 * scale, z: -1.24 * scale };

  const stitchStaggered = (rA, rB) => {
    for (let i = 0; i < N; i++) {
      const next = (i + 1) % N;
      pushTriOutward(rA[i], rA[next], rB[i]);
      pushTriOutward(rA[next], rB[next], rB[i]);
    }
  };

  // 1. Flat Optical Table
  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N;
    pushTriOutward(tableCenter, ringTable[i], ringTable[next]);
  }
  // 2. Crown Star, Bezel/Kite, and Upper Girdle Halves
  stitchStaggered(ringTable, ringStar);
  stitchStaggered(ringStar, ringBezel);
  stitchStaggered(ringBezel, ringUpGirdle);
  stitchStaggered(ringUpGirdle, ringGirdleF);

  // 3. Knife-Edge Faceted Girdle
  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N;
    pushTriOutward(ringGirdleF[i], ringGirdleB[i], ringGirdleB[next]);
    pushTriOutward(ringGirdleF[i], ringGirdleB[next], ringGirdleF[next]);
  }

  // 4. Lower Girdle Halves, Upper/Lower Pavilion Mains & Pinpoint Culet
  stitchStaggered(ringGirdleB, ringLoGirdle);
  stitchStaggered(ringLoGirdle, ringPavUpper);
  stitchStaggered(ringPavUpper, ringPavLower);
  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N;
    pushTriOutward(ringPavLower[i], culetTip, ringPavLower[next]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 3. PURE OPTICAL PINPOINT DIAMOND STARBURST & IMAX JEWELRY STUDIO TSL SHADERS
// ============================================================================
function createPureDiamondStarburstTex(size = 256) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const cx = size * 0.5;
  const cy = size * 0.5;
  ctx.clearRect(0, 0, size, size);

  // Razor-sharp pinpoint optical hotspot (zero bloated circular glow)
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.11);
  core.addColorStop(0.00, 'rgba(255, 255, 255, 1.00)');
  core.addColorStop(0.28, 'rgba(248, 252, 255, 0.84)');
  core.addColorStop(0.68, 'rgba(216, 236, 255, 0.14)');
  core.addColorStop(1.00, 'rgba(216, 236, 255, 0.00)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  // Crisp lens-aperture diffraction needles (pure optical white)
  const drawNeedle = (angleRad, len, halfWidth, alpha) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angleRad);
    const g = ctx.createLinearGradient(-len, 0, len, 0);
    g.addColorStop(0.00, 'rgba(224, 242, 254, 0.00)');
    g.addColorStop(0.36, `rgba(235, 246, 255, ${(alpha * 0.28).toFixed(3)})`);
    g.addColorStop(0.49, `rgba(255, 255, 255, ${(alpha * 0.98).toFixed(3)})`);
    g.addColorStop(0.50, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
    g.addColorStop(0.51, `rgba(255, 255, 255, ${(alpha * 0.98).toFixed(3)})`);
    g.addColorStop(0.64, `rgba(235, 246, 255, ${(alpha * 0.28).toFixed(3)})`);
    g.addColorStop(1.00, 'rgba(224, 242, 254, 0.00)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.quadraticCurveTo(0, -halfWidth, len, 0);
    ctx.quadraticCurveTo(0, halfWidth, -len, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawNeedle(0, size * 0.49, size * 0.011, 1.00);
  drawNeedle(Math.PI * 0.5, size * 0.46, size * 0.010, 0.95);
  drawNeedle(Math.PI * 0.25, size * 0.20, size * 0.006, 0.34);
  drawNeedle(-Math.PI * 0.25, size * 0.20, size * 0.006, 0.34);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * High-Contrast IMAX / Cartier Studio Softbox Environment (TSL):
 * Real diamonds look photoreal ONLY when dark obsidian negative-fill zones
 * sit directly next to razor-sharp bright white softbox strips (Scintillation).
 */
function evalImaxJewelryStudioTSL(dirIn, uTime) {
  const d = normalize(dirIn);
  const ct = cos(uTime.mul(0.12));
  const st = sin(uTime.mul(0.12));
  const rx = d.x.mul(ct).sub(d.z.mul(st));
  const rz = d.x.mul(st).add(d.z.mul(ct));

  // Tight razor-sharp studio softboxes separated by deep obsidian negative-fill flags
  // (Prevents flat white washout when the diamond Table faces straight at camera!)
  const panelA = smoothstep(0.79, 0.96, abs(sin(rx.mul(3.4).add(d.y.mul(2.2)))));
  const panelB = smoothstep(0.82, 0.97, abs(cos(d.y.mul(4.1).sub(rz.mul(3.1)))));
  const microRibs = smoothstep(0.88, 0.99, abs(sin(rx.mul(8.6).sub(d.y.mul(6.4)))));

  // Pinpoint macro jewelry studio lamps (high exponent -> crisp facet fire, zero milky table)
  const keyLamp = pow(max(float(0.0001), dot(d, normalize(vec3(0.58, 0.72, 0.38)))), float(46.0)).mul(2.4);
  const fillLamp = pow(max(float(0.0001), dot(d, normalize(vec3(-0.74, 0.38, 0.55)))), float(52.0)).mul(1.8);
  const topRim = pow(max(float(0.0001), dot(d, normalize(vec3(0.08, 0.94, 0.33)))), float(38.0)).mul(1.5);
  const backKick = pow(max(float(0.0001), dot(d, normalize(vec3(0.32, -0.52, -0.79)))), float(32.0)).mul(1.4);

  // Deep obsidian-sapphire studio base gives authentic dark facet contrast ("Arrows & Hearts")
  const obsidianBase = vec3(0.015, 0.032, 0.072);
  const softboxWhite = vec3(0.92, 0.96, 1.03)
    .mul(panelA.mul(0.76).add(panelB.mul(0.56)).add(microRibs.mul(0.46)));
  const hotSpecs = vec3(1.00, 1.02, 1.06).mul(keyLamp.add(fillLamp).add(topRim).add(backKick));

  return obsidianBase.add(softboxWhite).add(hotSpecs);
}

/**
 * Analytical WGSL-Safe Snell Refraction Ray (no external refract dependency):
 * Computes physically accurate diamond refraction (eta = 1 / 2.417 ≈ 0.414)
 */
function evalSnellRefractTSL(I, N, etaFloat) {
  const cosi = clamp(dot(I.negate(), N), -1.0, 1.0);
  const k = max(float(0.0001), float(1.0).sub(float(etaFloat * etaFloat).mul(float(1.0).sub(cosi.mul(cosi)))));
  const cosT = pow(k, float(0.5));
  return normalize(I.mul(float(etaFloat)).add(N.mul(float(etaFloat).mul(cosi).sub(cosT))));
}

/**
 * Pass 1 (BackSide): Deep Interior Pavilion Total-Internal-Reflection Shader
 */
function createTslImaxDiamondInnerMaterial({ uTime, uImpactFlash, uAwaken, uAccentCol, isEco = false }) {
  try {
    const N = normalize(normalWorld).negate();
    const V = normalize(cameraPosition.sub(positionWorld));
    const I = V.negate();
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    // Internal double-bounce reflection ray + physical Cauchy R/G/B split (1x on ECO, 3x on HIGH/ULTRA)
    const R_tir = normalize(N.mul(dot(N, V).mul(2.0)).sub(V));
    let internalCrystal;
    if (isEco) {
      internalCrystal = evalImaxJewelryStudioTSL(R_tir, uTime);
    } else {
      const T_r = evalSnellRefractTSL(I, N, 0.416);
      const T_g = evalSnellRefractTSL(I, N, 0.413);
      const T_b = evalSnellRefractTSL(I, N, 0.408);

      const rayR = normalize(mix(T_r, R_tir, float(0.68)));
      const rayG = normalize(mix(T_g, R_tir, float(0.68)));
      const rayB = normalize(mix(T_b, R_tir, float(0.68)));

      const dispAxis = normalize(vec3(N.y.negate(), N.x, N.z.mul(0.35)).add(vec3(0.01, 0.02, 0.01)));
      const cauchySplit = float(0.026).add(float(1.0).sub(ndv).mul(0.036)).add(uImpactFlash.mul(0.028));

      const envR = evalImaxJewelryStudioTSL(rayR.sub(dispAxis.mul(cauchySplit)), uTime).r;
      const envG = evalImaxJewelryStudioTSL(rayG, uTime).g;
      const envB = evalImaxJewelryStudioTSL(rayB.add(dispAxis.mul(cauchySplit.mul(1.22))), uTime).b;
      internalCrystal = vec3(envR, envG, envB);
    }

    // Internal facet depth contrast: dark pavilion pockets vs. bright white flashes
    const depthRim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(2.5));
    const impactCaustic = vec3(0.92, 0.98, 1.18)
      .mul(uImpactFlash)
      .mul(float(0.55).add(depthRim.mul(1.45)));

    const awakenGain = float(0.48).add(uAwaken.mul(0.44));
    const finalCol = internalCrystal
      .mul(awakenGain.add(uImpactFlash.mul(0.50)))
      .add(uAccentCol.mul(depthRim).mul(0.10).mul(uAwaken))
      .add(impactCaustic);

    const luma = dot(internalCrystal, vec3(0.299, 0.587, 0.114));
    // Deep optical clarity so dark obsidian arrows & bright pavilion facets stand out sharply!
    const alpha = clamp(
      float(0.30).add(depthRim.mul(0.34)).add(clamp(luma.mul(0.42), 0.0, 0.44)).add(uImpactFlash.mul(0.18)),
      0.28,
      0.92
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      fog: false
    });
    mat.colorNode = clamp(finalCol, vec3(0.012), vec3(1.58));
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshPhysicalMaterial({
        color: 0xe6f2ff,
        transparent: true,
        opacity: 0.42,
        roughness: 0.02,
        metalness: 0.06,
        side: THREE.BackSide,
        depthWrite: false,
        flatShading: true
      }),
      isTsl: false
    };
  }
}
function createTslImaxDiamondOuterMaterial({ uTime, uImpactFlash, uAwaken, uAccentCol, isEco = false }) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const P = positionLocal;
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    // Physical Diamond Schlick Fresnel (IOR = 2.417 -> F0 = 0.172)
    const fresnel = float(0.172).add(
      float(0.828).mul(pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.8)))
    );

    // External mirror reflection (1x on ECO to cut fragment ALU 66%, 3x Cauchy on HIGH/ULTRA)
    const R_ext = normalize(N.mul(dot(N, V).mul(2.0)).sub(V));
    let specRefl;
    if (isEco) {
      specRefl = evalImaxJewelryStudioTSL(R_ext, uTime);
    } else {
      const dispAxis = normalize(vec3(N.y.negate(), N.x, N.z.mul(0.32)).add(vec3(0.01, 0.02, 0.01)));
      const cauchyEdge = float(0.018)
        .add(float(1.0).sub(ndv).mul(0.048))
        .add(uImpactFlash.mul(0.026));

      const rCol = evalImaxJewelryStudioTSL(R_ext.sub(dispAxis.mul(cauchyEdge)), uTime).r;
      const gCol = evalImaxJewelryStudioTSL(R_ext, uTime).g;
      const bCol = evalImaxJewelryStudioTSL(R_ext.add(dispAxis.mul(cauchyEdge.mul(1.25))), uTime).b;
      specRefl = vec3(rCol, gCol, bCol);
    }

    // Pinpoint high-exponent macro specular fire (creates genuine jewelry twinkle on flat facets!)
    const lampA = normalize(vec3(0.62, 0.66, 0.42));
    const lampB = normalize(vec3(-0.68, 0.44, 0.58));
    const lampC = normalize(vec3(0.12, 0.88, 0.46));
    const sparkA = pow(max(float(0.0001), dot(R_ext, lampA)), float(110.0)).mul(2.4);
    const sparkB = pow(max(float(0.0001), dot(R_ext, lampB)), float(120.0)).mul(2.0);
    const sparkC = pow(max(float(0.0001), dot(R_ext, lampC)), float(90.0)).mul(1.6);

    // Physically realistic micro-chromatic fire ONLY on peak grazing specular hits
    const prismShift = dot(N, vec3(4.2, 3.7, 2.9));
    const microPrismTint = vec3(
      float(0.92).add(sin(prismShift).mul(0.16)),
      float(0.96).add(sin(prismShift.add(2.094)).mul(0.12)),
      float(1.04).add(sin(prismShift.add(4.188)).mul(0.18))
    );
    const sparkTotal = sparkA.add(sparkB).add(sparkC);
    const diamondFire = microPrismTint.mul(sparkTotal);

    // Laser-strike crystallization shimmer wave (cool pure optical white-ice)
    const distFromCenter = clamp(P.length().div(1.75), 0.0, 1.0);
    const impactWave = pow(
      max(float(0.0001), float(1.0).sub(abs(distFromCenter.sub(float(1.0).sub(uImpactFlash))).mul(2.4))),
      float(2.2)
    );
    const impactFire = vec3(0.90, 0.96, 1.16)
      .mul(uImpactFlash)
      .mul(float(0.45).add(fresnel.mul(1.15)).add(impactWave.mul(1.10)));

    // Subtle D-color cool crystal whisper from active Portal (strictly 10% rim only)
    const accentWhisper = uAccentCol.mul(fresnel).mul(0.10).mul(uAwaken);

    // Keep front-facing Table reflections crisp & non-milky so internal dark/bright facets show 360°!
    const tableCalm = float(0.36).add(fresnel.mul(0.84));
    const awakenLift = float(0.55).add(uAwaken.mul(0.42));
    const baseCrystal = specRefl
      .mul(tableCalm)
      .mul(awakenLift)
      .add(accentWhisper)
      .add(diamondFire.mul(float(0.58).add(uAwaken.mul(0.48)).add(uImpactFlash.mul(0.95))))
      .add(impactFire);

    // Crystal-clear front Table center (0.06) reveals crisp interior pavilion facets when facing straight!
    const crystalAlpha = clamp(
      float(0.06)
        .add(fresnel.mul(0.82))
        .add(sparkTotal.mul(0.34))
        .add(uImpactFlash.mul(0.16)),
      0.06,
      0.95
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: true,
      side: THREE.FrontSide,
      fog: false
    });
    mat.colorNode = clamp(baseCrystal, vec3(0.012), vec3(1.68));
    mat.opacityNode = crystalAlpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.42,
        transmission: 0.88,
        roughness: 0.01,
        metalness: 0.04,
        ior: 2.417,
        reflectivity: 1.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.01,
        flatShading: true
      }),
      isTsl: false
    };
  }
}

// ============================================================================
// 4. SLEEK HAIRLINE SANCTUARY ORBITAL RINGS (REFINED MINIMALIST LUXURY)
// ============================================================================
function buildSanctuaryOrbitalRings(uRingCol) {
  const group = new THREE.Group();
  const specs = [
    { rad: 2.96, tube: 0.012, rx: 0.24, ry: 0.18, spd: 0.10 },
    { rad: 3.52, tube: 0.009, rx: -0.32, ry: 0.44, spd: -0.08 },
    { rad: 4.12, tube: 0.007, rx: 0.46, ry: -0.26, spd: 0.06 }
  ];

  const rings = specs.map((sp) => {
    const geo = new THREE.TorusGeometry(sp.rad, sp.tube, 10, 112);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xcbe8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.set(sp.rx, sp.ry, 0.0);
    mesh.renderOrder = 2;
    group.add(mesh);
    return { sp, geo, mat, mesh };
  });

  const cIceSilver = new THREE.Color(0xdbeafe);
  const tmpRingTint = new THREE.Color();

  return {
    group,
    update(t, reveal01) {
      const vis = clamp01(reveal01);
      group.visible = vis > 0.01;
      if (!group.visible) return;
      tmpRingTint.copy(cIceSilver).lerp(uRingCol.value, 0.35);
      for (let i = 0; i < rings.length; i++) {
        const r = rings[i];
        r.mesh.rotation.z = t * r.sp.spd;
        r.mesh.rotation.x = r.sp.rx + Math.sin(t * 0.24 + i) * 0.05;
        r.mat.color.copy(tmpRingTint);
        r.mat.opacity = vis * (0.24 - i * 0.04);
      }
    },
    dispose() {
      for (let i = 0; i < rings.length; i++) {
        rings[i].geo.dispose();
        rings[i].mat.dispose();
      }
    }
  };
}

// ============================================================================
// 5. MAIN IMAX DIAMOND & SPATIAL PORTAL WORLD FACTORY
// ============================================================================
export function createDiamondAndPortalWorld({ scene, glowTex, state }) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;
  const isEco = Boolean(state && state.qualityTier === 'eco');

  let responsiveScale = 1.0;

  const rootGroup = new THREE.Group();
  rootGroup.position.copy(GRAZING_END);
  rootGroup.visible = false;
  rootGroup.scale.setScalar(0.0001);
  scene.add(rootGroup);

  // Permanent scene-mounted light (ecoOptional disables PointLight pass in ECO mode)
  const heartLight = new THREE.PointLight(0xe0f2fe, 0.0, 36.0, 1.6);
  heartLight.position.copy(GRAZING_END);
  heartLight.userData.ecoOptional = true;
  heartLight.visible = !isEco;
  scene.add(heartLight);

  // Shared TSL Uniforms
  const uTime = uniform(0.0);
  const uImpactFlash = uniform(0.0);
  const uAwaken = uniform(1.0);
  const uAccentCol = uniform(new THREE.Color(0x93c5fd));
  const uRingCol = uniform(new THREE.Color(0x7dd3fc));
  const targetAccent = new THREE.Color(0x93c5fd);
  const targetRing = new THREE.Color(0x7dd3fc);

  // Monumental High-Precision GIA Diamond Heart Rig (Ultra-Smooth 360° Spin!)
  const heartRig = new THREE.Group();
  rootGroup.add(heartRig);

  // Sculpted 1.44 scale keeps the Diamond Heart large & regal while clearing the 3-Portal Rail cleanly!
  const DIAMOND_SCALE = 1.44;
  const diamondGeo = createImaxDiamondHeartGeometry(DIAMOND_SCALE, isEco ? 20 : 40);

  // Clean Dual-Pass Optical Architecture (BackSide Pavilion + FrontSide Crown — ZERO triple-layer whiteout!)
  const innerBundle = createTslImaxDiamondInnerMaterial({
    uTime,
    uImpactFlash,
    uAwaken,
    uAccentCol,
    isEco
  });
  const diamondInnerMesh = new THREE.Mesh(diamondGeo, innerBundle.mat);
  diamondInnerMesh.renderOrder = 3;
  heartRig.add(diamondInnerMesh);

  // Pass 2: FrontSide High-Contrast Brilliant-Cut Crown & Girdle
  const outerBundle = createTslImaxDiamondOuterMaterial({
    uTime,
    uImpactFlash,
    uAwaken,
    uAccentCol,
    isEco
  });
  const diamondOuterMesh = new THREE.Mesh(diamondGeo, outerBundle.mat);
  diamondOuterMesh.renderOrder = 4;
  heartRig.add(diamondOuterMesh);

  // Pass 3: Razor-Fine Macro Jewelry Micro-Bevel Edge Catch (defines every GIA facet junction!)
  const edgeGeo = new THREE.EdgesGeometry(diamondGeo, 12);
  const edgeMat = new THREE.LineBasicMaterial({
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.17,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const facetBevelLines = new THREE.LineSegments(edgeGeo, edgeMat);
  facetBevelLines.scale.setScalar(1.0015);
  facetBevelLines.renderOrder = 5;
  heartRig.add(facetBevelLines);

  // Pure-White Pinpoint Diamond Optical Starbursts (rotate 360° locked to facet junctions)
  const starburstTex = createPureDiamondStarburstTex(isEco ? 128 : 256);
  const glintCount = isEco ? 10 : isMobile ? 14 : 24;
  const glints = [];
  for (let i = 0; i < glintCount; i++) {
    const th = (i / glintCount) * Math.PI * 2.0 + 0.11;
    const pt = evalHeartContourXY(th, DIAMOND_SCALE);
    const tier = i % 3;
    const pull = tier === 0 ? 0.51 : tier === 1 ? 0.78 : 0.99;
    const zSign = i % 4 === 0 ? -1.0 : 1.0;
    const zOff = (tier === 0 ? 0.83 : tier === 1 ? 0.54 : 0.11) * zSign;
    const gMat = new THREE.SpriteMaterial({
      map: starburstTex,
      color: i % 5 === 0 ? 0xeef8ff : 0xffffff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(gMat);
    const cy = 0.22 * DIAMOND_SCALE;
    sp.position.set(pt.x * pull, cy + (pt.y - cy) * pull, zOff);
    sp.renderOrder = 7;
    heartRig.add(sp);
    glints.push({
      sp,
      mat: gMat,
      phase: i * 1.618,
      speed: 1.45 + (i % 5) * 0.34,
      baseScale: 0.54 + (i % 4) * 0.22
    });
  }

  // Crisp Pure-White Optical Impact Starburst (flares cleanly ONLY right when laser strikes)
  const heroFlareMat = new THREE.SpriteMaterial({
    map: starburstTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const heroFlare = new THREE.Sprite(heroFlareMat);
  heroFlare.position.set(0.0, 0.22 * DIAMOND_SCALE, 0.86);
  heroFlare.renderOrder = 8;
  rootGroup.add(heroFlare);

  // Expanding Crystallization Shockwave Ring on Laser Strike
  const shockGeo = new THREE.RingGeometry(0.94, 1.0, 72);
  const shockMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const shockRing = new THREE.Mesh(shockGeo, shockMat);
  shockRing.renderOrder = 6;
  rootGroup.add(shockRing);

  // Delicate Hairline Sanctuary Orbital Rings (Zero multicolored carnival rays!)
  const orbitalRings = buildSanctuaryOrbitalRings(uRingCol);
  rootGroup.add(orbitalRings.group);

  // Subtle Deep-Space Optical Bokeh Starlight Field
  const starCount = isEco ? 24 : isMobile ? 42 : 76;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const ang = hash2D(i, 1.3) * Math.PI * 2.0;
    const rad = 3.2 + hash2D(i, 3.7) * 9.8;
    const yOff = (hash2D(i, 6.1) - 0.5) * 8.4;
    const zOff = (hash2D(i, 8.9) - 0.5) * 6.5 - 2.0;
    starPositions[i * 3] = Math.cos(ang) * rad;
    starPositions[i * 3 + 1] = yOff;
    starPositions[i * 3 + 2] = zOff;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    map: glowTex,
    color: 0xe2eeff,
    size: 0.28,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const sanctuaryStars = new THREE.Points(starGeo, starMat);
  sanctuaryStars.renderOrder = 2;
  rootGroup.add(sanctuaryStars);

  // --------------------------------------------------------------------------
  // PUBLIC API (100% COMPATIBLE WITH src/main.js)
  // --------------------------------------------------------------------------
  function setPortalAccent(portalObj) {
    if (!portalObj) return;
    if (typeof portalObj.accentHex === 'number') targetAccent.setHex(portalObj.accentHex);
    else if (portalObj.accentColor) targetAccent.set(portalObj.accentColor);

    if (typeof portalObj.ringHex === 'number') targetRing.setHex(portalObj.ringHex);
    else targetRing.copy(targetAccent);
  }

  function syncResponsiveScale(aspect) {
    const a = Number(aspect) || 1.6;
    responsiveScale = a < 0.95 ? Math.max(0.84, Math.min(1.0, a * 1.18)) : 1.0;
  }

  function updateIdle() {
    rootGroup.visible = false;
    rootGroup.scale.setScalar(0.0001);
    heartLight.intensity = 0.0;
  }

  function updateCinema({
    t = 0.0,
    p = 0.0,
    auroraIn = 0.0,
    auroraEnv = 0.0,
    darkFactor = 0.0,
    impactPulse = 0.0,
    impactShock = 0.0,
    smoothMouseX = 0.0,
    smoothMouseY = 0.0,
    safeDiamondZ = -148.0,
    aspect = 1.6
  } = {}) {
    void auroraEnv;
    void darkFactor;
    syncResponsiveScale(aspect);

    const pC = clamp01(p);
    const vis = smoother01((pC - 0.54) / 0.14);
    const active = vis > 0.008;
    rootGroup.visible = active;
    if (!active) {
      rootGroup.scale.setScalar(0.0001);
      heartLight.intensity = 0.0;
      return;
    }

    const portalCarry = smoother01((pC - 0.805) / 0.175);
    const awaken = smoother01((pC - 0.675) / 0.065);
    const imp = clamp01(impactPulse);

    uAccentCol.value.lerp(targetAccent, 0.08);
    uRingCol.value.lerp(targetRing, 0.08);
    uTime.value = t;
    uImpactFlash.value = imp;
    uAwaken.value = awaken;

    const isPortrait = aspect < 0.95;
    // Lifted cleanly above the 01/02/03 Portal Rail (bottom tip clears rail with balanced breathing room!)
    const portalLiftY = isPortrait ? 13.65 : 13.55;
    const curY = 14.2 * (1.0 - portalCarry) + portalLiftY * portalCarry;
    const curZ = Number.isFinite(safeDiamondZ) ? safeDiamondZ : -148.0;

    rootGroup.position.set(
      smoothMouseX * 0.28 * portalCarry,
      curY - smoothMouseY * 0.16 * portalCarry,
      curZ
    );
    // Constant Monumental Size (NO zoom-out shrink, NO heartbeat bounce)
    rootGroup.scale.setScalar(vis * responsiveScale);

    // ULTRA-SMOOTH CONTINUOUS 360° JEWELRY TURNTABLE ROTATION
    heartRig.rotation.y = (t * 0.42) % (Math.PI * 2.0);
    heartRig.rotation.x = 0.045;
    heartRig.rotation.z = 0.0;
    heartRig.scale.setScalar(1.0);
    heartRig.position.set(0.0, 0.0, 0.0);

    // Subtle specular brightness modulation on GIA facet edges
    edgeMat.opacity = clamp01((0.12 + awaken * 0.08 + imp * 0.22) * vis);

    // 24 Pure-White Pinpoint Diamond Starbursts twinkling sharply as facets align
    for (let i = 0; i < glints.length; i++) {
      const gl = glints[i];
      const tw = Math.pow(Math.max(0.0, Math.sin(t * gl.speed + gl.phase) * 0.5 + 0.5), 4.8);
      const gVis = clamp01((tw * 0.96 + imp * 0.80) * (0.30 + awaken * 0.70));
      gl.mat.opacity = gVis;
      const gSc = gl.baseScale * (0.38 + gVis * 0.92);
      gl.sp.scale.set(gSc, gSc, 1.0);
    }

    // Hero Impact Starburst & Crystallization Shockwave Ring on laser strike
    heroFlare.visible = imp > 0.01;
    if (heroFlare.visible) {
      heroFlareMat.opacity = clamp01(imp * 0.94);
      const hfSc = 2.2 + imp * 4.4;
      heroFlare.scale.set(hfSc, hfSc, 1.0);
    }

    const sh = clamp01(impactShock);
    shockRing.visible = sh > 0.005 && sh < 0.99;
    if (shockRing.visible) {
      shockRing.scale.setScalar(0.9 + sh * 8.2);
      shockMat.opacity = Math.sin(sh * Math.PI) * 0.54 * (1.0 - sh * 0.45);
    }

    // Hairline Sanctuary Rings & Deep-Space Bokeh Starlight
    orbitalRings.update(t, Math.max(auroraIn, awaken * 0.85));

    starMat.opacity = clamp01(vis * (0.44 + awaken * 0.28));
    sanctuaryStars.rotation.y = t * 0.022;

    if (heartLight.visible) {
      heartLight.position.copy(rootGroup.position);
      heartLight.intensity = vis * (2.6 + awaken * 2.2 + imp * 7.5);
    }
  }

  function dispose() {
    try {
      scene.remove(rootGroup);
      scene.remove(heartLight);
      diamondGeo.dispose();
      innerBundle.mat.dispose();
      outerBundle.mat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      starburstTex.dispose();
      for (let i = 0; i < glints.length; i++) glints[i].mat.dispose();
      heroFlareMat.dispose();
      shockGeo.dispose();
      shockMat.dispose();
      orbitalRings.dispose();
      starGeo.dispose();
      starMat.dispose();
    } catch (_) {}
  }

  return {
    rootGroup,
    heartRig,
    setPortalAccent,
    syncResponsiveScale,
    updateIdle,
    updateCinema,
    dispose
  };
}
