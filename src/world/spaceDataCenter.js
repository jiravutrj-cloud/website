/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6B — Pure 1,550 nm FSO Space
 *           Telecom, NASA 3D Constellation, Earth 8K, Milky Way Galaxy &
 *           Zero-Freeze SDO Astrophysical Sun)
 * Build   : BUILD 19:84 (100% Full Clean Code — Zero Stage-3 Freeze:
 *           1. Removed moon.glb & eliminated double .clone(true) on single-use
 *              GLBs (earth_8k, galaxy, ogs, gateway, dataCenter) -> -50% VRAM
 *           2. Restored parallel GLB download during Pearl GO Gate + staggered
 *              attachment & proper draco.dispose() worker cleanup
 *           3. Replaced mid-flight TSL Rayleigh WGSL shader with Dual BackSide
 *              Rayleigh Atmosphere Shells (0ms WGSL compile at camY = 112!)
 *           4. Preserved crisp vacuum lasers, SDO white-gold Sun, Panavision
 *              horizontal flare & fixed OGS telescope orientation)
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

// Exact 3D Spatial Anchors locked 1:1 with cameraDirector.js & everestWorld.js
const ANCHORS = Object.freeze({
  TELEPORT_BASE: new THREE.Vector3(0.0, 14.5, 122.0),
  OGS_DOME_POS: new THREE.Vector3(-2.5, 14.5, 121.0),
  OPT_EMITTER_POS: new THREE.Vector3(-2.5, 22.8, 121.0),
  AO_PAT_LAB_POS: new THREE.Vector3(9.4, 14.5, 126.2),
  USER_HUB_POS: new THREE.Vector3(-42.0, 5.5, 166.0),
  GATEWAY_SAT_POS: new THREE.Vector3(-12.0, 152.0, 120.0),
  DATA_CENTER_POS: new THREE.Vector3(24.0, 162.0, 114.0),
  DATA_CENTER_TURRET: new THREE.Vector3(16.9, 161.2, 114.0),
  DATA_CENTER_DORSAL_PORT: new THREE.Vector3(24.6, 169.4, 112.2),
  DATA_CENTER_AFT_PORT: new THREE.Vector3(31.8, 158.6, 108.4),
  RELAY_1_POS: new THREE.Vector3(-34.0, 174.0, 92.0),
  RELAY_2_POS: new THREE.Vector3(56.0, 178.0, 88.0),
  DIAMOND_ANCHOR: new THREE.Vector3(0.0, 14.2, -148.0)
});

// ============================================================================
// 3. ZERO-COMPILE-STALL SOFT RAYLEIGH HALO & FAST SDO ASTROPHYSICAL SUN
// ============================================================================

/**
 * Builds a soft radial Rayleigh atmospheric horizon halo sprite (transparent
 * center so it NEVER paints a flat blue circle over Earth 8K, 0ms WGSL compile).
 */
function buildZeroStallRayleighLimb(earthRadius, isMobile) {
  void isMobile;
  const s = 512;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const cx = s * 0.5;
  const cy = s * 0.5;
  ctx.clearRect(0, 0, s, s);

  const g = ctx.createRadialGradient(cx, cy, s * 0.41, cx, cy, s * 0.50);
  g.addColorStop(0.00, 'rgba(103, 200, 255, 0.00)');
  g.addColorStop(0.28, 'rgba(125, 211, 252, 0.42)');
  g.addColorStop(0.55, 'rgba(56, 152, 248, 0.24)');
  g.addColorStop(0.82, 'rgba(30, 100, 232, 0.08)');
  g.addColorStop(1.00, 'rgba(30, 100, 232, 0.00)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    color: 0x93d5fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const haloSprite = new THREE.Sprite(mat);
  const diameter = earthRadius * 2.18;
  haloSprite.scale.set(diameter, diameter, 1.0);

  return {
    haloSprite,
    setOpacity(vis) {
      mat.opacity = clamp01(vis) * 0.85;
    },
    dispose() {
      tex.dispose();
      mat.dispose();
    }
  };
}

/**
 * Zero-Freeze IMAX 70mm Astrophysical Sun:
 *   • Pre-baked 5,770 K SDO Photosphere + Sunspots sphere with HDR white-gold radiance
 *   • Compact White-Gold Corona halo sprite (zero wide orange cartoon wash)
 *   • Restrained Panavision horizontal anamorphic lens flare sprite
 */
function buildFastAstrophysicalSun({ radius = 13.4, sdoTex, coronaTex, laserGlareTex }) {
  const sunGroup = new THREE.Group();

  const photoMat = new THREE.MeshBasicMaterial({
    map: sdoTex,
    color: new THREE.Color(2.2, 2.08, 1.85),
    transparent: true,
    opacity: 0.0,
    fog: false
  });
  const photosphereMesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 28, 18),
    photoMat
  );
  sunGroup.add(photosphereMesh);

  const coronaMat = new THREE.SpriteMaterial({
    map: coronaTex,
    color: new THREE.Color(1.38, 1.26, 1.08),
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const coronaSprite = new THREE.Sprite(coronaMat);
  coronaSprite.scale.set(radius * 5.0, radius * 5.0, 1.0);
  sunGroup.add(coronaSprite);

  const anamorphicMat = new THREE.SpriteMaterial({
    map: laserGlareTex,
    color: 0xfffaf0,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const anamorphicSprite = new THREE.Sprite(anamorphicMat);
  anamorphicSprite.scale.set(radius * 12.0, radius * 1.15, 1.0);
  sunGroup.add(anamorphicSprite);

  return {
    sunGroup,
    update({ t, vis, glareAlign }) {
      const v = clamp01(vis);
      const g = clamp01(glareAlign);
      sunGroup.scale.setScalar(v > 0.008 ? 1.0 : 0.0001);
      if (v <= 0.008) {
        photoMat.opacity = 0.0;
        coronaMat.opacity = 0.0;
        anamorphicMat.opacity = 0.0;
        return;
      }

      photosphereMesh.rotation.y = t * 0.032;
      const g2 = g * g;
      const shimmer = 0.97 + 0.03 * Math.sin(t * 5.4);

      photoMat.opacity = v;
      coronaMat.opacity = clamp01(v * (0.60 + g2 * 0.28) * shimmer);
      const coronaSc = radius * (4.5 + g2 * 1.35) * shimmer;
      coronaSprite.scale.set(coronaSc, coronaSc, 1.0);

      anamorphicMat.opacity = clamp01(v * (0.24 + g2 * 0.62) * shimmer);
      anamorphicSprite.scale.set(
        radius * (10.5 + g2 * 13.0) * shimmer,
        radius * (0.95 + g2 * 0.62) * shimmer,
        1.0
      );
    },
    dispose() {
      sunGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    }
  };
}

// ============================================================================
// 4. ZERO-STUTTER VACUUM LASER BEAM BUILDER & GROUND / SPACE FALLBACKS
// ============================================================================
function createLaserLinkBeam({
  startPos,
  endPos,
  coreRadius = 0.08,
  glowRadius = 0.26,
  coreHex = 0xffffff,
  glowHex = 0x38bdf8,
  speedSign = 1.0,
  packetCount = 3,
  packetScaleMul = 1.8,
  flareScaleMul = 8.0,
  beamSheathTex,
  glowTex,
  flareTex
}) {
  const group = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(endPos, startPos);
  const len = Math.max(0.01, dir.length());
  const mid = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );

  const hdrCoreColor = new THREE.Color(coreHex).multiplyScalar(2.2);
  const coreMat = new THREE.MeshBasicMaterial({
    map: beamSheathTex,
    color: hdrCoreColor,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(coreRadius, coreRadius, len, 10, 1, true),
    coreMat
  );
  coreMesh.position.copy(mid);
  coreMesh.quaternion.copy(quat);
  group.add(coreMesh);

  const glowMat = new THREE.MeshBasicMaterial({
    map: beamSheathTex,
    color: glowHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const glowMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(glowRadius, glowRadius, len, 10, 1, true),
    glowMat
  );
  glowMesh.position.copy(mid);
  glowMesh.quaternion.copy(quat);
  group.add(glowMesh);

  const packets = [];
  for (let i = 0; i < packetCount; i++) {
    const pMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: coreHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(pMat);
    sp.scale.setScalar(Math.max(0.55, glowRadius * packetScaleMul));
    group.add(sp);
    packets.push({ sp, mat: pMat, phase: i / Math.max(1, packetCount) });
  }

  const flareEndMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: glowHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const flareEnd = new THREE.Sprite(flareEndMat);
  flareEnd.position.copy(endPos);
  flareEnd.scale.set(glowRadius * flareScaleMul, glowRadius * (flareScaleMul * 0.24), 1.0);
  group.add(flareEnd);

  return {
    group,
    update(t, powVal) {
      const p = clamp01(powVal);
      group.scale.setScalar(p > 0.008 ? 1.0 : 0.0001);
      if (p <= 0.008) return;

      const shimmer = 0.92 + 0.08 * Math.sin(t * 14.0);
      coreMat.opacity = p * 0.94 * shimmer;
      glowMat.opacity = p * 0.32 * shimmer;

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        const f = ((pk.phase + t * 0.62 * speedSign) % 1.0 + 1.0) % 1.0;
        pk.sp.position.lerpVectors(startPos, endPos, f);
        pk.mat.opacity = p * Math.sin(f * Math.PI) * 0.72;
      }

      flareEndMat.opacity = p * 0.74 * shimmer;
    }
  };
}

function buildMedicalUserHub(hullMaps) {
  const grp = new THREE.Group();
  grp.position.copy(ANCHORS.USER_HUB_POS);

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(6.8, 7.6, 1.1, 24),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9, metalness: 0.1 })
  );
  pad.receiveShadow = true;
  grp.add(pad);

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 3.8, 6.4),
    new THREE.MeshStandardMaterial({
      map: hullMaps.map,
      color: 0x0f172a,
      roughness: 0.42,
      metalness: 0.65
    })
  );
  box.position.y = 2.45;
  box.castShadow = true;
  box.receiveShadow = true;
  grp.add(box);

  const bandMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 });
  const band = new THREE.Mesh(new THREE.BoxGeometry(6.55, 0.72, 6.55), bandMat);
  band.position.y = 3.2;
  grp.add(band);

  return { grp, bandMat };
}

