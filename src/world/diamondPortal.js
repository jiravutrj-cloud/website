/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/diamondPortal.js (Module 8A of 10 — 100% Complete Full)
 * Build   : BUILD 20:37 (Monumental Full-Size GIA Crystal Diamond Heart —
 *           NO Zoom-Out, NO Heartbeat Pulse, Ultra-Smooth 360° Continuous
 *           Showcase Spin + Crisp 4-Point Facet Starbursts & Prismatic Fire)
 * Features: 1. True GIA Heart Brilliant-Cut Faceted Diamond (Flat Polygonal
 *              Table, Staggered Star/Bezel/Girdle/Pavilion/Culet with verified
 *              outward facet normals and razor-sharp prismatic dispersion)
 *           2. Dual-Pass Transparent Crystal Shader on WebGPU TSL (IOR 2.417):
 *              BackSide interior pavilion + FrontSide Fresnel crown & rainbow
 *              spectral fire gliding cleanly across every facet as it spins
 *           3. Ultra-Smooth Continuous 360° Y-Axis Rotation (Zero heartbeat
 *              throb, Zero zoom-out shrinking — majestic jewelry-showcase poise)
 *           4. 26 Facet-Locked Cartier/IMAX 4-Point Starbursts + 12 Soft
 *              Volumetric Prismatic God-Rays + 3 Concentric Orbital Rings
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
// 2. TRUE GIA HEART BRILLIANT-CUT FACETED DIAMOND GEOMETRY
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

function createFacetedDiamondHeartGeometry(scale = 1.68) {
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

  const buildRing = (radScale, zVal, phaseShift = 0.0, yBias = 0.0) => {
    const arr = [];
    for (let i = 0; i < N; i++) {
      const th = ((i + phaseShift) / N) * Math.PI * 2.0;
      const pt = evalHeartContourXY(th, scale);
      const cy = 0.22 * scale;
      arr.push({
        x: pt.x * radScale,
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
    pushTriOutward(tableCenter, ringTable[i], ringTable[next]);
    pushTriOutward(ringTable[i], ringTable[next], ringStar[i]);
    pushTriOutward(ringTable[next], ringStar[next], ringStar[i]);
    pushTriOutward(ringStar[i], ringGirdleF[i], ringGirdleF[next]);
    pushTriOutward(ringStar[i], ringGirdleF[next], ringStar[next]);
    pushTriOutward(ringGirdleF[i], ringGirdleB[i], ringGirdleB[next]);
    pushTriOutward(ringGirdleF[i], ringGirdleB[next], ringGirdleF[next]);
    pushTriOutward(ringGirdleB[i], ringPavMid[i], ringGirdleB[next]);
    pushTriOutward(ringGirdleB[next], ringPavMid[i], ringPavMid[next]);
    pushTriOutward(ringPavMid[i], culetTip, ringPavMid[next]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 3. CARTIER / IMAX 4-POINT DIAMOND STARBURST TEXTURE & DUAL-PASS TSL SHADERS
// ============================================================================
function createDiamondStarburstTex(size = 256) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const cx = size * 0.5;
  const cy = size * 0.5;
  ctx.clearRect(0, 0, size, size);

  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.16);
  core.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  core.addColorStop(0.32, 'rgba(240, 249, 255, 0.86)');
  core.addColorStop(0.68, 'rgba(186, 230, 253, 0.22)');
  core.addColorStop(1.00, 'rgba(186, 230, 253, 0.0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  const drawRay = (angleRad, len, halfWidth, alpha) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angleRad);
    const g = ctx.createLinearGradient(-len, 0, len, 0);
    g.addColorStop(0.00, 'rgba(186, 230, 253, 0.0)');
    g.addColorStop(0.32, `rgba(219, 244, 255, ${(alpha * 0.36).toFixed(3)})`);
    g.addColorStop(0.48, `rgba(255, 255, 255, ${(alpha * 0.98).toFixed(3)})`);
    g.addColorStop(0.50, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
    g.addColorStop(0.52, `rgba(255, 255, 255, ${(alpha * 0.98).toFixed(3)})`);
    g.addColorStop(0.68, `rgba(219, 244, 255, ${(alpha * 0.36).toFixed(3)})`);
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

  drawRay(0, size * 0.49, size * 0.016, 1.0);
  drawRay(Math.PI * 0.5, size * 0.45, size * 0.014, 0.94);
  drawRay(Math.PI * 0.25, size * 0.25, size * 0.009, 0.46);
  drawRay(-Math.PI * 0.25, size * 0.25, size * 0.009, 0.46);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function evalLuxuryJewelryEnvTSL(dirIn, uTime) {
  const d = normalize(dirIn);

  const rotA = d.x.mul(cos(uTime.mul(0.20))).sub(d.z.mul(sin(uTime.mul(0.20))));
  const stripA = pow(max(float(0.0001), abs(sin(rotA.mul(3.8).add(d.y.mul(2.4))))), float(6.0));
  const stripB = pow(max(float(0.0001), abs(cos(d.y.mul(4.2).sub(d.z.mul(3.2))))), float(7.0));

  const keyLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(0.64, 0.68, 0.36)))),
    float(20.0)
  ).mul(2.45);
  const rimLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(-0.72, 0.42, 0.55)))),
    float(24.0)
  ).mul(1.95);
  const crownLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(0.10, 0.92, 0.38)))),
    float(18.0)
  ).mul(1.45);
  const backRim = pow(
    max(float(0.0001), dot(d, normalize(vec3(0.28, -0.54, -0.79)))),
    float(16.0)
  ).mul(1.25);

  const deepSpace = vec3(0.025, 0.068, 0.16);
  const lum = stripA
    .mul(0.48)
    .add(stripB.mul(0.38))
    .add(keyLamp)
    .add(rimLamp)
    .add(crownLamp)
    .add(backRim);
  return deepSpace.add(vec3(0.98, 0.99, 1.05).mul(lum));
}

