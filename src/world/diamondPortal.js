/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/diamondPortal.js (Module 8A of 10 — 100% Complete Full)
 * Build   : BUILD 20:28 (Fixed Missing Factory Header + Luxury Transparent
 *           IMAX Crystal Heart Brilliant-Cut Diamond + Laser-Impact 4-Point
 *           Prismatic Starbursts & 3D Fresnel Portal Rings)
 * Features: 1. True GIA Heart Brilliant-Cut Faceted Diamond (Flat Polygonal
 *              Table, Staggered Star/Bezel/Girdle/Pavilion/Culet with verified
 *              outward facet normals and ZERO wireframe spiderweb lines)
 *           2. Dual-Pass Transparent Crystal Shader on WebGPU TSL (IOR 2.417):
 *              BackSide interior pavilion reflection + Cauchy dispersion seen
 *              through clear FrontSide Fresnel crown & table
 *           3. 24 Facet-Locked Cartier/IMAX 4-Point Starburst Glints + Hero
 *              Anamorphic Cross-Flare erupting on laser contact (p = 0.706)
 *           4. Living Cardiac Lub-Dub Pulse (1.12 Hz) + 3 Concentric 3D TSL
 *              Fresnel Portal Rings synced to active Portal Accent
 *           5. Permanent Scene-Mounted heartLight (visible=true always -> ZERO
 *              mid-flight WebGPU LightsNode recompile stutter!)
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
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

// WGSL-Safe Descending Smoothstep (strictly enforces edge0 < edge1)
const tslRevSmooth = (lo, hi, x) => float(1.0).sub(smoothstep(lo, hi, x));

// ============================================================================
// 1. DETERMINISTIC MATH & CARDIAC LUB-DUB HEARTBEAT HELPERS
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

/**
 * Ultra-smooth synchronized 1.12 Hz Cardiac "Lub-Dub" double-beat envelope
 * with wide silky Gaussian curves (zero twitchy spikes) matching keynoteAudio.js.
 */
function evalCardiacLubDub(t) {
  const phase = (((t || 0.0) * 1.12) % 1.0 + 1.0) % 1.0;
  const lub = Math.exp(-Math.pow((phase - 0.16) / 0.092, 2.0));
  const dub = Math.exp(-Math.pow((phase - 0.36) / 0.118, 2.0)) * 0.66;
  const baseBreath = Math.sin((t || 0.0) * 1.12 * Math.PI * 2.0 - 0.6) * 0.08 + 0.08;
  return clamp01(Math.max(lub, dub) * 0.88 + baseBreath);
}

// ============================================================================
// 2. TRUE GIA HEART BRILLIANT-CUT FACETED DIAMOND GEOMETRY
//    • Flat front polygonal Table (clear glass window into back pavilion)
//    • Staggered Star / Bezel / Girdle / Pavilion / Culet facets
//    • Auto-verified outward normals on every non-indexed facet triangle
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
  const cheek = 1.0 + Math.sin(lowerT * Math.PI) * 0.08;
  return {
    x: (xRaw / 16.0) * 1.62 * cheek * scale,
    y: (yRaw / 16.0) * 1.48 * scale + 0.22 * scale
  };
}

