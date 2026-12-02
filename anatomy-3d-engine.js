/**
 * organ cloud 2.0 — Vita-Lumina 3D Anatomy & World-Class Science Museum Engine (v5.0 Phase 1)
 * Center of Excellence in Organ Transplantation, Rajavithi Hospital
 * Dual-Backend GPU Renderer: Native WebGPU (WGSL) + Automatic WebGL2 (GLSL ES 3.00)
 *
 * Phase 1 Upgrades Integrated in This Standalone Zero-Build Module:
 * 1. Wet Living Tissue Dual-Lobe PBR (GGX + Wet Serosa Clearcoat) + Procedural Micro-Normal Relief
 *    (dpdx/dpdy in WGSL & dFdx/dFdy in GLSL) + Analytical Organ-to-Organ Soft AO + Enhanced SSS
 * 2. Smooth Mouse Wheel Zoom & Mobile 2-Finger Pinch-to-Zoom (1-Finger pan-y Vertical Scroll Safe)
 * 3. True 3D Ray-Sphere Picking sorted by closest intersection (tNear) across all 360° angles
 * 4. Spring-Physics 3D Exploded View separating all 8 organs with live Bio-Photon alignment
 * 5. Full-GPU 3D World-Class Science Museum Rotunda Environment (Pearl / Peach + Light / Dark)
 * 6. Unobtrusive 2-Column Frosted Glass Organ Selector Overlay (Left 4 + Right 4) with TH / EN Toggle
 *
 * Public API:
 *   window.RJCLOUD_ANATOMY_3D.mount({
 *     hostEl, onSelectOrgan, onLanguageChange, onEngineReady, isDark, initialOrganId,
 *     initialLang, showOrganOverlay, scanEnabled, photonsEnabled, domeMood, showMuseumEnv,
 *     initialExplode, initialZoom
 *   })
 *
 * Returns Controller: {
 *   selectOrgan(id, alignCamera),
 *   setLanguage(lang),
 *   getLanguage(),
 *   setSoloMode(bool),
 *   setExplode(ratio),
 *   toggleExplode(),
 *   getExplode(),
 *   setZoom(factor),
 *   zoomBy(deltaFactor),
 *   setScanRing(bool),
 *   setPhotons(bool),
 *   setDomeMood(mood),
 *   setMuseumEnv(bool),
 *   rotateToBack(),
 *   resetCamera(),
 *   setTheme(isDark),
 *   getOrgansData(),
 *   evalTelemetryWave(organId, timeSec),
 *   destroy()
 * }
 */