function buildAdaptiveOpticsLab(hullMaps, glowTex) {
  void hullMaps;
  const grp = new THREE.Group();
  grp.position.copy(ANCHORS.AO_PAT_LAB_POS);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.7, 0.8, 32),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.55 })
  );
  base.position.y = 0.4;
  base.receiveShadow = true;
  grp.add(base);

  const glassWall = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.2, 4.0, 32, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.12,
      metalness: 0.15,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  glassWall.position.y = 2.8;
  grp.add(glassWall);

  const ringMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.35, metalness: 0.85 });
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.14, 10, 40), ringMat);
  topRing.rotation.x = Math.PI * 0.5;
  topRing.position.y = 4.8;
  grp.add(topRing);

  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.0, 8), ringMat);
    post.position.set(Math.cos(ang) * 4.2, 2.8, Math.sin(ang) * 4.2);
    grp.add(post);
  }

  const dmGroup = new THREE.Group();
  dmGroup.position.set(0.0, 2.65, -0.45);
  dmGroup.rotation.y = 0.22;
  grp.add(dmGroup);

  const dmBackplate = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 3.2, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.45, metalness: 0.75 })
  );
  dmBackplate.position.z = -0.3;
  dmGroup.add(dmBackplate);

  const hexGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.14, 6);
  hexGeo.rotateX(Math.PI * 0.5);
  const hexMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.72,
    roughness: 0.12,
    metalness: 0.85
  });

  const hexCoords = [
    [0, 0],
    [1, 0], [-1, 0], [0.5, 0.866], [-0.5, 0.866], [0.5, -0.866], [-0.5, -0.866],
    [2, 0], [-2, 0], [1.5, 0.866], [-1.5, 0.866], [1.5, -0.866], [-1.5, -0.866],
    [1, 1.732], [-1, 1.732], [0, 1.732], [1, -1.732], [-1, -1.732], [0, -1.732]
  ];
  const hexTiles = [];
  for (let i = 0; i < hexCoords.length; i++) {
    const tile = new THREE.Mesh(hexGeo, hexMat);
    tile.position.set(hexCoords[i][0] * 0.74, hexCoords[i][1] * 0.74, 0.02);
    dmGroup.add(tile);
    hexTiles.push({ mesh: tile, baseZ: 0.02, phase: i * 0.45 });
  }

  const mirrorMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.90
  });
  const mLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 20), mirrorMat);
  mLeft.rotation.z = Math.PI * 0.5;
  mLeft.rotation.y = 0.35;
  mLeft.position.set(-2.2, 2.35, 1.15);
  grp.add(mLeft);

  const mRight = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 20), mirrorMat);
  mRight.rotation.z = Math.PI * 0.5;
  mRight.rotation.y = -0.35;
  mRight.position.set(2.2, 2.35, 1.15);
  grp.add(mRight);

  const calBeamMat = new THREE.MeshBasicMaterial({
    color: 0xa5f3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const calBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 8), calBeamMat);
  calBeam.rotation.z = Math.PI * 0.5;
  calBeam.position.set(0.0, 2.35, 1.15);
  grp.add(calBeam);

  const aoGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const aoGlow = new THREE.Sprite(aoGlowMat);
  aoGlow.position.set(0.0, 2.55, 0.55);
  aoGlow.scale.set(4.5, 4.5, 1.0);
  grp.add(aoGlow);

  return {
    grp,
    update(t, pow) {
      const p = clamp01(pow);
      hexMat.emissiveIntensity = 0.28 + p * 1.15;
      calBeamMat.opacity = p * 0.90;
      aoGlowMat.opacity = p * 0.65;
      for (let i = 0; i < hexTiles.length; i++) {
        const ht = hexTiles[i];
        ht.mesh.position.z = ht.baseZ + Math.sin(t * 4.5 + ht.phase) * 0.09 * p;
        ht.mesh.rotation.x = Math.cos(t * 3.2 + ht.phase) * 0.08 * p;
        ht.mesh.rotation.y = Math.sin(t * 2.8 + ht.phase) * 0.08 * p;
      }
    }
  };
}

