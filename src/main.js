```javascript
// ... existing code ...
function syncTapVoiceHint() {
  const chip = document.getElementById('flightVoiceChip');
  if (!chip) return;
  const show =
    state.phase === 'cinema' &&
    !state.audioOn &&
    !state.voicePlaying &&
    !state.bgmActive &&
    state.progress < 0.88;
  chip.classList.toggle('is-visible', show);
}

function updateOrbitalTelemetryHUD(stage, plasmaTempC = 0, aoaDegrees = 0, aeroLoadG = 1.0, airbrakeDeploy = 0.0) {
// ... existing code ...
        // Unified Single-Sun IMAX Orbital Lighting:
        // Crisp unfiltered vacuum sunlight from UNIFIED_SUN_DIR + Rayleigh Earthshine from below
        engine.updateActLighting({
          dronePos: drone.droneRig.position,
          sunsetStr: 0.0,
          auroraEnv: 0.0,
          spaceMode: 1.0,
          reentryHeat: 0.0,
          darkFactor: 0.0
        });

        updateOrbitalTelemetryHUD('idle');
        if (mistVeil) mistVeil.style.opacity = '0';
        engine.renderFrame({ darkFactor: 0.24, auroraEnv: 0.0, warmGrade: 0.08 });
        return;
      }

      // Phase A2: Rock-Steady Orbital Release -> Rear -Z Plasma Burn -> Re-Entry -> Aerobraking Flare
// ... existing code ...
      // Smoothly unveil Google Earth Real-DEM Everest beneath Stratosphere Cloud Breach
      everest.updateOrbitalReveal({
        t,
        cameraPos: engine.camera.position,
        reveal01: takeoffData.everestReveal
      });

      // Unified Single-Sun Lighting across Orbit -> 1,800°C NASA Re-Entry -> Everest Alpenglow:
      // Key sun direction NEVER flips; bounce transitions physically from Earthshine -> Plasma -> Snow!
      engine.updateActLighting({
        dronePos: drone.droneRig.position,
        sunsetStr: takeoffData.everestReveal,
        auroraEnv: 0.0,
        spaceMode: takeoffData.spaceFade,
        reentryHeat: takeoffData.reentryHeat,
        darkFactor: 0.0
      });

      updateOrbitalTelemetryHUD(
        takeoffData.takeoffStage,
        takeoffData.plasmaTempC,
        takeoffData.aoaDegrees,
        takeoffData.aeroLoadG,
        takeoffData.airbrakeDeploy
      );
      if (mistVeil) mistVeil.style.opacity = takeoffData.mistOpacity.toFixed(3);

      engine.renderFrame({
        darkFactor: takeoffData.spaceFade * 0.24,
        auroraEnv: 0.0,
        warmGrade: Math.min(1.0, takeoffData.everestReveal * 0.94 + takeoffData.reentryHeat * 0.45)
      });

      if (u >= 1.0) {
// ... existing code ...
    const droneTel = drone.getTelemetryState();
    engine.updateActLighting({
      dronePos: camFrame.showFlyingDrone ? droneTel.position : null,
      sunsetStr,
      auroraEnv,
      spaceMode: 0.0,
      reentryHeat: 0.0,
      darkFactor
    });

    audio?.updateDroneFlightAudio(p, state.scrollVel, camFrame.droneVisibleFactor > 0.05);
// ... existing code ...
```
