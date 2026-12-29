/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/diamondPortal.js (Module 8A of 10 — 100% Complete Full)
 * Build   : BUILD 20:12 (?v=20261229-1110 — Permanent Zero-Recompile Sanctuary
 *           Lighting + Elevated Upper-Center Framing Above Liquid-Glass Cards)
 * Features: 1. Sculpted Brilliant-Cut Faceted Diamond Crystal Heart (IOR 2.417,
 *              clearcoat, transmission, prismatic TSL inner fire core & crisp
 *              specular crystal ridges)
 *           2. Living Cardiac Lub-Dub Pulse synchronized to keynoteAudio.js
 *              (1.12 Hz cycle) + Radiant Impact Shockwaves at p = 0.706
 *           3. 3 Concentric 3D TSL Fresnel Portal Rings dynamically tinting to
 *              the active Portal Accent (Website Cyan / AI Lab Teal / Program Gold)
 *           4. Sanctuary Aurora Ribbons & Static-Friendly Ambient Crystal Stardust
 *           5. Permanent Scene-Mounted heartLight (visible=true always -> ZERO
 *              mid-flight WebGPU lighting recompile stutter!)
 *           6. Responsive Framing for Desktop 16:9 & Portrait Mobile keeping
 *              the large 3D Diamond Heart majestically unobstructed above the
 *              bottom Refractive Liquid Glass Portal Rail & Card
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
const tslRevSmoothDia = (lo, hi, x) => float(1.0).sub(smoothstep(lo, hi, x));

// ============================================================================
// 1. MATH & DETERMINISTIC HASH HELPERS
// ============================================================================
function clamp01(v) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(v) ? v : 0.0));
}

function smoother01(v) {
  const c = clamp01(v);
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
}

