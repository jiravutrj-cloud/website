/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/diamondPortal.js (Module 8 of 10 — Aurora, Diamond Heart & Portals)
 * Build   : BUILD 09:55 (100% Complete Audit Fix Edition)
 * Purpose : Builds the Stratosphere Polar Aurora corridor (restrained cosmic
 *           indigo-teal TSL ribbons, 3D-canted slim orbital rings — zero flat
 *           bullseye target!), the Brilliant-Cut Diamond Crystal Heart (TSL
 *           optical dispersion n=2.417, continuous sparkling rotation, sleek
 *           non-intrusive ECG rings, and 3-layer Valkyrie Core Collision
 *           shockwave + crystal sparks), and the Scene 05 Spatial Portal
 *           chamber with WebGPU-safe Soft Circular Bokeh Stardust (replaces
 *           hard Octahedron squares!) and balanced Apple VisionOS ring framing.
 *           100% WebGPU-safe: all groups & shockwaves stay permanently mounted
 *           via scale(0.0001) with zero mid-flight .visible render-list churn.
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
  length,
  normalize,
  reflect,
  refract,
  smoothstep,
  clamp,
  sin,
  cos,
  abs,
  pow,
  exp,
  max,
  min
} from 'three/tsl';
import { IMAX_QUOTES, PORTALS, QUALITY_PROFILES } from '../config.js';
import { createImaxQuotePlane } from './everestWorld.js';

// ============================================================================
// 1. PROCEDURAL TEXTURES (STARBURST & SOFT CIRCULAR BOKEH) & DIAMOND GEOMETRY
// ============================================================================
function createStarburstTex() {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d');

  const g = ctx.createRadialGradient(64, 64, 1, 64, 64, 54);
  g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.2, 'rgba(186, 230, 253, 0.78)');
  g.addColorStop(0.6, 'rgba(56, 189, 248, 0.16)');
  g.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(4, 64);
  ctx.lineTo(124, 64);
  ctx.stroke();

  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(64, 14);
  ctx.lineTo(64, 114);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a silky, optical-lens circular Soft Bokeh glow texture so cosmic
 * stardust and diamond sparkles look like fine crystal mist instead of hard
 * geometric squares or octahedrons (100% WebGPU & WebGL2 compatible!).
 */
function createSoftBokehTex() {
  const cv = document.createElement('canvas');
  cv.width = 96;
  cv.height = 96;
  const ctx = cv.getContext('2d');

  const g = ctx.createRadialGradient(48, 48, 1, 48, 48, 46);
  g.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.22, 'rgba(232, 246, 255, 0.86)');
  g.addColorStop(0.50, 'rgba(147, 213, 252, 0.30)');
  g.addColorStop(0.78, 'rgba(56, 189, 248, 0.06)');
  g.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 96, 96);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createBrilliantDiamondHeartGeo() {
  const outline = [];
  const segs = 32;
  for (let i = 0; i < segs; i++) {
    const th = (i / segs) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(th), 3);
    const hy =
      13 * Math.cos(th) -
      5 * Math.cos(2 * th) -
      2 * Math.cos(3 * th) -
      Math.cos(4 * th);
    outline.push(new THREE.Vector2(hx * 0.215, (hy + 1.8) * 0.215));
  }

  const rings = [
    { s: 0.44, z:  1.15 },
    { s: 0.80, z:  0.84 },
    { s: 1.00, z:  0.18 },
    { s: 1.00, z: -0.18 },
    { s: 0.72, z: -0.92 },
    { s: 0.34, z: -1.62 }
  ];

  const verts = [];
  const pushTri = (a, b, c) => {
    verts.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };
  const ringPt = (rIdx, iIdx) => {
    const o = outline[(iIdx + segs) % segs];
    const r = rings[rIdx];
    return new THREE.Vector3(o.x * r.s, o.y * r.s, r.z);
  };

  const frontCenter = new THREE.Vector3(0, 0.22, 1.24);
  const backCulet = new THREE.Vector3(0, -0.35, -2.05);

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

