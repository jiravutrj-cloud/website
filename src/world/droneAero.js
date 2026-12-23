/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/droneAero.js (Module 6 of 10 — AERO-AI X1 Parametric Drone)
 * Purpose : Builds the sculpted Pearl Ceramic AERO-AI X1 drone, retractable
 *           4-point landing skids, Himalayan HDR-like environment reflection,
 *           TSL radial-soft launch cloud planes (zero rectangular edges), and
 *           a WebGPU-safe camera-faded rotor vapor wake pool.
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
  vec2,
  vec3,
  float,
  length,
  smoothstep,
  sin,
  cos,
  dot,
  fract,
  floor,
  mix
} from 'three/tsl';

// ============================================================================
// 1. PROCEDURAL HIMALAYAN ENV MAP & SHARED MICRO-TECH TEXTURES
// ============================================================================

/**
 * Generates an equirectangular Himalayan sunset, stratospheric cobalt & glacier
 * bounce reflection map. WebGPURenderer auto-caches PMREM internally.
 * @returns {THREE.CanvasTexture}
 */
export function createHimalayanEnvMap() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const ctx = cv.getContext('2d');

  // Vertical sky-to-glacier atmosphere gradient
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

  // Warm Everest Sunset Alpenglow along +X horizon
  const sunGlow = ctx.createRadialGradient(768, 236, 12, 768, 236, 256);
  sunGlow.addColorStop(0.00, 'rgba(255, 228, 198, 0.96)');
  sunGlow.addColorStop(0.28, 'rgba(246, 172, 126, 0.72)');
  sunGlow.addColorStop(0.65, 'rgba(182, 128, 134, 0.25)');
  sunGlow.addColorStop(1.00, 'rgba(30, 62, 114, 0.0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, 1024, 512);

  // Cool glacier snow upward bounce light on lower hemisphere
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

/**
 * Generates a radial soft glow texture (exported for reuse across world modules).
 * @returns {THREE.CanvasTexture}
 */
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

// ============================================================================
// 2. TSL RADIAL-SOFT CLOUD PLANE (WEBGPU NATIVE • ZERO RECTANGULAR EDGES)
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

function createLaunchCloudRushPlane(w, h, tintHex, seedVal) {
  const uTime = uniform(0.0);
  const uOpacity = uniform(0.0);
  const uSeed = uniform(seedVal);
  const uColor = uniform(new THREE.Color(tintHex));

  const pUv = uv();
  const centered = pUv.sub(vec2(0.5, 0.5)).mul(vec2(1.0, 1.15));
  // Ascending smoothstep + 1.0 - ... guarantees 0.0 alpha cleanly before edges on ALL GPUs
  const radialFade = float(1.0).sub(smoothstep(0.06, 0.46, length(centered)));

  const flow1 = pUv.mul(3.6).add(vec2(uTime.mul(0.11).add(uSeed.mul(2.3)), uTime.mul(-0.03)));
  const flow2 = pUv.mul(7.1).add(vec2(uTime.mul(-0.07).add(uSeed), uTime.mul(0.04)));
  const n = tslValueNoise(flow1).mul(0.65).add(tslValueNoise(flow2).mul(0.35));

  const softMask = radialFade.mul(radialFade).mul(smoothstep(0.24, 0.78, n));
  const finalAlpha = softMask.mul(uOpacity);

  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  mat.colorNode = uColor;
  mat.opacityNode = finalAlpha;

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.visible = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  mesh.userData = { uTime, uOpacity };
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

// ============================================================================
// 4. AERO-AI X1 DRONE CONTROLLER FACTORY
// ============================================================================

/**
 * Builds and attaches the AERO-AI X1 drone, launch cloud rush planes, and
 * WebGPU-safe volumetric rotor vapor wake into the active scene.
 * @param {{ scene: THREE.Scene }} params
 */
export function createAeroDrone({ scene }) {
  // Attach physically-grounded Himalayan environment reflection map
  const envTex = createHimalayanEnvMap();
  scene.environment = envTex;

  const studioGroup = new THREE.Group();
  scene.add(studioGroup);

  // Launch cloud rush planes (WebGPU TSL radial fade)
  const cloudRushPlanes = [];
  for (let cr = 0; cr < 5; cr++) {
    const cp = createLaunchCloudRushPlane(14 + cr * 2.5, 8 + cr * 1.6, 0xeef5fc, cr * 1.3 + 0.5);
    studioGroup.add(cp);
    cloudRushPlanes.push(cp);
  }

  // Main AERO-AI X1 Rig
  const droneRig = new THREE.Group();
  scene.add(droneRig);

  const hexTex = createMicroHexCarbonTex();
  const glowTex = createSoftGlowTex();
  const blurTex = createPropBlurTex();

  // Aerospace Pearl Ceramic & Carbon PBR Materials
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

  const droneAiMats = [matAiCyan];
  const droneGlowSprites = [];
  const droneProps = [];
  const droneSkids = [];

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
  // 4A. Manta Sculpted Unibody Fuselage & Neural Visor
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

  // Dorsal AI Spine & Neural Core Dome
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

  // Twin Rear Tail Fins & Luminous Brake Light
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
  // 4B. Four Gull-Wing Arms + Shrouded Ducted Thrusters + Retractable Skids
  // --------------------------------------------------------------------------
  const ductGeo = createAeroDuctShroudGeo();
  const bladeCW = createScimitarBladeGeo(1);
  const bladeCCW = createScimitarBladeGeo(-1);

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

    // Retractable Landing Skid (Folds Flush Into Duct Upon Takeoff)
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

    // 3-Blade Scimitar Impeller + Motion-Blur Disc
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

    droneProps.push({ hub, blurMat, spinDir: sp.spin, angle: Math.random() * 6.28 });
    addHalo(dg, 0, -0.04, 0, 0.92, 0.34, 0.34, false);
  }

  // --------------------------------------------------------------------------
  // 4C. Spherical AI Optical Cinema Pod Under-Chin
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

  // Local Glacier Bounce & Navigation Accent Lights
  const droneAmbientLight = new THREE.PointLight(0x7cb2e8, 0.44, 5.5, 2.0);
  droneAmbientLight.position.set(0, -0.68, 0.10);
  droneRig.add(droneAmbientLight);

  const droneFrontLight = new THREE.PointLight(0x22d3ee, 0.56, 3.6, 2.0);
  droneFrontLight.position.set(0, 0.08, 1.18);
  droneRig.add(droneFrontLight);

  const droneTailLight = new THREE.PointLight(0xf43f5e, 0.52, 3.5, 2.0);
  droneTailLight.position.set(0, 0.11, -1.16);
  droneRig.add(droneTailLight);

  // Enable Real-Time 2048px Self-Shadowing Across Hull, Arms, Shrouds & Pod
  droneRig.traverse((obj) => {
    if (obj && obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  // --------------------------------------------------------------------------
  // 4D. WebGPU-Safe Rotor Vapor Wake (Sprite Pool — Avoids WebGPU 1px Point Cap)
  // --------------------------------------------------------------------------
  const trailGroup = new THREE.Group();
  trailGroup.visible = false;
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
    sp.visible = false;
    sp.position.set(0, -9999, 0);
    trailGroup.add(sp);
    trailSprites.push({ sprite: sp, mat: spMat, life: 0.0, maxLife: 0.95 });
  }

  // Smooth Kinematics State
  const droneSmoothPos = new THREE.Vector3(1.12, 16.15, 96.6);
  const droneSmoothLook = new THREE.Vector3(0, 14, 70);
  const droneLastTrailPos = droneSmoothPos.clone();
  const droneDummy = new THREE.Object3D();
  let droneSmoothBank = 0.0;
  let droneSmoothPitch = 0.14;
  let droneLastTrailDist = 0.0;

  droneRig.position.copy(droneSmoothPos);
  droneRig.rotation.set(0.04, 0.08, 0);
  droneRig.scale.setScalar(0.88);

  // --------------------------------------------------------------------------
  // 4E. Drone Kinematics & Animation Helpers
  // --------------------------------------------------------------------------
  function setSkidsRetract(retract01) {
    const r = Math.max(0, Math.min(1, retract01));
    for (let i = 0; i < droneSkids.length; i++) {
      const sk = droneSkids[i];
      sk.pivot.rotation.z = -sk.sx * r * 1.48;
      sk.pivot.rotation.x = sk.sz * r * 0.35;
      sk.pivot.position.y = -0.072 + r * 0.044;
      sk.pivot.scale.setScalar(1.0 - r * 0.56);
      sk.pivot.visible = r < 0.96;
    }
  }

  function resetTrail() {
    droneLastTrailDist = 0;
    for (let i = 0; i < trailSprites.length; i++) {
      trailSprites[i].life = 0;
      trailSprites[i].sprite.visible = false;
      trailSprites[i].mat.opacity = 0;
    }
  }

  function updateAmbientPulse({ t, chargeProgress = 1.0, isIdle = false }) {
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
      droneAiMats[am].emissiveIntensity = emissiveGoal;
    }
    for (let gi = 0; gi < droneGlowSprites.length; gi++) {
      const gs = droneGlowSprites[gi];
      const pulseK = 0.74 + 0.26 * Math.sin(t * 3.2 + gs.phase);
      gs.sprite.material.opacity = gs.baseOp * pulseK;
      const scK = 0.92 + pulseK * 0.20;
      gs.sprite.scale.set(gs.baseSx * scK, gs.baseSy * scK, 1);
    }
  }

  function updateIdlePose({ dt, t, idlePose, chargeProgress }) {
    studioGroup.visible = true;
    droneRig.visible = true;
    droneRig.scale.setScalar(0.88);
    trailGroup.visible = false;
    setSkidsRetract(0.0);

    const idleSpin = 18.0 + chargeProgress * 28.0;
    for (let ip = 0; ip < droneProps.length; ip++) {
      droneProps[ip].angle += dt * idleSpin * droneProps[ip].spinDir;
      droneProps[ip].hub.rotation.y = droneProps[ip].angle;
      droneProps[ip].blurMat.opacity = 0.24 + chargeProgress * 0.30;
    }

    droneRig.rotation.order = 'YXZ';
    droneRig.position.copy(idlePose.dronePos);
    droneRig.rotation.set(idlePose.droneRotX, idlePose.droneRotY, idlePose.droneRotZ);

    droneAmbientLight.color.setHex(0x88bce8);
    droneAmbientLight.intensity = 0.42;

    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      cloudRushPlanes[rc].visible = false;
    }
    updateAmbientPulse({ t, chargeProgress, isIdle: true });
  }

  function updateTakeoffPose({ dt, t, takeoffData }) {
    studioGroup.visible = true;
    droneRig.visible = true;
    trailGroup.visible = false;

    const spinSpeed = takeoffData.rpm * 72.0;
    for (let pIdx = 0; pIdx < droneProps.length; pIdx++) {
      droneProps[pIdx].angle += dt * spinSpeed * droneProps[pIdx].spinDir;
      droneProps[pIdx].hub.rotation.y = droneProps[pIdx].angle;
      droneProps[pIdx].blurMat.opacity = Math.min(0.88, takeoffData.rpm * 0.88);
    }

    droneRig.rotation.order = 'YXZ';
    droneRig.position.copy(takeoffData.dronePos);

    droneDummy.position.copy(takeoffData.droneAnchorTarget);
    droneDummy.lookAt(takeoffData.droneLookTarget);
    droneDummy.rotateX(0.14);

    droneRig.rotation.set(takeoffData.pitchRad, takeoffData.yawRad, takeoffData.rollRad);
    setSkidsRetract(takeoffData.skidsRetract);

    if (takeoffData.alignK > 0.001) {
      droneRig.quaternion.slerp(droneDummy.quaternion, takeoffData.alignK);
    }

    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      const rp = cloudRushPlanes[rc];
      rp.visible = takeoffData.cloudRushEnv > 0.01;
      rp.position.set(
        1.2 + (rc - 2) * 1.8,
        14.5 + (rc - 2) * 0.6,
        86.0 - rc * 2.5 + takeoffData.moveEase * 12.0
      );
      rp.userData.uTime.value = t;
      rp.userData.uOpacity.value = takeoffData.cloudRushEnv * Math.max(0.04, 0.20 - rc * 0.03);
    }

    updateAmbientPulse({ t, chargeProgress: 1.0, isIdle: false });
  }

  function handoffToCinema(initialLook) {
    studioGroup.visible = false;
    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      cloudRushPlanes[rc].visible = false;
    }
    droneRig.visible = true;
    droneRig.scale.setScalar(0.88);
    droneSmoothPos.copy(droneRig.position);
    droneLastTrailPos.copy(droneRig.position);
    if (initialLook) droneSmoothLook.copy(initialLook);
    droneSmoothBank = 0.0;
    droneSmoothPitch = 0.14;
    setSkidsRetract(1.0);
    resetTrail();
    trailGroup.visible = true;
  }

  function updateCinemaPose({
    dt,
    t,
    activeShot,
    showFlyingDrone,
    droneWorldPos,
    droneLookTarget,
    droneScaleTarget,
    camPos,
    scrollVel,
    auroraEnv
  }) {
    setSkidsRetract(1.0);
    droneRig.visible = showFlyingDrone;
    const trailActive = showFlyingDrone && activeShot !== 'fpv';
    trailGroup.visible = trailActive;

    // Adapt under-hull bounce glow during Polar Aurora act
    if (auroraEnv > 0.25) {
      droneAmbientLight.color.setHex(0x5eead4);
      droneAmbientLight.intensity = 0.64;
    } else {
      droneAmbientLight.color.setHex(0x88bce8);
      droneAmbientLight.intensity = 0.44;
    }

    if (showFlyingDrone) {
      for (let dp = 0; dp < droneProps.length; dp++) {
        droneProps[dp].angle += dt * 76.0 * droneProps[dp].spinDir;
        droneProps[dp].hub.rotation.y = droneProps[dp].angle;
        droneProps[dp].blurMat.opacity = 0.86;
      }

      droneRig.scale.setScalar(droneScaleTarget);
      const jumpReset = droneSmoothPos.distanceTo(droneWorldPos) > 14.0;
      const dronePosLerp = jumpReset ? 1.0 : 1 - Math.exp(-dt * 8.5);
      droneSmoothPos.lerp(droneWorldPos, dronePosLerp);
      droneSmoothLook.lerp(droneLookTarget, jumpReset ? 1.0 : 1 - Math.exp(-dt * 7.8));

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
        droneRig.quaternion.slerp(droneDummy.quaternion, 1 - Math.exp(-dt * 8.2));
      }

      if (droneOpticalPod) {
        droneOpticalPod.rotation.x = -droneSmoothPitch * 0.78;
        droneOpticalPod.rotation.z = -droneSmoothBank * 0.78;
      }

      // Spawn WebGPU-safe soft vapor wake sprites behind the twin rotor pairs
      if (trailActive) {
        droneLastTrailDist += droneSmoothPos.distanceTo(droneLastTrailPos);
        droneLastTrailPos.copy(droneSmoothPos);
        if (droneLastTrailDist >= 0.26) {
          droneLastTrailDist = 0;
          const slot = trailSprites[trailCursor];
          trailCursor = (trailCursor + 1) % TRAIL_POOL_SIZE;
          slot.life = slot.maxLife;
          slot.sprite.visible = true;
          slot.sprite.position.set(
            droneSmoothPos.x + (Math.random() - 0.5) * 0.44,
            droneSmoothPos.y + (Math.random() - 0.5) * 0.12,
            droneSmoothPos.z + (Math.random() - 0.5) * 0.30
          );
          slot.sprite.scale.setScalar(0.32);
        }
      }
    }

    // Update & camera-fade active vapor wake sprites (zero giant near-lens dots!)
    if (trailGroup.visible) {
      for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
        const slot = trailSprites[i];
        if (slot.life <= 0) continue;
        slot.life -= dt;
        if (slot.life <= 0) {
          slot.sprite.visible = false;
          slot.mat.opacity = 0;
          continue;
        }
        const age01 = 1.0 - slot.life / slot.maxLife;
        const distCam = camPos ? slot.sprite.position.distanceTo(camPos) : 12.0;
        // Fade cleanly if camera flies close to wake
        const nearFade = Math.max(0, Math.min(1, (distCam - 2.6) / 3.8));
        const farFade = 1.0 - Math.max(0, Math.min(1, (distCam - 22.0) / 55.0));
        const lifeAlpha = Math.sin(age01 * Math.PI) * 0.28;
        slot.mat.opacity = lifeAlpha * nearFade * farFade;
        slot.sprite.scale.setScalar(0.28 + age01 * 0.62);
      }
    }

    updateAmbientPulse({ t, chargeProgress: 1.0, isIdle: false });
  }

  function getTelemetryState() {
    return {
      bank: droneSmoothBank,
      pitch: droneSmoothPitch,
      position: droneRig.position
    };
  }

  function dispose() {
    try {
      envTex.dispose();
      hexTex.dispose();
      glowTex.dispose();
      blurTex.dispose();
    } catch (_) {}
  }

  return {
    droneRig,
    studioGroup,
    envTex,
    glowTex,
    setSkidsRetract,
    resetTrail,
    handoffToCinema,
    updateIdlePose,
    updateTakeoffPose,
    updateCinemaPose,
    getTelemetryState,
    dispose
  };
}
