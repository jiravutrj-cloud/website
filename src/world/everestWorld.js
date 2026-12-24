/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/everestWorld.js (Module 7 of 10 — Google Earth Level-B Multi-Patch LOD)
 * Purpose : Renders Mount Everest (27.988121°N, 86.924975°E, 8,848.86m) using
 *           a true Google Earth Dual-Tier Multi-Patch LOD architecture:
 *             • Outer Massif (24.64 × 24.64 km): AWS DEM z12 + ESRI Satellite z13
 *             • Hero Flight Corridor Patch (6.94 × 10.75 km): Dedicated 4K Canvas
 *               Atlas streaming AWS DEM z13 (~16.9m/px) + ESRI Satellite z14 ->
 *               z15 -> z16 (~1.5m/px over Everest North Face FPV!)
 *             • Pixel-Level High-Pass DEM Slope Normal Map (2048px Desktop /
 *               1024px Mobile) revealing sub-vertex couloirs & granite arêtes
 *             • Non-blocking cooperative async shadow/normal baking (zero UI stall)
 *             • Aerial Perspective depth fog, Volumetric Sun God-Rays, subtle
 *               anamorphic lens flare, and WebGPU-safe permanent pools.
 * ============================================================================
 */
// ... existing code ...
// Unified Hero Real-DEM Terrain Footprint (440x440 world units = ~24.64 km x 24.64 km)
const WORLD_CENTER_X = 0.0;
const WORLD_CENTER_Z = 10.0;
const WORLD_WIDTH = 440.0;
const WORLD_DEPTH = 440.0;
const METERS_PER_UNIT = 56.0;

const OUTER_RECT = Object.freeze({
  centerX: WORLD_CENTER_X,
  centerZ: WORLD_CENTER_Z,
  width: WORLD_WIDTH,
  depth: WORLD_DEPTH,
  wxMin: WORLD_CENTER_X - WORLD_WIDTH * 0.5,
  wxMax: WORLD_CENTER_X + WORLD_WIDTH * 0.5,
  wzMin: WORLD_CENTER_Z - WORLD_DEPTH * 0.5,
  wzMax: WORLD_CENTER_Z + WORLD_DEPTH * 0.5
});

// Level-B Dedicated Hero Corridor LOD Patch (~6.94 km x 10.75 km)
// Covers Rongbuk Glacier -> Camp 2 -> North Col -> Everest North Face -> Summit Pyramid
const HERO_CENTER_X = -1.0;
const HERO_CENTER_Z = -12.0;
const HERO_WIDTH = 124.0;
const HERO_DEPTH = 192.0;

const HERO_RECT = Object.freeze({
  centerX: HERO_CENTER_X,
  centerZ: HERO_CENTER_Z,
  width: HERO_WIDTH,
  depth: HERO_DEPTH,
  wxMin: HERO_CENTER_X - HERO_WIDTH * 0.5,
  wxMax: HERO_CENTER_X + HERO_WIDTH * 0.5,
  wzMin: HERO_CENTER_Z - HERO_DEPTH * 0.5,
  wzMax: HERO_CENTER_Z + HERO_DEPTH * 0.5
});

// Cooperative frame yield helper so high-res DEM shadow & normal baking NEVER freezes UI!
function yieldToMainThread() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

// Polite concurrency-limited Promise.allSettled pool for high-zoom tile pyramids
async function runBatchedSettled(taskFactories, concurrency = 10, isDisposedFn = null) {
  const results = new Array(taskFactories.length);
  let cursor = 0;

  async function worker() {
    while (cursor < taskFactories.length) {
      if (isDisposedFn && isDisposedFn()) return;
      const idx = cursor++;
      try {
        const val = await taskFactories[idx]();
        results[idx] = { status: 'fulfilled', value: val };
      } catch (err) {
        results[idx] = { status: 'rejected', reason: err };
      }
    }
  }

  const workerCount = Math.min(concurrency, taskFactories.length);
  const workers = [];
  for (let w = 0; w < workerCount; w++) workers.push(worker());
  await Promise.all(workers);
  return results;
}
// ... existing code ...
/**
 * Computes exact Slippy Map tile index range covering either the full 24.64km
 * Everest massif or an optional high-zoom focus corridor rect.
 */
function getTerrainTileBounds(zoom, focusRect = null) {
  const n = Math.pow(2, zoom);
  const rect = focusRect || OUTER_RECT;
  const wxMin = rect.wxMin;
  const wxMax = rect.wxMax;
  const wzMin = rect.wzMin;
  const wzMax = rect.wzMax;

  const mxA = worldToMercX(wxMin);
  const mxB = worldToMercX(wxMax);
  const myA = worldToMercY(wzMin);
  const myB = worldToMercY(wzMax);

  const mxMin = Math.min(mxA, mxB);
  const mxMax = Math.max(mxA, mxB);
  const myMin = Math.min(myA, myB);
  const myMax = Math.max(myA, myB);

  return {
    n,
    txMin: Math.floor(mxMin * n),
    txMax: Math.floor(mxMax * n),
    tyMin: Math.floor(myMin * n),
    tyMax: Math.floor(myMax * n)
  };
}

/**
 * Downloads real AWS Terrarium DEM tiles (Zoom 12 Outer or Zoom 13 Hero Corridor)
 * via batched Promise.allSettled and decodes RGB -> real elevation in meters
 * into a bilinear-samplable Float32 grid.
 */
