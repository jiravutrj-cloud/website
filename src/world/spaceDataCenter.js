// ... existing code ...
  const emberSeeds = [];
  for (let i = 0; i < emberCount; i++) {
    const ang = hash2D(i, 3.3) * Math.PI * 2.0;
    const rad = 0.75 + hash2D(i, 7.1) * 2.35;
    emberSeeds.push({
      x: Math.cos(ang) * rad,
      y: Math.sin(ang) * rad * 0.72 - 0.15,
      phase: hash2D(i, 9.7),
      speed: 1.35 + hash2D(i, 5.5) * 1.15,
      size: 0.35 + hash2D(i, 2.3) * 0.75
    });
  }
  const emberDummy = new THREE.Object3D();

  // --------------------------------------------------------------------------
  // 4E-2. Cold High-Altitude Aerobraking Wind & Blowing Snow-Mist Shear Field
  //       Rushes past Valkyrie during the shallow Low-G Flare & Everest entry!
  // --------------------------------------------------------------------------
  const alpineMistCount = state.ultra ? 32 : 18;
  const alpineMistPuffs = [];
  for (let am = 0; am < alpineMistCount; am++) {
    const amMat = new THREE.SpriteMaterial({
      map: am % 2 === 0 ? cloudTexA : cloudTexB,
      color: 0xeaf4ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.NormalBlending,
      fog: false,
      depthWrite: false
    });
    const sp = new THREE.Sprite(amMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    reentryRig.add(sp);
    alpineMistPuffs.push({
      sprite: sp,
      mat: amMat,
      phase: am / alpineMistCount,
      seedX: (hash2D(am, 4.1) - 0.5) * 2.0,
      seedY: (hash2D(am, 8.7) - 0.5) * 2.0,
      speed: 1.25 + hash2D(am, 1.9) * 0.75,
      baseScale: 2.2 + hash2D(am, 6.3) * 2.8
    });
  }

  // --------------------------------------------------------------------------
  // 4F. Upper-Stratosphere Cloud Breach Deck (Seamless Space -> Everest Gate)
// ... existing code ...
  function updateLaunch({
    dt,
    t,
    cameraPos,
    dronePos,
    droneQuat,
    velDir = null,
    clampRetract = 0.0,
    plungeProgress = 0.0,
    reentryHeat = 0.0,
    meteorTail = 0.0,
    sonicShock = 0.0,
    reentryBackdrop = 0.0,
    snowWindIntensity = 0.0,
    cloudBreach = 0.0,
    spaceFade = 1.0
  }) {
    const sf = Math.max(0.0, Math.min(1.0, spaceFade));
    const heat = Math.max(0.0, Math.min(1.0, reentryHeat));
    const mTail = Math.max(0.0, Math.min(1.0, meteorTail));
    const sShock = Math.max(0.0, Math.min(1.0, sonicShock));
    const rb = Math.max(0.0, Math.min(1.0, reentryBackdrop));
    const sw = Math.max(0.0, Math.min(1.0, snowWindIntensity));
    const breach = Math.max(0.0, Math.min(1.0, cloudBreach));
    const plunge = Math.max(0.0, Math.min(1.0, plungeProgress));
// ... existing code ...
    // 4. Velocity-Aligned Photorealistic NASA Plasma Sheath, Volumetric Fire Wake,
    //    Prandtl-Glauert Vapor Cone & Blowing Alpine Snow-Mist Aerobraking Shear
    const fxActive = heat > 0.01 || mTail > 0.01 || sShock > 0.01 || sw > 0.01;
    uPlasmaTime.value = t;
    uPlasmaHeat.value = heat;
    uSonicShock.value = sShock;

    if (fxActive && dronePos) {
// ... existing code ...
      // 4C. Photorealistic Prandtl-Glauert Supersonic Vapor Shock Cone (Aerobraking Flare)
      if (sShock > 0.01) {
        sonicGroup.scale.setScalar(1.0);
        const coneBreath = 0.96 + 0.04 * Math.sin(t * 9.0);
        machConeMesh.scale.set(0.92 + sShock * 0.18, 0.92 + sShock * 0.18, 1.0);
        if (!vaporConeRig.isTsl) vaporConeRig.mat.opacity = 0.34 * sShock * coneBreath;

        vaporDiscMesh.scale.setScalar((0.76 + sShock * 0.36) * coneBreath);
        vaporDiscMesh.rotation.z = t * 0.22;
        vaporDiscMat.opacity = 0.38 * sShock;
      } else {
        sonicGroup.scale.setScalar(0.0001);
        if (!vaporConeRig.isTsl) vaporConeRig.mat.opacity = 0.0;
        vaporDiscMat.opacity = 0.0;
      }

      // 4D. High-Altitude Blowing Snow-Mist & Wind Shear Rushing Past Braking Airframe
      if (sw > 0.01) {
        for (let am = 0; am < alpineMistCount; am++) {
          const mp = alpineMistPuffs[am];
          const life = (mp.phase + t * mp.speed) % 1.0;
          // Mist streams from ahead of nose (+7u) -> wraps past wings -> expands aft (-16u)
          const zStream = 7.0 - life * 23.0;
          const lateral = (1.6 + life * 4.2) * mp.seedX;
          const vert = (0.7 + life * 2.4) * mp.seedY + 0.4 * life;
          mp.sprite.position.set(lateral, vert, zStream);

          const sc = mp.baseScale * (0.55 + life * 1.45);
          mp.sprite.scale.set(sc * 1.45, sc * 0.78, 1.0);

          const fade = Math.sin(life * Math.PI) * (1.0 - life * 0.3);
          mp.mat.opacity = fade * 0.26 * sw;
        }
      } else {
        for (let am = 0; am < alpineMistCount; am++) {
          alpineMistPuffs[am].sprite.scale.setScalar(0.0001);
          alpineMistPuffs[am].mat.opacity = 0.0;
        }
      }
    } else {
      reentryRig.scale.setScalar(0.0001);
      sonicGroup.scale.setScalar(0.0001);
      noseHeatMat.opacity = 0.0;
      emberMat.opacity = 0.0;
      vaporDiscMat.opacity = 0.0;
      for (let w = 0; w < wakePuffCount; w++) {
        wakePuffs[w].sprite.scale.setScalar(0.0001);
        wakePuffs[w].mat.opacity = 0.0;
      }
      for (let am = 0; am < alpineMistCount; am++) {
        alpineMistPuffs[am].sprite.scale.setScalar(0.0001);
        alpineMistPuffs[am].mat.opacity = 0.0;
      }
    }

    // 5. Stratosphere Cloud Breach Deck (drone punches through into Everest sunset)
// ... existing code ...
