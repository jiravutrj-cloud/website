/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/engine/webgpuPerfCore.js (WebGPU Performance & Compute Core)
 * Build   : BUILD 19:85 (?v=20261228-1450)
 * Purpose : Production-grade utilities for stable frame pacing & zero micro-stutter:
 *             1. WGSL 16-byte-aligned FrameUniform layout + triple-buffered ring
 *                (single queue.writeBuffer per frame, zero CPU-GPU stall)
 *             2. Zero-allocation FramePacingTracker (Float64Array ring buffer
 *                computing Avg / p95 / p99 frame time, draw calls & dispatches)
 *             3. Conditional GpuTimestampProfiler (enabled ONLY when
 *                adapter.features.has('timestamp-query'), double-buffered async
 *                MAP_READ polling — NEVER blocks the requestAnimationFrame loop)
 *             4. Pure WebGPU Ping-Pong Particle Compute Shader (@workgroup_size(64),
 *                createComputePipelineAsync, shared GPUBindGroupLayout/PipelineLayout,
 *                optional f16 strictly for non-positional math)
 *             5. Reusable GPURenderBundle builder for static scene geometry
 *             6. Zero-churn ResizeObserver controller clamped to DPR 1.5–2.0 &
 *                device.limits.maxTextureDimension2D
 * ============================================================================
 */

// ============================================================================
// 1. WGSL-ALIGNED UNIFORM STRUCT LAYOUT (STD140 / UNIFORM ADDRESS SPACE)
//    Explicit byte offsets matching WGSL alignment rules:
//      • mat4x4f : size 64, align 16
//      • vec3f   : size 12, align 16  (always pad 4 bytes after!)
//      • vec2f   : size  8, align  8
//      • vec4u   : size 16, align 16
//    Total struct size = 192 bytes (multiple of 16).
//    Ring slot stride  = 256 bytes (meets WebGPU minUniformBufferOffsetAlignment).
// ============================================================================
export const WGSL_FRAME_UNIFORM_LAYOUT = Object.freeze({
  VIEW_PROJ_OFFSET: 0,       // mat4x4f  (bytes   0.. 63) -> 16 floats
  INV_VIEW_PROJ_OFFSET: 64,  // mat4x4f  (bytes  64..127) -> 16 floats
  CAMERA_POS_OFFSET: 128,    // vec3f    (bytes 128..139) ->  3 floats
  TIME_SEC_OFFSET: 140,      // f32      (bytes 140..143) ->  1 float (pads vec3f)
  RESOLUTION_OFFSET: 144,    // vec2f    (bytes 144..151) ->  2 floats
  DELTA_TIME_OFFSET: 152,    // f32      (bytes 152..155) ->  1 float
  DPR_OFFSET: 156,           // f32      (bytes 156..159) ->  1 float
  SUN_DIR_OFFSET: 160,       // vec3f    (bytes 160..171) ->  3 floats
  SUN_GLARE_OFFSET: 172,     // f32      (bytes 172..175) ->  1 float (pads vec3f)
  QUALITY_FLAGS_OFFSET: 176, // vec4u    (bytes 176..191) ->  4 uint32s
  STRUCT_BYTE_SIZE: 192,
  RING_SLOT_STRIDE: 256
});

/**
 * Zero-allocation CPU-side staging view matching WGSL_FRAME_UNIFORM_LAYOUT byte-for-byte.
 * Write fields directly into the fixed ArrayBuffer every frame — zero heap allocations.
 */
export class PackedFrameUniforms {
  constructor() {
    this.buffer = new ArrayBuffer(WGSL_FRAME_UNIFORM_LAYOUT.STRUCT_BYTE_SIZE);
    this.f32 = new Float32Array(this.buffer);
    this.u32 = new Uint32Array(this.buffer);
  }

  /** Copies camera view-projection matrix (length 16) into bytes 0..63 */
  setViewProj(m16) {
    this.f32.set(m16, 0);
  }