async function fetchTerrariumDemGrid(zoom = 12, focusRect = null, isDisposedFn = null) {
  const bounds = getTerrainTileBounds(zoom, focusRect);
  const cols = bounds.txMax - bounds.txMin + 1;
  const rows = bounds.tyMax - bounds.tyMin + 1;
  const tileSize = 256;

  const taskFactories = [];
  for (let ty = bounds.tyMin; ty <= bounds.tyMax; ty++) {
    for (let tx = bounds.txMin; tx <= bounds.txMax; tx++) {
      const tX = tx;
      const tY = ty;
      const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zoom}/${tX}/${tY}.png`;
      taskFactories.push(() =>
        loadCorsImage(url, 14000).then((img) => ({ tx: tX, ty: tY, img }))
      );
    }
  }

  const results = await runBatchedSettled(taskFactories, 10, isDisposedFn);
  if (isDisposedFn && isDisposedFn()) return null;

  let loadedCount = 0;

  const fullW = cols * tileSize;
  const fullH = rows * tileSize;
  const cv = document.createElement('canvas');
  cv.width = fullW;
  cv.height = fullH;
  const ctx = cv.getContext('2d', { willReadFrequently: true });

  // Neutral 5400m base fill in case any single edge tile fails
  ctx.fillStyle = 'rgb(149, 24, 0)';
  ctx.fillRect(0, 0, fullW, fullH);

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (r && r.status === 'fulfilled' && r.value) {
      const { tx, ty, img } = r.value;
      const dx = (tx - bounds.txMin) * tileSize;
      const dy = (ty - bounds.tyMin) * tileSize;
      ctx.drawImage(img, dx, dy, tileSize, tileSize);
      loadedCount++;
    }
  }

  if (loadedCount === 0) return null;

  const imgData = ctx.getImageData(0, 0, fullW, fullH).data;
  const elevGrid = new Float32Array(fullW * fullH);

  for (let p = 0, q = 0; p < elevGrid.length; p++, q += 4) {
    const r = imgData[q];
    const g = imgData[q + 1];
    const b = imgData[q + 2];
    const meters = r * 256.0 + g + b / 256.0 - 32768.0;
    elevGrid[p] = Number.isFinite(meters) ? Math.max(2500.0, Math.min(9100.0, meters)) : 5400.0;
  }

  // Exact world bounds actually covered by the fetched tile grid
  const covWxMin = mercXToWorldX((bounds.txMax + 1) / bounds.n);
  const covWxMax = mercXToWorldX(bounds.txMin / bounds.n);
  const covWzMin = mercYToWorldZ((bounds.tyMax + 1) / bounds.n);
  const covWzMax = mercYToWorldZ(bounds.tyMin / bounds.n);

  function sampleMeters(wx, wz) {
    const mx = worldToMercX(wx) * bounds.n;
    const my = worldToMercY(wz) * bounds.n;
    const fx = (mx - bounds.txMin) * tileSize - 0.5;
    const fy = (my - bounds.tyMin) * tileSize - 0.5;

    const x0 = Math.max(0, Math.min(fullW - 2, Math.floor(fx)));
    const y0 = Math.max(0, Math.min(fullH - 2, Math.floor(fy)));
    const txFrac = Math.max(0, Math.min(1, fx - x0));
    const tyFrac = Math.max(0, Math.min(1, fy - y0));

    const i00 = y0 * fullW + x0;
    const i10 = i00 + 1;
    const i01 = i00 + fullW;
    const i11 = i01 + 1;

    const h0 = elevGrid[i00] + (elevGrid[i10] - elevGrid[i00]) * txFrac;
    const h1 = elevGrid[i01] + (elevGrid[i11] - elevGrid[i01]) * txFrac;
    return h0 + (h1 - h0) * tyFrac;
  }

  return {
    sampleMeters,
    loadedCount,
    totalCount: taskFactories.length,
    covWxMin,
    covWxMax,
    covWzMin,
    covWzMax
  };
}

/**
 * Streams ESRI World Imagery real satellite tiles via concurrency-controlled
 * Promise.allSettled and composites them pixel-for-pixel (180° Mercator-aligned)
 * onto EITHER the Outer 24.64km canvas OR the dedicated Level-B Hero Corridor 4K canvas.
 */
async function streamEsriSatelliteIntoCanvas(
  canvas,
  tex,
  zoom,
  isDisposedFn,
  focusRect = null,
  targetRect = OUTER_RECT,
  featherBorder = false
) {
  const bounds = getTerrainTileBounds(zoom, focusRect || targetRect);
  const wxLeft = targetRect.wxMin;
  const wzTop = targetRect.wzMin;
  const rectW = targetRect.width;
  const rectD = targetRect.depth;
  const cw = canvas.width;
  const ch = canvas.height;

  const taskFactories = [];
  for (let ty = bounds.tyMin; ty <= bounds.tyMax; ty++) {
    for (let tx = bounds.txMin; tx <= bounds.txMax; tx++) {
      const tX = tx;
      const tY = ty;
      const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${tY}/${tX}`;
      taskFactories.push(() =>
        loadCorsImage(url, 16000).then((img) => ({ tx: tX, ty: tY, img }))
      );
    }
  }

  const results = await runBatchedSettled(taskFactories, 10, isDisposedFn);
  if (isDisposedFn && isDisposedFn()) return 0;

  const ctx = canvas.getContext('2d');
  let loaded = 0;

  ctx.save();
  // Crisp Google Earth alpine de-haze & natural snow/granite micro-contrast
  ctx.filter = 'contrast(1.14) saturate(1.10) brightness(1.04)';

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (!r || r.status !== 'fulfilled' || !r.value) continue;

    const { tx, ty, img } = r.value;
    const mx0 = tx / bounds.n;
    const mx1 = (tx + 1) / bounds.n;
    const my0 = ty / bounds.n;
    const my1 = (ty + 1) / bounds.n;

    // Exact world coordinates of tile bounds (mx increases -> -X; my increases -> -Z)
    const tileWxMin = mercXToWorldX(mx1);
    const tileWxMax = mercXToWorldX(mx0);
    const tileWzMin = mercYToWorldZ(my1);
    const tileWzMax = mercYToWorldZ(my0);

    // Map world rect to exact PlaneGeometry UV -> Canvas pixel coordinates
    const px0 = ((tileWxMin - wxLeft) / rectW) * cw;
    const px1 = ((tileWxMax - wxLeft) / rectW) * cw;
    const py0 = ((tileWzMin - wzTop) / rectD) * ch;
    const py1 = ((tileWzMax - wzTop) / rectD) * ch;

    const pw = px1 - px0;
    const ph = py1 - py0;

    // Slight +0.75px bleed prevents sub-pixel tile seam lines under anisotropic filtering
    ctx.save();
    ctx.translate(px0 + pw, py0 + ph);
    ctx.scale(-1, -1);
    ctx.drawImage(img, -0.5, -0.5, pw + 1.0, ph + 1.0);
    ctx.restore();
    loaded++;
  }

  ctx.restore();

  if (loaded > 0 && featherBorder) {
    // Feather outer 6% canvas border smoothly into atmospheric horizon mist (Outer massif only)
    const gEdge = ctx.createRadialGradient(
      cw * 0.5,
      ch * 0.5,
      cw * 0.37,
      cw * 0.5,
      ch * 0.5,
      cw * 0.53
    );
    gEdge.addColorStop(0.0, 'rgba(130, 158, 192, 0.0)');
    gEdge.addColorStop(1.0, 'rgba(130, 158, 192, 0.48)');
    ctx.fillStyle = gEdge;
    ctx.fillRect(0, 0, cw, ch);
  }

  if (loaded > 0) {
    tex.needsUpdate = true;
  }

  return loaded;
}

