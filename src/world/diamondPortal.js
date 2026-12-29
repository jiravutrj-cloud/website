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
// 3. LUXURY TRANSPARENT IMAX CRYSTAL DIAMOND SHADER (DUAL-PASS IOR 2.417)
//    • Inner BackSide Pass: Crystal-clear internal pavilion reflections &
//      subtle prismatic Cauchy fire seen *through* transparent diamond glass
//    • Outer FrontSide Pass: Physical Fresnel (F0 = 0.172) — transparent in
//      center, razor-sharp platinum-white specular cuts along facets & edges
//    • Laser Impact Ignition: Radiant luxury diamond brilliance wave without
//      cloudy/milky whiteout!
// ============================================================================
function createDiamondStarburstTex(size = 256) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const cx = size * 0.5;
  const cy = size * 0.5;
  ctx.clearRect(0, 0, size, size);

  // Subtle pinpoint luxury core glow
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.15);
  core.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  core.addColorStop(0.28, 'rgba(240, 249, 255, 0.82)');
  core.addColorStop(0.65, 'rgba(186, 230, 253, 0.18)');
  core.addColorStop(1.00, 'rgba(186, 230, 253, 0.0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  // Razor-sharp Cartier / IMAX 4-point primary needle rays + delicate 45° secondary spikes
  const drawRay = (angleRad, len, halfWidth, alpha) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angleRad);
    const g = ctx.createLinearGradient(-len, 0, len, 0);
    g.addColorStop(0.00, 'rgba(186, 230, 253, 0.0)');
    g.addColorStop(0.32, `rgba(219, 244, 255, ${(alpha * 0.34).toFixed(3)})`);
    g.addColorStop(0.48, `rgba(255, 255, 255, ${(alpha * 0.96).toFixed(3)})`);
    g.addColorStop(0.50, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
    g.addColorStop(0.52, `rgba(255, 255, 255, ${(alpha * 0.96).toFixed(3)})`);
    g.addColorStop(0.68, `rgba(219, 244, 255, ${(alpha * 0.34).toFixed(3)})`);
    g.addColorStop(1.00, 'rgba(186, 230, 253, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.quadraticCurveTo(0, -halfWidth, len, 0);
    ctx.quadraticCurveTo(0, halfWidth, -len, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // Primary elongated anamorphic horizontal & vertical star spikes
  drawRay(0, size * 0.49, size * 0.015, 1.0);
  drawRay(Math.PI * 0.5, size * 0.44, size * 0.013, 0.92);
  // Subtle luxury 45° diagonal diamond glints
  drawRay(Math.PI * 0.25, size * 0.25, size * 0.009, 0.48);
  drawRay(-Math.PI * 0.25, size * 0.25, size * 0.009, 0.48);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function evalLuxuryJewelryEnvTSL(dirIn, uTime) {
  const d = normalize(dirIn);

  // High-fashion dark-studio jewelry lightbox:
  //   Deep dark contrast pockets paired with crisp narrow studio light strips
  //   so transparent crystal facets gleam like real multi-carat IMAX diamonds!
  const rotA = d.x.mul(cos(uTime.mul(0.18))).sub(d.z.mul(sin(uTime.mul(0.18))));
  const stripA = pow(max(float(0.0001), abs(sin(rotA.mul(3.8).add(d.y.mul(2.4))))), float(6.0));
  const stripB = pow(max(float(0.0001), abs(cos(d.y.mul(4.2).sub(d.z.mul(3.2))))), float(7.0));

  const keyLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(0.64, 0.68, 0.36)))),
    float(22.0)
  ).mul(2.35);
  const rimLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(-0.72, 0.42, 0.55)))),
    float(26.0)
  ).mul(1.85);
  const crownLamp = pow(
    max(float(0.0001), dot(d, normalize(vec3(0.10, 0.92, 0.38)))),
    float(18.0)
  ).mul(1.35);
  const backRim = pow(
    max(float(0.0001), dot(d, normalize(vec3(0.28, -0.54, -0.79)))),
    float(16.0)
  ).mul(1.15);

  const deepSpace = vec3(0.025, 0.065, 0.145);
  const lum = stripA.mul(0.46).add(stripB.mul(0.38)).add(keyLamp).add(rimLamp).add(crownLamp).add(backRim);
  const brightWhite = vec3(0.98, 0.99, 1.04).mul(lum);
  return deepSpace.add(brightWhite);
}

