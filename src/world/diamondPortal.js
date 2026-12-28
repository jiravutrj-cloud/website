/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/diamondPortal.js (Module 8 of 10 — Final Troposphere
 *           Sanctuary, Physical Brilliant-Cut Diamond Heart & 3D Fresnel Portals)
 * Build   : BUILD 19:00 (100% Complete Full Code — IMAX Realism Overhaul!)
 * Purpose : Builds the final celestial sanctuary awaiting the unbroken 29.25°
 *           Grazing 1,550 nm Optical Beam descending out of Layer 5 Troposphere:
 *             • 29.25°-Aligned Optical Bridge Guide Rings leading into the Core
 *             • Volumetric WebGPU TSL Polar Aurora Curtains against deep indigo
 *             • 48-Segment, 8-Tier Jeweler's Brilliant-Cut Diamond Heart using
 *               Three.js r172 MeshPhysicalMaterial (transmission: 0.92,
 *               ior: 2.417, dispersion: 0.055, clearcoat: 1.0) layered over a
 *               TSL Chromatic Back-Facet Caustic Fire Core
 *             • 3-Layer 29.25°-Tilted Impact Shockwave Rings + Soft Bokeh Burst
 *             • Sculpted 3D Fresnel Orbital Energy Rings (ECG & Portal Chamber)
 *               auto-calming by 70% inside Scene 05/07 Liquid-Glass Portals
 *             • 100% WebGPU-safe InstancedMesh Soft Bokeh Starfields & zero
 *               per-frame GC allocations.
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
  reflect,
  smoothstep,
  clamp,
  pow,
  max,
  min
} from 'three/tsl';
import { PORTALS, QUALITY_PROFILES } from '../config.js';

// Exact 29.25° Grazing Laser Trajectory locked 1:1 with cameraDirector.js & everestWorld.js
const GRAZING_START = new THREE.Vector3(16.9, 161.2, 114.0);
const GRAZING_END = new THREE.Vector3(0.0, 14.2, -148.0);
const GRAZING_DIR = new THREE.Vector3().subVectors(GRAZING_END, GRAZING_START).normalize();
const GRAZING_BACK = GRAZING_DIR.clone().negate();

// Unified Master Sun Vector (+0.76, +0.27, -0.34)
const MASTER_SUN_VEC = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

function clamp01(v) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(v) ? v : 0.0));
}

function smoother01(v) {
  const c = clamp01(v);
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
}