// ============================================================================
// 4. PROCEDURAL FALLBACK SATELLITE CANVAS, CORRIDOR ALPHA & PIXEL DEM NORMALS
// ============================================================================
function createInitialSatelliteCanvas(size = 2048, targetRect = OUTER_RECT) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');

  // Paint instant high-detail alpine glacier/granite base on Frame 0 (offline-safe)
  const lowSize = 256;
  const tmp = document.createElement('canvas');
  tmp.width = lowSize;
  tmp.height = lowSize;
  const tctx = tmp.getContext('2d');
  const img = tctx.createImageData(lowSize, lowSize);
  const d = img.data;

  const wxLeft = targetRect.wxMin;
  const wzTop = targetRect.wzMin;
  const rectW = targetRect.width;
  const rectD = targetRect.depth;

  for (let py = 0; py < lowSize; py++) {
    const wz = wzTop + (py / (lowSize - 1)) * rectD;
    for (let px = 0; px < lowSize; px++) {
      const wx = wxLeft + (px / (lowSize - 1)) * rectW;
      const elev = evalFallbackEverestMeters(wx, wz);
      const ex = evalFallbackEverestMeters(wx + 2.2, wz) - elev;
      const ez = evalFallbackEverestMeters(wx, wz + 2.2) - elev;
      const slope = 1.0 / Math.sqrt(1.0 + (ex * ex + ez * ez) * 0.00028);

      const nRock = cpuRidged(wx * 0.09, wz * 0.09, 3);
      const strata = Math.sin(elev * 0.025 + nRock * 4.5) * 0.5 + 0.5;

      const snowK = Math.max(
        0,
        Math.min(1, (slope - 0.52) * 3.1 + (nRock - 0.5) * 0.45 + (elev - 6200) * 0.00008)
      );
      const yb = Math.exp(-Math.pow((elev - 8350) / 180, 2)) * 0.42;

      let rr = 48 + strata * 34 + nRock * 28;
      let gg = 56 + strata * 34 + nRock * 26;
      let bb = 72 + strata * 36 + nRock * 24;

      rr = rr * (1 - yb) + 146 * yb;
      gg = gg * (1 - yb) + 132 * yb;
      bb = bb * (1 - yb) + 114 * yb;

      const glacierK = Math.max(0, Math.min(1, (5900 - elev) / 700)) * 0.45;
      const snowR = 236 * (1 - glacierK) + 178 * glacierK;
      const snowG = 242 * (1 - glacierK) + 214 * glacierK;
      const snowB = 250 * (1 - glacierK) + 242 * glacierK;

      const idx = (py * lowSize + px) * 4;
      d[idx] = Math.round(rr + (snowR - rr) * snowK);
      d[idx + 1] = Math.round(gg + (snowG - gg) * snowK);
      d[idx + 2] = Math.round(bb + (snowB - bb) * snowK);
      d[idx + 3] = 255;
    }
  }

  tctx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tmp, 0, 0, size, size);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 16;
  tex.needsUpdate = true;

  return { canvas: cv, texture: tex };
}

/**
 * Generates a soft smoothstep perimeter feather alphaMap for the Hero Corridor
 * LOD Patch so its outer 12% dissolves seamlessly into the 24.64km outer massif.
 */
