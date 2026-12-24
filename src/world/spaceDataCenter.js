// ... existing code ...
import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
  positionLocal,
  positionWorld,
  normalWorld,
  cameraPosition,
  vec2,
  vec3,
  float,
  mix,
  dot,
  normalize,
  clamp,
  pow,
  max,
  min,
  smoothstep,
  fract,
  floor,
  abs
} from 'three/tsl';

// ============================================================================
// 1. SHARED ORBITAL-TO-EVEREST TRAJECTORY ANCHOR CONSTANTS
// ... existing code ...
/**
 * Generates an organic turbulent ionized-gas texture for soft volumetric plasma
 * wake puffs & fallback bow-shock layers (ZERO straight stripes, ZERO hard edges!).
 */
function createOrganicPlasmaPuffTexture(seedVal) {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let py = 0; py < size; py++) {
    const ny = (py / (size - 1)) * 2.0 - 1.0;
    for (let px = 0; px < size; px++) {
      const nx = (px / (size - 1)) * 2.0 - 1.0;
      const r = Math.hypot(nx, ny);
      const radial = Math.max(0.0, 1.0 - r);
      const softEnv = radial * radial * (3.0 - 2.0 * radial);

      // Multi-octave fluid gas turbulence
      const warpX = fbm2D(nx * 2.6 + seedVal * 3.7, ny * 2.6 - seedVal * 1.9, 3) * 0.45;
      const warpY = fbm2D(nx * 2.6 - seedVal * 2.1, ny * 2.6 + seedVal * 4.3, 3) * 0.45;
      const gas = fbm2D((nx + warpX) * 3.4 + seedVal, (ny + warpY) * 3.4 - seedVal, 4);
      const density = Math.max(0.0, Math.min(1.0, (gas - 0.16) / 0.72));

      // Real NASA / SpaceX Starship ionized air spectrum:
      // Pale incandescent peach-gold core -> fiery amber mid -> subtle ionized rose-violet fringe
      const coreK = Math.pow(radial, 2.1);
      const midK = Math.pow(radial, 0.9);
      const rCol = 195 + coreK * 60 + midK * 50;
      const gCol = 82 + coreK * 158 + midK * 45;
      const bCol = 128 + coreK * 98 - midK * 48;

      const idx = (py * size + px) * 4;
      d[idx] = Math.max(0, Math.min(255, Math.round(rCol)));
      d[idx + 1] = Math.max(0, Math.min(255, Math.round(gCol)));
      d[idx + 2] = Math.max(0, Math.min(255, Math.round(bCol)));
      d[idx + 3] = Math.round(softEnv * (0.35 + density * 0.65) * 215);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a realistic high-altitude stratospheric twilight backdrop:
 * pitch-black orbital vacuum overhead -> deep indigo mesosphere -> subtle warm
 * atmospheric horizon ionization band (NEVER washes the whole sky cartoon orange!).
 */
function createBlazingDescentSkyTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.00, '#02050d');
  g.addColorStop(0.32, '#060d1e');
  g.addColorStop(0.54, '#132440');
  g.addColorStop(0.68, '#38303b');
  g.addColorStop(0.78, '#7a4835');
  g.addColorStop(0.88, '#302b3c');
  g.addColorStop(1.00, '#091426');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an organic radial-faded stratosphere breach cloud ring texture.
// ... existing code ...
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates radial Prandtl-Glauert transonic condensation disc texture wrapping
// ... existing code ...
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 3. TSL PHOTOREALISTIC PLASMA SHEATH, SUPERSONIC VAPOR & RAYLEIGH EARTH SHADERS
// ============================================================================
function tslHash21(p) {
  const q = fract(p.mul(vec2(127.1, 311.7)));
  const d = dot(q, q.add(45.32));
  const r = q.add(d);
  return fract(r.x.mul(r.y));
}

function tslNoise2D(p) {
  const i = floor(p);
  const f = fract(p);
  const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0)));
  const a = tslHash21(i);
  const b = tslHash21(i.add(vec2(1.0, 0.0)));
  const c = tslHash21(i.add(vec2(0.0, 1.0)));
  const d = tslHash21(i.add(vec2(1.0, 1.0)));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