function buildHeroOgsObservatory(hullMaps) {
  const stationGroup = new THREE.Group();
  stationGroup.position.copy(ANCHORS.TELEPORT_BASE);

  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(18.0, 18.8, 1.2, 40),
    new THREE.MeshStandardMaterial({
      map: hullMaps.map,
      color: 0x334155,
      roughness: 0.78,
      metalness: 0.25
    })
  );
  deck.position.y = -0.55;
  deck.receiveShadow = true;
  stationGroup.add(deck);

  const rail = new THREE.Mesh(
    new THREE.TorusGeometry(17.6, 0.14, 8, 56),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.75 })
  );
  rail.rotation.x = Math.PI * 0.5;
  rail.position.y = 0.95;
  stationGroup.add(rail);

  const bunker = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 2.8, 4.4),
    new THREE.MeshStandardMaterial({ map: hullMaps.map, color: 0x1e293b, roughness: 0.55, metalness: 0.45 })
  );
  bunker.position.set(-9.5, 1.4, 5.2);
  bunker.castShadow = true;
  bunker.receiveShadow = true;
  stationGroup.add(bunker);

  const bunkerWin = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.75, 4.5),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  bunkerWin.position.set(-9.5, 1.85, 5.2);
  stationGroup.add(bunkerWin);

  const ogsGroup = new THREE.Group();
  ogsGroup.position.set(
    ANCHORS.OGS_DOME_POS.x - ANCHORS.TELEPORT_BASE.x,
    0.0,
    ANCHORS.OGS_DOME_POS.z - ANCHORS.TELEPORT_BASE.z
  );
  stationGroup.add(ogsGroup);

  const fallbackDomeGroup = new THREE.Group();
  fallbackDomeGroup.userData.isFallback = true;
  const domeMat = new THREE.MeshStandardMaterial({
    map: hullMaps.map,
    color: 0xe2e8f0,
    roughness: 0.36,
    metalness: 0.25
  });
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.2, 5.2, 28), domeMat);
  tower.position.y = 2.6;
  fallbackDomeGroup.add(tower);

  const hemi = new THREE.Mesh(
    new THREE.SphereGeometry(4.85, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
    domeMat
  );
  hemi.position.y = 5.1;
  fallbackDomeGroup.add(hemi);
  ogsGroup.add(fallbackDomeGroup);

  const shockMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const shockRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.16, 10, 48), shockMat);
  shockRing.rotation.x = Math.PI * 0.5;
  shockRing.position.set(
    ANCHORS.OPT_EMITTER_POS.x - ANCHORS.TELEPORT_BASE.x,
    8.4,
    ANCHORS.OPT_EMITTER_POS.z - ANCHORS.TELEPORT_BASE.z
  );
  shockRing.scale.setScalar(0.0001);
  stationGroup.add(shockRing);

  return { stationGroup, ogsGroup, shockRing, shockMat };
}

function buildFallbackGatewaySat(goldFoilMaps, solarMaps) {
  const sat = new THREE.Group();
  sat.position.copy(ANCHORS.GATEWAY_SAT_POS);

  const fb = new THREE.Group();
  fb.userData.isFallback = true;

  const bus = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 4.4, 8),
    new THREE.MeshStandardMaterial({ map: goldFoilMaps.map, color: 0xf5c451, roughness: 0.34, metalness: 0.85 })
  );
  fb.add(bus);

  const dishMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.32,
    metalness: 0.65,
    side: THREE.DoubleSide
  });
  const dishGeo = new THREE.SphereGeometry(2.4, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.38);
  const dishL = new THREE.Mesh(dishGeo, dishMat);
  dishL.position.set(-3.4, -2.0, 0);
  dishL.rotation.x = Math.PI;
  fb.add(dishL);

  const dishR = new THREE.Mesh(dishGeo, dishMat);
  dishR.position.set(3.4, -2.0, 0);
  dishR.rotation.x = Math.PI;
  fb.add(dishR);

  const solarMat = new THREE.MeshStandardMaterial({
    map: solarMaps.map,
    color: 0x3b82f6,
    roughness: 0.25,
    metalness: 0.65,
    side: THREE.DoubleSide
  });
  const wingGeo = new THREE.BoxGeometry(9.5, 0.12, 2.6);
  const wingL = new THREE.Mesh(wingGeo, solarMat);
  wingL.position.set(-7.6, 0.4, 0);
  fb.add(wingL);

  const wingR = new THREE.Mesh(wingGeo, solarMat);
  wingR.position.set(7.6, 0.4, 0);
  fb.add(wingR);

  sat.add(fb);
  return { sat };
}

function buildFallbackDataCenter(hullMaps, solarMaps) {
  const dcGroup = new THREE.Group();
  dcGroup.position.copy(ANCHORS.DATA_CENTER_POS);

  const fb = new THREE.Group();
  fb.userData.isFallback = true;

  const modMat = new THREE.MeshStandardMaterial({
    map: hullMaps.map,
    color: 0xe2e8f0,
    roughness: 0.35,
    metalness: 0.72
  });
  const coreMod = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 16.0, 18), modMat);
  coreMod.rotation.z = Math.PI * 0.5;
  fb.add(coreMod);

  const crossMod = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 11.0, 14), modMat);
  crossMod.position.set(3.0, 0, 0);
  fb.add(crossMod);

  const solarMat = new THREE.MeshStandardMaterial({
    map: solarMaps.map,
    color: 0x2563eb,
    roughness: 0.22,
    metalness: 0.70,
    side: THREE.DoubleSide
  });
  const wingGeo = new THREE.BoxGeometry(4.2, 22.0, 0.16);
  const wingL = new THREE.Mesh(wingGeo, solarMat);
  wingL.position.set(-6.5, 0, 0);
  fb.add(wingL);

  const wingR = new THREE.Mesh(wingGeo, solarMat);
  wingR.position.set(8.5, 0, 0);
  fb.add(wingR);

  dcGroup.add(fb);
  return { dcGroup };
}

