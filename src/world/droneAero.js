/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/droneAero.js (Module 6 of 10 — AERO-AI X1 Parametric Drone)
 * Purpose : Builds the sculpted Pearl Ceramic AERO-AI X1 drone (preserving 100%
 *           of original fuselage, Micro-Hex Carbon belly, Gull-Wing arms,
 *           4 shrouded ducted nacelles, 3-blade Scimitar propellers, 4-point
 *           retractable landing skids, curved Yoke + Sapphire lens + lensAiRing,
 *           and Himalayan HDR-like env map), upgraded with twin rear-firing (-Z)
 *           Sci-Fi Plasma Jet Thrusters with Mach shock diamonds and smooth
 *           Orbital Aero-Iris Shutters that seamlessly morph from Space Plasma
 *           Propulsion into Atmospheric Quad-Rotor flight.
 *           100% WebGPU-safe: permanently mounted pools & thrusters using
 *           scale-fade (0.0001) instead of mid-flight .visible toggling.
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
// 1. PROCEDURAL HIMALAYAN ENV MAP & SHARED MICRO-TECH TEXTURES
// ============================================================================

export function createHimalayanEnvMap() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const ctx = cv.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0.00, '#091836');
  bg.addColorStop(0.28, '#1e3e72');
  bg.addColorStop(0.46, '#587aa6');
  bg.addColorStop(0.52, '#8faec9');
  bg.addColorStop(0.62, '#425d82');
  bg.addColorStop(0.82, '#1f324d');
  bg.addColorStop(1.00, '#0f1b2e');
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

function createMicroHexCarbonTex() {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#151b26';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.085)';
  ctx.lineWidth = 1.2;
  const step = 16;
  for (let y = 0; y < 128; y += step) {
    for (let x = 0; x < 128; x += step) {
      const ox = (Math.floor(y / step) % 2) * (step * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + ox, y + 3);
      ctx.lineTo(x + ox + 6, y);
      ctx.lineTo(x + ox + 12, y + 3);
      ctx.lineTo(x + ox + 12, y + 10);
      ctx.lineTo(x + ox + 6, y + 13);
      ctx.lineTo(x + ox, y + 10);
      ctx.closePath();
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPropBlurTex() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 122);
  g.addColorStop(0.00, 'rgba(56, 189, 248, 0.0)');
  g.addColorStop(0.32, 'rgba(15, 23, 42, 0.08)');
  g.addColorStop(0.76, 'rgba(15, 23, 42, 0.18)');
  g.addColorStop(0.92, 'rgba(56, 189, 248, 0.36)');
  g.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates an aerodynamic high-energy ion-plasma jet exhaust texture
 * (white-hot nozzle throat -> electric cyan core -> violet-sapphire tail).
 */
function createPlasmaJetPlumeTex() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);

  // V=0 (top, nozzle exit) -> V=1 (bottom, trailing exhaust tip along -Z)
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.00, 'rgba(240, 252, 255, 0.96)');
  g.addColorStop(0.14, 'rgba(125, 232, 255, 0.88)');
  g.addColorStop(0.42, 'rgba(38, 180, 255, 0.56)');
  g.addColorStop(0.74, 'rgba(56, 114, 248, 0.24)');
  g.addColorStop(1.00, 'rgba(30, 64, 175, 0.00)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);

  // Supersonic plasma shear streaks
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 18; i++) {
    const x = (i / 18) * 256;
    const sg = ctx.createLinearGradient(0, 0, 0, 480);
    sg.addColorStop(0.00, 'rgba(255, 255, 255, 0.28)');
    sg.addColorStop(0.35, 'rgba(110, 232, 255, 0.16)');
    sg.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x, 0, 6 + (i % 3) * 4, 480);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 2. TSL RADIAL-SOFT CLOUD PLANE (WEBGPU NATIVE WITH SAFE FALLBACK)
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
  mesh.visible = true; // Keep permanently mounted in WebGPU (scale to 0.0001 when hidden)
  mesh.scale.setScalar(0.0001);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  mesh.userData = { uTime, uOpacity, isTsl, mat };
  return mesh;
}

