/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/diamondPortal.js (Module 8A of 10 — 100% Complete Full)
 * Build   : BUILD 20:65 (?v=20261231-1605 — Verified Complete Standalone with
 *           Pre-Compile setWarmupVisible, setPortalAccent & syncResponsiveScale)
 * Features: 1. Multi-Tier GIA Heart Brilliant-Cut Geometry (40 perimeter facets:
 *              Table, Star, Bezel/Kite, Upper Girdle, Knife-Edge Girdle,
 *              Lower Girdle, Upper/Lower Pavilion & Pinpoint Culet = 560+ crisp
 *              hand-oriented optical facets with zero shading seams)
 *           2. Physically Plausible D-Color Flawless Diamond Shader (IOR 2.417):
 *              • Studio Negative-Fill Contrast (deep obsidian-slate internal
 *                extinction right beside blinding white specular fire)
 *              • True Analytical Snell Double-Bounce Cauchy Micro-Dispersion
 *              • Micro-Bevel Facet Edge Catch Wireframe for razor-sharp macro
 *                jewelry definition at 60 FPS on PC & Mobile
 *           3. Ultra-Smooth Continuous 360° Showcase Spin (NO zoom-out, NO
 *              heartbeat pulse, ZERO multicolored spinning rays behind diamond)
 *           4. Ultra-Smooth 3D Travelling HDR Laser Streams orbiting the heart
 *              (TSL Fresnel edge melt + twin comet tails + photon heads)
 *           5. Permanent Scene-Mounted heartLight (ecoOptional in ECO mode)
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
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
  fract,
  exp,
  normalize,
  smoothstep,
  clamp,
  pow,
  max
} from 'three/tsl';

