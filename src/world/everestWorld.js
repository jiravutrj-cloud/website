/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/everestWorld.js (Module 7 of 10 — 100% Complete Standalone)
 * Build   : BUILD 20:15 (?v=20261229-1310 — Sunlit 1989 Origami Dart, Zero-Recompile
 *           Permanent Impact PointLight, 5-Layer Atmosphere & TSL Cloud Deck)
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
  texture,
  positionLocal,
  positionWorld,
  normalWorld,
  cameraPosition,
  vec2,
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
  exp,
  max,
  length
} from 'three/tsl';

// ============================================================================
// 1. SPATIAL CONSTANTS & 5-LAYER ATMOSPHERIC TITLE SPECIFICATIONS
// ============================================================================
const GRAZING_START = new THREE.Vector3(16.9, 161.2, 114.0);
const GRAZING_END = new THREE.Vector3(0.0, 14.2, -148.0);
const GRAZING_DIR = new THREE.Vector3().subVectors(GRAZING_END, GRAZING_START).normalize();
const GRAZING_BACK = GRAZING_DIR.clone().negate();

const LAYER_TITLE_SPECS = Object.freeze([
  {
    sCenter: 0.315,
    pCenter: 0.070,
    title: 'ORGAN CLOUD 2.0',
    sub: 'LAYER 01 • EXOSPHERE (500 KM) • RAJAVITHI COE 1989 → 2027',
    accentCss: '#7dd3fc'
  },
  {
    sCenter: 0.460,
    pCenter: 0.205,
    title: 'WEBSITE',
    sub: 'LAYER 02 • THERMOSPHERE (240 KM) • AURORA & OBSERVATORY',
    accentCss: '#34d399'
  },
  {
    sCenter: 0.605,
    pCenter: 0.340,
    title: 'ANATOMY',
    sub: 'LAYER 03 • MESOSPHERE (72 KM) • 3D EIGHT-ORGAN EXPLORER',
    accentCss: '#fbbf24'
  },
  {
    sCenter: 0.750,
    pCenter: 0.475,
    title: 'AI SKILL LAB',
    sub: 'LAYER 04 • STRATOSPHERE (28 KM) • OZONE & SMART ACADEMY',
    accentCss: '#38bdf8'
  },
  {
    sCenter: 0.885,
    pCenter: 0.600,
    title: 'PROGRAM',
    sub: 'LAYER 05 • TROPOSPHERE (8.8 KM) • CLOUD DECK → GIFT OF LIFE',
    accentCss: '#e0f2fe'
  }
]);

const tslRevSmoothEverest = (lo, hi, x) => float(1.0).sub(smoothstep(lo, hi, x));

// ============================================================================
// 2. DETERMINISTIC MATH & NOISE HELPERS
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

function noise2D(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy * (1.0 - ux) + (d - b) * ux * uy;
}

function fbm2D(xIn, yIn, octaves = 4) {
  let x = xIn;
  let y = yIn;
  let val = 0.0;
  let amp = 0.52;
  for (let i = 0; i < octaves; i++) {
    val += noise2D(x, y) * amp;
    const nx = x * 1.94 - y * 0.68 + 3.7;
    const ny = x * 0.68 + y * 1.94 + 5.9;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return val;
}

function evalGrazingPoint(sIn, outVec = new THREE.Vector3()) {
  const s = clamp01(sIn);
  return outVec.lerpVectors(GRAZING_START, GRAZING_END, s);
}

// ============================================================================
// 3. PROCEDURAL TEXTURES & MOUNT EVEREST ALPINE MASSIF
// ============================================================================
function createAnamorphicFlareTexEverest() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  const hg = ctx.createLinearGradient(0, 32, 256, 32);
  hg.addColorStop(0.00, 'rgba(125,211,252,0.0)');
  hg.addColorStop(0.50, 'rgba(255,255,255,1.0)');
  hg.addColorStop(1.00, 'rgba(125,211,252,0.0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 26, 256, 12);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createVolumetricCloudDeckTex(size = 256) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const n1 = fbm2D(u * 8.0, v * 8.0, 4);
      const n2 = fbm2D(u * 18.0 + 4.2, v * 18.0 - 2.7, 3);
      const idx = (y * size + x) * 4;
      d[idx] = Math.round(clamp01(n1) * 255);
      d[idx + 1] = Math.round(clamp01(n2) * 255);
      d[idx + 2] = Math.round(clamp01(n1 * 0.6 + n2 * 0.4) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createCloudBillowTex() {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(255,255,255,0.92)');
  g.addColorStop(0.55, 'rgba(220,238,255,0.45)');
  g.addColorStop(1.0, 'rgba(220,238,255,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createEverestMassif(isMobile = false) {
  const seg = isMobile ? 48 : 84;
  const geo = new THREE.PlaneGeometry(460, 320, seg, seg);
  geo.rotateX(-Math.PI * 0.5);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const dist = Math.hypot(x / 230, (z - 96) / 160);
    const ridge = fbm2D(x * 0.022 + 2.4, z * 0.022 - 1.7, 4);
    const peak = Math.exp(-((x * x) / 3800 + ((z - 92) * (z - 92)) / 3200)) * 24.0;
    const edgeDrop = 1.0 - smoother01((dist - 0.58) / 0.42);
    const y = (-2.0 + ridge * 19.0 + peak) * edgeDrop - 6.0 * (1.0 - edgeDrop);
    pos.setY(i, y);
  }
  geo.computeVertexNormals();

  const uHazeCol = uniform(new THREE.Color(0xdce8f4));
  const uHazeStrength = uniform(0.62);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xdbe7f2,
    roughness: 0.88,
    metalness: 0.04,
    flatShading: false
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0, 96);

  return {
    mesh,
    uHazeCol,
    uHazeStrength,
    readyPromise: Promise.resolve(),
    dispose() {
      geo.dispose();
      mat.dispose();
    }
  };
}

// ============================================================================
// 4. 1989 ORIGAMI PAPER AIRPLANE (SUNLIT CLASSIC DART + CCW NORMALS)
// ============================================================================
function createOrigamiPaperAirplane() {
  const group = new THREE.Group();
  group.visible = false;
  group.scale.setScalar(0.0001);

  const verts = new Float32Array([
    // Left main wing panel (+Y sunlit)
     0.00,  0.03,  1.86,  -0.11,  0.01, -1.06,  -0.88,  0.17, -1.16,
    // Right main wing panel (+Y sunlit)
     0.00,  0.03,  1.86,   0.88,  0.17, -1.16,   0.11,  0.01, -1.06,
    // Left upturned wingtip fold
    -0.52,  0.10,  0.08,  -0.88,  0.17, -1.16,  -0.96,  0.27, -1.18,
    // Right upturned wingtip fold
     0.52,  0.10,  0.08,   0.96,  0.27, -1.18,   0.88,  0.17, -1.16,
    // Left inner valley wall
     0.00,  0.03,  1.86,   0.00, -0.05, -0.96,  -0.11,  0.01, -1.06,
    // Right inner valley wall
     0.00,  0.03,  1.86,   0.11,  0.01, -1.06,   0.00, -0.05, -0.96,
    // Left keel face
     0.00,  0.03,  1.86,  -0.01, -0.26, -0.84,  -0.11,  0.01, -1.06,
    // Right keel face
     0.00,  0.03,  1.86,   0.11,  0.01, -1.06,   0.01, -0.26, -0.84,
    // Left nose fold layer
     0.00,  0.025, 1.85,  -0.46,  0.085, -0.42,  -0.12,  0.005, -0.68,
    // Right nose fold layer
     0.00,  0.025, 1.85,   0.12,  0.005, -0.68,   0.46,  0.085, -0.42
  ]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.computeVertexNormals();

  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xfffdf8,
    emissive: 0xcbe4f8,
    emissiveIntensity: 0.16,
    roughness: 0.56,
    metalness: 0.02,
    side: THREE.DoubleSide,
    flatShading: true
  });
  const mesh = new THREE.Mesh(geo, paperMat);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  group.add(mesh);

  const edgeMat = new THREE.LineBasicMaterial({
    color: 0x64748b,
    transparent: true,
    opacity: 0.36
  });
  const creaseEdges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 6), edgeMat);
  group.add(creaseEdges);

  return { group, geo, paperMat, edgeMat };
}

