/**
 * organ cloud 2.0 — Vita-Lumina 3D Anatomy & World-Class Science Museum Engine
 * Center of Excellence in Organ Transplantation, Rajavithi Hospital
 * Dual-Backend GPU Renderer: Native WebGPU (WGSL) + Automatic WebGL2 (GLSL ES 3.00)
 *
 * Public API:
 *   window.RJCLOUD_ANATOMY_3D.mount({
 *     hostEl, onSelectOrgan, onEngineReady, isDark, initialOrganId,
 *     scanEnabled, photonsEnabled, domeMood, showMuseumEnv
 *   })
 */
(function (global) {
  'use strict';

  var STYLE_ID = 'rjcloud-anatomy-3d-style-v4';
  var PHOTON_COUNT = 420;
  var FOV_RAD = 39 * Math.PI / 180;
  var TAN_HALF_Y = Math.tan(FOV_RAD * 0.5);

  var EIGHT_ORGANS = [
    {
      id: 'heart',
      aliases: ['heart', '1'],
      animType: 1,
      icon: '❤️',
      nameTH: 'หัวใจ (Heart)',
      shortTH: 'หัวใจ',
      lives: '1 ชีวิตใหม่',
      cit: '4 – 6 ชม.',
      baseColor: [0.86, 0.14, 0.30],
      rimColor: [1.0, 0.56, 0.68],
      focusPos: [0.055, 0.36, 0.085],
      focusRadius: 0.25,
      camDist: 2.20,
      idealYaw: -0.22,
      anatomyTags: ['4 ห้องหัวใจ', 'เอออร์ตา 3 แขนง', 'หลอดเลือดโคโรนารี'],
      animLabelTH: '💓 สูบฉีดโลหิต Lub-Dub 72 BPM + คลื่นความดันเอออร์ตาและโคโรนารี',
      descTH: 'ช่วยชีวิตผู้ป่วยภาวะหัวใจล้มเหลวระยะสุดท้ายที่ไม่ตอบสนองต่อยา โรงพยาบาลราชวิถีคือผู้บุกเบิกการผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันแห่งแรกของไทยในปี ค.ศ. 1989',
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
      lives: 'สูงสุด 2 ชีวิต',
      cit: '4 – 6 ชม.',
      baseColor: [0.90, 0.44, 0.64],
      rimColor: [1.0, 0.80, 0.90],
      focusPos: [0.0, 0.45, 0.0],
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
      lives: '1 – 2 ชีวิต',
      cit: '8 – 12 ชม.',
      baseColor: [0.66, 0.21, 0.11],
      rimColor: [0.98, 0.58, 0.32],
      focusPos: [-0.14, 0.04, 0.07],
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
      lives: '2 ชีวิตใหม่',
      cit: '24 – 36 ชม.',
      baseColor: [0.56, 0.20, 0.78],
      rimColor: [0.84, 0.58, 1.0],
      focusPos: [0.0, -0.26, -0.10],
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
      lives: '1 ชีวิตใหม่',
      cit: '12 – 18 ชม.',
      baseColor: [0.90, 0.62, 0.12],
      rimColor: [1.0, 0.90, 0.46],
      focusPos: [0.04, -0.13, 0.01],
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
      lives: '1 ชีวิตใหม่',
      cit: '6 – 8 ชม.',
      baseColor: [0.90, 0.46, 0.22],
      rimColor: [1.0, 0.76, 0.52],
      focusPos: [0.0, -0.52, 0.06],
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
      lives: 'คืนแสงสว่าง 2 ราย',
      cit: '7 – 14 วัน',
      baseColor: [0.10, 0.62, 0.94],
      rimColor: [0.68, 0.95, 1.0],
      focusPos: [0.0, 1.44, 0.16],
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
      lives: 'ช่วยได้อีกหลายสิบราย',
      cit: 'ธนาคารเนื้อเยื่อ',
      baseColor: [0.14, 0.70, 0.65],
      rimColor: [0.58, 0.98, 0.90],
      focusPos: [0.0, 0.20, 0.0],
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
        lives: o.lives,
        cit: o.cit,
        anatomyTags: o.anatomyTags.slice(),
        animLabelTH: o.animLabelTH,
        descTH: o.descTH,
        baseColor: o.baseColor.slice(),
        rimColor: o.rimColor.slice(),
        focusPos: o.focusPos.slice(),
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
      var cyc = ((t * 1.20) % 1.0 + 1.0) % 1.0;
      var p = 0.16 * Math.exp(-Math.pow((cyc - 0.12) / 0.032, 2));
      var q = -0.18 * Math.exp(-Math.pow((cyc - 0.20) / 0.012, 2));
      var r = 0.96 * Math.exp(-Math.pow((cyc - 0.225) / 0.013, 2));
      var s = -0.28 * Math.exp(-Math.pow((cyc - 0.25) / 0.014, 2));
      var tw = 0.28 * Math.exp(-Math.pow((cyc - 0.42) / 0.055, 2));
      return p + q + r + s + tw - 0.12;
    }
    if (id === 'lungs') {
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
      '.rja3d-unsupported{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:16px;font-size:12px;color:#247870;}',
      '.rja3d-wrap.rja3d-dark .rja3d-unsupported{color:#5eead4;}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function v3Sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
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
      m[10] = far / (near - far);
      m[14] = (far * near) / (near - far);
    } else {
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
      b.addTube([[-0.035, 0.46, 0.052], [-0.046, 0.64, 0.040]], 0.020, 12, { subTag: 1