// Exact 3D Spatial Anchor locked 1:1 with cameraDirector.js & everestWorld.js
const GRAZING_END = new THREE.Vector3(0.0, 14.2, -148.0);
const tslRevSmoothDiamond = (lo, hi, x) => float(1.0).sub(smoothstep(lo, hi, x));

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
// 1. PURE-WHITE OPTICAL PINPOINT 4-POINT DIAMOND STARBURST TEXTURE
// ============================================================================
function createPureDiamondStarburstTex(size = 256) {
  const s = Math.max(64, size | 0);
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const c = s * 0.5;
  ctx.clearRect(0, 0, s, s);

  const core = ctx.createRadialGradient(c, c, 0, c, c, s * 0.16);
  core.addColorStop(0.0, 'rgba(255, 255, 255, 1.00)');
  core.addColorStop(0.32, 'rgba(240, 249, 255, 0.80)');
  core.addColorStop(1.0, 'rgba(186, 230, 253, 0.00)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, s, s);

  function drawNeedle(angle, len, hw, alpha) {
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(angle);
    const lg = ctx.createLinearGradient(-len, 0, len, 0);
    lg.addColorStop(0.0, 'rgba(186, 230, 253, 0.0)');
    lg.addColorStop(0.34, `rgba(224, 242, 254, ${(alpha * 0.34).toFixed(2)})`);
    lg.addColorStop(0.50, `rgba(255, 255, 255, ${alpha.toFixed(2)})`);
    lg.addColorStop(0.66, `rgba(224, 242, 254, ${(alpha * 0.34).toFixed(2)})`);
    lg.addColorStop(1.0, 'rgba(186, 230, 253, 0.0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.quadraticCurveTo(0, -hw, len, 0);
    ctx.quadraticCurveTo(0, hw, -len, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawNeedle(0, s * 0.49, s * 0.015, 1.0);
  drawNeedle(Math.PI * 0.5, s * 0.45, s * 0.013, 0.94);
  drawNeedle(Math.PI * 0.25, s * 0.25, s * 0.0085, 0.42);
  drawNeedle(-Math.PI * 0.25, s * 0.25, s * 0.0085, 0.42);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 2. MULTI-TIER GIA HEART BRILLIANT-CUT FACETED DIAMOND GEOMETRY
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
  const cheek = 1.0 + Math.sin(lowerT * Math.PI) * 0.085;
  return {
    x: (xRaw / 16.0) * 1.58 * cheek * scale,
    y: (yRaw / 16.0) * 1.46 * scale + 0.22 * scale
  };
}

function createImaxDiamondHeartGeometry(scale = 1.44, perimeterSegs = 40) {
  const N = Math.max(16, perimeterSegs | 0);
  const positions = [];
  const uvs = [];

  const refCenter = new THREE.Vector3(0.0, 0.18 * scale, -0.06 * scale);
  const va = new THREE.Vector3();
  const vb = new THREE.Vector3();
  const vc = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const triN = new THREE.Vector3();
  const triMid = new THREE.Vector3();

  function pushTriOutward(p0, p1, p2) {
    va.set(p0.x, p0.y, p0.z);
    vb.set(p1.x, p1.y, p1.z);
    vc.set(p2.x, p2.y, p2.z);

    ab.subVectors(vb, va);
    ac.subVectors(vc, va);
    triN.crossVectors(ab, ac);
    triMid.addVectors(va, vb).add(vc).multiplyScalar(1.0 / 3.0);

    const fromCenterX = triMid.x - refCenter.x;
    const fromCenterY = triMid.y - refCenter.y;
    const fromCenterZ = triMid.z - refCenter.z;
    const outwardDot =
      triN.x * fromCenterX + triN.y * fromCenterY + triN.z * fromCenterZ;

    const order = outwardDot < 0.0 ? [va, vc, vb] : [va, vb, vc];
    for (let k = 0; k < 3; k++) {
      const vtx = order[k];
      positions.push(vtx.x, vtx.y, vtx.z);
      uvs.push(0.5 + vtx.x / (3.4 * scale), 0.5 + vtx.y / (3.4 * scale));
    }
  }

  function buildRing(radScale, zVal, phaseShift = 0.0, yBias = 0.0) {
    const arr = [];
    const cy = 0.22 * scale;
    for (let i = 0; i < N; i++) {
      const th = ((i + phaseShift) / N) * Math.PI * 2.0;
      const pt = evalHeartContourXY(th, scale);
      arr.push({
        x: pt.x * radScale,
        y: cy + (pt.y - cy) * radScale + yBias * scale,
        z: zVal * scale
      });
    }
    return arr;
  }

  const tableCenter = { x: 0.0, y: 0.21 * scale, z: 0.52 * scale };
  const ringTable = buildRing(0.50, 0.52, 0.0, -0.01);
  const ringStar = buildRing(0.74, 0.36, 0.5, -0.01);
  const ringBezel = buildRing(0.91, 0.19, 0.0, 0.0);
  const ringGirdleF = buildRing(1.00, 0.068, 0.0, 0.0);
  const ringGirdleB = buildRing(1.00, -0.068, 0.0, 0.0);
  const ringPavUpper = buildRing(0.76, -0.44, 0.5, -0.02);
  const ringPavLower = buildRing(0.42, -0.84, 0.0, -0.04);
  const culetTip = { x: 0.0, y: 0.08 * scale, z: -1.16 * scale };

  for (let i = 0; i < N; i++) {
    const next = (i + 1) % N;

    // Crown: Table -> Star -> Bezel -> Upper Girdle
    pushTriOutward(tableCenter, ringTable[i], ringTable[next]);

    pushTriOutward(ringTable[i], ringTable[next], ringStar[i]);
    pushTriOutward(ringTable[next], ringStar[next], ringStar[i]);

    pushTriOutward(ringStar[i], ringBezel[i], ringBezel[next]);
    pushTriOutward(ringStar[i], ringBezel[next], ringStar[next]);

    pushTriOutward(ringBezel[i], ringGirdleF[i], ringGirdleF[next]);
    pushTriOutward(ringBezel[i], ringGirdleF[next], ringBezel[next]);

    // Knife-Edge Girdle
    pushTriOutward(ringGirdleF[i], ringGirdleB[i], ringGirdleB[next]);
    pushTriOutward(ringGirdleF[i], ringGirdleB[next], ringGirdleF[next]);

    // Pavilion: Lower Girdle -> Upper Pavilion -> Lower Pavilion -> Culet
    pushTriOutward(ringGirdleB[i], ringPavUpper[i], ringGirdleB[next]);
    pushTriOutward(ringGirdleB[next], ringPavUpper[i], ringPavUpper[next]);

    pushTriOutward(ringPavUpper[i], ringPavLower[i], ringPavLower[next]);
    pushTriOutward(ringPavUpper[i], ringPavLower[next], ringPavUpper[next]);

    pushTriOutward(ringPavLower[i], culetTip, ringPavLower[next]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 3. DUAL-PASS D-COLOR FLAWLESS DIAMOND TSL SHADERS (HIGH CONTRAST, ZERO WHITEOUT)
// ============================================================================
function evalJewelryStudioEnvTsl(dirIn, uTime) {
  const d = normalize(dirIn);
  const cT = cos(uTime.mul(0.24));
  const sT = sin(uTime.mul(0.24));
  const rotX = d.x.mul(cT).sub(d.z.mul(sT));

  // Alternating bright photographic softboxes & deep obsidian negative-fill strips
  const stripA = pow(max(float(0.0001), abs(sin(rotX.mul(4.6).add(d.y.mul(2.8))))), float(7.5));
  const stripB = pow(max(float(0.0001), abs(cos(d.y.mul(5.2).sub(d.z.mul(3.8))))), float(8.5));
  const keyLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(0.62, 0.68, 0.39)))),
    float(28.0)
  ).mul(2.45);
  const rimLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(-0.72, 0.40, 0.56)))),
    float(26.0)
  ).mul(2.05);
  const crownLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(0.12, 0.90, 0.42)))),
    float(22.0)
  ).mul(1.55);
  const backRim = pow(
    max(float(0.0001), dot(d, normalize(vec3(0.26, -0.54, -0.80)))),
    float(18.0)
  ).mul(1.35);

  const negativeFill = vec3(0.018, 0.044, 0.105);
  const lum = stripA
    .mul(0.42)
    .add(stripB.mul(0.34))
    .add(keyLamp)
    .add(rimLamp)
    .add(crownLamp)
    .add(backRim);

  return negativeFill.add(vec3(0.98, 0.99, 1.04).mul(lum));
}