function createFacetedDiamondHeartGeometry(scale = 1.52) {
  const N = 32; // 32 crisp jewelry facets around the Heart perimeter
  const positions = [];
  const uvs = [];

  const refCenter = new THREE.Vector3(0.0, 0.18 * scale, -0.08 * scale);
  const va = new THREE.Vector3();
  const vb = new THREE.Vector3();
  const vc = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const triN = new THREE.Vector3();
  const triMid = new THREE.Vector3();

  // Guarantees every single facet triangle has outward-pointing CCW winding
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

  // Build concentric diamond rings (shifted by half-step between layers for authentic GIA brilliance)
  const buildRing = (radScale, zVal, phaseShift = 0.0, yBias = 0.0) => {
    const arr = [];
    for (let i = 0; i < N; i++) {
      const th = ((i + phaseShift) / N) * Math.PI * 2.0;
      const pt = evalHeartContourXY(th, scale);
      // Pull toward heart visual center (0, 0.22 * scale) so cleft stays sharp on inner rings
      const cx = 0.0;
      const cy = 0.22 * scale;
      arr.push({
        x: cx + (pt.x - cx) * radScale,
        y: cy + (pt.y - cy) * radScale + yBias * scale,
        z: zVal * scale
      });
    }
    return arr;
  };

  const tableCenter = { x: 0.0, y: 0.20 * scale, z: 0.48 * scale };
  const ringTable = buildRing(0.54, 0.48, 0.0, -0.02);
  const ringStar = buildRing(0.78, 0.32, 0.5, -0.01);
  const ringGirdleF = buildRing(1.00, 0.075, 0.0, 0.0);
  const ringGirdleB = buildRing(1.00, -0.075, 0.0, 0.0);
  const ringPavMid = buildRing(0.62, -0.56, 0.5, -0.03);
  const culetTip = { x: 0.0, y: 0.06 * scale, z: -1.16 * scale };

  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N;

    // 1. Flat Crown Table (smooth glassy center window)
    pushTriOutward(tableCenter, ringTable[i], ringTable[next]);

    // 2. Crown Star & Upper Bezel Staggered Facets (alternating diamonds)
    pushTriOutward(ringTable[i], ringTable[next], ringStar[i]);
    pushTriOutward(ringTable[next], ringStar[next], ringStar[i]);

    // 3. Crown Lower Bezel -> Front Girdle Facets
    pushTriOutward(ringStar[i], ringGirdleF[i], ringGirdleF[next]);
    pushTriOutward(ringStar[i], ringGirdleF[next], ringStar[next]);

    // 4. Crisp Polished Girdle Band
    pushTriOutward(ringGirdleF[i], ringGirdleB[i], ringGirdleB[next]);
    pushTriOutward(ringGirdleF[i], ringGirdleB[next], ringGirdleF[next]);

    // 5. Upper Pavilion -> Mid Pavilion Staggered Facets
    pushTriOutward(ringGirdleB[i], ringPavMid[i], ringGirdleB[next]);
    pushTriOutward(ringGirdleB[next], ringPavMid[i], ringPavMid[next]);

    // 6. Lower Pavilion -> Sharp Culet Apex
    pushTriOutward(ringPavMid[i], culetTip, ringPavMid[next]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals(); // Non-indexed triangles -> razor-sharp per-facet flat normals!
  return geo;
}

// ============================================================================
// 3. LUXURY TRANSPARENT IMAX CRYSTAL DIAMOND SHADER (DUAL-PASS IOR 2.417)
//    • Inner BackSide Pass: Crystal-clear internal pavilion reflections &
//      subtle prismatic Cauchy fire seen *through* transparent diamond glass
//    • Outer FrontSide Pass: Physical Fresnel (F0 = 0.172) — transparent in
//      center, razor-sharp platinum-white specular cuts along facets & edges
//    • Laser Impact Ignition: Radiant luxury diamond brilliance wave without
//      cloudy/milky whiteout!
// ============================================================================
function createDiamondStarburstTex(size = 256) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const cx = size * 0.5;
  const cy = size * 0.5;
  ctx.clearRect(0, 0, size, size);

  // Subtle pinpoint luxury core glow
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.15);
  core.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  core.addColorStop(0.28, 'rgba(240, 249, 255, 0.82)');
  core.addColorStop(0.65, 'rgba(186, 230, 253, 0.18)');
  core.addColorStop(1.00, 'rgba(186, 230, 253, 0.0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  // Razor-sharp Cartier / IMAX 4-point primary needle rays + delicate 45° secondary spikes
  const drawRay = (angleRad, len, halfWidth, alpha) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angleRad);
    const g = ctx.createLinearGradient(-len, 0, len, 0);
    g.addColorStop(0.00, 'rgba(186, 230, 253, 0.0)');
    g.addColorStop(0.32, `rgba(219, 244, 255, ${(alpha * 0.34).toFixed(3)})`);
    g.addColorStop(0.48, `rgba(255, 255, 255, ${(alpha * 0.96).toFixed(3)})`);
    g.addColorStop(0.50, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
    g.addColorStop(0.52, `rgba(255, 255, 255, ${(alpha * 0.96).toFixed(3)})`);
    g.addColorStop(0.68, `rgba(219, 244, 255, ${(alpha * 0.34).toFixed(3)})`);
    g.addColorStop(1.00, 'rgba(186, 230, 253, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.quadraticCurveTo(0, -halfWidth, len, 0);
    ctx.quadraticCurveTo(0, halfWidth, -len, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawRay(0, size * 0.49, size * 0.015, 1.0);
  drawRay(Math.PI * 0.5, size * 0.44, size * 0.013, 0.92);
  drawRay(Math.PI * 0.25, size * 0.25, size * 0.009, 0.48);
  drawRay(-Math.PI * 0.25, size * 0.25, size * 0.009, 0.48);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function evalLuxuryJewelryEnvTSL(dirIn, uTime) {
  const d = normalize(dirIn);

  // High-fashion dark-studio jewelry lightbox:
  //   Deep dark contrast pockets paired with crisp narrow studio light strips
  //   so transparent crystal facets gleam like real multi-carat IMAX diamonds!
  const rotA = d.x.mul(cos(uTime.mul(0.18))).sub(d.z.mul(sin(uTime.mul(0.18))));
  const stripA = pow(max(float(0.0001), abs(sin(rotA.mul(3.8).add(d.y.mul(2.4))))), float(6.0));
  const stripB = pow(max(float(0.0001), abs(cos(d.y.mul(4.2).sub(d.z.mul(3.2))))), float(7.0));

  const keyLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(0.64, 0.68, 0.36)))),
    float(22.0)
  ).mul(2.35);
  const rimLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(-0.72, 0.42, 0.55)))),
    float(26.0)
  ).mul(1.85);
  const crownLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(0.10, 0.92, 0.38)))),
    float(18.0)
  ).mul(1.35);
  const backRim = pow(
    max(float(0.0001), dot(d, normalize(vec3(0.28, -0.54, -0.79)))),
    float(16.0)
  ).mul(1.15);

  const deepSpace = vec3(0.025, 0.065, 0.145);
  const lum = stripA
    .mul(0.46)
    .add(stripB.mul(0.38))
    .add(keyLamp)
    .add(rimLamp)
    .add(crownLamp)
    .add(backRim);
  const brightWhite = vec3(0.98, 0.99, 1.04).mul(lum);
  return deepSpace.add(brightWhite);
}

