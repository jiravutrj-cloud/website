/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/diamondPortal.js (Module 8A of 10 — 100% Complete Full)
 * Build   : BUILD 20:25 (Photorealistic Heart Brilliant-Cut D-Color Diamond —
 *           GIA Staggered Gem Facets + WebGPU TSL Multi-Bounce Internal
 *           Reflection & Cauchy Prismatic Rainbow Dispersion Matching Ref #2)
 * Features: 1. True GIA Heart Brilliant-Cut Faceted Diamond (Flat Polygonal
 *              Table, Staggered Star/Bezel/Upper-Girdle/Girdle/Pavilion/Culet
 *              facets with ZERO spiderweb wireframe lines)
 *           2. Custom WebGPU TSL Multi-Bounce Internal Reflection & RGB Cauchy
 *              Dispersion Shader (D-colorless crystal white, razor-sharp
 *              black-and-white contrast facets & authentic blue/violet/gold fire)
 *           3. Living Cardiac Lub-Dub Pulse synchronized to keynoteAudio.js
 *              (1.12 Hz cycle) + Radiant Impact Shockwaves at p = 0.706
 *           4. 3 Concentric 3D TSL Fresnel Portal Rings dynamically tinting to
 *              the active Portal Accent (Website Cyan / AI Lab Teal / Program Gold)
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
  floor,
  fract,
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
// 1. DETERMINISTIC MATH & CARDIAC LUB-DUB ENVELOPE UTILITIES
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
 * Computes a realistic double-beat cardiac "Lub-Dub" pulse locked to 1.12 Hz
 * (exact beat cadence used in keynoteAudio.js -> updateDiamondHeartbeatAudio).
 */
function evalCardiacLubDub(tSec) {
  const phase = (((tSec || 0.0) * 1.12) % 1.0 + 1.0) % 1.0;
  // Primary ventricular systole ("Lub") peaking around phase = 0.14
  const lubDist = (phase - 0.14) / 0.055;
  const lub = Math.exp(-lubDist * lubDist);
  // Secondary valve closure ("Dub") peaking around phase = 0.31
  const dubDist = (phase - 0.31) / 0.050;
  const dub = Math.exp(-dubDist * dubDist) * 0.68;
  return clamp01(Math.max(lub, dub));
}

// ============================================================================
// 2. AUTHENTIC GIA HEART BRILLIANT-CUT DIAMOND GEOMETRY (STAGGERED FACETS)
//    • Flat heart-shaped Table on front crown (NO pointy center spike!)
//    • Staggered Star / Bezel / Upper-Girdle / Thin Girdle / Pavilion / Culet
//    • Non-indexed triangles -> razor-sharp flat jewel facet normals on every face!
//    • Verified outward CCW winding on 100% of triangles (ZERO inverted faces!)
// ============================================================================
function createFacetedDiamondHeartGeometry(scale = 1.0) {
  const segU = 32; // Divisible by 2 -> exact vertex at top V-cleft (0) & bottom point (16)

  // GIA Ideal Heart-Shaped Brilliant Cut Profile (~58% depth, flat Table, crisp Girdle & Culet)
  const ringProfiles = [
    { r: 0.00,  z:  0.46, phase: 0.0, flatTable: true  }, // 0: Flat Table Center (same z = +0.46)
    { r: 0.56,  z:  0.46, phase: 0.0, flatTable: true  }, // 1: Table Edge (crisp polygonal table rim)
    { r: 0.78,  z:  0.32, phase: 0.5, flatTable: false }, // 2: Crown Star / Bezel Break (staggered!)
    { r: 0.985, z:  0.06, phase: 0.0, flatTable: false }, // 3: Upper Girdle Rim
    { r: 1.00,  z: -0.04, phase: 0.0, flatTable: false }, // 4: Lower Girdle Rim (thin crisp girdle)
    { r: 0.64,  z: -0.52, phase: 0.5, flatTable: false }, // 5: Pavilion Mid Break (staggered!)
    { r: 0.28,  z: -0.94, phase: 0.0, flatTable: false }, // 6: Deep Pavilion Inner
    { r: 0.00,  z: -1.16, phase: 0.0, flatTable: false }  // 7: Brilliant-Cut Culet Tip
  ];

  // Sculpted Lush Gemological Heart Contour (matches Reference Photo #2 proportions ~1.10 W:H)
  function evalHeartContour(uIdxFloat) {
    const th = (uIdxFloat / segU) * Math.PI * 2.0;
    const st = Math.sin(th);
    const xRaw = 16.0 * st * st * st;
    const yRaw =
      13.0 * Math.cos(th) -
      5.0 * Math.cos(2.0 * th) -
      2.0 * Math.cos(3.0 * th) -
      Math.cos(4.0 * th);
    // Gently broaden lower V-cheeks slightly for authentic jewelry Heart Brilliant silhouette
    const lowerT = clamp01((-yRaw + 2.0) / 19.0);
    const cheekFullness = 1.0 + Math.sin(lowerT * Math.PI) * 0.08;
    const x = (xRaw / 16.0) * 1.62 * cheekFullness * scale;
    const y = (yRaw / 16.0) * 1.48 * scale;
    return [x, y];
  }

  const positions = [];
  const uvs = [];
  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const triN = new THREE.Vector3();
  const triCent = new THREE.Vector3();

  // Guarantees EVERY triangle winds CCW outward from the diamond interior!
  const pushOutwardTri = (p0, uv0, p1, uv1, p2, uv2) => {
    vA.set(p0[0], p0[1], p0[2]);
    vB.set(p1[0], p1[1], p1[2]);
    vC.set(p2[0], p2[1], p2[2]);
    e1.subVectors(vB, vA);
    e2.subVectors(vC, vA);
    triN.crossVectors(e1, e2);
    triCent.copy(vA).add(vB).add(vC).multiplyScalar(1.0 / 3.0);

    if (triN.dot(triCent) >= 0.0) {
      positions.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
      uvs.push(uv0[0], uv0[1], uv1[0], uv1[1], uv2[0], uv2[1]);
    } else {
      positions.push(p0[0], p0[1], p0[2], p2[0], p2[1], p2[2], p1[0], p1[1], p1[2]);
      uvs.push(uv0[0], uv0[1], uv2[0], uv2[1], uv1[0], uv1[1]);
    }
  };

  const sampleRing = (prof, idxFloat) => {
    const wrapped = ((idxFloat % segU) + segU) % segU;
    const [cx, cy] = evalHeartContour(wrapped);
    // Keep front Table 100% optically flat (z = +0.46) like a true brilliant-cut diamond!
    if (prof.flatTable) {
      return [cx * prof.r, cy * prof.r, prof.z * scale];
    }
    const tipPinch = clamp01((cy + 1.56 * scale) / (2.55 * scale));
    const depthMul = 0.68 + 0.32 * Math.pow(tipPinch, 0.55);
    return [cx * prof.r, cy * prof.r, prof.z * scale * depthMul];
  };

  const ringCount = ringProfiles.length;
  for (let rIdx = 0; rIdx < ringCount - 1; rIdx++) {
    const pA = ringProfiles[rIdx];
    const pB = ringProfiles[rIdx + 1];
    const tA = rIdx / (ringCount - 1);
    const tB = (rIdx + 1) / (ringCount - 1);
    const staggered = Math.abs(pA.phase - pB.phase) > 0.1;

    for (let i = 0; i < segU; i++) {
      const u0 = i / segU;
      const u1 = (i + 1) / segU;

      const a0 = sampleRing(pA, i + pA.phase);
      const a1 = sampleRing(pA, i + 1 + pA.phase);
      const b0 = sampleRing(pB, i + pB.phase);
      const b1 = sampleRing(pB, i + 1 + pB.phase);

      if (pA.r === 0.0) {
        pushOutwardTri(a0, [u0, tA], b0, [u0, tB], b1, [u1, tB]);
      } else if (pB.r === 0.0) {
        pushOutwardTri(a0, [u0, tA], b0, [u0, tB], a1, [u1, tA]);
      } else if (staggered && pB.phase > pA.phase) {
        // Staggered diamond Star / Kite / Pavilion triangulation
        pushOutwardTri(a0, [u0, tA], b0, [u0, tB], a1, [u1, tA]);
        pushOutwardTri(a1, [u1, tA], b0, [u0, tB], b1, [u1, tB]);
      } else {
        pushOutwardTri(a0, [u0, tA], b0, [u0, tB], b1, [u1, tB]);
        pushOutwardTri(a0, [u0, tA], b1, [u1, tB], a1, [u1, tA]);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.translate(0.0, 0.22 * scale, 0.0);
  // Non-indexed computeVertexNormals produces razor-sharp flat jewel normals on every facet!
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 3. PHOTOREALISTIC WEBGPU TSL MULTI-BOUNCE DISPERSIVE DIAMOND SHADER (IOR 2.417)
//    Reproduces Reference Photo #2's dazzling D-colorless crystal white,
//    razor-sharp black-and-white contrast facets & delicate blue/violet/gold fire!
// ============================================================================
function evalJewelryStudioEnvTSL(dirIn) {
  const d = normalize(dirIn);

  // High-contrast Jewelry Photography Lightbox:
  //   • Crisp bright white softbox strips alternating with deep charcoal contrast
  //     baffles (this exact contrast creates iconic photographic diamond brilliance!)
  const ringBandA = smoothstep(0.36, 0.56, abs(sin(d.x.mul(4.8).add(d.y.mul(3.1)))));
  const ringBandB = smoothstep(0.42, 0.64, abs(cos(d.y.mul(5.2).sub(d.z.mul(4.0)))));
  const topSoftbox = smoothstep(0.35, 0.72, d.y).mul(1.25);
  const keyLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(0.62, 0.68, 0.42)))),
    float(10.0)
  ).mul(1.85);
  const rimLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(-0.74, 0.44, 0.50)))),
    float(12.0)
  ).mul(1.45);
  const fillLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(0.18, -0.52, 0.84)))),
    float(8.0)
  ).mul(0.85);

  // Deep obsidian contrast pockets between bright light panels
  const baffleDark = smoothstep(0.22, 0.58, abs(d.z.mul(0.85).add(d.x.mul(0.52))));
  const lum = clamp(
    float(0.05)
      .add(ringBandA.mul(ringBandB).mul(0.92).mul(baffleDark))
      .add(topSoftbox.mul(0.58))
      .add(keyLamp)
      .add(rimLamp)
      .add(fillLamp),
    0.04,
    2.15
  );

  // Crisp platinum-white D-color diamond light temperature
  return vec3(lum.mul(0.99), lum.mul(1.00), lum.mul(1.03));
}