  /** Copies inverse view-projection matrix (length 16) into bytes 64..127 */
  setInvViewProj(m16) {
    this.f32.set(m16, 16);
  }

  /** Writes cameraPos (vec3f) + timeSec (f32) into bytes 128..143 */
  setCameraAndTime(x, y, z, timeSec) {
    this.f32[32] = x;
    this.f32[33] = y;
    this.f32[34] = z;
    this.f32[35] = timeSec;
  }

  /** Writes resolution (vec2f) + deltaTime (f32) + dpr (f32) into bytes 144..159 */
  setViewportAndDelta(w, h, dt, dpr) {
    this.f32[36] = w;
    this.f32[37] = h;
    this.f32[38] = dt;
    this.f32[39] = dpr;
  }

  /** Writes sunDir (vec3f) + sunGlare (f32) into bytes 160..175 */
  setSunAndGlare(sx, sy, sz, sunGlare) {
    this.f32[40] = sx;
    this.f32[41] = sy;
    this.f32[42] = sz;
    this.f32[43] = sunGlare;
  }

  /** Writes qualityFlags (vec4u) into bytes 176..191 */
  setQualityFlags(tierCode, shadowsOn, bloomOn, frameIndex) {
    this.u32[44] = tierCode >>> 0;
    this.u32[45] = shadowsOn ? 1 : 0;
    this.u32[46] = bloomOn ? 1 : 0;
    this.u32[47] = frameIndex >>> 0;
  }
}

/**
 * Triple-buffered GPU Uniform Ring Buffer (aligned to 256-byte dynamic offsets).
 * Prevents CPU from overwriting uniform data while the GPU is still reading the
 * previous 1–2 frames in flight, issuing exactly ONE writeBuffer() per frame.
 */
export class UniformRingBuffer {
  constructor(device, slotByteSize = WGSL_FRAME_UNIFORM_LAYOUT.STRUCT_BYTE_SIZE, slotCount = 3) {
    this.device = device;
    const align =
      (device && device.limits && device.limits.minUniformBufferOffsetAlignment) || 256;
    this.slotStride = Math.ceil(slotByteSize / align) * align;
    this.slotCount = Math.max(2, slotCount);
    this.totalBytes = this.slotStride * this.slotCount;
    this.cursor = 0;

    // Constant GPU buffer for per-frame rotating slices
    this.gpuBuffer = device.createBuffer({
      label: 'OrganCloud_FrameUniformRing',
      size: this.totalBytes,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
    });
  }

  /**
   * Uploads one frame's packed ArrayBuffer slice into the next ring slot.
   * @returns {number} Dynamic byte offset to pass into setBindGroup(..., [offset]).
   */
  writeFrame(packedUniforms) {
    const offset = this.cursor * this.slotStride;
    this.device.queue.writeBuffer(
      this.gpuBuffer,
      offset,
      packedUniforms.buffer,
      0,
      WGSL_FRAME_UNIFORM_LAYOUT.STRUCT_BYTE_SIZE
    );
    this.cursor = (this.cursor + 1) % this.slotCount;
    return offset;
  }

  dispose() {
    if (this.gpuBuffer) {
      this.gpuBuffer.destroy();
      this.gpuBuffer = null;
    }
  }
}

// ============================================================================
// 2. ZERO-ALLOCATION FRAME PACING TRACKER (AVG / P95 / P99 / JANK SPIKES)
//    Stores frame deltas inside a fixed Float64Array circular buffer so the
//    tracking itself never triggers Garbage Collection.
// ============================================================================
export class FramePacingTracker {
  constructor(windowSize = 240) {
    this.windowSize = Math.max(60, windowSize);
    this.samples = new Float64Array(this.windowSize);
    this.sortScratch = new Float64Array(this.windowSize);
    this.head = 0;
    this.filled = 0;
    this.frameStartMs = 0;
    this.lastSummaryMs = 0;

    // Reusable stats output object (mutated in-place — NEVER re-allocated)
    this.stats = {
      avgMs: 16.6,
      p95Ms: 16.6,
      p99Ms: 16.6,
      fps: 60,
      drawCalls: 0,
      triangles: 0,
      dispatches: 0,
      cpuEncodeMs: 0,
      jankSpikes: 0,
      gpuComputeMs: -1,
      gpuMainMs: -1,
      gpuPostMs: -1,
      timestampSupported: false
    };
    this.pendingDispatches = 0;
  }