function tslFbm3(pIn) {
  let p = pIn;
  let v = tslNoise2D(p).mul(0.56);
  p = p.mul(2.08).add(vec2(7.3, 13.1));
  v = v.add(tslNoise2D(p).mul(0.28));
  p = p.mul(2.12).add(vec2(19.4, 5.7));
  v = v.add(tslNoise2D(p).mul(0.16));
  return v;
}

/**
 * Photorealistic NASA/Starship Volumetric Ionized Plasma Sheath TSL Material:
 *  • Uses dual-layer scrolling turbulent FBM gas noise (ZERO straight stripes!)
 *  • Uses physical view-angle Fresnel feathering so the outer shell silhouette
 *    dissolves seamlessly into thin air (ZERO hard cartoon cone outlines!)
 *  • Renders authentic Nitrogen/Oxygen dissociation colors:
 *      white-peach stagnation core -> fiery amber-orange -> delicate ionized magenta-violet fringe
 */
function createPhotorealPlasmaMaterial({ uTime, uHeat, isInnerCore, fallbackTex }) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    // Soft silhouette feathering: inner core glows softly on grazing heat boundary,
    // outer ionized sheath dissolves completely at edges (pow(ndv, 1.35)) -> ZERO hard edges!
    const edgeFeather = isInnerCore
      ? pow(max(float(0.0001), ndv), float(0.85))
      : pow(max(float(0.0001), ndv), float(1.45));

    // Longitudinal envelope along Lathe V (0 = nose stagnation, 1 = aft wake fade)
    const noseIn = smoothstep(0.0, 0.14, pUv.y);
    const tailOut = float(1.0).sub(smoothstep(0.32, 0.96, pUv.y));
    const longEnv = noseIn.mul(tailOut);

    // Multi-scale turbulent gas flow streaming rapidly aft along V
    const flowA = vec2(pUv.x.mul(5.5), pUv.y.mul(4.2).sub(uTime.mul(3.4)));
    const flowB = vec2(pUv.x.mul(11.0).add(uTime.mul(0.55)), pUv.y.mul(8.6).sub(uTime.mul(6.2)));
    const turbA = tslFbm3(flowA);
    const turbB = tslFbm3(flowB);
    const gasWisp = clamp(turbA.mul(0.62).add(turbB.mul(0.38)), 0.0, 1.0);

    // Authentic NASA / Starship plasma temperature spectrum along the hull
    const hotCore = smoothstep(0.38, 0.88, gasWisp.mul(float(1.0).sub(pUv.y.mul(0.55))));
    const cFringe = vec3(0.64, 0.24, 0.48); // Subtle ionized N2 violet-magenta outer fringe
    const cAmber = vec3(0.96, 0.42, 0.14);  // Rich fiery re-entry amber-orange
    const cGold = vec3(1.00, 0.84, 0.62);   // Incandescent white-gold stagnation plasma

    let col = mix(cFringe, cAmber, smoothstep(0.18, 0.62, gasWisp));
    col = mix(col, cGold, hotCore.mul(isInnerCore ? float(0.95) : float(0.58)));

    const baseStrength = isInnerCore ? float(0.46) : float(0.34);
    const alpha = clamp(
      longEnv
        .mul(edgeFeather)
        .mul(smoothstep(0.22, 0.82, gasWisp))
        .mul(uHeat)
        .mul(baseStrength),
      0.0,
      0.56
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
      depthWrite: false
    });
    mat.colorNode = col;
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (err) {
    console.warn('[spaceDataCenter] Plasma TSL fallback activated:', err);
    const mat = new THREE.MeshBasicMaterial({
      map: fallbackTex,
      color: isInnerCore ? 0xffc88a : 0xe07442,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
      depthWrite: false
    });
    return { mat, isTsl: false };
  }
}

/**
 * Photorealistic Prandtl-Glauert Supersonic Vapor Condensation Cone Material:
 * Delicate sunlit atmospheric water-vapor cloud cone (real-world jet shockwave look,
 * NOT a solid neon cyan cartoon cone!).
 */