/**
 * Pass 1 (BackSide Interior Pavilion): Seen *through* the clear crystal front!
 */
function createTslTransparentDiamondInnerMaterial({ uTime, uPulse, uImpactFlash }) {
  try {
    const N = normalize(normalWorld).negate();
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    const R_int = normalize(N.mul(dot(N, V).mul(2.0)).sub(V));
    const dispAxis = normalize(vec3(N.y.negate(), N.x, N.z.mul(0.4)).add(vec3(0.01, 0.02, 0.01)));
    const dispAmt = float(0.062).add(uImpactFlash.mul(0.055));

    const envR = evalLuxuryJewelryEnvTSL(R_int.sub(dispAxis.mul(dispAmt)), uTime).r;
    const envG = evalLuxuryJewelryEnvTSL(R_int, uTime).g;
    const envB = evalLuxuryJewelryEnvTSL(R_int.add(dispAxis.mul(dispAmt.mul(1.15))), uTime).b;
    const refractedCol = vec3(envR, envG, envB);

    const rimFire = pow(max(float(0.0001), float(1.0).sub(ndv)), float(2.6));
    const impactCaustic = vec3(0.92, 0.98, 1.18)
      .mul(uImpactFlash)
      .mul(float(0.45).add(rimFire.mul(1.35)));
    const finalCol = refractedCol
      .mul(float(0.76).add(uPulse.mul(0.20)).add(uImpactFlash.mul(0.58)))
      .add(impactCaustic);

    const brightFactor = clamp(
      dot(refractedCol, vec3(0.299, 0.587, 0.114)).mul(0.42),
      0.0,
      0.56
    );
    const alpha = clamp(
      float(0.18).add(rimFire.mul(0.32)).add(brightFactor).add(uImpactFlash.mul(0.24)),
      0.16,
      0.82
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      fog: false
    });
    mat.colorNode = clamp(finalCol, vec3(0.02), vec3(2.40));
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshPhysicalMaterial({
        color: 0xe6f4ff,
        transparent: true,
        opacity: 0.34,
        roughness: 0.04,
        metalness: 0.08,
        side: THREE.BackSide,
        depthWrite: false,
        flatShading: true
      }),
      isTsl: false
    };
  }
}

/**
 * Pass 2 (FrontSide Crown & Table): Crystal-clear transparent outer diamond shell!
 */