function createCorridorFeatherAlphaTexture() {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const smoothEdge = (t) => {
    const c = Math.max(0.0, Math.min(1.0, t));
    return c * c * (3.0 - 2.0 * c);
  };

  for (let py = 0; py < size; py++) {
    const v = py / (size - 1);
    const edgeV = Math.min(smoothEdge(v / 0.12), smoothEdge((1.0 - v) / 0.12));
    for (let px = 0; px < size; px++) {
      const u = px / (size - 1);
      const edgeU = Math.min(smoothEdge(u / 0.12), smoothEdge((1.0 - u) / 0.12));
      const a = Math.round(edgeU * edgeV * 255);
      const idx = (py * size + px) * 4;
      d[idx] = a;
      d[idx + 1] = a;
      d[idx + 2] = a;
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Allocates a pre-bound tangent-space DEM Normal Map CanvasTexture (flat neutral
 * #8080ff on Frame 0) that gets hydrated asynchronously with pixel-level
 * High-Pass DEM Slope Normals + isotropic alpine granite micro-relief!
 */
function createPreallocatedDemNormalCanvas(size = 1024) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = 'rgb(128, 128, 255)';
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return { canvas: cv, texture: tex };
}

/**
 * Asynchronously bakes a true Pixel-Level High-Pass DEM Normal Map (2048px on
 * Desktop Ultra, 1024px on Mobile) from the real AWS Terrarium DEM grid:
 *   • Extracts sub-vertex ridges, couloirs, snow flutes & rock ribs via
 *     high-pass decomposition (exact DEM height minus macro vertex-scale blur)
 *     so macro vertex normals are NEVER double-counted!
 *   • Blends fine isotropic granite/crystalline snow micro-grain (ZERO stripes!)
 *   • Yields cooperatively every 48 rows so the 60 FPS WebGPU loop never stalls!
 */
async function bakeHighPassDemNormalMapAsync(
  canvas,
  tex,
  targetRect,
  sampleMetersFn,
  isDisposedFn,
  strength = 1.45
) {
  const size = canvas.width;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const wxLeft = targetRect.wxMin;
  const wzTop = targetRect.wzMin;
  const rectW = targetRect.width;
  const rectD = targetRect.depth;

  const stepWx = rectW / (size - 1);
  const stepWz = rectD / (size - 1);

  // Pass 1: Sample exact world-Y heightfield into Float32 grid (chunked async)
  const hGrid = new Float32Array(size * size);
  for (let py = 0; py < size; py++) {
    const wz = wzTop + (py / (size - 1)) * rectD;
    const rowOff = py * size;
    for (let px = 0; px < size; px++) {
      const wx = wxLeft + (px / (size - 1)) * rectW;
      hGrid[rowOff + px] = metersToWorldY(sampleMetersFn(wx, wz), wx, wz);
    }
    if ((py & 63) === 63) {
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return;
    }
  }

  // Pass 2: Compute High-Pass Detail + Isotropic Granite Micro-Grain -> Tangent-Space Normal
  // Macro blur radius (~5px) separates sub-vertex detail from macro mesh vertex normals!
  const macroR = size >= 2048 ? 6 : 4;
  const inv2StepWx = 0.5 / stepWx;
  const inv2StepWz = 0.5 / stepWz;

  for (let py = 0; py < size; py++) {
    const ym = Math.max(0, py - 1);
    const yp = Math.min(size - 1, py + 1);
    const yMb = Math.max(0, py - macroR);
    const yPb = Math.min(size - 1, py + macroR);
    const wz = wzTop + (py / (size - 1)) * rectD;
    const rowOff = py * size;

    for (let px = 0; px < size; px++) {
      const xm = Math.max(0, px - 1);
      const xp = Math.min(size - 1, px + 1);
      const xMb = Math.max(0, px - macroR);
      const xPb = Math.min(size - 1, px + macroR);
      const wx = wxLeft + (px / (size - 1)) * rectW;

      // Fine pixel-level DEM gradient
      const fineDx = (hGrid[rowOff + xp] - hGrid[rowOff + xm]) * inv2StepWx;
      const fineDz = (hGrid[yp * size + px] - hGrid[ym * size + px]) * inv2StepWz;

      // Macro vertex-scale DEM gradient (subtracted so macro slopes aren't doubled!)
      const macroDx = (hGrid[rowOff + xPb] - hGrid[rowOff + xMb]) / ((xPb - xMb) * stepWx || 1.0);
      const macroDz = (hGrid[yPb * size + px] - hGrid[yMb * size + px]) / ((yPb - yMb) * stepWz || 1.0);

      // High-pass sub-vertex ridge/couloir slope + subtle 28% macro crispness boost
      let slopeX = (fineDx - macroDx * 0.72) * strength;
      let slopeZ = (fineDz - macroDz * 0.72) * strength;

      // Add subtle isotropic alpine granite/snow micro-grain (no directional stripes!)
      const g0 = cpuNoise(wx * 0.85, wz * 0.85) * 0.65 + cpuNoise(wx * 2.1, wz * 2.1) * 0.35;
      const gx = cpuNoise(wx * 0.85 + 0.25, wz * 0.85) * 0.65 + cpuNoise(wx * 2.1 + 0.6, wz * 2.1) * 0.35;
      const gz = cpuNoise(wx * 0.85, wz * 0.85 + 0.25) * 0.65 + cpuNoise(wx * 2.1, wz * 2.1 + 0.6) * 0.35;
      slopeX += (gx - g0) * 0.28;
      slopeZ += (gz - g0) * 0.28;

      // Tangent-space normal for PlaneGeometry rotated -PI/2 around X (T=+X, B=-Z, N=+Y):
      //   nx_tan = -dy/dwx, ny_tan = +dy/dwz, nz_tan = 1.0
      const nx = -slopeX;
      const ny = slopeZ;
      const nz = 1.0;
      const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);

      const idx = (rowOff + px) * 4;
      d[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }

    if ((py & 47) === 47) {
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return;
    }
  }

  ctx.putImageData(img, 0, 0);
  tex.needsUpdate = true;
}

// ============================================================================
// 5. IN-PLACE DEM GEOMETRY, RAYMARCHED ALPINE SHADOWS & CAVITY AO BAKER
// ============================================================================
function createPreallocatedTerrainGeometry(segX, segZ, targetRect = OUTER_RECT, useFocusWarp = true) {
  const geo = new THREE.PlaneGeometry(targetRect.width, targetRect.depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const posAttr = geo.attributes.position;
  const uvAttr = geo.attributes.uv;
  const count = posAttr.count;

  // Pre-allocate vertex color buffer before Frame 1 (WebGPU pipeline stability!)
  const colorArray = new Float32Array(count * 3);
  colorArray.fill(1.0);
  geo.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

  const wxLeft = targetRect.wxMin;
  const wzTop = targetRect.wzMin;
  const cols = segX + 1;
  const rows = segZ + 1;

  for (let iz = 0; iz < rows; iz++) {
    const tz = iz / segZ;
    const wzNorm = useFocusWarp ? warpCoord(tz, 0.42, 0.28) : warpCoord(tz, 0.36, 0.16);
    const wz = wzTop + wzNorm * targetRect.depth;

    for (let ix = 0; ix < cols; ix++) {
      const tx = ix / segX;
      const wxNorm = useFocusWarp ? warpCoord(tx, 0.5, 0.30) : warpCoord(tx, 0.5, 0.14);
      const wx = wxLeft + wxNorm * targetRect.width;

      const idx = iz * cols + ix;
      posAttr.setXYZ(idx, wx - targetRect.centerX, 0.0, wz - targetRect.centerZ);
      // Exact world-locked UV matching target canvas pixel-for-pixel
      uvAttr.setXY(idx, wxNorm, 1.0 - wzNorm);
    }
  }

  posAttr.needsUpdate = true;
  uvAttr.needsUpdate = true;
  return geo;
}

/**
 * Computes exact vertex Y + Raymarched Golden Alpenglow mountain shadows +
 * Multi-scale Cavity AO for a single vertex index.
 */
function shadeEverestVertex(
  i,
  posAttr,
  normAttr,
  colAttr,
  targetRect,
  sampleMetersFn,
  sunX,
  sunY,
  sunZ,
  raySteps
) {
  const wx = posAttr.getX(i) + targetRect.centerX;
  const wy = posAttr.getY(i);
  const wz = posAttr.getZ(i) + targetRect.centerZ;

  const nx = normAttr.getX(i);
  const ny = normAttr.getY(i);
  const nz = normAttr.getZ(i);

  // 2A. Multi-scale Laplacian Cavity AO (crisp ridges vs recessed couloirs)
  const hL1 = metersToWorldY(sampleMetersFn(wx - 2.0, wz), wx - 2.0, wz);
  const hR1 = metersToWorldY(sampleMetersFn(wx + 2.0, wz), wx + 2.0, wz);
  const hB1 = metersToWorldY(sampleMetersFn(wx, wz - 2.0), wx, wz - 2.0);
  const hF1 = metersToWorldY(sampleMetersFn(wx, wz + 2.0), wx, wz + 2.0);
  const avgLocal = (hL1 + hR1 + hB1 + hF1) * 0.25;

  const hL2 = metersToWorldY(sampleMetersFn(wx - 7.0, wz), wx - 7.0, wz);
  const hR2 = metersToWorldY(sampleMetersFn(wx + 7.0, wz), wx + 7.0, wz);
  const hB2 = metersToWorldY(sampleMetersFn(wx, wz - 7.0), wx, wz - 7.0);
  const hF2 = metersToWorldY(sampleMetersFn(wx, wz + 7.0), wx, wz + 7.0);
  const avgMacro = (hL2 + hR2 + hB2 + hF2) * 0.25;

  const ridgeConvex = (wy - avgLocal) * 0.36 + (wy - avgMacro) * 0.14;
  const cavityAO = Math.max(0.56, Math.min(1.06, 0.88 + ridgeConvex * 0.24));

  // 2B. Raymarched Soft Penumbra Terrain Self-Shadowing against Real DEM Peaks
  let shadowOcc = 0.0;
  for (let s = 0; s < raySteps.length; s++) {
    const dist = raySteps[s];
    const sx = wx + sunX * dist;
    const sz = wz + sunZ * dist;
    const rayY = wy + sunY * dist;
    const terrainY = metersToWorldY(sampleMetersFn(sx, sz), sx, sz);
    const diff = terrainY - rayY;
    if (diff > 0.05) {
      const occ = Math.min(1.0, diff / (1.4 + dist * 0.055));
      if (occ > shadowOcc) shadowOcc = occ;
      if (shadowOcc >= 0.96) break;
    }
  }

  const ndl = Math.max(0.0, nx * sunX + ny * sunY + nz * sunZ);
  const sunVis = (1.0 - shadowOcc * 0.78) * Math.min(1.0, 0.30 + ndl * 1.18);

  // 2C. Altitude-Based Alpenglow & Luminous Himalayan Sapphire Shadow Palette
  const altNorm = Math.max(0.0, Math.min(1.0, (wy - -14.0) / 48.0));
  const steepRock = Math.max(0.0, Math.min(1.0, (0.80 - ny) * 2.1));

  const shR = 0.52 + altNorm * 0.10;
  const shG = 0.64 + altNorm * 0.10;
  const shB = 0.86 + altNorm * 0.08;

  const warmK = altNorm * 0.58 + (1.0 - steepRock) * 0.22;
  const litR = 0.98 + warmK * 0.02;
  const litG = 0.96 - warmK * 0.01;
  const litB = 0.94 - warmK * 0.06;

  let r = (shR + (litR - shR) * sunVis) * cavityAO;
  let g = (shG + (litG - shG) * sunVis) * cavityAO;
  let b = (shB + (litB - shB) * sunVis) * cavityAO;

  const valleyMist = Math.max(0.0, Math.min(1.0, (-8.0 - wy) / 14.0)) * 0.32;
  r = r * (1.0 - valleyMist) + 0.72 * valleyMist;
  g = g * (1.0 - valleyMist) + 0.82 * valleyMist;
  b = b * (1.0 - valleyMist) + 0.94 * valleyMist;

  colAttr.setXYZ(
    i,
    Math.max(0.28, Math.min(1.0, r)),
    Math.max(0.34, Math.min(1.0, g)),
    Math.max(0.44, Math.min(1.0, b))
  );
}

/**
 * Synchronous instant Frame-0 terrain baker for immediate startup display.
 */
function bakeEverestTerrainInPlace(
  geo,
  sampleMetersFn,
  targetRect = OUTER_RECT,
  isHeroPatch = false
) {
  const posAttr = geo.attributes.position;
  const colAttr = geo.attributes.color;
  const count = posAttr.count;

  let peakWorldX = SUMMIT_WORLD_X;
  let peakWorldY = WORLD_SUMMIT_Y;
  let peakWorldZ = SUMMIT_WORLD_Z;
  let maxSummitSearchY = -999.0;

  for (let i = 0; i < count; i++) {
    const wx = posAttr.getX(i) + targetRect.centerX;
    const wz = posAttr.getZ(i) + targetRect.centerZ;
    const elevM = sampleMetersFn(wx, wz);
    let wy = metersToWorldY(elevM, wx, wz);

    // Subtle +0.07u interior lift on Hero Patch tapering to 0 at feathered edge -> zero Z-fighting!
    if (isHeroPatch) {
      const rx = Math.abs((wx - targetRect.centerX) / (targetRect.width * 0.5));
      const rz = Math.abs((wz - targetRect.centerZ) / (targetRect.depth * 0.5));
      const innerMask = Math.max(0.0, Math.min(1.0, (0.94 - Math.max(rx, rz)) / 0.14));
      wy += innerMask * 0.07;
    }

    posAttr.setY(i, wy);

    if (
      Math.abs(wx - SUMMIT_WORLD_X) < 16.0 &&
      Math.abs(wz - SUMMIT_WORLD_Z) < 16.0 &&
      wy > maxSummitSearchY
    ) {
      maxSummitSearchY = wy;
      peakWorldX = wx;
      peakWorldY = wy;
      peakWorldZ = wz;
    }
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  const normAttr = geo.attributes.normal;

  const sunLen = Math.hypot(0.76, 0.27, -0.34);
  const sunX = 0.76 / sunLen;
  const sunY = 0.27 / sunLen;
  const sunZ = -0.34 / sunLen;
  const raySteps = [2.4, 5.2, 9.0, 14.0, 20.5, 29.0, 40.0, 54.0, 72.0];

  for (let i = 0; i < count; i++) {
    shadeEverestVertex(
      i,
      posAttr,
      normAttr,
      colAttr,
      targetRect,
      sampleMetersFn,
      sunX,
      sunY,
      sunZ,
      raySteps
    );
  }

  colAttr.needsUpdate = true;
  return { peakWorldX, peakWorldY, peakWorldZ };
}

/**
 * Cooperative non-blocking async terrain baker for Real DEM updates (Zoom 12 & 13).
 * Yields every 4,096 vertices so the 60 FPS WebGPU loop NEVER stutters!
 */
async function bakeEverestTerrainAsync(
  geo,
  sampleMetersFn,
  targetRect,
  isHeroPatch,
  isDisposedFn
) {
  const posAttr = geo.attributes.position;
  const colAttr = geo.attributes.color;
  const count = posAttr.count;

  let peakWorldX = SUMMIT_WORLD_X;
  let peakWorldY = WORLD_SUMMIT_Y;
  let peakWorldZ = SUMMIT_WORLD_Z;
  let maxSummitSearchY = -999.0;

  // Pass 1: Update Y heights in-place from Real DEM (chunked)
  for (let i = 0; i < count; i++) {
    const wx = posAttr.getX(i) + targetRect.centerX;
    const wz = posAttr.getZ(i) + targetRect.centerZ;
    const elevM = sampleMetersFn(wx, wz);
    let wy = metersToWorldY(elevM, wx, wz);

    if (isHeroPatch) {
      const rx = Math.abs((wx - targetRect.centerX) / (targetRect.width * 0.5));
      const rz = Math.abs((wz - targetRect.centerZ) / (targetRect.depth * 0.5));
      const innerMask = Math.max(0.0, Math.min(1.0, (0.94 - Math.max(rx, rz)) / 0.14));
      wy += innerMask * 0.07;
    }

    posAttr.setY(i, wy);

    if (
      Math.abs(wx - SUMMIT_WORLD_X) < 16.0 &&
      Math.abs(wz - SUMMIT_WORLD_Z) < 16.0 &&
      wy > maxSummitSearchY
    ) {
      maxSummitSearchY = wy;
      peakWorldX = wx;
      peakWorldY = wy;
      peakWorldZ = wz;
    }

    if ((i & 8191) === 8191) {
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return null;
    }
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  const normAttr = geo.attributes.normal;

  const sunLen = Math.hypot(0.76, 0.27, -0.34);
  const sunX = 0.76 / sunLen;
  const sunY = 0.27 / sunLen;
  const sunZ = -0.34 / sunLen;
  const raySteps = [2.4, 5.2, 9.0, 14.0, 20.5, 29.0, 40.0, 54.0, 72.0];

  // Pass 2: Raymarched Mountain Shadows + Cavity AO (chunked every 4,096 vertices)
  for (let i = 0; i < count; i++) {
    shadeEverestVertex(
      i,
      posAttr,
      normAttr,
      colAttr,
      targetRect,
      sampleMetersFn,
      sunX,
      sunY,
      sunZ,
      raySteps
    );

    if ((i & 4095) === 4095) {
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return null;
    }
  }

  colAttr.needsUpdate = true;
  return { peakWorldX, peakWorldY, peakWorldZ };
}
// ... existing code ...
  // 3. Pre-Allocated Dual-Tier Google Earth Level-B Multi-Patch LOD Everest
  //    (ALL BufferAttributes & CanvasTextures pre-bound before Frame 1 — ZERO WebGPU stalls!)
  //    Tier 1 (Outer 24.64km Massif): Desktop 288x288 + 4K | Mobile 144x144 + 2K
  //    Tier 2 (Hero Corridor 6.94x10.75km): Desktop 320x384 + 4K (ESRI z16!) + 2K DEM Normal Map
  //                                         Mobile  160x192 + 2K (ESRI z15!) + 1K DEM Normal Map
  const outerSegX = isMobile ? 144 : state.ultra ? 288 : 196;
  const outerSegZ = isMobile ? 144 : state.ultra ? 288 : 196;
  const heroSegX = isMobile ? 160 : state.ultra ? 320 : 224;
  const heroSegZ = isMobile ? 192 : state.ultra ? 384 : 256;

  const everestGeo = createPreallocatedTerrainGeometry(outerSegX, outerSegZ, OUTER_RECT, true);
  const satBundle = createInitialSatelliteCanvas(!isMobile && state.ultra ? 4096 : 2048, OUTER_RECT);
  const outerDemNormalBundle = createPreallocatedDemNormalCanvas(1024);

  const heroGeo = createPreallocatedTerrainGeometry(heroSegX, heroSegZ, HERO_RECT, false);
  const heroSatBundle = createInitialSatelliteCanvas(!isMobile && state.ultra ? 4096 : 2048, HERO_RECT);
  const heroDemNormalBundle = createPreallocatedDemNormalCanvas(!isMobile && state.ultra ? 2048 : 1024);
  const heroFeatherAlphaTex = createCorridorFeatherAlphaTexture();

  // Tier 1 Outer Massif Material (Real ESRI Satellite + Baked Shadow/AO + Pixel DEM Normals)
  const everestMat = new THREE.MeshStandardMaterial({
    map: satBundle.texture,
    normalMap: outerDemNormalBundle.texture,
    normalScale: new THREE.Vector2(0.85, 0.85),
    vertexColors: true,
    color: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0x0b1a30),
    emissiveIntensity: 0.18,
    roughness: 0.82,
    metalness: 0.03,
    envMapIntensity: 0.56,
    fog: true
  });

  // Tier 2 Level-B Hero Corridor LOD Material (4K ESRI z16 + 2K High-Pass DEM Normals + Feathered Alpha)
  const heroMat = new THREE.MeshStandardMaterial({
    map: heroSatBundle.texture,
    normalMap: heroDemNormalBundle.texture,
    normalScale: new THREE.Vector2(0.95, 0.95),
    alphaMap: heroFeatherAlphaTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexColors: true,
    color: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0x0b1a30),
    emissiveIntensity: 0.18,
    roughness: 0.80,
    metalness: 0.03,
    envMapIntensity: 0.58,
    fog: true
  });

  // Populate Frame 0 immediately with procedural Everest North Face fallback
  const initPeak = bakeEverestTerrainInPlace(everestGeo, evalFallbackEverestMeters, OUTER_RECT, false);
  bakeEverestTerrainInPlace(heroGeo, evalFallbackEverestMeters, HERO_RECT, true);

  const everestTerrainMesh = new THREE.Mesh(everestGeo, everestMat);
  everestTerrainMesh.position.set(OUTER_RECT.centerX, 0.0, OUTER_RECT.centerZ);
  everestTerrainMesh.castShadow = false;
  everestTerrainMesh.receiveShadow = false;
  everestTerrainMesh.frustumCulled = false;
  everestTerrainMesh.renderOrder = 0;
  himalayaGroup.add(everestTerrainMesh);

  const heroCorridorMesh = new THREE.Mesh(heroGeo, heroMat);
  heroCorridorMesh.position.set(HERO_RECT.centerX, 0.0, HERO_RECT.centerZ);
  heroCorridorMesh.castShadow = false;
  heroCorridorMesh.receiveShadow = false;
  heroCorridorMesh.frustumCulled = false;
  heroCorridorMesh.renderOrder = 1;
  himalayaGroup.add(heroCorridorMesh);
// ... existing code ...
  // --------------------------------------------------------------------------
  // 12A. ASYNC LEVEL-B GOOGLE EARTH MULTI-PATCH LOD HYDRATION PIPELINE
  //      Pass 1: Outer DEM z12 + Outer ESRI z12 + Hero Corridor ESRI z14
  //      Pass 2: Hero DEM z13 (~16.9m/px!) -> Unified Seamless DEM Sampler ->
  //              Async Bake Hero & Outer Meshes + 2048px High-Pass DEM Normals!
  //      Pass 3: Outer Massif ESRI z13 (full 24.64 km)
  //      Pass 4: Hero Corridor ESRI z15 (~2.5m/px flight corridor!)
  //      Pass 5: Everest North Face & Summit FPV ESRI z16 (~1.5m/px Desktop Ultra!)
  // --------------------------------------------------------------------------
  async function hydrateRealEverestData() {
    try {
      // Pass 1: Fast initial outer & corridor hydration in parallel
      const [dem12Res] = await Promise.allSettled([
        fetchTerrariumDemGrid(12, OUTER_RECT, () => isDisposed),
        streamEsriSatelliteIntoCanvas(
          satBundle.canvas,
          satBundle.texture,
          12,
          () => isDisposed,
          OUTER_RECT,
          OUTER_RECT,
          true
        ),
        streamEsriSatelliteIntoCanvas(
          heroSatBundle.canvas,
          heroSatBundle.texture,
          14,
          () => isDisposed,
          HERO_RECT,
          HERO_RECT,
          false
        )
      ]);

      if (isDisposed) return;

      const dem12 =
        dem12Res.status === 'fulfilled' && dem12Res.value && dem12Res.value.sampleMeters
          ? dem12Res.value
          : null;

      // Pass 2: Fetch higher-resolution AWS Terrarium DEM Zoom 13 (~16.9m/px) for Hero Corridor!
      const dem13 = await fetchTerrariumDemGrid(13, HERO_RECT, () => isDisposed);
      if (isDisposed) return;

      // Build unified seamless DEM sampler: blends DEM z13 inside Hero Corridor -> DEM z12 outside!
      const fallbackSampler = dem12 ? dem12.sampleMeters : evalFallbackEverestMeters;
      const sampleBestMeters = (wx, wz) => {
        if (dem13) {
          const margin = 12.0;
          const dx = Math.min(wx - HERO_RECT.wxMin, HERO_RECT.wxMax - wx);
          const dz = Math.min(wz - HERO_RECT.wzMin, HERO_RECT.wzMax - wz);
          const minEdge = Math.min(dx, dz);
          if (minEdge >= margin) {
            return dem13.sampleMeters(wx, wz);
          }
          if (minEdge > 0.0) {
            const t = minEdge / margin;
            const s = t * t * (3.0 - 2.0 * t);
            return fallbackSampler(wx, wz) * (1.0 - s) + dem13.sampleMeters(wx, wz) * s;
          }
        }
        return fallbackSampler(wx, wz);
      };

      // Cooperatively bake both meshes + Pixel-Level High-Pass DEM Normal Maps (zero UI freeze!)
      if (dem12 || dem13) {
        const heroPeak = await bakeEverestTerrainAsync(
          heroGeo,
          sampleBestMeters,
          HERO_RECT,
          true,
          () => isDisposed
        );
        if (isDisposed) return;
        if (heroPeak) {
          summitPlume.setAnchor(heroPeak.peakWorldX, heroPeak.peakWorldY, heroPeak.peakWorldZ);
        }

        await bakeEverestTerrainAsync(
          everestGeo,
          sampleBestMeters,
          OUTER_RECT,
          false,
          () => isDisposed
        );
        if (isDisposed) return;

        // Bake razor-sharp Pixel-Level High-Pass DEM Normal Maps (2048px Hero + 1024px Outer)
        await bakeHighPassDemNormalMapAsync(
          heroDemNormalBundle.canvas,
          heroDemNormalBundle.texture,
          HERO_RECT,
          sampleBestMeters,
          () => isDisposed,
          1.55
        );
        if (isDisposed) return;

        await bakeHighPassDemNormalMapAsync(
          outerDemNormalBundle.canvas,
          outerDemNormalBundle.texture,
          OUTER_RECT,
          sampleBestMeters,
          () => isDisposed,
          1.30
        );
        if (isDisposed) return;
      }

      // Pass 3: Crisp Outer Massif ESRI Satellite Zoom 13 (full 24.64km panorama)
      await streamEsriSatelliteIntoCanvas(
        satBundle.canvas,
        satBundle.texture,
        13,
        () => isDisposed,
        OUTER_RECT,
        OUTER_RECT,
        true
      );
      if (isDisposed) return;

      // Pass 4: Google Earth Level-B Hero Corridor ESRI Satellite Zoom 15 (~2.5m/pixel!)
      const z15CorridorRect = isMobile
        ? { wxMin: -34.0, wxMax: 32.0, wzMin: -96.0, wzMax: 44.0 }
        : { wxMin: -46.0, wxMax: 44.0, wzMin: -100.0, wzMax: 68.0 };

      await streamEsriSatelliteIntoCanvas(
        heroSatBundle.canvas,
        heroSatBundle.texture,
        15,
        () => isDisposed,
        z15CorridorRect,
        HERO_RECT,
        false
      );
      if (isDisposed) return;

      // Pass 5 (Desktop Ultra): Hyper-Sharp ESRI Zoom 16 (~1.5m/pixel!) on Everest North Face & Summit FPV!
      if (!isMobile && state.ultra) {
        const z16SummitFpvRect = {
          wxMin: -26.0,
          wxMax: 22.0,
          wzMin: -90.0,
          wzMax: -24.0
        };
        await streamEsriSatelliteIntoCanvas(
          heroSatBundle.canvas,
          heroSatBundle.texture,
          16,
          () => isDisposed,
          z16SummitFpvRect,
          HERO_RECT,
          false
        );
      }
    } catch (err) {
      console.warn('[everestWorld] Real DEM/Satellite hydration fallback active:', err);
    }
  }
// ... existing code ...
    // 2. Terrain Act Color Grading & Smooth Dissolve into Obsidian Stratosphere
    //    (Synchronized identically across Outer Massif & Level-B Hero Corridor Patch!)
    tmpTerrainTint.copy(cCobaltTerrain).lerp(cWarmTerrain, sunsetStr);
    tmpTerrainTint.lerp(fogObsidianColor, Math.min(1.0, darkFactor * 1.18));
    everestMat.color.copy(tmpTerrainTint);
    heroMat.color.copy(tmpTerrainTint);

    tmpEmissiveTint.copy(cBaseEmissive).lerp(cAuroraEmissive, auroraEnv * 0.72);
    tmpEmissiveTint.lerp(cNightEmissive, darkFactor);
    everestMat.emissive.copy(tmpEmissiveTint);
    heroMat.emissive.copy(tmpEmissiveTint);
    const emInt = (0.18 + auroraEnv * 0.34) * (1.0 - darkFactor * 0.92);
    everestMat.emissiveIntensity = emInt;
    heroMat.emissiveIntensity = emInt;
// ... existing code ...
    himalayaGroup.visible = true;
    himalayaGroup.scale.setScalar(1.0);
    everestTerrainMesh.visible = true;
    everestTerrainMesh.scale.setScalar(1.0);
    heroCorridorMesh.visible = true;
    heroCorridorMesh.scale.setScalar(1.0);
    horizonInner.mesh.visible = true;
    horizonOuter.mesh.visible = true;
    basinMesh.visible = true;
// ... existing code ...
  function updateIdle({ t, cameraPos }) {
    himalayaGroup.visible = true;
    himalayaGroup.scale.setScalar(1.0);
    everestTerrainMesh.visible = true;
    everestTerrainMesh.scale.setScalar(1.0);
    heroCorridorMesh.visible = true;
    heroCorridorMesh.scale.setScalar(1.0);
    horizonInner.mesh.visible = true;
    horizonOuter.mesh.visible = true;
    basinMesh.visible = true;
// ... existing code ...
    // WebGPU-safe tuck: once camera clears Everest Summit into the Aurora corridor (p >= 0.665),
    // tuck terrain, Hero LOD Patch & horizon cleanly via scale(0.0001) so Diamond Heart Impact is 100% unobstructed!
    const mountainScale = p < 0.665 ? 1.0 : 0.0001;
    everestTerrainMesh.visible = true;
    everestTerrainMesh.scale.setScalar(mountainScale);
    heroCorridorMesh.visible = true;
    heroCorridorMesh.scale.setScalar(mountainScale);
    basinMesh.visible = true;
    basinMesh.scale.setScalar(mountainScale);
// ... existing code ...
  function dispose() {
    isDisposed = true;
    try {
      scene.fog = null;
      sunLensRig.dispose();
      satBundle.texture.dispose();
      heroSatBundle.texture.dispose();
      outerDemNormalBundle.texture.dispose();
      heroDemNormalBundle.texture.dispose();
      heroFeatherAlphaTex.dispose();
      horizonAlphaTex.dispose();
      for (let i = 0; i < cloudTextures.length; i++) {
        cloudTextures[i].dispose();
      }
      himalayaGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      });
    } catch (_) {}
  }
// ... existing code ...