function createTslPhotorealDiamondMaterial({ uTime, uPulse }) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const P = positionLocal;

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    // Physical Diamond Schlick Fresnel (IOR = 2.417 -> F0 = 0.172)
    const fresnel = float(0.172).add(
      float(0.828).mul(pow(max(float(0.0001), float(1.0).sub(ndv)), float(4.2)))
    );

    // 1. Crisp Exterior Crown/Table Mirror Reflection (R = 2*(N·V)*N - V)
    const R_ext = normalize(N.mul(dot(N, V).mul(2.0)).sub(V));
    const extRefl = evalJewelryStudioEnvTSL(R_ext);

    // 2. Simulated 2-Bounce Internal Pavilion Facet Mosaic (Total Internal Reflection)
    //    Quantizes the refracted ray against virtual radial & cross-cut pavilion planes
    //    so looking into the flat Table reveals crisp geometric diamond triangles & arrows!
    const dirIn = normalize(V.negate().sub(N.mul(0.72)));
    const pHit = P.add(dirIn.mul(0.58));

    // Geometric faceted lattice cell coordinates (crisp straight triangular/kite facet cuts)
    const fX = floor(pHit.x.mul(3.4).add(pHit.y.mul(1.9)));
    const fY = floor(pHit.y.mul(3.4).sub(pHit.x.mul(1.9)));
    const fZ = floor(pHit.x.mul(2.6).sub(pHit.y.mul(2.6)).add(pHit.z.mul(2.2)));

    // Deterministic crisp flat normal for each virtual internal pavilion facet
    const hashA = fract(
      sin(fX.mul(12.9898).add(fY.mul(78.233)).add(fZ.mul(37.719))).mul(43758.5453)
    );
    const hashB = fract(
      sin(fX.mul(39.346).sub(fY.mul(11.135)).add(fZ.mul(83.155))).mul(24634.6345)
    );
    const hashC = fract(
      sin(fX.mul(73.156).add(fY.mul(52.235)).sub(fZ.mul(19.412))).mul(19283.4123)
    );

    const N_pav1 = normalize(
      vec3(hashA.sub(0.5).mul(2.0), hashB.sub(0.5).mul(2.0), hashC.sub(0.5).mul(1.6).add(0.45))
    );

    // 1st internal pavilion bounce
    const bounce1 = normalize(dirIn.sub(N_pav1.mul(dot(dirIn, N_pav1).mul(2.0))));

    // 2nd cross-pavilion bounce (creates deep Hearts & Arrows dark contrast facets next to blinding white!)
    const f2A = floor(bounce1.x.mul(4.5).add(pHit.y.mul(2.2)));
    const f2B = floor(bounce1.y.mul(4.5).sub(pHit.x.mul(2.2)));
    const h2A = fract(sin(f2A.mul(41.23).add(f2B.mul(91.77))).mul(31842.19));
    const h2B = fract(sin(f2A.mul(17.81).sub(f2B.mul(63.49))).mul(51923.73));
    const N_pav2 = normalize(
      vec3(h2A.sub(0.5).mul(1.8), h2B.sub(0.5).mul(1.8), float(-0.85))
    );
    const bounce2 = normalize(bounce1.sub(N_pav2.mul(dot(bounce1, N_pav2).mul(2.0))));

    // 3. True Cauchy Chromatic Dispersion (R / G / B exit at slightly different angles!)
    //    Produces crisp sapphire-blue, ice-violet & warm champagne-gold diamond fire glints
    //    strictly on facet dispersion edges while keeping main reflections pure crystal white!
    const dispAxis = normalize(
      vec3(N.y.negate(), N.x, N.z.mul(0.35)).add(vec3(0.01, 0.02, 0.01))
    );
    const dispStrength = float(0.095).add(float(1.0).sub(ndv).mul(0.085));

    const envR = evalJewelryStudioEnvTSL(bounce2.sub(dispAxis.mul(dispStrength))).r;
    const envG = evalJewelryStudioEnvTSL(bounce2).g;
    const envB = evalJewelryStudioEnvTSL(bounce2.add(dispAxis.mul(dispStrength.mul(1.18)))).b;

    // Secondary counter-facet reflection layer for rich high-clarity jewelry depth
    const envMid = evalJewelryStudioEnvTSL(bounce1);
    const dispCol = vec3(envR, envG, envB);
    const internalCrystal = mix(dispCol, envMid, float(0.28));

    // Crisp black-and-white contrast curve (prevents gray muddiness — matches Ref Photo #2!)
    const contrasted = pow(max(vec3(0.0001), internalCrystal), vec3(1.18)).mul(1.16);

    // Dynamic Scintillation Glint (tiny pure-white star sparks as the diamond slowly turns)
    const sparkleDir = normalize(
      vec3(cos(uTime.mul(0.42)), sin(uTime.mul(0.35)).mul(0.6).add(0.4), float(0.75))
    );
    const extSparkle = pow(max(float(0.0001), dot(R_ext, sparkleDir)), float(48.0)).mul(1.45);
    const intSparkle = pow(max(float(0.0001), dot(bounce2, sparkleDir)), float(36.0)).mul(0.95);
    const glint = vec3(1.0, 1.0, 1.05).mul(extSparkle.add(intSparkle));

    // Subtle living heartbeat brilliance breath (keeps diamond pure crystal white!)
    const pulseLift = float(1.0).add(uPulse.mul(0.24));
    const finalRgb = mix(contrasted, extRefl.mul(1.22), fresnel)
      .add(glint)
      .mul(pulseLift);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: false,
      depthWrite: true,
      side: THREE.FrontSide,
      fog: false
    });
    mat.colorNode = clamp(finalRgb, vec3(0.03), vec3(2.25));
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.02,
        metalness: 0.15,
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
// 4. 3D TSL FRESNEL PORTAL RINGS, IMPACT SHOCKWAVES & SANCTUARY STARDUST
// ============================================================================
function createTslFresnelPortalRingMaterial({ uTime, uRingCol, uOpacity, seed = 0.0 }) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const edgeGlow = pow(max(float(0.0001), float(1.0).sub(ndv)), float(1.45)).mul(0.65).add(0.35);

    const energyWave = sin(pUv.x.mul(18.8495).sub(uTime.mul(1.65)).add(float(seed)))
      .mul(0.32)
      .add(0.68);
    const sparkleArc = pow(
      max(float(0.0001), cos(pUv.x.mul(6.28318).add(uTime.mul(0.9)).add(float(seed))).mul(0.5).add(0.5)),
      float(5.0)
    );

    const col = mix(uRingCol, vec3(1.0, 1.0, 1.05), sparkleArc.mul(0.62))
      .mul(float(1.15).add(sparkleArc.mul(0.95)));

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = col;
    mat.opacityNode = clamp(edgeGlow.mul(energyWave).mul(uOpacity), 0.0, 0.92);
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
  const count = isMobile ? 48 : 96;
  const geo = new THREE.PlaneGeometry(0.24, 0.24);
  const mat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe6f6ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });

  const inst = new THREE.InstancedMesh(geo, mat, count);
  inst.frustumCulled = false;
  inst.renderOrder = 5;

  const seeds = [];
  for (let i = 0; i < count; i++) {
    seeds.push({
      ang: hash2D(i, 1.7) * Math.PI * 2.0,
      rad: 2.6 + hash2D(i, 3.9) * 7.8,
      yOff: (hash2D(i, 6.1) - 0.5) * 7.2,
      zOff: (hash2D(i, 8.3) - 0.5) * 5.2,
      spd: (0.12 + hash2D(i, 4.7) * 0.24) * (i % 2 === 0 ? 1 : -1),
      sc: 0.45 + hash2D(i, 9.5) * 1.15,
      phase: hash2D(i, 2.3) * Math.PI * 2.0
    });
  }

  const dummy = new THREE.Object3D();

  return {
    inst,
    geo,
    mat,
    update(t, active) {
      inst.visible = active;
      if (!active) return;
      for (let i = 0; i < count; i++) {
        const s = seeds[i];
        const a = s.ang + t * s.spd;
        const twinkle = 0.58 + 0.42 * Math.sin(t * 2.4 + s.phase);
        dummy.position.set(
          Math.cos(a) * s.rad,
          s.yOff + Math.sin(t * 0.75 + s.phase) * 0.45,
          Math.sin(a) * (s.rad * 0.55) + s.zOff
        );
        dummy.rotation.set(0, 0, t * 0.35 + s.phase);
        dummy.scale.setScalar(s.sc * twinkle);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    }
  };
}

