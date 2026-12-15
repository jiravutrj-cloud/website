/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * organ cloud 2.0 — Vita-Lumina 3D Anatomy 7.0 Non-Invasive Website Bridge (File 5/5)
 * File: website-anatomy-v7-bridge.js (v2027.194 • Complete Self-Contained Module)
 * Public Export: window.RJCLOUD_WEBSITE_V7_BRIDGE
 *
 * หน้าที่หลัก (วางคู่กับ website.html ต้นฉบับจาก GitHub โดยไม่ต้องเขียน website.html ใหม่):
 *  1. กู้คืนผิว Apple Liquid Glass 7.0, Dynamic Capsule, Story 4 ขั้น และ Smart Callouts
 *     เหนือชุดกฎ CSS `!important` เดิมใน website.html
 *  2. เชื่อมสะพาน Compound 3D Director (AI Master Ultra 7.0 <-> Vita-Lumina 7.0)
 *  3. เชื่อมการแตะ Smart Callouts บนหุ่น 3 มิติ ส่งคำถามเข้า AI Master Ultra 7.0 อัตโนมัติ
 *  4. ซิงก์ป้ายลิขสิทธิ์และลิงก์ผลงาน/NOED จาก website-content-data.js (ไฟล์ 4/5)
 * ============================================================================
 */