function detHash(seedA, seedB) {
  const n = Math.sin(seedA * 127.1 + seedB * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

// ============================================================================
// 1. HIGH-FACET JEWELER'S BRILLIANT-CUT DIAMOND HEART GEOMETRY & TSL SHADERS
// ============================================================================

/**
 * Generates an authentic 48-segment, 8-tier staggered Brilliant-Cut Heart
 * Diamond geometry with crown table, star/bezel facets, girdle, and deep
 * pavilion culet for rich multi-angle internal fire and refraction.
 */
function createBrilliantDiamondHeartGeo() {
  const outline = [];
  const segs = 48;
  for (let i = 0; i < segs; i++) {
    const th = (i / segs) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(th), 3);
    const hy =
      13 * Math.cos(th) -
      5 * Math.cos(2 * th) -
      2 * Math.cos(3 * th) -
      Math.cos(4 * th);
    outline.push(new THREE.Vector2(hx * 0.218, (hy + 1.8) * 0.218));
  }

  // 8-tier Brilliant-Cut Crown & Pavilion proportions with half-step facet staggering
  const rings = [
    { s: 0.36, z:  1.24, twist: 0.00 }, // Crown Table Rim
    { s: 0.64, z:  1.06, twist: 0.50 }, // Star Facets
    { s: 0.88, z:  0.66, twist: 0.00 }, // Upper Bezel Facets
    { s: 1.00, z:  0.16, twist: 0.50 }, // Upper Girdle
    { s: 1.00, z: -0.16, twist: 0.00 }, // Lower Girdle
    { s: 0.82, z: -0.78, twist: 0.50 }, // Upper Pavilion
    { s: 0.52, z: -1.42, twist: 0.00 }, // Mid Pavilion
    { s: 0.24, z: -1.86, twist: 0.50 }  // Lower Pavilion -> Culet
  ];

  const verts = [];
  const pushTri = (a, b, c) => {
    verts.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };
  const ringPt = (rIdx, iIdx) => {
    const r = rings[rIdx];
    const idxA = ((iIdx % segs) + segs) % segs;
    const idxB = (idxA + 1) % segs;
    const oA = outline[idxA];
    const oB = outline[idxB];
    const w = r.twist;
    const ox = oA.x * (1.0 - w) + oB.x * w;
    const oy = oA.y * (1.0 - w) + oB.y * w;
    return new THREE.Vector3(ox * r.s, oy * r.s, r.z);
  };

  const frontCenter = new THREE.Vector3(0, 0.22, 1.32);
  const backCulet = new THREE.Vector3(0, -0.35, -2.18);

  for (let i0 = 0; i0 < segs; i0++) {
    pushTri(frontCenter, ringPt(0, i0 + 1), ringPt(0, i0));
  }
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i1 = 0; i1 < segs; i1++) {
      const p00 = ringPt(r, i1);
      const p10 = ringPt(r, i1 + 1);
      const p01 = ringPt(r + 1, i1);
      const p11 = ringPt(r + 1, i1 + 1);
      pushTri(p00, p10, p11);
      pushTri(p00, p11, p01);
    }
  }
  const lastR = rings.length - 1;
  for (let i2 = 0; i2 < segs; i2++) {
    pushTri(backCulet, ringPt(lastR, i2), ringPt(lastR, i2 + 1));
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * WebGPU TSL Chromatic Dispersion & Internal Caustic Fire Shader:
 *   • isBackFace = true  -> Internal refracted rainbow fire inside the pavilion
 *   • isBackFace = false -> Crisp prismatic Fresnel rim sparkle over physical shell
 */
function createTslDiamondMaterial({ uTime, uPulse, uReveal, isBackFace = false }) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L1 = vec3(MASTER_SUN_VEC.x, MASTER_SUN_VEC.y, MASTER_SUN_VEC.z);
    const L2 = normalize(vec3(-0.62, 0.54, 0.56));
    const H1 = normalize(L1.add(V));
    const H2 = normalize(L2.add(V));
    const R = reflect(V.negate(), N);

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fresnel = pow(max(float(0.0001), float(1.0).sub(ndv)), float(isBackFace ? 1.85 : 2.9));

    // Spectral rainbow dispersion driven by facet reflection angle + gentle time shimmer
    const phase =
      dot(R, L1).mul(6.8)
        .add(dot(N, L2).mul(4.2))
        .add(positionLocal.y.mul(1.65))
        .add(uTime.mul(0.65));
    const spectral = cos(vec3(phase, phase.add(2.094), phase.add(4.188))).mul(0.5).add(0.5);

    // Sharp jeweler's dual-key specular fire glints
    const spec1 = pow(max(float(0.0001), abs(dot(N, H1))), float(76.0)).mul(2.15);
    const spec2 = pow(max(float(0.0001), abs(dot(N, H2))), float(48.0)).mul(1.45);
    const caustic = pow(max(float(0.0001), abs(dot(R, L2))), float(9.0)).mul(0.85);

    const heartGlow = vec3(0.24, 0.78, 1.0).mul(float(0.35).add(uPulse.mul(0.85)));

    let col;
    let alpha;
    if (isBackFace) {
      // Deep crystalline internal fire visible through the physical transmission shell
      const baseCrystal = mix(vec3(0.08, 0.34, 0.68), vec3(0.62, 0.90, 1.0), ndv);
      col = baseCrystal
        .mul(0.75)
        .add(spectral.mul(caustic.mul(1.15).add(fresnel.mul(0.72))))
        .add(vec3(1.0, 0.98, 0.95).mul(spec1.mul(0.85).add(spec2.mul(0.65))))
        .add(heartGlow.mul(0.55));
      alpha = clamp(
        float(0.32).add(fresnel.mul(0.45)).add(caustic.mul(0.35)).add(spec1.mul(0.30)),
        0.0,
        0.88
      ).mul(uReveal);
    } else {
      // Additive prismatic rim sparkle glaze hugging the outer faceted edges
      col = mix(vec3(0.76, 0.94, 1.0), spectral, float(0.58))
        .mul(fresnel.mul(1.15).add(spec1).add(spec2.mul(0.75)))
        .add(heartGlow.mul(fresnel.mul(0.65)));
      alpha = clamp(
        fresnel.mul(0.52).add(spec1.mul(0.58)).add(spec2.mul(0.42)),
        0.0,
        0.86
      ).mul(uReveal);
    }

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: isBackFace ? THREE.BackSide : THREE.FrontSide,
      blending: isBackFace ? THREE.NormalBlending : THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = col;
    mat.opacityNode = alpha;
    return mat;
  } catch (_) {
    return new THREE.MeshStandardMaterial({
      color: isBackFace ? 0x38bdf8 : 0xe0f8ff,
      emissive: 0x0ea5e9,
      emissiveIntensity: isBackFace ? 0.45 : 0.25,
      roughness: 0.05,
      metalness: 0.2,
      flatShading: true,
      transparent: true,
      opacity: isBackFace ? 0.55 : 0.35,
      side: isBackFace ? THREE.BackSide : THREE.FrontSide,
      depthWrite: false
    });
  }
}

/**
 * 3D Sculpted Fresnel Orbital Energy Ring Shader (replaces flat 2D wireframe rings
 * around the Diamond Heart and Scene 05/07 Portals with luminous depth-shaded arcs).
 */