// ============================================================================
// 5. ZERO-STUTTER HIMALAYAN SNOWFLAKES & BLIZZARD STREAK SYSTEM
// ============================================================================
function buildSnowAndBlizzardSystem(glowTex, isMobile = false) {
  const group = new THREE.Group();
  group.visible = false;

  const flakeCount = isMobile ? 110 : 220;
  const flakeGeo = new THREE.PlaneGeometry(0.32, 0.32);
  const flakeMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const flakeInst = new THREE.InstancedMesh(flakeGeo, flakeMat, flakeCount);
  flakeInst.frustumCulled = false;
  group.add(flakeInst);

  const streakCount = isMobile ? 42 : 84;
  const streakGeo = new THREE.PlaneGeometry(1.45, 0.055);
  streakGeo.rotateZ(0.20);
  const streakMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe6f4ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const streakInst = new THREE.InstancedMesh(streakGeo, streakMat, streakCount);
  streakInst.frustumCulled = false;
  group.add(streakInst);

  const flakeSeeds = [];
  for (let i = 0; i < flakeCount; i++) {
    flakeSeeds.push({
      ox: (hash2D(i, 1.3) - 0.5) * 34.0,
      oy: (hash2D(i, 2.7) - 0.5) * 18.0,
      oz: (hash2D(i, 4.1) - 0.5) * 30.0,
      spdY: 0.9 + hash2D(i, 5.9) * 1.6,
      driftX: 0.6 + hash2D(i, 7.3) * 1.4,
      sc: 0.45 + hash2D(i, 8.9) * 1.15,
      phase: hash2D(i, 9.7) * Math.PI * 2.0
    });
  }

  const streakSeeds = [];
  for (let i = 0; i < streakCount; i++) {
    streakSeeds.push({
      ox: (hash2D(i + 500, 1.9) - 0.5) * 30.0,
      oy: (hash2D(i + 500, 3.3) - 0.5) * 14.0,
      oz: (hash2D(i + 500, 5.7) - 0.5) * 24.0,
      spd: 14.0 + hash2D(i + 500, 7.1) * 16.0,
      sc: 0.65 + hash2D(i + 500, 9.3) * 1.1
    });
  }

  const dummy = new THREE.Object3D();
  const billMat4 = new THREE.Matrix4();
  const billQuat = new THREE.Quaternion();
  const upVec = new THREE.Vector3(0, 1, 0);

  return {
    group,
    update(t, cameraPos, anchorPos, blizzardIntensity = 0.0, active = false) {
      if (!active || !cameraPos || !anchorPos) {
        group.visible = false;
        return;
      }
      group.visible = true;

      const blz = clamp01(blizzardIntensity);
      billMat4.lookAt(cameraPos, anchorPos, upVec);
      billQuat.setFromRotationMatrix(billMat4);

      flakeMat.opacity = 0.52 + blz * 0.34;
      for (let i = 0; i < flakeCount; i++) {
        const f = flakeSeeds[i];
        const wrapX = ((((f.ox + t * (f.driftX + blz * 6.5)) % 34.0) + 51.0) % 34.0) - 17.0;
        const wrapY = ((((f.oy - t * (f.spdY + blz * 2.2)) % 18.0) + 27.0) % 18.0) - 9.0;
        const wrapZ = ((((f.oz + Math.sin(t + f.phase) * 0.8) % 30.0) + 45.0) % 30.0) - 15.0;
        dummy.position.set(anchorPos.x + wrapX, anchorPos.y + wrapY, anchorPos.z + wrapZ);
        dummy.quaternion.copy(billQuat);
        dummy.scale.setScalar(f.sc * (0.85 + blz * 0.35));
        dummy.updateMatrix();
        flakeInst.setMatrixAt(i, dummy.matrix);
      }
      flakeInst.instanceMatrix.needsUpdate = true;

      streakInst.visible = blz > 0.04;
      if (streakInst.visible) {
        streakMat.opacity = blz * 0.28;
        for (let i = 0; i < streakCount; i++) {
          const s = streakSeeds[i];
          const wx = ((((s.ox + t * s.spd) % 30.0) + 45.0) % 30.0) - 15.0;
          const wy = ((((s.oy - t * (3.2 + blz * 5.2)) % 14.0) + 21.0) % 14.0) - 7.0;
          dummy.position.set(anchorPos.x + wx, anchorPos.y + wy, anchorPos.z + s.oz);
          dummy.quaternion.copy(billQuat);
          dummy.scale.set(s.sc * (0.70 + blz * 0.65), s.sc, 1.0);
          dummy.updateMatrix();
          streakInst.setMatrixAt(i, dummy.matrix);
        }
        streakInst.instanceMatrix.needsUpdate = true;
      }
    },
    dispose() {
      flakeGeo.dispose();
      flakeMat.dispose();
      streakGeo.dispose();
      streakMat.dispose();
    }
  };
}