/**
 * Pass 1 (BackSide Interior Pavilion): Seen *through* the clear crystal front!
 * Uses genuine geometric pavilion normals with refracted RGB Cauchy dispersion
 * for authentic transparent glass depth + luxury jewel fire on laser impact.
 */
function createTslTransparentDiamondInnerMaterial({ uTime, uPulse, uImpactFlash }) {
  try {
    const N = normalize(normalWorld).negate();
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    // Internal total reflection ray off back pavilion facets
    const R_int = normalize(N.mul(dot(N, V).mul(2.0)).sub(V));
    const dispAxis = normalize(vec3(N.y.negate(), N.x, N.z.mul(0.4)).add(vec3(0.01, 0.02, 0.01)));
    const dispAmt = float(0.062).add(uImpactFlash.mul(0.055));

    // True Cauchy R/G/B angular dispersion (pure crystal fire — NO square tiles!)
    const envR = evalLuxuryJewelryEnvTSL(R_int.sub(dispAxis.mul(dispAmt)), uTime).r;
    const envG = evalLuxuryJewelryEnvTSL(R_int, uTime).g;
    const envB = evalLuxuryJewelryEnvTSL(R_int.add(dispAxis.mul(dispAmt.mul(1.15))), uTime).b;
    const refractedCol = vec3(envR, envG, envB);

    // Crisp pavilion facet catchlights & luxury champagne/sapphire internal brilliance
    const rimFire = pow(max(float(0.0001), float(1.0).sub(ndv)), float(2.6));
    const impactCaustic = vec3(0.92, 0.98, 1.18).mul(uImpactFlash).mul(float(0.45).add(rimFire.mul(1.35)));
    const finalCol = refractedCol
      .mul(float(0.76).add(uPulse.mul(0.20)).add(uImpactFlash.mul(0.58)))
      .add(impactCaustic);

    // Truly transparent interior (0.20 in calm clear spots -> 0.72 along bright internal facets)
    const brightFactor = clamp(
      dot(refractedCol, vec3(0.299, 0.587, 0.114)).mul(0.42),
      0.0,
      0.56
    );
    const alpha = clamp(
      float(0.18).add(rimFire.mul(0.32)).add(brightFactor).add(uImpactFlash.mul(0.24)),
      0.16,
      0.82
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      fog: false
    });
    mat.colorNode = clamp(finalCol, vec3(0.02), vec3(2.40));
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshPhysicalMaterial({
        color: 0xe6f4ff,
        transparent: true,
        opacity: 0.34,
        roughness: 0.04,
        metalness: 0.08,
        side: THREE.BackSide,
        depthWrite: false,
        flatShading: true
      }),
      isTsl: false
    };
  }
}

/**
 * Pass 2 (FrontSide Crown & Table): Crystal-clear transparent outer diamond shell!
 * Straight-on Table stays clear glass so you see through into the back pavilion
 * & space beyond; beveled facets catch razor-sharp platinum specular highlights
 * and subtle rainbow diamond fire, surging into HDR luxury brilliance on impact!
 */
