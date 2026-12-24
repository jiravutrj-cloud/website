/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6B — Orbital Space Data Center
 *           & Sci-Fi Atmospheric Re-Entry Corridor)
 * Purpose : Builds the Sci-Fi Orbital Space Data Center launch bay (with
 *           illuminated quantum server racks, retracting docking clamps,
 *           sequential catapult runway chevrons, counter-rotating orbital ring,
 *           and solar arrays), curved Planet Earth limb with Rayleigh blue
 *           atmosphere glow, deep orbital starfield, aerodynamic plasma
 *           bow-shock & hypersonic slipstream ribbons for atmospheric re-entry,
 *           and high-altitude stratosphere breach clouds.
 *           100% WebGPU-safe: permanently mounted pools using scale-fade
 *           (0.0001) instead of mid-flight .visible toggling.
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  positionWorld,
  normalWorld,
  cameraPosition,
  vec3,
  float,
  mix,
  dot,
  normalize,
  clamp,
  pow,
  max,
  smoothstep
} from 'three/tsl';

// ============================================================================
// 1. SHARED ORBITAL-TO-EVEREST TRAJECTORY ANCHOR CONSTANTS
//    Shared with cameraDirector.js & main.js for C2-continuous handoff.
// ============================================================================
export const SPACE_CONSTANTS = Object.freeze({
  // Drone rests inside the Orbital Space Data Center launch bay during CHARGING X1
  DOCK_POS: new THREE.Vector3(0.0, 260.0, 260.0),
  // Open mouth of the orbital launch tunnel overlooking curved Earth limb
  AIRLOCK_EXIT_POS: new THREE.Vector3(0.0, 259.6, 234.0),
  // Orbital dive ignition point where twin rear (-Z) plasma thrusters fire
  IGNITION_POS: new THREE.Vector3(0.4, 246.0, 206.0),
  // Peak Sci-Fi atmospheric re-entry corridor (Mach-20 bow-shock & slipstream)
  REENTRY_PEAK_POS: new THREE.Vector3(0.9, 162.0, 152.0),
  // Upper stratosphere cloud-deck breach -> plasma off, 4 propellers spool up
  CLOUD_BREACH_POS: new THREE.Vector3(1.1, 74.0, 114.0),
  // Seamless handoff matching camSpline(0.0) over Rongbuk Glacier / Everest
  EVEREST_HANDOFF_POS: new THREE.Vector3(1.12, 16.15, 96.6)
});

// ============================================================================
// 2. PROCEDURAL SCI-FI & PLANETARY TEXTURES (ZERO EXTERNAL CORS DEPENDENCY)
// ============================================================================

function hash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x, y) {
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

function fbm2D(x, y, octaves = 4) {
  let v = 0.0;
  let amp = 0.52;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    v += valueNoise2D(x * freq, y * freq) * amp;
    freq *= 2.06;
    amp *= 0.48;
  }
  return v;
}

/**
 * Generates an illuminated Sci-Fi Quantum Server Rack texture for the interior
 * walls of the Space Data Center launch bay (crisp Apple/Keynote precision).
 */
function createServerRackTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d');

  // Deep anodized carbon-slate rack chassis
  ctx.fillStyle = '#09111f';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle brushed titanium structural columns
  ctx.fillStyle = '#142238';
  for (let col = 0; col < 4; col++) {
    ctx.fillRect(col * 128, 0, 12, 512);
    ctx.fillRect(col * 128 + 116, 0, 12, 512);
  }

  // Horizontal server blade bays with status optics
  for (let row = 0; row < 16; row++) {
    const y = row * 32;
    ctx.fillStyle = '#0e192d';
    ctx.fillRect(14, y + 4, 484, 24);
    ctx.strokeStyle = 'rgba(148, 197, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(14.5, y + 4.5, 483, 23);

    for (let col = 0; col < 4; col++) {
      const bx = col * 128 + 20;
      // Optical fiber cooling strip
      const glowHue = (row + col) % 5 === 0 ? 'rgba(45, 212, 191, 0.85)' : 'rgba(56, 189, 248, 0.78)';
      ctx.fillStyle = glowHue;
      ctx.fillRect(bx, y + 13, 34, 3);

      // Precision telemetry micro-LEDs
      for (let led = 0; led < 7; led++) {
        const seed = hash2D(row * 13 + led, col * 7 + 3);
        if (seed > 0.32) {
          ctx.fillStyle =
            seed > 0.86
              ? '#e0f7ff'
              : seed > 0.62
                ? '#22d3ee'
                : '#38bdf8';
          ctx.fillRect(bx + 44 + led * 6, y + 12, 3, 5);
        }
      }
    }
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates crisp photovoltaic silicon cell + gold-busbar solar array texture.
 */
function createSolarArrayTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 256;
  const ctx = cv.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 512, 256);
  bg.addColorStop(0.0, '#07142b');
  bg.addColorStop(0.5, '#0d2654');
  bg.addColorStop(1.0, '#061124');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 256);

  // Silicon solar cells
  ctx.strokeStyle = 'rgba(186, 224, 255, 0.24)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Gold orbital power busbars
  ctx.fillStyle = 'rgba(245, 198, 108, 0.55)';
  ctx.fillRect(0, 125, 512, 6);
  ctx.fillRect(0, 4, 512, 4);
  ctx.fillRect(0, 248, 512, 4);

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates the crisp overhead gantry identification header inside the hangar.
 */
function createBayHeaderDecalTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 192;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 1024, 192);

  // Sleek dark sapphire glass plate
  ctx.fillStyle = 'rgba(8, 17, 34, 0.86)';
  ctx.fillRect(24, 24, 976, 144);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 976, 144);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e0f2fe';
  ctx.font = '600 44px Montserrat, Inter, sans-serif';
  ctx.fillText('ORGAN CLOUD 2.0  •  ORBITAL DATA CENTER', 512, 78);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '500 22px monospace';
  ctx.fillText('LAUNCH BAY 01  //  AERO-AI X1  //  LOW EARTH ORBIT 408 KM', 512, 132);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a photorealistic procedural Planet Earth surface + swirling cloud
 * cover texture optimized for the orbital horizon view above Asia / Himalaya.
 */
