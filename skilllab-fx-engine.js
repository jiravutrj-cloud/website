/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * ORGAN CLOUD 2.0 — AI SKILL LAB 3D CHARACTER & LEVEL 4 LIP-SYNC ENGINE
 * ----------------------------------------------------------------------------
 * File   : skilllab-fx-engine.js (Modular 3D Split — File 2/2 • v2027.293)
 * Export : window.RJCLOUD_SKILLLAB_FX
 * Depends: skilllab-room-env.js (window.RJCLOUD_SKILLLAB_ENV)
 * Role   : Complete zero-placeholder 3D character engine:
 *          1. RJ3D Shield (AES-256-GCM + PBKDF2 120,000 iters + Memory Zero-Wipe)
 *          2. Auto WebGPU / GPU Tier Detector + Adaptive Post-Processing + FPS Guard
 *          3. Level 4 Lip-Sync (4-Band FFT + Thai 15-Viseme + Bilabial Closure Lock
 *             + Soft Combined Mouth Aperture Limiter for natural speech)
 *          4. Full-Rig 100% (52 ARKit Micro-Expressions, Spine/Chest Breathing &
 *             Sob Heave, Proxemics Trust Lean, Neck Sharing, Ponytail Inertia,
 *             Finger Tension & Speakerphone Gaze Lock when Mother speaks)
 * ============================================================================
 */