// ============================================================================
// 3. PARAMETRIC SCULPTED DRONE GEOMETRY BUILDERS (AERO-AI X1 MANTA)
// ============================================================================
function createSculptedFuselageGeo(isUpper) {
  const segsZ = 40;
  const segsR = 32;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segsZ; i++) {
    const t = i / segsZ;
    const z = -1.08 + t * 2.18;
    let profileW = Math.pow(Math.sin(t * Math.PI), 0.72) * (0.48 + 0.12 * Math.sin(t * Math.PI * 1.4));
    if (t < 0.03 || t > 0.97) profileW *= 0.25;
    const rx = Math.max(0.004, profileW);
    const archTop = Math.pow(Math.sin(t * Math.PI), 0.78) * (0.20 + 0.05 * Math.sin((t - 0.1) * Math.PI));
    const archBot = Math.pow(Math.sin(t * Math.PI), 0.85) * 0.135;
    const yCenter = 0.03 + Math.sin(t * Math.PI) * 0.045 - (1.0 - t) * 0.02;

    for (let j = 0; j <= segsR; j++) {
      const u = j / segsR;
      const ang = isUpper ? u * Math.PI : Math.PI + u * Math.PI;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.86);
      const sy = Math.sign(sa) * Math.pow(Math.abs(sa), 0.84);
      const vx = sx * rx;
      let vy = yCenter + sy * (isUpper ? Math.max(0.003, archTop) : Math.max(0.003, archBot));
      if (isUpper && Math.abs(ca) < 0.22 && t > 0.18 && t < 0.85) {
        vy += 0.012 * (1.0 - Math.abs(ca) / 0.22);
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

function createAirfoilArmGeo(curve, segs, wStart, wEnd, hStart, hEnd) {
  const segsR = 16;
  const positions = [];
  const uvs = [];
  const indices = [];
  const upRef = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const pt = curve.getPointAt(t);
    const tan = curve.getTangentAt(t).normalize();
    const right = new THREE.Vector3().crossVectors(upRef, tan);
    if (right.lengthSq() < 0.0001) right.set(1, 0, 0);
    right.normalize();
    const up = new THREE.Vector3().crossVectors(tan, right).normalize();
    const hw = wStart + (wEnd - wStart) * Math.pow(t, 0.75);
    const hh = hStart + (hEnd - hStart) * Math.pow(t, 0.75);

    for (let j = 0; j <= segsR; j++) {
      const a = (j / segsR) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const lx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.90) * hw;
      const ly = Math.sign(sa) * Math.pow(Math.abs(sa), 0.80) * hh;
      positions.push(
        pt.x + right.x * lx + up.x * ly,
        pt.y + right.y * lx + up.y * ly,
        pt.z + right.z * lx + up.z * ly
      );
      uvs.push(j / segsR, t);
    }
  }

  const rowLen = segsR + 1;
  for (let is = 0; is < segs; is++) {
    for (let jr = 0; jr < segsR; jr++) {
      const p00 = is * rowLen + jr;
      const p10 = (is + 1) * rowLen + jr;
      const p01 = is * rowLen + (jr + 1);
      const p11 = (is + 1) * rowLen + (jr + 1);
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

function createAeroDuctShroudGeo() {
  const pts = [
    new THREE.Vector2(0.455,  0.088), new THREE.Vector2(0.488,  0.082),
    new THREE.Vector2(0.515,  0.056), new THREE.Vector2(0.522,  0.008),
    new THREE.Vector2(0.506, -0.052), new THREE.Vector2(0.476, -0.088),
    new THREE.Vector2(0.450, -0.086), new THREE.Vector2(0.436, -0.045),
    new THREE.Vector2(0.432,  0.025), new THREE.Vector2(0.440,  0.074),
    new THREE.Vector2(0.455,  0.088)
  ];
  const geo = new THREE.LatheGeometry(pts, 44);
  geo.computeVertexNormals();
  return geo;
}

function createScimitarBladeGeo(spinDir) {
  const sh = new THREE.Shape();
  sh.moveTo(0.04, -0.022);
  sh.quadraticCurveTo(0.16, -0.058, 0.34, -0.042);
  sh.quadraticCurveTo(0.40, -0.015, 0.415, 0.014);
  sh.quadraticCurveTo(0.35, 0.046, 0.21, 0.036);
  sh.quadraticCurveTo(0.10, 0.028, 0.04, 0.018);
  sh.closePath();

  const geo = new THREE.ExtrudeGeometry(sh, {
    depth: 0.006,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2,
    curveSegments: 8
  });
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const twist = (0.34 - Math.min(1, vx / 0.42) * 0.16) * spinDir;
    const ct = Math.cos(twist);
    const st = Math.sin(twist);
    pos.setY(i, vy * ct - vz * st);
    pos.setZ(i, vy * st + vz * ct);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Convergent-divergent titanium aerospace plasma nozzle bell oriented along -Z.
 */
function createPlasmaNozzleGeo() {
  const pts = [
    new THREE.Vector2(0.088,  0.14),
    new THREE.Vector2(0.092,  0.06),
    new THREE.Vector2(0.068,  0.00),
    new THREE.Vector2(0.082, -0.07),
    new THREE.Vector2(0.094, -0.15),
    new THREE.Vector2(0.078, -0.15),
    new THREE.Vector2(0.056, -0.02),
    new THREE.Vector2(0.072,  0.12)
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  // Rotate Lathe +Y axis -> +Z so nozzle exit (y = -0.15) points strictly along -Z (rear)
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Aerodynamic plasma exhaust plume envelope extending strictly rearward along -Z.
 */
function createPlasmaPlumeGeo(lengthZ, maxRadius) {
  const pts = [
    new THREE.Vector2(maxRadius * 0.62,  0.00),
    new THREE.Vector2(maxRadius * 0.96, -lengthZ * 0.16),
    new THREE.Vector2(maxRadius * 0.84, -lengthZ * 0.44),
    new THREE.Vector2(maxRadius * 0.48, -lengthZ * 0.76),
    new THREE.Vector2(0.004,            -lengthZ)
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  // Rotate Lathe Y -> Z so negative Y extends strictly along local -Z (behind tail!)
  geo.rotateX(Math.PI / 2);
  return geo;
}

// ============================================================================
// 4. AERO-AI X1 DRONE CONTROLLER FACTORY
// ============================================================================

export function createAeroDrone({ scene }) {
  const envTex = createHimalayanEnvMap();
  scene.environment = envTex;

  const studioGroup = new THREE.Group();
  studioGroup.visible = true;
  scene.add(studioGroup);

  const hexTex = createMicroHexCarbonTex();
  const glowTex = createSoftGlowTex();
  const blurTex = createPropBlurTex();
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
  // 4A. Original AERO-AI X1 Signature Materials (100% Preserved)
  // --------------------------------------------------------------------------
  const matPearlShell = new THREE.MeshPhysicalMaterial({
    color: 0xd9e2ec,
    roughness: 0.25,
    metalness: 0.16,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.95
  });
  const matCarbonBelly = new THREE.MeshStandardMaterial({
    color: 0x151d2b,
    map: hexTex,
    bumpMap: hexTex,
    bumpScale: 0.005,
    roughness: 0.46,
    metalness: 0.42,
    envMapIntensity: 0.82
  });
  const matPearlArm = new THREE.MeshPhysicalMaterial({
    color: 0xcbd6e4,
    roughness: 0.28,
    metalness: 0.22,
    clearcoat: 0.74,
    clearcoatRoughness: 0.16,
    envMapIntensity: 0.90
  });
  const matTitaniumTrim = new THREE.MeshStandardMaterial({
    color: 0x2c394d,
    roughness: 0.30,
    metalness: 0.80,
    envMapIntensity: 1.08
  });
  const matDuctOuter = new THREE.MeshPhysicalMaterial({
    color: 0xd5dfe9,
    roughness: 0.24,
    metalness: 0.18,
    clearcoat: 0.82,
    clearcoatRoughness: 0.15,
    envMapIntensity: 0.92
  });
  const matVisorGlass = new THREE.MeshPhysicalMaterial({
    color: 0x050912,
    roughness: 0.05,
    metalness: 0.88,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.50
  });
  const matSapphireLens = new THREE.MeshPhysicalMaterial({
    color: 0x082238,
    emissive: 0x0c3456,
    emissiveIntensity: 0.40,
    roughness: 0.03,
    metalness: 0.94,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.70
  });
  const matAiCyan = new THREE.MeshStandardMaterial({
    color: 0xd0f0ff,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.95,
    roughness: 0.18
  });
  const matTailLed = new THREE.MeshStandardMaterial({
    color: 0xffd5de,
    emissive: 0xf43f5e,
    emissiveIntensity: 1.95,
    roughness: 0.20
  });
  const matImpeller = new THREE.MeshStandardMaterial({
    color: 0x161c26,
    roughness: 0.28,
    metalness: 0.48,
    envMapIntensity: 0.90
  });

  // New Aerospace Plasma Chamber Core Material (shifts from cool idle -> incandescent cyan-blue)
  const matPlasmaCore = new THREE.MeshStandardMaterial({
    color: 0xbef0ff,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.35,
    roughness: 0.15,
    metalness: 0.1
  });

  const droneAiMats = [matAiCyan];
  const droneGlowSprites = [];
  const droneProps = [];
  const droneSkids = [];
  const ductIrisShutters = [];

  function addHalo(parent, x, y, z, sx, sy, baseOp, isTail) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: isTail ? 0xf43f5e : 0x06b6d4,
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
  // 4B. Manta Sculpted Unibody Fuselage & Neural Visor (Exact Original)
  // --------------------------------------------------------------------------
  droneRig.add(new THREE.Mesh(createSculptedFuselageGeo(true), matPearlShell));
  droneRig.add(new THREE.Mesh(createSculptedFuselageGeo(false), matCarbonBelly));

  const visorCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.075, 0.62),
    new THREE.Vector3(-0.18, 0.078, 0.90),
    new THREE.Vector3( 0.00, 0.078, 1.02),
    new THREE.Vector3( 0.18, 0.078, 0.90),
    new THREE.Vector3( 0.34, 0.075, 0.62)
  ]);
  const visorMesh = new THREE.Mesh(new THREE.TubeGeometry(visorCurve, 28, 0.062, 12, false), matVisorGlass);
  visorMesh.scale.set(1.0, 0.78, 1.0);
  droneRig.add(visorMesh);

  const aiVisorCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.31, 0.074, 0.66),
    new THREE.Vector3(-0.16, 0.076, 0.94),
    new THREE.Vector3( 0.00, 0.076, 1.068),
    new THREE.Vector3( 0.16, 0.076, 0.94),
    new THREE.Vector3( 0.31, 0.074, 0.66)
  ]);
  droneRig.add(new THREE.Mesh(new THREE.TubeGeometry(aiVisorCurve, 28, 0.011, 8, false), matAiCyan));
  addHalo(droneRig, 0, 0.076, 1.09, 0.85, 0.24, 0.52, false);

  const droneVisorSweep = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), matAiCyan);
  droneVisorSweep.userData.curve = aiVisorCurve;
  droneRig.add(droneVisorSweep);

  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.265,  0.46),
    new THREE.Vector3(0, 0.295,  0.04),
    new THREE.Vector3(0, 0.245, -0.48),
    new THREE.Vector3(0, 0.160, -0.86)
  ]);
  droneRig.add(new THREE.Mesh(new THREE.TubeGeometry(spineCurve, 20, 0.008, 6, false), matAiCyan));

  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.010, 10, 32), matTitaniumTrim);
  coreRing.rotation.x = Math.PI / 2;
  coreRing.position.set(0, 0.282, 0.05);
  droneRig.add(coreRing);

  const coreGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.112, 0.018, 24), matVisorGlass);
  coreGlass.position.set(0, 0.278, 0.05);
  droneRig.add(coreGlass);

  const coreGlow = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.007, 8, 28), matAiCyan);
  coreGlow.rotation.x = Math.PI / 2;
  coreGlow.position.set(0, 0.289, 0.05);
  droneRig.add(coreGlow);

  [-1, 1].forEach((sd) => {
    const fc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sd * 0.14, 0.14, -0.68),
      new THREE.Vector3(sd * 0.24, 0.20, -0.94),
      new THREE.Vector3(sd * 0.28, 0.25, -1.08)
    ]);
    droneRig.add(new THREE.Mesh(createAirfoilArmGeo(fc, 10, 0.016, 0.007, 0.055, 0.018), matPearlShell));
  });
  const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.025), matTailLed);
  tailLight.position.set(0, 0.105, -1.03);
  droneRig.add(tailLight);
  addHalo(droneRig, 0, 0.105, -1.08, 0.72, 0.24, 0.55, true);

  // --------------------------------------------------------------------------
  // 4C. Twin Rear-Firing (-Z) Sci-Fi Plasma Jet Thruster Assembly
  //     Aerodynamically integrated at the tail flanks — exhaust fires STRICTLY
  //     rearward along local -Z with supersonic Mach shock diamonds!
  // --------------------------------------------------------------------------
  const nozzleGeo = createPlasmaNozzleGeo();
  const outerPlumeGeo = createPlasmaPlumeGeo(3.6, 0.18);
  const innerPlumeGeo = createPlasmaPlumeGeo(2.3, 0.095);

  const plasmaThrusters = [];
  const thrusterOffsets = [
    { x: -0.21, y: 0.055, z: -0.96 },
    { x:  0.21, y: 0.055, z: -0.96 }
  ];

  for (let ti = 0; ti < thrusterOffsets.length; ti++) {
    const to = thrusterOffsets[ti];
    const tGroup = new THREE.Group();
    tGroup.position.set(to.x, to.y, to.z);
    droneRig.add(tGroup);

    // Titanium convergent-divergent thruster bell
    const bellMesh = new THREE.Mesh(nozzleGeo, matTitaniumTrim);
    tGroup.add(bellMesh);

    // Glowing plasma combustion chamber ring inside the nozzle throat
    const chamberDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.064, 18),
      matPlasmaCore
    );
    chamberDisc.rotation.y = Math.PI; // Face rearward (-Z)
    chamberDisc.position.set(0, 0, -0.05);
    tGroup.add(chamberDisc);

    // Luminous thruster lip ring
    const lipRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.088, 0.006, 8, 24),
      matAiCyan
    );
    lipRing.position.set(0, 0, -0.14);
    tGroup.add(lipRing);

    // Permanently-mounted exhaust plume rig (scaled to 0.0001 when off -> zero WebGPU churn!)
    const plumeRig = new THREE.Group();
    plumeRig.position.set(0, 0, -0.14);
    plumeRig.scale.setScalar(0.0001);
    tGroup.add(plumeRig);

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
      color: 0xe6faff,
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

    // 3 Supersonic Mach Shock Diamonds aligned strictly along -Z exhaust axis
    const machDiamonds = [];
    const diamondZ = [-0.42, -0.96, -1.58];
    for (let md = 0; md < diamondZ.length; md++) {
      const mdMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: md === 0 ? 0xf0fcff : 0x60d5ff,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        fog: false,
        depthWrite: false
      });
      const mdSp = new THREE.Sprite(mdMat);
      mdSp.position.set(0, 0, diamondZ[md]);
      const dSize = 0.34 - md * 0.07;
      mdSp.scale.set(dSize, dSize, 1);
      mdSp.renderOrder = 5;
      plumeRig.add(mdSp);
      machDiamonds.push({ sprite: mdSp, mat: mdMat, baseZ: diamondZ[md], baseSize: dSize });
    }

    // Soft exhaust exit bloom halo (controlled opacity so zero whiteout)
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
    exitHalo.position.set(0, 0, -0.10);
    exitHalo.scale.set(0.68, 0.68, 1);
    exitHalo.renderOrder = 5;
    plumeRig.add(exitHalo);

    plasmaThrusters.push({
      plumeRig,
      outerPlume,
      outerPlumeMat,
      innerPlume,
      innerPlumeMat,
      machDiamonds,
      exitHaloMat
    });
  }

  // Dedicated Rear Plasma Thruster Illumination (casts cool cyan bounce onto tail fins)
  const jetThrusterLight = new THREE.PointLight(0x38bdf8, 0.0, 7.5, 1.8);
  jetThrusterLight.position.set(0, 0.06, -1.65);
  droneRig.add(jetThrusterLight);

  // --------------------------------------------------------------------------
  // 4D. Four Gull-Wing Arms + Shrouded Ducted Thrusters + Retractable Skids
  //     + Orbital Aero-Iris Shutters (Smooth Jet -> Propeller Morph!)
  // --------------------------------------------------------------------------
  const ductGeo = createAeroDuctShroudGeo();
  const bladeCW = createScimitarBladeGeo(1);
  const bladeCCW = createScimitarBladeGeo(-1);

  // Sleek tapered shutter blade geometry for orbital heat-shield iris cover
  const irisPetalShape = new THREE.Shape();
  irisPetalShape.moveTo(0.06, -0.02);
  irisPetalShape.lineTo(0.41, -0.15);
  irisPetalShape.quadraticCurveTo(0.43, 0.0, 0.41, 0.15);
  irisPetalShape.lineTo(0.06, 0.06);
  irisPetalShape.closePath();
  const irisPetalGeo = new THREE.ShapeGeometry(irisPetalShape);
  irisPetalGeo.rotateX(-Math.PI / 2);

  const nacelleSpecs = [
    { sx: -1, sz:  1, ex: -1.16, ey: 0.10, ez:  0.90, spin:  1 },
    { sx:  1, sz:  1, ex:  1.16, ey: 0.10, ez:  0.90, spin: -1 },
    { sx: -1, sz: -1, ex: -1.22, ey: 0.19, ez: -0.84, spin: -1 },
    { sx:  1, sz: -1, ex:  1.22, ey: 0.19, ez: -0.84, spin:  1 }
  ];

  for (let n = 0; n < nacelleSpecs.length; n++) {
    const sp = nacelleSpecs[n];
    const ac = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sp.sx * 0.34, sp.sz > 0 ? 0.10 : 0.12, sp.sz * 0.36),
      new THREE.Vector3(sp.ex * 0.56, sp.ey - 0.02, sp.ez * 0.58),
      new THREE.Vector3(sp.ex * 0.80, sp.ey + 0.01, sp.ez * 0.82),
      new THREE.Vector3(sp.ex - sp.sx * 0.44, sp.ey, sp.ez - sp.sz * 0.24)
    ]);
    droneRig.add(new THREE.Mesh(createAirfoilArmGeo(ac, 16, 0.088, 0.048, 0.044, 0.024), matPearlArm));

    const armLed = new THREE.Mesh(new THREE.TubeGeometry(ac, 12, 0.007, 6, false), matAiCyan);
    armLed.position.y = 0.032;
    droneRig.add(armLed);

    const dg = new THREE.Group();
    dg.position.set(sp.ex, sp.ey, sp.ez);
    dg.rotation.z = sp.sx * 0.06;
    dg.rotation.x = -sp.sz * 0.04;
    droneRig.add(dg);

    dg.add(new THREE.Mesh(ductGeo, matDuctOuter));
    const linerMat = matCarbonBelly.clone();
    linerMat.side = THREE.BackSide;
    dg.add(new THREE.Mesh(new THREE.CylinderGeometry(0.431, 0.436, 0.145, 32, 1, true), linerMat));

    const topHalo = new THREE.Mesh(new THREE.TorusGeometry(0.436, 0.010, 8, 36), matAiCyan);
    topHalo.rotation.x = Math.PI / 2;
    topHalo.position.y = 0.048;
    dg.add(topHalo);

    const botHalo = new THREE.Mesh(new THREE.TorusGeometry(0.444, 0.008, 8, 36), matAiCyan);
    botHalo.rotation.x = Math.PI / 2;
    botHalo.position.y = -0.056;
    dg.add(botHalo);

    for (let st = 0; st < 3; st++) {
      const sa = (st / 3) * Math.PI * 2 + 0.4;
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.016, 0.028), matTitaniumTrim);
      strut.position.set(Math.cos(sa) * 0.215, -0.045, Math.sin(sa) * 0.215);
      strut.rotation.y = -sa;
      dg.add(strut);
    }

    const mCore = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.082, 0.10, 18), matTitaniumTrim);
    mCore.position.y = -0.01;
    dg.add(mCore);

    const skidPivot = new THREE.Group();
    skidPivot.position.set(0, -0.072, 0);
    const skidC = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.0, 0.14),
      new THREE.Vector3(0, -0.195, 0.04),
      new THREE.Vector3(0, -0.205, -0.14)
    ]);
    skidPivot.add(new THREE.Mesh(createAirfoilArmGeo(skidC, 10, 0.022, 0.015, 0.024, 0.016), matCarbonBelly));
    dg.add(skidPivot);
    droneSkids.push({ pivot: skidPivot, sx: sp.sx, sz: sp.sz });

    // 3-Blade Scimitar Propeller Hub (exact original geometry)
    const hub = new THREE.Group();
    hub.position.y = 0.022;
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      matPearlShell
    );
    cap.position.y = 0.01;
    hub.add(cap);

    const bGeo = sp.spin > 0 ? bladeCW : bladeCCW;
    for (let b = 0; b < 3; b++) {
      const bm = new THREE.Mesh(bGeo, matImpeller);
      bm.rotation.y = (b / 3) * Math.PI * 2;
      hub.add(bm);
    }

    const blurMat = new THREE.MeshBasicMaterial({
      map: blurTex,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const blurDisc = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.84), blurMat);
    blurDisc.rotation.x = -Math.PI / 2;
    blurDisc.position.y = 0.015;
    hub.add(blurDisc);
    dg.add(hub);

    // Orbital Aero-Iris Heat-Shield Shutters (6 segmented petals sealing duct in space)
    const irisGroup = new THREE.Group();
    irisGroup.position.y = 0.062;
    dg.add(irisGroup);
    const petals = [];
    for (let p = 0; p < 6; p++) {
      const baseAng = (p / 6) * Math.PI * 2.0;
      const pivot = new THREE.Group();
      pivot.rotation.y = baseAng;
      const petalMesh = new THREE.Mesh(irisPetalGeo, matTitaniumTrim);
      pivot.add(petalMesh);
      irisGroup.add(pivot);
      petals.push({ pivot, baseAng });
    }
    ductIrisShutters.push({ irisGroup, petals });

    droneProps.push({ hub, blurMat, spinDir: sp.spin, angle: Math.random() * 6.28 });
    addHalo(dg, 0, -0.04, 0, 0.92, 0.34, 0.34, false);
  }

  // --------------------------------------------------------------------------
  // 4E. Spherical AI Optical Cinema Pod Under-Chin (Exact Original)
  // --------------------------------------------------------------------------
  const podMount = new THREE.Group();
  podMount.position.set(0, -0.10, 0.42);
  droneRig.add(podMount);
  podMount.add(new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.064, 0.075, 20), matTitaniumTrim));

  const yokeC = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.02, -0.02),
    new THREE.Vector3(-0.15, -0.06, -0.06),
    new THREE.Vector3(-0.17, -0.17, 0.02),
    new THREE.Vector3(-0.12, -0.17, 0.04)
  ]);
  podMount.add(new THREE.Mesh(new THREE.TubeGeometry(yokeC, 14, 0.020, 8, false), matTitaniumTrim));

  const droneOpticalPod = new THREE.Group();
  droneOpticalPod.position.set(0, -0.17, 0.04);
  podMount.add(droneOpticalPod);

  const podBody = new THREE.Mesh(new THREE.SphereGeometry(0.145, 24, 18), matCarbonBelly);
  podBody.scale.set(1.04, 0.92, 1.24);
  droneOpticalPod.add(podBody);

  const podBrow = new THREE.Mesh(
    new THREE.SphereGeometry(0.149, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.42),
    matPearlShell
  );
  podBrow.scale.set(1.04, 0.92, 1.22);
  droneOpticalPod.add(podBrow);

  const lensBezel = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.012, 12, 28), matTitaniumTrim);
  lensBezel.position.set(0, 0, 0.165);
  droneOpticalPod.add(lensBezel);

  const lensAiRing = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.0045, 8, 28), matAiCyan);
  lensAiRing.position.set(0, 0, 0.162);
  droneOpticalPod.add(lensAiRing);

  const mainGlass = new THREE.Mesh(new THREE.SphereGeometry(0.084, 22, 14), matSapphireLens);
  mainGlass.scale.set(1.0, 1.0, 0.34);
  mainGlass.position.set(0, 0, 0.158);
  droneOpticalPod.add(mainGlass);

  const droneAmbientLight = new THREE.PointLight(0x7cb2e8, 0.44, 5.5, 2.0);
  droneAmbientLight.position.set(0, -0.68, 0.10);
  droneRig.add(droneAmbientLight);

  const droneFrontLight = new THREE.PointLight(0x22d3ee, 0.56, 3.6, 2.0);
  droneFrontLight.position.set(0, 0.08, 1.18);
  droneRig.add(droneFrontLight);

  const droneTailLight = new THREE.PointLight(0xf43f5e, 0.52, 3.5, 2.0);
  droneTailLight.position.set(0, 0.11, -1.16);
  droneRig.add(droneTailLight);

  droneRig.traverse((obj) => {
    if (obj && obj.isMesh) {
      // Only solid drone hull meshes cast shadows; keep additive plumes shadow-free
      const isTransparentFx = obj.material && obj.material.transparent;
      obj.castShadow = !isTransparentFx;
      obj.receiveShadow = !isTransparentFx;
    }
  });

  // --------------------------------------------------------------------------
  // 4F. WebGPU-Safe Rotor Vapor & Plasma Ion Wake Pool (Permanently Mounted!)
  // --------------------------------------------------------------------------
  const trailGroup = new THREE.Group();
  trailGroup.visible = true;
  scene.add(trailGroup);

  const TRAIL_POOL_SIZE = 44;
  const trailSprites = [];
  let trailCursor = 0;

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
  // 4G. Mechanical Morphing & Propulsion Controllers (Plasma Jet <-> Propellers)
  // --------------------------------------------------------------------------
  function setSkidsRetract(retract01) {
    const r = Math.max(0, Math.min(1, retract01));
    for (let i = 0; i < droneSkids.length; i++) {
      const sk = droneSkids[i];
      sk.pivot.rotation.z = -sk.sx * r * 1.48;
      sk.pivot.rotation.x = sk.sz * r * 0.35;
      sk.pivot.position.y = -0.072 + r * 0.044;
      sk.pivot.scale.setScalar(Math.max(0.0001, 1.0 - r * 0.99));
    }
  }

  /**
   * Drives the twin rear (-Z) plasma jet thrusters and the 4 duct aero-iris
   * shutters with zero WebGPU visibility toggling.
   * @param {number} jetPower  0.0 (off) -> 1.0 (full orbital plasma burn)
   * @param {number} propBlend 0.0 (sealed orbital space mode) -> 1.0 (open atmospheric rotors)
   * @param {number} t         elapsed clock time
   * @param {number} [visFactor=1.0]
   */
  function setPropulsionState(jetPower, propBlend, t, visFactor = 1.0) {
    const jp = Math.max(0.0, Math.min(1.0, jetPower)) * visFactor;
    const pb = Math.max(0.0, Math.min(1.0, propBlend));
    currentJetPower = jp;
    currentPropBlend = pb;

    // 1. Rear (-Z) Plasma Combustion Chamber & Exhaust Plumes
    matPlasmaCore.emissiveIntensity = (0.32 + jp * 3.2) * visFactor;
    jetThrusterLight.intensity = jp * 2.2;

    if (jp > 0.01) {
      // Smooth aerodynamic plasma texture scroll along exhaust axis
      plasmaPlumeTex.offset.y = -(t * 4.2) % 1.0;
      const harmonic = 0.93 + 0.07 * Math.sin(t * 28.0);
      const lenScale = 0.45 + jp * 1.12 * harmonic;
      const radScale = 0.72 + jp * 0.42;

      for (let i = 0; i < plasmaThrusters.length; i++) {
        const pt = plasmaThrusters[i];
        pt.plumeRig.scale.set(radScale, radScale, lenScale);
        pt.outerPlume.rotation.z = t * (i === 0 ? 5.2 : -5.2);
        pt.innerPlume.rotation.z = -t * (i === 0 ? 7.4 : -7.4);

        // Strictly capped additive opacity so twin plumes look razor-sharp, never washed out
        pt.outerPlumeMat.opacity = 0.56 * jp;
        pt.innerPlumeMat.opacity = 0.68 * jp;
        pt.exitHaloMat.opacity = 0.46 * jp * harmonic;

        for (let m = 0; m < pt.machDiamonds.length; m++) {
          const md = pt.machDiamonds[m];
          const pulse = 0.88 + 0.12 * Math.sin(t * 22.0 + m * 1.9);
          md.sprite.position.z = md.baseZ * (0.78 + jp * 0.25);
          const sc = md.baseSize * (0.75 + jp * 0.45) * pulse;
          md.sprite.scale.set(sc, sc, 1);
          md.mat.opacity = (0.58 - m * 0.14) * jp;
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

    // 2. Duct Orbital Aero-Iris Heat-Shield Shutters (Closed at pb=0 -> Retracted at pb=1)
    const irisClose = 1.0 - pb;
    const irisEase = irisClose * irisClose * (3.0 - 2.0 * irisClose);
    for (let d = 0; d < ductIrisShutters.length; d++) {
      const sh = ductIrisShutters[d];
      if (irisEase <= 0.01) {
        sh.irisGroup.scale.setScalar(0.0001);
      } else {
        sh.irisGroup.scale.setScalar(1.0);
        for (let p = 0; p < sh.petals.length; p++) {
          const pt = sh.petals[p];
          // Rotate and slide petals smoothly outward into the carbon duct rim as pb -> 1
          pt.pivot.rotation.y = pt.baseAng + (1.0 - irisEase) * 0.72;
          pt.pivot.scale.set(
            Math.max(0.0001, irisEase),
            1.0,
            Math.max(0.0001, 0.35 + irisEase * 0.65)
          );
        }
      }
    }

    // 3. Deploy Scimitar Propeller Hubs smoothly as atmospheric airflow returns
    const propScale = 0.86 + pb * 0.14;
    for (let ip = 0; ip < droneProps.length; ip++) {
      droneProps[ip].hub.scale.setScalar(propScale);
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
        const slot = trailSprites[trailCursor];
        trailCursor = (trailCursor + 1) % TRAIL_POOL_SIZE;
        slot.life = isPlasmaMode ? 0.62 : 0.95;
        slot.maxLife = slot.life;

        // Spawn plasma wake strictly behind the rear (-Z) thruster nozzles!
        if (isPlasmaMode) {
          tmpBackDir.set(0, 0, -1).applyQuaternion(droneRig.quaternion);
          tmpTrailSpawn.copy(droneRig.position).addScaledVector(tmpBackDir, 1.55);
          slot.sprite.position.set(
            tmpTrailSpawn.x + (Math.random() - 0.5) * 0.24,
            tmpTrailSpawn.y + (Math.random() - 0.5) * 0.14,
            tmpTrailSpawn.z + (Math.random() - 0.5) * 0.24
          );
          slot.mat.color.setHex(0x68d8ff);
        } else {
          slot.sprite.position.set(
            droneRig.position.x + (Math.random() - 0.5) * 0.44,
            droneRig.position.y + (Math.random() - 0.5) * 0.12,
            droneRig.position.z + (Math.random() - 0.5) * 0.30
          );
          slot.mat.color.setHex(0xcfe4ff);
        }
        slot.sprite.scale.setScalar(isPlasmaMode ? 0.46 : 0.32);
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
      const farFade = 1.0 - Math.max(0, Math.min(1, (distCam - 26.0) / 75.0));
      const lifeAlpha = Math.sin(age01 * Math.PI) * 0.26;
      slot.mat.opacity = lifeAlpha * nearFade * farFade;
      slot.sprite.scale.setScalar(0.30 + age01 * 0.72);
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
    for (let gi = 0; gi < droneGlowSprites.length; gi++) {
      const gs = droneGlowSprites[gi];
      const pulseK = 0.74 + 0.26 * Math.sin(t * 3.2 + gs.phase);
      gs.sprite.material.opacity = gs.baseOp * pulseK * visFactor;
      const scK = (0.92 + pulseK * 0.20) * Math.max(0.001, visFactor);
      gs.sprite.scale.set(gs.baseSx * scK, gs.baseSy * scK, 1);
    }
    droneFrontLight.intensity = 0.56 * visFactor;
    droneTailLight.intensity = 0.52 * visFactor;
  }

  // --------------------------------------------------------------------------
  // 4H. Phase A1 — Idle Hover / Orbital Space Data Center Dock Pose
  // --------------------------------------------------------------------------
  function updateIdlePose({ dt, t, idlePose, chargeProgress }) {
    studioGroup.visible = true;
    droneRig.visible = true;
    droneRig.scale.setScalar(0.88);
    setSkidsRetract(0.0);

    const isSpaceDock = Boolean(idlePose && idlePose.inSpace);
    const propBlend = isSpaceDock ? 0.0 : 1.0;
    // Gentle standby plasma chamber glow while charging in orbital bay
    const idleJetPreGlow = isSpaceDock ? chargeProgress * 0.14 : 0.0;
    setPropulsionState(idleJetPreGlow, propBlend, t, 1.0);

    // In vacuum of Space Data Center, propellers stay cleanly stowed inside sealed ducts
    const idleSpin = isSpaceDock ? 0.0 : 18.0 + chargeProgress * 28.0;
    for (let ip = 0; ip < droneProps.length; ip++) {
      droneProps[ip].angle += dt * idleSpin * droneProps[ip].spinDir;
      droneProps[ip].hub.rotation.y = droneProps[ip].angle;
      droneProps[ip].blurMat.opacity = isSpaceDock ? 0.0 : 0.24 + chargeProgress * 0.30;
    }

    droneRig.rotation.order = 'YXZ';
    droneRig.position.copy(idlePose.dronePos);
    droneRig.rotation.set(idlePose.droneRotX, idlePose.droneRotY, idlePose.droneRotZ);

    droneAmbientLight.color.setHex(isSpaceDock ? 0x38bdf8 : 0x88bce8);
    droneAmbientLight.intensity = isSpaceDock ? 0.58 : 0.42;

    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      cloudRushPlanes[rc].scale.setScalar(0.0001);
    }
    updateAmbientPulse({ t, chargeProgress, isIdle: true, visFactor: 1.0 });
  }

  // --------------------------------------------------------------------------
  // 4I. Phase A2 — Orbital Release -> Rear (-Z) Plasma Jet Dive -> Propeller Morph
  // --------------------------------------------------------------------------
  function updateTakeoffPose({ dt, t, takeoffData, camPos }) {
    studioGroup.visible = true;
    droneRig.visible = true;
    droneRig.scale.setScalar(0.88);

    // Default values preserve 100% backward compatibility with legacy Everest takeoff
    const jetPower =
      typeof takeoffData.jetPower === 'number' ? takeoffData.jetPower : 0.0;
    const propBlend =
      typeof takeoffData.propBlend === 'number' ? takeoffData.propBlend : 1.0;
    const effectiveRpm =
      (typeof takeoffData.rpm === 'number' ? takeoffData.rpm : 1.0) * propBlend;

    setPropulsionState(jetPower, propBlend, t, 1.0);

    // Spin 4 Scimitar propellers smoothly as the aero-iris shutters open in atmosphere
    const spinSpeed = effectiveRpm * 76.0;
    for (let pIdx = 0; pIdx < droneProps.length; pIdx++) {
      droneProps[pIdx].angle += dt * spinSpeed * droneProps[pIdx].spinDir;
      droneProps[pIdx].hub.rotation.y = droneProps[pIdx].angle;
      droneProps[pIdx].blurMat.opacity = Math.min(0.86, effectiveRpm * 0.86);
    }

    droneRig.position.copy(takeoffData.dronePos);
    setSkidsRetract(takeoffData.skidsRetract);

    // Precision rock-steady orientation: either direct look-aligned tangent (orbital dive)
    // or Euler takeoff + smooth slerp into Everest corridor alignment (ZERO shake!)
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

    // Keep optical pod level & steady during atmospheric dive
    if (droneOpticalPod) {
      droneOpticalPod.rotation.x = -0.06 * propBlend;
      droneOpticalPod.rotation.z = 0.0;
    }

    // Dynamic ambient under-glow: plasma cyan in orbit -> warm sunset snow bounce over Everest
    if (jetPower > 0.2) {
      droneAmbientLight.color.setHex(0x38bdf8);
      droneAmbientLight.intensity = 0.52 + jetPower * 0.45;
    } else {
      droneAmbientLight.color.setHex(0x88bce8);
      droneAmbientLight.intensity = 0.44;
    }

    // Spawn sleek ionized plasma exhaust trail behind -Z nozzles during orbital burn
    updateTrailPool({
      dt,
      spawnActive: jetPower > 0.25,
      spawnInterval: 0.42,
      isPlasmaMode: true,
      camPos
    });

    // Cloud rush speed-veil planes during stratosphere breach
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
  // 4J. Phase B — Seamless Handoff & Everest Cinema Flight (100% Propellers)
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
    setPropulsionState(0.0, 1.0, 0.0, 1.0);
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
    // Keep plasma jets cleanly off and all 4 Scimitar rotors fully deployed during Everest flight
    const visFactor = showFlyingDrone ? Math.max(0, Math.min(1, droneVisibleFactor)) : 0.0;
    setPropulsionState(0.0, 1.0, t, visFactor);

    // Only unmount well after impact (p >= 0.76) -> ZERO WebGPU render-list rebuild during FPV or impact!
    droneRig.visible = showFlyingDrone;

    if (auroraEnv > 0.25) {
      droneAmbientLight.color.setHex(0x5eead4);
      droneAmbientLight.intensity = 0.64 * visFactor;
    } else {
      droneAmbientLight.color.setHex(0x88bce8);
      droneAmbientLight.intensity = 0.44 * visFactor;
    }

    // Continuous smooth position & attitude tracking (even when scaled to 0.0001 inside FPV)
    const jumpReset = droneSmoothPos.distanceTo(droneWorldPos) > 18.0;
    const dronePosLerp = jumpReset ? 1.0 : 1 - Math.exp(-dt * 8.2);
    droneSmoothPos.lerp(droneWorldPos, dronePosLerp);
    droneSmoothLook.lerp(droneLookTarget, jumpReset ? 1.0 : 1 - Math.exp(-dt * 7.5));

    const rawTurn = droneLookTarget.x - droneWorldPos.x;
    const targetBank = Math.max(-0.34, Math.min(0.34, -rawTurn * 0.14));
    const targetPitch =
      activeShot === 'impact' ? 0.24 : 0.14 + Math.min(0.10, scrollVel * 1.6);

    droneSmoothBank += (targetBank - droneSmoothBank) * (1 - Math.exp(-dt * 5.2));
    droneSmoothPitch += (targetPitch - droneSmoothPitch) * (1 - Math.exp(-dt * 5.2));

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

    // Scale smoothly down to 0.0001 instead of toggling .visible during FPV or fusion
    droneRig.scale.setScalar(Math.max(0.0001, droneScaleTarget));

    if (visFactor > 0.01) {
      for (let dp = 0; dp < droneProps.length; dp++) {
        droneProps[dp].angle += dt * 76.0 * droneProps[dp].spinDir;
        droneProps[dp].hub.rotation.y = droneProps[dp].angle;
        droneProps[dp].blurMat.opacity = 0.86 * visFactor;
      }
      if (droneOpticalPod) {
        droneOpticalPod.rotation.x = -droneSmoothPitch * 0.78;
        droneOpticalPod.rotation.z = -droneSmoothBank * 0.78;
      }
    }

    // Spawn rotor vapor sprites only when visibly flying outside FPV, keeping pool mounted permanently
    updateTrailPool({
      dt,
      spawnActive: visFactor > 0.35 && activeShot !== 'fpv',
      spawnInterval: 0.26,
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
      hexTex.dispose();
      glowTex.dispose();
      blurTex.dispose();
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