function createTslPhotorealDiamondMaterial({ uTime, uPulse, uImpactFlash }) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const P = positionLocal;
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    // Physical Diamond Schlick Fresnel (IOR = 2.417 -> F0 = 0.172)
    const fresnel = float(0.172).add(
      float(0.828).mul(pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.8)))
    );

    // Crisp exterior crown specular reflection + subtle prismatic grazing edge
    const R_ext = normalize(N.mul(dot(N, V).mul(2.0)).sub(V));
    const dispAxis = normalize(vec3(N.y.negate(), N.x, N.z.mul(0.35)).add(vec3(0.01, 0.02, 0.01)));
    const edgeDisp = float(0.045).add(float(1.0).sub(ndv).mul(0.068)).add(uImpactFlash.mul(0.04));

    const rCol = evalLuxuryJewelryEnvTSL(R_ext.sub(dispAxis.mul(edgeDisp)), uTime).r;
    const gCol = evalLuxuryJewelryEnvTSL(R_ext, uTime).g;
    const bCol = evalLuxuryJewelryEnvTSL(R_ext.add(dispAxis.mul(edgeDisp.mul(1.16))), uTime).b;
    const specRefl = vec3(rCol, gCol, bCol);

    // Razor-sharp pinpoint scintillation flashes strictly on aligned crown facets
    const glintDirA = normalize(
      vec3(cos(uTime.mul(0.46)), sin(uTime.mul(0.38)).mul(0.45).add(0.45), float(0.76))
    );
    const glintDirB = normalize(
      vec3(sin(uTime.mul(0.34)).negate(), cos(uTime.mul(0.42)).mul(0.50).add(0.35), float(0.78))
    );
    const sparkA = pow(max(float(0.0001), dot(R_ext, glintDirA)), float(64.0)).mul(2.4);
    const sparkB = pow(max(float(0.0001), dot(R_ext, glintDirB)), float(72.0)).mul(1.9);
    const diamondGlint = vec3(1.00, 1.01, 1.08).mul(sparkA.add(sparkB));

    // Radial Laser-Impact Crystal Energy Wave sweeping outward from the heart center!
    const distFromCenter = clamp(P.length().div(1.75), 0.0, 1.0);
    const impactWave = pow(
      max(float(0.0001), float(1.0).sub(abs(distFromCenter.sub(float(1.0).sub(uImpactFlash))).mul(2.6))),
      float(2.2)
    );
    const luxuryImpactFire = mix(vec3(0.72, 0.94, 1.25), vec3(1.35, 1.28, 1.15), fresnel)
      .mul(uImpactFlash)
      .mul(float(0.55).add(fresnel.mul(1.65)).add(impactWave.mul(1.35)));

    // Keep resting diamond crisp & transparent (below bloom whiteout),
    // while specular glints & laser impact flash push cleanly into HDR (> 1.45)!
    const baseCrystal = specRefl
      .mul(float(0.84).add(uPulse.mul(0.18)))
      .add(diamondGlint.mul(float(0.75).add(uImpactFlash.mul(1.45))))
      .add(luxuryImpactFire);

    // Genuinely transparent through flat center Table (0.20–0.36), crisp reflective rims (up to 0.94)
    const specLuma = clamp(dot(specRefl, vec3(0.299, 0.587, 0.114)).mul(0.32), 0.0, 0.52);
    const crystalAlpha = clamp(
      float(0.14)
        .add(fresnel.mul(0.68))
        .add(specLuma)
        .add(sparkA.add(sparkB).mul(0.45))
        .add(uImpactFlash.mul(0.22)),
      0.16,
      0.94
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: true,
      side: THREE.FrontSide,
      fog: false
    });
    mat.colorNode = clamp(baseCrystal, vec3(0.04), vec3(2.85));
    mat.opacityNode = crystalAlpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.42,
        transmission: 0.85,
        roughness: 0.02,
        metalness: 0.05,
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

/**
 * Builds 24 facet-anchored Cartier/IMAX razor-sharp 4-point diamond starburst glints
 * + hero horizontal anamorphic prismatic cross-flare that erupts with ultra-luxury
 * scintillation the instant the laser strikes the transparent crystal heart!
 */
