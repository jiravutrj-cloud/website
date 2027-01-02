# WebGPU 3D Production Playbook & Engineering Knowledge Base
> **ถอดบทเรียนวิศวกรรมจริงจากโปรเจกต์ `ORGAN CLOUD 2.0` (`Three.js r172 WebGPU + TSL` • `BUILD 20:01` ถึง `BUILD 20:77`)**
> เอกสารฉบับนี้รวบรวมสถาปัตยกรรม โค้ดแพตเทิร์น บทเรียนบั๊กโปรดักชัน และเช็กลิสต์มาตรฐานระดับโลก เพื่อนำไปใช้ซ้ำ (Reusable Blueprint) กับโปรเจกต์เว็บ 3 มิติ, Interactive Cinema และ WebGPU ในอนาคต

---

## สารบัญ (Table of Contents)
1. [สถาปัตยกรรมระบบแบบโมดูลาร์ (Modular Engine Architecture)](#1-สถาปัตยกรรมระบบแบบโมดูลาร์-modular-engine-architecture)
2. [6 กับดักวิกฤตของ Three.js WebGPU & วิธีแก้แบบถาวร (Production Postmortems)](#2-6-กับดักวิกฤตของ-threejs-webgpu--วิธีแก้แบบถาวร-production-postmortems)
3. [ท่อบีบอัดและสตรีมโมเดล 3 มิติ (`KTX2 + Meshopt` & 3-Wave Progressive Loading)](#3-ท่อบีบอัดและสตรีมโมเดล-3-มิติ-ktx2--meshopt--3-wave-progressive-loading)
4. [วิศวกรรมประสิทธิภาพ: $60\text{–}240\text{ Hz}$ Frame Pacing, VSync-Aware DRS & CAS](#4-วิศวกรรมประสิทธิภาพ-60240-hz-frame-pacing-vsync-aware-drs--cas)
5. [คณิตศาสตร์กล้องภาพยนตร์ IMAX 65mm ($C^1/C^2$ Continuity & Collision-Free Bypass)](#5-คณิตศาสตร์กล้องภาพยนตร์-imax-65mm-c1c2-continuity--collision-free-bypass)
6. [มาตรฐานความสมจริงเชิงฟิสิกส์ (Physical Sky, Backlit Lighting, ISS Earth & Hard Sci-Fi)](#6-มาตรฐานความสมจริงเชิงฟิสิกส์-physical-sky-backlit-lighting-iss-earth--hard-sci-fi)
7. [ระบบเสียง 5-Layer Cinema Audio, 24kHz AI TTS & Zero-Drift Subtitles](#7-ระบบเสียง-5-layer-cinema-audio-24khz-ai-tts--zero-drift-subtitles)
8. [มาตรฐาน Thai/English Typography, Liquid Glass UI/UX & Mobile Wake Lock](#8-มาตรฐาน-thaienglish-typography-liquid-glass-uiux--mobile-wake-lock)
9. [เช็กลิสต์ขึ้นโปรเจกต์ใหม่ & แนวทางการกำกับ AI สู่ระดับโปรดักชัน](#9-เช็กลิสต์ขึ้นโปรเจกต์ใหม่--แนวทางการกำกับ-ai-สู่ระดับโปรดักชัน)

---

## 1. สถาปัตยกรรมระบบแบบโมดูลาร์ (Modular Engine Architecture)

การแยกหน้าที่แต่ละโมดูลอย่างชัดเจนทำให้ดูแลรักษาง่าย ทดสอบแยกส่วนได้ และไม่ทำให้โค้ดพันกันเมื่อขยายสเกลโปรเจกต์:

```text
project-root/
├── index.html                      # Entrypoint, Import Map, Liquid Glass CSS, Asset Manifest & Pre-Boot Watchdog
├── assets/                         # โมเดล .glb ที่ผ่านการบีบอัด KTX2 + Meshopt แล้วทั้งหมด
├── scripts/
│   └── optimize-glb-ktx2.mjs       # สคริปต์บีบอัด .glb อัตโนมัติ (รองรับ Windows/macOS)
└── src/
    ├── config.js                   # Endpoint, Worker URL, API Keys (ฝั่ง Public)
    ├── main.js                     # Orchestrator หลัก, State Machine, UI Bindings, Subtitles, Wake Lock & Loop
    ├── engine/
    │   ├── renderer.js             # WebGPU + WebGL2 Auto-Fallback, Hardware Tiering, PostProcessing, DRS & CAS
    │   └── cameraDirector.js       # 6-Axis Gyro Gimbal, Splines, Speed-Ramp & Phase Cinematography
    ├── world/
    │   ├── everestWorld.js         # Dual-LOD Real DEM, Hillaire Physical Sky, Atmosphere Phenomena
    │   ├── spaceDataCenter.js      # Progressive GLB Loader, 8K Earth, OISL Lasers, Spacecraft & EVA
    │   ├── droneAero.js            # Volumetric Raymarched Effects, Fresnel Lances & Contrail Pools
    │   └── diamondPortal.js        # Dual-Pass Optical Crystal Shader & Orbiting Laser Streams
    └── audio/
        └── keynoteAudio.js         # 5-Layer Web Audio Mixer, Sidechain Ducking & 24kHz TTS Engine
```

### หลักการออกแบบสำคัญของสถาปัตยกรรมนี้
* **Pre-Boot Error Guard (ห้ามใช้ `alert()`):** ฝังตัวจับ `window.error`, `unhandledrejection` และ Watchdog `8s` ใน `index.html` เพื่อแสดงหน้าจอแจ้งข้อผิดพลาดพร้อมชื่อไฟล์และปุ่มเข้าสู่หน้าเว็บหลักทันทีหากไฟล์โหลดไม่ครบ
* **WebGPU-First + WebGL2 Auto-Fallback:** ลองเปิด `new THREE.WebGPURenderer()` ก่อน หากอุปกรณ์ไม่รองรับจึง Fallback ไป `forceWebGL: true` อัตโนมัติ โดยใช้เชดเดอร์ **TSL (Three.js Shading Language)** ชุดเดียวทำงานได้ทั้งสองฝั่ง
* **3-Tier Adaptive Quality (`ECO` / `HIGH` / `ULTRA`):** ประเมินคะแนนจาก `navigator.gpu.requestAdapter()` (ชื่อ GPU + `adapter.limits` เช่น `maxStorageBufferBindingSize >= 1GB`), จำนวน CPU Cores, RAM และชนิดอุปกรณ์ (Smartphone / Tablet / Desktop):
  * **`ULTRA`:** เปิด Selective HDR Bloom, CAS Sharpening, 8K Textures, $2\times$ DPR Cap (สงวนไว้ให้ Discrete GPU / Apple Silicon บน WebGPU)
  * **`HIGH`:** ปิด Bloom เพื่อลด Fill-rate, คงความคมชัดสูงสุด, เหมาะกับมือถือรุ่นใหม่และโน้ตบุ๊กทั่วไป
  * **`ECO`:** ลดความละเอียดลง `640k px`, ปิด `antialias`, ปิด `ecoOptional` PointLights, ลด `backdrop-filter` ของ CSS, ลดความละเอียดเท็กซ์เจอร์เป็น `2K` และใช้ Fast-Path Shader แทน Multi-Tap
* **Cache Busting vs Bundler:**
  * หากใช้ **Vanilla ES Modules** (อัปโหลดตรง GitHub Pages) ต้องซิงก์ Query String `?v=YYYYMMDD-HHMM` ให้ตรงกันใน `index.html` และ `src/main.js` ทุกครั้งที่อัปเดต
  * สำหรับโปรเจกต์ใหม่ระยะยาว แนะนำใช้ **Vite Build + GitHub Actions** เพื่อทำ **Auto Content Hashing** (`app.a7f31b.js`), Static Tailwind CSS ($\approx 10\text{–}15\text{ KB}$ แทน Runtime CDN) และบล็อก Syntax Error ก่อนขึ้น Production อัตโนมัติ

---

## 2. 6 กับดักวิกฤตของ Three.js WebGPU & วิธีแก้แบบถาวร (Production Postmortems)

นี่คือบั๊กจริงระดับวิกฤตที่เกิดขึ้นบนอุปกรณ์จริง (macOS HDR, Windows RTX, Intel UHD, มือถือ) และวิธีแก้ที่พิสูจน์แล้วว่าหายขาด $100\%$:

### กับดักที่ 1: จอดำบนจอ HDR (`rgba16float` Swapchain Mismatch & ความร้อนหน้าจอ)
* **อาการ:** มีเสียงทำงานปกติแต่ภาพเป็นสีดำสนิทบน Mac / จอ OLED ที่รองรับ HDR
* **สาเหตุ:** การเรียก `webgpuCtx.configure({ format: 'rgba16float' })` แทรกจากภายนอกทำให้ Swapchain ไม่ตรงกับ `GPURenderPipeline` (`bgra8unorm`) ที่ Three.js `r172` สร้างไว้ ทำให้ไดรเวอร์ Metal/DX12 ปฏิเสธการวาดทั้งเฟรม นอกจากนี้ Extended HDR จริงยังทำให้จอ OLED/Mini-LED เร่งไฟจนร้อนและเกิด Thermal Dimming รวมถึงใช้ Memory Bandwidth เพิ่มขึ้น $2\times$ ($8\text{ bytes/px}$ เทียบกับ $4\text{ bytes/px}$):
  $$\text{SDR (8-bit)} = 3{,}686{,}400 \times 4\text{ bytes} \times 120\text{ Hz} \approx 1.77\text{ GB/s}$$
  $$\text{HDR (16-bit)} = 3{,}686{,}400 \times 8\text{ bytes} \times 120\text{ Hz} \approx 3.54\text{ GB/s}$$
* **วิธีแก้ถาวร:** ปล่อยให้ Three.js `r172` คุม Swapchain เองตามปกติ แต่คำนวณ **Internal 16-bit HDR Selective Bloom + Kodak Halation + ACES Filmic Tone Mapping** ภายใน PostProcessing แทน — ได้ความสว่างเร้าใจระดับ HDR โดยไม่จอดำและเครื่องไม่ร้อน

### กับดักที่ 2: จอดำทันทีเมื่อโมเดล `Meshopt` โผล่เข้ากล้อง (`arrayStride` ผิดเกณฑ์ 4-Byte)
* **อาการ:** ฉากต้นเรื่องลื่นปกติ แต่พอโมเดลที่บีบอัดด้วย `Meshopt` (`KHR_mesh_quantization`) เข้าเฟรม เกิดอาการค้างจอดำทันที
* **สาเหตุ:** `Meshopt` เก็บพิกัดจุดยอดเป็น `Int16`/`Int8` เมื่อโค้ดเรียก `toNonIndexed()` หรือแยก Attribute ทำให้ `vec3` กลายเป็นบัฟเฟอร์ขนาด $6\text{ bytes}$ หรือ $3\text{ bytes}$ ต่อจุด (หารด้วย $4$ ไม่ลงตัว) ซึ่ง WebGPU ไม่อนุญาต
* **วิธีแก้ถาวร:** รันฟังก์ชัน **`ensureWebGpuAlignedGeometry()`** ทุกครั้งหลังโหลดหรือก่อนแก้ไข `uv`/เมช เพื่ออัปเกรดบัฟเฟอร์ที่ไม่ลงตัวกับ $4\text{ bytes}$ ให้เป็น `Float32Array` และห้ามเขียนทับ `InterleavedBufferAttribute` ในที่เดิม:

```javascript
function ensureWebGpuAlignedGeometry(geo, forceAllFloat32 = false) {
  if (!geo || !geo.attributes) return geo;
  for (const name of Object.keys(geo.attributes)) {
    if (name === 'skinIndex') continue;
    const attr = geo.attributes[name];
    if (!attr || !attr.array || !attr.count || !attr.itemSize) continue;
    const bpe = attr.array.BYTES_PER_ELEMENT || 4;
    const isInterleaved = Boolean(attr.isInterleavedBufferAttribute);
    const byteStride = isInterleaved
      ? (attr.data && attr.data.stride ? attr.data.stride * bpe : 4)
      : attr.itemSize * bpe;
    if (!forceAllFloat32 && byteStride % 4 === 0 && (isInterleaved || attr.array instanceof Float32Array)) {
      continue;
    }
    const out = new Float32Array(attr.count * attr.itemSize);
    for (let v = 0; v < attr.count; v++) {
      const base = v * attr.itemSize;
      out[base] = attr.getX(v);
      if (attr.itemSize > 1) out[base + 1] = attr.getY(v);
      if (attr.itemSize > 2) out[base + 2] = attr.getZ(v);
      if (attr.itemSize > 3) out[base + 3] = attr.getW(v);
    }
    geo.setAttribute(name, new THREE.BufferAttribute(out, attr.itemSize, false));
  }
  return geo;
}
```

### กับดักที่ 3: `KTX2Loader` บน `WebGPURenderer` & กฎ `CompressedTexture`
* **อาการ:** โมเดล KTX2 โหลดไม่ขึ้นหรือทำ WebGPU Validation Error
* **กฎเหล็ก 3 ข้อ:**
  1. ต้อง **`await ktx2Loader.detectSupportAsync(renderer)`** ให้เสร็จ **ก่อน** เริ่มเรียก `gltfLoader.load()` ไฟล์แรก
  2. ห้ามนำ `tex.isCompressedTexture` ไปวาดลง Canvas 2D (`drawImage` / Downscale / Probe Stats) และห้ามตั้ง `tex.generateMipmaps = true`
  3. WebGPU บังคับให้ **`tex.anisotropy = 1`** หาก `tex.mipmaps.length <= 1` (ต้องใช้ `LinearMipmapLinearFilter` ควบคู่กับ Mipmaps หลายชั้นเท่านั้นถึงจะตั้ง `anisotropy > 1` ได้)

### กับดักที่ 4: กระตุกตอนเปลี่ยนฉาก (Pipeline Compilation Hitch) & `compileAsync` ชนกันกลางลูป
* **อาการ:** เฟรมเรตนิ่ง แต่พอเข้าฉากใหม่หรือยิงเลเซอร์ครั้งแรกเกิดอาการสะดุด $1\text{–}2$ วินาที หรือค้างจอดำหากเรียก `compileAsync()` ซ้อนขณะเรนเดอร์
* **วิธีแก้ถาวร (2 ชั้น):**
  1. **Wave-1 Dual-Target Warmup:** หลังโหลดฉากหลักในหน้า Launch Gate ให้เรียก `compileAsync(scene, camera)` ตามด้วยการสั่ง `postProcessing.render()` $1$ เฟรม (ปลด `frustumCulled = false` ชั่วคราวแล้วคืนค่า) เพื่อให้ Metal/Dawn คอมไพล์ท่อ **`rgba16float` HDR** ล่วงหน้าทั้งหมด
  2. **Wave-2/3 Staggered In-Frame GPU Warmup:** โมเดลที่สตรีมตามมาทีหลัง **ห้ามเรียก `compileAsync()` แทรกกลางลูปเรนเดอร์** ให้ส่งเข้า `warmupStagingGroup` (วางหน้ากล้องที่ `scale = 0.000001` มองไม่เห็น) ทีละ **1 โมเดล** นาน **2 เฟรม** เว้นพัก **3 เฟรม** ระหว่างโมเดล — เชดเดอร์และ VRAM จะถูกอุ่นเครื่องผ่านท่อ `PostProcessing` จริงอย่างเงียบเชียบและไร้รอยสะดุด $100\%$
  3. **Uber-Shader Reuse:** ใช้ `uniform()` แทนค่าคงที่ `vec3(...)` สำหรับวัตถุที่คล้ายกัน (เช่น ลำแสงเลเซอร์หลายเส้น) เพื่อให้ทุกเส้นแชร์ WGSL Pipeline เดียวกัน

### กับดักที่ 5: ความเข้มงวดของ WGSL (`smoothstep` & `pow` NaN)
* **Descending `smoothstep`:** WGSL ไม่อนุญาตให้ `edge0 >= edge1` — ต้องเขียน Helper `const revSmoothstep = (lo, hi, x) => float(1.0).sub(smoothstep(lo, hi, x));` เสมอ
* **`NaN` บน Apple Metal `rgba16float`:** คำสั่ง `pow(0.0, y)` อาจคืนค่า `NaN` และลุกลามผ่าน Bloom เป็นก้อนดำทั้งจอ — ต้องครอบฐานด้วย **`max(float(0.0001), base)`** ทุกครั้ง

### กับดักที่ 6: Zero-GC & Permanent Scene Lights
* ห้าม `new THREE.Vector3()` / `new THREE.Color()` / `new THREE.Quaternion()` ในฟังก์ชันที่รันทุกเฟรม (`tick`) ให้ประกาศตัวแปร Scratch นอกลูป
* การเพิ่ม/ลบ `PointLight` กลางฉากทำให้ Three.js ต้อง Recompile เชดเดอร์ทั้งฉาก — ให้วาง Light ถาวรใน Scene ตั้งแต่เริ่ม แล้วปรับแค่ `light.intensity = 0.0` (และติด `userData.ecoOptional = true` เพื่อปิด `visible` ในโหมด `ECO`)

---

## 3. ท่อบีบอัดและสตรีมโมเดล 3 มิติ (`KTX2 + Meshopt` & 3-Wave Progressive Loading)

### ทำไมต้อง `KTX2 + Basis Universal`?
ภาพ $8\text{K}$ ($8192 \times 4096$) แบบ `.jpg/.png` ทั่วไป แม้ขนาดบนดิสก์จะเล็ก แต่เมื่อเปิดบนเว็บ CPU ต้องหยุดถอดรหัสเป็นพิกเซลดิบ RGBA และกิน VRAM พร้อม Mipmaps ($\approx 1.33\times$) มหาศาล:

$$\text{VRAM (8K RGBA ดิบ 1 ภาพ)} = 8192 \times 4096 \times 4\text{ bytes} \times 1.33 \approx 178.5\text{ MB}$$

$$\text{VRAM (8K KTX2 UASTC 1 ภาพ)} = 8192 \times 4096 \times 1\text{ byte} \times 1.33 \approx 44.6\text{ MB}$$

* หากมี 3 แผนที่ (Albedo + Cloud + Night) จะลด VRAM จาก **$\approx 535\text{ MB}$ เหลือ $\approx 134\text{ MB}$ ($4\text{–}8\times$)** และถอดรหัสผ่าน **Web Worker** โดยไม่บล็อก Main Thread

### สูตรบีบอัด `.glb` แบบปลอดภัยไม่ทำลายโครงสร้าง (`@gltf-transform/cli@4`)
* **ต้องติดตั้งครั้งเดียว:** [Khronos KTX-Software](https://github.com/KhronosGroup/KTX-Software/releases/latest) (`brew install ktx-software` บน macOS หรือ `.exe` บน Windows พร้อมติ๊ก `Add to PATH`)
* **ห้ามใช้ธง `--join` หรือ `--flatten`** กับโมเดลที่โค้ดต้องค้นหาชื่อเมช/วัสดุ (เช่น แผงโซลาร์, เมฆ, หรือโครงกระดูก Skeleton)
* ลำดับ 3 ขั้นตอนมาตรฐาน:
  1. `resize` — คุมเท็กซ์เจอร์โมเดลทั่วไปไม่เกิน `2048px` (ยกเว้น Hero Asset อย่าง `earth_8k.glb` คง `8192px`)
  2. `uastc --level 2 --rdo --zstd 18` — แปลงเป็น GPU-Native KTX2 พร้อม Pre-baked Mipmaps
  3. `meshopt --level medium` — บีบอัดสามเหลี่ยมและแอนิเมชันโดยคงชื่อเมชและกระดูก $100\%$
* **บทเรียน Windows 64-bit:** ชื่อไฟล์ที่มีช่องว่าง/วงเล็บ (เช่น `Landsat 8.glb`, `TDRS (D).glb`) หรือโฟลเดอร์ภาษาไทย (`เดสก์ท็อป`) จะพังเมื่อส่งผ่าน `shell: true` บน `cmd.exe` — วิธีแก้คือคัดลอกไฟล์ไปวางชั่วคราวในโฟลเดอร์ชื่ออังกฤษสั้นๆ (`.tmp_ktx2_build/clean_name.glb`) ด้วย `fs.copyFileSync()` ก่อนรัน `gltf-transform` แล้วค่อยคัดลอกผลลัพธ์กลับชื่อเดิม

### โครงสร้าง True 3-Wave Progressive Asset Loading
* **Wave 1 (ปลดล็อกหน้า `GO` ทันที, เพดานรอสูงสุด `2.6s`):** โหลดเฉพาะฉากแรกที่ผู้ชมเห็นหลังม่าน Launch Gate
* **Wave 2 (สตรีมพื้นหลังทันทีหลัง Wave 1 เสร็จ):** โหลด Hero Models ฉากถัดไป + ทยอยวาด Procedural PBR Maps ด้วย `await yieldNextFrame()` คั่นทีละชุด
* **Wave 3 (สตรีมพื้นหลังช่วงกลางเรื่อง):** โหลดโมเดลประกอบฉากและ Hero Texture $8\text{K}$ แล้วส่งเข้าคิว Staggered In-Frame GPU Warmup

### Defensive GLB Hygiene (ตรวจคัดกรองไฟล์ 3 มิติก่อนใช้งานจริง)
1. **Default Cube Strip:** ลบเมชรูปทรงลูกบาศก์ ($\le 36$ จุดยอด ไม่มีเท็กซ์เจอร์ ชื่อ `Cube`) ที่ศิลปินลืมไว้ใน Blender
2. **Ground Slab & Merged Triangle Strip:** ลบแผ่นพื้นสี่เหลี่ยมที่ติดมากับโมเดลอาคารทั้งระดับ Mesh และระดับ Triangle
3. **Planetary Integrity Guard:** แยกเมชหลักของดาวเคราะห์ออกจากเมชดวงจันทร์/กล่องฟ้าที่หลุดมา และตรวจ `probeTextureStats` กันเท็กซ์เจอร์สีทึบว่างเปล่า

---

## 4. วิศวกรรมประสิทธิภาพ: $60\text{–}240\text{ Hz}$ Frame Pacing, VSync-Aware DRS & CAS

### Frame Pacing Tracker (Zero-GC)
เก็บเวลาต่อเฟรมใน `Float32Array(90)` เพื่อคำนวณ **`avgMs`**, **`p95Ms`**, **`p99Ms`** และตรวจจับอัตรารีเฟรชหน้าจอจริง (`p10Ms`) ปัดเข้าช่วงมาตรฐาน `$60 / 90 / 120 / 144 / 165 / 240\text{ Hz}$`

### กฎคณิตศาสตร์ของ VSync-Aware Hysteresis Thermal DRS
* **บทเรียนที่เคยพลาด:** หากตั้งเกณฑ์คืนความละเอียด `100%` ไว้ที่ `p95Ms < idealMs * 0.78` บนจอ `$60\text{ Hz}$` VSync (`idealMs = 16.67 ms`) ค่า `p95Ms` จะไม่มีวันต่ำกว่า `13.0 ms` เพราะติด VSync ทำให้ DRS ค้างที่ `94%` ตลอดไป!
* **สูตรที่ถูกต้อง:**
  * **ลดสเกล (`-6%` เมื่อร้อนติดกัน 2 รอบ):** `p95Ms > idealMs * 1.30` และ `avgMs > idealMs * 1.14`
  * **คืนสเกลกลับ `100%` (`+6%` เมื่อเย็นติดกัน 2 รอบ):** `p95Ms <= idealMs * 1.14` และ `avgMs <= idealMs * 1.05` และ **`cpuEncodeMs < idealMs * 0.65`**

### Lightweight 4-Tap Contrast-Adaptive Sharpening (CAS)
เมื่อ DRS ลดสเกลต่ำกว่า `99%` ให้เปิด `uCasAmount = min(0.62, (1.0 - drsScale) * 2.15)` ใน TSL PostProcessing โดยดึงพิกัดเพื่อนบ้าน 4 ทิศ (`clamp` ขอบ UV `[0.001, 0.999]`) และ **จำกัดความต่างรายละเอียดไว้ที่ `[-0.22, +0.22]`** เพื่อคืนความคมของเมชโดยไม่สร้างขอบดำ (Dark Halo Ringing) รอบลำแสงเลเซอร์ HDR และดวงดาว

### เทคนิคไหน "ควรข้าม" ใน Three.js WebGPU?
* หากฉากมีคำสั่งวาดเพียง **$12\text{–}239\text{ Draw Calls}$** (ซึ่งถือว่าเบามากสำหรับ WebGPU) **ไม่จำเป็นต้องเสียเวลาทำ `drawIndexedIndirect`, `GPURenderBundle`, `Meshlets` หรือย้าย Renderer ไป `OffscreenCanvas`** เพราะเพิ่มความซับซ้อนและโอกาสพังบน Safari/iOS โดยแทบไม่เพิ่ม FPS (ใช้ `InstancedMesh` + `KTX2` + `DRS` คุ้มค่ากว่ามาก)

---

## 5. คณิตศาสตร์กล้องภาพยนตร์ IMAX 65mm ($C^1/C^2$ Continuity & Collision-Free Bypass)

### 6-Axis Critically-Damped Gyroscope Gimbal
* ตำแหน่งและจุดมองใช้ **`smoothDampVec3`** (Spring-Damper วิกฤต ไม่แกว่งเกินเป้าและกัน `NaN`)
* การหมุนใช้ **Dual-Stage Quaternion `slerp`** (`midQuat -> gyroQuat`) เพื่อจำลองหัวกล้องภาพยนตร์ที่มีมวลเฉื่อย
* แรงสั่นสะเทือนใช้กฎ **`trauma^2`** (`shake = trauma * trauma * sin(...)`) เพื่อให้อารมณ์แรงกระแทก/ฝ่าเมฆนุ่มนวลแล้วสลายตัวเร็ว

### การแก้ปัญหา "กล้องสะดุด" แม้เฟรมเรตนิ่ง (`60–165 FPS`)
เมื่อต้องต่อฉากแบบ Long-Take (เช่น ไต่เลเซอร์ขึ้น $\rightarrow$ หมุน $360^\circ$) ต้องตรวจสอบความต่อเนื่องทางคณิตศาสตร์ $C^1/C^2$:
1. **ห้ามกลับทิศหมุนกะทันหัน:** ดัดปลายฉากแรกให้เริ่มไหลไปในทิศเดียวกับวงโคจรฉากถัดไปด้วยความเร็วเชิงมุมที่เท่ากันพอดี
2. **ห้ามใช้ฟังก์ชันที่มีความชันเริ่มต้นเป็นอนันต์:** เช่น `Math.pow(Math.sin(x * Math.PI), 0.90)` ที่ `$x = 0$` ความชันพุ่งเข้าหา `$+\infty$` ทำให้กล้องดีดถอยหลังในเฟรมเดียว — ให้เปลี่ยนเป็น `sin^2` หรือ `smoother01` ที่มีความชันต้น–ปลายเท่ากับ `$0$`

### การออกแบบโค้งกล้องใกล้ตัวละคร/วัตถุโดยไม่ชน (`Collision-Free Bypass`)
* ใช้ **5-Point Centripetal Catmull-Rom (`'centripetal', 0.5`)** ซึ่งไม่เกิดอาการเหวี่ยงลูป (Overshoot) เหมือน Catmull-Rom ปกติ
* วาง **จุดอ้อมด้านนอก (`ptPass`)** เผื่อระยะปลอดภัยห่างจากแขน/ขอบวัตถุอย่างน้อย `$5.5\text{–}7.0\text{ m}$` แล้วใช้ **เลนส์บีบมุมมอง (`34°`)** เพื่อสร้างอารมณ์ใกล้ชิด (Telephoto Compression) แทนการเอาตัวกล้องพุ่งเข้าไปชิดวัตถุ
* **ลดค่าหน่วง `posSmoothTime` ลงช่วงตีโค้ง (`0.38s`)** เพื่อไม่ให้ตัว Gyro Damper ล่าช้าจน "ตัดมุมใน" เฉียดทะลุตัวละคร
* **ล็อกระยะแกน `$Z$` คงที่** เมื่อเข้าสู่หน้า Showcase/Portals เพื่อป้องกันอาการวัตถุย่อแล้วขยายกลับจากแรงเฉื่อยของ Gyro

---

## 6. มาตรฐานความสมจริงเชิงฟิสิกส์ (Physical Sky, Backlit Lighting, ISS Earth & Hard Sci-Fi)

| องค์ประกอบ | สิ่งที่ทำให้ดู "ปลอม / CG" | มาตรฐานความสมจริงเชิงฟิสิกส์ที่พิสูจน์แล้ว |
| :--- | :--- | :--- |
| **ท้องฟ้า & ภูมิประเทศ** | Sky Dome ไล่สีธรรมดา + เมชภูเขาเดี่ยวขอบตัด | **Hillaire Physical Sky** (Rayleigh + Henyey–Greenstein Mie + Chappuis Ozone ตามความสูงจริง) + **Dual-LOD Real DEM** (`z=12` Hero + `z=10` Macro Ring $70\text{–}100\text{ km}$) + **Baked Self-Shadow & Cavity AO** |
| **แสงย้อนแสงสีทอง (Golden Backlit)** | ย้อมส้มทั้งจอ, ใส่ `emissive` ส้มบนวัตถุขาว, หมอกใกล้เกินไปจนภูเขาเป็นสีทราย | **Warm–Cool Split Toning:** ดันดวงอาทิตย์ไปด้านขวาหลัง (`0.74, 0.15, -0.655`), เก็บหิมะและวัตถุขาวในเงาเป็นสีขาวอมฟ้าเย็น, ถอย `fogStart` ไปที่ `$86\text{ m}$`, ให้สีทองเกิดเฉพาะขอบ Rim Light และฝั่งดวงอาทิตย์ |
| **โลก $8\text{K}$ จากวงโคจร (ISS Cupola)** | เมฆแบนเหมือนสติกเกอร์ ไม่มีเงา แดดเต็มดวงไร้เส้นแบ่งวัน | **5-Tap Unsharp Mask** + **Continental Relief** (คำนวณจาก 4 Tap เดิมฟรี), **Parallax Cloud Shadows** ตกกระทบมหาสมุทรและบัง Sun Glint, **Sun-Stepped Cloud Relief**, **Optical Airmass Haze** ($\propto \frac{1}{\mathbf{N}\cdot\mathbf{V} + 0.15}$) และ **3-Tier Rayleigh Limb + แสงสนธยา (Terminator)** |
| **ยานอวกาศ & แผงโซลาร์ NASA** | แผงโซลาร์ลายตารางดิสโก้, แสง Ambient สว่างทุกด้าน, ฝุ่นดาวโตเต็มฟ้า | แสงอาทิตย์อวกาศ **AM0 แรงจัด (`3.75`)** ตัดกับความมืดสุญญากาศ (`hemi = 0.025`, `env = 0.24`) + แสงสะท้อนโลกจากด้านล่าง (**Earthshine**); แผงโซลาร์กระจกกันสะท้อนเรียบมี `viewSign` กันแสงทะลุด้านเงา; ไฟเดินเรือ **แดง/เขียว/สโตรบขาวคู่** |
| **ลำแสงเลเซอร์ & พลาสมา** | ทรงกระบอกขอบแข็ง, ลูกบอลพลังงานลอยตามเส้น, ไอพ่นไฟจรวด | **Altitude-Masked HDR Laser** (RGB `> 6.0` ให้ Bloom ทำงานเฉพาะจุด), **Fresnel Edge Melt** ($\lvert\mathbf{N}\cdot\mathbf{V}\rvert^p$), ลำแสง OISL ยิงต่อเป็นทอดๆ ไร้ลูกบอลพลังงาน, ไอพ่นนักบินอวกาศเป็นแก๊สไนโตรเจนเย็น ($\text{N}_2$) สั้นคม |
| **อัญมณี / เพชร 3 มิติ** | ซ้อนเมช 3 ชั้นจนสว่างขาวโพลน (Whiteout) ไร้มิติ | **Dual-Pass (BackSide Pavilion + FrontSide Crown)** + **Negative-Fill Studio Contrast** (แถบดำสนิทสลับไฟสตูดิโอขาวจ้า) + Analytical Cauchy Dispersion + Micro-Bevel Edge Lines |

---

## 7. ระบบเสียง 5-Layer Cinema Audio, 24kHz AI TTS & Zero-Drift Subtitles

### สถาปัตยกรรมมิกเซอร์ 5 ชั้น (Web Audio API)
1. **Layer 1 — LFE / Sub-Bass (`30–145 Hz`):** Low-Pass แยกต่างหากไม่ให้เบสกวนเสียงพูด (เสียง Sub Drop, หัวใจเต้น, แรงสั่นสะเทือน)
2. **Layer 2 — Hard SFX & Foley:** ผ่าน `sfxDuckGain` เพื่อหรี่ลงอัตโนมัติเวลาเสียงบรรยายพูด
3. **Layer 3 — Ambience Bed:** High-Pass `95 Hz` (เสียงลมภูเขา, บรรยากาศอวกาศ) ผ่าน Sidechain Ducking
4. **Layer 4 — Dialogue / Vocal Forward:** High-Pass `80 Hz` $\rightarrow$ Warm Shelf `190 Hz` $\rightarrow$ Presence `2.7 kHz` $\rightarrow$ Air `9.5 kHz` $\rightarrow$ Soft Compressor + Stereo Hall Sheen เบาๆ (`26ms / 39ms`) ปรับ Preset แยกตามอารมณ์ฉาก
5. **Layer 5 — Cinematic Score (BGM):** ผ่าน Vacuum Low-Pass (`20 kHz` $\rightarrow$ `290 Hz` ช่วงสุญญากาศ) + Sidechain Ducking
* **Master Bus:** High-Pass Safety `30 Hz` $\rightarrow$ **Analog Tape Saturation (`tanh`)** $\rightarrow$ **Master Limiter (`-3.2 dB`)** ป้องกันเสียงแตกดิจิทัล $100\%$

### กฎเหล็กสำหรับเสียงบรรยาย AI (`24kHz Gemini TTS`) บนมือถือ & เว็บจริง
* **Single Unlocked `<audio>` Element:** ปลดล็อก Audio Element ตัวเดียวตอนผู้ใช้แตะปุ่มเริ่ม (เล่น Silent WAV 1 ครั้ง) แล้วนำตัวเดิมมาสลับ `src` เล่นทุกประโยคต่อเนื่อง — รับประกันเสียงออก $100\%$ บน iOS Safari และ Android
* **ป้องกัน AI TTS พูดวนซ้ำ / เพี้ยนท้ายประโยค (Tail-Looping):**
  1. ห้ามส่งย่อหน้ายาวที่มีหลายคำทับศัพท์อังกฤษติดกันใน Request เดียว — **หั่นเป็นประโยคสั้นชัดเจน 1 ประโยคต่อ 1 Beat**
  2. แปลงคำอ่านทับศัพท์และตัวเลขให้ AI อ่านไทยลื่น (เช่น `2.0` $\rightarrow$ `สองจุดศูนย์`, `ที่ 1` $\rightarrow$ `ที่หนึ่ง`)
  3. **Duration-Bounds Auto-Retry:** คำนวณความยาวเสียงจริงจากขนาด Base64 PCM:
     $$T_{\text{est}} = \frac{\text{byteLength}}{\text{sampleRate} \times 2}$$
     หากสั้นกว่า `minDurationSec` หรือยาวเกิน `maxDurationSec` ให้ทิ้ง Take นั้นแล้วเรียกใหม่ด้วย `bypassCache: true` อัตโนมัติ (สูงสุด 3 ครั้ง)
* **Zero-Drift Subtitles:** คำนวณเวลาซับไตเติลจากอัตราส่วนจริง `voiceAudioEl.currentTime / voiceAudioEl.duration` ของแต่ละ Beat ไม่ใช้ `setTimeout` แยก (ไม่มีวันดีเลย์หรือหลุดจังหวะแม้เครื่องช้าหรือสลับแท็บ)

---

## 8. มาตรฐาน Thai/English Typography, Liquid Glass UI/UX & Mobile Wake Lock

### กฎไทโปกราฟีภาษาไทยสำหรับเว็บระดับสากล
1. **ห้ามใช้ฟอนต์ Monospace อย่างเดียวกับข้อความไทย:** หากใช้ `JetBrains Mono` ต้องต่อท้ายด้วย `'Anuphan'` และใช้ `font-variant-numeric: tabular-nums` เพื่อไม่ให้ตัวอักษรไทยตกไปใช้ฟอนต์ระบบ (Thonburi/Tahoma)
2. **ห้ามถ่าง `letter-spacing` บนภาษาไทย:** แยกกฎ CSS ชัดเจน — `html[lang="en"]` ใช้ `letter-spacing: 0.24em; text-transform: uppercase;` ได้ แต่ `html[lang="th"]` ต้องจำกัดที่ `0em – 0.02em` เท่านั้น เพื่อไม่ให้สระและวรรณยุกต์ลอยแยก
3. **ขนาดฟอนต์ขั้นต่ำ & ป้องกันสระโดนตัด:** ข้อความไทยรอง/ปุ่มต้อง $\ge 11.5\text{–}12\text{px}$, เนื้อหา $13.5\text{–}16\text{px}$, `line-height: 1.6–1.7` และเพิ่ม `padding-top/bottom` เสมอหากใช้คลาส `truncate` (`overflow: hidden`)
4. **รอฟอนต์ก่อนวาด 3D Canvas Text:** เรียก `await Promise.race([document.fonts.ready, timeout(850)])` ก่อนวาดชื่อฉาก 3 มิติลง `CanvasTexture` เพื่อไม่ให้เด้งไปใช้ฟอนต์ระบบ

### มาตรฐาน Cinema Minimal Liquid Glass UI/UX
* **โชว์ฉาก 3 มิติตั้งแต่เฟรมแรก:** ม่านหลัง Launch Gate ควรโปร่ง (`opacity 0.14–0.42`, `blur 2.5px`) ให้โลก 3 มิติเคลื่อนไหวจริงอยู่ด้านหลัง
* **ตัดปุ่มซ้ำซ้อนและข้อมูลนักพัฒนา:** ย้าย FPS / Build Version / GPU Specs ไปเก็บไว้ในหน้าต่าง Perf HUD (กดคีย์ `P` หรือไอคอน Telemetry เล็กๆ) และหน้า Credits
* **Auto-Hide HUD:** หรี่แถบควบคุมบนจอลง (`opacity: 0.22–0.26`) หลังหยุดขยับเมาส์/แตะจอ `3.2 วินาที` และสว่างกลับทันทีเมื่อขยับเมาส์
* **ใช้ SVG เส้นบางชุดเดียวทั้งเว็บ:** ห้ามใช้ Emoji (`🔊`, `⛶`, `↺`) เพราะหน้าตาต่างกันคนละแบบบน macOS/Windows/Android
* **Borderless Subtitles & Dark Sanctuary Glass:** ถอดกรอบแข็งออกจากซับไตเติล (ใช้ Radial Gradient นุ่มๆ + `text-wrap: balance`) และปรับการ์ดจบให้เป็น Dark Translucent Glass โดยอัตโนมัติเมื่ออยู่บนฉากหลังอวกาศมืด
* **Accessibility & ECO Glass:** รองรับ `prefers-reduced-motion` และปิด `backdrop-filter` ที่หนักๆ เมื่ออยู่ในโหมด `ECO`

### Dual-Layer Screen Wake Lock (กันหน้าจอมือถือดับแบบ YouTube)
* **Layer 1 (Native):** ใช้ `navigator.wakeLock.request('screen')` พร้อม Re-acquire อัตโนมัติเมื่อ `visibilitychange` / `fullscreenchange`
* **Layer 2 (Fallback):** กรณีเปิดผ่าน In-App Browser (LINE / Facebook) ที่ไม่มี Wake Lock API ให้เล่น `<video>` เงียบขนาด `16x16` จาก `canvas.captureStream(1)` (`1 FPS`) ซึ่งไม่กินแบตแต่กันจอดับได้จริง

---

## 9. เช็กลิสต์ขึ้นโปรเจกต์ใหม่ & แนวทางการกำกับ AI สู่ระดับโปรดักชัน

### เช็กลิสต์ QA ก่อนกด Release จริง (Production Gate)
- [ ] **Syntax & Cache:** รหัสล้างแคช (`?v=...`) ตรงกันทุกไฟล์ (หรือใช้ Vite Auto-Hash) และไม่มี Error ใน Console (`F12`)
- [ ] **GPU Telemetry (`P`):** ยืนยัน `WebGPU` (พร้อม Fallback WebGL2), `FPS` นิ่งเต็มจอ ($60\text{–}165+\text{ Hz}$), `DRS 100%`, `KTX2 READY`, `Waves 3/3`, `Wake: NATIVE`
- [ ] **Asset Optimization:** โมเดล `.glb` ทุกไฟล์ผ่าน `KTX2 + Meshopt` แล้ว และขนาดรายไฟล์ $< 25\text{ MB}$ (อัปผ่านหน้าเว็บ GitHub ได้ทุกไฟล์)
- [ ] **Zero-Stutter Audit:** ทดสอบเปิดโหมดไม่ระบุตัวตน (Incognito) ตั้งแต่ `00:00` จนจบ — ไม่มีอาการจอดำ, ไม่มีจังหวะกระตุกตอนเปลี่ยนฉากหรือเปิดเอฟเฟกต์ใหม่
- [ ] **Visual & Camera QA:** อัดวิดีโอเต็มเรื่องแล้วเช็กทีละวินาที — กล้องไม่ตัดทะลุตัวละคร/วัตถุ, แสงเงาสมจริง, ซับไตเติลไม่ทับวัตถุสำคัญและตรงเสียงพูด $100\%$
- [ ] **Multi-Device Check:** ทดสอบครบอย่างน้อย 3 คลาส: Desktop GPU แรง (`ULTRA`), โน้ตบุ๊ก/Mac (`60 Hz` HDR/P3) และมือถือแนวตั้ง (`Portrait FOV` + `4G Progressive Boot`)

### บทเรียนการกำกับ AI ให้สร้างงานระดับ Masterpiece ได้จริง
> **AI คือทีมวิศวกรที่ทำงานเร็วระดับพันเท่า แต่ "มนุษย์คือผู้กำกับ (Director) + ฝ่ายควบคุมคุณภาพ (QA)"**
1. **ส่งหลักฐานจริงเสมอ:** แคปภาพหน้าจอพร้อมหน้าต่าง Perf HUD, แคป Error ใน Console หรืออัดคลิปวิดีโอระบุวินาทีที่ผิดปกติ — ช่วยให้ AI วินิจฉัยจากต้นเหตุจริงได้แม่นยำกว่าการเดา
2. **ยึดมาตรฐานอ้างอิงจริง (Real-World Reference):** เทียบงานกับภาพถ่ายจริง (เช่น NASA/ISS, IMAX, Apple) แทนการปล่อยให้ AI แต่งเอฟเฟกต์ไซไฟเกินจริง
3. **ทำทีละไฟล์และตรวจความสมบูรณ์ของไฟล์เต็ม:** เมื่อมีการแก้ไขไฟล์ยาวระดับ $1{,}000+$ บรรทัด ควรตรวจเช็กความสะอาดของปีกกาและทดสอบขึ้น Staging/GitHub Pages ทีละรอบก่อนขยับขั้นถัดไป

---
*จัดทำขึ้นจากองค์ความรู้และประสบการณ์วิศวกรรมจริงของโปรเจกต์ **ORGAN CLOUD 2.0 (`BUILD 20:77`)** — ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์*