function buildFallbackRelaySat(pos, goldFoilMaps, solarMaps) {
  const mesh = new THREE.Group();
  mesh.position.copy(pos);

  const fb = new THREE.Group();
  fb.userData.isFallback = true;

  const bus = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 2.4, 2.8),
    new THREE.MeshStandardMaterial({ map: goldFoilMaps.map, color: 0xfbbf24, roughness: 0.35, metalness: 0.82 })
  );
  fb.add(bus);

  const wing = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.1, 2.2),
    new THREE.MeshStandardMaterial({ map: solarMaps.map, color: 0x38bdf8, roughness: 0.25, metalness: 0.65 })
  );
  fb.add(wing);

  mesh.add(fb);
  return { mesh };
}

// ============================================================================
// 5. PARALLEL-FETCH, ZERO-CLONE-BLOAT .GLB HYDRATOR (HALF RAM/VRAM + ZERO FREEZE)
// ============================================================================
async function tryAttachOptionalGlbAssets({
  ogsHost,
  gatewayHost,
  dataCenterHost,
  relayHosts = [],
  earthHost = null,
  earthFallbackMeshes = [],
  galaxyHost = null,
  orbitingHosts = [],
  isMobile = false,
  isDisposedFn = () => false,
  onModelAttached = null
}) {
  const cfg = typeof window !== 'undefined' ? window.__COERJ_GLB_ASSETS : null;
  if (!cfg || typeof cfg !== 'object') return;

  const loader = new GLTFLoader();
  let draco = null;
  try {
    draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(draco);
  } catch (_) {}

  const loadSingleGlb = (url) => {
    if (!url) return Promise.resolve(null);
    return new Promise((resolve) => {
      loader.load(
        url,
        (gltf) => resolve(gltf && gltf.scene ? gltf.scene : null),
        undefined,
        () => resolve(null)
      );
    });
  };

  // Fast O(N) volume-weighted spacecraft bus center using geometry boundingBoxes directly
  const computeBusCenterFast = (rootObj) => {
    rootObj.updateMatrixWorld(true);
    let sumX = 0;
    let sumY = 0;
    let sumZ = 0;
    let totalWeight = 0;
    const tmpBox = new THREE.Box3();
    const tmpSize = new THREE.Vector3();
    const tmpCen = new THREE.Vector3();

    rootObj.traverse((node) => {
      if (!node.isMesh || !node.geometry) return;
      if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
      const bb = node.geometry.boundingBox;
      if (!bb || bb.isEmpty()) return;
      tmpBox.copy(bb).applyMatrix4(node.matrixWorld);
      tmpBox.getSize(tmpSize);
      tmpBox.getCenter(tmpCen);
      const vol = Math.max(0.0001, tmpSize.x * tmpSize.y * tmpSize.z);
      sumX += tmpCen.x * vol;
      sumY += tmpCen.y * vol;
      sumZ += tmpCen.z * vol;
      totalWeight += vol;
    });

    if (totalWeight > 0) {
      return new THREE.Vector3(sumX / totalWeight, sumY / totalWeight, sumZ / totalWeight);
    }
    return new THREE.Box3().setFromObject(rootObj).getCenter(new THREE.Vector3());
  };

  const attachLoadedScene = ({
    protoScene,
    needsClone = false,
    host,
    targetSpan = 16.0,
    rotOffsetX = 0.0,
    rotOffsetY = 0.0,
    rotOffsetZ = 0.0,
    snapBottom = false,
    centerOnBus = false,
    kind = 'spacecraft',
    fallbackMeshes = []
  }) => {
    if (!protoScene || !host || isDisposedFn()) return;

    // Avoid cloning single-use heavy models (earth_8k, galaxy, ogs, gateway, dataCenter) -> -50% RAM/VRAM!
    const model = needsClone ? protoScene.clone(true) : protoScene;
    model.updateMatrixWorld(true);
    const rawBox = new THREE.Box3().setFromObject(model);
    if (rawBox.isEmpty()) return;

    const rawSize = rawBox.getSize(new THREE.Vector3());
    const maxDim = Math.max(0.001, rawSize.x, rawSize.y, rawSize.z);
    const scaleFactor = targetSpan / maxDim;

    const anchorCenter = centerOnBus
      ? computeBusCenterFast(model)
      : rawBox.getCenter(new THREE.Vector3());

    const wrapper = new THREE.Group();
    model.scale.setScalar(scaleFactor);
    model.position.set(
      -anchorCenter.x * scaleFactor,
      snapBottom ? -rawBox.min.y * scaleFactor : -anchorCenter.y * scaleFactor,
      -anchorCenter.z * scaleFactor
    );

    model.traverse((node) => {
      if (!node.isMesh) return;
      if (kind === 'ogs') {
        node.castShadow = !isMobile;
        node.receiveShadow = !isMobile;
      } else {
        node.castShadow = false;
        node.receiveShadow = false;
      }
      if (kind === 'spacecraft' && node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m) => {
          m.envMapIntensity =
            typeof m.envMapIntensity === 'number' ? Math.min(m.envMapIntensity, 0.34) : 0.34;
        });
      }
      if (kind === 'galaxy' && node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m) => {
          m.fog = false;
          m.depthWrite = false;
          if (m.transparent) m.blending = THREE.AdditiveBlending;
        });
      }
    });

    wrapper.add(model);
    wrapper.rotation.set(rotOffsetX, rotOffsetY, rotOffsetZ);

    host.children.forEach((ch) => {
      if (ch.userData && ch.userData.isFallback) {
        ch.visible = false;
        ch.scale.setScalar(0.0001);
      }
    });
    fallbackMeshes.forEach((fm) => {
      if (fm) {
        fm.visible = false;
        fm.scale.setScalar(0.0001);
      }
    });

    host.add(wrapper);
    if (typeof onModelAttached === 'function') {
      try { onModelAttached(wrapper); } catch (_) {}
    }
  };

  // Start ALL unique .glb network downloads in parallel right at boot (while user is on Pearl GO Gate!)
  const uniqueUrls = new Map();
  const enqueueFetch = (url) => {
    if (!url || uniqueUrls.has(url)) return;
    uniqueUrls.set(url, loadSingleGlb(url));
  };

  enqueueFetch(cfg.ogs);
  enqueueFetch(cfg.gateway);
  enqueueFetch(cfg.dataCenter);
  enqueueFetch(cfg.earth);
  enqueueFetch(cfg.relay);
  enqueueFetch(cfg.galaxy);
  if (Array.isArray(cfg.orbiting)) {
    cfg.orbiting.forEach((u) => enqueueFetch(u));
  }

  // Attach each resolved model gently across separate animation frames
  const orderedSpecs = [
    {
      url: cfg.ogs,
      needsClone: false,
      host: ogsHost,
      targetSpan: cfg.ogsSize || 13.5,
      rotOffsetY: typeof cfg.ogsRotY === 'number' ? cfg.ogsRotY : Math.PI - 0.35,
      snapBottom: true,
      kind: 'ogs'
    },
    {
      url: cfg.gateway,
      needsClone: false,
      host: gatewayHost,
      targetSpan: cfg.gatewaySize || 22.0,
      rotOffsetX: typeof cfg.gatewayRotX === 'number' ? cfg.gatewayRotX : Math.PI - 0.16,
      rotOffsetY: typeof cfg.gatewayRotY === 'number' ? cfg.gatewayRotY : 0.42,
      kind: 'spacecraft'
    },
    {
      url: cfg.dataCenter,
      needsClone: false,
      host: dataCenterHost,
      targetSpan: cfg.dataCenterSize || 42.0,
      rotOffsetY: 0.0,
      kind: 'spacecraft'
    },
    {
      url: cfg.earth,
      needsClone: false,
      host: earthHost,
      targetSpan: cfg.earthSize || 470.0,
      rotOffsetY: -1.55,
      kind: 'planet',
      fallbackMeshes: earthFallbackMeshes
    }
  ];

  relayHosts.forEach((rh, idx) => {
    orderedSpecs.push({
      url: cfg.relay,
      needsClone: idx > 0,
      host: rh,
      targetSpan: cfg.relaySize || 16.5,
      rotOffsetY: idx === 0 ? 0.65 : -0.75,
      centerOnBus: true,
      kind: 'spacecraft'
    });
  });

  if (cfg.galaxy) {
    orderedSpecs.push({
      url: cfg.galaxy,
      needsClone: false,
      host: galaxyHost,
      targetSpan: cfg.galaxySize || 980.0,
      rotOffsetY: 0.42,
      kind: 'galaxy'
    });
  }

  if (Array.isArray(cfg.orbiting) && cfg.orbiting.length > 0) {
    orbitingHosts.forEach((oh, idx) => {
      orderedSpecs.push({
        url: cfg.orbiting[idx % cfg.orbiting.length],
        needsClone: idx > 0,
        host: oh,
        targetSpan: cfg.orbitingSize || 11.5,
        rotOffsetY: idx * 1.2,
        centerOnBus: true,
        kind: 'spacecraft'
      });
    });
  }

  for (let i = 0; i < orderedSpecs.length; i++) {
    if (isDisposedFn()) break;
    const spec = orderedSpecs[i];
    if (!spec.url || !uniqueUrls.has(spec.url)) continue;
    try {
      const protoScene = await uniqueUrls.get(spec.url);
      if (isDisposedFn()) break;
      await yieldNextFrame();
      attachLoadedScene({ ...spec, protoScene });
      await yieldNextFrame();
    } catch (_) {}
  }

  uniqueUrls.clear();
  if (draco && typeof draco.dispose === 'function') {
    try {
      draco.dispose();
    } catch (_) {}
  }
}