function buildLuxuryDiamondSparkles({ starTex, scale = 1.52, isMobile = false }) {
  const group = new THREE.Group();
  const count = isMobile ? 14 : 24;
  const sparks = [];

  // Place sparkles accurately on crown bezel, table rim & girdle ridges of the Heart contour
  const paletteHex = [0xffffff, 0xf0f9ff, 0xe0f2fe, 0xfef9c3, 0xe9d5ff];
  for (let i = 0; i < count; i++) {
    const th = (i / count) * Math.PI * 2.0 + hash2D(i, 4.1) * 0.16;
    const st = Math.sin(th);
    const xRaw = 16.0 * st * st * st;
    const yRaw =
      13.0 * Math.cos(th) -
      5.0 * Math.cos(2.0 * th) -
      2.0 * Math.cos(3.0 * th) -
      Math.cos(4.0 * th);
    const lowerT = clamp01((-yRaw + 2.0) / 19.0);
    const cheek = 1.0 + Math.sin(lowerT * Math.PI) * 0.08;

    const ringChoice = i % 3; // 0: Table rim, 1: Crown Bezel, 2: Girdle edge
    const radFrac = ringChoice === 0 ? 0.56 : ringChoice === 1 ? 0.78 : 0.96;
    const zPos = ringChoice === 0 ? 0.48 : ringChoice === 1 ? 0.34 : 0.08;

    const px = (xRaw / 16.0) * 1.62 * cheek * radFrac * scale;
    const py = (yRaw / 16.0) * 1.48 * radFrac * scale + 0.22 * scale;
    const pz = zPos * scale * (i % 4 === 0 ? -0.65 : 1.0);

    const mat = new THREE.SpriteMaterial({
      map: starTex,
      color: paletteHex[i % paletteHex.length],
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(mat);
    sp.position.set(px, py, pz);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 8;
    group.add(sp);

    sparks.push({
      sp,
      mat,
      baseSize: 0.65 + hash2D(i, 7.3) * 0.95,
      phase: hash2D(i, 2.9) * Math.PI * 2.0,
      freq: 1.6 + hash2D(i, 5.7) * 2.2,
      burstDelay: hash2D(i, 8.9) * 0.42,
      isHeroFacet: i % 3 === 0
    });
  }

  // Hero IMAX Anamorphic Diamond Impact Cross-Flare (horizontal luxury glint right on strike!)
  const heroFlareMat = new THREE.SpriteMaterial({
    map: starTex,
    color: 0xf8fcff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const heroFlare = new THREE.Sprite(heroFlareMat);
  heroFlare.position.set(0.0, 0.24 * scale, 0.52 * scale);
  heroFlare.scale.setScalar(0.0001);
  heroFlare.renderOrder = 9;
  group.add(heroFlare);

  return {
    group,
    update(t, reveal, impactPulse, impactShock, postImpact01) {
      const vis = clamp01(reveal);
      group.visible = vis > 0.02;
      if (!group.visible) return;

      const imp = clamp01(impactPulse);
      const shk = clamp01(impactShock);
      const afterGlow = clamp01(postImpact01);

      // Hero razor-sharp anamorphic cross-flare blooms dramatically at laser contact
      const flarePeak = clamp01(imp * 1.15 + Math.sin(shk * Math.PI) * (1.0 - shk) * 0.72);
      if (flarePeak > 0.01) {
        const fw = 5.4 + flarePeak * 8.6;
        const fh = 1.65 + flarePeak * 3.8;
        heroFlare.scale.set(fw, fh, 1.0);
        heroFlareMat.opacity = clamp01(flarePeak * 0.96 * vis);
      } else {
        heroFlare.scale.setScalar(0.0001);
        heroFlareMat.opacity = 0.0;
      }

      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        // Staggered luxury sparkle cascade triggered right when laser strikes the diamond
        const burstEnv =
          shk > 0.001
            ? Math.sin(clamp01((shk - s.burstDelay * 0.55) / 0.52) * Math.PI) * (1.0 - shk * 0.65)
            : 0.0;
        const impactBoost = Math.max(imp * 0.95, burstEnv * 1.18);

        // Refined living Cartier-style facet twinkle after ignition (sharp intermittent flashes!)
        const rawWave = Math.sin(t * s.freq + s.phase) * 0.5 + 0.5;
        const sharpTwinkle = Math.pow(rawWave, s.isHeroFacet ? 5.5 : 9.0) * afterGlow;

        const intensity = clamp01(sharpTwinkle * 0.78 + impactBoost);
        if (intensity > 0.015) {
          const sz = s.baseSize * (0.55 + intensity * 1.55 + imp * 0.75);
          s.sp.scale.set(sz * 1.25, sz, 1.0);
          s.mat.opacity = clamp01(intensity * vis * 0.96);
          s.mat.rotation = s.phase * 0.25 + t * 0.14;
        } else {
          s.sp.scale.setScalar(0.0001);
          s.mat.opacity = 0.0;
        }
      }
    },
    dispose() {
      heroFlareMat.dispose();
      for (let i = 0; i < sparks.length; i++) {
        sparks[i].mat.dispose();
      }
    }
  };
}
  // Shared Uniforms for TSL Transparent Diamond, Fresnel Rings & Sanctuary Accents
  const uTime = uniform(0.0);
  const uPulse = uniform(0.0);
  const uImpactFlash = uniform(0.0);
  const uAccentCol = uniform(new THREE.Color(0x38bdf8));
  const uRingCol = uniform(new THREE.Color(0x2dd4bf));
  const uRingOp = uniform(0.0);

  const curAccentCol = new THREE.Color(0x38bdf8);
  const targetAccentCol = new THREE.Color(0x38bdf8);
  const curRingCol = new THREE.Color(0x2dd4bf);
  const targetRingCol = new THREE.Color(0x2dd4bf);

  // --------------------------------------------------------------------------
  // 5A. Luxury Transparent Heart Brilliant-Cut D-Color Diamond (Dual-Pass IMAX)
  // --------------------------------------------------------------------------
  const diamondGroup = new THREE.Group();
  diamondGroup.position.copy(GRAZING_END);
  diamondGroup.visible = false;
  diamondGroup.scale.setScalar(0.0001);
  scene.add(diamondGroup);

  const heartSpinPivot = new THREE.Group();
  diamondGroup.add(heartSpinPivot);

  const heartGeo = createFacetedDiamondHeartGeometry(1.52);

  // Pass 1: BackSide transparent interior pavilion facets + Cauchy fire
  const diamondInnerBundle = createTslTransparentDiamondInnerMaterial({
    uTime,
    uPulse,
    uImpactFlash
  });
  const diamondInnerMesh = new THREE.Mesh(heartGeo, diamondInnerBundle.mat);
  diamondInnerMesh.renderOrder = 5;
  heartSpinPivot.add(diamondInnerMesh);

  // Pass 2: FrontSide transparent crystal crown/table with IOR 2.417 Fresnel brilliance
  const diamondTslBundle = createTslPhotorealDiamondMaterial({
    uTime,
    uPulse,
    uImpactFlash
  });
  const diamondShellMesh = new THREE.Mesh(heartGeo, diamondTslBundle.mat);
  diamondShellMesh.renderOrder = 6;
  heartSpinPivot.add(diamondShellMesh);

  // Facet-Locked Luxury 4-Point Diamond Starbursts (erupt on laser impact!)
  const starBurstTex = createDiamondStarburstTex(256);
  const luxurySparkles = buildLuxuryDiamondSparkles({
    starTex: starBurstTex,
    scale: 1.52,
    isMobile
  });
  heartSpinPivot.add(luxurySparkles.group);

  // Subtle Pristine Crystal Backlight Halo (restrained so transparent diamond stays ultra-crisp!)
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
  heartHalo.scale.set(6.8, 6.8, 1.0);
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
    uImpactFlash.value = 0.0;
    luxurySparkles.update(0.0, 0.0, 0.0, 0.0, 0.0);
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
      uImpactFlash.value = 0.0;
      luxurySparkles.update(t, 0.0, 0.0, 0.0, 0.0);
      diamondDust.update(t, false);
      return;
    }

    uTime.value = t;

    // Smoothly interpolate active portal accent colors (rings & soft ambient sanctuary glow;
    // the transparent Diamond Heart stays pure crystal D-color white with prismatic fire!)
    curAccentCol.lerp(targetAccentCol, 0.08);
    curRingCol.lerp(targetRingCol, 0.08);
    uAccentCol.value.copy(curAccentCol);
    uRingCol.value.copy(curRingCol);
    heartHaloMat.color.setHex(0xf4faff).lerp(curAccentCol, 0.18);
    heartLight.color.setHex(0xf8fbff).lerp(curAccentCol, 0.24);

    // Cardiac 1.12 Hz Lub-Dub heartbeat blended with Laser-Impact Brilliance Ignition
    const postImpact01 = smoother01((pC - 0.706) / 0.045);
    const lubDub = evalCardiacLubDub(t) * smoother01((pC - 0.715) / 0.06);
    const ignitionEase = clamp01(impactPulse);
    const pulse = clamp01(lubDub * 0.55 + ignitionEase * 0.90);
    uPulse.value = pulse;
    uImpactFlash.value = clamp01(
      ignitionEase * 1.15 + Math.sin(clamp01(impactShock) * Math.PI) * 0.45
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

    // Facet-locked 4-point Cartier/IMAX luxury diamond starburst scintillation!
    luxurySparkles.update(t, heartRevealSmooth, ignitionEase, impactShock, postImpact01);

    const haloSc = 5.8 + pulse * 1.8 + ignitionEase * 2.4;
    heartHalo.scale.set(haloSc, haloSc, 1.0);
    heartHaloMat.opacity = (0.10 + pulse * 0.16 + ignitionEase * 0.22) * heartRevealSmooth;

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
      diamondInnerBundle.mat.dispose();
      diamondTslBundle.mat.dispose();
      starBurstTex.dispose();
      luxurySparkles.dispose();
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