// ============================================================================
// 6. CONTINUOUS TSL SKY DOME, 5 LAYER TITLES, PHENOMENA, LASER & CLOUD DECK
// ============================================================================
function buildContinuousSkyDome() {
  const uZenithCol = uniform(new THREE.Color(0x6fa8dc));
  const uHorizonCol = uniform(new THREE.Color(0xdce8f4));
  const uNadirCol = uniform(new THREE.Color(0x88a8c8));
  const uSunGlowStr = uniform(0.65);

  const sunDirConst = new THREE.Vector3(0.76, 0.27, -0.34).normalize();
  const geo = new THREE.SphereGeometry(960.0, 48, 32);
  let mat;
  let isTsl = false;
  try {
    const dir = normalize(positionLocal);
    const y = dir.y;
    const upperT = pow(clamp(y, 0.0, 1.0), float(0.62));
    const lowerT = pow(clamp(y.negate(), 0.0, 1.0), float(0.75));
    const skyFull = mix(mix(uHorizonCol, uZenithCol, upperT), uNadirCol, lowerT);
    const sunDot = max(float(0.0), dot(dir, vec3(sunDirConst.x, sunDirConst.y, sunDirConst.z)));
    const sunHalo = pow(sunDot, float(18.0)).mul(0.28).add(pow(sunDot, float(180.0)).mul(0.55));
    mat = new THREE.MeshBasicNodeMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    mat.colorNode = skyFull.add(vec3(1.0, 0.94, 0.84).mul(sunHalo).mul(uSunGlowStr));
    isTsl = true;
  } catch (_) {
    mat = new THREE.MeshBasicMaterial({
      color: 0x0b1a36,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
  }

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;

  return {
    mesh,
    uZenithCol,
    uHorizonCol,
    uNadirCol,
    uSunGlowStr,
    isTsl,
    mat,
    dispose() {
      geo.dispose();
      mat.dispose();
    }
  };
}

function createGlassLayerTitleTex(titleStr, subStr, accentCss = '#7dd3fc') {
  const w = 1024;
  const h = 320;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  const bgGlow = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.48, w * 0.46);
  bgGlow.addColorStop(0.0, 'rgba(3, 10, 26, 0.34)');
  bgGlow.addColorStop(0.6, 'rgba(3, 10, 26, 0.14)');
  bgGlow.addColorStop(1.0, 'rgba(3, 10, 26, 0.0)');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, w, h);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '300 92px Montserrat, Anuphan, Inter, sans-serif';
  ctx.shadowColor = accentCss;
  ctx.shadowBlur = 24;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.98)';
  ctx.fillText(titleStr, w * 0.5, h * 0.42);

  ctx.shadowBlur = 12;
  const lg = ctx.createLinearGradient(w * 0.24, 0, w * 0.76, 0);
  lg.addColorStop(0.0, 'rgba(125,211,252,0.0)');
  lg.addColorStop(0.5, accentCss);
  lg.addColorStop(1.0, 'rgba(125,211,252,0.0)');
  ctx.fillStyle = lg;
  ctx.fillRect(w * 0.24, h * 0.62, w * 0.52, 2.5);

  ctx.shadowBlur = 10;
  ctx.shadowColor = 'rgba(2, 8, 24, 0.85)';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(224, 242, 254, 0.94)';
  ctx.fillText(subStr, w * 0.5, h * 0.76);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function buildLayerGlassTitles() {
  const group = new THREE.Group();
  group.visible = false;
  const dummyOrient = new THREE.Object3D();
  const panels = [];

  for (let i = 0; i < LAYER_TITLE_SPECS.length; i++) {
    const spec = LAYER_TITLE_SPECS[i];
    const tex = createGlassLayerTitleTex(spec.title, spec.sub, spec.accentCss);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false
    });
    const geo = new THREE.PlaneGeometry(18.0, 5.6);
    const mesh = new THREE.Mesh(geo, mat);
    const anchorPos = evalGrazingPoint(spec.sCenter);
    mesh.position.copy(anchorPos).add(new THREE.Vector3(0.0, 2.25, 0.0));
    dummyOrient.position.copy(mesh.position);
    dummyOrient.lookAt(mesh.position.clone().addScaledVector(GRAZING_BACK, 24.0));
    mesh.quaternion.copy(dummyOrient.quaternion);
    mesh.renderOrder = 8;
    mesh.frustumCulled = false;
    group.add(mesh);
    panels.push({ spec, mesh, mat, geo, tex, baseY: mesh.position.y });
  }

  return {
    group,
    panels,
    update(t, p, responsiveScale = 1.0) {
      const showAny = p < 0.70;
      group.visible = showAny;
      if (!showAny) return;
      for (let i = 0; i < panels.length; i++) {
        const pnl = panels[i];
        const distP = Math.abs(p - pnl.spec.pCenter);
        const vis = 1.0 - smoother01((distP - 0.032) / 0.068);
        const active = vis > 0.01;
        pnl.mesh.visible = active;
        if (active) {
          pnl.mat.opacity = vis * 0.96;
          pnl.mesh.scale.setScalar((0.94 + vis * 0.08) * responsiveScale);
          pnl.mesh.position.y = pnl.baseY + Math.sin(t * 0.8 + i) * 0.14;
        }
      }
    },
    dispose() {
      panels.forEach((pnl) => {
        pnl.geo.dispose();
        pnl.mat.dispose();
        pnl.tex.dispose();
      });
    }
  };
}