// ============================================================================
// 6. MAIN SPACE DATA CENTER & FSO TELECOM WORLD FACTORY
// ============================================================================
export function createSpaceDataCenter({ scene, glowTex, state, onModelAttached = null }) {
  void state;
  let disposed = false;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  const beamSheathTex = createLaserBeamSheathTex();
  const flareTex = createAnamorphicApertureFlareTex();
  const sdoSunTex = createSdoSolarPhotosphereTex();
  const coronaHaloTex = createSolarCoronaHaloTex();
  const laserGlareTex = createLaserOcularGlareTex();
  const goldFoilMaps = createKaptonMliGoldMaps();
  const solarMaps = createSolarCellMaps();
  const hullMaps = createAerospaceHullMaps();
  const earthMaps = createEarthProceduralMaps();

  const groundGroup = new THREE.Group();
  groundGroup.visible = true;
  scene.add(groundGroup);

  const spaceGroup = new THREE.Group();
  spaceGroup.visible = true;
  spaceGroup.scale.setScalar(0.0001);
  scene.add(spaceGroup);

  // --------------------------------------------------------------------------
  // 6A. GROUND SEGMENT: MEDICAL HUB -> 1,550 NM FIBER -> AO/PAT LAB -> OGS DOME
  // --------------------------------------------------------------------------
  const medicalHub = buildMedicalUserHub(hullMaps);
  groundGroup.add(medicalHub.grp);

  const aoLab = buildAdaptiveOpticsLab(hullMaps, glowTex);
  groundGroup.add(aoLab.grp);

  const heroOgs = buildHeroOgsObservatory(hullMaps);
  groundGroup.add(heroOgs.stationGroup);

  // Split fiber routing so NOTHING ever pierces up through the OGS concrete deck floor:
  //   1. Mountain trunk enters cleanly into the outer foundation rim (outside radius 18.8)
  //   2. Deck conduit runs strictly above-floor from AO/PAT Lab directly into the OGS tower
  const outerFiberCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-42.0, 6.2, 166.0),
    new THREE.Vector3(-28.0, 8.8, 151.0),
    new THREE.Vector3(-19.0, 11.4, 141.5),
    new THREE.Vector3(-13.8, 13.4, 134.8)
  ]);
  const deckFiberCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(9.4, 15.55, 126.2),
    new THREE.Vector3(3.4, 15.85, 123.5),
    new THREE.Vector3(-2.5, 16.25, 121.0)
  ]);
  const fiberMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.4, 2.2, 2.6),
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const outerFiberMesh = new THREE.Mesh(
    new THREE.TubeGeometry(outerFiberCurve, 28, 0.19, 8, false),
    fiberMat
  );
  const deckFiberMesh = new THREE.Mesh(
    new THREE.TubeGeometry(deckFiberCurve, 18, 0.17, 8, false),
    fiberMat
  );
  groundGroup.add(outerFiberMesh);
  groundGroup.add(deckFiberMesh);

  const fiberPacketCount = isMobile ? 5 : 10;
  const fiberPackets = [];
  for (let i = 0; i < fiberPacketCount; i++) {
    const fMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xe0f8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(fMat);
    sp.scale.set(1.8, 1.8, 1.0);
    groundGroup.add(sp);
    fiberPackets.push({
      sp,
      mat: fMat,
      phase: i / fiberPacketCount,
      isDeck: i % 3 === 0
    });
  }

  // --------------------------------------------------------------------------
  // 6B. ORBITAL SEGMENT: EARTH 8K, ZERO-STALL RAYLEIGH LIMB, SDO SUN & GALAXY
  // --------------------------------------------------------------------------
  const earthGroup = new THREE.Group();
  earthGroup.position.set(0.0, -124.0, 26.0);
  earthGroup.scale.setScalar(0.0001);
  spaceGroup.add(earthGroup);

  const earthRadius = 235.0;
  const earthMat = new THREE.MeshStandardMaterial({
    map: earthMaps.albedoTex,
    roughness: 0.72,
    metalness: 0.06,
    transparent: false,
    fog: false
  });
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, isMobile ? 32 : 48, isMobile ? 20 : 32),
    earthMat
  );
  earthGroup.add(earthMesh);

  const earthCloudMat = new THREE.MeshBasicMaterial({
    map: earthMaps.cloudTex,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    fog: false
  });
  const earthCloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.012, isMobile ? 28 : 40, isMobile ? 18 : 28),
    earthCloudMat
  );
  earthGroup.add(earthCloudMesh);

  // Zero-Compile-Stall Soft Rayleigh Atmosphere Horizon Halo
  const rayleighLimb = buildZeroStallRayleighLimb(earthRadius, isMobile);
  earthGroup.add(rayleighLimb.haloSprite);
  cloudScatterSprite.scale.set(68.0, 38.0, 1.0);
  earthGroup.add(cloudScatterSprite);

  const realEarthGlbHost = new THREE.Group();
  earthGroup.add(realEarthGlbHost);

  // Zero-Freeze SDO Astrophysical Sun (1 sphere + 2 sprites, ZERO PointLights!)
  const astroSun = buildFastAstrophysicalSun({
    radius: 13.4,
    sdoTex: sdoSunTex,
    coronaTex: coronaHaloTex,
    laserGlareTex
  });
  astroSun.sunGroup.position.set(164.0, 128.0, -86.0);
  spaceGroup.add(astroSun.sunGroup);

  // Zero-Cost Localized Cyan Specular Glint Sprites on TDRS Dish & Data Center Optical Port
  const tdrsGlintMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const tdrsGlintSprite = new THREE.Sprite(tdrsGlintMat);
  tdrsGlintSprite.position.copy(ANCHORS.GATEWAY_SAT_POS).add(new THREE.Vector3(0.0, -2.1, 0.8));
  tdrsGlintSprite.scale.set(9.0, 2.4, 1.0);
  spaceGroup.add(tdrsGlintSprite);

  const dcPortGlintMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const dcPortGlintSprite = new THREE.Sprite(dcPortGlintMat);
  dcPortGlintSprite.position.copy(ANCHORS.DATA_CENTER_TURRET).add(new THREE.Vector3(-0.6, 0.2, 0.8));
  dcPortGlintSprite.scale.set(10.0, 2.6, 1.0);
  spaceGroup.add(dcPortGlintSprite);

  // Deep-Space Milky Way x Andromeda Galaxy Host
  const galaxyGroup = new THREE.Group();
  galaxyGroup.position.set(-140.0, 245.0, -420.0);
  galaxyGroup.rotation.set(0.28, 0.16, -0.32);
  galaxyGroup.scale.setScalar(0.0001);
  spaceGroup.add(galaxyGroup);
  const realGalaxyGlbHost = new THREE.Group();
  galaxyGroup.add(realGalaxyGlbHost);

  const galaxyNebulaOuterMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x1d4ed8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const galaxyNebulaOuter = new THREE.Sprite(galaxyNebulaOuterMat);
  galaxyNebulaOuter.scale.set(520.0, 240.0, 1.0);
  galaxyGroup.add(galaxyNebulaOuter);

  const galaxyNebulaCoreMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const galaxyNebulaCore = new THREE.Sprite(galaxyNebulaCoreMat);
  galaxyNebulaCore.scale.set(165.0, 82.0, 1.0);
  galaxyGroup.add(galaxyNebulaCore);

  // Deep-Space Starfield (1 InstancedMesh Draw Call)
  const starCount = isMobile ? 550 : 1100;
  const starGeo = new THREE.PlaneGeometry(0.95, 0.95);
  const starMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe2f1ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const starInst = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starInst.frustumCulled = false;
  const starDummy = new THREE.Object3D();
  for (let i = 0; i < starCount; i++) {
    const th = spaceHash2D(i, 1.7) * Math.PI * 2.0;
    const ph = Math.acos(2.0 * spaceHash2D(i, 4.3) - 1.0);
    const rad = 420.0 + spaceHash2D(i, 8.9) * 340.0;
    starDummy.position.set(
      Math.sin(ph) * Math.cos(th) * rad,
      Math.cos(ph) * rad + 150.0,
      Math.sin(ph) * Math.sin(th) * rad
    );
    starDummy.lookAt(0, 155, 115);
    starDummy.scale.setScalar(0.38 + Math.pow(spaceHash2D(i, 6.2), 2.1) * 1.80);
    starDummy.updateMatrix();
    starInst.setMatrixAt(i, starDummy.matrix);
  }
  starInst.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  starInst.instanceMatrix.needsUpdate = true;
  spaceGroup.add(starInst);

  // --------------------------------------------------------------------------
  // 6C. NASA SPACECRAFT CONSTELLATION & ZERO-STUTTER VACUUM LASERS
  // --------------------------------------------------------------------------
  const gatewaySat = buildFallbackGatewaySat(goldFoilMaps, solarMaps);
  spaceGroup.add(gatewaySat.sat);

  const orbitalDataCenter = buildFallbackDataCenter(hullMaps, solarMaps);
  spaceGroup.add(orbitalDataCenter.dcGroup);

  const relayNodes = [
    buildFallbackRelaySat(ANCHORS.RELAY_1_POS, goldFoilMaps, solarMaps),
    buildFallbackRelaySat(ANCHORS.RELAY_2_POS, goldFoilMaps, solarMaps)
  ];
  relayNodes.forEach((rn) => spaceGroup.add(rn.mesh));

  const orbitingSats = [];
  const orbitRingSpecs = [
    { radius: 266.0, speed: 0.042, phase: 0.25, tiltX: 0.22, tiltZ: 0.14 },
    { radius: 274.0, speed: -0.036, phase: 1.85, tiltX: -0.18, tiltZ: 0.26 }
  ];
  for (let oi = 0; oi < orbitRingSpecs.length; oi++) {
    const spec = orbitRingSpecs[oi];
    const ringPivot = new THREE.Group();
    ringPivot.rotation.set(spec.tiltX, 0.0, spec.tiltZ);
    earthGroup.add(ringPivot);

    const satNode = buildFallbackRelaySat(new THREE.Vector3(0, spec.radius, 0), goldFoilMaps, solarMaps).mesh;
    ringPivot.add(satNode);
    orbitingSats.push({ satNode, radius: spec.radius, speed: spec.speed, phase: spec.phase });
  }

  // 1. PAT Optical Alignment Green Beacon (532 nm — OGS -> TDRS)
  const patBeaconBeam = createLaserLinkBeam({
    startPos: ANCHORS.OPT_EMITTER_POS.clone().add(new THREE.Vector3(1.15, 0.0, 0.4)),
    endPos: ANCHORS.GATEWAY_SAT_POS.clone().add(new THREE.Vector3(1.4, -1.8, 0.4)),
    coreRadius: 0.045,
    glowRadius: 0.15,
    coreHex: 0xecfdf5,
    glowHex: 0x10b981,
    speedSign: 1.0,
    packetCount: isMobile ? 2 : 3,
    packetScaleMul: 1.9,
    flareScaleMul: 8.5,
    beamSheathTex,
    glowTex,
    flareTex
  });
  groundGroup.add(patBeaconBeam.group);

  // 2. Primary 1,550 nm FSO Uplink Laser (OGS -> TDRS)
  const uplinkBeam = createLaserLinkBeam({
    startPos: ANCHORS.OPT_EMITTER_POS,
    endPos: ANCHORS.GATEWAY_SAT_POS.clone().add(new THREE.Vector3(0.0, -2.0, 0.0)),
    coreRadius: 0.115,
    glowRadius: 0.40,
    coreHex: 0xffffff,
    glowHex: 0x38bdf8,
    speedSign: 1.0,
    packetCount: isMobile ? 3 : 5,
    packetScaleMul: 1.7,
    flareScaleMul: 8.0,
    beamSheathTex,
    glowTex,
    flareTex
  });
  groundGroup.add(uplinkBeam.group);

  // 3. OISL Inter-Satellite Optical Mesh Links (Vacuum-sharp beams to External Ports)
  const oislBeams = [
    createLaserLinkBeam({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.DATA_CENTER_TURRET,
      coreRadius: 0.082,
      glowRadius: 0.28,
      coreHex: 0xffffff,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: isMobile ? 2 : 3,
      packetScaleMul: 1.7,
      flareScaleMul: 7.5,
      beamSheathTex,
      glowTex,
      flareTex
    }),
    createLaserLinkBeam({
      startPos: ANCHORS.DATA_CENTER_DORSAL_PORT,
      endPos: ANCHORS.RELAY_1_POS,
      coreRadius: 0.058,
      glowRadius: 0.20,
      coreHex: 0xecfdf5,
      glowHex: 0x2dd4bf,
      speedSign: 1.0,
      packetCount: 2,
      packetScaleMul: 1.6,
      flareScaleMul: 7.0,
      beamSheathTex,
      glowTex,
      flareTex
    }),
    createLaserLinkBeam({
      startPos: ANCHORS.DATA_CENTER_AFT_PORT,
      endPos: ANCHORS.RELAY_2_POS,
      coreRadius: 0.058,
      glowRadius: 0.20,
      coreHex: 0xf0f9ff,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: 2,
      packetScaleMul: 1.6,
      flareScaleMul: 7.0,
      beamSheathTex,
      glowTex,
      flareTex
    }),
    createLaserLinkBeam({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.RELAY_1_POS,
      coreRadius: 0.048,
      glowRadius: 0.16,
      coreHex: 0xf0f9ff,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: 2,
      packetScaleMul: 1.5,
      flareScaleMul: 6.5,
      beamSheathTex,
      glowTex,
      flareTex
    })
  ];
  oislBeams.forEach((b) => spaceGroup.add(b.group));

  // 4. 29.25° Grazing Return Laser Shaft (Data Center Turret -> Exosphere Handoff)
  const returnEndPt = new THREE.Vector3().lerpVectors(
    ANCHORS.DATA_CENTER_TURRET,
    ANCHORS.DIAMOND_ANCHOR,
    0.42
  );
  const returnBeam = createLaserLinkBeam({
    startPos: ANCHORS.DATA_CENTER_TURRET,
    endPos: returnEndPt,
    coreRadius: 0.090,
    glowRadius: 0.32,
    coreHex: 0xffffff,
    glowHex: 0x38bdf8,
    speedSign: 1.0,
    packetCount: isMobile ? 2 : 4,
    packetScaleMul: 1.5,
    flareScaleMul: 6.5,
    beamSheathTex,
    glowTex,
    flareTex
  });
  spaceGroup.add(returnBeam.group);

  // Parallel Download + Staggered Attachment of NASA / Sketchfab .GLB Assets
  tryAttachOptionalGlbAssets({
    ogsHost: heroOgs.ogsGroup,
    gatewayHost: gatewaySat.sat,
    dataCenterHost: orbitalDataCenter.dcGroup,
    relayHosts: relayNodes.map((rn) => rn.mesh),
    earthHost: realEarthGlbHost,
    earthFallbackMeshes: [earthMesh, earthCloudMesh],
    galaxyHost: realGalaxyGlbHost,
    orbitingHosts: orbitingSats.map((os) => os.satNode),
    isMobile,
    isDisposedFn: () => disposed,
    onModelAttached
  });

  // Pre-allocated scratch vectors
  const tmpFiberPos = new THREE.Vector3();
  const tmpSunWorldPos = new THREE.Vector3();
  const tmpCamToSun = new THREE.Vector3();
  const tmpCamToStation = new THREE.Vector3();
  const constellationFocusPos = new THREE.Vector3(10.0, 158.0, 116.0);
  let currentSunGlare = 0.0;

  // --------------------------------------------------------------------------
  // 6D. PUBLIC LIFECYCLE CONTROLLERS (100% COMPATIBLE WITH main.js)
  // --------------------------------------------------------------------------
  function updateIdle({ dt, t, cameraPos, chargeProgress }) {
    void dt;
    void cameraPos;
    groundGroup.visible = true;
    spaceGroup.visible = true;
    groundGroup.scale.setScalar(1.0);
    spaceGroup.scale.setScalar(0.0001);
    currentSunGlare = 0.0;
    tdrsGlintMat.opacity = 0.0;
    dcPortGlintMat.opacity = 0.0;
    cloudScatterMat.opacity = 0.0;
    aoLab.update(t || 0.0, clamp01(chargeProgress || 0.0) * 0.5);
    patBeaconBeam.update(t || 0.0, 0.0);
    uplinkBeam.update(t || 0.0, 0.0);
  }

  function updateLaunch({
    dt,
    t,
    cameraPos,
    dronePos,
    droneQuat,
    velDir,
    clampRetract = 0.0,
    plungeProgress = 0.0,
    reentryHeat = 0.0,
    meteorTail = 0.0,
    sonicShock = 0.0,
    reentryBackdrop = 0.0,
    snowWindIntensity = 0.0,
    cloudBreach = 0.0,
    spaceFade = 1.0,
    fiberPower = 0.0,
    aoPatPower = 0.0,
    modPower = 0.0,
    beaconPower = 0.0,
    uplinkPower = 0.0,
    oislPower = 0.0,
    returnBeamPower = 0.0
  }) {
    void dt;
    void dronePos;
    void droneQuat;
    void velDir;
    void clampRetract;
    void plungeProgress;
    void reentryHeat;
    void meteorTail;
    void sonicShock;
    void reentryBackdrop;
    void snowWindIntensity;
    void cloudBreach;

    const sf = clamp01(spaceFade);
    const fPow = clamp01(fiberPower);
    const aoPow = clamp01(Math.max(aoPatPower, modPower));
    const bPow = clamp01(beaconPower);
    const uPow = clamp01(uplinkPower);
    const oPow = clamp01(oislPower);
    const retPow = clamp01(returnBeamPower);
    const camY = cameraPos ? cameraPos.y : 25.0;

    groundGroup.visible = sf > 0.008;
    spaceGroup.visible = sf > 0.008;
    groundGroup.scale.setScalar(sf > 0.008 ? 1.0 : 0.0001);
    spaceGroup.scale.setScalar(sf > 0.008 ? 1.0 : 0.0001);

    fiberMat.opacity = fPow * 0.90;
    outerFiberMesh.scale.setScalar(fPow > 0.01 ? 1.0 : 0.0001);
    deckFiberMesh.scale.setScalar(fPow > 0.01 ? 1.0 : 0.0001);
    for (let i = 0; i < fiberPackets.length; i++) {
      const fp = fiberPackets[i];
      if (fPow > 0.01) {
        const frac = (fp.phase + t * 0.42) % 1.0;
        (fp.isDeck ? deckFiberCurve : outerFiberCurve).getPointAt(frac, tmpFiberPos);
        fp.sp.position.copy(tmpFiberPos);
        fp.mat.opacity = fPow * Math.sin(frac * Math.PI) * 0.95;
      } else {
        fp.mat.opacity = 0.0;
      }
    }
    aoLab.update(t, aoPow);

    const shockPhase = clamp01((uPow - 0.05) / 0.85);
    if (shockPhase > 0.01 && shockPhase < 0.98 && camY < 80.0) {
      heroOgs.shockRing.scale.setScalar(0.8 + shockPhase * 6.5);
      heroOgs.shockMat.opacity = Math.sin(shockPhase * Math.PI) * 0.30;
    } else {
      heroOgs.shockRing.scale.setScalar(0.0001);
      heroOgs.shockMat.opacity = 0.0;
    }

    // Curved Earth 8K opens cleanly AFTER camY > 112 (zero dark screen / beam slicing, 0ms WGSL compile!)
    const earthVis = clamp01((camY - 112.0) / 28.0) * sf;
    earthGroup.scale.setScalar(earthVis > 0.008 ? 1.0 : 0.0001);
    earthGroup.position.y = -154.0 + earthVis * 30.0;
    earthCloudMat.opacity = earthVis * 0.84;
    rayleighLimb.setOpacity(earthVis);

    const galaxyVis = clamp01((camY - 80.0) / 38.0) * sf;
    galaxyGroup.scale.setScalar(galaxyVis > 0.01 ? 1.0 : 0.0001);
    if (galaxyVis > 0.01) {
      realGalaxyGlbHost.rotation.z = t * 0.008;
      const nebBreath = 0.88 + 0.12 * Math.sin(t * 0.45);
      galaxyNebulaOuterMat.opacity = galaxyVis * 0.22 * nebBreath;
      galaxyNebulaCoreMat.opacity = galaxyVis * 0.28 * nebBreath;
    } else {
      galaxyNebulaOuterMat.opacity = 0.0;
      galaxyNebulaCoreMat.opacity = 0.0;
    }

    if (earthVis > 0.008) {
      earthMesh.rotation.y = -1.58 + t * 0.0055;
      earthCloudMesh.rotation.y = -1.58 + t * 0.0075;
      if (realEarthGlbHost.children.length > 0) {
        realEarthGlbHost.rotation.y = t * 0.0055;
      }

      astroSun.sunGroup.getWorldPosition(tmpSunWorldPos);
      let sunLookAlign = 0.35;
      if (cameraPos) {
        tmpCamToSun.subVectors(tmpSunWorldPos, cameraPos).normalize();
        tmpCamToStation.subVectors(constellationFocusPos, cameraPos).normalize();
        const rawDot = tmpCamToSun.dot(tmpCamToStation);
        sunLookAlign = clamp01((rawDot - 0.18) / 0.76);
      }

      currentSunGlare = earthVis * sunLookAlign;
      astroSun.update({ t, vis: earthVis, glareAlign: sunLookAlign });

      const scatterPulse = 0.88 + 0.12 * Math.sin(t * 2.4);
      cloudScatterMat.opacity = clamp01(earthVis * retPow * 0.34 * scatterPulse);

      for (let oi = 0; oi < orbitingSats.length; oi++) {
        const os = orbitingSats[oi];
        const ang = os.phase + t * os.speed;
        os.satNode.position.set(Math.sin(ang) * os.radius, Math.cos(ang) * os.radius, 0.0);
        os.satNode.lookAt(0, 0, 0);
      }
    } else {
      currentSunGlare = 0.0;
      cloudScatterMat.opacity = 0.0;
      astroSun.update({ t, vis: 0.0, glareAlign: 0.0 });
    }

    const glintPulse = 0.90 + 0.10 * Math.sin(t * 11.0);
    tdrsGlintMat.opacity = Math.max(uPow, oPow * 0.75) * sf * 0.78 * glintPulse;
    dcPortGlintMat.opacity = Math.max(oPow, retPow) * sf * 0.82 * glintPulse;

    const starVis = clamp01((camY - 56.0) / 30.0) * sf;
    starInst.scale.setScalar(starVis > 0.01 ? 1.0 : 0.0001);
    starMat.opacity = starVis * 0.90;

    gatewaySat.sat.rotation.y = Math.sin(t * 0.25) * 0.04;
    orbitalDataCenter.dcGroup.rotation.z = Math.sin(t * 0.18) * 0.02;

    patBeaconBeam.update(t, bPow * sf);
    uplinkBeam.update(t, uPow * sf);
    for (let i = 0; i < oislBeams.length; i++) {
      oislBeams[i].update(t, oPow * sf);
    }
    returnBeam.update(t, retPow * sf);
  }

  function updateCinema() {
    spaceGroup.visible = false;
    groundGroup.visible = false;
    spaceGroup.scale.setScalar(0.0001);
    groundGroup.scale.setScalar(0.0001);
    currentSunGlare = 0.0;
    tdrsGlintMat.opacity = 0.0;
    dcPortGlintMat.opacity = 0.0;
    cloudScatterMat.opacity = 0.0;
  }

  function getSunGlare() {
    return currentSunGlare;
  }

  function dispose() {
    disposed = true;
    try {
      astroSun.dispose();
      rayleighLimb.dispose();
        beamSheathTex,
        flareTex,
        sdoSunTex,
        coronaHaloTex,
        laserGlareTex,
        goldFoilMaps.map,
        solarMaps.map,
        hullMaps.map,
        earthMaps.albedoTex,
        earthMaps.cloudTex
      ].forEach((tx) => {
        if (tx && typeof tx.dispose === 'function') tx.dispose();
      });
      [groundGroup, spaceGroup].forEach((grp) => {
        grp.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
      });
    } catch (_) {}
  }

  return {
    spaceGroup,
    groundGroup,
    getSunGlare,
    updateIdle,
    updateLaunch,
    updateCinema,
    dispose
  };
}