  recordDispatch(count = 1) {
    this.pendingDispatches += count;
  }

  /** Marks CPU encode start right before renderer.render / postProcessing.render */
  beginCpuEncode() {
    this.frameStartMs = performance.now();
  }

  /**
   * Records frame delta (ms) & renderer counters without allocating any objects.
   * Recomputes sorted percentiles at most twice per second to keep CPU flat.
   */
  endFrame(frameDeltaMs, drawCalls = 0, triangles = 0, nowMs = performance.now()) {
    const cpuEncodeMs = this.frameStartMs > 0 ? Math.max(0, nowMs - this.frameStartMs) : 0;
    const clampedMs = Math.max(0.5, Math.min(250, Number.isFinite(frameDeltaMs) ? frameDeltaMs : 16.6));

    this.samples[this.head] = clampedMs;
    this.head = (this.head + 1) % this.windowSize;
    if (this.filled < this.windowSize) this.filled += 1;

    if (clampedMs > 34.0) this.stats.jankSpikes += 1;
    this.stats.drawCalls = drawCalls;
    this.stats.triangles = triangles;
    this.stats.dispatches = this.pendingDispatches;
    this.stats.cpuEncodeMs = cpuEncodeMs;
    this.pendingDispatches = 0;

    // Re-evaluate Avg / p95 / p99 only every 500ms (zero sorting overhead per frame)
    if (this.filled >= 10 && nowMs - this.lastSummaryMs >= 500) {
      this.lastSummaryMs = nowMs;
      let sum = 0.0;
      const n = this.filled;
      for (let i = 0; i < n; i++) {
        const v = this.samples[i];
        sum += v;
        this.sortScratch[i] = v;
      }
      const sub = this.sortScratch.subarray(0, n);
      sub.sort();
      const avg = sum / n;
      this.stats.avgMs = avg;
      this.stats.fps = Math.min(240, Math.max(1, Math.round(1000.0 / Math.max(1.0, avg))));
      this.stats.p95Ms = sub[Math.min(n - 1, Math.floor(n * 0.95))];
      this.stats.p99Ms = sub[Math.min(n - 1, Math.floor(n * 0.99))];
    }
  }

  getStatsRef() {
    return this.stats;
  }

  reset() {
    this.head = 0;
    this.filled = 0;
    this.stats.jankSpikes = 0;
    this.pendingDispatches = 0;
  }
}

// ============================================================================
// 3. CONDITIONAL NON-BLOCKING GPU TIMESTAMP-QUERY PROFILER
//    • Only allocates GPUQuerySet if device.features.has('timestamp-query')
//    • Double-buffered MAP_READ staging buffers prevent ANY CPU-GPU stall:
//      polls mapAsync strictly in background; render loop never awaits it!
// ============================================================================
const PASS_SLOTS = Object.freeze({
  COMPUTE: 0, // query indices 0, 1
  MAIN: 1,    // query indices 2, 3
  POST: 2     // query indices 4, 5
});