(function (global) {
  'use strict';

  const ENGINE_VERSION = '2027.302';
  const COPYRIGHT_NOTICE_TH = '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์';
  const COPYRIGHT_NOTICE_EN = '© 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital. All Rights Reserved.';

  const WORKER_KEY_ENDPOINT = 'https://organ-cloud-api.jiravut-rj.workers.dev';
  const RJ3D_DEFAULT_SEED = 'ORGAN-CLOUD-2.0::RAJAVITHI::NICHA-3D-SHIELD';
  const RJ3D_MAGIC_BYTES = [0x52, 0x4A, 0x33, 0x44]; // "RJ3D"
  const GLB_MAGIC_UINT32 = 0x46546C67; // "glTF"

  const AUTO_RJ3D_CANDIDATES = [
    './assets/models/nicha_secure.rj3d',
    './nicha_secure.rj3d',
    './assets/nicha_secure.rj3d',
    './models/nicha_secure.rj3d'
  ];

  const AUTO_GLB_CANDIDATES = [
    './assets/models/Tia_Nicha_CasualSit_BlackHair_20MB.glb',
    './Tia_Nicha_CasualSit_BlackHair_20MB.glb',
    './assets/Tia_Nicha_CasualSit_BlackHair_20MB.glb',
    './models/Tia_Nicha_CasualSit_BlackHair_20MB.glb'
  ];

  function isRj3dHeader(buf) {
    if (!buf || buf.byteLength < 32) return false;
    const u8 = new Uint8Array(buf, 0, 4);
    return (
      u8[0] === RJ3D_MAGIC_BYTES[0] &&
      u8[1] === RJ3D_MAGIC_BYTES[1] &&
      u8[2] === RJ3D_MAGIC_BYTES[2] &&
      u8[3] === RJ3D_MAGIC_BYTES[3]
    );
  }

  function isGlbHeader(buf) {
    if (!buf || buf.byteLength < 100) return false;
    return new DataView(buf).getUint32(0, true) === GLB_MAGIC_UINT32;
  }

  async function fetchWorkerModelSeed(modelId) {
    try {
      const res = await fetch(WORKER_KEY_ENDPOINT, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'get3dModelKey', modelId: modelId || 'nicha_secure' })
      });
      if (res.ok) {
        const data = JSON.parse((await res.text()) || '{}');
        if (data && typeof data.keySeed === 'string' && data.keySeed.length >= 12) return data.keySeed;
      }
    } catch (_) {}
    return RJ3D_DEFAULT_SEED;
  }

  async function decryptRj3dBuffer(rawBuf, externalLoader) {
    if (externalLoader && typeof externalLoader.decryptBuffer === 'function') {
      return await externalLoader.decryptBuffer(rawBuf);
    }
    if (global.RJCLOUD_SECURE_3D_LOADER && typeof global.RJCLOUD_SECURE_3D_LOADER.decryptBuffer === 'function') {
      return await global.RJCLOUD_SECURE_3D_LOADER.decryptBuffer(rawBuf);
    }
    if (!global.crypto || !global.crypto.subtle) {
      throw new Error('Web Crypto API unavailable for RJ3D decryption');
    }
    const bytes = new Uint8Array(rawBuf);
    const iv = bytes.slice(4, 16);
    const ciphertext = bytes.slice(16);
    const seedStr = await fetchWorkerModelSeed('nicha_secure');
    const enc = new TextEncoder();
    const salt = enc.encode('RJCLOUD-COERJ-NICHA-2027-AES256-V1');
    const baseKey = await global.crypto.subtle.importKey('raw', enc.encode(seedStr), 'PBKDF2', false, ['deriveKey']);
    const aesKey = await global.crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: salt, iterations: 120000, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );
    return await global.crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, aesKey, ciphertext);
  }

  // Soft-Aperture 15 Visemes (Calibrated so lips never over-open or stack excessively with jawOpen)
  const VRC_VISEMES = [
    { id: 'vrc.v_sil', arkit: {} },
    { id: 'vrc.v_pp',  arkit: { mouthClose: 0.56, mouthPressLeft: 0.36, mouthPressRight: 0.36 } },
    { id: 'vrc.v_ff',  arkit: { mouthRollLower: 0.24, mouthUpperUpLeft: 0.10, mouthUpperUpRight: 0.10 } },
    { id: 'vrc.v_th',  arkit: { jawOpen: 0.08 } },
    { id: 'vrc.v_dd',  arkit: { jawOpen: 0.09 } },
    { id: 'vrc.v_kk',  arkit: { jawOpen: 0.11 } },
    { id: 'vrc.v_ch',  arkit: { mouthFunnel: 0.22, jawOpen: 0.08 } },
    { id: 'vrc.v_ss',  arkit: { mouthStretchLeft: 0.18, mouthStretchRight: 0.18, jawOpen: 0.06 } },
    { id: 'vrc.v_nn',  arkit: { jawOpen: 0.08 } },
    { id: 'vrc.v_rr',  arkit: { mouthFunnel: 0.18, jawOpen: 0.09 } },
    { id: 'vrc.v_aa',  arkit: { jawOpen: 0.14 } },
    { id: 'vrc.v_ee',  arkit: { mouthStretchLeft: 0.22, mouthStretchRight: 0.22, jawOpen: 0.09 } },
    { id: 'vrc.v_ih',  arkit: { jawOpen: 0.09, mouthStretchLeft: 0.12, mouthStretchRight: 0.12 } },
    { id: 'vrc.v_oh',  arkit: { mouthFunnel: 0.36, jawOpen: 0.12 } },
    { id: 'vrc.v_ou',  arkit: { mouthPucker: 0.52, mouthFunnel: 0.20, jawOpen: 0.08 } }
  ];
  const VISEME_MAP = {};
  for (let vi = 0; vi < VRC_VISEMES.length; vi++) VISEME_MAP[VRC_VISEMES[vi].id] = VRC_VISEMES[vi];

  // 9 Clinical Affective States (Balanced 52 ARKit Blendshapes)
  const EMOTIONS = {
    NEUTRAL:   { headPitch: 0.00,  headYaw: 0.00,  headRoll: 0.00,  pupilClose: 0.20, tearWet: 0.04, fingerTension: 0.00, breathRate: 1.00, blinkDur: 0.175, defaultGaze: 'eye_contact', morphs: {} },
    SHOCK:     { headPitch: -0.01, headYaw: 0.02,  headRoll: 0.015, pupilClose: 0.08, tearWet: 0.48, fingerTension: 0.12, breathRate: 1.45, blinkDur: 0.160, defaultGaze: 'eye_contact', morphs: { 'Eye.shock': 0.22, eyeWideLeft: 0.20, eyeWideRight: 0.18, browInnerUp: 0.44, 'Brow.sad.up': 0.20, jawOpen: 0.04, mouthFrownLeft: 0.28, mouthFrownRight: 0.24 } },
    CONFUSED:  { headPitch: 0.02,  headYaw: 0.05,  headRoll: 0.045, pupilClose: 0.18, tearWet: 0.24, fingerTension: 0.06, breathRate: 1.15, blinkDur: 0.175, defaultGaze: 'avert_side',  morphs: { browInnerUp: 0.36, browDownLeft: 0.24, browDownRight: 0.10, browOuterUpRight: 0.30, eyeSquintLeft: 0.12, eyeSquintRight: 0.08, mouthFrownLeft: 0.22, mouthFrownRight: 0.14, mouthPressLeft: 0.14, mouthPressRight: 0.10 } },
    GRIEF:     { headPitch: 0.10,  headYaw: -0.04, headRoll: -0.04, pupilClose: 0.10, tearWet: 0.94, fingerTension: 0.15, breathRate: 0.84, blinkDur: 0.260, defaultGaze: 'avert_down',  morphs: { 'Brow.sad.up': 0.36, browInnerUp: 0.48, browDownLeft: 0.08, browDownRight: 0.10, eyeSquintLeft: 0.22, eyeSquintRight: 0.20, eyeBlinkLeft: 0.08, eyeBlinkRight: 0.08, mouthFrownLeft: 0.52, mouthFrownRight: 0.46, mouthShrugLower: 0.30, mouthLowerDownLeft: 0.07, mouthLowerDownRight: 0.06, cheekSquintLeft: 0.14, cheekSquintRight: 0.12 } },
    ANGRY:     { headPitch: -0.05, headYaw: -0.04, headRoll: -0.02, pupilClose: 0.42, tearWet: 0.18, fingerTension: 0.18, breathRate: 1.45, blinkDur: 0.145, defaultGaze: 'stare_intense', morphs: { 'Brow.angry': 0.42, browDownLeft: 0.38, browDownRight: 0.34, eyeSquintLeft: 0.18, eyeSquintRight: 0.16, noseSneerLeft: 0.22, noseSneerRight: 0.18, mouthFrownLeft: 0.40, mouthFrownRight: 0.36, mouthPressLeft: 0.34, mouthPressRight: 0.30, mouthShrugUpper: 0.12 } },
    CALM:      { headPitch: 0.01,  headYaw: 0.01,  headRoll: 0.01,  pupilClose: 0.24, tearWet: 0.22, fingerTension: 0.02, breathRate: 0.92, blinkDur: 0.185, defaultGaze: 'eye_contact', morphs: { mouthSmileLeft: 0.18, mouthSmileRight: 0.15, cheekSquintLeft: 0.08, cheekSquintRight: 0.06, browInnerUp: 0.06 } },
    PEACEFUL:  { headPitch: 0.02,  headYaw: 0.02,  headRoll: 0.018, pupilClose: 0.20, tearWet: 0.40, fingerTension: 0.00, breathRate: 0.86, blinkDur: 0.200, defaultGaze: 'eye_contact', morphs: { mouthSmileLeft: 0.42, mouthSmileRight: 0.38, cheekSquintLeft: 0.22, cheekSquintRight: 0.18, mouthDimpleLeft: 0.14, mouthDimpleRight: 0.12, browInnerUp: 0.10 } },
    THINKING:  { headPitch: -0.01, headYaw: 0.04,  headRoll: 0.05,  pupilClose: 0.22, tearWet: 0.16, fingerTension: 0.04, breathRate: 0.95, blinkDur: 0.185, defaultGaze: 'avert_side',  morphs: { browInnerUp: 0.20, browDownLeft: 0.14, eyeSquintLeft: 0.10, eyeSquintRight: 0.08, mouthPressLeft: 0.26, mouthPressRight: 0.22, mouthRollLower: 0.18, mouthLeft: 0.10 } },
    LISTENING: { headPitch: 0.02,  headYaw: 0.00,  headRoll: 0.025, pupilClose: 0.20, tearWet: 0.18, fingerTension: 0.02, breathRate: 0.94, blinkDur: 0.180, defaultGaze: 'listening',   morphs: { browInnerUp: 0.14, eyeWideLeft: 0.05, eyeWideRight: 0.05, mouthClose: 0.12 } }
  };

  // Thai & English Phoneme-to-Viseme Parser with Bilabial Closure Lock
  const LEADING_TH = new Set(['เ', 'แ', 'โ', 'ไ', 'ใ']);
  const IGNORE_TH = new Set(['่', '้', '๊', '๋', '์', '็', 'ๆ', 'ฯ']);
  const TH_CONS = new Set('กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮ'.split(''));

  function mapThaiCons(ch) {
    if ('มปพผบภ'.includes(ch)) return { viseme: 'vrc.v_pp', weight: 0.94, dur: 84, bilabial: true };
    if ('ฟฝ'.includes(ch))     return { viseme: 'vrc.v_ff', weight: 0.88, dur: 90, bilabial: false };
    if ('ซสศษ'.includes(ch))   return { viseme: 'vrc.v_ss', weight: 0.80, dur: 88, bilabial: false };
    if ('จชฉฌ'.includes(ch))   return { viseme: 'vrc.v_ch', weight: 0.80, dur: 86, bilabial: false };
    if ('ดตทถธฎฏฐฑฒ'.includes(ch)) return { viseme: 'vrc.v_dd', weight: 0.72, dur: 78, bilabial: false };
    if ('นณลฬ'.includes(ch))   return { viseme: 'vrc.v_nn', weight: 0.72, dur: 78, bilabial: false };
    if (ch === 'ร')            return { viseme: 'vrc.v_rr', weight: 0.76, dur: 82, bilabial: false };
    if ('กขฃคฅฆงหฮ'.includes(ch)) return { viseme: 'vrc.v_kk', weight: 0.68, dur: 74, bilabial: false };
    if (ch === 'ว')            return { viseme: 'vrc.v_ou', weight: 0.80, dur: 94, bilabial: false };
    if ('ยญ'.includes(ch))     return { viseme: 'vrc.v_ee', weight: 0.72, dur: 82, bilabial: false };
    if (ch === 'อ')            return { viseme: 'vrc.v_oh', weight: 0.68, dur: 88, bilabial: false };
    return null;
  }

  function parseTextToVisemes(text) {
    const chars = Array.from(String(text || '').trim());
    const out = [];
    let i = 0;
    const push = function (viseme, weight, dur, bilabial) {
      out.push({ viseme: viseme, weight: weight, dur: dur, bilabial: Boolean(bilabial) });
    };
    while (i < chars.length) {
      const ch = chars[i];
      if (/\s/.test(ch)) { if (out.length && out[out.length - 1].viseme !== 'vrc.v_sil') push('vrc.v_sil', 0, 95, false); i++; continue; }
      if (/[.,!?…]/.test(ch)) { push('vrc.v_sil', 0, 175, false); i++; continue; }
      if (IGNORE_TH.has(ch)) { i++; continue; }
      if (LEADING_TH.has(ch) && i + 1 < chars.length && TH_CONS.has(chars[i + 1])) {
        const lv = ch;
        let c1 = chars[i + 1], step = 2, speakC = c1;
        if (c1 === 'ห' && i + 2 < chars.length && 'มนลรวยงญ'.includes(chars[i + 2])) { speakC = chars[i + 2]; step = 3; }
        while (i + step < chars.length && IGNORE_TH.has(chars[i + step])) step++;
        const cm = mapThaiCons(speakC);
        if (cm && speakC !== 'อ') push(cm.viseme, cm.weight, cm.dur, cm.bilabial);
        if (lv === 'เ') push('vrc.v_ee', 0.78, 128, false);
        else if (lv === 'แ') push('vrc.v_aa', 0.74, 134, false);
        else if (lv === 'โ') push('vrc.v_oh', 0.78, 134, false);
        else { push('vrc.v_aa', 0.70, 94, false); push('vrc.v_ih', 0.68, 94, false); }
        i += step; continue;
      }
      if (ch === 'ห' && i + 1 < chars.length && 'มนลรวยงญ'.includes(chars[i + 1])) {
        const m2 = mapThaiCons(chars[i + 1]);
        if (m2) push(m2.viseme, m2.weight, m2.dur, m2.bilabial);
        i += 2; continue;
      }
      if (ch === 'า' || ch === 'ะ' || ch === 'ั') { push('vrc.v_aa', ch === 'า' ? 0.76 : 0.68, ch === 'า' ? 138 : 102, false); i++; continue; }
      if (ch === 'ำ') { push('vrc.v_aa', 0.68, 92, false); push('vrc.v_pp', 0.92, 84, true); i++; continue; }
      if (ch === 'ี') { push('vrc.v_ee', 0.80, 132, false); i++; continue; }
      if (ch === 'ิ' || ch === 'ื' || ch === 'ึ') { push('vrc.v_ih', 0.74, 110, false); i++; continue; }
      if (ch === 'ู' || ch === 'ุ') { push('vrc.v_ou', 0.84, ch === 'ู' ? 142 : 110, false); i++; continue; }
      if (TH_CONS.has(ch)) { const cm = mapThaiCons(ch); if (cm) push(cm.viseme, cm.weight, cm.dur, cm.bilabial); i++; continue; }
      const lo = ch.toLowerCase();
      if ('mbp'.includes(lo)) push('vrc.v_pp', 0.92, 80, true);
      else if ('fv'.includes(lo)) push('vrc.v_ff', 0.84, 84, false);
      else if ('sz'.includes(lo)) push('vrc.v_ss', 0.76, 82, false);
      else if ('td'.includes(lo)) push('vrc.v_dd', 0.70, 74, false);
      else if ('nl'.includes(lo)) push('vrc.v_nn', 0.70, 74, false);
      else if (lo === 'r') push('vrc.v_rr', 0.74, 80, false);
      else if ('ckgqh'.includes(lo)) push('vrc.v_kk', 0.68, 72, false);
      else if (lo === 'a') push('vrc.v_aa', 0.74, 115, false);
      else if (lo === 'e') push('vrc.v_ee', 0.76, 110, false);
      else if ('iy'.includes(lo)) push('vrc.v_ih', 0.72, 105, false);
      else if (lo === 'o') push('vrc.v_oh', 0.78, 120, false);
      else if ('uw'.includes(lo)) push('vrc.v_ou', 0.82, 118, false);
      i++;
    }
    push('vrc.v_sil', 0, 160, false);
    return out;
  }

  let threeDepsPromise = null;
  function loadThreeDeps() {
    if (threeDepsPromise) return threeDepsPromise;
    const cdnBase = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
    const tryImport = function (primary, fallback) {
      return import(primary).catch(function () { return import(fallback); });
    };
    threeDepsPromise = (async function () {
      const coreMods = await Promise.all([
        tryImport('three', cdnBase + 'build/three.module.js'),
        tryImport('three/addons/controls/OrbitControls.js', cdnBase + 'examples/jsm/controls/OrbitControls.js'),
        tryImport('three/addons/loaders/GLTFLoader.js', cdnBase + 'examples/jsm/loaders/GLTFLoader.js'),
        tryImport('three/addons/loaders/DRACOLoader.js', cdnBase + 'examples/jsm/loaders/DRACOLoader.js')
      ]);
      const THREE = coreMods[0];
      if (THREE && THREE.Cache) THREE.Cache.enabled = false;
      let post = null;
      try {
        const pp = await Promise.all([
          tryImport('three/addons/postprocessing/EffectComposer.js', cdnBase + 'examples/jsm/postprocessing/EffectComposer.js'),
          tryImport('three/addons/postprocessing/RenderPass.js', cdnBase + 'examples/jsm/postprocessing/RenderPass.js'),
          tryImport('three/addons/postprocessing/UnrealBloomPass.js', cdnBase + 'examples/jsm/postprocessing/UnrealBloomPass.js'),
          tryImport('three/addons/postprocessing/ShaderPass.js', cdnBase + 'examples/jsm/postprocessing/ShaderPass.js'),
          tryImport('three/addons/postprocessing/OutputPass.js', cdnBase + 'examples/jsm/postprocessing/OutputPass.js')
        ]);
        post = {
          EffectComposer: pp[0].EffectComposer,
          RenderPass: pp[1].RenderPass,
          UnrealBloomPass: pp[2].UnrealBloomPass,
          ShaderPass: pp[3].ShaderPass,
          OutputPass: pp[4].OutputPass
        };
      } catch (_) {
        post = null;
      }
      return {
        THREE: THREE,
        OrbitControls: coreMods[1].OrbitControls,
        GLTFLoader: coreMods[2].GLTFLoader,
        DRACOLoader: coreMods[3].DRACOLoader,
        post: post
      };
    })();
    return threeDepsPromise;
  }

  // --- Auto WebGPU & Hardware Tier Detector ---
  let cachedGpuProfile = null;
  let gpuDetectPromise = null;

  function classifyGpuRendererString(rawRenderer) {
    const r = String(rawRenderer || '').toLowerCase();
    if (!r) return 'unknown';
    if (/(swiftshader|llvmpipe|software|microsoft basic|subzero)/i.test(r)) return 'software';
    if (/(apple m[1-9]|apple gpu|rtx|gtx 16|gtx 10[78]|radeon rx|radeon pro|arc a|adreno \(tm\) [789]|adreno [789]|immortalis|mali-g7[789]|mali-g71|mali-g72|mali-g9|xclipse|a1[5-9]|a2[0-9])/i.test(r)) return 'ultra';
    if (/(mali-g5[0-2]|mali-t|adreno \(tm\) [345]|adreno [345]|adreno 61[0-9]|powervr|intel\(r\) hd graphics [2-5])/i.test(r)) return 'low';
    return 'mid';
  }

  function probeWebGlInfo(existingGl) {
    let gl = existingGl || null, tempCanvas = null;
    try {
      if (!gl && typeof document !== 'undefined') {
        tempCanvas = document.createElement('canvas');
        gl = tempCanvas.getContext('webgl2', { powerPreference: 'high-performance' }) || tempCanvas.getContext('webgl');
      }
      if (!gl) return { webgl2: false, rendererName: '', maxTex: 2048 };
      const webgl2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
      const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;
      let rendererName = '';
      try {
        const dbg = gl.getExtension('WEBGL_debug_renderer_info');
        if (dbg) rendererName = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      } catch (_) {}
      if (!rendererName) rendererName = String(gl.getParameter(gl.RENDERER) || '');
      return { webgl2: webgl2, rendererName: rendererName, maxTex: maxTex };
    } catch (_) {
      return { webgl2: false, rendererName: '', maxTex: 2048 };
    } finally {
      if (tempCanvas) { tempCanvas.width = 1; tempCanvas.height = 1; }
    }
  }

  async function probeWebGpuAdapter() {
    if (typeof navigator === 'undefined' || !navigator.gpu || typeof navigator.gpu.requestAdapter !== 'function') {
      return { supported: false, isFallback: false, name: '', maxTex: 0 };
    }
    try {
      const timeout = new Promise(function (resolve) { setTimeout(function () { resolve(null); }, 1200); });
      const adapter = await Promise.race([navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }), timeout]);
      if (!adapter) return { supported: false, isFallback: false, name: '', maxTex: 0 };
      const isFallback = Boolean(adapter.isFallbackAdapter);
      let info = adapter.info || null;
      if (!info && typeof adapter.requestAdapterInfo === 'function') {
        try { info = await Promise.race([adapter.requestAdapterInfo(), timeout]); } catch (_) {}
      }
      const name = info ? [info.vendor, info.architecture, info.description].filter(Boolean).join(' ').trim() : '';
      const maxTex = (adapter.limits && adapter.limits.maxTextureDimension2D) ? adapter.limits.maxTextureDimension2D : 8192;
      return { supported: !isFallback, isFallback: isFallback, name: name, maxTex: maxTex };
    } catch (_) {
      return { supported: false, isFallback: false, name: '', maxTex: 0 };
    }
  }

  function buildDeviceGpuProfile(glInfo, webgpu) {
    const ua = typeof navigator !== 'undefined' ? (navigator.userAgent || '') : '';
    const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(ua);
    const isAppleMobile = /iPhone|iPad|iPod/i.test(ua);
    const memGb = (typeof navigator !== 'undefined' && typeof navigator.deviceMemory === 'number') ? navigator.deviceMemory : 0;
    const cores = (typeof navigator !== 'undefined' && typeof navigator.hardwareConcurrency === 'number') ? navigator.hardwareConcurrency : 4;
    const rawGpuName = (webgpu && webgpu.name) || (glInfo && glInfo.rendererName) || '';
    const gpuClass = classifyGpuRendererString(rawGpuName);
    const maxTex = Math.max((glInfo && glInfo.maxTex) || 2048, (webgpu && webgpu.maxTex) || 0);

    let score = 0;
    if (webgpu && webgpu.supported) score += 45;
    if (glInfo && glInfo.webgl2) score += 20;
    if (gpuClass === 'ultra') score += 35;
    else if (gpuClass === 'mid') score += 18;
    else if (gpuClass === 'unknown') score += (isAppleMobile ? 28 : 14);
    else if (gpuClass === 'low') score -= 28;
    else if (gpuClass === 'software') score -= 90;
    if (memGb >= 6) score += 16; else if (memGb >= 4) score += 8; else if (memGb > 0 && memGb <= 3) score -= 28;
    if (cores >= 6) score += 10; else if (cores <= 2) score -= 20;
    if (maxTex >= 8192) score += 10; else if (maxTex < 4096) score -= 20;

    const recommendedQuality = (gpuClass !== 'software' && score >= (isMobile ? 55 : 45)) ? 'ultra' : 'high';
    return {
      webgpuSupported: Boolean(webgpu && webgpu.supported),
      webgl2Supported: Boolean(glInfo && glInfo.webgl2),
      apiLabel: (webgpu && webgpu.supported) ? 'WebGPU Ultra Ready' : ((glInfo && glInfo.webgl2) ? 'WebGL2 Hardware' : 'WebGL Safe'),
      gpuName: rawGpuName || (isMobile ? 'Mobile GPU' : 'Desktop GPU'),
      gpuClass: gpuClass,
      isMobile: isMobile,
      recommendedQuality: recommendedQuality,
      autoDownshifted: false
    };
  }

  function detectDeviceGpuProfile(existingGl) {
    if (cachedGpuProfile) return Promise.resolve(cachedGpuProfile);
    if (gpuDetectPromise) return gpuDetectPromise;
    gpuDetectPromise = (async function () {
      const glInfo = probeWebGlInfo(existingGl);
      const webgpu = await probeWebGpuAdapter();
      cachedGpuProfile = buildDeviceGpuProfile(glInfo, webgpu);
      return cachedGpuProfile;
    })();
    return gpuDetectPromise;
  }

  function mount(containerOrOpts, maybeOpts) {
    const isDomEl = containerOrOpts && typeof containerOrOpts.appendChild === 'function';
    const opts = isDomEl ? (maybeOpts || {}) : (containerOrOpts || {});
    const container = isDomEl ? containerOrOpts : (opts.hostEl || opts.stage || opts.container || null);
    let disposed = false;
    let rafId = null;

    const normalizeGpuMode = function (val) { return val === 'ultra' || val === 'high' ? val : 'auto'; };

    const state = {
      emotion: opts.initialEmotion || 'GRIEF',
      secondaryEmotion: null,
      intensity: 0.92,
      secondaryIntensity: 0.0,
      gazeMode: 'auto',
      emotionBeats: [],
      activeBeatIndex: -1,
      thinking: false,
      listening: false,
      motherSpeaking: false,
      activeSpeaker: null,
      trust: 42,
      cognitiveLoad: 0.25,
      sobPulseUntil: 0,
      pendingGesture: null,
      voiceLevelProvider: typeof opts.getVoiceLevel === 'function' ? opts.getVoiceLevel : null,
      directVoiceLevel: -1,
      audioBands: { rms: 0, low: 0, mid: 0, high: 0, sibilant: 0, ts: 0 },
      speaking: false,
      isDark: Boolean(opts.isDark),
      timeOverrideHour: typeof opts.timeOverrideHour === 'number' ? opts.timeOverrideHour : null,
      camPreset: opts.initialCam || 'sit',
      gpuMode: normalizeGpuMode(opts.gpuQuality),
      effectiveGpuQuality: opts.gpuQuality === 'high' ? 'high' : 'ultra',
      gpuProfile: cachedGpuProfile || null,
      timeline: [],
      playStartMs: 0,
      totalDurMs: 0,
      eyeContact: true
    };

    const apiRef = {
      setCameraPreset: null,
      setGpuQuality: null,
      setTheme: null,
      setTimeOfDay: null,
      loadGlbBuffer: null,
      lookAtProp: null,
      getRigCapabilities: null,
      cleanup: null
    };

    if (!container) {
      const noop = function () {};
      return {
        setEmotion: noop, setAffect: noop, setAffectiveState: noop, setGaze: noop, setGazeMode: noop,
        setEmotionBeats: noop, triggerHeadGesture: noop, setHeadGesture: noop, setThinking: noop, setListening: noop,
        setVoiceLevelProvider: noop, setVoiceLevel: noop, setLipSync: noop, setLipSyncLevel: noop,
        updateVoiceEnergy: noop, setAudioEnergy: noop, setAudioBands: noop, setViseme: noop,
        setSpeaking: noop, setTalking: noop, setActiveSpeaker: noop, setMotherSpeaking: noop,
        setTrust: noop, setCognitiveLoad: noop, triggerSob: noop, triggerSpeech: noop,
        setCameraPreset: noop, setGpuQuality: noop, setTheme: noop, setTimeOfDay: noop,
        getGpuProfile: function () { return null; }, lookAtProp: noop, triggerProp: noop,
        loadGlbFile: noop, getRigCapabilities: function () { return {}; }, destroy: noop
      };
    }

    container.innerHTML = '';
    const statusEl = document.createElement('div');
    statusEl.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;color:rgba(241,245,249,0.78);font-family:Anuphan,Prompt,sans-serif;font-size:13px;z-index:2;text-align:center;padding:24px;';
    statusEl.textContent = 'กำลังเตรียมห้องรับรองญาติ อาคารอุบัติเหตุฉุกเฉิน รพ.ราชวิถี...';
    container.appendChild(statusEl);

    loadThreeDeps().then(function (deps) {
      if (disposed) return;
      const THREE = deps.THREE;
      const OrbitControls = deps.OrbitControls;
      const GLTFLoader = deps.GLTFLoader;
      const DRACOLoader = deps.DRACOLoader;

      const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy() || 8);
      const shadowRes = isMobile ? 2048 : Math.min(4096, renderer.capabilities.maxTextureSize || 2048);

      const syncBaseline = buildDeviceGpuProfile(probeWebGlInfo(renderer.getContext()), { supported: false });
      if (state.gpuMode === 'auto') state.effectiveGpuQuality = syncBaseline.recommendedQuality;

      const getSize = function () {
        return {
          w: Math.max(320, container.clientWidth || window.innerWidth || 1280),
          h: Math.max(320, container.clientHeight || window.innerHeight || 720)
        };
      };
      const sz0 = getSize();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, state.effectiveGpuQuality === 'ultra' ? (isMobile ? 1.75 : 2.0) : 1.15));
      renderer.setSize(sz0.w, sz0.h);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;user-select:none;-webkit-user-select:none;';
      if (statusEl && statusEl.parentNode) statusEl.parentNode.removeChild(statusEl);
      container.appendChild(renderer.domElement);

      const onPreventSave = function (ev) { ev.preventDefault(); };
      renderer.domElement.addEventListener('contextmenu', onPreventSave, false);
      renderer.domElement.addEventListener('dragstart', onPreventSave, false);

      let composer = null, bloomPass = null, cinemaPass = null, useComposer = false;
      const onContextLost = function (ev) { ev.preventDefault(); useComposer = false; };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x8db8e2);

      // Softbox PMREM Environment
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0xc8dcf0);
      const addPanel = function (col, pos, rot, sx, sy) {
        const p = new THREE.Mesh(
          new THREE.PlaneGeometry(sx, sy),
          new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
        );
        p.position.set(pos[0], pos[1], pos[2]);
        p.rotation.set(rot[0], rot[1], rot[2]);
        envScene.add(p);
      };
      addPanel(0xfff4e0, [-6, 2.6, 1.5], [0, Math.PI / 2, 0], 10, 7);
      addPanel(0xdceeff, [6, 3.0, 0], [0, -Math.PI / 2, 0], 10, 7);
      addPanel(0xffffff, [0, 6.5, 0], [Math.PI / 2, 0, 0], 12, 12);
      addPanel(0x6d5642, [0, -4.5, 0], [-Math.PI / 2, 0, 0], 12, 12);
      scene.environment = pmrem.fromScene(envScene, 0.04).texture;
      if ('environmentIntensity' in scene) scene.environmentIntensity = 0.78;
      pmrem.dispose();

      // Perspective Cinema Camera & Smooth Orbit Controls
      const camera = new THREE.PerspectiveCamera(34, sz0.w / sz0.h, 0.05, 420);
      camera.position.set(0.32, 1.12, 1.58);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.065;
      controls.enablePan = false;
      controls.minDistance = 0.58;
      controls.maxDistance = 3.20;
      controls.minPolarAngle = Math.PI * 0.24;
      controls.maxPolarAngle = Math.PI * 0.62;
      controls.minAzimuthAngle = -Math.PI * 0.42;
      controls.maxAzimuthAngle = Math.PI * 0.44;
      controls.target.set(0.22, 0.94, 0.08);
      controls.update();

      // Cinematic Lighting Rig (Synced 24h by skilllab-room-env.js)
      const hemiLight = new THREE.HemisphereLight(0xf3f7fc, 0x5c4c3c, 0.56);
      scene.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(0xfff1dc, 1.72);
      sunLight.position.set(-5.0, 3.8, 1.8);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(shadowRes, shadowRes);
      sunLight.shadow.camera.near = 0.5;
      sunLight.shadow.camera.far = 16;
      sunLight.shadow.camera.left = -3.8;
      sunLight.shadow.camera.right = 3.8;
      sunLight.shadow.camera.top = 3.5;
      sunLight.shadow.camera.bottom = -1.2;
      sunLight.shadow.bias = -0.0004;
      sunLight.shadow.normalBias = 0.022;
      scene.add(sunLight);

      const skyFill = new THREE.DirectionalLight(0xd2e7ff, 0.55);
      skyFill.position.set(-2.5, 2.2, 3.2);
      scene.add(skyFill);

      const roomFill = new THREE.PointLight(0xffebd2, 0.48, 9.0, 1.6);
      roomFill.position.set(1.2, 2.45, 1.4);
      scene.add(roomFill);

      const rimLight = new THREE.DirectionalLight(0xffe4bc, 0.58);
      rimLight.position.set(2.4, 2.2, -2.0);
      scene.add(rimLight);

      const lampLight = new THREE.PointLight(0xffcf94, 1.42, 7.5, 1.6);
      lampLight.position.set(2.15, 1.72, -1.70);
      scene.add(lampLight);

      const artSpot = new THREE.PointLight(0xffe6c2, 0.86, 5.0, 1.8);
      artSpot.position.set(3.45, 2.22, -0.35);
      scene.add(artSpot);

      // Mount Cinematic ArchViz Room & 24h Bangkok Vista from skilllab-room-env.js
      const envApi = global.RJCLOUD_SKILLLAB_ENV || null;
      const envRig = (envApi && typeof envApi.buildConsultationRoomAndVista === 'function')
        ? envApi.buildConsultationRoomAndVista({
            THREE: THREE,
            scene: scene,
            renderer: renderer,
            lights: {
              hemiLight: hemiLight,
              sunLight: sunLight,
              skyFill: skyFill,
              roomFill: roomFill,
              rimLight: rimLight,
              lampLight: lampLight,
              artSpot: artSpot
            },
            maxAniso: maxAniso,
            isUltra: state.effectiveGpuQuality === 'ultra',
            timeOverrideHour: state.timeOverrideHour
          })
        : null;

      const chairRig = (envRig && envRig.chairRig) || { group: null, seatGroup: null, stemMesh: null };
      const propTargets = (envRig && envRig.propTargets) || {
        tissuePos: new THREE.Vector3(0.22, 0.60, 0.88),
        coffeePos: new THREE.Vector3(-0.10, 0.58, 0.95),
        waterPos: new THREE.Vector3(-0.10, 0.58, 0.95)
      };
      const treeWorldPos = (envRig && envRig.treeWorldPos) || new THREE.Vector3(-1.68, 1.02, -1.36);
      const phoneWorldPos = new THREE.Vector3(0.18, 0.54, 0.84);

      apiRef.setTheme = function (isDark) {
        state.isDark = Boolean(isDark);
      };
      apiRef.setTimeOfDay = function (hourOrNull) {
        state.timeOverrideHour = (typeof hourOrNull === 'number' && Number.isFinite(hourOrNull)) ? hourOrNull : null;
        if (envRig && typeof envRig.forceRefreshTime === 'function') {
          envRig.forceRefreshTime(state.timeOverrideHour);
        }
      };

      // Safe Cinematic Post-Processing Pipeline (50mm Soft-Focus + Filmic Grade + Micro Grain)
      if (deps.post) {
        try {
          const rt = new THREE.WebGLRenderTarget(sz0.w, sz0.h, {
            type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter
          });
          composer = new deps.post.EffectComposer(renderer, rt);
          composer.addPass(new deps.post.RenderPass(scene, camera));
          bloomPass = new deps.post.UnrealBloomPass(new THREE.Vector2(sz0.w, sz0.h), 0.20, 0.72, 1.02);
          composer.addPass(bloomPass);
          cinemaPass = new deps.post.ShaderPass({
            uniforms: {
              tDiffuse: { value: null },
              uTime: { value: 0.0 },
              uVignette: { value: 0.24 },
              uSharpness: { value: 0.09 },
              uLensSoft: { value: 0.88 },
              uGrain: { value: 0.013 },
              uResolution: { value: new THREE.Vector2(sz0.w, sz0.h) }
            },
            vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
            fragmentShader:
              'uniform sampler2D tDiffuse; uniform float uTime; uniform float uVignette; uniform float uSharpness; uniform float uLensSoft; uniform float uGrain; uniform vec2 uResolution; varying vec2 vUv;\n' +
              'float randGrain(vec2 co) { return fract(sin(dot(co.xy, vec2(12.9898, 78.233)) + uTime * 19.7) * 43758.5453); }\n' +
              'void main() {\n' +
              '  vec2 texel = 1.0 / max(uResolution, vec2(1.0));\n' +
              '  vec2 focusDelta = vUv - vec2(0.49, 0.56);\n' +
              '  float radialDist = length(focusDelta * vec2(1.15, 0.95));\n' +
              '  float edgeSoft = smoothstep(0.24, 0.82, radialDist) * uLensSoft;\n' +
              '  // Ultra-subtle optical edge chromatic dispersion + 50mm radial lens softness\n' +
              '  vec2 caShift = focusDelta * texel * (1.25 * edgeSoft);\n' +
              '  vec3 centerCol = vec3(\n' +
              '    texture2D(tDiffuse, vUv + caShift).r,\n' +
              '    texture2D(tDiffuse, vUv).g,\n' +
              '    texture2D(tDiffuse, vUv - caShift).b\n' +
              '  );\n' +
              '  float tapR = 1.0 + edgeSoft * 2.15;\n' +
              '  vec3 softRing = (\n' +
              '    texture2D(tDiffuse, vUv + vec2(0.0, texel.y * tapR)).rgb +\n' +
              '    texture2D(tDiffuse, vUv - vec2(0.0, texel.y * tapR)).rgb +\n' +
              '    texture2D(tDiffuse, vUv + vec2(texel.x * tapR, 0.0)).rgb +\n' +
              '    texture2D(tDiffuse, vUv - vec2(texel.x * tapR, 0.0)).rgb +\n' +
              '    texture2D(tDiffuse, vUv + vec2(texel.x, texel.y) * (tapR * 0.72)).rgb +\n' +
              '    texture2D(tDiffuse, vUv - vec2(texel.x, texel.y) * (tapR * 0.72)).rgb +\n' +
              '    texture2D(tDiffuse, vUv + vec2(-texel.x, texel.y) * (tapR * 0.72)).rgb +\n' +
              '    texture2D(tDiffuse, vUv + vec2(texel.x, -texel.y) * (tapR * 0.72)).rgb\n' +
              '  ) * 0.125;\n' +
              '  // Crisp portrait center (Nicha), silky soft-focus periphery\n' +
              '  vec3 sharpCol = max(centerCol + (centerCol - softRing) * (uSharpness * (1.0 - edgeSoft)), vec3(0.0));\n' +
              '  vec3 rgb = mix(sharpCol, softRing, clamp(edgeSoft * 0.56, 0.0, 0.62));\n' +
              '  // Filmic warm-highlight / cool-shadow split-tone & gentle highlight roll-off\n' +
              '  float luma = dot(rgb, vec3(0.2126, 0.7152, 0.0722));\n' +
              '  rgb *= mix(vec3(0.955, 0.980, 1.025), vec3(1.030, 1.005, 0.965), smoothstep(0.12, 0.84, luma));\n' +
              '  rgb = rgb / (vec3(1.0) + max(vec3(0.0), rgb - vec3(0.88)) * 0.22);\n' +
              '  rgb = rgb * 0.982 + vec3(0.005, 0.005, 0.007);\n' +
              '  // Delicate organic 35mm film grain & soft lens vignette\n' +
              '  rgb += (randGrain(vUv) - 0.5) * uGrain;\n' +
              '  vec2 d = vUv - vec2(0.5);\n' +
              '  rgb *= clamp(1.0 - dot(d, d) * uVignette, 0.74, 1.0);\n' +
              '  gl_FragColor = vec4(max(rgb, vec3(0.0)), 1.0);\n' +
              '}'
          });
          composer.addPass(cinemaPass);
          composer.addPass(new deps.post.OutputPass());
          useComposer = true;
        } catch (_) {
          useComposer = false;
        }
      }

      // Volumetric Sunlit Dust Motes floating organically through the window beam & lamp glow
      const dustMotesUniforms = {
        uTime: { value: 0.0 },
        uColor: { value: new THREE.Color(0xfff1d6) },
        uOpacity: { value: 0.55 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2.0) }
      };
      const dustMotes = (function buildCinemaDustMotes() {
        const count = isMobile ? 64 : 112;
        const positions = new Float32Array(count * 3);
        const seeds = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          positions[i * 3]     = -2.10 + Math.random() * 4.30; // X across room from window inward
          positions[i * 3 + 1] = 0.35 + Math.random() * 2.25;  // Y floor to ceiling beam
          positions[i * 3 + 2] = -1.75 + Math.random() * 3.30; // Z depth
          seeds[i * 3]     = Math.random() * 6.283;            // phase
          seeds[i * 3 + 1] = 0.45 + Math.random() * 0.95;      // drift speed
          seeds[i * 3 + 2] = 2.6 + Math.random() * 4.2;        // particle size
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));
        const mat = new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: dustMotesUniforms,
          vertexShader:
            'attribute vec3 aSeed; uniform float uTime; uniform float uPixelRatio; varying float vTwinkle;\n' +
            'void main() {\n' +
            '  vec3 p = position;\n' +
            '  float ph = aSeed.x + uTime * aSeed.y * 0.32;\n' +
            '  p.x += sin(ph) * 0.14;\n' +
            '  p.y += mod(uTime * aSeed.y * 0.032 + aSeed.x * 0.2, 1.6) - 0.8;\n' +
            '  p.z += cos(ph * 0.85) * 0.12;\n' +
            '  vec4 mv = modelViewMatrix * vec4(p, 1.0);\n' +
            '  gl_Position = projectionMatrix * mv;\n' +
            '  gl_PointSize = clamp((aSeed.z * uPixelRatio) / max(0.6, -mv.z * 0.48), 1.5, 11.0);\n' +
            '  float windowBoost = smoothstep(1.8, -2.1, p.x);\n' +
            '  vTwinkle = (0.35 + 0.65 * sin(uTime * 1.45 + aSeed.x * 2.1)) * (0.42 + windowBoost * 0.58);\n' +
            '}',
          fragmentShader:
            'uniform vec3 uColor; uniform float uOpacity; varying float vTwinkle;\n' +
            'void main() {\n' +
            '  float d = length(gl_PointCoord - vec2(0.5));\n' +
            '  if (d > 0.5) discard;\n' +
            '  float soft = pow(1.0 - d * 2.0, 2.2);\n' +
            '  gl_FragColor = vec4(uColor, soft * max(0.0, vTwinkle) * uOpacity);\n' +
            '}'
        });
        const pts = new THREE.Points(geo, mat);
        pts.frustumCulled = false;
        scene.add(pts);
        return pts;
      })();

      const fpsWatch = { elapsed: 0, frames: 0, checked: false };

      function applyEffectiveGpu(effLevel) {
        state.effectiveGpuQuality = effLevel === 'high' ? 'high' : 'ultra';
        const isUltra = state.effectiveGpuQuality === 'ultra';
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isUltra ? (isMobile ? 1.75 : 2.0) : 1.15));
        if (bloomPass) bloomPass.enabled = isUltra;
        if (cinemaPass) {
          cinemaPass.uniforms.uSharpness.value = isUltra ? 0.09 : 0.0;
          cinemaPass.uniforms.uLensSoft.value = isUltra ? 0.88 : 0.0;
          cinemaPass.uniforms.uGrain.value = isUltra ? 0.013 : 0.0;
        }
        if (dustMotes) dustMotes.visible = isUltra;
        if (envRig && envRig.setUltraVisible) envRig.setUltraVisible(isUltra);
        const s = getSize();
        renderer.setSize(s.w, s.h);
        if (useComposer && composer) {
          composer.setSize(s.w, s.h);
          if (bloomPass) bloomPass.resolution.set(s.w, s.h);
          if (cinemaPass) cinemaPass.uniforms.uResolution.value.set(s.w, s.h);
        }
      }

      function applyGpuQuality(mode) {
        state.gpuMode = normalizeGpuMode(mode);
        fpsWatch.elapsed = 0; fpsWatch.frames = 0; fpsWatch.checked = false;
        const eff = state.gpuMode === 'auto'
          ? ((state.gpuProfile && state.gpuProfile.recommendedQuality) || syncBaseline.recommendedQuality)
          : state.gpuMode;
        applyEffectiveGpu(eff);
      }
      apiRef.setGpuQuality = applyGpuQuality;
      applyGpuQuality(state.gpuMode);

      detectDeviceGpuProfile(renderer.getContext()).then(function (profile) {
        if (disposed || !profile) return;
        state.gpuProfile = profile;
        if (state.gpuMode === 'auto') applyEffectiveGpu(profile.recommendedQuality);
        if (typeof opts.onGpuDetected === 'function') {
          opts.onGpuDetected(Object.assign({}, profile, { gpuMode: state.gpuMode, effectiveQuality: state.effectiveGpuQuality }));
        }
      }).catch(function () {});

      // --- Nicha Secure Model Loader & Safe Skin SSS ---
      const loader = new GLTFLoader();
      const draco = new DRACOLoader();
      draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
      loader.setDRACOLoader(draco);

      const sssUniforms = {
        uSssLightDir: { value: new THREE.Vector3(-0.6, 0.5, 0.5).normalize() },
        uSssStrength: { value: 0.46 }
      };

      function attachSafeSSS(phys) {
        if (phys.userData.__sssPatched) return;
        phys.userData.__sssPatched = true;
        phys.onBeforeCompile = function (shader) {
          shader.uniforms.uSssLightDir = sssUniforms.uSssLightDir;
          shader.uniforms.uSssStrength = sssUniforms.uSssStrength;
          shader.fragmentShader = shader.fragmentShader
            .replace('#include <common>', '#include <common>\nuniform vec3 uSssLightDir;\nuniform float uSssStrength;')
            .replace('#include <lights_fragment_end>',
              '#include <lights_fragment_end>\n' +
              'if (uSssStrength > 0.001) {\n' +
              '  float sssNdl = dot(geometryNormal, normalize(uSssLightDir));\n' +
              '  float sssBand = smoothstep(-0.45, 0.25, sssNdl) * (1.0 - smoothstep(0.10, 0.72, sssNdl));\n' +
              '  float rimBase = clamp(1.0 - max(0.0, dot(geometryNormal, geometryViewDir)), 0.0001, 1.0);\n' +
              '  reflectedLight.directDiffuse += material.diffuseColor * vec3(0.96, 0.44, 0.36) * (sssBand * 0.24 + pow(rimBase, 2.5) * 0.12) * uSssStrength;\n' +
              '}');
        };
        phys.customProgramCacheKey = function () { return 'nicha_ultra_sss_v2'; };
      }

      let activeRoot = null, activeMixer = null, activeClip = null;
      let morphMeshes = [], corneaMats = [];
      const tiaRig = {
        head: null, headRestQ: null, headAxes: null,
        neck: null, neckRestQ: null, neckAxes: null,
        spine: null, spineRestQ: null, spineAxes: null,
        chest: null, chestRestQ: null, chestAxes: null,
        leftShoulder: null, leftShoulderRestQ: null, leftShoulderAxes: null,
        rightShoulder: null, rightShoulderRestQ: null, rightShoulderAxes: null,
        ponyRoot: null, ponyRelMat: null, ponyChain: [],
        fingerChains: [],
        headWorldPos: new THREE.Vector3(0, 1.16, 0.02)
      };

      const sim = {
        weights: {}, blink: 0, nextBlinkTs: 2.2, doubleBlink: false,
        saccadeX: 0, saccadeY: 0, nextSaccadeTs: 1.8,
        avertActive: false, nextAvertTs: 2.6, avertEndTs: 0, avertDirX: -0.34, avertDirY: 0.28,
        gestureType: null, gestureStartTs: 0, gestureDur: 1.5,
        lookPropTarget: null, lookPropEndTs: 0,
        headPitch: 0, headYaw: 0, headRoll: 0,
        bodyLean: 0, breathPhase: 0,
        gazeHoldSign: 0, smoothRms: 0,
        smoothBands: { low: 0, mid: 0, high: 0, sibilant: 0 },
        lastCamPos: new THREE.Vector3(), camMovedUntil: 0,
        prevYaw: 0, prevPitch: 0, hairVelX: 0, hairVelZ: 0, fingerCur: 0
      };

      let camAnim = null;
      function setCameraPreset(preset, instant) {
        state.camPreset = preset || 'sit';
        const headY = tiaRig.headWorldPos.y || 1.16;
        const s = getSize();
        const isPortrait = s.h > s.w;
        const shiftX = isPortrait ? 0.06 : 0.26;
        let goalPos, goalTgt;

        if (state.camPreset === 'tree') {
          goalTgt = new THREE.Vector3(treeWorldPos.x + 0.14, 1.06, treeWorldPos.z);
          goalPos = new THREE.Vector3(treeWorldPos.x + 1.05, 1.24, treeWorldPos.z + (isPortrait ? 1.50 : 1.15));
        } else if (state.camPreset === 'face') {
          goalTgt = new THREE.Vector3(shiftX * 0.35, headY + 0.02, 0.05);
          goalPos = new THREE.Vector3(shiftX * 0.35 + 0.05, headY + 0.04, 0.72);
        } else if (state.camPreset === 'room') {
          goalTgt = new THREE.Vector3(-0.35, 1.02, -0.25);
          goalPos = new THREE.Vector3(1.25, 1.32, 2.35);
        } else if (state.camPreset === 'card') {
          // Wide Bento Card framing: Nicha positioned cleanly on right-center while Bangkok window & BTS sit behind left text
          const cardShiftX = isPortrait ? 0.0 : -0.40;
          goalTgt = new THREE.Vector3(cardShiftX, headY - 0.12, 0.05);
          goalPos = new THREE.Vector3(cardShiftX + 0.08, headY - 0.02, isPortrait ? 1.56 : 1.38);
        } else {
          goalTgt = new THREE.Vector3(shiftX, headY - 0.22, 0.08);
          goalPos = new THREE.Vector3(shiftX + 0.14, headY - 0.05, isPortrait ? 1.82 : 1.56);
        }

        if (instant) {
          camera.position.copy(goalPos); controls.target.copy(goalTgt); controls.update(); camAnim = null;
        } else {
          camAnim = { goalPos: goalPos, goalTgt: goalTgt };
        }
      }
      apiRef.setCameraPreset = setCameraPreset;
      let userDraggingCam = false;
      const prevBreathOffset = new THREE.Vector3();
      const curBreathOffset = new THREE.Vector3();
      controls.addEventListener('start', function () {
        camAnim = null;
        userDraggingCam = true;
        camera.position.sub(prevBreathOffset);
        prevBreathOffset.set(0, 0, 0);
      });
      controls.addEventListener('end', function () {
        userDraggingCam = false;
      });

      function wipeArrayBuffer(buf) {
        if (!buf) return;
        try { new Uint8Array(buf).fill(0); } catch (_) {}
      }

      function computeBoneLocalAxes(bone) {
        const invP = new THREE.Quaternion();
        if (bone && bone.parent) bone.parent.getWorldQuaternion(invP).invert();
        return {
          right: new THREE.Vector3(1, 0, 0).applyQuaternion(invP).normalize(),
          up:    new THREE.Vector3(0, 1, 0).applyQuaternion(invP).normalize(),
          fwd:   new THREE.Vector3(0, 0, 1).applyQuaternion(invP).normalize()
        };
      }

      function loadGlbBuffer(buf, shouldWipeAfter) {
        if (disposed || !buf) return;
        loader.parse(buf, '', function (gltf) {
          if (shouldWipeAfter) wipeArrayBuffer(buf);
          if (disposed) return;
          try {
            if (activeMixer) { activeMixer.stopAllAction(); activeMixer = null; }
            if (activeRoot) scene.remove(activeRoot);
            morphMeshes = []; corneaMats = [];
            tiaRig.head = tiaRig.neck = tiaRig.spine = tiaRig.chest = null;
            tiaRig.leftShoulder = tiaRig.rightShoulder = tiaRig.ponyRoot = null;
            tiaRig.ponyChain = []; tiaRig.fingerChains = [];

            const root = gltf.scene;
            const seenMats = new Map();
            root.traverse(function (obj) {
              if (!obj.isMesh) return;
              const low = (obj.name || '').toLowerCase();
              if (low.includes('bootheel') || low.includes('eye-ref') || low.includes('eyeref') || low.includes('weap_') || low.includes('panty_cover')) obj.visible = false;
              obj.castShadow = true; obj.receiveShadow = true; obj.frustumCulled = false;
              if (obj.morphTargetDictionary && obj.morphTargetInfluences) {
                obj.userData.__baseMorphs = Array.from(obj.morphTargetInfluences);
                morphMeshes.push(obj);
              }
              const orig = Array.isArray(obj.material) ? obj.material : [obj.material];
              let hasFaceAlphaCard = false, hasHairAlphaCard = false;
              const next = orig.map(function (m) {
                if (!m) return m;
                const ml = (m.name || '').toLowerCase(), all = ml + ' ' + low;
                if (ml.includes('hed_clr') || ml.includes('cornea') || ml.includes('eyeclear') || ml.includes('tear') || all.includes('lash') || ml.includes('hed_las') || all.includes('brow') || ml.includes('hed_brw')) hasFaceAlphaCard = true;
                if (all.includes('hair') || all.includes('pony')) hasHairAlphaCard = true;
                if (seenMats.has(m)) return seenMats.get(m);

                const phys = m.isMeshPhysicalMaterial ? m : new THREE.MeshPhysicalMaterial();
                if (!m.isMeshPhysicalMaterial) {
                  phys.name = m.name;
                  if (m.color) phys.color.copy(m.color);
                  phys.map = m.map; phys.normalMap = m.normalMap;
                  if (m.normalScale) phys.normalScale.copy(m.normalScale);
                  phys.roughnessMap = m.roughnessMap; phys.metalnessMap = m.metalnessMap;
                  phys.aoMap = m.aoMap; phys.aoMapIntensity = m.aoMapIntensity;
                  if (m.emissive) phys.emissive.copy(m.emissive);
                  phys.emissiveMap = m.emissiveMap; phys.emissiveIntensity = m.emissiveIntensity;
                  phys.alphaMap = m.alphaMap; phys.roughness = m.roughness; phys.metalness = m.metalness;
                  phys.transparent = m.transparent; phys.opacity = m.opacity; phys.alphaTest = m.alphaTest;
                  phys.side = m.side; phys.depthWrite = m.depthWrite;
                }
                if (phys.map) { phys.map.colorSpace = THREE.SRGBColorSpace; phys.map.anisotropy = Math.min(8, maxAniso); }
                phys.envMapIntensity = 0.78;
                if (ml.includes('hed_clr') || ml.includes('cornea') || ml.includes('eyeclear') || ml.includes('tear')) {
                  phys.transparent = true; phys.opacity = 0.035; phys.alphaTest = 0; phys.depthWrite = false;
                  phys.roughness = 0.02; phys.metalness = 0; phys.clearcoat = 1; corneaMats.push(phys);
                } else if (ml.includes('hed_eye') || (ml.includes('eye') && !ml.includes('brow') && !ml.includes('lash'))) {
                  phys.metalness = 0; phys.roughness = Math.min(0.14, phys.roughness);
                } else if (all.includes('lash') || ml.includes('hed_las')) {
                  phys.side = THREE.DoubleSide; phys.metalness = 0; phys.roughness = Math.max(0.55, phys.roughness);
                  if (phys.aoMap) phys.aoMapIntensity = 0.25;
                  if (phys.map || phys.transparent || phys.alphaTest > 0) { phys.transparent = true; phys.alphaTest = 0.04; phys.depthWrite = false; }
                } else if (all.includes('hair') || all.includes('pony') || all.includes('brow') || ml.includes('hed_brw')) {
                  phys.side = THREE.DoubleSide; phys.metalness = 0; phys.roughness = Math.max(0.46, phys.roughness);
                  if (phys.map || phys.transparent || phys.alphaTest > 0) { phys.transparent = true; phys.alphaTest = 0.02; phys.depthWrite = false; }
                } else if (/(tshi|shirt|jean|shoe|tenni|sneak|coat|dress|skirt|cloth)/.test(all)) {
                  phys.side = THREE.DoubleSide; if (!phys.metalnessMap) phys.metalness = 0; phys.roughness = Math.max(0.68, phys.roughness);
                } else if (!/(teeth|tet|tongue)/.test(all)) {
                  attachSafeSSS(phys); phys.metalness = 0; phys.roughness = THREE.MathUtils.clamp(phys.roughness, 0.56, 0.78);
                  if (phys.aoMap) phys.aoMapIntensity = Math.min(phys.aoMapIntensity || 1.0, 0.48);
                  phys.envMapIntensity = 0.65; phys.specularIntensity = 0.34; phys.sheen = 0.22; phys.sheenRoughness = 0.74; phys.sheenColor = new THREE.Color(0xffd9ce);
                }
                phys.needsUpdate = true; seenMats.set(m, phys); return phys;
              });
              obj.material = Array.isArray(obj.material) ? next : next[0];
              if (hasFaceAlphaCard) { obj.castShadow = false; obj.receiveShadow = false; }
              else if (hasHairAlphaCard) { obj.castShadow = false; }
            });

            scene.add(root);
            activeRoot = root;

            if (gltf.animations && gltf.animations.length > 0) {
              activeMixer = new THREE.AnimationMixer(root);
              const sitClip = gltf.animations.find(function (a) { return (a.name || '').toLowerCase().includes('sit'); }) || gltf.animations[0];
              if (sitClip) {
                activeClip = activeMixer.clipAction(sitClip);
                activeClip.reset().play();
                activeMixer.update(0.02);
              }
            }

            root.updateMatrixWorld(true);
            const box = new THREE.Box3(), vTmp = new THREE.Vector3();
            root.traverse(function (obj) {
              if (!obj.isMesh || !obj.visible || !obj.geometry || !obj.geometry.attributes.position) return;
              const pos = obj.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 1000));
              for (let i = 0; i < pos.count; i += step) {
                if (obj.isSkinnedMesh && obj.getVertexPosition) obj.getVertexPosition(i, vTmp); else vTmp.fromBufferAttribute(pos, i);
                vTmp.applyMatrix4(obj.matrixWorld);
                if (Number.isFinite(vTmp.y)) box.expandByPoint(vTmp);
              }
            });
            if (box.isEmpty()) box.setFromObject(root);
            const ctr = new THREE.Vector3(); box.getCenter(ctr);
            root.position.set(-ctr.x, -box.min.y, -ctr.z);
            root.updateMatrixWorld(true);

            // Full-Rig 100% Skeleton Bone Discovery
            let pelvis = null;
            const bones = [];
            root.traverse(function (o) {
              if (!o.isBone) return;
              bones.push(o);
              const lo = (o.name || '').toLowerCase();
              if (!pelvis && /^(root\.x|root[_-]?x|c_spine_01\.x|spine_01\.x|pelvis|hips)$/.test(lo)) pelvis = o;
              if (!tiaRig.head && /^(c_)?(def[-_.]?)?head([._-]?x|x)?$/.test(lo)) tiaRig.head = o;
              if (!tiaRig.neck && /(^|[._-])neck([._-]?0?1|x|[._-]x)?$/i.test(lo) && !/(ctrl|wgt|ik)/.test(lo)) tiaRig.neck = o;
              if (!tiaRig.chest && /(spine[._-]?0?[23]|chest|upperchest)/i.test(lo) && !/(ctrl|wgt|ik)/.test(lo)) tiaRig.chest = o;
              if (!tiaRig.spine && /(spine[._-]?0?1|spine([._-]?x)?$)/i.test(lo) && !/(ctrl|wgt|ik)/.test(lo)) tiaRig.spine = o;
              if (!tiaRig.leftShoulder && /(shoulder|clavicle)[._-]?l|l[._-]?(shoulder|clavicle)|left.*(shoulder|clavicle)/i.test(lo) && !/(ctrl|wgt|ik)/.test(lo)) tiaRig.leftShoulder = o;
              if (!tiaRig.rightShoulder && /(shoulder|clavicle)[._-]?r|r[._-]?(shoulder|clavicle)|right.*(shoulder|clavicle)/i.test(lo) && !/(ctrl|wgt|ik)/.test(lo)) tiaRig.rightShoulder = o;
              if (!tiaRig.ponyRoot && /^(hair_centerweight|ponytail_root|hair[-_.]?root)$/.test(lo)) tiaRig.ponyRoot = o;
            });
            if (!tiaRig.head) {
              tiaRig.head = bones.find(function (b) {
                const lo = (b.name || '').toLowerCase();
                return lo.includes('head') && !/(end|top|hair|pony|ctrl|wgt|ik|target|ref)/.test(lo);
              }) || null;
            }
            if (tiaRig.chest === tiaRig.spine) tiaRig.chest = null;

            const hipPos = new THREE.Vector3(0, 0.52, 0);
            if (pelvis) pelvis.getWorldPosition(hipPos);
            if (tiaRig.head) {
              tiaRig.head.getWorldPosition(tiaRig.headWorldPos);
              tiaRig.headRestQ = tiaRig.head.quaternion.clone();
              tiaRig.headAxes = computeBoneLocalAxes(tiaRig.head);
              if (tiaRig.ponyRoot) {
                tiaRig.ponyRelMat = new THREE.Matrix4().multiplyMatrices(tiaRig.head.matrixWorld.clone().invert(), tiaRig.ponyRoot.matrixWorld);
              }
            }
            if (tiaRig.neck) { tiaRig.neckRestQ = tiaRig.neck.quaternion.clone(); tiaRig.neckAxes = computeBoneLocalAxes(tiaRig.neck); }
            if (tiaRig.spine) { tiaRig.spineRestQ = tiaRig.spine.quaternion.clone(); tiaRig.spineAxes = computeBoneLocalAxes(tiaRig.spine); }
            if (tiaRig.chest) { tiaRig.chestRestQ = tiaRig.chest.quaternion.clone(); tiaRig.chestAxes = computeBoneLocalAxes(tiaRig.chest); }
            if (tiaRig.leftShoulder) { tiaRig.leftShoulderRestQ = tiaRig.leftShoulder.quaternion.clone(); tiaRig.leftShoulderAxes = computeBoneLocalAxes(tiaRig.leftShoulder); }
            if (tiaRig.rightShoulder) { tiaRig.rightShoulderRestQ = tiaRig.rightShoulder.quaternion.clone(); tiaRig.rightShoulderAxes = computeBoneLocalAxes(tiaRig.rightShoulder); }

            const fPosA = new THREE.Vector3(), fPosB = new THREE.Vector3(), fDirW = new THREE.Vector3();
            const fWorldQ = new THREE.Quaternion(), worldDown = new THREE.Vector3(0, -1, 0);
            bones.forEach(function (b) {
              const lo = (b.name || '').toLowerCase();
              const invP = new THREE.Quaternion();
              if (b.parent) b.parent.getWorldQuaternion(invP).invert();
              if (/(spline|pony|bang|strand)/.test(lo) && !/(ctrl|wgt|ik|centerweight)/.test(lo)) {
                tiaRig.ponyChain.push({ bone: b, restQ: b.quaternion.clone(), right: new THREE.Vector3(1, 0, 0).applyQuaternion(invP).normalize(), fwd: new THREE.Vector3(0, 0, 1).applyQuaternion(invP).normalize() });
              } else if (/(thumb|index|middle|ring|pinky)/.test(lo) && !/(base|ctrl|wgt|ik|ref)/.test(lo)) {
                b.getWorldPosition(fPosA);
                const childBone = (b.children || []).find(function (ch) { return ch && ch.isBone; });
                let hasDir = false;
                if (childBone) {
                  childBone.getWorldPosition(fPosB);
                  fDirW.subVectors(fPosB, fPosA);
                  if (fDirW.lengthSq() > 1e-6) { fDirW.normalize(); hasDir = true; }
                }
                if (!hasDir) { b.getWorldQuaternion(fWorldQ); fDirW.set(0, 1, 0).applyQuaternion(fWorldQ).normalize(); }
                const isRight = /(?:[._-]|\d)r(?:$|[._-])|(?:^r[._-])|right/i.test(lo) ? true : (/(?:[._-]|\d)l(?:$|[._-])|(?:^l[._-])|left/i.test(lo) ? false : (fPosA.x < hipPos.x));
                const fingerKind = lo.includes('thumb') ? 'thumb' : (lo.includes('index') ? 'index' : (lo.includes('middle') ? 'middle' : (lo.includes('ring') ? 'ring' : 'pinky')));
                const curlAxisW = new THREE.Vector3().crossVectors(fDirW, worldDown);
                if (curlAxisW.lengthSq() < 0.01) curlAxisW.set(1, 0, 0); else curlAxisW.normalize();
                tiaRig.fingerChains.push({
                  bone: b, restQ: b.quaternion.clone(),
                  curlAxis: curlAxisW.applyQuaternion(invP).normalize(),
                  seg: lo.includes('3') ? 3 : (lo.includes('2') ? 2 : 1),
                  fingerKind: fingerKind, isThumb: fingerKind === 'thumb', isPinky: fingerKind === 'pinky', isRight: isRight
                });
              }
            });

            // Auto-fit leather chair right under Nicha's hips
            let minSeatY = Infinity, sumX = 0, sumZ = 0, hits = 0;
            root.traverse(function (obj) {
              if (!obj.isMesh || !obj.visible || !obj.geometry || !obj.geometry.attributes.position) return;
              if (!/(jean|body|whl_by|tia)/i.test(obj.name || '')) return;
              const pos = obj.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 2000));
              for (let i = 0; i < pos.count; i += step) {
                if (obj.isSkinnedMesh && obj.getVertexPosition) obj.getVertexPosition(i, vTmp); else vTmp.fromBufferAttribute(pos, i);
                vTmp.applyMatrix4(obj.matrixWorld);
                const dx = vTmp.x - hipPos.x, dz = vTmp.z - hipPos.z;
                if (dx * dx + dz * dz < 0.048 && vTmp.y > 0.20 && vTmp.y < hipPos.y + 0.05) {
                  if (vTmp.y < minSeatY) minSeatY = vTmp.y;
                  sumX += vTmp.x; sumZ += vTmp.z; hits++;
                }
              }
            });
            const seatY = Number.isFinite(minSeatY) ? THREE.MathUtils.clamp(minSeatY - 0.008, 0.26, 0.64) : 0.44;
            const seatX = hits > 8 ? (sumX / hits) : hipPos.x;
            const seatZ = hits > 8 ? (sumZ / hits) : hipPos.z;
            if (chairRig.group && chairRig.seatGroup && chairRig.stemMesh) {
              chairRig.group.position.set(seatX, 0, seatZ - 0.02);
              chairRig.seatGroup.position.y = seatY;
              const stemH = Math.max(0.10, seatY - 0.10);
              chairRig.stemMesh.scale.y = stemH;
              chairRig.stemMesh.position.y = 0.02 + stemH * 0.5;
            }
            setCameraPreset(state.camPreset, true);
            requestAnimationFrame(function () {
              requestAnimationFrame(function () {
                if (!disposed && typeof opts.onModelLoaded === 'function') opts.onModelLoaded(true);
              });
            });
          } catch (setupErr) {
            console.error('GLB setup error:', setupErr);
            if (!disposed && typeof opts.onModelLoaded === 'function') opts.onModelLoaded(false);
          }
        }, function (err) {
          if (shouldWipeAfter) wipeArrayBuffer(buf);
          console.warn('GLB parse error:', err);
          if (!disposed && typeof opts.onModelLoaded === 'function') opts.onModelLoaded(false);
        });
      }

      apiRef.loadGlbBuffer = loadGlbBuffer;
      apiRef.lookAtProp = function (propKey) {
        sim.lookPropTarget = (propKey === 'coffee' || propKey === 'water') ? propTargets.coffeePos : (propKey === 'phone' ? phoneWorldPos : propTargets.tissuePos);
        sim.lookPropEndTs = clock.elapsedTime + 2.5;
      };
      apiRef.getRigCapabilities = function () {
        const mNames = {};
        morphMeshes.forEach(function (m) { if (m.morphTargetDictionary) Object.keys(m.morphTargetDictionary).forEach(function (k) { mNames[k] = true; }); });
        return {
          engineVersion: ENGINE_VERSION,
          hasEnvModule: Boolean(envRig),
          morphCount: Object.keys(mNames).length,
          hasHead: Boolean(tiaRig.head),
          hasNeck: Boolean(tiaRig.neck),
          hasSpine: Boolean(tiaRig.spine),
          hasChest: Boolean(tiaRig.chest),
          hasShoulders: Boolean(tiaRig.leftShoulder || tiaRig.rightShoulder),
          ponyBoneCount: tiaRig.ponyChain.length,
          fingerBoneCount: tiaRig.fingerChains.length
        };
      };

      // Priority 1: Encrypted `.rj3d` -> Priority 2: `.glb` fallback
      (async function autoFetchSecureNichaModel() {
        const extLoader = opts.secureLoader || global.RJCLOUD_SECURE_3D_LOADER || null;
        const rj3dList = [];
        if (opts.rj3dUrl) rj3dList.push(opts.rj3dUrl);
        if (extLoader && extLoader.protectedUrl && rj3dList.indexOf(extLoader.protectedUrl) === -1) rj3dList.push(extLoader.protectedUrl);
        AUTO_RJ3D_CANDIDATES.forEach(function (u) { if (rj3dList.indexOf(u) === -1) rj3dList.push(u); });

        for (let i = 0; i < rj3dList.length; i++) {
          if (disposed) return;
          try {
            const res = await fetch(rj3dList[i] + '?v=' + ENGINE_VERSION, { cache: 'no-store' });
            if (!res.ok) continue;
            if (String(res.headers.get('content-type') || '').toLowerCase().includes('text/html')) continue;
            const encBuf = await res.arrayBuffer();
            if (isRj3dHeader(encBuf)) {
              const plainBuf = await decryptRj3dBuffer(encBuf, extLoader);
              if (isGlbHeader(plainBuf)) { loadGlbBuffer(plainBuf, true); return; }
              wipeArrayBuffer(plainBuf);
            }
          } catch (_) {}
        }

        const glbList = [];
        if (opts.modelUrl) glbList.push(opts.modelUrl);
        if (opts.glbUrl && glbList.indexOf(opts.glbUrl) === -1) glbList.push(opts.glbUrl);
        AUTO_GLB_CANDIDATES.forEach(function (u) { if (glbList.indexOf(u) === -1) glbList.push(u); });

        for (let j = 0; j < glbList.length; j++) {
          if (disposed) return;
          try {
            const res = await fetch(glbList[j], { cache: 'force-cache' });
            if (!res.ok) continue;
            if (String(res.headers.get('content-type') || '').toLowerCase().includes('text/html')) continue;
            const buf = await res.arrayBuffer();
            if (isGlbHeader(buf)) { loadGlbBuffer(buf, false); return; }
          } catch (_) {}
        }

        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            if (!disposed && typeof opts.onModelLoaded === 'function') opts.onModelLoaded(false);
          });
        });
      })();

      const clock = new THREE.Clock();
      const tmpSun = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpMat = new THREE.Matrix4();
      const tmpInvP = new THREE.Matrix4(), tmpPos = new THREE.Vector3(), tmpSc = new THREE.Vector3();
      const tmpToCam = new THREE.Vector3();

      function onResize() {
        if (disposed) return;
        const s = getSize();
        camera.aspect = s.w / s.h; camera.updateProjectionMatrix(); renderer.setSize(s.w, s.h);
        if (useComposer && composer) {
          composer.setSize(s.w, s.h);
          if (bloomPass) bloomPass.resolution.set(s.w, s.h);
          if (cinemaPass) cinemaPass.uniforms.uResolution.value.set(s.w, s.h);
        }
      }
      window.addEventListener('resize', onResize);
      setCameraPreset(state.camPreset, true);

      function tick() {
        if (disposed) return;
        rafId = requestAnimationFrame(tick);
        if (document.hidden) return;
        const dt = Math.min(0.05, clock.getDelta());
        const t = clock.elapsedTime;

        // Auto FPS Watchdog
        if (!fpsWatch.checked && state.gpuMode === 'auto' && state.effectiveGpuQuality === 'ultra' && t > 4.5) {
          fpsWatch.elapsed += dt; fpsWatch.frames += 1;
          if (fpsWatch.frames >= 90) {
            fpsWatch.checked = true;
            if ((fpsWatch.frames / Math.max(0.1, fpsWatch.elapsed)) < 22) applyEffectiveGpu('high');
          }
        }

        // 1. Update Room, 24-Hour Bangkok Sky/Lighting, BTS Trains & Victory Monument Traffic
        if (envRig && envRig.update) envRig.update(dt, t, state.timeOverrideHour);

        // Update Volumetric Dust Motes color & opacity to match real-time 24h sunlight / lamp warmth
        if (dustMotes && dustMotes.visible) {
          dustMotesUniforms.uTime.value = t;
          const sunPower = THREE.MathUtils.clamp((sunLight.intensity - 0.26) / 1.50, 0, 1);
          dustMotesUniforms.uOpacity.value = 0.24 + sunPower * 0.34;
          dustMotesUniforms.uColor.value.setHex(0xffd699).lerp(new THREE.Color(0xfff5e0), sunPower);
        }

        // 2. Update Nicha Full-Rig 100% + Level 4 Soft-Aperture Lip-Sync
        if (activeRoot) {
          if (activeMixer && activeClip) activeMixer.update(dt);

          if (state.speaking && state.emotionBeats && state.emotionBeats.length > 0 && state.totalDurMs > 200) {
            const spProg = THREE.MathUtils.clamp((performance.now() - state.playStartMs) / state.totalDurMs, 0.0, 1.0);
            let targetBeatIdx = -1;
            for (let bi = 0; bi < state.emotionBeats.length; bi++) {
              if (spProg >= (state.emotionBeats[bi].at || 0)) targetBeatIdx = bi;
            }
            if (targetBeatIdx > state.activeBeatIndex && targetBeatIdx >= 0) {
              state.activeBeatIndex = targetBeatIdx;
              const beat = state.emotionBeats[targetBeatIdx];
              if (beat.emotion && EMOTIONS[beat.emotion]) state.emotion = beat.emotion;
              state.secondaryEmotion = (beat.secondaryEmotion && EMOTIONS[beat.secondaryEmotion]) ? beat.secondaryEmotion : null;
              if (typeof beat.intensity === 'number') state.intensity = THREE.MathUtils.clamp(beat.intensity, 0.25, 1.15);
              state.secondaryIntensity = state.secondaryEmotion ? 0.36 : 0.0;
              if (beat.gazeMode) state.gazeMode = beat.gazeMode;
              if (beat.headGesture && beat.headGesture !== 'none') state.pendingGesture = { type: beat.headGesture, dur: 1.45 };
            }
          }

          if (state.pendingGesture) {
            sim.gestureType = state.pendingGesture.type;
            sim.gestureStartTs = t;
            sim.gestureDur = state.pendingGesture.dur || 1.55;
            state.pendingGesture = null;
          }

          const priEm = EMOTIONS[state.emotion] || EMOTIONS.NEUTRAL;
          const priI = THREE.MathUtils.clamp(state.intensity !== undefined ? state.intensity : 1.0, 0.0, 1.15);
          const secEm = (state.secondaryEmotion && EMOTIONS[state.secondaryEmotion] && state.secondaryEmotion !== state.emotion) ? EMOTIONS[state.secondaryEmotion] : null;
          const secI = secEm ? THREE.MathUtils.clamp(state.secondaryIntensity || 0.35, 0.0, 0.85) : 0.0;
          const thinkW = (state.thinking && !state.speaking) ? 0.58 : 0.0;
          const listenW = ((state.listening || state.motherSpeaking) && !state.speaking && !state.thinking) ? 0.48 : 0.0;

          const blendScalar = function (key, fallbackVal) {
            const pVal = priEm[key] !== undefined ? priEm[key] : fallbackVal;
            const base = fallbackVal + (pVal - fallbackVal) * Math.min(1.0, priI);
            let out = secEm ? (base + ((secEm[key] !== undefined ? secEm[key] : fallbackVal) - fallbackVal) * secI * 0.65) : base;
            if (thinkW > 0 && EMOTIONS.THINKING[key] !== undefined) out += (EMOTIONS.THINKING[key] - fallbackVal) * thinkW * 0.45;
            if (listenW > 0 && EMOTIONS.LISTENING[key] !== undefined) out += (EMOTIONS.LISTENING[key] - fallbackVal) * listenW * 0.45;
            return out;
          };

          const target = {};
          const addMorphSet = function (morphMap, scale) {
            if (!morphMap || scale <= 0.001) return;
            for (const mk in morphMap) target[mk] = Math.min(1.0, (target[mk] || 0) + morphMap[mk] * scale);
          };
          addMorphSet(priEm.morphs, priI);
          if (secEm && secI > 0.01) addMorphSet(secEm.morphs, secI);
          if (thinkW > 0.01) addMorphSet(EMOTIONS.THINKING.morphs, thinkW);
          if (listenW > 0.01) addMorphSet(EMOTIONS.LISTENING.morphs, listenW);

          const griefPower = (state.emotion === 'GRIEF' ? priI : 0) + (state.secondaryEmotion === 'GRIEF' ? secI : 0);
          const sobBurst = (performance.now() < state.sobPulseUntil) ? 1.0 : 0.0;
          let griefSobPitch = 0;
          if (griefPower > 0.25 || sobBurst > 0) {
            const gClamp = Math.min(1.0, Math.max(griefPower, sobBurst * 0.85));
            const quiver = (Math.sin(t * 25.0) * 0.5 + Math.sin(t * 17.3) * 0.5) * 0.062 * gClamp;
            const sobCycle = Math.max(sobBurst * Math.abs(Math.sin(t * 6.0)), Math.pow(Math.max(0, Math.sin(t * 1.95)), 6.0)) * gClamp;
            griefSobPitch = sobCycle * 0.034;
            target.mouthShrugLower = THREE.MathUtils.clamp((target.mouthShrugLower || 0) + Math.max(0, quiver * 1.3) + sobCycle * 0.10, 0, 0.82);
            target.mouthLowerDownLeft = THREE.MathUtils.clamp((target.mouthLowerDownLeft || 0) + Math.abs(quiver) * 0.7, 0, 0.28);
            target.mouthLowerDownRight = THREE.MathUtils.clamp((target.mouthLowerDownRight || 0) + Math.abs(quiver) * 0.65, 0, 0.28);
            target.browInnerUp = THREE.MathUtils.clamp((target.browInnerUp || 0) + Math.sin(t * 5.2) * 0.045 * gClamp + sobCycle * 0.08, 0, 0.98);
            target.eyeSquintLeft = THREE.MathUtils.clamp((target.eyeSquintLeft || 0) + sobCycle * 0.10, 0, 0.62);
            target.eyeSquintRight = THREE.MathUtils.clamp((target.eyeSquintRight || 0) + sobCycle * 0.09, 0, 0.62);
          }

          target['Pupil.close'] = THREE.MathUtils.clamp(blendScalar('pupilClose', 0.20), 0.02, 0.55);
          if (corneaMats.length) {
            const targetOp = 0.032 + THREE.MathUtils.clamp(blendScalar('tearWet', 0.10), 0.02, 1.0) * 0.058;
            corneaMats.forEach(function (m) { m.opacity += (targetOp - m.opacity) * Math.min(1, dt * 4); });
          }

          const blinkDur = blendScalar('blinkDur', 0.175);
          if (t >= sim.nextBlinkTs) {
            const db = t - sim.nextBlinkTs, closePart = blinkDur * 0.36, openPart = blinkDur - closePart;
            if (db < closePart) sim.blink = db / Math.max(0.02, closePart);
            else if (db < blinkDur) sim.blink = 1.0 - (db - closePart) / Math.max(0.03, openPart);
            else {
              sim.blink = 0;
              if (!sim.doubleBlink && Math.random() < (griefPower > 0.35 ? 0.34 : 0.20)) {
                sim.doubleBlink = true; sim.nextBlinkTs = t + 0.17;
              } else {
                sim.doubleBlink = false;
                sim.nextBlinkTs = t + (griefPower > 0.35 ? 1.8 : 2.5) + Math.random() * 2.8;
              }
            }
          }
          if (sim.blink > 0.001) {
            target.eyeBlinkLeft = Math.max(target.eyeBlinkLeft || 0, sim.blink);
            target.eyeBlinkRight = Math.max(target.eyeBlinkRight || 0, sim.blink);
          }

          if (tiaRig.head) tiaRig.head.getWorldPosition(tiaRig.headWorldPos);
          if (sim.lastCamPos.distanceToSquared(camera.position) > 0.0004) {
            sim.lastCamPos.copy(camera.position); sim.camMovedUntil = t + 2.4;
          }
          const camIsMoving = t < sim.camMovedUntil;

          const resolvedGaze = (state.gazeMode && state.gazeMode !== 'auto')
            ? state.gazeMode
            : (state.thinking && !state.speaking ? 'avert_side' : (state.listening && !state.speaking ? 'listening' : (priEm.defaultGaze || 'eye_contact')));

          const sacInterval = resolvedGaze === 'stare_intense' ? 2.8 : (state.emotion === 'SHOCK' ? 0.9 : 1.5);
          const sacScale = resolvedGaze === 'stare_intense' ? 0.04 : (resolvedGaze === 'listening' ? 0.07 : 0.14);
          if (t >= sim.nextSaccadeTs) {
            sim.saccadeX = (Math.random() - 0.5) * sacScale;
            sim.saccadeY = (Math.random() - 0.5) * (sacScale * 0.65);
            sim.nextSaccadeTs = t + sacInterval + Math.random() * 1.8;
          }

          let gazeOffsetYaw = 0, gazeOffsetPitch = 0, eyeOnlyOffsetYaw = 0, eyeOnlyOffsetPitch = 0;
          if (!state.motherSpeaking && (resolvedGaze === 'avert_down' || resolvedGaze === 'avert_side')) {
            if (!sim.avertActive && t >= sim.nextAvertTs) {
              sim.avertActive = true;
              sim.avertEndTs = t + (resolvedGaze === 'avert_down' ? (1.8 + Math.random() * 1.6) : (0.9 + Math.random() * 1.0));
              if (resolvedGaze === 'avert_down') {
                sim.avertDirX = (Math.random() < 0.65 ? -1 : 1) * (0.16 + Math.random() * 0.12);
                sim.avertDirY = 0.22 + Math.random() * 0.12;
              } else {
                sim.avertDirX = (Math.random() < 0.5 ? 1 : -1) * (0.24 + Math.random() * 0.14);
                sim.avertDirY = -0.10 + (Math.random() - 0.5) * 0.12;
              }
            } else if (sim.avertActive && t >= sim.avertEndTs) {
              sim.avertActive = false;
              sim.nextAvertTs = t + (resolvedGaze === 'avert_down' ? (1.6 + Math.random() * 2.2) : (2.2 + Math.random() * 2.6));
            }
            if (sim.avertActive || (state.thinking && !state.speaking)) {
              const avMul = (state.thinking && !state.speaking ? 0.95 : 1.0) * (camIsMoving ? 0.12 : 1.0);
              gazeOffsetYaw = sim.avertDirX * 0.42 * avMul;
              gazeOffsetPitch = sim.avertDirY * 0.55 * avMul;
              eyeOnlyOffsetYaw = sim.avertDirX * 0.85 * avMul;
              eyeOnlyOffsetPitch = sim.avertDirY * 0.80 * avMul;
            }
          } else {
            sim.avertActive = false;
          }

          let headGoalYaw = 0, headGoalPitch = 0, eyeYawTarget = 0, eyePitchTarget = 0;
          const HEAD_MAX_YAW = 0.76, HEAD_MAX_PITCH_UP = -0.32, HEAD_MAX_PITCH_DN = 0.36;

          if (state.motherSpeaking) {
            tmpToCam.copy(phoneWorldPos).sub(tiaRig.headWorldPos);
            const phYaw = Math.atan2(tmpToCam.x, Math.max(0.15, tmpToCam.z));
            const phPitch = -Math.atan2(tmpToCam.y, Math.hypot(tmpToCam.x, tmpToCam.z));
            headGoalYaw = THREE.MathUtils.clamp(phYaw * 0.68, -0.45, 0.45);
            headGoalPitch = THREE.MathUtils.clamp(phPitch * 0.62, -0.20, 0.38);
            eyeYawTarget = THREE.MathUtils.clamp(phYaw - sim.headYaw, -0.60, 0.60);
            eyePitchTarget = THREE.MathUtils.clamp(phPitch - sim.headPitch, -0.45, 0.50);
          } else if (sim.lookPropTarget && t < sim.lookPropEndTs) {
            tmpToCam.copy(sim.lookPropTarget).sub(tiaRig.headWorldPos);
            const propYaw = Math.atan2(tmpToCam.x, Math.max(0.15, tmpToCam.z));
            const propPitch = -Math.atan2(tmpToCam.y, Math.hypot(tmpToCam.x, tmpToCam.z));
            headGoalYaw = THREE.MathUtils.clamp(propYaw * 0.72, -0.52, 0.52);
            headGoalPitch = THREE.MathUtils.clamp(propPitch * 0.72, -0.26, 0.42);
            eyeYawTarget = THREE.MathUtils.clamp(propYaw - sim.headYaw, -0.60, 0.60);
            eyePitchTarget = THREE.MathUtils.clamp(propPitch - sim.headPitch, -0.45, 0.50);
          } else if (state.eyeContact) {
            tmpToCam.copy(camera.position).sub(tiaRig.headWorldPos);
            let rawYaw = Math.atan2(tmpToCam.x, tmpToCam.z);
            const rawPitch = -Math.atan2(tmpToCam.y, Math.max(0.15, Math.hypot(tmpToCam.x, tmpToCam.z)));
            if (Math.abs(rawYaw) < 2.35) {
              if (Math.abs(rawYaw) > 0.12) sim.gazeHoldSign = rawYaw > 0 ? 1 : -1;
            } else if (sim.gazeHoldSign !== 0) {
              rawYaw = sim.gazeHoldSign * Math.abs(rawYaw);
            }
            headGoalYaw = THREE.MathUtils.clamp(rawYaw * 0.86 + gazeOffsetYaw, -HEAD_MAX_YAW, HEAD_MAX_YAW);
            headGoalPitch = THREE.MathUtils.clamp(rawPitch * 0.72 + gazeOffsetPitch, HEAD_MAX_PITCH_UP, HEAD_MAX_PITCH_DN);
            eyeYawTarget = THREE.MathUtils.clamp((rawYaw - sim.headYaw) + eyeOnlyOffsetYaw, -0.82, 0.82);
            eyePitchTarget = THREE.MathUtils.clamp((rawPitch - sim.headPitch) + eyeOnlyOffsetPitch, -0.58, 0.58);
          }

          const eyeX = THREE.MathUtils.clamp(eyeYawTarget * 1.05 + sim.saccadeX, -0.85, 0.85);
          const eyeY = THREE.MathUtils.clamp(-eyePitchTarget * 1.05 + sim.saccadeY, -0.62, 0.58);
          if (eyeX > 0.02) { target.eyeLookOutLeft = Math.min(0.85, eyeX * 0.92); target.eyeLookInRight = Math.min(0.85, eyeX * 0.92); }
          else if (eyeX < -0.02) { target.eyeLookInLeft = Math.min(0.85, -eyeX * 0.92); target.eyeLookOutRight = Math.min(0.85, -eyeX * 0.92); }
          if (eyeY > 0.02) { target.eyeLookUpLeft = Math.min(0.75, eyeY * 0.80); target.eyeLookUpRight = Math.min(0.75, eyeY * 0.80); }
          else if (eyeY < -0.02) { target.eyeLookDownLeft = Math.min(0.75, -eyeY * 0.82); target.eyeLookDownRight = Math.min(0.75, -eyeY * 0.82); }

          // 3. Level 4 Lip-Sync (4-Band FFT + Thai 15-Viseme + Bilabial Closure Lock + Soft Aperture Limiter)
          const nichaSpeakingNow = Boolean(state.speaking && !state.motherSpeaking && state.activeSpeaker !== 'mother');
          let speakEnergy = 0;
          let liveRms = -1;
          const bandsFresh = (performance.now() - state.audioBands.ts) < 240;

          if (nichaSpeakingNow) {
            if (bandsFresh) liveRms = state.audioBands.rms;
            else if (state.directVoiceLevel >= 0) liveRms = state.directVoiceLevel;
            else if (typeof state.voiceLevelProvider === 'function') {
              try { const lvl = state.voiceLevelProvider(); if (typeof lvl === 'number' && lvl >= 0) liveRms = lvl; } catch (_) {}
            }
          }

          if (nichaSpeakingNow && liveRms >= 0) {
            const rmsAlpha = liveRms > sim.smoothRms ? (1 - Math.exp(-dt * 24.0)) : (1 - Math.exp(-dt * 15.0));
            sim.smoothRms += (liveRms - sim.smoothRms) * rmsAlpha;
          } else {
            sim.smoothRms *= Math.exp(-dt * 18.0);
          }

          const bAlpha = 1 - Math.exp(-dt * 20.0);
          const bScale = (nichaSpeakingNow && bandsFresh) ? 1.0 : 0.0;
          sim.smoothBands.low += ((state.audioBands.low * bScale) - sim.smoothBands.low) * bAlpha;
          sim.smoothBands.mid += ((state.audioBands.mid * bScale) - sim.smoothBands.mid) * bAlpha;
          sim.smoothBands.high += ((state.audioBands.high * bScale) - sim.smoothBands.high) * bAlpha;
          sim.smoothBands.sibilant += ((state.audioBands.sibilant * bScale) - sim.smoothBands.sibilant) * bAlpha;

          if (nichaSpeakingNow) {
            const el = performance.now() - state.playStartMs;
            const useHybridRms = liveRms >= 0;
            const rmsGate = useHybridRms ? THREE.MathUtils.clamp((sim.smoothRms - 0.020) / 0.30, 0.0, 1.0) : 1.0;
            let bilabialLock = false;

            if (state.timeline.length > 0 && el < state.totalDurMs) {
              const cur = state.timeline.find(function (tk) { return el >= tk.start && el < tk.end; });
              if (cur && cur.viseme !== 'vrc.v_sil') {
                const p = (el - cur.start) / Math.max(1, cur.dur);
                const env = Math.sin(Math.min(1, p) * Math.PI);
                const shapedEnv = 0.25 + 0.75 * Math.pow(Math.max(0, env), 0.75);
                const w = cur.weight * shapedEnv * (useHybridRms ? rmsGate : 0.78) * 0.52;

                if (cur.bilabial || cur.viseme === 'vrc.v_pp') {
                  bilabialLock = true;
                  target['vrc.v_pp'] = Math.max(target['vrc.v_pp'] || 0, Math.min(0.72, w * 1.45));
                  target.mouthClose = Math.max(target.mouthClose || 0, Math.min(0.62, w * 1.10));
                  target.mouthPressLeft = Math.max(target.mouthPressLeft || 0, w * 0.42);
                  target.mouthPressRight = Math.max(target.mouthPressRight || 0, w * 0.42);
                  target.jawOpen = 0;
                  speakEnergy = w * 0.55;
                } else if (w > 0.02) {
                  const visCap = (cur.viseme === 'vrc.v_aa' || cur.viseme === 'vrc.v_oh') ? 0.38 : 0.46;
                  target[cur.viseme] = Math.max(target[cur.viseme] || 0, Math.min(visCap, w));
                  const meta = VISEME_MAP[cur.viseme];
                  if (meta && meta.arkit) {
                    Object.entries(meta.arkit).forEach(function (kv) {
                      if (kv[0] === 'tongueOut') return;
                      const cap = kv[0] === 'jawOpen' ? 0.13 : 0.32;
                      target[kv[0]] = Math.max(target[kv[0]] || 0, Math.min(cap, kv[1] * w * 0.85));
                    });
                  }
                  speakEnergy = w;
                }
              } else if (useHybridRms && rmsGate > 0.14) {
                target['vrc.v_aa'] = Math.max(target['vrc.v_aa'] || 0, rmsGate * 0.24);
                target.jawOpen = Math.max(target.jawOpen || 0, rmsGate * 0.09);
                speakEnergy = rmsGate * 0.40;
              }
            } else if (!useHybridRms || rmsGate > 0.10) {
              const amp = useHybridRms ? rmsGate : 0.52;
              const openAmt = amp * (0.34 + 0.18 * Math.max(0, Math.sin(t * 9.5)));
              if (Math.sin(t * 6.8) >= 0) target['vrc.v_aa'] = Math.max(target['vrc.v_aa'] || 0, openAmt * 0.52);
              else target['vrc.v_oh'] = Math.max(target['vrc.v_oh'] || 0, openAmt * 0.46);
              target.jawOpen = Math.max(target.jawOpen || 0, Math.min(0.13, openAmt * 0.22));
              speakEnergy = openAmt * 0.65;
            }

            // Soft 4-Band Formant Coloration (Disabled during bilabial lock)
            if (!bilabialLock && bandsFresh && rmsGate > 0.08) {
              target.mouthPucker = Math.max(target.mouthPucker || 0, Math.min(0.32, sim.smoothBands.low * 0.36 * rmsGate));
              target.mouthFunnel = Math.max(target.mouthFunnel || 0, Math.min(0.28, sim.smoothBands.low * 0.28 * rmsGate));
              target.mouthStretchLeft = Math.max(target.mouthStretchLeft || 0, Math.min(0.22, sim.smoothBands.high * 0.28 * rmsGate));
              target.mouthStretchRight = Math.max(target.mouthStretchRight || 0, Math.min(0.22, sim.smoothBands.high * 0.28 * rmsGate));
              if (sim.smoothBands.sibilant > 0.28) {
                target['vrc.v_ss'] = Math.max(target['vrc.v_ss'] || 0, Math.min(0.34, sim.smoothBands.sibilant * 0.40));
              }
            }

            // Co-articulation guard: attenuate conflicting emotion lip pulls while speaking
            if (speakEnergy > 0.03) {
              const duck = 1.0 - Math.min(0.78, speakEnergy * 1.10);
              ['mouthFrownLeft', 'mouthFrownRight', 'mouthShrugLower', 'mouthShrugUpper',
               'mouthLowerDownLeft', 'mouthLowerDownRight', 'mouthPressLeft', 'mouthPressRight',
               'mouthRollLower'].forEach(function (ck) {
                if (!bilabialLock && target[ck] !== undefined) target[ck] *= duck;
              });
            }

            // Combined Mouth Aperture Limiter (Prevents scary wide-open mouth on loud Thai vowels!)
            const openVisSum = (target['vrc.v_aa'] || 0) + (target['vrc.v_oh'] || 0) * 0.85 + (target['vrc.v_ee'] || 0) * 0.5;
            const jawNow = target.jawOpen || 0;
            const totalAperture = openVisSum + jawNow * 1.4;
            if (totalAperture > 0.42) {
              const scaleBack = 0.42 / totalAperture;
              if (target['vrc.v_aa']) target['vrc.v_aa'] *= scaleBack;
              if (target['vrc.v_oh']) target['vrc.v_oh'] *= scaleBack;
              if (target['vrc.v_ee']) target['vrc.v_ee'] *= scaleBack;
              if (target.jawOpen) target.jawOpen *= scaleBack;
            }
            if (target.jawOpen !== undefined) target.jawOpen = Math.min(0.15, target.jawOpen);
          } else if (state.motherSpeaking) {
            // Keep Nicha's mouth softly closed while Mom talks on speakerphone
            target.jawOpen = 0;
            target.mouthClose = Math.max(target.mouthClose || 0, 0.22);
          }

          const mlr = 1 - Math.exp(-dt * 16.0);
          const keys = new Set(Object.keys(sim.weights).concat(Object.keys(target)));
          keys.forEach(function (k) {
            const n = (sim.weights[k] || 0) + ((target[k] || 0) - (sim.weights[k] || 0)) * mlr;
            if (Math.abs(n) < 1e-4 && !target[k]) delete sim.weights[k]; else sim.weights[k] = n;
          });
          for (let i = 0; i < morphMeshes.length; i++) {
            const mesh = morphMeshes[i], dict = mesh.morphTargetDictionary, inf = mesh.morphTargetInfluences;
            const baseInf = mesh.userData.__baseMorphs;
            for (const name in dict) {
              const idx = dict[name], animVal = sim.weights[name];
              inf[idx] = animVal !== undefined ? animVal : ((baseInf && baseInf[idx] !== undefined) ? baseInf[idx] : 0);
            }
          }

          // 4. Full-Rig Upper-Body Breathing, Sob Heave, Proxemics Lean & Neck/Head/Ponytail
          const loadMul = 1.0 + THREE.MathUtils.clamp(state.cognitiveLoad, 0, 1) * 0.65;
          const breathRate = blendScalar('breathRate', 1.0) * loadMul;
          sim.breathPhase += dt * breathRate * 1.45;
          const breathWave = Math.sin(sim.breathPhase);
          const sobHeave = sobBurst > 0 ? Math.abs(Math.sin(t * 7.2)) * 0.045 : 0;

          // Proxemics: lean slightly forward when Trust is high, pull slightly back when Trust is low
          const goalLean = THREE.MathUtils.clamp((state.trust - 45) / 55, -1, 1) * 0.055;
          sim.bodyLean += (goalLean - sim.bodyLean) * (1 - Math.exp(-dt * 2.4));

          if (tiaRig.spine && tiaRig.spineRestQ && tiaRig.spineAxes) {
            tiaRig.spine.quaternion.copy(tiaRig.spineRestQ);
            tmpQ.setFromAxisAngle(tiaRig.spineAxes.right, sim.bodyLean + breathWave * 0.012);
            tiaRig.spine.quaternion.premultiply(tmpQ);
          }
          if (tiaRig.chest && tiaRig.chestRestQ && tiaRig.chestAxes) {
            tiaRig.chest.quaternion.copy(tiaRig.chestRestQ);
            tmpQ.setFromAxisAngle(tiaRig.chestAxes.right, breathWave * 0.022 - sobHeave);
            tiaRig.chest.quaternion.premultiply(tmpQ);
          }
          if (tiaRig.leftShoulder && tiaRig.leftShoulderRestQ && tiaRig.leftShoulderAxes) {
            tiaRig.leftShoulder.quaternion.copy(tiaRig.leftShoulderRestQ);
            tmpQ.setFromAxisAngle(tiaRig.leftShoulderAxes.fwd, -(breathWave * 0.014 + sobHeave * 1.2));
            tiaRig.leftShoulder.quaternion.premultiply(tmpQ);
          }
          if (tiaRig.rightShoulder && tiaRig.rightShoulderRestQ && tiaRig.rightShoulderAxes) {
            tiaRig.rightShoulder.quaternion.copy(tiaRig.rightShoulderRestQ);
            tmpQ.setFromAxisAngle(tiaRig.rightShoulderAxes.fwd, (breathWave * 0.014 + sobHeave * 1.2));
            tiaRig.rightShoulder.quaternion.premultiply(tmpQ);
          }

          if (tiaRig.head && tiaRig.headRestQ && tiaRig.headAxes) {
            let gestP = 0, gestY = 0, gestR = 0;
            if (sim.gestureType) {
              const gEl = t - sim.gestureStartTs;
              if (gEl >= sim.gestureDur) sim.gestureType = null;
              else {
                const gp = gEl / Math.max(0.1, sim.gestureDur), fade = Math.sin(gp * Math.PI);
                if (sim.gestureType === 'nod') gestP = Math.sin(gp * Math.PI * 4) * 0.11 * fade;
                else if (sim.gestureType === 'nod_slow') gestP = Math.sin(gp * Math.PI * 2) * 0.085 * fade;
                else if (sim.gestureType === 'shake') gestY = Math.sin(gp * Math.PI * 4) * 0.14 * fade;
                else if (sim.gestureType === 'shake_slow') gestY = Math.sin(gp * Math.PI * 2) * 0.095 * fade;
                else if (sim.gestureType === 'tilt') gestR = Math.sin(gp * Math.PI) * 0.12 * fade;
                else if (sim.gestureType === 'sigh_drop') gestP = Math.sin(gp * Math.PI) * 0.13 * fade;
              }
            }

            const listenNod = ((state.listening || state.motherSpeaking) && !nichaSpeakingNow && !state.thinking) ? Math.sin(t * 2.15) * 0.026 : 0;
            const nodP = speakEnergy > 0.04 ? Math.sin(t * 4.4) * 0.028 * speakEnergy : Math.sin(t * 1.15 * breathRate) * 0.012;
            const nodY = speakEnergy > 0.04 ? Math.cos(t * 2.4) * 0.022 * speakEnergy : Math.sin(t * 0.52) * 0.014;

            const gP = THREE.MathUtils.clamp(blendScalar('headPitch', 0) + headGoalPitch + nodP + gestP + listenNod + griefSobPitch, HEAD_MAX_PITCH_UP, HEAD_MAX_PITCH_DN);
            const gY = THREE.MathUtils.clamp(blendScalar('headYaw', 0) + headGoalYaw + nodY + gestY, -HEAD_MAX_YAW, HEAD_MAX_YAW);
            const gR = THREE.MathUtils.clamp(blendScalar('headRoll', 0) + Math.sin(t * 0.44) * 0.018 + gestR, -0.22, 0.22);

            const hlr = 1 - Math.exp(-dt * (camIsMoving ? 7.5 : 5.2));
            sim.headPitch += (gP - sim.headPitch) * hlr;
            sim.headYaw += (gY - sim.headYaw) * hlr;
            sim.headRoll += (gR - sim.headRoll) * hlr;

            // Natural Neck Sharing (32% neck / 68% head)
            let headShare = 1.0;
            if (tiaRig.neck && tiaRig.neckRestQ && tiaRig.neckAxes) {
              headShare = 0.68;
              tiaRig.neck.quaternion.copy(tiaRig.neckRestQ);
              tmpQ.setFromAxisAngle(tiaRig.neckAxes.right, sim.headPitch * 0.32); tiaRig.neck.quaternion.premultiply(tmpQ);
              tmpQ.setFromAxisAngle(tiaRig.neckAxes.up, sim.headYaw * 0.32); tiaRig.neck.quaternion.premultiply(tmpQ);
              tmpQ.setFromAxisAngle(tiaRig.neckAxes.fwd, sim.headRoll * 0.25); tiaRig.neck.quaternion.premultiply(tmpQ);
            }

            tiaRig.head.quaternion.copy(tiaRig.headRestQ);
            tmpQ.setFromAxisAngle(tiaRig.headAxes.right, sim.headPitch * headShare); tiaRig.head.quaternion.premultiply(tmpQ);
            tmpQ.setFromAxisAngle(tiaRig.headAxes.up, sim.headYaw * headShare); tiaRig.head.quaternion.premultiply(tmpQ);
            tmpQ.setFromAxisAngle(tiaRig.headAxes.fwd, sim.headRoll * (headShare + 0.07)); tiaRig.head.quaternion.premultiply(tmpQ);
            tiaRig.head.updateMatrixWorld(true);

            if (tiaRig.ponyRoot && tiaRig.ponyRelMat && tiaRig.ponyRoot.parent) {
              tiaRig.ponyRoot.parent.updateMatrixWorld(true);
              tmpMat.multiplyMatrices(tiaRig.head.matrixWorld, tiaRig.ponyRelMat);
              tmpInvP.copy(tiaRig.ponyRoot.parent.matrixWorld).invert();
              tmpMat.premultiply(tmpInvP).decompose(tmpPos, tmpQ, tmpSc);
              tiaRig.ponyRoot.position.copy(tmpPos);
              tiaRig.ponyRoot.quaternion.copy(tmpQ);
            }

            const yawVel = (sim.headYaw - sim.prevYaw) / Math.max(0.005, dt);
            const pitchVel = (sim.headPitch - sim.prevPitch) / Math.max(0.005, dt);
            sim.prevYaw = sim.headYaw; sim.prevPitch = sim.headPitch;

            if (tiaRig.ponyChain.length) {
              const pl = 1 - Math.exp(-dt * 4.5);
              sim.hairVelZ += (THREE.MathUtils.clamp(-yawVel * 0.055 + Math.sin(t * 1.1) * 0.020, -0.22, 0.22) - sim.hairVelZ) * pl;
              sim.hairVelX += (THREE.MathUtils.clamp(-pitchVel * 0.045 + Math.cos(t * 0.9) * 0.016, -0.18, 0.18) - sim.hairVelX) * pl;
              for (let i = 0; i < tiaRig.ponyChain.length; i++) {
                const p = tiaRig.ponyChain[i], w = 0.55 + (i % 6) * 0.14;
                p.bone.quaternion.copy(p.restQ);
                tmpQ.setFromAxisAngle(p.fwd, sim.hairVelZ * w); p.bone.quaternion.premultiply(tmpQ);
                tmpQ.setFromAxisAngle(p.right, sim.hairVelX * w); p.bone.quaternion.premultiply(tmpQ);
              }
            }
          }

          if (tiaRig.fingerChains.length) {
            const ftGoal = blendScalar('fingerTension', 0.0) + (state.speaking ? speakEnergy * 0.04 : 0) + (sobBurst > 0 ? 0.08 : 0);
            sim.fingerCur += (ftGoal - sim.fingerCur) * (1 - Math.exp(-dt * 5.0));
            for (let i = 0; i < tiaRig.fingerChains.length; i++) {
              const fc = tiaRig.fingerChains[i];
              const segScale = fc.seg === 1 ? 0.55 : (fc.seg === 2 ? 0.85 : 1.0);
              const kindScale = fc.isThumb ? 0.45 : (fc.isPinky ? 1.15 : 1.0);
              const microFidget = Math.sin(t * (1.2 + (i % 5) * 0.22) + i) * 0.014;
              fc.bone.quaternion.copy(fc.restQ);
              tmpQ.setFromAxisAngle(fc.curlAxis, (sim.fingerCur * segScale * kindScale) + microFidget);
              fc.bone.quaternion.premultiply(tmpQ);
            }
          }
        }

        // Remove previous frame's millimeter camera breathing before OrbitControls update
        camera.position.sub(prevBreathOffset);
        if (camAnim) {
          const lr = 1 - Math.exp(-dt * 8.0);
          camera.position.lerp(camAnim.goalPos, lr);
          controls.target.lerp(camAnim.goalTgt, lr);
          if (camera.position.distanceTo(camAnim.goalPos) < 0.004) camAnim = null;
        }
        controls.update();

        // Subtle Cinema Camera Breathing (paused cleanly during manual orbit/zoom)
        if (!userDraggingCam && !camAnim) {
          curBreathOffset.set(
            Math.sin(t * 0.42) * 0.0048 + Math.cos(t * 0.27) * 0.0022,
            Math.sin(t * 0.62 + 0.8) * 0.0032,
            Math.cos(t * 0.34) * 0.0024
          );
          camera.position.add(curBreathOffset);
          prevBreathOffset.copy(curBreathOffset);
        } else {
          prevBreathOffset.set(0, 0, 0);
        }

        tmpSun.copy(sunLight.position).normalize().transformDirection(camera.matrixWorldInverse);
        sssUniforms.uSssLightDir.value.copy(tmpSun);

        if (cinemaPass && cinemaPass.uniforms && cinemaPass.uniforms.uTime) {
          cinemaPass.uniforms.uTime.value = t;
        }

        if (useComposer && composer && state.effectiveGpuQuality === 'ultra') {
          try { composer.render(); } catch (_) { useComposer = false; renderer.render(scene, camera); }
        } else {
          renderer.render(scene, camera);
        }
      }

      rafId = requestAnimationFrame(tick);

      apiRef.cleanup = function () {
        window.removeEventListener('resize', onResize);
        renderer.domElement.removeEventListener('contextmenu', onPreventSave, false);
        renderer.domElement.removeEventListener('dragstart', onPreventSave, false);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost, false);
        if (rafId) cancelAnimationFrame(rafId);
        if (activeMixer) activeMixer.stopAllAction();
        try { draco.dispose(); } catch (_) {}
        if (composer && composer.dispose) try { composer.dispose(); } catch (_) {}
        controls.dispose();
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
      };
    }).catch(function (err) {
      console.error('SkillLab 3D Engine failed to load Three.js:', err);
      if (statusEl && statusEl.parentNode) {
        statusEl.style.color = '#fda4af';
        statusEl.textContent = 'ไม่สามารถแสดงฉาก 3 มิติได้ชั่วคราว: ' + (err && err.message ? err.message : String(err));
      }
      if (!disposed && typeof opts.onModelLoaded === 'function') opts.onModelLoaded(false);
    });

    const setAffectiveStateFn = function (cfg) {
      if (!cfg || typeof cfg !== 'object') return;
      if (cfg.emotion && EMOTIONS[cfg.emotion]) state.emotion = cfg.emotion;
      state.secondaryEmotion = (cfg.secondaryEmotion && EMOTIONS[cfg.secondaryEmotion]) ? cfg.secondaryEmotion : null;
      state.intensity = typeof cfg.intensity === 'number' ? Math.max(0.2, Math.min(1.15, cfg.intensity)) : 1.0;
      state.secondaryIntensity = typeof cfg.secondaryIntensity === 'number' ? Math.max(0.0, Math.min(0.85, cfg.secondaryIntensity)) : (state.secondaryEmotion ? 0.38 : 0.0);
      if (cfg.gazeMode) state.gazeMode = cfg.gazeMode;
      if (Array.isArray(cfg.emotionBeats)) { state.emotionBeats = cfg.emotionBeats.slice(); state.activeBeatIndex = -1; }
      if (cfg.headGesture && cfg.headGesture !== 'none') state.pendingGesture = { type: cfg.headGesture, dur: cfg.gestureDur || 1.65 };
    };

    const setVoiceLevelFn = function (lvl) {
      if (typeof lvl === 'number' && Number.isFinite(lvl)) state.directVoiceLevel = Math.max(0, Math.min(1.5, lvl));
    };

    const setAudioBandsFn = function (b) {
      if (!b || typeof b !== 'object') return;
      state.audioBands.rms = Number(b.rms) || 0;
      state.audioBands.low = Number(b.low) || 0;
      state.audioBands.mid = Number(b.mid) || 0;
      state.audioBands.high = Number(b.high) || 0;
      state.audioBands.sibilant = Number(b.sibilant) || 0;
      state.audioBands.ts = performance.now();
      state.directVoiceLevel = state.audioBands.rms;
    };

    const setSpeakingFn = function (active) {
      state.speaking = Boolean(active);
      if (!state.speaking) {
        state.activeBeatIndex = -1;
        state.directVoiceLevel = -1;
        state.audioBands.ts = 0;
      }
    };

    const setGestureFn = function (gestureType, durSec) {
      if (!gestureType || gestureType === 'none') return;
      state.pendingGesture = { type: gestureType, dur: durSec || 1.55 };
    };

    const triggerPropFn = function (propKey) { if (apiRef.lookAtProp) apiRef.lookAtProp(propKey); };

    return {
      setEmotion: function (emoKey) {
        if (EMOTIONS[emoKey]) {
          state.emotion = emoKey; state.secondaryEmotion = null; state.intensity = 1.0; state.secondaryIntensity = 0.0;
          state.gazeMode = 'auto'; state.emotionBeats = []; state.activeBeatIndex = -1;
        }
      },
      setAffect: setAffectiveStateFn,
      setAffectiveState: setAffectiveStateFn,
      setGaze: function (gazeMode) { state.gazeMode = gazeMode || 'auto'; },
      setGazeMode: function (gazeMode) { state.gazeMode = gazeMode || 'auto'; },
      setEmotionBeats: function (beats) { state.emotionBeats = Array.isArray(beats) ? beats.slice() : []; state.activeBeatIndex = -1; },
      triggerHeadGesture: setGestureFn,
      setHeadGesture: setGestureFn,
      setThinking: function (active) { state.thinking = Boolean(active); },
      setListening: function (active) { state.listening = Boolean(active); },
      setVoiceLevelProvider: function (fn) { state.voiceLevelProvider = typeof fn === 'function' ? fn : null; },
      setVoiceLevel: setVoiceLevelFn,
      setLipSync: setVoiceLevelFn,
      setLipSyncLevel: setVoiceLevelFn,
      updateVoiceEnergy: setVoiceLevelFn,
      setAudioEnergy: setVoiceLevelFn,
      setAudioBands: setAudioBandsFn,
      setViseme: function (visObj) { if (visObj && typeof visObj.rms === 'number') state.directVoiceLevel = visObj.rms; },
      setSpeaking: setSpeakingFn,
      setTalking: setSpeakingFn,
      setActiveSpeaker: function (spk) { state.activeSpeaker = spk || null; },
      setMotherSpeaking: function (active) { state.motherSpeaking = Boolean(active); },
      setTrust: function (val) { if (typeof val === 'number' && Number.isFinite(val)) state.trust = Math.max(0, Math.min(100, val)); },
      setCognitiveLoad: function (val) { if (typeof val === 'number' && Number.isFinite(val)) state.cognitiveLoad = Math.max(0, Math.min(1, val)); },
      triggerSob: function (durSec) { state.sobPulseUntil = performance.now() + Math.max(400, (Number(durSec) || 1.4) * 1000); },
      triggerSpeech: function (text, durationMs, beats) {
        const toks = parseTextToVisemes(text);
        let rawTotal = 0;
        for (let i = 0; i < toks.length; i++) rawTotal += toks[i].dur;
        const scale = (typeof durationMs === 'number' && durationMs > 300 && rawTotal > 0) ? (durationMs / rawTotal) : 1.0;
        let cur = 0;
        state.timeline = toks.map(function (tk) {
          const d = Math.max(25, tk.dur * scale);
          const s = cur; cur += d;
          return { viseme: tk.viseme, weight: tk.weight, dur: d, start: s, end: cur, bilabial: tk.bilabial };
        });
        state.totalDurMs = cur;
        state.playStartMs = performance.now();
        if (Array.isArray(beats)) state.emotionBeats = beats.slice();
        state.activeBeatIndex = -1;
        state.speaking = true;
      },
      setCameraPreset: function (preset) { state.camPreset = preset || 'sit'; if (apiRef.setCameraPreset) apiRef.setCameraPreset(state.camPreset, false); },
      setGpuQuality: function (mode) { state.gpuMode = normalizeGpuMode(mode); if (apiRef.setGpuQuality) apiRef.setGpuQuality(state.gpuMode); },
      setTheme: function (isDark) { state.isDark = Boolean(isDark); if (apiRef.setTheme) apiRef.setTheme(state.isDark); },
      setTimeOfDay: function (hourOrNull) { state.timeOverrideHour = (typeof hourOrNull === 'number' && Number.isFinite(hourOrNull)) ? hourOrNull : null; if (apiRef.setTimeOfDay) apiRef.setTimeOfDay(state.timeOverrideHour); },
      getGpuProfile: function () { return state.gpuProfile || cachedGpuProfile; },
      getRigCapabilities: function () { return apiRef.getRigCapabilities ? apiRef.getRigCapabilities() : {}; },
      lookAtProp: triggerPropFn,
      triggerProp: triggerPropFn,
      loadGlbFile: function (file) {
        if (!file || typeof file.arrayBuffer !== 'function') return;
        file.arrayBuffer().then(async function (buf) {
          if (!apiRef.loadGlbBuffer) return;
          if (isRj3dHeader(buf)) {
            const plain = await decryptRj3dBuffer(buf, opts.secureLoader);
            apiRef.loadGlbBuffer(plain, true);
          } else {
            apiRef.loadGlbBuffer(buf, false);
          }
        }).catch(function () {});
      },
      destroy: function () { disposed = true; if (apiRef.cleanup) apiRef.cleanup(); }
    };
  }

  global.RJCLOUD_SKILLLAB_FX = {
    version: ENGINE_VERSION,
    copyrightTH: COPYRIGHT_NOTICE_TH,
    copyrightEN: COPYRIGHT_NOTICE_EN,
    mode: 'rajavithi-ae-victory-monument-cinematic-archviz-level4-24h-modular',
    detectDeviceGpuProfile: detectDeviceGpuProfile,
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