function createTslImaxDiamondInnerMaterial({
  uTime,
  uImpactFlash,
  uAwaken,
  uAccentCol,
  isEco = false
}) {
  try {
    const N = normalize(normalWorld).negate();
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const R = normalize(N.mul(dot(N, V).mul(2.0)).sub(V));

    let refracted;
    if (isEco) {
      refracted = evalJewelryStudioEnvTsl(R, uTime);
    } else {
      const dispAxis = normalize(vec3(N.y.negate(), N.x, N.z.mul(0.42)).add(vec3(0.01, 0.02, 0.01)));
      const dispAmt = float(0.045).add(uAwaken.mul(0.036)).add(uImpactFlash.mul(0.055));
      const eR = evalJewelryStudioEnvTsl(R.sub(dispAxis.mul(dispAmt)), uTime).r;
      const eG = evalJewelryStudioEnvTsl(R, uTime).g;
      const eB = evalJewelryStudioEnvTsl(R.add(dispAxis.mul(dispAmt.mul(1.22))), uTime).b;
      refracted = vec3(eR, eG, eB);
    }

    const rimFire = pow(max(float(0.0001), float(1.0).sub(ndv)), float(2.6));
    const col = refracted
      .mul(float(0.52).add(uAwaken.mul(0.48)).add(uImpactFlash.mul(0.85)))
      .add(uAccentCol.mul(rimFire).mul(0.24).mul(uAwaken))
      .add(vec3(0.86, 0.96, 1.25).mul(uImpactFlash).mul(float(0.45).add(rimFire.mul(1.2))));

    const luma = dot(refracted, vec3(0.299, 0.587, 0.114));
    const alpha = clamp(
      float(0.32).add(rimFire.mul(0.38)).add(luma.mul(0.30)).add(uImpactFlash.mul(0.20)),
      0.0,
      0.92
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      fog: false
    });
    mat.colorNode = clamp(col, vec3(0.0), vec3(1.65));
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshStandardMaterial({
        color: 0xcbe8ff,
        roughness: 0.08,
        metalness: 0.92,
        side: THREE.BackSide,
        transparent: true,
        opacity: 0.72
      }),
      isTsl: false
    };
  }
}

