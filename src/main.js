/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/main.js (Module 10 of 10 — Master Orchestrator & 60 FPS Loop)
 * Purpose : Wires config, WebGPU Ultra renderer (Unified Single-Sun IMAX Rig),
 *           Camera Director (Orbital Release -> NASA Low-G Aerobraking Flare ->
 *           Everest 4-Shot Auto-Director -> Close-Up Diamond Heart Collision),
 *           Space Data Center, Stealth Valkyrie X1, Google Earth Real-DEM
 *           Everest World, Aurora/Diamond/Portals, 24kHz Keynote Audio, UI HUD,
 *           and 3-viewpoint WebGPU pre-compilation into one zero-hitch loop.
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  ENGINE_CONFIG,
  PORTALS,
  UI_COPY,
  QUALITY_PROFILES,
  createInitialState,
  resolvePortalUrl,
  getLensReadout,
  getAltitudeReadout
} from './config.js';
import {
  createWebGPUUltraEngine,
  showEngineErrorBoundary
} from './engine/renderer.js';
import {
  createCameraDirector,
  ORBITAL_TAKEOFF_DURATION
} from './engine/cameraDirector.js';
import { createSpaceDataCenter } from './world/spaceDataCenter.js';
import { createAeroDrone } from './world/droneAero.js';
import { createEverestWorld } from './world/everestWorld.js';
import { createDiamondAndPortalWorld } from './world/diamondPortal.js';
import { createKeynoteAudioEngine } from './audio/keynoteAudio.js';

// ============================================================================
// 8. TRIPLE-VIEWPOINT WEBGPU PIPELINE PRE-COMPILER (WITH MOBILE TIMEOUT GUARD)
// ============================================================================
async function precompileAllWebGPUPipelines(targetEngine) {
  if (!targetEngine || !targetEngine.renderer) return;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  // On mobile GPUs, skip heavy 3-viewpoint synchronous pre-compile so the
  // opening Launch Bay renders immediately without risking driver stalls!
  if (isMobile) return;

  const { renderer, scene, camera } = targetEngine;
  const savedVisibility = [];
  const savedPos = camera.position.clone();
  const savedQuat = camera.quaternion.clone();

  try {
    scene.traverse((obj) => {
      savedVisibility.push([obj, obj.visible]);
      obj.visible = true;
    });

    if (typeof renderer.compileAsync === 'function') {
      await Promise.race([
        renderer.compileAsync(scene, camera),
        new Promise((resolve) => setTimeout(resolve, 2400))
      ]);
    }

    // Warm-up Pass 1: Orbital Space Data Center + Earth Limb + Stealth Valkyrie X1
    camera.position.set(0.0, 125.1, 256.5);
    camera.lookAt(0.0, 124.8, 240.0);
    camera.updateMatrixWorld();
    targetEngine.renderFrame({ darkFactor: 0.24, auroraEnv: 0.0, warmGrade: 0.08 });

    // Warm-up Pass 2: Google Earth Real-DEM Everest + Aerial Fog + God-Rays
    camera.position.set(1.2, 18.2, 92.0);
    camera.lookAt(0.0, 15.6, 54.0);
    camera.updateMatrixWorld();
    targetEngine.renderFrame({ darkFactor: 0.0, auroraEnv: 0.0, warmGrade: 1.0 });

    // Warm-up Pass 3: Aurora Corridor + Diamond Heart Collision + 05 Portals
    camera.position.set(0.0, 15.2, -130.0);
    camera.lookAt(0.0, 14.2, -148.0);
    camera.updateMatrixWorld();
    targetEngine.renderFrame({ darkFactor: 0.85, auroraEnv: 0.75, warmGrade: 0.0 });
  } catch (err) {
    console.warn('[organ cloud 2.0] WebGPU precompile notice:', err);
  } finally {
    camera.position.copy(savedPos);
    camera.quaternion.copy(savedQuat);
    camera.updateMatrixWorld();
    for (let i = 0; i < savedVisibility.length; i++) {
      savedVisibility[i][0].visible = savedVisibility[i][1];
    }
  }
}

// ============================================================================
// 9. ASYNC WEBGPU ULTRA BOOTSTRAP
// ============================================================================
async function bootPortalEngine() {
  const hostEl = document.getElementById('stageHost');

  if (window.__COERJ_KIOSK_MODE) {
    document.body.classList.add('kiosk-mode');
  }

  // Bind all UI controls and language text FIRST (never blocked by GPU/Audio init!)
  applyLanguageTexts();
  bindEvents();

  try {
    engine = await createWebGPUUltraEngine({ hostEl, state });

    camDirector = createCameraDirector({
      camera: engine.camera,
      dummyLookObj: engine.dummyLookObj,
      getViewportAspect: engine.getViewportAspect,
      getResponsiveFov: engine.getResponsiveFov,
      state
    });

    drone = createAeroDrone({ scene: engine.scene });
    spaceWorld = createSpaceDataCenter({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });
    everest = createEverestWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });
    diamondPortal = createDiamondAndPortalWorld({
      scene: engine.scene,
      glowTex: drone.glowTex,
      state
    });

    const aspect = engine.getViewportAspect();
    everest.syncResponsiveScale(aspect);
    diamondPortal.syncResponsiveScale(aspect);

    // Pre-compile all WebGPU WGSL pipelines across Orbital, Everest & Diamond acts
    await precompileAllWebGPUPipelines(engine);

    audio = createKeynoteAudioEngine({
      state,
      onStateChange: () => {
        syncAudioBtn();
        syncTapVoiceHint();
      }
    });

    clock = new THREE.Clock();

    const btnQuality = document.getElementById('btnQuality');
    if (btnQuality) {
      btnQuality.textContent = QUALITY_PROFILES.ultra.label;
    }
    audio.prewarmWelcomeVoice();

    if (window.__COERJ_PORTAL_SKIP_GATE) {
      enterHimalayanCinemaSeamless();
      camDirector.snapToPortals();
      syncAutoFlyBtn();
      updateStoryUI(1.0, drone.getTelemetryState());
    }

    animateLoop();
  } catch (err) {
    console.error('[organ cloud 2.0] WebGPU Ultra boot failed:', err);
    const isEn = state.lang === 'en';
    showEngineErrorBoundary(
      isEn ? 'Unable to start 3D WebGPU Engine' : 'ไม่สามารถเริ่มเอนจิน 3 มิติ WebGPU ได้',
      isEn
        ? 'Your browser or graphics driver blocked WebGPU/WebGL2 initialization. You can still access all Organ Cloud 2.0 platforms directly below.'
        : 'เบราว์เซอร์หรือการ์ดจอของอุปกรณ์นี้ยังไม่เปิดใช้งาน WebGPU/WebGL2 พี่ยังสามารถกดเข้าสู่หน้า Website หลักของ organ cloud 2.0 ได้ทันทีจากปุ่มด้านล่างค่ะ',
      state.lang
    );
  }
}

bootPortalEngine();