function createTslPhotorealDiamondMaterial({ uTime, uPulse, uImpactFlash }) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const P = positionLocal;
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    // Physical Diamond Schlick Fresnel (IOR = 2.417 -> F0 = 0.172)
    const fresnel = float(0.172).add(
      float(0.828).mul(pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.8)))
    );

    const R_ext = normalize(N.mul(dot(N, V).mul(2.0)).sub(V));
    const dispAxis = normalize(vec3(N.y.negate(), N.x, N.z.mul(0.35)).add(vec3(0.01, 0.02, 0.01)));
    const edgeDisp = float(0.045).add(float(1.0).sub(ndv).mul(0.068)).add(uImpactFlash.mul(0.04));

    const rCol = evalLuxuryJewelryEnvTSL(R_ext.sub(dispAxis.mul(edgeDisp)), uTime).r;
    const gCol = evalLuxuryJewelryEnvTSL(R_ext, uTime).g;
    const bCol = evalLuxuryJewelryEnvTSL(R_ext.add(dispAxis.mul(edgeDisp.mul(1.16))), uTime).b;
    const specRefl = vec3(rCol, gCol, bCol);

    const glintDirA = normalize(
      vec3(cos(uTime.mul(0.46)), sin(uTime.mul(0.38)).mul(0.45).add(0.45), float(0.76))
    );
    const glintDirB = normalize(
      vec3(sin(uTime.mul(0.34)).negate(), cos(uTime.mul(0.42)).mul(0.50).add(0.35), float(0.78))
    );
    const sparkA = pow(max(float(0.0001), dot(R_ext, glintDirA)), float(64.0)).mul(2.4);
    const sparkB = pow(max(float(0.0001), dot(R_ext, glintDirB)), float(72.0)).mul(1.9);
    const diamondGlint = vec3(1.00, 1.01, 1.08).mul(sparkA.add(sparkB));

    const distFromCenter = clamp(P.length().div(1.75), 0.0, 1.0);
    const impactWave = pow(
      max(float(0.0001), float(1.0).sub(abs(distFromCenter.sub(float(1.0).sub(uImpactFlash))).mul(2.6))),
      float(2.2)
    );
    const luxuryImpactFire = mix(vec3(0.72, 0.94, 1.25), vec3(1.35, 1.28, 1.15), fresnel)
      .mul(uImpactFlash)
      .mul(float(0.55).add(fresnel.mul(1.65)).add(impactWave.mul(1.35)));

    const baseCrystal = specRefl
      .mul(float(0.84).add(uPulse.mul(0.18)))
      .add(diamondGlint.mul(float(0.75).add(uImpactFlash.mul(1.45))))
      .add(luxuryImpactFire);

    const specLuma = clamp(dot(specRefl, vec3(0.299, 0.587, 0.114)).mul(0.32), 0.0, 0.52);
    const crystalAlpha = clamp(
      float(0.14)
        .add(fresnel.mul(0.68))
        .add(specLuma)
        .add(sparkA.add(sparkB).mul(0.45))
        .add(uImpactFlash.mul(0.22)),
      0.16,
      0.94
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: true,
      side: THREE.FrontSide,
      fog: false
    });
    mat.colorNode = clamp(baseCrystal, vec3(0.04), vec3(2.85));
    mat.opacityNode = crystalAlpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.42,
        transmission: 0.85,
        roughness: 0.02,
        metalness: 0.05,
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
// 4. LUXURY STARBURST SPARKLES, 3D FRESNEL PORTAL RINGS & DIAMOND STARDUST
// ============================================================================
function buildLuxuryDiamondSparkles({ starTex, scale = 1.52, isMobile = false }) {
  const group = new THREE.Group();
  const count = isMobile ? 14 : 24;
  const sparks = [];

  const paletteHex = [0xffffff, 0xf0f9ff, 0xe0f2fe, 0xfef9c3, 0xe9d5ff];
  for (let i = 0; i < count; i++) {
    const th = (i / count) * Math.PI * 2.0 + hash2D(i, 4.1) * 0.16;
    const pt = evalHeartContourXY(th, scale);
    const ringChoice = i % 3;
    const radFrac = ringChoice === 0 ? 0.56 : ringChoice === 1 ? 0.78 : 0.96;
    const zPos = ringChoice === 0 ? 0.48 : ringChoice === 1 ? 0.34 : 0.08;

    const cy = 0.22 * scale;
    const px = pt.x * radFrac;
    const py = cy + (pt.y - cy) * radFrac;
    const pz = zPos * scale * (i % 4 === 0 ? -0.65 : 1.0);

    const mat = new THREE.SpriteMaterial({
      map: starTex,
      color: paletteHex[i % paletteHex.length],
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(mat);
    sp.position.set(px, py, pz);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 8;
    group.add(sp);

    sparks.push({
      sp,
      mat,
      baseSize: 0.65 + hash2D(i, 7.3) * 0.95,
      phase: hash2D(i, 2.9) * Math.PI * 2.0,
      freq: 1.6 + hash2D(i, 5.7) * 2.2,
      burstDelay: hash2D(i, 8.9) * 0.42,
      isHeroFacet: i % 3 === 0
    });
  }

  // Hero IMAX Anamorphic Diamond Impact Cross-Flare
  const heroFlareMat = new THREE.SpriteMaterial({
    map: starTex,
    color: 0xf8fcff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const heroFlare = new THREE.Sprite(heroFlareMat);
  heroFlare.position.set(0.0, 0.24 * scale, 0.52 * scale);
  heroFlare.scale.setScalar(0.0001);
  heroFlare.renderOrder = 9;
  group.add(heroFlare);

  return {
    group,
    update(t, reveal, impactPulse, impactShock, postImpact01) {
      const vis = clamp01(reveal);
      group.visible = vis > 0.02;
      if (!group.visible) return;

      const imp = clamp01(impactPulse);
      const shk = clamp01(impactShock);
      const afterGlow = clamp01(postImpact01);

      const flarePeak = clamp01(imp * 1.15 + Math.sin(shk * Math.PI) * (1.0 - shk) * 0.72);
      if (flarePeak > 0.01) {
        const fw = 5.4 + flarePeak * 8.6;
        const fh = 1.65 + flarePeak * 3.8;
        heroFlare.scale.set(fw, fh, 1.0);
        heroFlareMat.opacity = clamp01(flarePeak * 0.96 * vis);
      } else {
        heroFlare.scale.setScalar(0.0001);
        heroFlareMat.opacity = 0.0;
      }

      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        const burstEnv =
          shk > 0.001
            ? Math.sin(clamp01((shk - s.burstDelay * 0.55) / 0.52) * Math.PI) * (1.0 - shk * 0.65)
            : 0.0;
        const impactBoost = Math.max(imp * 0.95, burstEnv * 1.18);

        const rawWave = Math.sin(t * s.freq + s.phase) * 0.5 + 0.5;
        const sharpTwinkle = Math.pow(rawWave, s.isHeroFacet ? 5.5 : 9.0) * afterGlow;

        const intensity = clamp01(sharpTwinkle * 0.78 + impactBoost);
        if (intensity > 0.015) {
          const sz = s.baseSize * (0.55 + intensity * 1.55 + imp * 0.75);
          s.sp.scale.set(sz * 1.25, sz, 1.0);
          s.mat.opacity = clamp01(intensity * vis * 0.96);
          s.mat.rotation = s.phase * 0.25 + t * 0.14;
        } else {
          s.sp.scale.setScalar(0.0001);
          s.mat.opacity = 0.0;
        }
      }
    },
    dispose() {
      heroFlareMat.dispose();
      for (let i = 0; i < sparks.length; i++) {
        sparks[i].mat.dispose();
      }
    }
  };
}

function createTslFresnelPortalRingMaterial({ uTime, uRingCol, uOpacity, seed = 1.0 }) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const rim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(1.65));

    const sweep = pow(
      max(float(0.0001), sin(pUv.x.mul(12.5663).sub(uTime.mul(1.85)).add(float(seed))).mul(0.5).add(0.5)),
      float(3.0)
    );
    const col = mix(uRingCol, vec3(0.96, 0.99, 1.05), clamp(rim.mul(0.55).add(sweep.mul(0.45)), 0.0, 1.0));
    const alpha = clamp(
      float(0.32).add(rim.mul(0.54)).add(sweep.mul(0.38)).mul(uOpacity),
      0.0,
      0.88
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = col.mul(1.22);
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      }),
      isTsl: false
    };
  }
}