(function (global) {
  'use strict';

  var VERSION = '2027.196-v7-bridge-audio-sync';
  var AUDIO_CACHE_VER = '2027196';
  var AUDIO_PURGE_KEY = 'rjcloud_web_audio_purged_ver';
  var BRIDGE_STYLE_ID = 'rjcloud-v7-liquid-glass-bridge-style';
  var activeController = null;
  var mountHooked = false;
  var domEnhanced = false;
  var fetchHooked = false;

  // ==========================================================================
  // 0. AUTO AUDIO CACHE PURGE & FRESH AUDIO FETCH INTERCEPTOR (ZERO STALE VOICE)
  //    Solves old voice persisting in IndexedDB, Browser HTTP Cache & Edge Cache
  // ==========================================================================
  function purgeStaleWebsiteAudioCaches(force) {
    try {
      var lastPurged = localStorage.getItem(AUDIO_PURGE_KEY) || '';
      if (!force && lastPurged === AUDIO_CACHE_VER) return;

      // 1. Delete old IndexedDB audio blob stores so stale voices never replay
      if (global.indexedDB && typeof global.indexedDB.deleteDatabase === 'function') {
        ['rjcloud_web_audio_v3', 'rjcloud_web_audio_v2', 'rjcloud_audio_cache_v1'].forEach(function (dbName) {
          try { global.indexedDB.deleteDatabase(dbName); } catch (_) {}
        });
      }

      // 2. Purge any cached /audio/*.wav entries from PWA Cache Storage
      if (global.caches && typeof global.caches.keys === 'function') {
        global.caches.keys().then(function (names) {
          names.forEach(function (cacheName) {
            global.caches.open(cacheName).then(function (cache) {
              cache.keys().then(function (reqs) {
                reqs.forEach(function (req) {
                  if (/\/audio\/.*\.wav/i.test(req.url)) {
                    cache.delete(req).catch(function () {});
                  }
                });
              }).catch(function () {});
            }).catch(function () {});
          });
        }).catch(function () {});
      }

      localStorage.setItem(AUDIO_PURGE_KEY, AUDIO_CACHE_VER);
    } catch (_) {}
  }

  function resolveUpdatedTtsScript(oldText) {
    var data = global.RJCLOUD_WEBSITE_DATA;
    if (!data || !oldText) return null;
    var s = String(oldText);
    var welTH = (data.WEBSITE_WELCOME_BY_LANG && data.WEBSITE_WELCOME_BY_LANG.th) || [];
    var welEN = (data.WEBSITE_WELCOME_BY_LANG && data.WEBSITE_WELCOME_BY_LANG.en) || [];
    var mythTH = (data.MYTH_BY_LANG && data.MYTH_BY_LANG.th) || [];
    var mythEN = (data.MYTH_BY_LANG && data.MYTH_BY_LANG.en) || [];

    if (/สวัสดีค่ะ.*ออร์แกน\s*คลาวด์/i.test(s) && welTH[0]) return welTH[0].text;
    if (/(หอสังเกตการณ์กายวิภาค|อะนาโตมี\s*ทรีดี).*สภากาชาดไทย/i.test(s) && welTH[1]) return welTH[1].text;
    if (/ผลการดำเนินงานด้านอวัยวะและดวงตา.*เอ็นโออีดี/i.test(s) && welTH[2]) return welTH[2].text;
    if (/Welcome to Organ Cloud 2\.0/i.test(s) && welEN[0]) return welEN[0].text;
    if (/Organ and Eye Performance.*NOED Dashboard/i.test(s) && welEN[1]) return welEN[1].text;
    if (/ข้อเท็จจริงสำคัญของการบริจาคอวัยวะทั้งสี่ข้อ/i.test(s) && mythTH[0]) return mythTH[0].text;
    if (/Here are four .*facts about organ donation/i.test(s) && mythEN[0]) return mythEN[0].text;
    return null;
  }

  function installFreshAudioFetchInterceptor() {
    if (fetchHooked || typeof global.fetch !== 'function') return;
    fetchHooked = true;
    var origFetch = global.fetch.bind(global);

    global.fetch = function (input, init) {
      try {
        var urlStr = typeof input === 'string' ? input : (input && input.url ? String(input.url) : '');

        // 1. Always bust browser/GitHub HTTP cache on static ./audio/*.wav fetches
        if (/\/audio\/[a-z0-9._-]+\.wav/i.test(urlStr)) {
          var cleanUrl = urlStr.replace(/([?&])v=[^&]*/i, '$1v=' + AUDIO_CACHE_VER);
          if (cleanUrl.indexOf('v=' + AUDIO_CACHE_VER) === -1) {
            cleanUrl += (cleanUrl.indexOf('?') === -1 ? '?' : '&') + 'v=' + AUDIO_CACHE_VER;
          }
          var freshInit = Object.assign({}, init || {}, { cache: 'no-cache' });
          return origFetch(cleanUrl, freshInit);
        }

        // 2. If website.html falls back to Worker/GAS callGeminiTTS with old hardcoded text,
        //    automatically upgrade to the new v2027.196 script from website-content-data.js
        //    and pass bypassCache: true to skip stale Cloudflare 30-day Edge Cache.
        if (
          init &&
          typeof init.body === 'string' &&
          init.body.indexOf('"callGeminiTTS"') !== -1 &&
          /(workers\.dev|script\.google\.com)/i.test(urlStr)
        ) {
          var payload = JSON.parse(init.body);
          if (payload && payload.action === 'callGeminiTTS' && typeof payload.text === 'string') {
            var updatedText = resolveUpdatedTtsScript(payload.text);
            if (updatedText) {
              payload.text = updatedText;
              payload.bypassCache = true;
              var nextInit = Object.assign({}, init, { body: JSON.stringify(payload) });
              return origFetch(input, nextInit);
            }
          }
        }
      } catch (_) {}
      return origFetch(input, init);
    };
  }

  // ==========================================================================
  // 1. RESTORE APPLE LIQUID GLASS 7.0 OVER ORIGINAL WEBSITE.HTML `!important`
  // ==========================================================================
  function injectLiquidGlassOverrideStyles() {
    if (typeof document === 'undefined' || document.getElementById(BRIDGE_STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = BRIDGE_STYLE_ID;
    st.textContent = [
      /* Restore Liquid Glass Capsule Dock & Clinical Pills inside #anatomy3DHost */
      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-phase2-dock{background:rgba(255,255,255,0.64) !important;backdrop-filter:blur(22px) saturate(185%) !important;-webkit-backdrop-filter:blur(22px) saturate(185%) !important;border:1px solid rgba(255,255,255,0.84) !important;box-shadow:0 10px 26px -8px rgba(15,23,42,0.16),inset 0 1px 0 rgba(255,255,255,0.92) !important;border-radius:9999px !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-phase2-dock{background:rgba(14,22,36,0.74) !important;border-color:rgba(255,255,255,0.18) !important;box-shadow:0 12px 28px -8px rgba(0,0,0,0.62),inset 0 1px 0 rgba(255,255,255,0.12) !important;}',

      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn{border-radius:9999px !important;padding:0 9px !important;height:27px !important;border:1px solid transparent !important;background:transparent !important;color:#0f2f2c !important;text-shadow:none !important;}',
      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn:hover{background:rgba(255,255,255,0.78) !important;color:#0f766e !important;}',
      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn.rja3d-p2-prism{background:linear-gradient(125deg,rgba(20,184,166,0.24),rgba(56,189,248,0.22),rgba(168,85,247,0.24)) !important;border-color:rgba(56,189,248,0.54) !important;color:#0f4c5c !important;}',
      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn.rja3d-p2-teal{background:rgba(15,118,110,0.16) !important;border-color:rgba(15,118,110,0.46) !important;color:#0f514b !important;}',
      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn.rja3d-p2-ice{background:rgba(14,165,233,0.18) !important;border-color:rgba(14,165,233,0.52) !important;color:#03598a !important;}',
      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn.rja3d-p2-amber{background:rgba(217,119,6,0.16) !important;border-color:rgba(217,119,6,0.46) !important;color:#92400e !important;}',
      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn.rja3d-is-exploded,html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn.rja3d-p2-rose{background:rgba(190,18,60,0.15) !important;border-color:rgba(190,18,60,0.42) !important;color:#9f1239 !important;}',

      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn{color:#d8f5f0 !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn:hover{background:rgba(255,255,255,0.12) !important;color:#5eead4 !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn.rja3d-p2-prism{background:linear-gradient(125deg,rgba(20,184,166,0.34),rgba(56,189,248,0.32),rgba(168,85,247,0.34)) !important;border-color:rgba(125,211,252,0.55) !important;color:#e0f2fe !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn.rja3d-p2-teal{background:rgba(15,62,58,0.72) !important;border-color:rgba(94,234,212,0.52) !important;color:#5eead4 !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn.rja3d-p2-ice{background:rgba(12,48,74,0.72) !important;border-color:rgba(125,211,252,0.55) !important;color:#7dd3fc !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn.rja3d-is-exploded,html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-p2-btn.rja3d-p2-rose{background:rgba(76,24,42,0.72) !important;border-color:rgba(253,164,175,0.50) !important;color:#fda4af !important;}',

      /* Restore Reset Circle, Story Scrubber, MRI Slicer, Flanking Organ Buttons & Smart Callouts */
      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-reset-btn{border-radius:9999px !important;background:rgba(255,255,255,0.66) !important;backdrop-filter:blur(18px) saturate(180%) !important;-webkit-backdrop-filter:blur(18px) saturate(180%) !important;border:1px solid rgba(255,255,255,0.82) !important;box-shadow:0 6px 18px rgba(15,23,42,0.12) !important;color:#0f766e !important;padding:0 !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-reset-btn{background:rgba(16,24,38,0.74) !important;border-color:rgba(255,255,255,0.18) !important;color:#5eead4 !important;}',

      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-story-panel,html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-slice-panel,html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-callout-popover{background:rgba(255,255,255,0.80) !important;backdrop-filter:blur(22px) saturate(185%) !important;-webkit-backdrop-filter:blur(22px) saturate(185%) !important;border:1px solid rgba(255,255,255,0.88) !important;box-shadow:0 12px 28px -8px rgba(15,23,42,0.20) !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-story-panel,html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-slice-panel,html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-callout-popover{background:rgba(14,22,36,0.88) !important;border-color:rgba(94,234,212,0.34) !important;box-shadow:0 16px 36px -10px rgba(0,0,0,0.65) !important;}',

      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-story-step{border-radius:9999px !important;padding:4px 9px !important;background:rgba(15,23,42,0.07) !important;color:#334155 !important;text-shadow:none !important;}',
      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-story-step.rja3d-step-active{background:linear-gradient(135deg,#0f766e,#0284c7) !important;color:#ffffff !important;box-shadow:0 4px 12px rgba(15,118,110,0.35) !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-story-step{background:rgba(255,255,255,0.09) !important;color:#cbd5e1 !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-story-step.rja3d-step-active{background:linear-gradient(135deg,#14b8a6,#38bdf8) !important;color:#06121b !important;}',

      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-slice-axis-btn{border-radius:9999px !important;padding:3px 9px !important;background:rgba(15,118,110,0.16) !important;color:#0f514b !important;text-shadow:none !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-slice-axis-btn{background:rgba(94,234,212,0.18) !important;color:#5eead4 !important;}',

      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-pop-ask{border-radius:9999px !important;padding:4px 10px !important;background:linear-gradient(125deg,#0f766e,#0284c7,#7c3aed) !important;color:#ffffff !important;text-shadow:none !important;box-shadow:0 4px 12px rgba(2,132,199,0.35) !important;}',

      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-glass-organ-btn{border-radius:15px !important;padding:6px 9px !important;background:rgba(255,255,255,0.44) !important;backdrop-filter:blur(14px) saturate(165%) !important;-webkit-backdrop-filter:blur(14px) saturate(165%) !important;border:1px solid rgba(255,255,255,0.68) !important;box-shadow:0 4px 12px rgba(15,30,50,0.06) !important;text-shadow:none !important;}',
      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-glass-organ-btn.rja3d-organ-active{background:rgba(15,118,110,0.20) !important;border-color:rgba(15,118,110,0.74) !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-glass-organ-btn{background:rgba(16,24,36,0.52) !important;border-color:rgba(255,255,255,0.14) !important;color:#f8fafc !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-glass-organ-btn.rja3d-organ-active{background:rgba(24,78,76,0.58) !important;border-color:rgba(94,234,212,0.80) !important;}',

      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-callout-card{border-radius:13px !important;padding:5px 9px !important;background:rgba(255,255,255,0.76) !important;backdrop-filter:blur(14px) saturate(165%) !important;-webkit-backdrop-filter:blur(14px) saturate(165%) !important;border:1px solid rgba(255,255,255,0.80) !important;box-shadow:0 6px 18px rgba(15,30,50,0.12) !important;text-shadow:none !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-callout-card{background:rgba(14,22,34,0.84) !important;border-color:rgba(94,234,212,0.40) !important;color:#f8fafc !important;}',

      'html body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-perf-pill{border-radius:9999px !important;padding:3px 9px !important;background:rgba(255,255,255,0.56) !important;backdrop-filter:blur(14px) !important;-webkit-backdrop-filter:blur(14px) !important;border:1px solid rgba(255,255,255,0.72) !important;color:#0f766e !important;text-shadow:none !important;}',
      'html[data-theme="dark"] body #sec-organs #anatomy3DHost .rja3d-wrap .rja3d-perf-pill{background:rgba(16,24,36,0.68) !important;border-color:rgba(94,234,212,0.28) !important;color:#5eead4 !important;}',

      /* Always hide duplicate language bar inside 3D dome (Website header already has TH | EN) */
      'html body #sec-organs #anatomy3DHost .rja3d-lang-bar{display:none !important;}',

      /* Lift Vitals Overlay cleanly above Liquid Glass Dynamic Capsule */
      'html body #sec-organs .vitals-frameless-card{bottom:54px !important;}',
      '@media (max-width:767px){html body #sec-organs .vitals-frameless-card{bottom:48px !important;}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  // ==========================================================================
  // 2. HOOK RJCLOUD_ANATOMY_3D.mount() TO CAPTURE CONTROLLER & WIRE SMART CALLOUTS
  // ==========================================================================
  function getCurrentLang() {
    try {
      return document.documentElement.getAttribute('lang') === 'en' ? 'en' : 'th';
    } catch (_) {
      return 'th';
    }
  }

  function handleSmartCalloutAskAi(payload) {
    if (!payload) return;
    var isEn = (payload.lang || getCurrentLang()) === 'en';
    var label = isEn ? (payload.labelEN || payload.labelTH) : (payload.labelTH || payload.labelEN);
    var question = isEn
      ? ('Please explain "' + label + '" in organ donation and transplantation.')
      : ('ช่วยอธิบายเรื่อง "' + label + '" และความสำคัญต่อการบริจาคและปลูกถ่ายอวัยวะค่ะ');

    if (activeController && typeof activeController.setAiAura === 'function') {
      try { activeController.setAiAura(true, 3600); } catch (_) {}
    }

    if (global.RJCLOUD_MENTOR_MASTER && typeof global.RJCLOUD_MENTOR_MASTER.open === 'function') {
      try {
        global.RJCLOUD_MENTOR_MASTER.open('mentor');
        setTimeout(function () {
          var inp = document.getElementById('rjmChatInput');
          var form = document.getElementById('rjmChatForm');
          if (inp && form) {
            inp.value = question;
            form.dispatchEvent(new Event('submit', { cancelable: true }));
          }
        }, 260);
      } catch (_) {}
    }
  }

  function hookAnatomyMount() {
    if (mountHooked) return;
    var api = global.RJCLOUD_ANATOMY_3D;
    if (!api || typeof api.mount !== 'function') return;
    mountHooked = true;

    var origMount = api.mount;
    api.mount = function (opts) {
      var mergedOpts = Object.assign({}, opts || {});
      var origOnCalloutAsk = mergedOpts.onCalloutAsk;
      mergedOpts.onCalloutAsk = function (payload) {
        if (typeof origOnCalloutAsk === 'function') {
          try { origOnCalloutAsk(payload); } catch (_) {}
        }
        handleSmartCalloutAskAi(payload);
      };

      var ctrl = origMount.call(api, mergedOpts);
      if (ctrl) {
        activeController = ctrl;
        if (typeof ctrl.setAiAura === 'function') {
          try { ctrl.setAiAura(true, 1600); } catch (_) {}
        }
      }
      return ctrl;
    };
  }

  // ==========================================================================
  // 3. EXTENDED 7.0 DIRECTOR COMMAND BRIDGE (AI MASTER ULTRA 7.0 -> 3D STAGE)
  // ==========================================================================
  function bindDirectorBridgeEvents() {
    global.addEventListener('rjcloud:anatomy-command', function (ev) {
      var ctrl = activeController;
      if (!ctrl) return;
      var detail = (ev && ev.detail) || {};
      var cmd = String(detail.command || '');
      var val = detail.value;

      if (cmd && cmd !== 'setAiAura' && typeof ctrl.setAiAura === 'function') {
        try { ctrl.setAiAura(true, 2800); } catch (_) {}
      }

      try {
        if (cmd === 'directorPreset' && val && typeof val === 'object' && typeof ctrl.applyDirectorPreset === 'function') {
          ctrl.applyDirectorPreset(val);
        } else if (cmd === 'setExplode' && typeof ctrl.setExplode === 'function') {
          ctrl.setExplode(Number(val) > 0 ? 1.0 : 0.0);
        } else if (cmd === 'setSliceMode' && typeof ctrl.setSliceMode === 'function') {
          ctrl.setSliceMode(String(val || 'axial'));
        } else if (cmd === 'setSlicePos' && typeof ctrl.setSlicePos === 'function') {
          ctrl.setSlicePos(Number(val) || 0);
        } else if (cmd === 'setThermalMode') {
          if (val === 'reperfuse' && typeof ctrl.triggerReperfusion === 'function') ctrl.triggerReperfusion();
          else if (typeof ctrl.setThermalMode === 'function') ctrl.setThermalMode(val === 'cold' ? 'cold' : 'living');
        } else if (cmd === 'setTransplantView' && typeof ctrl.setTransplantView === 'function') {
          ctrl.setTransplantView(Boolean(val));
        } else if (cmd === 'setStoryStage') {
          if (typeof ctrl.toggleStoryPanel === 'function') ctrl.toggleStoryPanel(true);
          if (typeof ctrl.setStoryStage === 'function') ctrl.setStoryStage(Number(val) || 0, false);
        } else if (cmd === 'toggleStory' && typeof ctrl.toggleStoryPanel === 'function') {
          ctrl.toggleStoryPanel(val !== undefined ? Boolean(val) : undefined);
        } else if (cmd === 'setCallouts' && typeof ctrl.setCallouts === 'function') {
          ctrl.setCallouts(Boolean(val));
        } else if (cmd === 'setAiAura' && typeof ctrl.setAiAura === 'function') {
          ctrl.setAiAura(Boolean(val), 3000);
        }
      } catch (_) {}
    });

    // Sync Prismatic Edge Aura when user plays 24kHz organ narration from #organDetailBox
    document.addEventListener('click', function (ev) {
      var btn = ev && ev.target && ev.target.closest ? ev.target.closest('[data-organ-voice-btn]') : null;
      if (!btn || !activeController || typeof activeController.setAiAura !== 'function') return;
      setTimeout(function () {
        var playing = btn.classList.contains('is-playing') || btn.getAttribute('aria-pressed') === 'true';
        try { activeController.setAiAura(playing, playing ? 22000 : 0); } catch (_) {}
      }, 120);
    }, true);

    global.addEventListener('rjcloud:lang-change', function () {
      syncSectionBrandingAndData();
    });
  }

  // ==========================================================================
  // 4. NON-INVASIVE SECTION 03 UPGRADE & WEBSITE-CONTENT-DATA.JS SYNC
  // ==========================================================================
  function syncSectionBrandingAndData() {
    var lang = getCurrentLang();
    var isEn = lang === 'en';
    var data = global.RJCLOUD_WEBSITE_DATA || null;

    // 1. Upgrade Section 03 (#sec-organs) Title & Watermark to Vita-Lumina 3D Anatomy 7.0
    var organsSec = document.getElementById('sec-organs');
    if (organsSec) {
      var eyebrow = organsSec.querySelector('span.font-mono');
      if (eyebrow && eyebrow.textContent.indexOf('03') !== -1) {
        eyebrow.textContent = '03 • VITA-LUMINA 3D ANATOMY 7.0 • APPLE INTELLIGENCE & LIQUID GLASS';
      }
      var h2 = organsSec.querySelector('h2.serif-emerald-gold');
      if (h2) {
        h2.textContent = 'Vita-Lumina 3D Anatomy 7.0';
      }
      var wm = document.getElementById('anatomyIpWatermark');
      if (wm) {
        wm.textContent = (data && data.WEB_I18N && data.WEB_I18N[lang] && data.WEB_I18N[lang].anatomyWatermark)
          || (isEn
            ? '© Rajavithi Hospital COE in Organ Transplantation • Vita-Lumina 3D Anatomy 7.0'
            : '© ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ รพ.ราชวิถี • Vita-Lumina 3D Anatomy 7.0');
      }

      // Add a quick Story 4-Stage toggle button to the bottom dome control strip
      var strip = organsSec.querySelector('.dome-ctrl-strip');
      if (strip && !document.getElementById('btnV7StoryShortcut')) {
        var stBtn = document.createElement('button');
        stBtn.id = 'btnV7StoryShortcut';
        stBtn.type = 'button';
        stBtn.className = 'dome-ctrl-btn';
        stBtn.style.color = 'var(--neu-teal)';
        stBtn.addEventListener('click', function () {
          if (activeController && typeof activeController.toggleStoryPanel === 'function') {
            var open = activeController.toggleStoryPanel();
            stBtn.classList.toggle('is-active', Boolean(open));
          }
        });
        var resetBtn = document.getElementById('btnResetView');
        if (resetBtn && resetBtn.parentNode === strip) strip.insertBefore(stBtn, resetBtn);
        else strip.appendChild(stBtn);
      }
      var storyShortcut = document.getElementById('btnV7StoryShortcut');
      if (storyShortcut) {
        storyShortcut.textContent = isEn ? '✨ Story 4' : '✨ สตอรี่ 4 ขั้น';
      }
    }

    // 2. Sync dynamic links & copyright copy from website-content-data.js (if edited in the future)
    if (data && data.WEB_I18N && data.WEB_I18N[lang]) {
      var t = data.WEB_I18N[lang];
      var ipShort = document.getElementById('ipFooterShortText');
      var ipSub = document.getElementById('ipFooterSubText');
      if (ipShort && t.ipFooterShort) ipShort.textContent = t.ipFooterShort;
      if (ipSub && t.ipFooterSub) ipSub.textContent = t.ipFooterSub;
    }
  }

  function enhanceDomOnce() {
    if (domEnhanced) return;
    domEnhanced = true;
    syncSectionBrandingAndData();
  }

  // ==========================================================================
  // 5. BOOTSTRAP IMMEDIATELY (RUNS SYNCHRONOUSLY BEFORE coerj:anatomy-ready)
  // ==========================================================================
  function boot() {
    try {
      purgeStaleWebsiteAudioCaches(false);
      installFreshAudioFetchInterceptor();
      injectLiquidGlassOverrideStyles();
      hookAnatomyMount();
      bindDirectorBridgeEvents();
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', enhanceDomOnce, { once: true });
      } else {
        enhanceDomOnce();
      }
    } catch (err) {
      if (typeof console !== 'undefined' && console.warn) {
        console.warn('[Vita-Lumina 7.0 Bridge] Init warning:', err);
      }
    }
  }

  global.RJCLOUD_WEBSITE_V7_BRIDGE = {
    version: VERSION,
    audioCacheVer: AUDIO_CACHE_VER,
    getController: function () { return activeController; },
    applyDirectorPreset: function (preset) {
      return activeController && typeof activeController.applyDirectorPreset === 'function'
        ? activeController.applyDirectorPreset(preset)
        : false;
    },
    purgeAudioCache: function () { purgeStaleWebsiteAudioCaches(true); },
    syncBranding: syncSectionBrandingAndData
  };

  boot();
})(typeof window !== 'undefined' ? window : globalThis);
