/**
 * ============================================================================
 * ORGAN CLOUD 2.0 — AI SKILL LAB 3D GPU ULTRA ENGINE (v2027.93)
 * ----------------------------------------------------------------------------
 * 1. Auto WebGPU / GPU Ultra Detector + Adaptive Exterior Detail LOD:
 *    เปิดรายละเอียดฉากภายนอกระดับ Ultra บนอุปกรณ์ที่รองรับ และลดภาระอัตโนมัติบนเครื่องสเปกต่ำ
 * 2. Ultimate Clinical Affective Engine:
 *    - Dual-Emotion Blending + Continuous Intensity [0, 1] + Natural Asymmetry
 *    - Intra-Sentence Emotion Beats Timeline (เปลี่ยนสีหน้า-สายตา-ท่าทางกลางประโยค)
 *    - Balanced Eyelid/Brow Morphs & Shadow-Free Lash/Brow Cards (แก้ขอบตา/ใต้คิ้วดำ)
 *    - Ring-Aligned Right & Left Pinky Extension/Splay Auto-Fit (กางนิ้วก้อยขวาออกพ้นกางเกง)
 *    - Camera-Following Head & Eye Contact (±43° ค้างมุมไม่บิดคอ) + Ponytail Physics
 *    - Hybrid Phoneme + Real-Time Audio RMS Lip-Sync (ซิงก์คลื่นเสียง 24kHz เป๊ะ)
 * 3. ICU Family Consultation Room (อาคารอุบัติเหตุฉุกเฉิน รพ.ราชวิถี)
 *    มองผ่านกระจกเห็นอนุสาวรีย์ชัยสมรภูมิ, สกายวอล์กวงเวียน, ป้ายรถเมล์หน้ารพ.,
 *    รถเมล์น้ำเงิน/แท็กซี่รอบวงเวียน, ทางยกระดับโค้ง BTS 2 ขบวน และตึกใบหยก 2 ระยะไกล
 * ============================================================================
 */