function createPhotorealVaporConeMaterial({ uTime, uSonic, fallbackTex }) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const edgeFeather = pow(max(float(0.0001), ndv), float(1.15));

    // Sharp leading condensation front fading smoothly into misty turbulent vapor aft
    const frontEdge = smoothstep(0.02, 0.14, pUv.y);
    const aftDissolve = float(1.0).sub(smoothstep(0.22, 0.92, pUv.y));
    const turb = tslFbm3(vec2(pUv.x.mul(7.0), pUv.y.mul(5.0).sub(uTime.mul(4.5))));

    // Real atmospheric vapor color: crisp backlit mist white with subtle sky-blue shadow
    const col = mix(vec3(0.76, 0.86, 0.96), vec3(0.98, 0.99, 1.00), smoothstep(0.32, 0.78, turb));
    const alpha = clamp(
      frontEdge
        .mul(aftDissolve)
        .mul(edgeFeather)
        .mul(float(0.32).add(turb.mul(0.68)))
        .mul(uSonic)
        .mul(0.46),
      0.0,
      0.52
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      blending: THREE.NormalBlending,
      side: THREE.DoubleSide,
      fog: false,
      depthWrite: false
    });
    mat.colorNode = col;
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (err) {
    console.warn('[spaceDataCenter] Vapor cone TSL fallback activated:', err);
    const mat = new THREE.MeshBasicMaterial({
      map: fallbackTex,
      color: 0xe6f2ff,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      fog: false,
      depthWrite: false
    });
    return { mat, isTsl: false };
  }
}