// ============================================================================
// 2. WEBGPU-SAFE SINGLE-DRAW-CALL INSTANCED SOFT BOKEH STARFIELD HELPER
//    (Replaces blocky Octahedron squares with silky circular optical Bokeh!)
// ============================================================================
function createInstancedBokehField({
  count,
  size,
  colorHex,
  baseOpacity,
  bokehTex,
  fillPositionsFn
}) {
  const geo = new THREE.PlaneGeometry(size, size);
  const mat = new THREE.MeshBasicMaterial({
    map: bokehTex,
    color: colorHex,
    transparent: true,
    opacity: baseOpacity,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const info = fillPositionsFn(i);
    dummy.position.set(info.x, info.y, info.z);
    // Keep quads facing along the +Z camera axis with gentle Z-spin only (always round!)
    dummy.rotation.set(0, 0, Math.random() * Math.PI * 2.0);
    dummy.scale.setScalar(info.scale || 1.0);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;

  return { mesh, mat };
}

// ============================================================================
// 3. TSL SHADERS: STRATOSPHERE AURORA RIBBON & DIAMOND DISPERSION (n = 2.417)
//    Wrapped in try/catch with graceful PBR fallback for cross-device safety.
// ============================================================================
function createTslAuroraRibbonMaterial({ uTime, uOpacity, seedVal, colAHex, colBHex }) {
  try {
    const uSeed = uniform(seedVal);
    const uColA = uniform(new THREE.Color(colAHex));
    const uColB = uniform(new THREE.Color(colBHex));

    const pUv = uv();

    const waveX = sin(pUv.x.mul(6.28318).add(uTime.mul(0.50)).add(uSeed)).mul(3.4);
    const waveY = cos(pUv.x.mul(4.20).sub(uTime.mul(0.38)).add(uSeed.mul(1.7))).mul(1.9);
    const displacedPos = positionLocal.add(vec3(waveX, waveY, float(0.0)));

    const r1Base = max(
      float(0.0001),
      sin(pUv.x.mul(24.0).add(uTime.mul(0.85)).add(uSeed.mul(4.0))).mul(0.5).add(0.5)
    );
    const rays1 = pow(r1Base, float(3.2));

    const r2Base = max(
      float(0.0001),
      sin(pUv.x.mul(42.0).sub(uTime.mul(0.60)).add(uSeed)).mul(0.5).add(0.5)
    );
    const rays2 = pow(r2Base, float(4.2));

    const vertFade = smoothstep(0.0, 0.30, pUv.y).mul(float(1.0).sub(smoothstep(0.50, 1.0, pUv.y)));
    const edgeFade = smoothstep(0.0, 0.18, pUv.x).mul(float(1.0).sub(smoothstep(0.82, 1.0, pUv.x)));

    // Restrained high-contrast cosmic aurora curtains (never washes out the frame!)
    const col = mix(uColA, uColB, clamp(pUv.y.mul(1.12).add(rays2.mul(0.35)), 0.0, 1.0)).mul(1.04);
    const alpha = min(
      float(0.62),
      float(0.24).add(rays1.mul(0.42)).add(rays2.mul(0.22)).mul(vertFade).mul(edgeFade).mul(uOpacity)
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    mat.positionNode = displacedPos;
    mat.colorNode = col;
    mat.opacityNode = alpha;
    return mat;
  } catch (err) {
    console.warn('[diamondPortal] Aurora TSL fallback activated:', err);
    return new THREE.MeshBasicMaterial({
      color: colAHex,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
  }
}

function createTslDiamondMaterial({ uTime, uPulse, uReveal, isBackFace }) {
  try {
    const faceSign = float(isBackFace ? -1.0 : 1.0);
    const N = normalize(normalWorld).mul(faceSign);
    const V = normalize(cameraPosition.sub(positionWorld));

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fresBase = max(float(0.0001), float(1.0).sub(ndv));
    const fresnel = pow(fresBase, float(2.75));

    const reflDir = normalize(reflect(V.negate(), N));

    const envSample = (dir) => {
      const y = clamp(dir.y.mul(0.5).add(0.5), 0.0, 1.0);
      let base = mix(vec3(0.05, 0.14, 0.28), vec3(0.86, 0.96, 1.0), smoothstep(0.22, 0.92, y));

      const k1 = max(float(0.0001), dot(dir, normalize(vec3(0.62, 0.72, 0.34))));
      base = base.add(vec3(1.0, 0.98, 0.94).mul(pow(k1, float(22.0))).mul(2.1));

      const k2 = max(float(0.0001), dot(dir, normalize(vec3(-0.74, 0.38, 0.55))));
      base = base.add(vec3(0.45, 0.88, 1.0).mul(pow(k2, float(28.0))).mul(1.8));

      const k3 = max(float(0.0001), dot(dir, normalize(vec3(0.15, -0.58, 0.80))));
      base = base.add(vec3(0.95, 0.72, 1.0).mul(pow(k3, float(18.0))).mul(1.3));
      return base;
    };

    const dirR = normalize(refract(V.negate(), N, float(1.0 / 2.38)).add(reflDir.mul(0.10)));
    const dirG = normalize(refract(V.negate(), N, float(1.0 / 2.42)).add(reflDir.mul(0.10)));
    const dirB = normalize(refract(V.negate(), N, float(1.0 / 2.47)).add(reflDir.mul(0.10)));

    const dispCol = vec3(envSample(dirR).x, envSample(dirG).y, envSample(dirB).z);

    const facetAxis = normalize(vec3(sin(uTime.mul(0.75)), float(0.7), cos(uTime.mul(0.75))));
    const facetAngle = dot(N, facetAxis);
    const phaseVec = vec3(0.0, 0.33, 0.67);
    const rainbow = cos(facetAngle.mul(1.42).add(phaseVec).mul(6.28318)).mul(0.5).add(0.5);

    const spDot = max(float(0.0001), dot(reflDir, normalize(vec3(-0.35, 0.68, 0.64))));
    const sparkle = pow(spDot, float(40.0));

    let col = mix(
      dispCol.mul(0.86),
      envSample(reflDir).mul(1.26),
      clamp(fresnel.mul(0.85).add(0.12), 0.0, 1.0)
    );
    col = col.add(rainbow.mul(float(0.18).add(fresnel.mul(0.44)).add(sparkle.mul(0.88))));
    col = col.add(vec3(1.0).mul(sparkle.mul(2.2)));

    const coreGlow = exp(length(positionLocal).mul(-0.55)).mul(float(0.22).add(uPulse.mul(0.62)));
    col = col.add(vec3(0.35, 0.85, 1.0).mul(coreGlow));

    const baseAlpha = isBackFace
      ? clamp(float(0.18).add(fresnel.mul(0.46)), 0.14, 0.66)
      : clamp(float(0.26).add(fresnel.mul(0.70)).add(sparkle.mul(0.45)), 0.22, 0.94);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: isBackFace ? THREE.BackSide : THREE.FrontSide,
      blending: isBackFace ? THREE.AdditiveBlending : THREE.NormalBlending
    });
    mat.colorNode = col;
    mat.opacityNode = baseAlpha.mul(uReveal);

    return mat;
  } catch (err) {
    console.warn('[diamondPortal] Diamond TSL fallback activated:', err);
    return new THREE.MeshPhysicalMaterial({
      color: 0xd8f3ff,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.45,
      roughness: 0.06,
      metalness: 0.12,
      transparent: true,
      opacity: isBackFace ? 0.32 : 0.72,
      side: isBackFace ? THREE.BackSide : THREE.FrontSide,
      depthWrite: false
    });
  }
}

// ============================================================================
// 4. AURORA BRIDGE + DIAMOND HEART COLLISION + SPATIAL PORTAL WORLD FACTORY
// ============================================================================

export function createDiamondAndPortalWorld({ scene, glowTex, state }) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  const profile = state.ultra ? QUALITY_PROFILES.ultra : QUALITY_PROFILES.high;
  const starTex = createStarburstTex();
  const bokehTex = createSoftBokehTex();

  const uTime = uniform(0.0);
  const uAuroraOpacity = uniform(0.0);
  const uHeartPulse = uniform(0.0);
  const uHeartReveal = uniform(0.0);

  // ==========================================================================
  // PART A: STRATOSPHERE POLAR AURORA CORRIDOR (PERMANENTLY MOUNTED)
  // ==========================================================================
  const bridgeGroup = new THREE.Group();
  bridgeGroup.renderOrder = 3;
  bridgeGroup.visible = true;
  bridgeGroup.scale.setScalar(0.0001);
  scene.add(bridgeGroup);

  // Deeper cosmic teal-cobalt-indigo curtains (eliminates washed-out neon green!)
  const ribbonSpecs = [
    { x: -20, y: 25, z: -116, ry:  0.46, w: 64, h: 22, cA: 0x0ea5e9, cB: 0x38bdf8, seed: 1.1 },
    { x:  20, y: 26, z: -118, ry: -0.48, w: 66, h: 23, cA: 0x2563eb, cB: 0x6366f1, seed: 2.7 },
    { x:   0, y: 34, z: -128, ry:  0.04, w: 70, h: 20, cA: 0x14b8a6, cB: 0x38bdf8, seed: 4.3 }
  ];
  for (let i = 0; i < ribbonSpecs.length; i++) {
    const rs = ribbonSpecs[i];
    const rMat = createTslAuroraRibbonMaterial({
      uTime,
      uOpacity: uAuroraOpacity,
      seedVal: rs.seed,
      colAHex: rs.cA,
      colBHex: rs.cB
    });
    const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(rs.w, rs.h, 32, 8), rMat);
    rMesh.position.set(rs.x, rs.y, rs.z);
    rMesh.rotation.y = rs.ry;
    rMesh.frustumCulled = false;
    rMesh.renderOrder = 3;
    bridgeGroup.add(rMesh);
  }

  // 3D-Canted Sculptural Orbital Guide Rings (angled gracefully in X/Y — ZERO flat 2D bullseye!)
  const bridgeRings = [];
  const ringCants = [
    { rx:  0.34, ry: -0.28, r: 15.8 },
    { rx: -0.28, ry:  0.32, r: 14.2 },
    { rx:  0.38, ry:  0.22, r: 12.6 },
    { rx: -0.32, ry: -0.26, r: 11.2 },
    { rx:  0.26, ry:  0.30, r:  9.8 }
  ];
  for (let g = 0; g < ringCants.length; g++) {
    const rc = ringCants[g];
    const gMat = new THREE.MeshBasicMaterial({
      color: g % 2 === 0 ? 0x38bdf8 : 0x5eead4,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const gMesh = new THREE.Mesh(new THREE.TorusGeometry(rc.r, 0.024, 12, 84), gMat);
    gMesh.position.set(0, 22.8 - g * 2.15, -102.0 - g * 9.5);
    gMesh.rotation.set(rc.rx, rc.ry, g * 0.6);
    gMesh.renderOrder = 3;
    bridgeGroup.add(gMesh);
    bridgeRings.push({ mesh: gMesh, mat: gMat, idx: g, baseRx: rc.rx, baseRy: rc.ry });
  }

  const bridgeStars = createInstancedBokehField({
    count: Math.min(isMobile ? 220 : 420, (profile && profile.bridgeStarCount) || 380),
    size: 0.42,
    colorHex: 0xe0f2fe,
    baseOpacity: 0.0,
    bokehTex,
    fillPositionsFn: () => ({
      x: (Math.random() - 0.5) * 145,
      y: 2 + Math.random() * 68,
      z: -76 - Math.random() * 145,
      scale: 0.35 + Math.random() * 0.85
    })
  });
  bridgeStars.mesh.renderOrder = 3;
  bridgeGroup.add(bridgeStars.mesh);

  const bridgeStream = createInstancedBokehField({
    count: isMobile ? 160 : 280,
    size: 0.36,
    colorHex: 0x7dd3fc,
    baseOpacity: 0.0,
    bokehTex,
    fillPositionsFn: () => {
      const ang = Math.random() * Math.PI * 2;
      const rad = 7.2 + Math.random() * 17.5;
      return {
        x: Math.cos(ang) * rad,
        y: 15 + Math.sin(ang) * rad * 0.65,
        z: -92 - Math.random() * 62,
        scale: 0.35 + Math.random() * 0.80
      };
    }
  });
  bridgeStream.mesh.renderOrder = 3;
  bridgeGroup.add(bridgeStream.mesh);

  // Subtle crystalline attraction core beacon (clean pinpoint glow, never washes out hull!)
  const bridgeBeaconMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const bridgeBeacon = new THREE.Sprite(bridgeBeaconMat);
  bridgeBeacon.position.set(0, 14.2, -148.0);
  bridgeBeacon.scale.set(0.001, 0.001, 1);
  bridgeBeacon.renderOrder = 3;
  bridgeGroup.add(bridgeBeacon);

  const bridgeQuoteSpec = (IMAX_QUOTES && IMAX_QUOTES.bridge) || {
    main: 'THE GIFT OF LIFE',
    sub: 'ORGAN CLOUD 2.0 • RAJAVITHI COE'
  };
  const bridgeTextMesh = createImaxQuotePlane({
    ...bridgeQuoteSpec,
    width: 21,
    height: 6.6,
    position: [0.0, 26.8, -112.0]
  });
  bridgeTextMesh.visible = true;
  bridgeTextMesh.scale.setScalar(0.0001);
  bridgeGroup.add(bridgeTextMesh);

  // ==========================================================================
  // PART B: BRILLIANT-CUT DIAMOND CRYSTAL HEART (n = 2.417)
  // ==========================================================================
  const diamondGroup = new THREE.Group();
  diamondGroup.position.set(0.0, 14.2, -148.0);
  diamondGroup.renderOrder = 4;
  diamondGroup.visible = true;
  diamondGroup.scale.setScalar(0.0001);
  scene.add(diamondGroup);

  const heartGeo = createBrilliantDiamondHeartGeo();

  const diamondInnerMesh = new THREE.Mesh(
    heartGeo,
    createTslDiamondMaterial({
      uTime,
      uPulse: uHeartPulse,
      uReveal: uHeartReveal,
      isBackFace: true
    })
  );
  diamondInnerMesh.scale.setScalar(0.96);
  diamondGroup.add(diamondInnerMesh);

  const diamondOuterMesh = new THREE.Mesh(
    heartGeo,
    createTslDiamondMaterial({
      uTime,
      uPulse: uHeartPulse,
      uReveal: uHeartReveal,
      isBackFace: false
    })
  );
  diamondGroup.add(diamondOuterMesh);

  const diamondEdgesMat = new THREE.LineBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const diamondEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(heartGeo, 14),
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
  diamondCoreMesh.scale.setScalar(0.46);
  diamondGroup.add(diamondCoreMesh);

  const glintCoords = [
    [-1.7,  1.6, 0.95], [ 1.7,  1.6, 0.95],
    [-2.7,  0.4, 0.35], [ 2.7,  0.4, 0.35],
    [-1.3, -1.3, 0.65], [ 1.3, -1.3, 0.65],
    [ 0.0,  0.9, 1.25], [ 0.0, -2.5, 0.22]
  ];
  const diamondGlints = [];
  for (let g = 0; g < glintCoords.length; g++) {
    const spMat = new THREE.SpriteMaterial({
      map: starTex,
      color: g % 2 === 0 ? 0xffffff : 0xbae6fd,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(spMat);
    sp.position.set(glintCoords[g][0], glintCoords[g][1], glintCoords[g][2]);
    sp.scale.setScalar(1.25);
    diamondGroup.add(sp);
    diamondGlints.push({ sprite: sp, mat: spMat, phase: g * 0.92 });
  }

  // Sleek, refined ECG Orbital Pulse Rings (thinner tube so "THE GIFT OF LIFE" reads effortlessly!)
  const ecgRings = [];
  for (let r = 0; r < 3; r++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: r === 1 ? 0x2dd4bf : 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const rMesh = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.020, 10, 84), rMat);
    rMesh.rotation.x = Math.PI * 0.44;
    diamondGroup.add(rMesh);
    ecgRings.push({ mesh: rMesh, mat: rMat, offset: r / 3 });
  }

  // Fine Optical Soft-Bokeh Crystal Dust surrounding the Diamond Heart
  const diamondDust = createInstancedBokehField({
    count: Math.min(isMobile ? 140 : 260, (profile && profile.diamondDustCount) || 240),
    size: 0.26,
    colorHex: 0xbae6fd,
    baseOpacity: 0.0,
    bokehTex,
    fillPositionsFn: () => {
      const rad = 5.8 + Math.random() * 14.5;
      const a1 = Math.random() * Math.PI * 2;
      const a2 = (Math.random() - 0.5) * Math.PI;
      return {
        x: Math.cos(a1) * Math.cos(a2) * rad,
        y: Math.sin(a2) * rad * 0.72,
        z: Math.sin(a1) * Math.cos(a2) * rad,
        scale: 0.35 + Math.random() * 0.78
      };
    }
  });
  diamondGroup.add(diamondDust.mesh);

  const heartLight = new THREE.PointLight(0x7dd3fc, 0.0, 44);
  diamondGroup.add(heartLight);

  // --------------------------------------------------------------------------
  // 3-Layer Close-Up Collision Shockwave + Radial Soft-Bokeh Spark Burst
  // Permanently mounted (scale 0.0001 when idle) — ZERO WebGPU hitch on impact!
  // --------------------------------------------------------------------------
  const impactRingMat1 = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const heartImpactRing = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.085, 12, 84), impactRingMat1);
  heartImpactRing.visible = true;
  heartImpactRing.frustumCulled = false;
  heartImpactRing.scale.setScalar(0.0001);
  diamondGroup.add(heartImpactRing);

  const impactRingMat2 = new THREE.MeshBasicMaterial({
    color: 0x5eead4,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const heartImpactRing2 = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.055, 12, 84), impactRingMat2);
  heartImpactRing2.rotation.x = Math.PI * 0.38;
  heartImpactRing2.visible = true;
  heartImpactRing2.frustumCulled = false;
  heartImpactRing2.scale.setScalar(0.0001);
  diamondGroup.add(heartImpactRing2);

  const impactCoreFlashMat = new THREE.SpriteMaterial({
    map: starTex,
    color: 0xe0f7ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const impactCoreFlash = new THREE.Sprite(impactCoreFlashMat);
  impactCoreFlash.position.set(0, 0.15, 1.35);
  impactCoreFlash.scale.setScalar(0.0001);
  impactCoreFlash.renderOrder = 5;
  diamondGroup.add(impactCoreFlash);

  const sparkCount = state.ultra ? 72 : 40;
  const sparkGeo = new THREE.PlaneGeometry(0.32, 0.32);
  const sparkMat = new THREE.MeshBasicMaterial({
    map: bokehTex,
    color: 0xbaf2ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const impactSparksMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, sparkCount);
  impactSparksMesh.frustumCulled = false;
  impactSparksMesh.scale.setScalar(0.0001);
  impactSparksMesh.renderOrder = 5;
  diamondGroup.add(impactSparksMesh);

  const sparkDirs = [];
  for (let i = 0; i < sparkCount; i++) {
    const theta = (i / sparkCount) * Math.PI * 2.0 + (i % 5) * 0.37;
    const phi = Math.acos(1.0 - 2.0 * ((i * 0.6180339887) % 1.0));
    sparkDirs.push({
      dx: Math.sin(phi) * Math.cos(theta),
      dy: Math.cos(phi) * 0.85,
      dz: Math.sin(phi) * Math.sin(theta) * 0.65 + 0.25,
      speed: 5.5 + (i % 7) * 1.45,
      size: 0.55 + (i % 4) * 0.30
    });
  }
  const sparkDummy = new THREE.Object3D();

  // ==========================================================================
  // PART C: SCENE 05 SPATIAL PORTAL CHAMBER (APPLE VISIONOS REFINEMENT)
  //         • Elevated ring center (+1.4u) & slim profile so bottom copyright
  //           footer is 100% clear of bright neon ring overlap!
  //         • Silky circular Soft-Bokeh stardust (ZERO hard diamond squares!)
  // ==========================================================================
  const portal3DGroup = new THREE.Group();
  portal3DGroup.position.set(0.0, 11.4, -204.0);
  portal3DGroup.renderOrder = 5;
  portal3DGroup.visible = true;
  portal3DGroup.scale.setScalar(0.0001);
  scene.add(portal3DGroup);

  const portalRings = [];
  const initPortal = (Array.isArray(PORTALS) && PORTALS[0]) || {
    accentHex: 0x2dd4bf,
    ringHex: 0x38bdf8
  };
  const portalRingSpecs = [
    { r:  8.4, tube: 0.048, hex: initPortal.accentHex || 0x2dd4bf, op: 0.42 },
    { r: 10.6, tube: 0.030, hex: initPortal.ringHex || 0x38bdf8,   op: 0.28 },
    { r: 13.0, tube: 0.018, hex: 0x94a3b8,                         op: 0.16 }
  ];
  for (let i = 0; i < portalRingSpecs.length; i++) {
    const rs = portalRingSpecs[i];
    const mat = new THREE.MeshBasicMaterial({
      color: rs.hex,
      transparent: true,
      opacity: rs.op,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(rs.r, rs.tube, 14, 96), mat);
    portal3DGroup.add(mesh);
    portalRings.push({ mesh, mat });
  }

  const portalStars = createInstancedBokehField({
    count: Math.min(isMobile ? 160 : 320, (profile && profile.portalStarCount) || 280),
    size: 0.30,
    colorHex: 0xdcf4ff,
    baseOpacity: 0.36,
    bokehTex,
    fillPositionsFn: () => {
      const sr = 8.2 + Math.random() * 26.0;
      const sa = Math.random() * Math.PI * 2;
      return {
        x: Math.cos(sa) * sr,
        y: Math.sin(sa) * sr * 0.72,
        z: -4.5 - Math.random() * 20.0,
        scale: 0.32 + Math.random() * 0.76
      };
    }
  });
  portal3DGroup.add(portalStars.mesh);

  // ==========================================================================
  // PART D: PUBLIC UPDATE & INTERACTION CONTROLLERS
  // ==========================================================================
  let lastHeartTime = 0;
  let impactSpinAccum = 0;

  function syncResponsiveScale(aspect) {
    const textScale = aspect < 0.95 ? Math.max(0.56, Math.min(0.92, aspect * 1.12)) : 1.0;
    bridgeTextMesh.scale.setScalar(textScale);
  }

  function setPortalAccent(portalSpec) {
    if (!portalSpec || portalRings.length === 0) return;
    if (typeof portalSpec.accentHex === 'number') {
      portalRings[0].mat.color.setHex(portalSpec.accentHex);
    } else if (typeof portalSpec.accentColor === 'string') {
      portalRings[0].mat.color.set(portalSpec.accentColor);
    }
    if (portalRings[1]) {
      if (typeof portalSpec.ringHex === 'number') {
        portalRings[1].mat.color.setHex(portalSpec.ringHex);
      } else if (typeof portalSpec.accentHex === 'number') {
        portalRings[1].mat.color.setHex(portalSpec.accentHex);
      }
    }
  }

  function updateIdle() {
    bridgeGroup.scale.setScalar(0.0001);
    diamondGroup.scale.setScalar(0.0001);
    portal3DGroup.scale.setScalar(0.0001);
    heartLight.intensity = 0.0;
  }

  function updateCinema({
    t,
    p,
    auroraIn,
    auroraEnv,
    darkFactor,
    impactPulse,
    impactShock,
    smoothMouseX,
    smoothMouseY,
    safeDiamondZ,
    aspect
  }) {
    uTime.value = t;
    // Restrained cosmic Aurora curtain intensity so Valkyrie & Diamond Heart pop crisply!
    uAuroraOpacity.value = auroraEnv * 0.38;

    // 1. Aurora Bridge Corridor (WebGPU-safe scale tuck when p <= 0.48)
    const bridgeActive = p > 0.48;
    bridgeGroup.scale.setScalar(bridgeActive ? 1.0 : 0.0001);
    if (bridgeActive) {
      for (let br = 0; br < bridgeRings.length; br++) {
        const ringObj = bridgeRings[br];
        ringObj.mesh.rotation.x = ringObj.baseRx + Math.sin(t * 0.35 + ringObj.idx) * 0.08;
        ringObj.mesh.rotation.y = ringObj.baseRy + Math.cos(t * 0.28 + ringObj.idx) * 0.08;
        ringObj.mesh.rotation.z =
          t * (0.16 + ringObj.idx * 0.04) * (ringObj.idx % 2 === 0 ? 1 : -1);
        ringObj.mat.opacity = auroraEnv * 0.22;
      }

      bridgeStars.mat.opacity = Math.max(auroraEnv * 0.46, darkFactor * 0.48);
      bridgeStream.mat.opacity = auroraEnv * 0.36;
      bridgeStream.mesh.rotation.z = t * 0.045;

      // Subtle glowing pinpoint target core pulling Valkyrie in, fading cleanly as heart ignites
      const lubB = Math.pow(Math.max(0, Math.sin(t * 2.8)), 10.0);
      const beaconFade = auroraIn * (1.0 - Math.max(0, Math.min(1, (p - 0.675) / 0.045)));
      bridgeBeaconMat.opacity = beaconFade * (0.12 + lubB * 0.10);
      bridgeBeacon.scale.setScalar(beaconFade > 0.01 ? 5.2 + lubB * 1.8 : 0.001);

      // Keep 3D bridge quote tucked cleanly so the giant sky titles & Heart caption never double-stack
      bridgeTextMesh.material.opacity = 0.0;
      bridgeTextMesh.scale.setScalar(0.0001);
    }

    // 2. Brilliant-Cut Diamond Crystal Heart — Continuous lively rotation & sparkle
    const dtHeart = lastHeartTime > 0 ? Math.min(0.05, Math.max(0, t - lastHeartTime)) : 0.016;
    lastHeartTime = t;
    if (impactPulse > 0.001) {
      impactSpinAccum += impactPulse * dtHeart * 3.1;
    }

    const lub = Math.pow(Math.max(0, Math.sin(t * 2.8)), 10.0);
    const dub = Math.pow(Math.max(0, Math.sin(t * 2.8 - 0.52)), 14.0) * 0.65;
    const pulse = lub + dub + impactPulse * 1.75;
    uHeartPulse.value = pulse;

    const heartPreReveal = Math.max(0, Math.min(1, (p - 0.56) / 0.085));
    const heartRevealSmooth = heartPreReveal * heartPreReveal * (3.0 - 2.0 * heartPreReveal);
    const postIgnition = Math.max(0, Math.min(1, (p - 0.702) / 0.045));
    const ignitionEase = postIgnition * postIgnition * (3.0 - 2.0 * postIgnition);

    uHeartReveal.value = heartRevealSmooth * (0.68 + ignitionEase * 0.32);

    if (heartRevealSmooth > 0.002) {
      const portalCarry = Math.max(0, Math.min(1, (p - 0.805) / 0.175));
      const carryEase = portalCarry * portalCarry * (3 - 2 * portalCarry);

      diamondGroup.position.set(
        0.0,
        14.2 + (11.5 - 14.2) * carryEase,
        safeDiamondZ
      );
      // Graceful continuous facet rotation (0.52 rad/s) keeps light dancing across facets!
      diamondGroup.rotation.y = t * 0.52 + impactSpinAccum + smoothMouseX * 0.34;
      diamondGroup.rotation.x = Math.sin(t * 0.68) * 0.10 - smoothMouseY * 0.16;

      const heartMobileScale = aspect < 0.85 ? 0.80 : 1.0;
      const preImpactScale = 0.72 + ignitionEase * 0.28 + impactPulse * 0.10;
      const finalHeartScale =
        heartRevealSmooth *
        preImpactScale *
        heartMobileScale *
        (1.0 + carryEase * 0.10) *
        (1.0 + pulse * 0.042);
      diamondGroup.scale.setScalar(Math.max(0.0001, finalHeartScale));

      diamondEdgesMat.opacity = (0.26 + ignitionEase * 0.16 + impactPulse * 0.26) * heartRevealSmooth;
      diamondCoreMat.opacity = Math.min(0.80, 0.20 + ignitionEase * 0.14 + pulse * 0.32) * heartRevealSmooth;
      diamondDust.mat.opacity = 0.44 * heartRevealSmooth;
      heartLight.intensity = (1.4 + ignitionEase * 0.8 + pulse * 2.0) * heartRevealSmooth;

      // 3-Layer Collision Shockwave + Radial Soft-Bokeh Crystal Spark Burst
      const shockOn = impactShock > 0.001 && impactShock < 1.0;
      if (shockOn) {
        const se = 1.0 - Math.pow(1.0 - impactShock, 3.0);
        const sOp = Math.sin(impactShock * Math.PI) * (1.0 - impactShock * 0.52);

        heartImpactRing.scale.setScalar(0.65 + se * 8.4);
        impactRingMat1.opacity = sOp * 0.72;

        heartImpactRing2.scale.setScalar(0.50 + se * 6.8);
        heartImpactRing2.rotation.z = t * 1.9;
        impactRingMat2.opacity = sOp * 0.60;

        const flashEnv = Math.sin(Math.min(1.0, impactShock / 0.36) * Math.PI) * (1.0 - impactShock);
        impactCoreFlash.scale.setScalar(Math.max(0.0001, 2.0 + se * 8.6));
        impactCoreFlashMat.opacity = Math.min(0.72, flashEnv * 0.84);

        impactSparksMesh.scale.setScalar(1.0);
        sparkMat.opacity = sOp * 0.82;
        const burstRadius = Math.pow(impactShock, 0.58);
        for (let i = 0; i < sparkCount; i++) {
          const sd = sparkDirs[i];
          const dist = 0.4 + burstRadius * sd.speed;
          sparkDummy.position.set(sd.dx * dist, sd.dy * dist, sd.dz * dist);
          sparkDummy.rotation.set(0, 0, t * 2.4 + i);
          sparkDummy.scale.setScalar(sd.size * (1.0 - impactShock * 0.72));
          sparkDummy.updateMatrix();
          impactSparksMesh.setMatrixAt(i, sparkDummy.matrix);
        }
        impactSparksMesh.instanceMatrix.needsUpdate = true;
      } else {
        heartImpactRing.scale.setScalar(0.0001);
        impactRingMat1.opacity = 0.0;
        heartImpactRing2.scale.setScalar(0.0001);
        impactRingMat2.opacity = 0.0;
        impactCoreFlash.scale.setScalar(0.0001);
        impactCoreFlashMat.opacity = 0.0;
        impactSparksMesh.scale.setScalar(0.0001);
        sparkMat.opacity = 0.0;
      }

      for (let g = 0; g < diamondGlints.length; g++) {
        const tw = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(t * 2.5 + diamondGlints[g].phase)), 4.0);
        diamondGlints[g].mat.opacity = tw * heartRevealSmooth * (0.45 + ignitionEase * 0.55);
        diamondGlints[g].sprite.scale.setScalar(0.95 + tw * 0.78 + impactPulse * 0.50);
      }

      // Gently subdued ECG pulse rings so "THE GIFT OF LIFE" caption & Portals stay clean
      const portalCalm = 1.0 - carryEase * 0.35;
      for (let r = 0; r < ecgRings.length; r++) {
        const rpE = (t * 0.30 + ecgRings[r].offset) % 1.0;
        ecgRings[r].mesh.scale.setScalar(0.68 + rpE * 1.48);
        ecgRings[r].mat.opacity =
          Math.sin(rpE * Math.PI) * 0.22 * portalCalm * heartRevealSmooth * (0.4 + ignitionEase * 0.6);
      }

      diamondDust.mesh.rotation.y = -t * 0.035;
    } else {
      diamondGroup.scale.setScalar(0.0001);
      heartLight.intensity = 0.0;
    }

    // 3. Scene 05 Spatial Portal Chamber (WebGPU-safe scale reveal)
    const portalReveal = Math.max(0, Math.min(1, (p - 0.77) / 0.08));
    if (portalReveal > 0.01) {
      portal3DGroup.scale.setScalar(0.86 + portalReveal * 0.14);
      for (let pr = 0; pr < portalRings.length; pr++) {
        portalRings[pr].mesh.rotation.z = t * (0.12 + pr * 0.05) * (pr % 2 === 0 ? 1 : -1);
        portalRings[pr].mesh.rotation.x = Math.sin(t * 0.28 + pr) * 0.12;
        portalRings[pr].mat.opacity = portalRingSpecs[pr].op * portalReveal;
      }
      portalStars.mat.opacity = 0.36 * portalReveal;
      portalStars.mesh.rotation.z = t * 0.02;
    } else {
      portal3DGroup.scale.setScalar(0.0001);
    }
  }

  function dispose() {
    try {
      starTex.dispose();
      bokehTex.dispose();
      [bridgeGroup, diamondGroup, portal3DGroup].forEach((grp) => {
        grp.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (obj.material.map && obj.material.map !== glowTex) {
              obj.material.map.dispose();
            }
            obj.material.dispose();
          }
        });
      });
    } catch (_) {}
  }

  return {
    bridgeGroup,
    diamondGroup,
    portal3DGroup,
    syncResponsiveScale,
    setPortalAccent,
    updateIdle,
    updateCinema,
    dispose
  };
}