function createTslFresnelOrbitalRingMaterial({
  uTime,
  uOpacity,
  colorHex,
  speed = 1.4,
  phase = 0.0
}) {
  const uColor = uniform(new THREE.Color(colorHex));
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const tubeHighlight = pow(max(float(0.0001), ndv), float(1.45));

    // Travelling orbital light pulse gliding gracefully around the 3D torus
    const arcPulse = pow(
      max(
        float(0.0001),
        sin(pUv.x.mul(12.56636).sub(uTime.mul(speed)).add(phase)).mul(0.5).add(0.5)
      ),
      float(3.2)
    );
    const col = mix(
      uColor,
      vec3(0.95, 0.99, 1.0),
      arcPulse.mul(0.65).add(tubeHighlight.mul(0.35))
    ).mul(float(1.15).add(arcPulse.mul(1.05)));
    const alpha = clamp(
      tubeHighlight.mul(float(0.38).add(arcPulse.mul(0.62))).mul(uOpacity),
      0.0,
      0.92
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = col;
    mat.opacityNode = alpha;
    return { mat, uColor, isTsl: true };
  } catch (_) {
    const fb = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    return { mat: fb, uColor, isTsl: false };
  }
}

/**
 * WebGPU TSL Volumetric Polar Aurora Curtain Shader for the Final Sanctuary.
 */