function createTslTransparentDiamondInnerMaterial({ uTime, uImpactFlash, uAwaken, uAccentCol }) {
  try {
    const N = normalize(normalWorld).negate();
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    const R_int = normalize(N.mul(dot(N, V).mul(2.0)).sub(V));
    const dispAxis = normalize(vec3(N.y.negate(), N.x, N.z.mul(0.4)).add(vec3(0.01, 0.02, 0.01)));
    const dispAmt = float(0.055).add(uAwaken.mul(0.055)).add(uImpactFlash.mul(0.068));

    const envR = evalLuxuryJewelryEnvTSL(R_int.sub(dispAxis.mul(dispAmt)), uTime).r;
    const envG = evalLuxuryJewelryEnvTSL(R_int, uTime).g;
    const envB = evalLuxuryJewelryEnvTSL(R_int.add(dispAxis.mul(dispAmt.mul(1.24))), uTime).b;
    const refractedCol = vec3(envR, envG, envB);

    const rimFire = pow(max(float(0.0001), float(1.0).sub(ndv)), float(2.3));
    const impactCaustic = mix(vec3(0.86, 0.98, 1.28), vec3(1.38, 1.18, 0.98), rimFire)
      .mul(uImpactFlash)
      .mul(float(0.65).add(rimFire.mul(1.65)));

    const awakenGain = float(0.46).add(uAwaken.mul(0.62));
    const finalCol = refractedCol
      .mul(awakenGain.add(uImpactFlash.mul(0.75)))
      .add(uAccentCol.mul(rimFire).mul(0.32).mul(uAwaken))
      .add(impactCaustic);

    const brightFactor = clamp(
      dot(refractedCol, vec3(0.299, 0.587, 0.114)).mul(0.44),
      0.0,
      0.58
    );
    const alpha = clamp(
      float(0.20).add(rimFire.mul(0.38)).add(brightFactor).add(uImpactFlash.mul(0.24)),
      0.18,
      0.88
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      fog: false
    });
    mat.colorNode = clamp(finalCol, vec3(0.02), vec3(2.85));
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshPhysicalMaterial({
        color: 0xe6f4ff,
        transparent: true,
        opacity: 0.36,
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

function createTslPhotorealDiamondMaterial({ uTime, uImpactFlash, uAwaken, uAccentCol }) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const P = positionLocal;
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    // Physical Diamond Schlick Fresnel (IOR = 2.417 -> F0 = 0.172)
    const fresnel = float(0.172).add(
      float(0.828).mul(pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.3)))
    );

    const R_ext = normalize(N.mul(dot(N, V).mul(2.0)).sub(V));
    const dispAxis = normalize(vec3(N.y.negate(), N.x, N.z.mul(0.35)).add(vec3(0.01, 0.02, 0.01)));
    const edgeDisp = float(0.048)
      .add(uAwaken.mul(0.044))
      .add(float(1.0).sub(ndv).mul(0.095))
      .add(uImpactFlash.mul(0.06));

    const rCol = evalLuxuryJewelryEnvTSL(R_ext.sub(dispAxis.mul(edgeDisp)), uTime).r;
    const gCol = evalLuxuryJewelryEnvTSL(R_ext, uTime).g;
    const bCol = evalLuxuryJewelryEnvTSL(R_ext.add(dispAxis.mul(edgeDisp.mul(1.24))), uTime).b;
    const specRefl = vec3(rCol, gCol, bCol);

    // Vivid prismatic spectral rainbow fire across beveled facets as the diamond turns 360°
    const spectralPhase = dot(N, vec3(3.1, 3.6, 2.4)).add(uTime.mul(1.18)).add(fresnel.mul(5.4));
    const rainbowFire = vec3(
      sin(spectralPhase).mul(0.5).add(0.5),
      sin(spectralPhase.add(2.094)).mul(0.5).add(0.5),
      sin(spectralPhase.add(4.188)).mul(0.5).add(0.5)
    );
    const facetFire = rainbowFire
      .mul(pow(max(float(0.0001), fresnel), float(1.4)))
      .mul(uAwaken)
      .mul(float(0.56).add(uImpactFlash.mul(0.90)));

    const glintDirA = normalize(
      vec3(cos(uTime.mul(0.48)), sin(uTime.mul(0.40)).mul(0.45).add(0.45), float(0.76))
    );
    const glintDirB = normalize(
      vec3(sin(uTime.mul(0.36)).negate(), cos(uTime.mul(0.44)).mul(0.50).add(0.35), float(0.78))
    );
    const sparkA = pow(max(float(0.0001), dot(R_ext, glintDirA)), float(48.0)).mul(2.85);
    const sparkB = pow(max(float(0.0001), dot(R_ext, glintDirB)), float(56.0)).mul(2.35);
    const diamondGlint = vec3(1.04, 1.05, 1.15).mul(sparkA.add(sparkB));

    const distFromCenter = clamp(P.length().div(1.75), 0.0, 1.0);
    const impactWave = pow(
      max(float(0.0001), float(1.0).sub(abs(distFromCenter.sub(float(1.0).sub(uImpactFlash))).mul(2.4))),
      float(2.0)
    );
    const luxuryImpactFire = mix(vec3(0.86, 0.98, 1.38), vec3(1.45, 1.24, 1.06), fresnel)
      .mul(uImpactFlash)
      .mul(float(0.70).add(fresnel.mul(1.75)).add(impactWave.mul(1.55)));

    const awakenLift = float(0.55).add(uAwaken.mul(0.58));
    const accentEdge = uAccentCol.mul(fresnel).mul(0.24).mul(uAwaken);
    const baseCrystal = specRefl
      .mul(awakenLift)
      .add(facetFire)
      .add(accentEdge)
      .add(diamondGlint.mul(float(0.52).add(uAwaken.mul(0.68)).add(uImpactFlash.mul(1.5))))
      .add(luxuryImpactFire);

    const specLuma = clamp(dot(specRefl, vec3(0.299, 0.587, 0.114)).mul(0.34), 0.0, 0.54);
    const crystalAlpha = clamp(
      float(0.18)
        .add(fresnel.mul(0.72))
        .add(specLuma)
        .add(sparkA.add(sparkB).mul(0.42))
        .add(uImpactFlash.mul(0.22)),
      0.18,
      0.96
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: true,
      side: THREE.FrontSide,
      fog: false
    });
    mat.colorNode = clamp(baseCrystal, vec3(0.04), vec3(3.15));
    mat.opacityNode = crystalAlpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.44,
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
// 4. VOLUMETRIC PRISMATIC GOD-RAYS & CONCENTRIC 3D SANCTUARY RINGS
// ============================================================================
function buildPrismaticGodRays({ uTime, uImpactFlash, uAwaken, uAccentCol, isMobile = false }) {
  const group = new THREE.Group();
  const count = isMobile ? 8 : 12;
  const rays = [];

  const rayGeo = new THREE.PlaneGeometry(1.0, 1.0);
  rayGeo.translate(0.0, 0.5, 0.0);

  const spectrumHex = [0xe0f2fe, 0x7dd3fc, 0xfbcfe8, 0xfef3c7, 0xc4b5fd, 0x99f6e4];

  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2.0 + hash2D(i, 1.7) * 0.24;
    const tiltZ = (hash2D(i, 3.3) - 0.5) * 0.58;
    const baseLen = 5.6 + hash2D(i, 6.1) * 4.8;
    const baseWid = 0.72 + hash2D(i, 8.4) * 0.68;
    const seed = 1.0 + i * 1.37;
    const tint = new THREE.Color(spectrumHex[i % spectrumHex.length]);

    let mat;
    let isTsl = false;
    try {
      const pUv = uv();
      const across = sin(pUv.x.mul(Math.PI));
      const softWidth = pow(max(float(0.0001), across), float(2.8));
      const axial = smoothstep(0.0, 0.14, pUv.y).mul(tslRevSmooth(0.18, 1.0, pUv.y));
      const shimmer = sin(uTime.mul(1.4 + (i % 3) * 0.4).add(float(seed)).sub(pUv.y.mul(3.8)))
        .mul(0.20)
        .add(0.80);
      const col = mix(vec3(tint.r, tint.g, tint.b), uAccentCol, float(0.26)).mul(
        float(1.12).add(uImpactFlash.mul(1.35))
      );

      mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        fog: false
      });
      mat.colorNode = col;
      mat.opacityNode = clamp(
        softWidth
          .mul(axial)
          .mul(shimmer)
          .mul(float(0.15).add(uImpactFlash.mul(0.42)))
          .mul(uAwaken),
        0.0,
        0.58
      );
      isTsl = true;
    } catch (_) {
      mat = new THREE.MeshBasicMaterial({
        color: tint,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
        fog: false
      });
    }

    const pivot = new THREE.Group();
    pivot.rotation.set(tiltZ, (hash2D(i, 4.9) - 0.5) * 0.48, ang);
    const mesh = new THREE.Mesh(rayGeo, mat);
    mesh.position.set(0.0, 0.65, -0.45);
    mesh.scale.set(baseWid, baseLen, 1.0);
    mesh.renderOrder = 1;
    pivot.add(mesh);
    group.add(pivot);

    rays.push({ pivot, mesh, mat, isTsl, baseLen, baseWid, seed });
  }

  return {
    group,
    update(t, awaken01, impact01) {
      group.rotation.z = t * 0.055;
      for (let i = 0; i < rays.length; i++) {
        const r = rays[i];
        const lenScale = r.baseLen * (0.88 + awaken01 * 0.22 + impact01 * 0.34);
        r.mesh.scale.set(r.baseWid, lenScale, 1.0);
        if (!r.isTsl) {
          r.mat.opacity = clamp01((awaken01 * 0.14 + impact01 * 0.32));
        }
      }
    },
    dispose() {
      rayGeo.dispose();
      for (let i = 0; i < rays.length; i++) rays[i].mat.dispose();
    }
  };
}