function hashDia(a, b) {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

// ============================================================================
// 2. BRILLIANT-CUT FACETED 3D DIAMOND CRYSTAL HEART GEOMETRY BUILDER
//    Sculpts a crisp gem-cut heart with faceted crown rings, sharp girdle &
//    pointed diamond pavilion — non-indexed so every facet reflects like glass!
// ============================================================================
function createFacetedDiamondHeartGeometry(scale = 1.0) {
  const segU = 36; // Angular crystal facet divisions around heart contour
  const ringProfiles = [
    // { radialScale, zDepth } from Front Table -> Crown -> Girdle -> Pavilion -> Back Table
    { r: 0.00, z:  0.88 },
    { r: 0.42, z:  0.84 },
    { r: 0.78, z:  0.56 },
    { r: 1.00, z:  0.00 }, // Sharp Brilliant-Cut Girdle
    { r: 0.78, z: -0.56 },
    { r: 0.42, z: -0.84 },
    { r: 0.00, z: -0.88 }
  ];

  // Sample classic parametric heart contour normalized to ~[-1, 1]
  const contourX = new Float32Array(segU);
  const contourY = new Float32Array(segU);
  for (let i = 0; i < segU; i++) {
    const th = (i / segU) * Math.PI * 2.0;
    const st = Math.sin(th);
    const xRaw = 16.0 * st * st * st;
    const yRaw =
      13.0 * Math.cos(th) -
      5.0 * Math.cos(2.0 * th) -
      2.0 * Math.cos(3.0 * th) -
      Math.cos(4.0 * th);
    // Normalize and shift slightly upward so heart optical mass centers at (0,0,0)
    contourX[i] = (xRaw / 16.0) * 1.48 * scale;
    contourY[i] = ((yRaw + 2.4) / 16.0) * 1.52 * scale;
  }

  const positions = [];
  const uvs = [];
  const pushVert = (vx, vy, vz, u, v) => {
    positions.push(vx, vy, vz);
    uvs.push(u, v);
  };

  const ringCount = ringProfiles.length;
  for (let rIdx = 0; rIdx < ringCount - 1; rIdx++) {
    const pA = ringProfiles[rIdx];
    const pB = ringProfiles[rIdx + 1];
    const vA = rIdx / (ringCount - 1);
    const vB = (rIdx + 1) / (ringCount - 1);

    // Subtle azimuthal facet twist on crown/pavilion for authentic gem star-facets
    const twistA = rIdx === 1 || rIdx === 5 ? 0.5 : 0.0;
    const twistB = rIdx + 1 === 1 || rIdx + 1 === 5 ? 0.5 : 0.0;

    for (let i = 0; i < segU; i++) {
      const iNext = (i + 1) % segU;
      const u0 = i / segU;
      const u1 = (i + 1) / segU;

      const sampleRing = (prof, idxFloat) => {
        const idx0 = ((Math.floor(idxFloat) % segU) + segU) % segU;
        const idx1 = (idx0 + 1) % segU;
        const f = idxFloat - Math.floor(idxFloat);
        const cx = contourX[idx0] * (1.0 - f) + contourX[idx1] * f;
        const cy = contourY[idx0] * (1.0 - f) + contourY[idx1] * f;
        // Taper z-thickness gracefully toward the bottom tip so the heart point is razor-sharp!
        const tipPinch = clamp01((cy + 1.55 * scale) / (2.5 * scale));
        const depthMul = 0.34 + 0.66 * Math.pow(tipPinch, 0.58);
        return [cx * prof.r, cy * prof.r, prof.z * scale * depthMul];
      };

      const a0 = sampleRing(pA, i + twistA);
      const a1 = sampleRing(pA, iNext + twistA);
      const b0 = sampleRing(pB, i + twistB);
      const b1 = sampleRing(pB, iNext + twistB);

      if (pA.r === 0.0) {
        // Front center star-facet fan
        pushVert(a0[0], a0[1], a0[2], u0, vA);
        pushVert(b0[0], b0[1], b0[2], u0, vB);
        pushVert(b1[0], b1[1], b1[2], u1, vB);
      } else if (pB.r === 0.0) {
        // Back center pavilion fan
        pushVert(a0[0], a0[1], a0[2], u0, vA);
        pushVert(b0[0], b0[1], b0[2], u0, vB);
        pushVert(a1[0], a1[1], a1[2], u1, vA);
      } else {
        // Two crisp triangular gem facets per quad
        pushVert(a0[0], a0[1], a0[2], u0, vA);
        pushVert(b0[0], b0[1], b0[2], u0, vB);
        pushVert(b1[0], b1[1], b1[2], u1, vB);

        pushVert(a0[0], a0[1], a0[2], u0, vA);
        pushVert(b1[0], b1[1], b1[2], u1, vB);
        pushVert(a1[0], a1[1], a1[2], u1, vA);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 3. TSL PRISMATIC DIAMOND DISPERSION CORE & 3D FRESNEL PORTAL RING SHADERS
// ============================================================================
function createTslDiamondInnerFireMaterial({ uTime, uPulse, uAccentCol, uReveal }) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fres = pow(max(float(0.0001), float(1.0).sub(ndv)), float(2.35));

    // Prismatic chromatic dispersion across crystal facets
    const prismWave = sin(
      positionLocal.x.mul(7.5).add(positionLocal.y.mul(6.2)).add(uTime.mul(1.8))
    )
      .mul(0.5)
      .add(0.5);
    const prismCol = mix(
      vec3(0.28, 0.82, 1.45),
      mix(uAccentCol.mul(1.35), vec3(1.15, 0.96, 1.48), prismWave),
      fres
    );
    const coreGlow = mix(prismCol, vec3(1.45, 1.62, 1.85), pow(fres, float(2.2)));
    const finalCol = coreGlow.mul(float(0.75).add(uPulse.mul(0.95)));
    const finalOp = clamp(
      float(0.22).add(fres.mul(0.72)).mul(float(0.78).add(uPulse.mul(0.22))).mul(uReveal),
      0.0,
      0.92
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = finalCol;
    mat.opacityNode = finalOp;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }),
      isTsl: false
    };
  }
}

function createTslFresnelPortalRingMaterial({ uTime, uRingCol, uOpacity, seed = 0.0 }) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const softRim = pow(max(float(0.0001), ndv), float(1.45));

    const sweep = pow(
      max(float(0.0001), sin(pUv.x.mul(12.5663).sub(uTime.mul(1.15)).add(float(seed))).mul(0.5).add(0.5)),
      float(3.0)
    );
    const col = mix(uRingCol, vec3(0.96, 0.99, 1.0), sweep.mul(0.68)).mul(
      float(0.95).add(sweep.mul(0.85))
    );
    const op = clamp(softRim.mul(float(0.32).add(sweep.mul(0.58))).mul(uOpacity), 0.0, 0.88);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = col;
    mat.opacityNode = op;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }),
      isTsl: false
    };
  }
}