(function (global) {
  'use strict';

  const AUTO_GLB_CANDIDATES = [
    './Tia_Nicha_CasualSit_BlackHair_20MB.glb',
    './assets/Tia_Nicha_CasualSit_BlackHair_20MB.glb',
    './models/Tia_Nicha_CasualSit_BlackHair_20MB.glb'
  ];

  const VRC_VISEMES = [
    { id: 'vrc.v_sil', arkit: {} },
    { id: 'vrc.v_pp',  arkit: { mouthClose: 0.42, mouthPressLeft: 0.30, mouthPressRight: 0.30 } },
    { id: 'vrc.v_ff',  arkit: { mouthRollLower: 0.25, mouthUpperUpLeft: 0.14, mouthUpperUpRight: 0.14 } },
    { id: 'vrc.v_th',  arkit: { jawOpen: 0.12, tongueOut: 0.14 } },
    { id: 'vrc.v_dd',  arkit: { jawOpen: 0.15 } },
    { id: 'vrc.v_kk',  arkit: { jawOpen: 0.18 } },
    { id: 'vrc.v_ch',  arkit: { mouthFunnel: 0.26, jawOpen: 0.12 } },
    { id: 'vrc.v_ss',  arkit: { mouthStretchLeft: 0.20, mouthStretchRight: 0.20, jawOpen: 0.08 } },
    { id: 'vrc.v_nn',  arkit: { jawOpen: 0.12 } },
    { id: 'vrc.v_rr',  arkit: { mouthFunnel: 0.22, jawOpen: 0.14 } },
    { id: 'vrc.v_aa',  arkit: { jawOpen: 0.40 } },
    { id: 'vrc.v_ee',  arkit: { mouthStretchLeft: 0.26, mouthStretchRight: 0.26, jawOpen: 0.14 } },
    { id: 'vrc.v_ih',  arkit: { jawOpen: 0.14, mouthStretchLeft: 0.12, mouthStretchRight: 0.12 } },
    { id: 'vrc.v_oh',  arkit: { mouthFunnel: 0.46, jawOpen: 0.28 } },
    { id: 'vrc.v_ou',  arkit: { mouthPucker: 0.62, mouthFunnel: 0.24, jawOpen: 0.12 } }
  ];
  const VISEME_MAP = {};
  for (let vi = 0; vi < VRC_VISEMES.length; vi++) VISEME_MAP[VRC_VISEMES[vi].id] = VRC_VISEMES[vi];

  // ตารางอารมณ์คลินิกขั้นสูง 9 สถานะ (ปรับสมดุลคิ้ว/เปลือกตาไม่ให้ดึงซ้อนจนคล้ำ + คง 52 ARKit ครบ)
  const EMOTIONS = {
    NEUTRAL:   { headPitch: 0.00,  headYaw: 0.00,  headRoll: 0.00,  pupilClose: 0.20, tearWet: 0.04, fingerTension: 0.00, breathRate: 1.00, blinkDur: 0.175, defaultGaze: 'eye_contact', morphs: {} },
    SHOCK:     { headPitch: -0.01, headYaw: 0.02,  headRoll: 0.015, pupilClose: 0.08, tearWet: 0.48, fingerTension: 0.10, breathRate: 1.45, blinkDur: 0.160, defaultGaze: 'eye_contact', morphs: { 'Eye.shock': 0.22, eyeWideLeft: 0.20, eyeWideRight: 0.18, browInnerUp: 0.44, 'Brow.sad.up': 0.20, jawOpen: 0.06, mouthFrownLeft: 0.28, mouthFrownRight: 0.24, mouthStretchLeft: 0.08, mouthStretchRight: 0.06 } },
    CONFUSED:  { headPitch: 0.02,  headYaw: 0.05,  headRoll: 0.045, pupilClose: 0.18, tearWet: 0.24, fingerTension: 0.06, breathRate: 1.15, blinkDur: 0.175, defaultGaze: 'avert_side',  morphs: { browInnerUp: 0.36, browDownLeft: 0.24, browDownRight: 0.10, browOuterUpRight: 0.30, eyeSquintLeft: 0.12, eyeSquintRight: 0.08, mouthFrownLeft: 0.22, mouthFrownRight: 0.14, mouthLeft: 0.08, mouthPressLeft: 0.14, mouthPressRight: 0.10 } },
    GRIEF:     { headPitch: 0.10,  headYaw: -0.04, headRoll: -0.04, pupilClose: 0.10, tearWet: 0.94, fingerTension: 0.14, breathRate: 0.82, blinkDur: 0.260, defaultGaze: 'avert_down',  morphs: { 'Brow.sad.up': 0.36, browInnerUp: 0.48, browDownLeft: 0.08, browDownRight: 0.10, eyeSquintLeft: 0.22, eyeSquintRight: 0.20, eyeBlinkLeft: 0.08, eyeBlinkRight: 0.08, mouthFrownLeft: 0.54, mouthFrownRight: 0.48, mouthShrugLower: 0.32, mouthLowerDownLeft: 0.10, mouthLowerDownRight: 0.08, cheekSquintLeft: 0.14, cheekSquintRight: 0.12 } },
    ANGRY:     { headPitch: -0.05, headYaw: -0.04, headRoll: -0.02, pupilClose: 0.42, tearWet: 0.18, fingerTension: 0.18, breathRate: 1.45, blinkDur: 0.145, defaultGaze: 'stare_intense', morphs: { 'Brow.angry': 0.42, browDownLeft: 0.38, browDownRight: 0.34, eyeSquintLeft: 0.18, eyeSquintRight: 0.16, noseSneerLeft: 0.22, noseSneerRight: 0.18, mouthFrownLeft: 0.42, mouthFrownRight: 0.38, mouthPressLeft: 0.34, mouthPressRight: 0.30, mouthShrugUpper: 0.12 } },
    CALM:      { headPitch: 0.01,  headYaw: 0.01,  headRoll: 0.01,  pupilClose: 0.24, tearWet: 0.22, fingerTension: 0.02, breathRate: 0.92, blinkDur: 0.185, defaultGaze: 'eye_contact', morphs: { mouthSmileLeft: 0.18, mouthSmileRight: 0.15, cheekSquintLeft: 0.08, cheekSquintRight: 0.06, browInnerUp: 0.06 } },
    PEACEFUL:  { headPitch: 0.02,  headYaw: 0.02,  headRoll: 0.018, pupilClose: 0.20, tearWet: 0.40, fingerTension: 0.00, breathRate: 0.86, blinkDur: 0.200, defaultGaze: 'eye_contact', morphs: { mouthSmileLeft: 0.44, mouthSmileRight: 0.40, cheekSquintLeft: 0.22, cheekSquintRight: 0.18, mouthDimpleLeft: 0.14, mouthDimpleRight: 0.12, browInnerUp: 0.10 } },
    THINKING:  { headPitch: -0.01, headYaw: 0.04,  headRoll: 0.05,  pupilClose: 0.22, tearWet: 0.16, fingerTension: 0.04, breathRate: 0.95, blinkDur: 0.185, defaultGaze: 'avert_side',  morphs: { browInnerUp: 0.20, browDownLeft: 0.14, eyeSquintLeft: 0.10, eyeSquintRight: 0.08, mouthPressLeft: 0.26, mouthPressRight: 0.22, mouthRollLower: 0.18, mouthLeft: 0.10 } },
    LISTENING: { headPitch: 0.02,  headYaw: 0.00,  headRoll: 0.025, pupilClose: 0.20, tearWet: 0.18, fingerTension: 0.02, breathRate: 0.94, blinkDur: 0.180, defaultGaze: 'listening',   morphs: { browInnerUp: 0.14, eyeWideLeft: 0.05, eyeWideRight: 0.05, mouthClose: 0.12 } }
  };

  const LEADING_TH = new Set(['เ', 'แ', 'โ', 'ไ', 'ใ']);
  const IGNORE_TH = new Set(['่', '้', '๊', '๋', '์', '็', 'ๆ', 'ฯ']);
  const TH_CONS = new Set('กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรลวศษสหฬอฮ'.split(''));

  function mapThaiCons(ch) {
    if ('มปพผบภ'.includes(ch)) return { viseme: 'vrc.v_pp', weight: 0.90, dur: 82 };
    if ('ฟฝ'.includes(ch))     return { viseme: 'vrc.v_ff', weight: 0.92, dur: 94 };
    if ('ซสศษ'.includes(ch))   return { viseme: 'vrc.v_ss', weight: 0.84, dur: 90 };
    if ('จชฉฌ'.includes(ch))   return { viseme: 'vrc.v_ch', weight: 0.84, dur: 88 };
    if ('ดตทถธฎฏฐฑฒ'.includes(ch)) return { viseme: 'vrc.v_dd', weight: 0.78, dur: 80 };
    if ('นณลฬ'.includes(ch))   return { viseme: 'vrc.v_nn', weight: 0.76, dur: 80 };
    if (ch === 'ร')            return { viseme: 'vrc.v_rr', weight: 0.80, dur: 84 };
    if ('กขฃคฅฆงหฮ'.includes(ch)) return { viseme: 'vrc.v_kk', weight: 0.74, dur: 76 };
    if (ch === 'ว')            return { viseme: 'vrc.v_ou', weight: 0.84, dur: 96 };
    if ('ยญ'.includes(ch))     return { viseme: 'vrc.v_ee', weight: 0.76, dur: 84 };
    if (ch === 'อ')            return { viseme: 'vrc.v_oh', weight: 0.74, dur: 90 };
    return null;
  }

  function parseTextToVisemes(text) {
    const chars = Array.from(String(text || '').trim());
    const out = [];
    let i = 0;
    const push = function (viseme, weight, dur) { out.push({ viseme: viseme, weight: weight, dur: dur }); };
    while (i < chars.length) {
      const ch = chars[i];
      if (/\s/.test(ch)) { if (out.length && out[out.length - 1].viseme !== 'vrc.v_sil') push('vrc.v_sil', 0, 95); i++; continue; }
      if (/[.,!?…]/.test(ch)) { push('vrc.v_sil', 0, 175); i++; continue; }
      if (IGNORE_TH.has(ch)) { i++; continue; }
      if (LEADING_TH.has(ch) && i + 1 < chars.length && TH_CONS.has(chars[i + 1])) {
        const lv = ch;
        let c1 = chars[i + 1], step = 2, speakC = c1;
        if (c1 === 'ห' && i + 2 < chars.length && 'มนลรวยงญ'.includes(chars[i + 2])) { speakC = chars[i + 2]; step = 3; }
        while (i + step < chars.length && IGNORE_TH.has(chars[i + step])) step++;
        const cm = mapThaiCons(speakC);
        if (cm && speakC !== 'อ') push(cm.viseme, cm.weight, cm.dur);
        if (lv === 'เ') push('vrc.v_ee', 0.86, 130);
        else if (lv === 'แ') push('vrc.v_aa', 0.88, 138);
        else if (lv === 'โ') push('vrc.v_oh', 0.90, 138);
        else { push('vrc.v_aa', 0.84, 96); push('vrc.v_ih', 0.76, 96); }
        i += step; continue;
      }
      if (ch === 'ห' && i + 1 < chars.length && 'มนลรวยงญ'.includes(chars[i + 1])) {
        const m2 = mapThaiCons(chars[i + 1]);
        if (m2) push(m2.viseme, m2.weight, m2.dur);
        i += 2; continue;
      }
      if (ch === 'า' || ch === 'ะ' || ch === 'ั') { push('vrc.v_aa', 0.90, ch === 'า' ? 140 : 105); i++; continue; }
      if (ch === 'ำ') { push('vrc.v_aa', 0.84, 95); push('vrc.v_pp', 0.88, 82); i++; continue; }
      if (ch === 'ี') { push('vrc.v_ee', 0.90, 135); i++; continue; }
      if (ch === 'ิ' || ch === 'ื' || ch === 'ึ') { push('vrc.v_ih', 0.82, 112); i++; continue; }
      if (ch === 'ู' || ch === 'ุ') { push('vrc.v_ou', 0.90, ch === 'ู' ? 145 : 112); i++; continue; }
      if (TH_CONS.has(ch)) { const cm = mapThaiCons(ch); if (cm) push(cm.viseme, cm.weight, cm.dur); i++; continue; }
      const lo = ch.toLowerCase();
      if ('mbp'.includes(lo)) push('vrc.v_pp', 0.88, 78);
      else if ('fv'.includes(lo)) push('vrc.v_ff', 0.90, 86);
      else if ('sz'.includes(lo)) push('vrc.v_ss', 0.82, 84);
      else if ('td'.includes(lo)) push('vrc.v_dd', 0.78, 76);
      else if ('nl'.includes(lo)) push('vrc.v_nn', 0.76, 76);
      else if (lo === 'r') push('vrc.v_rr', 0.80, 82);
      else if ('ckgqh'.includes(lo)) push('vrc.v_kk', 0.74, 74);
      else if (lo === 'a') push('vrc.v_aa', 0.88, 118);
      else if (lo === 'e') push('vrc.v_ee', 0.84, 112);
      else if ('iy'.includes(lo)) push('vrc.v_ih', 0.80, 108);
      else if (lo === 'o') push('vrc.v_oh', 0.88, 122);
      else if ('uw'.includes(lo)) push('vrc.v_ou', 0.88, 120);
      i++;
    }
    push('vrc.v_sil', 0, 160);
    return out;
  }

  let threeDepsPromise = null;
  function loadThreeDeps() {
    if (threeDepsPromise) return threeDepsPromise;
    const cdnBase = 'https://cdn.jsdelivr.net/npm/three@0.165.0/';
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
        THREE: coreMods[0],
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
    if (/(apple m[1-9]|apple gpu|rtx|gtx 16|gtx 10[78]|radeon rx|radeon pro|arc a|adreno \(tm\) [789]|adreno [789]|immortalis|mali-g7[789]|mali-g71|mali-g72|mali-g9|xclipse|a1[5-9]|a2[0-9])/i.test(r)) {
      return 'ultra';
    }
    if (/(mali-g5[0-2]|mali-t|adreno \(tm\) [345]|adreno [345]|adreno 61[0-9]|powervr|intel\(r\) hd graphics [2-5])/i.test(r)) {
      return 'low';
    }
    return 'mid';
  }

  function probeWebGlInfo(existingGl) {
    let gl = existingGl || null;
    let tempCanvas = null;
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
      const adapter = await Promise.race([
        navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }),
        timeout
      ]);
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
    const reducedMotion = Boolean(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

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

    if (memGb >= 6) score += 16;
    else if (memGb >= 4) score += 8;
    else if (memGb > 0 && memGb <= 3) score -= 28;
    else if (isAppleMobile) score += 12;

    if (cores >= 6) score += 10;
    else if (cores <= 2) score -= 20;

    if (maxTex >= 8192) score += 10;
    else if (maxTex < 4096) score -= 20;

    if (reducedMotion) score -= 18;

    const threshold = isMobile ? 55 : 45;
    const recommendedQuality = (gpuClass !== 'software' && score >= threshold) ? 'ultra' : 'high';
    const apiLabel = (webgpu && webgpu.supported)
      ? 'WebGPU Ultra Ready'
      : ((glInfo && glInfo.webgl2) ? 'WebGL2 Hardware' : 'WebGL Safe');

    let reasonTH = '';
    if (recommendedQuality === 'ultra') {
      reasonTH = (webgpu && webgpu.supported)
        ? 'อุปกรณ์รองรับ WebGPU ฮาร์ดแวร์ระดับสูง เปิด GPU Ultra อัตโนมัติค่ะ'
        : 'ตรวจพบการ์ดจอและหน่วยความจำระดับสูง เปิด GPU Ultra อัตโนมัติค่ะ';
    } else if (gpuClass === 'software') {
      reasonTH = 'ตรวจพบการเรนเดอร์ผ่านซอฟต์แวร์ ปรับเป็น High 60FPS อัตโนมัติเพื่อความลื่นค่ะ';
    } else if (reducedMotion) {
      reasonTH = 'อุปกรณ์ตั้งค่าลดแอนิเมชัน เลือกโหมด High 60FPS ที่นุ่มนวลให้ค่ะ';
    } else {
      reasonTH = 'ปรับเป็น High Performance อัตโนมัติเพื่อให้ภาพลื่น 60 FPS และประหยัดแบตค่ะ';
    }

    return {
      webgpuSupported: Boolean(webgpu && webgpu.supported),
      webgl2Supported: Boolean(glInfo && glInfo.webgl2),
      apiLabel: apiLabel,
      gpuName: rawGpuName || (isMobile ? 'Mobile GPU' : 'Desktop GPU'),
      gpuClass: gpuClass,
      isMobile: isMobile,
      deviceMemoryGB: memGb || null,
      cpuCores: cores,
      maxTextureSize: maxTex,
      score: score,
      recommendedQuality: recommendedQuality,
      autoDownshifted: false,
      reasonTH: reasonTH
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

  function mount(container, initOpts) {
    const opts = initOpts || {};
    let disposed = false;
    let rafId = null;

    const normalizeGpuMode = function (val) {
      return val === 'ultra' || val === 'high' ? val : 'auto';
    };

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
      pendingGesture: null,
      voiceLevelProvider: typeof opts.getVoiceLevel === 'function' ? opts.getVoiceLevel : null,
      speaking: false,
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
      loadGlbBuffer: null,
      lookAtProp: null,
      cleanup: null
    };

    if (!container) {
      return {
        setEmotion: function () {}, setAffectiveState: function () {}, setEmotionBeats: function () {},
        triggerHeadGesture: function () {}, setThinking: function () {}, setListening: function () {},
        setVoiceLevelProvider: function () {}, setSpeaking: function () {}, triggerSpeech: function () {},
        setCameraPreset: function () {}, setGpuQuality: function () {}, lookAtProp: function () {},
        loadGlbFile: function () {}, destroy: function () {}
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
      if (state.gpuMode === 'auto') {
        state.effectiveGpuQuality = syncBaseline.recommendedQuality;
      }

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
      renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;';
      if (statusEl && statusEl.parentNode) statusEl.parentNode.removeChild(statusEl);
      container.appendChild(renderer.domElement);

      const onContextLost = function (ev) {
        ev.preventDefault();
        useComposer = false;
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x8db8e2);

      // Softbox Daylight-Warm PMREM Environment (Natural Afternoon Sunlight from Victory Monument Window)
      (function setupEnv() {
        const envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x5a524a);
        const addScrim = function (pos, look, w, h, c1, c2, mul) {
          const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
          const g = cv.getContext('2d');
          const gr = g.createRadialGradient(128, 128, 8, 128, 128, 128);
          gr.addColorStop(0, c1); gr.addColorStop(1, c2);
          g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
          const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
          const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, color: new THREE.Color(mul, mul, mul), side: THREE.DoubleSide }));
          m.position.set(pos[0], pos[1], pos[2]); m.lookAt(look[0], look[1], look[2]);
          envScene.add(m);
        };
        addScrim([-9.5, 4.2, 2.0], [0, 1, 0], 13, 9, '#fff7e8', '#9cb8d4', 1.78);
        addScrim([-3.0, 9.5, 2.0], [0, 0, 0], 13, 10, '#e3f0ff', '#71839c', 1.32);
        addScrim([8.5, 3.0, 3.2], [0, 1, 0], 10, 8, '#f5e4cd', '#6d5b4a', 1.06);
        addScrim([-4.5, 5.2, -7.8], [0, 1.1, 0], 8.5, 5.2, '#ffe8c4', '#524438', 1.38);
        addScrim([0, -5.5, 1.0], [0, 1, 0], 14, 14, '#846d57', '#3c3127', 0.78);
        // แสงสะท้อนนุ่มๆ จากด้านหน้าเพื่อลดเงาอายแชโดว์สีน้ำตาลเข้มบนเปลือกตาโดยไม่เปลี่ยนสัดส่วนใบหน้า
        addScrim([0.4, 1.8, 5.8], [0, 1.1, 0], 6.5, 4.2, '#fff5e6', '#c8b8a6', 0.95);
        const pmrem = new THREE.PMREMGenerator(renderer);
        pmrem.compileEquirectangularShader();
        scene.environment = pmrem.fromScene(envScene, 0.05).texture;
        if ('environmentIntensity' in scene) scene.environmentIntensity = 0.84;
        pmrem.dispose();
      })();

      const camera = new THREE.PerspectiveCamera(34, sz0.w / sz0.h, 0.04, 240);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.07;
      controls.minDistance = 0.35;
      controls.maxDistance = 4.6;
      controls.maxPolarAngle = Math.PI * 0.56;

      // 6-Point Natural Bangkok Daylight + Warm Room Interior Lighting
      scene.add(new THREE.HemisphereLight(0xf3f7fc, 0x5c4c3c, 0.52));
      const sunLight = new THREE.DirectionalLight(0xfff1dc, 1.76);
      sunLight.position.set(-5.2, 3.35, 1.95);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(shadowRes, shadowRes);
      sunLight.shadow.camera.near = 0.5; sunLight.shadow.camera.far = 16.0;
      sunLight.shadow.camera.left = -3.8; sunLight.shadow.camera.right = 3.8;
      sunLight.shadow.camera.top = 3.4; sunLight.shadow.camera.bottom = -1.2;
      sunLight.shadow.bias = -0.00025; sunLight.shadow.normalBias = 0.015; sunLight.shadow.radius = 4.8;
      scene.add(sunLight);

      const skyFill = new THREE.DirectionalLight(0xd2e7ff, 0.56); skyFill.position.set(-3.4, 2.5, 2.8); scene.add(skyFill);
      const roomFill = new THREE.DirectionalLight(0xf5e0c6, 0.38); roomFill.position.set(3.2, 1.6, 2.2); scene.add(roomFill);
      const rimLight = new THREE.DirectionalLight(0xffe4bc, 0.56); rimLight.position.set(-1.6, 2.2, -2.6); scene.add(rimLight);
      const lampLight = new THREE.PointLight(0xffc985, 1.38, 6.4, 1.7); lampLight.position.set(2.15, 1.82, -1.68); scene.add(lampLight);
      const artSpot = new THREE.PointLight(0xffddb0, 0.85, 3.8, 1.9); artSpot.position.set(2.95, 2.15, -0.35); scene.add(artSpot);

      // Safe Post-Processing Pipeline
      let composer = null, bloomPass = null, cinemaPass = null, useComposer = false;
      if (deps.post) {
        try {
          const rt = new THREE.WebGLRenderTarget(sz0.w, sz0.h, {
            type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter
          });
          composer = new deps.post.EffectComposer(renderer, rt);
          composer.addPass(new deps.post.RenderPass(scene, camera));
          bloomPass = new deps.post.UnrealBloomPass(new THREE.Vector2(sz0.w, sz0.h), 0.16, 0.58, 1.08);
          composer.addPass(bloomPass);
          cinemaPass = new deps.post.ShaderPass({
            uniforms: {
              tDiffuse: { value: null },
              uVignette: { value: 0.20 },
              uSharpness: { value: 0.10 },
              uResolution: { value: new THREE.Vector2(sz0.w, sz0.h) }
            },
            vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
            fragmentShader:
              'uniform sampler2D tDiffuse; uniform float uVignette; uniform float uSharpness; uniform vec2 uResolution; varying vec2 vUv;\n' +
              'void main() {\n' +
              '  vec2 texel = 1.0 / max(uResolution, vec2(1.0));\n' +
              '  vec4 col = texture2D(tDiffuse, vUv);\n' +
              '  vec3 blur = (texture2D(tDiffuse, vUv + vec2(0.0, texel.y)).rgb + texture2D(tDiffuse, vUv - vec2(0.0, texel.y)).rgb +\n' +
              '               texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)).rgb + texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)).rgb) * 0.25;\n' +
              '  vec3 rgb = max(col.rgb + (col.rgb - blur) * uSharpness, vec3(0.0));\n' +
              '  float luma = dot(rgb, vec3(0.2126, 0.7152, 0.0722));\n' +
              '  rgb *= mix(vec3(0.97, 0.99, 1.02), vec3(1.02, 1.00, 0.97), smoothstep(0.14, 0.86, luma));\n' +
              '  rgb = rgb * 0.978 + vec3(0.006, 0.006, 0.008);\n' +
              '  vec2 d = vUv - vec2(0.5);\n' +
              '  rgb *= clamp(1.0 - dot(d, d) * uVignette, 0.78, 1.0);\n' +
              '  gl_FragColor = vec4(rgb, col.a);\n' +
              '}'
          });
          composer.addPass(cinemaPass);
          composer.addPass(new deps.post.OutputPass());
          useComposer = true;
        } catch (_) {
          useComposer = false;
        }
      }

      const fpsWatch = { elapsed: 0, frames: 0, checked: false };
      let ultraExteriorGroup = null;

      function applyEffectiveGpu(effLevel) {
        state.effectiveGpuQuality = effLevel === 'high' ? 'high' : 'ultra';
        const isUltra = state.effectiveGpuQuality === 'ultra';
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isUltra ? (isMobile ? 1.75 : 2.0) : 1.15));
        if (bloomPass) bloomPass.enabled = isUltra;
        if (cinemaPass) cinemaPass.uniforms.uSharpness.value = isUltra ? 0.10 : 0.0;
        if (ultraExteriorGroup) ultraExteriorGroup.visible = isUltra;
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
        if (typeof opts.onGpuDetected === 'function' && state.gpuProfile) {
          opts.onGpuDetected(Object.assign({}, state.gpuProfile, {
            gpuMode: state.gpuMode,
            effectiveQuality: state.effectiveGpuQuality
          }));
        }
      }
      apiRef.setGpuQuality = applyGpuQuality;
      applyGpuQuality(state.gpuMode);

      detectDeviceGpuProfile(renderer.getContext()).then(function (profile) {
        if (disposed || !profile) return;
        state.gpuProfile = profile;
        if (state.gpuMode === 'auto') applyEffectiveGpu(profile.recommendedQuality);
        if (typeof opts.onGpuDetected === 'function') {
          opts.onGpuDetected(Object.assign({}, profile, {
            gpuMode: state.gpuMode,
            effectiveQuality: state.effectiveGpuQuality
          }));
        }
      }).catch(function () {});

      // --- 1024px Ultra Procedural PBR Textures (Interior + Victory Monument Exterior) ---
      function makeOakFloorTextures() {
        const w = 1024, h = 1024;
        const cCol = document.createElement('canvas'); cCol.width = w; cCol.height = h; const ctx = cCol.getContext('2d');
        const cR = document.createElement('canvas'); cR.width = w; cR.height = h; const rCtx = cR.getContext('2d');
        const cB = document.createElement('canvas'); cB.width = w; cB.height = h; const bCtx = cB.getContext('2d');
        ctx.fillStyle = '#8b6a4b'; ctx.fillRect(0, 0, w, h);
        rCtx.fillStyle = '#7e7e7e'; rCtx.fillRect(0, 0, w, h);
        bCtx.fillStyle = '#888888'; bCtx.fillRect(0, 0, w, h);
        const planks = 10, ph = h / planks;
        for (let i = 0; i < planks; i++) {
          const y = i * ph, d = ((i * 29) % 26) - 13;
          ctx.fillStyle = 'rgb(' + (136 + d) + ',' + (104 + Math.round(d * 0.7)) + ',' + (74 + Math.round(d * 0.5)) + ')';
          ctx.fillRect(0, y + 1, w, ph - 2);
          const rv = 104 + ((i * 19) % 34);
          rCtx.fillStyle = 'rgb(' + rv + ',' + rv + ',' + rv + ')';
          rCtx.fillRect(0, y + 1, w, ph - 2);
          for (let g = 0; g < 36; g++) {
            const gy = y + 2 + Math.random() * (ph - 4), a = 0.08 + Math.random() * 0.14;
            ctx.fillStyle = g % 2 === 0 ? 'rgba(58,36,20,' + a + ')' : 'rgba(205,172,132,' + (a * 0.7) + ')';
            ctx.fillRect(0, gy, w, 1 + Math.random() * 2.2);
            bCtx.fillStyle = g % 2 === 0 ? 'rgba(95,95,95,0.28)' : 'rgba(170,170,170,0.22)';
            bCtx.fillRect(0, gy, w, 1.5);
          }
          const kx = ((i * 317) % (w - 140)) + 70, ky = y + ph * (0.3 + ((i * 13) % 4) * 0.1);
          const kg = ctx.createRadialGradient(kx, ky, 1, kx, ky, 14);
          kg.addColorStop(0, 'rgba(54,34,18,0.45)'); kg.addColorStop(1, 'rgba(54,34,18,0)');
          ctx.fillStyle = kg; ctx.beginPath(); ctx.ellipse(kx, ky, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#3f2b19'; ctx.fillRect(0, y, w, 2);
          bCtx.fillStyle = '#181818'; bCtx.fillRect(0, y, w, 3);
          rCtx.fillStyle = '#ececec'; rCtx.fillRect(0, y, w, 3);
          const jx = ((i * 397) % (w - 160)) + 80;
          ctx.fillRect(jx, y, 2, ph); bCtx.fillRect(jx, y, 3, ph);
        }
        const map = new THREE.CanvasTexture(cCol); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(4, 4); map.anisotropy = maxAniso;
        const roughnessMap = new THREE.CanvasTexture(cR); roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping; roughnessMap.repeat.set(4, 4); roughnessMap.anisotropy = maxAniso;
        const bumpMap = new THREE.CanvasTexture(cB); bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(4, 4); bumpMap.anisotropy = maxAniso;
        return { map: map, roughnessMap: roughnessMap, bumpMap: bumpMap };
      }

      function makeTravertineTextures() {
        const w = 1024, h = 1024;
        const cCol = document.createElement('canvas'); cCol.width = w; cCol.height = h; const ctx = cCol.getContext('2d');
        const cB = document.createElement('canvas'); cB.width = w; cB.height = h; const bCtx = cB.getContext('2d');
        ctx.fillStyle = '#cfc4b4'; ctx.fillRect(0, 0, w, h); bCtx.fillStyle = '#808080'; bCtx.fillRect(0, 0, w, h);
        for (let i = 0; i < 200; i++) {
          const y = Math.random() * h, th = 2 + Math.random() * 14;
          ctx.fillStyle = i % 3 === 0 ? 'rgba(155,140,122,0.22)' : 'rgba(235,228,216,0.24)'; ctx.fillRect(0, y, w, th);
          bCtx.fillStyle = i % 3 === 0 ? 'rgba(92,92,92,0.26)' : 'rgba(164,164,164,0.22)'; bCtx.fillRect(0, y, w, th * 0.7);
        }
        for (let p = 0; p < 360; p++) {
          const x = Math.random() * w, y = Math.random() * h, rw = 4 + Math.random() * 20;
          ctx.fillStyle = 'rgba(115,102,88,0.20)'; ctx.fillRect(x, y, rw, 2.5);
          bCtx.fillStyle = 'rgba(40,40,40,0.45)'; bCtx.fillRect(x, y, rw, 2.5);
        }
        const map = new THREE.CanvasTexture(cCol); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(2, 2); map.anisotropy = maxAniso;
        const bumpMap = new THREE.CanvasTexture(cB); bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(2, 2); bumpMap.anisotropy = maxAniso;
        return { map: map, bumpMap: bumpMap };
      }

      function makeHerringboneRugTextures() {
        const w = 1024, h = 1024;
        const cCol = document.createElement('canvas'); cCol.width = w; cCol.height = h; const ctx = cCol.getContext('2d');
        const cB = document.createElement('canvas'); cB.width = w; cB.height = h; const bCtx = cB.getContext('2d');
        ctx.fillStyle = '#b9ad9d'; ctx.fillRect(0, 0, w, h); bCtx.fillStyle = '#808080'; bCtx.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 8) {
          for (let x = 0; x < w; x += 8) {
            const alt = (((x / 8) + (y / 8)) % 2 === 0);
            ctx.fillStyle = alt ? 'rgba(220,210,196,0.38)' : 'rgba(128,116,102,0.34)'; ctx.fillRect(x, y, 7, 4);
            bCtx.fillStyle = alt ? '#b8b8b8' : '#525252'; bCtx.fillRect(x, y, 7, 4);
          }
        }
        ctx.strokeStyle = 'rgba(98,84,70,0.38)'; ctx.lineWidth = 18; ctx.strokeRect(32, 32, w - 64, h - 64);
        const map = new THREE.CanvasTexture(cCol); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(3, 3); map.anisotropy = maxAniso;
        const bumpMap = new THREE.CanvasTexture(cB); bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(3, 3); bumpMap.anisotropy = maxAniso;
        return { map: map, bumpMap: bumpMap };
      }

      function makeStitchedLeatherTextures() {
        const w = 1024, h = 1024;
        const cCol = document.createElement('canvas'); cCol.width = w; cCol.height = h; const ctx = cCol.getContext('2d');
        const cB = document.createElement('canvas'); cB.width = w; cB.height = h; const bCtx = cB.getContext('2d');
        ctx.fillStyle = '#5c4234'; ctx.fillRect(0, 0, w, h); bCtx.fillStyle = '#808080'; bCtx.fillRect(0, 0, w, h);
        for (let i = 0; i < 8500; i++) {
          const x = Math.random() * w, y = Math.random() * h, r = 1.5 + Math.random() * 3.5, v = Math.random() > 0.5;
          ctx.fillStyle = v ? 'rgba(128,95,76,0.16)' : 'rgba(40,26,18,0.18)'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
          bCtx.fillStyle = v ? 'rgba(210,210,210,0.30)' : 'rgba(58,58,58,0.30)'; bCtx.beginPath(); bCtx.arc(x, y, r, 0, Math.PI * 2); bCtx.fill();
        }
        for (let sx = 128; sx < w; sx += 256) {
          ctx.fillStyle = 'rgba(34,20,14,0.48)'; ctx.fillRect(sx - 2, 0, 4, h);
          bCtx.fillStyle = '#242424'; bCtx.fillRect(sx - 3, 0, 6, h);
          ctx.fillStyle = 'rgba(205,175,142,0.48)';
          for (let sy = 6; sy < h; sy += 22) ctx.fillRect(sx + 8, sy, 2.5, 11);
        }
        const map = new THREE.CanvasTexture(cCol); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(2.5, 2.5); map.anisotropy = maxAniso;
        const bumpMap = new THREE.CanvasTexture(cB); bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(2.5, 2.5); bumpMap.anisotropy = maxAniso;
        return { map: map, bumpMap: bumpMap };
      }

      function makeSereneArtTexture() {
        const c = document.createElement('canvas'); c.width = 512; c.height = 640; const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 512, 640);
        g.addColorStop(0, '#ebe3d5'); g.addColorStop(0.55, '#dfd3c0'); g.addColorStop(1, '#c9b79f');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 640);
        const sun = ctx.createRadialGradient(310, 210, 8, 310, 210, 92);
        sun.addColorStop(0, 'rgba(214,174,104,0.85)'); sun.addColorStop(0.65, 'rgba(214,174,104,0.22)'); sun.addColorStop(1, 'rgba(214,174,104,0)');
        ctx.fillStyle = sun; ctx.beginPath(); ctx.arc(310, 210, 92, 0, Math.PI * 2); ctx.fill();
        const hill = function (yBase, amp, col) {
          ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 640);
          for (let x = 0; x <= 512; x += 16) ctx.lineTo(x, yBase + Math.sin(x * 0.012 + yBase) * amp + Math.cos(x * 0.025) * (amp * 0.4));
          ctx.lineTo(512, 640); ctx.closePath(); ctx.fill();
        };
        hill(350, 28, 'rgba(132,146,142,0.45)'); hill(425, 34, 'rgba(98,118,114,0.52)'); hill(510, 22, 'rgba(72,88,86,0.65)');
        ctx.strokeStyle = 'rgba(212,175,105,0.65)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(70, 440); ctx.bezierCurveTo(180, 395, 320, 465, 445, 415); ctx.stroke();
        const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso;
        return tex;
      }

      function makeLiveClockTexture() {
        const c = document.createElement('canvas'); c.width = 256; c.height = 128;
        const ctx = c.getContext('2d');
        const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
        return { tex: tex, ctx: ctx };
      }

      function drawLiveClock(ctx, tex) {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        ctx.fillStyle = '#14171d'; ctx.fillRect(0, 0, 256, 128);
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 4; ctx.strokeRect(6, 6, 244, 116);
        ctx.fillStyle = '#99f6e4'; ctx.font = 'bold 58px JetBrains Mono, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(hh + ':' + mm, 128, 60);
        ctx.fillStyle = '#cbd5e1'; ctx.font = '600 15px Inter, sans-serif';
        ctx.fillText('RAJAVITHI · ICU LOUNGE', 128, 102);
        tex.needsUpdate = true;
      }

      // ท้องฟ้ากรุงเทพฯ สดใสช่วงบ่ายเหนืออนุสาวรีย์ชัยสมรภูมิ (ตามมุมมองจากอาคารอุบัติเหตุฉุกเฉิน รพ.ราชวิถี)
      function makeVictoryMonumentSkyTex() {
        const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 0, 512);
        g.addColorStop(0.00, '#4a8fe0');
        g.addColorStop(0.24, '#79b4ee');
        g.addColorStop(0.46, '#b7d7f4');
        g.addColorStop(0.64, '#dceaf7');
        g.addColorStop(0.78, '#f0eadf');
        g.addColorStop(1.00, '#b5b8bc');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);
        // Soft sunlit glow
        const sg = ctx.createRadialGradient(260, 210, 12, 260, 210, 230);
        sg.addColorStop(0, 'rgba(255,253,245,0.92)');
        sg.addColorStop(0.32, 'rgba(255,244,222,0.45)');
        sg.addColorStop(1, 'rgba(255,244,222,0)');
        ctx.fillStyle = sg; ctx.fillRect(0, 0, 1024, 512);
        // Wispy daytime tropical clouds
        for (let i = 0; i < 22; i++) {
          const cx = (i * 89) % 1024, cy = 88 + (i * 23) % 150;
          const cg = ctx.createRadialGradient(cx, cy, 6, cx, cy, 95);
          cg.addColorStop(0, 'rgba(255,255,255,0.34)');
          cg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = cg; ctx.fillRect(cx - 100, cy - 28, 200, 56);
        }
        const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
      }

      // พื้นผิวหินอ่อนและแผ่นจารึกอนุสาวรีย์ชัยสมรภูมิ
      function makeMonumentStoneTexture(withPlaques) {
        const w = 512, h = 256;
        const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d');
        ctx.fillStyle = '#d8d2c5'; ctx.fillRect(0, 0, w, h);
        // Subtle ashlar stone blocks
        ctx.strokeStyle = 'rgba(135,126,112,0.32)'; ctx.lineWidth = 2;
        for (let y = 0; y < h; y += 28) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
          for (let x = ((y / 28) % 2) * 32; x < w; x += 64) {
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 28); ctx.stroke();
          }
        }
        if (withPlaques) {
          // แผ่นป้ายจารึกรายชื่อผู้กล้ารอบฐานอนุสาวรีย์ฯ
          for (let p = 0; p < 4; p++) {
            const px = 20 + p * 128;
            ctx.fillStyle = '#ece9e1'; ctx.fillRect(px, 68, 86, 118);
            ctx.strokeStyle = '#9b9589'; ctx.lineWidth = 3; ctx.strokeRect(px, 68, 86, 118);
            ctx.fillStyle = 'rgba(72,76,82,0.55)';
            for (let ln = 0; ln < 11; ln++) {
              ctx.fillRect(px + 8, 80 + ln * 9, 70, 2.5);
            }
          }
        }
        const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping; tex.anisotropy = maxAniso;
        return tex;
      }

      // อาคารพาณิชย์/ตึกสูงย่านอนุสาวรีย์ชัยสมรภูมิและพญาไท (หน้าต่างสะอาดไม่มีเงาคน)
      function makeVictoryAreaBuildingTextures(baseHex, glassHex, cols, rows, seed) {
        const w = 512, h = 1024;
        const cCol = document.createElement('canvas'); cCol.width = w; cCol.height = h; const ctx = cCol.getContext('2d');
        const cEm = document.createElement('canvas'); cEm.width = w; cEm.height = h; const eCtx = cEm.getContext('2d');
        const cR = document.createElement('canvas'); cR.width = w; cR.height = h; const rCtx = cR.getContext('2d');
        ctx.fillStyle = baseHex; ctx.fillRect(0, 0, w, h);
        eCtx.fillStyle = '#000000'; eCtx.fillRect(0, 0, w, h);
        rCtx.fillStyle = '#cccccc'; rCtx.fillRect(0, 0, w, h);
        const cw = w / cols, rh = h / rows;

        for (let r = 0; r < rows; r++) {
          ctx.fillStyle = 'rgba(28,34,42,0.32)'; ctx.fillRect(0, r * rh, w, 4);
          for (let c = 0; c < cols; c++) {
            const hash = Math.abs(Math.sin((c + 1) * 19.3 + (r + 1) * 41.7 + seed * 7.1) * 43758.5453) % 1;
            const x = c * cw + 5, y = r * rh + 8, ww = cw - 10, wh = rh - 16;
            const gg = ctx.createLinearGradient(x, y, x + ww, y + wh);
            gg.addColorStop(0, glassHex); gg.addColorStop(1, '#2a4158');
            ctx.fillStyle = gg; ctx.fillRect(x, y, ww, wh);
            rCtx.fillStyle = '#1e1e1e'; rCtx.fillRect(x, y, ww, wh);

            if (hash > 0.72) {
              const roomCol = (hash * 10) % 2 > 1 ? '#f8edd8' : '#e0eef8';
              ctx.fillStyle = roomCol; ctx.fillRect(x + 2, y + 2, ww - 4, wh - 4);
              eCtx.fillStyle = roomCol; eCtx.fillRect(x + 2, y + 2, ww - 4, wh - 4);
            } else {
              // Daytime sky reflection streak
              ctx.fillStyle = 'rgba(218,236,255,0.22)';
              ctx.beginPath(); ctx.moveTo(x + 2, y + 2); ctx.lineTo(x + ww * 0.65, y + 2);
              ctx.lineTo(x + ww * 0.25, y + wh - 2); ctx.lineTo(x + 2, y + wh - 2); ctx.closePath(); ctx.fill();
            }
            ctx.fillStyle = 'rgba(30,36,44,0.45)'; ctx.fillRect(x, y + wh * 0.70, ww, 2);
          }
        }
        const map = new THREE.CanvasTexture(cCol); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = maxAniso;
        const emissiveMap = new THREE.CanvasTexture(cEm); emissiveMap.colorSpace = THREE.SRGBColorSpace;
        const roughnessMap = new THREE.CanvasTexture(cR);
        return { map: map, emissiveMap: emissiveMap, roughnessMap: roughnessMap };
      }

      // --- Realistic Botanical 3D Fiddle-Leaf Fig Tree ---
      const treeLeafPivots = [];
      function buildBotanicalTree(brassMat) {
        const grp = new THREE.Group();
        const standMat = new THREE.MeshStandardMaterial({ color: 0x4c3728, roughness: 0.54 });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.010, 10, 32), brassMat);
        ring.rotation.x = Math.PI / 2; ring.position.y = 0.20; grp.add(ring);
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + Math.PI / 4;
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.008, 0.34, 10), standMat);
          leg.position.set(Math.cos(a) * 0.195, 0.17, Math.sin(a) * 0.195); leg.castShadow = true; grp.add(leg);
        }
        const pot = new THREE.Mesh(new THREE.LatheGeometry([
          new THREE.Vector2(0, 0.06), new THREE.Vector2(0.145, 0.065), new THREE.Vector2(0.185, 0.19),
          new THREE.Vector2(0.196, 0.36), new THREE.Vector2(0.184, 0.42), new THREE.Vector2(0.170, 0.36)
        ], 32), new THREE.MeshStandardMaterial({ color: 0xded6ca, roughness: 0.54 }));
        pot.castShadow = true; pot.receiveShadow = true; grp.add(pot);
        const soil = new THREE.Mesh(new THREE.CircleGeometry(0.170, 20), new THREE.MeshStandardMaterial({ color: 0x2c2016, roughness: 0.96 }));
        soil.rotation.x = -Math.PI / 2; soil.position.y = 0.388; grp.add(soil);

        const barkMat = new THREE.MeshStandardMaterial({ color: 0x5a4635, roughness: 0.88 });
        const makeBranch = function (pts, r0, r1) {
          const curve = new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }));
          const segs = 14, radSegs = 8;
          const geo = new THREE.TubeGeometry(curve, segs, 1.0, radSegs, false);
          const pos = geo.attributes.position, cPt = new THREE.Vector3(), v = new THREE.Vector3();
          for (let i = 0; i <= segs; i++) {
            const u = i / segs; curve.getPointAt(u, cPt);
            const r = r0 * (1 - u) + r1 * u;
            for (let j = 0; j <= radSegs; j++) {
              const idx = i * (radSegs + 1) + j;
              v.fromBufferAttribute(pos, idx).sub(cPt).multiplyScalar(r).add(cPt);
              pos.setXYZ(idx, v.x, v.y, v.z);
            }
          }
          geo.computeVertexNormals();
          const mesh = new THREE.Mesh(geo, barkMat); mesh.castShadow = true; grp.add(mesh);
          return curve;
        };

        const trunkCurve = makeBranch([[0, 0.37, 0], [0.025, 0.65, 0.015], [-0.015, 0.96, -0.02], [0.014, 1.28, 0.01], [0.005, 1.52, 0]], 0.026, 0.010);
        const branches = [
          makeBranch([[0.01, 0.74, 0.01], [0.14, 0.90, 0.11], [0.26, 1.08, 0.18]], 0.013, 0.005),
          makeBranch([[-0.01, 0.86, -0.01], [-0.15, 1.02, 0.09], [-0.27, 1.20, 0.16]], 0.013, 0.005),
          makeBranch([[-0.01, 0.98, -0.02], [-0.12, 1.16, -0.15], [-0.23, 1.36, -0.22]], 0.012, 0.005),
          makeBranch([[0.01, 1.10, 0.00], [0.16, 1.26, -0.10], [0.26, 1.46, -0.17]], 0.012, 0.005),
          makeBranch([[0.01, 1.26, 0.01], [0.04, 1.44, 0.15], [0.07, 1.62, 0.22]], 0.010, 0.004)
        ];

        const makeLeafTex = function (young) {
          const sz = 256, cv = document.createElement('canvas'); cv.width = sz; cv.height = sz; const g = cv.getContext('2d');
          g.beginPath();
          g.moveTo(128, 244); g.bezierCurveTo(164, 232, 183, 195, 171, 163); g.bezierCurveTo(164, 143, 172, 130, 198, 107);
          g.bezierCurveTo(224, 83, 217, 36, 170, 22); g.bezierCurveTo(149, 15, 136, 11, 128, 7);
          g.bezierCurveTo(120, 11, 107, 15, 86, 22); g.bezierCurveTo(39, 36, 32, 83, 58, 107);
          g.bezierCurveTo(84, 130, 92, 143, 85, 163); g.bezierCurveTo(73, 195, 92, 232, 128, 244); g.closePath();
          g.save(); g.clip();
          const lg = g.createLinearGradient(60, 240, 190, 15);
          lg.addColorStop(0, young ? '#2e5d28' : '#18371c');
          lg.addColorStop(0.6, young ? '#4a8838' : '#28572b');
          lg.addColorStop(1, young ? '#6db04a' : '#3a7237');
          g.fillStyle = lg; g.fillRect(0, 0, sz, sz);
          g.strokeStyle = young ? 'rgba(154,209,109,0.72)' : 'rgba(122,174,88,0.62)';
          g.lineWidth = 3.5; g.beginPath(); g.moveTo(128, 246); g.lineTo(128, 16); g.stroke();
          g.lineWidth = 1.8;
          [[212, 180, 46], [182, 148, 56], [150, 114, 68], [116, 76, 74], [82, 46, 56]].forEach(function (p) {
            [-1, 1].forEach(function (s) {
              g.beginPath(); g.moveTo(128, p[0]); g.quadraticCurveTo(128 + s * p[2] * 0.6, p[0] - 8, 128 + s * p[2], p[1]); g.stroke();
            });
          });
          g.restore();
          const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = maxAniso;
          return tx;
        };

        const leafGeo = new THREE.PlaneGeometry(0.24, 0.34, 6, 10);
        leafGeo.translate(0, 0.17, 0);
        const lPos = leafGeo.attributes.position;
        for (let i = 0; i < lPos.count; i++) {
          const nx = lPos.getX(i) / 0.12, ny = lPos.getY(i) / 0.34;
          lPos.setZ(i, Math.abs(nx) * 0.022 * Math.sin(ny * Math.PI) + Math.sin(ny * Math.PI * 0.72) * 0.032 - ny * ny * 0.056 + Math.sin(ny * 14) * nx * nx * 0.01);
        }
        leafGeo.computeVertexNormals();

        const matureMat = new THREE.MeshPhysicalMaterial({ map: makeLeafTex(false), roughness: 0.36, clearcoat: 0.35, alphaTest: 0.38, side: THREE.DoubleSide });
        const youngMat = new THREE.MeshPhysicalMaterial({ map: makeLeafTex(true), roughness: 0.32, clearcoat: 0.38, alphaTest: 0.38, side: THREE.DoubleSide });
        const petGeo = new THREE.CylinderGeometry(0.002, 0.0028, 0.05, 5); petGeo.translate(0, 0.025, 0);
        const petMat = new THREE.MeshStandardMaterial({ color: 0x475e32, roughness: 0.72 });

        const addCluster = function (curve, count, startU, seed) {
          const pt = new THREE.Vector3();
          for (let i = 0; i < count; i++) {
            const f = count === 1 ? 1 : i / (count - 1);
            curve.getPointAt(Math.min(0.99, startU + f * (1 - startU)), pt);
            const pv = new THREE.Group(); pv.position.copy(pt);
            const az = (i + seed) * 2.39996, pi = 0.44 + (1 - f) * 0.46, ro = Math.sin(i * 4.1 + seed) * 0.24;
            pv.rotation.set(pi, az, ro, 'YXZ');
            const sc = (f > 0.8 ? 0.64 : (1.0 - f * 0.30)) * (0.92 + ((i * 13 + seed) % 8) * 0.02);
            const pet = new THREE.Mesh(petGeo, petMat); pet.scale.setScalar(sc); pv.add(pet);
            const lm = new THREE.Mesh(leafGeo, f > 0.78 ? youngMat : matureMat);
            lm.position.y = 0.04 * sc; lm.scale.setScalar(sc); lm.castShadow = true; pv.add(lm);
            pv.userData = { baseX: pi, baseZ: ro, phase: i * 0.75 + seed };
            treeLeafPivots.push(pv); grp.add(pv);
          }
        };
        addCluster(trunkCurve, 12, 0.72, 1);
        branches.forEach(function (c, idx) { addCluster(c, 13, 0.28, 12 + idx * 17); });
        return grp;
      }

      // --- Build Consultation Room (Rajavithi A&E Building) + Victory Monument Panorama ---
      const bkkAnim = {
        btsCurve: null,
        trainA: null, trainAU: 0.15,
        trainB: null, trainBU: 0.72,
        clouds: [],
        beaconMats: [],
        rbCarsMesh: null,
        rbBusesMesh: null,
        rbTaxisMesh: null,
        rbCarData: [],
        rbBusData: [],
        rbTaxiData: [],
        rbCenterX: -36.5,
        rbCenterZ: -3.2,
        rbRoadY: -12.15,
        steam: [],
        clockCtx: null, clockTex: null, lastClockMin: -1
      };
      const chairRig = { group: null, seatGroup: null, stemMesh: null };
      const propTargets = {
        tissuePos: new THREE.Vector3(0.22, 0.60, 0.88),
        coffeePos: new THREE.Vector3(-0.10, 0.58, 0.95),
        waterPos: new THREE.Vector3(-0.10, 0.58, 0.95)
      };
      const treeWorldPos = new THREE.Vector3(-1.66, 1.02, -1.36);

      (function buildConsultationRoomAndVictoryMonument() {
        const room = new THREE.Group();
        const windowX = -2.35, floorW = 6.2, floorD = 7.4;

        const oak = makeOakFloorTextures();
        const trav = makeTravertineTextures();
        const rugTex = makeHerringboneRugTextures();
        const leather = makeStitchedLeatherTextures();

        const brassMat = new THREE.MeshStandardMaterial({ color: 0xd2ac6e, roughness: 0.24, metalness: 0.88 });
        const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x352e28, roughness: 0.38, metalness: 0.68 });
        const walnutMat = new THREE.MeshStandardMaterial({ color: 0x523c2c, roughness: 0.52, metalness: 0.04 });
        const travMat = new THREE.MeshStandardMaterial({ map: trav.map, bumpMap: trav.bumpMap, bumpScale: 0.008, roughness: 0.56, metalness: 0.02 });
        const closerMat = new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.35, metalness: 0.72 });
        const ledWarmMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.42, 1.18, 0.86) });

        // 1. Oak Floor + Herringbone Woven Rug
        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(floorW, floorD),
          new THREE.MeshStandardMaterial({ map: oak.map, roughnessMap: oak.roughnessMap, bumpMap: oak.bumpMap, bumpScale: 0.006, roughness: 0.42, metalness: 0.04 })
        );
        floor.rotation.x = -Math.PI / 2; floor.position.set(windowX + floorW * 0.5, 0, 0.3); floor.receiveShadow = true; room.add(floor);

        const rug = new THREE.Mesh(
          new THREE.BoxGeometry(2.85, 0.014, 2.75),
          new THREE.MeshStandardMaterial({ map: rugTex.map, bumpMap: rugTex.bumpMap, bumpScale: 0.012, roughness: 0.94, metalness: 0 })
        );
        rug.position.set(0.18, 0.007, 0.35); rug.receiveShadow = true; room.add(rug);

        // 2. Coffered Ceiling + Recessed LED Coves + Brass Downlights + AC Slot
        const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(floorW, floorD), new THREE.MeshStandardMaterial({ color: 0xe3dacd, roughness: 0.88 }));
        ceiling.rotation.x = Math.PI / 2; ceiling.position.set(windowX + floorW * 0.5, 3.08, 0.3); room.add(ceiling);

        const soffitMat = new THREE.MeshStandardMaterial({ color: 0xd6ccbe, roughness: 0.85 });
        const soffitBack = new THREE.Mesh(new THREE.BoxGeometry(floorW, 0.14, 0.46), soffitMat);
        soffitBack.position.set(windowX + floorW * 0.5, 3.01, -2.02); room.add(soffitBack);
        const soffitRight = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, floorD), soffitMat);
        soffitRight.position.set(windowX + floorW - 0.23, 3.01, 0.3); room.add(soffitRight);

        const coveLeft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 6.2), ledWarmMat);
        coveLeft.position.set(windowX + 0.32, 3.02, 0.2); room.add(coveLeft);
        const coveBack = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.03, 0.05), ledWarmMat);
        coveBack.position.set(0.65, 2.95, -1.78); room.add(coveBack);

        [[-0.85, -1.2], [0.65, -1.2], [2.15, -1.2], [-0.85, 0.6], [0.65, 0.6], [2.15, 0.6]].forEach(function (d) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.011, 10, 24), brassMat);
          ring.rotation.x = Math.PI / 2; ring.position.set(d[0], 3.07, d[1]); room.add(ring);
          const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.058, 18), ledWarmMat);
          bulb.rotation.x = Math.PI / 2; bulb.position.set(d[0], 3.065, d[1]); room.add(bulb);
        });
        const acSlot = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.02, 0.12), bronzeMat);
        acSlot.position.set(0.25, 3.07, -1.96); room.add(acSlot);

        // 3. Walls, Baseboards, Travertine Feature Wall, Walnut Acoustic Slats, Framed Art
        const wallMat = new THREE.MeshStandardMaterial({ color: 0x918171, roughness: 0.86, metalness: 0.02 });
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(floorW, 3.12, 0.14), wallMat);
        backWall.position.set(windowX + floorW * 0.5, 1.56, -2.25); backWall.receiveShadow = true; room.add(backWall);
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.12, floorD), wallMat);
        rightWall.position.set(windowX + floorW, 1.56, 0.3); rightWall.receiveShadow = true; room.add(rightWall);

        const baseBack = new THREE.Mesh(new THREE.BoxGeometry(floorW, 0.10, 0.03), bronzeMat);
        baseBack.position.set(windowX + floorW * 0.5, 0.05, -2.17); room.add(baseBack);
        const baseRight = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.10, floorD), bronzeMat);
        baseRight.position.set(windowX + floorW - 0.08, 0.05, 0.3); room.add(baseRight);

        const travPanel = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.86, 0.035), travMat);
        travPanel.position.set(-0.45, 1.48, -2.16); travPanel.receiveShadow = true; room.add(travPanel);

        for (let i = 0; i < 12; i++) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.94, 0.045), walnutMat);
          slat.position.set(-2.12 + i * 0.115, 1.49, -2.155); slat.castShadow = true; slat.receiveShadow = true; room.add(slat);
        }
        const wallLed = new THREE.Mesh(new THREE.BoxGeometry(0.018, 2.84, 0.015), ledWarmMat);
        wallLed.position.set(-1.33, 1.48, -2.16); room.add(wallLed);

        const artGrp = new THREE.Group();
        const artFrame = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.18, 0.94), brassMat); artFrame.castShadow = true; artGrp.add(artFrame);
        artGrp.add(new THREE.Mesh(new THREE.BoxGeometry(0.050, 1.12, 0.88), new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.9 })));
        const artCanvas = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.98), new THREE.MeshStandardMaterial({ map: makeSereneArtTexture(), roughness: 0.78 }));
        artCanvas.rotation.y = -Math.PI / 2; artCanvas.position.x = -0.028; artGrp.add(artCanvas);
        const picLightArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.44), brassMat); picLightArm.position.set(-0.12, 0.68, 0); artGrp.add(picLightArm);
        const picLightStrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.01, 0.38), ledWarmMat); picLightStrip.position.set(-0.20, 0.668, 0); artGrp.add(picLightStrip);
        artGrp.position.set(windowX + floorW - 0.09, 1.62, -0.35); room.add(artGrp);

        // 4. Walnut Credenza Console + Vase + Books + Live Rajavithi Clock
        const credGrp = new THREE.Group();
        const credBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.68, 0.40), walnutMat);
        credBody.position.y = 0.48; credBody.castShadow = true; credBody.receiveShadow = true; credGrp.add(credBody);
        const credTop = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.032, 0.43), travMat);
        credTop.position.y = 0.836; credTop.receiveShadow = true; credGrp.add(credTop);
        for (let d = 0; d < 3; d++) {
          const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 10), brassMat);
          pull.position.set(-0.32 + d * 0.32, 0.56, 0.21); credGrp.add(pull);
        }
        [[-0.50, -0.14], [0.50, -0.14], [-0.50, 0.14], [0.50, 0.14]].forEach(function (p) {
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.010, 0.14, 12), brassMat);
          leg.position.set(p[0], 0.07, p[1]); credGrp.add(leg);
        });
        const vase = new THREE.Mesh(new THREE.LatheGeometry([
          new THREE.Vector2(0.0, 0), new THREE.Vector2(0.065, 0.01), new THREE.Vector2(0.09, 0.10),
          new THREE.Vector2(0.048, 0.22), new THREE.Vector2(0.056, 0.26)
        ], 20), new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.48 }));
        vase.position.set(-0.34, 0.85, 0.02); vase.castShadow = true; credGrp.add(vase);
        const stemMat = new THREE.MeshStandardMaterial({ color: 0x6f7c62, roughness: 0.72 });
        for (let s = 0; s < 5; s++) {
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.34 + (s % 3) * 0.06, 6), stemMat);
          st.position.set(-0.34 + (s - 2) * 0.02, 1.12, 0.02 + ((s % 2) - 0.5) * 0.03);
          st.rotation.set((s % 3 - 1) * 0.14, 0, (s - 2) * 0.12); credGrp.add(st);
        }
        const book1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.032, 0.18), new THREE.MeshStandardMaterial({ color: 0x2d4a4c, roughness: 0.78 }));
        book1.position.set(0.26, 0.868, 0.02); book1.rotation.y = 0.08; credGrp.add(book1);
        const book2 = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.024, 0.16), new THREE.MeshStandardMaterial({ color: 0xc2b29b, roughness: 0.82 }));
        book2.position.set(0.27, 0.896, 0.01); book2.rotation.y = -0.10; credGrp.add(book2);

        const clk = makeLiveClockTexture();
        bkkAnim.clockCtx = clk.ctx; bkkAnim.clockTex = clk.tex;
        drawLiveClock(clk.ctx, clk.tex);
        const clockBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.11, 0.045), bronzeMat);
        clockBody.position.set(-0.02, 0.905, -0.02); clockBody.rotation.y = 0.12;
        const clockFace = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.095), new THREE.MeshBasicMaterial({ map: clk.tex }));
        clockFace.position.z = 0.024; clockBody.add(clockFace); credGrp.add(clockBody);

        credGrp.position.set(-0.45, 0, -1.94); room.add(credGrp);

        // 5. Door + Privacy Glass + Closer (Clean door without signage)
        const doorGrp = new THREE.Group();
        const frameMat = new THREE.MeshStandardMaterial({ color: 0x3b3129, roughness: 0.52 });
        const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.18, 0.06), new THREE.MeshStandardMaterial({ color: 0x8a6d52, roughness: 0.56 }));
        doorLeaf.position.set(0, 1.09, -0.01); doorLeaf.receiveShadow = true; doorGrp.add(doorLeaf);
        [-0.54, 0.54].forEach(function (dx) {
          const df = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.24, 0.16), frameMat); df.position.set(dx, 1.12, 0); doorGrp.add(df);
        });
        const dTop = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 0.16), frameMat); dTop.position.set(0, 2.24, 0); doorGrp.add(dTop);
        const frostGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 1.48), new THREE.MeshPhysicalMaterial({ color: 0xe6edf5, roughness: 0.30, transparent: true, opacity: 0.84 }));
        frostGlass.position.set(-0.22, 1.18, 0.025); doorGrp.add(frostGlass);
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.06), brassMat); handle.position.set(-0.36, 0.98, 0.05); doorGrp.add(handle);
        const closer = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.055, 0.055), closerMat); closer.position.set(0.14, 2.08, 0.05); doorGrp.add(closer);
        doorGrp.position.set(1.08, 0, -2.18); room.add(doorGrp);

        // 6. Curtain Wall Window (-X) Facing Victory Monument + Dual Pleated Drapes + Subtle Sunbeam
        const mullMat = new THREE.MeshStandardMaterial({ color: 0x262422, roughness: 0.36, metalness: 0.65 });
        const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(7.0, 3.06), new THREE.MeshPhysicalMaterial({ color: 0xedf5ff, roughness: 0.05, metalness: 0.05, clearcoat: 0.8, transparent: true, opacity: 0.08, depthWrite: false }));
        glassPane.rotation.y = Math.PI / 2; glassPane.position.set(windowX, 1.53, 0.3); room.add(glassPane);
        [-2.1, -0.45, 1.2, 2.85].forEach(function (zPos) {
          const vb = new THREE.Mesh(new THREE.BoxGeometry(0.085, 3.08, 0.075), mullMat); vb.position.set(windowX, 1.54, zPos); vb.castShadow = true; room.add(vb);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(0.02, 3.08, 0.09), bronzeMat); cap.position.set(windowX + 0.045, 1.54, zPos); room.add(cap);
        });
        [0.04, 1.05, 3.04].forEach(function (yPos) {
          const hb = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.065, 7.0), mullMat); hb.position.set(windowX, yPos, 0.3); room.add(hb);
        });
        const makePleatedDrape = function (w, col, op) {
          const geo = new THREE.PlaneGeometry(w, 2.98, 24, 6);
          const pos = geo.attributes.position;
          for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 26.0) * 0.036);
          geo.computeVertexNormals();
          const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.92, transparent: op < 1, opacity: op, side: THREE.DoubleSide }));
          m.rotation.y = Math.PI / 2; return m;
        };
        const sheerDrape = makePleatedDrape(0.95, 0xf6efe4, 0.62); sheerDrape.position.set(windowX + 0.09, 1.53, -1.68); room.add(sheerDrape);
        const linenDrape = makePleatedDrape(0.42, 0x8e7c69, 1.0); linenDrape.position.set(windowX + 0.14, 1.53, -1.96); linenDrape.castShadow = true; room.add(linenDrape);

        const beamMat = new THREE.ShaderMaterial({
          transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
          uniforms: { uColor: { value: new THREE.Color(0xfff0d4) }, uOpacity: { value: 0.044 } },
          vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
          fragmentShader:
            'uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;\n' +
            'void main(){\n' +
            '  float s = max(0.0001, sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265));\n' +
            '  float edge = pow(s, 1.85);\n' +
            '  float fade = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.35, 1.0, vUv.y));\n' +
            '  gl_FragColor = vec4(uColor, edge * fade * uOpacity);\n' +
            '}'
        });
        const sunBeam = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 4.3), beamMat);
        sunBeam.position.set(-1.1, 1.55, 0.1); sunBeam.rotation.set(0.18, 0.45, -0.58); room.add(sunBeam);

        // 7. Floor Lamp + Botanical 3D Fiddle-Leaf Fig Tree
        const lampGrp = new THREE.Group();
        const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.032, 28), travMat); lBase.position.y = 0.016; lampGrp.add(lBase);
        const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 1.62, 16), brassMat); lPole.position.y = 0.82; lPole.castShadow = true; lampGrp.add(lPole);
        const lShade = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.24, 0.32, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xf7e7cc, emissive: new THREE.Color(0xffc985), emissiveIntensity: 0.72, roughness: 0.85, side: THREE.DoubleSide }));
        lShade.position.y = 1.66; lampGrp.add(lShade); lampGrp.position.set(2.15, 0, -1.70); room.add(lampGrp);

        const realTree = buildBotanicalTree(brassMat);
        realTree.position.set(treeWorldPos.x, 0, treeWorldPos.z); room.add(realTree);

        // 8. Genuine Stitched Leather Swivel Chair (Auto-Fit under Nicha's SkinnedMesh hips)
        const leatherMat = new THREE.MeshStandardMaterial({
          color: 0xffffff, map: leather.map, bumpMap: leather.bumpMap, bumpScale: 0.015,
          roughness: 0.50, metalness: 0.06
        });
        const chairGrp = new THREE.Group();
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 4;
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.024, 0.038), brassMat);
          leg.position.set(0, 0.026, 0); leg.rotation.y = a;
          leg.castShadow = true; leg.receiveShadow = true; chairGrp.add(leg);
          const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.014, 14), closerMat);
          pad.position.set(Math.cos(a) * 0.27, 0.007, Math.sin(a) * 0.27); chairGrp.add(pad);
          const pad2 = pad.clone(); pad2.position.set(-Math.cos(a) * 0.27, 0.007, -Math.sin(a) * 0.27); chairGrp.add(pad2);
        }
        const stemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.0, 24), brassMat);
        stemMesh.position.y = 0.22; stemMesh.scale.y = 0.40; stemMesh.castShadow = true;
        chairGrp.add(stemMesh);

        const seatGrp = new THREE.Group();
        seatGrp.position.y = 0.44;
        const seatCushion = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.30, 0.085, 36), leatherMat);
        seatCushion.scale.set(1.06, 1.0, 1.08); seatCushion.position.set(0, -0.0425, 0.02);
        seatCushion.castShadow = true; seatCushion.receiveShadow = true; seatGrp.add(seatCushion);

        const seatPiping = new THREE.Mesh(
          new THREE.TorusGeometry(0.332, 0.009, 10, 42),
          new THREE.MeshStandardMaterial({ color: 0x3f2b20, roughness: 0.45 })
        );
        seatPiping.rotation.x = Math.PI / 2; seatPiping.scale.set(1.06, 1.08, 1.0);
        seatPiping.position.set(0, -0.005, 0.02); seatGrp.add(seatPiping);

        const backMat = leatherMat.clone(); backMat.side = THREE.DoubleSide;
        const backShell = new THREE.Mesh(
          new THREE.CylinderGeometry(0.35, 0.33, 0.64, 32, 1, true, Math.PI * 0.62, Math.PI * 0.76),
          backMat
        );
        backShell.position.set(0, 0.27, -0.02); backShell.castShadow = true; backShell.receiveShadow = true; seatGrp.add(backShell);

        const backTrim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.358, 0.338, 0.64, 32, 1, true, Math.PI * 0.64, Math.PI * 0.72),
          walnutMat
        );
        backTrim.position.set(0, 0.27, -0.024); seatGrp.add(backTrim);

        const lumbar = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 18), leatherMat);
        lumbar.scale.set(1.24, 0.56, 0.40); lumbar.position.set(0, 0.16, -0.22);
        lumbar.castShadow = true; lumbar.receiveShadow = true; seatGrp.add(lumbar);

        chairGrp.add(seatGrp); room.add(chairGrp);
        chairRig.group = chairGrp; chairRig.seatGroup = seatGrp; chairRig.stemMesh = stemMesh;

        // 9. 2-Tier Travertine Coffee Table + Ceramic Coffee Set + Tissue Box + Notepad
        const tableGrp = new THREE.Group();
        const tTop = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.030, 0.48), travMat); tTop.position.y = 0.485; tTop.castShadow = true; tTop.receiveShadow = true; tableGrp.add(tTop);
        const tShelf = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.020, 0.40), walnutMat); tShelf.position.y = 0.18; tShelf.receiveShadow = true; tableGrp.add(tShelf);
        [[-0.37, -0.20], [0.37, -0.20], [-0.37, 0.20], [0.37, 0.20]].forEach(function (p) {
          const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.48, 14), brassMat); tl.position.set(p[0], 0.24, p[1]); tl.castShadow = true; tableGrp.add(tl);
        });
        const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.16, 0.012, 28), brassMat); tray.position.set(-0.16, 0.506, 0.02); tray.receiveShadow = true; tableGrp.add(tray);
        const tBox = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.088, 0.115), new THREE.MeshStandardMaterial({ color: 0xe3dcd0, roughness: 0.72 }));
        tBox.position.set(0.20, 0.544, -0.02); tBox.rotation.y = -0.18; tBox.castShadow = true; tableGrp.add(tBox);
        const tSlot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.006, 0.022), bronzeMat); tSlot.position.set(0.20, 0.589, -0.02); tSlot.rotation.y = -0.18; tableGrp.add(tSlot);
        const tPlume = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.085, 10), new THREE.MeshStandardMaterial({ color: 0xfcfcf9, roughness: 0.92, side: THREE.DoubleSide }));
        tPlume.position.set(0.20, 0.618, -0.02); tPlume.rotation.set(0.12, 0.3, 0.24); tableGrp.add(tPlume);

        const ceramicMat = new THREE.MeshPhysicalMaterial({ color: 0xf4eee6, roughness: 0.26, metalness: 0.02, clearcoat: 0.55, clearcoatRoughness: 0.20 });
        const coffeeLiqMat = new THREE.MeshPhysicalMaterial({ color: 0x3a2012, roughness: 0.14, metalness: 0.02, clearcoat: 0.85, clearcoatRoughness: 0.12 });
        const cremaMat = new THREE.MeshStandardMaterial({ color: 0x8f5d36, roughness: 0.38 });

        const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.048, 0.010, 28), ceramicMat);
        saucer.position.set(-0.12, 0.517, 0.05); saucer.castShadow = true; saucer.receiveShadow = true; tableGrp.add(saucer);
        const coffeeMug = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.031, 0.076, 26), ceramicMat);
        coffeeMug.position.set(-0.12, 0.558, 0.05); coffeeMug.castShadow = true; coffeeMug.receiveShadow = true; tableGrp.add(coffeeMug);
        const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 10, 22, Math.PI * 1.15), ceramicMat);
        mugHandle.position.set(-0.081, 0.558, 0.05); mugHandle.rotation.z = -Math.PI * 0.58; mugHandle.castShadow = true; tableGrp.add(mugHandle);
        const coffeeTop = new THREE.Mesh(new THREE.CircleGeometry(0.036, 24), coffeeLiqMat);
        coffeeTop.rotation.x = -Math.PI / 2; coffeeTop.position.set(-0.12, 0.594, 0.05); tableGrp.add(coffeeTop);
        const cremaRing = new THREE.Mesh(new THREE.RingGeometry(0.022, 0.035, 24), cremaMat);
        cremaRing.rotation.x = -Math.PI / 2; cremaRing.position.set(-0.12, 0.595, 0.05); tableGrp.add(cremaRing);

        const serverGlassMat = new THREE.MeshPhysicalMaterial({ color: 0xdfd5c8, roughness: 0.08, clearcoat: 1.0, transparent: true, opacity: 0.42, side: THREE.DoubleSide });
        const coffeeServer = new THREE.Mesh(new THREE.LatheGeometry([
          new THREE.Vector2(0.0, 0), new THREE.Vector2(0.046, 0.004), new THREE.Vector2(0.050, 0.052),
          new THREE.Vector2(0.034, 0.110), new THREE.Vector2(0.038, 0.126)
        ], 22), serverGlassMat);
        coffeeServer.position.set(-0.23, 0.512, -0.04); coffeeServer.castShadow = true; tableGrp.add(coffeeServer);
        const serverFill = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.046, 0.056, 20), coffeeLiqMat);
        serverFill.position.set(-0.23, 0.542, -0.04); tableGrp.add(serverFill);
        const serverLid = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.034, 0.012, 20), bronzeMat);
        serverLid.position.set(-0.23, 0.640, -0.04); tableGrp.add(serverLid);
        const serverKnob = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 10), brassMat);
        serverKnob.position.set(-0.23, 0.652, -0.04); tableGrp.add(serverKnob);
        const serverHandle = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.005, 8, 18, Math.PI), bronzeMat);
        serverHandle.position.set(-0.272, 0.580, -0.04); serverHandle.rotation.z = Math.PI * 0.5; tableGrp.add(serverHandle);

        const notepad = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.016, 0.30), new THREE.MeshStandardMaterial({ color: 0x263544, roughness: 0.68 }));
        notepad.position.set(0.05, 0.198, 0.0); notepad.rotation.y = 0.22; tableGrp.add(notepad);
        const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 8), brassMat);
        pen.rotation.z = Math.PI / 2; pen.rotation.y = 0.38; pen.position.set(0.06, 0.210, 0.02); tableGrp.add(pen);
        tableGrp.position.set(0.02, 0, 0.90); room.add(tableGrp);

        const steamGeo = new THREE.SphereGeometry(0.018, 8, 6);
        for (let i = 0; i < 4; i++) {
          const sm = new THREE.Mesh(steamGeo, new THREE.MeshBasicMaterial({ color: 0xfff5e8, transparent: true, opacity: 0.16, depthWrite: false }));
          sm.position.set(-0.10, 0.62, 0.95); sm.userData.phase = i * 0.25;
          room.add(sm); bkkAnim.steam.push(sm);
        }

        // =========================================================================
        // 10. วิวภายนอกหน้าต่าง: มุมมองจากอาคารอุบัติเหตุฉุกเฉิน โรงพยาบาลราชวิถี
        //     มองออกไปเห็นอนุสาวรีย์ชัยสมรภูมิ, วงเวียนรถสัญจร, สวนสีเขียว,
        //     ทางยกระดับโค้งรถไฟฟ้า BTS 2 ขบวน และอาคารโดยรอบอนุสาวรีย์ชัยฯ
        // =========================================================================
        const vista = new THREE.Group();
        const vmX = bkkAnim.rbCenterX;   // -36.5
        const vmZ = bkkAnim.rbCenterZ;   // -3.2
        const gndY = -12.5;              // ระดับพื้นถนนวงเวียนเมื่อมองจากชั้นบนของอาคารอุบัติเหตุฉุกเฉิน รพ.ราชวิถี

        // 10.1 ท้องฟ้าสดใสช่วงบ่าย + เมฆลอยนุ่มนวล
        vista.add(new THREE.Mesh(
          new THREE.SphereGeometry(175, 36, 22),
          new THREE.MeshBasicMaterial({ map: makeVictoryMonumentSkyTex(), side: THREE.BackSide, fog: false })
        ));

        const clMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false });
        for (let i = 0; i < 9; i++) {
          const cl = new THREE.Group();
          for (let b = 0; b < 4; b++) {
            const pf = new THREE.Mesh(new THREE.SphereGeometry(2.8 + (b % 3) * 1.0, 12, 8), clMat);
            pf.scale.set(2.8, 0.45, 1.15); pf.position.set((b - 1.5) * 2.8, (b % 2) * 0.45, (b % 2) * 0.65); cl.add(pf);
          }
          cl.position.set(-68 - (i % 4) * 14, 16 + (i % 4) * 4.5, -42 + i * 10);
          cl.userData.speed = 0.16 + (i % 3) * 0.07;
          vista.add(cl); bkkAnim.clouds.push(cl);
        }

        // 10.2 พื้นเมือง + ถนนวงเวียนอนุสาวรีย์ชัยสมรภูมิ + แนวทางเดินและร่มไม้หน้ารพ.ราชวิถี
        const concMat = new THREE.MeshStandardMaterial({ color: 0x9c9890, roughness: 0.86 });
        const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x3b4047, roughness: 0.90 });
        const stoneCreamMat = new THREE.MeshStandardMaterial({ map: makeMonumentStoneTexture(false), roughness: 0.72 });
        const stonePlaqueMat = new THREE.MeshStandardMaterial({ map: makeMonumentStoneTexture(true), roughness: 0.70 });
        const stoneDarkMat = new THREE.MeshStandardMaterial({ color: 0x7d7a72, roughness: 0.78 });
        const statueBronzeMat = new THREE.MeshStandardMaterial({ color: 0x464844, roughness: 0.44, metalness: 0.48 });
        const grassMat = new THREE.MeshStandardMaterial({ color: 0x457c3a, roughness: 0.92 });
        const whiteFenceMat = new THREE.MeshStandardMaterial({ color: 0xedeae2, roughness: 0.56 });
        const darkTrim = new THREE.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.48, metalness: 0.42 });

        const cityPlane = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ color: 0x5c6064, roughness: 0.95 }));
        cityPlane.rotation.x = -Math.PI / 2; cityPlane.position.set(-60, gndY - 0.12, 0); vista.add(cityPlane);

        // ถนนวงเวียน (Roundabout Asphalt Ring) + เส้นขอบฟุตปาธขาว-ดำ
        const roadRing = new THREE.Mesh(new THREE.RingGeometry(12.2, 21.5, 56), asphaltMat);
        roadRing.rotation.x = -Math.PI / 2; roadRing.position.set(vmX, gndY + 0.02, vmZ); vista.add(roadRing);

        // เส้นแบ่งเลนสีขาวประรอบวงเวียน
        const laneDashMat = new THREE.MeshBasicMaterial({ color: 0xe5e7eb, side: THREE.DoubleSide });
        for (let d = 0; d < 32; d++) {
          const ang = (d / 32) * Math.PI * 2;
          const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 1.5), laneDashMat);
          dash.rotation.x = -Math.PI / 2;
          dash.rotation.z = -ang;
          dash.position.set(vmX + Math.cos(ang) * 16.8, gndY + 0.05, vmZ + Math.sin(ang) * 16.8);
          vista.add(dash);
        }

        // ถนนราชวิถีและพหลโยธินเชื่อมเข้าวงเวียน
        [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].forEach(function (a) {
          const spokeRoad = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 56), asphaltMat);
          spokeRoad.rotation.x = -Math.PI / 2;
          spokeRoad.rotation.z = a;
          spokeRoad.position.set(vmX + Math.sin(a) * 44, gndY + 0.01, vmZ + Math.cos(a) * 44);
          vista.add(spokeRoad);
        });

        // แนวต้นไม้ใหญ่เขียวชอุ่มริมถนนหน้ารพ.ราชวิถี (ตามภาพอาคารอุบัติเหตุฉุกเฉิน) + รอบวงเวียน
        const treeTrunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.28, 2.6, 7), new THREE.MeshStandardMaterial({ color: 0x4d3a2a, roughness: 0.92 }), 36);
        const treeCanopyInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.75, 1), new THREE.MeshStandardMaterial({ color: 0x2e6432, roughness: 0.86 }), 36);
        const tdum = new THREE.Object3D();
        let tIdx = 0;
        // แถวต้นไม้หน้ารพ.ราชวิถี (ด้านใกล้หน้าต่าง x = -11 ถึง -15)
        for (let k = 0; k < 14 && tIdx < 36; k++) {
          const tz = -22 + k * 3.4, tx = -12.5 - (k % 2) * 1.8, sc = 0.85 + (k % 3) * 0.16;
          tdum.position.set(tx, gndY + 1.3, tz); tdum.scale.set(sc, sc, sc); tdum.rotation.set(0, k * 0.8, 0); tdum.updateMatrix();
          treeTrunkInst.setMatrixAt(tIdx, tdum.matrix);
          tdum.position.set(tx, gndY + 3.4 + sc * 0.4, tz); tdum.scale.set(sc * 1.25, sc * 0.92, sc * 1.25); tdum.updateMatrix();
          treeCanopyInst.setMatrixAt(tIdx, tdum.matrix);
          tIdx++;
        }
        // ไม้พุ่มและต้นไม้ประดับรอบเกาะกลางและมุมถนนอนุสาวรีย์ฯ
        for (let k = 0; k < 22 && tIdx < 36; k++) {
          const ang = (k / 22) * Math.PI * 2;
          const rad = (k % 3 === 0) ? 10.6 : 23.2;
          const sc = (k % 3 === 0) ? 0.55 : (0.95 + (k % 4) * 0.15);
          const tx = vmX + Math.cos(ang) * rad, tz = vmZ + Math.sin(ang) * rad;
          tdum.position.set(tx, gndY + 1.1 * sc, tz); tdum.scale.set(sc, sc, sc); tdum.rotation.set(0, ang, 0); tdum.updateMatrix();
          treeTrunkInst.setMatrixAt(tIdx, tdum.matrix);
          tdum.position.set(tx, gndY + 2.8 * sc, tz); tdum.scale.set(sc * 1.2, sc * 0.85, sc * 1.2); tdum.updateMatrix();
          treeCanopyInst.setMatrixAt(tIdx, tdum.matrix);
          tIdx++;
        }
        treeTrunkInst.instanceMatrix.needsUpdate = true;
        treeCanopyInst.instanceMatrix.needsUpdate = true;
        vista.add(treeTrunkInst); vista.add(treeCanopyInst);

        // 10.3 อนุสาวรีย์ชัยสมรภูมิ (Victory Monument 3D Hero Landmark)
        const monGrp = new THREE.Group();
        monGrp.position.set(vmX, gndY, vmZ);

        // เกาะกลางสวนหญ้าสีเขียว + รั้วเสาสีขาวรอบเกาะกลาง
        const islandCurb = new THREE.Mesh(new THREE.CylinderGeometry(12.2, 12.4, 0.35, 48), concMat);
        islandCurb.position.y = 0.175; monGrp.add(islandCurb);
        const lawnDisc = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 11.6, 0.38, 48), grassMat);
        lawnDisc.position.y = 0.20; monGrp.add(lawnDisc);

        // เสารั้วสีขาวประดับรอบสนามหญ้า (32 เสา + ราวรั้ววงกลม)
        for (let f = 0; f < 32; f++) {
          const fa = (f / 32) * Math.PI * 2;
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 0.24), whiteFenceMat);
          post.position.set(Math.cos(fa) * 11.4, 0.85, Math.sin(fa) * 11.4); monGrp.add(post);
        }
        const fenceRail = new THREE.Mesh(new THREE.TorusGeometry(11.4, 0.06, 6, 48), whiteFenceMat);
        fenceRail.rotation.x = Math.PI / 2; fenceRail.position.y = 1.02; monGrp.add(fenceRail);

        // ลานขั้นบันไดหินอ่อนวงกลม 3 ชั้น
        const step1 = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 10.2, 0.55, 36), stoneCreamMat); step1.position.y = 0.65; monGrp.add(step1);
        const step2 = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 9.1, 0.55, 36), stoneCreamMat); step2.position.y = 1.20; monGrp.add(step2);
        const step3 = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 8.0, 0.60, 36), stoneCreamMat); step3.position.y = 1.78; monGrp.add(step3);

        // ห้องโถงฐานแปดเหลี่ยมพร้อมแผ่นจารึกรายชื่อผู้กล้า
        const lowerDrum = new THREE.Mesh(new THREE.CylinderGeometry(6.3, 6.5, 3.0, 10), stonePlaqueMat);
        lowerDrum.position.y = 3.55; monGrp.add(lowerDrum);
        const lowerCornice = new THREE.Mesh(new THREE.CylinderGeometry(6.65, 6.45, 0.42, 10), whiteFenceMat);
        lowerCornice.position.y = 5.18; monGrp.add(lowerCornice);

        // แท่นฐานชั้นกลาง (ทรงแปดเหลี่ยมเรียงหินสีทราย)
        const midBase = new THREE.Mesh(new THREE.CylinderGeometry(4.7, 5.4, 1.95, 10), stoneCreamMat);
        midBase.position.y = 6.32; monGrp.add(midBase);
        const upperPedestal = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.8, 3.2, 10), stoneDarkMat);
        upperPedestal.position.y = 8.85; monGrp.add(upperPedestal);

        // ประติมากรรมรูปหล่อ 5 เหล่า (ทหารบก, ทหารเรือ, ทหารอากาศ, ตำรวจ, พลเรือน) ยืนรอบแท่น 5 ทิศ
        for (let st = 0; st < 5; st++) {
          const sa = (st / 5) * Math.PI * 2 + 0.15;
          const stGrp = new THREE.Group();
          const stPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.75, 1.15), stoneDarkMat);
          stPlinth.position.y = 0.375; stGrp.add(stPlinth);
          const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.36, 1.45, 8), statueBronzeMat);
          torso.position.y = 1.65; stGrp.add(torso);
          const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.95, 8), statueBronzeMat);
          legs.position.y = 1.05; stGrp.add(legs);
          const headSt = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), statueBronzeMat);
          headSt.position.y = 2.55; stGrp.add(headSt);
          stGrp.position.set(Math.cos(sa) * 3.85, 7.25, Math.sin(sa) * 3.85);
          stGrp.rotation.y = -sa + Math.PI * 0.5;
          monGrp.add(stGrp);
        }

        // ยอดเสาอนุสาวรีย์ชัยสมรภูมิทรงดาบปลายปืน 5 แฉก สูงสง่าขึ้นสู่ท้องฟ้า
        const obeliskCore = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 2.15, 19.5, 5), stoneDarkMat);
        obeliskCore.position.y = 20.1; monGrp.add(obeliskCore);

        // สันครีบดาบปลายปืน 5 ด้านรอบแกนกลาง + ปลายแหลมทรงโค้ง
        for (let r = 0; r < 5; r++) {
          const ra = (r / 5) * Math.PI * 2;
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.42, 19.2, 1.15), stoneCreamMat);
          rib.position.set(Math.cos(ra) * 1.12, 19.8, Math.sin(ra) * 1.12);
          rib.rotation.y = -ra + Math.PI * 0.5;
          rib.rotation.x = 0.068;
          monGrp.add(rib);
        }
        const obeliskTip = new THREE.Mesh(new THREE.ConeGeometry(0.74, 3.2, 5), stoneDarkMat);
        obeliskTip.position.y = 31.3; monGrp.add(obeliskTip);

        vista.add(monGrp);

        // 10.4 ทางยกระดับโค้งรถไฟฟ้า BTS อนุสาวรีย์ชัยสมรภูมิ (โค้งโอบด้านหลังอนุสาวรีย์ฯ ตามภาพตัวอย่างที่ 2!)
        const btsY = gndY + 6.9;
        const btsCurvePts = [
          new THREE.Vector3(vmX - 18, btsY, vmZ - 58),
          new THREE.Vector3(vmX - 24, btsY, vmZ - 26),
          new THREE.Vector3(vmX - 24, btsY, vmZ + 2),
          new THREE.Vector3(vmX - 17, btsY, vmZ + 28),
          new THREE.Vector3(vmX - 4,  btsY, vmZ + 56)
        ];
        const btsCurve = new THREE.CatmullRomCurve3(btsCurvePts);
        bkkAnim.btsCurve = btsCurve;

        // คานทางยกระดับโค้ง BTS + ราวกันตก
        const btsBeamGeo = new THREE.TubeGeometry(btsCurve, 48, 1.35, 6, false);
        const btsBeam = new THREE.Mesh(btsBeamGeo, concMat);
        btsBeam.scale.set(1.0, 0.42, 1.0);
        btsBeam.position.y = btsY * (1 - 0.42) - 0.45;
        vista.add(btsBeam);

        // เสาตอม่อ BTS เรียงตามแนวโค้ง
        const ptTmp = new THREE.Vector3();
        for (let p = 0; p <= 10; p++) {
          btsCurve.getPointAt(p / 10, ptTmp);
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 7.6, 1.5), concMat);
          pillar.position.set(ptTmp.x, gndY + 3.6, ptTmp.z);
          vista.add(pillar);
        }

        // หลังคาสถานีรถไฟฟ้า BTS อนุสาวรีย์ชัยสมรภูมิ (ด้านขวาของแนวโค้ง)
        const stnPos = btsCurve.getPointAt(0.76);
        const stnTan = btsCurve.getTangentAt(0.76);
        const stnGrp = new THREE.Group();
        const stnRoof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 16.0), new THREE.MeshStandardMaterial({ color: 0xdbe3ec, roughness: 0.45, metalness: 0.30 }));
        stnRoof.position.y = 3.2; stnGrp.add(stnRoof);
        const stnLight = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 14.5), ledWarmMat);
        stnLight.position.y = 2.98; stnGrp.add(stnLight);
        [-6.5, 0, 6.5].forEach(function (sz) {
          const cL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 8), darkTrim); cL.position.set(-2.2, 1.6, sz); stnGrp.add(cL);
          const cR = cL.clone(); cR.position.x = 2.2; stnGrp.add(cR);
        });
        stnGrp.position.set(stnPos.x, btsY + 0.1, stnPos.z);
        stnGrp.rotation.y = Math.atan2(stnTan.x, stnTan.z);
        vista.add(stnGrp);

        // ขบวนรถไฟฟ้า BTS 2 ขบวนวิ่งสวนกันตามแนวโค้งด้านหลังอนุสาวรีย์ฯ
        const buildBtsTrain = function () {
          const tr = new THREE.Group();
          const bW = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.30, metalness: 0.18 });
          const sB = new THREE.MeshStandardMaterial({ color: 0x164a8a, roughness: 0.38 });
          const sR = new THREE.MeshStandardMaterial({ color: 0xc93038, roughness: 0.38 });
          const wL = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.32, 0.45, 0.62) });
          for (let c = 0; c < 4; c++) {
            const car = new THREE.Group();
            const hull = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.48, 3.85), bW); hull.position.y = 0.74; car.add(hull);
            const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.16, 3.86), sB); b1.position.y = 0.42; car.add(b1);
            const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.08, 3.86), sR); b2.position.y = 0.56; car.add(b2);
            const wb = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.48, 3.45), wL); wb.position.y = 0.96; car.add(wb);
            car.position.z = (c - 1.5) * 4.05; tr.add(car);
          }
          return tr;
        };
        bkkAnim.trainA = buildBtsTrain(); vista.add(bkkAnim.trainA);
        bkkAnim.trainB = buildBtsTrain(); vista.add(bkkAnim.trainB);

        // 10.5 รถยนต์และรถเมล์สีน้ำเงินวิ่งวนรอบวงเวียนอนุสาวรีย์ชัยสมรภูมิ (ตามภาพตัวอย่างทั้ง 2 รูป!)
        const carInstGeo = new THREE.BoxGeometry(1.15, 0.78, 2.35);
        const carInstMat = new THREE.MeshStandardMaterial({ color: 0xd8dee6, roughness: 0.35, metalness: 0.45 });
        const busInstGeo = new THREE.BoxGeometry(1.55, 1.85, 5.20);
        const busInstMat = new THREE.MeshStandardMaterial({ color: 0x1d5fd1, roughness: 0.38, metalness: 0.20 });
        bkkAnim.rbCarsMesh = new THREE.InstancedMesh(carInstGeo, carInstMat, 14);
        bkkAnim.rbBusesMesh = new THREE.InstancedMesh(busInstGeo, busInstMat, 4);
        for (let i = 0; i < 14; i++) {
          bkkAnim.rbCarData.push({
            angle: (i / 14) * Math.PI * 2,
            radius: 14.0 + (i % 3) * 2.1,
            speed: 0.11 + (i % 4) * 0.025
          });
        }
        for (let i = 0; i < 4; i++) {
          bkkAnim.rbBusData.push({
            angle: (i / 4) * Math.PI * 2 + 0.4,
            radius: 19.2,
            speed: 0.085 + (i % 2) * 0.015
          });
        }
        vista.add(bkkAnim.rbCarsMesh);
        vista.add(bkkAnim.rbBusesMesh);

        // 10.6 อาคารและตึกสูงล้อมรอบอนุสาวรีย์ชัยสมรภูมิ (ฝั่งพญาไท / ดินแดง / เซ็นจูรี / เซ็นเตอร์วัน)
        const beaconMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.25, 0.18) });
        bkkAnim.beaconMats.push(beaconMat);

        const facadePool = [
          makeVictoryAreaBuildingTextures('#dce2e8', '#4f7494', 5, 14, 1),
          makeVictoryAreaBuildingTextures('#cfc8bc', '#3e5d78', 6, 16, 2),
          makeVictoryAreaBuildingTextures('#e2dfd9', '#4a6b8a', 4, 12, 3),
          makeVictoryAreaBuildingTextures('#b8c2cc', '#365068', 5, 18, 4)
        ].map(function (fx) {
          return new THREE.MeshStandardMaterial({
            map: fx.map,
            emissive: new THREE.Color(1, 0.96, 0.90),
            emissiveMap: fx.emissiveMap,
            emissiveIntensity: 0.35,
            roughnessMap: fx.roughnessMap,
            roughness: 0.46,
            metalness: 0.22
          });
        });

        [
          { x: -72, z: -26, w: 12, h: 36, d: 11, matIdx: 0, spire: true },
          { x: -76, z: -8,  w: 14, h: 28, d: 12, matIdx: 1 },
          { x: -74, z: 14,  w: 13, h: 38, d: 12, matIdx: 3, spire: true },
          { x: -64, z: 32,  w: 12, h: 30, d: 12, matIdx: 2 },
          { x: -58, z: -38, w: 13, h: 32, d: 11, matIdx: 2 },
          { x: -38, z: -42, w: 14, h: 22, d: 11, matIdx: 1 },
          { x: -34, z: 34,  w: 15, h: 24, d: 12, matIdx: 0 },
          { x: -86, z: 3,   w: 14, h: 44, d: 14, matIdx: 3, spire: true },
          { x: -82, z: -36, w: 13, h: 34, d: 12, matIdx: 0 },
          { x: -80, z: 30,  w: 13, h: 35, d: 12, matIdx: 1 }
        ].forEach(function (t) {
          const bldg = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), facadePool[t.matIdx % facadePool.length]);
          const roofY = gndY + t.h;
          bldg.position.set(t.x, gndY + t.h * 0.5, t.z); vista.add(bldg);
          const parapet = new THREE.Mesh(new THREE.BoxGeometry(t.w + 0.3, 0.7, t.d + 0.3), darkTrim);
          parapet.position.set(t.x, roofY + 0.35, t.z); vista.add(parapet);
          if (t.spire) {
            const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.28, 7.2, 8), darkTrim); sp.position.set(t.x, roofY + 3.6, t.z); vista.add(sp);
            const bc = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), beaconMat); bc.position.set(t.x, roofY + 7.3, t.z); vista.add(bc);
          }
        });

        // 10.7 กลุ่มรายละเอียดขั้นสูงสุด WebGPU Ultra (เปิดอัตโนมัติบนอุปกรณ์แรง / ซ่อนอัตโนมัติบนเครื่องสเปกต่ำ)
        ultraExteriorGroup = new THREE.Group();
        ultraExteriorGroup.visible = state.effectiveGpuQuality === 'ultra';

        // (ก) ทางเดินลอยฟ้าสกายวอล์กอนุสาวรีย์ชัยสมรภูมิ (Elevated Pedestrian Skywalk Ring + หลังคาขาว + ตอม่อ)
        const skywalkY = gndY + 4.85;
        const skywalkDeck = new THREE.Mesh(
          new THREE.RingGeometry(21.4, 24.4, 48, 1, -Math.PI * 0.65, Math.PI * 1.42),
          concMat
        );
        skywalkDeck.rotation.x = -Math.PI / 2;
        skywalkDeck.position.set(vmX, skywalkY, vmZ);
        ultraExteriorGroup.add(skywalkDeck);

        const skywalkRoof = new THREE.Mesh(
          new THREE.RingGeometry(21.7, 24.1, 48, 1, -Math.PI * 0.65, Math.PI * 1.42),
          new THREE.MeshStandardMaterial({ color: 0xeaf0f6, roughness: 0.42, metalness: 0.16, side: THREE.DoubleSide })
        );
        skywalkRoof.rotation.x = -Math.PI / 2;
        skywalkRoof.position.set(vmX, skywalkY + 2.65, vmZ);
        ultraExteriorGroup.add(skywalkRoof);

        const skywalkRailMat = new THREE.MeshPhysicalMaterial({ color: 0xd9ecff, roughness: 0.14, transparent: true, opacity: 0.45, side: THREE.DoubleSide });
        const skywalkRail = new THREE.Mesh(
          new THREE.CylinderGeometry(21.45, 21.45, 1.05, 42, 1, true, -Math.PI * 0.15, Math.PI * 1.42),
          skywalkRailMat
        );
        skywalkRail.position.set(vmX, skywalkY + 0.55, vmZ);
        ultraExteriorGroup.add(skywalkRail);

        for (let sw = 0; sw <= 10; sw++) {
          const sa = -Math.PI * 0.65 + (sw / 10) * Math.PI * 1.42;
          const sx = vmX + Math.cos(sa) * 22.9, sz = vmZ + Math.sin(sa) * 22.9;
          const swPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.9, 8), concMat);
          swPillar.position.set(sx, gndY + 2.45, sz);
          ultraExteriorGroup.add(swPillar);
          const swPost = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.65, 6), darkTrim);
          swPost.position.set(sx, skywalkY + 1.32, sz);
          ultraExteriorGroup.add(swPost);
        }

        // (ข) ศาลาป้ายรถเมล์หลังคาเขียวหน้ารพ.ราชวิถี (ตามภาพอาคารอุบัติเหตุฉุกเฉิน) + เสาไฟรอบวงเวียน
        const shelterRoofMat = new THREE.MeshStandardMaterial({ color: 0x1f6b56, roughness: 0.46, metalness: 0.22 });
        [-11.5, -2.5, 6.5].forEach(function (bz) {
          const sh = new THREE.Group();
          const rf = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.16, 6.4), shelterRoofMat);
          rf.position.y = 2.65; sh.add(rf);
          [-2.8, 0, 2.8].forEach(function (pz) {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.65, 6), darkTrim);
            leg.position.set(0.8, 1.325, pz); sh.add(leg);
          });
          sh.position.set(-15.2, gndY, bz);
          ultraExteriorGroup.add(sh);
        });

        const lampHeadMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.65, 1.55, 1.25) });
        for (let lp = 0; lp < 12; lp++) {
          const la = (lp / 12) * Math.PI * 2;
          const lx = vmX + Math.cos(la) * 12.0, lz = vmZ + Math.sin(la) * 12.0;
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 5.4, 6), darkTrim);
          pole.position.set(lx, gndY + 2.7, lz); ultraExteriorGroup.add(pole);
          const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.22), lampHeadMat);
          head.position.set(lx + Math.cos(la) * 0.35, gndY + 5.35, lz + Math.sin(la) * 0.35);
          head.rotation.y = -la; ultraExteriorGroup.add(head);
        }

        // (ค) พานพุ่มประดับฐานอนุสาวรีย์ชัยสมรภูมิ + เสาธงชาติรอบลาน
        const urnMat = new THREE.MeshStandardMaterial({ color: 0x3f3c36, roughness: 0.45, metalness: 0.55 });
        for (let u = 0; u < 4; u++) {
          const ua = (u / 4) * Math.PI * 2 + Math.PI * 0.25;
          const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.34, 0.72, 12), urnMat);
          urn.position.set(vmX + Math.cos(ua) * 9.8, gndY + 2.45, vmZ + Math.sin(ua) * 9.8);
          ultraExteriorGroup.add(urn);
        }

        // (ง) แท็กซี่กรุงเทพฯ สีเขียว-เหลือง / ชมพู วิ่งวนรอบวงเวียนเพิ่มชีวิตชีวา
        const taxiGeo = new THREE.BoxGeometry(1.12, 0.82, 2.28);
        const taxiMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.34, metalness: 0.28 });
        bkkAnim.rbTaxisMesh = new THREE.InstancedMesh(taxiGeo, taxiMat, 8);
        for (let ti = 0; ti < 8; ti++) {
          bkkAnim.rbTaxiData.push({
            angle: (ti / 8) * Math.PI * 2 + 0.22,
            radius: 15.2 + (ti % 2) * 2.4,
            speed: 0.125 + (ti % 3) * 0.02
          });
        }
        ultraExteriorGroup.add(bkkAnim.rbTaxisMesh);

        // (จ) แลนด์มาร์กเส้นขอบฟ้ากรุงเทพฯ ระยะไกล: ตึกใบหยก 2 (ฝั่งประตูน้ำ-ราชปรารภ)
        const baiyokeGrp = new THREE.Group();
        const byTex = makeVictoryAreaBuildingTextures('#c4cdd6', '#3d5872', 6, 22, 19);
        const byMat = new THREE.MeshStandardMaterial({ map: byTex.map, roughness: 0.45, metalness: 0.28 });
        const byTower = new THREE.Mesh(new THREE.BoxGeometry(11.5, 58, 11.5), byMat);
        byTower.position.y = 29; baiyokeGrp.add(byTower);
        const byDeck = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.2, 3.2, 18), darkTrim);
        byDeck.position.y = 59.5; baiyokeGrp.add(byDeck);
        const byMast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.52, 14.5, 8), darkTrim);
        byMast.position.y = 68.0; baiyokeGrp.add(byMast);
        const byBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 8), beaconMat);
        byBeacon.position.y = 75.3; baiyokeGrp.add(byBeacon);
        baiyokeGrp.position.set(-108, gndY, 18);
        ultraExteriorGroup.add(baiyokeGrp);

        vista.add(ultraExteriorGroup);

        room.add(vista);
        scene.add(room);
      })();

      // --- Nicha Auto-Load (.GLB) + Safe Skin SSS + Chair Auto-Fit ---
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
        ponyRoot: null, ponyRelMat: null, ponyChain: [],
        fingerChains: [], headWorldPos: new THREE.Vector3(0, 1.16, 0.02)
      };

      const sim = {
        weights: {}, blink: 0, nextBlinkTs: 2.2, doubleBlink: false, curBlinkDur: 0.175,
        saccadeX: 0, saccadeY: 0, nextSaccadeTs: 1.8,
        avertActive: false, nextAvertTs: 2.6, avertEndTs: 0, avertDirX: -0.34, avertDirY: 0.28,
        gestureType: null, gestureStartTs: 0, gestureDur: 1.5,
        lookPropTarget: null, lookPropEndTs: 0,
        headPitch: 0, headYaw: 0, headRoll: 0,
        gazeHoldSign: 0, smoothRms: 0,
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
      controls.addEventListener('start', function () { camAnim = null; });

      function loadGlbBuffer(buf) {
        if (disposed || !buf) return;
        loader.parse(buf, '', function (gltf) {
          if (disposed) return;
          try {
            if (activeMixer) { activeMixer.stopAllAction(); activeMixer = null; }
            if (activeRoot) scene.remove(activeRoot);
            morphMeshes = []; corneaMats = [];
            tiaRig.head = null; tiaRig.ponyRoot = null; tiaRig.ponyChain = []; tiaRig.fingerChains = [];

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
              let hasFaceAlphaCard = false;
              let hasHairAlphaCard = false;
              const next = orig.map(function (m) {
                if (!m) return m;
                const ml = (m.name || '').toLowerCase();
                const all = ml + ' ' + low;
                if (ml.includes('hed_clr') || ml.includes('cornea') || ml.includes('eyeclear') || ml.includes('tear') || all.includes('lash') || ml.includes('hed_las') || all.includes('brow') || ml.includes('hed_brw')) {
                  hasFaceAlphaCard = true;
                }
                if (all.includes('hair') || all.includes('pony')) {
                  hasHairAlphaCard = true;
                }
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
                  // ลดความทึบและเงาคล้ำของขนตาบนเล็กน้อย เพื่อไม่ให้ขอบขนตาดูดำทึบเกินไป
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
              // ปิดการทอดเงาของแผ่นขนตา/คิ้ว/กระจกตา/ผมโปร่งใส เพื่อไม่ให้เงาสี่เหลี่ยมดำทับเปลือกตาและใต้คิ้ว
              if (hasFaceAlphaCard) {
                obj.castShadow = false;
                obj.receiveShadow = false;
              } else if (hasHairAlphaCard) {
                obj.castShadow = false;
              }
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

            let pelvis = null;
            const bones = [];
            root.traverse(function (o) {
              if (!o.isBone) return;
              bones.push(o);
              const lo = (o.name || '').toLowerCase();
              if (!pelvis && /^(root\.x|root[_-]?x|c_spine_01\.x|spine_01\.x|pelvis|hips)$/.test(lo)) pelvis = o;
              if (!tiaRig.head && /^(c_)?(def[-_.]?)?head([._-]?x|x)?$/.test(lo)) tiaRig.head = o;
              if (!tiaRig.ponyRoot && /^(hair_centerweight|ponytail_root|hair[-_.]?root)$/.test(lo)) tiaRig.ponyRoot = o;
            });
            if (!tiaRig.head) {
              tiaRig.head = bones.find(function (b) {
                const lo = (b.name || '').toLowerCase();
                return lo.includes('head') && !/(end|top|hair|pony|ctrl|wgt|ik|target|ref)/.test(lo);
              }) || null;
            }

            const hipPos = new THREE.Vector3(0, 0.52, 0);
            if (pelvis) pelvis.getWorldPosition(hipPos);
            if (tiaRig.head) {
              tiaRig.head.getWorldPosition(tiaRig.headWorldPos);
              tiaRig.headRestQ = tiaRig.head.quaternion.clone();
              const invHeadP = new THREE.Quaternion();
              if (tiaRig.head.parent) tiaRig.head.parent.getWorldQuaternion(invHeadP).invert();
              tiaRig.headAxes = {
                right: new THREE.Vector3(1, 0, 0).applyQuaternion(invHeadP).normalize(),
                up:    new THREE.Vector3(0, 1, 0).applyQuaternion(invHeadP).normalize(),
                fwd:   new THREE.Vector3(0, 0, 1).applyQuaternion(invHeadP).normalize()
              };
              if (tiaRig.ponyRoot) {
                tiaRig.ponyRelMat = new THREE.Matrix4().multiplyMatrices(tiaRig.head.matrixWorld.clone().invert(), tiaRig.ponyRoot.matrixWorld);
              }
            }
            const fPosA = new THREE.Vector3();
            const fPosB = new THREE.Vector3();
            const fDirW = new THREE.Vector3();
            const fWorldQ = new THREE.Quaternion();
            const worldDown = new THREE.Vector3(0, -1, 0);
            bones.forEach(function (b) {
              const lo = (b.name || '').toLowerCase();
              const invP = new THREE.Quaternion();
              if (b.parent) b.parent.getWorldQuaternion(invP).invert();
              if (/(spline|pony|bang|strand)/.test(lo) && !/(ctrl|wgt|ik|centerweight)/.test(lo)) {
                tiaRig.ponyChain.push({ bone: b, restQ: b.quaternion.clone(), right: new THREE.Vector3(1, 0, 0).applyQuaternion(invP).normalize(), fwd: new THREE.Vector3(0, 0, 1).applyQuaternion(invP).normalize() });
              } else if (/(thumb|index|middle|ring|pinky)/.test(lo) && !/(base|ctrl|wgt|ik|ref)/.test(lo)) {
                // คำนวณแกนหมุน "ลงแนวดิ่งจริง" (curlAxis) และ "หุบเรียงชิด" (tuckAxis) รายนิ้ว
                b.getWorldPosition(fPosA);
                const childBone = (b.children || []).find(function (ch) { return ch && ch.isBone; });
                let hasDir = false;
                if (childBone) {
                  childBone.getWorldPosition(fPosB);
                  fDirW.subVectors(fPosB, fPosA);
                  if (fDirW.lengthSq() > 1e-6) { fDirW.normalize(); hasDir = true; }
                }
                if (!hasDir) {
                  b.getWorldQuaternion(fWorldQ);
                  fDirW.set(0, 1, 0).applyQuaternion(fWorldQ).normalize();
                }
                // Three.js GLTFLoader ตัดจุดออกจากชื่อกระดูก (เช่น "pinky1.r" -> "pinky1r")
                // จึงเช็กทั้งรูปแบบชื่อที่มีตัวเลขต่อด้วย r/l และพิกัดแกน X จริง (มือขวาอยู่ฝั่ง x < hipPos.x)
                const matchRightName = /(?:[._-]|\d)r(?:$|[._-])|(?:^r[._-])|right/i.test(lo);
                const matchLeftName  = /(?:[._-]|\d)l(?:$|[._-])|(?:^l[._-])|left/i.test(lo);
                const isRight = matchRightName ? true : (matchLeftName ? false : (fPosA.x < hipPos.x));

                const fingerKind = lo.includes('thumb') ? 'thumb'
                  : (lo.includes('index') ? 'index'
                  : (lo.includes('middle') ? 'middle'
                  : (lo.includes('ring') ? 'ring' : 'pinky')));

                // ใช้แกนหมุนแนวดิ่งจริง (fDir × worldDown) แบบเดียวกันครบทั้ง 10 นิ้ว เพื่อให้องศายกนิ้วก้อยทั้ง 2 ข้างเท่ากัน
                const curlAxisW = new THREE.Vector3().crossVectors(fDirW, worldDown);
                if (curlAxisW.lengthSq() < 0.01) curlAxisW.set(1, 0, 0);
                else curlAxisW.normalize();

                const toCenterW = new THREE.Vector3(hipPos.x - fPosA.x, 0, 0);
                if (toCenterW.lengthSq() > 1e-4) toCenterW.normalize();
                else toCenterW.set(isRight ? 1 : -1, 0, 0);
                const tuckAxisW = new THREE.Vector3().crossVectors(fDirW, toCenterW);
                if (tuckAxisW.lengthSq() < 0.01) tuckAxisW.set(0, isRight ? -1 : 1, 0);
                else tuckAxisW.normalize();

                tiaRig.fingerChains.push({
                  bone: b,
                  restQ: b.quaternion.clone(),
                  curlAxis: curlAxisW.applyQuaternion(invP).normalize(),
                  tuckAxis: tuckAxisW.applyQuaternion(invP).normalize(),
                  seg: lo.includes('3') ? 3 : (lo.includes('2') ? 2 : 1),
                  fingerKind: fingerKind,
                  isThumb: fingerKind === 'thumb',
                  isPinky: fingerKind === 'pinky',
                  isRight: isRight
                });
              }
            });

            // จับแนวกระดูกนิ้วก้อยฝั่งขวาของภาพ (มือซ้ายคุณฌิชา: isRight === false) ทีละข้อใน World Space
            // ให้โค้งขนานรับกับนิ้วนางข้างเดียวกัน พร้อมยกทั้ง 3 ข้อขึ้นสู่ระดับเดียวกับนิ้วนางและนิ้วก้อยอีกข้าง
            (function alignLeftPinkyToRing() {
              const pickUniqueSegs = function (kind) {
                const bySeg = {};
                tiaRig.fingerChains.forEach(function (f) {
                  if (!f.isRight && f.fingerKind === kind && !bySeg[f.seg]) bySeg[f.seg] = f;
                });
                return [1, 2, 3].map(function (s) { return bySeg[s]; }).filter(Boolean);
              };

              const leftRings = pickUniqueSegs('ring');
              const leftPinkies = pickUniqueSegs('pinky');
              if (leftRings.length < 2 || leftPinkies.length < 2) return;

              const pA = new THREE.Vector3(), pB = new THREE.Vector3();
              const qW = new THREE.Quaternion(), qInv = new THREE.Quaternion();

              const detectLocalAxis = function (chain) {
                const b1 = chain[0].bone, b2 = chain[1].bone;
                b1.getWorldPosition(pA);
                b2.getWorldPosition(pB);
                const dirW = pB.clone().sub(pA);
                if (dirW.lengthSq() < 1e-6) return new THREE.Vector3(0, 1, 0);
                dirW.normalize();
                b1.getWorldQuaternion(qW);
                return dirW.applyQuaternion(qW.invert()).normalize();
              };

              const ringLocalAxis = detectLocalAxis(leftRings);
              const pinkyLocalAxis = detectLocalAxis(leftPinkies);

              const getBoneDirW = function (chain, idx, localAxis) {
                const b = chain[idx].bone;
                if (idx + 1 < chain.length) {
                  b.getWorldPosition(pA);
                  chain[idx + 1].bone.getWorldPosition(pB);
                  const d = pB.clone().sub(pA);
                  if (d.lengthSq() > 1e-6) return d.normalize();
                }
                const chBone = (b.children || []).find(function (c) { return c && c.isBone; });
                if (chBone) {
                  b.getWorldPosition(pA);
                  chBone.getWorldPosition(pB);
                  const d = pB.clone().sub(pA);
                  if (d.lengthSq() > 1e-6) return d.normalize();
                }
                b.getWorldQuaternion(qW);
                return localAxis.clone().applyQuaternion(qW).normalize();
              };

              const ringDirsW = leftRings.map(function (_, idx) {
                return getBoneDirW(leftRings, idx, ringLocalAxis);
              });

              // ยกทิศทางเป้าหมายของนิ้วก้อยขึ้นในแกนดิ่งจริง (+Y) ทั้ง 3 ข้อ (ชดเชยฐานนิ้วก้อยที่อยู่ต่ำกว่านิ้วนาง)
              const worldUp = new THREE.Vector3(0, 1, 0);
              const liftAngles = [0.28, 0.24, 0.18];
              const qLiftW = new THREE.Quaternion();
              const qDeltaW = new THREE.Quaternion();
              const qWorldNew = new THREE.Quaternion();
              const liftAxisW = new THREE.Vector3();
              const liftedTargetW = new THREE.Vector3();
              const newCurlAxisW = new THREE.Vector3();

              for (let idx = 0; idx < leftPinkies.length; idx++) {
                const pf = leftPinkies[idx];
                const rDirW = ringDirsW[Math.min(idx, ringDirsW.length - 1)];
                if (!rDirW) continue;

                liftedTargetW.copy(rDirW);
                liftAxisW.crossVectors(liftedTargetW, worldUp);
                if (liftAxisW.lengthSq() > 1e-4) {
                  liftAxisW.normalize();
                  qLiftW.setFromAxisAngle(liftAxisW, liftAngles[Math.min(idx, liftAngles.length - 1)]);
                  liftedTargetW.applyQuaternion(qLiftW).normalize();
                }

                root.updateMatrixWorld(true);
                const pDirW = getBoneDirW(leftPinkies, idx, pinkyLocalAxis);
                const dotVal = THREE.MathUtils.clamp(pDirW.dot(liftedTargetW), -1, 1);

                if (dotVal < 0.9999 && dotVal > -0.999) {
                  qDeltaW.setFromUnitVectors(pDirW, liftedTargetW);
                } else {
                  qDeltaW.identity();
                }

                pf.bone.getWorldQuaternion(qW);
                qWorldNew.copy(qDeltaW).multiply(qW);
                if (pf.bone.parent) {
                  pf.bone.parent.getWorldQuaternion(qInv).invert();
                  pf.bone.quaternion.copy(qInv).multiply(qWorldNew);
                } else {
                  pf.bone.quaternion.copy(qWorldNew);
                }
                pf.bone.updateMatrixWorld(true);
                pf.restQ.copy(pf.bone.quaternion);

                // อัปเดตแกนหมุนแนวดิ่งให้ตรงกับแนวใหม่ที่ยกขึ้นแล้ว
                newCurlAxisW.crossVectors(liftedTargetW, worldDown);
                if (newCurlAxisW.lengthSq() > 1e-4 && pf.bone.parent) {
                  newCurlAxisW.normalize();
                  pf.bone.parent.getWorldQuaternion(qInv).invert();
                  pf.curlAxis.copy(newCurlAxisW).applyQuaternion(qInv).normalize();
                }
              }
            })();

            // กางและเหยียดนิ้วก้อยมือขวาคุณฌิชา (isRight === true — จุดที่วงกลมไว้) ทีละข้อใน World Space
            // อ้างอิงแนวเหยียดตรงของนิ้วนางมือขวา (ring1 -> ring2 -> ring3) พร้อมยกพ้นผิวกางเกงและกางออกด้านข้างอย่างเป็นธรรมชาติ
            (function alignRightPinkyToRing() {
              const pickUniqueSegsR = function (kind) {
                const bySeg = {};
                tiaRig.fingerChains.forEach(function (f) {
                  if (f.isRight && f.fingerKind === kind && !bySeg[f.seg]) bySeg[f.seg] = f;
                });
                return [1, 2, 3].map(function (s) { return bySeg[s]; }).filter(Boolean);
              };

              const rightRings = pickUniqueSegsR('ring');
              const rightPinkies = pickUniqueSegsR('pinky');
              if (rightRings.length < 2 || rightPinkies.length < 2) return;

              const pA = new THREE.Vector3(), pB = new THREE.Vector3();
              const qW = new THREE.Quaternion(), qInv = new THREE.Quaternion();

              const detectLocalAxisR = function (chain) {
                const b1 = chain[0].bone, b2 = chain[1].bone;
                b1.getWorldPosition(pA);
                b2.getWorldPosition(pB);
                const dirW = pB.clone().sub(pA);
                if (dirW.lengthSq() < 1e-6) return new THREE.Vector3(0, 1, 0);
                dirW.normalize();
                b1.getWorldQuaternion(qW);
                return dirW.applyQuaternion(qW.invert()).normalize();
              };

              const ringLocalAxis = detectLocalAxisR(rightRings);
              const pinkyLocalAxis = detectLocalAxisR(rightPinkies);

              const getBoneDirWR = function (chain, idx, localAxis) {
                const b = chain[idx].bone;
                if (idx + 1 < chain.length) {
                  b.getWorldPosition(pA);
                  chain[idx + 1].bone.getWorldPosition(pB);
                  const d = pB.clone().sub(pA);
                  if (d.lengthSq() > 1e-6) return d.normalize();
                }
                const chBone = (b.children || []).find(function (c) { return c && c.isBone; });
                if (chBone) {
                  b.getWorldPosition(pA);
                  chBone.getWorldPosition(pB);
                  const d = pB.clone().sub(pA);
                  if (d.lengthSq() > 1e-6) return d.normalize();
                }
                b.getWorldQuaternion(qW);
                return localAxis.clone().applyQuaternion(qW).normalize();
              };

              root.updateMatrixWorld(true);
              const ringDirsW = rightRings.map(function (_, idx) {
                return getBoneDirWR(rightRings, idx, ringLocalAxis);
              });

              // ทิศทางกางนิ้วก้อยออกด้านข้างห่างจากนิ้วนาง (splayDirW)
              rightRings[0].bone.getWorldPosition(pA);
              rightPinkies[0].bone.getWorldPosition(pB);
              const splayDirW = pB.clone().sub(pA);
              if (splayDirW.lengthSq() > 1e-6) splayDirW.normalize();
              else splayDirW.set(-1, 0, 0);

              const worldUp = new THREE.Vector3(0, 1, 0);
              const liftAnglesR = [0.14, 0.09, 0.05];
              const splayAnglesR = [0.11, 0.04, 0.02];
              const qLiftW = new THREE.Quaternion();
              const qSplayW = new THREE.Quaternion();
              const qDeltaW = new THREE.Quaternion();
              const qWorldNew = new THREE.Quaternion();
              const liftAxisW = new THREE.Vector3();
              const splayAxisW = new THREE.Vector3();
              const targetDirW = new THREE.Vector3();
              const newCurlAxisW = new THREE.Vector3();

              for (let idx = 0; idx < rightPinkies.length; idx++) {
                const pf = rightPinkies[idx];
                const rDirW = ringDirsW[Math.min(idx, ringDirsW.length - 1)];
                if (!rDirW) continue;

                targetDirW.copy(rDirW);
                // 1. ยกแนวเหยียดขึ้นเหนือความโค้งของหัวเข่าไม่ให้จมกางเกงยีนส์
                liftAxisW.crossVectors(targetDirW, worldUp);
                if (liftAxisW.lengthSq() > 1e-4) {
                  liftAxisW.normalize();
                  qLiftW.setFromAxisAngle(liftAxisW, liftAnglesR[Math.min(idx, liftAnglesR.length - 1)]);
                  targetDirW.applyQuaternion(qLiftW).normalize();
                }
                // 2. กางนิ้วก้อยออกด้านข้างเล็กน้อยให้แยกเรียงสวยจากนิ้วนาง
                splayAxisW.crossVectors(targetDirW, splayDirW);
                if (splayAxisW.lengthSq() > 1e-4) {
                  splayAxisW.normalize();
                  qSplayW.setFromAxisAngle(splayAxisW, splayAnglesR[Math.min(idx, splayAnglesR.length - 1)]);
                  targetDirW.applyQuaternion(qSplayW).normalize();
                }

                root.updateMatrixWorld(true);
                const pDirW = getBoneDirWR(rightPinkies, idx, pinkyLocalAxis);
                const dotVal = THREE.MathUtils.clamp(pDirW.dot(targetDirW), -1, 1);

                if (dotVal < 0.9999 && dotVal > -0.999) {
                  qDeltaW.setFromUnitVectors(pDirW, targetDirW);
                } else if (dotVal <= -0.999) {
                  qDeltaW.setFromAxisAngle(worldUp, Math.PI);
                } else {
                  qDeltaW.identity();
                }

                pf.bone.getWorldQuaternion(qW);
                qWorldNew.copy(qDeltaW).multiply(qW);
                if (pf.bone.parent) {
                  pf.bone.parent.getWorldQuaternion(qInv).invert();
                  pf.bone.quaternion.copy(qInv).multiply(qWorldNew);
                } else {
                  pf.bone.quaternion.copy(qWorldNew);
                }
                pf.bone.updateMatrixWorld(true);
                pf.restQ.copy(pf.bone.quaternion);

                newCurlAxisW.crossVectors(targetDirW, worldDown);
                if (newCurlAxisW.lengthSq() > 1e-4 && pf.bone.parent) {
                  newCurlAxisW.normalize();
                  pf.bone.parent.getWorldQuaternion(qInv).invert();
                  pf.curlAxis.copy(newCurlAxisW).applyQuaternion(qInv).normalize();
                }
              }
            })();

            let minSeatY = Infinity, sumX = 0, sumZ = 0, hits = 0;
            root.traverse(function (obj) {
              if (!obj.isMesh || !obj.visible || !obj.geometry || !obj.geometry.attributes.position) return;
              if (!/(jean|body|whl_by|tia)/i.test(obj.name || '')) return;
              const pos = obj.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 2200));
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
          console.warn('GLB parse error:', err);
          if (!disposed && typeof opts.onModelLoaded === 'function') opts.onModelLoaded(false);
        });
      }
      apiRef.loadGlbBuffer = loadGlbBuffer;
      apiRef.lookAtProp = function (propKey) {
        sim.lookPropTarget = (propKey === 'coffee' || propKey === 'water') ? propTargets.coffeePos : propTargets.tissuePos;
        sim.lookPropEndTs = clock.elapsedTime + 2.5;
      };

      (async function autoFetchNichaGlb() {
        const list = opts.glbUrl ? [opts.glbUrl].concat(AUTO_GLB_CANDIDATES) : AUTO_GLB_CANDIDATES;
        for (let i = 0; i < list.length; i++) {
          if (disposed) return;
          try {
            const res = await fetch(list[i], { cache: 'force-cache' });
            if (!res.ok) continue;
            if (String(res.headers.get('content-type') || '').toLowerCase().includes('text/html')) continue;
            const buf = await res.arrayBuffer();
            if (buf.byteLength > 100 && new DataView(buf).getUint32(0, true) === 0x46546C67) {
              loadGlbBuffer(buf);
              return;
            }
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
      const tmpToCam = new THREE.Vector3(), carDum = new THREE.Object3D();
      const tmpBtsPos = new THREE.Vector3(), tmpBtsTan = new THREE.Vector3();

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
          fpsWatch.elapsed += dt;
          fpsWatch.frames += 1;
          if (fpsWatch.frames >= 90) {
            fpsWatch.checked = true;
            const avgFps = fpsWatch.frames / Math.max(0.1, fpsWatch.elapsed);
            if (avgFps < 22) {
              applyEffectiveGpu('high');
              if (state.gpuProfile) {
                state.gpuProfile.recommendedQuality = 'high';
                state.gpuProfile.autoDownshifted = true;
                state.gpuProfile.reasonTH = 'ตรวจพบเฟรมเรตต่ำกว่า 22 FPS ปรับเป็น High 60FPS อัตโนมัติเพื่อความลื่นค่ะ';
                if (typeof opts.onGpuDetected === 'function') {
                  opts.onGpuDetected(Object.assign({}, state.gpuProfile, {
                    gpuMode: state.gpuMode,
                    effectiveQuality: 'high'
                  }));
                }
              }
            }
          }
        }

        // 1. ใบไม้ไทรใบสักพริ้วเบาๆ + กาแฟอุ่นมีควันจางๆ + นาฬิกาเวลาจริง
        for (let i = 0; i < treeLeafPivots.length; i++) {
          const pv = treeLeafPivots[i];
          pv.rotation.x = pv.userData.baseX + Math.sin(t * 1.15 + pv.userData.phase) * 0.018;
          pv.rotation.z = pv.userData.baseZ + Math.cos(t * 0.92 + pv.userData.phase * 1.3) * 0.015;
        }
        if (bkkAnim.clockCtx && bkkAnim.clockTex) {
          const mNow = new Date().getMinutes();
          if (mNow !== bkkAnim.lastClockMin) { bkkAnim.lastClockMin = mNow; drawLiveClock(bkkAnim.clockCtx, bkkAnim.clockTex); }
        }
        for (let i = 0; i < bkkAnim.steam.length; i++) {
          const st = bkkAnim.steam[i], ph = (t * 0.55 + st.userData.phase) % 1.0;
          st.position.y = 0.64 + ph * 0.14; st.position.x = -0.10 + Math.sin(t * 2 + st.userData.phase) * 0.012;
          st.scale.setScalar(0.75 + ph * 0.9); st.material.opacity = Math.sin(ph * Math.PI) * 0.16;
        }

        // 2. เคลื่อนไหววิวภายนอก: รถไฟฟ้า BTS 2 ขบวนบนทางโค้ง + รถยนต์/รถเมล์วิ่งรอบวงเวียนอนุสาวรีย์ฯ + เมฆลอย
        if (bkkAnim.btsCurve && bkkAnim.trainA && bkkAnim.trainB) {
          bkkAnim.trainAU = (bkkAnim.trainAU + dt * 0.042) % 1.0;
          bkkAnim.btsCurve.getPointAt(bkkAnim.trainAU, tmpBtsPos);
          bkkAnim.btsCurve.getTangentAt(bkkAnim.trainAU, tmpBtsTan);
          bkkAnim.trainA.position.set(tmpBtsPos.x + 0.72, tmpBtsPos.y + 0.12, tmpBtsPos.z);
          bkkAnim.trainA.rotation.y = Math.atan2(tmpBtsTan.x, tmpBtsTan.z);

          bkkAnim.trainBU = (bkkAnim.trainBU - dt * 0.036 + 1.0) % 1.0;
          bkkAnim.btsCurve.getPointAt(bkkAnim.trainBU, tmpBtsPos);
          bkkAnim.btsCurve.getTangentAt(bkkAnim.trainBU, tmpBtsTan);
          bkkAnim.trainB.position.set(tmpBtsPos.x - 0.72, tmpBtsPos.y + 0.12, tmpBtsPos.z);
          bkkAnim.trainB.rotation.y = Math.atan2(-tmpBtsTan.x, -tmpBtsTan.z);
        }

        if (bkkAnim.rbCarsMesh && bkkAnim.rbCarData.length) {
          for (let i = 0; i < bkkAnim.rbCarData.length; i++) {
            const cd = bkkAnim.rbCarData[i];
            cd.angle = (cd.angle + dt * cd.speed) % (Math.PI * 2);
            carDum.position.set(
              bkkAnim.rbCenterX + Math.cos(cd.angle) * cd.radius,
              bkkAnim.rbRoadY,
              bkkAnim.rbCenterZ + Math.sin(cd.angle) * cd.radius
            );
            carDum.rotation.set(0, -cd.angle, 0);
            carDum.scale.set(1, 1, 1);
            carDum.updateMatrix();
            bkkAnim.rbCarsMesh.setMatrixAt(i, carDum.matrix);
          }
          bkkAnim.rbCarsMesh.instanceMatrix.needsUpdate = true;
        }
        if (bkkAnim.rbBusesMesh && bkkAnim.rbBusData.length) {
          for (let i = 0; i < bkkAnim.rbBusData.length; i++) {
            const bd = bkkAnim.rbBusData[i];
            bd.angle = (bd.angle + dt * bd.speed) % (Math.PI * 2);
            carDum.position.set(
              bkkAnim.rbCenterX + Math.cos(bd.angle) * bd.radius,
              bkkAnim.rbRoadY + 0.54,
              bkkAnim.rbCenterZ + Math.sin(bd.angle) * bd.radius
            );
            carDum.rotation.set(0, -bd.angle, 0);
            carDum.scale.set(1, 1, 1);
            carDum.updateMatrix();
            bkkAnim.rbBusesMesh.setMatrixAt(i, carDum.matrix);
          }
          bkkAnim.rbBusesMesh.instanceMatrix.needsUpdate = true;
        }
        if (ultraExteriorGroup && ultraExteriorGroup.visible && bkkAnim.rbTaxisMesh && bkkAnim.rbTaxiData.length) {
          for (let i = 0; i < bkkAnim.rbTaxiData.length; i++) {
            const td = bkkAnim.rbTaxiData[i];
            td.angle = (td.angle + dt * td.speed) % (Math.PI * 2);
            carDum.position.set(
              bkkAnim.rbCenterX + Math.cos(td.angle) * td.radius,
              bkkAnim.rbRoadY + 0.02,
              bkkAnim.rbCenterZ + Math.sin(td.angle) * td.radius
            );
            carDum.rotation.set(0, -td.angle, 0);
            carDum.scale.set(1, 1, 1);
            carDum.updateMatrix();
            bkkAnim.rbTaxisMesh.setMatrixAt(i, carDum.matrix);
          }
          bkkAnim.rbTaxisMesh.instanceMatrix.needsUpdate = true;
        }
        for (let i = 0; i < bkkAnim.beaconMats.length; i++) {
          const p = Math.sin(t * 2.8 + i) > 0.1 ? 2.2 : 0.25;
          bkkAnim.beaconMats[i].color.setRGB(p, 0.18 * (p / 2.2), 0.14 * (p / 2.2));
        }
        for (let i = 0; i < bkkAnim.clouds.length; i++) {
          const cl = bkkAnim.clouds[i]; cl.position.z += dt * (cl.userData.speed || 0.2); if (cl.position.z > 62) cl.position.z = -62;
        }

        // 3. อัปเดตใบหน้า อารมณ์กลางประโยค (Emotion Beats) สายตา ลิปซิงค์ และศีรษะของคุณฌิชา
        if (activeRoot) {
          if (activeMixer && activeClip) activeMixer.update(dt);

          // 3.0 ไทม์ไลน์เปลี่ยนสีหน้า-สายตา-ท่าทางกลางประโยค (Intra-Sentence Emotion Beats)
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
              if (beat.headGesture && beat.headGesture !== 'none') {
                state.pendingGesture = { type: beat.headGesture, dur: 1.45 };
              }
            }
          }

          // 3.1 รับคำสั่งท่าทางศีรษะที่ค้างไว้
          if (state.pendingGesture) {
            sim.gestureType = state.pendingGesture.type;
            sim.gestureStartTs = t;
            sim.gestureDur = state.pendingGesture.dur || 1.55;
            state.pendingGesture = null;
          }

          // 3.2 ผสมอารมณ์หลัก + อารมณ์รอง + ระดับความเข้ม [0, 1] (Dual-Emotion Blending)
          const priEm = EMOTIONS[state.emotion] || EMOTIONS.NEUTRAL;
          const priI = THREE.MathUtils.clamp(state.intensity !== undefined ? state.intensity : 1.0, 0.0, 1.15);
          const secEm = (state.secondaryEmotion && EMOTIONS[state.secondaryEmotion] && state.secondaryEmotion !== state.emotion)
            ? EMOTIONS[state.secondaryEmotion]
            : null;
          const secI = secEm ? THREE.MathUtils.clamp(state.secondaryIntensity || 0.35, 0.0, 0.85) : 0.0;

          const thinkW = (state.thinking && !state.speaking) ? 0.58 : 0.0;
          const listenW = (state.listening && !state.speaking && !state.thinking) ? 0.45 : 0.0;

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
            for (const mk in morphMap) {
              target[mk] = Math.min(1.0, (target[mk] || 0) + morphMap[mk] * scale);
            }
          };
          addMorphSet(priEm.morphs, priI);
          if (secEm && secI > 0.01) addMorphSet(secEm.morphs, secI);
          if (thinkW > 0.01) addMorphSet(EMOTIONS.THINKING.morphs, thinkW);
          if (listenW > 0.01) addMorphSet(EMOTIONS.LISTENING.morphs, listenW);

          // 3.3 อาการคางสั่นกลั้นน้ำตาและสะอื้นเบาๆ (Grief Micro-Tremor & Sob Cycle)
          const griefPower = (state.emotion === 'GRIEF' ? priI : 0) + (state.secondaryEmotion === 'GRIEF' ? secI : 0);
          let griefSobPitch = 0;
          if (griefPower > 0.25) {
            const gClamp = Math.min(1.0, griefPower);
            const quiver = (Math.sin(t * 25.0) * 0.5 + Math.sin(t * 17.3) * 0.5) * 0.072 * gClamp;
            const sobCycle = Math.pow(Math.max(0, Math.sin(t * 1.95)), 6.0) * gClamp;
            griefSobPitch = sobCycle * 0.032;
            target.mouthShrugLower = THREE.MathUtils.clamp((target.mouthShrugLower || 0) + Math.max(0, quiver * 1.45) + sobCycle * 0.12, 0, 0.90);
            target.mouthLowerDownLeft = THREE.MathUtils.clamp((target.mouthLowerDownLeft || 0) + Math.abs(quiver), 0, 0.48);
            target.mouthLowerDownRight = THREE.MathUtils.clamp((target.mouthLowerDownRight || 0) + Math.abs(quiver) * 0.88, 0, 0.48);
            target.browInnerUp = THREE.MathUtils.clamp((target.browInnerUp || 0) + Math.sin(t * 5.2) * 0.045 * gClamp + sobCycle * 0.08, 0, 0.98);
            target.eyeSquintLeft = THREE.MathUtils.clamp((target.eyeSquintLeft || 0) + sobCycle * 0.10, 0, 0.62);
            target.eyeSquintRight = THREE.MathUtils.clamp((target.eyeSquintRight || 0) + sobCycle * 0.09, 0, 0.62);
          }

          // 3.4 ความไม่สมมาตรธรรมชาติของใบหน้ามนุษย์
          if (state.emotion !== 'NEUTRAL') {
            const asymBreath = Math.sin(t * 0.65) * 0.035;
            if (target.mouthFrownLeft && target.mouthFrownRight) {
              target.mouthFrownLeft = THREE.MathUtils.clamp(target.mouthFrownLeft * (1.04 + asymBreath), 0, 1);
              target.mouthFrownRight = THREE.MathUtils.clamp(target.mouthFrownRight * (0.94 - asymBreath), 0, 1);
            }
            if (target.browDownLeft && target.browDownRight) {
              target.browDownLeft = THREE.MathUtils.clamp(target.browDownLeft * 1.05, 0, 1);
              target.browDownRight = THREE.MathUtils.clamp(target.browDownRight * 0.93, 0, 1);
            }
          }

          target['Pupil.close'] = THREE.MathUtils.clamp(blendScalar('pupilClose', 0.20), 0.02, 0.55);
          if (corneaMats.length) {
            const wetVal = THREE.MathUtils.clamp(blendScalar('tearWet', 0.10), 0.02, 1.0);
            const targetOp = 0.032 + wetVal * 0.058;
            corneaMats.forEach(function (m) { m.opacity += (targetOp - m.opacity) * Math.min(1, dt * 4); });
          }

          // 3.5 กะพริบตาตามอารมณ์
          const blinkDur = blendScalar('blinkDur', 0.175);
          if (t >= sim.nextBlinkTs) {
            const db = t - sim.nextBlinkTs;
            const closePart = blinkDur * 0.36;
            const openPart = blinkDur - closePart;
            if (db < closePart) sim.blink = db / Math.max(0.02, closePart);
            else if (db < blinkDur) sim.blink = 1.0 - (db - closePart) / Math.max(0.03, openPart);
            else {
              sim.blink = 0;
              const dblChance = griefPower > 0.35 ? 0.34 : 0.20;
              if (!sim.doubleBlink && Math.random() < dblChance) {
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

          // 3.6 จิตวิทยาสายตา 5 โหมด + หันศีรษะและกลอกตามองตามมุมกล้องอัตโนมัติ (±43° ค้างมุมไม่บิดคอ)
          if (tiaRig.head) {
            tiaRig.head.getWorldPosition(tiaRig.headWorldPos);
          }
          if (sim.lastCamPos.distanceToSquared(camera.position) > 0.0004) {
            sim.lastCamPos.copy(camera.position);
            sim.camMovedUntil = t + 2.4;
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
          if (resolvedGaze === 'avert_down' || resolvedGaze === 'avert_side') {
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
              // เมื่อผู้ใช้หมุนหรือขยับมุมกล้อง ให้ลดการหลบตาชั่วคราวเพื่อให้คุณฌิชาหันหน้าสบตามุมกล้องชัดเจน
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
          const HEAD_MAX_YAW = 0.76;
          const HEAD_MAX_PITCH_UP = -0.32;
          const HEAD_MAX_PITCH_DN = 0.36;

          if (sim.lookPropTarget && t < sim.lookPropEndTs) {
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

          // 3.7 Hybrid Audio-RMS + Phoneme 15-Viseme Lip-Sync
          let speakEnergy = 0;
          let liveRms = -1;
          if (state.speaking && typeof state.voiceLevelProvider === 'function') {
            try {
              const lvl = state.voiceLevelProvider();
              if (typeof lvl === 'number' && lvl >= 0) liveRms = lvl;
            } catch (_) {}
          }
          if (liveRms >= 0) sim.smoothRms += (liveRms - sim.smoothRms) * (1 - Math.exp(-dt * 28.0));
          else sim.smoothRms *= Math.exp(-dt * 14.0);

          if (state.speaking) {
            const el = performance.now() - state.playStartMs;
            const useHybridRms = liveRms >= 0;
            const rmsGate = useHybridRms ? THREE.MathUtils.clamp((sim.smoothRms - 0.02) / 0.22, 0.0, 1.18) : 1.0;

            if (state.timeline.length > 0 && el < state.totalDurMs) {
              const cur = state.timeline.find(function (tk) { return el >= tk.start && el < tk.end; });
              if (cur && cur.viseme !== 'vrc.v_sil') {
                const p = (el - cur.start) / Math.max(1, cur.dur);
                const env = 0.45 + 0.55 * Math.sin(Math.min(1, p) * Math.PI * 0.85 + 0.15);
                const w = cur.weight * env * (useHybridRms ? (0.14 + 0.86 * rmsGate) : 1.0);
                if (w > 0.02) {
                  target[cur.viseme] = Math.max(target[cur.viseme] || 0, Math.min(1.0, w));
                  const meta = VISEME_MAP[cur.viseme];
                  if (meta && meta.arkit) {
                    Object.entries(meta.arkit).forEach(function (kv) {
                      target[kv[0]] = Math.max(target[kv[0]] || 0, Math.min(1.0, kv[1] * w));
                    });
                  }
                }
                speakEnergy = w;
              } else if (useHybridRms && rmsGate > 0.18) {
                target['vrc.v_aa'] = Math.max(target['vrc.v_aa'] || 0, rmsGate * 0.42);
                target.jawOpen = Math.max(target.jawOpen || 0, rmsGate * 0.26);
                speakEnergy = rmsGate * 0.65;
              }
            } else {
              const s1 = useHybridRms ? rmsGate : Math.max(0, Math.sin(t * 10.5) * Math.cos(t * 4.2));
              const s2 = useHybridRms ? (rmsGate * 0.6) : Math.max(0, Math.sin(t * 7.8 + 1.2));
              target['vrc.v_aa'] = Math.max(target['vrc.v_aa'] || 0, s1 * 0.62);
              target['vrc.v_oh'] = Math.max(target['vrc.v_oh'] || 0, s2 * 0.36);
              target.jawOpen = Math.max(target.jawOpen || 0, s1 * 0.38 + s2 * 0.16);
              speakEnergy = s1 * 0.75;
            }

            if (speakEnergy > 0.22 && state.emotion !== 'ANGRY') {
              const accent = (speakEnergy - 0.22) * 0.22;
              target.browInnerUp = Math.min(1.0, (target.browInnerUp || 0) + accent);
              target.browOuterUpLeft = Math.min(0.7, (target.browOuterUpLeft || 0) + accent * 0.45);
              target.browOuterUpRight = Math.min(0.7, (target.browOuterUpRight || 0) + accent * 0.55);
            }
          }

          const mlr = 1 - Math.exp(-dt * 20.0);
          const keys = new Set(Object.keys(sim.weights).concat(Object.keys(target)));
          keys.forEach(function (k) {
            const n = (sim.weights[k] || 0) + ((target[k] || 0) - (sim.weights[k] || 0)) * mlr;
            if (Math.abs(n) < 1e-4 && !target[k]) delete sim.weights[k]; else sim.weights[k] = n;
          });
          for (let i = 0; i < morphMeshes.length; i++) {
            const mesh = morphMeshes[i], dict = mesh.morphTargetDictionary, inf = mesh.morphTargetInfluences;
            const baseInf = mesh.userData.__baseMorphs;
            for (const name in dict) {
              const idx = dict[name];
              const animVal = sim.weights[name];
              if (animVal !== undefined) {
                inf[idx] = animVal;
              } else {
                // คงค่า Shape Key สรีระต้นฉบับจาก Blender (เช่น Smaller.breast) ไว้ 100%
                inf[idx] = (baseInf && baseInf[idx] !== undefined) ? baseInf[idx] : 0;
              }
            }
          }

          // 3.8 หันศีรษะและท่าทางตามอารมณ์/มุมกล้อง + ฟิสิกส์ผมหางม้าตามศีรษะ
          if (tiaRig.head && tiaRig.headRestQ && tiaRig.headAxes) {
            let gestP = 0, gestY = 0, gestR = 0;
            if (sim.gestureType) {
              const gEl = t - sim.gestureStartTs;
              if (gEl >= sim.gestureDur) {
                sim.gestureType = null;
              } else {
                const gp = gEl / Math.max(0.1, sim.gestureDur);
                const fade = Math.sin(gp * Math.PI);
                if (sim.gestureType === 'nod') gestP = Math.sin(gp * Math.PI * 4) * 0.11 * fade;
                else if (sim.gestureType === 'nod_slow') gestP = Math.sin(gp * Math.PI * 2) * 0.085 * fade;
                else if (sim.gestureType === 'shake') gestY = Math.sin(gp * Math.PI * 4) * 0.14 * fade;
                else if (sim.gestureType === 'shake_slow') gestY = Math.sin(gp * Math.PI * 2) * 0.095 * fade;
                else if (sim.gestureType === 'tilt') gestR = Math.sin(gp * Math.PI) * 0.12 * fade;
                else if (sim.gestureType === 'sigh_drop') gestP = Math.sin(gp * Math.PI) * 0.13 * fade;
              }
            }

            const listenNod = (state.listening && !state.speaking && !state.thinking)
              ? Math.sin(t * 2.15) * 0.026
              : 0;
            const breathRate = blendScalar('breathRate', 1.0);
            const nodP = speakEnergy > 0.05
              ? Math.sin(t * 4.4) * 0.032 * speakEnergy
              : Math.sin(t * 1.15 * breathRate) * 0.012;
            const nodY = speakEnergy > 0.05
              ? Math.cos(t * 2.4) * 0.026 * speakEnergy
              : Math.sin(t * 0.52) * 0.014;

            const basePitch = blendScalar('headPitch', 0.0);
            const baseYaw = blendScalar('headYaw', 0.0);
            const baseRoll = blendScalar('headRoll', 0.0);

            const gP = THREE.MathUtils.clamp(basePitch + headGoalPitch + nodP + gestP + listenNod + griefSobPitch, HEAD_MAX_PITCH_UP, HEAD_MAX_PITCH_DN);
            const gY = THREE.MathUtils.clamp(baseYaw + headGoalYaw + nodY + gestY, -HEAD_MAX_YAW, HEAD_MAX_YAW);
            const gR = THREE.MathUtils.clamp(baseRoll + Math.sin(t * 0.44) * 0.018 + gestR, -0.22, 0.22);

            const hlr = 1 - Math.exp(-dt * (camIsMoving ? 7.5 : 5.2));
            sim.headPitch += (gP - sim.headPitch) * hlr;
            sim.headYaw += (gY - sim.headYaw) * hlr;
            sim.headRoll += (gR - sim.headRoll) * hlr;

            tiaRig.head.quaternion.copy(tiaRig.headRestQ);
            tmpQ.setFromAxisAngle(tiaRig.headAxes.right, sim.headPitch); tiaRig.head.quaternion.premultiply(tmpQ);
            tmpQ.setFromAxisAngle(tiaRig.headAxes.up, sim.headYaw); tiaRig.head.quaternion.premultiply(tmpQ);
            tmpQ.setFromAxisAngle(tiaRig.headAxes.fwd, sim.headRoll); tiaRig.head.quaternion.premultiply(tmpQ);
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
            sim.prevYaw = sim.headYaw;
            sim.prevPitch = sim.headPitch;

            if (tiaRig.ponyChain.length) {
              const tZ = THREE.MathUtils.clamp(-yawVel * 0.055 + Math.sin(t * 1.1) * 0.020, -0.22, 0.22);
              const tX = THREE.MathUtils.clamp(-pitchVel * 0.045 + Math.cos(t * 0.9) * 0.016, -0.18, 0.18);
              const pl = 1 - Math.exp(-dt * 4.5);
              sim.hairVelZ += (tZ - sim.hairVelZ) * pl;
              sim.hairVelX += (tX - sim.hairVelX) * pl;
              for (let i = 0; i < tiaRig.ponyChain.length; i++) {
                const p = tiaRig.ponyChain[i], w = 0.55 + (i % 6) * 0.14;
                p.bone.quaternion.copy(p.restQ);
                tmpQ.setFromAxisAngle(p.fwd, sim.hairVelZ * w); p.bone.quaternion.premultiply(tmpQ);
                tmpQ.setFromAxisAngle(p.right, sim.hairVelX * w); p.bone.quaternion.premultiply(tmpQ);
              }
            }
          }

          // 3.9 จัดเรียงนิ้วมือทั้ง 10 นิ้ว (คงนิ้วสวยทั้ง 9 นิ้วไว้เดิม 100% และยกนิ้วก้อยฝั่งขวาของภาพขึ้นเสมอกับอีกข้าง)
          if (tiaRig.fingerChains.length) {
            const goalF = THREE.MathUtils.clamp(blendScalar('fingerTension', 0.0), 0.0, 0.20);
            sim.fingerCur += (goalF - sim.fingerCur) * (1 - Math.exp(-dt * 4.0));
            for (let i = 0; i < tiaRig.fingerChains.length; i++) {
              const f = tiaRig.fingerChains[i];
              const micro = Math.sin(t * 1.35 + i * 0.45) * 0.008;
              let ang = 0;
              let tuckAng = 0;

              if (f.isThumb) {
                ang = sim.fingerCur * 0.14 + micro * 0.5;
              } else if (f.isRight) {
                // มือขวาคุณฌิชา: นิ้วก้อยถูกกางเหยียดและยกพ้นกางเกงล็อกใน restQ แล้ว เหลือเฉพาะจังหวะหายใจเบาๆ
                if (f.fingerKind === 'pinky') {
                  ang = micro * 0.25;
                } else if (f.fingerKind === 'ring') {
                  if (f.seg === 1) { ang = -0.062 + micro * 0.4; tuckAng = 0.02; }
                  else if (f.seg === 2) ang = -0.010 + sim.fingerCur * 0.10 + micro;
                  else ang = 0.010 + sim.fingerCur * 0.12 + micro;
                } else if (f.fingerKind === 'middle') {
                  if (f.seg === 1) { ang = -0.044 + micro * 0.4; }
                  else if (f.seg === 2) ang = 0.008 + sim.fingerCur * 0.12 + micro;
                  else ang = 0.014 + sim.fingerCur * 0.14 + micro;
                } else {
                  if (f.seg === 1) ang = -0.032 + micro * 0.4;
                  else if (f.seg === 2) ang = 0.010 + sim.fingerCur * 0.12 + micro;
                  else ang = 0.016 + sim.fingerCur * 0.14 + micro;
                }
              } else {
                // มือซ้ายคุณฌิชา (ฝั่งขวาของภาพ): คงนิ้วชี้-กลาง-นางเดิม 100%
                // ส่วนนิ้วก้อยยกขึ้นและล็อกใน restQ แล้ว ไม่กดลงตาม fingerTension เพื่อไม่ให้ห้อยกลับลงมา
                if (f.fingerKind === 'pinky') {
                  ang = micro * 0.30;
                } else if (f.fingerKind === 'ring') {
                  if (f.seg === 1) ang = -0.034 + micro * 0.4;
                  else if (f.seg === 2) ang = 0.015 + sim.fingerCur * 0.14 + micro;
                  else ang = 0.022 + sim.fingerCur * 0.16 + micro;
                } else if (f.fingerKind === 'middle') {
                  if (f.seg === 1) ang = -0.030 + micro * 0.4;
                  else if (f.seg === 2) ang = 0.014 + sim.fingerCur * 0.14 + micro;
                  else ang = 0.020 + sim.fingerCur * 0.16 + micro;
                } else {
                  if (f.seg === 1) ang = -0.026 + micro * 0.4;
                  else if (f.seg === 2) ang = 0.012 + sim.fingerCur * 0.14 + micro;
                  else ang = 0.018 + sim.fingerCur * 0.16 + micro;
                }
              }

              f.bone.quaternion.copy(f.restQ);
              if (Math.abs(tuckAng) > 1e-4 && f.tuckAxis) {
                tmpQ.setFromAxisAngle(f.tuckAxis, tuckAng);
                f.bone.quaternion.premultiply(tmpQ);
              }
              if (Math.abs(ang) > 1e-4) {
                tmpQ.setFromAxisAngle(f.curlAxis, ang);
                f.bone.quaternion.premultiply(tmpQ);
              }
            }
          }
        }

        if (camAnim) {
          const lr = 1 - Math.exp(-dt * 8.0);
          camera.position.lerp(camAnim.goalPos, lr);
          controls.target.lerp(camAnim.goalTgt, lr);
          if (camera.position.distanceTo(camAnim.goalPos) < 0.004) camAnim = null;
        }
        controls.update();

        tmpSun.copy(sunLight.position).normalize().transformDirection(camera.matrixWorldInverse);
        sssUniforms.uSssLightDir.value.copy(tmpSun);

        if (useComposer && composer && state.effectiveGpuQuality === 'ultra') {
          try { composer.render(); }
          catch (_) { useComposer = false; renderer.render(scene, camera); }
        } else {
          renderer.render(scene, camera);
        }
      }

      rafId = requestAnimationFrame(tick);

      apiRef.cleanup = function () {
        window.removeEventListener('resize', onResize);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost, false);
        if (rafId) cancelAnimationFrame(rafId);
        if (activeMixer) activeMixer.stopAllAction();
        try { draco.dispose(); } catch (_) {}
        if (composer && composer.dispose) try { composer.dispose(); } catch (_) {}
        controls.dispose();
        renderer.dispose();
        if (renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      };
    }).catch(function (err) {
      console.error('SkillLab 3D Engine failed to load Three.js:', err);
      if (statusEl && statusEl.parentNode) {
        statusEl.style.color = '#fda4af';
        statusEl.textContent = 'ไม่สามารถแสดงฉาก 3 มิติได้ชั่วคราว: ' + (err && err.message ? err.message : String(err));
      }
      if (!disposed && typeof opts.onModelLoaded === 'function') opts.onModelLoaded(false);
    });

    return {
      setEmotion: function (emoKey) {
        if (EMOTIONS[emoKey]) {
          state.emotion = emoKey;
          state.secondaryEmotion = null;
          state.intensity = 1.0;
          state.secondaryIntensity = 0.0;
          state.gazeMode = 'auto';
          state.emotionBeats = [];
          state.activeBeatIndex = -1;
        }
      },
      setAffectiveState: function (cfg) {
        if (!cfg || typeof cfg !== 'object') return;
        if (cfg.emotion && EMOTIONS[cfg.emotion]) state.emotion = cfg.emotion;
        state.secondaryEmotion = (cfg.secondaryEmotion && EMOTIONS[cfg.secondaryEmotion]) ? cfg.secondaryEmotion : null;
        if (typeof cfg.intensity === 'number') state.intensity = Math.max(0.2, Math.min(1.15, cfg.intensity));
        else state.intensity = 1.0;
        if (typeof cfg.secondaryIntensity === 'number') state.secondaryIntensity = Math.max(0.0, Math.min(0.85, cfg.secondaryIntensity));
        else state.secondaryIntensity = state.secondaryEmotion ? 0.38 : 0.0;
        state.gazeMode = cfg.gazeMode || 'auto';
        if (Array.isArray(cfg.emotionBeats)) {
          state.emotionBeats = cfg.emotionBeats.slice();
          state.activeBeatIndex = -1;
        }
        if (cfg.headGesture && cfg.headGesture !== 'none') {
          state.pendingGesture = { type: cfg.headGesture, dur: cfg.gestureDur || 1.65 };
        }
      },
      setEmotionBeats: function (beats) {
        state.emotionBeats = Array.isArray(beats) ? beats.slice() : [];
        state.activeBeatIndex = -1;
      },
      triggerHeadGesture: function (gestureType, durSec) {
        if (!gestureType || gestureType === 'none') return;
        state.pendingGesture = { type: gestureType, dur: durSec || 1.55 };
      },
      setThinking: function (active) { state.thinking = Boolean(active); },
      setListening: function (active) { state.listening = Boolean(active); },
      setVoiceLevelProvider: function (fn) { state.voiceLevelProvider = typeof fn === 'function' ? fn : null; },
      setSpeaking: function (active) {
        state.speaking = Boolean(active);
        if (!state.speaking) state.activeBeatIndex = -1;
      },
      triggerSpeech: function (text, durationMs, beats) {
        const toks = parseTextToVisemes(text);
        let rawTotal = 0;
        for (let i = 0; i < toks.length; i++) rawTotal += toks[i].dur;
        const scale = (typeof durationMs === 'number' && durationMs > 300 && rawTotal > 0)
          ? (durationMs / rawTotal)
          : 1.0;
        let cur = 0;
        state.timeline = toks.map(function (tk) {
          const d = Math.max(25, tk.dur * scale);
          const s = cur; cur += d;
          return { viseme: tk.viseme, weight: tk.weight, dur: d, start: s, end: cur };
        });
        state.totalDurMs = cur;
        state.playStartMs = performance.now();
        if (Array.isArray(beats)) {
          state.emotionBeats = beats.slice();
        }
        state.activeBeatIndex = -1;
        state.speaking = true;
      },
      setCameraPreset: function (preset) {
        state.camPreset = preset || 'sit';
        if (apiRef.setCameraPreset) apiRef.setCameraPreset(state.camPreset, false);
      },
      setGpuQuality: function (mode) {
        state.gpuMode = normalizeGpuMode(mode);
        if (apiRef.setGpuQuality) apiRef.setGpuQuality(state.gpuMode);
      },
      getGpuProfile: function () {
        return state.gpuProfile || cachedGpuProfile;
      },
      lookAtProp: function (propKey) { if (apiRef.lookAtProp) apiRef.lookAtProp(propKey); },
      loadGlbFile: function (file) {
        if (!file || typeof file.arrayBuffer !== 'function') return;
        file.arrayBuffer().then(function (buf) {
          if (apiRef.loadGlbBuffer) apiRef.loadGlbBuffer(buf);
        }).catch(function () {});
      },
      destroy: function () {
        disposed = true;
        if (apiRef.cleanup) apiRef.cleanup();
      }
    };
  }

  global.RJCLOUD_SKILLLAB_FX = {
    version: '2027.93',
    mode: 'rajavithi-ae-victory-monument-ultimate-affective-gpu-ultra',
    detectDeviceGpuProfile: detectDeviceGpuProfile,
    mount: mount
  };
})(typeof window !== 'undefined' ? window : globalThis);
