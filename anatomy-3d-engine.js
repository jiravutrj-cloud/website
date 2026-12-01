/**
 * organ cloud 2.0 — Procedural 3D Anatomy Engine (WebGPU WGSL + WebGL2 GLSL)
 * Center of Excellence in Organ Transplantation, Rajavithi Hospital
 * Based 100% on the validated 8-Organ 360° Mesh & Physiological Shaders (webgpu_3_8_360.html)
 * Upgraded as Zero-Build Independent Module | Transparent Premultiplied Background | Mobile NaN-Safe
 *
 * Public API: window.RJCLOUD_ANATOMY_3D.mount({
 *   hostEl, onSelectOrgan, onEngineReady, isDark, initialOrganId
 * })
 * Returns Controller: {
 *   selectOrgan(id, alignCamera),
 *   setSoloMode(bool),
 *   resetCamera(),
 *   setTheme(isDark),
 *   getOrgansData(),
 *   destroy()
 * }
 */
(function (global) {
  'use strict';

  var STYLE_ID = 'rjcloud-anatomy-3d-style-v2';

  // ==========================================================================
  // 1. ALL 8 ORGANS METADATA, 3D ANATOMICAL FOCUS TARGETS & COLORS
  //    (100% faithful to webgpu_3_8_360.html)
  // ==========================================================================
  var EIGHT_ORGANS = [
    {
      id: 'heart',
      aliases: ['heart', '1'],
      animType: 1,
      animLabelTH: '💓 กำลังทำงาน: สูบฉีดโลหิตเป็นจังหวะ Lub-Dub (~72 ครั้ง/นาที)',
      icon: '❤️',
      nameTH: 'หัวใจ (Heart)',
      lives: '1 ชีวิตใหม่',
      cit: '4 – 6 ชม.',
      baseColor: [0.88, 0.14, 0.30],
      rimColor: [1.0, 0.52, 0.64],
      focusPos: [0.06, 0.36, 0.08],
      focusRadius: 0.24,
      camDist: 2.05,
      idealYaw: -0.22,
      descTH: 'ช่วยชีวิตผู้ป่วยภาวะหัวใจล้มเหลวระยะสุดท้ายที่ไม่ตอบสนองต่อยา โรงพยาบาลราชวิถีคือผู้บุกเบิกการผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันแห่งแรกของไทยในปี พ.ศ. 2532'
    },
    {
      id: 'lungs',
      aliases: ['lungs', 'lung', '2'],
      animType: 2,
      animLabelTH: '🌬️ กำลังทำงาน: ขยายตัวหายใจเข้า–ออก พร้อมคลื่นออกซิเจนทั่วปอด',
      icon: '🫁',
      nameTH: 'ปอด 2 ข้าง (Lungs)',
      lives: 'สูงสุด 2 ชีวิต',
      cit: '4 – 6 ชม.',
      baseColor: [0.92, 0.45, 0.65],
      rimColor: [1.0, 0.78, 0.88],
      focusPos: [0.0, 0.44, 0.0],
      focusRadius: 0.42,
      camDist: 2.45,
      idealYaw: 0.0,
      descTH: 'สามารถแยกปลูกถ่ายปอดทีละข้างหรือทั้งสองข้าง ช่วยผู้ป่วยโรคปอดเรื้อรังระยะสุดท้ายและพังผืดในปอดให้กลับมาหายใจได้ด้วยตนเองอีกครั้ง'
    },
    {
      id: 'liver',
      aliases: ['liver', '3'],
      animType: 3,
      animLabelTH: '✨ กำลังทำงาน: ไหลเวียนโลหิตและกระบวนการเมตาบอลิซึมทั่วกลีบตับ',
      icon: '🫀',
      nameTH: 'ตับ (Liver)',
      lives: '1 – 2 ชีวิต',
      cit: '8 – 12 ชม.',
      baseColor: [0.68, 0.22, 0.10],
      rimColor: [0.98, 0.56, 0.32],
      focusPos: [-0.14, 0.04, 0.07],
      focusRadius: 0.28,
      camDist: 2.15,
      idealYaw: 0.30,
      descTH: 'ตับสามารถแบ่งกลีบเพื่อปลูกถ่ายให้ทั้งผู้ใหญ่และเด็ก (Split Liver) ช่วยชีวิตผู้ป่วยตับวายเฉียบพลัน ตับแข็งระยะสุดท้าย และมะเร็งตับระยะเริ่มต้น'
    },
    {
      id: 'kidneys',
      aliases: ['kidneys', 'kidney', '4'],
      animType: 4,
      animLabelTH: '💧 กำลังทำงาน: กรองของเสียและลำเลียงน้ำปัสสาวะลงสู่ท่อไตทั้ง 2 ข้าง',
      icon: '🫘',
      nameTH: 'ไต 2 ข้าง (Kidneys)',
      lives: '2 ชีวิตใหม่',
      cit: '24 – 36 ชม.',
      baseColor: [0.56, 0.20, 0.78],
      rimColor: [0.84, 0.56, 1.0],
      focusPos: [0.0, -0.26, -0.10],
      focusRadius: 0.32,
      camDist: 2.25,
      idealYaw: 0.38,
      descTH: 'อวัยวะที่มีผู้ป่วยรอรับมากที่สุดในประเทศไทย ตั้งอยู่บริเวณด้านหลังช่องท้อง (ลองลากหมุนไปด้านหลังจะเห็นชัดเจนค่ะ) ช่วยให้ผู้ป่วยไตวายระยะสุดท้ายหลุดพ้นจากการฟอกเลือด'
    },
    {
      id: 'pancreas',
      aliases: ['pancreas', '5'],
      animType: 5,
      animLabelTH: '🧬 กำลังทำงาน: หลั่งฮอร์โมนอินซูลินจากกลุ่มเซลล์ไอส์เล็ตตามท่อตับอ่อน',
      icon: '🧬',
      nameTH: 'ตับอ่อน (Pancreas)',
      lives: '1 ชีวิตใหม่',
      cit: '12 – 18 ชม.',
      baseColor: [0.92, 0.64, 0.10],
      rimColor: [1.0, 0.90, 0.44],
      focusPos: [0.04, -0.13, 0.01],
      focusRadius: 0.22,
      camDist: 2.0,
      idealYaw: -0.18,
      descTH: 'ช่วยฟื้นฟูการสร้างอินซูลินในผู้ป่วยเบาหวานชนิดที่ 1 รุนแรงที่มีภาวะแทรกซ้อนทางไต ลดความเสี่ยงน้ำตาลตกเฉียบพลัน'
    },
    {
      id: 'intestine',
      aliases: ['intestine', 'small-intestine', '6'],
      animType: 6,
      animLabelTH: '〰️ กำลังทำงาน: คลื่นบีบตัวลำเลียงและดูดซึมสารอาหาร (Peristalsis)',
      icon: '🩹',
      nameTH: 'ลำไส้เล็ก (Small Intestine)',
      lives: '1 ชีวิตใหม่',
      cit: '6 – 8 ชม.',
      baseColor: [0.92, 0.48, 0.22],
      rimColor: [1.0, 0.76, 0.52],
      focusPos: [0.0, -0.52, 0.06],
      focusRadius: 0.34,
      camDist: 2.30,
      idealYaw: 0.0,
      descTH: 'มอบโอกาสให้ผู้ป่วยภาวะลำไส้ล้มเหลวถาวรที่ไม่สามารถรับสารอาหารทางปากได้ กลับมาดำเนินชีวิตได้อย่างปกติ'
    },
    {
      id: 'corneas',
      aliases: ['corneas', 'cornea', '7'],
      animType: 7,
      animLabelTH: '👁️ กำลังทำงาน: หักเหและรับแสงผ่านกระจกตาใส คืนการมองเห็นทั้ง 2 ดวง',
      icon: '👁️',
      nameTH: 'กระจกตา 2 ดวง (Corneas)',
      lives: 'คืนแสงสว่าง 2 ราย',
      cit: '7 – 14 วัน',
      baseColor: [0.12, 0.64, 0.94],
      rimColor: [0.68, 0.94, 1.0],
      focusPos: [0.0, 1.44, 0.22],
      focusRadius: 0.20,
      camDist: 1.78,
      idealYaw: 0.0,
      descTH: 'ช่วยคืนการมองเห็นให้ผู้พิการทางสายตาจากกระจกตาขุ่นมัวหรือบาดเจ็บ เป็นกุศลอันยิ่งใหญ่ที่มอบโลกใบใหม่ให้ผู้รับทันที'
    },
    {
      id: 'tissues',
      aliases: ['tissues', 'tissue', 'valves', '8'],
      animType: 8,
      animLabelTH: '⚡ กำลังทำงาน: การปิด–เปิดลิ้นหัวใจและคลื่นฟื้นฟูโครงสร้างกระดูก–เนื้อเยื่อ',
      icon: '✨',
      nameTH: 'ลิ้นหัวใจ กระดูก & ผิวหนัง',
      lives: 'ช่วยได้อีกหลายสิบราย',
      cit: 'ธนาคารเนื้อเยื่อ',
      baseColor: [0.14, 0.72, 0.66],
      rimColor: [0.58, 0.98, 0.90],
      focusPos: [0.0, 0.20, 0.0],
      focusRadius: 0.65,
      camDist: 4.15,
      idealYaw: 0.24,
      descTH: 'เนื้อเยื่อจากผู้บริจาค 1 ท่านสามารถช่วยเด็กโรคหัวใจพิการแต่กำเนิด ผู้ป่วยไฟไหม้น้ำร้อนลวก และผู้ป่วยมะเร็งกระดูกให้กลับมายืนหยัดได้อีกครั้ง'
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
        animLabelTH: o.animLabelTH,
        icon: o.icon,
        nameTH: o.nameTH,
        lives: o.lives,
        cit: o.cit,
        descTH: o.descTH,
        baseColor: o.baseColor.slice(),
        rimColor: o.rimColor.slice(),
        focusPos: o.focusPos.slice(),
        focusRadius: o.focusRadius,
        camDist: o.camDist,
        idealYaw: o.idealYaw
      };
    });
  }

  function injectScopedStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.rja3d-wrap{position:relative;width:100%;height:100%;min-height:360px;overflow:visible;background:transparent;user-select:none;-webkit-user-select:none;}',
      '.rja3d-host{position:absolute;inset:0;width:100%;height:100%;background:transparent;cursor:grab;touch-action:pan-y;-webkit-tap-highlight-color:transparent;}',
      '.rja3d-host.rja3d-dragging{cursor:grabbing;}',
      '.rja3d-host canvas{display:block;width:100%;height:100%;background:transparent !important;}',
      '.rja3d-hud-bottom{position:absolute;left:0;right:0;bottom:4px;z-index:10;padding:0 8px;display:flex;align-items:center;justify-content:center;gap:10px;pointer-events:none;}',
      '.rja3d-orbit-hint{display:inline-flex;align-items:center;gap:5px;padding:2px 0;background:transparent;border:none;color:#247870;opacity:0.74;font-family:inherit;font-size:11px;font-weight:700;text-shadow:0 1px 6px rgba(230,235,240,0.92);pointer-events:none;transition:opacity 0.25s ease,color 0.25s ease;}',
      '.rja3d-wrap.rja3d-dark .rja3d-orbit-hint{color:#5eead4;opacity:0.78;text-shadow:0 1px 8px rgba(10,14,22,0.92);}',
      '.rja3d-wrap.rja3d-interacted .rja3d-orbit-hint{opacity:0.56;}',
      '.rja3d-reset-btn{position:absolute;right:6px;bottom:4px;z-index:11;width:30px;height:30px;border-radius:9999px;border:none;background:transparent;color:#247870;opacity:0.76;display:inline-flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;line-height:1;cursor:pointer;pointer-events:auto;text-shadow:0 1px 6px rgba(230,235,240,0.92);transition:opacity 0.2s ease,transform 0.18s ease,color 0.2s ease;}',
      '.rja3d-reset-btn:hover{opacity:1;color:#d9486b;transform:scale(1.08);}',
      '.rja3d-reset-btn:active{transform:scale(0.94);}',
      '.rja3d-wrap.rja3d-dark .rja3d-reset-btn{color:#5eead4;text-shadow:0 1px 8px rgba(10,14,22,0.92);}',
      '.rja3d-wrap.rja3d-dark .rja3d-reset-btn:hover{color:#fda4af;}',
      '.rja3d-unsupported{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:16px;font-size:12px;color:#247870;}',
      '.rja3d-wrap.rja3d-dark .rja3d-unsupported{color:#5eead4;}'
    ].join('\n');
    document.head.appendChild(style);
  }

  // ==========================================================================
  // 2. COMPACT 3D MATRIX & VECTOR MATH (ZERO EXTERNAL DEPENDENCIES)
  // ==========================================================================
  function vec3Sub(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }
  function vec3Cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }
  function vec3Dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }
  function vec3Norm(v) {
    var l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }

  function mat4Identity() {
    var m = new Float32Array(16);
    m[0] = m[5] = m[10] = m[15] = 1;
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
    var z = vec3Norm(vec3Sub(eye, target));
    var x = vec3Norm(vec3Cross(up, z));
    var y = vec3Cross(z, x);
    var m = new Float32Array(16);
    m[0] = x[0]; m[1] = y[0]; m[2] = z[0]; m[3] = 0;
    m[4] = x[1]; m[5] = y[1]; m[6] = z[1]; m[7] = 0;
    m[8] = x[2]; m[9] = y[2]; m[10] = z[2]; m[11] = 0;
    m[12] = -vec3Dot(x, eye);
    m[13] = -vec3Dot(y, eye);
    m[14] = -vec3Dot(z, eye);
    m[15] = 1;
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

  // ==========================================================================
  // 3. PROCEDURAL 3D ANATOMICAL MESH BUILDER (EXACT WINDING & SMOOTH NORMALS)
  // ==========================================================================
  function createMeshBuilder() {
    var pos = [];
    var indices = [];

    function addVertex(x, y, z) {
      var idx = pos.length / 3;
      pos.push(x, y, z);
      return idx;
    }

    function addEllipsoid(cx, cy, cz, rx, ry, rz, segU, segV, deformFn) {
      var uN = segU || 24;
      var vN = segV || 18;
      var base = pos.length / 3;
      for (var iv = 0; iv <= vN; iv++) {
        var v = iv / vN;
        var phi = v * Math.PI;
        var sinP = Math.sin(phi);
        var cosP = Math.cos(phi);
        for (var iu = 0; iu <= uN; iu++) {
          var u = iu / uN;
          var theta = u * Math.PI * 2;
          var nx = sinP * Math.cos(theta);
          var ny = cosP;
          var nz = sinP * Math.sin(theta);
          var x = nx * rx;
          var y = ny * ry;
          var z = nz * rz;
          if (deformFn) {
            var res = deformFn(x, y, z, nx, ny, nz, u, v);
            x = res[0]; y = res[1]; z = res[2];
          }
          addVertex(cx + x, cy + y, cz + z);
        }
      }
      var stride = uN + 1;
      for (var r = 0; r < vN; r++) {
        for (var c = 0; c < uN; c++) {
          var a = base + r * stride + c;
          var b = a + 1;
          var cIdx = a + stride;
          var d = cIdx + 1;
          indices.push(a, cIdx, b, b, cIdx, d);
        }
      }
    }

    function addLoft(rings, segU) {
      var uN = segU || 32;
      var base = pos.length / 3;
      for (var r = 0; r < rings.length; r++) {
        var ring = rings[r];
        for (var iu = 0; iu <= uN; iu++) {
          var theta = (iu / uN) * Math.PI * 2;
          var ct = Math.cos(theta);
          var st = Math.sin(theta);
          var x = (ring.cx || 0) + ct * ring.rx;
          var z = (ring.cz || 0) + st * ring.rz;
          addVertex(x, ring.y, z);
        }
      }
      var stride = uN + 1;
      for (var rr = 0; rr < rings.length - 1; rr++) {
        for (var cc = 0; cc < uN; cc++) {
          var a = base + rr * stride + cc;
          var b = a + 1;
          var cIdx = a + stride;
          var d = cIdx + 1;
          indices.push(a, b, cIdx, b, d, cIdx);
        }
      }
    }

    function addTube(pts, radFn, segSides) {
      var sides = segSides || 14;
      if (pts.length < 2) return;
      var base = pos.length / 3;

      var prevN = [0, 0, 1];
      for (var i = 0; i < pts.length; i++) {
        var t = i / (pts.length - 1);
        var p = pts[i];
        var pPrev = pts[Math.max(0, i - 1)];
        var pNext = pts[Math.min(pts.length - 1, i + 1)];
        var tang = vec3Norm(vec3Sub(pNext, pPrev));

        var ref = prevN;
        if (Math.abs(vec3Dot(tang, ref)) > 0.92) {
          ref = Math.abs(tang[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0];
        }
        var binorm = vec3Norm(vec3Cross(tang, ref));
        var norm = vec3Norm(vec3Cross(binorm, tang));
        prevN = norm;

        var rad = typeof radFn === 'function' ? radFn(t, i) : radFn;
        for (var s = 0; s <= sides; s++) {
          var ang = (s / sides) * Math.PI * 2;
          var ca = Math.cos(ang), sa = Math.sin(ang);
          addVertex(
            p[0] + (norm[0] * ca + binorm[0] * sa) * rad,
            p[1] + (norm[1] * ca + binorm[1] * sa) * rad,
            p[2] + (norm[2] * ca + binorm[2] * sa) * rad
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
          indices.push(a, cIdx, b, b, cIdx, d);
        }
      }

      // Rounded End Caps (eliminates hard flat tube ends)
      var rStart = typeof radFn === 'function' ? radFn(0, 0) : radFn;
      var rEnd = typeof radFn === 'function' ? radFn(1, pts.length - 1) : radFn;
      addEllipsoid(pts[0][0], pts[0][1], pts[0][2], rStart, rStart, rStart, 10, 8);
      var lp = pts[pts.length - 1];
      addEllipsoid(lp[0], lp[1], lp[2], rEnd, rEnd, rEnd, 10, 8);
    }

    function addTorus(cx, cy, cz, R, r, segU, segV, tiltX, tiltY) {
      var uN = segU || 32, vN = segV || 14;
      var base = pos.length / 3;
      var cxT = Math.cos(tiltX || 0), sxT = Math.sin(tiltX || 0);
      var cyT = Math.cos(tiltY || 0), syT = Math.sin(tiltY || 0);
      for (var iu = 0; iu <= uN; iu++) {
        var u = (iu / uN) * Math.PI * 2;
        var cu = Math.cos(u), su = Math.sin(u);
        for (var iv = 0; iv <= vN; iv++) {
          var v = (iv / vN) * Math.PI * 2;
          var cv = Math.cos(v), sv = Math.sin(v);
          var lx = (R + r * cv) * cu;
          var ly = r * sv;
          var lz = (R + r * cv) * su;
          var y1 = ly * cxT - lz * sxT;
          var z1 = ly * sxT + lz * cxT;
          var x2 = lx * cyT + z1 * syT;
          var z2 = -lx * syT + z1 * cyT;
          addVertex(cx + x2, cy + y1, cz + z2);
        }
      }
      var stride = vN + 1;
      for (var ui = 0; ui < uN; ui++) {
        for (var vi = 0; vi < vN; vi++) {
          var a = base + ui * stride + vi;
          var b = a + 1;
          var cIdx = a + stride;
          var d = cIdx + 1;
          indices.push(a, cIdx, b, b, cIdx, d);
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
      var vertices = new Float32Array(vCount * 6);
      for (var j = 0; j < vCount; j++) {
        var p3 = j * 3, o = j * 6;
        var nnx = norm[p3], nny = norm[p3 + 1], nnz = norm[p3 + 2];
        var l = Math.hypot(nnx, nny, nnz) || 1;
        vertices[o] = pos[p3];
        vertices[o + 1] = pos[p3 + 1];
        vertices[o + 2] = pos[p3 + 2];
        vertices[o + 3] = nnx / l;
        vertices[o + 4] = nny / l;
        vertices[o + 5] = nnz / l;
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
  // 4. BUILD ALL 10 3D ANATOMICAL GEOMETRIES (BODY + 8 ORGANS + 360° RING)
  // ==========================================================================
  function buildAllAnatomyMeshes() {
    var meshes = {};

    // 0. Translucent Human Body Crystal Shell
    (function () {
      var b = createMeshBuilder();
      // Head
      b.addEllipsoid(0, 1.44, 0.0, 0.25, 0.31, 0.27, 28, 22, function (x, y, z, nx, ny) {
        var jaw = ny < -0.2 ? (1.0 - Math.min(0.28, (-ny - 0.2) * 0.36)) : 1.0;
        return [x * jaw, y, z * (ny < -0.25 ? 0.92 : 1.0)];
      });
      // Neck -> Shoulders -> Torso -> Waist -> Hips
      b.addLoft([
        { y: 1.20, rx: 0.125, rz: 0.125, cz: -0.01 },
        { y: 1.05, rx: 0.145, rz: 0.135, cz: -0.01 },
        { y: 0.94, rx: 0.50,  rz: 0.22,  cz: -0.01 },
        { y: 0.78, rx: 0.56,  rz: 0.28,  cz:  0.00 },
        { y: 0.52, rx: 0.51,  rz: 0.31,  cz:  0.01 },
        { y: 0.20, rx: 0.45,  rz: 0.29,  cz:  0.01 },
        { y: -0.14, rx: 0.40, rz: 0.26,  cz:  0.01 },
        { y: -0.48, rx: 0.43, rz: 0.27,  cz:  0.01 },
        { y: -0.80, rx: 0.48, rz: 0.29,  cz:  0.00 },
        { y: -1.04, rx: 0.44, rz: 0.25,  cz:  0.00 },
        { y: -1.14, rx: 0.26, rz: 0.16,  cz:  0.00 }
      ], 36);
      // Arms (Left & Right)
      [-1, 1].forEach(function (side) {
        b.addTube([
          [side * 0.52, 0.85, -0.01],
          [side * 0.65, 0.56,  0.00],
          [side * 0.70, 0.16,  0.02],
          [side * 0.73, -0.26, 0.05]
        ], function (t) { return 0.135 - t * 0.042; }, 16);
      });
      // Upper Thighs
      [-1, 1].forEach(function (side) {
        b.addTube([
          [side * 0.23, -0.96, 0.0],
          [side * 0.24, -1.46, 0.01]
        ], function (t) { return 0.19 - t * 0.032; }, 18);
      });
      meshes.body = b.build();
    })();

    // 1. Corneas (กระจกตา 2 ดวง)
    (function () {
      var b = createMeshBuilder();
      [-1, 1].forEach(function (side) {
        var ex = side * 0.095, ey = 1.44, ez = 0.21;
        b.addEllipsoid(ex, ey, ez, 0.044, 0.044, 0.044, 18, 14);
        b.addEllipsoid(ex, ey, ez + 0.034, 0.028, 0.028, 0.022, 16, 12);
        b.addTorus(ex, ey, ez + 0.038, 0.024, 0.007, 20, 10, Math.PI * 0.5, 0);
      });
      meshes.corneas = b.build();
    })();

    // 2. Lungs (ปอด 2 ข้าง + หลอดลม)
    (function () {
      var b = createMeshBuilder();
      b.addTube([[0, 0.96, 0.0], [0, 0.68, 0.0]], 0.032, 14);
      b.addTube([[0, 0.70, 0.0], [-0.15, 0.56, -0.01]], 0.022, 12);
      b.addTube([[0, 0.70, 0.0], [ 0.15, 0.56, -0.01]], 0.022, 12);
      // Right Lung (viewer left)
      b.addEllipsoid(-0.20, 0.45, -0.01, 0.165, 0.30, 0.165, 26, 20, function (x, y, z, nx, ny) {
        var topTaper = ny > 0 ? (1.0 - ny * 0.48) : 1.0;
        var baseFlat = ny < -0.5 ? (-0.15 + (y + 0.15) * 0.42) : y;
        return [x * topTaper, baseFlat, z * (0.85 + (1 - Math.abs(ny)) * 0.2)];
      });
      // Left Lung (viewer right, carved cardiac notch)
      b.addEllipsoid(0.20, 0.46, -0.01, 0.16, 0.295, 0.16, 26, 20, function (x, y, z, nx, ny) {
        var topTaper = ny > 0 ? (1.0 - ny * 0.48) : 1.0;
        var notch = (nx < -0.15 && ny < 0.05) ? 0.065 * (-nx) * (1 - Math.abs(ny + 0.25)) : 0;
        var baseFlat = ny < -0.5 ? (-0.14 + (y + 0.14) * 0.42) : y;
        return [x * topTaper + notch, baseFlat, z * (0.85 + (1 - Math.abs(ny)) * 0.2)];
      });
      meshes.lungs = b.build();
    })();

    // 3. Heart (หัวใจ + Aortic Arch & Vena Cava)
    (function () {
      var b = createMeshBuilder();
      b.addEllipsoid(0.055, 0.36, 0.085, 0.115, 0.155, 0.115, 28, 22, function (x, y, z, nx, ny) {
        var tiltX = x + (ny < 0 ? (-ny) * 0.055 : 0);
        var apexTaper = ny < 0 ? (1.0 - (-ny) * 0.42) : (1.0 - ny * 0.12);
        return [tiltX * apexTaper, y, z * apexTaper];
      });
      b.addTube([
        [0.03, 0.48, 0.07],
        [0.02, 0.59, 0.06],
        [0.09, 0.62, 0.01],
        [0.10, 0.50, -0.04],
        [0.04, 0.26, -0.05]
      ], 0.026, 14);
      b.addTube([
        [-0.035, 0.46, 0.05],
        [-0.045, 0.62, 0.04]
      ], 0.022, 12);
      meshes.heart = b.build();
    })();

    // 4. Liver (ตับ — Sculpted Right-Upper-Quadrant Wedge)
    (function () {
      var b = createMeshBuilder();
      b.addEllipsoid(-0.14, 0.05, 0.07, 0.23, 0.14, 0.14, 28, 22, function (x, y, z, nx) {
        var tRight = Math.max(0, (nx + 1) * 0.5);
        var yScale = 1.0 - tRight * 0.64;
        var zScale = 1.0 - tRight * 0.42;
        var liftY = tRight * 0.055;
        return [x, y * yScale + liftY, z * zScale];
      });
      meshes.liver = b.build();
    })();

    // 5. Pancreas (ตับอ่อน — Lobulated Epigastric Organ)
    (function () {
      var b = createMeshBuilder();
      b.addTube([
        [-0.09, -0.18, 0.02],
        [-0.02, -0.15, 0.03],
        [ 0.08, -0.12, 0.01],
        [ 0.18, -0.09, -0.02],
        [ 0.25, -0.07, -0.04]
      ], function (t) {
        return (0.054 - t * 0.026) * (0.94 + 0.08 * Math.sin(t * 22));
      }, 16);
      meshes.pancreas = b.build();
    })();

    // 6. Kidneys (ไต 2 ข้าง + ท่อไต — Retroperitoneal Position)
    (function () {
      var b = createMeshBuilder();
      [
        { cx: -0.19, cy: -0.28, sign: -1 },
        { cx:  0.19, cy: -0.22, sign:  1 }
      ].forEach(function (k) {
        b.addEllipsoid(k.cx, k.cy, -0.10, 0.072, 0.118, 0.062, 22, 18, function (x, y, z, nx, ny) {
          var medial = nx * (-k.sign);
          var indent = medial > 0 ? Math.exp(-ny * ny * 3.8) * medial * 0.038 : 0;
          return [x + indent * k.sign, y, z];
        });
        b.addTube([
          [k.cx - k.sign * 0.045, k.cy - 0.01, -0.09],
          [k.cx - k.sign * 0.08,  k.cy - 0.22, -0.06],
          [k.sign * 0.055, -0.78, 0.00]
        ], 0.011, 10);
      });
      meshes.kidneys = b.build();
    })();

    // 7. Small Intestine (ลำไส้เล็ก — Smooth 3D Coiled Loops)
    (function () {
      var b = createMeshBuilder();
      var pts = [];
      var steps = 110;
      for (var i = 0; i <= steps; i++) {
        var u = i / steps;
        var y = -0.32 - u * 0.44;
        var env = Math.sin(u * Math.PI) * 0.35 + 0.65;
        var x = Math.sin(u * Math.PI * 7.0) * 0.21 * env;
        var z = 0.065 + Math.cos(u * Math.PI * 14.0) * 0.042;
        pts.push([x, y, z]);
      }
      b.addTube(pts, 0.036, 12);
      meshes.intestine = b.build();
    })();

    // 8. Tissues — Heart Valve Ring, Clavicles, Humerus, Sternum, 4-Pair Ribcage & Pelvis
    (function () {
      var b = createMeshBuilder();
      [-1, 1].forEach(function (s) {
        b.addTube([
          [s * 0.04, 0.88, 0.15],
          [s * 0.26, 0.92, 0.10],
          [s * 0.49, 0.87, 0.01]
        ], 0.022, 10);
        b.addTube([
          [s * 0.53, 0.84, -0.01],
          [s * 0.65, 0.42,  0.00],
          [s * 0.70, 0.02,  0.02]
        ], 0.026, 10);
      });
      b.addTube([[0, 0.86, 0.18], [0, 0.34, 0.21]], 0.028, 10);
      [0.72, 0.56, 0.40, 0.24].forEach(function (ry, idx) {
        var rx = 0.44 - idx * 0.015;
        var rz = 0.24 - idx * 0.008;
        [-1, 1].forEach(function (s) {
          var rPts = [];
          for (var k = 0; k <= 14; k++) {
            var a = (k / 14) * Math.PI;
            rPts.push([
              s * Math.sin(a) * rx,
              ry - Math.sin(a) * 0.05,
              Math.cos(a) * rz
            ]);
          }
          b.addTube(rPts, 0.013, 8);
        });
      });
      var pPts = [];
      for (var k = 0; k <= 18; k++) {
        var a = -0.75 * Math.PI + (k / 18) * 1.5 * Math.PI;
        pPts.push([Math.sin(a) * 0.40, -0.78 - Math.cos(a) * 0.08, Math.cos(a) * 0.16]);
      }
      b.addTube(pPts, 0.024, 10);
      b.addTorus(0.055, 0.37, 0.11, 0.055, 0.012, 24, 10, 0.4, 0.3);
      meshes.tissues = b.build();
    })();

    // 9. Subtle 3D Holographic Base Turntable Ring
    (function () {
      var b = createMeshBuilder();
      b.addTorus(0, -1.56, 0, 0.86, 0.012, 64, 10, 0, 0);
      b.addTorus(0, -1.56, 0, 0.62, 0.007, 48, 8, 0, 0);
      meshes.ring = b.build();
    })();

    return meshes;
  }

  // ==========================================================================
  // 5. WEBGPU WGSL SHADERS (PRIMARY) & WEBGL2 GLSL SHADERS (FALLBACK)
  //    Premultiplied Transparent Alpha + Mobile NaN-Safe + Full 8 Organ FX
  // ==========================================================================
  var WGSL_ANATOMY = /* wgsl */`
    struct SceneUniforms {
      viewProj: mat4x4<f32>,
      camPos_time: vec4<f32>,
      lightDir_mode: vec4<f32>,
    };
    struct ObjectUniforms {
      model: mat4x4<f32>,
      baseColor: vec4<f32>,
      rimColor: vec4<f32>,
      params: vec4<f32>,
      animMeta: vec4<f32>,
    };

    @group(0) @binding(0) var<uniform> scene: SceneUniforms;
    @group(1) @binding(0) var<uniform> obj: ObjectUniforms;

    struct VSIn {
      @location(0) pos: vec3<f32>,
      @location(1) norm: vec3<f32>,
    };
    struct VSOut {
      @builtin(position) clipPos: vec4<f32>,
      @location(0) worldPos: vec3<f32>,
      @location(1) worldNorm: vec3<f32>,
      @location(2) localPos: vec3<f32>,
    };

    @vertex
    fn vs_main(in: VSIn) -> VSOut {
      var p = in.pos;
      let t = scene.camPos_time.w;
      let oType = obj.animMeta.x;
      let amt = obj.animMeta.y;
      let ph1 = obj.animMeta.z;

      if (amt > 0.001) {
        if (oType > 0.5 && oType < 1.5) {
          // 1. HEART: Realistic Lub-Dub ventricular contraction & systolic twist
          let center = vec3<f32>(0.055, 0.36, 0.085);
          let rel = p - center;
          let ventMask = clamp((0.46 - p.y) / 0.24, 0.0, 1.0);
          let beat = ph1 * amt;
          let sqXZ = 1.0 + beat * (0.11 * ventMask - 0.03);
          let sqY = 1.0 + beat * (0.065 - 0.025 * ventMask);
          let twist = beat * 0.14 * ventMask;
          let ct = cos(twist);
          let st = sin(twist);
          let rx = rel.x * sqXZ;
          let rz = rel.z * sqXZ;
          p = center + vec3<f32>(rx * ct - rz * st, rel.y * sqY, rx * st + rz * ct);
        } else if (oType > 1.5 && oType < 2.5) {
          // 2. LUNGS: Smooth physiological inspiration / expiration
          let lungMask = clamp((0.66 - p.y) / 0.24, 0.0, 1.0);
          let breath = (ph1 - 0.35) * amt * lungMask;
          p.x = p.x * (1.0 + breath * 0.115);
          p.z = p.z * (1.0 + breath * 0.135);
          p.y = p.y - breath * 0.045 * clamp((0.52 - p.y) / 0.34, 0.0, 1.0);
        } else if (oType > 2.5 && oType < 3.5) {
          // 3. LIVER: Gentle hepatic perfusion swell & diaphragmatic glide
          let wave = sin(p.x * 11.0 - t * 3.0) * 0.008 * amt;
          p = p + in.norm * (wave + ph1 * 0.007 * amt);
          p.y = p.y + sin(t * 1.65) * 0.010 * amt;
        } else if (oType > 3.5 && oType < 4.5) {
          // 4. KIDNEYS: Cortical filtration pulse + ureter peristaltic wave
          let isUreter = clamp((-0.36 - p.y) / 0.08, 0.0, 1.0);
          let cortexPulse = ph1 * 0.011 * (1.0 - isUreter);
          let ureterWave = max(0.0, sin(p.y * 24.0 + t * 6.2)) * 0.0065 * isUreter;
          p = p + in.norm * (cortexPulse + ureterWave) * amt;
        } else if (oType > 4.5 && oType < 5.5) {
          // 5. PANCREAS: Rhythmic islet lobular secretion wave
          let secWave = 0.5 + 0.5 * sin(p.x * 18.0 + t * 4.4);
          p = p + in.norm * (secWave * 0.0085 * amt);
        } else if (oType > 5.5 && oType < 6.5) {
          // 6. SMALL INTESTINE: 3D traveling peristalsis wave
          let peri = sin(p.y * 26.0 + t * 5.2 + p.x * 5.5);
          let bulge = (0.5 + 0.5 * peri) * 0.0125 * amt;
          p = p + in.norm * bulge;
          p.x = p.x + cos(p.y * 18.0 + t * 4.0) * 0.009 * amt;
          p.z = p.z + sin(p.y * 20.0 + t * 4.5) * 0.007 * amt;
        } else if (oType > 6.5 && oType < 7.5) {
          // 7. CORNEAS: Anterior corneal focus accommodation pulse
          let frontMask = clamp((p.z - 0.22) / 0.035, 0.0, 1.0);
          p.z = p.z + sin(t * 2.8) * 0.0065 * frontMask * amt;
        } else if (oType > 7.5 && oType < 8.5) {
          // 8. TISSUES: Heart valve flutter + structural vitality wave
          let vDist = length(p - vec3<f32>(0.055, 0.37, 0.11));
          let valveMask = clamp(1.0 - vDist / 0.10, 0.0, 1.0);
          let vPulse = ph1 * 0.013 * valveMask + sin(p.y * 4.5 - t * 3.0) * 0.0035 * (1.0 - valveMask);
          p = p + in.norm * vPulse * amt;
        }
      }

      let wp = (obj.model * vec4<f32>(p, 1.0)).xyz;
      let wn = normalize((obj.model * vec4<f32>(in.norm, 0.0)).xyz);
      var out: VSOut;
      out.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);
      out.worldPos = wp;
      out.worldNorm = wn;
      out.localPos = in.pos;
      return out;
    }

    @fragment
    fn fs_main(in: VSOut) -> @location(0) vec4<f32> {
      let N = normalize(in.worldNorm);
      let V = normalize(scene.camPos_time.xyz - in.worldPos);
      let L1 = normalize(scene.lightDir_mode.xyz);
      let L2 = normalize(vec3<f32>(-0.75, 0.35, -0.55));
      let t = scene.camPos_time.w;
      let isDark = scene.lightDir_mode.w;

      let ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
      let fresnel = pow(max(1.0 - ndotv, 0.0001), max(1.0, obj.rimColor.a));

      let diff1 = max(dot(N, L1), 0.0);
      let diff2 = max(dot(N, L2), 0.0) * 0.42;
      let hemi = 0.48 + 0.52 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);

      let H = normalize(L1 + V);
      let spec = pow(max(dot(N, H), 0.0001), 34.0) * obj.params.z;

      let isShell = obj.params.x;
      let pulseGlow = obj.params.y;
      let isSelected = obj.params.w;

      var col = obj.baseColor.rgb * (hemi * 0.52 + diff1 * 0.68 + diff2);
      col = col + obj.rimColor.rgb * fresnel * (0.45 + isSelected * 0.55 + pulseGlow * 0.35);
      col = col + vec3<f32>(1.0, 0.98, 0.96) * spec;

      let sss = pow(max(clamp(dot(-L1, V) * 0.5 + 0.5, 0.0, 1.0), 0.0001), 2.5) * (1.0 - isShell) * 0.16;
      col = col + obj.rimColor.rgb * sss;

      let oType = obj.animMeta.x;
      let amt = obj.animMeta.y;
      let ph1 = obj.animMeta.z;
      let ph2 = obj.animMeta.w;
      let lp = in.localPos;

      if (amt > 0.001) {
        if (oType > 0.5 && oType < 1.5) {
          let surgePos = 0.22 + ph2 * 0.46;
          let dHeart = (lp.y - surgePos) / 0.08;
          let aortaWave = exp(-(dHeart * dHeart));
          col = col + vec3<f32>(1.0, 0.45, 0.55) * (ph1 * 0.28 + aortaWave * 0.44) * amt;
        } else if (oType > 1.5 && oType < 2.5) {
          let bronDist = length(lp - vec3<f32>(0.0, 0.66, 0.0));
          let dLung = (bronDist - ph1 * 0.46) / 0.11;
          let oxyFront = exp(-(dLung * dLung));
          col = col + vec3<f32>(0.56, 0.96, 1.0) * (oxyFront * 0.46 + ph1 * 0.14) * amt;
        } else if (oType > 2.5 && oType < 3.5) {
          let metBand = pow(max(0.5 + 0.5 * sin(lp.x * 16.0 - t * 3.8 + lp.y * 8.0), 0.0001), 4.0);
          col = col + vec3<f32>(1.0, 0.72, 0.34) * metBand * 0.44 * amt;
        } else if (oType > 3.5 && oType < 4.5) {
          let filtWave = pow(max(0.5 + 0.5 * sin(lp.y * 24.0 + t * 6.2), 0.0001), 5.0);
          col = col + vec3<f32>(0.52, 0.94, 1.0) * filtWave * 0.58 * amt;
        } else if (oType > 4.5 && oType < 5.5) {
          let isletSpark = pow(max(0.5 + 0.5 * sin(lp.x * 32.0 + t * 4.8) * cos(lp.y * 36.0 - t * 3.0), 0.0001), 4.0);
          let ductFlow = pow(max(0.5 + 0.5 * sin(lp.x * 16.0 + t * 5.2), 0.0001), 5.0);
          col = col + vec3<f32>(1.0, 0.96, 0.64) * (isletSpark * 0.36 + ductFlow * 0.38) * amt;
        } else if (oType > 5.5 && oType < 6.5) {
          let periGlow = pow(max(0.5 + 0.5 * sin(lp.y * 26.0 + t * 5.2 + lp.x * 5.5), 0.0001), 4.0);
          col = col + vec3<f32>(1.0, 0.86, 0.52) * periGlow * 0.42 * amt;
        } else if (oType > 6.5 && oType < 7.5) {
          let eyeDist = length(vec2<f32>(abs(lp.x) - 0.095, lp.y - 1.44));
          let optRing = pow(max(0.5 + 0.5 * sin(eyeDist * 110.0 - t * 5.8), 0.0001), 4.0);
          col = col + vec3<f32>(0.76, 0.97, 1.0) * (optRing * 0.60 + 0.16) * amt;
        } else if (oType > 7.5 && oType < 8.5) {
          let regenBand = pow(max(0.5 + 0.5 * sin(lp.y * 5.2 - t * 3.4), 0.0001), 5.0);
          let vDist = length(lp - vec3<f32>(0.055, 0.37, 0.11));
          let valveGlow = clamp(1.0 - vDist / 0.10, 0.0, 1.0) * ph1;
          col = col + vec3<f32>(0.48, 1.0, 0.92) * regenBand * 0.42 * amt
                    + vec3<f32>(1.0, 0.72, 0.84) * valveGlow * 0.72 * amt;
        }
      }

      let shellAlpha = clamp(obj.baseColor.a * (0.24 + fresnel * 1.85), 0.0, 0.85);
      let alpha = clamp(mix(obj.baseColor.a, shellAlpha, isShell), 0.0, 1.0);
      let finalRgb = clamp(col * mix(1.0, 1.08, isDark), vec3<f32>(0.0), vec3<f32>(1.0));
      return vec4<f32>(finalRgb * alpha, alpha);
    }
  `;

  var GLSL_VS = `#version 300 es
    layout(location = 0) in vec3 aPos;
    layout(location = 1) in vec3 aNorm;
    uniform mat4 uViewProj;
    uniform mat4 uModel;
    uniform vec4 uCamPosTime;
    uniform vec4 uAnimMeta;
    out vec3 vWorldPos;
    out vec3 vWorldNorm;
    out vec3 vLocalPos;
    void main() {
      vec3 p = aPos;
      float t = uCamPosTime.w;
      float oType = uAnimMeta.x;
      float amt = uAnimMeta.y;
      float ph1 = uAnimMeta.z;

      if (amt > 0.001) {
        if (oType > 0.5 && oType < 1.5) {
          vec3 center = vec3(0.055, 0.36, 0.085);
          vec3 rel = p - center;
          float ventMask = clamp((0.46 - p.y) / 0.24, 0.0, 1.0);
          float beat = ph1 * amt;
          float sqXZ = 1.0 + beat * (0.11 * ventMask - 0.03);
          float sqY = 1.0 + beat * (0.065 - 0.025 * ventMask);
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
          p += aNorm * (wave + ph1 * 0.007 * amt);
          p.y += sin(t * 1.65) * 0.010 * amt;
        } else if (oType > 3.5 && oType < 4.5) {
          float isUreter = clamp((-0.36 - p.y) / 0.08, 0.0, 1.0);
          float cortexPulse = ph1 * 0.011 * (1.0 - isUreter);
          float ureterWave = max(0.0, sin(p.y * 24.0 + t * 6.2)) * 0.0065 * isUreter;
          p += aNorm * (cortexPulse + ureterWave) * amt;
        } else if (oType > 4.5 && oType < 5.5) {
          float secWave = 0.5 + 0.5 * sin(p.x * 18.0 + t * 4.4);
          p += aNorm * (secWave * 0.0085 * amt);
        } else if (oType > 5.5 && oType < 6.5) {
          float peri = sin(p.y * 26.0 + t * 5.2 + p.x * 5.5);
          p += aNorm * ((0.5 + 0.5 * peri) * 0.0125 * amt);
          p.x += cos(p.y * 18.0 + t * 4.0) * 0.009 * amt;
          p.z += sin(p.y * 20.0 + t * 4.5) * 0.007 * amt;
        } else if (oType > 6.5 && oType < 7.5) {
          float frontMask = clamp((p.z - 0.22) / 0.035, 0.0, 1.0);
          p.z += sin(t * 2.8) * 0.0065 * frontMask * amt;
        } else if (oType > 7.5 && oType < 8.5) {
          float vDist = length(p - vec3(0.055, 0.37, 0.11));
          float valveMask = clamp(1.0 - vDist / 0.10, 0.0, 1.0);
          float vPulse = ph1 * 0.013 * valveMask + sin(p.y * 4.5 - t * 3.0) * 0.0035 * (1.0 - valveMask);
          p += aNorm * vPulse * amt;
        }
      }

      vec4 wp = uModel * vec4(p, 1.0);
      vWorldPos = wp.xyz;
      vWorldNorm = normalize((uModel * vec4(aNorm, 0.0)).xyz);
      vLocalPos = aPos;
      gl_Position = uViewProj * wp;
    }`;

  var GLSL_FS = `#version 300 es
    precision highp float;
    in vec3 vWorldPos;
    in vec3 vWorldNorm;
    in vec3 vLocalPos;
    out vec4 fragColor;
    uniform vec4 uCamPosTime;
    uniform vec4 uLightDirMode;
    uniform vec4 uBaseColor;
    uniform vec4 uRimColor;
    uniform vec4 uParams;
    uniform vec4 uAnimMeta;
    void main() {
      vec3 N = normalize(vWorldNorm);
      vec3 V = normalize(uCamPosTime.xyz - vWorldPos);
      vec3 L1 = normalize(uLightDirMode.xyz);
      vec3 L2 = normalize(vec3(-0.75, 0.35, -0.55));
      float t = uCamPosTime.w;
      float isDark = uLightDirMode.w;

      float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
      float fresnel = pow(max(1.0 - ndotv, 0.0001), max(1.0, uRimColor.a));
      float diff1 = max(dot(N, L1), 0.0);
      float diff2 = max(dot(N, L2), 0.0) * 0.42;
      float hemi = 0.48 + 0.52 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);
      vec3 H = normalize(L1 + V);
      float spec = pow(max(dot(N, H), 0.0001), 34.0) * uParams.z;

      float isShell = uParams.x;
      float pulseGlow = uParams.y;
      float isSelected = uParams.w;

      vec3 col = uBaseColor.rgb * (hemi * 0.52 + diff1 * 0.68 + diff2);
      col += uRimColor.rgb * fresnel * (0.45 + isSelected * 0.55 + pulseGlow * 0.35);
      col += vec3(1.0, 0.98, 0.96) * spec;
      float sss = pow(max(clamp(dot(-L1, V) * 0.5 + 0.5, 0.0, 1.0), 0.0001), 2.5) * (1.0 - isShell) * 0.16;
      col += uRimColor.rgb * sss;

      float oType = uAnimMeta.x;
      float amt = uAnimMeta.y;
      float ph1 = uAnimMeta.z;
      float ph2 = uAnimMeta.w;
      vec3 lp = vLocalPos;

      if (amt > 0.001) {
        if (oType > 0.5 && oType < 1.5) {
          float surgePos = 0.22 + ph2 * 0.46;
          float dHeart = (lp.y - surgePos) / 0.08;
          float aortaWave = exp(-(dHeart * dHeart));
          col += vec3(1.0, 0.45, 0.55) * (ph1 * 0.28 + aortaWave * 0.44) * amt;
        } else if (oType > 1.5 && oType < 2.5) {
          float bronDist = length(lp - vec3(0.0, 0.66, 0.0));
          float dLung = (bronDist - ph1 * 0.46) / 0.11;
          float oxyFront = exp(-(dLung * dLung));
          col += vec3(0.56, 0.96, 1.0) * (oxyFront * 0.46 + ph1 * 0.14) * amt;
        } else if (oType > 2.5 && oType < 3.5) {
          float metBand = pow(max(0.5 + 0.5 * sin(lp.x * 16.0 - t * 3.8 + lp.y * 8.0), 0.0001), 4.0);
          col += vec3(1.0, 0.72, 0.34) * metBand * 0.44 * amt;
        } else if (oType > 3.5 && oType < 4.5) {
          float filtWave = pow(max(0.5 + 0.5 * sin(lp.y * 24.0 + t * 6.2), 0.0001), 5.0);
          col += vec3(0.52, 0.94, 1.0) * filtWave * 0.58 * amt;
        } else if (oType > 4.5 && oType < 5.5) {
          float isletSpark = pow(max(0.5 + 0.5 * sin(lp.x * 32.0 + t * 4.8) * cos(lp.y * 36.0 - t * 3.0), 0.0001), 4.0);
          float ductFlow = pow(max(0.5 + 0.5 * sin(lp.x * 16.0 + t * 5.2), 0.0001), 5.0);
          col += vec3(1.0, 0.96, 0.64) * (isletSpark * 0.36 + ductFlow * 0.38) * amt;
        } else if (oType > 5.5 && oType < 6.5) {
          float periGlow = pow(max(0.5 + 0.5 * sin(lp.y * 26.0 + t * 5.2 + lp.x * 5.5), 0.0001), 4.0);
          col += vec3(1.0, 0.86, 0.52) * periGlow * 0.42 * amt;
        } else if (oType > 6.5 && oType < 7.5) {
          float eyeDist = length(vec2(abs(lp.x) - 0.095, lp.y - 1.44));
          float optRing = pow(max(0.5 + 0.5 * sin(eyeDist * 110.0 - t * 5.8), 0.0001), 4.0);
          col += vec3(0.76, 0.97, 1.0) * (optRing * 0.60 + 0.16) * amt;
        } else if (oType > 7.5 && oType < 8.5) {
          float regenBand = pow(max(0.5 + 0.5 * sin(lp.y * 5.2 - t * 3.4), 0.0001), 5.0);
          float vDist = length(lp - vec3(0.055, 0.37, 0.11));
          float valveGlow = clamp(1.0 - vDist / 0.10, 0.0, 1.0) * ph1;
          col += vec3(0.48, 1.0, 0.92) * regenBand * 0.42 * amt
               + vec3(1.0, 0.72, 0.84) * valveGlow * 0.72 * amt;
        }
      }

      float shellAlpha = clamp(uBaseColor.a * (0.24 + fresnel * 1.85), 0.0, 0.85);
      float alpha = clamp(mix(uBaseColor.a, shellAlpha, isShell), 0.0, 1.0);
      vec3 finalRgb = clamp(col * mix(1.0, 1.08, isDark), 0.0, 1.0);
      fragColor = vec4(finalRgb * alpha, alpha);
    }`;

  // ==========================================================================
  // 6. MAIN MOUNT FACTORY & PUBLIC CONTROLLER API
  // ==========================================================================
  function mount(options) {
    options = options || {};
    var hostEl = options.hostEl;
    if (!hostEl) {
      throw new Error('RJCLOUD_ANATOMY_3D.mount requires a valid hostEl DOM element.');
    }

    injectScopedStyles();

    var onSelectOrgan = typeof options.onSelectOrgan === 'function' ? options.onSelectOrgan : null;
    var onEngineReady = typeof options.onEngineReady === 'function' ? options.onEngineReady : null;

    var initialOrgan = resolveOrgan(options.initialOrganId);
    var FOV_RAD = 40 * Math.PI / 180;
    var TAN_HALF_Y = Math.tan(FOV_RAD * 0.5);

    // Build clean frameless stage DOM
    hostEl.innerHTML = '';
    var computedPos = global.getComputedStyle ? global.getComputedStyle(hostEl).position : '';
    if (!computedPos || computedPos === 'static') {
      hostEl.style.position = 'relative';
    }

    var wrapEl = document.createElement('div');
    wrapEl.className = 'rja3d-wrap' + (options.isDark ? ' rja3d-dark' : '');

    var canvasHost = document.createElement('div');
    canvasHost.className = 'rja3d-host';
    canvasHost.setAttribute('role', 'img');
    canvasHost.setAttribute('aria-label', 'โมเดล 3 มิติอวัยวะทั้ง 8 ลากหมุนได้ 360 องศา หรือแตะเลือกอวัยวะ');

    var hudBottom = document.createElement('div');
    hudBottom.className = 'rja3d-hud-bottom';
    hudBottom.innerHTML =
      '<div class="rja3d-orbit-hint" aria-hidden="true">' +
        '<svg width="18" height="18" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M5.5 11.2 C2.8 12.6 2.8 16.2 6.8 17.8 C10.8 19.4 17.2 19.4 21.2 17.8 C25.2 16.2 25.2 12.6 22.5 11.2" />' +
          '<path d="M18.2 15.8 L21.8 17.7 L19.4 21.0" />' +
          '<circle cx="14" cy="10.2" r="2.4" fill="currentColor" opacity="0.85" />' +
        '</svg>' +
        '<span>360°</span>' +
      '</div>';

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'rja3d-reset-btn';
    resetBtn.title = 'รีเซ็ตกลับมุมหน้าตรง';
    resetBtn.setAttribute('aria-label', 'รีเซ็ตกลับมุมหน้าตรง');
    resetBtn.textContent = '↺';

    wrapEl.appendChild(canvasHost);
    wrapEl.appendChild(hudBottom);
    wrapEl.appendChild(resetBtn);
    hostEl.appendChild(wrapEl);

    var state = {
      selectedOrganId: initialOrgan ? initialOrgan.id : null,
      isSoloMode: false,
      isDark: Boolean(options.isDark),
      yaw: 0.0,
      pitch: 0.06,
      targetYaw: 0.0,
      targetPitch: 0.06,
      camDist: 5.0,
      targetCamDist: 5.0,
      lookAt: [0.0, 0.10, 0.0],
      targetLookAt: [0.0, 0.10, 0.0],
      aspect: 0.65,
      organAlpha: {},
      organScale: {},
      organAnimBlend: {},
      destroyed: false
    };

    EIGHT_ORGANS.forEach(function (o) {
      var isInit = initialOrgan && o.id === initialOrgan.id;
      state.organAlpha[o.id] = initialOrgan ? (isInit ? 1.0 : 0.18) : (o.id === 'tissues' ? 0.34 : 0.94);
      state.organScale[o.id] = isInit ? 1.06 : 1.0;
      state.organAnimBlend[o.id] = isInit ? 1.0 : 0.0;
    });

    // Automatic Responsive Camera Distance: Guarantees head (y=+1.76), arms (x=±0.88) & ring (y=-1.58) NEVER clip
    function computeFullBodyDist(aspect) {
      var safeAspect = Math.max(0.22, aspect || 0.65);
      var tanHalfX = TAN_HALF_Y * safeAspect;
      var fitH = 1.84 / TAN_HALF_Y; // head + ring + breathing room
      var fitW = 0.96 / tanHalfX;   // outstretched shoulders/arms + ring
      return Math.max(fitH, fitW) + 0.25;
    }

    function computeCameraGoal(alignYaw) {
      var organ = resolveOrgan(state.selectedOrganId);
      var fullDist = computeFullBodyDist(state.aspect);
      var safeAspect = Math.max(0.22, state.aspect || 0.65);
      var tanHalfX = TAN_HALF_Y * safeAspect;

      if (organ && state.isSoloMode) {
        // In Solo Mode, smoothly zoom closer to the selected organ while keeping safe horizontal bounds
        state.targetLookAt = organ.focusPos.slice();
        var minOrganDistW = (organ.focusRadius * 1.85) / tanHalfX + 0.45;
        state.targetCamDist = Math.min(fullDist, Math.max(organ.camDist * 0.92, minOrganDistW));
        if (alignYaw) {
          state.targetYaw = organ.idealYaw;
          state.targetPitch = 0.06;
        }
      } else {
        // Full-body framing so head & arms never clip in sticky sidebar/spine while selected organ animates clearly
        state.targetLookAt = [0.0, 0.10, 0.0];
        state.targetCamDist = fullDist;
        if (alignYaw) {
          state.targetYaw = organ ? organ.idealYaw : 0.0;
          state.targetPitch = 0.06;
        }
      }
    }

    function refreshAspectFromDom() {
      var r = canvasHost.getBoundingClientRect();
      var w = Math.max(120, r.width || hostEl.clientWidth || 240);
      var h = Math.max(240, r.height || hostEl.clientHeight || 420);
      state.aspect = w / h;
      computeCameraGoal(false);
      return { w: w, h: h };
    }

    refreshAspectFromDom();
    state.camDist = state.targetCamDist;
    state.lookAt = state.targetLookAt.slice();

    function getCurrentCameraVectors() {
      var cp = Math.cos(state.pitch);
      var sp = Math.sin(state.pitch);
      var sy = Math.sin(state.yaw);
      var cy = Math.cos(state.yaw);
      var target = state.lookAt;
      var eye = [
        target[0] + state.camDist * cp * sy,
        target[1] + state.camDist * sp,
        target[2] + state.camDist * cp * cy
      ];
      return { eye: eye, target: target };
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
        var breath = 0.5 - 0.5 * Math.cos(cycL * Math.PI * 2);
        return [breath, cycL];
      }
      if (organId === 'liver') {
        return [0.5 + 0.5 * Math.sin(timeSec * 2.4), (timeSec * 0.45) % 1.0];
      }
      if (organId === 'kidneys') {
        return [0.5 + 0.5 * Math.sin(timeSec * 3.1), (timeSec * 0.72) % 1.0];
      }
      return [0.5 + 0.5 * Math.sin(timeSec * 2.6), (timeSec * 0.5) % 1.0];
    }

    function stepSimulation(dt) {
      var ease = 1 - Math.exp(-dt * 7.5);
      state.yaw += (state.targetYaw - state.yaw) * ease;
      state.pitch += (state.targetPitch - state.pitch) * ease;
      state.camDist += (state.targetCamDist - state.camDist) * ease;
      for (var k = 0; k < 3; k++) {
        state.lookAt[k] += (state.targetLookAt[k] - state.lookAt[k]) * ease;
      }

      var hasSel = Boolean(state.selectedOrganId);
      for (var i = 0; i < EIGHT_ORGANS.length; i++) {
        var o = EIGHT_ORGANS[i];
        var isSel = o.id === state.selectedOrganId;
        var targetA = 0.96;
        if (!hasSel) {
          targetA = o.id === 'tissues' ? 0.34 : 0.94;
        } else if (isSel) {
          targetA = 1.0;
        } else {
          targetA = state.isSoloMode ? 0.0 : 0.16;
        }
        state.organAlpha[o.id] += (targetA - state.organAlpha[o.id]) * (1 - Math.exp(-dt * 8.5));

        var targetAnim = isSel ? 1.0 : 0.0;
        state.organAnimBlend[o.id] += (targetAnim - state.organAnimBlend[o.id]) * (1 - Math.exp(-dt * 6.5));

        var targetS = isSel ? 1.06 : 1.0;
        state.organScale[o.id] += (targetS - state.organScale[o.id]) * (1 - Math.exp(-dt * 9.0));
      }
    }

    function buildFrameRenderItems(timeSec) {
      var opaque = [];
      var transparent = [];
      var cam = getCurrentCameraVectors();

      // 1. Subtle 3D Floor Turntable Ring
      transparent.push({
        key: 'ring',
        model: mat4Identity(),
        baseColor: state.isDark ? [0.36, 0.90, 0.82, 0.24] : [0.14, 0.47, 0.44, 0.22],
        rimColor: [0.45, 0.95, 0.88, 1.4],
        params: [0.0, 0.15, 0.25, 0.0],
        animMeta: [0.0, 0.0, 0.0, 0.0],
        distSq: 999
      });

      // 2. All 8 Organs
      for (var i = 0; i < EIGHT_ORGANS.length; i++) {
        var o = EIGHT_ORGANS[i];
        var alpha = state.organAlpha[o.id];
        if (alpha < 0.012) continue;
        var isSel = o.id === state.selectedOrganId;
        var sc = state.organScale[o.id];
        var model = sc === 1.0 ? mat4Identity() : mat4ScaleAbout(o.focusPos, sc, sc, sc);
        var animBlend = state.organAnimBlend[o.id] || 0.0;
        var ph = computeOrganPhysioPhases(o.id, timeSec);
        var pulse = isSel ? (0.35 + 0.45 * ph[0]) : 0.0;
        var d = vec3Sub(o.focusPos, cam.eye);
        var item = {
          key: o.id,
          model: model,
          baseColor: [o.baseColor[0], o.baseColor[1], o.baseColor[2], alpha],
          rimColor: [o.rimColor[0], o.rimColor[1], o.rimColor[2], isSel ? 2.0 : 2.6],
          params: [alpha < 0.65 ? 0.55 : 0.0, pulse, isSel ? 0.58 : 0.32, isSel ? 1.0 : 0.0],
          animMeta: [o.animType, animBlend, ph[0], ph[1]],
          distSq: vec3Dot(d, d)
        };
        if (alpha >= 0.92) opaque.push(item);
        else transparent.push(item);
      }

      // 3. Translucent Crystal Human Body Shell (Always drawn last so organs glow inside)
      var bodyOpacity = (state.selectedOrganId && state.isSoloMode)
        ? (state.isDark ? 0.08 : 0.09)
        : (state.isDark ? 0.24 : 0.26);
      transparent.push({
        key: 'body',
        model: mat4Identity(),
        baseColor: state.isDark ? [0.58, 0.78, 0.94, bodyOpacity] : [0.40, 0.56, 0.72, bodyOpacity],
        rimColor: state.isDark ? [0.52, 0.92, 0.88, 2.2] : [0.22, 0.56, 0.58, 2.2],
        params: [1.0, 0.0, 0.35, 0.0],
        animMeta: [0.0, 0.0, 0.0, 0.0],
        distSq: -1
      });

      transparent.sort(function (a, b) { return b.distSq - a.distSq; });
      return { opaque: opaque, transparent: transparent };
    }

    // ------------------------------------------------------------------------
    // 3D Tap Picking on Canvas
    // ------------------------------------------------------------------------
    function pickOrganAtScreenPos(clientX, clientY) {
      var rect = canvasHost.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      var clickX = clientX - rect.left;
      var clickY = clientY - rect.top;
      var cam = getCurrentCameraVectors();
      var proj = mat4Perspective(FOV_RAD, rect.width / Math.max(1, rect.height), 0.1, 24.0, false);
      var view = mat4LookAt(cam.eye, cam.target, [0, 1, 0]);
      var vp = mat4Multiply(proj, view);

      var bestId = null;
      var bestDist = Infinity;

      for (var i = 0; i < EIGHT_ORGANS.length; i++) {
        var o = EIGHT_ORGANS[i];
        if (o.id === 'tissues') continue;
        var alpha = state.organAlpha[o.id];
        if (alpha < 0.08) continue;
        var p = o.focusPos;
        var cx = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12];
        var cy = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13];
        var cw = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
        if (cw <= 0.05) continue;
        var sx = (cx / cw * 0.5 + 0.5) * rect.width;
        var sy = (0.5 - cy / cw * 0.5) * rect.height;
        var distPx = Math.hypot(clickX - sx, clickY - sy);
        var hitRad = Math.max(22, (o.focusRadius / Math.max(1.2, cw)) * rect.height * 0.88);
        if (distPx <= hitRad && distPx < bestDist) {
          bestDist = distPx;
          bestId = o.id;
        }
      }
      return bestId;
    }

    // ------------------------------------------------------------------------
    // Pointer Drag (360° Smooth Rotation + Mobile Vertical Scroll pan-y Safe)
    // ------------------------------------------------------------------------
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
      dragging: false
    };

    function onPointerDown(e) {
      if (e.button !== undefined && e.button !== 0) return;
      ptr.active = true;
      ptr.pointerId = e.pointerId;
      ptr.pointerType = e.pointerType || 'mouse';
      ptr.startX = e.clientX;
      ptr.startY = e.clientY;
      ptr.lastX = e.clientX;
      ptr.lastY = e.clientY;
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
      if (!ptr.active || e.pointerId !== ptr.pointerId) return;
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
          // Yield cleanly to vertical page scroll on mobile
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
          state.targetPitch = Math.max(-0.68, Math.min(0.76, state.targetPitch + dy * 0.0065));
        }
      }

      ptr.lastX = e.clientX;
      ptr.lastY = e.clientY;
    }

    function onPointerEnd(e) {
      if (!ptr.active || e.pointerId !== ptr.pointerId) return;
      var wasTap = !ptr.dragging && ptr.moved < 8 && e.type === 'pointerup';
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
          controller.selectOrgan(hitId, true);
          if (onSelectOrgan) {
            var found = resolveOrgan(hitId);
            onSelectOrgan(hitId, found ? Object.assign({}, found) : null);
          }
        }
      }
    }

    function onResetClick(e) {
      e.stopPropagation();
      controller.resetCamera();
    }

    canvasHost.addEventListener('pointerdown', onPointerDown);
    canvasHost.addEventListener('pointermove', onPointerMove);
    canvasHost.addEventListener('pointerup', onPointerEnd);
    canvasHost.addEventListener('pointercancel', onPointerEnd);
    resetBtn.addEventListener('click', onResetClick);

    // ------------------------------------------------------------------------
    // Dual-Backend GPU Engine (WebGPU Primary ➔ WebGL2 Fallback)
    // Transparent Premultiplied Alpha Canvas
    // ------------------------------------------------------------------------
    var rafId = 0;
    var backendDestroy = null;
    var resizeObserver = null;
    var onWindowResize = function () { refreshAspectFromDom(); };
    global.addEventListener('resize', onWindowResize, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(function () { refreshAspectFromDom(); });
      resizeObserver.observe(wrapEl);
    }

    function createFreshCanvas() {
      canvasHost.innerHTML = '';
      var cv = document.createElement('canvas');
      cv.style.cssText = 'display:block;width:100%;height:100%;background:transparent;';
      canvasHost.appendChild(cv);
      return cv;
    }

    async function bootWebGPU(meshes) {
      if (typeof navigator === 'undefined' || !navigator.gpu) return false;
      var adapter = null;
      try { adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); } catch (_) {}
      if (!adapter) { try { adapter = await navigator.gpu.requestAdapter(); } catch (_) {} }
      if (!adapter) return false;

      var device = null;
      try { device = await adapter.requestDevice(); } catch (_) { return false; }
      if (!device || state.destroyed) return false;

      var format = navigator.gpu.getPreferredCanvasFormat();
      var cv = createFreshCanvas();
      var context = cv.getContext('webgpu');
      if (!context) return false;
      context.configure({
        device: device,
        format: format,
        alphaMode: 'premultiplied'
      });

      device.pushErrorScope('validation');
      var shaderMod = device.createShaderModule({ code: WGSL_ANATOMY });
      var compInfo = await shaderMod.getCompilationInfo();
      if (compInfo.messages.some(function (m) { return m.type === 'error'; })) {
        await device.popErrorScope();
        return false;
      }

      var sceneBgl = device.createBindGroupLayout({
        entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } }]
      });
      var objBgl = device.createBindGroupLayout({
        entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } }]
      });
      var pipeLayout = device.createPipelineLayout({ bindGroupLayouts: [sceneBgl, objBgl] });

      var vertexLayout = [{
        arrayStride: 24,
        attributes: [
          { shaderLocation: 0, offset: 0, format: 'float32x3' },
          { shaderLocation: 1, offset: 12, format: 'float32x3' }
        ]
      }];

      var opaquePipeline = await device.createRenderPipelineAsync({
        layout: pipeLayout,
        vertex: { module: shaderMod, entryPoint: 'vs_main', buffers: vertexLayout },
        fragment: { module: shaderMod, entryPoint: 'fs_main', targets: [{ format: format }] },
        primitive: { topology: 'triangle-list', cullMode: 'back' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' }
      });

      var transPipeline = await device.createRenderPipelineAsync({
        layout: pipeLayout,
        vertex: { module: shaderMod, entryPoint: 'vs_main', buffers: vertexLayout },
        fragment: {
          module: shaderMod,
          entryPoint: 'fs_main',
          targets: [{
            format: format,
            blend: {
              color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
              alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' }
            }
          }]
        },
        primitive: { topology: 'triangle-list', cullMode: 'back' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less' }
      });

      var valErr = await device.popErrorScope();
      if (valErr || state.destroyed) return false;

      var sceneUniformBuf = device.createBuffer({ size: 96, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
      var sceneBindGroup = device.createBindGroup({
        layout: sceneBgl,
        entries: [{ binding: 0, resource: { buffer: sceneUniformBuf } }]
      });

      var gpuMeshes = {};
      Object.keys(meshes).forEach(function (key) {
        var m = meshes[key];
        var vBuf = device.createBuffer({ size: m.vertices.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
        device.queue.writeBuffer(vBuf, 0, m.vertices);
        var iBuf = device.createBuffer({ size: m.indices.byteLength, usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST });
        device.queue.writeBuffer(iBuf, 0, m.indices);
        var uBuf = device.createBuffer({ size: 128, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
        var bg = device.createBindGroup({ layout: objBgl, entries: [{ binding: 0, resource: { buffer: uBuf } }] });
        gpuMeshes[key] = { vBuf: vBuf, iBuf: iBuf, indexCount: m.indexCount, uBuf: uBuf, bg: bg, uArr: new Float32Array(32) };
      });

      var depthTex = null;
      function syncSize() {
        var dim = refreshAspectFromDom();
        var dpr = Math.min(global.devicePixelRatio || 1, 2);
        var nw = Math.max(120, Math.round(dim.w * dpr));
        var nh = Math.max(240, Math.round(dim.h * dpr));
        if (cv.width !== nw || cv.height !== nh || !depthTex) {
          cv.width = nw;
          cv.height = nh;
          if (depthTex) { try { depthTex.destroy(); } catch (_) {} }
          depthTex = device.createTexture({
            size: [nw, nh, 1],
            format: 'depth24plus',
            usage: GPUTextureUsage.RENDER_ATTACHMENT
          });
        }
      }
      syncSize();

      var sceneArr = new Float32Array(24);
      var lastTs = performance.now();

      function writeObjUniform(gm, item) {
        gm.uArr.set(item.model, 0);
        gm.uArr.set(item.baseColor, 16);
        gm.uArr.set(item.rimColor, 20);
        gm.uArr.set(item.params, 24);
        gm.uArr.set(item.animMeta, 28);
        device.queue.writeBuffer(gm.uBuf, 0, gm.uArr);
      }

      backendDestroy = function () {
        try { if (depthTex) depthTex.destroy(); } catch (_) {}
        try { sceneUniformBuf.destroy(); } catch (_) {}
        Object.keys(gpuMeshes).forEach(function (k) {
          try { gpuMeshes[k].vBuf.destroy(); } catch (_) {}
          try { gpuMeshes[k].iBuf.destroy(); } catch (_) {}
          try { gpuMeshes[k].uBuf.destroy(); } catch (_) {}
        });
        try { context.unconfigure(); } catch (_) {}
      };

      function frame(now) {
        if (state.destroyed) return;
        rafId = requestAnimationFrame(frame);
        if (typeof document !== 'undefined' && document.hidden) return;
        syncSize();

        var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) * 0.001));
        lastTs = now;
        var t = now * 0.001;

        stepSimulation(dt);
        var cam = getCurrentCameraVectors();
        var proj = mat4Perspective(FOV_RAD, cv.width / Math.max(1, cv.height), 0.1, 24.0, true);
        var view = mat4LookAt(cam.eye, cam.target, [0, 1, 0]);
        var vp = mat4Multiply(proj, view);

        sceneArr.set(vp, 0);
        sceneArr[16] = cam.eye[0]; sceneArr[17] = cam.eye[1]; sceneArr[18] = cam.eye[2]; sceneArr[19] = t;
        sceneArr[20] = 0.62; sceneArr[21] = 0.78; sceneArr[22] = 0.65; sceneArr[23] = state.isDark ? 1.0 : 0.0;
        device.queue.writeBuffer(sceneUniformBuf, 0, sceneArr);

        var list = buildFrameRenderItems(t);
        list.opaque.forEach(function (it) { writeObjUniform(gpuMeshes[it.key], it); });
        list.transparent.forEach(function (it) { writeObjUniform(gpuMeshes[it.key], it); });

        try {
          var encoder = device.createCommandEncoder();
          var pass = encoder.beginRenderPass({
            colorAttachments: [{
              view: context.getCurrentTexture().createView(),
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

          pass.setPipeline(opaquePipeline);
          list.opaque.forEach(function (it) {
            var gm = gpuMeshes[it.key];
            pass.setBindGroup(1, gm.bg);
            pass.setVertexBuffer(0, gm.vBuf);
            pass.setIndexBuffer(gm.iBuf, 'uint32');
            pass.drawIndexed(gm.indexCount);
          });

          pass.setPipeline(transPipeline);
          list.transparent.forEach(function (it) {
            var gm = gpuMeshes[it.key];
            pass.setBindGroup(1, gm.bg);
            pass.setVertexBuffer(0, gm.vBuf);
            pass.setIndexBuffer(gm.iBuf, 'uint32');
            pass.drawIndexed(gm.indexCount);
          });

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
        premultipliedAlpha: true,
        powerPreference: 'high-performance'
      });
      if (!gl || state.destroyed) return false;

      function compile(type, src) {
        var sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          throw new Error(gl.getShaderInfoLog(sh));
        }
        return sh;
      }
      var vs = compile(gl.VERTEX_SHADER, GLSL_VS);
      var fs = compile(gl.FRAGMENT_SHADER, GLSL_FS);
      var prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

      var locs = {
        uViewProj: gl.getUniformLocation(prog, 'uViewProj'),
        uModel: gl.getUniformLocation(prog, 'uModel'),
        uCamPosTime: gl.getUniformLocation(prog, 'uCamPosTime'),
        uLightDirMode: gl.getUniformLocation(prog, 'uLightDirMode'),
        uBaseColor: gl.getUniformLocation(prog, 'uBaseColor'),
        uRimColor: gl.getUniformLocation(prog, 'uRimColor'),
        uParams: gl.getUniformLocation(prog, 'uParams'),
        uAnimMeta: gl.getUniformLocation(prog, 'uAnimMeta')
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
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
        var ibo = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.indices, gl.STATIC_DRAW);
        gl.bindVertexArray(null);
        glMeshes[key] = { vao: vao, vbo: vbo, ibo: ibo, indexCount: m.indexCount };
      });

      function syncSize() {
        var dim = refreshAspectFromDom();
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
        try { gl.deleteProgram(prog); } catch (_) {}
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

        stepSimulation(dt);
        var cam = getCurrentCameraVectors();
        var proj = mat4Perspective(FOV_RAD, cv.width / Math.max(1, cv.height), 0.1, 24.0, false);
        var view = mat4LookAt(cam.eye, cam.target, [0, 1, 0]);
        var vp = mat4Multiply(proj, view);

        gl.clearColor(0.0, 0.0, 0.0, 0.0);
        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.depthMask(true);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        gl.useProgram(prog);
        gl.uniformMatrix4fv(locs.uViewProj, false, vp);
        gl.uniform4f(locs.uCamPosTime, cam.eye[0], cam.eye[1], cam.eye[2], t);
        gl.uniform4f(locs.uLightDirMode, 0.62, 0.78, 0.65, state.isDark ? 1.0 : 0.0);

        var list = buildFrameRenderItems(t);

        // Pass 1: Opaque Organs
        gl.disable(gl.BLEND);
        gl.depthMask(true);
        list.opaque.forEach(function (it) {
          var gm = glMeshes[it.key];
          gl.uniformMatrix4fv(locs.uModel, false, it.model);
          gl.uniform4fv(locs.uBaseColor, it.baseColor);
          gl.uniform4fv(locs.uRimColor, it.rimColor);
          gl.uniform4fv(locs.uParams, it.params);
          gl.uniform4fv(locs.uAnimMeta, it.animMeta);
          gl.bindVertexArray(gm.vao);
          gl.drawElements(gl.TRIANGLES, gm.indexCount, gl.UNSIGNED_INT, 0);
        });

        // Pass 2: Translucent Premultiplied Glass & X-Ray Dimmed Organs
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
          gl.bindVertexArray(gm.vao);
          gl.drawElements(gl.TRIANGLES, gm.indexCount, gl.UNSIGNED_INT, 0);
        });
        gl.depthMask(true);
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
        return found ? Object.assign({}, found) : null;
      },

      setSoloMode: function (bool) {
        state.isSoloMode = Boolean(bool);
        if (state.isSoloMode && !state.selectedOrganId) {
          state.selectedOrganId = 'heart';
        }
        computeCameraGoal(false);
      },

      resetCamera: function () {
        state.targetYaw = 0.0;
        state.targetPitch = 0.06;
        computeCameraGoal(false);
      },

      setTheme: function (isDark) {
        state.isDark = Boolean(isDark);
        wrapEl.classList.toggle('rja3d-dark', state.isDark);
      },

      getOrgansData: function () {
        return cloneOrgansData();
      },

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
        resetBtn.removeEventListener('click', onResetClick);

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
      var meshes = buildAllAnatomyMeshes();
      var started = false;
      try { started = await bootWebGPU(meshes); } catch (_) { started = false; }
      if (!started && !state.destroyed) {
        try { started = bootWebGL2Fallback(meshes); } catch (_) { started = false; }
      }
      if (!started && !state.destroyed) {
        hudBottom.style.display = 'none';
        resetBtn.style.display = 'none';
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
    version: '2.1.0',
    mount: mount,
    getOrgansData: cloneOrgansData
  };
})(typeof window !== 'undefined' ? window : globalThis);