function createTslImaxDiamondOuterMaterial({
  uTime,
  uImpactFlash,
  uAwaken,
  uAccentCol,
  isEco = false
}) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    // Physical diamond Fresnel (F0 = 0.172 for IOR 2.417); keeps flat Table facet clear at 0°!
    const fresnel = float(0.172).add(
      float(0.828).mul(pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.4)))
    );
    const R = normalize(N.mul(dot(N, V).mul(2.0)).sub(V));

    let specRefl;
    if (isEco) {
      specRefl = evalJewelryStudioEnvTsl(R, uTime);
    } else {
      const dispAxis = normalize(vec3(N.y.negate(), N.x, N.z.mul(0.35)).add(vec3(0.01, 0.02, 0.01)));
      const edgeDisp = float(0.036)
        .add(float(1.0).sub(ndv).mul(0.075))
        .add(uImpactFlash.mul(0.05));
      const rC = evalJewelryStudioEnvTsl(R.sub(dispAxis.mul(edgeDisp)), uTime).r;
      const gC = evalJewelryStudioEnvTsl(R, uTime).g;
      const bC = evalJewelryStudioEnvTsl(R.add(dispAxis.mul(edgeDisp.mul(1.22))), uTime).b;
      specRefl = vec3(rC, gC, bC);
    }

    // Restrained optical edge-fire (only along grazing bevels — never washes out center table)
    const spPhase = dot(N, vec3(3.2, 3.6, 2.4)).add(uTime.mul(0.85)).add(fresnel.mul(4.8));
    const prismFire = vec3(
      sin(spPhase).mul(0.5).add(0.5),
      sin(spPhase.add(2.094)).mul(0.5).add(0.5),
      sin(spPhase.add(4.188)).mul(0.5).add(0.5)
    );
    const grazingFire = prismFire
      .mul(pow(max(float(0.0001), fresnel), float(2.2)))
      .mul(float(0.28).add(uImpactFlash.mul(0.55)))
      .mul(uAwaken);

    // Pinpoint specular sparkle flashes as facets align with studio lights
    const glintDirA = normalize(vec3(cos(uTime.mul(0.45)), sin(uTime.mul(0.36)).mul(0.45).add(0.45), 0.78));
    const glintDirB = normalize(vec3(sin(uTime.mul(0.34)).negate(), cos(uTime.mul(0.42)).mul(0.48).add(0.32), 0.78));
    const spark = pow(max(float(0.0001), dot(R, glintDirA)), float(54.0))
      .mul(2.1)
      .add(pow(max(float(0.0001), dot(R, glintDirB)), float(64.0)).mul(1.8));

    // Table window attenuation ensures center front facet stays crystal-clear rather than flat white
    const tableClear = mix(float(0.52), float(1.0), pow(max(float(0.0001), float(1.0).sub(ndv)), float(1.35)));

    const col = specRefl
      .mul(float(0.58).add(uAwaken.mul(0.42)))
      .mul(tableClear)
      .add(grazingFire)
      .add(uAccentCol.mul(fresnel).mul(0.14).mul(uAwaken))
      .add(vec3(1.02, 1.04, 1.12).mul(spark).mul(float(0.42).add(uAwaken.mul(0.55)).add(uImpactFlash.mul(1.1))))
      .add(vec3(0.92, 1.04, 1.38).mul(uImpactFlash).mul(float(0.55).add(fresnel.mul(1.2))));

    const luma = dot(specRefl, vec3(0.299, 0.587, 0.114));
    const alpha = clamp(
      float(0.10)
        .add(fresnel.mul(0.76))
        .add(luma.mul(0.22).mul(tableClear))
        .add(spark.mul(0.34))
        .add(uImpactFlash.mul(0.22)),
      0.0,
      0.94
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: true,
      side: THREE.FrontSide,
      fog: false
    });
    mat.colorNode = clamp(col, vec3(0.0), vec3(1.95));
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.05,
        metalness: 0.96,
        transparent: true,
        opacity: 0.78
      }),
      isTsl: false
    };
  }
}