function buildAtmosphericLayerPhenomena(glowTex, isMobile = false) {
  const group = new THREE.Group();
  group.visible = false;

  const uTime = uniform(0.0);
  const uThermoOp = uniform(0.0);

  const starCount = isMobile ? 160 : 320;
  const starGeo = new THREE.PlaneGeometry(0.65, 0.65);
  const starMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const starInst = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starInst.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  starInst.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const tmpPt = new THREE.Vector3();
  for (let i = 0; i < starCount; i++) {
    const s = 0.16 + hash2D(i, 1.7) * 0.56;
    evalGrazingPoint(s, tmpPt);
    const ang = hash2D(i, 3.1) * Math.PI * 2.0;
    const rad = 14.0 + hash2D(i, 5.3) * 58.0;
    dummy.position.set(
      tmpPt.x + Math.cos(ang) * rad,
      tmpPt.y + Math.sin(ang) * rad * 0.8,
      tmpPt.z + (hash2D(i, 7.9) - 0.5) * 28.0
    );
    dummy.lookAt(dummy.position.clone().addScaledVector(GRAZING_BACK, 30.0));
    dummy.scale.setScalar(0.45 + hash2D(i, 9.7) * 1.45);
    dummy.updateMatrix();
    starInst.setMatrixAt(i, dummy.matrix);
  }
  starInst.instanceMatrix.needsUpdate = true;
  group.add(starInst);

  const thermoCenter = evalGrazingPoint(0.465);
  const auroraGroup = new THREE.Group();
  auroraGroup.position.copy(thermoCenter);
  group.add(auroraGroup);

  const auroraMats = [];
  const ribbonSpecs = [
    { x: -24, y: 8, z: -6, ry:  0.42, w: 68, h: 26, cA: 0x10b981, cB: 0x38bdf8, seed: 1.4 },
    { x:  24, y: 10, z: -8, ry: -0.44, w: 68, h: 26, cA: 0x2dd4bf, cB: 0x2563eb, seed: 4.2 }
  ];
  for (let i = 0; i < ribbonSpecs.length; i++) {
    const rs = ribbonSpecs[i];
    let rMat;
    let isTsl = false;
    try {
      const pUv = uv();
      const uSeed = uniform(rs.seed);
      const uColA = uniform(new THREE.Color(rs.cA));
      const uColB = uniform(new THREE.Color(rs.cB));
      const waveX = sin(pUv.x.mul(6.283).add(uTime.mul(0.55)).add(uSeed)).mul(3.4);
      const waveZ = cos(pUv.x.mul(4.5).sub(uTime.mul(0.42)).add(uSeed)).mul(2.4);
      const streak = pow(
        max(float(0.0001), sin(pUv.x.mul(22.0).add(uTime.mul(0.85)).add(uSeed)).mul(0.5).add(0.5)),
        float(2.4)
      );
      const vFade = smoothstep(0.0, 0.25, pUv.y).mul(tslRevSmoothEverest(0.55, 1.0, pUv.y));
      const hFade = smoothstep(0.0, 0.14, pUv.x).mul(tslRevSmoothEverest(0.86, 1.0, pUv.x));
      rMat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      rMat.positionNode = positionLocal.add(vec3(waveX, float(0.0), waveZ));
      rMat.colorNode = mix(uColA, uColB, pUv.y).mul(1.32);
      rMat.opacityNode = clamp(
        float(0.24).add(streak.mul(0.52)).mul(vFade).mul(hFade).mul(uThermoOp),
        0.0,
        0.74
      );
      isTsl = true;
    } catch (_) {
      rMat = new THREE.MeshBasicMaterial({
        color: rs.cA,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
    }
    const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(rs.w, rs.h, 24, 6), rMat);
    rMesh.position.set(rs.x, rs.y, rs.z);
    rMesh.rotation.y = rs.ry;
    rMesh.frustumCulled = false;
    auroraGroup.add(rMesh);
    auroraMats.push({ mat: rMat, isTsl });
  }

  const mesoCenter = evalGrazingPoint(0.605);
  const emberCount = isMobile ? 48 : 96;
  const emberGeo = new THREE.PlaneGeometry(0.46, 0.46);
  const emberMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xffb357,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const emberInst = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
  emberInst.frustumCulled = false;
  const emberSeeds = [];
  for (let i = 0; i < emberCount; i++) {
    emberSeeds.push({
      ang: hash2D(i + 200, 1.5) * Math.PI * 2.0,
      rad: 3.5 + hash2D(i + 200, 3.7) * 18.0,
      along: (hash2D(i + 200, 6.1) - 0.5) * 44.0,
      spd: 6.0 + hash2D(i + 200, 8.3) * 12.0,
      sc: 0.45 + hash2D(i + 200, 9.9) * 1.15
    });
  }
  group.add(emberInst);

  const stratoCenter = evalGrazingPoint(0.750);
  const ozoneQuatHelper = new THREE.Object3D();
  ozoneQuatHelper.position.copy(stratoCenter);
  ozoneQuatHelper.lookAt(stratoCenter.clone().addScaledVector(GRAZING_BACK, 20.0));
  const ozoneMat = new THREE.MeshBasicMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const ozoneRing = new THREE.Mesh(new THREE.TorusGeometry(19.5, 0.24, 12, 72), ozoneMat);
  ozoneRing.position.copy(stratoCenter);
  ozoneRing.quaternion.copy(ozoneQuatHelper.quaternion);
  group.add(ozoneRing);

  const billMat4 = new THREE.Matrix4();
  const billQuat = new THREE.Quaternion();
  const upVec = new THREE.Vector3(0, 1, 0);
  const emberPosScratch = new THREE.Vector3();

  return {
    group,
    update(t, p, cameraPos, thermoEnv = 0.0, mesoEnv = 0.0, stratoEnv = 0.0) {
      const showAny = p < 0.72;
      group.visible = showAny;
      if (!showAny) return;
      uTime.value = t;

      const starVis = 1.0 - smoother01((p - 0.34) / 0.22);
      starInst.visible = starVis > 0.01;
      starMat.opacity = starVis * 0.74;

      auroraGroup.visible = thermoEnv > 0.01;
      uThermoOp.value = thermoEnv * 0.76;
      auroraMats.forEach((m) => {
        if (!m.isTsl) m.mat.opacity = thermoEnv * 0.28;
      });

      emberInst.visible = mesoEnv > 0.015;
      if (emberInst.visible && cameraPos) {
        emberMat.opacity = mesoEnv * 0.78;
        billMat4.lookAt(cameraPos, mesoCenter, upVec);
        billQuat.setFromRotationMatrix(billMat4);
        for (let i = 0; i < emberCount; i++) {
          const e = emberSeeds[i];
          const flow = ((((e.along - t * e.spd) % 44.0) + 66.0) % 44.0) - 22.0;
          emberPosScratch.copy(mesoCenter).addScaledVector(GRAZING_DIR, flow);
          dummy.position.set(
            emberPosScratch.x + Math.cos(e.ang + t * 0.4) * e.rad,
            emberPosScratch.y + Math.sin(e.ang + t * 0.4) * e.rad,
            emberPosScratch.z
          );
          dummy.quaternion.copy(billQuat);
          dummy.scale.setScalar(e.sc * (0.75 + mesoEnv * 0.45));
          dummy.updateMatrix();
          emberInst.setMatrixAt(i, dummy.matrix);
        }
        emberInst.instanceMatrix.needsUpdate = true;
      }

      ozoneRing.visible = stratoEnv > 0.01;
      if (ozoneRing.visible) {
        ozoneMat.opacity = stratoEnv * 0.34;
        ozoneRing.rotation.z = t * 0.14;
      }
    },
    dispose() {
      starGeo.dispose();
      starMat.dispose();
      emberGeo.dispose();
      emberMat.dispose();
      ozoneRing.geometry.dispose();
      ozoneMat.dispose();
      auroraGroup.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    }
  };
}

function buildDownlinkHighEnergyBeam({ glowTex, flareTex, isMobile = false }) {
  const startPos = evalGrazingPoint(0.20);
  const endPos = evalGrazingPoint(0.994);
  const entryAtmoPos = evalGrazingPoint(0.55);
  const cloudImpactPos = evalGrazingPoint(0.865);
  const dirVec = new THREE.Vector3().subVectors(endPos, startPos);
  const totalLen = Math.max(0.1, dirVec.length());
  const midPt = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
  const normDir = dirVec.clone().normalize();
  const beamQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normDir);

  const group = new THREE.Group();
  group.visible = false;
  group.scale.setScalar(0.0001);

  const uTime = uniform(0.0);
  const uPower = uniform(0.0);
  const uSurge = uniform(0.0);

  let coreMat;
  let coreIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const coreFalloff = pow(max(float(0.0001), ndv), float(4.5));
    const haloFalloff = pow(max(float(0.0001), ndv), float(1.8));
    const endFade = smoothstep(0.0, 0.025, pUv.y).mul(tslRevSmoothEverest(0.965, 1.0, pUv.y));
    const altitude = max(float(0.0), positionWorld.y.sub(15.0));
    const atmoFactor = float(1.0).sub(smoothstep(float(12.0), float(108.0), altitude));
    const atmoVis = mix(float(0.24), float(1.0), pow(max(float(0.0001), atmoFactor), float(1.45)));
    const turb = sin(pUv.y.mul(52.0).sub(uTime.mul(38.0)).add(pUv.x.mul(12.5663))).mul(0.5).add(0.5);
    const hdrCol = mix(vec3(0.45, 1.85, 4.45), vec3(6.2, 8.4, 11.8), coreFalloff)
      .mul(float(1.0).add(turb.mul(0.44).mul(atmoFactor)).add(uSurge.mul(0.70)));
    coreMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false
    });
    coreMat.colorNode = hdrCol;
    coreMat.opacityNode = clamp(
      haloFalloff.mul(0.46).add(coreFalloff.mul(0.90)).mul(atmoVis).mul(endFade).mul(uPower),
      0.0,
      0.98
    );
    coreIsTsl = true;
  } catch (_) {
    coreMat = new THREE.MeshBasicMaterial({
      color: 0xeef8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.16, totalLen, 16, 1, true),
    coreMat
  );
  coreMesh.position.copy(midPt);
  coreMesh.quaternion.copy(beamQuat);
  coreMesh.frustumCulled = false;
  group.add(coreMesh);

  const collarCount = isMobile ? 3 : 4;
  const collarGeo = new THREE.TorusGeometry(0.76, 0.022, 8, 28);
  collarGeo.rotateX(Math.PI * 0.5);
  const collars = [];
  for (let c = 0; c < collarCount; c++) {
    const cMat = new THREE.MeshBasicMaterial({
      color: c % 2 === 0 ? 0xeef8ff : 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const m = new THREE.Mesh(collarGeo, cMat);
    m.quaternion.copy(beamQuat);
    group.add(m);
    collars.push({ mesh: m, mat: cMat, phase: c / collarCount });
  }

  const entryFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const entryFlareSprite = new THREE.Sprite(entryFlareMat);
  entryFlareSprite.position.copy(entryAtmoPos);
  entryFlareSprite.scale.set(22.0, 2.1, 1.0);
  group.add(entryFlareSprite);

  const endFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const endFlare = new THREE.Sprite(endFlareMat);
  endFlare.position.copy(endPos);
  endFlare.scale.set(10.5, 1.85, 1.0);
  group.add(endFlare);

  const impactLight = new THREE.PointLight(0xaaddff, 0.0, 76.0, 1.65);
  impactLight.position.copy(cloudImpactPos).add(new THREE.Vector3(0.0, 2.5, 0.0));
  impactLight.visible = true;

  void glowTex;

  return {
    group,
    impactLight,
    update(t, powVal, surgeVal = 0.0, cloudFlashVal = 0.0, cameraPosArg = null) {
      const p = clamp01(powVal);
      const s = clamp01(surgeVal);
      const cf = clamp01(cloudFlashVal);
      const active = p > 0.008;
      group.visible = active;
      group.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) {
        impactLight.intensity = 0.0;
        return;
      }
      uTime.value = t;
      uPower.value = p;
      uSurge.value = s;
      if (!coreIsTsl) coreMat.opacity = p * 0.92;

      for (let c = 0; c < collars.length; c++) {
        const col = collars[c];
        const f = (col.phase + t * 0.90) % 1.0;
        col.mesh.position.lerpVectors(startPos, endPos, f);
        const nearFade = cameraPosArg
          ? smoother01((col.mesh.position.distanceTo(cameraPosArg) - 8.5) / 14.0)
          : 1.0;
        col.mat.opacity = p * Math.sin(f * Math.PI) * nearFade * 0.34;
      }
      entryFlareMat.opacity = p * (0.42 + s * 0.45);
      endFlareMat.opacity = p * 0.72;
      impactLight.intensity = (cf > 0.02 || s > 0.15) ? p * (8.0 + cf * 22.0) : 0.0;
    },
    dispose() {
      group.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    }
  };
}

function buildDownlinkCloudBreachSystem({ cumulusTex, billowTex, glowTex, isMobile = false }) {
  const group = new THREE.Group();
  group.visible = false;

  const uTime = uniform(0.0);
  const uBreach = uniform(0.0);
  const uBeamEnergy = uniform(0.0);
  const uDeckVis = uniform(0.0);

  const deckSpecs = [
    { s: 0.838, size: 175, scaleUv: 2.0, seed: 1.3, opWeight: 0.58 },
    { s: 0.852, size: 185, scaleUv: 2.3, seed: 2.8, opWeight: 0.72 },
    { s: 0.866, size: 192, scaleUv: 2.6, seed: 4.5, opWeight: 0.76 },
    { s: 0.880, size: 180, scaleUv: 2.9, seed: 6.1, opWeight: 0.62 }
  ];

  const dummyOrient = new THREE.Object3D();
  const deckMeshes = [];

  for (let i = 0; i < deckSpecs.length; i++) {
    const ds = deckSpecs[i];
    const centerPt = evalGrazingPoint(ds.s);
    let mat;
    let isTsl = false;
    try {
      const pUv = uv();
      const centered = pUv.sub(vec2(0.5, 0.5));
      const rDist = length(centered);
      const cA = texture(cumulusTex, pUv.mul(float(ds.scaleUv)).add(vec2(uTime.mul(0.014), float(ds.seed))));
      const cB = texture(cumulusTex, pUv.mul(float(ds.scaleUv * 2.15)).sub(vec2(uTime.mul(0.022), float(ds.seed * 0.7))));
      const dens = clamp(cA.r.mul(0.64).add(cB.g.mul(0.42)), 0.0, 1.0);
      const holeRad = float(0.022).add(uBreach.mul(0.116));
      const holeMask = smoothstep(holeRad, holeRad.add(0.088), rDist);
      const outerMask = tslRevSmoothEverest(0.34, 0.50, rDist);
      const cloudCol = mix(vec3(0.08, 0.16, 0.30), vec3(0.56, 0.70, 0.84), dens);
      const laserScatter = vec3(0.18, 0.68, 1.35).mul(exp(max(float(0.0), rDist.sub(holeRad)).mul(-18.0))).mul(uBeamEnergy);
      mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false
      });
      mat.colorNode = clamp(cloudCol.add(laserScatter), vec3(0.0), vec3(0.92));
      mat.opacityNode = clamp(smoothstep(0.16, 0.78, dens).mul(holeMask).mul(outerMask).mul(float(ds.opWeight)).mul(uDeckVis), 0.0, 0.74);
      isTsl = true;
    } catch (_) {
      mat = new THREE.MeshBasicMaterial({
        color: 0x264468,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false
      });
    }
    const geo = new THREE.PlaneGeometry(ds.size, ds.size);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(centerPt);
    dummyOrient.position.copy(centerPt);
    dummyOrient.lookAt(centerPt.clone().addScaledVector(GRAZING_BACK, 24.0));
    mesh.quaternion.copy(dummyOrient.quaternion);
    mesh.frustumCulled = false;
    group.add(mesh);
    deckMeshes.push({ mesh, geo, mat, isTsl, weight: ds.opWeight });
  }

  const ringAnchor = evalGrazingPoint(0.862);
  const centerGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const centerGlow = new THREE.Sprite(centerGlowMat);
  centerGlow.position.copy(ringAnchor);
  centerGlow.scale.set(18.0, 18.0, 1.0);
  group.add(centerGlow);

  void billowTex;
  void isMobile;

  return {
    group,
    update(t, tropoEnv = 0.0, breach = 0.0, shock = 0.0) {
      const vis = clamp01(tropoEnv);
      group.visible = vis > 0.01;
      if (!group.visible) return;
      uTime.value = t;
      uBreach.value = clamp01(breach);
      uBeamEnergy.value = clamp01(0.45 + shock * 0.55);
      uDeckVis.value = vis;
      centerGlowMat.opacity = vis * (0.14 + shock * 0.22);
      deckMeshes.forEach((d) => {
        if (!d.isTsl) d.mat.opacity = vis * d.weight * 0.35;
      });
    },
    dispose() {
      deckMeshes.forEach((d) => {
        d.geo.dispose();
        d.mat.dispose();
      });
      centerGlowMat.dispose();
    }
  };
}

