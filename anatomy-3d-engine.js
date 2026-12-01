/**
 * organ cloud 2.0 — Procedural 3D Anatomy Engine (WebGPU WGSL + WebGL2 GLSL)
 * Center of Excellence in Organ Transplantation, Rajavithi Hospital
 * Zero-Build Independent Module | Transparent Premultiplied Background | Mobile NaN-Safe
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

  var STYLE_ID = 'rjcloud-anatomy-3d-style';

  var ORGANS_CATALOG = [
    {
      id: 'heart',
      index: 1,
      icon: '❤️',
      nameTh: 'หัวใจ',
      nameEn: 'Heart',
      shortLabel: 'หัวใจ',
      category: 'organ',
      accentLight: '#d9486b',
      accentDark: '#fda4af',
      cameraYaw: -0.24,
      cameraPitch: 0.04,
      physiologyTh: 'สูบฉีดโลหิตจังหวะ Lub-Dub (~72 ครั้ง/นาที) พร้อมส่งคลื่นโลหิตสู่หลอดเลือดแดงใหญ่เอออร์ตา'
    },
    {
      id: 'lungs',
      index: 2,
      icon: '🫁',
      nameTh: 'ปอด 2 ข้าง',
      nameEn: 'Lungs',
      shortLabel: 'ปอด',
      category: 'organ',
      accentLight: '#247870',
      accentDark: '#5eead4',
      cameraYaw: 0.0,
      cameraPitch: 0.05,
      physiologyTh: 'ขยายและหดตัวตามจังหวะหายใจเข้า–ออก พร้อมคลื่นออกซิเจนจากหลอดลมสู่เนื้อปอดทั้ง 2 ข้าง'
    },
    {
      id: 'liver',
      index: 3,
      icon: '🫀',
      nameTh: 'ตับ',
      nameEn: 'Liver',
      shortLabel: 'ตับ',
      category: 'organ',
      accentLight: '#b45309',
      accentDark: '#fbbf24',
      cameraYaw: 0.34,
      cameraPitch: 0.02,
      physiologyTh: 'การไหลเวียนโลหิตและกระบวนการเมตาบอลิซึมสีทองอำพันทั่วทั้งกลีบตับขวาและซ้าย'
    },
    {
      id: 'kidneys',
      index: 4,
      icon: '🫘',
      nameTh: 'ไต 2 ข้าง',
      nameEn: 'Kidneys',
      shortLabel: 'ไต',
      category: 'organ',
      accentLight: '#0f766e',
      accentDark: '#2dd4bf',
      cameraYaw: 2.86,
      cameraPitch: 0.03,
      physiologyTh: 'กรองของเสียด้านหลังช่องท้อง พร้อมคลื่นลำเลียงลงสู่ท่อไตทั้ง 2 ข้าง'
    },
    {
      id: 'pancreas',
      index: 5,
      icon: '🧬',
      nameTh: 'ตับอ่อน',
      nameEn: 'Pancreas',
      shortLabel: 'ตับอ่อน',
      category: 'organ',
      accentLight: '#7c3aed',
      accentDark: '#c4b5fd',
      cameraYaw: -0.26,
      cameraPitch: 0.01,
      physiologyTh: 'กะพริบหลั่งอินซูลินและเอนไซม์ตามแนวท่อตับอ่อน'
    },
    {
      id: 'intestine',
      index: 6,
      icon: '🩹',
      nameTh: 'ลำไส้เล็ก',
      nameEn: 'Small Intestine',
      shortLabel: 'ลำไส้เล็ก',
      category: 'organ',
      accentLight: '#c2410c',
      accentDark: '#fdba74',
      cameraYaw: 0.08,
      cameraPitch: -0.04,
      physiologyTh: 'คลื่นบีบตัว 3 มิติแบบ Peristalsis เคลื่อนตัวต่อเนื่องตลอดแนวลำไส้เล็ก'
    },
    {
      id: 'cornea',
      index: 7,
      icon: '👁️',
      nameTh: 'กระจกตา 2 ดวง',
      nameEn: 'Corneas',
      shortLabel: 'กระจกตา',
      category: 'tissue',
      accentLight: '#0284c7',
      accentDark: '#7dd3fc',
      cameraYaw: 0.0,
      cameraPitch: 0.14,
      physiologyTh: 'ปรับโฟกัสการรับแสงพร้อมวงคลื่นหักเหแสงบนผิวกระจกตาทั้ง 2 ดวง'
    },
    {
      id: 'tissues',
      index: 8,
      icon: '✨',
      nameTh: 'ลิ้นหัวใจ กระดูก & ผิวหนัง',
      nameEn: 'Valves, Bone & Tissue',
      shortLabel: 'เนื้อเยื่อ',
      category: 'tissue',
      accentLight: '#247870',
      accentDark: '#5eead4',
      cameraYaw: -0.36,
      cameraPitch: 0.04,
      physiologyTh: 'จังหวะเปิด–ปิดลิ้นหัวใจผสานคลื่นฟื้นฟูโครงสร้างกระดูกและเนื้อเยื่อ'
    }
  ];

  var ORGAN_BY_ID = {};
  var ORGAN_BY_INDEX = {};
  for (var oi = 0; oi < ORGANS_CATALOG.length; oi++) {
    ORGAN_BY_ID[ORGANS_CATALOG[oi].id] = ORGANS_CATALOG[oi];
    ORGAN_BY_INDEX[ORGANS_CATALOG[oi].index] = ORGANS_CATALOG[oi];
  }

  function cloneOrgansCatalog() {
    return ORGANS_CATALOG.map(function (item) {
      return Object.assign({}, item);
    });
  }

  function resolveOrgan(idOrIndex) {
    if (idOrIndex === null || idOrIndex === undefined || idOrIndex === '' || idOrIndex === 'all' || idOrIndex === 0) {
      return null;
    }
    if (typeof idOrIndex === 'number') {
      return ORGAN_BY_INDEX[idOrIndex] || null;
    }
    var key = String(idOrIndex).trim().toLowerCase();
    if (ORGAN_BY_ID[key]) return ORGAN_BY_ID[key];
    var num = Number(key);
    if (!isNaN(num) && ORGAN_BY_INDEX[num]) return ORGAN_BY_INDEX[num];
    return null;
  }

  function injectScopedStyles() {
    if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.rja3d-stage{position:relative;width:100%;height:100%;min-height:360px;overflow:visible;background:transparent;user-select:none;-webkit-user-select:none;}',
      '.rja3d-canvas{display:block;width:100%;height:100%;background:transparent !important;touch-action:pan-y;cursor:grab;outline:none;-webkit-tap-highlight-color:transparent;}',
      '.rja3d-canvas.rja3d-dragging{cursor:grabbing;}',
      '.rja3d-canvas.rja3d-hover-organ{cursor:pointer;}',
      '.rja3d-hud{position:absolute;inset:0;pointer-events:none;z-index:4;}',
      '.rja3d-badge-360{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;font-family:inherit;font-size:11px;font-weight:600;letter-spacing:0.06em;color:rgba(36,120,112,0.78);background:transparent;border:none;text-shadow:0 1px 6px rgba(230,235,240,0.85);pointer-events:none;transition:color 0.3s ease,opacity 0.3s ease;}',
      '.rja3d-stage.rja3d-dark .rja3d-badge-360{color:rgba(94,234,212,0.78);text-shadow:0 1px 8px rgba(15,23,42,0.85);}',
      '.rja3d-badge-360 svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;opacity:0.85;}',
      '.rja3d-reset-btn{position:absolute;right:10px;bottom:8px;width:32px;height:32px;border-radius:50%;border:none;background:rgba(230,235,240,0.52);color:#247870;display:inline-flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;line-height:1;cursor:pointer;pointer-events:auto;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:3px 3px 7px rgba(163,177,198,0.45),-3px -3px 7px rgba(255,255,255,0.68);transition:transform 0.2s ease,color 0.25s ease,background 0.25s ease,box-shadow 0.25s ease;}',
      '.rja3d-reset-btn:hover{transform:scale(1.07);color:#d9486b;}',
      '.rja3d-reset-btn:active{transform:scale(0.95);}',
      '.rja3d-stage.rja3d-dark .rja3d-reset-btn{background:rgba(28,34,43,0.56);color:#5eead4;box-shadow:3px 3px 8px rgba(8,12,18,0.62),-2px -2px 6px rgba(51,65,85,0.34);}',
      '.rja3d-stage.rja3d-dark .rja3d-reset-btn:hover{color:#fda4af;}',
      '.rja3d-fallback{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:16px;color:#247870;font-size:13px;gap:8px;}',
      '.rja3d-stage.rja3d-dark .rja3d-fallback{color:#5eead4;}'
    ].join('\n');
    document.head.appendChild(style);
  }

  /* =========================================================================
   * 1. Lightweight 3D Math Utilities (Zero Dependencies)
   * ========================================================================= */
  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function wrapAngle(a) {
    var twoPi = Math.PI * 2;
    a = ((a + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
    return a;
  }

  function shortestAngleDiff(from, to) {
    return wrapAngle(to - from);
  }

  function v3Sub(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }

  function v3Cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function v3Dot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  function v3Normalize(a) {
    var l = Math.hypot(a[0], a[1], a[2]);
    if (l < 1e-6) return [0, 1, 0];
    return [a[0] / l, a[1] / l, a[2] / l];
  }

  function mat4Multiply(a, b) {
    var out = new Float32Array(16);
    for (var c = 0; c < 4; c++) {
      var b0 = b[c * 4];
      var b1 = b[c * 4 + 1];
      var b2 = b[c * 4 + 2];
      var b3 = b[c * 4 + 3];
      out[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
      out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
      out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
      out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return out;
  }

  function mat4Perspective(fovy, aspect, near, far, isWebGPU) {
    var out = new Float32Array(16);
    var f = 1.0 / Math.tan(fovy * 0.5);
    var nf = 1.0 / (near - far);
    out[0] = f / Math.max(aspect, 0.05);
    out[5] = f;
    out[11] = -1.0;
    if (isWebGPU) {
      out[10] = far * nf;
      out[14] = far * near * nf;
    } else {
      out[10] = (far + near) * nf;
      out[14] = 2.0 * far * near * nf;
    }
    return out;
  }

  function mat4LookAt(eye, target, up) {
    var zAxis = v3Normalize(v3Sub(eye, target));
    var xAxis = v3Normalize(v3Cross(up, zAxis));
    var yAxis = v3Cross(zAxis, xAxis);
    var out = new Float32Array(16);
    out[0] = xAxis[0]; out[4] = xAxis[1]; out[8] = xAxis[2]; out[12] = -v3Dot(xAxis, eye);
    out[1] = yAxis[0]; out[5] = yAxis[1]; out[9] = yAxis[2]; out[13] = -v3Dot(yAxis, eye);
    out[2] = zAxis[0]; out[6] = zAxis[1]; out[10] = zAxis[2]; out[14] = -v3Dot(zAxis, eye);
    out[3] = 0; out[7] = 0; out[11] = 0; out[15] = 1;
    return out;
  }

  function mat4FromYawPitch(yaw, pitch) {
    var cy = Math.cos(yaw);
    var sy = Math.sin(yaw);
    var cp = Math.cos(pitch);
    var sp = Math.sin(pitch);
    // R = Rx(pitch) * Ry(yaw)
    var out = new Float32Array(16);
    out[0] = cy;
    out[1] = sp * sy;
    out[2] = -cp * sy;
    out[3] = 0;

    out[4] = 0;
    out[5] = cp;
    out[6] = sp;
    out[7] = 0;

    out[8] = sy;
    out[9] = -sp * cy;
    out[10] = cp * cy;
    out[11] = 0;

    out[12] = 0;
    out[13] = 0;
    out[14] = 0;
    out[15] = 1;
    return out;
  }

  function inverseRotatePoint(p, yaw, pitch) {
    // Inverse of Rx(pitch) * Ry(yaw) is Ry(-yaw) * Rx(-pitch)
    var cp = Math.cos(-pitch);
    var sp = Math.sin(-pitch);
    var y1 = p[1] * cp - p[2] * sp;
    var z1 = p[1] * sp + p[2] * cp;
    var x1 = p[0];

    var cy = Math.cos(-yaw);
    var sy = Math.sin(-yaw);
    return [
      x1 * cy + z1 * sy,
      y1,
      -x1 * sy + z1 * cy
    ];
  }

  function smoothstep(e0, e1, x) {
    var t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  /* =========================================================================
   * 2. Procedural 3D Anatomy Geometry Builder (16 floats/vertex = 64 bytes)
   *    loc0: pos.xyz, organId (0=glass, 1..8=organs)
   *    loc1: norm.xyz, subPart (0=primary, 1=secondary, 2=translucent/overlay)
   *    loc2: color.rgb, baseAlpha
   *    loc3: flowU, radialV, localPhase, extraFlag
   * ========================================================================= */
  function createAnatomyGeometry() {
    var vertices = [];
    var batches = {
      solid: [],
      translucent: [],
      glass: []
    };
    var pickTargets = [];

    function pushVertex(px, py, pz, organId, nx, ny, nz, subPart, r, g, b, alpha, flowU, radialV, phase, extra) {
      var idx = vertices.length / 16;
      vertices.push(
        px, py, pz, organId,
        nx, ny, nz, subPart,
        r, g, b, alpha,
        flowU, radialV, phase, extra
      );
      return idx;
    }

    function recomputeSmoothNormals(startVert, vertCount, idxArr, startIdx) {
      var i;
      for (i = 0; i < vertCount; i++) {
        var b = (startVert + i) * 16;
        vertices[b + 4] = 0;
        vertices[b + 5] = 0;
        vertices[b + 6] = 0;
      }
      for (i = startIdx; i < idxArr.length; i += 3) {
        var i0 = idxArr[i] * 16;
        var i1 = idxArr[i + 1] * 16;
        var i2 = idxArr[i + 2] * 16;
        var e1x = vertices[i1] - vertices[i0];
        var e1y = vertices[i1 + 1] - vertices[i0 + 1];
        var e1z = vertices[i1 + 2] - vertices[i0 + 2];
        var e2x = vertices[i2] - vertices[i0];
        var e2y = vertices[i2 + 1] - vertices[i0 + 1];
        var e2z = vertices[i2 + 2] - vertices[i0 + 2];
        var nx = e1y * e2z - e1z * e2y;
        var ny = e1z * e2x - e1x * e2z;
        var nz = e1x * e2y - e1y * e2x;
        vertices[i0 + 4] += nx; vertices[i0 + 5] += ny; vertices[i0 + 6] += nz;
        vertices[i1 + 4] += nx; vertices[i1 + 5] += ny; vertices[i1 + 6] += nz;
        vertices[i2 + 4] += nx; vertices[i2 + 5] += ny; vertices[i2 + 6] += nz;
      }
      for (i = 0; i < vertCount; i++) {
        var vb = (startVert + i) * 16;
        var lx = vertices[vb + 4];
        var ly = vertices[vb + 5];
        var lz = vertices[vb + 6];
        var len = Math.hypot(lx, ly, lz);
        if (len > 1e-6) {
          vertices[vb + 4] = lx / len;
          vertices[vb + 5] = ly / len;
          vertices[vb + 6] = lz / len;
        } else {
          vertices[vb + 4] = 0;
          vertices[vb + 5] = 1;
          vertices[vb + 6] = 0;
        }
      }
    }

    function addOrganicSphere(batchName, segU, segV, organId, subPart, baseColor, baseAlpha, deformFn, phase, extra) {
      var idxArr = batches[batchName];
      var startVert = vertices.length / 16;
      var startIdx = idxArr.length;
      var r, c;
      for (r = 0; r <= segV; r++) {
        var v = r / segV;
        var phi = v * Math.PI;
        var sinPhi = Math.sin(phi);
        var cosPhi = Math.cos(phi);
        for (c = 0; c <= segU; c++) {
          var u = c / segU;
          var theta = u * Math.PI * 2.0;
          var sx = sinPhi * Math.cos(theta);
          var sy = cosPhi;
          var sz = sinPhi * Math.sin(theta);
          var res = deformFn(sx, sy, sz, u, v);
          var col = res.color || baseColor;
          var alp = res.alpha !== undefined ? res.alpha : baseAlpha;
          var flow = res.flowU !== undefined ? res.flowU : v;
          var rad = res.radialV !== undefined ? res.radialV : u;
          pushVertex(
            res.x, res.y, res.z, organId,
            sx, sy, sz, subPart,
            col[0], col[1], col[2], alp,
            flow, rad, phase || 0, extra || 0
          );
        }
      }
      var stride = segU + 1;
      for (r = 0; r < segV; r++) {
        for (c = 0; c < segU; c++) {
          var a = startVert + r * stride + c;
          var b = a + stride;
          var d = b + 1;
          var e = a + 1;
          idxArr.push(a, e, b);
          idxArr.push(e, d, b);
        }
      }
      recomputeSmoothNormals(startVert, (segV + 1) * (segU + 1), idxArr, startIdx);
    }

    function addTube(batchName, points, radiusFn, segRadial, organId, subPart, baseColor, baseAlpha, opts) {
      opts = opts || {};
      var idxArr = batches[batchName];
      var startVert = vertices.length / 16;
      var startIdx = idxArr.length;
      var nPts = points.length;
      if (nPts < 2) return;

      var tangents = [];
      var i;
      for (i = 0; i < nPts; i++) {
        var prev = points[Math.max(0, i - 1)];
        var next = points[Math.min(nPts - 1, i + 1)];
        tangents.push(v3Normalize(v3Sub(next, prev)));
      }

      // Parallel transport (Bishop frame) to avoid twists
      var ref = Math.abs(tangents[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      var normal = v3Normalize(v3Cross(ref, tangents[0]));
      var binormal = v3Cross(tangents[0], normal);

      var rings = [];
      for (i = 0; i < nPts; i++) {
        if (i > 0) {
          var tPrev = tangents[i - 1];
          var tCurr = tangents[i];
          var axis = v3Cross(tPrev, tCurr);
          var axisLen = Math.hypot(axis[0], axis[1], axis[2]);
          if (axisLen > 1e-5) {
            var ax = [axis[0] / axisLen, axis[1] / axisLen, axis[2] / axisLen];
            var dotT = clamp(v3Dot(tPrev, tCurr), -1, 1);
            var ang = Math.acos(dotT);
            var cA = Math.cos(ang);
            var sA = Math.sin(ang);
            // Rodrigues rotation on normal
            var axN = v3Cross(ax, normal);
            var axDotN = v3Dot(ax, normal);
            normal = v3Normalize([
              normal[0] * cA + axN[0] * sA + ax[0] * axDotN * (1 - cA),
              normal[1] * cA + axN[1] * sA + ax[1] * axDotN * (1 - cA),
              normal[2] * cA + axN[2] * sA + ax[2] * axDotN * (1 - cA)
            ]);
          }
          binormal = v3Normalize(v3Cross(tCurr, normal));
        }
        rings.push([normal.slice(), binormal.slice()]);
      }

      var scaleZ = opts.scaleZ !== undefined ? opts.scaleZ : 1.0;
      var flowStart = opts.flowStart !== undefined ? opts.flowStart : 0.0;
      var flowEnd = opts.flowEnd !== undefined ? opts.flowEnd : 1.0;
      var phase = opts.phase || 0.0;
      var extra = opts.extra || 0.0;

      for (i = 0; i < nPts; i++) {
        var t = i / (nPts - 1);
        var pt = points[i];
        var rad = typeof radiusFn === 'function' ? radiusFn(t, i) : radiusFn;
        var alp = opts.alphaFn ? opts.alphaFn(t) : baseAlpha;
        var col = opts.colorFn ? opts.colorFn(t) : baseColor;
        var flowU = flowStart + (flowEnd - flowStart) * t;
        var nVec = rings[i][0];
        var bVec = rings[i][1];

        for (var j = 0; j <= segRadial; j++) {
          var u = j / segRadial;
          var ang = u * Math.PI * 2.0;
          var ca = Math.cos(ang);
          var sa = Math.sin(ang) * scaleZ;
          var nx = nVec[0] * ca + bVec[0] * sa;
          var ny = nVec[1] * ca + bVec[1] * sa;
          var nz = nVec[2] * ca + bVec[2] * sa;
          var nl = Math.hypot(nx, ny, nz) || 1;
          pushVertex(
            pt[0] + nx * rad,
            pt[1] + ny * rad,
            pt[2] + nz * rad,
            organId,
            nx / nl, ny / nl, nz / nl,
            subPart,
            col[0], col[1], col[2], alp,
            flowU, u, phase, extra
          );
        }
      }

      var stride = segRadial + 1;
      for (i = 0; i < nPts - 1; i++) {
        for (var j = 0; j < segRadial; j++) {
          var a = startVert + i * stride + j;
          var b = a + stride;
          var c = b + 1;
          var d = a + 1;
          idxArr.push(a, b, d);
          idxArr.push(d, b, c);
        }
      }

      if (opts.capEnds) {
        // Soft hemisphere cap at start and end
        var firstPt = points[0];
        var firstT = tangents[0];
        var capA = pushVertex(
          firstPt[0] - firstT[0] * 0.004,
          firstPt[1] - firstT[1] * 0.004,
          firstPt[2] - firstT[2] * 0.004,
          organId,
          -firstT[0], -firstT[1], -firstT[2],
          subPart,
          baseColor[0], baseColor[1], baseColor[2],
          opts.alphaFn ? opts.alphaFn(0) : baseAlpha,
          flowStart, 0.5, phase, extra
        );
        for (var j0 = 0; j0 < segRadial; j0++) {
          idxArr.push(capA, startVert + j0 + 1, startVert + j0);
        }
        var lastPt = points[nPts - 1];
        var lastT = tangents[nPts - 1];
        var lastRing = startVert + (nPts - 1) * stride;
        var capB = pushVertex(
          lastPt[0] + lastT[0] * 0.004,
          lastPt[1] + lastT[1] * 0.004,
          lastPt[2] + lastT[2] * 0.004,
          organId,
          lastT[0], lastT[1], lastT[2],
          subPart,
          baseColor[0], baseColor[1], baseColor[2],
          opts.alphaFn ? opts.alphaFn(1) : baseAlpha,
          flowEnd, 0.5, phase, extra
        );
        for (var j1 = 0; j1 < segRadial; j1++) {
          idxArr.push(capB, lastRing + j1, lastRing + j1 + 1);
        }
      }

      if (opts.recomputeNormals) {
        recomputeSmoothNormals(startVert, nPts * stride, idxArr, startIdx);
      }
    }

    function addTorusRing(batchName, center, majorR, minorR, segMajor, segMinor, rotX, rotY, organId, subPart, color, alpha, phase, extra) {
      var idxArr = batches[batchName];
      var startVert = vertices.length / 16;
      var cx = Math.cos(rotX), sx = Math.sin(rotX);
      var cy = Math.cos(rotY), sy = Math.sin(rotY);

      function rotVec(x, y, z) {
        var y1 = y * cx - z * sx;
        var z1 = y * sx + z * cx;
        var x2 = x * cy + z1 * sy;
        var z2 = -x * sy + z1 * cy;
        return [x2, y1, z2];
      }

      for (var i = 0; i <= segMajor; i++) {
        var u = i / segMajor;
        var a = u * Math.PI * 2.0;
        var ca = Math.cos(a), sa = Math.sin(a);
        for (var j = 0; j <= segMinor; j++) {
          var v = j / segMinor;
          var b = v * Math.PI * 2.0;
          var cb = Math.cos(b), sb = Math.sin(b);
          var px = (majorR + minorR * cb) * ca;
          var py = (majorR + minorR * cb) * sa;
          var pz = minorR * sb;
          var nx = cb * ca;
          var ny = cb * sa;
          var nz = sb;
          var rp = rotVec(px, py, pz);
          var rn = rotVec(nx, ny, nz);
          pushVertex(
            center[0] + rp[0], center[1] + rp[1], center[2] + rp[2],
            organId,
            rn[0], rn[1], rn[2],
            subPart,
            color[0], color[1], color[2], alpha,
            u, v, phase || 0, extra || 0
          );
        }
      }
      var stride = segMinor + 1;
      for (var ii = 0; ii < segMajor; ii++) {
        for (var jj = 0; jj < segMinor; jj++) {
          var v0 = startVert + ii * stride + jj;
          var v1 = v0 + stride;
          var v2 = v1 + 1;
          var v3 = v0 + 1;
          idxArr.push(v0, v1, v3);
          idxArr.push(v3, v1, v2);
        }
      }
    }

    function addPickSphere(organId, x, y, z, radius, priority) {
      pickTargets.push({
        organId: organId,
        center: [x, y, z],
        radius: radius,
        priority: priority || 0
      });
    }

    /* -----------------------------------------------------------------------
     * A. GLASS HUMAN BODY SILHOUETTE (organId = 0.0, batch = 'glass')
     * ----------------------------------------------------------------------- */
    var glassCol = [0.68, 0.86, 0.90];

    // A1. Sculpted Head (craniofacial contour)
    addOrganicSphere('glass', 30, 22, 0.0, 0.0, glassCol, 0.24, function (sx, sy, sz, u, v) {
      var rx = 0.142;
      var ry = 0.188;
      var rz = 0.162;
      // Taper jaw slightly in lower front
      if (sy < -0.15) {
        var jawT = clamp((-sy - 0.15) / 0.85, 0, 1);
        rx *= (1.0 - 0.34 * jawT);
        rz *= (1.0 - 0.18 * jawT);
      }
      // Subtle brow & nose bridge ridge
      var faceFront = Math.max(0, sz);
      var noseRidge = Math.exp(-Math.pow(sx / 0.18, 2)) * Math.exp(-Math.pow((sy + 0.05) / 0.24, 2)) * faceFront * 0.024;
      // Subtle orbital sockets for corneas
      var eyeL = Math.exp(-Math.pow((sx - 0.36) / 0.22, 2) - Math.pow((sy - 0.06) / 0.18, 2)) * faceFront;
      var eyeR = Math.exp(-Math.pow((sx + 0.36) / 0.22, 2) - Math.pow((sy - 0.06) / 0.18, 2)) * faceFront;
      var socket = (eyeL + eyeR) * 0.015;
      return {
        x: sx * rx,
        y: 0.845 + sy * ry,
        z: 0.006 + sz * rz + noseRidge - socket,
        flowU: v,
        radialV: 1.0
      };
    }, 0, 0);

    // A2. Sculpted Continuous Torso + Neck + Pelvis Loft
    (function buildTorsoLoft() {
      var slices = [
        // [y, halfWidthX, frontZ, backZ, alphaFade]
        [0.695, 0.066, 0.068, 0.072, 0.22],
        [0.625, 0.070, 0.072, 0.074, 0.24],
        [0.565, 0.108, 0.088, 0.088, 0.25],
        [0.525, 0.235, 0.118, 0.112, 0.26],
        [0.470, 0.338, 0.156, 0.145, 0.27],
        [0.375, 0.312, 0.184, 0.162, 0.27],
        [0.255, 0.285, 0.190, 0.165, 0.27],
        [0.125, 0.256, 0.172, 0.152, 0.26],
        [0.000, 0.226, 0.156, 0.140, 0.25],
        [-0.120, 0.214, 0.152, 0.138, 0.25],
        [-0.245, 0.244, 0.164, 0.154, 0.25],
        [-0.375, 0.268, 0.168, 0.168, 0.24],
        [-0.495, 0.256, 0.154, 0.156, 0.20],
        [-0.575, 0.185, 0.122, 0.122, 0.10]
      ];
      var segR = 36;
      var idxArr = batches.glass;
      var startVert = vertices.length / 16;
      var startIdx = idxArr.length;
      for (var i = 0; i < slices.length; i++) {
        var s = slices[i];
        var v = i / (slices.length - 1);
        var y = s[0], wx = s[1], fz = s[2], bz = s[3], alp = s[4];
        for (var j = 0; j <= segR; j++) {
          var u = j / segR;
          var ang = u * Math.PI * 2.0;
          var ca = Math.cos(ang);
          var sa = Math.sin(ang);
          var rz = sa >= 0 ? fz : bz;
          // Gentle sternum & spine indentation for realism
          var midline = Math.exp(-Math.pow(ca / 0.25, 2));
          var indent = (sa > 0.2 && y > 0.05 && y < 0.45) ? -0.010 * midline : 0;
          var spineGroove = (sa < -0.2 && y > -0.35 && y < 0.48) ? 0.012 * midline : 0;
          var px = ca * wx;
          var pz = sa * rz + indent + spineGroove;
          pushVertex(
            px, y, pz, 0.0,
            ca, 0, sa, 0.0,
            glassCol[0], glassCol[1], glassCol[2], alp,
            v, u, 0.0, 0.0
          );
        }
      }
      var stride = segR + 1;
      for (var r = 0; r < slices.length - 1; r++) {
        for (var c = 0; c < segR; c++) {
          var a = startVert + r * stride + c;
          var b = a + stride;
          var d = b + 1;
          var e = a + 1;
          idxArr.push(a, e, b);
          idxArr.push(e, d, b);
        }
      }
      recomputeSmoothNormals(startVert, slices.length * stride, idxArr, startIdx);
    })();

    // A3. Left & Right Glass Arms (gracefully tapered, compact width)
    [-1, 1].forEach(function (side) {
      var armPts = [];
      var steps = 16;
      for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var x = side * (0.315 + 0.088 * Math.sin(t * Math.PI * 0.72) + 0.042 * t);
        var y = 0.465 - t * 0.84;
        var z = -0.010 + 0.040 * t * t;
        armPts.push([x, y, z]);
      }
      addTube('glass', armPts, function (t) {
        return 0.072 * (1.0 - 0.34 * t) + 0.010 * Math.exp(-Math.pow(t / 0.22, 2));
      }, 16, 0.0, 0.0, glassCol, 0.20, {
        alphaFn: function (t) {
          return 0.22 * (1.0 - smoothstep(0.65, 1.0, t));
        }
      });
    });

    // A4. Left & Right Upper Thighs (soft glass fade downward)
    [-1, 1].forEach(function (side) {
      var legPts = [];
      var steps = 12;
      for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        legPts.push([side * (0.132 + 0.018 * t), -0.455 - t * 0.47, 0.004 - 0.012 * t]);
      }
      addTube('glass', legPts, function (t) {
        return 0.106 * (1.0 - 0.24 * t);
      }, 18, 0.0, 0.0, glassCol, 0.20, {
        alphaFn: function (t) {
          return 0.22 * (1.0 - smoothstep(0.45, 1.0, t));
        }
      });
    });

    /* -----------------------------------------------------------------------
     * 1. HEART (organId = 1.0) — Anatomical left (+X), anterior chest + Aorta
     * ----------------------------------------------------------------------- */
    var heartColor = [0.85, 0.21, 0.36];
    var aortaColor = [0.76, 0.16, 0.30];

    // 1A. Sculpted Heart Ventricles & Atria (tilted apex toward +X, -Y, +Z)
    addOrganicSphere('solid', 28, 22, 1.0, 0.0, heartColor, 0.96, function (sx, sy, sz, u, v) {
      // Base ovoid
      var rx = 0.078, ry = 0.098, rz = 0.074;
      var x = sx * rx;
      var y = sy * ry;
      var z = sz * rz;
      // Taper lower half toward pointed cardiac apex
      if (sy < 0) {
        var tApex = -sy;
        x = x * (1.0 - 0.45 * tApex) + 0.036 * tApex;
        z = z * (1.0 - 0.38 * tApex) + 0.020 * tApex;
      } else {
        // Subtle atrial bulge at top
        x += 0.012 * Math.sin(u * Math.PI * 2.0) * sy;
      }
      // Subtle coronary sulcus groove
      var groove = 1.0 - 0.055 * Math.exp(-Math.pow((sy - 0.15 + sx * 0.25) / 0.16, 2));
      return {
        x: 0.044 + x * groove,
        y: 0.245 + y * groove,
        z: 0.058 + z * groove,
        flowU: clamp(1.0 - v, 0, 1),
        radialV: u
      };
    }, 0.0, 0.0);

    // 1B. Aortic Arch & Descending Thoracic Aorta (subPart = 1.0)
    (function buildAorta() {
      var pts = [
        [0.036, 0.295, 0.055],
        [0.020, 0.355, 0.052],
        [0.014, 0.402, 0.036],
        [0.032, 0.422, 0.010],
        [0.054, 0.404, -0.018],
        [0.046, 0.340, -0.038],
        [0.026, 0.235, -0.048],
        [0.014, 0.125, -0.048]
      ];
      addTube('solid', pts, function (t) {
        return 0.023 * (1.0 - 0.24 * t);
      }, 14, 1.0, 1.0, aortaColor, 0.94, {
        capEnds: true,
        flowStart: 0.0,
        flowEnd: 1.0
      });

      // Superior Vena Cava (subtle blue-rose companion vessel on right of aorta)
      var svcPts = [
        [-0.012, 0.295, 0.044],
        [-0.024, 0.365, 0.038],
        [-0.030, 0.425, 0.032]
      ];
      addTube('solid', svcPts, 0.015, 10, 1.0, 1.0, [0.44, 0.36, 0.62], 0.90, {
        capEnds: true,
        flowStart: 0.15,
        flowEnd: 0.65
      });
    })();

    addPickSphere(1, 0.048, 0.245, 0.058, 0.105, 0.04);
    addPickSphere(1, 0.028, 0.385, 0.032, 0.062, 0.02);

    /* -----------------------------------------------------------------------
     * 2. LUNGS (organId = 2.0) — Bilateral Lobes + Trachea & Bronchi
     * ----------------------------------------------------------------------- */
    var lungColor = [0.22, 0.64, 0.66];
    var tracheaColor = [0.36, 0.78, 0.78];

    // 2A. Right Lung (-X, slightly broader & shorter above liver) & Left Lung (+X, cardiac notch)
    [-1, 1].forEach(function (side) {
      addOrganicSphere('solid', 26, 22, 2.0, 0.0, lungColor, 0.88, function (sx, sy, sz, u, v) {
        var rx = side < 0 ? 0.104 : 0.096;
        var ry = side < 0 ? 0.188 : 0.194;
        var rz = 0.105;

        // Taper apex smoothly at top, flatten diaphragmatic base at bottom
        var topTaper = sy > 0 ? (1.0 - 0.56 * sy * sy) : (1.0 + 0.06 * (-sy));
        var x = sx * rx * topTaper;
        var y = sy * ry;
        var z = sz * rz * (1.0 - 0.35 * Math.max(0, sy));

        if (sy < -0.55) {
          var baseFlat = clamp((-sy - 0.55) / 0.45, 0, 1);
          y += baseFlat * 0.036;
        }

        // Concave medial face hugging the heart
        var medial = sx * (-side);
        if (medial > 0.15) {
          var notchStrength = side > 0 ? 0.052 : 0.026;
          var notchY = Math.exp(-Math.pow((sy + 0.18) / 0.52, 2));
          x += side * medial * notchStrength * notchY;
        }

        // Subtle interlobar fissure indent
        var fissure = 1.0 - 0.035 * Math.exp(-Math.pow((sy - 0.04 + sz * 0.35) / 0.12, 2));
        var centerX = side * 0.144;
        var centerY = side < 0 ? 0.285 : 0.278;

        return {
          x: centerX + x * fissure,
          y: centerY + y,
          z: 0.008 + z * fissure,
          flowU: v, // 0 at apex -> 1 at base
          radialV: side > 0 ? 1.0 : -1.0 // sign encodes side for lateral breathing expansion!
        };
      }, side > 0 ? 0.12 : 0.0, 0.0);
    });

    // 2B. Trachea & Left/Right Main Bronchi (subPart = 1.0)
    addTube('solid', [
      [0.0, 0.585, 0.008],
      [0.0, 0.485, 0.008],
      [0.0, 0.382, 0.006]
    ], function (t) {
      return 0.021 + 0.002 * Math.sin(t * 48.0); // subtle tracheal cartilage rings
    }, 14, 2.0, 1.0, tracheaColor, 0.92, {
      capEnds: true,
      flowStart: 0.0,
      flowEnd: 0.42
    });

    [-1, 1].forEach(function (side) {
      addTube('solid', [
        [0.0, 0.384, 0.006],
        [side * 0.055, 0.342, 0.006],
        [side * 0.105, 0.305, 0.008]
      ], function (t) {
        return 0.017 * (1.0 - 0.28 * t);
      }, 10, 2.0, 1.0, tracheaColor, 0.90, {
        capEnds: true,
        flowStart: 0.40,
        flowEnd: 0.72
      });
    });

    addPickSphere(2, -0.148, 0.295, 0.015, 0.125, 0.0);
    addPickSphere(2, 0.148, 0.285, 0.015, 0.122, 0.0);
    addPickSphere(2, 0.0, 0.475, 0.008, 0.050, 0.01);

    /* -----------------------------------------------------------------------
     * 3. LIVER (organId = 3.0) — Right Upper Quadrant (-X) tapering across midline
     * ----------------------------------------------------------------------- */
    var liverColor = [0.66, 0.27, 0.18];

    addOrganicSphere('solid', 30, 22, 3.0, 0.0, liverColor, 0.95, function (sx, sy, sz, u, v) {
      // Wedge shape: thick on anatomical right (-X), tapering thinly toward anatomical left (+X)
      var normX = (sx + 1.0) * 0.5; // 0 = far right (-X), 1 = left tip (+X)
      var wedgeH = 1.0 - 0.70 * Math.pow(normX, 1.25);
      var wedgeD = 1.0 - 0.48 * Math.pow(normX, 1.35);

      var x = -0.068 + sx * 0.142;
      var y = 0.048 + sy * 0.088 * wedgeH + normX * 0.036;
      var z = 0.048 + sz * 0.076 * wedgeD;

      // Smooth domed superior surface under diaphragm, slightly concave visceral underside
      if (sy < 0) {
        y += 0.016 * (1.0 - normX) * Math.max(0, -sz);
      }
      // Subtle falciform division notch
      var falci = Math.exp(-Math.pow((normX - 0.62) / 0.07, 2)) * Math.max(0, sz) * 0.012;

      return {
        x: x,
        y: y,
        z: z - falci,
        flowU: normX, // metabolic amber wave flows from right lobe across left lobe
        radialV: v
      };
    }, 0.0, 0.0);

    addPickSphere(3, -0.118, 0.038, 0.052, 0.105, 0.02);
    addPickSphere(3, -0.020, 0.065, 0.056, 0.072, 0.01);

    /* -----------------------------------------------------------------------
     * 4. KIDNEYS (organId = 4.0) — Retroperitoneal Pair (-Z) + Bilateral Ureters
     * ----------------------------------------------------------------------- */
    var kidneyColor = [0.56, 0.25, 0.28];
    var ureterColor = [0.76, 0.68, 0.42];

    [-1, 1].forEach(function (side) {
      // Right kidney (-X) sits slightly lower than Left kidney (+X) due to liver
      var ky = side < 0 ? -0.105 : -0.072;
      var kx = side * 0.106;
      var kz = -0.074;

      addOrganicSphere('solid', 22, 18, 4.0, 0.0, kidneyColor, 0.96, function (sx, sy, sz, u, v) {
        // Classic kidney bean contour: convex lateral, indented medial hilum
        var x = sx * 0.044;
        var y = sy * 0.068;
        var z = sz * 0.034;

        // Curve bean around medial hilum
        var medialFace = sx * (-side);
        var hilumIndent = Math.max(0, medialFace) * Math.exp(-Math.pow(sy / 0.48, 2)) * 0.024;
        x += side * hilumIndent;
        // Slight outward arch on upper & lower poles
        x -= side * 0.010 * (1.0 - sy * sy);

        // Slight anatomical tilt
        var tilt = side * 0.18;
        var rx = x * Math.cos(tilt) - y * Math.sin(tilt);
        var ry = x * Math.sin(tilt) + y * Math.cos(tilt);

        return {
          x: kx + rx,
          y: ky + ry,
          z: kz + z,
          flowU: v,
          radialV: side > 0 ? 1.0 : -1.0
        };
      }, side > 0 ? 0.35 : 0.0, 0.0);

      // Ureter descending from renal hilum to pelvic bladder level (subPart = 1.0)
      var ureterPts = [
        [kx - side * 0.022, ky - 0.008, kz + 0.010],
        [kx - side * 0.034, ky - 0.085, kz + 0.022],
        [side * 0.062, -0.275, -0.038],
        [side * 0.052, -0.375, -0.012],
        [side * 0.032, -0.445, 0.020]
      ];
      addTube('solid', ureterPts, 0.0075, 10, 4.0, 1.0, ureterColor, 0.92, {
        capEnds: true,
        flowStart: 0.0,
        flowEnd: 1.0,
        phase: side > 0 ? 0.35 : 0.0
      });

      addPickSphere(4, kx, ky, kz, 0.082, 0.03);
      addPickSphere(4, side * 0.064, -0.29, -0.035, 0.044, 0.0);
    });

    /* -----------------------------------------------------------------------
     * 5. PANCREAS (organId = 5.0) — Head-Body-Tail Gland + Pancreatic Duct
     * ----------------------------------------------------------------------- */
    var pancreasColor = [0.82, 0.64, 0.36];
    var ductColor = [0.78, 0.58, 0.96];

    var pancreasSpine = [
      [-0.060, -0.082, -0.008],
      [-0.036, -0.068, 0.004],
      [0.006, -0.054, 0.012],
      [0.052, -0.040, 0.004],
      [0.098, -0.022, -0.010],
      [0.138, -0.004, -0.024]
    ];

    // Lobulated gland body
    addTube('solid', pancreasSpine, function (t) {
      // Thick head at t=0, tapers to slender tail at t=1, with lobular texture
      var baseR = 0.034 * (1.0 - 0.58 * t) + 0.006 * Math.exp(-Math.pow(t / 0.22, 2));
      return baseR + 0.003 * Math.sin(t * 36.0);
    }, 16, 5.0, 0.0, pancreasColor, 0.95, {
      scaleZ: 0.72,
      capEnds: true,
      recomputeNormals: true,
      flowStart: 0.0,
      flowEnd: 1.0
    });

    // Central pancreatic duct glowing filament slightly anterior (subPart = 1.0)
    var ductPts = pancreasSpine.map(function (p) {
      return [p[0], p[1], p[2] + 0.018];
    });
    addTube('translucent', ductPts, function (t) {
      return 0.008 * (1.0 - 0.38 * t);
    }, 8, 5.0, 1.0, ductColor, 0.85, {
      capEnds: true,
      flowStart: 0.0,
      flowEnd: 1.0
    });

    addPickSphere(5, -0.025, -0.062, 0.006, 0.058, 0.05);
    addPickSphere(5, 0.062, -0.036, -0.002, 0.056, 0.05);

    /* -----------------------------------------------------------------------
     * 6. SMALL INTESTINE (organId = 6.0) — Continuous 3D Coiled Peristaltic Tube
     * ----------------------------------------------------------------------- */
    var intestineColor = [0.84, 0.50, 0.42];
    (function buildSmallIntestine() {
      var pts = [];
      var nSamples = 170;
      for (var i = 0; i <= nSamples; i++) {
        var t = i / nSamples; // 0 = duodenum/jejunum top -> 1 = ileum lower right
        // 6.5 smooth horizontal serpentine loops descending across central abdomen
        var loops = 6.5;
        var waveX = Math.sin(t * Math.PI * 2.0 * loops);
        // Taper horizontal envelope to fit naturally inside abdominal & pelvic cavity
        var envX = 0.132 * (0.78 + 0.28 * Math.sin(t * Math.PI)) * (1.0 - 0.18 * t);
        var x = waveX * envX;
        var y = -0.145 - t * 0.245 + 0.012 * Math.cos(t * Math.PI * 2.0 * loops * 2.0);
        // 3D depth weaving so loops nest naturally without flattening
        var z = 0.056 + 0.026 * Math.cos(t * Math.PI * 2.0 * loops + 0.45) - 0.018 * t;
        pts.push([x, y, z]);
      }

      addTube('solid', pts, function (t) {
        return 0.0205 * (1.0 - 0.12 * t);
      }, 12, 6.0, 0.0, intestineColor, 0.95, {
        capEnds: true,
        flowStart: 0.0,
        flowEnd: 1.0
      });

      addPickSphere(6, 0.0, -0.255, 0.055, 0.125, 0.01);
      addPickSphere(6, -0.085, -0.265, 0.048, 0.085, 0.01);
      addPickSphere(6, 0.085, -0.265, 0.048, 0.085, 0.01);
    })();

    /* -----------------------------------------------------------------------
     * 7. CORNEAS (organId = 7.0) — Bilateral Corneal Domes + Refractive Rings
     * ----------------------------------------------------------------------- */
    var corneaColor = [0.32, 0.82, 0.98];
    var corneaRingColor = [0.68, 0.95, 1.0];

    [-1, 1].forEach(function (side) {
      var cx = side * 0.054;
      var cy = 0.858;
      var cz = 0.146;

      // Crystalline Corneal Dome + Iris Core
      addOrganicSphere('translucent', 18, 14, 7.0, 0.0, corneaColor, 0.92, function (sx, sy, sz, u, v) {
        return {
          x: cx + sx * 0.022,
          y: cy + sy * 0.022,
          z: cz + sz * 0.016,
          flowU: Math.hypot(sx, sy),
          radialV: u
        };
      }, side > 0 ? 0.0 : 0.0, 0.0);

      // Concentric Optical Refractive Halo Ring (subPart = 1.0)
      addTorusRing('translucent', [cx, cy, cz + 0.014], 0.027, 0.0036, 24, 8, 0.0, side * 0.14, 7.0, 1.0, corneaRingColor, 0.88, 0.0, side);

      addPickSphere(7, cx, cy, cz + 0.01, 0.056, 0.08);
    });

    /* -----------------------------------------------------------------------
     * 8. HEART VALVES, BONE & TISSUE (organId = 8.0)
     *    subPart 0.0 = Cardiac Valve Ring & Leaflets
     *    subPart 1.0 = Skeletal Bone Structures (Sternum, Clavicles, Humerus, Femur, Spine)
     * ----------------------------------------------------------------------- */
    var valveColor = [0.96, 0.62, 0.72];
    var boneColor = [0.88, 0.87, 0.82];

    // 8A. Cardiac Valve Ring (Aortic/Mitral plane) — pulses rhythmically with heartbeat
    addTorusRing('translucent', [0.036, 0.278, 0.072], 0.030, 0.0055, 24, 8, 0.55, -0.35, 8.0, 0.0, valveColor, 0.92, 0.0, 0.0);
    addOrganicSphere('translucent', 16, 12, 8.0, 0.0, [1.0, 0.82, 0.86], 0.86, function (sx, sy, sz, u, v) {
      // Tri-leaflet valve cusp sparkle inside ring
      var cusp = 1.0 + 0.25 * Math.cos(u * Math.PI * 6.0);
      return {
        x: 0.036 + sx * 0.017 * cusp,
        y: 0.278 + sy * 0.012,
        z: 0.074 + sz * 0.017 * cusp,
        flowU: Math.hypot(sx, sz),
        radialV: u
      };
    }, 0.0, 0.0);

    // 8B. Sternum (breastbone)
    addTube('solid', [
      [0.0, 0.468, 0.128],
      [0.0, 0.365, 0.156],
      [0.0, 0.245, 0.160],
      [0.0, 0.165, 0.146]
    ], function (t) {
      return 0.020 - 0.006 * t;
    }, 10, 8.0, 1.0, boneColor, 0.82, {
      scaleZ: 0.42,
      capEnds: true,
      flowStart: 0.55,
      flowEnd: 0.75
    });

    // 8C. Left & Right Clavicles (collarbones)
    [-1, 1].forEach(function (side) {
      addTube('solid', [
        [side * 0.024, 0.482, 0.118],
        [side * 0.125, 0.496, 0.104],
        [side * 0.235, 0.492, 0.068],
        [side * 0.312, 0.482, 0.022]
      ], 0.012, 10, 8.0, 1.0, boneColor, 0.84, {
        capEnds: true,
        flowStart: 0.72,
        flowEnd: 0.92
      });

      // Humerus (upper arm bone)
      addTube('solid', [
        [side * 0.326, 0.455, 0.002],
        [side * 0.362, 0.265, 0.000],
        [side * 0.392, 0.045, 0.008],
        [side * 0.415, -0.175, 0.018]
      ], function (t) {
        var ep = 0.007 * (Math.exp(-Math.pow(t / 0.14, 2)) + Math.exp(-Math.pow((1 - t) / 0.14, 2)));
        return 0.016 + ep;
      }, 10, 8.0, 1.0, boneColor, 0.84, {
        capEnds: true,
        flowStart: 0.50,
        flowEnd: 1.0
      });

      // Upper Femur (thigh bone)
      addTube('solid', [
        [side * 0.132, -0.455, 0.002],
        [side * 0.146, -0.635, -0.002],
        [side * 0.152, -0.825, -0.008]
      ], function (t) {
        var head = 0.012 * Math.exp(-Math.pow(t / 0.18, 2));
        return 0.022 + head;
      }, 10, 8.0, 1.0, boneColor, 0.84, {
        capEnds: true,
        flowStart: 0.0,
        flowEnd: 0.38
      });

      addPickSphere(8, side * 0.368, 0.18, 0.006, 0.072, 0.01);
      addPickSphere(8, side * 0.146, -0.65, -0.004, 0.088, 0.01);
      addPickSphere(8, side * 0.18, 0.492, 0.088, 0.056, 0.02);
    });

    // 8D. Vertebral Column (subtle dorsal spine axis)
    addTube('solid', [
      [0.0, 0.565, -0.068],
      [0.0, 0.345, -0.118],
      [0.0, 0.085, -0.116],
      [0.0, -0.175, -0.098],
      [0.0, -0.425, -0.106]
    ], function (t) {
      return 0.018 + 0.003 * Math.sin(t * 58.0);
    }, 10, 8.0, 1.0, boneColor, 0.78, {
      capEnds: true,
      flowStart: 0.18,
      flowEnd: 0.82
    });

    addPickSphere(8, 0.0, 0.335, 0.156, 0.058, 0.03);
    addPickSphere(8, 0.0, -0.28, -0.105, 0.058, 0.0);

    // Pack unified vertex & index buffers
    var solidOffset = 0;
    var solidCount = batches.solid.length;
    var transOffset = solidCount;
    var transCount = batches.translucent.length;
    var glassOffset = transOffset + transCount;
    var glassCount = batches.glass.length;

    var allIndices = new Uint32Array(solidCount + transCount + glassCount);
    allIndices.set(batches.solid, solidOffset);
    allIndices.set(batches.translucent, transOffset);
    allIndices.set(batches.glass, glassOffset);

    return {
      vertices: new Float32Array(vertices),
      indices: allIndices,
      ranges: {
        solid: { offset: solidOffset, count: solidCount },
        translucent: { offset: transOffset, count: transCount },
        glass: { offset: glassOffset, count: glassCount }
      },
      pickTargets: pickTargets
    };
  }

  /* =========================================================================
   * 3. WGSL Shader (WebGPU Primary — Mobile GPU NaN-Safe, Premultiplied Alpha)
   * ========================================================================= */
  var WGSL_SHADER = /* wgsl */`
struct Uniforms {
  mvp      : mat4x4f,
  model    : mat4x4f,
  camTime  : vec4f,   // xyz = camera world pos, w = time (sec)
  state    : vec4f,   // x = selectedId (0..8), y = soloMode (0/1), z = isDark (0/1), w = hoverId (0..8)
  params   : vec4f,   // x = selectPulse, y = aspect, z = unused, w = unused
};

@group(0) @binding(0) var<uniform> u : Uniforms;

struct VSIn {
  @location(0) posId     : vec4f,
  @location(1) normPart  : vec4f,
  @location(2) colAlpha  : vec4f,
  @location(3) animData  : vec4f,
};

struct VSOut {
  @builtin(position) clipPos : vec4f,
  @location(0) worldPos      : vec3f,
  @location(1) worldNorm     : vec3f,
  @location(2) baseCol       : vec4f,
  @location(3) meta          : vec4f, // x = organId, y = subPart, z = flowU, w = radialV
  @location(4) fxState       : vec4f, // x = pulseIntensity, y = isSelected, z = isHovered, w = phase
};

fn safePow(base : f32, ex : f32) -> f32 {
  return pow(max(base, 0.0001), ex);
}

fn safeNorm(v : vec3f) -> vec3f {
  let l = length(v);
  return select(vec3f(0.0, 1.0, 0.0), v / l, l > 0.0001);
}

fn gauss(x : f32, mu : f32, sig : f32) -> f32 {
  let d = (x - mu) / max(sig, 0.001);
  return exp(-(d * d));
}

@vertex
fn vsMain(in : VSIn) -> VSOut {
  var out : VSOut;
  let t = u.camTime.w;
  let organId = in.posId.w;
  let subPart = in.normPart.w;
  let flowU = in.animData.x;
  let radialV = in.animData.y;
  let phase = in.animData.z;

  let selId = u.state.x;
  let hovId = u.state.w;
  let isSel = select(0.0, 1.0, selId > 0.5 && abs(organId - selId) < 0.25);
  let isHov = select(0.0, 1.0, hovId > 0.5 && abs(organId - hovId) < 0.25);

  var pos = in.posId.xyz;
  var nrm = safeNorm(in.normPart.xyz);
  var pulse = 0.0;

  // Base activity: subtle living idle, amplified clearly when selected
  let amp = 0.24 + 0.76 * isSel + 0.16 * isHov;

  // 1. HEART: 72 BPM Lub-Dub contraction + Aortic pressure wave
  if (abs(organId - 1.0) < 0.25) {
    let beatPhase = fract(t * 1.2); // 72 BPM = 1.2 Hz
    let lub = gauss(beatPhase, 0.14, 0.055);
    let dub = 0.58 * gauss(beatPhase, 0.34, 0.048);
    let beat = lub + dub;
    if (subPart < 0.5) {
      let center = vec3f(0.044, 0.245, 0.058);
      let d = pos - center;
      let scaleBeat = 1.0 + (0.085 * lub + 0.042 * dub) * amp;
      pos = center + d * scaleBeat;
      pulse = beat * amp;
    } else {
      // Blood wave traveling up aortic arch
      let wavePos = fract(t * 1.2 - flowU * 0.42);
      let wave = gauss(wavePos, 0.22, 0.11);
      pos += nrm * (0.0045 * wave * amp);
      pulse = (0.35 * beat + 0.85 * wave) * amp;
    }
  }

  // 2. LUNGS: Inhalation/Exhalation expansion + Bronchial O2 wave
  if (abs(organId - 2.0) < 0.25) {
    let breathRaw = 0.5 - 0.5 * cos(t * 2.05);
    let breath = breathRaw * breathRaw * (3.0 - 2.0 * breathRaw);
    if (subPart < 0.5) {
      let sideSign = select(-1.0, 1.0, radialV >= 0.0);
      let lungCenter = vec3f(sideSign * 0.144, 0.282, 0.008);
      let rel = pos - lungCenter;
      let expand = 1.0 + 0.095 * breath * amp;
      pos = lungCenter + vec3f(rel.x * expand, rel.y * (1.0 + 0.045 * breath * amp), rel.z * (1.0 + 0.085 * breath * amp));
      pos.y -= 0.012 * breath * amp * flowU; // diaphragmatic descent
      pulse = breath * amp;
    } else {
      let o2Wave = gauss(fract(t * 0.65 - flowU * 0.55), 0.35, 0.14);
      pos += nrm * (0.0022 * o2Wave * amp);
      pulse = (0.45 * breath + 0.75 * o2Wave) * amp;
    }
  }

  // 3. LIVER: Gentle diaphragmatic motion + Amber metabolic wave
  if (abs(organId - 3.0) < 0.25) {
    let breath = 0.5 - 0.5 * cos(t * 2.05);
    let metaWave = 0.5 + 0.5 * sin(flowU * 7.5 - t * 3.1);
    pos.y -= 0.006 * breath * amp;
    pos += nrm * (0.0038 * metaWave * amp);
    pulse = metaWave * amp;
  }

  // 4. KIDNEYS: Renal filtration pulse + Ureter transport wave
  if (abs(organId - 4.0) < 0.25) {
    let filtWave = 0.5 + 0.5 * sin(flowU * 6.0 - t * 3.2 + phase * 6.2831);
    if (subPart < 0.5) {
      pos += nrm * (0.0036 * filtWave * amp);
      pulse = filtWave * amp;
    } else {
      let dropWave = gauss(fract(t * 0.85 - flowU * 0.85 + phase), 0.25, 0.10);
      pos += nrm * (0.0038 * dropWave * amp);
      pulse = dropWave * amp;
    }
  }

  // 5. PANCREAS: Pulsing insulin secretion along pancreatic duct
  if (abs(organId - 5.0) < 0.25) {
    let insPulse = gauss(fract(t * 0.95 - (1.0 - flowU) * 0.65), 0.30, 0.11);
    let blink = 0.5 + 0.5 * sin(t * 5.2 + flowU * 8.0);
    let combined = clamp(insPulse * 0.85 + blink * 0.35, 0.0, 1.2);
    pos += nrm * (0.0038 * combined * amp);
    pulse = combined * amp;
  }

  // 6. SMALL INTESTINE: True 3D Peristaltic traveling contraction wave
  if (abs(organId - 6.0) < 0.25) {
    let periA = sin(flowU * 30.0 - t * 4.2);
    let periB = gauss(fract(flowU * 2.5 - t * 0.55), 0.5, 0.14);
    let radialShift = (0.0046 * periA + 0.0042 * periB) * amp;
    pos += nrm * radialShift;
    pulse = clamp(0.45 + 0.45 * periA + 0.65 * periB, 0.0, 1.3) * amp;
  }

  // 7. CORNEAS: Optical focus accommodation + Concentric refraction pulse
  if (abs(organId - 7.0) < 0.25) {
    let focus = 0.5 + 0.5 * sin(t * 2.8);
    if (subPart < 0.5) {
      pos.z += 0.0045 * focus * amp;
      pulse = focus * amp;
    } else {
      let ringScale = 1.0 + 0.18 * focus * amp;
      let sideSign = select(-1.0, 1.0, in.animData.w >= 0.0);
      let eyeCenter = vec3f(sideSign * 0.054, 0.858, 0.160);
      pos = eyeCenter + (pos - eyeCenter) * ringScale;
      pulse = (0.4 + 0.8 * focus) * amp;
    }
  }

  // 8. HEART VALVES, BONE & TISSUE: Valve heartbeat rhythm + Bone regeneration wave
  if (abs(organId - 8.0) < 0.25) {
    if (subPart < 0.5) {
      let beatPhase = fract(t * 1.2);
      let valveSnap = gauss(beatPhase, 0.16, 0.05) + 0.7 * gauss(beatPhase, 0.35, 0.045);
      let vCenter = vec3f(0.036, 0.278, 0.072);
      pos = vCenter + (pos - vCenter) * (1.0 + 0.14 * valveSnap * amp);
      pulse = valveSnap * amp;
    } else {
      let regenWave = gauss(fract(t * 0.55 - flowU * 0.75), 0.35, 0.12);
      pos += nrm * (0.0020 * regenWave * amp);
      pulse = regenWave * amp;
    }
  }

  // Subtle living chest breath on glass body shell
  if (organId < 0.5) {
    let chestZone = gauss(pos.y, 0.28, 0.19) * max(pos.z, 0.0);
    let gentleBreath = 0.5 - 0.5 * cos(t * 2.05);
    pos.z += chestZone * 0.018 * gentleBreath;
  }

  let worldPos4 = u.model * vec4f(pos, 1.0);
  let worldNrm = safeNorm((u.model * vec4f(nrm, 0.0)).xyz);

  out.clipPos = u.mvp * vec4f(pos, 1.0);
  out.worldPos = worldPos4.xyz;
  out.worldNorm = worldNrm;
  out.baseCol = in.colAlpha;
  out.meta = vec4f(organId, subPart, flowU, radialV);
  out.fxState = vec4f(pulse, isSel, isHov, phase);
  return out;
}

@fragment
fn fsMain(in : VSOut) -> @location(0) vec4f {
  let N = safeNorm(in.worldNorm);
  let V = safeNorm(u.camTime.xyz - in.worldPos);
  let t = u.camTime.w;

  let organId = in.meta.x;
  let subPart = in.meta.y;
  let flowU = in.meta.z;
  let pulse = in.fxState.x;
  let isSel = in.fxState.y;
  let isHov = in.fxState.z;

  let selId = u.state.x;
  let soloMode = u.state.y;
  let isDark = u.state.z;
  let hasSelection = select(0.0, 1.0, selId > 0.5);

  let NdotV = clamp(dot(N, V), 0.0, 1.0);
  let fresnel = safePow(1.0 - NdotV, 2.35);

  // Studio 3-point medical lighting
  let L1 = safeNorm(vec3f(0.45, 0.72, 0.85));
  let L2 = safeNorm(vec3f(-0.75, 0.25, 0.45));
  let L3 = safeNorm(vec3f(0.10, -0.55, -0.78));

  let diff1 = max(dot(N, L1), 0.0);
  let diff2 = max(dot(N, L2), 0.0);
  let rimBack = max(dot(N, L3), 0.0);

  let H1 = safeNorm(L1 + V);
  let spec1 = safePow(max(dot(N, H1), 0.0), 34.0);

  // -------------------------------------------------------------------------
  // GLASS HUMAN BODY SHELL (organId == 0.0)
  // -------------------------------------------------------------------------
  if (organId < 0.5) {
    let lightGlassCore = vec3f(0.46, 0.63, 0.69);
    let lightGlassRim  = vec3f(0.14, 0.47, 0.44); // organ cloud Teal #247870
    let darkGlassCore  = vec3f(0.16, 0.30, 0.38);
    let darkGlassRim   = vec3f(0.37, 0.92, 0.83); // organ cloud Dark Teal #5eead4

    let gCore = mix(lightGlassCore, darkGlassCore, isDark);
    let gRim  = mix(lightGlassRim, darkGlassRim, isDark);
    let specCol = mix(vec3f(0.96, 0.99, 1.0), vec3f(0.75, 0.98, 0.95), isDark);

    var rgb = mix(gCore, gRim, clamp(fresnel * 1.15, 0.0, 1.0));
    rgb += specCol * spec1 * mix(0.42, 0.58, isDark);
    rgb += gRim * rimBack * 0.16;

    // Gentle solo dimming of outer glass shell so selected organ stands out cleanly
    let soloFade = mix(1.0, 0.42, soloMode * hasSelection);
    let baseGlassAlpha = in.baseCol.a * soloFade;
    let rimBoost = mix(0.34, 0.44, isDark) * fresnel * soloFade;
    let alpha = clamp(baseGlassAlpha * (0.28 + 0.72 * fresnel) + rimBoost + spec1 * 0.18 * soloFade, 0.0, 0.72);

    return vec4f(rgb * alpha, alpha);
  }

  // -------------------------------------------------------------------------
  // ALL 8 ANATOMICAL ORGANS & TISSUES (organId 1..8)
  // -------------------------------------------------------------------------
  var baseRgb = in.baseCol.rgb;
  let shade = 0.36 + 0.54 * diff1 + 0.24 * diff2 + 0.14 * rimBack;
  var rgb = baseRgb * shade;

  // Subsurface warm scattering feel
  let sss = safePow(1.0 - NdotV, 1.8) * 0.26;
  rgb += baseRgb * sss;

  // Physiological emissive accent per organ
  var physCol = vec3f(0.37, 0.92, 0.83);
  var physGlow = 0.0;

  if (abs(organId - 1.0) < 0.25) {
    // 1. Heart: crimson-rose systolic blood wave
    physCol = mix(vec3f(0.95, 0.28, 0.44), vec3f(1.0, 0.60, 0.69), isDark);
    physGlow = pulse * (0.48 + 0.52 * isSel);
  } else if (abs(organId - 2.0) < 0.25) {
    // 2. Lungs: luminous oxygen aqua-teal wave
    physCol = mix(vec3f(0.14, 0.62, 0.58), vec3f(0.37, 0.95, 0.86), isDark);
    let alveolarWave = 0.5 + 0.5 * sin(flowU * 9.0 - t * 2.8);
    physGlow = (pulse * 0.75 + alveolarWave * 0.25 * (0.25 + 0.75 * isSel)) * (0.42 + 0.58 * isSel);
  } else if (abs(organId - 3.0) < 0.25) {
    // 3. Liver: amber-gold hepatic metabolism wave
    physCol = vec3f(0.98, 0.72, 0.18);
    let lobuleShimmer = 0.5 + 0.5 * sin(flowU * 14.0 - t * 3.8 + in.worldPos.y * 22.0);
    physGlow = (pulse * 0.72 + lobuleShimmer * 0.30 * isSel) * (0.45 + 0.60 * isSel);
  } else if (abs(organId - 4.0) < 0.25) {
    // 4. Kidneys: aqua-amber filtration & ureter wave
    physCol = select(vec3f(0.24, 0.84, 0.76), vec3f(0.98, 0.82, 0.34), subPart > 0.5);
    physGlow = pulse * (0.50 + 0.62 * isSel);
  } else if (abs(organId - 5.0) < 0.25) {
    // 5. Pancreas: glowing insulin bursts along pancreatic duct
    physCol = select(vec3f(0.84, 0.62, 1.0), vec3f(0.96, 0.86, 1.0), subPart > 0.5);
    physGlow = pulse * (0.52 + 0.72 * isSel);
  } else if (abs(organId - 6.0) < 0.25) {
    // 6. Small Intestine: peristaltic digestion wave
    physCol = vec3f(0.98, 0.64, 0.38);
    physGlow = pulse * (0.40 + 0.56 * isSel);
  } else if (abs(organId - 7.0) < 0.25) {
    // 7. Corneas: optical refraction rings
    physCol = vec3f(0.48, 0.90, 1.0);
    let rings = 0.5 + 0.5 * sin(flowU * 26.0 - t * 5.2);
    physGlow = (pulse * 0.65 + rings * 0.55) * (0.55 + 0.65 * isSel);
  } else if (abs(organId - 8.0) < 0.25) {
    // 8. Valves, Bone & Tissue: rose cardiac valve beat + teal-gold bone regeneration
    physCol = select(vec3f(0.37, 0.92, 0.83), vec3f(0.99, 0.56, 0.68), subPart < 0.5);
    physGlow = pulse * (0.48 + 0.68 * isSel);
  }

  rgb += physCol * physGlow * 0.78;
  rgb += vec3f(1.0, 0.98, 0.97) * spec1 * (0.34 + 0.26 * isSel);
  rgb += physCol * fresnel * (0.18 + 0.55 * isSel + 0.22 * isHov);

  // Selection & Solo Mode emphasis vs muted background organs
  let isUnselected = hasSelection * (1.0 - isSel);
  let lum = dot(rgb, vec3f(0.299, 0.587, 0.114));
  let mutedRgb = mix(rgb, vec3f(lum), 0.58 * isUnselected);
  rgb = mix(rgb, mutedRgb, isUnselected);

  var alpha = in.baseCol.a;
  if (isUnselected > 0.5) {
    let dimFactor = select(0.54, 0.14, soloMode > 0.5);
    alpha *= dimFactor;
  } else if (isSel > 0.5) {
    alpha = clamp(alpha + 0.08, 0.0, 1.0);
  }

  alpha = clamp(alpha, 0.0, 1.0);
  return vec4f(rgb * alpha, alpha);
}
`;

  /* =========================================================================
   * 4. GLSL ES 3.00 Shaders (WebGL2 Fallback — Identical Math & NaN-Safe)
   * ========================================================================= */
  var GLSL_VERT = `#version 300 es
precision highp float;

layout(location = 0) in vec4 aPosId;
layout(location = 1) in vec4 aNormPart;
layout(location = 2) in vec4 aColAlpha;
layout(location = 3) in vec4 aAnimData;

uniform mat4 uMvp;
uniform mat4 uModel;
uniform vec4 uCamTime;
uniform vec4 uState;
uniform vec4 uParams;

out vec3 vWorldPos;
out vec3 vWorldNorm;
out vec4 vBaseCol;
out vec4 vMeta;
out vec4 vFxState;

vec3 safeNorm(vec3 v) {
  float l = length(v);
  return l > 0.0001 ? (v / l) : vec3(0.0, 1.0, 0.0);
}

float gauss(float x, float mu, float sig) {
  float d = (x - mu) / max(sig, 0.001);
  return exp(-(d * d));
}

void main() {
  float t = uCamTime.w;
  float organId = aPosId.w;
  float subPart = aNormPart.w;
  float flowU = aAnimData.x;
  float radialV = aAnimData.y;
  float phase = aAnimData.z;

  float selId = uState.x;
  float hovId = uState.w;
  float isSel = (selId > 0.5 && abs(organId - selId) < 0.25) ? 1.0 : 0.0;
  float isHov = (hovId > 0.5 && abs(organId - hovId) < 0.25) ? 1.0 : 0.0;

  vec3 pos = aPosId.xyz;
  vec3 nrm = safeNorm(aNormPart.xyz);
  float pulse = 0.0;
  float amp = 0.24 + 0.76 * isSel + 0.16 * isHov;

  // 1. Heart
  if (abs(organId - 1.0) < 0.25) {
    float beatPhase = fract(t * 1.2);
    float lub = gauss(beatPhase, 0.14, 0.055);
    float dub = 0.58 * gauss(beatPhase, 0.34, 0.048);
    float beat = lub + dub;
    if (subPart < 0.5) {
      vec3 center = vec3(0.044, 0.245, 0.058);
      vec3 d = pos - center;
      float scaleBeat = 1.0 + (0.085 * lub + 0.042 * dub) * amp;
      pos = center + d * scaleBeat;
      pulse = beat * amp;
    } else {
      float wavePos = fract(t * 1.2 - flowU * 0.42);
      float wave = gauss(wavePos, 0.22, 0.11);
      pos += nrm * (0.0045 * wave * amp);
      pulse = (0.35 * beat + 0.85 * wave) * amp;
    }
  }

  // 2. Lungs
  if (abs(organId - 2.0) < 0.25) {
    float breathRaw = 0.5 - 0.5 * cos(t * 2.05);
    float breath = breathRaw * breathRaw * (3.0 - 2.0 * breathRaw);
    if (subPart < 0.5) {
      float sideSign = radialV >= 0.0 ? 1.0 : -1.0;
      vec3 lungCenter = vec3(sideSign * 0.144, 0.282, 0.008);
      vec3 rel = pos - lungCenter;
      float expand = 1.0 + 0.095 * breath * amp;
      pos = lungCenter + vec3(rel.x * expand, rel.y * (1.0 + 0.045 * breath * amp), rel.z * (1.0 + 0.085 * breath * amp));
      pos.y -= 0.012 * breath * amp * flowU;
      pulse = breath * amp;
    } else {
      float o2Wave = gauss(fract(t * 0.65 - flowU * 0.55), 0.35, 0.14);
      pos += nrm * (0.0022 * o2Wave * amp);
      pulse = (0.45 * breath + 0.75 * o2Wave) * amp;
    }
  }

  // 3. Liver
  if (abs(organId - 3.0) < 0.25) {
    float breath = 0.5 - 0.5 * cos(t * 2.05);
    float metaWave = 0.5 + 0.5 * sin(flowU * 7.5 - t * 3.1);
    pos.y -= 0.006 * breath * amp;
    pos += nrm * (0.0038 * metaWave * amp);
    pulse = metaWave * amp;
  }

  // 4. Kidneys
  if (abs(organId - 4.0) < 0.25) {
    float filtWave = 0.5 + 0.5 * sin(flowU * 6.0 - t * 3.2 + phase * 6.2831);
    if (subPart < 0.5) {
      pos += nrm * (0.0036 * filtWave * amp);
      pulse = filtWave * amp;
    } else {
      float dropWave = gauss(fract(t * 0.85 - flowU * 0.85 + phase), 0.25, 0.10);
      pos += nrm * (0.0038 * dropWave * amp);
      pulse = dropWave * amp;
    }
  }

  // 5. Pancreas
  if (abs(organId - 5.0) < 0.25) {
    float insPulse = gauss(fract(t * 0.95 - (1.0 - flowU) * 0.65), 0.30, 0.11);
    float blink = 0.5 + 0.5 * sin(t * 5.2 + flowU * 8.0);
    float combined = clamp(insPulse * 0.85 + blink * 0.35, 0.0, 1.2);
    pos += nrm * (0.0038 * combined * amp);
    pulse = combined * amp;
  }

  // 6. Small Intestine
  if (abs(organId - 6.0) < 0.25) {
    float periA = sin(flowU * 30.0 - t * 4.2);
    float periB = gauss(fract(flowU * 2.5 - t * 0.55), 0.5, 0.14);
    pos += nrm * ((0.0046 * periA + 0.0042 * periB) * amp);
    pulse = clamp(0.45 + 0.45 * periA + 0.65 * periB, 0.0, 1.3) * amp;
  }

  // 7. Corneas
  if (abs(organId - 7.0) < 0.25) {
    float focus = 0.5 + 0.5 * sin(t * 2.8);
    if (subPart < 0.5) {
      pos.z += 0.0045 * focus * amp;
      pulse = focus * amp;
    } else {
      float ringScale = 1.0 + 0.18 * focus * amp;
      float sideSign = aAnimData.w >= 0.0 ? 1.0 : -1.0;
      vec3 eyeCenter = vec3(sideSign * 0.054, 0.858, 0.160);
      pos = eyeCenter + (pos - eyeCenter) * ringScale;
      pulse = (0.4 + 0.8 * focus) * amp;
    }
  }

  // 8. Valves, Bone & Tissue
  if (abs(organId - 8.0) < 0.25) {
    if (subPart < 0.5) {
      float beatPhase = fract(t * 1.2);
      float valveSnap = gauss(beatPhase, 0.16, 0.05) + 0.7 * gauss(beatPhase, 0.35, 0.045);
      vec3 vCenter = vec3(0.036, 0.278, 0.072);
      pos = vCenter + (pos - vCenter) * (1.0 + 0.14 * valveSnap * amp);
      pulse = valveSnap * amp;
    } else {
      float regenWave = gauss(fract(t * 0.55 - flowU * 0.75), 0.35, 0.12);
      pos += nrm * (0.0020 * regenWave * amp);
      pulse = regenWave * amp;
    }
  }

  // Glass Body subtle breath
  if (organId < 0.5) {
    float chestZone = gauss(pos.y, 0.28, 0.19) * max(pos.z, 0.0);
    float gentleBreath = 0.5 - 0.5 * cos(t * 2.05);
    pos.z += chestZone * 0.018 * gentleBreath;
  }

  vec4 worldPos4 = uModel * vec4(pos, 1.0);
  vWorldPos = worldPos4.xyz;
  vWorldNorm = safeNorm((uModel * vec4(nrm, 0.0)).xyz);
  vBaseCol = aColAlpha;
  vMeta = vec4(organId, subPart, flowU, radialV);
  vFxState = vec4(pulse, isSel, isHov, phase);
  gl_Position = uMvp * vec4(pos, 1.0);
}
`;

  var GLSL_FRAG = `#version 300 es
precision highp float;

uniform vec4 uCamTime;
uniform vec4 uState;
uniform vec4 uParams;

in vec3 vWorldPos;
in vec3 vWorldNorm;
in vec4 vBaseCol;
in vec4 vMeta;
in vec4 vFxState;

out vec4 fragColor;

float safePow(float base, float ex) {
  return pow(max(base, 0.0001), ex);
}

vec3 safeNorm(vec3 v) {
  float l = length(v);
  return l > 0.0001 ? (v / l) : vec3(0.0, 1.0, 0.0);
}

void main() {
  vec3 N = safeNorm(vWorldNorm);
  vec3 V = safeNorm(uCamTime.xyz - vWorldPos);
  float t = uCamTime.w;

  float organId = vMeta.x;
  float subPart = vMeta.y;
  float flowU = vMeta.z;
  float pulse = vFxState.x;
  float isSel = vFxState.y;
  float isHov = vFxState.z;

  float selId = uState.x;
  float soloMode = uState.y;
  float isDark = uState.z;
  float hasSelection = selId > 0.5 ? 1.0 : 0.0;

  float NdotV = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = safePow(1.0 - NdotV, 2.35);

  vec3 L1 = safeNorm(vec3(0.45, 0.72, 0.85));
  vec3 L2 = safeNorm(vec3(-0.75, 0.25, 0.45));
  vec3 L3 = safeNorm(vec3(0.10, -0.55, -0.78));

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);
  float rimBack = max(dot(N, L3), 0.0);

  vec3 H1 = safeNorm(L1 + V);
  float spec1 = safePow(max(dot(N, H1), 0.0), 34.0);

  if (organId < 0.5) {
    vec3 lightGlassCore = vec3(0.46, 0.63, 0.69);
    vec3 lightGlassRim  = vec3(0.14, 0.47, 0.44);
    vec3 darkGlassCore  = vec3(0.16, 0.30, 0.38);
    vec3 darkGlassRim   = vec3(0.37, 0.92, 0.83);

    vec3 gCore = mix(lightGlassCore, darkGlassCore, isDark);
    vec3 gRim  = mix(lightGlassRim, darkGlassRim, isDark);
    vec3 specCol = mix(vec3(0.96, 0.99, 1.0), vec3(0.75, 0.98, 0.95), isDark);

    vec3 rgb = mix(gCore, gRim, clamp(fresnel * 1.15, 0.0, 1.0));
    rgb += specCol * spec1 * mix(0.42, 0.58, isDark);
    rgb += gRim * rimBack * 0.16;

    float soloFade = mix(1.0, 0.42, soloMode * hasSelection);
    float baseGlassAlpha = vBaseCol.a * soloFade;
    float rimBoost = mix(0.34, 0.44, isDark) * fresnel * soloFade;
    float alpha = clamp(baseGlassAlpha * (0.28 + 0.72 * fresnel) + rimBoost + spec1 * 0.18 * soloFade, 0.0, 0.72);

    fragColor = vec4(rgb * alpha, alpha);
    return;
  }

  vec3 baseRgb = vBaseCol.rgb;
  float shade = 0.36 + 0.54 * diff1 + 0.24 * diff2 + 0.14 * rimBack;
  vec3 rgb = baseRgb * shade;
  rgb += baseRgb * safePow(1.0 - NdotV, 1.8) * 0.26;

  vec3 physCol = vec3(0.37, 0.92, 0.83);
  float physGlow = 0.0;

  if (abs(organId - 1.0) < 0.25) {
    physCol = mix(vec3(0.95, 0.28, 0.44), vec3(1.0, 0.60, 0.69), isDark);
    physGlow = pulse * (0.48 + 0.52 * isSel);
  } else if (abs(organId - 2.0) < 0.25) {
    physCol = mix(vec3(0.14, 0.62, 0.58), vec3(0.37, 0.95, 0.86), isDark);
    float alveolarWave = 0.5 + 0.5 * sin(flowU * 9.0 - t * 2.8);
    physGlow = (pulse * 0.75 + alveolarWave * 0.25 * (0.25 + 0.75 * isSel)) * (0.42 + 0.58 * isSel);
  } else if (abs(organId - 3.0) < 0.25) {
    physCol = vec3(0.98, 0.72, 0.18);
    float lobuleShimmer = 0.5 + 0.5 * sin(flowU * 14.0 - t * 3.8 + vWorldPos.y * 22.0);
    physGlow = (pulse * 0.72 + lobuleShimmer * 0.30 * isSel) * (0.45 + 0.60 * isSel);
  } else if (abs(organId - 4.0) < 0.25) {
    physCol = subPart > 0.5 ? vec3(0.98, 0.82, 0.34) : vec3(0.24, 0.84, 0.76);
    physGlow = pulse * (0.50 + 0.62 * isSel);
  } else if (abs(organId - 5.0) < 0.25) {
    physCol = subPart > 0.5 ? vec3(0.96, 0.86, 1.0) : vec3(0.84, 0.62, 1.0);
    physGlow = pulse * (0.52 + 0.72 * isSel);
  } else if (abs(organId - 6.0) < 0.25) {
    physCol = vec3(0.98, 0.64, 0.38);
    physGlow = pulse * (0.40 + 0.56 * isSel);
  } else if (abs(organId - 7.0) < 0.25) {
    physCol = vec3(0.48, 0.90, 1.0);
    float rings = 0.5 + 0.5 * sin(flowU * 26.0 - t * 5.2);
    physGlow = (pulse * 0.65 + rings * 0.55) * (0.55 + 0.65 * isSel);
  } else if (abs(organId - 8.0) < 0.25) {
    physCol = subPart < 0.5 ? vec3(0.99, 0.56, 0.68) : vec3(0.37, 0.92, 0.83);
    physGlow = pulse * (0.48 + 0.68 * isSel);
  }

  rgb += physCol * physGlow * 0.78;
  rgb += vec3(1.0, 0.98, 0.97) * spec1 * (0.34 + 0.26 * isSel);
  rgb += physCol * fresnel * (0.18 + 0.55 * isSel + 0.22 * isHov);

  float isUnselected = hasSelection * (1.0 - isSel);
  float lum = dot(rgb, vec3(0.299, 0.587, 0.114));
  vec3 mutedRgb = mix(rgb, vec3(lum), 0.58 * isUnselected);
  rgb = mix(rgb, mutedRgb, isUnselected);

  float alpha = vBaseCol.a;
  if (isUnselected > 0.5) {
    float dimFactor = soloMode > 0.5 ? 0.14 : 0.54;
    alpha *= dimFactor;
  } else if (isSel > 0.5) {
    alpha = clamp(alpha + 0.08, 0.0, 1.0);
  }

  alpha = clamp(alpha, 0.0, 1.0);
  fragColor = vec4(rgb * alpha, alpha);
}
`;

  /* =========================================================================
   * 5. WebGPU Renderer Backend
   * ========================================================================= */
  async function initWebGPU(canvas, geom) {
    if (typeof navigator === 'undefined' || !navigator.gpu) {
      return null;
    }
    var adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
    if (!adapter) {
      adapter = await navigator.gpu.requestAdapter();
    }
    if (!adapter) return null;

    var device = await adapter.requestDevice();
    var ctx = canvas.getContext('webgpu');
    if (!ctx) return null;

    var format = navigator.gpu.getPreferredCanvasFormat();
    ctx.configure({
      device: device,
      format: format,
      alphaMode: 'premultiplied'
    });

    var shaderModule = device.createShaderModule({ code: WGSL_SHADER });

    var vertexBuffer = device.createBuffer({
      size: geom.vertices.byteLength,
      usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
    });
    device.queue.writeBuffer(vertexBuffer, 0, geom.vertices);

    var indexBuffer = device.createBuffer({
      size: geom.indices.byteLength,
      usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST
    });
    device.queue.writeBuffer(indexBuffer, 0, geom.indices);

    var uniformBuffer = device.createBuffer({
      size: 256,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
    });

    var bindGroupLayout = device.createBindGroupLayout({
      entries: [{
        binding: 0,
        visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
        buffer: { type: 'uniform' }
      }]
    });

    var bindGroup = device.createBindGroup({
      layout: bindGroupLayout,
      entries: [{
        binding: 0,
        resource: { buffer: uniformBuffer }
      }]
    });

    var pipelineLayout = device.createPipelineLayout({
      bindGroupLayouts: [bindGroupLayout]
    });

    var vertexLayout = [{
      arrayStride: 64,
      attributes: [
        { shaderLocation: 0, offset: 0, format: 'float32x4' },
        { shaderLocation: 1, offset: 16, format: 'float32x4' },
        { shaderLocation: 2, offset: 32, format: 'float32x4' },
        { shaderLocation: 3, offset: 48, format: 'float32x4' }
      ]
    }];

    var premulBlend = {
      color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
      alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' }
    };

    function makePipeline(depthWrite, cullMode) {
      return device.createRenderPipeline({
        layout: pipelineLayout,
        vertex: {
          module: shaderModule,
          entryPoint: 'vsMain',
          buffers: vertexLayout
        },
        fragment: {
          module: shaderModule,
          entryPoint: 'fsMain',
          targets: [{
            format: format,
            blend: premulBlend
          }]
        },
        primitive: {
          topology: 'triangle-list',
          cullMode: cullMode,
          frontFace: 'ccw'
        },
        depthStencil: {
          format: 'depth24plus',
          depthWriteEnabled: depthWrite,
          depthCompare: 'less-equal'
        }
      });
    }

    var solidPipeline = makePipeline(true, 'back');
    var transPipeline = makePipeline(false, 'none');
    var glassPipeline = makePipeline(false, 'back');

    var depthTexture = null;
    var depthW = 0;
    var depthH = 0;
    var uniformData = new Float32Array(64);
    var destroyed = false;

    function ensureDepthTexture(w, h) {
      if (depthTexture && depthW === w && depthH === h) return;
      if (depthTexture) {
        try { depthTexture.destroy(); } catch (e) {}
      }
      depthW = Math.max(1, w);
      depthH = Math.max(1, h);
      depthTexture = device.createTexture({
        size: [depthW, depthH],
        format: 'depth24plus',
        usage: GPUTextureUsage.RENDER_ATTACHMENT
      });
    }

    return {
      backend: 'webgpu',
      isWebGPU: true,
      render: function (frame) {
        if (destroyed) return;
        var w = canvas.width;
        var h = canvas.height;
        if (w < 1 || h < 1) return;

        ensureDepthTexture(w, h);

        uniformData.set(frame.mvp, 0);
        uniformData.set(frame.model, 16);
        uniformData[32] = frame.camPos[0];
        uniformData[33] = frame.camPos[1];
        uniformData[34] = frame.camPos[2];
        uniformData[35] = frame.time;
        uniformData[36] = frame.selectedIndex;
        uniformData[37] = frame.soloMode ? 1.0 : 0.0;
        uniformData[38] = frame.isDark ? 1.0 : 0.0;
        uniformData[39] = frame.hoverIndex;
        uniformData[40] = 1.0;
        uniformData[41] = frame.aspect;
        uniformData[42] = 0.0;
        uniformData[43] = 0.0;

        device.queue.writeBuffer(uniformBuffer, 0, uniformData.buffer, 0, 192);

        var textureView;
        try {
          textureView = ctx.getCurrentTexture().createView();
        } catch (err) {
          return;
        }

        var encoder = device.createCommandEncoder();
        var pass = encoder.beginRenderPass({
          colorAttachments: [{
            view: textureView,
            clearValue: { r: 0.0, g: 0.0, b: 0.0, a: 0.0 },
            loadOp: 'clear',
            storeOp: 'store'
          }],
          depthStencilAttachment: {
            view: depthTexture.createView(),
            depthClearValue: 1.0,
            depthLoadOp: 'clear',
            depthStoreOp: 'store'
          }
        });

        pass.setBindGroup(0, bindGroup);
        pass.setVertexBuffer(0, vertexBuffer);
        pass.setIndexBuffer(indexBuffer, 'uint32');

        // Pass 1: Solid Internal Organs & Bones
        if (geom.ranges.solid.count > 0) {
          pass.setPipeline(solidPipeline);
          pass.drawIndexed(geom.ranges.solid.count, 1, geom.ranges.solid.offset, 0, 0);
        }

        // Pass 2: Translucent Organ Details (Corneas, Valve Rings, Duct)
        if (geom.ranges.translucent.count > 0) {
          pass.setPipeline(transPipeline);
          pass.drawIndexed(geom.ranges.translucent.count, 1, geom.ranges.translucent.offset, 0, 0);
        }

        // Pass 3: Glass Human Body Silhouette
        if (geom.ranges.glass.count > 0) {
          pass.setPipeline(glassPipeline);
          pass.drawIndexed(geom.ranges.glass.count, 1, geom.ranges.glass.offset, 0, 0);
        }

        pass.end();
        device.queue.submit([encoder.finish()]);
      },
      destroy: function () {
        destroyed = true;
        try { if (depthTexture) depthTexture.destroy(); } catch (e) {}
        try { vertexBuffer.destroy(); } catch (e) {}
        try { indexBuffer.destroy(); } catch (e) {}
        try { uniformBuffer.destroy(); } catch (e) {}
        try { ctx.unconfigure(); } catch (e) {}
      }
    };
  }

  /* =========================================================================
   * 6. WebGL2 Renderer Backend (Automatic Fallback)
   * ========================================================================= */
  function initWebGL2(canvas, geom) {
    var gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      depth: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance'
    });
    if (!gl) return null;

    function compile(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        var log = gl.getShaderInfoLog(sh);
        gl.deleteShader(sh);
        throw new Error('GLSL compile error: ' + log);
      }
      return sh;
    }

    var vs = compile(gl.VERTEX_SHADER, GLSL_VERT);
    var fs = compile(gl.FRAGMENT_SHADER, GLSL_FRAG);
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      var plog = gl.getProgramInfoLog(prog);
      gl.deleteProgram(prog);
      throw new Error('GLSL link error: ' + plog);
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    var vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    var vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, geom.vertices, gl.STATIC_DRAW);

    var ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geom.indices, gl.STATIC_DRAW);

    for (var loc = 0; loc < 4; loc++) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 64, loc * 16);
    }
    gl.bindVertexArray(null);

    var uMvp = gl.getUniformLocation(prog, 'uMvp');
    var uModel = gl.getUniformLocation(prog, 'uModel');
    var uCamTime = gl.getUniformLocation(prog, 'uCamTime');
    var uState = gl.getUniformLocation(prog, 'uState');
    var uParams = gl.getUniformLocation(prog, 'uParams');

    var destroyed = false;

    return {
      backend: 'webgl2',
      isWebGPU: false,
      render: function (frame) {
        if (destroyed) return;
        var w = canvas.width;
        var h = canvas.height;
        if (w < 1 || h < 1) return;

        gl.viewport(0, 0, w, h);
        gl.clearColor(0.0, 0.0, 0.0, 0.0);
        gl.clearDepth(1.0);
        gl.depthMask(true);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        gl.useProgram(prog);
        gl.bindVertexArray(vao);

        gl.uniformMatrix4fv(uMvp, false, frame.mvp);
        gl.uniformMatrix4fv(uModel, false, frame.model);
        gl.uniform4f(uCamTime, frame.camPos[0], frame.camPos[1], frame.camPos[2], frame.time);
        gl.uniform4f(uState, frame.selectedIndex, frame.soloMode ? 1.0 : 0.0, frame.isDark ? 1.0 : 0.0, frame.hoverIndex);
        gl.uniform4f(uParams, 1.0, frame.aspect, 0.0, 0.0);

        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.frontFace(gl.CCW);

        // Pass 1: Solid Internal Organs & Bones
        if (geom.ranges.solid.count > 0) {
          gl.depthMask(true);
          gl.enable(gl.CULL_FACE);
          gl.cullFace(gl.BACK);
          gl.drawElements(gl.TRIANGLES, geom.ranges.solid.count, gl.UNSIGNED_INT, geom.ranges.solid.offset * 4);
        }

        // Pass 2: Translucent Organ Details
        if (geom.ranges.translucent.count > 0) {
          gl.depthMask(false);
          gl.disable(gl.CULL_FACE);
          gl.drawElements(gl.TRIANGLES, geom.ranges.translucent.count, gl.UNSIGNED_INT, geom.ranges.translucent.offset * 4);
        }

        // Pass 3: Glass Human Body Silhouette
        if (geom.ranges.glass.count > 0) {
          gl.depthMask(false);
          gl.enable(gl.CULL_FACE);
          gl.cullFace(gl.BACK);
          gl.drawElements(gl.TRIANGLES, geom.ranges.glass.count, gl.UNSIGNED_INT, geom.ranges.glass.offset * 4);
        }

        gl.depthMask(true);
        gl.bindVertexArray(null);
      },
      destroy: function () {
        destroyed = true;
        try { gl.deleteBuffer(vbo); } catch (e) {}
        try { gl.deleteBuffer(ibo); } catch (e) {}
        try { gl.deleteVertexArray(vao); } catch (e) {}
        try { gl.deleteProgram(prog); } catch (e) {}
      }
    };
  }

  /* =========================================================================
   * 7. Main Mount Orchestrator & Controller API
   * ========================================================================= */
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
    var state = {
      isDark: Boolean(options.isDark),
      selectedOrgan: initialOrgan,
      hoverIndex: 0,
      soloMode: false,
      yaw: 0.0,
      targetYaw: 0.0,
      pitch: 0.0,
      targetPitch: 0.0,
      velYaw: 0.0,
      velPitch: 0.0,
      fovY: 34.0 * Math.PI / 180.0,
      targetY: 0.045,
      camDist: 4.15,
      aspect: 0.72,
      cssWidth: 320,
      cssHeight: 480,
      destroyed: false,
      backend: 'initializing'
    };

    // Build clean frameless stage inside hostEl
    hostEl.innerHTML = '';
    var computedPos = global.getComputedStyle ? global.getComputedStyle(hostEl).position : '';
    if (!computedPos || computedPos === 'static') {
      hostEl.style.position = 'relative';
    }

    var stage = document.createElement('div');
    stage.className = 'rja3d-stage' + (state.isDark ? ' rja3d-dark' : '');

    var canvas = document.createElement('canvas');
    canvas.className = 'rja3d-canvas';
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'โมเดลกายวิภาค 3 มิติ 8 อวัยวะ ลากเพื่อหมุน 360 องศา หรือแตะที่อวัยวะเพื่อเลือก');

    var hud = document.createElement('div');
    hud.className = 'rja3d-hud';

    var badge360 = document.createElement('div');
    badge360.className = 'rja3d-badge-360';
    badge360.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="M4.5 12c0-2.5 3.4-4.5 7.5-4.5s7.5 2 7.5 4.5-3.4 4.5-7.5 4.5c-1.8 0-3.4-.35-4.7-.95"></path>' +
      '<path d="M8.5 14.3L6.8 15.8L9.2 17.1"></path>' +
      '</svg>' +
      '<span>360°</span>';

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'rja3d-reset-btn';
    resetBtn.title = 'กลับสู่มุมหน้าตรง';
    resetBtn.setAttribute('aria-label', 'กลับสู่มุมหน้าตรง');
    resetBtn.textContent = '↺';

    hud.appendChild(badge360);
    hud.appendChild(resetBtn);
    stage.appendChild(canvas);
    stage.appendChild(hud);
    hostEl.appendChild(stage);

    var geom = createAnatomyGeometry();
    var renderer = null;
    var rafId = 0;
    var startTime = performance.now();
    var lastFrameTime = startTime;

    /* -----------------------------------------------------------------------
     * Automatic Responsive Camera Framing (Head, Arms & Pelvis Never Clipped)
     * ----------------------------------------------------------------------- */
    function updateCameraFraming() {
      var rect = stage.getBoundingClientRect();
      var w = Math.max(rect.width || hostEl.clientWidth || 300, 120);
      var h = Math.max(rect.height || hostEl.clientHeight || 420, 220);
      var dpr = Math.min(global.devicePixelRatio || 1, 2);

      state.cssWidth = w;
      state.cssHeight = h;
      state.aspect = w / h;

      var pixW = Math.max(1, Math.round(w * dpr));
      var pixH = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== pixW || canvas.height !== pixH) {
        canvas.width = pixW;
        canvas.height = pixH;
      }

      // Model bounds: Y in [-0.94, +1.04] (halfH = 1.00, centerY = 0.045), max horizontal radius = 0.49
      var padHalfH = 1.12;
      var padHalfW = 0.58;
      var tanHalfY = Math.tan(state.fovY * 0.5);
      var tanHalfX = Math.max(tanHalfY * state.aspect, 0.065);
      var distForHeight = padHalfH / tanHalfY;
      var distForWidth = padHalfW / tanHalfX;
      state.camDist = Math.max(distForHeight, distForWidth) + 0.38;
    }

    var resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(function () {
        updateCameraFraming();
      });
      resizeObserver.observe(stage);
    }
    var onWindowResize = function () {
      updateCameraFraming();
    };
    global.addEventListener('resize', onWindowResize, { passive: true });
    updateCameraFraming();

    /* -----------------------------------------------------------------------
     * 3D Raycast Organ Picking (Backend-Independent Camera Basis Math)
     * ----------------------------------------------------------------------- */
    function pickOrganAtClientPoint(clientX, clientY) {
      var rect = canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return null;

      var ndcX = ((clientX - rect.left) / rect.width) * 2.0 - 1.0;
      var ndcY = 1.0 - ((clientY - rect.top) / rect.height) * 2.0;

      var tanHalfY = Math.tan(state.fovY * 0.5);
      var tanHalfX = tanHalfY * state.aspect;

      // Camera sits at (0, targetY, camDist) looking along -Z
      var rayOriginWorld = [0.0, state.targetY, state.camDist];
      var rayDirWorld = v3Normalize([ndcX * tanHalfX, ndcY * tanHalfY, -1.0]);

      // Transform ray into model local space (undo model rotation)
      var ro = inverseRotatePoint(rayOriginWorld, state.yaw, state.pitch);
      var rd = v3Normalize(inverseRotatePoint(rayDirWorld, state.yaw, state.pitch));

      var bestOrganId = 0;
      var bestScore = Infinity;

      for (var i = 0; i < geom.pickTargets.length; i++) {
        var target = geom.pickTargets[i];
        var oc = v3Sub(ro, target.center);
        var b = v3Dot(oc, rd);
        var c = v3Dot(oc, oc) - target.radius * target.radius;
        var disc = b * b - c;
        if (disc >= 0) {
          var tHit = -b - Math.sqrt(disc);
          if (tHit > 0.05) {
            // Slight priority bias helps small targets (corneas, pancreas, valves) feel responsive
            var score = tHit - target.priority;
            if (score < bestScore) {
              bestScore = score;
              bestOrganId = target.organId;
            }
          }
        }
      }

      return bestOrganId > 0 ? resolveOrgan(bestOrganId) : null;
    }

    /* -----------------------------------------------------------------------
     * Pointer Drag (360° Smooth Rotation + Mobile Vertical Scroll Friendly)
     * ----------------------------------------------------------------------- */
    var ptr = {
      active: false,
      pointerId: null,
      pointerType: 'mouse',
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      totalDist: 0,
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
      ptr.totalDist = 0;
      ptr.captured = false;
      ptr.dragging = false;
      state.velYaw = 0;
      state.velPitch = 0;

      // Immediately capture for mouse/pen; for touch, wait until horizontal intent is clear so vertical pan-y stays silky
      if (ptr.pointerType !== 'touch' && canvas.setPointerCapture) {
        try {
          canvas.setPointerCapture(e.pointerId);
          ptr.captured = true;
        } catch (err) {}
      }
    }

    function onPointerMove(e) {
      if (!ptr.active) {
        // Hover cursor highlight on desktop mouse
        if (e.pointerType === 'mouse') {
          var hovered = pickOrganAtClientPoint(e.clientX, e.clientY);
          state.hoverIndex = hovered ? hovered.index : 0;
          canvas.classList.toggle('rja3d-hover-organ', Boolean(hovered));
        }
        return;
      }
      if (e.pointerId !== ptr.pointerId) return;

      var dx = e.clientX - ptr.lastX;
      var dy = e.clientY - ptr.lastY;
      var totalX = e.clientX - ptr.startX;
      var totalY = e.clientY - ptr.startY;
      ptr.totalDist = Math.hypot(totalX, totalY);

      if (ptr.pointerType === 'touch' && !ptr.captured) {
        if (Math.abs(totalX) > 7 && Math.abs(totalX) > Math.abs(totalY) * 1.1) {
          ptr.captured = true;
          ptr.dragging = true;
          canvas.classList.add('rja3d-dragging');
          if (canvas.setPointerCapture) {
            try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
          }
        } else if (Math.abs(totalY) > 10 && Math.abs(totalY) > Math.abs(totalX) * 1.2) {
          // User is scrolling vertically on mobile — yield cleanly to browser pan-y
          ptr.active = false;
          ptr.dragging = false;
          return;
        }
      }

      if (ptr.totalDist > 5) {
        ptr.dragging = true;
        canvas.classList.add('rja3d-dragging');
      }

      if (ptr.dragging) {
        var yawSpeed = 0.0115;
        state.targetYaw += dx * yawSpeed;
        state.velYaw = dx * yawSpeed * 0.45;

        if (ptr.pointerType !== 'touch') {
          var pitchSpeed = 0.0062;
          state.targetPitch = clamp(state.targetPitch + dy * pitchSpeed, -0.42, 0.42);
          state.velPitch = dy * pitchSpeed * 0.35;
        }
      }

      ptr.lastX = e.clientX;
      ptr.lastY = e.clientY;
    }

    function onPointerUpOrCancel(e) {
      if (!ptr.active || e.pointerId !== ptr.pointerId) return;

      var wasTap = !ptr.dragging && ptr.totalDist < 8 && e.type === 'pointerup';
      ptr.active = false;
      ptr.dragging = false;
      canvas.classList.remove('rja3d-dragging');

      if (ptr.captured && canvas.releasePointerCapture) {
        try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
      }
      ptr.captured = false;

      if (wasTap) {
        var hit = pickOrganAtClientPoint(e.clientX, e.clientY);
        if (hit) {
          controller.selectOrgan(hit.id, false);
          if (onSelectOrgan) {
            onSelectOrgan(hit.id, Object.assign({}, hit));
          }
        }
      }
    }

    function onPointerLeave() {
      state.hoverIndex = 0;
      canvas.classList.remove('rja3d-hover-organ');
    }

    function onResetClick(e) {
      e.stopPropagation();
      controller.resetCamera();
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUpOrCancel);
    canvas.addEventListener('pointercancel', onPointerUpOrCancel);
    canvas.addEventListener('pointerleave', onPointerLeave);
    resetBtn.addEventListener('click', onResetClick);

    /* -----------------------------------------------------------------------
     * Controller Public Methods
     * ----------------------------------------------------------------------- */
    var controller = {
      selectOrgan: function (id, alignCamera) {
        var found = resolveOrgan(id);
        state.selectedOrgan = found;
        if (found && alignCamera) {
          var diffY = shortestAngleDiff(state.targetYaw, found.cameraYaw);
          state.targetYaw += diffY;
          state.targetPitch = clamp(found.cameraPitch || 0, -0.42, 0.42);
          state.velYaw = 0;
          state.velPitch = 0;
        }
        return found ? Object.assign({}, found) : null;
      },

      setSoloMode: function (bool) {
        state.soloMode = Boolean(bool);
      },

      resetCamera: function () {
        var diffY = shortestAngleDiff(state.targetYaw, 0.0);
        state.targetYaw += diffY;
        state.targetPitch = 0.0;
        state.velYaw = 0;
        state.velPitch = 0;
      },

      setTheme: function (isDark) {
        state.isDark = Boolean(isDark);
        stage.classList.toggle('rja3d-dark', state.isDark);
      },

      getOrgansData: function () {
        return cloneOrgansCatalog();
      },

      destroy: function () {
        if (state.destroyed) return;
        state.destroyed = true;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (resizeObserver) {
          try { resizeObserver.disconnect(); } catch (e) {}
          resizeObserver = null;
        }
        global.removeEventListener('resize', onWindowResize);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUpOrCancel);
        canvas.removeEventListener('pointercancel', onPointerUpOrCancel);
        canvas.removeEventListener('pointerleave', onPointerLeave);
        resetBtn.removeEventListener('click', onResetClick);

        if (renderer) {
          try { renderer.destroy(); } catch (e) {}
          renderer = null;
        }
        if (stage.parentNode === hostEl) {
          hostEl.removeChild(stage);
        }
      }
    };

    /* -----------------------------------------------------------------------
     * Main Render Loop (No Auto-Rotation — Only Smooth Damping & Physiology)
     * ----------------------------------------------------------------------- */
    function renderLoop(now) {
      if (state.destroyed) return;
      rafId = requestAnimationFrame(renderLoop);

      var dt = Math.min((now - lastFrameTime) * 0.001, 0.05);
      lastFrameTime = now;

      // Apply short inertial glide right after drag release (stops cleanly, zero auto-spin)
      if (!ptr.active) {
        if (Math.abs(state.velYaw) > 0.0001) {
          state.targetYaw += state.velYaw;
          state.velYaw *= Math.pow(0.06, dt);
        } else {
          state.velYaw = 0;
        }
        if (Math.abs(state.velPitch) > 0.0001) {
          state.targetPitch = clamp(state.targetPitch + state.velPitch, -0.42, 0.42);
          state.velPitch *= Math.pow(0.05, dt);
        } else {
          state.velPitch = 0;
        }
      }

      // Smooth camera easing
      var ease = 1.0 - Math.exp(-10.5 * dt);
      state.yaw += (state.targetYaw - state.yaw) * ease;
      state.pitch += (state.targetPitch - state.pitch) * ease;

      if (!renderer) return;

      var camPos = [0.0, state.targetY, state.camDist];
      var view = mat4LookAt(camPos, [0.0, state.targetY, 0.0], [0.0, 1.0, 0.0]);
      var proj = mat4Perspective(state.fovY, state.aspect, 0.15, 28.0, renderer.isWebGPU);
      var model = mat4FromYawPitch(state.yaw, state.pitch);
      var mvp = mat4Multiply(mat4Multiply(proj, view), model);

      renderer.render({
        mvp: mvp,
        model: model,
        camPos: camPos,
        time: (now - startTime) * 0.001,
        selectedIndex: state.selectedOrgan ? state.selectedOrgan.index : 0,
        hoverIndex: state.hoverIndex,
        soloMode: state.soloMode,
        isDark: state.isDark,
        aspect: state.aspect
      });
    }

    /* -----------------------------------------------------------------------
     * Async Dual-Backend Boot (WebGPU Primary ➔ WebGL2 Fallback)
     * ----------------------------------------------------------------------- */
    (async function bootEngine() {
      try {
        renderer = await initWebGPU(canvas, geom);
      } catch (gpuErr) {
        renderer = null;
      }

      if (state.destroyed) {
        if (renderer) renderer.destroy();
        return;
      }

      if (!renderer) {
        try {
          renderer = initWebGL2(canvas, geom);
        } catch (glErr) {
          renderer = null;
        }
      }

      if (state.destroyed) {
        if (renderer) renderer.destroy();
        return;
      }

      if (renderer) {
        state.backend = renderer.backend;
        updateCameraFraming();
        if (onEngineReady) {
          onEngineReady({
            backend: state.backend,
            organs: cloneOrgansCatalog(),
            controller: controller
          });
        }
        rafId = requestAnimationFrame(renderLoop);
      } else {
        state.backend = 'unsupported';
        hud.style.display = 'none';
        var fb = document.createElement('div');
        fb.className = 'rja3d-fallback';
        fb.innerHTML = '<strong>🌸 organ cloud 2.0</strong><span>อุปกรณ์นี้ไม่รองรับ WebGPU / WebGL2</span>';
        stage.appendChild(fb);
        if (onEngineReady) {
          onEngineReady({
            backend: 'unsupported',
            organs: cloneOrgansCatalog(),
            controller: controller
          });
        }
      }
    })();

    return controller;
  }

  global.RJCLOUD_ANATOMY_3D = {
    version: '2.0.0',
    mount: mount,
    getOrgansData: cloneOrgansCatalog
  };
})(typeof window !== 'undefined' ? window : globalThis);