function createTslAuroraCurtainMaterial({ uTime, uOpacity, seedVal, colAHex, colBHex }) {
  try {
    const uSeed = uniform(seedVal);
    const uColA = uniform(new THREE.Color(colAHex));
    const uColB = uniform(new THREE.Color(colBHex));
    const pUv = uv();

    const waveX = sin(pUv.x.mul(6.28318).add(uTime.mul(0.42)).add(uSeed)).mul(4.5);
    const waveZ = cos(pUv.x.mul(4.2).sub(uTime.mul(0.34)).add(uSeed.mul(1.7))).mul(3.2);
    const displacedPos = positionLocal.add(vec3(waveX, float(0.0), waveZ));

    const r1 = pow(
      max(
        float(0.0001),
        sin(pUv.x.mul(20.0).add(uTime.mul(0.75)).add(uSeed.mul(2.5))).mul(0.5).add(0.5)
      ),
      float(2.6)
    );
    const r2 = pow(
      max(
        float(0.0001),
        sin(pUv.x.mul(36.0).sub(uTime.mul(0.52)).add(uSeed)).mul(0.5).add(0.5)
      ),
      float(3.4)
    );

    const vFade = smoothstep(0.0, 0.24, pUv.y).mul(float(1.0).sub(smoothstep(0.56, 1.0, pUv.y)));
    const hFade = smoothstep(0.0, 0.14, pUv.x).mul(float(1.0).sub(smoothstep(0.86, 1.0, pUv.x)));
    const col = mix(uColA, uColB, clamp(pUv.y.mul(1.18).add(r2.mul(0.34)), 0.0, 1.0)).mul(1.28);
    const alpha = min(
      float(0.72),
      float(0.24).add(r1.mul(0.46)).add(r2.mul(0.24)).mul(vFade).mul(hFade).mul(uOpacity)
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.positionNode = displacedPos;
    mat.colorNode = col;
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (_) {
    const fb = new THREE.MeshBasicMaterial({
      color: colAHex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    return { mat: fb, isTsl: false };
  }
}

// ============================================================================
// 2. WEBGPU-SAFE SINGLE-DRAW-CALL INSTANCED SOFT BOKEH STARFIELD HELPER
// ============================================================================
function createSoftBokehStarfield({
  count,
  minRadius,
  maxRadius,
  zSpread = 28.0,
  baseSize = 0.42,
  colorHex = 0xdbf3ff,
  glowTex,
  seedOffset = 0
}) {
  const geo = new THREE.PlaneGeometry(baseSize, baseSize);
  const mat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: colorHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const s = i + seedOffset;
    const ang = detHash(s, 1.7) * Math.PI * 2.0;
    const rad = minRadius + Math.pow(detHash(s, 3.9), 0.72) * (maxRadius - minRadius);
    const dz = (detHash(s, 7.1) - 0.5) * zSpread;
    dummy.position.set(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.78, dz);
    dummy.lookAt(0, 0, dz + 25.0);
    const sc = 0.42 + Math.pow(detHash(s, 9.3), 1.65) * 1.45;
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;

  return { mesh, geo, mat };
}

// ============================================================================
// 3. MAIN DIAMOND HEART & SPATIAL PORTAL WORLD FACTORY
// ============================================================================
export function createDiamondAndPortalWorld({ scene, glowTex, state }) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  const profile = state && state.ultra ? QUALITY_PROFILES.ultra : QUALITY_PROFILES.high;
  const dustCount = Math.min(isMobile ? 120 : 240, (profile && profile.diamondDustCount) || 220);
  const portalStarCount = isMobile ? 140 : 280;

  let responsivePortalScale = 1.0;

  // Shared TSL Time & Heartbeat Uniforms
  const uTime = uniform(0.0);
  const uHeartPulse = uniform(0.0);
  const uHeartReveal = uniform(0.0);
  const uAuroraOp = uniform(0.0);

  // Helper quaternion facing directly up the 29.25° Grazing Laser Arrival Axis
  const grazingPlaneHelper = new THREE.Object3D();
  grazingPlaneHelper.position.copy(GRAZING_END);
  grazingPlaneHelper.lookAt(GRAZING_END.clone().addScaledVector(GRAZING_BACK, 20.0));
  const grazingQuat = grazingPlaneHelper.quaternion.clone();

  // ==========================================================================
  // PART A: FINAL SANCTUARY AURORA CURTAINS & 29.25°-ALIGNED BRIDGE RINGS
  // ==========================================================================
  const auroraGroup = new THREE.Group();
  auroraGroup.position.copy(GRAZING_END);
  auroraGroup.scale.setScalar(0.0001);
  scene.add(auroraGroup);

  const auroraCurtains = [];
  const curtainSpecs = [
    { x: -34, y: 12, z: -26, ry:  0.34, w: 96, h: 40, cA: 0x10b981, cB: 0x38bdf8, seed: 1.2 },
    { x:  34, y: 14, z: -30, ry: -0.36, w: 98, h: 40, cA: 0x22d3ee, cB: 0x6366f1, seed: 3.7 },
    { x:   0, y: 24, z: -48, ry:  0.02, w: 124, h: 36, cA: 0x34d399, cB: 0x2563eb, seed: 6.1 }
  ];
  for (let i = 0; i < curtainSpecs.length; i++) {
    const cs = curtainSpecs[i];
    const bundle = createTslAuroraCurtainMaterial({
      uTime,
      uOpacity: uAuroraOp,
      seedVal: cs.seed,
      colAHex: cs.cA,
      colBHex: cs.cB
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(cs.w, cs.h, 30, 8), bundle.mat);
    mesh.position.set(cs.x, cs.y, cs.z);
    mesh.rotation.y = cs.ry;
    mesh.frustumCulled = false;
    auroraGroup.add(mesh);
    auroraCurtains.push({ mesh, mat: bundle.mat, isTsl: bundle.isTsl });
  }

  // 4 Sculpted 3D Fresnel Bridge Guide Rings arrayed along the 29.25° Troposphere Arrival Ray
  const bridgeGroup = new THREE.Group();
  bridgeGroup.scale.setScalar(0.0001);
  scene.add(bridgeGroup);

  const bridgeRings = [];
  for (let b = 0; b < 4; b++) {
    const distBack = 9.0 + b * 10.5;
    const pos = GRAZING_END.clone().addScaledVector(GRAZING_BACK, distBack);
    const uBrOp = uniform(0.0);
    const brBundle = createTslFresnelOrbitalRingMaterial({
      uTime,
      uOpacity: uBrOp,
      colorHex: b % 2 === 0 ? 0x38bdf8 : 0x2dd4bf,
      speed: 1.2 + b * 0.25,
      phase: b * 1.4
    });
    const rMesh = new THREE.Mesh(
      new THREE.TorusGeometry(6.8 + b * 1.85, 0.036, 12, 72),
      brBundle.mat
    );
    rMesh.position.copy(pos);
    rMesh.quaternion.copy(grazingQuat);
    bridgeGroup.add(rMesh);
    bridgeRings.push({
      mesh: rMesh,
      mat: brBundle.mat,
      uOp: uBrOp,
      isTsl: brBundle.isTsl,
      idx: b
    });
  }

  // ==========================================================================
  // PART B: HIGH-FACET PHYSICAL BRILLIANT-CUT DIAMOND CRYSTAL HEART (IOR 2.417)
  // ==========================================================================
  const diamondGroup = new THREE.Group();
  diamondGroup.position.copy(GRAZING_END);
  diamondGroup.renderOrder = 4;
  diamondGroup.visible = true;
  diamondGroup.scale.setScalar(0.0001);
  scene.add(diamondGroup);

  const heartGeo = createBrilliantDiamondHeartGeo();

  // Layer 1 (Internal Fire Core): TSL Chromatic Dispersion Back-Facet Caustics
  const diamondInnerMesh = new THREE.Mesh(
    heartGeo,
    createTslDiamondMaterial({
      uTime,
      uPulse: uHeartPulse,
      uReveal: uHeartReveal,
      isBackFace: true
    })
  );
  diamondInnerMesh.scale.setScalar(0.955);
  diamondGroup.add(diamondInnerMesh);

  // Layer 2 (Physical Refraction Shell): Real Three.js r172 MeshPhysicalMaterial
  // with true Diamond IOR = 2.417, Chromatic Dispersion, Clearcoat & HDR Env reflections!
  const diamondPhysicalMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4fcff,
    emissive: 0x0b3a60,
    emissiveIntensity: 0.16,
    roughness: 0.02,
    metalness: 0.02,
    transmission: isMobile ? 0.0 : 0.92,
    ior: 2.417,
    thickness: 2.8,
    dispersion: 0.055,
    specularIntensity: 1.45,
    specularColor: new THREE.Color(0xffffff),
    attenuationColor: new THREE.Color(0x93d5fc),
    attenuationDistance: 4.8,
    clearcoat: 1.0,
    clearcoatRoughness: 0.015,
    envMapIntensity: 2.65,
    flatShading: true,
    transparent: true,
    opacity: 0.0,
    side: THREE.FrontSide,
    depthWrite: false
  });
  const diamondPhysicalMesh = new THREE.Mesh(heartGeo, diamondPhysicalMat);
  diamondPhysicalMesh.renderOrder = 5;
  diamondGroup.add(diamondPhysicalMesh);

  // Layer 3 (Prismatic Rim Specular Glaze): Subtle Fresnel Rainbow Sparkle Shell
  const diamondOuterMesh = new THREE.Mesh(
    heartGeo,
    createTslDiamondMaterial({
      uTime,
      uPulse: uHeartPulse,
      uReveal: uHeartReveal,
      isBackFace: false
    })
  );
  diamondOuterMesh.scale.setScalar(1.004);
  diamondOuterMesh.renderOrder = 6;
  diamondGroup.add(diamondOuterMesh);

  const diamondEdgesMat = new THREE.LineBasicMaterial({
    color: 0xeaf8ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const diamondEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(heartGeo, 18),
    diamondEdgesMat
  );
  diamondGroup.add(diamondEdges);

  const diamondCoreMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const diamondCoreMesh = new THREE.Mesh(heartGeo, diamondCoreMat);
  diamondCoreMesh.scale.setScalar(0.42);
  diamondGroup.add(diamondCoreMesh);

  // Inner Sanctuary Point Light pulsing with the Diamond Heartbeat
  const heartLight = new THREE.PointLight(0x7dd3fc, 0.0, 44.0, 1.5);
  heartLight.position.set(0, 0.4, 2.2);
  diamondGroup.add(heartLight);

  // Soft Halo behind Diamond Heart
  const heartHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const heartHalo = new THREE.Sprite(heartHaloMat);
  heartHalo.scale.set(11.5, 11.5, 1.0);
  diamondGroup.add(heartHalo);

  // Sculpted 3D Fresnel Orbital Pulse Rings (multi-inclination 3D arcs instead of flat circles!)
  const ecgRings = [];
  const ecgTilts = [
    { rx: Math.PI * 0.42, ry:  0.18, tube: 0.026, hex: 0x38bdf8 },
    { rx: Math.PI * 0.54, ry: -0.24, tube: 0.022, hex: 0x2dd4bf },
    { rx: Math.PI * 0.36, ry:  0.08, tube: 0.018, hex: 0x7dd3fc }
  ];
  for (let r = 0; r < ecgTilts.length; r++) {
    const et = ecgTilts[r];
    const uRingOp = uniform(0.0);
    const ringBundle = createTslFresnelOrbitalRingMaterial({
      uTime,
      uOpacity: uRingOp,
      colorHex: et.hex,
      speed: 1.5 + r * 0.45,
      phase: r * 2.1
    });
    const rMesh = new THREE.Mesh(new THREE.TorusGeometry(4.35, et.tube, 12, 96), ringBundle.mat);
    rMesh.rotation.set(et.rx, et.ry, 0);
    diamondGroup.add(rMesh);
    ecgRings.push({
      mesh: rMesh,
      mat: ringBundle.mat,
      uOp: uRingOp,
      isTsl: ringBundle.isTsl,
      offset: r / 3,
      baseRx: et.rx,
      baseRy: et.ry
    });
  }

  // Soft Bokeh Diamond Dust orbiting gently around the Crystal Heart
  const diamondDust = createSoftBokehStarfield({
    count: dustCount,
    minRadius: 5.5,
    maxRadius: 24.0,
    zSpread: 22.0,
    baseSize: 0.36,
    colorHex: 0xdff6ff,
    glowTex,
    seedOffset: 41
  });
  diamondGroup.add(diamondDust.mesh);

  // ==========================================================================
  // PART C: 3-LAYER 29.25°-TILTED IMPACT SHOCKWAVE & SOFT BOKEH SPARK BURST
  // ==========================================================================
  const impactGroup = new THREE.Group();
  impactGroup.position.copy(GRAZING_END);
  impactGroup.quaternion.copy(grazingQuat);
  impactGroup.scale.setScalar(0.0001);
  scene.add(impactGroup);

  const impactRings = [];
  const impactRingColors = [0xf0f9ff, 0x38bdf8, 0x34d399];
  for (let i = 0; i < 3; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: impactRingColors[i],
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const rMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.4 + i * 0.35, 0.08 - i * 0.018, 12, 72),
      rMat
    );
    impactGroup.add(rMesh);
    impactRings.push({ mesh: rMesh, mat: rMat, lag: i * 0.10 });
  }

  // Instanced Soft Bokeh Crystal Sparks bursting radially on impact
  const sparkCount = isMobile ? 48 : 96;
  const sparkGeo = new THREE.PlaneGeometry(0.45, 0.45);
  const sparkMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe0f8ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const impactSparksMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, sparkCount);
  impactSparksMesh.frustumCulled = false;
  impactGroup.add(impactSparksMesh);

  const sparkDirs = [];
  const sparkDummy = new THREE.Object3D();
  for (let s = 0; s < sparkCount; s++) {
    const th = detHash(s, 2.3) * Math.PI * 2.0;
    const ph = Math.acos(2.0 * detHash(s, 5.7) - 1.0);
    const spd = 7.5 + detHash(s, 8.9) * 14.0;
    sparkDirs.push({
      dx: Math.sin(ph) * Math.cos(th) * spd,
      dy: Math.sin(ph) * Math.sin(th) * spd,
      dz: Math.cos(ph) * spd * 0.65,
      sc: 0.45 + detHash(s, 4.1) * 1.15
    });
  }

  // ==========================================================================
  // PART D: SCENE 05/07 SPATIAL PORTAL CHAMBER (3D FRESNEL RINGS + SOFT BOKEH)
  // ==========================================================================
  const portal3DGroup = new THREE.Group();
  portal3DGroup.position.set(0.0, 11.2, -206.0);
  portal3DGroup.scale.setScalar(0.0001);
  scene.add(portal3DGroup);

  const portalRings = [];
  const initPortal = (Array.isArray(PORTALS) && PORTALS[0]) || {
    accentHex: 0x2dd4bf,
    ringHex: 0x38bdf8
  };
  const portalRingSpecs = [
    { r:  8.6, tube: 0.048, hex: initPortal.accentHex || 0x2dd4bf, op: 0.30, speed:  1.10 },
    { r: 10.9, tube: 0.032, hex: initPortal.ringHex   || 0x38bdf8, op: 0.20, speed: -0.85 },
    { r: 13.4, tube: 0.020, hex: 0x94a3b8,                         op: 0.13, speed:  0.65 }
  ];
  for (let i = 0; i < portalRingSpecs.length; i++) {
    const rs = portalRingSpecs[i];
    const uPrOp = uniform(0.0);
    const prBundle = createTslFresnelOrbitalRingMaterial({
      uTime,
      uOpacity: uPrOp,
      colorHex: rs.hex,
      speed: rs.speed,
      phase: i * 1.8
    });
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(rs.r, rs.tube, 16, 108), prBundle.mat);
    portal3DGroup.add(mesh);
    portalRings.push({
      mesh,
      mat: prBundle.mat,
      uColor: prBundle.uColor,
      uOp: uPrOp,
      isTsl: prBundle.isTsl
    });
  }

  const portalStars = createSoftBokehStarfield({
    count: portalStarCount,
    minRadius: 8.0,
    maxRadius: 42.0,
    zSpread: 34.0,
    baseSize: 0.34,
    colorHex: 0xcbe8ff,
    glowTex,
    seedOffset: 313
  });
  portal3DGroup.add(portalStars.mesh);

  // ==========================================================================
  // PART E: PUBLIC API CONTROLLERS (100% COMPATIBLE WITH main.js)
  // ==========================================================================
  function syncResponsiveScale(aspect) {
    const a = Number(aspect) || 1.6;
    responsivePortalScale = a < 0.95 ? Math.max(0.62, Math.min(0.95, a * 1.15)) : 1.0;
  }

  function setPortalAccent(portalSpec) {
    if (!portalSpec || portalRings.length === 0) return;
    if (typeof portalSpec.accentHex === 'number') {
      portalRings[0].uColor.value.setHex(portalSpec.accentHex);
      if (!portalRings[0].isTsl) portalRings[0].mat.color.setHex(portalSpec.accentHex);
    } else if (typeof portalSpec.accentColor === 'string') {
      portalRings[0].uColor.value.set(portalSpec.accentColor);
      if (!portalRings[0].isTsl) portalRings[0].mat.color.set(portalSpec.accentColor);
    }
    if (portalRings[1]) {
      if (typeof portalSpec.ringHex === 'number') {
        portalRings[1].uColor.value.setHex(portalSpec.ringHex);
        if (!portalRings[1].isTsl) portalRings[1].mat.color.setHex(portalSpec.ringHex);
      } else if (typeof portalSpec.accentHex === 'number') {
        portalRings[1].uColor.value.setHex(portalSpec.accentHex);
        if (!portalRings[1].isTsl) portalRings[1].mat.color.setHex(portalSpec.accentHex);
      }
    }
  }

  function updateIdle() {
    auroraGroup.visible = false;
    bridgeGroup.visible = false;
    diamondGroup.visible = false;
    impactGroup.visible = false;
    portal3DGroup.visible = false;
    auroraGroup.scale.setScalar(0.0001);
    bridgeGroup.scale.setScalar(0.0001);
    diamondGroup.scale.setScalar(0.0001);
    impactGroup.scale.setScalar(0.0001);
    portal3DGroup.scale.setScalar(0.0001);
    diamondPhysicalMat.opacity = 0.0;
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
    void aspect;
    const pC = clamp01(p);
    uTime.value = t;

    // 1. Final Sanctuary Polar Aurora Curtains & 29.25° Troposphere Guide Rings
    const aurVis = Math.max(clamp01(auroraEnv), clamp01(auroraIn) * 0.55);
    auroraGroup.visible = aurVis > 0.008;
    auroraGroup.scale.setScalar(aurVis > 0.008 ? 1.0 : 0.0001);
    uAuroraOp.value = aurVis * 0.68;
    for (let i = 0; i < auroraCurtains.length; i++) {
      if (!auroraCurtains[i].isTsl) {
        auroraCurtains[i].mat.opacity = aurVis * 0.24;
      }
    }

    const bridgeEnv =
      smoother01((pC - 0.54) / 0.07) * (1.0 - smoother01((pC - 0.70) / 0.05));
    bridgeGroup.visible = bridgeEnv > 0.008;
    bridgeGroup.scale.setScalar(bridgeEnv > 0.008 ? 1.0 : 0.0001);
    if (bridgeEnv > 0.008) {
      for (let b = 0; b < bridgeRings.length; b++) {
        const br = bridgeRings[b];
        br.mesh.rotation.z = t * (0.28 + b * 0.08) * (b % 2 === 0 ? 1 : -1);
        const opVal = bridgeEnv * (0.34 - b * 0.04);
        br.uOp.value = opVal;
        if (!br.isTsl) br.mat.opacity = opVal;
      }
    }

    // 2. High-Facet Physical Brilliant-Cut Diamond Crystal Heart
    const heartRevealSmooth = smoother01((pC - 0.625) / 0.072);
    const ignitionEase = smoother01((pC - 0.695) / 0.032);
    const carryEase = smoother01((pC - 0.805) / 0.175);

    // Living cardiac lub-dub harmonic pulse + impact resonance
    const beatCycle = (t * 1.12) % 1.0;
    const lub = Math.exp(-Math.pow((beatCycle - 0.14) / 0.065, 2.0));
    const dub = Math.exp(-Math.pow((beatCycle - 0.30) / 0.055, 2.0)) * 0.68;
    const pulse = clamp01((lub + dub) * 0.58 + clamp01(impactPulse) * 0.85);

    uHeartPulse.value = pulse;
    uHeartReveal.value = heartRevealSmooth * (0.58 + ignitionEase * 0.42);
    diamondPhysicalMat.opacity = heartRevealSmooth * (isMobile ? 0.68 : 0.94);
    diamondPhysicalMat.emissiveIntensity = 0.14 + pulse * 0.24;

    if (heartRevealSmooth > 0.002) {
      diamondGroup.visible = true;
      const portalShrink = 1.0 - carryEase * 0.32;
      const pulseScale = 1.0 + pulse * 0.045 + clamp01(impactPulse) * 0.08;
      const finalScale = Math.max(
        0.0001,
        (0.76 + heartRevealSmooth * 0.24) * portalShrink * pulseScale * responsivePortalScale
      );

      diamondGroup.scale.setScalar(finalScale);
      diamondGroup.position.set(
        smoothMouseX * (0.55 + carryEase * 0.75),
        14.2 * (1.0 - carryEase) + 11.2 * carryEase + Math.sin(t * 1.15) * 0.22 - smoothMouseY * 0.45,
        safeDiamondZ
      );

      // Graceful jeweler's showcase rotation + mouse parallax tilt
      const spinSpeed = 0.42 + ignitionEase * 0.28 - carryEase * 0.16;
      diamondInnerMesh.rotation.y = t * spinSpeed + smoothMouseX * 0.28;
      diamondPhysicalMesh.rotation.y = diamondInnerMesh.rotation.y;
      diamondOuterMesh.rotation.y = diamondInnerMesh.rotation.y;
      diamondEdges.rotation.y = diamondInnerMesh.rotation.y;
      diamondCoreMesh.rotation.y = diamondInnerMesh.rotation.y;

      const tiltX = Math.sin(t * 0.65) * 0.08 + smoothMouseY * 0.16;
      diamondInnerMesh.rotation.x = tiltX;
      diamondPhysicalMesh.rotation.x = tiltX;
      diamondOuterMesh.rotation.x = tiltX;
      diamondEdges.rotation.x = tiltX;
      diamondCoreMesh.rotation.x = tiltX;

      diamondEdgesMat.opacity =
        (0.18 + ignitionEase * 0.14 + clamp01(impactPulse) * 0.24) * heartRevealSmooth;
      diamondCoreMat.opacity =
        Math.min(0.76, 0.18 + ignitionEase * 0.14 + pulse * 0.30) * heartRevealSmooth;
      heartHaloMat.opacity =
        (0.24 + pulse * 0.26 + clamp01(impactPulse) * 0.32) * heartRevealSmooth * (1.0 - carryEase * 0.45);
      heartHalo.scale.setScalar(10.5 + pulse * 2.8);

      diamondDust.mat.opacity = 0.48 * heartRevealSmooth * (1.0 - carryEase * 0.30);
      diamondDust.mesh.rotation.y = -t * 0.035;
      heartLight.intensity = (1.8 + ignitionEase * 1.1 + pulse * 2.4) * heartRevealSmooth;

      // Strongly calm 3D Fresnel ECG pulse rings in Scene 05/07 Portals (-70%) so cards & footer stay spotless!
      const portalCalm = 1.0 - carryEase * 0.70;
      for (let r = 0; r < ecgRings.length; r++) {
        const er = ecgRings[r];
        const rpE = (t * 0.28 + er.offset) % 1.0;
        er.mesh.scale.setScalar(0.70 + rpE * 1.45);
        er.mesh.rotation.z = t * (0.22 + r * 0.08) * (r % 2 === 0 ? 1 : -1);
        const opVal =
          Math.sin(rpE * Math.PI) *
          0.26 *
          portalCalm *
          heartRevealSmooth *
          (0.42 + ignitionEase * 0.58);
        er.uOp.value = opVal;
        if (!er.isTsl) er.mat.opacity = opVal * 0.65;
      }
    } else {
      // Hides MeshPhysicalMaterial(transmission:0.92) completely -> eliminates full-screen transmission copy pass!
      diamondGroup.visible = false;
      diamondGroup.scale.setScalar(0.0001);
      diamondPhysicalMat.opacity = 0.0;
      heartLight.intensity = 0.0;
    }

    // 3. 3-Layer 29.25°-Tilted Impact Shockwave Rings & Soft Bokeh Spark Burst
    const shock = clamp01(impactShock);
    if (shock > 0.002 && shock < 0.995) {
      impactGroup.visible = true;
      impactGroup.scale.setScalar(1.0);
      impactGroup.position.copy(diamondGroup.position);
      for (let i = 0; i < impactRings.length; i++) {
        const ir = impactRings[i];
        const localS = clamp01((shock - ir.lag) / Math.max(0.1, 1.0 - ir.lag));
        const easeOut = 1.0 - Math.pow(1.0 - localS, 3.0);
        ir.mesh.scale.setScalar(0.65 + easeOut * (14.5 + i * 3.5));
        ir.mat.opacity = Math.sin(localS * Math.PI) * (0.86 - i * 0.16) * (1.0 - localS * 0.35);
      }

      const burstEase = 1.0 - Math.pow(1.0 - shock, 2.4);
      sparkMat.opacity = Math.sin(shock * Math.PI) * 0.92;
      for (let s = 0; s < sparkCount; s++) {
        const sd = sparkDirs[s];
        sparkDummy.position.set(
          sd.dx * burstEase,
          sd.dy * burstEase,
          sd.dz * burstEase
        );
        sparkDummy.scale.setScalar(sd.sc * (1.0 - shock * 0.55));
        sparkDummy.updateMatrix();
        impactSparksMesh.setMatrixAt(s, sparkDummy.matrix);
      }
      impactSparksMesh.instanceMatrix.needsUpdate = true;
    } else {
      impactGroup.visible = false;
      impactGroup.scale.setScalar(0.0001);
      sparkMat.opacity = 0.0;
    }

    // 4. Scene 05/07 Spatial Portal Chamber (WebGPU-safe visibility + scale reveal)
    const portalReveal = clamp01((pC - 0.77) / 0.08);
    if (portalReveal > 0.01) {
      portal3DGroup.visible = true;
      portal3DGroup.scale.setScalar((0.86 + portalReveal * 0.14) * responsivePortalScale);
      portal3DGroup.position.set(
        smoothMouseX * 1.15,
        11.2 - smoothMouseY * 0.65,
        -206.0
      );
      for (let pr = 0; pr < portalRings.length; pr++) {
        const ring = portalRings[pr];
        ring.mesh.rotation.z = t * (0.12 + pr * 0.05) * (pr % 2 === 0 ? 1 : -1);
        ring.mesh.rotation.x = Math.sin(t * 0.28 + pr) * 0.16;
        ring.mesh.rotation.y = Math.cos(t * 0.22 + pr) * 0.14;
        const pOp = portalRingSpecs[pr].op * portalReveal * (0.65 + clamp01(darkFactor) * 0.35);
        ring.uOp.value = pOp;
        if (!ring.isTsl) ring.mat.opacity = pOp;
      }
      portalStars.mat.opacity = 0.42 * portalReveal;
      portalStars.mesh.rotation.z = t * 0.02;
    } else {
      portal3DGroup.visible = false;
      portal3DGroup.scale.setScalar(0.0001);
    }
  }

  function dispose() {
    try {
      heartGeo.dispose();
      diamondPhysicalMat.dispose();
      diamondEdgesMat.dispose();
      diamondCoreMat.dispose();
      heartHaloMat.dispose();
      diamondDust.geo.dispose();
      diamondDust.mat.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      portalStars.geo.dispose();
      portalStars.mat.dispose();
      [auroraGroup, bridgeGroup, diamondGroup, impactGroup, portal3DGroup].forEach((grp) => {
        grp.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) obj.material.dispose();
        });
      });
    } catch (_) {}
  }

  return {
    auroraGroup,
    diamondGroup,
    portal3DGroup,
    syncResponsiveScale,
    setPortalAccent,
    updateIdle,
    updateCinema,
    dispose
  };
}