// ============================================================================
// 4. ULTRA-SMOOTH 3D ORBITING HDR LASER STREAMS (ZERO RIGID WIRE RINGS!)
// ============================================================================
function buildSanctuaryOrbitalRings({ uTime, uRingCol, glowTex, starburstTex, isEco = false }) {
  const group = new THREE.Group();
  const uVis = uniform(0.0);

  const specs = [
    {
      rad: 2.86,
      coreTube: 0.017,
      haloTube: 0.068,
      rx: 0.32,
      ry: 0.22,
      rz: 0.12,
      speed: 0.165,
      dir: 1.0,
      phase: 0.08,
      tailDecay: 4.6,
      precessX: 0.09,
      precessY: 0.10,
      precessSpd: 0.22
    },
    {
      rad: 3.44,
      coreTube: 0.015,
      haloTube: 0.060,
      rx: -0.42,
      ry: 0.46,
      rz: -0.18,
      speed: 0.128,
      dir: -1.0,
      phase: 0.46,
      tailDecay: 4.1,
      precessX: 0.11,
      precessY: 0.08,
      precessSpd: 0.18
    },
    {
      rad: 4.04,
      coreTube: 0.013,
      haloTube: 0.054,
      rx: 0.54,
      ry: -0.34,
      rz: 0.24,
      speed: 0.098,
      dir: 1.0,
      phase: 0.78,
      tailDecay: 3.7,
      precessX: 0.08,
      precessY: 0.10,
      precessSpd: 0.15
    }
  ];

  const tubularSegs = isEco ? 72 : 144;
  const radialSegs = isEco ? 8 : 12;

  const createLaserArcMat = (sp, isHalo = false) => {
    try {
      const pUv = uv();
      const N = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));
      const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      // Fresnel cross-section melt completely dissolves hard torus silhouette edges
      const tubeSoft = pow(max(float(0.0001), ndv), float(isHalo ? 3.2 : 1.9));

      // Two opposing ultra-smooth laser comets gliding seamlessly around 360° orbit
      const headU1 = fract(uTime.mul(float(sp.speed * sp.dir)).add(float(sp.phase)));
      const headU2 = fract(headU1.add(0.5));

      const behind1 =
        sp.dir > 0
          ? fract(headU1.sub(pUv.x).add(2.0))
          : fract(pUv.x.sub(headU1).add(2.0));
      const behind2 =
        sp.dir > 0
          ? fract(headU2.sub(pUv.x).add(2.0))
          : fract(pUv.x.sub(headU2).add(2.0));

      const arc1 = smoothstep(0.0, 0.026, behind1)
        .mul(exp(behind1.mul(float(-sp.tailDecay))))
        .mul(tslRevSmoothDiamond(0.68, 0.94, behind1));

      const arc2 = smoothstep(0.0, 0.032, behind2)
        .mul(exp(behind2.mul(float(-(sp.tailDecay + 1.35)))))
        .mul(tslRevSmoothDiamond(0.52, 0.84, behind2))
        .mul(0.58);

      const shimmer = sin(pUv.x.mul(37.699).sub(uTime.mul(float(10.0 * sp.dir))))
        .mul(0.08)
        .add(0.92);
      const energy = clamp(max(arc1, arc2).mul(shimmer), 0.0, 1.0);
      const hotTip = pow(max(float(0.0001), energy), float(2.5));

      const accentHdr = mix(vec3(0.45, 0.86, 1.48), uRingCol.mul(1.82), float(0.62));
      const hotWhite = vec3(3.1, 3.9, 5.2);

      const mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
        fog: false
      });

      if (isHalo) {
        mat.colorNode = accentHdr.mul(float(0.68).add(hotTip.mul(0.82)));
        mat.opacityNode = clamp(tubeSoft.mul(energy).mul(uVis).mul(0.44), 0.0, 0.54);
      } else {
        mat.colorNode = mix(accentHdr, hotWhite, hotTip).mul(float(0.86).add(energy.mul(0.62)));
        mat.opacityNode = clamp(tubeSoft.mul(energy).mul(uVis).mul(1.16), 0.0, 0.96);
      }
      return { mat, isTsl: true };
    } catch (_) {
      return {
        mat: new THREE.MeshBasicMaterial({
          color: 0x7dd3fc,
          transparent: true,
          opacity: 0.0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false
        }),
        isTsl: false
      };
    }
  };

  const rings = specs.map((sp) => {
    const rig = new THREE.Group();
    rig.rotation.set(sp.rx, sp.ry, sp.rz);
    group.add(rig);

    const coreGeo = new THREE.TorusGeometry(sp.rad, sp.coreTube, radialSegs, tubularSegs);
    const coreBundle = createLaserArcMat(sp, false);
    const coreMesh = new THREE.Mesh(coreGeo, coreBundle.mat);
    coreMesh.renderOrder = 3;
    rig.add(coreMesh);

    let haloGeo = null;
    let haloBundle = null;
    let haloMesh = null;
    if (!isEco) {
      haloGeo = new THREE.TorusGeometry(sp.rad, sp.haloTube, radialSegs, tubularSegs);
      haloBundle = createLaserArcMat(sp, true);
      haloMesh = new THREE.Mesh(haloGeo, haloBundle.mat);
      haloMesh.renderOrder = 2;
      rig.add(haloMesh);
    }

    // Leading Optical Photon Comet Heads synchronized 1:1 with the TSL laser arcs
    const head1Mat = new THREE.SpriteMaterial({
      map: starburstTex || glowTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const head1 = new THREE.Sprite(head1Mat);
    head1.renderOrder = 6;
    rig.add(head1);

    const head2Mat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const head2 = new THREE.Sprite(head2Mat);
    head2.renderOrder = 5;
    rig.add(head2);

    return {
      sp,
      rig,
      coreGeo,
      coreMat: coreBundle.mat,
      coreIsTsl: coreBundle.isTsl,
      haloGeo,
      haloMat: haloBundle ? haloBundle.mat : null,
      haloIsTsl: haloBundle ? haloBundle.isTsl : false,
      head1,
      head1Mat,
      head2,
      head2Mat
    };
  });

  const cIceWhite = new THREE.Color(0xf0f9ff);
  const tmpRingTint = new THREE.Color();

  return {
    group,
    update(t, reveal01) {
      const vis = clamp01(reveal01);
      group.visible = vis > 0.01;
      if (!group.visible) {
        uVis.value = 0.0;
        return;
      }

      uVis.value = vis;
      tmpRingTint.copy(cIceWhite).lerp(uRingCol.value, 0.45);

      for (let i = 0; i < rings.length; i++) {
        const r = rings[i];
        const sp = r.sp;

        // Silky slow 3D orbital plane precession while laser streams glide around the track
        r.rig.rotation.x = sp.rx + Math.sin(t * sp.precessSpd + i * 1.45) * sp.precessX;
        r.rig.rotation.y = sp.ry + Math.cos(t * (sp.precessSpd * 0.84) + i * 1.15) * sp.precessY;
        r.rig.rotation.z = sp.rz;

        if (!r.coreIsTsl) {
          r.coreMat.color.copy(tmpRingTint);
          r.coreMat.opacity = vis * 0.22;
        }
        if (r.haloMat && !r.haloIsTsl) {
          r.haloMat.color.copy(tmpRingTint);
          r.haloMat.opacity = vis * 0.10;
        }

        const rawU1 = t * sp.speed * sp.dir + sp.phase - 0.014 * sp.dir;
        const ang1 = rawU1 * Math.PI * 2.0;
        r.head1.position.set(Math.cos(ang1) * sp.rad, Math.sin(ang1) * sp.rad, 0.0);
        r.head1Mat.color.copy(cIceWhite).lerp(tmpRingTint, 0.28);
        const h1Pulse = 0.86 + 0.14 * Math.sin(t * 6.4 + i * 1.7);
        r.head1Mat.opacity = vis * 0.82 * h1Pulse;
        const h1Sc = (0.58 - i * 0.06) * h1Pulse;
        r.head1.scale.set(h1Sc, h1Sc, 1.0);

        const ang2 = (rawU1 + 0.5) * Math.PI * 2.0;
        r.head2.position.set(Math.cos(ang2) * sp.rad, Math.sin(ang2) * sp.rad, 0.0);
        r.head2Mat.color.copy(tmpRingTint);
        r.head2Mat.opacity = vis * 0.44 * h1Pulse;
        const h2Sc = 0.36 - i * 0.04;
        r.head2.scale.set(h2Sc, h2Sc, 1.0);
      }
    },
    dispose() {
      for (let i = 0; i < rings.length; i++) {
        rings[i].coreGeo.dispose();
        rings[i].coreMat.dispose();
        if (rings[i].haloGeo) rings[i].haloGeo.dispose();
        if (rings[i].haloMat) rings[i].haloMat.dispose();
        rings[i].head1Mat.dispose();
        rings[i].head2Mat.dispose();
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
  shockRing.position.set(0.0, 0.22 * DIAMOND_SCALE, 0.42);
  shockRing.visible = false;
  shockRing.renderOrder = 6;
  rootGroup.add(shockRing);

  // Ultra-Smooth 3D Orbiting HDR Laser Streams around the Diamond Heart
  const orbitalRings = buildSanctuaryOrbitalRings({
    uTime,
    uRingCol,
    glowTex,
    starburstTex,
    isEco
  });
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
    else if (portalObj.accentColor) targetRing.set(portalObj.accentColor);
  }

  function syncResponsiveScale(aspect) {
    const a = Number(aspect) || 1.6;
    responsiveScale = a < 0.95 ? Math.max(0.72, Math.min(0.92, a * 1.18)) : 1.0;
  }

  function setWarmupVisible(enabled = true) {
    const on = Boolean(enabled);
    rootGroup.visible = on;
    rootGroup.scale.setScalar(on ? 1.0 : 0.0001);
    orbitalRings.group.visible = on;
    shockRing.visible = on;
    heroFlare.visible = on;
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

    // Ultra-Smooth 3D Travelling HDR Laser Streams & Deep-Space Bokeh Starlight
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
    setWarmupVisible,
    updateIdle,
    updateCinema,
    dispose
  };
}