export class GpuTimestampProfiler {
  constructor(device) {
    this.device = device || null;
    this.supported = Boolean(
      this.device &&
        this.device.features &&
        typeof this.device.features.has === 'function' &&
        this.device.features.has('timestamp-query')
    );

    this.queryCount = 6; // 3 pass pairs: Compute, Main, Post
    this.byteSize = this.queryCount * 8; // BigUint64 timestamps (8 bytes each)
    this.querySet = null;
    this.resolveBuffer = null;
    this.readbackRing = [];
    this.writeSlot = 0;
    this.disposed = false;

    // Reusable pre-allocated output timings (milliseconds)
    this.timings = {
      computeMs: -1,
      mainMs: -1,
      postMs: -1
    };

    if (this.supported) {
      try {
        this.querySet = this.device.createQuerySet({
          label: 'OrganCloud_PassTimestamps',
          type: 'timestamp',
          count: this.queryCount
        });
        this.resolveBuffer = this.device.createBuffer({
          label: 'OrganCloud_TimestampResolve',
          size: this.byteSize,
          usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC
        });
        for (let i = 0; i < 2; i++) {
          this.readbackRing.push({
            buffer: this.device.createBuffer({
              label: `OrganCloud_TimestampReadback_${i}`,
              size: this.byteSize,
              usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ
            }),
            inFlight: false
          });
        }
      } catch (err) {
        console.warn('[GpuTimestampProfiler] Unavailable on this adapter:', err);
        this.dispose();
        this.supported = false;
      }
    }
  }

  /**
   * Returns a WebGPU timestampWrites descriptor for passSlot (0=Compute, 1=Main, 2=Post),
   * or undefined if timestamp-query is not supported.
   */
  getPassTimestampWrites(passName = 'COMPUTE') {
    if (!this.supported || !this.querySet) return undefined;
    const idx = PASS_SLOTS[passName];
    if (idx === undefined) return undefined;
    return {
      querySet: this.querySet,
      beginningOfPassWriteIndex: idx * 2,
      endOfPassWriteIndex: idx * 2 + 1
    };
  }

  /**
   * Resolves timestamps and initiates a non-blocking background mapAsync copy
   * ONLY if the next ring readback slot is idle (zero stall guarantee!).
   */
  resolveAndScheduleReadback(commandEncoder) {
    if (!this.supported || this.disposed || !this.querySet || !this.resolveBuffer) return;
    const slot = this.readbackRing[this.writeSlot];
    if (!slot || slot.inFlight) return;

    commandEncoder.resolveQuerySet(
      this.querySet,
      0,
      this.queryCount,
      this.resolveBuffer,
      0
    );
    commandEncoder.copyBufferToBuffer(
      this.resolveBuffer,
      0,
      slot.buffer,
      0,
      this.byteSize
    );

    slot.inFlight = true;
    const slotRef = slot;
    this.writeSlot = (this.writeSlot + 1) % this.readbackRing.length;

    // Schedule readback strictly AFTER submission, asynchronously off the render path
    queueMicrotask(() => {
      if (this.disposed || !slotRef.buffer) {
        slotRef.inFlight = false;
        return;
      }
      slotRef.buffer
        .mapAsync(GPUMapMode.READ)
        .then(() => {
          if (this.disposed || !slotRef.buffer) return;
          const mapped = new BigUint64Array(slotRef.buffer.getMappedRange());
          const toMs = (t0, t1) => {
            if (t1 <= t0) return 0;
            const ns = Number(t1 - t0);
            return Number.isFinite(ns) ? ns * 1e-6 : 0;
          };
          this.timings.computeMs = toMs(mapped[0], mapped[1]);
          this.timings.mainMs = toMs(mapped[2], mapped[3]);
          this.timings.postMs = toMs(mapped[4], mapped[5]);
          slotRef.buffer.unmap();
        })
        .catch(() => {})
        .finally(() => {
          slotRef.inFlight = false;
        });
    });
  }