// ============================================================================
// 5. MAIN DIAMOND HEART & SPATIAL PORTAL CHAMBER WORLD FACTORY
// ============================================================================
export function createDiamondAndPortalWorld({ scene, glowTex, state }) {
  void state;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let responsiveScale = 1.0;

  // Shared Uniforms for TSL Diamond, Fresnel Rings & Sanctuary Accents
  const uTime = uniform(0.0);
  const uPulse = uniform(0.0);
  const uAccentCol = uniform(new THREE.Color(0x38bdf8));
  const uRingCol = uniform(new THREE.Color(0x2dd4bf));
  const uRingOp = uniform(0.0);

  const curAccentCol = new THREE.Color(0x38bdf8);
  const targetAccentCol = new THREE.Color(0x38bdf8);
  const curRingCol = new THREE.Color(0x2dd4bf);
  const targetRingCol = new THREE.Color(0x2dd4bf);

  // --------------------------------------------------------------------------
  // 5A. Photorealistic Heart Brilliant-Cut D-Color Diamond Assembly (Ref #2)
  // --------------------------------------------------------------------------
  const diamondGroup = new THREE.Group();
  diamondGroup.position.copy(GRAZING_END);
  diamondGroup.visible = false;
  diamondGroup.scale.setScalar(0.0001);
  scene.add(diamondGroup);

  const heartSpinPivot = new THREE.Group();
  diamondGroup.add(heartSpinPivot);

  const heartGeo = createFacetedDiamondHeartGeometry(1.52);
  const diamondTslBundle = createTslPhotorealDiamondMaterial({
    uTime,
    uPulse
  });
  const diamondShellMesh = new THREE.Mesh(heartGeo, diamondTslBundle.mat);
  diamondShellMesh.renderOrder = 6;
  heartSpinPivot.add(diamondShellMesh);

  // Delicate Pristine Silver-White Crown Backlight Halo (lets the crystal heart pop cleanly!)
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
  heartHalo.scale.set(7.8, 7.8, 1.0);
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
    diamondGroup.visible = false;
    diamondGroup.scale.setScalar(0.0001);
    heartLight.intensity = 0.0;
    uRingOp.value = 0.0;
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
    // Smoothly materialize the Diamond Heart right as the downlink beam nears p = 0.706
    const heartRevealSmooth = smoother01((pC - 0.678) / 0.044);
    const active = heartRevealSmooth > 0.005;

    diamondGroup.visible = active;
    if (!active) {
      diamondGroup.scale.setScalar(0.0001);
      heartLight.intensity = 0.0;
      uRingOp.value = 0.0;
      diamondDust.update(t, false);
      return;
    }

    uTime.value = t;

    // Smoothly interpolate active portal accent colors (rings & soft ambient sanctuary glow;
    // the Diamond Heart itself stays pure D-colorless crystal white like Reference Photo #2!)
    curAccentCol.lerp(targetAccentCol, 0.08);
    curRingCol.lerp(targetRingCol, 0.08);
    uAccentCol.value.copy(curAccentCol);
    uRingCol.value.copy(curRingCol);
    heartHaloMat.color.setHex(0xf4faff).lerp(curAccentCol, 0.22);
    heartLight.color.setHex(0xf8fbff).lerp(curAccentCol, 0.28);

    // Cardiac 1.12 Hz Lub-Dub heartbeat blended with Impact Ignition pulse
    const lubDub = evalCardiacLubDub(t) * smoother01((pC - 0.715) / 0.06);
    const ignitionEase = clamp01(impactPulse);
    const pulse = clamp01(lubDub * 0.65 + ignitionEase * 0.85);
    uPulse.value = pulse;

    // Glide gracefully from Impact Anchor (0, 14.2, -148) -> Upper Sanctuary Chamber (y = 13.85)
    // so the Diamond Heart hovers unobstructed directly above the bottom Liquid Glass Portals!
    const carryEase = smoother01((pC - 0.805) / 0.175);
    const portraitLift = aspect < 0.95 ? 0.65 : 0.0;
    const anchorY = 14.2 * (1.0 - carryEase) + (13.85 + portraitLift) * carryEase;
    const floatBob = Math.sin(t * 1.12) * 0.14;
    const targetZ = Number.isFinite(safeDiamondZ) ? safeDiamondZ : GRAZING_END.z;

    diamondGroup.position.set(
      smoothMouseX * 0.35 * carryEase,
      anchorY + floatBob - smoothMouseY * 0.18 * carryEase,
      targetZ
    );
    heartLight.position.copy(diamondGroup.position);

    // Subtle scale breath synced to heartbeat (slightly refined during bottom Portal framing)
    const portalScaleTrim = 1.0 - carryEase * 0.14;
    const baseSc =
      heartRevealSmooth *
      responsiveScale *
      portalScaleTrim *
      (1.0 + lubDub * 0.032 + ignitionEase * 0.085);
    diamondGroup.scale.setScalar(Math.max(0.0001, baseSc));

    // Majestic slow crystal rotation + subtle interactive pointer tilt
    heartSpinPivot.rotation.y = t * 0.34 + smoothMouseX * 0.32;
    heartSpinPivot.rotation.x = Math.sin(t * 0.55) * 0.08 + smoothMouseY * 0.16;
    heartSpinPivot.rotation.z = Math.cos(t * 0.42) * 0.04;

    const haloSc = 6.8 + pulse * 2.2 + ignitionEase * 1.2;
    heartHalo.scale.set(haloSc, haloSc, 1.0);
    heartHaloMat.opacity = (0.16 + pulse * 0.22) * heartRevealSmooth;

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
        sr.mat.color.copy(i === 0 ? curAccentCol : curRingCol).lerp(new THREE.Color(0xffffff), 0.45);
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
      diamondTslBundle.mat.dispose();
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
