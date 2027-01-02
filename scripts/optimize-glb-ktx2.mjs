#!/usr/bin/env node
/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : ORGAN CLOUD 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : scripts/optimize-glb-ktx2.mjs (BUILD 20:74 — Step 5/5 Asset Pipeline)
 * Purpose : Converts all 9 NASA / Ground Complex / 8K Earth .glb models in
 *           ./assets/ into GPU-Native KTX2 (Basis Universal UASTC + Zstd) +
 *           Meshopt compressed .glb files while STRICTLY preserving:
 *             • Original scene graph hierarchy & mesh/material names (required
 *               by spaceDataCenter.js solar, cloud, flag & ground-plane guards)
 *             • Rigged astronaut skeleton bones (astronaut_clean.glb)
 *             • Native 8K resolution (8192x4096) on earth_8k.glb (4x less VRAM!)
 *
 * Requirements (One-time install on macOS / Windows):
 *   1. Node.js 18+  (https://nodejs.org)
 *   2. KTX-Software (provides `ktx` / `toktx` encoder):
 *        • macOS  : brew install ktx-software
 *        • Windows: Download KTX-Software from GitHub KhronosGroup/KTX-Software
 *
 * Usage (Run from repository root folder containing ./assets/):
 *   node scripts/optimize-glb-ktx2.mjs               # Safe export to ./assets_ktx2/
 *   node scripts/optimize-glb-ktx2.mjs --in-place    # Auto-backup ./assets/ -> replace
 *   node scripts/optimize-glb-ktx2.mjs --meshopt-only # Compress geometry only (no KTX)
 * ============================================================================
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

// ============================================================================
// 1. AUTHORITATIVE ASSET MANIFEST (LOCKED 1:1 WITH index.html __COERJ_GLB_ASSETS)
// ============================================================================
const ASSET_PROFILES = [
  {
    file: 'earth_8k.glb',
    wave: 'Wave 3',
    maxTexDim: 8192, // Preserves true 8K Earth Albedo, 8K Clouds & 8K City Lights!
    uastcLevel: 2,
    note: 'Native 8K Planetary UASTC (4x VRAM reduction: ~535MB -> ~134MB)'
  },
  {
    file: 'ogs-observatory.glb',
    wave: 'Wave 1',
    maxTexDim: 2048,
    uastcLevel: 2,
    note: 'Ground Station OGS Observatory Dome'
  },
  {
    file: 'futuristic_building.glb',
    wave: 'Wave 1',
    maxTexDim: 2048,
    uastcLevel: 2,
    note: 'Everest Operations Control Building'
  },
  {
    file: 'satellite.glb',
    wave: 'Wave 1',
    maxTexDim: 2048,
    uastcLevel: 2,
    note: 'Ground Parabolic Telemetry Dish'
  },
  {
    file: 'Tracking and Data Relay Satellites (TDRS) (D).glb',
    wave: 'Wave 2',
    maxTexDim: 2048,
    uastcLevel: 2,
    note: 'NASA TDRS Gateway Satellite'
  },
  {
    file: 'gateway-core.glb',
    wave: 'Wave 2',
    maxTexDim: 2048,
    uastcLevel: 2,
    note: 'Space Data Center (Lunar Gateway Core)'
  },
  {
    file: 'astronaut_clean.glb',
    wave: 'Wave 2',
    maxTexDim: 2048,
    uastcLevel: 2,
    note: 'Hero EVA Astronaut (preserves skeleton bones)'
  },
  {
    file: 'GOES-R.glb',
    wave: 'Wave 3',
    maxTexDim: 2048,
    uastcLevel: 2,
    note: 'NASA GOES-R Weather & Optical Relay'
  },
  {
    file: 'Landsat 8.glb',
    wave: 'Wave 3',
    maxTexDim: 2048,
    uastcLevel: 2,
    note: 'NASA Landsat 8 Orbital Companion'
  }
];

// ============================================================================
// 2. CLI ARGUMENT PARSER & ENVIRONMENT PROBE UTILITIES
// ============================================================================
const args = new Set(process.argv.slice(2));
const IN_PLACE = args.has('--in-place');
const MESHOPT_ONLY = args.has('--meshopt-only');
const FORCE_OVERWRITE = args.has('--force');

const ROOT_DIR = process.cwd();
const SRC_ASSETS_DIR = path.join(ROOT_DIR, 'assets');
const OUT_ASSETS_DIR = IN_PLACE ? SRC_ASSETS_DIR : path.join(ROOT_DIR, 'assets_ktx2');
const BACKUP_DIR = path.join(ROOT_DIR, 'assets_backup_original');
const TMP_DIR = path.join(ROOT_DIR, '.tmp_ktx2_build');

const IS_WIN = process.platform === 'win32';
const NPX_BIN = IS_WIN ? 'npx.cmd' : 'npx';

function formatMB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function commandExists(cmd, versionArgs = ['--version']) {
  try {
    execFileSync(cmd, versionArgs, { stdio: 'ignore', shell: IS_WIN });
    return true;
  } catch (_) {
    return false;
  }
}

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function safeRemoveFile(filePath) {
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (_) {}
}

/**
 * Executes @gltf-transform/cli safely via execFileSync (never uses raw shell
 * string interpolation, so filenames with spaces & parentheses work 100%).
 */
function runGltfTransform(cliArgs) {
  execFileSync(NPX_BIN, ['--yes', '@gltf-transform/cli@4', ...cliArgs], {
    stdio: 'inherit',
    shell: IS_WIN
  });
}

// ============================================================================
// 3. PER-MODEL NON-DESTRUCTIVE COMPRESSION PIPELINE
//    Strictly avoids `--join` and `--flatten` so mesh names, cloud spheres,
//    solar array sub-meshes, and rigged bones stay 100% compatible with
//    src/world/spaceDataCenter.js!
// ============================================================================
function optimizeSingleGlb(profile, hasKtxEncoder) {
  const srcPath = path.join(SRC_ASSETS_DIR, profile.file);
  if (!fs.existsSync(srcPath)) {
    return {
      file: profile.file,
      wave: profile.wave,
      status: 'MISSING',
      beforeBytes: 0,
      afterBytes: 0
    };
  }

  const outPath = path.join(OUT_ASSETS_DIR, profile.file);
  const beforeBytes = fs.statSync(srcPath).size;

  if (!IN_PLACE && !FORCE_OVERWRITE && fs.existsSync(outPath)) {
    const existingBytes = fs.statSync(outPath).size;
    console.log(`⏭️  ข้าม (มีไฟล์อยู่แล้ว): ${profile.file} (${formatMB(existingBytes)}) — ใช้ --force เพื่อสร้างใหม่`);
    return {
      file: profile.file,
      wave: profile.wave,
      status: 'SKIPPED',
      beforeBytes,
      afterBytes: existingBytes
    };
  }

  // Backup original file automatically before modifying in-place
  if (IN_PLACE) {
    ensureDir(BACKUP_DIR);
    const bakPath = path.join(BACKUP_DIR, profile.file);
    if (!fs.existsSync(bakPath)) {
      fs.copyFileSync(srcPath, bakPath);
    }
  }

  const safeStem = profile.file.replace(/[^a-z0-9_-]/gi, '_');
  const stepResizePath = path.join(TMP_DIR, `${safeStem}.1_resize.glb`);
  const stepKtxPath = path.join(TMP_DIR, `${safeStem}.2_ktx2.glb`);
  const stepFinalTmp = path.join(TMP_DIR, `${safeStem}.3_final.glb`);

  try {
    console.log(`\n🚀 [${profile.wave}] กำลังบีบอัด: ${profile.file} (${formatMB(beforeBytes)})`);
    console.log(`   • ${profile.note}`);

    let currentInput = srcPath;

    // Pass 1: Clamp oversized textures on non-Earth models while keeping Earth at full 8192px
    if (profile.maxTexDim < 8192) {
      console.log(`   [1/3] คุมขนาดเท็กซ์เจอร์สูงสุด ${profile.maxTexDim}px...`);
      runGltfTransform([
        'resize',
        currentInput,
        stepResizePath,
        '--width',
        String(profile.maxTexDim),
        '--height',
        String(profile.maxTexDim)
      ]);
      currentInput = stepResizePath;
    }

    // Pass 2: Convert PNG/JPG textures -> GPU-Native KTX2 (Basis Universal UASTC + Zstd)
    // Generates pre-baked mipmaps inside the KTX2 container so WebGPU uploads directly to VRAM!
    if (!MESHOPT_ONLY && hasKtxEncoder) {
      console.log(`   [2/3] แปลงเท็กซ์เจอร์เป็น KTX2 UASTC + Zstd (ลด VRAM 4–8 เท่า)...`);
      runGltfTransform([
        'uastc',
        currentInput,
        stepKtxPath,
        '--level',
        String(profile.uastcLevel || 2),
        '--rdo',
        '--zstd',
        '18'
      ]);
      currentInput = stepKtxPath;
    } else {
      console.log('   [2/3] ข้ามการแปลง KTX2 (โหมด --meshopt-only หรือยังไม่ได้ติดตั้ง ktx-software)');
    }

    // Pass 3: Lossless-feel Meshopt geometry & animation compression (preserves names & bones!)
    console.log('   [3/3] บีบอัดโครงสร้างสามเหลี่ยมด้วย Meshopt (คงชื่อเมชและกระดูก 100%)...');
    runGltfTransform(['meshopt', currentInput, stepFinalTmp, '--level', 'medium']);

    // Atomically write final optimized GLB to destination
    ensureDir(OUT_ASSETS_DIR);
    fs.copyFileSync(stepFinalTmp, outPath);
    const afterBytes = fs.statSync(outPath).size;
    const savedPct = beforeBytes > 0 ? ((1 - afterBytes / beforeBytes) * 100).toFixed(1) : '0.0';

    console.log(
      `   ✅ เสร็จสิ้น: ${formatMB(beforeBytes)} -> ${formatMB(afterBytes)} (ลดขนาดไฟล์ ${savedPct}%)`
    );

    return {
      file: profile.file,
      wave: profile.wave,
      status: hasKtxEncoder && !MESHOPT_ONLY ? 'KTX2+MESHOPT' : 'MESHOPT_ONLY',
      beforeBytes,
      afterBytes
    };
  } catch (err) {
    console.error(`   ❌ เกิดข้อผิดพลาดกับ ${profile.file}:`, (err && err.message) || err);
    return {
      file: profile.file,
      wave: profile.wave,
      status: 'FAILED',
      beforeBytes,
      afterBytes: beforeBytes
    };
  } finally {
    safeRemoveFile(stepResizePath);
    safeRemoveFile(stepKtxPath);
    safeRemoveFile(stepFinalTmp);
  }
}

// ============================================================================
// 4. MAIN RUNNER & SUMMARY REPORT
// ============================================================================
function main() {
  console.log('========================================================================');
  console.log(' ORGAN CLOUD 2.0 (BUILD 20:74) — GPU-Native KTX2 + Meshopt Optimizer');
  console.log('========================================================================');

  if (!fs.existsSync(SRC_ASSETS_DIR)) {
    console.error(`❌ ไม่พบโฟลเดอร์ ./assets/ ที่ ${SRC_ASSETS_DIR}`);
    console.error('   กรุณารันคำสั่งนี้จากโฟลเดอร์ราก (Root) ของโปรเจกต์เว็บไซต์ค่ะ');
    process.exit(1);
  }

  const hasKtx = commandExists('ktx', ['--version']) || commandExists('toktx', ['--version']);
  if (!hasKtx && !MESHOPT_ONLY) {
    console.warn('\n⚠️  ตรวจไม่พบโปรแกรม KTX-Software (`ktx` / `toktx`) ในเครื่องนี้ค่ะ');
    console.warn('   • macOS  : รันคำสั่ง  brew install ktx-software');
    console.warn('   • Windows: ดาวน์โหลดติดตั้งจาก https://github.com/KhronosGroup/KTX-Software/releases');
    console.warn('   (หรือรันด้วยธง --meshopt-only เพื่อบีบอัดเฉพาะเมช 3 มิติก่อนได้ค่ะ)\n');
    process.exit(1);
  }

  console.log(`📂 ต้นทาง  : ${SRC_ASSETS_DIR}`);
  console.log(`📦 ปลายทาง : ${OUT_ASSETS_DIR}`);
  if (IN_PLACE) {
    console.log(`🛡️  สำรองต้นฉบับอัตโนมัติไว้ที่: ${BACKUP_DIR}`);
  }
  console.log(`⚙️  โหมด    : ${MESHOPT_ONLY ? 'Meshopt Geometry Only' : 'KTX2 (Basis Universal UASTC) + Meshopt'}\n`);

  ensureDir(TMP_DIR);
  ensureDir(OUT_ASSETS_DIR);

  const results = [];
  try {
    for (const profile of ASSET_PROFILES) {
      results.push(optimizeSingleGlb(profile, hasKtx));
    }
  } finally {
    try {
      fs.rmSync(TMP_DIR, { recursive: true, force: true });
    } catch (_) {}
  }

  // Print clean Before / After summary report
  console.log('\n========================================================================');
  console.log(' สรุปผลการบีบอัดไฟล์ .GLB (ORGAN CLOUD 2.0 • BUILD 20:74)');
  console.log('========================================================================');

  let totalBefore = 0;
  let totalAfter = 0;
  for (const r of results) {
    totalBefore += r.beforeBytes;
    totalAfter += r.afterBytes;
    const pct =
      r.beforeBytes > 0 ? `${((1 - r.afterBytes / r.beforeBytes) * 100).toFixed(1)}%` : '—';
    console.log(
      ` [${r.wave}] ${r.file.padEnd(48)} | ${formatMB(r.beforeBytes).padStart(9)} -> ${formatMB(
        r.afterBytes
      ).padStart(9)} | -${pct.padStart(5)} | ${r.status}`
    );
  }

  const totalSavedPct =
    totalBefore > 0 ? ((1 - totalAfter / totalBefore) * 100).toFixed(1) : '0.0';
  console.log('------------------------------------------------------------------------');
  console.log(
    ` รวมทั้งหมด: ${formatMB(totalBefore)} -> ${formatMB(totalAfter)} (ลดขนาดไฟล์รวม ${totalSavedPct}%)`
  );
  console.log('========================================================================');

  if (!IN_PLACE) {
    console.log('\n📌 ขั้นตอนถัดไป:');
    console.log('   1. ตรวจสอบไฟล์ในโฟลเดอร์ ./assets_ktx2/');
    console.log('   2. สำรอง ./assets/ เดิมเก็บไว้ แล้วอัปโหลดไฟล์จาก ./assets_ktx2/ ทับลง ./assets/ บน GitHub');
    console.log('   3. เปิด coerj.com กดคีย์ P เช็ก HUD จะเห็น "KTX2 พร้อม" และโหลดบนมือถือไวขึ้นชัดเจนค่ะ!\n');
  }
}

main();
