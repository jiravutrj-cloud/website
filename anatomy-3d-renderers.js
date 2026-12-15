/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * organ cloud 2.0 — Vita-Lumina 3D Anatomy 7.0 (Module 4/5: 3-Layer Renderers)
 * File: anatomy-3d-renderers.js (v7.0.0 • Complete Self-Contained Module • Zero Placeholders)
 * Export: window.__RJA3D_RENDERERS
 *
 * 3-Layer Anti-Black-Screen Pipeline:
 *  Layer 1: WebGPU (Compute 65,536 Ultra / 4,096 Smooth + WBOIT Transparency + Rotunda Env)
 *  Layer 2: WebGL2 (GLSL ES 3.00 Rotunda Env + Wet PBR + MRI Slicer + 640 Bokeh Photons)
 *  Layer 3: Retina 2D Canvas Safe Fallback (Guaranteed Visibility on Any Browser/GPU)
 * ============================================================================
 */
(function (global) {
  'use strict';

  var COPYRIGHT_META = Object.freeze({
    ownerTH: 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    ownerEN: 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Thailand',
    module: 'anatomy-3d-renderers.js',
    version: '7.0.0-vita-lumina-renderers'
  });

  var MAX_DRAW_OBJECTS = 32;

  function createCanvasInHost(hostEl) {
    hostEl.innerHTML = '';
    var canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:block;width:100%;height:100%;border:none;outline:none;background:transparent;';
    hostEl.appendChild(canvas);
    return canvas;
  }

  function packSceneUniforms(outF32, frame, state) {
    outF32.set(frame.viewProj, 0);
    outF32[16] = frame.eye[0]; outF32[17] = frame.eye[1]; outF32[18] = frame.eye[2]; outF32[19] = frame.timeSec;
    outF32[20] = frame.lightDir[0]; outF32[21] = frame.lightDir[1]; outF32[22] = frame.lightDir[2]; outF32[23] = state.isDark ? 1.0 : 0.0;
    outF32[24] = state.scanY; outF32[25] = state.scanBlend; outF32[26] = state.domeMood === 'peach' ? 1.0 : 0.0; outF32[27] = frame.aspect;
    outF32[28] = frame.camRight[0]; outF32[29] = frame.camRight[1]; outF32[30] = frame.camRight[2]; outF32[31] = frame.tanHalfY;
    outF32[32] = frame.camUp[0]; outF32[33] = frame.camUp[1]; outF32[34] = frame.camUp[2]; outF32[35] = 0.0;
    outF32[36] = frame.camFwd[0]; outF32[37] = frame.camFwd[1]; outF32[38] = frame.camFwd[2]; outF32[39] = 0.0;
    var isSlicing = state.sliceMode !== 'off';
    var isCoronal = state.sliceMode === 'coronal';
    outF32[40] = isSlicing ? 1.0 : 0.0;
    outF32[41] = isCoronal ? 1.0 : 0.0;
    outF32[42] = isCoronal ? state.slicePosZ : state.slicePosY;
    outF32[43] = state.transplantBlend;
    outF32[44] = state.coldBlend;
    outF32[45] = state.reperfY;
    outF32[46] = state.reperfActive;
    outF32[47] = frame.physioTime;
  }

  function packObjectUniform(outF32, offsetFloats, item) {
    outF32.set(item.model, offsetFloats);
    outF32.set(item.baseColor, offsetFloats + 16);
    outF32.set(item.rimColor, offsetFloats + 20);
    outF32.set(item.params, offsetFloats + 24);
    outF32.set(item.animMeta, offsetFloats + 28);
    outF32.set(item.fxMeta, offsetFloats + 32);
  }

  // ==========================================================================
  // LAYER 1: WEBGPU RENDERER (ULTRA 65,536 COMPUTE + WBOIT TRANSPARENCY)
  // ==========================================================================
  async function bootWebGPU(canvasHost, GEO, SHADERS, state, callbacks, onFailover) {
    if (!global.navigator || !global.navigator.gpu || typeof global.navigator.gpu.requestAdapter !== 'function') {
      throw new Error('WebGPU unavailable');
    }
    var adapter = await global.navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
    if (!adapter) throw new Error('No WebGPU adapter');

    var device = await adapter.requestDevice();
    var canvas = createCanvasInHost(canvasHost);
    var context = canvas.getContext('webgpu');
    if (!context) throw new Error('No WebGPU canvas context');

    var format = global.navigator.gpu.getPreferredCanvasFormat();
    context.configure({ device: device, format: format, alphaMode: 'premultiplied' });

    var destroyed = false;
    var rafId = 0;

    device.lost.then(function () {
      if (!destroyed && typeof onFailover === 'function') onFailover();
    });

    // Determine initial GPU tier (Ultra 65K vs Smooth 4K)
    var isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test((global.navigator && global.navigator.userAgent) || '');
    var preferUltra = state.perfMode === 'ultra' || (state.perfMode === 'auto' && !isMobile);
    state.activeTierId = preferUltra ? 'ultra' : 'smooth_gpu';

    var meshes = GEO.buildAllMeshes();
    var gpuMeshes = {};
    Object.keys(meshes).forEach(function (key) {
      var m = meshes[key];
      var vb = device.createBuffer({ size: m.vertices.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
      device.queue.writeBuffer(vb, 0, m.vertices);
      var ib = device.createBuffer({ size: m.indices.byteLength, usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST });
      device.queue.writeBuffer(ib, 0, m.indices);
      gpuMeshes[key] = { vb: vb, ib: ib, count: m.indexCount };
    });

    var quadBuf = device.createBuffer({ size: GEO.QUAD_CORNERS.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
    device.queue.writeBuffer(quadBuf, 0, GEO.QUAD_CORNERS);

    // Uniform Buffers
    var sceneUbo = device.createBuffer({ size: 192, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    var sceneData = new Float32Array(48);

    var objStrideBytes = Math.max(256, (device.limits && device.limits.minUniformBufferOffsetAlignment) || 256);
    var objStrideFloats = objStrideBytes / 4;
    var objUbo = device.createBuffer({ size: objStrideBytes * MAX_DRAW_OBJECTS, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    var objScratch = new Float32Array(objStrideFloats * MAX_DRAW_OBJECTS);

    // Compute Bio-Photons Buffers (Allocate max 65,536 once so switching Ultra <-> Smooth is 0ms)
    var maxParticles = GEO.ULTRA_PHOTON_COUNT;
    var computeUbo = device.createBuffer({ size: 64, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    var computeData = new Float32Array(16);

    var lutData = GEO.buildSplineLutData();
    var lutBuf = device.createBuffer({ size: lutData.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    device.queue.writeBuffer(lutBuf, 0, lutData);

    var seedData = GEO.buildComputeSeedData(maxParticles);
    var seedBuf = device.createBuffer({ size: seedData.byteLength, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    device.queue.writeBuffer(seedBuf, 0, seedData);

    var particleBuf = device.createBuffer({
      size: maxParticles * 32,
      usage: GPUBufferUsage.STORAGE | GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
    });

    // Shader Modules
    var envMod = device.createShaderModule({ code: SHADERS.WGSL_MUSEUM_ENV });
    var anaMod = device.createShaderModule({ code: SHADERS.WGSL_ANATOMY });
    var compMod = device.createShaderModule({ code: SHADERS.WGSL_WBOIT_COMPOSITE });
    var csMod = device.createShaderModule({ code: SHADERS.WGSL_COMPUTE_PHOTONS });
    var ptMod = device.createShaderModule({ code: SHADERS.WGSL_PARTICLES });

    var sceneBgl = device.createBindGroupLayout({
      entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } }]
    });
    var objBgl = device.createBindGroupLayout({
      entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform', hasDynamicOffset: true } }]
    });
    var sceneBg = device.createBindGroup({ layout: sceneBgl, entries: [{ binding: 0, resource: { buffer: sceneUbo } }] });
    var objBg = device.createBindGroup({ layout: objBgl, entries: [{ binding: 0, resource: { buffer: objUbo, size: 144 } }] });

    var meshVertexLayout = [{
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

    var envPipe = device.createRenderPipeline({
      layout: device.createPipelineLayout({ bindGroupLayouts: [sceneBgl] }),
      vertex: { module: envMod, entryPoint: 'vs_env' },
      fragment: { module: envMod, entryPoint: 'fs_env', targets: [{ format: format }] },
      primitive: { topology: 'triangle-list' },
      depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'always' }
    });

    var anaLayout = device.createPipelineLayout({ bindGroupLayouts: [sceneBgl, objBgl] });
    var opaquePipe = device.createRenderPipeline({
      layout: anaLayout,
      vertex: { module: anaMod, entryPoint: 'vs_main', buffers: meshVertexLayout },
      fragment: { module: anaMod, entryPoint: 'fs_main', targets: [{ format: format, blend: premulBlend }] },
      primitive: { topology: 'triangle-list', cullMode: 'none' },
      depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less-equal' }
    });

    var transFallbackPipe = device.createRenderPipeline({
      layout: anaLayout,
      vertex: { module: anaMod, entryPoint: 'vs_main', buffers: meshVertexLayout },
      fragment: { module: anaMod, entryPoint: 'fs_main', targets: [{ format: format, blend: premulBlend }] },
      primitive: { topology: 'triangle-list', cullMode: 'none' },
      depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less-equal' }
    });

    // Optional WBOIT Transparency Pipelines
    var wboitEnabled = false;
    var wboitPipe = null;
    var wboitCompPipe = null;
    var wboitCompBgl = null;
    try {
      wboitPipe = device.createRenderPipeline({
        layout: anaLayout,
        vertex: { module: anaMod, entryPoint: 'vs_main', buffers: meshVertexLayout },
        fragment: {
          module: anaMod,
          entryPoint: 'fs_wboit',
          targets: [
            { format: 'rgba16float', blend: { color: { srcFactor: 'one', dstFactor: 'one', operation: 'add' }, alpha: { srcFactor: 'one', dstFactor: 'one', operation: 'add' } } },
            { format: 'rgba8unorm', blend: { color: { srcFactor: 'zero', dstFactor: 'one-minus-src', operation: 'add' }, alpha: { srcFactor: 'zero', dstFactor: 'one-minus-src', operation: 'add' } } }
          ]
        },
        primitive: { topology: 'triangle-list', cullMode: 'none' },
        depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less-equal' }
      });
      wboitCompBgl = device.createBindGroupLayout({
        entries: [
          { binding: 0, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'unfilterable-float' } },
          { binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float' } }
        ]
      });
      wboitCompPipe = device.createRenderPipeline({
        layout: device.createPipelineLayout({ bindGroupLayouts: [wboitCompBgl] }),
        vertex: { module: compMod, entryPoint: 'vs_comp' },
        fragment: { module: compMod, entryPoint: 'fs_comp', targets: [{ format: format, blend: premulBlend }] },
        primitive: { topology: 'triangle-list' }
      });
      wboitEnabled = true;
    } catch (_) {
      wboitEnabled = false;
    }

    var csBgl = device.createBindGroupLayout({
      entries: [
        { binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform' } },
        { binding: 1, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } },
        { binding: 2, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'read-only-storage' } },
        { binding: 3, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'storage' } }
      ]
    });
    var csPipe = device.createComputePipeline({
      layout: device.createPipelineLayout({ bindGroupLayouts: [csBgl] }),
      compute: { module: csMod, entryPoint: 'cs_photons' }
    });
    var csBg = device.createBindGroup({
      layout: csBgl,
      entries: [
        { binding: 0, resource: { buffer: computeUbo } },
        { binding: 1, resource: { buffer: lutBuf } },
        { binding: 2, resource: { buffer: seedBuf } },
        { binding: 3, resource: { buffer: particleBuf } }
      ]
    });

    var particlePipe = device.createRenderPipeline({
      layout: device.createPipelineLayout({ bindGroupLayouts: [sceneBgl] }),
      vertex: {
        module: ptMod,
        entryPoint: 'vs_p',
        buffers: [
          { arrayStride: 8, stepMode: 'vertex', attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x2' }] },
          {
            arrayStride: 32, stepMode: 'instance',
            attributes: [
              { shaderLocation: 1, offset: 0, format: 'float32x4' },
              { shaderLocation: 2, offset: 16, format: 'float32x4' }
            ]
          }
        ]
      },
      fragment: {
        module: ptMod,
        entryPoint: 'fs_p',
        targets: [{
          format: format,
          blend: {
            color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
            alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' }
          }
        }]
      },
      primitive: { topology: 'triangle-list' },
      depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less-equal' }
    });

    // Dynamic Size-Dependent Textures (Depth + WBOIT Accum/Reveal)
    var depthTex = null, accumTex = null, revealTex = null, wboitCompBg = null;
    var curW = 0, curH = 0;

    function syncTargets(cssW, cssH) {
      var tier = GEO.PERF_TIERS[state.activeTierId] || GEO.PERF_TIERS.smooth_gpu;
      var dpr = Math.min(global.devicePixelRatio || 1, tier.maxDpr || 1.75);
      var pw = Math.max(2, Math.round(cssW * dpr));
      var ph = Math.max(2, Math.round(cssH * dpr));
      if (pw === curW && ph === curH && depthTex) return;
      curW = pw; curH = ph;
      canvas.width = pw; canvas.height = ph;

      if (depthTex) depthTex.destroy();
      depthTex = device.createTexture({ size: [pw, ph], format: 'depth24plus', usage: GPUTextureUsage.RENDER_ATTACHMENT });

      if (wboitEnabled) {
        if (accumTex) accumTex.destroy();
        if (revealTex) revealTex.destroy();
        accumTex = device.createTexture({ size: [pw, ph], format: 'rgba16float', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING });
        revealTex = device.createTexture({ size: [pw, ph], format: 'rgba8unorm', usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING });
        wboitCompBg = device.createBindGroup({
          layout: wboitCompBgl,
          entries: [
            { binding: 0, resource: accumTex.createView() },
            { binding: 1, resource: revealTex.createView() }
          ]
        });
      }
    }

    var lastTs = performance.now();
    var fpsAccum = 0, fpsFrames = 0, curFps = 60, lowFpsStreak = 0;

    function frameLoop(now) {
      if (destroyed) return;
      rafId = requestAnimationFrame(frameLoop);
      if (state.paused || (typeof document !== 'undefined' && document.hidden)) {
        lastTs = now;
        return;
      }

      var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) * 0.001));
      lastTs = now;

      fpsAccum += dt; fpsFrames += 1;
      if (fpsAccum >= 0.6) {
        curFps = fpsFrames / fpsAccum;
        fpsAccum = 0; fpsFrames = 0;
        // Auto-downshift Ultra 65K -> Smooth 4K if sustained FPS drops below 32 in Auto mode
        if (state.perfMode === 'auto' && state.activeTierId === 'ultra') {
          if (curFps < 32) lowFpsStreak += 1; else lowFpsStreak = 0;
          if (lowFpsStreak >= 3) {
            state.activeTierId = 'smooth_gpu';
            lowFpsStreak = 0;
            if (callbacks.onTierChange) callbacks.onTierChange({ backend: 'webgpu', tierId: 'smooth_gpu', isUltra: false, fps: curFps });
          }
        }
      }

      var cssW = Math.max(120, canvasHost.clientWidth || 320);
      var cssH = Math.max(180, canvasHost.clientHeight || 360);
      syncTargets(cssW, cssH);

      var frame = callbacks.stepFrame(dt, now * 0.001, cssW, cssH, true);
      packSceneUniforms(sceneData, frame, state);
      device.queue.writeBuffer(sceneUbo, 0, sceneData);

      var tier = GEO.PERF_TIERS[state.activeTierId] || GEO.PERF_TIERS.smooth_gpu;
      var activeParticles = tier.particleCount || GEO.SMOOTH_PHOTON_COUNT;
      var useWboitNow = wboitEnabled && Boolean(tier.enableWboit);

      // Update Compute Uniforms
      computeData[0] = frame.timeSec;
      computeData[1] = frame.physioTime;
      computeData[2] = frame.organIdx;
      computeData[3] = state.isDark ? 1.0 : 0.0;
      computeData[4] = state.photonsEnabled ? 1.0 : 0.0;
      computeData[5] = state.coldBlend;
      computeData[6] = state.reperfActive;
      computeData[7] = state.transplantBlend;
      computeData[8] = frame.explodeOffset[0];
      computeData[9] = frame.explodeOffset[1];
      computeData[10] = frame.explodeOffset[2];
      computeData[11] = activeParticles;
      computeData[12] = frame.systoleBoost;
      computeData[13] = frame.flowRate;
      computeData[14] = frame.breathPhase;
      computeData[15] = tier.curlStrength;
      device.queue.writeBuffer(computeUbo, 0, computeData);

      // Pack Object Uniforms
      var allObjs = frame.opaqueList.concat(frame.transparentList);
      var drawCount = Math.min(MAX_DRAW_OBJECTS, allObjs.length);
      for (var i = 0; i < drawCount; i++) {
        packObjectUniform(objScratch, i * objStrideFloats, allObjs[i]);
      }
      if (drawCount > 0) {
        device.queue.writeBuffer(objUbo, 0, objScratch.subarray(0, drawCount * objStrideFloats));
      }

      var encoder = device.createCommandEncoder();

      // Compute Pass: Update up to 65,536 Bio-Photons on GPU
      if (state.photonsEnabled) {
        var cPass = encoder.beginComputePass();
        cPass.setPipeline(csPipe);
        cPass.setBindGroup(0, csBg);
        cPass.dispatchWorkgroups(Math.ceil(activeParticles / 64));
        cPass.end();
      }

      var colorView = context.getCurrentTexture().createView();
      var depthView = depthTex.createView();

      // Render Pass 1: Museum Rotunda Environment + Opaque Organs
      var rPass = encoder.beginRenderPass({
        colorAttachments: [{ view: colorView, clearValue: { r: 0, g: 0, b: 0, a: 0 }, loadOp: 'clear', storeOp: 'store' }],
        depthStencilAttachment: { view: depthView, depthClearValue: 1.0, depthLoadOp: 'clear', depthStoreOp: 'store' }
      });

      if (state.showMuseumEnv) {
        rPass.setPipeline(envPipe);
        rPass.setBindGroup(0, sceneBg);
        rPass.draw(3);
      }

      rPass.setPipeline(opaquePipe);
      rPass.setBindGroup(0, sceneBg);
      var opCount = Math.min(drawCount, frame.opaqueList.length);
      for (var o = 0; o < opCount; o++) {
        var gmO = gpuMeshes[frame.opaqueList[o].key];
        if (!gmO) continue;
        rPass.setBindGroup(1, objBg, [o * objStrideBytes]);
        rPass.setVertexBuffer(0, gmO.vb);
        rPass.setIndexBuffer(gmO.ib, 'uint32');
        rPass.drawIndexed(gmO.count);
      }

      // If WBOIT is off, draw transparent objects right inside Pass 1
      if (!useWboitNow) {
        rPass.setPipeline(transFallbackPipe);
        for (var tf = opCount; tf < drawCount; tf++) {
          var gmTf = gpuMeshes[allObjs[tf].key];
          if (!gmTf) continue;
          rPass.setBindGroup(1, objBg, [tf * objStrideBytes]);
          rPass.setVertexBuffer(0, gmTf.vb);
          rPass.setIndexBuffer(gmTf.ib, 'uint32');
          rPass.drawIndexed(gmTf.count);
        }
      }
      rPass.end();

      // Render Pass 2 + 3: WBOIT Accumulation + Fullscreen Composite
      if (useWboitNow && drawCount > opCount) {
        var wPass = encoder.beginRenderPass({
          colorAttachments: [
            { view: accumTex.createView(), clearValue: { r: 0, g: 0, b: 0, a: 0 }, loadOp: 'clear', storeOp: 'store' },
            { view: revealTex.createView(), clearValue: { r: 1, g: 1, b: 1, a: 1 }, loadOp: 'clear', storeOp: 'store' }
          ],
          depthStencilAttachment: { view: depthView, depthLoadOp: 'load', depthStoreOp: 'store' }
        });
        wPass.setPipeline(wboitPipe);
        wPass.setBindGroup(0, sceneBg);
        for (var w = opCount; w < drawCount; w++) {
          var gmW = gpuMeshes[allObjs[w].key];
          if (!gmW) continue;
          wPass.setBindGroup(1, objBg, [w * objStrideBytes]);
          wPass.setVertexBuffer(0, gmW.vb);
          wPass.setIndexBuffer(gmW.ib, 'uint32');
          wPass.drawIndexed(gmW.count);
        }
        wPass.end();

        var compPass = encoder.beginRenderPass({
          colorAttachments: [{ view: colorView, loadOp: 'load', storeOp: 'store' }]
        });
        compPass.setPipeline(wboitCompPipe);
        compPass.setBindGroup(0, wboitCompBg);
        compPass.draw(3);
        compPass.end();
      }

      // Render Pass 4: Instanced Bokeh Bio-Photons (tested against Opaque Depth)
      if (state.photonsEnabled) {
        var pPass = encoder.beginRenderPass({
          colorAttachments: [{ view: colorView, loadOp: 'load', storeOp: 'store' }],
          depthStencilAttachment: { view: depthView, depthLoadOp: 'load', depthStoreOp: 'store' }
        });
        pPass.setPipeline(particlePipe);
        pPass.setBindGroup(0, sceneBg);
        pPass.setVertexBuffer(0, quadBuf);
        pPass.setVertexBuffer(1, particleBuf);
        pPass.draw(6, activeParticles);
        pPass.end();
      }

      device.queue.submit([encoder.finish()]);
      if (callbacks.onAfterFrame) callbacks.onAfterFrame(frame.viewProj, cssW, cssH, curFps);
    }

    if (callbacks.onReady) {
      callbacks.onReady({ backend: 'webgpu', tierId: state.activeTierId, isUltra: state.activeTierId === 'ultra', fps: 60 });
    }
    rafId = requestAnimationFrame(frameLoop);

    return {
      backend: 'webgpu',
      applyPerformanceTier: function (mode) {
        state.activeTierId = mode === 'ultra' ? 'ultra' : (mode === 'smooth' ? 'smooth_gpu' : (isMobile ? 'smooth_gpu' : 'ultra'));
        curW = 0; // force target resize check
        if (callbacks.onTierChange) {
          callbacks.onTierChange({ backend: 'webgpu', tierId: state.activeTierId, isUltra: state.activeTierId === 'ultra', fps: curFps });
        }
      },
      destroy: function () {
        destroyed = true;
        cancelAnimationFrame(rafId);
        try {
          if (depthTex) depthTex.destroy();
          if (accumTex) accumTex.destroy();
          if (revealTex) revealTex.destroy();
          sceneUbo.destroy(); objUbo.destroy(); computeUbo.destroy();
          lutBuf.destroy(); seedBuf.destroy(); particleBuf.destroy(); quadBuf.destroy();
          Object.keys(gpuMeshes).forEach(function (k) { gpuMeshes[k].vb.destroy(); gpuMeshes[k].ib.destroy(); });
        } catch (_) {}
      }
    };
  }

  // ==========================================================================
  // LAYER 2: WEBGL2 RENDERER (GLSL ES 3.00 FALLBACK + 640 BOKEH PHOTONS)
  // ==========================================================================
  function bootWebGL2(canvasHost, GEO, SHADERS, state, callbacks, onFailover) {
    var canvas = createCanvasInHost(canvasHost);
    var gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 unavailable');

    function compile(type, src) {
      var sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        var info = gl.getShaderInfoLog(sh);
        gl.deleteShader(sh);
        throw new Error('GLSL compile error: ' + info);
      }
      return sh;
    }

    function linkProg(vsSrc, fsSrc) {
      var p = gl.createProgram();
      var v = compile(gl.VERTEX_SHADER, vsSrc);
      var f = compile(gl.FRAGMENT_SHADER, fsSrc);
      gl.attachShader(p, v); gl.attachShader(p, f);
      gl.linkProgram(p);
      gl.deleteShader(v); gl.deleteShader(f);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        throw new Error('GLSL link error: ' + gl.getProgramInfoLog(p));
      }
      return p;
    }

    var envProg = linkProg(SHADERS.GLSL_ENV_VS, SHADERS.GLSL_ENV_FS);
    var anaProg = linkProg(SHADERS.GLSL_VS, SHADERS.GLSL_FS);
    var ptProg = linkProg(SHADERS.GLSL_P_VS, SHADERS.GLSL_P_FS);

    var envLoc = {
      camPosTime: gl.getUniformLocation(envProg, 'uCamPosTime'),
      lightDirMode: gl.getUniformLocation(envProg, 'uLightDirMode'),
      scanParams: gl.getUniformLocation(envProg, 'uScanParams'),
      camRight: gl.getUniformLocation(envProg, 'uCamRight'),
      camUp: gl.getUniformLocation(envProg, 'uCamUp'),
      camFwd: gl.getUniformLocation(envProg, 'uCamFwd'),
      thermalParams: gl.getUniformLocation(envProg, 'uThermalParams')
    };

    var anaLoc = {
      viewProj: gl.getUniformLocation(anaProg, 'uViewProj'),
      model: gl.getUniformLocation(anaProg, 'uModel'),
      camPosTime: gl.getUniformLocation(anaProg, 'uCamPosTime'),
      lightDirMode: gl.getUniformLocation(anaProg, 'uLightDirMode'),
      scanParams: gl.getUniformLocation(anaProg, 'uScanParams'),
      baseColor: gl.getUniformLocation(anaProg, 'uBaseColor'),
      rimColor: gl.getUniformLocation(anaProg, 'uRimColor'),
      params: gl.getUniformLocation(anaProg, 'uParams'),
      animMeta: gl.getUniformLocation(anaProg, 'uAnimMeta'),
      fxMeta: gl.getUniformLocation(anaProg, 'uFxMeta'),
      clipParams: gl.getUniformLocation(anaProg, 'uClipParams'),
      thermalParams: gl.getUniformLocation(anaProg, 'uThermalParams')
    };

    var ptLoc = {
      viewProj: gl.getUniformLocation(ptProg, 'uViewProj'),
      camRight: gl.getUniformLocation(ptProg, 'uCamRight'),
      camUp: gl.getUniformLocation(ptProg, 'uCamUp')
    };

    var emptyVao = gl.createVertexArray();
    var meshes = GEO.buildAllMeshes();
    var glMeshes = {};
    Object.keys(meshes).forEach(function (k) {
      var m = meshes[k];
      var vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      var vb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, m.vertices, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
      var ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.indices, gl.STATIC_DRAW);
      glMeshes[k] = { vao: vao, vb: vb, ib: ib, count: m.indexCount };
    });

    // Instanced Bio-Photons VAO (640 CPU particles)
    var ptCount = GEO.GL_PHOTON_COUNT;
    var ptCpuBuf = new Float32Array(ptCount * 8);
    var ptVao = gl.createVertexArray();
    gl.bindVertexArray(ptVao);
    var quadVb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadVb);
    gl.bufferData(gl.ARRAY_BUFFER, GEO.QUAD_CORNERS, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
    var ptInstVb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, ptInstVb);
    gl.bufferData(gl.ARRAY_BUFFER, ptCpuBuf.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16); gl.vertexAttribDivisor(2, 1);
    gl.bindVertexArray(null);

    state.activeTierId = 'smooth_gl';
    var destroyed = false, rafId = 0, lastTs = performance.now(), fpsAccum = 0, fpsFrames = 0, curFps = 60;

    function onContextLost(ev) {
      ev.preventDefault();
      if (!destroyed && typeof onFailover === 'function') onFailover();
    }
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    function drawList(list, writeDepth) {
      gl.depthMask(writeDepth);
      for (var i = 0; i < list.length; i++) {
        var it = list[i];
        var gm = glMeshes[it.key];
        if (!gm) continue;
        gl.uniformMatrix4fv(anaLoc.model, false, it.model);
        gl.uniform4fv(anaLoc.baseColor, it.baseColor);
        gl.uniform4fv(anaLoc.rimColor, it.rimColor);
        gl.uniform4fv(anaLoc.params, it.params);
        gl.uniform4fv(anaLoc.animMeta, it.animMeta);
        gl.uniform4fv(anaLoc.fxMeta, it.fxMeta);
        gl.bindVertexArray(gm.vao);
        gl.drawElements(gl.TRIANGLES, gm.count, gl.UNSIGNED_INT, 0);
      }
    }

    function frameLoop(now) {
      if (destroyed) return;
      rafId = requestAnimationFrame(frameLoop);
      if (state.paused || (typeof document !== 'undefined' && document.hidden)) {
        lastTs = now;
        return;
      }

      var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) * 0.001));
      lastTs = now;
      fpsAccum += dt; fpsFrames += 1;
      if (fpsAccum >= 0.6) { curFps = fpsFrames / fpsAccum; fpsAccum = 0; fpsFrames = 0; }

      var cssW = Math.max(120, canvasHost.clientWidth || 320);
      var cssH = Math.max(180, canvasHost.clientHeight || 360);
      var dpr = Math.min(global.devicePixelRatio || 1, 1.75);
      var pw = Math.max(2, Math.round(cssW * dpr));
      var ph = Math.max(2, Math.round(cssH * dpr));
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }

      var frame = callbacks.stepFrame(dt, now * 0.001, cssW, cssH, false);
      var isSlicing = state.sliceMode !== 'off';
      var isCoronal = state.sliceMode === 'coronal';

      gl.viewport(0, 0, pw, ph);
      gl.clearColor(0, 0, 0, 0);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      // 1. Museum Rotunda Background
      if (state.showMuseumEnv) {
        gl.disable(gl.DEPTH_TEST);
        gl.depthMask(false);
        gl.useProgram(envProg);
        gl.uniform4f(envLoc.camPosTime, frame.eye[0], frame.eye[1], frame.eye[2], frame.timeSec);
        gl.uniform4f(envLoc.lightDirMode, frame.lightDir[0], frame.lightDir[1], frame.lightDir[2], state.isDark ? 1.0 : 0.0);
        gl.uniform4f(envLoc.scanParams, state.scanY, state.scanBlend, state.domeMood === 'peach' ? 1.0 : 0.0, frame.aspect);
        gl.uniform4f(envLoc.camRight, frame.camRight[0], frame.camRight[1], frame.camRight[2], frame.tanHalfY);
        gl.uniform4f(envLoc.camUp, frame.camUp[0], frame.camUp[1], frame.camUp[2], 0.0);
        gl.uniform4f(envLoc.camFwd, frame.camFwd[0], frame.camFwd[1], frame.camFwd[2], 0.0);
        gl.uniform4f(envLoc.thermalParams, state.coldBlend, state.reperfY, state.reperfActive, frame.physioTime);
        gl.bindVertexArray(emptyVao);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      // 2. Opaque & Transparent Organs
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.useProgram(anaProg);
      gl.uniformMatrix4fv(anaLoc.viewProj, false, frame.viewProj);
      gl.uniform4f(anaLoc.camPosTime, frame.eye[0], frame.eye[1], frame.eye[2], frame.timeSec);
      gl.uniform4f(anaLoc.lightDirMode, frame.lightDir[0], frame.lightDir[1], frame.lightDir[2], state.isDark ? 1.0 : 0.0);
      gl.uniform4f(anaLoc.scanParams, state.scanY, state.scanBlend, state.domeMood === 'peach' ? 1.0 : 0.0, frame.aspect);
      gl.uniform4f(anaLoc.clipParams, isSlicing ? 1.0 : 0.0, isCoronal ? 1.0 : 0.0, isCoronal ? state.slicePosZ : state.slicePosY, state.transplantBlend);
      gl.uniform4f(anaLoc.thermalParams, state.coldBlend, state.reperfY, state.reperfActive, frame.physioTime);

      drawList(frame.opaqueList, true);
      drawList(frame.transparentList, false);

      // 3. CPU-Simulated Instanced Bio-Photons (640)
      if (state.photonsEnabled) {
        GEO.fillBioPhotonsCpu(ptCpuBuf, frame.timeSec, state.selectedOrganId, state.isDark, true, frame.explodeOffset, {
          coldBlend: state.coldBlend, reperfActive: state.reperfActive, transplantBlend: state.transplantBlend, curlStrength: 0.35
        });
        gl.useProgram(ptProg);
        gl.uniformMatrix4fv(ptLoc.viewProj, false, frame.viewProj);
        gl.uniform3fv(ptLoc.camRight, frame.camRight);
        gl.uniform3fv(ptLoc.camUp, frame.camUp);
        gl.bindBuffer(gl.ARRAY_BUFFER, ptInstVb);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, ptCpuBuf);
        gl.bindVertexArray(ptVao);
        gl.depthMask(false);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, ptCount);
      }

      gl.bindVertexArray(null);
      if (callbacks.onAfterFrame) callbacks.onAfterFrame(frame.viewProj, cssW, cssH, curFps);
    }

    if (callbacks.onReady) callbacks.onReady({ backend: 'webgl2', tierId: 'smooth_gl', isUltra: false, fps: 60 });
    rafId = requestAnimationFrame(frameLoop);

    return {
      backend: 'webgl2',
      applyPerformanceTier: function () {},
      destroy: function () {
        destroyed = true;
        cancelAnimationFrame(rafId);
        canvas.removeEventListener('webglcontextlost', onContextLost, false);
        try {
          gl.deleteProgram(envProg); gl.deleteProgram(anaProg); gl.deleteProgram(ptProg);
          gl.deleteVertexArray(emptyVao); gl.deleteVertexArray(ptVao);
          gl.deleteBuffer(quadVb); gl.deleteBuffer(ptInstVb);
          Object.keys(glMeshes).forEach(function (k) {
            gl.deleteVertexArray(glMeshes[k].vao);
            gl.deleteBuffer(glMeshes[k].vb);
            gl.deleteBuffer(glMeshes[k].ib);
          });
        } catch (_) {}
      }
    };
  }

  // ==========================================================================
  // LAYER 3: RETINA 2D SAFE FALLBACK (100% ANTI-BLACK-SCREEN GUARANTEE)
  // ==========================================================================
  function bootCanvas2DFallback(canvasHost, GEO, state, callbacks) {
    var canvas = createCanvasInHost(canvasHost);
    var ctx2d = canvas.getContext('2d');
    if (!ctx2d) return { backend: 'none', applyPerformanceTier: function () {}, destroy: function () {} };

    state.activeTierId = 'fallback_2d';
    var ptBuf = new Float32Array(GEO.CANVAS2D_PHOTON_COUNT * 8);
    var destroyed = false, rafId = 0, lastTs = performance.now(), fpsAccum = 0, fpsFrames = 0, curFps = 60;

    function drawFrame(now) {
      if (destroyed) return;
      rafId = requestAnimationFrame(drawFrame);
      if (state.paused || (typeof document !== 'undefined' && document.hidden)) { lastTs = now; return; }

      var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) * 0.001));
      lastTs = now;
      fpsAccum += dt; fpsFrames += 1;
      if (fpsAccum >= 0.6) { curFps = fpsFrames / fpsAccum; fpsAccum = 0; fpsFrames = 0; }

      var w = Math.max(120, canvasHost.clientWidth || 320);
      var h = Math.max(180, canvasHost.clientHeight || 360);
      var dpr = Math.min(global.devicePixelRatio || 1, 2.0);
      var pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }

      var frame = callbacks.stepFrame(dt, now * 0.001, w, h, false);
      var vp = frame.viewProj;
      var dark = state.isDark;
      var peach = state.domeMood === 'peach';

      ctx2d.save();
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Soft Gallery Dome Backdrop
      var bg = ctx2d.createRadialGradient(w * 0.5, h * 0.28, 12, w * 0.5, h * 0.48, Math.max(w, h) * 0.8);
      if (dark) {
        bg.addColorStop(0, peach ? '#2e2236' : '#1b2b3e');
        bg.addColorStop(1, '#0b101b');
      } else {
        bg.addColorStop(0, '#ffffff');
        bg.addColorStop(0.65, peach ? '#f9edf1' : '#eef3f8');
        bg.addColorStop(1, peach ? '#e6d6dd' : '#d6e1ec');
      }
      ctx2d.fillStyle = bg;
      ctx2d.fillRect(0, 0, w, h);

      // Holographic Human Rings
      var bp = GEO.FALLBACK_2D_BLUEPRINT;
      ctx2d.strokeStyle = dark ? 'rgba(94,234,212,0.22)' : 'rgba(15,118,110,0.20)';
      ctx2d.lineWidth = 1.1;
      for (var r = 0; r < bp.bodyRings.length; r++) {
        var ring = bp.bodyRings[r];
        ctx2d.beginPath();
        for (var s = 0; s <= 24; s++) {
          var a = (s / 24) * Math.PI * 2;
          var pr = GEO.projectToScreen([Math.cos(a) * ring.rx, ring.y, Math.sin(a) * ring.rz], vp, w, h);
          if (s === 0) ctx2d.moveTo(pr.x, pr.y); else ctx2d.lineTo(pr.x, pr.y);
        }
        ctx2d.stroke();
      }

      // Project & Depth-Sort 8 Organs
      var nodes = GEO.EIGHT_ORGANS.map(function (org) {
        var ex = state.explodeBlend || 0;
        var pos = [
          org.focusPos[0] + (org.explodeDir ? org.explodeDir[0] * ex : 0),
          org.focusPos[1] + (org.explodeDir ? org.explodeDir[1] * ex : 0),
          org.focusPos[2] + (org.explodeDir ? org.explodeDir[2] * ex : 0)
        ];
        var pr = GEO.projectToScreen(pos, vp, w, h);
        return { org: org, pr: pr, pos: pos };
      }).filter(function (n) { return n.pr.visible; });

      nodes.sort(function (a, b) { return b.pr.depth - a.pr.depth; });

      for (var n = 0; n < nodes.length; n++) {
        var nd = nodes[n];
        var isSel = state.selectedOrganId === nd.org.id;
        var alpha = (!state.selectedOrganId || isSel) ? 0.94 : (state.isSoloMode ? 0.10 : 0.32);
        var ph = GEO.computeOrganPhysioPhases(nd.org.id, frame.physioTime);
        var rad = Math.max(12, Math.min(46, (nd.org.focusRadius * 310) / Math.max(1.2, nd.pr.depth))) * (1 + ph[0] * 0.08);
        var c = nd.org.baseColor;
        var colRgb = Math.round(c[0] * 255) + ',' + Math.round(c[1] * 255) + ',' + Math.round(c[2] * 255);

        ctx2d.save();
        ctx2d.globalAlpha = alpha;
        var g = ctx2d.createRadialGradient(nd.pr.x - rad * 0.25, nd.pr.y - rad * 0.25, 2, nd.pr.x, nd.pr.y, rad);
        g.addColorStop(0, 'rgba(255,255,255,0.92)');
        g.addColorStop(0.45, 'rgba(' + colRgb + ',0.95)');
        g.addColorStop(1, 'rgba(' + colRgb + ',0.0)');
        ctx2d.fillStyle = g;
        ctx2d.beginPath();
        ctx2d.arc(nd.pr.x, nd.pr.y, rad, 0, Math.PI * 2);
        ctx2d.fill();
        ctx2d.restore();
      }

      // 2D Bio-Photons
      if (state.photonsEnabled) {
        GEO.fillBioPhotonsCpu(ptBuf, frame.timeSec, state.selectedOrganId, dark, true, frame.explodeOffset, {
          coldBlend: state.coldBlend, reperfActive: state.reperfActive, transplantBlend: state.transplantBlend, curlStrength: 0.4
        });
        for (var p = 0; p < GEO.CANVAS2D_PHOTON_COUNT; p++) {
          var o = p * 8;
          if (ptBuf[o + 7] <= 0.02) continue;
          var pp = GEO.projectToScreen([ptBuf[o], ptBuf[o + 1], ptBuf[o + 2]], vp, w, h);
          if (!pp.visible) continue;
          ctx2d.fillStyle = 'rgba(' + Math.round(ptBuf[o + 4] * 255) + ',' + Math.round(ptBuf[o + 5] * 255) + ',' + Math.round(ptBuf[o + 6] * 255) + ',' + (ptBuf[o + 7] * 0.72).toFixed(2) + ')';
          ctx2d.beginPath();
          ctx2d.arc(pp.x, pp.y, Math.max(1.5, ptBuf[o + 3] * 110), 0, Math.PI * 2);
          ctx2d.fill();
        }
      }

      // MRI Slicer / Scan Line (Properly closed block — SyntaxError fixed)
      var isSlicing = state.sliceMode !== 'off';
      var isCoronal = state.sliceMode === 'coronal';
      if (isSlicing || state.scanBlend > 0.02) {
        var scanPt = GEO.projectToScreen([0, isSlicing ? state.slicePosY : state.scanY, isCoronal ? state.slicePosZ : 0], vp, w, h);
        if (scanPt.visible) {
          ctx2d.strokeStyle = dark ? 'rgba(94, 234, 212, 0.65)' : 'rgba(15, 118, 110, 0.58)';
          ctx2d.lineWidth = 1.5;
          ctx2d.beginPath();
          ctx2d.ellipse(scanPt.x, scanPt.y, Math.min(w * 0.24, 130), 16, 0, 0, Math.PI * 2);
          ctx2d.stroke();
        }
      }

      ctx2d.restore();
      if (callbacks.onAfterFrame) callbacks.onAfterFrame(vp, w, h, curFps);
    }

    if (callbacks.onReady) callbacks.onReady({ backend: 'canvas2d', tierId: 'fallback_2d', isUltra: false, fps: 60 });
    rafId = requestAnimationFrame(drawFrame);

    return {
      backend: 'canvas2d',
      applyPerformanceTier: function () {},
      destroy: function () {
        destroyed = true;
        cancelAnimationFrame(rafId);
      }
    };
  }

  // ==========================================================================
  // 3-LAYER AUTOMATIC ORCHESTRATOR (WebGPU -> WebGL2 -> Retina 2D Safe)
  // ==========================================================================
  async function bootBestRenderer(canvasHost, GEO, SHADERS, state, callbacks) {
    var activeHandle = null;

    function start2D() {
      if (activeHandle) { try { activeHandle.destroy(); } catch (_) {} }
      activeHandle = bootCanvas2DFallback(canvasHost, GEO, state, callbacks);
      return activeHandle;
    }

    function startWebGL2() {
      if (activeHandle) { try { activeHandle.destroy(); } catch (_) {} }
      try {
        activeHandle = bootWebGL2(canvasHost, GEO, SHADERS, state, callbacks, start2D);
        return activeHandle;
      } catch (_) {
        return start2D();
      }
    }

    try {
      activeHandle = await bootWebGPU(canvasHost, GEO, SHADERS, state, callbacks, startWebGL2);
      return activeHandle;
    } catch (_) {
      return startWebGL2();
    }
  }

  global.__RJA3D_RENDERERS = {
    version: COPYRIGHT_META.version,
    COPYRIGHT_META: COPYRIGHT_META,
    bootBestRenderer: bootBestRenderer,
    bootWebGPU: bootWebGPU,
    bootWebGL2: bootWebGL2,
    bootCanvas2DFallback: bootCanvas2DFallback
  };
})(typeof window !== 'undefined' ? window : globalThis);