// ============================================================================
// 7. MAIN EXPORTED EVEREST WORLD FACTORY
// ============================================================================
export function createEverestWorld({ scene, glowTex, state }) {
  void state;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let responsiveTitleScale = 1.0;

  const flareTex = createAnamorphicFlareTexEverest();
  const cumulusTex = createVolumetricCloudDeckTex(isMobile ? 256 : 384);
  const billowTex = createCloudBillowTex();

  const skyDome = buildContinuousSkyDome();
  scene.add(skyDome.mesh);

  const terrainGroup = new THREE.Group();
  terrainGroup.visible = true;
  scene.add(terrainGroup);

  const everestMassif = createEverestMassif(isMobile);
  terrainGroup.add(everestMassif.mesh);

  const uValleyTime = uniform(0.0);
  const uValleyOp = uniform(0.42);
  let valleyCloudMat;
  try {
    const pUv = uv();
    const rDist = length(pUv.sub(vec2(0.5, 0.5)));
    const cA = texture(cumulusTex, pUv.mul(4.5).add(vec2(uValleyTime.mul(0.006), float(0.4))));
    const cB = texture(cumulusTex, pUv.mul(9.2).sub(vec2(uValleyTime.mul(0.009), float(1.7))));
    const dens = smoothstep(0.24, 0.80, cA.r.mul(0.62).add(cB.g.mul(0.38)));
    valleyCloudMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      fog: false
    });
    valleyCloudMat.colorNode = mix(vec3(0.72, 0.82, 0.92), vec3(0.95, 0.98, 1.0), dens);
    valleyCloudMat.opacityNode = clamp(dens.mul(tslRevSmoothEverest(0.26, 0.49, rDist)).mul(uValleyOp), 0.0, 0.62);
  } catch (_) {
    valleyCloudMat = new THREE.MeshBasicMaterial({
      color: 0xdce8f4,
      transparent: true,
      opacity: 0.25,
      depthWrite: false
    });
  }
  const valleyCloudGeo = new THREE.PlaneGeometry(460.0, 400.0);
  valleyCloudGeo.rotateX(-Math.PI * 0.5);
  const valleyCloudSea = new THREE.Mesh(valleyCloudGeo, valleyCloudMat);
  valleyCloudSea.position.set(0.0, 4.2, 54.0);
  terrainGroup.add(valleyCloudSea);

  const paperAirplane = createOrigamiPaperAirplane();
  scene.add(paperAirplane.group);

  const snowSystem = buildSnowAndBlizzardSystem(glowTex, isMobile);
  scene.add(snowSystem.group);

  const layerTitles = buildLayerGlassTitles();
  scene.add(layerTitles.group);

  const atmoPhenomena = buildAtmosphericLayerPhenomena(glowTex, isMobile);
  scene.add(atmoPhenomena.group);

  const tropoCloudDeck = buildDownlinkCloudBreachSystem({
    cumulusTex,
    billowTex,
    glowTex,
    isMobile
  });
  scene.add(tropoCloudDeck.group);

  const downlinkLaserBeam = buildDownlinkHighEnergyBeam({
    glowTex,
    flareTex,
    isMobile
  });
  scene.add(downlinkLaserBeam.group);
  if (downlinkLaserBeam.impactLight) {
    scene.add(downlinkLaserBeam.impactLight);
  }

  const cZenDay = new THREE.Color(0x6fa8dc);
  const cHorDay = new THREE.Color(0xdce8f4);
  const cNadDay = new THREE.Color(0x7c9cbe);
  const cZenSpace = new THREE.Color(0x020612);
  const cHorSpace = new THREE.Color(0x051026);
  const cNadSpace = new THREE.Color(0x020714);
  const cZenThermo = new THREE.Color(0x041a2b);
  const cHorThermo = new THREE.Color(0x0b3b4c);
  const cZenMeso = new THREE.Color(0x161c36);
  const cHorMeso = new THREE.Color(0x3a2d44);
  const cZenStrato = new THREE.Color(0x123262);
  const cHorStrato = new THREE.Color(0x4c7eb0);
  const cZenTropo = new THREE.Color(0x0d2748);
  const cHorTropo = new THREE.Color(0x285680);
  const cZenSanctuary = new THREE.Color(0x031126);
  const cHorSanctuary = new THREE.Color(0x0a2e4e);

  const tmpZen = new THREE.Color();
  const tmpHor = new THREE.Color();
  const tmpNad = new THREE.Color();
  const paperAlignDummy = new THREE.Object3D();

  function syncSkyPosition(cameraPos) {
    if (cameraPos) skyDome.mesh.position.copy(cameraPos);
  }

  function syncResponsiveScale(aspect) {
    const a = Number(aspect) || 1.6;
    responsiveTitleScale = a < 0.95 ? Math.max(0.56, Math.min(0.86, a * 1.15)) : 1.0;
  }

  function updateOrbitalReveal({ t = 0.0, cameraPos = null, reveal01 = 1.0 } = {}) {
    syncSkyPosition(cameraPos);
    const rev = clamp01(reveal01);
    const camY = cameraPos ? cameraPos.y : 20.0;
    const altSpace = smoother01((camY - 46.0) / 56.0);

    terrainGroup.visible = rev > 0.01;
    paperAirplane.group.visible = false;
    paperAirplane.group.scale.setScalar(0.0001);
    snowSystem.update(t, cameraPos, null, 0.0, false);
    layerTitles.group.visible = false;
    atmoPhenomena.group.visible = false;
    tropoCloudDeck.group.visible = false;
    downlinkLaserBeam.update(t, 0.0, 0.0, 0.0, cameraPos);

    tmpZen.copy(cZenDay).lerp(cZenSpace, altSpace);
    tmpHor.copy(cHorDay).lerp(cHorSpace, altSpace);
    tmpNad.copy(cNadDay).lerp(cNadSpace, altSpace);
    skyDome.uZenithCol.value.copy(tmpZen);
    skyDome.uHorizonCol.value.copy(tmpHor);
    skyDome.uNadirCol.value.copy(tmpNad);
    skyDome.uSunGlowStr.value = 0.65 * (1.0 - altSpace);
    if (!skyDome.isTsl) skyDome.mat.color.copy(tmpZen);

    uValleyTime.value = t;
    uValleyOp.value = 0.42 * rev * (1.0 - altSpace);
    everestMassif.uHazeCol.value.copy(tmpHor);
    everestMassif.uHazeStrength.value = 0.68 * (1.0 - altSpace * 0.55);
  }

  function updatePaperPrologue({ dt = 0.016, t = 0.0, prologueData = null, cameraPos = null } = {}) {
    void dt;
    syncSkyPosition(cameraPos);
    terrainGroup.visible = true;
    layerTitles.group.visible = false;
    atmoPhenomena.group.visible = false;
    tropoCloudDeck.group.visible = false;
    downlinkLaserBeam.update(t, 0.0, 0.0, 0.0, cameraPos);

    skyDome.uZenithCol.value.copy(cZenDay);
    skyDome.uHorizonCol.value.copy(cHorDay);
    skyDome.uNadirCol.value.copy(cNadDay);
    skyDome.uSunGlowStr.value = 0.72;
    if (!skyDome.isTsl) skyDome.mat.color.copy(cZenDay);

    uValleyTime.value = t;
    uValleyOp.value = 0.48;
    everestMassif.uHazeCol.value.copy(cHorDay);
    everestMassif.uHazeStrength.value = 0.68;

    if (prologueData && prologueData.paperPos && prologueData.paperLook) {
      paperAirplane.group.visible = true;
      paperAirplane.group.scale.setScalar(1.0);
      paperAirplane.group.position.copy(prologueData.paperPos);
      paperAlignDummy.position.copy(prologueData.paperPos);
      paperAlignDummy.lookAt(prologueData.paperLook);
      paperAlignDummy.rotateZ(prologueData.paperRoll || 0.0);
      paperAlignDummy.rotateX(prologueData.paperPitch || 0.0);
      paperAirplane.group.quaternion.copy(paperAlignDummy.quaternion);
      snowSystem.update(t, cameraPos, prologueData.paperPos, prologueData.blizzardIntensity || 0.0, true);
    } else {
      paperAirplane.group.visible = false;
      paperAirplane.group.scale.setScalar(0.0001);
      snowSystem.update(t, cameraPos, null, 0.0, false);
    }
  }

  function updateCinema({
    t = 0.0,
    p = 0.0,
    cameraPos = null,
    thermoAurora = 0.0,
    mesospherePlasma = 0.0,
    stratoOzone = 0.0,
    tropoCloud = 0.0,
    tropoCloudBreach = 0.0,
    tropoCloudShock = 0.0,
    darkFactor = 0.0,
    auroraEnv = 0.0
  } = {}) {
    syncSkyPosition(cameraPos);
    const pC = clamp01(p);
    const thEnv = clamp01(thermoAurora);
    const msEnv = clamp01(mesospherePlasma);
    const stEnv = clamp01(stratoOzone);
    const trEnv = clamp01(tropoCloud);
    const dk = clamp01(darkFactor);
    const aur = clamp01(auroraEnv);

    paperAirplane.group.visible = false;
    paperAirplane.group.scale.setScalar(0.0001);
    snowSystem.update(t, cameraPos, null, 0.0, false);
    terrainGroup.visible = pC >= 0.44 && pC < 0.72;

    tmpZen.copy(cZenSpace).lerp(cZenThermo, thEnv * 0.85).lerp(cZenMeso, msEnv * 0.82).lerp(cZenStrato, stEnv * 0.90).lerp(cZenTropo, trEnv * 0.92).lerp(cZenSanctuary, Math.max(dk, aur * 0.55));
    tmpHor.copy(cHorSpace).lerp(cHorThermo, thEnv * 0.88).lerp(cHorMeso, msEnv * 0.82).lerp(cHorStrato, stEnv * 0.90).lerp(cHorTropo, trEnv * 0.92).lerp(cHorSanctuary, Math.max(dk, aur * 0.55));
    tmpNad.copy(tmpZen).lerp(tmpHor, 0.35);

    skyDome.uZenithCol.value.copy(tmpZen);
    skyDome.uHorizonCol.value.copy(tmpHor);
    skyDome.uNadirCol.value.copy(tmpNad);
    skyDome.uSunGlowStr.value = clamp01(stEnv * 0.45 + trEnv * 0.25) * (1.0 - dk);
    if (!skyDome.isTsl) skyDome.mat.color.copy(tmpZen);

    uValleyTime.value = t;
    uValleyOp.value = trEnv * 0.24;
    everestMassif.uHazeCol.value.copy(tmpHor);
    everestMassif.uHazeStrength.value = 0.56;

    layerTitles.update(t, pC, responsiveTitleScale);
    atmoPhenomena.update(t, pC, cameraPos, thEnv, msEnv, stEnv);
    tropoCloudDeck.update(t, trEnv, clamp01(tropoCloudBreach), clamp01(tropoCloudShock));

    const downlinkBeamPow = smoother01((pC + 0.02) / 0.05) * (1.0 - smoother01((pC - 0.688) / 0.032));
    downlinkLaserBeam.update(t, downlinkBeamPow, Math.max(msEnv * 0.62, tropoCloudShock * 0.96), Math.max(trEnv * 0.52, tropoCloudShock), cameraPos);
  }

  function dispose() {
    try {
      flareTex.dispose();
      cumulusTex.dispose();
      billowTex.dispose();
      skyDome.dispose();
      everestMassif.dispose();
      valleyCloudGeo.dispose();
      valleyCloudMat.dispose();
      if (downlinkLaserBeam.impactLight) scene.remove(downlinkLaserBeam.impactLight);
      snowSystem.dispose();
      layerTitles.dispose();
      atmoPhenomena.dispose();
      downlinkLaserBeam.dispose();
      tropoCloudDeck.dispose();
    } catch (_) {}
  }

  return {
    terrainGroup,
    waitForReady: () => everestMassif.readyPromise,
    syncResponsiveScale,
    updateOrbitalReveal,
    updatePaperPrologue,
    updateCinema,
    dispose
  };
}
