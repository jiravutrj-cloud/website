// ... existing code ...
async function precompileAllWebGPUPipelines(targetEngine) {
  if (!targetEngine || !targetEngine.renderer) return;
  const { renderer, scene, camera } = targetEngine;
  const savedVisibility = [];
  try {
    // Temporarily unhide every scene object (Aurora, Diamond, Impact Rings, Quotes, Portals)
    // and run 1 warm-up PostProcessing frame so WebGPU compiles all WGSL pipelines upfront!
    scene.traverse((obj) => {
      savedVisibility.push([obj, obj.visible]);
      obj.visible = true;
    });
    if (typeof renderer.compileAsync === 'function') {
      await renderer.compileAsync(scene, camera);
    }
    targetEngine.renderFrame({ darkFactor: 0.0, auroraEnv: 0.0, warmGrade: 1.0 });
  } catch (err) {
    console.warn('[organ cloud 2.0] WebGPU precompile notice:', err);
  } finally {
    for (let i = 0; i < savedVisibility.length; i++) {
      savedVisibility[i][0].visible = savedVisibility[i][1];
    }
  }
}

async function bootPortalEngine() {
  const hostEl = document.getElementById('stageHost');

  if (window.__COERJ_KIOSK_MODE) {
    document.body.classList.add('kiosk-mode');
  }

  try {
    // 1. Initialize WebGPU Ultra Renderer, 2048px Shadows & TSL Post-Processing
    engine = await createWebGPUUltraEngine({ hostEl, state });

    // 2. Initialize 3D Camera Director & Modular Worlds
    camDirector = createCameraDirector({
      camera: engine.camera,
      dummyLookObj: engine.dummyLookObj,
      getViewportAspect: engine.getViewportAspect,
      getResponsiveFov: engine.getResponsiveFov,
      state
    });

    drone = createAeroDrone({ scene: engine.scene });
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

    // Pre-compile all WebGPU WGSL shaders & PostProcessing render pipelines before user taps GO
    await precompileAllWebGPUPipelines(engine);
// ... existing code ...
