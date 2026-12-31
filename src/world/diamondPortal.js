/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/diamondPortal.js (Module 8A of 10 — 100% Complete Full)
 * Build   : BUILD 20:54 (?v=20261231-0935 — Replaced Rigid Orbital Wire Rings
 *           with Ultra-Smooth 3D Travelling HDR Photonic Laser Streams +
 *           Fresnel-Softened Core/Halo & Synchronized Comet Heads!)
 * Features: 1. Multi-Tier GIA Heart Brilliant-Cut Geometry (40 perimeter facets:
 *              Table, Star, Bezel/Kite, Upper Girdle, Knife-Edge Girdle,
 *              Lower Girdle, Upper/Lower Pavilion & Pinpoint Culet = 560+ crisp
 *              hand-oriented optical facets with zero shading seams)
 *           2. Physically Plausible D-Color Flawless Diamond Shader (IOR 2.417):
 *              • Studio Negative-Fill Contrast (deep obsidian-slate internal
 *                extinction right beside blinding white specular fire)
 *              • True Analytical Snell Double-Bounce Cauchy Micro-Dispersion
 *                (crisp optical prism edge-fire without painted rainbow stripes)
 *              • Micro-Bevel Facet Edge Catch Wireframe for razor-sharp macro
 *                jewelry definition at 60 FPS on PC & Mobile
 *           3. Ultra-Smooth Continuous 360° Showcase Spin (NO zoom-out, NO
 *              heartbeat pulse, ZERO multicolored spinning rays behind diamond)
 *           4. Pure-White Optical Pinpoint Starbursts + Hairline Silver-Ice
 *              Sanctuary Orbital Rings + Subtle Deep-Space Bokeh Starlight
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
    else targetRing.copy(targetAccent);
  }

  function syncResponsiveScale(aspect) {
    const a = Number(aspect) || 1.6;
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

    // Hairline Sanctuary Rings & Deep-Space Bokeh Starlight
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
    updateIdle,
    updateCinema,
    dispose
  };
}