(function (global) {
  'use strict';

  var STYLE_ID = 'rjcloud-anatomy-3d-style-v5-glass';
  var PHOTON_COUNT = 420;
  var FOV_RAD = 39 * Math.PI / 180;
  var TAN_HALF_Y = Math.tan(FOV_RAD * 0.5);

  // ==========================================================================
  // 1. ALL 8 ORGANS METADATA, TELEMETRY PROFILES & 3D ANATOMICAL FOCUS TARGETS
  // ==========================================================================
  var EIGHT_ORGANS = [
    {
      id: 'heart',
      aliases: ['heart', '1'],
      animType: 1,
      icon: '❤️',
      nameTH: 'หัวใจ (Heart)',
      shortTH: 'หัวใจ',
      shortEN: 'Heart',
      nameEN: 'Heart',
      lives: '1 ชีวิตใหม่',
      livesEN: '1 New Life',
      cit: '4 – 6 ชม.',
      baseColor: [0.84, 0.13, 0.28],
      rimColor: [1.0, 0.56, 0.68],
      focusPos: [0.055, 0.36, 0.085],
      explodeVec: [0.16, 0.14, 0.40],
      focusRadius: 0.25,
      camDist: 2.20,
      idealYaw: -0.22,
      anatomyTags: ['4 ห้องหัวใจ', 'เอออร์ตา 3 แขนง', 'หลอดเลือดโคโรนารี'],
      animLabelTH: '💓 สูบฉีดโลหิต Lub-Dub 72 BPM + คลื่นความดันเอออร์ตาและโคโรนารี',
      descTH: 'ช่วยชีวิตผู้ป่วยภาวะหัวใจล้มเหลวระยะสุดท้ายที่ไม่ตอบสนองต่อยา โรงพยาบาลราชวิถีคือผู้บุกเบิกการผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันแห่งแรกของไทยในปี พ.ศ. 2532',
      tele: {
        title: 'ECG LEAD II • P-QRS-T',
        val: '72',
        unit: 'BPM',
        colorLight: '#d9486b',
        colorDark: '#fda4af',
        cold: '4–6 ชม. • 4°C'
      }
    },
    {
      id: 'lungs',
      aliases: ['lungs', 'lung', '2'],
      animType: 2,
      icon: '🫁',
      nameTH: 'ปอด 2 ข้าง (Lungs)',
      shortTH: 'ปอด 2 ข้าง',
      shortEN: 'Lungs (2)',
      nameEN: 'Lungs (Pair)',
      lives: 'สูงสุด 2 ชีวิต',
      livesEN: 'Up to 2 Lives',
      cit: '4 – 6 ชม.',
      baseColor: [0.88, 0.43, 0.62],
      rimColor: [1.0, 0.80, 0.90],
      focusPos: [0.0, 0.45, 0.0],
      explodeVec: [0.0, 0.34, -0.32],
      focusRadius: 0.42,
      camDist: 2.60,
      idealYaw: 0.0,
      anatomyTags: ['ปอดขวา 3 กลีบ', 'ปอดซ้าย 2 กลีบ', 'แขนงหลอดลมภายใน'],
      animLabelTH: '🌬️ ขยายตัวหายใจเข้า–ออก 15 ครั้ง/นาที + คลื่นออกซิเจนจากหลอดลม',
      descTH: 'สามารถแยกปลูกถ่ายปอดทีละข้างหรือทั้งสองข้าง ช่วยผู้ป่วยโรคปอดเรื้อรังระยะสุดท้ายและพังผืดในปอดให้กลับมาหายใจได้ด้วยตนเองอีกครั้ง',
      tele: {
        title: 'CAPNOGRAPHY • SpO2 99%',
        val: '15',
        unit: 'BR/M',
        colorLight: '#0284c7',
        colorDark: '#7dd3fc',
        cold: '4–6 ชม. • 4°C'
      }
    },
    {
      id: 'liver',
      aliases: ['liver', '3'],
      animType: 3,
      icon: '🫀',
      nameTH: 'ตับ & ถุงน้ำดี (Liver)',
      shortTH: 'ตับ',
      shortEN: 'Liver',
      nameEN: 'Liver & Gallbladder',
      lives: '1 – 2 ชีวิต',
      livesEN: '1 – 2 Lives',
      cit: '8 – 12 ชม.',
      baseColor: [0.64, 0.20, 0.10],
      rimColor: [0.98, 0.58, 0.32],
      focusPos: [-0.14, 0.04, 0.07],
      explodeVec: [-0.48, 0.04, 0.22],
      focusRadius: 0.29,
      camDist: 2.30,
      idealYaw: 0.32,
      anatomyTags: ['กลีบตับขวา–ซ้าย', 'ถุงน้ำดีสีมรกต', 'เมตาบอลิซึมสีอำพัน'],
      animLabelTH: '✨ การไหลเวียน Portal Vein + เมตาบอลิซึมสีทองอำพันทั่วกลีบตับ',
      descTH: 'ตับสามารถแบ่งกลีบเพื่อปลูกถ่ายให้ทั้งผู้ใหญ่และเด็ก (Split Liver) ช่วยชีวิตผู้ป่วยตับวายเฉียบพลัน ตับแข็งระยะสุดท้าย และมะเร็งตับระยะเริ่มต้น',
      tele: {
        title: 'HEPATIC PORTAL FLUX',
        val: '1.45',
        unit: 'L/MIN',
        colorLight: '#b45309',
        colorDark: '#fbbf24',
        cold: '8–12 ชม. • 4°C'
      }
    },
    {
      id: 'kidneys',
      aliases: ['kidneys', 'kidney', '4'],
      animType: 4,
      icon: '🫘',
      nameTH: 'ไต 2 ข้าง (Kidneys)',
      shortTH: 'ไต 2 ข้าง',
      shortEN: 'Kidneys (2)',
      nameEN: 'Kidneys (Pair)',
      lives: '2 ชีวิตใหม่',
      livesEN: '2 New Lives',
      cit: '24 – 36 ชม.',
      baseColor: [0.54, 0.19, 0.76],
      rimColor: [0.84, 0.58, 1.0],
      focusPos: [0.0, -0.26, -0.10],
      explodeVec: [0.42, -0.08, -0.34],
      focusRadius: 0.34,
      camDist: 2.40,
      idealYaw: 2.84,
      anatomyTags: ['ต่อมหมวกไต', 'หลอดเลือดไต', 'ท่อไตด้านหลัง'],
      animLabelTH: '💧 กรองของเสียด้านหลังช่องท้อง + คลื่นลำเลียงลงท่อไตทั้ง 2 ข้าง',
      descTH: 'อวัยวะที่มีผู้ป่วยรอรับมากที่สุดในประเทศไทย ตั้งอยู่ด้านหลังช่องท้องพร้อมต่อมหมวกไตและหลอดเลือดไต ช่วยให้ผู้ป่วยไตวายระยะสุดท้ายหลุดพ้นจากการฟอกเลือด',
      tele: {
        title: 'RENAL FILTRATION WAVE',
        val: '108',
        unit: 'eGFR',
        colorLight: '#7c3aed',
        colorDark: '#c4b5fd',
        cold: '24–36 ชม. • 4°C'
      }
    },
    {
      id: 'pancreas',
      aliases: ['pancreas', '5'],
      animType: 5,
      icon: '🧬',
      nameTH: 'ตับอ่อน (Pancreas)',
      shortTH: 'ตับอ่อน',
      shortEN: 'Pancreas',
      nameEN: 'Pancreas',
      lives: '1 ชีวิตใหม่',
      livesEN: '1 New Life',
      cit: '12 – 18 ชม.',
      baseColor: [0.88, 0.60, 0.12],
      rimColor: [1.0, 0.90, 0.46],
      focusPos: [0.04, -0.13, 0.01],
      explodeVec: [0.48, -0.02, 0.22],
      focusRadius: 0.24,
      camDist: 2.15,
      idealYaw: -0.18,
      anatomyTags: ['กลุ่มเซลล์ไอส์เล็ต', 'ท่อตับอ่อน', 'ส่วนโค้งดูโอดีนัม'],
      animLabelTH: '🧬 กะพริบหลั่งอินซูลินจากกลุ่มเซลล์ไอส์เล็ตตามท่อตับอ่อนสู่ดูโอดีนัม',
      descTH: 'ช่วยฟื้นฟูการสร้างอินซูลินในผู้ป่วยเบาหวานชนิดที่ 1 รุนแรงที่มีภาวะแทรกซ้อนทางไต โอบรับพอดีในส่วนโค้งลำไส้เล็กส่วนต้น (Duodenal C-Loop)',
      tele: {
        title: 'ISLET INSULIN PULSE',
        val: '88',
        unit: 'mg/dL',
        colorLight: '#b45309',
        colorDark: '#fde68a',
        cold: '12–18 ชม. • 4°C'
      }
    },
    {
      id: 'intestine',
      aliases: ['intestine', 'small-intestine', '6'],
      animType: 6,
      icon: '🩹',
      nameTH: 'ลำไส้เล็ก (Small Intestine)',
      shortTH: 'ลำไส้เล็ก',
      shortEN: 'Intestine',
      nameEN: 'Small Intestine',
      lives: '1 ชีวิตใหม่',
      livesEN: '1 New Life',
      cit: '6 – 8 ชม.',
      baseColor: [0.88, 0.45, 0.22],
      rimColor: [1.0, 0.76, 0.52],
      focusPos: [0.0, -0.52, 0.06],
      explodeVec: [0.0, -0.32, 0.40],
      focusRadius: 0.34,
      camDist: 2.45,
      idealYaw: 0.06,
      anatomyTags: ['ขดลำไส้ 3 มิติ', 'คลื่น Peristalsis', 'การดูดซึมสารอาหาร'],
      animLabelTH: '〰️ คลื่นบีบตัว 3 มิติ (Peristalsis) เคลื่อนตัวต่อเนื่องตลอดขดลำไส้',
      descTH: 'มอบโอกาสให้ผู้ป่วยภาวะลำไส้ล้มเหลวถาวรที่ไม่สามารถรับสารอาหารทางปากได้ กลับมาดูดซึมสารอาหารและดำเนินชีวิตได้อย่างปกติ',
      tele: {
        title: 'ENTERIC PERISTALSIS',
        val: '11.4',
        unit: 'CPM',
        colorLight: '#c2410c',
        colorDark: '#fdba74',
        cold: '6–8 ชม. • 4°C'
      }
    },
    {
      id: 'corneas',
      aliases: ['corneas', 'cornea', '7'],
      animType: 7,
      icon: '👁️',
      nameTH: 'กระจกตา 2 ดวง (Corneas)',
      shortTH: 'กระจกตา',
      shortEN: 'Corneas',
      nameEN: 'Corneas (Pair)',
      lives: 'คืนแสงสว่าง 2 ราย',
      livesEN: 'Restore 2 Sights',
      cit: '7 – 14 วัน',
      baseColor: [0.10, 0.62, 0.94],
      rimColor: [0.68, 0.95, 1.0],
      focusPos: [0.0, 1.44, 0.16],
      explodeVec: [0.0, 0.24, 0.34],
      focusRadius: 0.22,
      camDist: 1.90,
      idealYaw: 0.0,
      anatomyTags: ['กระจกตาใส', 'ม่านตาสีฟ้าคราม', 'เส้นประสาทตา'],
      animLabelTH: '👁️ ปรับโฟกัสการหักเหแสงผ่านกระจกตาใสส่งสัญญาณสู่เส้นประสาทตา',
      descTH: 'ช่วยคืนการมองเห็นให้ผู้พิการทางสายตาจากกระจกตาขุ่นมัวหรือบาดเจ็บ เก็บรักษาในน้ำยาพิเศษของธนาคารดวงตาสภากาชาดไทยได้นาน 7–14 วัน',
      tele: {
        title: 'OPTICAL REFRACTION',
        val: '43.2',
        unit: 'DIOPT',
        colorLight: '#0369a1',
        colorDark: '#7dd3fc',
        cold: '7–14 วัน • EYE'
      }
    },
    {
      id: 'tissues',
      aliases: ['tissues', 'tissue', 'valves', '8'],
      animType: 8,
      icon: '✨',
      nameTH: 'ลิ้นหัวใจ กระดูก & ผิวหนัง',
      shortTH: 'เนื้อเยื่อ',
      shortEN: 'Tissues',
      nameEN: 'Valves, Bone & Skin',
      lives: 'ช่วยได้อีกหลายสิบราย',
      livesEN: 'Dozens More Lives',
      cit: 'ธนาคารเนื้อเยื่อ',
      baseColor: [0.14, 0.70, 0.65],
      rimColor: [0.58, 0.98, 0.90],
      focusPos: [0.0, 0.20, 0.0],
      explodeVec: [-0.38, 0.18, -0.30],
      focusRadius: 0.65,
      camDist: 4.35,
      idealYaw: 0.26,
      anatomyTags: ['ลิ้นหัวใจ 3 แฉก', 'ซี่โครง 7 คู่', 'โครงกระดูกและเนื้อเยื่อ'],
      animLabelTH: '⚡ จังหวะเปิด–ปิดลิ้นหัวใจ 3 แฉก + คลื่นฟื้นฟูโครงสร้างซี่โครงและกระดูก',
      descTH: 'เนื้อเยื่อจากผู้บริจาค 1 ท่านสามารถช่วยเด็กโรคหัวใจพิการแต่กำเนิด ผู้ป่วยไฟไหม้น้ำร้อนลวก และผู้ป่วยเนื้องอกกระดูกได้อีกหลายสิบชีวิต',
      tele: {
        title: 'VALVE DOPPLER • REGEN',
        val: '3.4',
        unit: 'cm²',
        colorLight: '#247870',
        colorDark: '#5eead4',
        cold: 'TISSUE BANK'
      }
    }
  ];

  function resolveOrgan(idOrIndex) {
    if (idOrIndex === null || idOrIndex === undefined || idOrIndex === '' || idOrIndex === 'all' || idOrIndex === 0) {
      return null;
    }
    var key = String(idOrIndex).trim().toLowerCase();
    for (var i = 0; i < EIGHT_ORGANS.length; i++) {
      var o = EIGHT_ORGANS[i];
      if (o.id === key || o.aliases.indexOf(key) !== -1) {
        return o;
      }
    }
    return null;
  }

  function cloneOrgansData() {
    return EIGHT_ORGANS.map(function (o) {
      return {
        id: o.id,
        animType: o.animType,
        icon: o.icon,
        nameTH: o.nameTH,
        shortTH: o.shortTH,
        shortEN: o.shortEN,
        nameEN: o.nameEN,
        lives: o.lives,
        livesEN: o.livesEN,
        cit: o.cit,
        anatomyTags: o.anatomyTags.slice(),
        animLabelTH: o.animLabelTH,
        descTH: o.descTH,
        baseColor: o.baseColor.slice(),
        rimColor: o.rimColor.slice(),
        focusPos: o.focusPos.slice(),
        explodeVec: o.explodeVec.slice(),
        focusRadius: o.focusRadius,
        camDist: o.camDist,
        idealYaw: o.idealYaw,
        tele: Object.assign({}, o.tele)
      };
    });
  }

  function evalTelemetryWave(organId, t) {
    var resolved = resolveOrgan(organId);
    var id = resolved ? resolved.id : null;

    if (!id || id === 'heart') {
      // Authentic P-QRS-T Electrocardiogram @ 72 BPM (1.2 Hz)
      var cyc = ((t * 1.20) % 1.0 + 1.0) % 1.0;
      var p = 0.16 * Math.exp(-Math.pow((cyc - 0.12) / 0.032, 2));
      var q = -0.18 * Math.exp(-Math.pow((cyc - 0.20) / 0.012, 2));
      var r = 0.96 * Math.exp(-Math.pow((cyc - 0.225) / 0.013, 2));
      var s = -0.28 * Math.exp(-Math.pow((cyc - 0.25) / 0.014, 2));
      var tw = 0.28 * Math.exp(-Math.pow((cyc - 0.42) / 0.055, 2));
      return p + q + r + s + tw - 0.12;
    }
    if (id === 'lungs') {
      // Plateau Capnography / Respiratory Flow @ 15 breaths/min
      var cL = ((t * 0.26) % 1.0 + 1.0) % 1.0;
      var rise = 1.0 / (1.0 + Math.exp(-(cL - 0.16) * 32.0));
      var fall = 1.0 / (1.0 + Math.exp((cL - 0.64) * 36.0));
      return (rise * fall * (0.82 + 0.18 * cL)) * 1.45 - 0.68;
    }
    if (id === 'liver') {
      return 0.48 * Math.sin(t * 2.4) + 0.24 * Math.sin(t * 4.8 + 0.6) + 0.12 * Math.cos(t * 7.2);
    }
    if (id === 'kidneys') {
      var cK = ((t * 0.72) % 1.0 + 1.0) % 1.0;
      var bolus = 0.85 * Math.exp(-Math.pow((cK - 0.30) / 0.065, 2));
      return bolus + 0.16 * Math.sin(t * 6.2) - 0.30;
    }
    if (id === 'pancreas') {
      var cP = ((t * 0.95) % 1.0 + 1.0) % 1.0;
      var burst = Math.exp(-Math.pow((cP - 0.35) / 0.09, 2)) * (0.65 + 0.35 * Math.sin(t * 18.0));
      return burst * 1.15 - 0.45;
    }
    if (id === 'intestine') {
      return 0.56 * Math.sin(t * 5.2) + 0.26 * Math.sin(t * 2.6 + 1.2);
    }
    if (id === 'corneas') {
      var env = 0.55 + 0.45 * Math.sin(t * 2.8);
      return env * Math.sin(t * 14.0) * 0.78;
    }
    // Tissues: Tri-leaflet valve Doppler + osteo-regeneration envelope
    var cT = ((t * 1.20) % 1.0 + 1.0) % 1.0;
    var openC = 0.85 * Math.exp(-Math.pow((cT - 0.14) / 0.025, 2));
    var closeC = -0.58 * Math.exp(-Math.pow((cT - 0.31) / 0.028, 2));
    return openC + closeC + 0.18 * Math.sin(t * 3.4);
  }

  function injectScopedStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.rja3d-wrap{position:relative;width:100%;height:100%;min-height:340px;overflow:hidden;border-radius:36px 36px 28px 28px / 44px 44px 26px 26px;background:transparent;user-select:none;-webkit-user-select:none;}',
      '.rja3d-wrap.rja3d-no-env{border-radius:0;overflow:visible;}',
      '.rja3d-host{position:absolute;inset:0;width:100%;height:100%;background:transparent;cursor:grab;touch-action:pan-y;-webkit-tap-highlight-color:transparent;}',
      '.rja3d-host.rja3d-dragging{cursor:grabbing;}',
      '.rja3d-host canvas{display:block;width:100%;height:100%;background:transparent !important;}',
      '.rja3d-hud-bottom{position:absolute;left:0;right:0;bottom:6px;z-index:10;padding:0 10px;display:flex;align-items:center;justify-content:center;gap:10px;pointer-events:none;}',
      '.rja3d-orbit-hint{display:inline-flex;align-items:center;gap:5px;padding:2px 0;background:transparent;border:none;color:#247870;opacity:0.84;font-family:inherit;font-size:11px;font-weight:700;text-shadow:0 1px 8px rgba(255,255,255,0.95);pointer-events:none;transition:opacity 0.25s ease,color 0.25s ease;}',
      '.rja3d-wrap.rja3d-dark .rja3d-orbit-hint{color:#5eead4;opacity:0.86;text-shadow:0 1px 10px rgba(8,12,20,0.95);}',
      '.rja3d-wrap.rja3d-interacted .rja3d-orbit-hint{opacity:0.62;}',
      '.rja3d-reset-btn{position:absolute;right:8px;bottom:4px;z-index:11;width:30px;height:30px;border-radius:9999px;border:none;background:rgba(255,255,255,0.44);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#247870;opacity:0.88;display:inline-flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;line-height:1;cursor:pointer;pointer-events:auto;text-shadow:0 1px 6px rgba(255,255,255,0.92);transition:opacity 0.2s ease,transform 0.18s ease,color 0.2s ease,background-color 0.2s ease;}',
      '.rja3d-reset-btn:hover{opacity:1;color:#d9486b;background:rgba(255,255,255,0.78);transform:scale(1.08);}',
      '.rja3d-reset-btn:active{transform:scale(0.94);}',
      '.rja3d-wrap.rja3d-dark .rja3d-reset-btn{background:rgba(20,28,40,0.52);color:#5eead4;text-shadow:0 1px 8px rgba(8,12,20,0.95);}',
      '.rja3d-wrap.rja3d-dark .rja3d-reset-btn:hover{color:#fda4af;background:rgba(30,42,58,0.78);}',
      '.rja3d-explode-btn{position:absolute;left:8px;bottom:4px;z-index:11;height:30px;padding:0 10px;border-radius:9999px;border:none;background:rgba(255,255,255,0.46);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:#247870;opacity:0.90;display:inline-flex;align-items:center;justify-content:center;gap:4px;font-family:inherit;font-size:10.5px;font-weight:700;line-height:1;cursor:pointer;pointer-events:auto;text-shadow:0 1px 6px rgba(255,255,255,0.92);transition:opacity 0.2s ease,transform 0.18s ease,color 0.2s ease,background-color 0.2s ease;}',
      '.rja3d-explode-btn:hover{opacity:1;color:#d9486b;background:rgba(255,255,255,0.80);transform:translateY(-1px);}',
      '.rja3d-explode-btn:active{transform:scale(0.95);}',
      '.rja3d-explode-btn.rja3d-is-exploded{background:rgba(217,72,107,0.18);color:#d9486b;}',
      '.rja3d-wrap.rja3d-dark .rja3d-explode-btn{background:rgba(20,28,40,0.54);color:#5eead4;text-shadow:0 1px 8px rgba(8,12,20,0.95);}',
      '.rja3d-wrap.rja3d-dark .rja3d-explode-btn:hover,.rja3d-wrap.rja3d-dark .rja3d-explode-btn.rja3d-is-exploded{color:#fda4af;background:rgba(48,26,38,0.78);}',
      '.rja3d-lang-bar{position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:13;display:inline-flex;align-items:center;gap:2px;padding:2px;border-radius:9999px;background:rgba(255,255,255,0.34);backdrop-filter:blur(12px) saturate(145%);-webkit-backdrop-filter:blur(12px) saturate(145%);border:1px solid rgba(255,255,255,0.58);box-shadow:0 4px 12px rgba(15,30,50,0.08),inset 0 1px 0 rgba(255,255,255,0.68);pointer-events:auto;}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-bar{background:rgba(16,24,36,0.44);border-color:rgba(255,255,255,0.16);box-shadow:0 4px 14px rgba(0,0,0,0.28);}',
      '.rja3d-lang-btn{border:none;background:transparent;color:#33485e;font-family:inherit;font-size:10px;font-weight:700;line-height:1;padding:4px 8px;border-radius:9999px;cursor:pointer;transition:background-color 0.18s ease,color 0.18s ease,transform 0.14s ease;}',
      '.rja3d-lang-btn:hover{color:#247870;}',
      '.rja3d-lang-btn.rja3d-lang-active{background:rgba(36,120,112,0.85);color:#ffffff;box-shadow:0 2px 6px rgba(36,120,112,0.28);}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-btn{color:#a9bdd4;}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-btn:hover{color:#5eead4;}',
      '.rja3d-wrap.rja3d-dark .rja3d-lang-btn.rja3d-lang-active{background:rgba(94,234,212,0.24);color:#5eead4;box-shadow:inset 0 0 0 1px rgba(94,234,212,0.45);}',
      '.rja3d-organ-col{position:absolute;top:52px;z-index:11;display:flex;flex-direction:column;gap:6px;pointer-events:none;max-width:154px;}',
      '.rja3d-col-left{left:10px;align-items:flex-start;}',
      '.rja3d-col-right{right:10px;align-items:flex-end;}',
      '.rja3d-glass-organ{pointer-events:auto;display:inline-flex;align-items:center;gap:6px;width:146px;max-width:100%;padding:5px 9px 5px 6px;border-radius:9999px;background:rgba(255,255,255,0.32);backdrop-filter:blur(12px) saturate(145%);-webkit-backdrop-filter:blur(12px) saturate(145%);border:1px solid rgba(255,255,255,0.58);box-shadow:0 4px 12px rgba(15,30,50,0.07),inset 0 1px 0 rgba(255,255,255,0.72);color:#162230;font-family:inherit;text-align:left;cursor:pointer;user-select:none;transition:transform 0.18s cubic-bezier(0.22,1,0.36,1),background-color 0.2s ease,border-color 0.2s ease,box-shadow 0.2s ease,opacity 0.2s ease;}',
      '.rja3d-col-right .rja3d-glass-organ{flex-direction:row-reverse;text-align:right;padding:5px 6px 5px 9px;}',
      '.rja3d-glass-organ:hover{transform:translateY(-1px) scale(1.02);background:rgba(255,255,255,0.56);border-color:rgba(36,120,112,0.48);box-shadow:0 6px 16px rgba(36,120,112,0.16),inset 0 1px 0 rgba(255,255,255,0.88);}',
      '.rja3d-glass-organ:active{transform:scale(0.96);}',
      '.rja3d-glass-organ.rja3d-organ-active{background:rgba(36,120,112,0.20);border-color:rgba(36,120,112,0.72);box-shadow:0 0 14px rgba(36,120,112,0.24),inset 0 1px 0 rgba(255,255,255,0.78);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-organ{background:rgba(16,24,36,0.36);border-color:rgba(255,255,255,0.15);box-shadow:0 4px 14px rgba(0,0,0,0.26),inset 0 1px 0 rgba(255,255,255,0.10);color:#f4f7fb;}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-organ:hover{background:rgba(24,36,52,0.62);border-color:rgba(94,234,212,0.52);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-organ.rja3d-organ-active{background:rgba(94,234,212,0.20);border-color:rgba(94,234,212,0.75);box-shadow:0 0 16px rgba(94,234,212,0.22),inset 0 1px 0 rgba(255,255,255,0.18);}',
      '.rja3d-glass-icon{width:24px;height:24px;border-radius:9999px;display:inline-flex;align-items:center;justify-content:center;font-size:13px;line-height:1;flex-shrink:0;background:rgba(255,255,255,0.44);box-shadow:inset 0 1px 2px rgba(15,30,50,0.08);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-icon{background:rgba(255,255,255,0.08);}',
      '.rja3d-glass-meta{min-width:0;display:flex;flex-direction:column;line-height:1.15;}',
      '.rja3d-glass-name{font-size:10.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 6px rgba(255,255,255,0.82);}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-name{text-shadow:0 1px 8px rgba(8,12,20,0.92);}',
      '.rja3d-glass-sub{font-size:8.5px;font-weight:600;color:#247870;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0.92;}',
      '.rja3d-wrap.rja3d-dark .rja3d-glass-sub{color:#5eead4;}',
      '.rja3d-wrap.rja3d-compact .rja3d-lang-bar{top:38px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-organ-col{top:68px;gap:4px;max-width:108px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-col-left{left:5px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-col-right{right:5px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-glass-organ{width:auto;max-width:104px;padding:3px 7px 3px 4px;gap:4px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-col-right .rja3d-glass-organ{padding:3px 4px 3px 7px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-glass-icon{width:20px;height:20px;font-size:11px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-glass-name{font-size:9.5px;}',
      '.rja3d-wrap.rja3d-compact .rja3d-glass-sub{display:none;}',
      '.rja3d-wrap.rja3d-micro .rja3d-organ-col{top:64px;gap:4px;}',
      '.rja3d-wrap.rja3d-micro .rja3d-glass-organ{width:30px;height:30px;padding:0;justify-content:center;}',
      '.rja3d-wrap.rja3d-micro .rja3d-glass-meta{display:none;}',
      '.rja3d-unsupported{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:16px;font-size:12px;color:#247870;}',
      '.rja3d-wrap.rja3d-dark .rja3d-unsupported{color:#5eead4;}'
    ].join('\n');
    document.head.appendChild(style);
  }

  // ==========================================================================
  // 2. COMPACT 3D MATRIX & VECTOR MATH (ZERO EXTERNAL DEPENDENCIES)
  // ==========================================================================
  function v3Sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function v3Add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function v3Cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }
  function v3Dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function v3Norm(v) {
    var l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function samplePolyline(pts, t) {
    var n = pts.length;
    if (n === 0) return [0, 0, 0];
    if (n === 1) return pts[0].slice();
    var clamped = clamp(t, 0, 0.9999);
    var f = clamped * (n - 1);
    var idx = Math.floor(f);
    var frac = f - idx;
    var a = pts[idx], b = pts[Math.min(n - 1, idx + 1)];
    return [lerp(a[0], b[0], frac), lerp(a[1], b[1], frac), lerp(a[2], b[2], frac)];
  }

  function mat4Identity() {
    var m = new Float32Array(16);
    m[0] = m[5] = m[10] = m[15] = 1;
    return m;
  }

  function mat4Translate(x, y, z) {
    var m = mat4Identity();
    m[12] = x; m[13] = y; m[14] = z;
    return m;
  }

  function mat4ScaleAbout(pivot, sx, sy, sz) {
    var m = mat4Identity();
    m[0] = sx; m[5] = sy; m[10] = sz;
    m[12] = pivot[0] * (1 - sx);
    m[13] = pivot[1] * (1 - sy);
    m[14] = pivot[2] * (1 - sz);
    return m;
  }

  function mat4TransformAbout(pivot, offset, s) {
    var m = mat4Identity();
    m[0] = s; m[5] = s; m[10] = s;
    m[12] = pivot[0] * (1 - s) + offset[0];
    m[13] = pivot[1] * (1 - s) + offset[1];
    m[14] = pivot[2] * (1 - s) + offset[2];
    return m;
  }

  function mat4Multiply(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) {
      for (var r = 0; r < 4; r++) {
        o[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return o;
  }

  function mat4Perspective(fovRad, aspect, near, far, isWebGPU) {
    var f = 1.0 / Math.tan(fovRad * 0.5);
    var m = new Float32Array(16);
    m[0] = f / Math.max(0.08, aspect);
    m[5] = f;
    m[11] = -1;
    if (isWebGPU) {
      // Depth range [0, 1] for WebGPU
      m[10] = far / (near - far);
      m[14] = (far * near) / (near - far);
    } else {
      // Depth range [-1, 1] for WebGL2
      m[10] = (far + near) / (near - far);
      m[14] = (2 * far * near) / (near - far);
    }
    return m;
  }

  function mat4LookAt(eye, target, up) {
    var z = v3Norm(v3Sub(eye, target));
    var x = v3Norm(v3Cross(up, z));
    var y = v3Cross(z, x);
    var m = new Float32Array(16);
    m[0] = x[0]; m[1] = y[0]; m[2] = z[0]; m[3] = 0;
    m[4] = x[1]; m[5] = y[1]; m[6] = z[1]; m[7] = 0;
    m[8] = x[2]; m[9] = y[2]; m[10] = z[2]; m[11] = 0;
    m[12] = -v3Dot(x, eye);
    m[13] = -v3Dot(y, eye);
    m[14] = -v3Dot(z, eye);
    m[15] = 1;
    return m;
  }

  // ==========================================================================
  // 3. MATHEMATICALLY OUTWARD-VERIFIED 3D MESH BUILDER (8 floats/vertex = 32B)
  //    Layout: [px, py, pz, nx, ny, nz, fadeAlpha, subPartTag]
  // ==========================================================================
  function createMeshBuilder() {
    var pos = [];
    var refNorm = [];
    var uv = [];
    var indices = [];

    function addVertex(x, y, z, rnx, rny, rnz, fadeVal, subTag) {
      var idx = pos.length / 3;
      pos.push(x, y, z);
      refNorm.push(rnx, rny, rnz);
      uv.push(fadeVal !== undefined ? fadeVal : 1.0, subTag !== undefined ? subTag : 0.0);
      return idx;
    }

    function pushOutwardTri(i0, i1, i2) {
      var p0 = i0 * 3, p1 = i1 * 3, p2 = i2 * 3;
      var ax = pos[p1] - pos[p0], ay = pos[p1 + 1] - pos[p0 + 1], az = pos[p1 + 2] - pos[p0 + 2];
      var bx = pos[p2] - pos[p0], by = pos[p2 + 1] - pos[p0 + 1], bz = pos[p2 + 2] - pos[p0 + 2];
      var gnx = ay * bz - az * by;
      var gny = az * bx - ax * bz;
      var gnz = ax * by - ay * bx;
      var rx = refNorm[p0] + refNorm[p1] + refNorm[p2];
      var ry = refNorm[p0 + 1] + refNorm[p1 + 1] + refNorm[p2 + 1];
      var rz = refNorm[p0 + 2] + refNorm[p1 + 2] + refNorm[p2 + 2];
      if (gnx * rx + gny * ry + gnz * rz < 0) {
        indices.push(i0, i2, i1);
      } else {
        indices.push(i0, i1, i2);
      }
    }

    function addEllipsoid(cx, cy, cz, rx, ry, rz, segU, segV, deformFn, opts) {
      opts = opts || {};
      var uN = segU || 26, vN = segV || 20;
      var base = pos.length / 3;
      var subTag = opts.subTag || 0.0;
      for (var iv = 0; iv <= vN; iv++) {
        var v = iv / vN;
        var phi = v * Math.PI;
        var sinP = Math.sin(phi), cosP = Math.cos(phi);
        for (var iu = 0; iu <= uN; iu++) {
          var u = iu / uN;
          var theta = u * Math.PI * 2;
          var nx = sinP * Math.cos(theta);
          var ny = cosP;
          var nz = sinP * Math.sin(theta);
          var x = nx * rx, y = ny * ry, z = nz * rz;
          if (deformFn) {
            var res = deformFn(x, y, z, nx, ny, nz, u, v);
            x = res[0]; y = res[1]; z = res[2];
          }
          var fVal = opts.fadeFn ? opts.fadeFn(v, u, ny) : 1.0;
          addVertex(cx + x, cy + y, cz + z, nx, ny, nz, fVal, subTag);
        }
      }
      var stride = uN + 1;
      for (var r = 0; r < vN; r++) {
        for (var c = 0; c < uN; c++) {
          var a = base + r * stride + c;
          var b = a + 1;
          var cIdx = a + stride;
          var d = cIdx + 1;
          pushOutwardTri(a, b, cIdx);
          pushOutwardTri(b, d, cIdx);
        }
      }
    }

    function addLoft(rings, segU, opts) {
      opts = opts || {};
      var uN = segU || 36;
      var base = pos.length / 3;
      var subTag = opts.subTag || 0.0;
      for (var r = 0; r < rings.length; r++) {
        var ring = rings[r];
        var fVal = ring.fade !== undefined ? ring.fade : 1.0;
        for (var iu = 0; iu <= uN; iu++) {
          var theta = (iu / uN) * Math.PI * 2;
          var ct = Math.cos(theta), st = Math.sin(theta);
          var chestGroove = ring.chestIndent ? (-ring.chestIndent * Math.exp(-Math.pow(ct / 0.28, 2)) * Math.max(0, st)) : 0;
          var spineGroove = ring.spineIndent ? (ring.spineIndent * Math.exp(-Math.pow(ct / 0.26, 2)) * Math.max(0, -st)) : 0;
          var x = (ring.cx || 0) + ct * ring.rx;
          var z = (ring.cz || 0) + st * ring.rz + chestGroove + spineGroove;
          addVertex(x, ring.y, z, ct, 0.0, st, fVal, subTag);
        }
      }
      var stride = uN + 1;
      for (var rr = 0; rr < rings.length - 1; rr++) {
        for (var cc = 0; cc < uN; cc++) {
          var a = base + rr * stride + cc;
          var b = a + 1;
          var cIdx = a + stride;
          var d = cIdx + 1;
          pushOutwardTri(a, b, cIdx);
          pushOutwardTri(b, d, cIdx);
        }
      }
    }

    function addTube(pts, radFn, segSides, opts) {
      opts = opts || {};
      var sides = segSides || 14;
      if (pts.length < 2) return;
      var base = pos.length / 3;
      var subTag = opts.subTag || 0.0;
      var capStart = opts.capStart !== undefined ? opts.capStart : true;
      var capEnd = opts.capEnd !== undefined ? opts.capEnd : true;

      var t0 = v3Norm(v3Sub(pts[1], pts[0]));
      var initRef = Math.abs(t0[1]) < 0.88 ? [0, 1, 0] : [1, 0, 0];
      var norm = v3Norm(v3Cross(initRef, t0));
      var binorm = v3Norm(v3Cross(t0, norm));
      var prevT = t0;

      for (var i = 0; i < pts.length; i++) {
        var t = i / (pts.length - 1);
        var p = pts[i];
        var pPrev = pts[Math.max(0, i - 1)];
        var pNext = pts[Math.min(pts.length - 1, i + 1)];
        var tang = v3Norm(v3Sub(pNext, pPrev));

        if (i > 0) {
          var axis = v3Cross(prevT, tang);
          var aLen = Math.hypot(axis[0], axis[1], axis[2]);
          if (aLen > 1e-5) {
            var ax = [axis[0] / aLen, axis[1] / aLen, axis[2] / aLen];
            var ang = Math.acos(clamp(v3Dot(prevT, tang), -1, 1));
            var caR = Math.cos(ang), saR = Math.sin(ang);
            var axN = v3Cross(ax, norm), axDotN = v3Dot(ax, norm);
            norm = v3Norm([
              norm[0] * caR + axN[0] * saR + ax[0] * axDotN * (1 - caR),
              norm[1] * caR + axN[1] * saR + ax[1] * axDotN * (1 - caR),
              norm[2] * caR + axN[2] * saR + ax[2] * axDotN * (1 - caR)
            ]);
          }
          binorm = v3Norm(v3Cross(tang, norm));
          prevT = tang;
        }

        var r = typeof radFn === 'function' ? radFn(t, i) : radFn;
        var fVal = opts.fadeFn ? opts.fadeFn(t) : 1.0;

        for (var s = 0; s <= sides; s++) {
          var angS = (s / sides) * Math.PI * 2;
          var ca = Math.cos(angS), sa = Math.sin(angS);
          var rnx = norm[0] * ca + binorm[0] * sa;
          var rny = norm[1] * ca + binorm[1] * sa;
          var rnz = norm[2] * ca + binorm[2] * sa;
          addVertex(
            p[0] + rnx * r,
            p[1] + rny * r,
            p[2] + rnz * r,
            rnx, rny, rnz,
            fVal, subTag
          );
        }
      }

      var stride = sides + 1;
      for (var ii = 0; ii < pts.length - 1; ii++) {
        for (var ss = 0; ss < sides; ss++) {
          var a = base + ii * stride + ss;
          var b = a + 1;
          var cIdx = a + stride;
          var d = cIdx + 1;
          pushOutwardTri(a, b, cIdx);
          pushOutwardTri(b, d, cIdx);
        }
      }

      var rStart = typeof radFn === 'function' ? radFn(0, 0) : radFn;
      var rEnd = typeof radFn === 'function' ? radFn(1, pts.length - 1) : radFn;
      if (capStart && rStart > 0.002) {
        var f0 = opts.fadeFn ? opts.fadeFn(0) : 1.0;
        addEllipsoid(pts[0][0], pts[0][1], pts[0][2], rStart, rStart, rStart, 10, 8, null, {
          subTag: subTag,
          fadeFn: function () { return f0; }
        });
      }
      if (capEnd && rEnd > 0.002) {
        var lp = pts[pts.length - 1];
        var f1 = opts.fadeFn ? opts.fadeFn(1) : 1.0;
        addEllipsoid(lp[0], lp[1], lp[2], rEnd, rEnd, rEnd, 10, 8, null, {
          subTag: subTag,
          fadeFn: function () { return f1; }
        });
      }
    }

    function addTorus(cx, cy, cz, R, r, segU, segV, tiltX, tiltY, opts) {
      opts = opts || {};
      var uN = segU || 36, vN = segV || 14;
      var base = pos.length / 3;
      var subTag = opts.subTag || 0.0;
      var cxT = Math.cos(tiltX || 0), sxT = Math.sin(tiltX || 0);
      var cyT = Math.cos(tiltY || 0), syT = Math.sin(tiltY || 0);

      function rot(x, y, z) {
        var y1 = y * cxT - z * sxT;
        var z1 = y * sxT + z * cxT;
        return [x * cyT + z1 * syT, y1, -x * syT + z1 * cyT];
      }

      for (var iu = 0; iu <= uN; iu++) {
        var u = (iu / uN) * Math.PI * 2;
        var cu = Math.cos(u), su = Math.sin(u);
        for (var iv = 0; iv <= vN; iv++) {
          var v = (iv / vN) * Math.PI * 2;
          var cv = Math.cos(v), sv = Math.sin(v);
          var lp = rot((R + r * cv) * cu, r * sv, (R + r * cv) * su);
          var ln = rot(cv * cu, sv, cv * su);
          addVertex(cx + lp[0], cy + lp[1], cz + lp[2], ln[0], ln[1], ln[2], 1.0, subTag);
        }
      }
      var stride = vN + 1;
      for (var ui = 0; ui < uN; ui++) {
        for (var vi = 0; vi < vN; vi++) {
          var a = base + ui * stride + vi;
          var b = a + 1;
          var cIdx = a + stride;
          var d = cIdx + 1;
          pushOutwardTri(a, b, cIdx);
          pushOutwardTri(b, d, cIdx);
        }
      }
    }

    function build() {
      var vCount = pos.length / 3;
      var norm = new Float32Array(vCount * 3);
      for (var i = 0; i < indices.length; i += 3) {
        var i0 = indices[i] * 3, i1 = indices[i + 1] * 3, i2 = indices[i + 2] * 3;
        var ax = pos[i1] - pos[i0], ay = pos[i1 + 1] - pos[i0 + 1], az = pos[i1 + 2] - pos[i0 + 2];
        var bx = pos[i2] - pos[i0], by = pos[i2 + 1] - pos[i0 + 1], bz = pos[i2 + 2] - pos[i0 + 2];
        var nx = ay * bz - az * by;
        var ny = az * bx - ax * bz;
        var nz = ax * by - ay * bx;
        norm[i0] += nx; norm[i0 + 1] += ny; norm[i0 + 2] += nz;
        norm[i1] += nx; norm[i1 + 1] += ny; norm[i1 + 2] += nz;
        norm[i2] += nx; norm[i2 + 1] += ny; norm[i2 + 2] += nz;
      }
      var vertices = new Float32Array(vCount * 8);
      for (var j = 0; j < vCount; j++) {
        var p3 = j * 3, u2 = j * 2, o = j * 8;
        var nnx = norm[p3], nny = norm[p3 + 1], nnz = norm[p3 + 2];
        var l = Math.hypot(nnx, nny, nnz);
        if (l < 1e-5) {
          nnx = refNorm[p3]; nny = refNorm[p3 + 1]; nnz = refNorm[p3 + 2];
          l = Math.hypot(nnx, nny, nnz) || 1;
        }
        vertices[o]     = pos[p3];
        vertices[o + 1] = pos[p3 + 1];
        vertices[o + 2] = pos[p3 + 2];
        vertices[o + 3] = nnx / l;
        vertices[o + 4] = nny / l;
        vertices[o + 5] = nnz / l;
        vertices[o + 6] = uv[u2];
        vertices[o + 7] = uv[u2 + 1];
      }
      return {
        vertices: vertices,
        indices: new Uint32Array(indices),
        indexCount: indices.length
      };
    }

    return {
      addEllipsoid: addEllipsoid,
      addLoft: addLoft,
      addTube: addTube,
      addTorus: addTorus,
      build: build
    };
  }

  // ==========================================================================
  // 4. SHARED ANATOMICAL SPLINES & HIGH-DETAIL MULTI-PART MESH CACHE
  // ==========================================================================
  var INTESTINE_COIL_PTS = [];
  (function buildIntestineSpline() {
    var steps = 132;
    for (var i = 0; i <= steps; i++) {
      var u = i / steps;
      var y = -0.31 - u * 0.45 + 0.012 * Math.cos(u * Math.PI * 14.0);
      var env = Math.sin(u * Math.PI) * 0.34 + 0.66;
      var x = Math.sin(u * Math.PI * 7.0) * 0.215 * env;
      var z = 0.068 + Math.cos(u * Math.PI * 14.0) * 0.044;
      INTESTINE_COIL_PTS.push([x, y, z]);
    }
  })();

  var AORTA_PATH = [
    [0.055, 0.32, 0.085],
    [0.032, 0.47, 0.072],
    [0.018, 0.59, 0.062],
    [0.088, 0.625, 0.012],
    [0.102, 0.50, -0.038],
    [0.042, 0.26, -0.048],
    [0.022, -0.14, -0.058],
    [0.015, -0.58, -0.050]
  ];
  var BRONCHI_L = [[0, 0.98, 0], [0, 0.69, 0], [0.14, 0.56, -0.01], [0.23, 0.44, 0.01], [0.22, 0.28, -0.01]];
  var BRONCHI_R = [[0, 0.98, 0], [0, 0.69, 0], [-0.14, 0.56, -0.01], [-0.23, 0.44, 0.01], [-0.22, 0.28, -0.01]];
  var URETER_L = [[0.195, -0.14, -0.10], [0.195, -0.22, -0.10], [0.15, -0.24, -0.09], [0.11, -0.45, -0.06], [0.055, -0.79, 0.0]];
  var URETER_R = [[-0.195, -0.20, -0.10], [-0.195, -0.28, -0.10], [-0.15, -0.30, -0.09], [-0.11, -0.50, -0.06], [-0.055, -0.79, 0.0]];
  var PANCREAS_PATH = [[0.255, -0.068, -0.042], [0.16, -0.098, -0.01], [0.05, -0.132, 0.025], [-0.05, -0.165, 0.035], [-0.14, -0.185, 0.025], [-0.12, -0.255, 0.025]];
  var OPTIC_L = [[0.095, 1.44, 0.34], [0.095, 1.44, 0.23], [0.055, 1.428, 0.08], [0.0, 1.42, 0.01]];
  var OPTIC_R = [[-0.095, 1.44, 0.34], [-0.095, 1.44, 0.23], [-0.055, 1.428, 0.08], [0.0, 1.42, 0.01]];

  var QUAD_CORNERS = new Float32Array([-1, -1, 1, -1, -1, 1, 1, -1, 1, 1, -1, 1]);

  var PHOTON_SEEDS = [];
  for (var ps = 0; ps < PHOTON_COUNT; ps++) {
    PHOTON_SEEDS.push({
      phase: (ps / PHOTON_COUNT) + (Math.sin(ps * 12.9898) * 0.5 + 0.5) * 0.08,
      speed: 0.22 + ((ps * 37) % 100) / 100 * 0.30,
      lane: ps % 6,
      jitterA: Math.sin(ps * 78.233) * 0.5,
      jitterB: Math.cos(ps * 45.164) * 0.5,
      sizeBase: 0.017 + ((ps * 53) % 100) / 100 * 0.022
    });
  }

  var cachedMeshes = null;

  function getObservatoryMeshes() {
    if (cachedMeshes) return cachedMeshes;
    var meshes = {};

    // A. Seamless Holographic Glass Human Sculpture (Zero cut edges on arms & thighs)
    (function () {
      var b = createMeshBuilder();
      b.addEllipsoid(0, 1.44, 0.0, 0.245, 0.305, 0.268, 32, 24, function (x, y, z, nx, ny, nz) {
        var jaw = ny < -0.18 ? (1.0 - Math.min(0.30, (-ny - 0.18) * 0.38)) : 1.0;
        var front = Math.max(0, nz);
        var nose = Math.exp(-Math.pow(nx / 0.18, 2)) * Math.exp(-Math.pow((ny + 0.04) / 0.24, 2)) * front * 0.030;
        var eyeL = Math.exp(-Math.pow((nx - 0.36) / 0.20, 2) - Math.pow((ny - 0.02) / 0.16, 2)) * front;
        var eyeR = Math.exp(-Math.pow((nx + 0.36) / 0.20, 2) - Math.pow((ny - 0.02) / 0.16, 2)) * front;
        return [x * jaw, y, z * (ny < -0.25 ? 0.91 : 1.0) + nose - (eyeL + eyeR) * 0.016];
      });
      b.addLoft([
        { y: 1.22, rx: 0.118, rz: 0.120, cz: -0.01, fade: 0.85 },
        { y: 1.08, rx: 0.132, rz: 0.130, cz: -0.01, fade: 1.0 },
        { y: 0.98, rx: 0.265, rz: 0.175, cz: -0.01, fade: 1.0 },
        { y: 0.90, rx: 0.505, rz: 0.235, cz: -0.01, fade: 1.0, chestIndent: 0.014, spineIndent: 0.012 },
        { y: 0.74, rx: 0.555, rz: 0.285, cz:  0.00, fade: 1.0, chestIndent: 0.018, spineIndent: 0.018 },
        { y: 0.48, rx: 0.505, rz: 0.312, cz:  0.01, fade: 1.0, chestIndent: 0.016, spineIndent: 0.020 },
        { y: 0.18, rx: 0.445, rz: 0.288, cz:  0.01, fade: 1.0, spineIndent: 0.018 },
        { y: -0.14, rx: 0.398, rz: 0.258, cz: 0.01, fade: 1.0, spineIndent: 0.014 },
        { y: -0.46, rx: 0.432, rz: 0.270, cz: 0.01, fade: 1.0 },
        { y: -0.78, rx: 0.478, rz: 0.288, cz: 0.00, fade: 0.95 },
        { y: -1.00, rx: 0.435, rz: 0.248, cz: 0.00, fade: 0.72 },
        { y: -1.14, rx: 0.265, rz: 0.165, cz: 0.00, fade: 0.25 }
      ], 40);
      [-1, 1].forEach(function (side) {
        b.addTube([
          [side * 0.44, 0.86, -0.01],
          [side * 0.55, 0.79, -0.01],
          [side * 0.63, 0.54,  0.00],
          [side * 0.68, 0.18,  0.02],
          [side * 0.72, -0.22, 0.05],
          [side * 0.74, -0.42, 0.07]
        ], function (t) {
          var deltoid = 0.018 * Math.exp(-Math.pow((t - 0.16) / 0.18, 2));
          return 0.128 * (1.0 - 0.36 * t) + deltoid;
        }, 20, {
          capStart: true,
          capEnd: false,
          fadeFn: function (t) {
            var startBlend = clamp(t / 0.14, 0.35, 1.0);
            var endFade = 1.0 - clamp((t - 0.52) / 0.48, 0.0, 1.0);
            return startBlend * endFade * endFade;
          }
        });
      });
      [-1, 1].forEach(function (side) {
        b.addTube([
          [side * 0.215, -0.84, 0.00],
          [side * 0.228, -1.06, 0.00],
          [side * 0.236, -1.28, 0.01],
          [side * 0.240, -1.48, 0.01]
        ], function (t) { return 0.192 - t * 0.036; }, 20, {
          capStart: true,
          capEnd: false,
          fadeFn: function (t) {
            var endFade = 1.0 - clamp((t - 0.35) / 0.65, 0.0, 1.0);
            return endFade * endFade;
          }
        });
      });
      meshes.body = b.build();
    })();

    // B. Systemic Vascular Tree (Aorta, Vena Cava, Carotid, Subclavian & Iliac)
    (function () {
      var b = createMeshBuilder();
      b.addTube([
        [0.04, 0.28, -0.05],
        [0.025, 0.04, -0.06],
        [0.018, -0.26, -0.06],
        [0.015, -0.58, -0.05]
      ], function (t) { return 0.021 - t * 0.004; }, 12, { subTag: 0.0 });
      [-1, 1].forEach(function (side) {
        b.addTube([
          [0.015, -0.58, -0.05],
          [side * 0.11, -0.82, -0.02],
          [side * 0.19, -1.16, 0.00]
        ], function (t) { return 0.014 - t * 0.004; }, 10, {
          subTag: 0.0,
          capEnd: false,
          fadeFn: function (t) { return 1.0 - clamp((t - 0.5) / 0.5, 0, 1); }
        });
        b.addTube([
          [side * 0.035, 0.62, 0.02],
          [side * 0.062, 0.96, 0.01],
          [side * 0.075, 1.24, 0.02]
        ], function (t) { return 0.011 - t * 0.003; }, 8, { subTag: 0.0 });
        b.addTube([
          [side * 0.05, 0.63, 0.01],
          [side * 0.28, 0.80, 0.00],
          [side * 0.55, 0.72, 0.00],
          [side * 0.64, 0.34, 0.01]
        ], function (t) { return 0.011 - t * 0.004; }, 8, {
          subTag: 0.0,
          capEnd: false,
          fadeFn: function (t) { return 1.0 - clamp((t - 0.6) / 0.4, 0, 1); }
        });
      });
      b.addTube([
        [-0.038, 0.36, 0.02],
        [-0.042, 0.02, -0.02],
        [-0.038, -0.32, -0.04],
        [-0.032, -0.60, -0.04]
      ], 0.019, 12, { subTag: 1.0 });
      meshes.vascular = b.build();
    })();

    // 1. HEART (4 Chambers + Aortic Arch 3 Branches + Coronary Arteries)
    (function () {
      var b = createMeshBuilder();
      b.addEllipsoid(0.055, 0.355, 0.085, 0.118, 0.158, 0.116, 32, 24, function (x, y, z, nx, ny, nz) {
        var tiltX = x + (ny < 0 ? (-ny) * 0.058 : 0);
        var apexTaper = ny < 0 ? (1.0 - (-ny) * 0.44) : (1.0 - ny * 0.12);
        var sulcus = Math.exp(-Math.pow((nx * 0.85 + ny * 0.35) / 0.18, 2)) * Math.max(0, nz) * 0.012;
        return [tiltX * apexTaper, y, z * apexTaper - sulcus];
      }, { subTag: 0.0 });
      b.addEllipsoid(-0.015, 0.445, 0.068, 0.062, 0.056, 0.058, 18, 14, null, { subTag: 0.0 });
      b.addEllipsoid(0.095, 0.455, 0.045, 0.058, 0.052, 0.055, 18, 14, null, { subTag: 0.0 });
      b.addTube([
        [0.032, 0.47, 0.072],
        [0.018, 0.585, 0.062],
        [0.088, 0.625, 0.012],
        [0.102, 0.50, -0.038],
        [0.042, 0.26, -0.048]
      ], 0.025, 16, { subTag: 0.0 });
      b.addTube([[0.024, 0.595, 0.052], [0.005, 0.70, 0.046]], 0.011, 10, { subTag: 0.0 });
      b.addTube([[0.056, 0.618, 0.032], [0.056, 0.72, 0.026]], 0.010, 10, { subTag: 0.0 });
      b.addTube([[0.088, 0.615, 0.008], [0.115, 0.71, -0.002]], 0.010, 10, { subTag: 0.0 });
      b.addTube([[0.045, 0.44, 0.118], [0.088, 0.53, 0.092], [0.145, 0.535, 0.048]], 0.018, 12, { subTag: 1.0 });
      b.addTube([[-0.035, 0.46, 0.052], [-0.046, 0.64, 0.040]], 0.020, 12, { subTag: 1.0 });
      b.addTube([
        [0.035, 0.445, 0.155],
        [0.058, 0.375, 0.190],
        [0.082, 0.295, 0.175],
        [0.104, 0.228, 0.135]
      ], 0.0065, 8, { subTag: 2.0 });
      b.addTube([
        [0.058, 0.375, 0.190],
        [0.118, 0.352, 0.165],
        [0.142, 0.312, 0.125]
      ], 0.005, 8, { subTag: 2.0 });
      b.addTube([
        [0.020, 0.440, 0.150],
        [-0.025, 0.382, 0.162],
        [-0.030, 0.305, 0.142]
      ], 0.0055, 8, { subTag: 2.0 });
      meshes.heart = b.build();
    })();

    // 2. LUNGS (Right 3 Lobes, Left 2 Lobes + Internal Bronchial Tree)
    (function () {
      var b = createMeshBuilder();
      b.addTube([
        [0.0, 0.98, 0.0],
        [0.0, 0.83, 0.0],
        [0.0, 0.68, 0.0]
      ], function (t) { return 0.031 + 0.003 * Math.sin(t * 42.0); }, 16, { subTag: 1.0 });
      [-1, 1].forEach(function (side) {
        b.addTube([[0, 0.69, 0.0], [side * 0.14, 0.56, -0.01]], 0.021, 12, { subTag: 1.0 });
        b.addTube([[side * 0.14, 0.56, -0.01], [side * 0.21, 0.63, -0.01]], 0.013, 10, { subTag: 1.0 });
        b.addTube([[side * 0.14, 0.56, -0.01], [side * 0.24, 0.45, 0.01]], 0.014, 10, { subTag: 1.0 });
        b.addTube([[side * 0.14, 0.56, -0.01], [side * 0.22, 0.31, -0.02]], 0.013, 10, { subTag: 1.0 });
      });
      b.addEllipsoid(-0.205, 0.45, -0.01, 0.168, 0.305, 0.168, 30, 24, function (x, y, z, nx, ny, nz) {
        var topTaper = ny > 0 ? (1.0 - ny * 0.48) : 1.0;
        var baseFlat = ny < -0.5 ? (-0.15 + (y + 0.15) * 0.42) : y;
        var oblique = Math.exp(-Math.pow((ny + 0.08 - nz * 0.48) / 0.085, 2)) * 0.013;
        var horiz = (nz > -0.1) ? Math.exp(-Math.pow((ny - 0.12) / 0.07, 2)) * 0.011 : 0;
        var sc = 1.0 - oblique - horiz;
        return [x * topTaper * sc, baseFlat, z * (0.85 + (1 - Math.abs(ny)) * 0.2) * sc];
      }, { subTag: 0.0 });
      b.addEllipsoid(0.205, 0.46, -0.01, 0.162, 0.298, 0.162, 30, 24, function (x, y, z, nx, ny, nz) {
        var topTaper = ny > 0 ? (1.0 - ny * 0.48) : 1.0;
        var notch = (nx < -0.15 && ny < 0.05) ? 0.068 * (-nx) * (1 - Math.abs(ny + 0.25)) : 0;
        var baseFlat = ny < -0.5 ? (-0.14 + (y + 0.14) * 0.42) : y;
        var oblique = Math.exp(-Math.pow((ny + 0.04 - nz * 0.46) / 0.085, 2)) * 0.014;
        var sc = 1.0 - oblique;
        return [(x * topTaper + notch) * sc, baseFlat, z * (0.85 + (1 - Math.abs(ny)) * 0.2) * sc];
      }, { subTag: 0.0 });
      meshes.lungs = b.build();
    })();

    // 3. LIVER + EMERALD GALLBLADDER & BILE DUCT
    (function () {
      var b = createMeshBuilder();
      b.addEllipsoid(-0.14, 0.05, 0.07, 0.238, 0.142, 0.144, 32, 24, function (x, y, z, nx, ny, nz) {
        var tRight = Math.max(0, (nx + 1) * 0.5);
        var yScale = 1.0 - tRight * 0.64;
        var zScale = 1.0 - tRight * 0.42;
        var liftY = tRight * 0.055;
        var falci = Math.exp(-Math.pow((tRight - 0.62) / 0.06, 2)) * Math.max(0, nz) * 0.016;
        return [x, y * yScale + liftY, z * zScale - falci];
      }, { subTag: 0.0 });
      b.addEllipsoid(-0.155, -0.058, 0.125, 0.032, 0.048, 0.030, 18, 14, function (x, y, z, nx, ny) {
        var pear = ny > 0 ? (1.0 - ny * 0.45) : (1.0 + (-ny) * 0.14);
        return [x * pear + ny * 0.012, y, z * pear];
      }, { subTag: 3.0 });
      b.addTube([
        [-0.142, -0.018, 0.115],
        [-0.095, -0.055, 0.075],
        [-0.072, -0.135, 0.042]
      ], 0.0075, 10, { subTag: 3.0 });
      meshes.liver = b.build();
    })();

    // 4. KIDNEYS + ADRENAL GLANDS + RENAL VESSELS + URETERS
    (function () {
      var b = createMeshBuilder();
      [
        { cx: -0.195, cy: -0.28, sign: -1 },
        { cx:  0.195, cy: -0.22, sign:  1 }
      ].forEach(function (k) {
        b.addEllipsoid(k.cx, k.cy, -0.10, 0.074, 0.120, 0.064, 24, 20, function (x, y, z, nx, ny) {
          var medial = nx * (-k.sign);
          var indent = medial > 0 ? Math.exp(-ny * ny * 3.8) * medial * 0.040 : 0;
          return [x + indent * k.sign, y, z];
        }, { subTag: 0.0 });
        b.addEllipsoid(k.cx - k.sign * 0.014, k.cy + 0.128, -0.098, 0.044, 0.028, 0.032, 16, 12, function (x, y, z, nx, ny) {
          return [x, y + (ny > 0 ? ny * 0.012 : 0), z];
        }, { subTag: 4.0 });
        b.addTube([
          [0.018, k.cy + 0.015, -0.062],
          [k.cx - k.sign * 0.055, k.cy + 0.010, -0.094]
        ], 0.010, 10, { subTag: 2.0 });
        b.addTube([
          [-0.036, k.cy - 0.012, -0.044],
          [k.cx - k.sign * 0.055, k.cy - 0.014, -0.088]
        ], 0.011, 10, { subTag: 1.0 });
        b.addTube([
          [k.cx - k.sign * 0.046, k.cy - 0.012, -0.092],
          [k.cx - k.sign * 0.082, k.cy - 0.22, -0.062],
          [k.sign * 0.055, -0.79, 0.00]
        ], 0.011, 10, { subTag: 0.0 });
      });
      meshes.kidneys = b.build();
    })();

    // 5. PANCREAS + WIRSUNG DUCT + TRANSLUCENT DUODENUM C-LOOP
    (function () {
      var b = createMeshBuilder();
      b.addTube([
        [-0.095, -0.185, 0.018],
        [-0.020, -0.152, 0.030],
        [ 0.080, -0.120, 0.010],
        [ 0.185, -0.090, -0.020],
        [ 0.255, -0.068, -0.042]
      ], function (t) {
        return (0.056 - t * 0.028) * (0.93 + 0.09 * Math.sin(t * 26));
      }, 18, { subTag: 0.0 });
      b.addTube([
        [-0.092, -0.182, 0.046],
        [-0.015, -0.150, 0.054],
        [ 0.085, -0.118, 0.034],
        [ 0.225, -0.078, -0.014]
      ], function (t) { return 0.011 - t * 0.004; }, 10, { subTag: 2.0 });
      b.addTube([
        [-0.068, -0.078, 0.032],
        [-0.148, -0.112, 0.026],
        [-0.168, -0.188, 0.020],
        [-0.132, -0.258, 0.022],
        [-0.048, -0.264, 0.028],
        [ 0.020, -0.242, 0.038]
      ], 0.027, 14, { subTag: 5.0 });
      meshes.pancreas = b.build();
    })();

    // 6. SMALL INTESTINE (Continuous 3D Coiled Serpentine Loops)
    (function () {
      var b = createMeshBuilder();
      b.addTube(INTESTINE_COIL_PTS, function (t) {
        return 0.037 * (0.94 + 0.07 * Math.sin(t * 96.0));
      }, 14, { subTag: 0.0 });
      meshes.intestine = b.build();
    })();

    // 7. EYES (Sclera, Irises, Raised Corneal Domes & Optic Nerves)
    (function () {
      var b = createMeshBuilder();
      [-1, 1].forEach(function (side) {
        var ex = side * 0.095, ey = 1.44, ez = 0.205;
        b.addEllipsoid(ex, ey, ez, 0.044, 0.044, 0.044, 20, 16, null, { subTag: 1.0 });
        b.addTorus(ex, ey, ez + 0.036, 0.020, 0.008, 24, 10, Math.PI * 0.5, 0, { subTag: 0.0 });
        b.addEllipsoid(ex, ey, ez + 0.038, 0.028, 0.028, 0.020, 18, 14, null, { subTag: 2.0 });
        b.addTube([
          [ex, ey, ez - 0.036],
          [side * 0.055, ey - 0.012, ez - 0.125],
          [0.0, ey - 0.020, ez - 0.195]
        ], 0.010, 10, { subTag: 4.0 });
      });
      meshes.corneas = b.build();
    })();

    // 8. TISSUES (7-Pair Curved Ribcage, Sternum, Spine, Pelvis & 3-Cusp Valve)
    (function () {
      var b = createMeshBuilder();
      [-1, 1].forEach(function (s) {
        b.addTube([
          [s * 0.04, 0.88, 0.15],
          [s * 0.26, 0.92, 0.10],
          [s * 0.49, 0.87, 0.01]
        ], 0.021, 10, { subTag: 0.0 });
        b.addTube([
          [s * 0.54, 0.81, -0.01],
          [s * 0.64, 0.44,  0.00],
          [s * 0.69, 0.04,  0.02]
        ], 0.024, 10, { subTag: 0.0 });
      });
      b.addTube([[0, 0.88, 0.175], [0, 0.62, 0.215], [0, 0.30, 0.215]], function (t) {
        return 0.030 - t * 0.008;
      }, 12, { subTag: 0.0 });
      b.addTube([
        [0, 1.06, -0.08],
        [0, 0.72, -0.18],
        [0, 0.26, -0.21],
        [0, -0.26, -0.17],
        [0, -0.78, -0.18]
      ], function (t) { return 0.028 + 0.005 * Math.sin(t * 72.0); }, 12, { subTag: 0.0 });
      var ribLevels = [0.80, 0.70, 0.60, 0.50, 0.40, 0.30, 0.20];
      ribLevels.forEach(function (ry, idx) {
        var rx = 0.37 + Math.sin((idx / 6) * Math.PI * 0.85) * 0.10;
        var rz = 0.21 + Math.sin((idx / 6) * Math.PI * 0.85) * 0.045;
        [-1, 1].forEach(function (s) {
          var rPts = [];
          var arcMax = idx >= 5 ? 0.84 : 1.0;
          for (var k = 0; k <= 16; k++) {
            var a = (k / 16) * Math.PI * arcMax;
            rPts.push([
              s * Math.sin(a) * rx,
              ry - Math.sin(a) * 0.055 + (idx >= 5 && k > 12 ? (k - 12) * 0.016 : 0),
              -Math.cos(a) * rz
            ]);
          }
          b.addTube(rPts, 0.0115, 8, { subTag: 0.0 });
        });
      });
      var pPts = [];
      for (var k = 0; k <= 20; k++) {
        var a = -0.76 * Math.PI + (k / 20) * 1.52 * Math.PI;
        pPts.push([Math.sin(a) * 0.405, -0.78 - Math.cos(a) * 0.085, Math.cos(a) * 0.165]);
      }
      b.addTube(pPts, 0.023, 10, { subTag: 0.0 });
      var vx = 0.055, vy = 0.375, vz = 0.115;
      b.addTorus(vx, vy, vz, 0.056, 0.011, 28, 10, 0.42, 0.28, { subTag: 6.0 });
      for (var c = 0; c < 3; c++) {
        var angC = (c / 3) * Math.PI * 2.0 + 0.35;
        b.addEllipsoid(
          vx + Math.cos(angC) * 0.024,
          vy + Math.sin(angC) * 0.018,
          vz + 0.008,
          0.026, 0.020, 0.010,
          14, 10, null, { subTag: 6.0 }
        );
      }
      meshes.tissues = b.build();
    })();

    // C. Elevated Beveled Architectural Corian Museum Plinth
    (function () {
      var bp = createMeshBuilder();
      bp.addLoft([
        { y: -1.64, rx: 1.00, rz: 1.00, fade: 1.0 },
        { y: -1.60, rx: 0.99, rz: 0.99, fade: 1.0 },
        { y: -1.565, rx: 0.94, rz: 0.94, fade: 1.0 },
        { y: -1.562, rx: 0.56, rz: 0.56, fade: 1.0 },
        { y: -1.562, rx: 0.04, rz: 0.04, fade: 1.0 }
      ], 56);
      meshes.plinth = bp.build();
    })();

    // D. Calibrated Holographic Base Pedestal Ring
    (function () {
      var b = createMeshBuilder();
      b.addTorus(0, -1.555, 0, 0.89, 0.011, 64, 10, 0, 0);
      b.addTorus(0, -1.555, 0, 0.64, 0.0065, 52, 8, 0, 0);
      for (var k = 0; k < 12; k++) {
        var a = (k / 12) * Math.PI * 2;
        var ca = Math.cos(a), sa = Math.sin(a);
        b.addTube([
          [ca * 0.78, -1.555, sa * 0.78],
          [ca * 0.86, -1.555, sa * 0.86]
        ], 0.005, 6);
      }
      meshes.ring = b.build();
    })();

    // E. Volumetric Diagnostic MRI Scanner Halo Ring
    (function () {
      var b = createMeshBuilder();
      b.addTorus(0, 0, 0, 0.74, 0.0085, 64, 10, 0, 0);
      b.addTorus(0, 0, 0, 0.62, 0.004, 48, 8, 0, 0);
      meshes.scanRing = b.build();
    })();

    cachedMeshes = meshes;
    return meshes;
  }

  // ==========================================================================
  // 5. WEBGPU WGSL SHADERS:
  //    A. FULL-GPU 3D WORLD-CLASS SCIENCE MUSEUM ROTUNDA ENVIRONMENT (PASS 0)
  //    B. VITA-LUMINA 3D ANATOMY + CELLULAR SSS + MRI SCAN + 420 PHOTONS
  //    (Mobile GPU NaN-Safe, strictly ascending smoothstep bounds)
  // ==========================================================================
  var WGSL_MUSEUM_ENV = /* wgsl */`
    struct SceneUniforms {
      viewProj      : mat4x4<f32>,
      camPos_time   : vec4<f32>, // xyz = camPos, w = time
      lightDir_mode : vec4<f32>, // xyz = lightDir, w = isDark
      scanParams    : vec4<f32>, // x = scanY, y = scanBlend, z = isPeach, w = aspect
      camRight      : vec4<f32>, // xyz = camRight, w = tanHalfY
      camUp         : vec4<f32>, // xyz = camUp, w = 0
      camFwd        : vec4<f32>, // xyz = camFwd, w = 0
    };
    @group(0) @binding(0) var<uniform> scene : SceneUniforms;

    struct EnvOut {
      @builtin(position) clipPos : vec4<f32>,
      @location(0) ndc           : vec2<f32>,
    };

    fn envSafePow(b : f32, e : f32) -> f32 {
      return pow(max(b, 0.0001), e);
    }

    fn envSafeNorm(v : vec3<f32>) -> vec3<f32> {
      let l = length(v);
      return select(vec3<f32>(0.0, 1.0, 0.0), v / l, l > 0.0001);
    }

    fn envHash21(p : vec2<f32>) -> f32 {
      let q = fract(p * vec2<f32>(123.34, 456.21));
      let d = dot(q, q + vec2<f32>(45.32));
      return fract(d * (q.x + q.y));
    }

    fn evalDomeWall(p : vec3<f32>, t : f32, isDark : f32, isPeach : f32, forReflection : f32) -> vec3<f32> {
      let domeCenter = vec3<f32>(0.0, -1.09, 0.0);
      let domeRad = vec3<f32>(8.8, 7.4, 8.8);
      let N = envSafeNorm(-(p - domeCenter) / (domeRad * domeRad));
      let theta = atan2(p.z, p.x);
      let rHoriz = length(p.xz);
      let yFloor = -1.64;
      let h = max(p.y - yFloor, 0.0);

      let lightBase = mix(vec3<f32>(0.91, 0.935, 0.962), vec3<f32>(0.955, 0.925, 0.935), isPeach);
      let lightZenith = mix(vec3<f32>(0.985, 0.992, 1.0), vec3<f32>(1.0, 0.975, 0.980), isPeach);
      let darkBase = mix(vec3<f32>(0.105, 0.140, 0.190), vec3<f32>(0.145, 0.125, 0.165), isPeach);
      let darkZenith = mix(vec3<f32>(0.165, 0.215, 0.285), vec3<f32>(0.215, 0.175, 0.230), isPeach);

      let wallLow = mix(lightBase, darkBase, isDark);
      let wallHigh = mix(lightZenith, darkZenith, isDark);
      let elev = clamp(h / 6.8, 0.0, 1.0);

      let keyDir = envSafeNorm(vec3<f32>(0.38, 0.72, 0.58));
      let rimDir = envSafeNorm(vec3<f32>(-0.62, 0.48, -0.52));
      let hemi = 0.76 + 0.24 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
      let keyWrap = clamp((dot(N, keyDir) + 0.55) / 1.55, 0.0, 1.0);
      let rimWrap = clamp((dot(N, rimDir) + 0.45) / 1.45, 0.0, 1.0);

      var col = mix(wallLow, wallHigh, smoothstep(0.0, 0.85, elev));
      col *= (hemi * 0.78 + keyWrap * 0.22 + rimWrap * 0.10);

      // 16 architectural plaster panel seams
      let panelPhase = abs(sin(theta * 8.0));
      let ribGroove = 1.0 - smoothstep(0.0, 0.018, panelPhase);
      let ribBevel = (1.0 - smoothstep(0.014, 0.042, panelPhase)) * smoothstep(0.008, 0.018, panelPhase);
      let seamFade = smoothstep(0.06, 0.40, h) * (1.0 - smoothstep(4.6, 6.2, h));
      col *= (1.0 - ribGroove * mix(0.075, 0.24, isDark) * seamFade);
      col += vec3<f32>(1.0, 1.0, 1.0) * ribBevel * mix(0.045, 0.035, isDark) * seamFade;

      // Horizontal cornice & dado shadow-gap reveals
      let cornice = exp(-envSafePow((p.y - 2.38) / 0.026, 2.0));
      let lowerDado = exp(-envSafePow((p.y - (-0.82)) / 0.022, 2.0));
      col *= (1.0 - (cornice * 0.085 + lowerDado * 0.055) * mix(1.0, 1.8, isDark));

      // 6 Recessed Illuminated Glass Science Museum Exhibition Alcoves around 360°
      let bayCoord = (theta / 3.14159265) * 3.0;
      let bayFrac = fract(bayCoord) - 0.5;
      let bayIdx = floor(bayCoord);
      let inBayX = 1.0 - smoothstep(0.275, 0.305, abs(bayFrac));
      let inBayY = smoothstep(-0.78, -0.71, p.y) * (1.0 - smoothstep(1.62, 1.69, p.y));
      let bayMask = inBayX * inBayY;

      let frameOuterX = 1.0 - smoothstep(0.295, 0.335, abs(bayFrac));
      let frameOuterY = smoothstep(-0.84, -0.76, p.y) * (1.0 - smoothstep(1.66, 1.75, p.y));
      let frameRing = clamp(frameOuterX * frameOuterY - bayMask, 0.0, 1.0);
      col *= (1.0 - frameRing * mix(0.11, 0.32, isDark));

      if (bayMask > 0.005) {
        let localU = (bayFrac / 0.29) * 0.5 + 0.5;
        let localV = clamp((p.y + 0.75) / 2.40, 0.0, 1.0);
        let accentTeal = mix(vec3<f32>(0.14, 0.54, 0.52), vec3<f32>(0.32, 0.88, 0.82), isDark);
        let accentPeach = mix(vec3<f32>(0.84, 0.38, 0.52), vec3<f32>(0.98, 0.64, 0.74), isDark);
        let bayTint = mix(accentTeal, accentPeach, isPeach * 0.55);

        var panelCol = mix(
          mix(vec3<f32>(0.86, 0.91, 0.95), vec3<f32>(0.93, 0.89, 0.92), isPeach),
          mix(vec3<f32>(0.08, 0.14, 0.20), vec3<f32>(0.13, 0.11, 0.17), isPeach),
          isDark
        );
        let backGlow = exp(-envSafePow((localU - 0.5) / 0.42, 2.0)) * (0.45 + 0.55 * smoothstep(0.0, 0.85, localV));
        panelCol += bayTint * backGlow * mix(0.16, 0.26, isDark);

        let waveY = 0.52 + 0.08 * sin(localU * 10.0 + bayIdx * 1.4 + t * 0.65) * cos(localU * 4.5 - t * 0.35);
        let waveLine = exp(-envSafePow((localV - waveY) / 0.012, 2.0));
        let circleD = abs(length(vec2<f32>((localU - 0.5) * 1.35, localV - 0.54)) - 0.22);
        let diagramRing = exp(-envSafePow(circleD / 0.008, 2.0));
        let gridH = exp(-envSafePow(abs(fract(localV * 8.0) - 0.5) / 0.04, 2.0)) * 0.18;
        let graphic = clamp(waveLine * 0.55 + diagramRing * 0.38 + gridH, 0.0, 1.0);
        panelCol += mix(bayTint, vec3<f32>(1.0, 1.0, 1.0), 0.38) * graphic * mix(0.32, 0.55, isDark);

        let nicheLed = exp(-envSafePow((localV - 0.965) / 0.035, 2.0));
        panelCol += mix(vec3<f32>(1.0, 1.0, 1.0), bayTint, 0.22) * nicheLed * mix(0.45, 0.65, isDark);

        let glassSheen = exp(-envSafePow((localU * 0.85 - localV * 0.55 - 0.08) / 0.16, 2.0));
        panelCol += vec3<f32>(1.0, 1.0, 1.0) * glassSheen * mix(0.16, 0.09, isDark);

        col = mix(col, panelCol, bayMask * 0.88);
      }

      // 12 Recessed Gallery Ceiling Spotlights casting soft feathered parabolic wall washes
      let spotCoord = (theta / 3.14159265) * 6.0;
      let spotDist = abs(fract(spotCoord + 0.5) - 0.5) * 2.0;
      let dySpot = max(2.95 - p.y, 0.0);
      let coneWidth = 0.22 + dySpot * 0.17;
      let washX = exp(-envSafePow(spotDist / coneWidth, 2.0));
      let washY = (1.0 - smoothstep(2.65, 3.25, p.y)) * smoothstep(-1.35, 1.55, p.y);
      let spotWash = washX * washY;
      let spotCol = mix(
        mix(vec3<f32>(1.0, 0.995, 0.985), vec3<f32>(1.0, 0.94, 0.95), isPeach),
        mix(vec3<f32>(0.68, 0.94, 0.96), vec3<f32>(0.98, 0.78, 0.86), isPeach),
        isDark
      );
      col += spotCol * spotWash * mix(0.18, 0.22, isDark);

      let fixDist = length(vec2<f32>(spotDist * 1.15, (p.y - 3.18) * 1.45));
      let fixCore = 1.0 - smoothstep(0.055, 0.11, fixDist);
      let fixHalo = exp(-envSafePow(fixDist / 0.24, 2.0));
      col += mix(vec3<f32>(1.0, 1.0, 1.0), spotCol, 0.25) * (fixCore * 0.85 + fixHalo * 0.22);

      // Clean Diffused Architectural Skylight Ring at Dome Zenith (NO hanging pearl droplets)
      let skyRing1 = exp(-envSafePow((rHoriz - 3.45) / 0.42, 2.0)) * smoothstep(4.2, 5.2, p.y);
      let skyRing2 = exp(-envSafePow((rHoriz - 1.55) / 0.36, 2.0)) * smoothstep(5.4, 6.0, p.y);
      let skyCore = (1.0 - smoothstep(0.75, 1.15, rHoriz)) * smoothstep(5.8, 6.2, p.y);
      let skylight = clamp(skyRing1 * 0.62 + skyRing2 * 0.55 + skyCore * 0.48, 0.0, 1.0);
      col += mix(vec3<f32>(1.0, 1.0, 1.0), spotCol, 0.30) * skylight * mix(0.32, 0.46, isDark);

      // Continuous Curved Floor-Wall Cove LED Strip + Realistic Upward Wall Bounce
      let coveCore = exp(-envSafePow((h - 0.07) / 0.042, 2.0));
      let coveWash = exp(-h * 1.65);
      let coveTint = mix(
        mix(vec3<f32>(0.78, 0.98, 0.96), vec3<f32>(1.0, 0.84, 0.90), isPeach),
        mix(vec3<f32>(0.36, 0.96, 0.88), vec3<f32>(0.99, 0.66, 0.78), isPeach),
        isDark
      );
      col += coveTint * coveWash * mix(0.24, 0.38, isDark);
      col += mix(vec3<f32>(1.0, 1.0, 1.0), coveTint, 0.30) * coveCore * mix(0.68, 0.82, isDark);

      let wallBottomAO = exp(-envSafePow((h - 0.26) / 0.16, 2.0)) * 0.045 * (1.0 - forReflection);
      col *= (1.0 - wallBottomAO);

      return col;
    }

    @vertex
    fn vs_env(@builtin(vertex_index) vid : u32) -> EnvOut {
      var pts = array<vec2<f32>, 3>(
        vec2<f32>(-1.0, -1.0),
        vec2<f32>( 3.0, -1.0),
        vec2<f32>(-1.0,  3.0)
      );
      let ndc = pts[vid];
      var out : EnvOut;
      out.clipPos = vec4<f32>(ndc, 0.9999, 1.0);
      out.ndc = ndc;
      return out;
    }

    @fragment
    fn fs_env(in : EnvOut) -> @location(0) vec4<f32> {
      let ro = scene.camPos_time.xyz;
      let t = scene.camPos_time.w;
      let isDark = scene.lightDir_mode.w;
      let isPeach = scene.scanParams.z;
      let aspect = max(scene.scanParams.w, 0.1);
      let tanHalfY = scene.camRight.w;

      let rd = envSafeNorm(
        scene.camFwd.xyz
        + scene.camRight.xyz * (in.ndc.x * tanHalfY * aspect)
        + scene.camUp.xyz    * (in.ndc.y * tanHalfY)
      );

      let domeCenter = vec3<f32>(0.0, -1.09, 0.0);
      let domeRad = vec3<f32>(8.8, 7.4, 8.8);
      let yFloor = -1.64;

      let roS = (ro - domeCenter) / domeRad;
      let rdS = rd / domeRad;
      let qa = dot(rdS, rdS);
      let qb = dot(roS, rdS);
      let qc = dot(roS, roS) - 1.0;
      let disc = max(qb * qb - qa * qc, 0.0);
      let tDome = max((-qb + sqrt(disc)) / max(qa, 0.0001), 0.01);

      var hitFloor = false;
      var tFloor = 1e6;
      if (rd.y < -0.0005) {
        let tf = (yFloor - ro.y) / rd.y;
        if (tf > 0.01 && tf < tDome) {
          tFloor = tf;
          hitFloor = true;
        }
      }

      var col = vec3<f32>(0.0);
      var hitT = tDome;

      if (hitFloor) {
        hitT = tFloor;
        let p = ro + rd * tFloor;
        let r = length(p.xz);
        let ang = atan2(p.z, p.x);

        let flLight = mix(vec3<f32>(0.835, 0.865, 0.898), vec3<f32>(0.862, 0.848, 0.875), isPeach);
        let flDark = mix(vec3<f32>(0.092, 0.122, 0.165), vec3<f32>(0.120, 0.106, 0.142), isPeach);
        var flCol = mix(flLight, flDark, isDark);

        let distFade = exp(-tFloor * 0.10);
        let grain = (envHash21(floor(p.xz * 24.0)) - 0.5) * 0.022 * distFade;
        flCol += vec3<f32>(grain);

        let ring1 = exp(-envSafePow((r - 1.18) / 0.014, 2.0));
        let ring2 = exp(-envSafePow((r - 2.38) / 0.016, 2.0));
        let ring3 = exp(-envSafePow((r - 4.20) / 0.018, 2.0));
        let ring4 = exp(-envSafePow((r - 6.60) / 0.020, 2.0));
        let radialJoint = (1.0 - smoothstep(0.0, 0.009, abs(sin(ang * 4.0)))) * smoothstep(1.18, 1.35, r);
        let inlays = clamp((ring1 + ring2 + ring3 + ring4) * 0.65 + radialJoint * 0.35, 0.0, 1.0) * distFade;
        let inlayCol = mix(vec3<f32>(0.68, 0.74, 0.80), vec3<f32>(0.26, 0.36, 0.46), isDark);
        flCol = mix(flCol, inlayCol, inlays * 0.45);

        let spotPool = exp(-r * r * 0.085);
        flCol += mix(vec3<f32>(0.12, 0.13, 0.14), vec3<f32>(0.06, 0.11, 0.13), isDark) * spotPool;

        let wallEdgeDist = max(8.77 - r, 0.0);
        let coveBounce = exp(-wallEdgeDist * 0.72);
        let coveTint = mix(
          mix(vec3<f32>(0.76, 0.98, 0.95), vec3<f32>(1.0, 0.84, 0.90), isPeach),
          mix(vec3<f32>(0.34, 0.94, 0.86), vec3<f32>(0.98, 0.64, 0.76), isPeach),
          isDark
        );
        flCol += coveTint * coveBounce * mix(0.28, 0.34, isDark);

        // Real-time Schlick Fresnel reflection of curved museum dome, skylights & exhibition alcoves
        let reflRd = vec3<f32>(rd.x, -rd.y, rd.z);
        let rRoS = (p - domeCenter) / domeRad;
        let rRdS = reflRd / domeRad;
        let ra = dot(rRdS, rRdS);
        let rb = dot(rRoS, rRdS);
        let rc = dot(rRoS, rRoS) - 1.0;
        let rDisc = max(rb * rb - ra * rc, 0.0);
        let tRefl = max((-rb + sqrt(rDisc)) / max(ra, 0.0001), 0.01);
        let reflCol = evalDomeWall(p + reflRd * tRefl, t, isDark, isPeach, 1.0);

        let ndotv = clamp(-rd.y, 0.0, 1.0);
        let fresnel = 0.09 + 0.36 * envSafePow(1.0 - ndotv, 3.6);
        flCol = mix(flCol, reflCol, fresnel);

        let plinthRim = exp(-envSafePow((r - 1.03) / 0.16, 2.0));
        let plinthTint = mix(vec3<f32>(0.14, 0.62, 0.58), vec3<f32>(0.36, 0.96, 0.88), isDark);
        flCol += plinthTint * plinthRim * mix(0.18, 0.36, isDark);

        let aoTight = exp(-r * r * 1.15);
        let aoSoft = exp(-r * r * 0.24);
        let shadowMask = 1.0 - (aoTight * mix(0.24, 0.52, isDark) + aoSoft * mix(0.08, 0.18, isDark));
        col = flCol * shadowMask;
      } else {
        let pWall = ro + rd * tDome;
        col = evalDomeWall(pWall, t, isDark, isPeach, 0.0);
      }

      // Subtle Volumetric Overhead Museum Spotlight Shaft descending onto central anatomy
      let tAxis = clamp(-dot(ro.xz, rd.xz) / max(dot(rd.xz, rd.xz), 0.0001), 0.0, hitT);
      let pAxis = ro + rd * tAxis;
      let coneR = 0.95 + max(pAxis.y - yFloor, 0.0) * 0.22;
      let radialBeam = exp(-envSafePow(length(pAxis.xz) / coneR, 2.0));
      let vertBeam = smoothstep(yFloor - 0.1, 0.2, pAxis.y) * (1.0 - smoothstep(1.8, 6.2, pAxis.y));
      let beamCol = mix(
        mix(vec3<f32>(1.0, 1.0, 1.0), vec3<f32>(1.0, 0.92, 0.95), isPeach),
        mix(vec3<f32>(0.42, 0.94, 0.92), vec3<f32>(0.98, 0.72, 0.82), isPeach),
        isDark
      );
      col += beamCol * radialBeam * vertBeam * mix(0.055, 0.085, isDark);

      let fogAmt = clamp(1.0 - exp(-hitT * 0.022), 0.0, 0.24);
      let fogCol = mix(
        mix(vec3<f32>(0.91, 0.94, 0.97), vec3<f32>(0.95, 0.92, 0.94), isPeach),
        vec3<f32>(0.09, 0.12, 0.17),
        isDark
      );
      col = mix(col, fogCol, fogAmt);

      return vec4<f32>(clamp(col, vec3<f32>(0.0), vec3<f32>(1.0)), 1.0);
    }
  `;

  var WGSL_ANATOMY = /* wgsl */`
    struct SceneUniforms {
      viewProj      : mat4x4<f32>,
      camPos_time   : vec4<f32>,
      lightDir_mode : vec4<f32>,
      scanParams    : vec4<f32>,
      camRight      : vec4<f32>,
      camUp         : vec4<f32>,
      camFwd        : vec4<f32>,
    };
    struct ObjectUniforms {
      model     : mat4x4<f32>,
      baseColor : vec4<f32>,
      rimColor  : vec4<f32>,
      params    : vec4<f32>,
      animMeta  : vec4<f32>,
      fxMeta    : vec4<f32>,
    };

    @group(0) @binding(0) var<uniform> scene : SceneUniforms;
    @group(1) @binding(0) var<uniform> obj   : ObjectUniforms;

    struct VSIn {
      @location(0) pos  : vec3<f32>,
      @location(1) norm : vec3<f32>,
      @location(2) uv   : vec2<f32>,
    };
    struct VSOut {
      @builtin(position) clipPos : vec4<f32>,
      @location(0) worldPos      : vec3<f32>,
      @location(1) worldNorm     : vec3<f32>,
      @location(2) localPos      : vec3<f32>,
      @location(3) uvData        : vec2<f32>,
    };

    fn safeNorm(v : vec3<f32>) -> vec3<f32> {
      let l = length(v);
      return select(vec3<f32>(0.0, 1.0, 0.0), v / l, l > 0.0001);
    }

    fn safePow(b : f32, e : f32) -> f32 {
      return pow(max(b, 0.0001), e);
    }

    fn ggxNdf(ndoth : f32, rough : f32) -> f32 {
      let a = rough * rough;
      let a2 = a * a;
      let d = ndoth * ndoth * (a2 - 1.0) + 1.0;
      return a2 / max(3.14159265 * d * d, 0.001);
    }

    @vertex
    fn vs_main(in : VSIn) -> VSOut {
      var p = in.pos;
      let t = scene.camPos_time.w;
      let oType = obj.animMeta.x;
      let amt = obj.animMeta.y;
      let ph1 = obj.animMeta.z;

      if (amt > 0.001) {
        if (oType > 0.5 && oType < 1.5) {
          let center = vec3<f32>(0.055, 0.355, 0.085);
          let rel = p - center;
          let ventMask = clamp((0.46 - p.y) / 0.24, 0.0, 1.0);
          let beat = ph1 * amt;
          let sqXZ = 1.0 + beat * (0.11 * ventMask - 0.025);
          let sqY = 1.0 + beat * (0.065 - 0.02 * ventMask);
          let twist = beat * 0.14 * ventMask;
          let ct = cos(twist); let st = sin(twist);
          let rx = rel.x * sqXZ; let rz = rel.z * sqXZ;
          p = center + vec3<f32>(rx * ct - rz * st, rel.y * sqY, rx * st + rz * ct);
        } else if (oType > 1.5 && oType < 2.5) {
          let lungMask = clamp((0.66 - p.y) / 0.24, 0.0, 1.0);
          let breath = (ph1 - 0.35) * amt * lungMask;
          p.x = p.x * (1.0 + breath * 0.115);
          p.z = p.z * (1.0 + breath * 0.135);
          p.y = p.y - breath * 0.045 * clamp((0.52 - p.y) / 0.34, 0.0, 1.0);
        } else if (oType > 2.5 && oType < 3.5) {
          let wave = sin(p.x * 11.0 - t * 3.0) * 0.008 * amt;
          p = p + in.norm * (wave + ph1 * 0.0065 * amt);
          p.y = p.y + sin(t * 1.63) * 0.009 * amt;
        } else if (oType > 3.5 && oType < 4.5) {
          let isUreter = clamp((-0.36 - p.y) / 0.08, 0.0, 1.0);
          let cortexPulse = ph1 * 0.011 * (1.0 - isUreter);
          let ureterWave = max(0.0, sin(p.y * 24.0 + t * 6.2)) * 0.0065 * isUreter;
          p = p + in.norm * (cortexPulse + ureterWave) * amt;
        } else if (oType > 4.5 && oType < 5.5) {
          let secWave = 0.5 + 0.5 * sin(p.x * 18.0 + t * 4.4);
          p = p + in.norm * (secWave * 0.008 * amt);
        } else if (oType > 5.5 && oType < 6.5) {
          let peri = sin(p.y * 26.0 + t * 5.2 + p.x * 5.5);
          p = p + in.norm * ((0.5 + 0.5 * peri) * 0.0125 * amt);
          p.x = p.x + cos(p.y * 18.0 + t * 4.0) * 0.0085 * amt;
          p.z = p.z + sin(p.y * 20.0 + t * 4.5) * 0.007 * amt;
        } else if (oType > 6.5 && oType < 7.5) {
          let frontMask = clamp((p.z - 0.22) / 0.035, 0.0, 1.0);
          p.z = p.z + sin(t * 2.8) * 0.0065 * frontMask * amt;
        } else if (oType > 7.5 && oType < 8.5) {
          let vDist = length(p - vec3<f32>(0.055, 0.375, 0.115));
          let valveMask = clamp(1.0 - vDist / 0.10, 0.0, 1.0);
          let vPulse = ph1 * 0.015 * valveMask + sin(p.y * 4.5 - t * 3.0) * 0.003 * (1.0 - valveMask);
          p = p + in.norm * vPulse * amt;
        }
      }

      let wp = (obj.model * vec4<f32>(p, 1.0)).xyz;
      let wn = safeNorm((obj.model * vec4<f32>(in.norm, 0.0)).xyz);
      var out : VSOut;
      out.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);
      out.worldPos = wp;
      out.worldNorm = wn;
      out.localPos = in.pos;
      out.uvData = in.uv;
      return out;
    }

    @fragment
    fn fs_main(in : VSOut) -> @location(0) vec4<f32> {
      // Uniform control-flow screen-space derivatives for procedural micro-normal relief
      let lp = in.localPos;
      let hMicro = sin(lp.x * 50.0 + sin(lp.y * 36.0)) * cos(lp.z * 50.0 + cos(lp.x * 30.0))
                 + 0.55 * sin(lp.y * 62.0 - lp.z * 42.0) * cos(lp.x * 44.0 + lp.y * 26.0);
      let dPdx = dpdx(in.worldPos);
      let dPdy = dpdy(in.worldPos);
      let dHdx = dpdx(hMicro);
      let dHdy = dpdy(hMicro);

      let isShell = obj.params.x;
      let pulseGlow = obj.params.y;
      let wetness = obj.params.z;
      let isSelected = obj.params.w;

      let rawGrad = dPdx * dHdx + dPdy * dHdy;
      let gradLen = length(rawGrad);
      let clampedGrad = select(rawGrad, rawGrad * (1.8 / max(gradLen, 0.0001)), gradLen > 1.8);
      let baseN = safeNorm(in.worldNorm);
      let reliefStrength = obj.fxMeta.x * (1.0 - isShell) * 0.048;
      let N = safeNorm(baseN - clampedGrad * reliefStrength);

      let V = safeNorm(scene.camPos_time.xyz - in.worldPos);
      let L1 = safeNorm(scene.lightDir_mode.xyz);
      let L2 = safeNorm(vec3<f32>(-0.78, 0.55, 0.45));
      let Ltop = vec3<f32>(0.0, 1.0, 0.0);
      let t = scene.camPos_time.w;
      let isDark = scene.lightDir_mode.w;
      let subTag = in.uvData.y;

      var matBase = obj.baseColor.rgb;
      var matRim = obj.rimColor.rgb;
      let oType = obj.animMeta.x;

      if (abs(subTag - 1.0) < 0.25) {
        if (oType > 1.5 && oType < 2.5) {
          matBase = vec3<f32>(0.34, 0.74, 0.78);
          matRim = vec3<f32>(0.72, 0.96, 0.98);
        } else if (oType > 6.5 && oType < 7.5) {
          matBase = vec3<f32>(0.88, 0.93, 0.97);
          matRim = vec3<f32>(0.68, 0.90, 1.0);
        } else {
          matBase = vec3<f32>(0.22, 0.42, 0.76);
          matRim = vec3<f32>(0.52, 0.76, 1.0);
        }
      } else if (abs(subTag - 2.0) < 0.25) {
        if (oType > 4.5 && oType < 5.5) {
          matBase = vec3<f32>(0.78, 0.56, 0.96);
          matRim = vec3<f32>(0.96, 0.86, 1.0);
        } else if (oType > 6.5 && oType < 7.5) {
          matBase = vec3<f32>(0.36, 0.84, 0.98);
          matRim = vec3<f32>(0.84, 0.98, 1.0);
        } else {
          matBase = vec3<f32>(0.94, 0.24, 0.34);
          matRim = vec3<f32>(1.0, 0.70, 0.76);
        }
      } else if (abs(subTag - 3.0) < 0.25) {
        matBase = vec3<f32>(0.08, 0.64, 0.42);
        matRim = vec3<f32>(0.44, 0.96, 0.76);
      } else if (abs(subTag - 4.0) < 0.25) {
        matBase = vec3<f32>(0.88, 0.66, 0.20);
        matRim = vec3<f32>(1.0, 0.92, 0.56);
      } else if (abs(subTag - 5.0) < 0.25) {
        matBase = vec3<f32>(0.82, 0.48, 0.40);
        matRim = vec3<f32>(1.0, 0.76, 0.68);
      } else if (abs(subTag - 6.0) < 0.25) {
        matBase = vec3<f32>(0.94, 0.42, 0.60);
        matRim = vec3<f32>(1.0, 0.80, 0.86);
      }

      // Micro-capillary albedo modulation
      let cellAmt = obj.fxMeta.x;
      if (cellAmt > 0.01) {
        let veinLine = safePow(1.0 - clamp(abs(hMicro) * 0.58, 0.0, 1.0), 5.0);
        matBase = mix(matBase, matBase * 0.76 + matRim * 0.28, veinLine * cellAmt * 0.48);
      }

      // Dual-Lobe Wet Mucosa PBR (Broad Tissue GGX + Crisp Serosa Clearcoat)
      let ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
      let fresnel = safePow(1.0 - ndotv, max(1.0, obj.rimColor.a));
      let fresCoat = 0.04 + 0.96 * safePow(1.0 - ndotv, 5.0);
      let diff1 = max(dot(N, L1), 0.0);
      let diff2 = max(dot(N, L2), 0.0) * 0.40;
      let hemi = 0.48 + 0.52 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
      let H1 = safeNorm(L1 + V);
      let Htop = safeNorm(Ltop + V);
      let specBase = ggxNdf(max(dot(N, H1), 0.0), 0.42) * 0.14 * wetness;
      let specWetCoat = (ggxNdf(max(dot(N, H1), 0.0), 0.12) * 0.24 + ggxNdf(max(dot(N, Htop), 0.0), 0.15) * 0.16) * wetness * (0.45 + fresCoat);

      // Analytical Organ-to-Organ Soft Ambient Occlusion (skipped on glass shell, plinth & rings)
      let aoCore = mix(0.82, 1.0, smoothstep(0.06, 0.68, length(in.worldPos - vec3<f32>(0.0, 0.14, -0.02))));
      let softAO = mix(aoCore, 1.0, clamp(isShell + obj.fxMeta.z, 0.0, 1.0));

      var col = matBase * (hemi * 0.52 + diff1 * 0.66 + diff2) * softAO;
      col = col + matRim * fresnel * (0.42 + isSelected * 0.54 + pulseGlow * 0.34);
      col = col + vec3<f32>(1.0, 0.99, 0.97) * (specBase + specWetCoat);

      // Physically-Inspired Subsurface Scattering (SSS) warm living-tissue translucency
      let sssAmt = obj.fxMeta.w * (1.0 - isShell);
      let wrapLight = clamp((dot(N, L1) + 0.52) / 1.52, 0.0, 1.0);
      let backScatter = safePow(clamp(dot(-L1, V) * 0.5 + 0.5, 0.0, 1.0), 2.2);
      col = col + mix(matRim, vec3<f32>(1.0, 0.36, 0.44), 0.32) * (backScatter * 0.24 + wrapLight * 0.11 + fresnel * 0.14) * sssAmt;

      let amt = obj.animMeta.y;
      let ph1 = obj.animMeta.z;
      let ph2 = obj.animMeta.w;

      if (amt > 0.001) {
        if (oType > 0.5 && oType < 1.5) {
          let surgePos = 0.20 + ph2 * 0.50;
          let dH = (lp.y - surgePos) / 0.085;
          let aortaWave = exp(-(dH * dH));
          col = col + vec3<f32>(1.0, 0.42, 0.54) * (ph1 * 0.28 + aortaWave * 0.46) * amt;
        } else if (oType > 1.5 && oType < 2.5) {
          let bronDist = length(lp - vec3<f32>(0.0, 0.66, 0.0));
          let dL = (bronDist - ph1 * 0.48) / 0.11;
          let oxyFront = exp(-(dL * dL));
          col = col + vec3<f32>(0.42, 0.90, 0.98) * (oxyFront * 0.46 + ph1 * 0.15) * amt;
        } else if (oType > 2.5 && oType < 3.5) {
          let metBand = safePow(0.5 + 0.5 * sin(lp.x * 16.0 - t * 3.8 + lp.y * 8.0), 4.0);
          let fxCol = select(vec3<f32>(1.0, 0.70, 0.28), vec3<f32>(0.32, 0.98, 0.72), abs(subTag - 3.0) < 0.25);
          col = col + fxCol * metBand * 0.46 * amt;
        } else if (oType > 3.5 && oType < 4.5) {
          let filtWave = safePow(0.5 + 0.5 * sin(lp.y * 24.0 + t * 6.2), 5.0);
          col = col + vec3<f32>(0.44, 0.92, 0.98) * filtWave * 0.56 * amt;
        } else if (oType > 4.5 && oType < 5.5) {
          let isletSpark = safePow(0.5 + 0.5 * sin(lp.x * 32.0 + t * 4.8) * cos(lp.y * 36.0 - t * 3.0), 4.0);
          let ductFlow = safePow(0.5 + 0.5 * sin(lp.x * 16.0 + t * 5.2), 5.0);
          col = col + vec3<f32>(1.0, 0.94, 0.58) * (isletSpark * 0.36 + ductFlow * 0.42) * amt;
        } else if (oType > 5.5 && oType < 6.5) {
          let periGlow = safePow(0.5 + 0.5 * sin(lp.y * 26.0 + t * 5.2 + lp.x * 5.5), 4.0);
          col = col + vec3<f32>(1.0, 0.84, 0.46) * periGlow * 0.44 * amt;
        } else if (oType > 6.5 && oType < 7.5) {
          let eyeDist = length(vec2<f32>(abs(lp.x) - 0.095, lp.y - 1.44));
          let optRing = safePow(0.5 + 0.5 * sin(eyeDist * 110.0 - t * 5.8), 4.0);
          col = col + vec3<f32>(0.64, 0.95, 1.0) * (optRing * 0.60 + 0.16) * amt;
        } else if (oType > 7.5 && oType < 8.5) {
          let regenBand = safePow(0.5 + 0.5 * sin(lp.y * 5.2 - t * 3.4), 5.0);
          let vDist = length(lp - vec3<f32>(0.055, 0.375, 0.115));
          let valveGlow = clamp(1.0 - vDist / 0.10, 0.0, 1.0) * ph1;
          col = col + vec3<f32>(0.36, 0.96, 0.88) * regenBand * 0.44 * amt
                    + vec3<f32>(1.0, 0.68, 0.82) * valveGlow * 0.76 * amt;
        }
      }

      let scanY = scene.scanParams.x;
      let scanActive = scene.scanParams.y;
      var scanAlphaBoost = 0.0;
      if (scanActive > 0.01 && obj.fxMeta.z < 0.5) {
        let dy = abs(in.worldPos.y - scanY);
        let laserCore = exp(-((dy / 0.022) * (dy / 0.022)));
        let laserHalo = exp(-((dy / 0.12) * (dy / 0.12)));
        let scanCol = mix(vec3<f32>(0.12, 0.62, 0.58), vec3<f32>(0.36, 0.96, 0.90), isDark);
        col = col + scanCol * (laserCore * 0.92 + laserHalo * 0.22) * scanActive;
        scanAlphaBoost = laserCore * 0.24 * scanActive * isShell;
      }

      let fadeAttr = mix(1.0, clamp(in.uvData.x, 0.0, 1.0), obj.fxMeta.y);
      let shellAlpha = clamp((obj.baseColor.a * (0.20 + fresnel * 1.92) + scanAlphaBoost) * fadeAttr, 0.0, 0.88);
      var alpha = clamp(mix(obj.baseColor.a * fadeAttr, shellAlpha, isShell), 0.0, 1.0);

      if (abs(subTag - 5.0) < 0.25) {
        alpha *= 0.46;
      }

      let finalRgb = clamp(col * mix(1.0, 1.08, isDark), vec3<f32>(0.0), vec3<f32>(1.0));
      return vec4<f32>(finalRgb * alpha, alpha);
    }
  `;

  var WGSL_PARTICLES = /* wgsl */`
    struct SceneUniforms {
      viewProj      : mat4x4<f32>,
      camPos_time   : vec4<f32>,
      lightDir_mode : vec4<f32>,
      scanParams    : vec4<f32>,
      camRight      : vec4<f32>,
      camUp         : vec4<f32>,
      camFwd        : vec4<f32>,
    };
    @group(0) @binding(0) var<uniform> scene : SceneUniforms;

    struct PIn {
      @location(0) corner   : vec2<f32>,
      @location(1) posSize  : vec4<f32>,
      @location(2) colAlpha : vec4<f32>,
    };
    struct POut {
      @builtin(position) clipPos : vec4<f32>,
      @location(0) uv            : vec2<f32>,
      @location(1) colAlpha      : vec4<f32>,
    };

    @vertex
    fn vs_p(in : PIn) -> POut {
      var out : POut;
      let wp = in.posSize.xyz
             + scene.camRight.xyz * (in.corner.x * in.posSize.w)
             + scene.camUp.xyz    * (in.corner.y * in.posSize.w);
      out.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);
      out.uv = in.corner;
      out.colAlpha = in.colAlpha;
      return out;
    }

    @fragment
    fn fs_p(in : POut) -> @location(0) vec4<f32> {
      let d = length(in.uv);
      if (d > 1.0) { discard; }
      let core = exp(-(d * d) * 6.8);
      let bokeh = (1.0 - smoothstep(0.42, 1.0, d)) * (0.55 + 0.45 * smoothstep(0.55, 0.82, d));
      let alpha = clamp((core * 0.85 + bokeh * 0.45) * in.colAlpha.a, 0.0, 1.0);
      let rgb = mix(in.colAlpha.rgb, vec3<f32>(1.0, 0.99, 0.99), core * 0.56);
      return vec4<f32>(rgb * alpha, alpha);
    }
  `;

  // ==========================================================================
  // 6. WEBGL2 GLSL ES 3.00 SHADERS (AUTOMATIC FALLBACK — IDENTICAL FX)
  // ==========================================================================
  var GLSL_ENV_VS = `#version 300 es
    out vec2 vNdc;
    void main() {
      vec2 pts[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
      vec2 ndc = pts[gl_VertexID];
      vNdc = ndc;
      gl_Position = vec4(ndc, 0.9999, 1.0);
    }`;

  var GLSL_ENV_FS = `#version 300 es
    precision highp float;
    in vec2 vNdc;
    out vec4 fragColor;
    uniform vec4 uCamPosTime;
    uniform vec4 uLightDirMode;
    uniform vec4 uScanParams;
    uniform vec4 uCamRight;
    uniform vec4 uCamUp;
    uniform vec4 uCamFwd;

    float envSafePow(float b, float e) { return pow(max(b, 0.0001), e); }
    vec3 envSafeNorm(vec3 v) { float l = length(v); return l > 0.0001 ? (v / l) : vec3(0.0, 1.0, 0.0); }
    float envHash21(vec2 p) {
      vec2 q = fract(p * vec2(123.34, 456.21));
      float d = dot(q, q + vec2(45.32));
      return fract(d * (q.x + q.y));
    }

    vec3 evalDomeWall(vec3 p, float t, float isDark, float isPeach, float forRefl) {
      vec3 domeCenter = vec3(0.0, -1.09, 0.0);
      vec3 domeRad = vec3(8.8, 7.4, 8.8);
      vec3 N = envSafeNorm(-(p - domeCenter) / (domeRad * domeRad));
      float theta = atan(p.z, p.x);
      float rHoriz = length(p.xz);
      float yFloor = -1.64;
      float h = max(p.y - yFloor, 0.0);

      vec3 lightBase = mix(vec3(0.91, 0.935, 0.962), vec3(0.955, 0.925, 0.935), isPeach);
      vec3 lightZenith = mix(vec3(0.985, 0.992, 1.0), vec3(1.0, 0.975, 0.980), isPeach);
      vec3 darkBase = mix(vec3(0.105, 0.140, 0.190), vec3(0.145, 0.125, 0.165), isPeach);
      vec3 darkZenith = mix(vec3(0.165, 0.215, 0.285), vec3(0.215, 0.175, 0.230), isPeach);

      vec3 wallLow = mix(lightBase, darkBase, isDark);
      vec3 wallHigh = mix(lightZenith, darkZenith, isDark);
      float elev = clamp(h / 6.8, 0.0, 1.0);

      vec3 keyDir = envSafeNorm(vec3(0.38, 0.72, 0.58));
      vec3 rimDir = envSafeNorm(vec3(-0.62, 0.48, -0.52));
      float hemi = 0.76 + 0.24 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
      float keyWrap = clamp((dot(N, keyDir) + 0.55) / 1.55, 0.0, 1.0);
      float rimWrap = clamp((dot(N, rimDir) + 0.45) / 1.45, 0.0, 1.0);

      vec3 col = mix(wallLow, wallHigh, smoothstep(0.0, 0.85, elev));
      col *= (hemi * 0.78 + keyWrap * 0.22 + rimWrap * 0.10);

      float panelPhase = abs(sin(theta * 8.0));
      float ribGroove = 1.0 - smoothstep(0.0, 0.018, panelPhase);
      float ribBevel = (1.0 - smoothstep(0.014, 0.042, panelPhase)) * smoothstep(0.008, 0.018, panelPhase);
      float seamFade = smoothstep(0.06, 0.40, h) * (1.0 - smoothstep(4.6, 6.2, h));
      col *= (1.0 - ribGroove * mix(0.075, 0.24, isDark) * seamFade);
      col += vec3(1.0) * ribBevel * mix(0.045, 0.035, isDark) * seamFade;

      float cornice = exp(-envSafePow((p.y - 2.38) / 0.026, 2.0));
      float lowerDado = exp(-envSafePow((p.y + 0.82) / 0.022, 2.0));
      col *= (1.0 - (cornice * 0.085 + lowerDado * 0.055) * mix(1.0, 1.8, isDark));

      float bayCoord = (theta / 3.14159265) * 3.0;
      float bayFrac = fract(bayCoord) - 0.5;
      float bayIdx = floor(bayCoord);
      float inBayX = 1.0 - smoothstep(0.275, 0.305, abs(bayFrac));
      float inBayY = smoothstep(-0.78, -0.71, p.y) * (1.0 - smoothstep(1.62, 1.69, p.y));
      float bayMask = inBayX * inBayY;

      float frameOuterX = 1.0 - smoothstep(0.295, 0.335, abs(bayFrac));
      float frameOuterY = smoothstep(-0.84, -0.76, p.y) * (1.0 - smoothstep(1.66, 1.75, p.y));
      float frameRing = clamp(frameOuterX * frameOuterY - bayMask, 0.0, 1.0);
      col *= (1.0 - frameRing * mix(0.11, 0.32, isDark));

      if (bayMask > 0.005) {
        float localU = (bayFrac / 0.29) * 0.5 + 0.5;
        float localV = clamp((p.y + 0.75) / 2.40, 0.0, 1.0);
        vec3 accentTeal = mix(vec3(0.14, 0.54, 0.52), vec3(0.32, 0.88, 0.82), isDark);
        vec3 accentPeach = mix(vec3(0.84, 0.38, 0.52), vec3(0.98, 0.64, 0.74), isDark);
        vec3 bayTint = mix(accentTeal, accentPeach, isPeach * 0.55);

        vec3 panelCol = mix(
          mix(vec3(0.86, 0.91, 0.95), vec3(0.93, 0.89, 0.92), isPeach),
          mix(vec3(0.08, 0.14, 0.20), vec3(0.13, 0.11, 0.17), isPeach),
          isDark
        );
        float backGlow = exp(-envSafePow((localU - 0.5) / 0.42, 2.0)) * (0.45 + 0.55 * smoothstep(0.0, 0.85, localV));
        panelCol += bayTint * backGlow * mix(0.16, 0.26, isDark);

        float waveY = 0.52 + 0.08 * sin(localU * 10.0 + bayIdx * 1.4 + t * 0.65) * cos(localU * 4.5 - t * 0.35);
        float waveLine = exp(-envSafePow((localV - waveY) / 0.012, 2.0));
        float circleD = abs(length(vec2((localU - 0.5) * 1.35, localV - 0.54)) - 0.22);
        float diagramRing = exp(-envSafePow(circleD / 0.008, 2.0));
        float gridH = exp(-envSafePow(abs(fract(localV * 8.0) - 0.5) / 0.04, 2.0)) * 0.18;
        float graphic = clamp(waveLine * 0.55 + diagramRing * 0.38 + gridH, 0.0, 1.0);
        panelCol += mix(bayTint, vec3(1.0), 0.38) * graphic * mix(0.32, 0.55, isDark);

        float nicheLed = exp(-envSafePow((localV - 0.965) / 0.035, 2.0));
        panelCol += mix(vec3(1.0), bayTint, 0.22) * nicheLed * mix(0.45, 0.65, isDark);

        float glassSheen = exp(-envSafePow((localU * 0.85 - localV * 0.55 - 0.08) / 0.16, 2.0));
        panelCol += vec3(1.0) * glassSheen * mix(0.16, 0.09, isDark);

        col = mix(col, panelCol, bayMask * 0.88);
      }

      float spotCoord = (theta / 3.14159265) * 6.0;
      float spotDist = abs(fract(spotCoord + 0.5) - 0.5) * 2.0;
      float dySpot = max(2.95 - p.y, 0.0);
      float coneWidth = 0.22 + dySpot * 0.17;
      float washX = exp(-envSafePow(spotDist / coneWidth, 2.0));
      float washY = (1.0 - smoothstep(2.65, 3.25, p.y)) * smoothstep(-1.35, 1.55, p.y);
      vec3 spotCol = mix(
        mix(vec3(1.0, 0.995, 0.985), vec3(1.0, 0.94, 0.95), isPeach),
        mix(vec3(0.68, 0.94, 0.96), vec3(0.98, 0.78, 0.86), isPeach),
        isDark
      );
      col += spotCol * (washX * washY) * mix(0.18, 0.22, isDark);

      float fixDist = length(vec2(spotDist * 1.15, (p.y - 3.18) * 1.45));
      float fixCore = 1.0 - smoothstep(0.055, 0.11, fixDist);
      float fixHalo = exp(-envSafePow(fixDist / 0.24, 2.0));
      col += mix(vec3(1.0), spotCol, 0.25) * (fixCore * 0.85 + fixHalo * 0.22);

      float skyRing1 = exp(-envSafePow((rHoriz - 3.45) / 0.42, 2.0)) * smoothstep(4.2, 5.2, p.y);
      float skyRing2 = exp(-envSafePow((rHoriz - 1.55) / 0.36, 2.0)) * smoothstep(5.4, 6.0, p.y);
      float skyCore = (1.0 - smoothstep(0.75, 1.15, rHoriz)) * smoothstep(5.8, 6.2, p.y);
      float skylight = clamp(skyRing1 * 0.62 + skyRing2 * 0.55 + skyCore * 0.48, 0.0, 1.0);
      col += mix(vec3(1.0), spotCol, 0.30) * skylight * mix(0.32, 0.46, isDark);

      float coveCore = exp(-envSafePow((h - 0.07) / 0.042, 2.0));
      float coveWash = exp(-h * 1.65);
      vec3 coveTint = mix(
        mix(vec3(0.78, 0.98, 0.96), vec3(1.0, 0.84, 0.90), isPeach),
        mix(vec3(0.36, 0.96, 0.88), vec3(0.99, 0.66, 0.78), isPeach),
        isDark
      );
      col += coveTint * coveWash * mix(0.24, 0.38, isDark);
      col += mix(vec3(1.0), coveTint, 0.30) * coveCore * mix(0.68, 0.82, isDark);

      float wallBottomAO = exp(-envSafePow((h - 0.26) / 0.16, 2.0)) * 0.045 * (1.0 - forRefl);
      col *= (1.0 - wallBottomAO);
      return col;
    }

    void main() {
      vec3 ro = uCamPosTime.xyz;
      float t = uCamPosTime.w;
      float isDark = uLightDirMode.w;
      float isPeach = uScanParams.z;
      float aspect = max(uScanParams.w, 0.1);
      float tanHalfY = uCamRight.w;

      vec3 rd = envSafeNorm(
        uCamFwd.xyz
        + uCamRight.xyz * (vNdc.x * tanHalfY * aspect)
        + uCamUp.xyz    * (vNdc.y * tanHalfY)
      );

      vec3 domeCenter = vec3(0.0, -1.09, 0.0);
      vec3 domeRad = vec3(8.8, 7.4, 8.8);
      float yFloor = -1.64;

      vec3 roS = (ro - domeCenter) / domeRad;
      vec3 rdS = rd / domeRad;
      float qa = dot(rdS, rdS);
      float qb = dot(roS, rdS);
      float qc = dot(roS, roS) - 1.0;
      float tDome = max((-qb + sqrt(max(qb * qb - qa * qc, 0.0))) / max(qa, 0.0001), 0.01);

      bool hitFloor = false;
      float tFloor = 1e6;
      if (rd.y < -0.0005) {
        float tf = (yFloor - ro.y) / rd.y;
        if (tf > 0.01 && tf < tDome) { tFloor = tf; hitFloor = true; }
      }

      vec3 col = vec3(0.0);
      float hitT = tDome;

      if (hitFloor) {
        hitT = tFloor;
        vec3 p = ro + rd * tFloor;
        float r = length(p.xz);
        float ang = atan(p.z, p.x);

        vec3 flLight = mix(vec3(0.835, 0.865, 0.898), vec3(0.862, 0.848, 0.875), isPeach);
        vec3 flDark = mix(vec3(0.092, 0.122, 0.165), vec3(0.120, 0.106, 0.142), isPeach);
        vec3 flCol = mix(flLight, flDark, isDark);

        float distFade = exp(-tFloor * 0.10);
        flCol += vec3((envHash21(floor(p.xz * 24.0)) - 0.5) * 0.022 * distFade);

        float ring1 = exp(-envSafePow((r - 1.18) / 0.014, 2.0));
        float ring2 = exp(-envSafePow((r - 2.38) / 0.016, 2.0));
        float ring3 = exp(-envSafePow((r - 4.20) / 0.018, 2.0));
        float ring4 = exp(-envSafePow((r - 6.60) / 0.020, 2.0));
        float radialJoint = (1.0 - smoothstep(0.0, 0.009, abs(sin(ang * 4.0)))) * smoothstep(1.18, 1.35, r);
        float inlays = clamp((ring1 + ring2 + ring3 + ring4) * 0.65 + radialJoint * 0.35, 0.0, 1.0) * distFade;
        vec3 inlayCol = mix(vec3(0.68, 0.74, 0.80), vec3(0.26, 0.36, 0.46), isDark);
        flCol = mix(flCol, inlayCol, inlays * 0.45);

        flCol += mix(vec3(0.12, 0.13, 0.14), vec3(0.06, 0.11, 0.13), isDark) * exp(-r * r * 0.085);

        float wallEdgeDist = max(8.77 - r, 0.0);
        vec3 coveTint = mix(
          mix(vec3(0.76, 0.98, 0.95), vec3(1.0, 0.84, 0.90), isPeach),
          mix(vec3(0.34, 0.94, 0.86), vec3(0.98, 0.64, 0.76), isPeach),
          isDark
        );
        flCol += coveTint * exp(-wallEdgeDist * 0.72) * mix(0.28, 0.34, isDark);

        vec3 reflRd = vec3(rd.x, -rd.y, rd.z);
        vec3 rRoS = (p - domeCenter) / domeRad;
        vec3 rRdS = reflRd / domeRad;
        float ra = dot(rRdS, rRdS), rb = dot(rRoS, rRdS), rc = dot(rRoS, rRoS) - 1.0;
        float tRefl = max((-rb + sqrt(max(rb * rb - ra * rc, 0.0))) / max(ra, 0.0001), 0.01);
        vec3 reflCol = evalDomeWall(p + reflRd * tRefl, t, isDark, isPeach, 1.0);

        float fresnel = 0.09 + 0.36 * envSafePow(1.0 - clamp(-rd.y, 0.0, 1.0), 3.6);
        flCol = mix(flCol, reflCol, fresnel);

        float plinthRim = exp(-envSafePow((r - 1.03) / 0.16, 2.0));
        flCol += mix(vec3(0.14, 0.62, 0.58), vec3(0.36, 0.96, 0.88), isDark) * plinthRim * mix(0.18, 0.36, isDark);

        float shadowMask = 1.0 - (exp(-r * r * 1.15) * mix(0.24, 0.52, isDark) + exp(-r * r * 0.24) * mix(0.08, 0.18, isDark));
        col = flCol * shadowMask;
      } else {
        col = evalDomeWall(ro + rd * tDome, t, isDark, isPeach, 0.0);
      }

      float tAxis = clamp(-dot(ro.xz, rd.xz) / max(dot(rd.xz, rd.xz), 0.0001), 0.0, hitT);
      vec3 pAxis = ro + rd * tAxis;
      float coneR = 0.95 + max(pAxis.y - yFloor, 0.0) * 0.22;
      float radialBeam = exp(-envSafePow(length(pAxis.xz) / coneR, 2.0));
      float vertBeam = smoothstep(yFloor - 0.1, 0.2, pAxis.y) * (1.0 - smoothstep(1.8, 6.2, pAxis.y));
      vec3 beamCol = mix(
        mix(vec3(1.0), vec3(1.0, 0.92, 0.95), isPeach),
        mix(vec3(0.42, 0.94, 0.92), vec3(0.98, 0.72, 0.82), isPeach),
        isDark
      );
      col += beamCol * radialBeam * vertBeam * mix(0.055, 0.085, isDark);

      float fogAmt = clamp(1.0 - exp(-hitT * 0.022), 0.0, 0.24);
      vec3 fogCol = mix(
        mix(vec3(0.91, 0.94, 0.97), vec3(0.95, 0.92, 0.94), isPeach),
        vec3(0.09, 0.12, 0.17),
        isDark
      );
      col = mix(col, fogCol, fogAmt);
      fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }`;

  var GLSL_VS = `#version 300 es
    layout(location = 0) in vec3 aPos;
    layout(location = 1) in vec3 aNorm;
    layout(location = 2) in vec2 aUv;
    uniform mat4 uViewProj;
    uniform mat4 uModel;
    uniform vec4 uCamPosTime;
    uniform vec4 uAnimMeta;
    out vec3 vWorldPos;
    out vec3 vWorldNorm;
    out vec3 vLocalPos;
    out vec2 vUvData;

    vec3 safeNorm(vec3 v) {
      float l = length(v);
      return l > 0.0001 ? (v / l) : vec3(0.0, 1.0, 0.0);
    }

    void main() {
      vec3 p = aPos;
      float t = uCamPosTime.w;
      float oType = uAnimMeta.x;
      float amt = uAnimMeta.y;
      float ph1 = uAnimMeta.z;

      if (amt > 0.001) {
        if (oType > 0.5 && oType < 1.5) {
          vec3 center = vec3(0.055, 0.355, 0.085);
          vec3 rel = p - center;
          float ventMask = clamp((0.46 - p.y) / 0.24, 0.0, 1.0);
          float beat = ph1 * amt;
          float sqXZ = 1.0 + beat * (0.11 * ventMask - 0.025);
          float sqY = 1.0 + beat * (0.065 - 0.02 * ventMask);
          float twist = beat * 0.14 * ventMask;
          float ct = cos(twist), st = sin(twist);
          float rx = rel.x * sqXZ, rz = rel.z * sqXZ;
          p = center + vec3(rx * ct - rz * st, rel.y * sqY, rx * st + rz * ct);
        } else if (oType > 1.5 && oType < 2.5) {
          float lungMask = clamp((0.66 - p.y) / 0.24, 0.0, 1.0);
          float breath = (ph1 - 0.35) * amt * lungMask;
          p.x *= (1.0 + breath * 0.115);
          p.z *= (1.0 + breath * 0.135);
          p.y -= breath * 0.045 * clamp((0.52 - p.y) / 0.34, 0.0, 1.0);
        } else if (oType > 2.5 && oType < 3.5) {
          float wave = sin(p.x * 11.0 - t * 3.0) * 0.008 * amt;
          p += aNorm * (wave + ph1 * 0.0065 * amt);
          p.y += sin(t * 1.63) * 0.009 * amt;
        } else if (oType > 3.5 && oType < 4.5) {
          float isUreter = clamp((-0.36 - p.y) / 0.08, 0.0, 1.0);
          float cortexPulse = ph1 * 0.011 * (1.0 - isUreter);
          float ureterWave = max(0.0, sin(p.y * 24.0 + t * 6.2)) * 0.0065 * isUreter;
          p += aNorm * (cortexPulse + ureterWave) * amt;
        } else if (oType > 4.5 && oType < 5.5) {
          float secWave = 0.5 + 0.5 * sin(p.x * 18.0 + t * 4.4);
          p += aNorm * (secWave * 0.008 * amt);
        } else if (oType > 5.5 && oType < 6.5) {
          float peri = sin(p.y * 26.0 + t * 5.2 + p.x * 5.5);
          p += aNorm * ((0.5 + 0.5 * peri) * 0.0125 * amt);
          p.x += cos(p.y * 18.0 + t * 4.0) * 0.0085 * amt;
          p.z += sin(p.y * 20.0 + t * 4.5) * 0.007 * amt;
        } else if (oType > 6.5 && oType < 7.5) {
          float frontMask = clamp((p.z - 0.22) / 0.035, 0.0, 1.0);
          p.z += sin(t * 2.8) * 0.0065 * frontMask * amt;
        } else if (oType > 7.5 && oType < 8.5) {
          float vDist = length(p - vec3(0.055, 0.375, 0.115));
          float valveMask = clamp(1.0 - vDist / 0.10, 0.0, 1.0);
          float vPulse = ph1 * 0.015 * valveMask + sin(p.y * 4.5 - t * 3.0) * 0.003 * (1.0 - valveMask);
          p += aNorm * vPulse * amt;
        }
      }

      vec4 wp = uModel * vec4(p, 1.0);
      vWorldPos = wp.xyz;
      vWorldNorm = safeNorm((uModel * vec4(aNorm, 0.0)).xyz);
      vLocalPos = aPos;
      vUvData = aUv;
      gl_Position = uViewProj * wp;
    }`;

  var GLSL_FS = `#version 300 es
    precision highp float;
    in vec3 vWorldPos;
    in vec3 vWorldNorm;
    in vec3 vLocalPos;
    in vec2 vUvData;
    out vec4 fragColor;
    uniform vec4 uCamPosTime;
    uniform vec4 uLightDirMode;
    uniform vec4 uScanParams;
    uniform vec4 uBaseColor;
    uniform vec4 uRimColor;
    uniform vec4 uParams;
    uniform vec4 uAnimMeta;
    uniform vec4 uFxMeta;

    vec3 safeNorm(vec3 v) {
      float l = length(v);
      return l > 0.0001 ? (v / l) : vec3(0.0, 1.0, 0.0);
    }
    float safePow(float b, float e) {
      return pow(max(b, 0.0001), e);
    }
    float ggxNdf(float ndoth, float rough) {
      float a = rough * rough;
      float a2 = a * a;
      float d = ndoth * ndoth * (a2 - 1.0) + 1.0;
      return a2 / max(3.14159265 * d * d, 0.001);
    }

    void main() {
      vec3 lp = vLocalPos;
      float hMicro = sin(lp.x * 50.0 + sin(lp.y * 36.0)) * cos(lp.z * 50.0 + cos(lp.x * 30.0))
                   + 0.55 * sin(lp.y * 62.0 - lp.z * 42.0) * cos(lp.x * 44.0 + lp.y * 26.0);
      vec3 dPdx = dFdx(vWorldPos);
      vec3 dPdy = dFdy(vWorldPos);
      float dHdx = dFdx(hMicro);
      float dHdy = dFdy(hMicro);

      float isShell = uParams.x;
      float pulseGlow = uParams.y;
      float wetness = uParams.z;
      float isSelected = uParams.w;

      vec3 rawGrad = dPdx * dHdx + dPdy * dHdy;
      float gradLen = length(rawGrad);
      vec3 clampedGrad = gradLen > 1.8 ? (rawGrad * (1.8 / max(gradLen, 0.0001))) : rawGrad;
      vec3 baseN = safeNorm(vWorldNorm);
      float reliefStrength = uFxMeta.x * (1.0 - isShell) * 0.048;
      vec3 N = safeNorm(baseN - clampedGrad * reliefStrength);

      vec3 V = safeNorm(uCamPosTime.xyz - vWorldPos);
      vec3 L1 = safeNorm(uLightDirMode.xyz);
      vec3 L2 = safeNorm(vec3(-0.78, 0.55, 0.45));
      vec3 Ltop = vec3(0.0, 1.0, 0.0);
      float t = uCamPosTime.w;
      float isDark = uLightDirMode.w;
      float subTag = vUvData.y;

      vec3 matBase = uBaseColor.rgb;
      vec3 matRim = uRimColor.rgb;
      float oType = uAnimMeta.x;

      if (abs(subTag - 1.0) < 0.25) {
        if (oType > 1.5 && oType < 2.5) {
          matBase = vec3(0.34, 0.74, 0.78);
          matRim = vec3(0.72, 0.96, 0.98);
        } else if (oType > 6.5 && oType < 7.5) {
          matBase = vec3(0.88, 0.93, 0.97);
          matRim = vec3(0.68, 0.90, 1.0);
        } else {
          matBase = vec3(0.22, 0.42, 0.76);
          matRim = vec3(0.52, 0.76, 1.0);
        }
      } else if (abs(subTag - 2.0) < 0.25) {
        if (oType > 4.5 && oType < 5.5) {
          matBase = vec3(0.78, 0.56, 0.96);
          matRim = vec3(0.96, 0.86, 1.0);
        } else if (oType > 6.5 && oType < 7.5) {
          matBase = vec3(0.36, 0.84, 0.98);
          matRim = vec3(0.84, 0.98, 1.0);
        } else {
          matBase = vec3(0.94, 0.24, 0.34);
          matRim = vec3(1.0, 0.70, 0.76);
        }
      } else if (abs(subTag - 3.0) < 0.25) {
        matBase = vec3(0.08, 0.64, 0.42);
        matRim = vec3(0.44, 0.96, 0.76);
      } else if (abs(subTag - 4.0) < 0.25) {
        matBase = vec3(0.88, 0.66, 0.20);
        matRim = vec3(1.0, 0.92, 0.56);
      } else if (abs(subTag - 5.0) < 0.25) {
        matBase = vec3(0.82, 0.48, 0.40);
        matRim = vec3(1.0, 0.76, 0.68);
      } else if (abs(subTag - 6.0) < 0.25) {
        matBase = vec3(0.94, 0.42, 0.60);
        matRim = vec3(1.0, 0.80, 0.86);
      }

      float cellAmt = uFxMeta.x;
      if (cellAmt > 0.01) {
        float veinLine = safePow(1.0 - clamp(abs(hMicro) * 0.58, 0.0, 1.0), 5.0);
        matBase = mix(matBase, matBase * 0.76 + matRim * 0.28, veinLine * cellAmt * 0.48);
      }

      float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
      float fresnel = safePow(1.0 - ndotv, max(1.0, uRimColor.a));
      float fresCoat = 0.04 + 0.96 * safePow(1.0 - ndotv, 5.0);
      float diff1 = max(dot(N, L1), 0.0);
      float diff2 = max(dot(N, L2), 0.0) * 0.40;
      float hemi = 0.48 + 0.52 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
      vec3 H1 = safeNorm(L1 + V);
      vec3 Htop = safeNorm(Ltop + V);
      float specBase = ggxNdf(max(dot(N, H1), 0.0), 0.42) * 0.14 * wetness;
      float specWetCoat = (ggxNdf(max(dot(N, H1), 0.0), 0.12) * 0.24 + ggxNdf(max(dot(N, Htop), 0.0), 0.15) * 0.16) * wetness * (0.45 + fresCoat);

      float aoCore = mix(0.82, 1.0, smoothstep(0.06, 0.68, length(vWorldPos - vec3(0.0, 0.14, -0.02))));
      float softAO = mix(aoCore, 1.0, clamp(isShell + uFxMeta.z, 0.0, 1.0));

      vec3 col = matBase * (hemi * 0.52 + diff1 * 0.66 + diff2) * softAO;
      col += matRim * fresnel * (0.42 + isSelected * 0.54 + pulseGlow * 0.34);
      col += vec3(1.0, 0.99, 0.97) * (specBase + specWetCoat);

      float sssAmt = uFxMeta.w * (1.0 - isShell);
      float wrapLight = clamp((dot(N, L1) + 0.52) / 1.52, 0.0, 1.0);
      float backScatter = safePow(clamp(dot(-L1, V) * 0.5 + 0.5, 0.0, 1.0), 2.2);
      col += mix(matRim, vec3(1.0, 0.36, 0.44), 0.32) * (backScatter * 0.24 + wrapLight * 0.11 + fresnel * 0.14) * sssAmt;

      float amt = uAnimMeta.y;
      float ph1 = uAnimMeta.z;
      float ph2 = uAnimMeta.w;

      if (amt > 0.001) {
        if (oType > 0.5 && oType < 1.5) {
          float surgePos = 0.20 + ph2 * 0.50;
          float dH = (lp.y - surgePos) / 0.085;
          float aortaWave = exp(-(dH * dH));
          col += vec3(1.0, 0.42, 0.54) * (ph1 * 0.28 + aortaWave * 0.46) * amt;
        } else if (oType > 1.5 && oType < 2.5) {
          float bronDist = length(lp - vec3(0.0, 0.66, 0.0));
          float dL = (bronDist - ph1 * 0.48) / 0.11;
          float oxyFront = exp(-(dL * dL));
          col += vec3(0.42, 0.90, 0.98) * (oxyFront * 0.46 + ph1 * 0.15) * amt;
        } else if (oType > 2.5 && oType < 3.5) {
          float metBand = safePow(0.5 + 0.5 * sin(lp.x * 16.0 - t * 3.8 + lp.y * 8.0), 4.0);
          vec3 fxCol = (abs(subTag - 3.0) < 0.25) ? vec3(0.32, 0.98, 0.72) : vec3(1.0, 0.70, 0.28);
          col += fxCol * metBand * 0.46 * amt;
        } else if (oType > 3.5 && oType < 4.5) {
          float filtWave = safePow(0.5 + 0.5 * sin(lp.y * 24.0 + t * 6.2), 5.0);
          col += vec3(0.44, 0.92, 0.98) * filtWave * 0.56 * amt;
        } else if (oType > 4.5 && oType < 5.5) {
          float isletSpark = safePow(0.5 + 0.5 * sin(lp.x * 32.0 + t * 4.8) * cos(lp.y * 36.0 - t * 3.0), 4.0);
          float ductFlow = safePow(0.5 + 0.5 * sin(lp.x * 16.0 + t * 5.2), 5.0);
          col += vec3(1.0, 0.94, 0.58) * (isletSpark * 0.36 + ductFlow * 0.42) * amt;
        } else if (oType > 5.5 && oType < 6.5) {
          float periGlow = safePow(0.5 + 0.5 * sin(lp.y * 26.0 + t * 5.2 + lp.x * 5.5), 4.0);
          col += vec3(1.0, 0.84, 0.46) * periGlow * 0.44 * amt;
        } else if (oType > 6.5 && oType < 7.5) {
          float eyeDist = length(vec2(abs(lp.x) - 0.095, lp.y - 1.44));
          float optRing = safePow(0.5 + 0.5 * sin(eyeDist * 110.0 - t * 5.8), 4.0);
          col += vec3(0.64, 0.95, 1.0) * (optRing * 0.60 + 0.16) * amt;
        } else if (oType > 7.5 && oType < 8.5) {
          float regenBand = safePow(0.5 + 0.5 * sin(lp.y * 5.2 - t * 3.4), 5.0);
          float vDist = length(lp - vec3(0.055, 0.375, 0.115));
          float valveGlow = clamp(1.0 - vDist / 0.10, 0.0, 1.0) * ph1;
          col += vec3(0.36, 0.96, 0.88) * regenBand * 0.44 * amt
               + vec3(1.0, 0.68, 0.82) * valveGlow * 0.76 * amt;
        }
      }

      float scanY = uScanParams.x;
      float scanActive = uScanParams.y;
      float scanAlphaBoost = 0.0;
      if (scanActive > 0.01 && uFxMeta.z < 0.5) {
        float dy = abs(vWorldPos.y - scanY);
        float laserCore = exp(-((dy / 0.022) * (dy / 0.022)));
        float laserHalo = exp(-((dy / 0.12) * (dy / 0.12)));
        vec3 scanCol = mix(vec3(0.12, 0.62, 0.58), vec3(0.36, 0.96, 0.90), isDark);
        col += scanCol * (laserCore * 0.92 + laserHalo * 0.22) * scanActive;
        scanAlphaBoost = laserCore * 0.24 * scanActive * isShell;
      }

      float fadeAttr = mix(1.0, clamp(vUvData.x, 0.0, 1.0), uFxMeta.y);
      float shellAlpha = clamp((uBaseColor.a * (0.20 + fresnel * 1.92) + scanAlphaBoost) * fadeAttr, 0.0, 0.88);
      float alpha = clamp(mix(uBaseColor.a * fadeAttr, shellAlpha, isShell), 0.0, 1.0);
      if (abs(subTag - 5.0) < 0.25) { alpha *= 0.46; }

      vec3 finalRgb = clamp(col * mix(1.0, 1.08, isDark), 0.0, 1.0);
      fragColor = vec4(finalRgb * alpha, alpha);
    }`;

  var GLSL_P_VS = `#version 300 es
    layout(location = 0) in vec2 aCorner;
    layout(location = 1) in vec4 aPosSize;
    layout(location = 2) in vec4 aColAlpha;
    uniform mat4 uViewProj;
    uniform vec3 uCamRight;
    uniform vec3 uCamUp;
    out vec2 vUv;
    out vec4 vColAlpha;
    void main() {
      vec3 wp = aPosSize.xyz + uCamRight * (aCorner.x * aPosSize.w) + uCamUp * (aCorner.y * aPosSize.w);
      vUv = aCorner;
      vColAlpha = aColAlpha;
      gl_Position = uViewProj * vec4(wp, 1.0);
    }`;

  var GLSL_P_FS = `#version 300 es
    precision highp float;
    in vec2 vUv;
    in vec4 vColAlpha;
    out vec4 fragColor;
    void main() {
      float d = length(vUv);
      if (d > 1.0) discard;
      float core = exp(-(d * d) * 6.8);
      float bokeh = (1.0 - smoothstep(0.42, 1.0, d)) * (0.55 + 0.45 * smoothstep(0.55, 0.82, d));
      float alpha = clamp((core * 0.85 + bokeh * 0.45) * vColAlpha.a, 0.0, 1.0);
      vec3 rgb = mix(vColAlpha.rgb, vec3(1.0, 0.99, 0.99), core * 0.56);
      fragColor = vec4(rgb * alpha, alpha);
    }`;

  // ==========================================================================
  // 7. 420 REAL-TIME BIO-PHOTON PATHWAY UPDATER (ZERO PER-FRAME ALLOCATION)
  // ==========================================================================
  function fillBioPhotons(targetBuf, timeSec, selectedId, isDark, enabled, explodeOffset) {
    if (!enabled) {
      for (var z = 0; z < PHOTON_COUNT; z++) {
        targetBuf[z * 8 + 3] = 0.0;
        targetBuf[z * 8 + 7] = 0.0;
      }
      return;
    }

    var alphaBoost = isDark ? 0.92 : 0.78;
    var ox = (selectedId && explodeOffset) ? explodeOffset[0] : 0.0;
    var oy = (selectedId && explodeOffset) ? explodeOffset[1] : 0.0;
    var oz = (selectedId && explodeOffset) ? explodeOffset[2] : 0.0;

    for (var i = 0; i < PHOTON_COUNT; i++) {
      var s = PHOTON_SEEDS[i];
      var u = (s.phase + timeSec * s.speed) % 1.0;
      var x = 0, y = 0, zPos = 0;
      var r = 0.14, g = 0.68, b = 0.64;
      var a = Math.sin(u * Math.PI) * alphaBoost;
      var sz = s.sizeBase * (0.75 + 0.55 * Math.sin(u * Math.PI));

      if (!selectedId) {
        if (s.lane <= 1) {
          var ptA = samplePolyline(AORTA_PATH, u);
          x = ptA[0] + s.jitterA * 0.04; y = ptA[1]; zPos = ptA[2] + s.jitterB * 0.04;
          r = 0.92; g = 0.24; b = 0.42;
        } else if (s.lane <= 3) {
          var sideB = s.lane === 2 ? 1 : -1;
          var ptB = samplePolyline(sideB > 0 ? BRONCHI_L : BRONCHI_R, u);
          x = ptB[0] + s.jitterA * 0.14 * u;
          y = ptB[1] + s.jitterB * 0.12 * u;
          zPos = ptB[2] + Math.sin(timeSec * 2 + i) * 0.06;
          r = 0.08; g = 0.68; b = 0.84;
        } else {
          var ang = u * Math.PI * 6.0 + s.lane * 3.14;
          var rad = 0.56 + 0.10 * Math.sin(u * Math.PI * 2.0);
          x = Math.cos(ang) * rad;
          y = -1.35 + u * 3.05;
          zPos = Math.sin(ang) * rad * 0.62;
          r = isDark ? 0.38 : 0.14; g = isDark ? 0.94 : 0.54; b = isDark ? 0.86 : 0.52;
          a *= 0.62;
        }
      } else if (selectedId === 'heart') {
        var beat = (timeSec * 1.20) % 1.0;
        var surge = 1.0 + 0.75 * Math.exp(-Math.pow((beat - 0.16) / 0.08, 2));
        var uH = (s.phase + timeSec * s.speed * 1.35) % 1.0;
        var ptH = samplePolyline(AORTA_PATH, uH);
        var spread = 0.038 + 0.025 * Math.sin(uH * Math.PI);
        x = ptH[0] + s.jitterA * spread;
        y = ptH[1] + s.jitterB * 0.03;
        zPos = ptH[2] + Math.sin(i + timeSec * 4.0) * spread;
        r = 0.96; g = 0.20; b = 0.38;
        sz *= (0.85 + 0.35 * surge);
        a = Math.sin(uH * Math.PI) * alphaBoost;
      } else if (selectedId === 'lungs') {
        var breathCyc = 0.5 - 0.5 * Math.cos(timeSec * 1.63);
        var sideL = (i % 2 === 0) ? 1 : -1;
        var ptL = samplePolyline(sideL > 0 ? BRONCHI_L : BRONCHI_R, u);
        var bloom = u * (0.14 + 0.08 * breathCyc);
        x = ptL[0] + s.jitterA * bloom;
        y = ptL[1] + s.jitterB * bloom;
        zPos = ptL[2] + Math.sin(i * 1.7 + timeSec * 2.5) * bloom * 0.8;
        r = isDark ? 0.45 : 0.06; g = isDark ? 0.94 : 0.62; b = isDark ? 1.0 : 0.92;
      } else if (selectedId === 'liver') {
        if (s.lane === 0) {
          var angG = timeSec * 1.8 + i;
          x = -0.155 + Math.cos(angG) * (0.045 + 0.02 * Math.sin(i));
          y = -0.055 + Math.sin(angG * 1.3) * 0.055;
          zPos = 0.125 + Math.sin(angG) * 0.04;
          r = 0.10; g = 0.84; b = 0.52;
        } else {
          x = -0.34 + u * 0.44;
          y = 0.04 + s.jitterA * 0.16 * (1.0 - u * 0.55) + Math.sin(u * 6.0 + timeSec * 2.2) * 0.02;
          zPos = 0.07 + s.jitterB * 0.16 * (1.0 - u * 0.4);
          r = 0.94; g = 0.62; b = 0.12;
        }
      } else if (selectedId === 'kidneys') {
        var sideK = (i % 2 === 0) ? 1 : -1;
        var ptK = samplePolyline(sideK > 0 ? URETER_L : URETER_R, u);
        var cortexSpread = u < 0.35 ? 0.085 : 0.022;
        x = ptK[0] + s.jitterA * cortexSpread;
        y = ptK[1] + s.jitterB * (u < 0.35 ? 0.09 : 0.015);
        zPos = ptK[2] + Math.cos(i + timeSec * 3.0) * cortexSpread * 0.7;
        if (u < 0.35) { r = 0.68; g = 0.32; b = 0.96; }
        else { r = 0.20; g = 0.82; b = 0.92; }
      } else if (selectedId === 'pancreas') {
        var ptP = samplePolyline(PANCREAS_PATH, u);
        x = ptP[0] + s.jitterA * 0.055;
        y = ptP[1] + s.jitterB * 0.050;
        zPos = ptP[2] + Math.sin(i * 2.1 + timeSec * 4.5) * 0.045;
        var spark = 0.5 + 0.5 * Math.sin(timeSec * 6.5 + i);
        r = lerp(0.82, 0.98, spark); g = lerp(0.50, 0.88, spark); b = lerp(0.96, 0.30, spark);
        sz *= (0.75 + 0.65 * spark);
      } else if (selectedId === 'intestine') {
        var ptI = samplePolyline(INTESTINE_COIL_PTS, u);
        x = ptI[0] + s.jitterA * 0.052;
        y = ptI[1] + s.jitterB * 0.042;
        zPos = ptI[2] + Math.cos(i + timeSec * 4.0) * 0.042;
        r = 0.96; g = 0.54; b = 0.20;
      } else if (selectedId === 'corneas') {
        var sideE = (i % 2 === 0) ? 1 : -1;
        var ptE = samplePolyline(sideE > 0 ? OPTIC_L : OPTIC_R, u);
        var cone = (1.0 - u) * 0.065;
        x = ptE[0] + Math.cos(i * 1.9 + timeSec * 2.4) * cone;
        y = ptE[1] + Math.sin(i * 1.9 + timeSec * 2.4) * cone;
        zPos = ptE[2];
        r = 0.18; g = 0.78; b = 0.98;
      } else {
        if (s.lane === 0) {
          var angV = timeSec * 3.2 + i;
          var radV = 0.04 + 0.045 * u;
          x = 0.055 + Math.cos(angV) * radV;
          y = 0.375 + Math.sin(angV) * radV;
          zPos = 0.115 + Math.sin(angV * 2.0) * 0.025;
          r = 1.0; g = 0.44; b = 0.64;
        } else {
          var angT = u * Math.PI * 5.0 + s.lane * 1.25;
          var radT = 0.44 + 0.08 * Math.sin(u * Math.PI);
          x = Math.cos(angT) * radT;
          y = -0.85 + u * 1.85;
          zPos = Math.sin(angT) * 0.26;
          r = isDark ? 0.36 : 0.12; g = isDark ? 0.96 : 0.64; b = isDark ? 0.88 : 0.58;
        }
      }

      var base = i * 8;
      targetBuf[base]     = x + ox;
      targetBuf[base + 1] = y + oy;
      targetBuf[base + 2] = zPos + oz;
      targetBuf[base + 3] = sz;
      targetBuf[base + 4] = r;
      targetBuf[base + 5] = g;
      targetBuf[base + 6] = b;
      targetBuf[base + 7] = a;
    }
  }

  // ==========================================================================
  // 8. MAIN MOUNT FACTORY & PUBLIC CONTROLLER API
  // ==========================================================================
  function mount(options) {
    options = options || {};
    var hostEl = options.hostEl;
    if (!hostEl) {
      throw new Error('RJCLOUD_ANATOMY_3D.mount requires a valid hostEl DOM element.');
    }

    injectScopedStyles();

    var onSelectOrgan = typeof options.onSelectOrgan === 'function' ? options.onSelectOrgan : null;
    var onLanguageChange = typeof options.onLanguageChange === 'function' ? options.onLanguageChange : null;
    var onEngineReady = typeof options.onEngineReady === 'function' ? options.onEngineReady : null;

    var initialOrgan = resolveOrgan(options.initialOrganId);
    var showMuseumEnv = options.showMuseumEnv !== undefined ? Boolean(options.showMuseumEnv) : true;
    var showOrganOverlay = options.showOrganOverlay !== undefined ? Boolean(options.showOrganOverlay) : true;
    var initialLang = options.initialLang === 'en' ? 'en' : 'th';
    var initialMood = options.domeMood === 'peach' ? 'peach' : 'gallery';

    hostEl.innerHTML = '';
    var computedPos = global.getComputedStyle ? global.getComputedStyle(hostEl).position : '';
    if (!computedPos || computedPos === 'static') {
      hostEl.style.position = 'relative';
    }

    var wrapEl = document.createElement('div');
    wrapEl.className = 'rja3d-wrap' + (options.isDark ? ' rja3d-dark' : '') + (showMuseumEnv ? '' : ' rja3d-no-env');

    var canvasHost = document.createElement('div');
    canvasHost.className = 'rja3d-host';
    canvasHost.setAttribute('role', 'img');
    canvasHost.setAttribute('aria-label', 'โมเดลกายวิภาค 3 มิติ 8 อวัยวะในห้องโดมพิพิธภัณฑ์วิทยาศาสตร์ Vita-Lumina ลากหมุนได้ 360 องศา หรือแตะเลือกอวัยวะ');

    var hudBottom = document.createElement('div');
    hudBottom.className = 'rja3d-hud-bottom';
    hudBottom.innerHTML =
      '<div class="rja3d-orbit-hint" aria-hidden="true">' +
        '<svg width="16" height="16" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M5.5 11.2 C2.8 12.6 2.8 16.2 6.8 17.8 C10.8 19.4 17.2 19.4 21.2 17.8 C25.2 16.2 25.2 12.6 22.5 11.2" />' +
          '<path d="M18.2 15.8 L21.8 17.7 L19.4 21.0" />' +
          '<circle cx="14" cy="10.2" r="2.4" fill="currentColor" opacity="0.88" />' +
        '</svg>' +
        '<span>360°</span>' +
      '</div>';

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'rja3d-reset-btn';
    resetBtn.title = 'รีเซ็ตกลับมุมหน้าตรงและซูมปกติ';
    resetBtn.setAttribute('aria-label', 'รีเซ็ตกลับมุมหน้าตรงและซูมปกติ');
    resetBtn.textContent = '↺';

    var explodeBtn = document.createElement('button');
    explodeBtn.type = 'button';
    explodeBtn.className = 'rja3d-explode-btn';
    explodeBtn.title = 'ขยายแยกทั้ง 8 อวัยวะแบบ 3D Exploded View';
    explodeBtn.setAttribute('aria-label', 'ขยายแยกทั้ง 8 อวัยวะแบบ 3D Exploded View');
    explodeBtn.setAttribute('aria-pressed', 'false');
    explodeBtn.textContent = '💥 แยก 8';

    // Bilingual TH / EN Glass Switcher + Flanking 2-Column Frosted Glass Organ Buttons
    var langBar = document.createElement('div');
    langBar.className = 'rja3d-lang-bar';
    langBar.setAttribute('role', 'group');
    langBar.setAttribute('aria-label', 'เลือกภาษา / Language Switcher');

    var langThBtn = document.createElement('button');
    langThBtn.type = 'button';
    langThBtn.className = 'rja3d-lang-btn';
    langThBtn.textContent = 'TH';
    langThBtn.setAttribute('aria-label', 'ภาษาไทย');

    var langEnBtn = document.createElement('button');
    langEnBtn.type = 'button';
    langEnBtn.className = 'rja3d-lang-btn';
    langEnBtn.textContent = 'EN';
    langEnBtn.setAttribute('aria-label', 'English');

    langBar.appendChild(langThBtn);
    langBar.appendChild(langEnBtn);

    var leftColEl = document.createElement('div');
    leftColEl.className = 'rja3d-organ-col rja3d-col-left';
    leftColEl.setAttribute('aria-label', 'อวัยวะ 1–4 / Organs Left Column');

    var rightColEl = document.createElement('div');
    rightColEl.className = 'rja3d-organ-col rja3d-col-right';
    rightColEl.setAttribute('aria-label', 'อวัยวะ 5–8 / Organs Right Column');

    var LEFT_COL_IDS = ['heart', 'liver', 'pancreas', 'corneas'];
    var RIGHT_COL_IDS = ['lungs', 'kidneys', 'intestine', 'tissues'];
    var organBtnMap = {};
    var organBtnHandlers = [];

    function createGlassOrganButton(organId) {
      var org = resolveOrgan(organId);
      if (!org) return null;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rja3d-glass-organ';
      btn.setAttribute('data-rja3d-organ', org.id);
      btn.setAttribute('aria-pressed', 'false');

      var iconSpan = document.createElement('span');
      iconSpan.className = 'rja3d-glass-icon';
      iconSpan.setAttribute('aria-hidden', 'true');
      iconSpan.textContent = org.icon;

      var metaSpan = document.createElement('span');
      metaSpan.className = 'rja3d-glass-meta';

      var nameSpan = document.createElement('span');
      nameSpan.className = 'rja3d-glass-name';

      var subSpan = document.createElement('span');
      subSpan.className = 'rja3d-glass-sub';

      metaSpan.appendChild(nameSpan);
      metaSpan.appendChild(subSpan);
      btn.appendChild(iconSpan);
      btn.appendChild(metaSpan);

      var onDown = function (ev) { ev.stopPropagation(); };
      var onClick = function (ev) {
        ev.stopPropagation();
        var nextId = state.selectedOrganId === org.id ? null : org.id;
        controller.selectOrgan(nextId, true);
        if (onSelectOrgan) {
          var found = resolveOrgan(nextId);
          onSelectOrgan(nextId, found ? Object.assign({}, found) : null);
        }
      };
      btn.addEventListener('pointerdown', onDown);
      btn.addEventListener('click', onClick);
      organBtnHandlers.push({ el: btn, onDown: onDown, onClick: onClick });
      organBtnMap[org.id] = { btn: btn, nameEl: nameSpan, subEl: subSpan, organ: org };
      return btn;
    }

    LEFT_COL_IDS.forEach(function (oid) {
      var b = createGlassOrganButton(oid);
      if (b) leftColEl.appendChild(b);
    });
    RIGHT_COL_IDS.forEach(function (oid) {
      var b = createGlassOrganButton(oid);
      if (b) rightColEl.appendChild(b);
    });

    wrapEl.appendChild(canvasHost);
    if (showOrganOverlay) {
      wrapEl.appendChild(langBar);
      wrapEl.appendChild(leftColEl);
      wrapEl.appendChild(rightColEl);
    }
    wrapEl.appendChild(hudBottom);
    wrapEl.appendChild(explodeBtn);
    wrapEl.appendChild(resetBtn);
    hostEl.appendChild(wrapEl);

    var photonInstanceData = new Float32Array(PHOTON_COUNT * 8);
    var initExplode = clamp(Number(options.initialExplode) || 0.0, 0.0, 1.0);
    var initZoom = clamp(Number(options.initialZoom) || 1.0, 0.42, 1.45);

    var state = {
      lang: initialLang,
      selectedOrganId: initialOrgan ? initialOrgan.id : null,
      isSoloMode: false,
      targetExplode: initExplode,
      explodeBlend: initExplode,
      explodeVel: 0.0,
      zoomFactor: initZoom,
      scanEnabled: options.scanEnabled !== undefined ? Boolean(options.scanEnabled) : true,
      scanBlend: options.scanEnabled !== undefined ? (options.scanEnabled ? 1.0 : 0.0) : 1.0,
      scanY: 0.2,
      photonsEnabled: options.photonsEnabled !== undefined ? Boolean(options.photonsEnabled) : true,
      showMuseumEnv: showMuseumEnv,
      domeMood: initialMood,
      isDark: Boolean(options.isDark),
      yaw: 0.0,
      pitch: 0.05,
      targetYaw: 0.0,
      targetPitch: 0.05,
      camDist: 5.0,
      targetCamDist: 5.0,
      lookAt: [0.0, 0.08, 0.0],
      targetLookAt: [0.0, 0.08, 0.0],
      aspect: 0.72,
      organAlpha: {},
      organScale: {},
      organAnimBlend: {},
      destroyed: false
    };

    function syncExplodeBtnUi() {
      var active = state.targetExplode > 0.1;
      var isEn = state.lang === 'en';
      explodeBtn.classList.toggle('rja3d-is-exploded', active);
      explodeBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      explodeBtn.textContent = isEn
        ? (active ? '💥 Assemble' : '💥 Explode 8')
        : (active ? '💥 รวมกลับ' : '💥 แยก 8');
      explodeBtn.title = isEn
        ? 'Toggle 3D Exploded View of all 8 organs'
        : 'ขยายแยกทั้ง 8 อวัยวะแบบ 3D Exploded View';
      resetBtn.title = isEn
        ? 'Reset camera & zoom'
        : 'รีเซ็ตกลับมุมหน้าตรงและซูมปกติ';
    }

    function syncOrganOverlayUi() {
      var isEn = state.lang === 'en';
      langThBtn.classList.toggle('rja3d-lang-active', !isEn);
      langEnBtn.classList.toggle('rja3d-lang-active', isEn);
      langThBtn.setAttribute('aria-pressed', !isEn ? 'true' : 'false');
      langEnBtn.setAttribute('aria-pressed', isEn ? 'true' : 'false');

      Object.keys(organBtnMap).forEach(function (oid) {
        var entry = organBtnMap[oid];
        var o = entry.organ;
        var isActive = state.selectedOrganId === oid;
        entry.btn.classList.toggle('rja3d-organ-active', isActive);
        entry.btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        entry.nameEl.textContent = isEn ? o.shortEN : o.shortTH;
        entry.subEl.textContent = isEn
          ? (o.shortTH + ' • ' + o.livesEN)
          : (o.shortEN + ' • ' + o.lives);
        entry.btn.title = isEn
          ? (o.nameEN + ' (' + o.shortTH + ') — ' + o.livesEN)
          : (o.nameTH + ' — ' + o.lives);
        entry.btn.setAttribute('aria-label', entry.btn.title);
      });
      syncExplodeBtnUi();
    }
    syncOrganOverlayUi();

    function getOrganExplodeOffset(organ) {
      if (!organ || !organ.explodeVec || state.explodeBlend <= 0.0005) return [0.0, 0.0, 0.0];
      var e = state.explodeBlend;
      return [organ.explodeVec[0] * e, organ.explodeVec[1] * e, organ.explodeVec[2] * e];
    }

    EIGHT_ORGANS.forEach(function (o) {
      var isInit = initialOrgan && o.id === initialOrgan.id;
      state.organAlpha[o.id] = initialOrgan ? (isInit ? 1.0 : 0.16) : (o.id === 'tissues' ? 0.34 : 0.94);
      state.organScale[o.id] = isInit ? 1.06 : 1.0;
      state.organAnimBlend[o.id] = isInit ? 1.0 : 0.0;
    });

    function computeFullBodyDist(aspect) {
      var safeAspect = Math.max(0.24, aspect || 0.72);
      var tanHalfX = TAN_HALF_Y * safeAspect;
      var fitH = 1.94 / TAN_HALF_Y;
      var fitW = 1.02 / tanHalfX;
      return Math.max(fitH, fitW) + 0.26;
    }

    function computeCameraGoal(alignYaw) {
      var organ = resolveOrgan(state.selectedOrganId);
      var explodePull = 1.0 + state.targetExplode * 0.14;
      var fullDist = computeFullBodyDist(state.aspect) * explodePull;
      var safeAspect = Math.max(0.24, state.aspect || 0.72);
      var tanHalfX = TAN_HALF_Y * safeAspect;

      if (organ && state.isSoloMode) {
        var off = getOrganExplodeOffset(organ);
        state.targetLookAt = v3Add(organ.focusPos, off);
        var minOrganDistW = (organ.focusRadius * 1.90) / tanHalfX + 0.45;
        var baseDist = Math.min(fullDist, Math.max(organ.camDist * 0.95, minOrganDistW));
        state.targetCamDist = clamp(baseDist * state.zoomFactor, 1.35, 7.2);
        if (alignYaw) {
          state.targetYaw = organ.idealYaw;
          state.targetPitch = 0.05;
        }
      } else {
        state.targetLookAt = [0.0, 0.08, 0.0];
        state.targetCamDist = clamp(fullDist * state.zoomFactor, 1.55, 7.4);
        if (alignYaw) {
          state.targetYaw = organ ? organ.idealYaw : 0.0;
          state.targetPitch = 0.05;
        }
      }
    }

    var domSize = { w: 280, h: 480, dirty: true };

    function refreshAspectFromDom(forceRead) {
      if (forceRead || domSize.dirty) {
        var r = canvasHost.getBoundingClientRect();
        domSize.w = Math.max(120, r.width || hostEl.clientWidth || 280);
        domSize.h = Math.max(240, r.height || hostEl.clientHeight || 480);
        domSize.dirty = false;
        state.aspect = domSize.w / domSize.h;
        wrapEl.classList.toggle('rja3d-compact', domSize.w < 430);
        wrapEl.classList.toggle('rja3d-micro', domSize.w < 260);
        computeCameraGoal(false);
      }
      return { w: domSize.w, h: domSize.h };
    }

    refreshAspectFromDom(true);
    state.camDist = state.targetCamDist;
    state.lookAt = state.targetLookAt.slice();

    function getCameraBasis() {
      var cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
      var sy = Math.sin(state.yaw), cy = Math.cos(state.yaw);
      var target = state.lookAt;
      var eye = [
        target[0] + state.camDist * cp * sy,
        target[1] + state.camDist * sp,
        target[2] + state.camDist * cp * cy
      ];
      var fwd = v3Norm(v3Sub(target, eye));
      var right = v3Norm(v3Cross(fwd, [0, 1, 0]));
      var up = v3Cross(right, fwd);
      return { eye: eye, target: target, fwd: fwd, right: right, up: up };
    }

    function computeOrganPhysioPhases(organId, timeSec) {
      if (organId === 'heart' || organId === 'tissues') {
        var cyc = (timeSec * 1.20) % 1.0;
        var lub = Math.exp(-Math.pow((cyc - 0.14) / 0.052, 2));
        var dub = Math.exp(-Math.pow((cyc - 0.31) / 0.062, 2)) * 0.62;
        return [Math.min(1.0, lub + dub), cyc];
      }
      if (organId === 'lungs') {
        var cycL = (timeSec * 0.26) % 1.0;
        return [0.5 - 0.5 * Math.cos(cycL * Math.PI * 2), cycL];
      }
      if (organId === 'liver') {
        return [0.5 + 0.5 * Math.sin(timeSec * 2.4), (timeSec * 0.45) % 1.0];
      }
      if (organId === 'kidneys') {
        return [0.5 + 0.5 * Math.sin(timeSec * 3.1), (timeSec * 0.72) % 1.0];
      }
      return [0.5 + 0.5 * Math.sin(timeSec * 2.6), (timeSec * 0.5) % 1.0];
    }

    function stepSimulation(dt, timeSec) {
      // Smooth critically-damped spring physics for 3D Exploded View
      var springK = 56.0;
      var springD = 13.8;
      var springF = (state.targetExplode - state.explodeBlend) * springK;
      state.explodeVel += (springF - state.explodeVel * springD) * dt;
      state.explodeBlend = clamp(state.explodeBlend + state.explodeVel * dt, 0.0, 1.12);
      if (Math.abs(state.targetExplode - state.explodeBlend) < 0.0005 && Math.abs(state.explodeVel) < 0.0005) {
        state.explodeBlend = state.targetExplode;
        state.explodeVel = 0.0;
      }

      if (state.isSoloMode && state.selectedOrganId && Math.abs(state.explodeVel) > 0.001) {
        var activeOrg = resolveOrgan(state.selectedOrganId);
        if (activeOrg) state.targetLookAt = v3Add(activeOrg.focusPos, getOrganExplodeOffset(activeOrg));
      }

      var ease = 1 - Math.exp(-dt * 7.8);
      state.yaw += (state.targetYaw - state.yaw) * ease;
      state.pitch += (state.targetPitch - state.pitch) * ease;
      state.camDist += (state.targetCamDist - state.camDist) * ease;
      for (var k = 0; k < 3; k++) {
        state.lookAt[k] += (state.targetLookAt[k] - state.lookAt[k]) * ease;
      }

      state.scanBlend += ((state.scanEnabled ? 1.0 : 0.0) - state.scanBlend) * (1 - Math.exp(-dt * 6.0));
      state.scanY = 0.16 + Math.sin(timeSec * 0.78) * 1.54;

      var hasSel = Boolean(state.selectedOrganId);
      for (var i = 0; i < EIGHT_ORGANS.length; i++) {
        var o = EIGHT_ORGANS[i];
        var isSel = o.id === state.selectedOrganId;
        var targetA = 0.96;
        if (!hasSel) targetA = o.id === 'tissues' ? 0.34 : 0.94;
        else if (isSel) targetA = 1.0;
        else targetA = state.isSoloMode ? 0.0 : 0.16;
        state.organAlpha[o.id] += (targetA - state.organAlpha[o.id]) * (1 - Math.exp(-dt * 8.5));

        var idleLiving = (!hasSel && (o.id === 'heart' || o.id === 'lungs')) ? 0.38 : 0.0;
        var targetAnim = isSel ? 1.0 : idleLiving;
        state.organAnimBlend[o.id] += (targetAnim - state.organAnimBlend[o.id]) * (1 - Math.exp(-dt * 6.5));

        var targetS = isSel ? 1.06 : 1.0;
        state.organScale[o.id] += (targetS - state.organScale[o.id]) * (1 - Math.exp(-dt * 9.0));
      }

      var selOrganObj = resolveOrgan(state.selectedOrganId);
      var photonOff = selOrganObj ? getOrganExplodeOffset(selOrganObj) : null;
      fillBioPhotons(photonInstanceData, timeSec, state.selectedOrganId, state.isDark, state.photonsEnabled, photonOff);
    }

    function buildRenderItems(timeSec, cam) {
      var opaque = [];
      var transparent = [];
      var dark = state.isDark;

      // 0. Elevated Beveled Architectural Corian Museum Plinth (when Museum Rotunda is active)
      if (state.showMuseumEnv) {
        opaque.push({
          key: 'plinth',
          model: mat4Identity(),
          baseColor: dark ? [0.14, 0.19, 0.26, 1.0] : [0.91, 0.94, 0.97, 1.0],
          rimColor: dark ? [0.36, 0.94, 0.86, 2.2] : [0.22, 0.66, 0.62, 2.4],
          params: [0.0, 0.08, 0.48, 0.0],
          animMeta: [0.0, 0.0, 0.0, 0.0],
          fxMeta: [0.0, 0.0, 1.0, 0.0],
          distSq: 1000
        });
      }

      // 1. Calibrated Holographic Base Pedestal Ring
      transparent.push({
        key: 'ring',
        model: mat4Identity(),
        baseColor: dark ? [0.36, 0.92, 0.84, 0.38] : [0.14, 0.52, 0.48, 0.34],
        rimColor: [0.46, 0.96, 0.88, 1.4],
        params: [0.0, 0.20, 0.28, 0.0],
        animMeta: [0.0, 0.0, 0.0, 0.0],
        fxMeta: [0.0, 0.0, 1.0, 0.0],
        distSq: 999
      });

      // 2. Systemic Vascular Tree (Wet Arterial/Venous Specular + Soft Fade on Explode)
      var vascExplodeFade = 1.0 - clamp(state.explodeBlend, 0.0, 1.0) * 0.45;
      var vascAlpha = ((state.selectedOrganId && state.isSoloMode) ? 0.08 : 0.46) * vascExplodeFade;
      transparent.push({
        key: 'vascular',
        model: mat4Identity(),
        baseColor: [0.78, 0.16, 0.28, vascAlpha],
        rimColor: [1.0, 0.54, 0.62, 2.2],
        params: [0.0, 0.0, 0.78, 0.0],
        animMeta: [0.0, 0.0, 0.0, 0.0],
        fxMeta: [0.35, 1.0, 0.0, 0.55],
        distSq: 8.0
      });

      // 3. All 8 Multi-Part Organs (Wet Mucosa PBR + Micro-Normal Relief + SSS + Exploded View)
      for (var i = 0; i < EIGHT_ORGANS.length; i++) {
        var o = EIGHT_ORGANS[i];
        var alpha = state.organAlpha[o.id];
        if (alpha < 0.012) continue;
        var isSel = o.id === state.selectedOrganId;
        var sc = state.organScale[o.id];
        var off = getOrganExplodeOffset(o);
        var model = (sc === 1.0 && off[0] === 0 && off[1] === 0 && off[2] === 0)
          ? mat4Identity()
          : mat4TransformAbout(o.focusPos, off, sc);
        var animBlend = state.organAnimBlend[o.id] || 0.0;
        var ph = computeOrganPhysioPhases(o.id, timeSec);
        var pulse = isSel ? (0.35 + 0.45 * ph[0]) : 0.0;
        var worldCenter = v3Add(o.focusPos, off);
        var d = v3Sub(worldCenter, cam.eye);
        var isWetTissue = (o.id !== 'tissues');
        var cellAmt = (o.id === 'tissues') ? 0.28 : (o.id === 'corneas' ? 0.35 : 1.0);
        var wetness = isWetTissue ? (isSel ? 1.25 : 1.05) : (isSel ? 0.58 : 0.40);
        var sssAmt = isWetTissue ? 0.92 : 0.25;
        var item = {
          key: o.id,
          model: model,
          baseColor: [o.baseColor[0], o.baseColor[1], o.baseColor[2], alpha],
          rimColor: [o.rimColor[0], o.rimColor[1], o.rimColor[2], isSel ? 1.9 : 2.4],
          params: [alpha < 0.65 ? 0.55 : 0.0, pulse, wetness, isSel ? 1.0 : 0.0],
          animMeta: [o.animType, animBlend, ph[0], ph[1]],
          fxMeta: [cellAmt, 0.0, 0.0, sssAmt],
          distSq: v3Dot(d, d)
        };
        if (alpha >= 0.92 && o.id !== 'pancreas') opaque.push(item);
        else transparent.push(item);
      }

      // 4. Translucent Holographic Human Glass Sculpture (fades softly as Exploded View opens)
      var shellExplodeFade = 1.0 - clamp(state.explodeBlend, 0.0, 1.0) * 0.68;
      var bodyOpacity = ((state.selectedOrganId && state.isSoloMode)
        ? (dark ? 0.08 : 0.09)
        : (dark ? 0.24 : 0.26)) * shellExplodeFade;
      if (bodyOpacity > 0.01) {
        transparent.push({
          key: 'body',
          model: mat4Identity(),
          baseColor: dark ? [0.56, 0.78, 0.94, bodyOpacity] : [0.36, 0.54, 0.70, bodyOpacity],
          rimColor: dark ? [0.46, 0.94, 0.88, 2.2] : [0.16, 0.52, 0.52, 2.1],
          params: [1.0, 0.0, 0.58, 0.0],
          animMeta: [0.0, 0.0, 0.0, 0.0],
          fxMeta: [0.0, 1.0, 0.0, 0.0],
          distSq: -1
        });
      }

      // 5. Volumetric Diagnostic MRI Scanner Halo Ring
      if (state.scanBlend > 0.01) {
        transparent.push({
          key: 'scanRing',
          model: mat4Translate(0, state.scanY, 0),
          baseColor: dark ? [0.36, 0.96, 0.88, 0.55 * state.scanBlend] : [0.14, 0.62, 0.58, 0.48 * state.scanBlend],
          rimColor: [0.68, 1.0, 0.96, 1.2],
          params: [0.0, 0.65, 0.5, 1.0],
          animMeta: [0.0, 0.0, 0.0, 0.0],
          fxMeta: [0.0, 0.0, 1.0, 0.0],
          distSq: -2
        });
      }

      transparent.sort(function (a, b) { return b.distSq - a.distSq; });
      return { opaque: opaque, transparent: transparent };
    }

    // ------------------------------------------------------------------------
    // True 3D Ray-Sphere Picking (Depth-Sorted by tNear + Exploded View Aware)
    // ------------------------------------------------------------------------
    function pickOrganAtScreenPos(clientX, clientY) {
      var rect = canvasHost.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      var ndcX = ((clientX - rect.left) / rect.width) * 2.0 - 1.0;
      var ndcY = 1.0 - ((clientY - rect.top) / rect.height) * 2.0;
      var asp = rect.width / Math.max(1, rect.height);
      var cam = getCameraBasis();
      var rd = v3Norm([
        cam.fwd[0] + cam.right[0] * (ndcX * TAN_HALF_Y * asp) + cam.up[0] * (ndcY * TAN_HALF_Y),
        cam.fwd[1] + cam.right[1] * (ndcX * TAN_HALF_Y * asp) + cam.up[1] * (ndcY * TAN_HALF_Y),
        cam.fwd[2] + cam.right[2] * (ndcX * TAN_HALF_Y * asp) + cam.up[2] * (ndcY * TAN_HALF_Y)
      ]);
      var ro = cam.eye;

      var bestId = null;
      var bestT = Infinity;

      for (var i = 0; i < EIGHT_ORGANS.length; i++) {
        var o = EIGHT_ORGANS[i];
        if (o.id === 'tissues') continue;
        if (state.organAlpha[o.id] < 0.08) continue;

        var center = v3Add(o.focusPos, getOrganExplodeOffset(o));
        var oc = v3Sub(ro, center);
        var b = v3Dot(oc, rd);
        var hitR = Math.max(0.18, o.focusRadius * 0.96 * (state.organScale[o.id] || 1.0));
        var c = v3Dot(oc, oc) - hitR * hitR;
        var disc = b * b - c;
        if (disc >= 0.0) {
          var tNear = -b - Math.sqrt(disc);
          if (tNear > 0.1 && tNear < bestT) {
            bestT = tNear;
            bestId = o.id;
          }
        }
      }
      return bestId;
    }

    // ------------------------------------------------------------------------
    // Pointer 360° Orbit + Mobile 2-Finger Pinch-to-Zoom + Desktop Wheel Zoom
    // (Preserves 1-Finger Vertical pan-y Page Scroll on Touch Devices)
    // ------------------------------------------------------------------------
    var activeTouches = new Map();
    var ptr = {
      active: false,
      pointerId: null,
      pointerType: 'mouse',
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      moved: 0,
      captured: false,
      dragging: false,
      pinching: false,
      pinchDist: 0
    };

    function getTouchPinchDist() {
      var pts = Array.from(activeTouches.values());
      if (pts.length < 2) return 0;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }

    function onPointerDown(e) {
      if (e.button !== undefined && e.button !== 0) return;

      if (e.pointerType === 'touch') {
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouches.size >= 2) {
          ptr.pinching = true;
          ptr.dragging = false;
          ptr.active = false;
          ptr.pinchDist = getTouchPinchDist();
          canvasHost.style.touchAction = 'none';
          wrapEl.classList.add('rja3d-interacted');
          return;
        }
      }

      ptr.active = true;
      ptr.pointerId = e.pointerId;
      ptr.pointerType = e.pointerType || 'mouse';
      ptr.startX = ptr.lastX = e.clientX;
      ptr.startY = ptr.lastY = e.clientY;
      ptr.moved = 0;
      ptr.captured = false;
      ptr.dragging = false;

      if (ptr.pointerType !== 'touch' && canvasHost.setPointerCapture) {
        try {
          canvasHost.setPointerCapture(e.pointerId);
          ptr.captured = true;
        } catch (_) {}
      }
    }

    function onPointerMove(e) {
      if (e.pointerType === 'touch' && activeTouches.has(e.pointerId)) {
        activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (activeTouches.size >= 2) {
          var nextDist = getTouchPinchDist();
          if (ptr.pinchDist > 8 && nextDist > 8) {
            var ratio = ptr.pinchDist / nextDist;
            state.zoomFactor = clamp(state.zoomFactor * ratio, 0.42, 1.45);
            computeCameraGoal(false);
          }
          ptr.pinchDist = nextDist;
          return;
        }
      }

      if (ptr.pinching || !ptr.active || e.pointerId !== ptr.pointerId) return;
      var dx = e.clientX - ptr.lastX;
      var dy = e.clientY - ptr.lastY;
      var totalX = e.clientX - ptr.startX;
      var totalY = e.clientY - ptr.startY;
      ptr.moved += Math.hypot(dx, dy);

      if (ptr.pointerType === 'touch' && !ptr.captured) {
        if (Math.abs(totalX) > 7 && Math.abs(totalX) > Math.abs(totalY) * 1.1) {
          ptr.captured = true;
          ptr.dragging = true;
          canvasHost.classList.add('rja3d-dragging');
          if (canvasHost.setPointerCapture) {
            try { canvasHost.setPointerCapture(e.pointerId); } catch (_) {}
          }
        } else if (Math.abs(totalY) > 10 && Math.abs(totalY) > Math.abs(totalX) * 1.2) {
          ptr.active = false;
          ptr.dragging = false;
          return;
        }
      }

      if (ptr.moved > 5) {
        ptr.dragging = true;
        canvasHost.classList.add('rja3d-dragging');
        wrapEl.classList.add('rja3d-interacted');
      }

      if (ptr.dragging) {
        state.targetYaw -= dx * 0.0092;
        if (ptr.pointerType !== 'touch') {
          state.targetPitch = clamp(state.targetPitch + dy * 0.0066, -0.62, 0.68);
        }
      }

      ptr.lastX = e.clientX;
      ptr.lastY = e.clientY;
    }

    function onPointerEnd(e) {
      if (e.pointerType === 'touch') {
        activeTouches.delete(e.pointerId);
        if (activeTouches.size < 2) {
          canvasHost.style.touchAction = 'pan-y';
          if (ptr.pinching && activeTouches.size === 0) {
            ptr.pinching = false;
            ptr.pinchDist = 0;
            return;
          }
        }
      }

      if (!ptr.active || e.pointerId !== ptr.pointerId) return;
      var wasTap = !ptr.dragging && !ptr.pinching && ptr.moved < 8 && e.type === 'pointerup';
      ptr.active = false;
      ptr.dragging = false;
      canvasHost.classList.remove('rja3d-dragging');

      if (ptr.captured && canvasHost.releasePointerCapture) {
        try { canvasHost.releasePointerCapture(e.pointerId); } catch (_) {}
      }
      ptr.captured = false;

      if (wasTap && e && typeof e.clientX === 'number') {
        var hitId = pickOrganAtScreenPos(e.clientX, e.clientY);
        if (hitId) {
          var nextId = state.selectedOrganId === hitId ? null : hitId;
          controller.selectOrgan(nextId, true);
          if (onSelectOrgan) {
            var found = resolveOrgan(nextId);
            onSelectOrgan(nextId, found ? Object.assign({}, found) : null);
          }
        }
      }
    }

    function onWheelZoom(e) {
      var zoomStep = e.deltaY > 0 ? 1.08 : 0.92;
      var nextZoom = clamp(state.zoomFactor * zoomStep, 0.42, 1.45);
      // Allow page to scroll naturally if already at max zoom-out and scrolling downward
      if (e.deltaY > 0 && state.zoomFactor >= 1.44 && !e.ctrlKey) return;
      if (e.deltaY < 0 && state.zoomFactor <= 0.43 && !e.ctrlKey) return;
      e.preventDefault();
      state.zoomFactor = nextZoom;
      wrapEl.classList.add('rja3d-interacted');
      computeCameraGoal(false);
    }

    function onResetClick(e) {
      e.stopPropagation();
      controller.resetCamera();
    }

    function onExplodeClick(e) {
      e.stopPropagation();
      controller.toggleExplode();
    }

    function onLangBarDown(e) {
      e.stopPropagation();
    }

    function onLangThClick(e) {
      e.stopPropagation();
      controller.setLanguage('th');
    }

    function onLangEnClick(e) {
      e.stopPropagation();
      controller.setLanguage('en');
    }

    canvasHost.addEventListener('pointerdown', onPointerDown);
    canvasHost.addEventListener('pointermove', onPointerMove);
    canvasHost.addEventListener('pointerup', onPointerEnd);
    canvasHost.addEventListener('pointercancel', onPointerEnd);
    canvasHost.addEventListener('wheel', onWheelZoom, { passive: false });
    resetBtn.addEventListener('click', onResetClick);
    explodeBtn.addEventListener('click', onExplodeClick);
    langBar.addEventListener('pointerdown', onLangBarDown);
    langThBtn.addEventListener('click', onLangThClick);
    langEnBtn.addEventListener('click', onLangEnClick);

    // ------------------------------------------------------------------------
    // Responsive Resize Observer & Dual-Backend Canvas Factory
    // ------------------------------------------------------------------------
    var rafId = 0;
    var backendDestroy = null;
    var resizeObserver = null;

    function onWindowResize() {
      domSize.dirty = true;
      refreshAspectFromDom(true);
    }

    global.addEventListener('resize', onWindowResize, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      try {
        resizeObserver = new ResizeObserver(onWindowResize);
        resizeObserver.observe(wrapEl);
      } catch (_) {}
    }

    function createFreshCanvas() {
      canvasHost.innerHTML = '';
      var cv = document.createElement('canvas');
      cv.style.cssText = 'display:block;width:100%;height:100%;background:transparent;';
      canvasHost.appendChild(cv);
      return cv;
    }

    // ------------------------------------------------------------------------
    // Primary Backend: Native WebGPU (WGSL Science Museum + Wet PBR + 420 Photons)
    // ------------------------------------------------------------------------
    async function bootWebGPU(meshes) {
      if (!navigator.gpu) return false;
      var adapter = null;
      try { adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); } catch (_) {}
      if (!adapter) { try { adapter = await navigator.gpu.requestAdapter(); } catch (_) {} }
      if (!adapter || state.destroyed) return false;

      var device = null;
      try { device = await adapter.requestDevice(); } catch (_) { return false; }
      if (!device || state.destroyed) return false;

      var format = navigator.gpu.getPreferredCanvasFormat();
      var cv = createFreshCanvas();
      var context = cv.getContext('webgpu');
      if (!context) return false;
      context.configure({ device: device, format: format, alphaMode: 'premultiplied' });

      device.pushErrorScope('validation');
      var envMod = device.createShaderModule({ code: WGSL_MUSEUM_ENV });
      var anatomyMod = device.createShaderModule({ code: WGSL_ANATOMY });
      var particleMod = device.createShaderModule({ code: WGSL_PARTICLES });

      if (typeof envMod.getCompilationInfo === 'function') {
        var envInfo = await envMod.getCompilationInfo();
        if (envInfo && envInfo.messages && envInfo.messages.some(function (m) { return m.type === 'error'; })) {
          await device.popErrorScope();
          return false;
        }
      }
      if (typeof anatomyMod.getCompilationInfo === 'function') {
        var anaInfo = await anatomyMod.getCompilationInfo();
        if (anaInfo && anaInfo.messages && anaInfo.messages.some(function (m) { return m.type === 'error'; })) {
          await device.popErrorScope();
          return false;
        }
      }
      if (typeof particleMod.getCompilationInfo === 'function') {
        var partInfo = await particleMod.getCompilationInfo();
        if (partInfo && partInfo.messages && partInfo.messages.some(function (m) { return m.type === 'error'; })) {
          await device.popErrorScope();
          return false;
        }
      }

      var sceneBgl = device.createBindGroupLayout({
        entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } }]
      });
      var objBgl = device.createBindGroupLayout({
        entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } }]
      });
      var pipeLayout = device.createPipelineLayout({ bindGroupLayouts: [sceneBgl, objBgl] });
      var envParticleLayout = device.createPipelineLayout({ bindGroupLayouts: [sceneBgl] });

      var vertexLayout = [{
        arrayStride: 32,
        attributes: [
          { shaderLocation: 0, offset: 0, format: 'float32x3' },
          { shaderLocation: 1, offset: 12, format: 'float32x3' },
          { shaderLocation: 2, offset: 24, format: 'float32x2' }
        ]
      }];

      var premulBlend = {
        color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
        alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' }
      };

      var envPipeline = await device.createRenderPipelineAsync({
        layout: envParticleLayout,
        vertex: { module: envMod, entryPoint: 'vs_env', buffers: [] },
        fragment: { module: envMod, entryPoint: 'fs_env', targets: [{ format: format }] },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'always' }
      });

      var opaquePipeline = await device.createRenderPipelineAsync({
        layout: pipeLayout,
        vertex: { module: anatomyMod, entryPoint: 'vs_main', buffers: vertexLayout },
        fragment: { module: anatomyMod, entryPoint: 'fs_main', targets: [{ format: format }] },
        primitive: { topology: 'triangle-list', cullMode: 'back' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' }
      });

      var transPipeline = await device.createRenderPipelineAsync({
        layout: pipeLayout,
        vertex: { module: anatomyMod, entryPoint: 'vs_main', buffers: vertexLayout },
        fragment: { module: anatomyMod, entryPoint: 'fs_main', targets: [{ format: format, blend: premulBlend }] },
        primitive: { topology: 'triangle-list', cullMode: 'back' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less' }
      });

      var particlePipeline = await device.createRenderPipelineAsync({
        layout: envParticleLayout,
        vertex: {
          module: particleMod,
          entryPoint: 'vs_p',
          buffers: [
            { arrayStride: 8, stepMode: 'vertex', attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x2' }] },
            {
              arrayStride: 32,
              stepMode: 'instance',
              attributes: [
                { shaderLocation: 1, offset: 0, format: 'float32x4' },
                { shaderLocation: 2, offset: 16, format: 'float32x4' }
              ]
            }
          ]
        },
        fragment: { module: particleMod, entryPoint: 'fs_p', targets: [{ format: format, blend: premulBlend }] },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less-equal' }
      });

      var valErr = await device.popErrorScope();
      if (valErr || state.destroyed) return false;

      var sceneUniformBuf = device.createBuffer({ size: 160, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      var sceneBindGroup = device.createBindGroup({ layout: sceneBgl, entries: [{ binding: 0, resource: { buffer: sceneUniformBuf } }] });

      var quadBuf = device.createBuffer({ size: QUAD_CORNERS.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
      device.queue.writeBuffer(quadBuf, 0, QUAD_CORNERS);

      var photonInstBuf = device.createBuffer({ size: photonInstanceData.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });

      var gpuMeshes = {};
      Object.keys(meshes).forEach(function (key) {
        var m = meshes[key];
        var vBuf = device.createBuffer({ size: m.vertices.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
        device.queue.writeBuffer(vBuf, 0, m.vertices);
        var iBuf = device.createBuffer({ size: m.indices.byteLength, usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST });
        device.queue.writeBuffer(iBuf, 0, m.indices);
        var uBuf = device.createBuffer({ size: 160, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
        var bg = device.createBindGroup({ layout: objBgl, entries: [{ binding: 0, resource: { buffer: uBuf } }] });
        gpuMeshes[key] = { vBuf: vBuf, iBuf: iBuf, indexCount: m.indexCount, uBuf: uBuf, bg: bg, uArr: new Float32Array(40) };
      });

      var depthTex = null;
      var depthW = 0;
      var depthH = 0;
      function ensureDepthTex(w, h) {
        var tw = Math.max(1, w);
        var th = Math.max(1, h);
        if (depthTex && depthW === tw && depthH === th) return;
        if (depthTex) { try { depthTex.destroy(); } catch (_) {} }
        depthW = tw;
        depthH = th;
        depthTex = device.createTexture({
          size: [depthW, depthH, 1],
          format: 'depth24plus',
          usage: GPUTextureUsage.RENDER_ATTACHMENT
        });
      }
      function syncSize() {
        var dim = refreshAspectFromDom(false);
        var dpr = Math.min(global.devicePixelRatio || 1, 2);
        var nw = Math.max(120, Math.round(dim.w * dpr));
        var nh = Math.max(240, Math.round(dim.h * dpr));
        if (cv.width !== nw || cv.height !== nh) {
          cv.width = nw;
          cv.height = nh;
        }
        ensureDepthTex(cv.width, cv.height);
      }
      syncSize();

      backendDestroy = function () {
        try { if (depthTex) depthTex.destroy(); } catch (_) {}
        try { sceneUniformBuf.destroy(); } catch (_) {}
        try { quadBuf.destroy(); } catch (_) {}
        try { photonInstBuf.destroy(); } catch (_) {}
        Object.keys(gpuMeshes).forEach(function (k) {
          try { gpuMeshes[k].vBuf.destroy(); } catch (_) {}
          try { gpuMeshes[k].iBuf.destroy(); } catch (_) {}
          try { gpuMeshes[k].uBuf.destroy(); } catch (_) {}
        });
        try { context.unconfigure(); } catch (_) {}
      };

      var sceneArr = new Float32Array(40);
      var lastTs = performance.now();

      function writeObjUniform(gm, item) {
        gm.uArr.set(item.model, 0);
        gm.uArr.set(item.baseColor, 16);
        gm.uArr.set(item.rimColor, 20);
        gm.uArr.set(item.params, 24);
        gm.uArr.set(item.animMeta, 28);
        gm.uArr.set(item.fxMeta, 32);
        device.queue.writeBuffer(gm.uBuf, 0, gm.uArr);
      }

      function frame(now) {
        if (state.destroyed) return;
        rafId = requestAnimationFrame(frame);
        if (typeof document !== 'undefined' && document.hidden) return;
        syncSize();

        var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) * 0.001));
        lastTs = now;
        var t = now * 0.001;

        stepSimulation(dt, t);
        var cam = getCameraBasis();
        var asp = cv.width / Math.max(1, cv.height);
        var proj = mat4Perspective(FOV_RAD, asp, 0.1, 24.0, true);
        var view = mat4LookAt(cam.eye, cam.target, [0, 1, 0]);
        var vp = mat4Multiply(proj, view);

        sceneArr.set(vp, 0);
        sceneArr[16] = cam.eye[0]; sceneArr[17] = cam.eye[1]; sceneArr[18] = cam.eye[2]; sceneArr[19] = t;
        sceneArr[20] = 0.55; sceneArr[21] = 0.88; sceneArr[22] = 0.65; sceneArr[23] = state.isDark ? 1.0 : 0.0;
        sceneArr[24] = state.scanY; sceneArr[25] = state.scanBlend; sceneArr[26] = state.domeMood === 'peach' ? 1.0 : 0.0; sceneArr[27] = asp;
        sceneArr[28] = cam.right[0]; sceneArr[29] = cam.right[1]; sceneArr[30] = cam.right[2]; sceneArr[31] = TAN_HALF_Y;
        sceneArr[32] = cam.up[0]; sceneArr[33] = cam.up[1]; sceneArr[34] = cam.up[2]; sceneArr[35] = 0.0;
        sceneArr[36] = cam.fwd[0]; sceneArr[37] = cam.fwd[1]; sceneArr[38] = cam.fwd[2]; sceneArr[39] = 0.0;
        device.queue.writeBuffer(sceneUniformBuf, 0, sceneArr);

        if (state.photonsEnabled) {
          device.queue.writeBuffer(photonInstBuf, 0, photonInstanceData);
        }

        var list = buildRenderItems(t, cam);
        list.opaque.forEach(function (it) { writeObjUniform(gpuMeshes[it.key], it); });
        list.transparent.forEach(function (it) { writeObjUniform(gpuMeshes[it.key], it); });

        try {
          var currentTex = context.getCurrentTexture();
          ensureDepthTex(currentTex.width, currentTex.height);
          var encoder = device.createCommandEncoder();
          var pass = encoder.beginRenderPass({
            colorAttachments: [{
              view: currentTex.createView(),
              loadOp: 'clear',
              storeOp: 'store',
              clearValue: { r: 0.0, g: 0.0, b: 0.0, a: 0.0 }
            }],
            depthStencilAttachment: {
              view: depthTex.createView(),
              depthClearValue: 1.0,
              depthLoadOp: 'clear',
              depthStoreOp: 'store'
            }
          });

          pass.setBindGroup(0, sceneBindGroup);

          // Pass 0: Full-GPU 3D World-Class Science Museum Rotunda Environment
          if (state.showMuseumEnv) {
            pass.setPipeline(envPipeline);
            pass.draw(3, 1, 0, 0);
          }

          // Pass 1: Opaque Museum Plinth & Multi-Part Organs
          pass.setPipeline(opaquePipeline);
          list.opaque.forEach(function (it) {
            var gm = gpuMeshes[it.key];
            pass.setBindGroup(1, gm.bg);
            pass.setVertexBuffer(0, gm.vBuf);
            pass.setIndexBuffer(gm.iBuf, 'uint32');
            pass.drawIndexed(gm.indexCount);
          });

          // Pass 2: Translucent Holographic Glass, Vascular Tree, Pedestal Ring & MRI Scan Ring
          pass.setPipeline(transPipeline);
          list.transparent.forEach(function (it) {
            var gm = gpuMeshes[it.key];
            pass.setBindGroup(1, gm.bg);
            pass.setVertexBuffer(0, gm.vBuf);
            pass.setIndexBuffer(gm.iBuf, 'uint32');
            pass.drawIndexed(gm.indexCount);
          });

          // Pass 3: 420 Instanced Bokeh Bio-Photons
          if (state.photonsEnabled) {
            pass.setPipeline(particlePipeline);
            pass.setVertexBuffer(0, quadBuf);
            pass.setVertexBuffer(1, photonInstBuf);
            pass.draw(6, PHOTON_COUNT, 0, 0);
          }

          pass.end();
          device.queue.submit([encoder.finish()]);
        } catch (_) {}
      }

      if (onEngineReady) {
        onEngineReady({ backend: 'webgpu', organs: cloneOrgansData(), controller: controller });
      }
      rafId = requestAnimationFrame(frame);
      return true;
    }

    function bootWebGL2Fallback(meshes) {
      var cv = createFreshCanvas();
      var gl = cv.getContext('webgl2', {
        antialias: true,
        alpha: true,
        depth: true,
        premultipliedAlpha: true,
        powerPreference: 'high-performance'
      });
      if (!gl || state.destroyed) return false;

      function compileShader(type, src) {
        var sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          var err = gl.getShaderInfoLog(sh);
          gl.deleteShader(sh);
          throw new Error(err || 'GLSL compile failed');
        }
        return sh;
      }

      function linkProgram(vsSrc, fsSrc) {
        var vs = compileShader(gl.VERTEX_SHADER, vsSrc);
        var fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
        var p = gl.createProgram();
        gl.attachShader(p, vs);
        gl.attachShader(p, fs);
        gl.linkProgram(p);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
          var err = gl.getProgramInfoLog(p);
          gl.deleteProgram(p);
          throw new Error(err || 'GLSL link failed');
        }
        return p;
      }

      var envProg = linkProgram(GLSL_ENV_VS, GLSL_ENV_FS);
      var prog = linkProgram(GLSL_VS, GLSL_FS);
      var pProg = linkProgram(GLSL_P_VS, GLSL_P_FS);

      var envLocs = {
        uCamPosTime: gl.getUniformLocation(envProg, 'uCamPosTime'),
        uLightDirMode: gl.getUniformLocation(envProg, 'uLightDirMode'),
        uScanParams: gl.getUniformLocation(envProg, 'uScanParams'),
        uCamRight: gl.getUniformLocation(envProg, 'uCamRight'),
        uCamUp: gl.getUniformLocation(envProg, 'uCamUp'),
        uCamFwd: gl.getUniformLocation(envProg, 'uCamFwd')
      };
      var envVao = gl.createVertexArray();

      var locs = {
        uViewProj: gl.getUniformLocation(prog, 'uViewProj'),
        uModel: gl.getUniformLocation(prog, 'uModel'),
        uCamPosTime: gl.getUniformLocation(prog, 'uCamPosTime'),
        uLightDirMode: gl.getUniformLocation(prog, 'uLightDirMode'),
        uScanParams: gl.getUniformLocation(prog, 'uScanParams'),
        uBaseColor: gl.getUniformLocation(prog, 'uBaseColor'),
        uRimColor: gl.getUniformLocation(prog, 'uRimColor'),
        uParams: gl.getUniformLocation(prog, 'uParams'),
        uAnimMeta: gl.getUniformLocation(prog, 'uAnimMeta'),
        uFxMeta: gl.getUniformLocation(prog, 'uFxMeta')
      };

      var pLocs = {
        uViewProj: gl.getUniformLocation(pProg, 'uViewProj'),
        uCamRight: gl.getUniformLocation(pProg, 'uCamRight'),
        uCamUp: gl.getUniformLocation(pProg, 'uCamUp')
      };

      var glMeshes = {};
      Object.keys(meshes).forEach(function (key) {
        var m = meshes[key];
        var vao = gl.createVertexArray();
        gl.bindVertexArray(vao);

        var vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, m.vertices, gl.STATIC_DRAW);

        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);

        var ibo = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.indices, gl.STATIC_DRAW);

        gl.bindVertexArray(null);
        glMeshes[key] = { vao: vao, vbo: vbo, ibo: ibo, indexCount: m.indexCount };
      });

      var pVao = gl.createVertexArray();
      gl.bindVertexArray(pVao);

      var quadVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
      gl.bufferData(gl.ARRAY_BUFFER, QUAD_CORNERS, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
      gl.vertexAttribDivisor(0, 0);

      var instVbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, instVbo);
      gl.bufferData(gl.ARRAY_BUFFER, photonInstanceData.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0);
      gl.vertexAttribDivisor(1, 1);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
      gl.vertexAttribDivisor(2, 1);
      gl.bindVertexArray(null);

      function syncSize() {
        var dim = refreshAspectFromDom(false);
        var dpr = Math.min(global.devicePixelRatio || 1, 2);
        var nw = Math.max(120, Math.round(dim.w * dpr));
        var nh = Math.max(240, Math.round(dim.h * dpr));
        if (cv.width !== nw || cv.height !== nh) {
          cv.width = nw;
          cv.height = nh;
          gl.viewport(0, 0, nw, nh);
        }
      }
      syncSize();

      backendDestroy = function () {
        Object.keys(glMeshes).forEach(function (k) {
          try { gl.deleteBuffer(glMeshes[k].vbo); } catch (_) {}
          try { gl.deleteBuffer(glMeshes[k].ibo); } catch (_) {}
          try { gl.deleteVertexArray(glMeshes[k].vao); } catch (_) {}
        });
        try { gl.deleteVertexArray(envVao); } catch (_) {}
        try { gl.deleteBuffer(quadVbo); } catch (_) {}
        try { gl.deleteBuffer(instVbo); } catch (_) {}
        try { gl.deleteVertexArray(pVao); } catch (_) {}
        try { gl.deleteProgram(envProg); } catch (_) {}
        try { gl.deleteProgram(prog); } catch (_) {}
        try { gl.deleteProgram(pProg); } catch (_) {}
      };

      var lastTs = performance.now();
      function frame(now) {
        if (state.destroyed) return;
        rafId = requestAnimationFrame(frame);
        if (typeof document !== 'undefined' && document.hidden) return;
        syncSize();

        var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) * 0.001));
        lastTs = now;
        var t = now * 0.001;

        stepSimulation(dt, t);
        var cam = getCameraBasis();
        var asp = cv.width / Math.max(1, cv.height);
        var proj = mat4Perspective(FOV_RAD, asp, 0.1, 24.0, false);
        var view = mat4LookAt(cam.eye, cam.target, [0, 1, 0]);
        var vp = mat4Multiply(proj, view);

        gl.clearColor(0.0, 0.0, 0.0, 0.0);
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(true);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        // Pass 0: Full-GPU 3D World-Class Science Museum Rotunda Environment
        if (state.showMuseumEnv) {
          gl.useProgram(envProg);
          gl.disable(gl.BLEND);
          gl.disable(gl.CULL_FACE);
          gl.depthMask(false);
          gl.depthFunc(gl.ALWAYS);
          gl.uniform4f(envLocs.uCamPosTime, cam.eye[0], cam.eye[1], cam.eye[2], t);
          gl.uniform4f(envLocs.uLightDirMode, 0.55, 0.88, 0.65, state.isDark ? 1.0 : 0.0);
          gl.uniform4f(envLocs.uScanParams, state.scanY, state.scanBlend, state.domeMood === 'peach' ? 1.0 : 0.0, asp);
          gl.uniform4f(envLocs.uCamRight, cam.right[0], cam.right[1], cam.right[2], TAN_HALF_Y);
          gl.uniform4f(envLocs.uCamUp, cam.up[0], cam.up[1], cam.up[2], 0.0);
          gl.uniform4f(envLocs.uCamFwd, cam.fwd[0], cam.fwd[1], cam.fwd[2], 0.0);
          gl.bindVertexArray(envVao);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }

        // Pass 1: Opaque Museum Plinth & Multi-Part Organs
        gl.depthFunc(gl.LESS);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.frontFace(gl.CCW);
        gl.depthMask(true);

        gl.useProgram(prog);
        gl.uniformMatrix4fv(locs.uViewProj, false, vp);
        gl.uniform4f(locs.uCamPosTime, cam.eye[0], cam.eye[1], cam.eye[2], t);
        gl.uniform4f(locs.uLightDirMode, 0.55, 0.88, 0.65, state.isDark ? 1.0 : 0.0);
        gl.uniform4f(locs.uScanParams, state.scanY, state.scanBlend, 0.0, 0.0);

        var list = buildRenderItems(t, cam);

        gl.disable(gl.BLEND);
        gl.depthMask(true);
        list.opaque.forEach(function (it) {
          var gm = glMeshes[it.key];
          gl.uniformMatrix4fv(locs.uModel, false, it.model);
          gl.uniform4fv(locs.uBaseColor, it.baseColor);
          gl.uniform4fv(locs.uRimColor, it.rimColor);
          gl.uniform4fv(locs.uParams, it.params);
          gl.uniform4fv(locs.uAnimMeta, it.animMeta);
          gl.uniform4fv(locs.uFxMeta, it.fxMeta);
          gl.bindVertexArray(gm.vao);
          gl.drawElements(gl.TRIANGLES, gm.indexCount, gl.UNSIGNED_INT, 0);
        });

        // Pass 2: Translucent Premultiplied Holographic Glass, Vascular Tree, Pedestal & MRI Scan Ring
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        list.transparent.forEach(function (it) {
          var gm = glMeshes[it.key];
          gl.uniformMatrix4fv(locs.uModel, false, it.model);
          gl.uniform4fv(locs.uBaseColor, it.baseColor);
          gl.uniform4fv(locs.uRimColor, it.rimColor);
          gl.uniform4fv(locs.uParams, it.params);
          gl.uniform4fv(locs.uAnimMeta, it.animMeta);
          gl.uniform4fv(locs.uFxMeta, it.fxMeta);
          gl.bindVertexArray(gm.vao);
          gl.drawElements(gl.TRIANGLES, gm.indexCount, gl.UNSIGNED_INT, 0);
        });

        // Pass 3: 420 Instanced Bokeh Bio-Photons
        if (state.photonsEnabled) {
          gl.useProgram(pProg);
          gl.disable(gl.CULL_FACE);
          gl.depthFunc(gl.LEQUAL);
          gl.depthMask(false);
          gl.uniformMatrix4fv(pLocs.uViewProj, false, vp);
          gl.uniform3f(pLocs.uCamRight, cam.right[0], cam.right[1], cam.right[2]);
          gl.uniform3f(pLocs.uCamUp, cam.up[0], cam.up[1], cam.up[2]);
          gl.bindBuffer(gl.ARRAY_BUFFER, instVbo);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, photonInstanceData);
          gl.bindVertexArray(pVao);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, PHOTON_COUNT);
          gl.enable(gl.CULL_FACE);
        }

        gl.depthMask(true);
        gl.bindVertexArray(null);
      }

      if (onEngineReady) {
        onEngineReady({ backend: 'webgl2', organs: cloneOrgansData(), controller: controller });
      }
      rafId = requestAnimationFrame(frame);
      return true;
    }

    // ------------------------------------------------------------------------
    // Public Controller Methods
    // ------------------------------------------------------------------------
    var controller = {
      selectOrgan: function (id, alignCamera) {
        var found = resolveOrgan(id);
        state.selectedOrganId = found ? found.id : null;
        computeCameraGoal(Boolean(alignCamera));
        syncOrganOverlayUi();
        return found ? Object.assign({}, found) : null;
      },

      setLanguage: function (lang) {
        var next = String(lang || '').toLowerCase() === 'en' ? 'en' : 'th';
        if (state.lang !== next) {
          state.lang = next;
          syncOrganOverlayUi();
          if (onLanguageChange) onLanguageChange(next);
        } else {
          syncOrganOverlayUi();
        }
        return state.lang;
      },

      getLanguage: function () {
        return state.lang;
      },

      setSoloMode: function (bool) {
        state.isSoloMode = Boolean(bool);
        if (state.isSoloMode && !state.selectedOrganId) {
          state.selectedOrganId = 'heart';
        }
        computeCameraGoal(false);
      },

      setExplode: function (ratio) {
        state.targetExplode = clamp(Number(ratio) || 0.0, 0.0, 1.0);
        syncExplodeBtnUi();
        computeCameraGoal(false);
      },

      toggleExplode: function () {
        var next = state.targetExplode > 0.1 ? 0.0 : 1.0;
        controller.setExplode(next);
        return next;
      },

      getExplode: function () {
        return state.targetExplode;
      },

      setZoom: function (factor) {
        state.zoomFactor = clamp(Number(factor) || 1.0, 0.42, 1.45);
        computeCameraGoal(false);
      },

      zoomBy: function (deltaFactor) {
        controller.setZoom(state.zoomFactor * (Number(deltaFactor) || 1.0));
      },

      setScanRing: function (bool) {
        state.scanEnabled = Boolean(bool);
      },

      setPhotons: function (bool) {
        state.photonsEnabled = Boolean(bool);
      },

      setDomeMood: function (mood) {
        state.domeMood = mood === 'peach' ? 'peach' : 'gallery';
      },

      setMuseumEnv: function (bool) {
        state.showMuseumEnv = Boolean(bool);
        wrapEl.classList.toggle('rja3d-no-env', !state.showMuseumEnv);
      },

      rotateToBack: function () {
        state.targetYaw = Math.PI;
        state.targetPitch = 0.04;
      },

      resetCamera: function () {
        state.targetYaw = 0.0;
        state.targetPitch = 0.05;
        state.zoomFactor = 1.0;
        computeCameraGoal(false);
      },

      setTheme: function (isDark) {
        state.isDark = Boolean(isDark);
        wrapEl.classList.toggle('rja3d-dark', state.isDark);
      },

      getOrgansData: function () {
        return cloneOrgansData();
      },

      evalTelemetryWave: evalTelemetryWave,

      destroy: function () {
        if (state.destroyed) return;
        state.destroyed = true;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (resizeObserver) {
          try { resizeObserver.disconnect(); } catch (_) {}
          resizeObserver = null;
        }
        global.removeEventListener('resize', onWindowResize);
        canvasHost.removeEventListener('pointerdown', onPointerDown);
        canvasHost.removeEventListener('pointermove', onPointerMove);
        canvasHost.removeEventListener('pointerup', onPointerEnd);
        canvasHost.removeEventListener('pointercancel', onPointerEnd);
        canvasHost.removeEventListener('wheel', onWheelZoom);
        resetBtn.removeEventListener('click', onResetClick);
        explodeBtn.removeEventListener('click', onExplodeClick);
        langBar.removeEventListener('pointerdown', onLangBarDown);
        langThBtn.removeEventListener('click', onLangThClick);
        langEnBtn.removeEventListener('click', onLangEnClick);
        organBtnHandlers.forEach(function (h) {
          h.el.removeEventListener('pointerdown', h.onDown);
          h.el.removeEventListener('click', h.onClick);
        });
        organBtnHandlers.length = 0;
        activeTouches.clear();

        if (backendDestroy) {
          try { backendDestroy(); } catch (_) {}
          backendDestroy = null;
        }
        if (wrapEl.parentNode === hostEl) {
          hostEl.removeChild(wrapEl);
        }
      }
    };

    // Boot Dual-Backend Async
    (async function boot() {
      var meshes = getObservatoryMeshes();
      var started = false;
      try { started = await bootWebGPU(meshes); } catch (_) { started = false; }
      if (!started && !state.destroyed) {
        try { started = bootWebGL2Fallback(meshes); } catch (_) { started = false; }
      }
      if (!started && !state.destroyed) {
        hudBottom.style.display = 'none';
        resetBtn.style.display = 'none';
        explodeBtn.style.display = 'none';
        langBar.style.display = 'none';
        leftColEl.style.display = 'none';
        rightColEl.style.display = 'none';
        var fb = document.createElement('div');
        fb.className = 'rja3d-unsupported';
        fb.innerHTML = '<strong>🌸 organ cloud 2.0</strong><span>อุปกรณ์นี้ไม่รองรับ WebGPU / WebGL2</span>';
        wrapEl.appendChild(fb);
        if (onEngineReady) {
          onEngineReady({ backend: 'unsupported', organs: cloneOrgansData(), controller: controller });
        }
      }
    })();

    return controller;
  }

  global.RJCLOUD_ANATOMY_3D = {
    version: '5.0.1-phase1-glass-bilingual-overlay',
    mount: mount,
    getOrgansData: cloneOrgansData,
    evalTelemetryWave: evalTelemetryWave
  };
})(typeof window !== 'undefined' ? window : globalThis);