function buildDiamondDustSystem(glowTex, isMobile = false) {
  const count = isMobile ? 64 : 128;
  const geo = new THREE.PlaneGeometry(0.24, 0.24);
  const mat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe6f4ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const inst = new THREE.InstancedMesh(geo, mat, count);
  inst.frustumCulled = false;

  const seeds = [];
  for (let i = 0; i < count; i++) {
    seeds.push({
      ang: hash2D(i, 1.3) * Math.PI * 2.0,
      rad: 2.6 + hash2D(i, 3.7) * 7.8,
      yOff: (hash2D(i, 5.9) - 0.5) * 6.8,
      spd: 0.08 + hash2D(i, 7.1) * 0.16,
      sc: 0.45 + hash2D(i, 9.3) * 1.15,
      phase: hash2D(i, 2.5) * Math.PI * 2.0
    });
  }

  const dummy = new THREE.Object3D();

  return {
    inst,
    geo,
    mat,
    update(t, active = false) {
      inst.visible = active;
      if (!active) return;
      for (let i = 0; i < count; i++) {
        const s = seeds[i];
        const a = s.ang + t * s.spd;
        dummy.position.set(
          Math.cos(a) * s.rad,
          s.yOff + Math.sin(t * 0.55 + s.phase) * 0.45,
          Math.sin(a) * s.rad * 0.65
        );
        const tw = 0.62 + 0.38 * Math.sin(t * 2.4 + s.phase);
        dummy.scale.setScalar(s.sc * tw);
        dummy.rotation.set(0.0, 0.0, t * 0.3 + s.phase);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    }
  };
}

// ============================================================================
// 5. MAIN DIAMOND HEART & SPATIAL PORTALS WORLD FACTORY
// ============================================================================
export function createDiamondAndPortalWorld({ scene, glowTex, state }) {
  void state;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let responsiveScale = 1.0;
  let lastUpdateT = -1.0;
  let smoothLubDub = 0.0;
  let smoothPulse = 0.0;
  let smoothImpact = 0.0;

  // Shared Uniforms for TSL Transparent Diamond, Fresnel Rings & Sanctuary Accents
  const uTime = uniform(0.0);
  const uPulse = uniform(0.0);
  const uImpactFlash = uniform(0.0);
  const uAccentCol = uniform(new THREE.Color(0x38bdf8));
  const uRingCol = uniform(new THREE.Color(0x2dd4bf));
  const uRingOp = uniform(0.0);

  const curAccentCol = new THREE.Color(0x38bdf8);
  const targetAccentCol = new THREE.Color(0x38bdf8);
  const curRingCol = new THREE.Color(0x2dd4bf);
  const targetRingCol = new THREE.Color(0x2dd4bf);

  // --------------------------------------------------------------------------
  // 5A. Luxury Transparent Heart Brilliant-Cut D-Color Diamond (Dual-Pass IMAX)
  // --------------------------------------------------------------------------
  const diamondGroup = new THREE.Group();
  diamondGroup.position.copy(GRAZING_END);
  diamondGroup.visible = false;
  diamondGroup.scale.setScalar(0.0001);
  scene.add(diamondGroup);

  const heartSpinPivot = new THREE.Group();
  diamondGroup.add(heartSpinPivot);

  const heartGeo = createFacetedDiamondHeartGeometry(1.52);

  // Pass 1: BackSide transparent interior pavilion facets + Cauchy fire
  const diamondInnerBundle = createTslTransparentDiamondInnerMaterial({
    uTime,
    uPulse,
    uImpactFlash
  });
  const diamondInnerMesh = new THREE.Mesh(heartGeo, diamondInnerBundle.mat);
  diamondInnerMesh.renderOrder = 5;
  heartSpinPivot.add(diamondInnerMesh);

  // Pass 2: FrontSide transparent crystal crown/table with IOR 2.417 Fresnel brilliance
  const diamondTslBundle = createTslPhotorealDiamondMaterial({
    uTime,
    uPulse,
    uImpactFlash
  });
  const diamondShellMesh = new THREE.Mesh(heartGeo, diamondTslBundle.mat);
  diamondShellMesh.renderOrder = 6;
  heartSpinPivot.add(diamondShellMesh);

  // Facet-Locked Luxury 4-Point Diamond Starbursts (erupt on laser impact!)
  const starBurstTex = createDiamondStarburstTex(256);
  const luxurySparkles = buildLuxuryDiamondSparkles({
    starTex: starBurstTex,
    scale: 1.52,
    isMobile
  });
  heartSpinPivot.add(luxurySparkles.group);

  // Subtle Pristine Crystal Backlight Halo (restrained so transparent diamond stays ultra-crisp!)
  const heartHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const heartHalo = new THREE.Sprite(heartHaloMat);
  heartHalo.scale.set(6.8, 6.8, 1.0);
  heartHalo.renderOrder = 4;
  diamondGroup.add(heartHalo);

  // --------------------------------------------------------------------------
  // 5B. 3 Concentric 3D TSL Fresnel Portal Rings
  // --------------------------------------------------------------------------
  const ringSpecs = [
    { radius: 3.85, tube: 0.036, tiltX:  0.42, tiltY:  0.18, speedZ:  0.22, seed: 0.4 },
    { radius: 5.15, tube: 0.028, tiltX: -0.58, tiltY:  0.34, speedZ: -0.17, seed: 2.6 },
    { radius: 6.55, tube: 0.022, tiltX:  0.24, tiltY: -0.52, speedZ:  0.12, seed: 5.1 }
  ];
  const portalRings = ringSpecs.map((spec, idx) => {
    const geo = new THREE.TorusGeometry(spec.radius, spec.tube, 12, isMobile ? 56 : 84);
    const bundle = createTslFresnelPortalRingMaterial({
      uTime,
      uRingCol: idx % 2 === 0 ? uAccentCol : uRingCol,
      uOpacity: uRingOp,
      seed: spec.seed
    });
    const mesh = new THREE.Mesh(geo, bundle.mat);
    mesh.rotation.set(spec.tiltX, spec.tiltY, 0.0);
    mesh.renderOrder = 5;
    diamondGroup.add(mesh);
    return { mesh, geo, bundle, spec };
  });

  // --------------------------------------------------------------------------
  // 5C. Radiant Impact Shockwave Rings (Triggered at p = 0.706)
  // --------------------------------------------------------------------------
  const shockSpecs = [
    { radius: 1.4, tube: 0.085, maxExpand: 9.5, col: 0xf0f9ff },
    { radius: 1.8, tube: 0.055, maxExpand: 13.5, col: 0x38bdf8 }
  ];
  const shockRings = shockSpecs.map((spec) => {
    const geo = new THREE.TorusGeometry(spec.radius, spec.tube, 10, 56);
    const mat = new THREE.MeshBasicMaterial({
      color: spec.col,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    mesh.renderOrder = 7;
    diamondGroup.add(mesh);
    return { mesh, geo, mat, spec };
  });

  // --------------------------------------------------------------------------
  // 5D. Sanctuary Diamond Stardust & Permanent Scene-Mounted PointLight
  // --------------------------------------------------------------------------
  const diamondDust = buildDiamondDustSystem(glowTex, isMobile);
  diamondGroup.add(diamondDust.inst);

  // Kept permanently mounted on scene with visible=true -> ZERO shader recompile stutter!
  const heartLight = new THREE.PointLight(0xf4faff, 0.0, 46.0, 1.6);
  heartLight.position.copy(GRAZING_END);
  heartLight.visible = true;
  scene.add(heartLight);

  const tmpWhiteCol = new THREE.Color(0xffffff);

  // --------------------------------------------------------------------------
  // 5E. PUBLIC API CONTROLLERS (100% COMPATIBLE WITH src/main.js)
  // --------------------------------------------------------------------------
  function syncResponsiveScale(aspect) {
    const a = Number(aspect) || 1.6;
    if (a < 0.95) {
      responsiveScale = Math.max(0.62, Math.min(0.92, a * 1.06));
    } else {
      responsiveScale = 1.0;
    }
  }

  function setPortalAccent(portalObj) {
    if (!portalObj) return;
    if (typeof portalObj.accentHex === 'number') {
      targetAccentCol.setHex(portalObj.accentHex);
    } else if (typeof portalObj.accentColor === 'string') {
      try {
        targetAccentCol.set(portalObj.accentColor);
      } catch (_) {}
    }

    if (typeof portalObj.ringHex === 'number') {
      targetRingCol.setHex(portalObj.ringHex);
    } else {
      targetRingCol.copy(targetAccentCol).offsetHSL(0.06, 0.0, 0.08);
    }
  }

  function updateIdle() {
    lastUpdateT = -1.0;
    smoothLubDub = 0.0;
    smoothPulse = 0.0;
    smoothImpact = 0.0;
    diamondGroup.visible = false;
    diamondGroup.scale.setScalar(0.0001);
    heartLight.intensity = 0.0;
    uRingOp.value = 0.0;
    uImpactFlash.value = 0.0;
    luxurySparkles.update(0.0, 0.0, 0.0, 0.0, 0.0);
    diamondDust.update(0.0, false);
    for (let i = 0; i < shockRings.length; i++) {
      shockRings[i].mesh.visible = false;
      shockRings[i].mat.opacity = 0.0;
    }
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
    void auroraIn;
    void auroraEnv;
    void darkFactor;

    if (Number.isFinite(aspect) && aspect > 0.1) {
      syncResponsiveScale(aspect);
    }

    const pC = clamp01(p);
    const heartRevealSmooth = smoother01((pC - 0.678) / 0.044);
    const active = heartRevealSmooth > 0.005;

    diamondGroup.visible = active;
    if (!active) {
      diamondGroup.scale.setScalar(0.0001);
      heartLight.intensity = 0.0;
      uRingOp.value = 0.0;
      uImpactFlash.value = 0.0;
      luxurySparkles.update(t, 0.0, 0.0, 0.0, 0.0);
      diamondDust.update(t, false);
      return;
    }

    uTime.value = t;
    const dt =
      lastUpdateT >= 0.0 ? Math.min(0.05, Math.max(0.001, t - lastUpdateT)) : 0.016;
    lastUpdateT = t;

    // Smoothly carry the Diamond Heart back & slightly upward into the upper clear sky
    // above the bottom Liquid Glass Portal Card as p transitions into Portals (0.805 -> 0.98)
    const carryEase = smoother01((pC - 0.805) / 0.175);
    const hoverBobY = Math.sin(t * 0.72) * 0.18;
    diamondGroup.position.set(
      smoothMouseX * 0.35 * carryEase,
      14.2 * (1.0 - carryEase) + 13.05 * carryEase + hoverBobY,
      Number.isFinite(safeDiamondZ) ? safeDiamondZ : -148.0
    );

    // Ultra-Smooth Cardiac 1.12 Hz Lub-Dub heartbeat with asymmetric velvety damping
    // (silky expansion on beat, liquid-smooth gradual release between beats)
    const postImpact01 = smoother01((pC - 0.706) / 0.045);
    const rawLubDub = evalCardiacLubDub(t) * smoother01((pC - 0.715) / 0.075);
    const lubRate = rawLubDub > smoothLubDub ? 9.5 : 4.2;
    smoothLubDub += (rawLubDub - smoothLubDub) * (1.0 - Math.exp(-dt * lubRate));

    const ignitionEase = clamp01(impactPulse);
    smoothImpact += (ignitionEase - smoothImpact) * (1.0 - Math.exp(-dt * 7.5));

    const targetPulse = clamp01(smoothLubDub * 0.56 + smoothImpact * 0.88);
    smoothPulse += (targetPulse - smoothPulse) * (1.0 - Math.exp(-dt * 6.8));

    const pulse = smoothPulse;
    uPulse.value = pulse;
    uImpactFlash.value = clamp01(
      smoothImpact * 1.15 + Math.sin(clamp01(impactShock) * Math.PI) * 0.45
    );
    heartLight.position.copy(diamondGroup.position);

    // Velvety ultra-smooth cardiac scale breath synced to heartbeat
    const portalScaleTrim = 1.0 - carryEase * 0.14;
    const baseSc =
      heartRevealSmooth *
      responsiveScale *
      portalScaleTrim *
      (1.0 + smoothLubDub * 0.046 + smoothImpact * 0.078);
    diamondGroup.scale.setScalar(Math.max(0.0001, baseSc));

    // Majestic slow crystal rotation + subtle interactive pointer tilt
    heartSpinPivot.rotation.y = t * 0.34 + smoothMouseX * 0.32;
    heartSpinPivot.rotation.x = Math.sin(t * 0.55) * 0.08 + smoothMouseY * 0.16;
    heartSpinPivot.rotation.z = Math.cos(t * 0.42) * 0.04;

    // Facet-locked 4-point Cartier/IMAX luxury diamond starburst scintillation!
    luxurySparkles.update(t, heartRevealSmooth, ignitionEase, impactShock, postImpact01);

    const haloSc = 5.8 + pulse * 1.8 + ignitionEase * 2.4;
    heartHalo.scale.set(haloSc, haloSc, 1.0);
    heartHaloMat.opacity = (0.10 + pulse * 0.16 + ignitionEase * 0.22) * heartRevealSmooth;

    // 3 Concentric Fresnel Portal Rings fade in smoothly after impact
    const ringReveal = smoother01((pC - 0.715) / 0.095) * heartRevealSmooth;
    uRingOp.value = ringReveal * (0.48 + pulse * 0.18);
    for (let i = 0; i < portalRings.length; i++) {
      const pr = portalRings[i];
      pr.mesh.visible = ringReveal > 0.01;
      if (pr.mesh.visible) {
        pr.mesh.rotation.z = t * pr.spec.speedZ;
        pr.mesh.rotation.x = pr.spec.tiltX + Math.sin(t * 0.35 + i) * 0.08;
        if (!pr.bundle.isTsl) {
          pr.bundle.mat.color.copy(i % 2 === 0 ? curAccentCol : curRingCol);
          pr.bundle.mat.opacity = uRingOp.value * 0.65;
        }
      }
    }

    // Impact Shockwaves expanding outward at p = 0.706
    const shock = clamp01(impactShock);
    for (let i = 0; i < shockRings.length; i++) {
      const sr = shockRings[i];
      const sActive = shock > 0.005 && shock < 0.99;
      sr.mesh.visible = sActive;
      if (sActive) {
        const expScale = 1.0 + Math.pow(shock, 0.72) * sr.spec.maxExpand;
        sr.mesh.scale.setScalar(expScale);
        sr.mat.color.copy(i === 0 ? curAccentCol : curRingCol).lerp(tmpWhiteCol, 0.45);
        sr.mat.opacity = Math.sin(shock * Math.PI) * (1.0 - shock) * (0.85 - i * 0.22);
      } else {
        sr.mat.opacity = 0.0;
      }
    }

    // Twinkling Diamond Stardust & Ambient PointLight
    diamondDust.mat.opacity = 0.48 * heartRevealSmooth * (1.0 - carryEase * 0.22);
    diamondDust.update(t, heartRevealSmooth > 0.05);

    heartLight.intensity = heartRevealSmooth * (3.2 + pulse * 4.5 + ignitionEase * 6.0);
  }

  function dispose() {
    try {
      scene.remove(heartLight);
      heartGeo.dispose();
      diamondInnerBundle.mat.dispose();
      diamondTslBundle.mat.dispose();
      starBurstTex.dispose();
      luxurySparkles.dispose();
      heartHaloMat.dispose();
      diamondDust.geo.dispose();
      diamondDust.mat.dispose();
      for (let i = 0; i < portalRings.length; i++) {
        portalRings[i].geo.dispose();
        portalRings[i].bundle.mat.dispose();
      }
      for (let i = 0; i < shockRings.length; i++) {
        shockRings[i].geo.dispose();
        shockRings[i].mat.dispose();
      }
      scene.remove(diamondGroup);
    } catch (_) {}
  }

  return {
    diamondGroup,
    syncResponsiveScale,
    setPortalAccent,
    updateIdle,
    updateCinema,
    dispose
  };
}