  dispose() {
    this.disposed = true;
    if (this.querySet) {
      try { this.querySet.destroy(); } catch (_) {}
      this.querySet = null;
    }
    if (this.resolveBuffer) {
      try { this.resolveBuffer.destroy(); } catch (_) {}
      this.resolveBuffer = null;
    }
    for (let i = 0; i < this.readbackRing.length; i++) {
      const rb = this.readbackRing[i];
      if (rb && rb.buffer) {
        try { rb.buffer.destroy(); } catch (_) {}
        rb.buffer = null;
      }
    }
    this.readbackRing.length = 0;
  }
}

// ============================================================================
// 4. PURE WEBGPU PING-PONG PARTICLE COMPUTE SHADER (@workgroup_size(64))
//    • Uses ping-pong storage buffers (A -> B, then swap B -> A next frame)
//    • Explicit GPUBindGroupLayout & GPUPipelineLayout shared across passes
//    • Pre-compiled via createComputePipelineAsync() (zero frame stutter)
//    • Optional shader-f16 ONLY for non-positional fade/turbulence scalars
// ============================================================================
export async function createPingPongParticleComputeWGSL(device, particleCount = 1024) {
  if (!device) return null;

  const count = Math.max(64, particleCount | 0);
  const workgroupSize = 64;
  const dispatchCount = Math.ceil(count / workgroupSize);
  const useF16 = Boolean(device.features && device.features.has('shader-f16'));

  // 32 bytes per particle: vec4f posLife (f32 for stable world coords) + vec4f velSize
  const PARTICLE_STRIDE = 32;
  const bufByteSize = count * PARTICLE_STRIDE;

  // Seed initial deterministic particle distribution outside the render loop
  const initData = new Float32Array(count * 8);
  for (let i = 0; i < count; i++) {
    const s = Math.sin(i * 12.9898) * 43758.5453;
    const r0 = s - Math.floor(s);
    const s1 = Math.sin((i + 17) * 78.233) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const s2 = Math.sin((i + 53) * 39.425) * 43758.5453;
    const r2 = s2 - Math.floor(s2);
    const o = i * 8;
    initData[o + 0] = (r0 - 0.5) * 90.0; // x
    initData[o + 1] = 12.0 + r1 * 42.0;  // y
    initData[o + 2] = -135.0 + r2 * 230.0; // z
    initData[o + 3] = r0;                // phase / life
    initData[o + 4] = 1.2 + r1 * 2.4;    // vx
    initData[o + 5] = -(2.2 + r2 * 3.0); // vy
    initData[o + 6] = 0.0;               // vz
    initData[o + 7] = 0.45 + r0 * 0.85;  // size
  }

  // Static params uniform (32 bytes, 16-byte aligned)
  const simParamsCpu = new ArrayBuffer(32);
  const simParamsF32 = new Float32Array(simParamsCpu);
  const simParamsU32 = new Uint32Array(simParamsCpu);
  const paramsBuffer = device.createBuffer({
    label: 'OrganCloud_ParticleSimParams',
    size: 32,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
  });

  // Ping-Pong Storage Buffers A & B
  const makeStorageBuf = (label) =>
    device.createBuffer({
      label,
      size: bufByteSize,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST | GPUBufferUsage.VERTEX
    });
  const bufA = makeStorageBuf('OrganCloud_Particles_A');
  const bufB = makeStorageBuf('OrganCloud_Particles_B');
  device.queue.writeBuffer(bufA, 0, initData);
  device.queue.writeBuffer(bufB, 0, initData);

  // WGSL shader — f16 enabled conditionally ONLY for low-precision swirl attenuation
  const f16Header = useF16 ? 'enable f16;\n' : '';
  const f16SwirlExpr = useF16
    ? 'let gust : f16 = f16(sin(params.timeSec * 1.4h + f16(id) * 0.07h)); let drift = f32(gust) * 0.85;'
    : 'let drift : f32 = sin(params.timeSec * 1.4 + f32(id) * 0.07) * 0.85;';

  const wgslCode = `${f16Header}
struct SimParams {
  deltaTime : f32, // offset  0
  timeSec   : f32, // offset  4
  windX     : f32, // offset  8
  windUp    : f32, // offset 12
  boxHalfX  : f32, // offset 16
  boxHeight : f32, // offset 20
  boxMinY   : f32, // offset 24
  count     : u32, // offset 28
};

struct Particle {
  posLife : vec4f, // offset  0 (xyz strictly f32 for coordinate stability, w = life)
  velSize : vec4f, // offset 16 (xyz = velocity, w = size)
};

@group(0) @binding(0) var<uniform> params : SimParams;
@group(0) @binding(1) var<storage, read> srcParticles : array<Particle>;
@group(0) @binding(2) var<storage, read_write> dstParticles : array<Particle>;

@compute @workgroup_size(${workgroupSize}, 1, 1)
fn main(@builtin(global_invocation_id) gid : vec3u) {
  let id : u32 = gid.x;
  if (id >= params.count) {
    return;
  }

  var p : Particle = srcParticles[id];
  let dt : f32 = min(params.deltaTime, 0.05);
  ${f16SwirlExpr}

  // Branchless vertical wind updraft & periodic box wrap (zero warp divergence!)
  let vertSpeed : f32 = p.velSize.y * (1.0 - params.windUp * 2.45);
  var nx : f32 = p.posLife.x + (p.velSize.x + params.windX + drift) * dt;
  var ny : f32 = p.posLife.y + vertSpeed * dt;

  let spanX : f32 = params.boxHalfX * 2.0;
  nx = nx - spanX * floor((nx + params.boxHalfX) / spanX);
  ny = params.boxMinY + ((ny - params.boxMinY) - params.boxHeight * floor((ny - params.boxMinY) / params.boxHeight));

  p.posLife = vec4f(nx, ny, p.posLife.z, fract(p.posLife.w + dt * 0.2));
  dstParticles[id] = p;
}
`;

  const bindGroupLayout = device.createBindGroupLayout({
    label: 'OrganCloud_ParticlePingPong_BGL',
    entries: [
      { binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform' } },
      { binding: 1, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } },
      { binding: 2, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } }
    ]
  });

  const pipelineLayout = device.createPipelineLayout({
    label: 'OrganCloud_ParticlePingPong_PL',
    bindGroupLayouts: [bindGroupLayout]
  });

  const shaderModule = device.createShaderModule({
    label: 'OrganCloud_ParticleCompute_WGSL',
    code: wgslCode
  });

  const pipeline = await device.createComputePipelineAsync({
    label: 'OrganCloud_ParticleCompute_Pipeline',
    layout: pipelineLayout,
    compute: { module: shaderModule, entryPoint: 'main' }
  });

  const makeBG = (label, src, dst) =>
    device.createBindGroup({
      label,
      layout: bindGroupLayout,
      entries: [
        { binding: 0, resource: { buffer: paramsBuffer } },
        { binding: 1, resource: { buffer: src } },
        { binding: 2, resource: { buffer: dst } }
      ]
    });

  const bindGroups = [
    makeBG('OrganCloud_Particles_BG_AB', bufA, bufB),
    makeBG('OrganCloud_Particles_BG_BA', bufB, bufA)
  ];
  const outputBuffers = [bufB, bufA];
  let pingIdx = 0;

  return {
    count,
    dispatchCount,
    useF16,
    /** Encodes one zero-allocation ping-pong compute step into commandEncoder */
    dispatch(commandEncoder, dtSec, timeSec, windX, windUp, timestampWrites = undefined) {
      simParamsF32[0] = Math.min(0.05, Math.max(0.0001, dtSec));
      simParamsF32[1] = timeSec;
      simParamsF32[2] = windX;
      simParamsF32[3] = windUp;
      simParamsF32[4] = 45.0; // boxHalfX
      simParamsF32[5] = 42.0; // boxHeight
      simParamsF32[6] = 12.0; // boxMinY
      simParamsU32[7] = count >>> 0;
      device.queue.writeBuffer(paramsBuffer, 0, simParamsCpu);

      const passDesc = timestampWrites ? { timestampWrites } : undefined;
      const pass = commandEncoder.beginComputePass(passDesc);
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, bindGroups[pingIdx]);
      pass.dispatchWorkgroups(dispatchCount);
      pass.end();

      const outBuf = outputBuffers[pingIdx];
      pingIdx = 1 - pingIdx;
      return outBuf;
    },
    dispose() {
      try { paramsBuffer.destroy(); } catch (_) {}
      try { bufA.destroy(); } catch (_) {}
      try { bufB.destroy(); } catch (_) {}
    }
  };
}