// ============================================================================
// 4. SANCTUARY AURORA CURTAINS & CRYSTAL STARDUST BUILDERS
// ============================================================================
function buildSanctuaryAuroraCurtains(uTime, uAuroraOp) {
  const grp = new THREE.Group();
  grp.visible = false;
  const specs = [
    { x: -24, y: 18, z: -222, ry:  0.32, w: 64, h: 24, cA: 0x0ea5e9, cB: 0x2dd4bf, seed: 1.1 },
    { x:  24, y: 19, z: -224, ry: -0.34, w: 64, h: 24, cA: 0x2dd4bf, cB: 0x38bdf8, seed: 3.7 }
  ];
  const entries = [];

  for (let i = 0; i < specs.length; i++) {
    const s = specs[i];
    let mat;
    let isTsl = false;
    try {
      const pUv = uv();
      const uSeed = uniform(s.seed);
      const uColA = uniform(new THREE.Color(s.cA));
      const uColB = uniform(new THREE.Color(s.cB));

      const waveX = sin(pUv.x.mul(5.2).add(uTime.mul(0.45)).add(uSeed)).mul(2.4);
      const waveZ = cos(pUv.x.mul(3.8).sub(uTime.mul(0.35)).add(uSeed)).mul(1.8);
      const streak = pow(
        max(float(0.0001), sin(pUv.x.mul(18.0).add(uTime.mul(0.65)).add(uSeed)).mul(0.5).add(0.5)),
        float(2.2)
      );
      const vFade = smoothstep(0.0, 0.25, pUv.y).mul(tslRevSmoothDia(0.55, 1.0, pUv.y));
      const hFade = smoothstep(0.0, 0.16, pUv.x).mul(tslRevSmoothDia(0.84, 1.0, pUv.x));

      mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      mat.positionNode = positionLocal.add(vec3(waveX, float(0.0), waveZ));
      mat.colorNode = mix(uColA, uColB, pUv.y).mul(1.15);
      mat.opacityNode = clamp(
        float(0.18).add(streak.mul(0.42)).mul(vFade).mul(hFade).mul(uAuroraOp),
        0.0,
        0.58
      );
      isTsl = true;
    } catch (_) {
      mat = new THREE.MeshBasicMaterial({
        color: s.cA,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
    }
    const geo = new THREE.PlaneGeometry(s.w, s.h, 20, 6);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(s.x, s.y, s.z);
    mesh.rotation.y = s.ry;
    mesh.frustumCulled = false;
    grp.add(mesh);
    entries.push({ geo, mat, isTsl });
  }

  return { group: grp, entries };
}

function buildCrystalStardust(glowTex, isMobile = false) {
  const count = isMobile ? 120 : 220;
  const geo = new THREE.PlaneGeometry(0.42, 0.42);
  const mat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  mesh.frustumCulled = false;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const ang = hashDia(i, 1.3) * Math.PI * 2.0;
    const rad = 3.2 + Math.pow(hashDia(i, 2.7), 0.72) * 18.5;
    const yOff = (hashDia(i, 4.9) - 0.5) * 14.5;
    const zOff = (hashDia(i, 6.1) - 0.5) * 14.0;
    dummy.position.set(Math.cos(ang) * rad, yOff, Math.sin(ang) * rad * 0.5 + zOff);
    dummy.scale.setScalar(0.35 + Math.pow(hashDia(i, 8.3), 1.6) * 1.9);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return { mesh, geo, mat };
}

// ============================================================================
// 5. MAIN DIAMOND HEART & 3D PORTAL SANCTUARY WORLD FACTORY
// ============================================================================
export function createDiamondAndPortalWorld({ scene, glowTex, state }) {
  void state;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let responsiveHeartScale = 1.0;

  // Shared Uniforms
  const uTime = uniform(0.0);
  const uPulse = uniform(0.0);
  const uReveal = uniform(0.0);
  const uAuroraOp = uniform(0.0);
  const uRingOp = uniform(0.0);

  const curAccentCol = new THREE.Color(0x38bdf8);
  const targetAccentCol = new THREE.Color(0x38bdf8);
  const curRingCol = new THREE.Color(0x2dd4bf);
  const targetRingCol = new THREE.Color(0x2dd4bf);
  const uAccentCol = uniform(curAccentCol);
  const uRingCol = uniform(curRingCol);

  // --------------------------------------------------------------------------
  // 5A. Brilliant-Cut Diamond Crystal Heart Assembly
  // --------------------------------------------------------------------------
  const diamondGroup = new THREE.Group();
  diamondGroup.position.copy(GRAZING_END);
  diamondGroup.visible = false;
  diamondGroup.scale.setScalar(0.0001);
  scene.add(diamondGroup);

  const heartSpinPivot = new THREE.Group();
  diamondGroup.add(heartSpinPivot);

  const heartGeo = createFacetedDiamondHeartGeometry(1.55);

  // Outer Physical Brilliant-Cut Diamond Crystal (IOR 2.417)
  const diamondPhysicalMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6f6ff,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.14,
    roughness: 0.04,
    metalness: 0.06,
    ior: 2.417,
    reflectivity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transmission: isMobile ? 0.55 : 0.88,
    thickness: 2.4,
    attenuationColor: new THREE.Color(0x38bdf8),
    attenuationDistance: 3.4,
    flatShading: true,
    envMapIntensity: 2.1,
    transparent: true,
    opacity: 0.96
  });
  const diamondShellMesh = new THREE.Mesh(heartGeo, diamondPhysicalMat);
  diamondShellMesh.renderOrder = 6;
  heartSpinPivot.add(diamondShellMesh);

  // Inner Prismatic Dispersion Fire Core (TSL Fresnel + Cardiac Pulse)
  const innerCoreBundle = createTslDiamondInnerFireMaterial({
    uTime,
    uPulse,
    uAccentCol,
    uReveal
  });
  const innerCoreMesh = new THREE.Mesh(heartGeo, innerCoreBundle.mat);
  innerCoreMesh.scale.setScalar(0.84);
  innerCoreMesh.renderOrder = 5;
  heartSpinPivot.add(innerCoreMesh);

  // Razor-Crisp Facet Ridge Specular Wireframe
  const edgeGeo = new THREE.EdgesGeometry(heartGeo, 14);
  const edgeMat = new THREE.LineBasicMaterial({
    color: 0xe0f6ff,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const facetWireMesh = new THREE.LineSegments(edgeGeo, edgeMat);
  facetWireMesh.scale.setScalar(1.003);
  facetWireMesh.renderOrder = 7;
  heartSpinPivot.add(facetWireMesh);

  // Soft Inner Heartbeat Aura Sprite
  const heartHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const heartHalo = new THREE.Sprite(heartHaloMat);
  heartHalo.scale.set(8.6, 8.6, 1.0);
  heartHalo.renderOrder = 4;
  diamondGroup.add(heartHalo);

  // Ambient Drifting Crystal Stardust around Heart Sanctuary
  const diamondDust = buildCrystalStardust(glowTex, isMobile);
  diamondGroup.add(diamondDust.mesh);

  // Permanent Scene-Mounted Sanctuary PointLight (visible=true always -> ZERO lighting recompile!)
  const heartLight = new THREE.PointLight(0x7dd3fc, 0.0, 48.0, 1.5);
  heartLight.position.set(GRAZING_END.x, GRAZING_END.y + 0.4, GRAZING_END.z + 2.2);
  heartLight.visible = true;
  scene.add(heartLight);

  // --------------------------------------------------------------------------
  // 5B. Diamond Heart Impact Shockwave Rings (Fires at p = 0.706)
  // --------------------------------------------------------------------------
  const impactGroup = new THREE.Group();
  impactGroup.position.copy(GRAZING_END);
  impactGroup.visible = false;
  scene.add(impactGroup);

  const impactRings = [];
  for (let i = 0; i < 3; i++) {
    const rGeo = new THREE.TorusGeometry(2.2 + i * 1.1, 0.09 - i * 0.02, 10, 64);
    const rMat = new THREE.MeshBasicMaterial({
      color: i === 0 ? 0xffffff : i === 1 ? 0x7dd3fc : 0x2dd4bf,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const m = new THREE.Mesh(rGeo, rMat);
    m.renderOrder = 7;
    impactGroup.add(m);
    impactRings.push({ mesh: m, geo: rGeo, mat: rMat, idx: i });
  }

  const impactBurstMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xeef8ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const impactBurst = new THREE.Sprite(impactBurstMat);
  impactBurst.scale.set(16.0, 16.0, 1.0);
  impactBurst.renderOrder = 8;
  impactGroup.add(impactBurst);

  // --------------------------------------------------------------------------
  // 5C. 3D Fresnel Concentric Spatial Portal Rings (Framing Diamond Heart)
  // --------------------------------------------------------------------------
  const portal3DGroup = new THREE.Group();
  portal3DGroup.position.copy(GRAZING_END);
  portal3DGroup.visible = false;
  scene.add(portal3DGroup);

  const ringSpecs = [
    { rad: 5.4, tube: 0.042, rx: 0.14, ry: 0.00, spd:  0.14, seed: 0.0 },
    { rad: 7.4, tube: 0.036, rx: -0.22, ry: 0.18, spd: -0.10, seed: 2.1 },
    { rad: 9.8, tube: 0.028, rx: 1.24, ry: -0.12, spd:  0.08, seed: 4.4 }
  ];
  const portalRings = [];
  for (let i = 0; i < ringSpecs.length; i++) {
    const rs = ringSpecs[i];
    const geo = new THREE.TorusGeometry(rs.rad, rs.tube, 12, 96);
    const bundle = createTslFresnelPortalRingMaterial({
      uTime,
      uRingCol: i === 1 ? uRingCol : uAccentCol,
      uOpacity: uRingOp,
      seed: rs.seed
    });
    const mesh = new THREE.Mesh(geo, bundle.mat);
    mesh.rotation.set(rs.rx, rs.ry, 0.0);
    mesh.renderOrder = 4;
    portal3DGroup.add(mesh);
    portalRings.push({ mesh, geo, bundle, spec: rs });
  }

  // --------------------------------------------------------------------------
  // 5D. Sanctuary Aurora Backdrop Curtains
  // --------------------------------------------------------------------------
  const auroraSys = buildSanctuaryAuroraCurtains(uTime, uAuroraOp);
  scene.add(auroraSys.group);

  // --------------------------------------------------------------------------
  // 5E. PUBLIC LIFECYCLE & INTERACTION CONTROLLERS (100% COMPATIBLE WITH main.js)
  // --------------------------------------------------------------------------
  function setPortalAccent(portalItem) {
    if (!portalItem) return;
    if (typeof portalItem.accentHex === 'number') {
      targetAccentCol.setHex(portalItem.accentHex);
    } else if (typeof portalItem.accentColor === 'string') {
      targetAccentCol.set(portalItem.accentColor);
    }
    if (typeof portalItem.ringHex === 'number') {
      targetRingCol.setHex(portalItem.ringHex);
    } else {
      targetRingCol.copy(targetAccentCol).offsetHSL(0.06, 0.0, 0.05);
    }
  }

  function syncResponsiveScale(aspect) {
    const a = Number(aspect) || 1.6;
    responsiveHeartScale = a < 0.95 ? Math.max(0.72, Math.min(0.96, a * 1.15)) : 1.0;
  }

  function updateIdle() {
    diamondGroup.visible = false;
    diamondGroup.scale.setScalar(0.0001);
    portal3DGroup.visible = false;
    impactGroup.visible = false;
    auroraSys.group.visible = false;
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
    void darkFactor;
    const pC = clamp01(p);
    const heartRevealSmooth = smoother01((pC - 0.625) / 0.075);

    if (heartRevealSmooth <= 0.005) {
      updateIdle();
      return;
    }

    syncResponsiveScale(aspect);

    // Smoothly interpolate active portal accent colors
    curAccentCol.lerp(targetAccentCol, 0.08);
    curRingCol.lerp(targetRingCol, 0.08);
    uAccentCol.value.copy(curAccentCol);
    uRingCol.value.copy(curRingCol);
    diamondPhysicalMat.attenuationColor.copy(curAccentCol);
    diamondPhysicalMat.emissive.copy(curAccentCol);
    heartHaloMat.color.copy(curAccentCol);
    heartLight.color.copy(curAccentCol);

    // Living Cardiac Lub-Dub Heartbeat Pulse (1.12 Hz synchronized with keynoteAudio.js!)
    const beatPhase = (t * 1.12) % 1.0;
    const lub = Math.exp(-Math.pow((beatPhase - 0.14) / 0.048, 2.0));
    const dub = Math.exp(-Math.pow((beatPhase - 0.30) / 0.056, 2.0)) * 0.72;
    const cardiacPulse = clamp01(lub + dub);

    const ignitionEase = smoother01((pC - 0.700) / 0.060);
    const carryEase = smoother01((pC - 0.805) / 0.175);
    const pulse = clamp01(cardiacPulse * 0.52 + impactPulse * 0.95);

    uTime.value = t;
    uPulse.value = pulse;
    uReveal.value = heartRevealSmooth;

    // Position Diamond Heart gracefully in the upper-center sanctuary during Portals
    // (cam at y=11.4, look at y=11.2, z=-182 -> heart at y=13.55, z=-202 sits 100% above bottom Liquid Glass UI!)
    const isPortrait = aspect < 0.95;
    const portalTargetY = isPortrait ? 13.85 : 13.55;
    const heartY =
      14.2 * (1.0 - carryEase) +
      portalTargetY * carryEase +
      Math.sin(t * 1.1) * 0.16;

    diamondGroup.visible = true;
    diamondGroup.position.set(
      smoothMouseX * 0.36 * carryEase,
      heartY,
      safeDiamondZ
    );

    // Large, grand, sculptural Diamond Heart scale (preserves hero presence on Portals!)
    const baseHeartSc =
      (0.86 + ignitionEase * 0.24 - carryEase * 0.04) *
      responsiveHeartScale *
      (1.0 + cardiacPulse * 0.032 + impactPulse * 0.10);
    diamondGroup.scale.setScalar(Math.max(0.0001, baseHeartSc * heartRevealSmooth));

    // Majestic slow crystal rotation + subtle interactive pointer tilt
    heartSpinPivot.rotation.y = t * 0.34 + smoothMouseX * 0.32;
    heartSpinPivot.rotation.x = Math.sin(t * 0.55) * 0.08 + smoothMouseY * 0.16;
    heartSpinPivot.rotation.z = Math.cos(t * 0.42) * 0.04;

    diamondPhysicalMat.emissiveIntensity = 0.12 + pulse * 0.34 + ignitionEase * 0.08;
    edgeMat.opacity = (0.28 + pulse * 0.26) * heartRevealSmooth;
    if (!innerCoreBundle.isTsl) {
      innerCoreBundle.mat.opacity = (0.36 + pulse * 0.32) * heartRevealSmooth;
      innerCoreBundle.mat.color.copy(curAccentCol);
    }

    const haloSc = 7.4 + pulse * 2.8 + ignitionEase * 1.4;
    heartHalo.scale.set(haloSc, haloSc, 1.0);
    heartHaloMat.opacity = (0.22 + pulse * 0.34) * heartRevealSmooth;

    diamondDust.mat.opacity = 0.48 * heartRevealSmooth * (1.0 - carryEase * 0.22);
    diamondDust.mesh.rotation.y = -t * 0.035;

    heartLight.position.set(
      diamondGroup.position.x,
      diamondGroup.position.y + 0.4,
      diamondGroup.position.z + 2.2
    );
    heartLight.intensity = (1.8 + ignitionEase * 1.2 + pulse * 2.4) * heartRevealSmooth;

    // Impact Shockwaves right at p = 0.706
    const showShock = impactShock > 0.001 && impactShock < 0.995;
    impactGroup.visible = showShock;
    if (showShock) {
      impactGroup.position.copy(diamondGroup.position);
      for (let i = 0; i < impactRings.length; i++) {
        const ir = impactRings[i];
        const s = clamp01((impactShock - i * 0.07) / (1.0 - i * 0.07));
        const ease = 1.0 - Math.pow(1.0 - s, 2.2);
        ir.mesh.scale.setScalar(0.45 + ease * (3.6 + i * 1.4));
        ir.mat.opacity = Math.sin(s * Math.PI) * (0.85 - i * 0.20) * (1.0 - s * 0.4);
      }
      impactBurstMat.opacity = Math.pow(1.0 - impactShock, 1.8) * 0.82;
      const bSc = 12.0 + impactShock * 14.0;
      impactBurst.scale.set(bSc, bSc, 1.0);
    }

    // 3D Fresnel Spatial Portal Rings framing the large Diamond Heart
    const ringsVis = smoother01((pC - 0.72) / 0.14);
    portal3DGroup.visible = ringsVis > 0.01;
    if (portal3DGroup.visible) {
      portal3DGroup.position.copy(diamondGroup.position);
      portal3DGroup.scale.setScalar(responsiveHeartScale * (0.88 + ringsVis * 0.12));
      uRingOp.value = ringsVis * 0.78;
      for (let i = 0; i < portalRings.length; i++) {
        const pr = portalRings[i];
        pr.mesh.rotation.z = t * pr.spec.spd;
        pr.mesh.rotation.y = pr.spec.ry + smoothMouseX * (0.08 + i * 0.04);
        if (!pr.bundle.isTsl) {
          pr.bundle.mat.opacity = ringsVis * 0.34;
          pr.bundle.mat.color.copy(i === 1 ? curRingCol : curAccentCol);
        }
      }
    }

    // Sanctuary Aurora Backdrop Curtains
    const aurVis = clamp01(Math.max(auroraIn * 0.65, auroraEnv * 0.85)) * heartRevealSmooth;
    auroraSys.group.visible = aurVis > 0.01;
    uAuroraOp.value = aurVis * 0.56;
    for (let i = 0; i < auroraSys.entries.length; i++) {
      if (!auroraSys.entries[i].isTsl) {
        auroraSys.entries[i].mat.opacity = aurVis * 0.20;
      }
    }
  }

  function dispose() {
    try {
      scene.remove(heartLight);
      heartGeo.dispose();
      diamondPhysicalMat.dispose();
      innerCoreBundle.mat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      heartHaloMat.dispose();
      diamondDust.geo.dispose();
      diamondDust.mat.dispose();
      impactRings.forEach((ir) => {
        ir.geo.dispose();
        ir.mat.dispose();
      });
      impactBurstMat.dispose();
      portalRings.forEach((pr) => {
        pr.geo.dispose();
        pr.bundle.mat.dispose();
      });
      auroraSys.entries.forEach((ae) => {
        ae.geo.dispose();
        ae.mat.dispose();
      });
    } catch (_) {}
  }

  return {
    diamondGroup,
    portal3DGroup,
    setPortalAccent,
    syncResponsiveScale,
    updateIdle,
    updateCinema,
    dispose
  };
}