function buildSanctuaryOrbitalRings(uRingCol) {
  const group = new THREE.Group();
  const specs = [
    { rad: 3.45, tube: 0.020, rx: 0.24, ry: 0.18, spd: 0.14 },
    { rad: 4.10, tube: 0.015, rx: -0.32, ry: 0.44, spd: -0.11 },
    { rad: 4.82, tube: 0.012, rx: 0.46, ry: -0.26, spd: 0.08 }
  ];

  const rings = specs.map((sp) => {
    const geo = new THREE.TorusGeometry(sp.rad, sp.tube, 10, 96);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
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

  return {
    group,
    update(t, reveal01) {
      const vis = clamp01(reveal01);
      group.visible = vis > 0.01;
      if (!group.visible) return;
      for (let i = 0; i < rings.length; i++) {
        const r = rings[i];
        r.mesh.rotation.z = t * r.sp.spd;
        r.mesh.rotation.x = r.sp.rx + Math.sin(t * 0.28 + i) * 0.06;
        r.mat.color.copy(uRingCol.value);
        r.mat.opacity = vis * (0.34 - i * 0.05);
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
// 5. MAIN DIAMOND & SPATIAL PORTAL WORLD FACTORY
// ============================================================================
export function createDiamondAndPortalWorld({ scene, glowTex, state }) {
  void state;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let responsiveScale = 1.0;

  const rootGroup = new THREE.Group();
  rootGroup.position.copy(GRAZING_END);
  rootGroup.visible = false;
  rootGroup.scale.setScalar(0.0001);
  scene.add(rootGroup);

  // Permanent scene-mounted light (visible=true always -> ZERO WebGPU recompile stutter)
  const heartLight = new THREE.PointLight(0x7dd3fc, 0.0, 38.0, 1.55);
  heartLight.position.copy(GRAZING_END);
  heartLight.visible = true;
  scene.add(heartLight);

  // Shared TSL Uniforms
  const uTime = uniform(0.0);
  const uImpactFlash = uniform(0.0);
  const uAwaken = uniform(1.0);
  const uAccentCol = uniform(new THREE.Color(0x38bdf8));
  const uRingCol = uniform(new THREE.Color(0x2dd4bf));
  const targetAccent = new THREE.Color(0x38bdf8);
  const targetRing = new THREE.Color(0x2dd4bf);

  // Monumental GIA Diamond Heart Rig (Ultra-Smooth 360° Continuous Rotation!)
  const heartRig = new THREE.Group();
  rootGroup.add(heartRig);

  const DIAMOND_SCALE = 1.66;
  const diamondGeo = createFacetedDiamondHeartGeometry(DIAMOND_SCALE);

  const innerBundle = createTslTransparentDiamondInnerMaterial({
    uTime,
    uImpactFlash,
    uAwaken,
    uAccentCol
  });
  const diamondInnerMesh = new THREE.Mesh(diamondGeo, innerBundle.mat);
  diamondInnerMesh.renderOrder = 3;
  heartRig.add(diamondInnerMesh);

  const outerBundle = createTslPhotorealDiamondMaterial({
    uTime,
    uImpactFlash,
    uAwaken,
    uAccentCol
  });
  const diamondOuterMesh = new THREE.Mesh(diamondGeo, outerBundle.mat);
  diamondOuterMesh.renderOrder = 4;
  heartRig.add(diamondOuterMesh);

  // 26 Facet-Locked Cartier / IMAX 4-Point Diamond Starbursts (rotate 360° with the facets!)
  const starburstTex = createDiamondStarburstTex(256);
  const glintCount = isMobile ? 16 : 26;
  const glints = [];
  for (let i = 0; i < glintCount; i++) {
    const th = (i / glintCount) * Math.PI * 2.0 + 0.14;
    const pt = evalHeartContourXY(th, DIAMOND_SCALE);
    const tier = i % 3;
    const pull = tier === 0 ? 0.54 : tier === 1 ? 0.80 : 0.99;
    const zSign = i % 4 === 0 ? -1.0 : 1.0; // Both front & back ridges sparkle during 360° spin!
    const zOff = (tier === 0 ? 0.80 : tier === 1 ? 0.54 : 0.16) * zSign;
    const gMat = new THREE.SpriteMaterial({
      map: starburstTex,
      color: i % 5 === 0 ? 0xfef3c7 : i % 3 === 0 ? 0xbae6fd : 0xffffff,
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
      speed: 1.55 + (i % 5) * 0.38,
      baseScale: 0.62 + (i % 4) * 0.26
    });
  }

  // Hero Center Impact Starburst (flares cleanly right when laser hits at p = 0.706)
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
  heroFlare.position.set(0.0, 0.22 * DIAMOND_SCALE, 0.85);
  heroFlare.renderOrder = 8;
  rootGroup.add(heroFlare);

  // Expanding Crystallization Shockwave Ring on Laser Strike
  const shockGeo = new THREE.RingGeometry(0.92, 1.0, 64);
  const shockMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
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

  // Volumetric Prismatic God-Rays & Concentric Sanctuary Rings
  const godRays = buildPrismaticGodRays({
    uTime,
    uImpactFlash,
    uAwaken,
    uAccentCol,
    isMobile
  });
  rootGroup.add(godRays.group);

  const orbitalRings = buildSanctuaryOrbitalRings(uRingCol);
  rootGroup.add(orbitalRings.group);

  // Soft Sanctuary Bokeh Starlight Field surrounding the Monumental Diamond Heart
  const starCount = isMobile ? 48 : 88;
  const starPositions = new Float32Array(starCount * 3);
  const starSeeds = [];
  for (let i = 0; i < starCount; i++) {
    const ang = hash2D(i, 1.3) * Math.PI * 2.0;
    const rad = 2.6 + hash2D(i, 3.7) * 9.5;
    const yOff = (hash2D(i, 6.1) - 0.5) * 8.4;
    const zOff = (hash2D(i, 8.9) - 0.5) * 6.5 - 1.5;
    starSeeds.push({ ang, rad, yOff, zOff, spd: 0.06 + hash2D(i, 4.5) * 0.12 });
    starPositions[i * 3] = Math.cos(ang) * rad;
    starPositions[i * 3 + 1] = yOff;
    starPositions[i * 3 + 2] = zOff;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    map: glowTex,
    color: 0xdbeafe,
    size: 0.36,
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
    // Keep diamond big & monumental on both desktop and portrait mobile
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

    // Smooth color interpolation when switching between 01 / 02 / 03 Portals
    uAccentCol.value.lerp(targetAccent, 0.08);
    uRingCol.value.lerp(targetRing, 0.08);
    uTime.value = t;
    uImpactFlash.value = imp;
    uAwaken.value = awaken;

    // Position: glides cleanly into upper-center Sanctuary space above the Portal cards
    // WITHOUT shrinking or zooming out!
    const isPortrait = aspect < 0.95;
    const portalLiftY = isPortrait ? 12.65 : 12.45;
    const curY = 14.2 * (1.0 - portalCarry) + portalLiftY * portalCarry;
    const curZ = Number.isFinite(safeDiamondZ) ? safeDiamondZ : -148.0;

    rootGroup.position.set(
      smoothMouseX * 0.28 * portalCarry,
      curY - smoothMouseY * 0.16 * portalCarry,
      curZ
    );
    // Constant Monumental Scale (ZERO heartbeat throb, ZERO zoom-out shrink!)
    rootGroup.scale.setScalar(vis * responsiveScale);

    // ULTRA-SMOOTH CONTINUOUS 360° ROTATION (constant silky jewelry-turntable velocity)
    heartRig.rotation.y = (t * 0.44) % (Math.PI * 2.0);
    heartRig.rotation.x = 0.045;
    heartRig.rotation.z = 0.0;
    heartRig.scale.setScalar(1.0);
    heartRig.position.set(0.0, 0.0, 0.0);

    // 26 Facet-Locked 4-Point Diamond Starbursts twinkling crisply as facets turn 360°
    for (let i = 0; i < glints.length; i++) {
      const gl = glints[i];
      const tw = Math.pow(Math.max(0.0, Math.sin(t * gl.speed + gl.phase) * 0.5 + 0.5), 3.6);
      const gVis = clamp01((tw * 0.95 + imp * 0.85) * (0.35 + awaken * 0.65));
      gl.mat.opacity = gVis;
      const gSc = gl.baseScale * (0.42 + gVis * 0.95);
      gl.sp.scale.set(gSc, gSc, 1.0);
    }

    // Hero Impact Starburst & Crystallization Shockwave Ring on laser strike
    heroFlare.visible = imp > 0.01;
    if (heroFlare.visible) {
      heroFlareMat.opacity = clamp01(imp * 0.96);
      const hfSc = 2.4 + imp * 4.8;
      heroFlare.scale.set(hfSc, hfSc, 1.0);
    }

    const sh = clamp01(impactShock);
    shockRing.visible = sh > 0.005 && sh < 0.99;
    if (shockRing.visible) {
      shockRing.scale.setScalar(0.9 + sh * 8.5);
      shockMat.opacity = Math.sin(sh * Math.PI) * 0.62 * (1.0 - sh * 0.45);
    }

    // Soft Prismatic God-Rays, Concentric Rings & Sanctuary Starlight
    godRays.update(t, awaken, imp);
    orbitalRings.update(t, Math.max(auroraIn, awaken * 0.85));

    starMat.opacity = clamp01(vis * (0.52 + awaken * 0.34));
    sanctuaryStars.rotation.y = t * 0.028;

    heartLight.position.copy(rootGroup.position);
    heartLight.color.copy(uAccentCol.value);
    heartLight.intensity = vis * (3.2 + awaken * 2.8 + imp * 8.5);
  }

  function dispose() {
    try {
      scene.remove(rootGroup);
      scene.remove(heartLight);
      diamondGeo.dispose();
      innerBundle.mat.dispose();
      outerBundle.mat.dispose();
      starburstTex.dispose();
      for (let i = 0; i < glints.length; i++) glints[i].mat.dispose();
      heroFlareMat.dispose();
      shockGeo.dispose();
      shockMat.dispose();
      godRays.dispose();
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