// ============================================================================
// 5. STATIC GPURENDERBUNDLE HELPER (CUTS PER-FRAME CPU COMMAND ENCODING)
// ============================================================================
export function createStaticRenderBundle({
  device,
  colorFormats,
  depthStencilFormat = 'depth24plus',
  sampleCount = 1,
  pipeline,
  bindGroup,
  vertexBuffers = [],
  indexBuffer = null,
  vertexOrIndexCount = 0,
  instanceCount = 1
}) {
  const encoder = device.createRenderBundleEncoder({
    colorFormats,
    depthStencilFormat,
    sampleCount
  });
  encoder.setPipeline(pipeline);
  if (bindGroup) encoder.setBindGroup(0, bindGroup);
  for (let i = 0; i < vertexBuffers.length; i++) {
    encoder.setVertexBuffer(i, vertexBuffers[i]);
  }
  if (indexBuffer) {
    encoder.setIndexBuffer(indexBuffer, 'uint32');
    encoder.drawIndexed(vertexOrIndexCount, instanceCount);
  } else {
    encoder.draw(vertexOrIndexCount, instanceCount);
  }
  return encoder.finish();
}

// ============================================================================
// 6. ZERO-CHURN RESIZEOBSERVER CONTROLLER (DPR 1.5–2.0 + MAX TEXTURE GUARD)
// ============================================================================
export function createCanvasResizeController({
  hostEl,
  getMaxDpr = () => 1.75,
  getMaxTextureDim = () => 8192,
  onResize
}) {
  let lastW = -1;
  let lastH = -1;
  let lastDpr = -1;
  let observer = null;

  const evaluate = (force = false) => {
    if (!hostEl) return;
    const rawW = Math.floor(hostEl.clientWidth || window.innerWidth || 0);
    const rawH = Math.floor(hostEl.clientHeight || window.innerHeight || 0);
    if (rawW <= 0 || rawH <= 0) return; // Guard minimized tabs / 0x0 frames

    const maxTexDim = Math.max(1024, getMaxTextureDim());
    const maxDprCap = Math.min(2.0, Math.max(1.0, getMaxDpr()));
    const dprLimitForTex = maxTexDim / Math.max(rawW, rawH);
    const safeDpr = Math.max(0.82, Math.min(window.devicePixelRatio || 1, maxDprCap, dprLimitForTex));

    if (!force && rawW === lastW && rawH === lastH && Math.abs(safeDpr - lastDpr) < 0.01) {
      return; // Dimensions unchanged — skip expensive swapchain/depth reallocation!
    }

    lastW = rawW;
    lastH = rawH;
    lastDpr = safeDpr;
    if (typeof onResize === 'function') {
      onResize(rawW, rawH, safeDpr);
    }
  };

  if (typeof ResizeObserver !== 'undefined' && hostEl) {
    observer = new ResizeObserver(() => evaluate(false));
    observer.observe(hostEl);
  }
  const onWinResize = () => evaluate(false);
  window.addEventListener('resize', onWinResize, { passive: true });

  return {
    forceSync: () => evaluate(true),
    dispose() {
      if (observer) {
        try { observer.disconnect(); } catch (_) {}
        observer = null;
      }
      window.removeEventListener('resize', onWinResize);
    }
  };
}