function createOrbitalEarthTexture() {
  const w = 1024;
  const h = 512;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const latFactor = Math.abs(v - 0.5) * 2.0; // 0 equator -> 1 pole
    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);

      // Continental height mask (Himalayan/Eurasian plateau focus)
      const cont = fbm2D(u * 6.5 + 1.8, v * 4.2 + 0.9, 5);
      const fine = fbm2D(u * 22.0 - 3.1, v * 14.0 + 2.4, 3);
      const isLand = cont > 0.53;

      // Deep orbital sapphire ocean vs arid Tibetan/Himalayan highlands
      let r = 8 + fine * 14;
      let g = 34 + fine * 28;
      let b = 88 + fine * 42;

      if (isLand) {
        const elev = Math.max(0, Math.min(1, (cont - 0.53) / 0.32));
        const snowLine = Math.max(0, Math.min(1, (elev - 0.42) * 2.6 + latFactor * 0.55));
        const lr = 72 + elev * 78 + fine * 24;
        const lg = 76 + elev * 68 + fine * 20;
        const lb = 68 + elev * 52 + fine * 16;

        r = lr * (1 - snowLine) + 236 * snowLine;
        g = lg * (1 - snowLine) + 244 * snowLine;
        b = lb * (1 - snowLine) + 252 * snowLine;
      }

      // Swirling planetary cyclone & jet-stream cloud belts
      const warpX = fbm2D(u * 5.0 + 7.2, v * 5.0 - 2.1, 3) * 0.35;
      const cloudN = fbm2D((u + warpX) * 11.0, v * 8.5 + 4.3, 5);
      const cloudMask = Math.max(0, Math.min(1, (cloudN - 0.48) / 0.34));
      const cloudSoft = cloudMask * cloudMask * (3.0 - 2.0 * cloudMask);

      r = r * (1 - cloudSoft * 0.88) + 244 * (cloudSoft * 0.88);
      g = g * (1 - cloudSoft * 0.88) + 249 * (cloudSoft * 0.88);
      b = b * (1 - cloudSoft * 0.88) + 255 * (cloudSoft * 0.88);

      // Gentle sunlit terminator gradient (golden-bright on +U west side, twilight indigo on east)
      const sunSide = Math.max(0.18, Math.min(1.08, 0.28 + Math.sin(u * Math.PI) * 0.92));
      r *= sunSide;
      g *= sunSide * 0.98 + 0.02;
      b *= Math.min(1.05, sunSide * 0.92 + 0.14);

      const idx = (py * w + px) * 4;
      d[idx] = Math.max(0, Math.min(255, Math.round(r)));
      d[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      d[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates the sleek translucent Sci-Fi Atmospheric Re-Entry Plasma Bow-Shock
 * texture (fiery incandescent amber-gold stagnation dome -> glowing orange-peach
 * plasma flames -> delicate ionized rim matching Blazing Descent).
 */
function createPlasmaBowShockTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  // Vertical gradient along lathe V: top (v=0, nose apex) -> bottom (v=1, trailing wake)
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.00, 'rgba(255, 248, 224, 0.18)');
  g.addColorStop(0.10, 'rgba(255, 224, 152, 0.88)');
  g.addColorStop(0.28, 'rgba(255, 162, 72, 0.72)');
  g.addColorStop(0.55, 'rgba(242, 114, 48, 0.38)');
  g.addColorStop(0.82, 'rgba(196, 138, 102, 0.14)');
  g.addColorStop(1.00, 'rgba(92, 164, 232, 0.00)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Fluid fiery aerodynamic plasma filament streaks
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 42; i++) {
    const x = (i / 42) * 512 + (hash2D(i, 1.3) - 0.5) * 16;
    const w = 4 + hash2D(i, 4.7) * 16;
    const sg = ctx.createLinearGradient(0, 12, 0, 490);
    sg.addColorStop(0.0, 'rgba(255, 242, 206, 0.0)');
    sg.addColorStop(0.20, 'rgba(255, 204, 118, 0.28)');
    sg.addColorStop(0.58, 'rgba(255, 136, 64, 0.16)');
    sg.addColorStop(1.0, 'rgba(255, 120, 60, 0.0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x, 12, w, 478);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates the fiery golden-amber atmospheric re-entry sky backdrop texture
 * (rich burnt-orange zenith -> glowing peach-gold plasma horizon -> cool deep-slate lower haze)
 * matching the Blazing Descent frames (00:16–00:26) without blowing out to white.
 */
function createBlazingDescentSkyTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.00, '#4a241c');
  g.addColorStop(0.24, '#9b4d2e');
  g.addColorStop(0.46, '#d9884c');
  g.addColorStop(0.62, '#e8b67c');
  g.addColorStop(0.78, '#c78c62');
  g.addColorStop(1.00, '#2c3d59');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Soft golden plasma nebula clouds across the upper atmosphere
  for (let i = 0; i < 16; i++) {
    const cx = hash2D(i, 2.1) * 512;
    const cy = 120 + hash2D(i, 5.7) * 240;
    const rad = 85 + hash2D(i, 8.9) * 140;
    const rg = ctx.createRadialGradient(cx, cy, 8, cx, cy, rad);
    rg.addColorStop(0.0, 'rgba(255, 224, 168, 0.24)');
    rg.addColorStop(0.55, 'rgba(244, 148, 76, 0.10)');
    rg.addColorStop(1.0, 'rgba(244, 148, 76, 0.0)');
    ctx.fillStyle = rg;
    ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an organic radial-faded stratosphere breach cloud ring texture.
 */
function createStratosphereCloudTexture(seed) {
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
      const outer = Math.max(0, Math.min(1, 1.0 - (r - 0.18) / 0.74));
      const soft = outer * outer * outer;
      const n = fbm2D(nx * 2.8 + seed * 3.1, ny * 2.8 - seed * 2.2, 4);
      const dens = Math.max(0, Math.min(1, (n - 0.24) / 0.56));

      const idx = (py * size + px) * 4;
      d[idx] = 242;
      d[idx + 1] = 248;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(soft * dens * 215);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates crisp translucent Supersonic / Ultrasonic Mach Shockwave Cone &
 * Prandtl-Glauert atmospheric pressure condensation texture (radial shock rings
 * + vapor shear streaks — zero hard polygonal edges!).
 */
function createMachShockConeTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  // Leading crisp white-cyan compression front (v=0) -> trailing expanding vapor wave (v=1)
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.00, 'rgba(235, 250, 255, 0.00)');
  g.addColorStop(0.08, 'rgba(255, 255, 255, 0.92)');
  g.addColorStop(0.18, 'rgba(186, 236, 255, 0.68)');
  g.addColorStop(0.42, 'rgba(140, 214, 255, 0.28)');
  g.addColorStop(0.76, 'rgba(165, 224, 255, 0.10)');
  g.addColorStop(1.00, 'rgba(165, 224, 255, 0.00)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Fine supersonic acoustic compression ripple bands
  for (let r = 0; r < 5; r++) {
    const ry = 42 + r * 58;
    const band = ctx.createLinearGradient(0, ry - 14, 0, ry + 14);
    band.addColorStop(0.0, 'rgba(255, 255, 255, 0.0)');
    band.addColorStop(0.5, `rgba(232, 248, 255, ${(0.34 - r * 0.05).toFixed(2)})`);
    band.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = band;
    ctx.fillRect(0, ry - 14, 512, 28);
  }

  // Aerodynamic shear vapor filaments streaming aft
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 48; i++) {
    const x = (i / 48) * 512 + (hash2D(i, 6.1) - 0.5) * 10;
    const w = 2 + hash2D(i, 2.9) * 8;
    const sg = ctx.createLinearGradient(0, 18, 0, 470);
    sg.addColorStop(0.0, 'rgba(255, 255, 255, 0.0)');
    sg.addColorStop(0.16, 'rgba(240, 252, 255, 0.24)');
    sg.addColorStop(0.65, 'rgba(186, 232, 255, 0.08)');
    sg.addColorStop(1.0, 'rgba(186, 232, 255, 0.0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x, 18, w, 452);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates radial Prandtl-Glauert transonic condensation disc texture wrapping
 * cleanly around the Stealth wings during high-speed atmospheric punch.
 */
function createVaporDiscTexture() {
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
      const ang = Math.atan2(ny, nx);

      // Donut pressure ring around fuselage (inner clear ~0.24, bright peak ~0.52, soft outer fade 0.94)
      const innerCut = Math.max(0, Math.min(1, (r - 0.22) / 0.16));
      const outerFade = Math.max(0, Math.min(1, 1.0 - (r - 0.44) / 0.50));
      const ringEnv = innerCut * outerFade * outerFade;
      const wisps = 0.62 + 0.38 * fbm2D(Math.cos(ang) * 3.5 + 4.1, Math.sin(ang) * 3.5 + r * 4.0, 3);

      const idx = (py * size + px) * 4;
      d[idx] = 236;
      d[idx + 1] = 248;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(ringEnv * wisps * 220);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 3. RAYLEIGH EARTH ATMOSPHERE LIMB SHELL (SAFE TSL + AUTOMATIC FALLBACK)
// ============================================================================
function createEarthAtmosphereMaterial(uAtmosOpacity) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(dot(N, V), 0.0, 1.0);
    const fresnelBase = max(float(0.0001), float(1.0).sub(ndv));
    const rimOuter = pow(fresnelBase, float(3.4));
    const rimSharp = pow(fresnelBase, float(6.8));

    // Classic NASA/IMAX Rayleigh scatter: cobalt blue -> electric sky cyan -> thin white edge
    const col = mix(vec3(0.14, 0.48, 0.96), vec3(0.58, 0.88, 1.00), rimSharp);
    const alpha = clamp(rimOuter.mul(0.88).add(rimSharp.mul(0.35)), 0.0, 0.92).mul(uAtmosOpacity);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    mat.colorNode = col;
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (err) {
    console.warn('[spaceDataCenter] TSL atmosphere fallback activated:', err);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    return { mat, isTsl: false };
  }
}

// ============================================================================
// 4. SPACE DATA CENTER MASTER FACTORY
// ============================================================================

/**
 * Builds the complete Orbital Space Data Center, Curved Planet Earth,
 * Deep Starfield, Atmospheric Re-Entry Bow-Shock & Slipstream, and Stratosphere
 * Cloud Breach Deck.
 *
 * @param {{
 *   scene: THREE.Scene,
 *   glowTex: THREE.Texture,
 *   state: ReturnType<import('../config.js').createInitialState>
 * }} params
 */
export function createSpaceDataCenter({ scene, glowTex, state }) {
  const spaceRoot = new THREE.Group();
  spaceRoot.visible = true; // Permanently mounted in WebGPU (scale to 0.0001 when inactive)
  scene.add(spaceRoot);

  // --------------------------------------------------------------------------
  // 4A. Shared Sci-Fi Space Station Materials
  // --------------------------------------------------------------------------
  const serverTex = createServerRackTexture();
  const solarTex = createSolarArrayTexture();
  const bayHeaderTex = createBayHeaderDecalTexture();
  const earthTex = createOrbitalEarthTexture();
  const bowShockTex = createPlasmaBowShockTexture();
  const blazingSkyTex = createBlazingDescentSkyTexture();
  const machConeTex = createMachShockConeTexture();
  const vaporDiscTex = createVaporDiscTexture();
  const cloudTexA = createStratosphereCloudTexture(2.1);
  const cloudTexB = createStratosphereCloudTexture(6.7);

  const matHullCeramic = new THREE.MeshPhysicalMaterial({
    color: 0xdbe5f0,
    roughness: 0.28,
    metalness: 0.22,
    clearcoat: 0.72,
    clearcoatRoughness: 0.18,
    fog: false
  });
  const matTitaniumDark = new THREE.MeshStandardMaterial({
    color: 0x1e2b3e,
    roughness: 0.36,
    metalness: 0.82,
    fog: false
  });
  const matServerWall = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: serverTex,
    emissive: new THREE.Color(0x1cb4e8),
    emissiveMap: serverTex,
    emissiveIntensity: 0.72,
    roughness: 0.34,
    metalness: 0.55,
    fog: false
  });
  const matSolarWing = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: solarTex,
    roughness: 0.22,
    metalness: 0.65,
    emissive: new THREE.Color(0x0b254a),
    emissiveIntensity: 0.22,
    fog: false
  });
  const matCyanBeacon = new THREE.MeshStandardMaterial({
    color: 0xd8f5ff,
    emissive: new THREE.Color(0x22d3ee),
    emissiveIntensity: 1.85,
    roughness: 0.20,
    fog: false
  });
  const matGoldFoil = new THREE.MeshStandardMaterial({
    color: 0xd8a84e,
    roughness: 0.30,
    metalness: 0.88,
    fog: false
  });

  // --------------------------------------------------------------------------
  // 4B. Orbital Space Data Center Station Assembly (Centered at DOCK_POS)
  // --------------------------------------------------------------------------
  const stationGroup = new THREE.Group();
  stationGroup.position.copy(SPACE_CONSTANTS.DOCK_POS);
  spaceRoot.add(stationGroup);

  // 1. Pressurized Launch Bay Tunnel (Open along -Z for clean drone exit)
  const bayLength = 26.0;
  const bayWidth = 9.2;
  const bayHeight = 6.0;

  // Floor deck with recessed central optical launch track
  const floorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(bayWidth, 0.55, bayLength),
    matTitaniumDark
  );
  floorMesh.position.set(0, -2.55, -8.0);
  stationGroup.add(floorMesh);

  // Ceiling structural spine
  const ceilMesh = new THREE.Mesh(
    new THREE.BoxGeometry(bayWidth + 0.6, 0.65, bayLength),
    matHullCeramic
  );
  ceilMesh.position.set(0, 3.15, -8.0);
  stationGroup.add(ceilMesh);

  // Left & Right Quantum Data Server Rack Walls
  [-1, 1].forEach((side) => {
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, bayHeight - 0.5, bayLength - 1.0),
      matServerWall
    );
    wall.position.set(side * (bayWidth * 0.5), 0.30, -8.0);
    stationGroup.add(wall);

    // Outer white ceramic armor fairing
    const outerShell = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, bayHeight + 0.8, bayLength + 1.0),
      matHullCeramic
    );
    outerShell.position.set(side * (bayWidth * 0.5 + 0.88), 0.30, -8.0);
    stationGroup.add(outerShell);

    // Optical data conduit strips along deck edges
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 0.08, bayLength - 1.2),
      matCyanBeacon
    );
    strip.position.set(side * 2.45, -2.24, -8.0);
    stationGroup.add(strip);
  });

  // Structural Rib Arches & Sequential Catapult Launch Beacons (6 Gates)
  const runwayBeacons = [];
  for (let g = 0; g < 6; g++) {
    const gz = 2.5 - g * 4.4;
    const archGroup = new THREE.Group();
    archGroup.position.set(0, 0.30, gz);

    const topBeam = new THREE.Mesh(
      new THREE.BoxGeometry(bayWidth + 0.2, 0.36, 0.48),
      matTitaniumDark
    );
    topBeam.position.set(0, 2.55, 0);
    archGroup.add(topBeam);

    // Glowing cyan catapult pulse bar on each rib
    const beaconMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.75,
      fog: false
    });
    const topLed = new THREE.Mesh(
      new THREE.BoxGeometry(bayWidth - 2.4, 0.08, 0.12),
      beaconMat
    );
    topLed.position.set(0, 2.34, 0);
    archGroup.add(topLed);

    const floorLed = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 0.05, 0.14),
      beaconMat
    );
    floorLed.position.set(0, -2.53, 0);
    archGroup.add(floorLed);

    stationGroup.add(archGroup);
    runwayBeacons.push({ mat: beaconMat, index: g });
  }

  // Overhead Identification Gantry Plate near Airlock Mouth
  const decalMat = new THREE.MeshBasicMaterial({
    map: bayHeaderTex,
    transparent: true,
    opacity: 0.96,
    fog: false
  });
  const decalPlate = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.2), decalMat);
  decalPlate.position.set(0, 2.15, -18.2);
  stationGroup.add(decalPlate);

  // 2. Retractable Magnetic Docking Clamps (cradle AERO-AI X1 during CHARGING X1)
  const dockingClamps = [];
  const clampSpecs = [
    { sx: -1, sz:  1, x: -2.05, z:  0.85 },
    { sx:  1, sz:  1, x:  2.05, z:  0.85 },
    { sx: -1, sz: -1, x: -2.05, z: -0.95 },
    { sx:  1, sz: -1, x:  2.05, z: -0.95 }
  ];
  for (let i = 0; i < clampSpecs.length; i++) {
    const cs = clampSpecs[i];
    const pivot = new THREE.Group();
    pivot.position.set(cs.x, -2.25, cs.z);

    const basePedestal = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.45, 0.48),
      matTitaniumDark
    );
    basePedestal.position.set(0, 0.22, 0);
    pivot.add(basePedestal);

    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 1.55, 0.22),
      matHullCeramic
    );
    arm.position.set(-cs.sx * 0.24, 1.05, 0);
    arm.rotation.z = cs.sx * 0.24;
    pivot.add(arm);

    const clampTip = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.14, 0.30),
      matCyanBeacon
    );
    clampTip.position.set(-cs.sx * 0.56, 1.72, 0);
    pivot.add(clampTip);

    stationGroup.add(pivot);
    dockingClamps.push({ pivot, sx: cs.sx });
  }

  // 3. Exterior Counter-Rotating Orbital Quantum Compute Ring (around Airlock Mouth)
  const orbitalRing = new THREE.Group();
  orbitalRing.position.set(0, 0.3, -23.5);
  stationGroup.add(orbitalRing);

  const mainTorus = new THREE.Mesh(
    new THREE.TorusGeometry(18.5, 0.92, 16, 64),
    matHullCeramic
  );
  orbitalRing.add(mainTorus);

  const innerRingGlow = new THREE.Mesh(
    new THREE.TorusGeometry(17.4, 0.14, 10, 64),
    matCyanBeacon
  );
  orbitalRing.add(innerRingGlow);

  // 6 Radial Structural Spokes connecting Ring to Station Core
  for (let sp = 0; sp < 6; sp++) {
    const ang = (sp / 6) * Math.PI * 2.0 + Math.PI / 6.0;
    const spoke = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.34, 11.8, 10),
      matTitaniumDark
    );
    spoke.position.set(Math.cos(ang) * 12.2, Math.sin(ang) * 12.2, 0);
    spoke.rotation.z = ang - Math.PI / 2;
    orbitalRing.add(spoke);

    const nodePod = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.5, 2.2),
      matGoldFoil
    );
    nodePod.position.set(Math.cos(ang) * 18.5, Math.sin(ang) * 18.5, 0);
    nodePod.rotation.z = ang;
    orbitalRing.add(nodePod);
  }

  // 4. Giant Exterior Solar Array Wings & Thermal Radiators (Left & Right)
  [-1, 1].forEach((side) => {
    const truss = new THREE.Mesh(
      new THREE.BoxGeometry(26.0, 0.45, 0.45),
      matTitaniumDark
    );
    truss.position.set(side * 19.0, 0.4, -14.0);
    stationGroup.add(truss);

    // Upper & Lower Photovoltaic Panels
    [-1, 1].forEach((row) => {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(22.0, 0.10, 5.4),
        matSolarWing
      );
      panel.position.set(side * 20.5, 0.4 + row * 1.1, -14.0 + row * 4.2);
      panel.rotation.x = 0.28;
      stationGroup.add(panel);
    });

    // Thermal radiator fin
    const radiator = new THREE.Mesh(
      new THREE.BoxGeometry(10.0, 3.6, 0.14),
      matHullCeramic
    );
    radiator.position.set(side * 12.5, 5.4, -9.0);
    stationGroup.add(radiator);
  });

  // Interior Hangar Bay Key & Accent Lights (compact range so they never wash out Everest)
  const bayLightTop = new THREE.PointLight(0xd8eeff, 3.8, 28.0, 1.6);
  bayLightTop.position.set(0, 2.4, -2.0);
  stationGroup.add(bayLightTop);

  const bayLightExit = new THREE.PointLight(0x38bdf8, 3.2, 34.0, 1.5);
  bayLightExit.position.set(0, 0.6, -16.0);
  stationGroup.add(bayLightExit);

  // --------------------------------------------------------------------------
  // 4C. Deep Orbital Starfield (Single-Draw-Call InstancedMesh)
  // --------------------------------------------------------------------------
  const starCount = state.ultra ? 900 : 480;
  const starGeo = new THREE.OctahedronGeometry(0.32, 0);
  const starMat = new THREE.MeshBasicMaterial({
    color: 0xe6f2ff,
    transparent: true,
    opacity: 0.92,
    fog: false,
    depthWrite: false
  });
  const starMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starMesh.frustumCulled = false;
  starMesh.renderOrder = -9;

  const starDummy = new THREE.Object3D();
  for (let i = 0; i < starCount; i++) {
    const theta = hash2D(i, 1.1) * Math.PI * 2.0;
    const phi = Math.acos(2.0 * hash2D(i, 2.7) - 1.0);
    const radius = 380.0 + hash2D(i, 4.9) * 180.0;

    starDummy.position.set(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta)
    );
    const s = 0.45 + hash2D(i, 8.3) * 1.45;
    starDummy.scale.setScalar(s);
    starDummy.updateMatrix();
    starMesh.setMatrixAt(i, starDummy.matrix);
  }
  starMesh.instanceMatrix.needsUpdate = true;
  spaceRoot.add(starMesh);

  // Deep Space Orbital Backdrop Dome (fades cleanly to 0 as we enter Everest sky)
  const spaceBackdropMat = new THREE.MeshBasicMaterial({
    color: 0x020611,
    side: THREE.BackSide,
    transparent: true,
    opacity: 1.0,
    fog: false,
    depthWrite: false
  });
  const spaceBackdrop = new THREE.Mesh(
    new THREE.SphereGeometry(640, 24, 16),
    spaceBackdropMat
  );
  spaceBackdrop.frustumCulled = false;
  spaceBackdrop.renderOrder = -11;
  spaceRoot.add(spaceBackdrop);

  // Fiery Golden-Amber Blazing Descent Atmosphere Dome (active during 00:16–00:26 re-entry)
  const blazingSkyMat = new THREE.MeshBasicMaterial({
    map: blazingSkyTex,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.0,
    fog: false,
    depthWrite: false
  });
  const blazingSkyDome = new THREE.Mesh(
    new THREE.SphereGeometry(560, 32, 24),
    blazingSkyMat
  );
  blazingSkyDome.scale.setScalar(0.0001);
  blazingSkyDome.frustumCulled = false;
  blazingSkyDome.renderOrder = -8;
  spaceRoot.add(blazingSkyDome);

  // --------------------------------------------------------------------------
  // 4D. Curved Planet Earth Limb & Rayleigh Blue Atmosphere
  // --------------------------------------------------------------------------
  const earthGroup = new THREE.Group();
  const earthBasePos = new THREE.Vector3(0.0, -142.0, -78.0);
  // Positioned below and ahead (-Z) of the Space Data Center so Earth's glowing
  // curved horizon fills the lower half of the launch bay viewport!
  earthGroup.position.copy(earthBasePos);
  spaceRoot.add(earthGroup);

  const earthRadius = 355.0;
  const earthMat = new THREE.MeshStandardMaterial({
    map: earthTex,
    roughness: 0.72,
    metalness: 0.06,
    emissive: new THREE.Color(0x091d3a),
    emissiveIntensity: 0.34,
    transparent: true,
    opacity: 1.0,
    fog: false
  });
  const earthSphere = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, 64, 48),
    earthMat
  );
  earthSphere.rotation.set(0.28, -1.45, 0.12);
  earthGroup.add(earthSphere);

  // Rayleigh Fresnel Blue Atmosphere Limb Shell
  const uAtmosOpacity = uniform(1.0);
  const atmosRig = createEarthAtmosphereMaterial(uAtmosOpacity);
  const atmosSphere = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.022, 64, 48),
    atmosRig.mat
  );
  atmosSphere.renderOrder = -5;
  earthGroup.add(atmosSphere);

  // Restrained Orbital Sun Glint on Western Earth Horizon
  const orbitalSunMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xbce6ff,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const orbitalSunSprite = new THREE.Sprite(orbitalSunMat);
  orbitalSunSprite.position.set(170.0, 290.0, 32.0);
  orbitalSunSprite.scale.set(220.0, 120.0, 1);
  orbitalSunSprite.renderOrder = -4;
  earthGroup.add(orbitalSunSprite);

  // --------------------------------------------------------------------------
  // 4E. Sci-Fi Atmospheric Re-Entry Bow-Shock & Hypersonic Slipstream Rig
  //     (Tracks Drone Position & Orientation — Permanently Mounted, Zero Shake)
  // --------------------------------------------------------------------------
  const reentryRig = new THREE.Group();
  reentryRig.visible = true;
  reentryRig.scale.setScalar(0.0001);
  spaceRoot.add(reentryRig);

  // Aerodynamic Parabolic Shockwave Shell hugging the drone's forward nose (+Z)
  const shockPts = [
    new THREE.Vector2(0.01,  1.86),
    new THREE.Vector2(0.58,  1.76),
    new THREE.Vector2(1.24,  1.42),
    new THREE.Vector2(1.88,  0.74),
    new THREE.Vector2(2.36, -0.25),
    new THREE.Vector2(2.64, -1.35),
    new THREE.Vector2(2.78, -2.30)
  ];
  const shockGeo = new THREE.LatheGeometry(shockPts, 40);
  // Rotate Lathe Y axis -> +Z (drone forward nose direction)
  shockGeo.rotateX(Math.PI / 2);

  const shockOuterMat = new THREE.MeshBasicMaterial({
    map: bowShockTex,
    color: 0xffc878,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const shockOuterMesh = new THREE.Mesh(shockGeo, shockOuterMat);
  shockOuterMesh.renderOrder = 5;
  reentryRig.add(shockOuterMesh);

  // Inner incandescent gold-orange thermal boundary layer hugging AERO-AI X1
  const shockInnerMat = new THREE.MeshBasicMaterial({
    map: bowShockTex,
    color: 0xff8d42,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const shockInnerMesh = new THREE.Mesh(shockGeo, shockInnerMat);
  shockInnerMesh.scale.set(0.86, 0.86, 0.92);
  shockInnerMesh.renderOrder = 5;
  reentryRig.add(shockInnerMesh);

  // Soft nose stagnation plasma glow sprite (strictly clamped to avoid whiteout)
  const noseHeatMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffb866,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const noseHeatSprite = new THREE.Sprite(noseHeatMat);
  noseHeatSprite.position.set(0, -0.18, 1.62);
  noseHeatSprite.scale.set(3.4, 2.3, 1);
  noseHeatSprite.renderOrder = 5;
  reentryRig.add(noseHeatSprite);

  // Long Blazing Meteor Fire Wake (18-unit glowing plasma stream trailing behind
  // Valkyrie along -velocity so the Distant Sky-Plunge shot looks epic from afar!)
  const meteorWakePts = [
    new THREE.Vector2(1.45,   0.60),
    new THREE.Vector2(1.92,  -1.80),
    new THREE.Vector2(1.65,  -5.60),
    new THREE.Vector2(1.12, -10.80),
    new THREE.Vector2(0.45, -16.50),
    new THREE.Vector2(0.05, -21.00)
  ];
  const meteorWakeGeo = new THREE.LatheGeometry(meteorWakePts, 28);
  meteorWakeGeo.rotateX(Math.PI / 2);

  const meteorWakeMat = new THREE.MeshBasicMaterial({
    map: bowShockTex,
    color: 0xff9b44,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const meteorWakeMesh = new THREE.Mesh(meteorWakeGeo, meteorWakeMat);
  meteorWakeMesh.scale.setScalar(0.0001);
  meteorWakeMesh.renderOrder = 4;
  reentryRig.add(meteorWakeMesh);

  const meteorCoreMat = new THREE.MeshBasicMaterial({
    map: bowShockTex,
    color: 0xffe4a8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const meteorCoreMesh = new THREE.Mesh(meteorWakeGeo, meteorCoreMat);
  meteorCoreMesh.scale.setScalar(0.0001);
  meteorCoreMesh.renderOrder = 4;
  reentryRig.add(meteorCoreMesh);

  // Supersonic / Ultrasonic Mach Shockwave Cone + Prandtl-Glauert Vapor Disc
  // (Permanently mounted — scaled cleanly from 0.0001 during Shot 4 Sky Plunge!)
  const sonicGroup = new THREE.Group();
  sonicGroup.visible = true;
  sonicGroup.scale.setScalar(0.0001);
  reentryRig.add(sonicGroup);

  // 1. Primary Supersonic Mach Cone angled back from Stealth nose & leading edges
  const machConePts = [
    new THREE.Vector2(0.08,  2.25),
    new THREE.Vector2(1.45,  0.85),
    new THREE.Vector2(3.15, -1.10),
    new THREE.Vector2(5.10, -3.55),
    new THREE.Vector2(6.95, -6.10)
  ];
  const machConeGeo = new THREE.LatheGeometry(machConePts, 48);
  machConeGeo.rotateX(Math.PI / 2);

  const machConeMat = new THREE.MeshBasicMaterial({
    map: machConeTex,
    color: 0xdff5ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const machConeMesh = new THREE.Mesh(machConeGeo, machConeMat);
  machConeMesh.renderOrder = 5;
  sonicGroup.add(machConeMesh);

  // 2. Secondary Wing-Leading-Edge Mach Compression Cone
  const machCone2Mat = new THREE.MeshBasicMaterial({
    map: machConeTex,
    color: 0xa5e4ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const machCone2Mesh = new THREE.Mesh(machConeGeo, machCone2Mat);
  machCone2Mesh.position.set(0, 0, -1.25);
  machCone2Mesh.scale.set(0.82, 0.82, 0.85);
  machCone2Mesh.renderOrder = 5;
  sonicGroup.add(machCone2Mesh);

  // 3. Prandtl-Glauert Transonic Vapor Condensation Disc wrapping the Stealth wings
  const vaporDiscMat = new THREE.MeshBasicMaterial({
    map: vaporDiscTex,
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const vaporDiscMesh = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 8.8), vaporDiscMat);
  vaporDiscMesh.position.set(0, 0, -0.35);
  vaporDiscMesh.renderOrder = 5;
  sonicGroup.add(vaporDiscMesh);

  // 4. Three Pulsing Ultrasonic Acoustic Shockwave Rings Slamming Aft
  const sonicRings = [];
  for (let sr = 0; sr < 3; sr++) {
    const srMat = new THREE.MeshBasicMaterial({
      color: sr === 0 ? 0xffffff : 0x7dd3fc,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      fog: false,
      depthWrite: false
    });
    const srMesh = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.065, 10, 56), srMat);
    srMesh.renderOrder = 5;
    sonicGroup.add(srMesh);
    sonicRings.push({ mesh: srMesh, mat: srMat, offset: sr / 3.0 });
  }

  const tmpLookTarget = new THREE.Vector3();

  // Hypersonic Fiery Amber-Gold Atmospheric Slipstream & Glowing Embers (InstancedMesh)
  const streakCount = state.ultra ? 120 : 68;
  const streakGeo = new THREE.BoxGeometry(0.036, 0.036, 3.8);
  const streakMat = new THREE.MeshBasicMaterial({
    color: 0xffd699,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const streakMesh = new THREE.InstancedMesh(streakGeo, streakMat, streakCount);
  streakMesh.frustumCulled = false;
  streakMesh.renderOrder = 4;
  reentryRig.add(streakMesh);

  const streakSeeds = [];
  for (let i = 0; i < streakCount; i++) {
    const ang = hash2D(i, 3.3) * Math.PI * 2.0;
    const rad = 1.65 + hash2D(i, 7.1) * 5.8;
    streakSeeds.push({
      x: Math.cos(ang) * rad,
      y: Math.sin(ang) * rad,
      phase: hash2D(i, 9.7),
      speed: 2.2 + hash2D(i, 5.5) * 1.9,
      lenScale: 0.7 + hash2D(i, 2.3) * 1.4
    });
  }
  const streakDummy = new THREE.Object3D();

  // --------------------------------------------------------------------------
  // 4F. Upper-Stratosphere Cloud Breach Deck (Seamless Space -> Everest Gate)
  // --------------------------------------------------------------------------
  const breachCloudGroup = new THREE.Group();
  breachCloudGroup.visible = true;
  breachCloudGroup.scale.setScalar(0.0001);
  spaceRoot.add(breachCloudGroup);

  const breachClouds = [];
  for (let c = 0; c < 10; c++) {
    const k = c / 9.0;
    const ang = c * 2.15;
    const ringRadius = 11.5 + (c % 3) * 7.5;
    const mat = new THREE.MeshBasicMaterial({
      map: c % 2 === 0 ? cloudTexA : cloudTexB,
      color: c < 5 ? 0xd4ecff : 0xf4e3da,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      fog: false,
      depthWrite: false
    });
    const sz = 44 + (c % 4) * 16;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz * 0.72), mat);
    mesh.position.set(
      1.0 + Math.cos(ang) * ringRadius,
      54.0 + k * 78.0,
      106.0 + k * 34.0 + Math.sin(ang) * 8.0
    );
    mesh.rotation.x = Math.PI * 0.42;
    mesh.frustumCulled = false;
    mesh.renderOrder = 3;
    breachCloudGroup.add(mesh);
    breachClouds.push({ mesh, mat, baseOp: 0.42 - k * 0.14 });
  }

  // --------------------------------------------------------------------------
  // 5. ANIMATION & LIFECYCLE CONTROLLERS
  // --------------------------------------------------------------------------
  function updateStationDetails(t, clampRetract, chargeProgress, stationVisibility) {
    const sVis = Math.max(0.0, Math.min(1.0, stationVisibility));
    if (sVis <= 0.005) {
      stationGroup.scale.setScalar(0.0001);
      bayLightTop.intensity = 0.0;
      bayLightExit.intensity = 0.0;
      return;
    }

    stationGroup.scale.setScalar(1.0);
    bayLightTop.intensity = (2.8 + chargeProgress * 1.4) * sVis;
    bayLightExit.intensity = (2.6 + chargeProgress * 1.0) * sVis;

    // Gentle orbital centrifuge rotation
    orbitalRing.rotation.z = t * 0.065;

    // Retract docking clamps smoothly outward when GO is triggered
    const cr = Math.max(0.0, Math.min(1.0, clampRetract));
    const crSmooth = cr * cr * (3.0 - 2.0 * cr);
    for (let i = 0; i < dockingClamps.length; i++) {
      const dc = dockingClamps[i];
      dc.pivot.rotation.z = -dc.sx * crSmooth * 1.15;
      dc.pivot.position.y = -2.25 - crSmooth * 0.42;
    }

    // Sequential forward-sweeping catapult runway beacons
    const sweepPhase = (t * 2.2) % 6.0;
    for (let b = 0; b < runwayBeacons.length; b++) {
      const dist = Math.abs(sweepPhase - b);
      const wave = Math.max(0.0, 1.0 - Math.min(dist, 6.0 - dist) * 0.72);
      runwayBeacons[b].mat.opacity = (0.28 + wave * 0.68 * (0.4 + chargeProgress * 0.6)) * sVis;
    }

    matServerWall.emissiveIntensity = (0.48 + chargeProgress * 0.36 + Math.sin(t * 2.4) * 0.08) * sVis;
  }

  function updateIdle({ t, cameraPos, chargeProgress = 1.0 }) {
    spaceRoot.scale.setScalar(1.0);

    // Keep deep space backdrop & stars centered around orbital camera
    spaceBackdrop.position.copy(cameraPos);
    spaceBackdropMat.opacity = 1.0;
    starMesh.position.copy(cameraPos);
    starMesh.scale.setScalar(1.0);
    starMat.opacity = 0.92;

    // Show Earth limb rotating gently beneath the launch bay
    earthGroup.scale.setScalar(1.0);
    earthGroup.position.copy(earthBasePos);
    earthSphere.rotation.y = -1.45 + t * 0.0028;
    earthMat.opacity = 1.0;
    uAtmosOpacity.value = 1.0;
    if (!atmosRig.isTsl) atmosRig.mat.opacity = 0.28;
    orbitalSunMat.opacity = 0.28;

    updateStationDetails(t, 0.0, chargeProgress, 1.0);

    // Keep re-entry, blazing backdrop & breach clouds tucked cleanly at 0.0001 during dock idle
    blazingSkyDome.scale.setScalar(0.0001);
    blazingSkyMat.opacity = 0.0;
    reentryRig.scale.setScalar(0.0001);
    sonicGroup.scale.setScalar(0.0001);
    breachCloudGroup.scale.setScalar(0.0001);
  }

  /**
   * Updates all orbital, NASA High-AoA atmospheric re-entry, blazing meteor
   * fire wake, supersonic Mach shockwave cone, and stratosphere cloud elements
   * during Phase A (`takeoff`).
   */
  function updateLaunch({
    dt,
    t,
    cameraPos,
    dronePos,
    droneQuat,
    velDir = null,
    clampRetract = 1.0,
    plungeProgress = 0.0,
    reentryHeat = 0.0,
    meteorTail = 0.0,
    sonicShock = 0.0,
    reentryBackdrop = 0.0,
    cloudBreach = 0.0,
    spaceFade = 1.0
  }) {
    const sf = Math.max(0.0, Math.min(1.0, spaceFade));
    const rb = Math.max(0.0, Math.min(1.0, reentryBackdrop));
    const heat = Math.max(0.0, Math.min(1.0, reentryHeat));
    const mTail = Math.max(0.0, Math.min(1.0, meteorTail));
    const sShock = Math.max(0.0, Math.min(1.0, sonicShock));

    if (
      sf <= 0.004 &&
      rb <= 0.004 &&
      cloudBreach <= 0.004 &&
      heat <= 0.004 &&
      mTail <= 0.004 &&
      sShock <= 0.004
    ) {
      hideForEverest();
      return;
    }

    spaceRoot.scale.setScalar(1.0);

    // 1. Deep Space Backdrop & Starfield crossfade cleanly into Blazing Descent sky
    spaceBackdrop.position.copy(cameraPos);
    spaceBackdropMat.opacity = sf;
    starMesh.position.copy(cameraPos);
    if (sf > 0.01) {
      starMesh.scale.setScalar(1.0);
      starMat.opacity = 0.92 * sf;
    } else {
      starMesh.scale.setScalar(0.0001);
      starMat.opacity = 0.0;
    }

    // 1B. Fiery Golden-Amber Blazing Descent Atmospheric Dome (Clip 00:16–00:26)
    if (rb > 0.008) {
      blazingSkyDome.scale.setScalar(1.0);
      blazingSkyDome.position.copy(cameraPos);
      blazingSkyDome.rotation.y = t * 0.04;
      blazingSkyMat.opacity = rb * 0.96;
    } else {
      blazingSkyDome.scale.setScalar(0.0001);
      blazingSkyMat.opacity = 0.0;
    }

    // 2. Curved Planet Earth swells dramatically to fill viewport during 00:05–00:15 Plunge!
    const earthVis = Math.max(0.0, Math.min(1.0, sf * 1.15));
    if (earthVis > 0.01) {
      const plunge = Math.max(0.0, Math.min(1.0, plungeProgress));
      const earthZoom = 1.0 + plunge * plunge * 0.32;
      earthGroup.scale.setScalar(earthZoom);
      // Pull swirling cloud surface smoothly up toward the diving flight path
      earthGroup.position.set(
        earthBasePos.x,
        earthBasePos.y + plunge * 48.0,
        earthBasePos.z + plunge * 36.0
      );
      earthSphere.rotation.y = -1.45 + t * 0.0032 + plunge * 0.14;
      earthMat.opacity = earthVis;
      uAtmosOpacity.value = earthVis;
      if (!atmosRig.isTsl) atmosRig.mat.opacity = 0.28 * earthVis;
      orbitalSunMat.opacity = 0.28 * earthVis;
    } else {
      earthGroup.scale.setScalar(0.0001);
      uAtmosOpacity.value = 0.0;
      orbitalSunMat.opacity = 0.0;
    }

    // 3. Space Data Center remains mounted until cleanly far behind camera
    const stationDist = cameraPos.distanceTo(SPACE_CONSTANTS.DOCK_POS);
    const stationVis = Math.max(0.0, Math.min(1.0, 1.0 - (stationDist - 120.0) / 85.0)) * sf;
    updateStationDetails(t, clampRetract, 1.0, stationVis);

    // 4. Velocity-Aligned NASA Bow-Shock, Blazing Meteor Fire Wake & Mach Shock Cone
    //    Aligning reentryRig to TRUE flight velocity (velDir) ensures plasma & Mach
    //    cones stream physically opposite the flight path even during NASA 38° High-AoA!
    const fxActive = heat > 0.01 || mTail > 0.01 || sShock > 0.01;
    if (fxActive && dronePos) {
      reentryRig.scale.setScalar(1.0);
      reentryRig.position.copy(dronePos);
      if (velDir && velDir.lengthSq() > 0.001) {
        tmpLookTarget.copy(dronePos).add(velDir);
        reentryRig.lookAt(tmpLookTarget);
      } else if (droneQuat) {
        reentryRig.quaternion.copy(droneQuat);
      }

      // 4A. Detached Blunt-Body Plasma Bow-Shock & Fiery Slipstream Embers
      if (heat > 0.01) {
        bowShockTex.offset.y = (t * 3.1) % 1.0;
        shockOuterMesh.rotation.z = t * 0.85;
        shockInnerMesh.rotation.z = -t * 1.15;

        const pulse = 0.92 + 0.08 * Math.sin(t * 9.0);
        shockOuterMesh.scale.set(1.05, 0.96, 1.05);
        shockInnerMesh.scale.set(0.88, 0.84, 0.94);
        shockOuterMat.opacity = 0.42 * heat * pulse;
        shockInnerMat.opacity = 0.28 * heat;
        noseHeatMat.opacity = 0.34 * heat * pulse;
        streakMat.opacity = 0.34 * heat;

        for (let i = 0; i < streakCount; i++) {
          const st = streakSeeds[i];
          const zCycle = (st.phase + t * st.speed) % 1.0;
          const lz = 10.5 - zCycle * 30.0;
          streakDummy.position.set(st.x, st.y, lz);
          streakDummy.scale.set(1.0, 1.0, st.lenScale * (0.65 + heat * 1.65));
          streakDummy.updateMatrix();
          streakMesh.setMatrixAt(i, streakDummy.matrix);
        }
        streakMesh.instanceMatrix.needsUpdate = true;
      } else {
        shockOuterMat.opacity = 0.0;
        shockInnerMat.opacity = 0.0;
        noseHeatMat.opacity = 0.0;
        streakMat.opacity = 0.0;
      }

      // 4B. Long Blazing Meteor Fire Wake (dramatically visible in Distant Sky Plunge!)
      if (mTail > 0.01) {
        const flicker = 0.92 + 0.08 * Math.sin(t * 14.0);
        meteorWakeMesh.scale.set(1.0 + mTail * 0.35, 1.0 + mTail * 0.35, (0.45 + mTail * 0.72) * flicker);
        meteorWakeMesh.rotation.z = t * 1.25;
        meteorWakeMat.opacity = 0.38 * mTail * flicker;

        meteorCoreMesh.scale.set(0.55 + mTail * 0.20, 0.55 + mTail * 0.20, (0.35 + mTail * 0.60) * flicker);
        meteorCoreMesh.rotation.z = -t * 1.65;
        meteorCoreMat.opacity = 0.32 * mTail;
      } else {
        meteorWakeMesh.scale.setScalar(0.0001);
        meteorCoreMesh.scale.setScalar(0.0001);
        meteorWakeMat.opacity = 0.0;
        meteorCoreMat.opacity = 0.0;
      }

      // 4C. Supersonic / Ultrasonic Mach Shockwave Cone + Prandtl-Glauert Vapor Disc
      if (sShock > 0.01) {
        sonicGroup.scale.setScalar(1.0);
        machConeTex.offset.y = (t * 2.8) % 1.0;

        const conePulse = 0.94 + 0.06 * Math.sin(t * 16.0);
        machConeMesh.scale.set(0.88 + sShock * 0.24, 0.88 + sShock * 0.24, 1.0);
        machConeMesh.rotation.z = t * 0.75;
        machConeMat.opacity = 0.44 * sShock * conePulse;

        machCone2Mesh.rotation.z = -t * 1.1;
        machCone2Mat.opacity = 0.30 * sShock;

        // Prandtl-Glauert condensation collar around the Stealth wings
        vaporDiscMesh.scale.setScalar((0.72 + sShock * 0.42) * conePulse);
        vaporDiscMesh.rotation.z = t * 0.45;
        vaporDiscMat.opacity = 0.56 * sShock;

        // Ultrasonic compression rings rippling rapidly rearward across fuselage
        for (let sr = 0; sr < sonicRings.length; sr++) {
          const ring = sonicRings[sr];
          const cyc = (t * 2.2 + ring.offset) % 1.0;
          ring.mesh.position.set(0, 0, 1.6 - cyc * 7.8);
          ring.mesh.scale.setScalar(0.32 + cyc * 2.15);
          ring.mat.opacity = Math.sin(cyc * Math.PI) * 0.46 * sShock;
        }
      } else {
        sonicGroup.scale.setScalar(0.0001);
        machConeMat.opacity = 0.0;
        machCone2Mat.opacity = 0.0;
        vaporDiscMat.opacity = 0.0;
        for (let sr = 0; sr < sonicRings.length; sr++) {
          sonicRings[sr].mat.opacity = 0.0;
        }
      }
    } else {
      reentryRig.scale.setScalar(0.0001);
      meteorWakeMesh.scale.setScalar(0.0001);
      meteorCoreMesh.scale.setScalar(0.0001);
      sonicGroup.scale.setScalar(0.0001);
      shockOuterMat.opacity = 0.0;
      shockInnerMat.opacity = 0.0;
      noseHeatMat.opacity = 0.0;
      streakMat.opacity = 0.0;
      meteorWakeMat.opacity = 0.0;
      meteorCoreMat.opacity = 0.0;
      machConeMat.opacity = 0.0;
      machCone2Mat.opacity = 0.0;
      vaporDiscMat.opacity = 0.0;
    }

    // 5. Stratosphere Cloud Breach Deck (drone punches through into Everest sunset)
    const cb = Math.max(0.0, Math.min(1.0, cloudBreach));
    if (cb > 0.01) {
      breachCloudGroup.scale.setScalar(1.0);
      for (let c = 0; c < breachClouds.length; c++) {
        const bc = breachClouds[c];
        bc.mat.opacity = bc.baseOp * cb;
      }
    } else {
      breachCloudGroup.scale.setScalar(0.0001);
    }

    void dt;
  }

  /**
   * Scales orbital root cleanly to 0.0001 once Everest cinema flight begins.
   * Avoids toggling .visible mid-flight in WebGPU.
   */
  function hideForEverest() {
    spaceRoot.scale.setScalar(0.0001);
    blazingSkyDome.scale.setScalar(0.0001);
    blazingSkyMat.opacity = 0.0;
    bayLightTop.intensity = 0.0;
    bayLightExit.intensity = 0.0;
    uAtmosOpacity.value = 0.0;
  }

  function dispose() {
    try {
      serverTex.dispose();
      solarTex.dispose();
      bayHeaderTex.dispose();
      earthTex.dispose();
      bowShockTex.dispose();
      blazingSkyTex.dispose();
      machConeTex.dispose();
      vaporDiscTex.dispose();
      cloudTexA.dispose();
      cloudTexB.dispose();
      spaceRoot.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      });
    } catch (_) {}
  }

  return {
    spaceRoot,
    stationGroup,
    updateIdle,
    updateLaunch,
    hideForEverest,
    dispose
  };
}