function createEarthAtmosphereMaterial(uAtmosOpacity) {
// ... existing code ...
  const serverTex = createServerRackTexture();
  const solarTex = createSolarArrayTexture();
  const bayHeaderTex = createBayHeaderDecalTexture();
  const earthTex = createOrbitalEarthTexture();
  const plasmaPuffTexA = createOrganicPlasmaPuffTexture(1.9);
  const plasmaPuffTexB = createOrganicPlasmaPuffTexture(5.4);
  const blazingSkyTex = createBlazingDescentSkyTexture();
  const vaporDiscTex = createVaporDiscTexture();
  const cloudTexA = createStratosphereCloudTexture(2.1);
  const cloudTexB = createStratosphereCloudTexture(6.7);
// ... existing code ...
  // --------------------------------------------------------------------------
  // 4E. Photorealistic NASA/Starship Ionized Plasma Sheath, Volumetric Meteor
  //     Wake & Delicate Prandtl-Glauert Supersonic Vapor Cone (ZERO Cartoon FX!)
  // --------------------------------------------------------------------------
  const reentryRig = new THREE.Group();
  reentryRig.visible = true;
  reentryRig.scale.setScalar(0.0001);
  spaceRoot.add(reentryRig);

  const uPlasmaTime = uniform(0.0);
  const uPlasmaHeat = uniform(0.0);
  const uSonicShock = uniform(0.0);

  // Soft blunt-body detached plasma bow-shock geometry hugging windward nose & belly
  const shockPts = [
    new THREE.Vector2(0.02,  2.15),
    new THREE.Vector2(0.74,  1.95),
    new THREE.Vector2(1.48,  1.42),
    new THREE.Vector2(2.14,  0.58),
    new THREE.Vector2(2.62, -0.58),
    new THREE.Vector2(2.88, -1.95),
    new THREE.Vector2(3.04, -3.40)
  ];
  const shockGeo = new THREE.LatheGeometry(shockPts, 44);
  shockGeo.rotateX(Math.PI / 2);

  const shockOuterRig = createPhotorealPlasmaMaterial({
    uTime: uPlasmaTime,
    uHeat: uPlasmaHeat,
    isInnerCore: false,
    fallbackTex: plasmaPuffTexA
  });
  const shockOuterMesh = new THREE.Mesh(shockGeo, shockOuterRig.mat);
  shockOuterMesh.renderOrder = 5;
  reentryRig.add(shockOuterMesh);

  const shockInnerRig = createPhotorealPlasmaMaterial({
    uTime: uPlasmaTime,
    uHeat: uPlasmaHeat,
    isInnerCore: true,
    fallbackTex: plasmaPuffTexB
  });
  const shockInnerMesh = new THREE.Mesh(shockGeo, shockInnerRig.mat);
  shockInnerMesh.scale.set(0.84, 0.80, 0.90);
  shockInnerMesh.renderOrder = 5;
  reentryRig.add(shockInnerMesh);

  // Subtle nose stagnation ionization halo (clamped low — never flat bright white/orange!)
  const noseHeatMat = new THREE.SpriteMaterial({
    map: plasmaPuffTexA,
    color: 0xffd2a6,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const noseHeatSprite = new THREE.Sprite(noseHeatMat);
  noseHeatSprite.position.set(0, -0.22, 1.55);
  noseHeatSprite.scale.set(3.2, 2.2, 1);
  noseHeatSprite.renderOrder = 5;
  reentryRig.add(noseHeatSprite);

  // Volumetric Billowing Plasma & Ionized Smoke Wake (40 organic soft gas sprites
  // streaming gracefully aft along -Z -> looks cinematic & realistic from BOTH close & afar!)
  const wakePuffCount = state.ultra ? 44 : 26;
  const wakePuffs = [];
  for (let w = 0; w < wakePuffCount; w++) {
    const isSmokeOuter = w % 3 === 0;
    const wMat = new THREE.SpriteMaterial({
      map: w % 2 === 0 ? plasmaPuffTexA : plasmaPuffTexB,
      color: isSmokeOuter ? 0xd98052 : 0xffb978,
      transparent: true,
      opacity: 0.0,
      blending: isSmokeOuter ? THREE.NormalBlending : THREE.AdditiveBlending,
      fog: false,
      depthWrite: false
    });
    const sp = new THREE.Sprite(wMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    reentryRig.add(sp);
    wakePuffs.push({
      sprite: sp,
      mat: wMat,
      phase: w / wakePuffCount,
      seedX: (hash2D(w, 2.3) - 0.5) * 2.0,
      seedY: (hash2D(w, 6.1) - 0.5) * 2.0,
      speed: 0.62 + hash2D(w, 9.1) * 0.28,
      baseScale: 1.55 + hash2D(w, 4.7) * 1.45,
      isSmokeOuter
    });
  }

  // Photorealistic Prandtl-Glauert Supersonic Vapor Condensation Cone (Shot 4 Sky Plunge)
  // Soft atmospheric moisture condensation shroud — ZERO neon cyan wireframe rings!
  const sonicGroup = new THREE.Group();
  sonicGroup.visible = true;
  sonicGroup.scale.setScalar(0.0001);
  reentryRig.add(sonicGroup);

  const machConePts = [
    new THREE.Vector2(0.18,  1.85),
    new THREE.Vector2(1.42,  0.55),
    new THREE.Vector2(3.10, -1.25),
    new THREE.Vector2(4.95, -3.45),
    new THREE.Vector2(6.55, -5.60)
  ];
  const machConeGeo = new THREE.LatheGeometry(machConePts, 48);
  machConeGeo.rotateX(Math.PI / 2);

  const vaporConeRig = createPhotorealVaporConeMaterial({
    uTime: uPlasmaTime,
    uSonic: uSonicShock,
    fallbackTex: vaporDiscTex
  });
  const machConeMesh = new THREE.Mesh(machConeGeo, vaporConeRig.mat);
  machConeMesh.renderOrder = 5;
  sonicGroup.add(machConeMesh);

  // Translucent Prandtl-Glauert Transonic Condensation Collar around Stealth wings
  const vaporDiscMat = new THREE.MeshBasicMaterial({
    map: vaporDiscTex,
    color: 0xf4f9ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const vaporDiscMesh = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 8.4), vaporDiscMat);
  vaporDiscMesh.position.set(0, 0, -0.35);
  vaporDiscMesh.renderOrder = 5;
  sonicGroup.add(vaporDiscMesh);

  const tmpLookTarget = new THREE.Vector3();

  // Delicate Sub-Pixel Molten-Thermal Embers (tiny soft glowing motes peeling off the
  // RCC heat shield — replaces the cartoon rectangular BoxGeometry speedline sticks!)
  const emberCount = state.ultra ? 84 : 46;
  const emberGeo = new THREE.PlaneGeometry(0.11, 0.11);
  const emberMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xffc684,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const emberMesh = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
  emberMesh.frustumCulled = false;
  emberMesh.renderOrder = 4;
  reentryRig.add(emberMesh);

  const emberSeeds = [];
  for (let i = 0; i < emberCount; i++) {
    const ang = hash2D(i, 3.3) * Math.PI * 2.0;
    const rad = 0.75 + hash2D(i, 7.1) * 2.35;
    emberSeeds.push({
      x: Math.cos(ang) * rad,
      y: Math.sin(ang) * rad * 0.72 - 0.15,
      phase: hash2D(i, 9.7),
      speed: 1.35 + hash2D(i, 5.5) * 1.15,
      size: 0.35 + hash2D(i, 2.3) * 0.75
    });
  }
  const emberDummy = new THREE.Object3D();

  // --------------------------------------------------------------------------
  // 4F. Upper-Stratosphere Cloud Breach Deck (Seamless Space -> Everest Gate)
// ... existing code ...
    // 1B. Subtle Stratospheric Twilight Horizon Backdrop (keeps upper space dark & real!)
    if (rb > 0.008) {
      blazingSkyDome.scale.setScalar(1.0);
      blazingSkyDome.position.copy(cameraPos);
      blazingSkyDome.rotation.y = t * 0.015;
      blazingSkyMat.opacity = rb * 0.65;
    } else {
      blazingSkyDome.scale.setScalar(0.0001);
      blazingSkyMat.opacity = 0.0;
    }

    // 2. Curved Planet Earth swells gracefully beneath the unhurried orbital approach
// ... existing code ...
    // 4. Velocity-Aligned Photorealistic NASA Plasma Sheath, Volumetric Fire Wake
    //    & Subtle Prandtl-Glauert Supersonic Vapor Condensation Cone
    const fxActive = heat > 0.01 || mTail > 0.01 || sShock > 0.01;
    uPlasmaTime.value = t;
    uPlasmaHeat.value = heat;
    uSonicShock.value = sShock;

    if (fxActive && dronePos) {
      reentryRig.scale.setScalar(1.0);
      reentryRig.position.copy(dronePos);
      if (velDir && velDir.lengthSq() > 0.001) {
        tmpLookTarget.copy(dronePos).add(velDir);
        reentryRig.lookAt(tmpLookTarget);
      } else if (droneQuat) {
        reentryRig.quaternion.copy(droneQuat);
      }

      // 4A. Photorealistic Ionized Plasma Sheath + Delicate Drifting Thermal Embers
      if (heat > 0.01) {
        const gentleBreath = 0.94 + 0.06 * Math.sin(t * 6.5);
        shockOuterMesh.scale.set(1.02, 0.94, 1.02);
        shockInnerMesh.scale.set(0.84, 0.80, 0.90);
        if (!shockOuterRig.isTsl) shockOuterRig.mat.opacity = 0.30 * heat * gentleBreath;
        if (!shockInnerRig.isTsl) shockInnerRig.mat.opacity = 0.26 * heat;

        noseHeatMat.opacity = 0.24 * heat * gentleBreath;
        emberMat.opacity = 0.42 * heat;

        for (let i = 0; i < emberCount; i++) {
          const em = emberSeeds[i];
          const zCycle = (em.phase + t * em.speed) % 1.0;
          const spread = 1.0 + zCycle * 1.15;
          const lz = 1.4 - zCycle * 15.5;
          const lifeFade = Math.sin(zCycle * Math.PI);
          emberDummy.position.set(
            em.x * spread + Math.sin(t * 2.4 + i) * 0.14 * zCycle,
            em.y * spread + Math.cos(t * 2.1 + i) * 0.12 * zCycle,
            lz
          );
          emberDummy.rotation.set(0, 0, t * 1.2 + i);
          emberDummy.scale.setScalar(Math.max(0.0001, em.size * lifeFade * (0.45 + heat * 0.75)));
          emberDummy.updateMatrix();
          emberMesh.setMatrixAt(i, emberDummy.matrix);
        }
        emberMesh.instanceMatrix.needsUpdate = true;
      } else {
        shockOuterMesh.scale.setScalar(0.0001);
        shockInnerMesh.scale.setScalar(0.0001);
        noseHeatMat.opacity = 0.0;
        emberMat.opacity = 0.0;
      }

      // 4B. Volumetric Billowing Ionized Plasma & Vapor Wake (Photorealistic from Close & Afar!)
      const wakeStrength = Math.max(heat * 0.75, mTail);
      if (wakeStrength > 0.01) {
        for (let w = 0; w < wakePuffCount; w++) {
          const pf = wakePuffs[w];
          const life = (pf.phase + t * pf.speed) % 1.0;
          // Stream softly rearward along -Z, expanding gently as ionized gas cools & disperses
          const driftLen = 18.5 + mTail * 10.5;
          const spread = 0.38 + life * life * 3.1;
          pf.sprite.position.set(
            pf.seedX * spread * 0.72 + Math.sin(life * 5.0 + w) * 0.22 * life,
            pf.seedY * spread * 0.56 - 0.14 + Math.cos(life * 4.5 + w) * 0.18 * life,
            0.45 - life * driftLen
          );

          const puffSize = pf.baseScale * (0.52 + life * 2.15) * (0.65 + mTail * 0.55);
          pf.sprite.scale.set(puffSize, puffSize * 0.88, 1);

          const fadeIn = Math.min(1.0, life / 0.14);
          const fadeOut = Math.pow(Math.max(0.0, 1.0 - life), 1.45);
          const maxOp = pf.isSmokeOuter ? 0.17 : 0.24;
          pf.mat.opacity = fadeIn * fadeOut * maxOp * wakeStrength;
        }
      } else {
        for (let w = 0; w < wakePuffCount; w++) {
          wakePuffs[w].sprite.scale.setScalar(0.0001);
          wakePuffs[w].mat.opacity = 0.0;
        }
      }

      // 4C. Photorealistic Prandtl-Glauert Supersonic Vapor Shock Cone (Shot 4 Sky Plunge)
      if (sShock > 0.01) {
        sonicGroup.scale.setScalar(1.0);
        const coneBreath = 0.96 + 0.04 * Math.sin(t * 9.0);
        machConeMesh.scale.set(0.92 + sShock * 0.18, 0.92 + sShock * 0.18, 1.0);
        if (!vaporConeRig.isTsl) vaporConeRig.mat.opacity = 0.34 * sShock * coneBreath;

        vaporDiscMesh.scale.setScalar((0.76 + sShock * 0.36) * coneBreath);
        vaporDiscMesh.rotation.z = t * 0.22;
        vaporDiscMat.opacity = 0.38 * sShock;
      } else {
        sonicGroup.scale.setScalar(0.0001);
        if (!vaporConeRig.isTsl) vaporConeRig.mat.opacity = 0.0;
        vaporDiscMat.opacity = 0.0;
      }
    } else {
      reentryRig.scale.setScalar(0.0001);
      sonicGroup.scale.setScalar(0.0001);
      noseHeatMat.opacity = 0.0;
      emberMat.opacity = 0.0;
      vaporDiscMat.opacity = 0.0;
      for (let w = 0; w < wakePuffCount; w++) {
        wakePuffs[w].sprite.scale.setScalar(0.0001);
        wakePuffs[w].mat.opacity = 0.0;
      }
    }

    // 5. Stratosphere Cloud Breach Deck (drone punches through into Everest sunset)
// ... existing code ...
  function dispose() {
    try {
      serverTex.dispose();
      solarTex.dispose();
      bayHeaderTex.dispose();
      earthTex.dispose();
      plasmaPuffTexA.dispose();
      plasmaPuffTexB.dispose();
      blazingSkyTex.dispose();
      vaporDiscTex.dispose();
      cloudTexA.dispose();
      cloudTexB.dispose();
      spaceRoot.traverse((obj) => {
// ... existing code ...
