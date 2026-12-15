/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * organ cloud 2.0 — Vita-Lumina 3D Anatomy 7.0 (Module 5/5: Core Controller Engine)
 * File: anatomy-3d-engine.js (v7.0.0 • Complete Self-Contained Module • Zero Placeholders)
 * Public Export: window.RJCLOUD_ANATOMY_3D
 *
 * Modular Load Order (async = false):
 *   1. ./anatomy-3d-geometry.js   -> window.__RJA3D_GEO
 *   2. ./anatomy-3d-shaders.js    -> window.__RJA3D_SHADERS
 *   3. ./anatomy-3d-ui.js         -> window.__RJA3D_UI
 *   4. ./anatomy-3d-renderers.js  -> window.__RJA3D_RENDERERS
 *   5. ./anatomy-3d-engine.js     -> window.RJCLOUD_ANATOMY_3D
 * ============================================================================
 */
(function (global) {
  'use strict';

  var ipBannerLogged = false;

  var COPYRIGHT_META = Object.freeze({
    ownerTH: 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    ownerEN: 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Thailand',
    shortTH: '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ รพ.ราชวิถี • Vita-Lumina 7.0',
    shortEN: '© 2026–2027 Rajavithi Hospital COE in Organ Transplantation • Vita-Lumina 7.0',
    module: 'anatomy-3d-engine.js',
    version: '7.0.0-vita-lumina-apple-intelligence'
  });

  function logIpNoticeOnce() {
    if (ipBannerLogged) return;
    ipBannerLogged = true;
    try {
      if (typeof console !== 'undefined' && console.log) {
        console.log(
          '%c © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ รพ.ราชวิถี %c Vita-Lumina 3D Anatomy 7.0 — Apple Intelligence Edition ',
          'background:#0f766e;color:#fff;font-weight:700;padding:3px 7px;border-radius:4px 0 0 4px;',
          'background:#0f172a;color:#5eead4;padding:3px 7px;border-radius:0 4px 4px 0;'
        );
      }
    } catch (_) {}
  }

  function getGeo() { return global.__RJA3D_GEO || null; }
  function getShaders() { return global.__RJA3D_SHADERS || null; }
  function getUi() { return global.__RJA3D_UI || null; }
  function getRenderers() { return global.__RJA3D_RENDERERS || null; }

  function mount(options) {
    options = options || {};
    var hostEl = options.hostEl;
    var GEO = getGeo();
    var SHADERS = getShaders();
    var UI = getUi();
    var RENDERERS = getRenderers();

    if (!hostEl || !GEO || !SHADERS || !UI || !RENDERERS) {
      if (typeof console !== 'undefined' && console.error) {
        console.error('[Vita-Lumina 7.0] Missing required modules (geometry/shaders/ui/renderers).');
      }
      return null;
    }

    logIpNoticeOnce();
    if (typeof GEO.verifyAuthorizedHost === 'function') GEO.verifyAuthorizedHost();

    var ORGANS = GEO.EIGHT_ORGANS || [];
    var CALLOUTS = GEO.CALLOUT_ANCHORS || [];
    var STORY_STAGES = UI.STORY_STAGES || [];

    // ------------------------------------------------------------------------
    // 1. REACTIVE ENGINE STATE (CAMERA SPRING + CLINICAL MODES + STORY 4)
    // ------------------------------------------------------------------------
    var state = {
      isDark: Boolean(options.isDark),
      lang: options.initialLang === 'en' ? 'en' : 'th',
      domeMood: options.domeMood === 'peach' ? 'peach' : 'gallery',
      showMuseumEnv: options.showMuseumEnv !== false,
      scanEnabled: options.scanEnabled !== false,
      photonsEnabled: options.photonsEnabled !== false,
      calloutsEnabled: options.showCallouts !== false,
      perfMode: (options.performanceMode === 'ultra' || options.performanceMode === 'smooth') ? options.performanceMode : 'auto',
      activeTierId: 'smooth_gpu',

      selectedOrganId: null,
      isSoloMode: false,
      selectedCallout: null,

      // Critically-Damped Apple Spring Camera State
      yaw: 0.0,
      pitch: 0.05,
      camDist: 4.35,
      lookAt: [0.0, 0.08, 0.0],
      targetYaw: 0.0,
      targetPitch: 0.05,
      targetCamDist: 4.35,
      targetLookAt: [0.0, 0.08, 0.0],
      camVel: { yaw: 0.0, pitch: 0.0, dist: 0.0, lookAt: [0.0, 0.0, 0.0] },
      aspect: 1.0,
      lastEye: [0.0, 0.25, 4.35],
      lastCamRight: [1, 0, 0],
      lastCamUp: [0, 1, 0],
      lastCamFwd: [0, 0, -1],

      // Clinical Modes (Explode 8, MRI Slicer, Cold 4°C -> Reperfuse 37°C, Transplant)
      targetExplode: 0.0,
      explodeBlend: 0.0,
      explodeVel: 0.0,
      sliceMode: 'off', // 'off' | 'axial' | 'coronal'
      slicePosY: 0.20,
      slicePosZ: 0.05,
      thermalMode: 'living', // 'living' | 'cold'
      coldBlend: 0.0,
      reperfProgress: 1.0,
      reperfY: 1.85,
      reperfActive: 0.0,
      transplantView: false,
      transplantBlend: 0.0,
      scanY: 0.0,
      scanBlend: 0.0,
      physioTime: 0.0,
      organAlpha: {},

      // 4-Stage Organ Journey Story & Apple Intelligence Aura
      storyOpen: false,
      storyStage: 0,
      storyAutoPlay: false,
      storyTimer: 0.0,
      aiAuraActive: false,
      aiAuraUntil: 0,

      // Eco Battery Pause Control
      paused: false,
      userPaused: false,
      offscreenPaused: false
    };

    ORGANS.forEach(function (o) { state.organAlpha[o.id] = 0.94; });

    var rendererHandle = null;
    var destroyed = false;

    function syncPauseFlag() {
      state.paused = Boolean(state.userPaused || state.offscreenPaused);
    }

    function updateCameraGoal(alignYaw) {
      var found = GEO.resolveOrgan(state.selectedOrganId);
      if (found) {
        var exp = state.targetExplode > 0.1 ? 1.0 : 0.0;
        state.targetLookAt = [
          found.focusPos[0] + (found.explodeDir ? found.explodeDir[0] * exp : 0),
          found.focusPos[1] + (found.explodeDir ? found.explodeDir[1] * exp : 0),
          found.focusPos[2] + (found.explodeDir ? found.explodeDir[2] * exp : 0)
        ];
        state.targetCamDist = state.isSoloMode ? Math.max(1.75, found.camDist * 0.88) : found.camDist;
        if (alignYaw) {
          state.targetYaw = found.idealYaw || 0.0;
          state.targetPitch = found.id === 'corneas' ? 0.02 : 0.05;
        }
      } else {
        state.targetLookAt = [0.0, 0.08, 0.0];
        state.targetCamDist = state.targetExplode > 0.1 ? 4.85 : 4.35;
        if (alignYaw) {
          state.targetYaw = 0.0;
          state.targetPitch = 0.05;
        }
      }
    }

    // ------------------------------------------------------------------------
    // 2. LIQUID GLASS HUD INITIALIZATION (DELEGATED TO anatomy-3d-ui.js)
    // ------------------------------------------------------------------------
    var hud = UI.createHud(hostEl, options, GEO, state, {
      onSetLang: function (lang) {
        controller.setLanguage(lang);
        if (typeof options.onLanguageChange === 'function') options.onLanguageChange(state.lang);
      },
      onCyclePerf: function () {
        var next = state.perfMode === 'auto' ? 'ultra' : (state.perfMode === 'ultra' ? 'smooth' : 'auto');
        controller.setPerformanceMode(next);
      },
      onReset: function () { controller.resetCamera(); },
      onToggleStory: function () { controller.toggleStoryPanel(); },
      onSelectStoryStage: function (idx) {
        state.storyAutoPlay = false;
        controller.setStoryStage(idx, false);
      },
      onToggleStoryAuto: function () { controller.toggleStoryAutoPlay(); },
      onToggleExplode: function () { controller.toggleExplode(); },
      onCycleSlice: function () {
        var next = state.sliceMode === 'off' ? 'axial' : (state.sliceMode === 'axial' ? 'coronal' : 'off');
        controller.setSliceMode(next);
      },
      onToggleSliceAxis: function () {
        controller.setSliceMode(state.sliceMode === 'coronal' ? 'axial' : 'coronal');
      },
      onSliceSlider: function (normVal) {
        if (state.sliceMode === 'coronal') state.slicePosZ = GEO.clamp(normVal * 0.45, -0.45, 0.45);
        else state.slicePosY = GEO.clamp(normVal * 1.45, -1.25, 1.55);
        hud.syncControlsUi();
      },
      onToggleThermal: function () {
        if (state.thermalMode === 'cold') controller.triggerReperfusion();
        else controller.setThermalMode('cold');
      },
      onToggleTransplant: function () { controller.setTransplantView(!state.transplantView); },
      onToggleCallouts: function () { controller.setCallouts(!state.calloutsEnabled); },
      onOrganToggle: function (organId) {
        var nextId = state.selectedOrganId === organId ? null : organId;
        controller.selectOrgan(nextId, true);
        if (typeof options.onSelectOrgan === 'function') options.onSelectOrgan(state.selectedOrganId);
      },
      onCalloutClick: function (calloutId) {
        var found = null;
        for (var i = 0; i < CALLOUTS.length; i++) {
          if (CALLOUTS[i].id === calloutId) { found = CALLOUTS[i]; break; }
        }
        if (!found) return;
        state.selectedCallout = found;
        controller.setAiAura(true, 2600);
        if (found.organId && state.selectedOrganId !== found.organId) {
          controller.selectOrgan(found.organId, true);
          if (typeof options.onSelectOrgan === 'function') options.onSelectOrgan(found.organId);
        }
        hud.syncControlsUi();
      },
      onCalloutAskAi: function () {
        if (!state.selectedCallout) return;
        controller.setAiAura(true, 3400);
        var anc = state.selectedCallout;
        var payload = {
          calloutId: anc.id,
          organId: anc.organId,
          labelTH: anc.labelTH,
          labelEN: anc.labelEN,
          subTH: anc.subTH,
          subEN: anc.subEN,
          lang: state.lang
        };
        if (typeof options.onCalloutAsk === 'function') options.onCalloutAsk(payload);
        try { global.dispatchEvent(new CustomEvent('rjcloud:anatomy-callout-ask', { detail: payload })); } catch (_) {}
        state.selectedCallout = null;
        hud.syncControlsUi();
      },
      onCalloutClose: function () {
        state.selectedCallout = null;
        hud.syncControlsUi();
      }
    });

    // ------------------------------------------------------------------------
    // 3. SIMULATION TICK (APPLE SPRING CAMERA + HEMODYNAMICS + DRAW LISTS)
    // ------------------------------------------------------------------------
    function stepFrame(dt, timeSec, cssW, cssH, isWebGPU) {
      // Critically-damped Apple spring physics for camera orbit, pitch, zoom & target
      var camK = 48.0, camD = 13.8;
      state.camVel.yaw += ((state.targetYaw - state.yaw) * camK - state.camVel.yaw * camD) * dt;
      state.yaw += state.camVel.yaw * dt;

      state.camVel.pitch += ((state.targetPitch - state.pitch) * camK - state.camVel.pitch * camD) * dt;
      state.pitch += state.camVel.pitch * dt;

      state.camVel.dist += ((state.targetCamDist - state.camDist) * camK - state.camVel.dist * camD) * dt;
      state.camDist += state.camVel.dist * dt;

      for (var k = 0; k < 3; k++) {
        state.camVel.lookAt[k] += ((state.targetLookAt[k] - state.lookAt[k]) * camK - state.camVel.lookAt[k] * camD) * dt;
        state.lookAt[k] += state.camVel.lookAt[k] * dt;
      }

      // Exploded View Spring
      state.explodeVel += ((state.targetExplode - state.explodeBlend) * 56.0 - state.explodeVel * 13.5) * dt;
      state.explodeBlend = GEO.clamp(state.explodeBlend + state.explodeVel * dt, 0.0, 1.15);

      // Cold Chain (4°C) -> Reperfusion (37°C) Thermal Wave
      var wantCold = state.thermalMode === 'cold' ? 1.0 : 0.0;
      if (state.reperfProgress < 1.0) {
        state.reperfProgress = Math.min(1.0, state.reperfProgress + dt * 0.42);
        state.reperfY = GEO.lerp(-1.35, 1.85, state.reperfProgress);
        state.reperfActive = Math.sin(state.reperfProgress * Math.PI);
        state.coldBlend = Math.max(0.0, 1.0 - state.reperfProgress * 1.12);
      } else {
        state.reperfActive = GEO.lerp(state.reperfActive, 0.0, Math.min(1, dt * 5.0));
        state.coldBlend = GEO.lerp(state.coldBlend, wantCold, Math.min(1, dt * 3.8));
      }

      var flowRate = GEO.lerp(1.0, 0.16, state.coldBlend);
      state.physioTime += dt * flowRate;

      state.transplantBlend = GEO.lerp(state.transplantBlend, state.transplantView ? 1.0 : 0.0, Math.min(1, dt * 4.5));
      state.scanBlend = GEO.lerp(state.scanBlend, (state.scanEnabled && state.sliceMode === 'off') ? 1.0 : 0.0, Math.min(1, dt * 4.0));
      state.scanY = Math.sin(timeSec * 0.72) * 1.38;

      // Auto-fade Apple Intelligence Prismatic Edge Aura
      if (state.aiAuraActive && state.aiAuraUntil > 0 && performance.now() >= state.aiAuraUntil) {
        state.aiAuraActive = false;
        state.aiAuraUntil = 0;
        hud.setAiAuraClass(false);
      }

      // 4-Stage Organ Journey Auto-Play
      if (state.storyAutoPlay && state.storyOpen && STORY_STAGES.length > 0) {
        state.storyTimer += dt;
        if (state.storyTimer >= 5.2) {
          state.storyTimer = 0.0;
          controller.setStoryStage((state.storyStage + 1) % STORY_STAGES.length, true);
        }
      }

      // Compute Camera Basis & View-Projection Matrix
      var aspect = Math.max(0.2, cssW / Math.max(1, cssH));
      state.aspect = aspect;
      var cosP = Math.cos(state.pitch), sinP = Math.sin(state.pitch);
      var sinY = Math.sin(state.yaw), cosY = Math.cos(state.yaw);
      var eye = [
        state.lookAt[0] + state.camDist * cosP * sinY,
        state.lookAt[1] + state.camDist * sinP,
        state.lookAt[2] + state.camDist * cosP * cosY
      ];
      var camFwd = GEO.v3Norm(GEO.v3Sub(state.lookAt, eye));
      var camRight = GEO.v3Norm(GEO.v3Cross(camFwd, [0, 1, 0]));
      var camUp = GEO.v3Cross(camRight, camFwd);
      state.lastEye = eye;
      state.lastCamRight = camRight;
      state.lastCamUp = camUp;
      state.lastCamFwd = camFwd;

      var view = GEO.mat4LookAt(eye, state.lookAt, [0, 1, 0]);
      var proj = GEO.mat4Perspective(GEO.FOV_RAD, aspect, 0.1, 45.0, isWebGPU);
      var viewProj = GEO.mat4Multiply(proj, view);

      // Build Opaque & Transparent Draw Lists
      var opaqueList = [];
      var transparentList = [];
      var dark = state.isDark;
      var physT = state.physioTime;

      // Museum Plinth
      opaqueList.push({
        key: 'plinth',
        model: GEO.mat4Identity(),
        baseColor: dark ? [0.16, 0.21, 0.28, 1.0] : [0.89, 0.92, 0.95, 1.0],
        rimColor: dark ? [0.36, 0.88, 0.82, 2.6] : [0.22, 0.62, 0.58, 2.8],
        params: [0.0, 0.0, 0.26, 0.0],
        animMeta: [0, 0, 0, 0],
        fxMeta: [0, 0, 1, 0]
      });

      // 8 Organs (Smooth Alpha Focus + Explode Offset + Physiological Phases)
      var selOrg = GEO.resolveOrgan(state.selectedOrganId);
      var selExplodeOffset = (selOrg && selOrg.explodeDir)
        ? GEO.v3Scale(selOrg.explodeDir, state.explodeBlend)
        : [0, 0, 0];

      for (var i = 0; i < ORGANS.length; i++) {
        var org = ORGANS[i];
        var isSel = state.selectedOrganId === org.id;
        var targetA = (!state.selectedOrganId || isSel) ? 0.98 : (state.isSoloMode ? 0.06 : 0.28);
        state.organAlpha[org.id] = GEO.lerp(state.organAlpha[org.id] || 0.94, targetA, Math.min(1, dt * 7.5));
        var aNow = state.organAlpha[org.id];
        if (aNow < 0.03) continue;

        var expVec = org.explodeDir ? GEO.v3Scale(org.explodeDir, state.explodeBlend) : [0, 0, 0];
        var ph = GEO.computeOrganPhysioPhases(org.id, physT);
        var drawItem = {
          key: org.id,
          model: GEO.mat4Translate(expVec[0], expVec[1], expVec[2]),
          baseColor: [org.baseColor[0], org.baseColor[1], org.baseColor[2], aNow],
          rimColor: [org.rimColor[0], org.rimColor[1], org.rimColor[2], isSel ? 2.0 : 2.8],
          params: [0.0, isSel ? 0.65 : 0.22, 0.86, isSel ? 1.0 : 0.0],
          animMeta: [org.animType, (isSel || !state.selectedOrganId) ? 1.0 : 0.45, ph[0], ph[1]],
          fxMeta: [0.82, 0.0, 0.0, 0.68]
        };
        if (aNow >= 0.92 && org.id !== 'tissues') opaqueList.push(drawItem);
        else transparentList.push(drawItem);
      }

      // Heterotopic Transplant Kidney Graft (Right Iliac Fossa)
      if (state.transplantBlend > 0.02) {
        var kPh = GEO.computeOrganPhysioPhases('kidneys', physT);
        transparentList.push({
          key: 'transplantKidney',
          model: GEO.mat4Identity(),
          baseColor: [0.16, 0.80, 0.68, state.transplantBlend * 0.96],
          rimColor: [0.56, 1.0, 0.90, 1.8],
          params: [0.0, 0.72, 0.90, 1.0],
          animMeta: [4, 1.0, kPh[0], kPh[1]],
          fxMeta: [0.75, 0.0, 0.0, 0.72]
        });
      }

      // Systemic Vascular Tree
      var vascAlpha = state.isSoloMode ? 0.08 : 0.42;
      transparentList.push({
        key: 'vascular',
        model: GEO.mat4Identity(),
        baseColor: [0.84, 0.24, 0.36, vascAlpha],
        rimColor: [1.0, 0.62, 0.72, 2.4],
        params: [0.0, 0.25, 0.62, 0.0],
        animMeta: [0, 0, 0, 0],
        fxMeta: [0.15, 1.0, 0.0, 0.25]
      });

      // Holographic Glass Body Shell
      var bodyAlpha = state.isSoloMode ? 0.07 : (state.selectedOrganId ? 0.16 : 0.26);
      transparentList.push({
        key: 'body',
        model: GEO.mat4Identity(),
        baseColor: dark ? [0.40, 0.78, 0.92, bodyAlpha] : [0.22, 0.56, 0.66, bodyAlpha],
        rimColor: dark ? [0.58, 0.96, 0.94, 2.1] : [0.16, 0.62, 0.62, 2.2],
        params: [1.0, 0.12, 0.35, 0.0],
        animMeta: [0, 0, 0, 0],
        fxMeta: [0.0, 1.0, 0.0, 0.0]
      });

      // Hemodynamic Ambient Sync: Pedestal Ring breathes with Cardiac Systole
      var heartPh = GEO.computeOrganPhysioPhases('heart', physT);
      var hemoPulse = (heartPh[0] || 0) * (1.0 - state.coldBlend * 0.85);
      transparentList.push({
        key: 'ring',
        model: GEO.mat4Identity(),
        baseColor: dark ? [0.36, 0.92, 0.84, 0.34 + hemoPulse * 0.22] : [0.14, 0.52, 0.48, 0.30 + hemoPulse * 0.18],
        rimColor: [0.46, 0.96, 0.88, 1.4],
        params: [0.0, 0.18 + hemoPulse * 0.48, 0.28, 0.0],
        animMeta: [0, 0, 0, 0],
        fxMeta: [0, 0, 1, 0]
      });

      // MRI Slicer / Volumetric Scan Halo Ring
      var isSlicing = state.sliceMode !== 'off';
      if (isSlicing || state.scanBlend > 0.02) {
        var ringMat = state.sliceMode === 'coronal'
          ? GEO.mat4CoronalRing(0.10, state.slicePosZ)
          : GEO.mat4Translate(0, isSlicing ? state.slicePosY : state.scanY, 0);
        transparentList.push({
          key: 'scanRing',
          model: ringMat,
          baseColor: dark ? [0.36, 0.96, 0.90, isSlicing ? 0.85 : state.scanBlend * 0.65] : [0.08, 0.60, 0.56, isSlicing ? 0.82 : state.scanBlend * 0.62],
          rimColor: [0.68, 1.0, 0.96, 1.2],
          params: [0.0, 0.85, 0.15, 1.0],
          animMeta: [0, 0, 0, 0],
          fxMeta: [0, 0, 1, 0]
        });
      }

      var beatCyc = (physT * 1.20) % 1.0;
      var systoleBoost = 1.0 + 0.65 * Math.exp(-Math.pow((beatCyc - 0.16) / 0.075, 2)) * (1.0 - state.coldBlend * 0.85);
      var breathPhase = 0.5 - 0.5 * Math.cos(physT * 1.63);

      return {
        viewProj: viewProj,
        eye: eye,
        timeSec: timeSec,
        physioTime: physT,
        lightDir: GEO.v3Norm([0.55, 0.82, 0.68]),
        aspect: aspect,
        camRight: camRight,
        camUp: camUp,
        camFwd: camFwd,
        tanHalfY: GEO.TAN_HALF_Y,
        organIdx: selOrg ? selOrg.animType : 0,
        explodeOffset: selExplodeOffset,
        systoleBoost: systoleBoost,
        flowRate: flowRate,
        breathPhase: breathPhase,
        opaqueList: opaqueList,
        transparentList: transparentList
      };
    }

    // ------------------------------------------------------------------------
    // 4. POINTER ORBIT, PINCH-ZOOM & 3D RAY-SPHERE ORGAN PICKING
    // ------------------------------------------------------------------------
    var pointers = new Map();
    var dragOrigin = { x: 0, y: 0, moved: false };
    var prevPinchDist = 0;

    function pickOrganAtClientXY(clientX, clientY) {
      var rect = hud.canvasHost.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      var ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
      var ndcY = 1 - ((clientY - rect.top) / rect.height) * 2;
      var rd = GEO.v3Norm(GEO.v3Add(
        GEO.v3Add(state.lastCamFwd, GEO.v3Scale(state.lastCamRight, ndcX * GEO.TAN_HALF_Y * state.aspect)),
        GEO.v3Scale(state.lastCamUp, ndcY * GEO.TAN_HALF_Y)
      ));

      var bestId = null, bestT = Infinity;
      for (var i = 0; i < ORGANS.length; i++) {
        var o = ORGANS[i];
        var center = [
          o.focusPos[0] + (o.explodeDir ? o.explodeDir[0] * state.explodeBlend : 0),
          o.focusPos[1] + (o.explodeDir ? o.explodeDir[1] * state.explodeBlend : 0),
          o.focusPos[2] + (o.explodeDir ? o.explodeDir[2] * state.explodeBlend : 0)
        ];
        var hitT = GEO.raySphereIntersect(state.lastEye, rd, center, o.focusRadius * 0.92);
        if (hitT > 0 && hitT < bestT) { bestT = hitT; bestId = o.id; }
      }
      return bestId;
    }

    function onPointerDown(e) {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { hud.canvasHost.setPointerCapture(e.pointerId); } catch (_) {}
      if (pointers.size === 1) {
        dragOrigin.x = e.clientX; dragOrigin.y = e.clientY; dragOrigin.moved = false;
        hud.setDraggingClass(true);
      } else if (pointers.size === 2) {
        var pts = Array.from(pointers.values());
        prevPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        dragOrigin.moved = true;
      }
    }

    function onPointerMove(e) {
      if (!pointers.has(e.pointerId)) return;
      var prev = pointers.get(e.pointerId);
      var dx = e.clientX - prev.x;
      var dy = e.clientY - prev.y;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 1) {
        if (Math.hypot(e.clientX - dragOrigin.x, e.clientY - dragOrigin.y) > 6) dragOrigin.moved = true;
        if (dragOrigin.moved) {
          hud.setInteractedClass();
          state.targetYaw -= dx * 0.0085;
          state.targetPitch = GEO.clamp(state.targetPitch + dy * 0.0065, -0.62, 0.72);
        }
      } else if (pointers.size === 2) {
        var pts = Array.from(pointers.values());
        var curDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        if (prevPinchDist > 4) {
          state.targetCamDist = GEO.clamp(state.targetCamDist - (curDist - prevPinchDist) * 0.012, 1.35, 5.6);
        }
        prevPinchDist = curDist;
      }
    }

    function onPointerUp(e) {
      if (pointers.size === 1 && !dragOrigin.moved) {
        var picked = pickOrganAtClientXY(e.clientX, e.clientY);
        if (picked) {
          UI.playCrystalTap(740);
          var nextId = state.selectedOrganId === picked ? null : picked;
          controller.selectOrgan(nextId, true);
          if (typeof options.onSelectOrgan === 'function') options.onSelectOrgan(state.selectedOrganId);
        }
      }
      pointers.delete(e.pointerId);
      if (pointers.size === 0) hud.setDraggingClass(false);
    }

    function onWheel(e) {
      e.preventDefault();
      hud.setInteractedClass();
      state.targetCamDist = GEO.clamp(state.targetCamDist + e.deltaY * 0.0022, 1.35, 5.6);
    }

    hud.canvasHost.addEventListener('pointerdown', onPointerDown);
    hud.canvasHost.addEventListener('pointermove', onPointerMove);
    hud.canvasHost.addEventListener('pointerup', onPointerUp);
    hud.canvasHost.addEventListener('pointercancel', onPointerUp);
    hud.canvasHost.addEventListener('wheel', onWheel, { passive: false });

    // Eco Auto-Pause when scrolled off-screen
    var io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(function (entries) {
        if (!entries || !entries[0]) return;
        state.offscreenPaused = !entries[0].isIntersecting;
        syncPauseFlag();
      }, { threshold: 0.02 });
      io.observe(hostEl);
    }

    // ------------------------------------------------------------------------
    // 5. PUBLIC CONTROLLER API (BACKWARD COMPATIBLE + VITA-LUMINA 7.0 DIRECTOR)
    // ------------------------------------------------------------------------
    var controller = {
      setAiAura: function (active, durationMs) {
        state.aiAuraActive = Boolean(active);
        state.aiAuraUntil = (state.aiAuraActive && durationMs > 0) ? (performance.now() + durationMs) : 0;
        hud.setAiAuraClass(state.aiAuraActive);
        return state.aiAuraActive;
      },
      toggleStoryPanel: function (forceOpen) {
        state.storyOpen = forceOpen !== undefined ? Boolean(forceOpen) : !state.storyOpen;
        if (state.storyOpen) {
          state.sliceMode = 'off';
          controller.setStoryStage(state.storyStage, true);
        } else {
          state.storyAutoPlay = false;
        }
        hud.syncControlsUi();
        return state.storyOpen;
      },
      setStoryStage: function (stageIdx, keepAuto) {
        var idx = GEO.clamp(parseInt(stageIdx, 10) || 0, 0, Math.max(0, STORY_STAGES.length - 1));
        state.storyStage = idx;
        state.storyTimer = 0.0;
        if (!keepAuto) state.storyAutoPlay = false;
        controller.setAiAura(true, 2200);
        if (idx === 0) {
          state.selectedOrganId = null; state.isSoloMode = false;
          state.targetExplode = 0.0; state.transplantView = false;
          state.sliceMode = 'off'; state.thermalMode = 'living';
          state.coldBlend = 0.0; state.reperfActive = 0.0;
          state.targetYaw = 0.0; state.targetPitch = 0.05;
        } else if (idx === 1) {
          state.selectedOrganId = null; state.isSoloMode = false;
          state.targetExplode = 0.0; state.transplantView = false;
          state.thermalMode = 'cold'; state.reperfProgress = 1.0;
          state.targetYaw = 0.28; state.targetPitch = 0.04;
        } else if (idx === 2) {
          state.selectedOrganId = null; state.isSoloMode = false;
          state.targetExplode = 1.0; state.transplantView = false;
          state.thermalMode = 'living';
          state.targetYaw = -0.24; state.targetPitch = 0.08;
        } else {
          state.selectedOrganId = 'kidneys'; state.isSoloMode = false;
          state.targetExplode = 0.0; state.transplantView = true;
          state.calloutsEnabled = true; state.thermalMode = 'living';
          state.coldBlend = Math.max(state.coldBlend, 0.92);
          state.reperfProgress = 0.0; state.reperfY = -1.25; state.reperfActive = 0.15;
          state.targetYaw = -0.32; state.targetPitch = 0.06;
        }
        updateCameraGoal(false);
        hud.syncControlsUi();
        if (typeof options.onSelectOrgan === 'function') options.onSelectOrgan(state.selectedOrganId);
        return idx;
      },
      toggleStoryAutoPlay: function () {
        state.storyOpen = true;
        state.storyAutoPlay = !state.storyAutoPlay;
        state.storyTimer = 0.0;
        if (state.storyAutoPlay) controller.setStoryStage(state.storyStage, true);
        hud.syncControlsUi();
        return state.storyAutoPlay;
      },
      applyDirectorPreset: function (preset) {
        if (!preset || typeof preset !== 'object') return false;
        controller.setAiAura(true, Number(preset.auraMs) || 3200);
        if (preset.storyStage !== undefined) {
          state.storyOpen = true;
          controller.setStoryStage(preset.storyStage, Boolean(preset.storyAutoPlay));
          if (preset.storyAutoPlay) state.storyAutoPlay = true;
        }
        if (preset.organId !== undefined) controller.selectOrgan(preset.organId, preset.alignCamera !== false);
        if (preset.solo !== undefined) controller.setSoloMode(Boolean(preset.solo));
        if (preset.explode !== undefined) controller.setExplode(Number(preset.explode));
        if (preset.sliceMode !== undefined) controller.setSliceMode(preset.sliceMode);
        if (preset.slicePos !== undefined) controller.setSlicePos(preset.slicePos);
        if (preset.thermalMode !== undefined) {
          if (preset.thermalMode === 'reperfuse') controller.triggerReperfusion();
          else controller.setThermalMode(preset.thermalMode);
        }
        if (preset.transplantView !== undefined) controller.setTransplantView(Boolean(preset.transplantView));
        if (preset.callouts !== undefined) controller.setCallouts(Boolean(preset.callouts));
        if (preset.domeMood !== undefined) controller.setDomeMood(preset.domeMood);
        if (preset.rotateBack) controller.rotateToBack();
        if (preset.reset) controller.resetCamera();
        hud.syncControlsUi();
        return true;
      },
      selectOrgan: function (id, alignCamera) {
        var found = GEO.resolveOrgan(id);
        state.selectedOrganId = found ? found.id : null;
        state.selectedCallout = null;
        updateCameraGoal(alignCamera !== false);
        hud.syncControlsUi();
      },
      setTheme: function (isDark) {
        state.isDark = Boolean(isDark);
        hud.setDarkClass(state.isDark);
      },
      setLanguage: function (lang) {
        state.lang = lang === 'en' ? 'en' : 'th';
        hud.syncControlsUi();
        hud.syncPerfBadge(0);
      },
      setDomeMood: function (mood) { state.domeMood = mood === 'peach' ? 'peach' : 'gallery'; },
      setScanRing: function (enabled) { state.scanEnabled = Boolean(enabled); },
      setPhotons: function (enabled) { state.photonsEnabled = Boolean(enabled); },
      setSoloMode: function (enabled) {
        state.isSoloMode = Boolean(enabled);
        updateCameraGoal(false);
        hud.syncControlsUi();
      },
      setExplode: function (val) {
        state.targetExplode = GEO.clamp(Number(val) || 0, 0, 1);
        updateCameraGoal(false);
        hud.syncControlsUi();
      },
      toggleExplode: function () {
        controller.setExplode(state.targetExplode > 0.1 ? 0.0 : 1.0);
        return state.targetExplode;
      },
      setSliceMode: function (mode) {
        state.sliceMode = (mode === 'axial' || mode === 'coronal') ? mode : 'off';
        if (state.sliceMode !== 'off') state.storyOpen = false;
        hud.syncControlsUi();
        return state.sliceMode;
      },
      setSlicePos: function (val) {
        var n = Number(val) || 0;
        if (state.sliceMode === 'coronal') state.slicePosZ = GEO.clamp(n, -0.45, 0.45);
        else state.slicePosY = GEO.clamp(n, -1.25, 1.55);
        hud.syncControlsUi();
      },
      setThermalMode: function (mode) {
        state.thermalMode = mode === 'cold' ? 'cold' : 'living';
        state.reperfProgress = 1.0;
        hud.syncControlsUi();
      },
      triggerReperfusion: function () {
        state.thermalMode = 'living';
        state.coldBlend = Math.max(state.coldBlend, 0.92);
        state.reperfProgress = 0.0;
        state.reperfY = -1.25;
        state.reperfActive = 0.15;
        hud.syncControlsUi();
      },
      setTransplantView: function (enabled) {
        state.transplantView = Boolean(enabled);
        hud.syncControlsUi();
      },
      setCallouts: function (enabled) {
        state.calloutsEnabled = Boolean(enabled);
        hud.syncControlsUi();
      },
      setPerformanceMode: function (mode) {
        state.perfMode = (mode === 'ultra' || mode === 'smooth') ? mode : 'auto';
        if (rendererHandle && typeof rendererHandle.applyPerformanceTier === 'function') {
          rendererHandle.applyPerformanceTier(state.perfMode);
        }
        hud.syncControlsUi();
        hud.syncPerfBadge(0);
      },
      rotateToBack: function () {
        state.targetYaw = Math.PI;
        state.targetPitch = 0.04;
      },
      resetCamera: function () {
        state.selectedOrganId = null;
        state.selectedCallout = null;
        state.isSoloMode = false;
        state.targetExplode = 0.0;
        state.sliceMode = 'off';
        state.storyOpen = false;
        state.storyAutoPlay = false;
        state.transplantView = false;
        state.thermalMode = 'living';
        state.targetYaw = 0.0;
        state.targetPitch = 0.05;
        state.targetCamDist = 4.35;
        state.targetLookAt = [0.0, 0.08, 0.0];
        hud.syncControlsUi();
        if (typeof options.onSelectOrgan === 'function') options.onSelectOrgan(null);
      },
      pause: function () { state.userPaused = true; syncPauseFlag(); },
      resume: function () { state.userPaused = false; syncPauseFlag(); },
      evalTelemetryWave: function (id, t) { return GEO.evalTelemetryWave(id, t); },
      getState: function () {
        return {
          organId: state.selectedOrganId,
          storyOpen: state.storyOpen,
          storyStage: state.storyStage,
          explode: state.targetExplode,
          sliceMode: state.sliceMode,
          thermalMode: state.thermalMode,
          transplantView: state.transplantView,
          tierId: state.activeTierId
        };
      },
      destroy: function () {
        destroyed = true;
        if (io) { try { io.disconnect(); } catch (_) {} io = null; }
        hud.canvasHost.removeEventListener('pointerdown', onPointerDown);
        hud.canvasHost.removeEventListener('pointermove', onPointerMove);
        hud.canvasHost.removeEventListener('pointerup', onPointerUp);
        hud.canvasHost.removeEventListener('pointercancel', onPointerUp);
        hud.canvasHost.removeEventListener('wheel', onWheel);
        if (rendererHandle) { try { rendererHandle.destroy(); } catch (_) {} rendererHandle = null; }
        hud.destroy();
      }
    };

    // ------------------------------------------------------------------------
    // 6. BOOT 3-LAYER ANTI-BLACK-SCREEN RENDERER (WebGPU -> WebGL2 -> 2D Safe)
    // ------------------------------------------------------------------------
    hud.syncControlsUi();
    hud.syncResponsive(hostEl.clientWidth || 500);

    var lastPerfUpdate = 0;
    RENDERERS.bootBestRenderer(hud.canvasHost, GEO, SHADERS, state, {
      stepFrame: stepFrame,
      onAfterFrame: function (viewProj, cssW, cssH, curFps) {
        hud.syncResponsive(cssW);
        hud.updateCallouts(viewProj, cssW, cssH);
        var nowMs = performance.now();
        if (nowMs - lastPerfUpdate > 700) {
          lastPerfUpdate = nowMs;
          hud.syncPerfBadge(curFps);
        }
      },
      onReady: function (info) {
        hud.syncPerfBadge(info.fps || 60);
        if (typeof options.onEngineReady === 'function') options.onEngineReady(info);
      },
      onTierChange: function (info) {
        hud.syncPerfBadge(info.fps || 60);
        if (typeof options.onPerformanceChange === 'function') options.onPerformanceChange(info);
      }
    }).then(function (handle) {
      if (destroyed && handle) { try { handle.destroy(); } catch (_) {} return; }
      rendererHandle = handle;
    });

    return controller;
  }

  global.RJCLOUD_ANATOMY_3D = {
    version: COPYRIGHT_META.version,
    COPYRIGHT_META: COPYRIGHT_META,
    STORY_STAGES: (getUi() && getUi().STORY_STAGES) || [],
    mount: mount,
    getOrgansData: function () { var g = getGeo(); return g ? g.cloneOrgansData() : []; },
    evalTelemetryWave: function (id, t) { var g = getGeo(); return g ? g.evalTelemetryWave(id, t) : 0; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
