<!DOCTYPE html>
<html lang="th" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#e6ebf0" />
  <title>Vita-Lumina 3D Anatomy Observatory — organ cloud 2.0 • โรงพยาบาลราชวิถี</title>

  <!-- Sync organ cloud 2.0 Theme Instantly (rjcloud_theme_v3 / rjcloud_theme_v2) -->
  <script>
    (function () {
      try {
        var saved = localStorage.getItem('rjcloud_theme_v3') || localStorage.getItem('rjcloud_theme_v2');
        var mode = saved === 'dark' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', mode);
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', mode === 'dark' ? '#1c222b' : '#e6ebf0');
      } catch (_) {}
    })();
  </script>

  <!-- Tailwind CSS & Thai Medical Typography -->
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Anuphan:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700&family=Prompt:wght@500;600;700;800&display=swap"
    rel="stylesheet"
  />
  <script>
    if (window.tailwind) {
      tailwind.config = {
        theme: {
          extend: {
            fontFamily: {
              display: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Prompt', 'Anuphan', 'sans-serif'],
              sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Text', 'Anuphan', 'Inter', 'sans-serif'],
              mono: ['JetBrains Mono', 'SF Mono', 'ui-monospace', 'monospace']
            }
          }
        }
      };
    }
  </script>

  <style>
    /* ========================================================================
     * 1. ORGAN CLOUD 2.0 — NEUMORPHIC SOFT UI + BIO-OBSERVATORY DESIGN TOKENS
     * ======================================================================== */
    :root, html[data-theme="light"] {
      --neu-bg: #e6ebf0;
      --neu-nav-bg: rgba(230, 235, 240, 0.86);
      --neu-glass: rgba(236, 241, 246, 0.72);
      --neu-light: #ffffff;
      --neu-dark: #c5ced9;
      --neu-border: rgba(255, 255, 255, 0.88);
      --neu-border-soft: rgba(255, 255, 255, 0.56);
      --neu-text: #182433;
      --neu-text-sub: #47586b;
      --neu-text-muted: #64768a;
      --neu-teal: #247870;
      --neu-teal-soft: rgba(36, 120, 112, 0.28);
      --neu-rose: #d9486b;
      --neu-rose-soft: rgba(217, 72, 107, 0.26);
      --neu-amber: #b45309;
      --neu-sky: #0284c7;
      --shadow-raised-lg: 14px 14px 30px var(--neu-dark), -14px -14px 30px var(--neu-light);
      --shadow-raised: 8px 8px 18px var(--neu-dark), -8px -8px 18px var(--neu-light);
      --shadow-raised-sm: 4px 4px 10px var(--neu-dark), -4px -4px 10px var(--neu-light);
      --shadow-pressed: inset 6px 6px 13px var(--neu-dark), inset -6px -6px 13px var(--neu-light);
      --shadow-pressed-sm: inset 4px 4px 8px var(--neu-dark), inset -4px -4px 8px var(--neu-light);
      --aura-core: radial-gradient(ellipse 62% 56% at 50% 48%, rgba(36, 120, 112, 0.16) 0%, rgba(217, 72, 107, 0.08) 42%, rgba(255, 255, 255, 0.28) 65%, transparent 78%);
      --grid-line: rgba(36, 120, 112, 0.065);
    }

    html[data-theme="dark"] {
      --neu-bg: #1c222b;
      --neu-nav-bg: rgba(22, 28, 38, 0.88);
      --neu-glass: rgba(28, 35, 46, 0.72);
      --neu-light: #2d3746;
      --neu-dark: #0e1218;
      --neu-border: rgba(255, 255, 255, 0.09);
      --neu-border-soft: rgba(255, 255, 255, 0.06);
      --neu-text: #f4f7fb;
      --neu-text-sub: #c9d6e6;
      --neu-text-muted: #92a5bd;
      --neu-teal: #5eead4;
      --neu-teal-soft: rgba(94, 234, 212, 0.30);
      --neu-rose: #fda4af;
      --neu-rose-soft: rgba(253, 164, 175, 0.30);
      --neu-amber: #fde68a;
      --neu-sky: #7dd3fc;
      --shadow-raised-lg: 14px 14px 30px var(--neu-dark), -10px -10px 24px var(--neu-light);
      --shadow-raised: 8px 8px 18px var(--neu-dark), -6px -6px 15px var(--neu-light);
      --shadow-raised-sm: 4px 4px 10px var(--neu-dark), -4px -4px 10px var(--neu-light);
      --shadow-pressed: inset 6px 6px 13px var(--neu-dark), inset -5px -5px 11px var(--neu-light);
      --shadow-pressed-sm: inset 4px 4px 8px var(--neu-dark), inset -3px -3px 7px var(--neu-light);
      --aura-core: radial-gradient(ellipse 62% 56% at 50% 48%, rgba(94, 234, 212, 0.19) 0%, rgba(253, 164, 175, 0.10) 42%, rgba(56, 189, 248, 0.06) 66%, transparent 78%);
      --grid-line: rgba(94, 234, 212, 0.055);
    }

    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; -webkit-tap-highlight-color: transparent; }
    body {
      margin: 0;
      min-height: 100svh;
      background-color: var(--neu-bg);
      background-image:
        radial-gradient(circle at 12% 10%, rgba(217, 72, 107, 0.06), transparent 36%),
        radial-gradient(circle at 88% 18%, rgba(36, 120, 112, 0.07), transparent 40%),
        linear-gradient(var(--grid-line) 1px, transparent 1px),
        linear-gradient(90deg, var(--grid-line) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 44px 44px, 44px 44px;
      color: var(--neu-text);
      font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Anuphan', 'Inter', sans-serif;
      overflow-x: clip;
      -webkit-font-smoothing: antialiased;
      transition: background-color 0.35s ease, color 0.35s ease;
    }

    .touch-target { min-height: 44px; touch-action: manipulation; }

    /* ========================================================================
     * 2. NEUMORPHIC SURFACES & ORGANIC CURVED WINGS
     * ======================================================================== */
    .neu-nav {
      background: var(--neu-nav-bg);
      backdrop-filter: blur(20px) saturate(160%);
      -webkit-backdrop-filter: blur(20px) saturate(160%);
      border: 1px solid var(--neu-border);
      box-shadow: var(--shadow-raised);
    }
    .neu-inset {
      background: var(--neu-bg);
      border-radius: 20px;
      border: 1px solid var(--neu-border-soft);
      box-shadow: var(--shadow-pressed);
    }
    .neu-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.42rem;
      border-radius: 9999px;
      background: var(--neu-bg);
      color: var(--neu-text);
      border: 1px solid var(--neu-border);
      box-shadow: var(--shadow-raised-sm);
      cursor: pointer;
      user-select: none;
      transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.18s ease, color 0.18s ease, border-color 0.18s ease;
    }
    .neu-btn:hover { transform: translateY(-1.5px); color: var(--neu-teal); border-color: var(--neu-teal-soft); }
    .neu-btn:active, .neu-btn.is-active {
      transform: scale(0.97);
      box-shadow: var(--shadow-pressed-sm);
      color: var(--neu-teal);
      border-color: var(--neu-teal-soft);
    }
    .neu-btn-rose.is-active {
      color: var(--neu-rose);
      border-color: var(--neu-rose-soft);
    }

    /* Sculpted Organic Wing Cards embracing the 3D Human */
    .wing-card {
      position: relative;
      background: var(--neu-glass);
      backdrop-filter: blur(18px) saturate(150%);
      -webkit-backdrop-filter: blur(18px) saturate(150%);
      border: 1px solid var(--neu-border);
      border-radius: 30px;
      box-shadow: var(--shadow-raised-lg);
      transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, box-shadow 0.3s ease;
    }
    @media (min-width: 1024px) {
      .wing-card-left {
        border-right: 2px solid var(--neu-teal-soft);
        border-radius: 28px 56px 48px 28px / 28px 46px 44px 28px;
      }
      .wing-card-right {
        border-left: 2px solid var(--neu-rose-soft);
        border-radius: 56px 28px 28px 48px / 46px 28px 28px 44px;
      }
    }

    /* Organ Selector Pill with Bioluminescent Dot */
    .organ-node-btn {
      position: relative;
      display: flex;
      align-items: center;
      gap: 0.65rem;
      width: 100%;
      padding: 0.68rem 0.9rem;
      border-radius: 20px;
      background: var(--neu-bg);
      border: 1px solid var(--neu-border);
      box-shadow: var(--shadow-raised-sm);
      color: var(--neu-text);
      text-align: left;
      cursor: pointer;
      user-select: none;
      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease, border-color 0.2s ease;
    }
    .organ-node-btn:hover {
      transform: translateY(-2px);
      border-color: var(--neu-teal-soft);
    }
    .organ-node-btn.is-active {
      box-shadow: var(--shadow-pressed);
      border-color: var(--neu-rose);
      transform: scale(0.99);
    }
    .organ-dot-glow {
      width: 8px;
      height: 8px;
      border-radius: 9999px;
      flex-shrink: 0;
      transition: transform 0.25s ease, box-shadow 0.25s ease;
    }
    .organ-node-btn.is-active .organ-dot-glow {
      transform: scale(1.35);
      box-shadow: 0 0 12px currentColor, 0 0 22px currentColor;
    }

    /* ========================================================================
     * 3. FRAMELESS 3D BIO-HOLOGRAPHIC OBSERVATORY STAGE
     * ======================================================================== */
    .observatory-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.25rem;
      align-items: start;
    }
    @media (min-width: 1024px) {
      .observatory-grid {
        grid-template-columns: minmax(275px, 315px) minmax(0, 1fr) minmax(295px, 345px);
        gap: 1.4rem;
        align-items: center;
      }
    }

    .stage-sanctuary {
      position: relative;
      width: 100%;
      height: min(64svh, 540px);
      min-height: 410px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      overflow: visible;
    }
    @media (min-width: 1024px) {
      .stage-sanctuary {
        height: min(78svh, 690px);
        min-height: 560px;
      }
    }

    /* Soft atmospheric bio-luminescent aura floating behind the 3D human */
    .stage-aura {
      position: absolute;
      inset: 2% -8%;
      background: var(--aura-core);
      pointer-events: none;
      z-index: 0;
      filter: blur(8px);
    }

    /* Delicate Vitruvian Precision Compass Ring behind the 3D Figure (Pure SVG) */
    .vitruvian-reticle {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: none;
      z-index: 1;
      opacity: 0.34;
    }
    html[data-theme="dark"] .vitruvian-reticle {
      opacity: 0.44;
    }
    .vitruvian-spin-slow {
      animation: vitruvianDrift 75s linear infinite;
      transform-origin: center;
    }
    @keyframes vitruvianDrift {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .anatomy-3d-host {
      position: relative;
      z-index: 3;
      width: 100%;
      height: 100%;
      background: transparent;
    }

    /* Frameless Translucent 360° Indicator & Quick Angle Bar */
    .stage-bottom-hud {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 6px;
      z-index: 12;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 10px;
      pointer-events: none;
    }
    .hud-ghost-text {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: transparent;
      border: none;
      color: var(--neu-teal);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      opacity: 0.80;
      text-shadow: 0 1px 8px rgba(230, 235, 240, 0.95);
    }
    html[data-theme="dark"] .hud-ghost-text {
      text-shadow: 0 1px 10px rgba(8, 12, 20, 0.95);
    }

    /* Live Clinical Telemetry Waveform Canvas */
    .telemetry-scope {
      position: relative;
      width: 100%;
      height: 76px;
      border-radius: 16px;
      overflow: hidden;
      background: rgba(16, 24, 36, 0.06);
      box-shadow: var(--shadow-pressed-sm);
    }
    html[data-theme="dark"] .telemetry-scope {
      background: rgba(8, 13, 22, 0.62);
    }

    /* Horizontal Mobile Organ Ribbon */
    .mobile-organ-strip {
      display: flex;
      gap: 0.55rem;
      overflow-x: auto;
      padding: 4px 2px 10px;
      scrollbar-width: none;
    }
    .mobile-organ-strip::-webkit-scrollbar { display: none; }

    /* Toast (Zero alert()) */
    .bio-toast {
      position: fixed;
      bottom: 20px;
      left: 50%;
      transform: translate(-50%, 16px);
      z-index: 90;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.25s ease, transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .bio-toast.is-show {
      opacity: 1;
      transform: translate(-50%, 0);
    }
  </style>
</head>
<body>

  <!-- ========================================================================
       FLOATING NEUMORPHIC TOP BAR
       ======================================================================== -->
  <header class="sticky top-3 z-40 px-3 sm:px-6 pt-2">
    <nav class="neu-nav max-w-[1440px] mx-auto rounded-full px-3.5 sm:px-5 py-2 flex items-center justify-between gap-2">
      <!-- Brand Identity: Peach Blossom in Neumorphic Inset Pit -->
      <div class="flex items-center gap-2.5 min-w-0">
        <span class="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0" style="background: var(--neu-bg); box-shadow: var(--shadow-pressed-sm);">🌸</span>
        <div class="leading-tight min-w-0">
          <div class="flex items-center gap-1.5">
            <span class="font-display font-extrabold text-sm sm:text-base tracking-tight truncate">
              organ <span style="color: var(--neu-teal);">cloud</span> <span class="font-mono text-[10px]" style="color: var(--neu-rose);">2.0</span>
            </span>
            <span class="hidden md:inline-flex items-center px-2 py-0.5 rounded-full font-mono text-[9px] font-bold" style="background: var(--neu-bg); box-shadow: var(--shadow-pressed-sm); color: var(--neu-rose);">
              VITA-LUMINA 3D
            </span>
          </div>
          <span class="font-mono text-[9px] tracking-wider uppercase block truncate" style="color: var(--neu-text-muted);">
            CENTER OF EXCELLENCE IN ORGAN TRANSPLANTATION • RAJAVITHI
          </span>
        </div>
      </div>

      <!-- Live GPU Status & Theme Toggle -->
      <div class="flex items-center gap-2 shrink-0">
        <span id="engineBadge" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-[10px] font-bold" style="background: var(--neu-bg); box-shadow: var(--shadow-pressed-sm); color: var(--neu-teal);">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"></span>
          <span id="engineBadgeText">BOOTING GPU...</span>
        </span>

        <button id="themeToggleBtn" type="button" class="neu-btn touch-target px-3.5 py-2 text-xs font-display font-bold" aria-label="สลับโหมดสว่างหรือโหมดมืด">
          <span id="themeIcon">🌙</span>
          <span id="themeLabel" class="hidden sm:inline">โหมดมืด</span>
        </button>
      </div>
    </nav>
  </header>

  <!-- ========================================================================
       MAIN BIO-HOLOGRAPHIC OBSERVATORY SHOWCASE
       ======================================================================== -->
  <main class="max-w-[1440px] mx-auto px-3 sm:px-6 pt-4 pb-12 space-y-5">

    <!-- Elegant Editorial Header -->
    <section class="text-center max-w-3xl mx-auto space-y-1.5 pt-1">
      <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full font-mono text-[10px] font-bold tracking-wider" style="background: var(--neu-bg); box-shadow: var(--shadow-pressed-sm); color: var(--neu-teal);">
        <span>✨ 1 DONOR = 8 NEW LIVES • NEXT-GEN WEBGPU PROCEDURAL ANATOMY</span>
      </div>
      <h1 class="font-display font-extrabold text-2xl sm:text-4xl tracking-tight m-0 leading-tight">
        1 ผู้บริจาคอวัยวะ <span style="color: var(--neu-teal);">ต่อชีวิตใหม่ได้ถึง</span> <span style="color: var(--neu-rose);">8 ชีวิต</span>
      </h1>
      <p class="text-xs sm:text-sm m-0 leading-relaxed" style="color: var(--neu-text-sub);">
        ร่างกายวิภาคแก้วโฮโลแกรม 3 มิติ พร้อมโครงข่ายหลอดเลือดจริง อนุภาคชีวเรืองแสง 420 จุด และคลื่นสรีรวิทยาสด — <b>ลากหมุนได้ 360°</b> หรือแตะเลือกอวัยวะบนตัวโมเดลได้โดยตรงค่ะ
      </p>
    </section>

    <!-- ======================================================================
         3-COLUMN ORGANIC OBSERVATORY (PC) / FLUID RESPONSIVE STACK (MOBILE)
         ====================================================================== -->
    <section class="observatory-grid">

      <!-- ====================================================================
           LEFT ORGANIC CURVED WING (PC): ORGANS 1–4 + VISUALIZATION MODES
           ==================================================================== -->
      <div class="hidden lg:flex flex-col gap-4">
        <div class="wing-card wing-card-left p-5 space-y-3.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-[10px] font-bold uppercase tracking-wider" style="color: var(--neu-teal);">
              01–04 • MAJOR ORGANS
            </span>
            <button id="btnAllOrgansDesktop" type="button" class="neu-btn is-active px-3 py-1 text-[10.5px] font-display font-bold">
              ✨ ดูรวม 8 อวัยวะ
            </button>
          </div>
          <div id="leftOrganList" class="space-y-2.5"></div>
        </div>

        <!-- Bio-Visualization Controls Card -->
        <div class="wing-card wing-card-left p-5 space-y-3.5">
          <span class="font-mono text-[10px] font-bold uppercase tracking-wider block" style="color: var(--neu-rose);">
            DIAGNOSTIC LAYERS
          </span>

          <div class="grid grid-cols-2 gap-2">
            <button id="btnModeSolo" type="button" class="neu-btn neu-btn-rose touch-target px-3 py-2 text-[11px] font-display font-bold">
              <span>💎</span><span>แยกเดี่ยว Solo</span>
            </button>
            <button id="btnToggleScan" type="button" class="neu-btn is-active touch-target px-3 py-2 text-[11px] font-display font-bold">
              <span>🩻</span><span>MRI Scan</span>
            </button>
            <button id="btnToggleVessels" type="button" class="neu-btn is-active touch-target px-3 py-2 text-[11px] font-display font-bold">
              <span>🩸</span><span>หลอดเลือด</span>
            </button>
            <button id="btnToggleParticles" type="button" class="neu-btn is-active touch-target px-3 py-2 text-[11px] font-display font-bold">
              <span>✨</span><span>อนุภาคชีวภาพ</span>
            </button>
          </div>

          <div class="pt-2 border-t flex items-center justify-between gap-1.5" style="border-color: var(--neu-border-soft);">
            <button data-cam-preset="front" type="button" class="neu-btn px-3 py-1.5 text-[10.5px] font-display font-bold flex-1">หน้าตรง</button>
            <button data-cam-preset="back" type="button" class="neu-btn px-3 py-1.5 text-[10.5px] font-display font-bold flex-1">หลัง (ดูไต)</button>
            <button data-cam-preset="angle" type="button" class="neu-btn px-3 py-1.5 text-[10.5px] font-display font-bold flex-1">45° 3D</button>
          </div>
        </div>
      </div>

      <!-- ====================================================================
           CENTERPIECE: FRAMELESS VITA-LUMINA 3D HUMAN STAGE
           ==================================================================== -->
      <div class="flex flex-col items-center">
        <div class="stage-sanctuary">
          <div class="stage-aura" aria-hidden="true"></div>

          <!-- Precision Vitruvian Medical Reticle SVG behind the 3D Body -->
          <div class="vitruvian-reticle" aria-hidden="true">
            <svg viewBox="0 0 500 500" class="w-[88%] max-w-[460px] h-auto" fill="none">
              <circle cx="250" cy="250" r="228" stroke="var(--neu-teal)" stroke-width="0.7" stroke-dasharray="3 7" opacity="0.75" class="vitruvian-spin-slow" />
              <circle cx="250" cy="250" r="196" stroke="var(--neu-rose)" stroke-width="0.6" stroke-dasharray="1 10" opacity="0.6" />
              <line x1="250" y1="18" x2="250" y2="482" stroke="var(--neu-teal)" stroke-width="0.5" stroke-dasharray="2 6" opacity="0.45" />
              <line x1="56" y1="250" x2="444" y2="250" stroke="var(--neu-teal)" stroke-width="0.5" stroke-dasharray="2 6" opacity="0.35" />
              <path d="M 88 122 A 208 208 0 0 1 132 76" stroke="var(--neu-teal)" stroke-width="1.4" stroke-linecap="round" opacity="0.7" />
              <path d="M 368 76 A 208 208 0 0 1 412 122" stroke="var(--neu-rose)" stroke-width="1.4" stroke-linecap="round" opacity="0.7" />
              <path d="M 412 378 A 208 208 0 0 1 368 424" stroke="var(--neu-teal)" stroke-width="1.4" stroke-linecap="round" opacity="0.7" />
              <path d="M 132 424 A 208 208 0 0 1 88 378" stroke="var(--neu-rose)" stroke-width="1.4" stroke-linecap="round" opacity="0.7" />
            </svg>
          </div>

          <!-- 3D WebGPU / WebGL2 Mount Point (Transparent Premultiplied) -->
          <div id="vitaLumina3DHost" class="anatomy-3d-host"></div>

          <!-- Frameless Translucent Bottom HUD -->
          <div class="stage-bottom-hud">
            <div class="hud-ghost-text">
              <svg width="19" height="19" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5.5 11.2 C2.8 12.6 2.8 16.2 6.8 17.8 C10.8 19.4 17.2 19.4 21.2 17.8 C25.2 16.2 25.2 12.6 22.5 11.2" />
                <path d="M18.2 15.8 L21.8 17.7 L19.4 21.0" />
                <circle cx="14" cy="10.2" r="2.4" fill="currentColor" opacity="0.85" />
              </svg>
              <span>360° ลากหมุนอิสระ</span>
            </div>

            <button
              id="btnResetCamera"
              type="button"
              class="hud-ghost-text pointer-events-auto cursor-pointer hover:opacity-100 active:scale-95 transition"
              title="กลับสู่มุมหน้าตรง"
            >
              <span>↺</span>
              <span>มุมหน้าตรง</span>
            </button>
          </div>
        </div>

        <!-- Mobile Quick Controls + Swipeable 8-Organ Ribbon -->
        <div class="w-full lg:hidden space-y-2.5 mt-1">
          <div class="flex flex-wrap items-center justify-center gap-1.5">
            <button id="btnAllOrgansMobile" type="button" class="neu-btn is-active px-3 py-1.5 text-[11px] font-display font-bold">✨ รวม 8 อวัยวะ</button>
            <button id="btnModeSoloMobile" type="button" class="neu-btn neu-btn-rose px-3 py-1.5 text-[11px] font-display font-bold">💎 Solo</button>
            <button id="btnToggleScanMobile" type="button" class="neu-btn is-active px-3 py-1.5 text-[11px] font-display font-bold">🩻 Scan</button>
            <button data-cam-preset="back" type="button" class="neu-btn px-3 py-1.5 text-[11px] font-display font-bold">🔄 ด้านหลัง</button>
          </div>
          <div id="mobileOrganStrip" class="mobile-organ-strip"></div>
        </div>
      </div>

      <!-- ====================================================================
           RIGHT ORGANIC CURVED WING (PC & MOBILE TELEMETRY): ORGANS 5–8 + LIVE SCOPE
           ==================================================================== -->
      <div class="flex flex-col gap-4">
        <!-- Organs 5–8 (Desktop) -->
        <div class="hidden lg:block wing-card wing-card-right p-5 space-y-3.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-[10px] font-bold uppercase tracking-wider" style="color: var(--neu-rose);">
              05–08 • METABOLIC &amp; TISSUES
            </span>
            <span class="font-mono text-[9.5px]" style="color: var(--neu-text-muted);">TAP 3D MODEL</span>
          </div>
          <div id="rightOrganList" class="space-y-2.5"></div>
        </div>

        <!-- Live Clinical Physiological Telemetry Card -->
        <div class="wing-card wing-card-right p-5 space-y-3.5">
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <span id="infoIcon" class="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0" style="background: var(--neu-bg); box-shadow: var(--shadow-pressed-sm);">✨</span>
              <div class="min-w-0">
                <span id="infoLives" class="font-mono text-[10px] font-bold uppercase block" style="color: var(--neu-teal);">1 ผู้บริจาค = สูงสุด 8 ชีวิตใหม่</span>
                <h2 id="infoTitle" class="font-display font-extrabold text-base sm:text-lg leading-snug m-0 truncate">กายวิภาค 3 มิติ ครบ 8 อวัยวะ</h2>
              </div>
            </div>
            <span id="infoCitBadge" class="px-2.5 py-1 rounded-full font-mono text-[9.5px] font-bold shrink-0" style="background: var(--neu-bg); box-shadow: var(--shadow-raised-sm); color: var(--neu-rose);">
              24/7 COLD CHAIN
            </span>
          </div>

          <!-- Real-Time GPU-Synced Physiological Waveform Monitor -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between font-mono text-[10px]">
              <span id="scopeLabel" class="font-bold" style="color: var(--neu-teal);">LIVE PHYSIOLOGY • HARMONIC VITAL</span>
              <span id="scopeMetric" class="font-bold" style="color: var(--neu-rose);">72 BPM • 15 RPM</span>
            </div>
            <div class="telemetry-scope">
              <canvas id="telemetryCanvas" class="w-full h-full block"></canvas>
            </div>
          </div>

          <!-- Live Physiological Status Banner -->
          <div class="neu-inset px-3.5 py-2.5 text-[11.5px] font-display font-semibold leading-snug" style="color: var(--neu-teal);">
            <span id="infoPhysLabel">✨ กำลังจำลองการไหลเวียนโลหิต 420 อนุภาค พร้อมโครงข่ายหลอดเลือดและอวัยวะทั้ง 8 ในร่างแก้วโฮโลแกรม</span>
          </div>

          <!-- Clinical Description -->
          <p id="infoDesc" class="text-xs leading-relaxed m-0" style="color: var(--neu-text-sub);">
            ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี ผู้บุกเบิกการผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันแห่งแรกของไทยในปี พ.ศ. 2532 — ลองแตะเลือกอวัยวะหรือลากหมุนดูด้านหลังเพื่อชมไต 2 ข้างและแนวกระดูกสันหลังได้ค่ะ
          </p>

          <!-- Footer Pill Stats -->
          <div class="pt-2.5 border-t flex items-center justify-between gap-2 font-mono text-[10px]" style="border-color: var(--neu-border-soft); color: var(--neu-text-muted);">
            <span>RAJAVITHI HOSPITAL • EST. 2532</span>
            <span style="color: var(--neu-teal);">organ cloud 2.0</span>
          </div>
        </div>
      </div>

    </section>
  </main>

  <!-- Toast (Zero alert()) -->
  <div id="bioToast" class="bio-toast" role="status" aria-live="polite">
    <div class="neu-nav px-5 py-2.5 rounded-full text-xs font-display font-bold" style="color: var(--neu-teal);">
      <span id="bioToastText">พร้อมใช้งานค่ะ</span>
    </div>
  </div>

  <!-- ========================================================================
       VITA-LUMINA 3D ANATOMY ENGINE (WEBGPU WGSL + WEBGL2 GLSL ES 3.00)
       - 100% Procedural Multi-Part Anatomical Meshes (Mathematically Outward CCW)
       - Systemic Arterial & Venous Vascular Tree
       - 420 Real-Time 3D Instanced Bioluminescent Flow Particles
       - Volumetric MRI Laser Scan Ring + Subsurface Cellular Micro-Shader
       - Mobile NaN-Safe | Transparent Premultiplied Alpha | Zero Dependencies
       ======================================================================== -->
  <script>
    (function (global) {
      'use strict';

      // ======================================================================
      // 1. CLINICAL CATALOG FOR ALL 8 ORGANS (METABOLIC & TELEMETRY PROFILES)
      // ======================================================================
      var EIGHT_ORGANS = [
        {
          id: 'heart',
          animType: 1,
          icon: '❤️',
          shortTH: 'หัวใจ',
          nameTH: 'หัวใจ (Heart)',
          lives: '1 ชีวิตใหม่',
          cit: 'CIT: 4–6 ชม.',
          accentHex: '#e11d48',
          scopeLabel: 'ECG LEAD II • SYSTOLIC LUB-DUB',
          scopeMetric: '72 BPM • CO 5.2 L/m',
          animLabelTH: '💓 สูบฉีดโลหิต Lub-Dub (~72 ครั้ง/นาที) + คลื่นโลหิตสู่หลอดเลือดโคโรนารีและเอออร์ตา',
          descTH: 'ช่วยชีวิตผู้ป่วยภาวะหัวใจล้มเหลวระยะสุดท้ายที่ไม่ตอบสนองต่อยา โรงพยาบาลราชวิถีคือผู้บุกเบิกการผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันแห่งแรกของไทยในปี พ.ศ. 2532',
          baseColor: [0.84, 0.12, 0.28],
          rimColor: [1.0, 0.48, 0.62],
          focusPos: [0.055, 0.35, 0.085],
          focusRadius: 0.25,
          camDist: 2.05,
          idealYaw: -0.26
        },
        {
          id: 'lungs',
          animType: 2,
          icon: '🫁',
          shortTH: 'ปอด 2 ข้าง',
          nameTH: 'ปอด 2 ข้าง (Lungs)',
          lives: 'สูงสุด 2 ชีวิต',
          cit: 'CIT: 4–6 ชม.',
          accentHex: '#0d9488',
          scopeLabel: 'SPIROMETRY • ALVEOLAR O₂ EXCHANGE',
          scopeMetric: '15 RPM • SpO₂ 99%',
          animLabelTH: '🌬️ ขยายตัวหายใจเข้า–ออก 3 กลีบขวา / 2 กลีบซ้าย + คลื่นออกซิเจนผ่านแขนงหลอดลม',
          descTH: 'แยกปลูกถ่ายได้ทีละข้างหรือทั้งสองข้าง ช่วยผู้ป่วยโรคปอดเรื้อรังระยะสุดท้ายและพังผืดในปอดให้กลับมาหายใจได้ด้วยตนเองอย่างอิสระอีกครั้ง',
          baseColor: [0.88, 0.44, 0.62],
          rimColor: [0.56, 0.96, 0.96],
          focusPos: [0.0, 0.44, 0.0],
          focusRadius: 0.42,
          camDist: 2.45,
          idealYaw: 0.08
        },
        {
          id: 'liver',
          animType: 3,
          icon: '🫀',
          shortTH: 'ตับ',
          nameTH: 'ตับ & ถุงน้ำดี (Liver)',
          lives: '1–2 ชีวิต (Split)',
          cit: 'CIT: 8–12 ชม.',
          accentHex: '#d97706',
          scopeLabel: 'HEPATIC PORTAL PERFUSION',
          scopeMetric: '1.5 L/min • METABOLIC',
          animLabelTH: '✨ ไหลเวียนโลหิตพอร์ทัลและคลื่นเมตาบอลิซึมสีทองอำพันทั่วกลีบตับขวา–ซ้าย',
          descTH: 'สามารถแบ่งกลีบเพื่อปลูกถ่ายให้ทั้งผู้ใหญ่และเด็ก (Split Liver) ช่วยชีวิตผู้ป่วยตับวายเฉียบพลัน ตับแข็งระยะสุดท้าย และมะเร็งตับระยะเริ่มต้น',
          baseColor: [0.66, 0.20, 0.11],
          rimColor: [1.0, 0.64, 0.28],
          focusPos: [-0.14, 0.06, 0.075],
          focusRadius: 0.29,
          camDist: 2.15,
          idealYaw: 0.36
        },
        {
          id: 'kidneys',
          animType: 4,
          icon: '🫘',
          shortTH: 'ไต 2 ข้าง',
          nameTH: 'ไต 2 ข้าง (Kidneys)',
          lives: '2 ชีวิตใหม่',
          cit: 'CIT: 24–36 ชม.',
          accentHex: '#7c3aed',
          scopeLabel: 'RENAL GLOMERULAR FILTRATION',
          scopeMetric: 'eGFR 115 • RETROPERITONEAL',
          animLabelTH: '💧 กรองของเสียด้านหลังช่องท้อง พร้อมคลื่นลำเลียงลงท่อไตทั้ง 2 ข้าง (หมุนดูด้านหลังชัดสุดค่ะ)',
          descTH: 'อวัยวะที่มีผู้ป่วยรอรับมากที่สุดในประเทศไทย ตั้งอยู่ด้านหลังช่องท้องคู่กับต่อมหมวกไตและท่อไต ช่วยให้ผู้ป่วยไตวายระยะสุดท้ายหลุดพ้นจากการฟอกเลือด',
          baseColor: [0.56, 0.20, 0.76],
          rimColor: [0.52, 0.92, 1.0],
          focusPos: [0.0, -0.25, -0.10],
          focusRadius: 0.32,
          camDist: 2.25,
          idealYaw: 2.76
        },
        {
          id: 'pancreas',
          animType: 5,
          icon: '🧬',
          shortTH: 'ตับอ่อน',
          nameTH: 'ตับอ่อน (Pancreas)',
          lives: '1 ชีวิตใหม่',
          cit: 'CIT: 12–18 ชม.',
          accentHex: '#eab308',
          scopeLabel: 'ISLETS OF LANGERHANS • INSULIN',
          scopeMetric: 'β-CELL PULSATILE',
          animLabelTH: '🧬 กะพริบหลั่งฮอร์โมนอินซูลินสีทองจากกลุ่มเซลล์ไอส์เล็ตตลอดแนวท่อตับอ่อน',
          descTH: 'ช่วยฟื้นฟูการสร้างอินซูลินตามธรรมชาติในผู้ป่วยเบาหวานชนิดที่ 1 รุนแรงที่มีภาวะแทรกซ้อนทางไต ลดความเสี่ยงน้ำตาลตกเฉียบพลัน',
          baseColor: [0.90, 0.62, 0.12],
          rimColor: [1.0, 0.92, 0.48],
          focusPos: [0.04, -0.12, 0.015],
          focusRadius: 0.23,
          camDist: 2.02,
          idealYaw: -0.20
        },
        {
          id: 'intestine',
          animType: 6,
          icon: '🩹',
          shortTH: 'ลำไส้เล็ก',
          nameTH: 'ลำไส้เล็ก (Small Intestine)',
          lives: '1 ชีวิตใหม่',
          cit: 'CIT: 6–8 ชม.',
          accentHex: '#ea580c',
          scopeLabel: 'ENTERIC MOTILITY • PERISTALSIS',
          scopeMetric: '12 CYCLES/min • 3D WAVE',
          animLabelTH: '〰️ คลื่นบีบตัว 3 มิติ (Peristalsis) เคลื่อนตัวลำเลียงและดูดซึมสารอาหารต่อเนื่อง',
          descTH: 'มอบโอกาสให้ผู้ป่วยภาวะลำไส้ล้มเหลวถาวรที่ไม่สามารถรับสารอาหารทางปากได้ ให้กลับมาดูดซึมสารอาหารและใช้ชีวิตได้ตามปกติ',
          baseColor: [0.90, 0.46, 0.24],
          rimColor: [1.0, 0.78, 0.50],
          focusPos: [0.0, -0.50, 0.065],
          focusRadius: 0.34,
          camDist: 2.30,
          idealYaw: 0.06
        },
        {
          id: 'corneas',
          animType: 7,
          icon: '👁️',
          shortTH: 'กระจกตา',
          nameTH: 'กระจกตา 2 ดวง (Corneas)',
          lives: 'คืนแสงสว่าง 2 ราย',
          cit: 'CIT: 7–14 วัน',
          accentHex: '#0284c7',
          scopeLabel: 'OPTICAL WAVEFRONT • REFRACTION',
          scopeMetric: '43.5 D • CRYSTAL CLEAR',
          animLabelTH: '👁️ ปรับโฟกัสรับแสงและวงคลื่นหักเหแสงผ่านกระจกตาใสและม่านตาทั้ง 2 ดวง',
          descTH: 'ช่วยคืนการมองเห็นให้ผู้พิการทางสายตาจากกระจกตาขุ่นมัวหรือบาดเจ็บ เก็บรักษาในน้ำยาพิเศษของธนาคารดวงตาสภากาชาดไทยได้นาน 7–14 วัน',
          baseColor: [0.12, 0.66, 0.96],
          rimColor: [0.72, 0.96, 1.0],
          focusPos: [0.0, 1.44, 0.21],
          focusRadius: 0.21,
          camDist: 1.72,
          idealYaw: 0.0
        },
        {
          id: 'tissues',
          animType: 8,
          icon: '✨',
          shortTH: 'ลิ้นหัวใจ & กระดูก',
          nameTH: 'ลิ้นหัวใจ กระดูก & ผิวหนัง',
          lives: 'ช่วยได้อีกหลายสิบราย',
          cit: 'ธนาคารเนื้อเยื่อ',
          accentHex: '#247870',
          scopeLabel: 'VALVULAR & BIO-MATRIX REGEN',
          scopeMetric: '3-LEAFLET • SKELETAL',
          animLabelTH: '⚡ จังหวะเปิด–ปิดลิ้นหัวใจ 3 แฉก ผสานคลื่นฟื้นฟูโครงสร้างซี่โครง กระดูก และเนื้อเยื่อ',
          descTH: 'เนื้อเยื่อจากผู้บริจาค 1 ท่านสามารถช่วยเด็กโรคหัวใจพิการแต่กำเนิด ผู้ป่วยแผลไฟไหม้ และผู้ป่วยเนื้องอกกระดูกให้กลับมายืนหยัดได้อีกครั้ง',
          baseColor: [0.16, 0.72, 0.66],
          rimColor: [0.60, 0.98, 0.90],
          focusPos: [0.0, 0.20, 0.0],
          focusRadius: 0.66,
          camDist: 4.30,
          idealYaw: 0.28
        }
      ];

      // ======================================================================
      // 2. 3D VECTOR & MATRIX MATH UTILITIES (ZERO DEPENDENCIES)
      // ======================================================================
      function v3Sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
      function v3Cross(a, b) {
        return [
          a[1] * b[2] - a[2] * b[1],
          a[2] * b[0] - a[0] * b[2],
          a[0] * b[1] - a[1] * b[0]
        ];
      }
      function v3Dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
      function v3Norm(v) {
        var l = Math.hypot(v[0], v[1], v[2]) || 1;
        return [v[0] / l, v[1] / l, v[2] / l];
      }
      function mat4Id() {
        var m = new Float32Array(16);
        m[0] = m[5] = m[10] = m[15] = 1;
        return m;
      }
      function mat4Mul(a, b) {
        var o = new Float32Array(16);
        for (var c = 0; c < 4; c++) {
          for (var r = 0; r < 4; r++) {
            o[c * 4 + r] =
              a[0 * 4 + r] * b[c * 4 + 0] +
              a[1 * 4 + r] * b[c * 4 + 1] +
              a[2 * 4 + r] * b[c * 4 + 2] +
              a[3 * 4 + r] * b[c * 4 + 3];
          }
        }
        return o;
      }
      function mat4Persp(fovRad, aspect, near, far, isWebGPU) {
        var f = 1.0 / Math.tan(fovRad * 0.5);
        var m = new Float32Array(16);
        m[0] = f / Math.max(0.1, aspect);
        m[5] = f;
        m[11] = -1;
        if (isWebGPU) {
          m[10] = far / (near - far);
          m[14] = (far * near) / (near - far);
        } else {
          m[10] = (far + near) / (near - far);
          m[14] = (2 * far * near) / (near - far);
        }
        return m;
      }
      function mat4LookAt(eye, target, up) {
        var z = v3Norm(v3Sub(eye, target));
        var x = v3Norm(v3Cross(up, z));
        var y = v3Cross(z, x);
        var m = new Float32Array(16);
        m[0] = x[0]; m[1] = y[0]; m[2] = z[0]; m[3] = 0;
        m[4] = x[1]; m[5] = y[1]; m[6] = z[1]; m[7] = 0;
        m[8] = x[2]; m[9] = y[2]; m[10] = z[2]; m[11] = 0;
        m[12] = -v3Dot(x, eye);
        m[13] = -v3Dot(y, eye);
        m[14] = -v3Dot(z, eye);
        m[15] = 1;
        return { mat: m, right: x, up: y };
      }
      function mat4ScaleAbout(pivot, sx, sy, sz) {
        var m = mat4Id();
        m[0] = sx; m[5] = sy; m[10] = sz;
        m[12] = pivot[0] * (1 - sx);
        m[13] = pivot[1] * (1 - sy);
        m[14] = pivot[2] * (1 - sz);
        return m;
      }
      function mat4TranslateY(dy) {
        var m = mat4Id();
        m[13] = dy;
        return m;
      }
      function wrapAngleDiff(from, to) {
        var diff = ((to - from + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        return diff;
      }

      // ======================================================================
      // 3. STRICTLY OUTWARD-CCW PROCEDURAL ANATOMICAL MESH BUILDER
      //    Every primitive mathematically verified: (b-a) x (c-a) = Outward Normal!
      // ======================================================================
      function createMeshBuilder() {
        var pos = [];
        var indices = [];

        function addVertex(x, y, z) {
          var idx = pos.length / 3;
          pos.push(x, y, z);
          return idx;
        }

        function addEllipsoid(cx, cy, cz, rx, ry, rz, segU, segV, deformFn) {
          var uN = segU || 28;
          var vN = segV || 20;
          var base = pos.length / 3;
          for (var iv = 0; iv <= vN; iv++) {
            var v = iv / vN;
            var phi = v * Math.PI;
            var sinP = Math.sin(phi);
            var cosP = Math.cos(phi);
            for (var iu = 0; iu <= uN; iu++) {
              var u = iu / uN;
              var theta = u * Math.PI * 2;
              var nx = sinP * Math.cos(theta);
              var ny = cosP;
              var nz = sinP * Math.sin(theta);
              var x = nx * rx;
              var y = ny * ry;
              var z = nz * rz;
              if (deformFn) {
                var res = deformFn(x, y, z, nx, ny, nz, u, v);
                x = res[0]; y = res[1]; z = res[2];
              }
              addVertex(cx + x, cy + y, cz + z);
            }
          }
          var stride = uN + 1;
          for (var r = 0; r < vN; r++) {
            for (var c = 0; c < uN; c++) {
              var a = base + r * stride + c;
              var b = a + 1;
              var cIdx = a + stride;
              var d = cIdx + 1;
              // Strictly CCW Outward: (b-a) x (cIdx-a) points radially outward
              indices.push(a, b, cIdx, b, d, cIdx);
            }
          }
        }

        function addLoft(rings, segU, contourFn) {
          var uN = segU || 42;
          var base = pos.length / 3;
          for (var r = 0; r < rings.length; r++) {
            var ring = rings[r];
            for (var iu = 0; iu <= uN; iu++) {
              var u = iu / uN;
              var theta = u * Math.PI * 2;
              var ct = Math.cos(theta);
              var st = Math.sin(theta);
              var x = (ring.cx || 0) + ct * ring.rx;
              var z = (ring.cz || 0) + st * (st >= 0 ? (ring.rzF || ring.rz) : (ring.rzB || ring.rz));
              var y = ring.y;
              if (contourFn) {
                var res = contourFn(x, y, z, ct, st, r / (rings.length - 1));
                x = res[0]; y = res[1]; z = res[2];
              }
              addVertex(x, y, z);
            }
          }
          var stride = uN + 1;
          for (var rr = 0; rr < rings.length - 1; rr++) {
            for (var cc = 0; cc < uN; cc++) {
              var a = base + rr * stride + cc;
              var b = a + 1;
              var cIdx = a + stride;
              var d = cIdx + 1;
              indices.push(a, b, cIdx, b, d, cIdx);
            }
          }
        }

        function addTube(pts, radFn, segSides, opts) {
          opts = opts || {};
          var sides = segSides || 14;
          if (pts.length < 2) return;
          var base = pos.length / 3;

          // Parallel-transport frame for twist-free organic vessels & coils
          var tang0 = v3Norm(v3Sub(pts[1], pts[0]));
          var ref = Math.abs(tang0[1]) < 0.88 ? [0, 1, 0] : [1, 0, 0];
          var binorm = v3Norm(v3Cross(tang0, ref));
          var norm = v3Norm(v3Cross(binorm, tang0));

          for (var i = 0; i < pts.length; i++) {
            var t = i / (pts.length - 1);
            var p = pts[i];
            var pPrev = pts[Math.max(0, i - 1)];
            var pNext = pts[Math.min(pts.length - 1, i + 1)];
            var tang = v3Norm(v3Sub(pNext, pPrev));

            if (i > 0) {
              binorm = v3Norm(v3Cross(tang, norm));
              if (Math.hypot(binorm[0], binorm[1], binorm[2]) < 1e-4) {
                var alt = Math.abs(tang[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0];
                binorm = v3Norm(v3Cross(tang, alt));
              }
              norm = v3Norm(v3Cross(binorm, tang));
            }

            var rad = typeof radFn === 'function' ? radFn(t, i) : radFn;
            var sqB = opts.scaleB || 1.0;
            for (var s = 0; s <= sides; s++) {
              var ang = (s / sides) * Math.PI * 2;
              var ca = Math.cos(ang), sa = Math.sin(ang) * sqB;
              addVertex(
                p[0] + (norm[0] * ca + binorm[0] * sa) * rad,
                p[1] + (norm[1] * ca + binorm[1] * sa) * rad,
                p[2] + (norm[2] * ca + binorm[2] * sa) * rad
              );
            }
          }

          var stride = sides + 1;
          for (var ii = 0; ii < pts.length - 1; ii++) {
            for (var ss = 0; ss < sides; ss++) {
              var a = base + ii * stride + ss;
              var b = a + 1;
              var cIdx = a + stride;
              var d = cIdx + 1;
              // (N, B, T) is right-handed => (b-a) x (cIdx-a) = B x T = +N (Outward!)
              indices.push(a, b, cIdx, b, d, cIdx);
            }
          }

          if (opts.caps !== false) {
            var rStart = typeof radFn === 'function' ? radFn(0, 0) : radFn;
            var rEnd = typeof radFn === 'function' ? radFn(1, pts.length - 1) : radFn;
            addEllipsoid(pts[0][0], pts[0][1], pts[0][2], rStart, rStart, rStart, 10, 8);
            var lp = pts[pts.length - 1];
            addEllipsoid(lp[0], lp[1], lp[2], rEnd, rEnd, rEnd, 10, 8);
          }
        }

        function addTorus(cx, cy, cz, R, r, segU, segV, tiltX, tiltY) {
          var uN = segU || 40, vN = segV || 14;
          var base = pos.length / 3;
          var cxT = Math.cos(tiltX || 0), sxT = Math.sin(tiltX || 0);
          var cyT = Math.cos(tiltY || 0), syT = Math.sin(tiltY || 0);
          for (var iu = 0; iu <= uN; iu++) {
            var u = (iu / uN) * Math.PI * 2;
            var cu = Math.cos(u), su = Math.sin(u);
            for (var iv = 0; iv <= vN; iv++) {
              var v = (iv / vN) * Math.PI * 2;
              var cv = Math.cos(v), sv = Math.sin(v);
              var lx = (R + r * cv) * cu;
              var ly = r * sv;
              var lz = (R + r * cv) * su;
              var y1 = ly * cxT - lz * sxT;
              var z1 = ly * sxT + lz * cxT;
              var x2 = lx * cyT + z1 * syT;
              var z2 = -lx * syT + z1 * cyT;
              addVertex(cx + x2, cy + y1, cz + z2);
            }
          }
          var stride = vN + 1;
          for (var ui = 0; ui < uN; ui++) {
            for (var vi = 0; vi < vN; vi++) {
              var a = base + ui * stride + vi;
              var b = a + 1;
              var cIdx = a + stride;
              var d = cIdx + 1;
              // (b-a) x (cIdx-a) = (+Y) x (+Z) = +X (Outward!)
              indices.push(a, b, cIdx, b, d, cIdx);
            }
          }
        }

        function build() {
          var vCount = pos.length / 3;
          var norm = new Float32Array(vCount * 3);
          for (var i = 0; i < indices.length; i += 3) {
            var i0 = indices[i] * 3, i1 = indices[i + 1] * 3, i2 = indices[i + 2] * 3;
            var ax = pos[i1] - pos[i0], ay = pos[i1 + 1] - pos[i0 + 1], az = pos[i1 + 2] - pos[i0 + 2];
            var bx = pos[i2] - pos[i0], by = pos[i2 + 1] - pos[i0 + 1], bz = pos[i2 + 2] - pos[i0 + 2];
            var nx = ay * bz - az * by;
            var ny = az * bx - ax * bz;
            var nz = ax * by - ay * bx;
            norm[i0] += nx; norm[i0 + 1] += ny; norm[i0 + 2] += nz;
            norm[i1] += nx; norm[i1 + 1] += ny; norm[i1 + 2] += nz;
            norm[i2] += nx; norm[i2 + 1] += ny; norm[i2 + 2] += nz;
          }
          var vertices = new Float32Array(vCount * 6);
          for (var j = 0; j < vCount; j++) {
            var p3 = j * 3, o = j * 6;
            var nnx = norm[p3], nny = norm[p3 + 1], nnz = norm[p3 + 2];
            var l = Math.hypot(nnx, nny, nnz) || 1;
            vertices[o] = pos[p3];
            vertices[o + 1] = pos[p3 + 1];
            vertices[o + 2] = pos[p3 + 2];
            vertices[o + 3] = nnx / l;
            vertices[o + 4] = nny / l;
            vertices[o + 5] = nnz / l;
          }
          return {
            vertices: vertices,
            indices: new Uint32Array(indices),
            indexCount: indices.length
          };
        }

        return {
          addEllipsoid: addEllipsoid,
          addLoft: addLoft,
          addTube: addTube,
          addTorus: addTorus,
          build: build
        };
      }

      // ======================================================================
      // 4. MUSEUM-GRADE MULTI-PART 3D ANATOMY + VASCULAR TREE + MRI SCAN RING
      // ======================================================================
      function buildVitaLuminaMeshes() {
        var meshes = {};

        // 0. SCULPTED VITRUVIAN CRYSTAL HUMAN BODY (Seamless Deltoids & Craniofacial Relief)
        (function () {
          var b = createMeshBuilder();

          // Sculpted Cranium & Face (brow ridge, nasal bridge, jawline, cheekbones, orbital recesses)
          b.addEllipsoid(0, 1.44, 0.0, 0.242, 0.305, 0.268, 36, 26, function (x, y, z, nx, ny, nz) {
            var jaw = ny < -0.15 ? (1.0 - Math.min(0.32, (-ny - 0.15) * 0.42)) : 1.0;
            var front = Math.max(0, nz);
            var nose = Math.exp(-Math.pow(nx / 0.16, 2)) * Math.exp(-Math.pow((ny + 0.04) / 0.22, 2)) * front * 0.036;
            var brow = Math.exp(-Math.pow((ny - 0.20) / 0.14, 2)) * Math.exp(-Math.pow(nx / 0.65, 2)) * front * 0.016;
            var eyeL = Math.exp(-Math.pow((nx - 0.38) / 0.21, 2) - Math.pow((ny - 0.03) / 0.16, 2)) * front;
            var eyeR = Math.exp(-Math.pow((nx + 0.38) / 0.21, 2) - Math.pow((ny - 0.03) / 0.16, 2)) * front;
            var sockets = (eyeL + eyeR) * 0.022;
            return [x * jaw, y, z * (ny < -0.25 ? 0.90 : 1.0) + nose + brow - sockets];
          });

          // Continuous Anatomical Neck -> Trapezius -> Thorax -> Waist -> Pelvis Loft
          b.addLoft([
            { y: 1.22, rx: 0.118, rzF: 0.120, rzB: 0.124, cz: -0.01 },
            { y: 1.07, rx: 0.132, rzF: 0.126, rzB: 0.134, cz: -0.01 },
            { y: 0.98, rx: 0.285, rzF: 0.155, rzB: 0.162, cz: -0.01 },
            { y: 0.90, rx: 0.485, rzF: 0.215, rzB: 0.205, cz: -0.005 },
            { y: 0.76, rx: 0.565, rzF: 0.278, rzB: 0.255, cz: 0.005 },
            { y: 0.56, rx: 0.525, rzF: 0.312, rzB: 0.276, cz: 0.010 },
            { y: 0.32, rx: 0.470, rzF: 0.298, rzB: 0.264, cz: 0.008 },
            { y: 0.06, rx: 0.422, rzF: 0.270, rzB: 0.244, cz: 0.006 },
            { y: -0.18, rx: 0.395, rzF: 0.256, rzB: 0.238, cz: 0.004 },
            { y: -0.46, rx: 0.432, rzF: 0.268, rzB: 0.258, cz: 0.004 },
            { y: -0.76, rx: 0.486, rzF: 0.282, rzB: 0.288, cz: 0.000 },
            { y: -1.00, rx: 0.450, rzF: 0.256, rzB: 0.268, cz: 0.000 },
            { y: -1.14, rx: 0.280, rzF: 0.165, rzB: 0.175, cz: 0.000 }
          ], 46, function (x, y, z, ct, st) {
            // Subtle sternum depression & dorsal spine furrow for museum sculpture realism
            var mid = Math.exp(-Math.pow(ct / 0.22, 2));
            var chestIndent = (st > 0.25 && y > 0.25 && y < 0.80) ? -0.016 * mid : 0;
            var spineFurrow = (st < -0.25 && y > -0.65 && y < 0.85) ? 0.022 * mid : 0;
            return [x, y, z + chestIndent + spineFurrow];
          });

          // Seamless Sculpted Deltoid Shoulder Caps + Graceful Tapered Arms (dissolve softly at forearm)
          [-1, 1].forEach(function (side) {
            b.addEllipsoid(side * 0.505, 0.81, -0.005, 0.155, 0.165, 0.155, 20, 16);
            b.addTube([
              [side * 0.50, 0.80, -0.005],
              [side * 0.62, 0.52,  0.004],
              [side * 0.67, 0.16,  0.020],
              [side * 0.70, -0.22, 0.048],
              [side * 0.72, -0.46, 0.068]
            ], function (t) {
              return 0.132 * (1.0 - 0.38 * t);
            }, 20, { caps: false });
          });

          // Smooth Upper Thighs (dissolve softly downward via shader holographic fade)
          [-1, 1].forEach(function (side) {
            b.addTube([
              [side * 0.225, -0.88, 0.0],
              [side * 0.235, -1.24, 0.006],
              [side * 0.242, -1.52, 0.012]
            ], function (t) {
              return 0.192 * (1.0 - 0.20 * t);
            }, 22, { caps: false });
          });

          meshes.body = b.build();
        })();

        // 0B. SYSTEMIC VASCULAR TREE (Arterial Aorta/Carotids/Iliacs + Renal/Hepatic Branches + Vena Cava)
        (function () {
          var b = createMeshBuilder();
          // Descending Thoracic -> Abdominal Aorta -> Bilateral Common Iliac Arteries
          b.addTube([
            [0.08, 0.58, -0.02],
            [0.06, 0.36, -0.055],
            [0.03, 0.08, -0.065],
            [0.02, -0.24, -0.065],
            [0.01, -0.56, -0.052]
          ], function (t) { return 0.022 - t * 0.005; }, 12);

          // Left & Right Iliac Bifurcation
          [-1, 1].forEach(function (s) {
            b.addTube([
              [0.01, -0.55, -0.052],
              [s * 0.11, -0.78, -0.035],
              [s * 0.19, -1.06, -0.010]
            ], function (t) { return 0.015 - t * 0.004; }, 10);
          });

          // Carotid & Subclavian Trunks rising toward brain & arms
          b.addTube([[0.03, 0.60, 0.03], [-0.05, 0.92, 0.01], [-0.07, 1.24, -0.01]], 0.011, 10);
          b.addTube([[0.06, 0.61, 0.02], [ 0.06, 0.92, 0.01], [ 0.07, 1.24, -0.01]], 0.011, 10);
          [-1, 1].forEach(function (s) {
            b.addTube([
              [s * 0.05, 0.66, 0.01],
              [s * 0.28, 0.82, 0.01],
              [s * 0.52, 0.72, 0.00],
              [s * 0.64, 0.32, 0.01]
            ], function (t) { return 0.012 - t * 0.004; }, 9);
          });

          // Renal Arteries connecting Aorta directly into both Kidneys
          b.addTube([[0.02, -0.26, -0.068], [-0.14, -0.28, -0.095]], 0.011, 9);
          b.addTube([[0.02, -0.22, -0.068], [ 0.14, -0.22, -0.095]], 0.011, 9);

          // Inferior Vena Cava companion trunk
          b.addTube([
            [-0.035, 0.44, 0.04],
            [-0.045, 0.16, -0.02],
            [-0.045, -0.24, -0.05],
            [-0.040, -0.56, -0.045]
          ], 0.018, 11);

          meshes.vessels = b.build();
        })();

        // 1. HEART — Sculpted 4-Chamber Myocardium + Coronary Arteries + Aortic Arch & 3 Trunks
        (function () {
          var b = createMeshBuilder();
          // Main Ventricular Cone with Anterior Interventricular Sulcus
          b.addEllipsoid(0.055, 0.355, 0.088, 0.118, 0.156, 0.112, 34, 24, function (x, y, z, nx, ny, nz) {
            var tiltX = x + (ny < 0 ? (-ny) * 0.062 : 0);
            var apexTaper = ny < 0 ? (1.0 - (-ny) * 0.45) : (1.0 - ny * 0.10);
            // Anatomical interventricular groove
            var sulcus = Math.exp(-Math.pow((nx - 0.12 + ny * 0.25) / 0.18, 2)) * Math.max(0, nz) * 0.012;
            return [tiltX * apexTaper, y, z * apexTaper - sulcus];
          });
          // Right & Left Atrial Auricles
          b.addEllipsoid(-0.015, 0.445, 0.072, 0.062, 0.065, 0.058, 20, 14);
          b.addEllipsoid(0.095, 0.455, 0.065, 0.054, 0.055, 0.052, 20, 14);

          // Aortic Arch + 3 Supra-Aortic Branches
          b.addTube([
            [0.032, 0.47, 0.078],
            [0.018, 0.58, 0.066],
            [0.078, 0.625, 0.018],
            [0.096, 0.51, -0.032],
            [0.055, 0.28, -0.048]
          ], function (t) { return 0.028 - t * 0.004; }, 16);
          b.addTube([[0.022, 0.60, 0.052], [0.005, 0.69, 0.048]], 0.011, 10);
          b.addTube([[0.050, 0.62, 0.036], [0.048, 0.71, 0.030]], 0.010, 10);
          b.addTube([[0.076, 0.62, 0.016], [0.086, 0.70, 0.008]], 0.010, 10);

          // Pulmonary Trunk bifurcating
          b.addTube([
            [0.045, 0.43, 0.125],
            [0.075, 0.50, 0.105],
            [0.145, 0.50, 0.055]
          ], 0.022, 12);

          // Superior Vena Cava
          b.addTube([
            [-0.036, 0.46, 0.058],
            [-0.046, 0.63, 0.048]
          ], 0.022, 12);

          // Left Anterior Descending (LAD) & Right Coronary Arteries hugging heart surface
          b.addTube([
            [0.045, 0.44, 0.172],
            [0.068, 0.36, 0.192],
            [0.095, 0.27, 0.174],
            [0.115, 0.21, 0.140]
          ], 0.007, 8);
          b.addTube([
            [0.020, 0.43, 0.165],
            [-0.025, 0.35, 0.168],
            [-0.015, 0.27, 0.148]
          ], 0.0065, 8);

          meshes.heart = b.build();
        })();

        // 2. LUNGS — 3-Lobe Right Lung, 2-Lobe Left Lung with Fissures + Cartilage-Ring Trachea & Bronchial Tree
        (function () {
          var b = createMeshBuilder();
          // Trachea with realistic cartilaginous C-rings
          b.addTube([
            [0, 1.00, 0.0],
            [0, 0.86, 0.0],
            [0, 0.68, 0.0]
          ], function (t) {
            return 0.032 + 0.003 * Math.sin(t * 58.0);
          }, 16);
          // Main & Secondary Bronchial Branches
          [-1, 1].forEach(function (s) {
            b.addTube([[0, 0.69, 0.0], [s * 0.14, 0.56, -0.005], [s * 0.21, 0.45, -0.01]], function (t) { return 0.023 - t * 0.008; }, 12);
            b.addTube([[s * 0.14, 0.56, -0.005], [s * 0.22, 0.62, 0.01]], 0.012, 9);
            b.addTube([[s * 0.16, 0.51, -0.008], [s * 0.23, 0.34, 0.01]], 0.011, 9);
          });

          // Right Lung (-X: 3 Lobes carved by horizontal + oblique fissures)
          b.addEllipsoid(-0.205, 0.455, -0.01, 0.172, 0.31, 0.170, 32, 24, function (x, y, z, nx, ny, nz) {
            var topTaper = ny > 0 ? (1.0 - ny * 0.48) : 1.0;
            var baseFlat = ny < -0.52 ? (-0.16 + (y + 0.16) * 0.38) : y;
            var obliq = Math.exp(-Math.pow((ny + 0.12 - nz * 0.45) / 0.11, 2)) * 0.012;
            var horiz = (nz > -0.1) ? Math.exp(-Math.pow((ny - 0.14) / 0.09, 2)) * 0.009 : 0;
            var s = 1.0 - (obliq + horiz) * 3.0;
            return [x * topTaper * s, baseFlat, z * (0.86 + (1 - Math.abs(ny)) * 0.18) * s];
          });

          // Left Lung (+X: 2 Lobes + Deep Anatomical Cardiac Notch)
          b.addEllipsoid(0.205, 0.465, -0.01, 0.166, 0.305, 0.166, 32, 24, function (x, y, z, nx, ny, nz) {
            var topTaper = ny > 0 ? (1.0 - ny * 0.48) : 1.0;
            var notch = (nx < -0.12 && ny < 0.08) ? 0.072 * (-nx) * (1 - Math.abs(ny + 0.24)) : 0;
            var baseFlat = ny < -0.52 ? (-0.15 + (y + 0.15) * 0.38) : y;
            var obliq = Math.exp(-Math.pow((ny + 0.06 - nz * 0.48) / 0.11, 2)) * 0.012;
            var s = 1.0 - obliq * 3.0;
            return [(x * topTaper + notch) * s, baseFlat, z * (0.86 + (1 - Math.abs(ny)) * 0.18) * s];
          });

          meshes.lungs = b.build();
        })();

        // 3. LIVER — Sculpted Right & Left Lobes + Falciform Crease + Inferior Gallbladder
        (function () {
          var b = createMeshBuilder();
          b.addEllipsoid(-0.14, 0.055, 0.075, 0.242, 0.148, 0.145, 34, 24, function (x, y, z, nx, ny, nz) {
            var tRight = Math.max(0, (nx + 1) * 0.5);
            var yScale = 1.0 - Math.pow(tRight, 1.15) * 0.66;
            var zScale = 1.0 - Math.pow(tRight, 1.25) * 0.44;
            var liftY = tRight * 0.062;
            // Falciform ligament crease dividing right & left lobes
            var falci = Math.exp(-Math.pow((tRight - 0.62) / 0.065, 2)) * Math.max(0, nz) * 0.016;
            return [x, y * yScale + liftY, z * zScale - falci];
          });
          // Gallbladder tucked neatly under right lobe
          b.addEllipsoid(-0.16, -0.055, 0.115, 0.028, 0.044, 0.028, 16, 12);
          meshes.liver = b.build();
        })();

        // 4. KIDNEYS — Retroperitoneal Bean Cortex + Adrenal Caps + Bilateral Ureters
        (function () {
          var b = createMeshBuilder();
          [
            { cx: -0.195, cy: -0.275, sign: -1 },
            { cx:  0.195, cy: -0.215, sign:  1 }
          ].forEach(function (k) {
            // Sculpted Renal Cortex with Medial Hilum
            b.addEllipsoid(k.cx, k.cy, -0.10, 0.074, 0.122, 0.064, 26, 20, function (x, y, z, nx, ny) {
              var medial = nx * (-k.sign);
              var indent = medial > 0 ? Math.exp(-ny * ny * 3.8) * medial * 0.042 : 0;
              return [x + indent * k.sign, y, z];
            });
            // Suprarenal (Adrenal) Gland cap atop each kidney
            b.addEllipsoid(k.cx - k.sign * 0.015, k.cy + 0.118, -0.095, 0.044, 0.026, 0.032, 14, 10);
            // Ureter descending gracefully into pelvic bladder level
            b.addTube([
              [k.cx - k.sign * 0.045, k.cy - 0.01, -0.092],
              [k.cx - k.sign * 0.078, k.cy - 0.22, -0.062],
              [k.sign * 0.068, -0.68, -0.018],
              [k.sign * 0.045, -0.82, 0.018]
            ], 0.0115, 10);
          });
          meshes.kidneys = b.build();
        })();

        // 5. PANCREAS — Lobulated Gland Head-Body-Tail + Duodenal C-Loop Framing
        (function () {
          var b = createMeshBuilder();
          b.addTube([
            [-0.105, -0.185, 0.022],
            [-0.035, -0.155, 0.034],
            [ 0.065, -0.125, 0.016],
            [ 0.165, -0.092, -0.016],
            [ 0.255, -0.065, -0.038]
          ], function (t) {
            return (0.056 - t * 0.028) * (0.92 + 0.10 * Math.sin(t * 28.0));
          }, 18, { scaleB: 0.72 });
          // Prominent anterior Pancreatic Duct ridge
          b.addTube([
            [-0.085, -0.175, 0.056],
            [ 0.055, -0.125, 0.048],
            [ 0.225, -0.075, -0.006]
          ], 0.012, 10);
          meshes.pancreas = b.build();
        })();

        // 6. SMALL INTESTINE — Organic Multi-Plane 3D Coiled Loops with Haustral Ripples
        (function () {
          var b = createMeshBuilder();
          var pts = [];
          var steps = 155;
          for (var i = 0; i <= steps; i++) {
            var u = i / steps;
            var y = -0.30 - u * 0.48;
            var env = Math.sin(u * Math.PI) * 0.34 + 0.66;
            var x = Math.sin(u * Math.PI * 8.0) * 0.215 * env;
            var z = 0.068 + Math.cos(u * Math.PI * 16.0) * 0.046 - u * 0.018;
            pts.push([x, y, z]);
          }
          b.addTube(pts, function (t) {
            return 0.035 * (0.94 + 0.08 * Math.sin(t * 95.0));
          }, 14);
          meshes.intestine = b.build();
        })();

        // 7. CORNEAS — Bilateral Eyeballs + Crystalline Corneal Dome + Iris Ring + Optic Nerves
        (function () {
          var b = createMeshBuilder();
          [-1, 1].forEach(function (side) {
            var ex = side * 0.092, ey = 1.445, ez = 0.205;
            b.addEllipsoid(ex, ey, ez, 0.044, 0.044, 0.044, 22, 16);
            b.addEllipsoid(ex, ey, ez + 0.036, 0.029, 0.029, 0.020, 18, 14);
            b.addTorus(ex, ey, ez + 0.040, 0.024, 0.0075, 24, 10, Math.PI * 0.5, 0);
            // Optic nerve trailing back into optic chiasm
            b.addTube([
              [ex, ey, ez - 0.035],
              [side * 0.045, ey - 0.012, ez - 0.135],
              [0.0, ey - 0.018, ez - 0.195]
            ], 0.010, 8);
          });
          meshes.corneas = b.build();
        })();

        // 8. TISSUES — Tri-Leaflet Heart Valve + 7-Pair Ribcage + Spine + Clavicles + Humerus + Pelvis
        (function () {
          var b = createMeshBuilder();
          // Clavicles & Humerus
          [-1, 1].forEach(function (s) {
            b.addTube([
              [s * 0.04, 0.88, 0.155],
              [s * 0.25, 0.925, 0.105],
              [s * 0.49, 0.865, 0.012]
            ], 0.021, 10);
            b.addTube([
              [s * 0.525, 0.82, -0.008],
              [s * 0.635, 0.42,  0.004],
              [s * 0.685, -0.04, 0.028]
            ], function (t) {
              var ep = 0.012 * Math.exp(-Math.pow(t / 0.14, 2));
              return 0.025 + ep;
            }, 11);
          });

          // Sternum (Manubrium + Body)
          b.addTube([[0, 0.87, 0.182], [0, 0.58, 0.222], [0, 0.30, 0.215]], function (t) {
            return 0.030 - t * 0.008;
          }, 12, { scaleB: 0.45 });

          // Dorsal Vertebral Column (Segmented Cervical -> Thoracic -> Lumbar)
          b.addTube([
            [0, 1.12, -0.06],
            [0, 0.82, -0.155],
            [0, 0.42, -0.185],
            [0, -0.05, -0.162],
            [0, -0.52, -0.142],
            [0, -0.84, -0.148]
          ], function (t) {
            return 0.028 + 0.006 * Math.sin(t * 72.0);
          }, 12);

          // 6 Graceful Pairs of 3D Ribcage Arcs
          [0.78, 0.66, 0.54, 0.42, 0.30, 0.18].forEach(function (ry, idx) {
            var rx = 0.41 + Math.sin((idx / 5) * Math.PI) * 0.055;
            var rz = 0.225 + Math.sin((idx / 5) * Math.PI) * 0.030;
            [-1, 1].forEach(function (s) {
              var rPts = [];
              var maxA = idx >= 4 ? Math.PI * 0.78 : Math.PI;
              for (var k = 0; k <= 16; k++) {
                var a = (k / 16) * maxA;
                rPts.push([
                  s * Math.sin(a) * rx,
                  ry - Math.sin(a) * 0.055 - (1 - Math.cos(a)) * 0.035,
                  -Math.cos(a) * rz
                ]);
              }
              b.addTube(rPts, 0.0115, 8);
            });
          });

          // Sculpted Pelvic Iliac Crest Arc
          var pPts = [];
          for (var pk = 0; pk <= 22; pk++) {
            var pa = -0.78 * Math.PI + (pk / 22) * 1.56 * Math.PI;
            pPts.push([Math.sin(pa) * 0.415, -0.77 - Math.cos(pa) * 0.085, Math.cos(pa) * 0.175]);
          }
          b.addTube(pPts, 0.024, 11);

          // Luminous Tri-Leaflet Heart Valve Ring
          b.addTorus(0.055, 0.375, 0.115, 0.058, 0.013, 28, 10, 0.42, 0.32);

          meshes.tissues = b.build();
        })();

        // 9. HOLOGRAPHIC FLOOR PEDESTAL RINGS (Dual Concentric 360° Compass Rings)
        (function () {
          var b = createMeshBuilder();
          b.addTorus(0, -1.56, 0, 0.92, 0.011, 72, 10, 0, 0);
          b.addTorus(0, -1.56, 0, 0.66, 0.007, 56, 8, 0, 0);
          b.addTorus(0, -1.56, 0, 0.38, 0.005, 40, 8, 0, 0);
          meshes.ring = b.build();
        })();

        // 10. VOLUMETRIC DIAGNOSTIC MRI LASER SCAN RING
        (function () {
          var b = createMeshBuilder();
          b.addTorus(0, 0, 0, 0.72, 0.0085, 72, 10, 0, 0);
          b.addTorus(0, 0, 0, 0.68, 0.0035, 64, 8, 0, 0);
          meshes.scanRing = b.build();
        })();

        return meshes;
      }

      // ======================================================================
      // 5. LIVE 3D BIOLUMINESCENT PARTICLE FLOW SIMULATOR (420 GPU PARTICLES)
      //    Particles dynamically route through anatomical vascular & organ paths!
      // ======================================================================
      var PARTICLE_COUNT = 420;
      var PARTICLE_QUAD_VERTS = new Float32Array([
        -1, -1,  1, -1, -1,  1,
        -1,  1,  1, -1,  1,  1
      ]);

      function createParticleSystem() {
        var seeds = [];
        for (var i = 0; i < PARTICLE_COUNT; i++) {
          seeds.push({
            u: Math.random(),
            speed: 0.16 + Math.random() * 0.24,
            lane: i % 10,
            jitterA: (Math.random() - 0.5) * 2.0,
            jitterB: (Math.random() - 0.5) * 2.0,
            size: 0.015 + Math.random() * 0.022,
            phase: Math.random() * Math.PI * 2
          });
        }
        var instanceData = new Float32Array(PARTICLE_COUNT * 8);

        function evalPathPoint(lane, t, phase, jA, jB, selectedId) {
          // Focus mode redirects ~65% of particles into the selected organ's physiological circuit!
          var useFocus = selectedId && (lane < 7);
          if (useFocus) {
            if (selectedId === 'heart') {
              var a = t * Math.PI * 2;
              if (lane < 4) {
                // Blood surging up Aortic Arch and down thoracic aorta
                var y = 0.32 + Math.sin(t * Math.PI) * 0.34 - (t > 0.55 ? (t - 0.55) * 0.75 : 0);
                var x = 0.04 + Math.sin(t * Math.PI) * 0.06 + jA * 0.022;
                var z = 0.08 - t * 0.14 + jB * 0.022;
                return { p: [x, y, z], c: [1.0, 0.34, 0.52], s: 1.25 };
              }
              return {
                p: [0.055 + Math.cos(a + phase) * 0.13, 0.35 + Math.sin(a * 2) * 0.12, 0.09 + Math.sin(a + phase) * 0.12],
                c: [1.0, 0.62, 0.72], s: 1.15
              };
            }
            if (selectedId === 'lungs') {
              var side = (lane % 2 === 0) ? -1 : 1;
              if (t < 0.32) {
                var u0 = t / 0.32;
                return { p: [jA * 0.018, 0.98 - u0 * 0.30, jB * 0.018], c: [0.46, 0.98, 0.95], s: 1.15 };
              }
              var u1 = (t - 0.32) / 0.68;
              var ang = phase + u1 * 3.8;
              var spread = 0.04 + u1 * 0.14;
              return {
                p: [side * (0.14 + u1 * 0.12) + Math.cos(ang) * spread * 0.65, 0.64 - u1 * 0.34 + jA * 0.04, Math.sin(ang) * spread * 0.72],
                c: [0.48, 0.96, 1.0], s: 1.2
              };
            }
            if (selectedId === 'liver') {
              var lx = -0.34 + t * 0.42;
              var ly = 0.04 + Math.sin(t * Math.PI * 2 + phase) * 0.075 + t * 0.05;
              var lz = 0.075 + Math.cos(t * Math.PI * 2 + phase) * 0.08;
              return { p: [lx, ly, lz], c: [1.0, 0.76, 0.28], s: 1.2 };
            }
            if (selectedId === 'kidneys') {
              var ks = (lane % 2 === 0) ? -1 : 1;
              var ky = -0.18 - t * 0.66;
              var kx = ks * (0.175 * (1 - t) + 0.05 * t) + jA * 0.018;
              var kz = -0.10 * (1 - t) + 0.015 * t + jB * 0.016;
              return { p: [kx, ky, kz], c: [0.48, 0.95, 1.0], s: 1.22 };
            }
            if (selectedId === 'pancreas') {
              var px = 0.25 - t * 0.35;
              var py = -0.07 - t * 0.115 + jA * 0.022;
              var pz = -0.03 + Math.sin(t * Math.PI) * 0.07 + jB * 0.020;
              return { p: [px, py, pz], c: [1.0, 0.92, 0.44], s: 1.22 };
            }
            if (selectedId === 'intestine') {
              var iy = -0.30 - t * 0.46;
              var env = Math.sin(t * Math.PI) * 0.34 + 0.66;
              var ix = Math.sin(t * Math.PI * 8.0) * 0.22 * env;
              var iz = 0.075 + Math.cos(t * Math.PI * 16.0) * 0.05;
              return { p: [ix, iy, iz], c: [1.0, 0.74, 0.38], s: 1.18 };
            }
            if (selectedId === 'corneas') {
              var es = (lane % 2 === 0) ? -1 : 1;
              var r = 0.015 + (1 - t) * 0.14;
              var ea = phase + t * 5.0;
              return {
                p: [es * 0.092 + Math.cos(ea) * r * 0.7, 1.445 + Math.sin(ea) * r * 0.7, 0.24 + (1 - t) * 0.24],
                c: [0.65, 0.96, 1.0], s: 1.12
              };
            }
            if (selectedId === 'tissues') {
              var ty = -0.88 + t * 1.85;
              var ta = phase + t * 8.0;
              var tr = 0.36 + 0.14 * Math.sin(ty * 2.2);
              return { p: [Math.cos(ta) * tr, ty, Math.sin(ta) * tr * 0.62], c: [0.46, 0.98, 0.90], s: 1.15 };
            }
          }

          // Default Systemic Circulatory + Peach Blossom Hope Aura Particles
          if (lane < 3) {
            // Descending Aorta & Iliac blood flow
            var sideI = (lane % 2 === 0) ? -1 : 1;
            var ay = 0.56 - t * 1.55;
            var ax = t < 0.68 ? (0.04 + jA * 0.025) : (sideI * ((t - 0.68) / 0.32) * 0.21);
            var az = -0.04 + jB * 0.025;
            return { p: [ax, ay, az], c: [0.98, 0.36, 0.54], s: 1.0 };
          }
          if (lane < 6) {
            // Ascending Vena Cava & Carotid oxygenation flow
            var vy = -0.92 + t * 2.25;
            var vx = -0.04 + Math.sin(t * 6.0 + phase) * 0.06;
            var vz = -0.02 + Math.cos(t * 5.0 + phase) * 0.05;
            return { p: [vx, vy, vz], c: [0.36, 0.94, 0.86], s: 0.95 };
          }
          // Gentle Peach Blossom & Teal Orbiting Hope Motes around the Crystal Figure
          var oa = phase + t * Math.PI * 2;
          var oy = -1.35 + ((t + phase * 0.16) % 1.0) * 3.05;
          var orad = 0.56 + 0.36 * Math.abs(jA);
          var isPeach = (lane % 2 === 0);
          return {
            p: [Math.cos(oa) * orad, oy, Math.sin(oa) * orad * 0.78],
            c: isPeach ? [1.0, 0.72, 0.82] : [0.46, 0.95, 0.90],
            s: 0.85
          };
        }

        function update(dt, timeSec, selectedId, enabled) {
          var visMul = enabled ? 1.0 : 0.0;
          for (var i = 0; i < PARTICLE_COUNT; i++) {
            var s = seeds[i];
            s.u = (s.u + dt * s.speed) % 1.0;
            var res = evalPathPoint(s.lane, s.u, s.phase + timeSec * 0.15, s.jitterA, s.jitterB, selectedId);
            var fade = Math.sin(s.u * Math.PI);
            var twinkle = 0.72 + 0.28 * Math.sin(timeSec * 4.2 + s.phase * 3.0);
            var o = i * 8;
            instanceData[o] = res.p[0];
            instanceData[o + 1] = res.p[1];
            instanceData[o + 2] = res.p[2];
            instanceData[o + 3] = s.size * res.s * (0.65 + 0.35 * fade);
            instanceData[o + 4] = res.c[0];
            instanceData[o + 5] = res.c[1];
            instanceData[o + 6] = res.c[2];
            instanceData[o + 7] = Math.min(0.95, fade * twinkle * 0.88) * visMul;
          }
          return instanceData;
        }

        return { update: update, data: instanceData, count: PARTICLE_COUNT };
      }

      // ======================================================================
      // 6. WEBGPU WGSL SHADERS (PRIMARY) — SUBSURFACE CELLULAR + SCAN + PARTICLES
      //    100% Mobile NaN-Safe (pow(max(v, 0.0001), e)) | Premultiplied Alpha
      // ======================================================================
      var WGSL_MAIN = /* wgsl */`
        struct SceneUniforms {
          viewProj      : mat4x4<f32>,
          camPos_time   : vec4<f32>,
          lightDir_mode : vec4<f32>,
          scanMeta      : vec4<f32>, // x: scanY, y: scanActive, z: unused, w: activeOrgan
          camRight      : vec4<f32>,
          camUp         : vec4<f32>,
        };
        struct ObjectUniforms {
          model     : mat4x4<f32>,
          baseColor : vec4<f32>,
          rimColor  : vec4<f32>,
          params    : vec4<f32>, // x: matType (0=organ,1=glass,2=vessel,3=ring,4=scanRing), y: pulseGlow, z: spec, w: isSelected
          animMeta  : vec4<f32>, // x: organType, y: animIntensity, z: phase1, w: phase2
        };

        @group(0) @binding(0) var<uniform> scene: SceneUniforms;
        @group(1) @binding(0) var<uniform> obj: ObjectUniforms;

        struct VSIn {
          @location(0) pos  : vec3<f32>,
          @location(1) norm : vec3<f32>,
        };
        struct VSOut {
          @builtin(position) clipPos : vec4<f32>,
          @location(0) worldPos      : vec3<f32>,
          @location(1) worldNorm     : vec3<f32>,
          @location(2) localPos      : vec3<f32>,
        };

        fn safeNorm(v: vec3<f32>) -> vec3<f32> {
          let l = length(v);
          return select(vec3<f32>(0.0, 1.0, 0.0), v / l, l > 0.0001);
        }

        fn safePow(b: f32, e: f32) -> f32 {
          return pow(max(b, 0.0001), e);
        }

        @vertex
        fn vs_main(in: VSIn) -> VSOut {
          var p = in.pos;
          let t = scene.camPos_time.w;
          let oType = obj.animMeta.x;
          let amt = obj.animMeta.y;
          let ph1 = obj.animMeta.z;

          if (amt > 0.001) {
            if (oType > 0.5 && oType < 1.5) {
              // 1. HEART: Dual-phase Lub-Dub ventricular twist & systolic squeeze
              let center = vec3<f32>(0.055, 0.355, 0.088);
              let rel = p - center;
              let ventMask = clamp((0.46 - p.y) / 0.24, 0.0, 1.0);
              let beat = ph1 * amt;
              let sqXZ = 1.0 + beat * (0.115 * ventMask - 0.028);
              let sqY = 1.0 + beat * (0.068 - 0.024 * ventMask);
              let twist = beat * 0.15 * ventMask;
              let ct = cos(twist);
              let st = sin(twist);
              let rx = rel.x * sqXZ;
              let rz = rel.z * sqXZ;
              p = center + vec3<f32>(rx * ct - rz * st, rel.y * sqY, rx * st + rz * ct);
            } else if (oType > 1.5 && oType < 2.5) {
              // 2. LUNGS: Smooth physiological inspiration / expiration
              let lungMask = clamp((0.66 - p.y) / 0.24, 0.0, 1.0);
              let breath = (ph1 - 0.35) * amt * lungMask;
              p.x = p.x * (1.0 + breath * 0.12);
              p.z = p.z * (1.0 + breath * 0.14);
              p.y = p.y - breath * 0.048 * clamp((0.52 - p.y) / 0.34, 0.0, 1.0);
            } else if (oType > 2.5 && oType < 3.5) {
              // 3. LIVER: Hepatic sinusoidal perfusion swell & diaphragmatic glide
              let wave = sin(p.x * 12.0 - t * 3.1) * 0.0085 * amt;
              p = p + in.norm * (wave + ph1 * 0.007 * amt);
              p.y = p.y + sin(t * 1.65) * 0.011 * amt;
            } else if (oType > 3.5 && oType < 4.5) {
              // 4. KIDNEYS: Cortical filtration pulse + downward ureter wave
              let isUreter = clamp((-0.36 - p.y) / 0.08, 0.0, 1.0);
              let cortexPulse = ph1 * 0.011 * (1.0 - isUreter);
              let ureterWave = max(0.0, sin(p.y * 24.0 + t * 6.4)) * 0.007 * isUreter;
              p = p + in.norm * (cortexPulse + ureterWave) * amt;
            } else if (oType > 4.5 && oType < 5.5) {
              // 5. PANCREAS: Islet lobular insulin pulse
              let secWave = 0.5 + 0.5 * sin(p.x * 20.0 + t * 4.8);
              p = p + in.norm * (secWave * 0.009 * amt);
            } else if (oType > 5.5 && oType < 6.5) {
              // 6. SMALL INTESTINE: Real 3D peristalsis contraction wave
              let peri = sin(p.y * 28.0 + t * 5.4 + p.x * 6.0);
              let bulge = (0.5 + 0.5 * peri) * 0.013 * amt;
              p = p + in.norm * bulge;
              p.x = p.x + cos(p.y * 18.0 + t * 4.2) * 0.009 * amt;
              p.z = p.z + sin(p.y * 20.0 + t * 4.6) * 0.007 * amt;
            } else if (oType > 6.5 && oType < 7.5) {
              // 7. CORNEAS: Optical focus accommodation
              let frontMask = clamp((p.z - 0.21) / 0.038, 0.0, 1.0);
              p.z = p.z + sin(t * 2.9) * 0.007 * frontMask * amt;
            } else if (oType > 7.5 && oType < 8.5) {
              // 8. TISSUES: Tri-leaflet valve beat + skeletal regeneration wave
              let vDist = length(p - vec3<f32>(0.055, 0.375, 0.115));
              let valveMask = clamp(1.0 - vDist / 0.11, 0.0, 1.0);
              let vPulse = ph1 * 0.015 * valveMask + sin(p.y * 4.5 - t * 3.2) * 0.0035 * (1.0 - valveMask);
              p = p + in.norm * vPulse * amt;
            }
          }

          // Subtle living chest rise on crystal human glass shell
          if (abs(obj.params.x - 1.0) < 0.2) {
            let chest = exp(-pow((p.y - 0.45) / 0.34, 2.0)) * max(p.z, 0.0);
            let gentleBreath = 0.5 - 0.5 * cos(t * 1.65);
            p.z = p.z + chest * 0.022 * gentleBreath;
          }

          let wp = (obj.model * vec4<f32>(p, 1.0)).xyz;
          let wn = safeNorm((obj.model * vec4<f32>(in.norm, 0.0)).xyz);
          var out: VSOut;
          out.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);
          out.worldPos = wp;
          out.worldNorm = wn;
          out.localPos = in.pos;
          return out;
        }

        @fragment
        fn fs_main(in: VSOut) -> @location(0) vec4<f32> {
          let N = safeNorm(in.worldNorm);
          let V = safeNorm(scene.camPos_time.xyz - in.worldPos);
          let L1 = safeNorm(scene.lightDir_mode.xyz);
          let L2 = safeNorm(vec3<f32>(-0.78, 0.32, -0.52));
          let L3 = safeNorm(vec3<f32>(0.05, -0.75, 0.55));
          let t = scene.camPos_time.w;
          let isDark = scene.lightDir_mode.w;

          let matType = obj.params.x;
          let pulseGlow = obj.params.y;
          let specStr = obj.params.z;
          let isSelected = obj.params.w;

          let ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
          let fresnel = safePow(1.0 - ndotv, max(1.0, obj.rimColor.a));

          let diff1 = max(dot(N, L1), 0.0);
          let diff2 = max(dot(N, L2), 0.0) * 0.44;
          let diff3 = max(dot(N, L3), 0.0) * 0.18;
          let hemi = 0.46 + 0.54 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);

          let H1 = safeNorm(L1 + V);
          let spec = safePow(max(dot(N, H1), 0.0), 42.0) * specStr;

          // Procedural Micro-Cellular / Vascular Organic Surface Relief (Zero Texture Files!)
          let lp = in.localPos;
          let microNoise = sin(lp.x * 26.0 + sin(lp.y * 22.0)) * cos(lp.z * 26.0 + cos(lp.x * 18.0));
          let microMod = mix(1.0 + microNoise * 0.06, 1.0, clamp(matType, 0.0, 1.0));

          var col = obj.baseColor.rgb * microMod * (hemi * 0.50 + diff1 * 0.72 + diff2 + diff3);
          col = col + obj.rimColor.rgb * fresnel * (0.48 + isSelected * 0.62 + pulseGlow * 0.38);
          col = col + vec3<f32>(1.0, 0.98, 0.96) * spec;

          // Warm Medical Subsurface Scattering
          if (matType < 0.5) {
            let wrap = clamp((dot(N, L1) + 0.55) / 1.55, 0.0, 1.0);
            let sss = safePow(1.0 - ndotv, 2.2) * wrap * 0.24;
            col = col + obj.rimColor.rgb * sss;
          }

          // Systemic Vascular Tree Pulsatile Blood Wave (matType == 2.0)
          if (abs(matType - 2.0) < 0.25) {
            let vWave = safePow(0.5 + 0.5 * sin(lp.y * 12.0 + t * 7.5), 5.0);
            col = col + vec3<f32>(1.0, 0.42, 0.58) * vWave * 0.55;
          }

          // Volumetric MRI Diagnostic Laser Scan-Plane Intersection Glow!
          let scanY = scene.scanMeta.x;
          let scanActive = scene.scanMeta.y;
          let scanDist = abs(in.worldPos.y - scanY);
          let scanBand = exp(-(scanDist * scanDist) / 0.0028) * scanActive;

          if (abs(matType - 4.0) < 0.25) {
            // The scan ring itself glows brilliantly in Teal-Rose gradient
            let ringGrad = 0.5 + 0.5 * sin(atan2(lp.z, lp.x) * 2.0 + t * 2.4);
            let ringCol = mix(vec3<f32>(0.28, 0.96, 0.88), vec3<f32>(1.0, 0.56, 0.72), ringGrad);
            let rAlpha = obj.baseColor.a * scanActive;
            return vec4<f32>(ringCol * rAlpha, rAlpha);
          }

          // Per-Organ Real-Time Physiological Energy & Flow Shaders
          let oType = obj.animMeta.x;
          let amt = obj.animMeta.y;
          let ph1 = obj.animMeta.z;
          let ph2 = obj.animMeta.w;

          if (amt > 0.001 && matType < 0.5) {
            if (oType > 0.5 && oType < 1.5) {
              let surgePos = 0.20 + ph2 * 0.48;
              let dH = (lp.y - surgePos) / 0.075;
              let aortaWave = exp(-(dH * dH));
              col = col + vec3<f32>(1.0, 0.40, 0.56) * (ph1 * 0.34 + aortaWave * 0.52) * amt;
            } else if (oType > 1.5 && oType < 2.5) {
              let bronDist = length(lp - vec3<f32>(0.0, 0.68, 0.0));
              let dL = (bronDist - ph1 * 0.48) / 0.10;
              let oxyFront = exp(-(dL * dL));
              col = col + vec3<f32>(0.42, 0.98, 1.0) * (oxyFront * 0.54 + ph1 * 0.18) * amt;
            } else if (oType > 2.5 && oType < 3.5) {
              let metBand = safePow(0.5 + 0.5 * sin(lp.x * 16.0 - t * 3.8 + lp.y * 9.0), 4.0);
              col = col + vec3<f32>(1.0, 0.74, 0.30) * metBand * 0.52 * amt;
            } else if (oType > 3.5 && oType < 4.5) {
              let filtWave = safePow(0.5 + 0.5 * sin(lp.y * 24.0 + t * 6.4), 5.0);
              col = col + vec3<f32>(0.46, 0.96, 1.0) * filtWave * 0.66 * amt;
            } else if (oType > 4.5 && oType < 5.5) {
              let islet = safePow(0.5 + 0.5 * sin(lp.x * 34.0 + t * 5.0) * cos(lp.y * 38.0 - t * 3.2), 4.0);
              let duct = safePow(0.5 + 0.5 * sin(lp.x * 16.0 + t * 5.4), 5.0);
              col = col + vec3<f32>(1.0, 0.95, 0.58) * (islet * 0.42 + duct * 0.44) * amt;
            } else if (oType > 5.5 && oType < 6.5) {
              let periGlow = safePow(0.5 + 0.5 * sin(lp.y * 28.0 + t * 5.4 + lp.x * 6.0), 4.0);
              col = col + vec3<f32>(1.0, 0.84, 0.48) * periGlow * 0.48 * amt;
            } else if (oType > 6.5 && oType < 7.5) {
              let eyeDist = length(vec2<f32>(abs(lp.x) - 0.092, lp.y - 1.445));
              let optRing = safePow(0.5 + 0.5 * sin(eyeDist * 115.0 - t * 6.0), 4.0);
              col = col + vec3<f32>(0.72, 0.98, 1.0) * (optRing * 0.68 + 0.18) * amt;
            } else if (oType > 7.5 && oType < 8.5) {
              let regenBand = safePow(0.5 + 0.5 * sin(lp.y * 5.2 - t * 3.5), 5.0);
              let vDist = length(lp - vec3<f32>(0.055, 0.375, 0.115));
              let valveGlow = clamp(1.0 - vDist / 0.11, 0.0, 1.0) * ph1;
              col = col + vec3<f32>(0.42, 1.0, 0.92) * regenBand * 0.48 * amt
                        + vec3<f32>(1.0, 0.66, 0.80) * valveGlow * 0.82 * amt;
            }
          }

          // Add MRI scan-ring shimmer across body & organs
          let scanTint = mix(vec3<f32>(0.16, 0.88, 0.82), vec3<f32>(1.0, 0.58, 0.72), 0.35);
          col = col + scanTint * scanBand * select(0.45, 0.78, abs(matType - 1.0) < 0.2);

          // Alpha & Museum Crystal Hologram Soft Edge Dissolve on Body Shell (matType == 1.0)
          var alpha = obj.baseColor.a;
          if (abs(matType - 1.0) < 0.25) {
            // Smooth holographic fade at lower thighs & forearm tips (zero hard cut lines!)
            let legFade = smoothstep(-1.50, -1.06, lp.y);
            let isArm = smoothstep(0.56, 0.63, abs(lp.x));
            let armFade = mix(1.0, smoothstep(-0.46, -0.02, lp.y), isArm);
            // Subtle architectural precision latitude contour lines on silhouette rim
            let latLine = safePow(0.5 + 0.5 * sin(lp.y * 78.0), 16.0) * fresnel * 0.32;
            let glassEdge = obj.baseColor.a * (0.20 + fresnel * 1.95) + latLine + scanBand * 0.34;
            alpha = clamp(glassEdge * legFade * armFade, 0.0, 0.86);
            // Delicate rose-teal iridescent rim shift
            let irid = mix(obj.rimColor.rgb, vec3<f32>(0.98, 0.64, 0.76), fresnel * 0.35);
            col = mix(col, irid, fresnel * 0.45);
          }

          let finalRgb = clamp(col * mix(1.0, 1.10, isDark), vec3<f32>(0.0), vec3<f32>(1.0));
          alpha = clamp(alpha, 0.0, 1.0);
          return vec4<f32>(finalRgb * alpha, alpha);
        }
      `;

      // WebGPU Instanced Bioluminescent Particle Bokeh Shader
      var WGSL_PARTICLE = /* wgsl */`
        struct SceneUniforms {
          viewProj      : mat4x4<f32>,
          camPos_time   : vec4<f32>,
          lightDir_mode : vec4<f32>,
          scanMeta      : vec4<f32>,
          camRight      : vec4<f32>,
          camUp         : vec4<f32>,
        };
        @group(0) @binding(0) var<uniform> scene: SceneUniforms;

        struct PVSIn {
          @location(0) corner : vec2<f32>,
          @location(1) posSz  : vec4<f32>,
          @location(2) colAlp : vec4<f32>,
        };
        struct PVSOut {
          @builtin(position) clipPos : vec4<f32>,
          @location(0) uv            : vec2<f32>,
          @location(1) colAlp        : vec4<f32>,
        };

        @vertex
        fn vs_part(in: PVSIn) -> PVSOut {
          let worldP = in.posSz.xyz
            + scene.camRight.xyz * (in.corner.x * in.posSz.w)
            + scene.camUp.xyz * (in.corner.y * in.posSz.w);
          var out: PVSOut;
          out.clipPos = scene.viewProj * vec4<f32>(worldP, 1.0);
          out.uv = in.corner;
          out.colAlp = in.colAlp;
          return out;
        }

        @fragment
        fn fs_part(in: PVSOut) -> @location(0) vec4<f32> {
          let d2 = dot(in.uv, in.uv);
          if (d2 > 1.0) { discard; }
          let core = exp(-d2 * 5.2);
          let halo = exp(-d2 * 1.9) * 0.45;
          let glow = clamp(core + halo, 0.0, 1.0);
          let a = glow * in.colAlp.a;
          let rgb = mix(in.colAlp.rgb, vec3<f32>(1.0, 0.99, 0.98), core * 0.65);
          return vec4<f32>(rgb * a, a);
        }
      `;

      // ======================================================================
      // 7. WEBGL2 GLSL ES 3.00 FALLBACK SHADERS (IDENTICAL VISUALS & PARTICLES)
      // ======================================================================
      var GLSL_MAIN_VS = `#version 300 es
        layout(location = 0) in vec3 aPos;
        layout(location = 1) in vec3 aNorm;
        uniform mat4 uViewProj;
        uniform mat4 uModel;
        uniform vec4 uCamPosTime;
        uniform vec4 uParams;
        uniform vec4 uAnimMeta;
        out vec3 vWorldPos;
        out vec3 vWorldNorm;
        out vec3 vLocalPos;

        vec3 safeNorm(vec3 v) {
          float l = length(v);
          return l > 0.0001 ? (v / l) : vec3(0.0, 1.0, 0.0);
        }

        void main() {
          vec3 p = aPos;
          float t = uCamPosTime.w;
          float oType = uAnimMeta.x;
          float amt = uAnimMeta.y;
          float ph1 = uAnimMeta.z;

          if (amt > 0.001) {
            if (oType > 0.5 && oType < 1.5) {
              vec3 center = vec3(0.055, 0.355, 0.088);
              vec3 rel = p - center;
              float ventMask = clamp((0.46 - p.y) / 0.24, 0.0, 1.0);
              float beat = ph1 * amt;
              float sqXZ = 1.0 + beat * (0.115 * ventMask - 0.028);
              float sqY = 1.0 + beat * (0.068 - 0.024 * ventMask);
              float twist = beat * 0.15 * ventMask;
              float ct = cos(twist), st = sin(twist);
              float rx = rel.x * sqXZ, rz = rel.z * sqXZ;
              p = center + vec3(rx * ct - rz * st, rel.y * sqY, rx * st + rz * ct);
            } else if (oType > 1.5 && oType < 2.5) {
              float lungMask = clamp((0.66 - p.y) / 0.24, 0.0, 1.0);
              float breath = (ph1 - 0.35) * amt * lungMask;
              p.x *= (1.0 + breath * 0.12);
              p.z *= (1.0 + breath * 0.14);
              p.y -= breath * 0.048 * clamp((0.52 - p.y) / 0.34, 0.0, 1.0);
            } else if (oType > 2.5 && oType < 3.5) {
              float wave = sin(p.x * 12.0 - t * 3.1) * 0.0085 * amt;
              p += aNorm * (wave + ph1 * 0.007 * amt);
              p.y += sin(t * 1.65) * 0.011 * amt;
            } else if (oType > 3.5 && oType < 4.5) {
              float isUreter = clamp((-0.36 - p.y) / 0.08, 0.0, 1.0);
              float cortexPulse = ph1 * 0.011 * (1.0 - isUreter);
              float ureterWave = max(0.0, sin(p.y * 24.0 + t * 6.4)) * 0.007 * isUreter;
              p += aNorm * (cortexPulse + ureterWave) * amt;
            } else if (oType > 4.5 && oType < 5.5) {
              float secWave = 0.5 + 0.5 * sin(p.x * 20.0 + t * 4.8);
              p += aNorm * (secWave * 0.009 * amt);
            } else if (oType > 5.5 && oType < 6.5) {
              float peri = sin(p.y * 28.0 + t * 5.4 + p.x * 6.0);
              p += aNorm * ((0.5 + 0.5 * peri) * 0.013 * amt);
              p.x += cos(p.y * 18.0 + t * 4.2) * 0.009 * amt;
              p.z += sin(p.y * 20.0 + t * 4.6) * 0.007 * amt;
            } else if (oType > 6.5 && oType < 7.5) {
              float frontMask = clamp((p.z - 0.21) / 0.038, 0.0, 1.0);
              p.z += sin(t * 2.9) * 0.007 * frontMask * amt;
            } else if (oType > 7.5 && oType < 8.5) {
              float vDist = length(p - vec3(0.055, 0.375, 0.115));
              float valveMask = clamp(1.0 - vDist / 0.11, 0.0, 1.0);
              float vPulse = ph1 * 0.015 * valveMask + sin(p.y * 4.5 - t * 3.2) * 0.0035 * (1.0 - valveMask);
              p += aNorm * vPulse * amt;
            }
          }

          if (abs(uParams.x - 1.0) < 0.2) {
            float chest = exp(-pow((p.y - 0.45) / 0.34, 2.0)) * max(p.z, 0.0);
            float gentleBreath = 0.5 - 0.5 * cos(t * 1.65);
            p.z += chest * 0.022 * gentleBreath;
          }

          vec4 wp = uModel * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          vWorldNorm = safeNorm((uModel * vec4(aNorm, 0.0)).xyz);
          vLocalPos = aPos;
          gl_Position = uViewProj * wp;
        }`;

      var GLSL_MAIN_FS = `#version 300 es
        precision highp float;
        in vec3 vWorldPos;
        in vec3 vWorldNorm;
        in vec3 vLocalPos;
        out vec4 fragColor;
        uniform vec4 uCamPosTime;
        uniform vec4 uLightDirMode;
        uniform vec4 uScanMeta;
        uniform vec4 uBaseColor;
        uniform vec4 uRimColor;
        uniform vec4 uParams;
        uniform vec4 uAnimMeta;

        vec3 safeNorm(vec3 v) {
          float l = length(v);
          return l > 0.0001 ? (v / l) : vec3(0.0, 1.0, 0.0);
        }
        float safePow(float b, float e) {
          return pow(max(b, 0.0001), e);
        }

        void main() {
          vec3 N = safeNorm(vWorldNorm);
          vec3 V = safeNorm(uCamPosTime.xyz - vWorldPos);
          vec3 L1 = safeNorm(uLightDirMode.xyz);
          vec3 L2 = safeNorm(vec3(-0.78, 0.32, -0.52));
          vec3 L3 = safeNorm(vec3(0.05, -0.75, 0.55));
          float t = uCamPosTime.w;
          float isDark = uLightDirMode.w;

          float matType = uParams.x;
          float pulseGlow = uParams.y;
          float specStr = uParams.z;
          float isSelected = uParams.w;

          float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
          float fresnel = safePow(1.0 - ndotv, max(1.0, uRimColor.a));

          float diff1 = max(dot(N, L1), 0.0);
          float diff2 = max(dot(N, L2), 0.0) * 0.44;
          float diff3 = max(dot(N, L3), 0.0) * 0.18;
          float hemi = 0.46 + 0.54 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);

          vec3 H1 = safeNorm(L1 + V);
          float spec = safePow(max(dot(N, H1), 0.0), 42.0) * specStr;

          vec3 lp = vLocalPos;
          float microNoise = sin(lp.x * 26.0 + sin(lp.y * 22.0)) * cos(lp.z * 26.0 + cos(lp.x * 18.0));
          float microMod = mix(1.0 + microNoise * 0.06, 1.0, clamp(matType, 0.0, 1.0));

          vec3 col = uBaseColor.rgb * microMod * (hemi * 0.50 + diff1 * 0.72 + diff2 + diff3);
          col += uRimColor.rgb * fresnel * (0.48 + isSelected * 0.62 + pulseGlow * 0.38);
          col += vec3(1.0, 0.98, 0.96) * spec;

          if (matType < 0.5) {
            float wrap = clamp((dot(N, L1) + 0.55) / 1.55, 0.0, 1.0);
            float sss = safePow(1.0 - ndotv, 2.2) * wrap * 0.24;
            col += uRimColor.rgb * sss;
          }

          if (abs(matType - 2.0) < 0.25) {
            float vWave = safePow(0.5 + 0.5 * sin(lp.y * 12.0 + t * 7.5), 5.0);
            col += vec3(1.0, 0.42, 0.58) * vWave * 0.55;
          }

          float scanY = uScanMeta.x;
          float scanActive = uScanMeta.y;
          float scanDist = abs(vWorldPos.y - scanY);
          float scanBand = exp(-(scanDist * scanDist) / 0.0028) * scanActive;

          if (abs(matType - 4.0) < 0.25) {
            float ringGrad = 0.5 + 0.5 * sin(atan(lp.z, lp.x) * 2.0 + t * 2.4);
            vec3 ringCol = mix(vec3(0.28, 0.96, 0.88), vec3(1.0, 0.56, 0.72), ringGrad);
            float rAlpha = uBaseColor.a * scanActive;
            fragColor = vec4(ringCol * rAlpha, rAlpha);
            return;
          }

          float oType = uAnimMeta.x;
          float amt = uAnimMeta.y;
          float ph1 = uAnimMeta.z;
          float ph2 = uAnimMeta.w;

          if (amt > 0.001 && matType < 0.5) {
            if (oType > 0.5 && oType < 1.5) {
              float surgePos = 0.20 + ph2 * 0.48;
              float dH = (lp.y - surgePos) / 0.075;
              float aortaWave = exp(-(dH * dH));
              col += vec3(1.0, 0.40, 0.56) * (ph1 * 0.34 + aortaWave * 0.52) * amt;
            } else if (oType > 1.5 && oType < 2.5) {
              float bronDist = length(lp - vec3(0.0, 0.68, 0.0));
              float dL = (bronDist - ph1 * 0.48) / 0.10;
              float oxyFront = exp(-(dL * dL));
              col += vec3(0.42, 0.98, 1.0) * (oxyFront * 0.54 + ph1 * 0.18) * amt;
            } else if (oType > 2.5 && oType < 3.5) {
              float metBand = safePow(0.5 + 0.5 * sin(lp.x * 16.0 - t * 3.8 + lp.y * 9.0), 4.0);
              col += vec3(1.0, 0.74, 0.30) * metBand * 0.52 * amt;
            } else if (oType > 3.5 && oType < 4.5) {
              float filtWave = safePow(0.5 + 0.5 * sin(lp.y * 24.0 + t * 6.4), 5.0);
              col += vec3(0.46, 0.96, 1.0) * filtWave * 0.66 * amt;
            } else if (oType > 4.5 && oType < 5.5) {
              float islet = safePow(0.5 + 0.5 * sin(lp.x * 34.0 + t * 5.0) * cos(lp.y * 38.0 - t * 3.2), 4.0);
              float duct = safePow(0.5 + 0.5 * sin(lp.x * 16.0 + t * 5.4), 5.0);
              col += vec3(1.0, 0.95, 0.58) * (islet * 0.42 + duct * 0.44) * amt;
            } else if (oType > 5.5 && oType < 6.5) {
              float periGlow = safePow(0.5 + 0.5 * sin(lp.y * 28.0 + t * 5.4 + lp.x * 6.0), 4.0);
              col += vec3(1.0, 0.84, 0.48) * periGlow * 0.48 * amt;
            } else if (oType > 6.5 && oType < 7.5) {
              float eyeDist = length(vec2(abs(lp.x) - 0.092, lp.y - 1.445));
              float optRing = safePow(0.5 + 0.5 * sin(eyeDist * 115.0 - t * 6.0), 4.0);
              col += vec3(0.72, 0.98, 1.0) * (optRing * 0.68 + 0.18) * amt;
            } else if (oType > 7.5 && oType < 8.5) {
              float regenBand = safePow(0.5 + 0.5 * sin(lp.y * 5.2 - t * 3.5), 5.0);
              float vDist = length(lp - vec3(0.055, 0.375, 0.115));
              float valveGlow = clamp(1.0 - vDist / 0.11, 0.0, 1.0) * ph1;
              col += vec3(0.42, 1.0, 0.92) * regenBand * 0.48 * amt
                   + vec3(1.0, 0.66, 0.80) * valveGlow * 0.82 * amt;
            }
          }

          vec3 scanTint = mix(vec3(0.16, 0.88, 0.82), vec3(1.0, 0.58, 0.72), 0.35);
          col += scanTint * scanBand * (abs(matType - 1.0) < 0.2 ? 0.78 : 0.45);

          float alpha = uBaseColor.a;
          if (abs(matType - 1.0) < 0.25) {
            float legFade = smoothstep(-1.50, -1.06, lp.y);
            float isArm = smoothstep(0.56, 0.63, abs(lp.x));
            float armFade = mix(1.0, smoothstep(-0.46, -0.02, lp.y), isArm);
            float latLine = safePow(0.5 + 0.5 * sin(lp.y * 78.0), 16.0) * fresnel * 0.32;
            float glassEdge = uBaseColor.a * (0.20 + fresnel * 1.95) + latLine + scanBand * 0.34;
            alpha = clamp(glassEdge * legFade * armFade, 0.0, 0.86);
            vec3 irid = mix(uRimColor.rgb, vec3(0.98, 0.64, 0.76), fresnel * 0.35);
            col = mix(col, irid, fresnel * 0.45);
          }

          vec3 finalRgb = clamp(col * mix(1.0, 1.10, isDark), 0.0, 1.0);
          alpha = clamp(alpha, 0.0, 1.0);
          fragColor = vec4(finalRgb * alpha, alpha);
        }`;

      var GLSL_PART_VS = `#version 300 es
        layout(location = 0) in vec2 aCorner;
        layout(location = 1) in vec4 aPosSz;
        layout(location = 2) in vec4 aColAlp;
        uniform mat4 uViewProj;
        uniform vec4 uCamRight;
        uniform vec4 uCamUp;
        out vec2 vUv;
        out vec4 vColAlp;
        void main() {
          vec3 wp = aPosSz.xyz
            + uCamRight.xyz * (aCorner.x * aPosSz.w)
            + uCamUp.xyz * (aCorner.y * aPosSz.w);
          vUv = aCorner;
          vColAlp = aColAlp;
          gl_Position = uViewProj * vec4(wp, 1.0);
        }`;

      var GLSL_PART_FS = `#version 300 es
        precision highp float;
        in vec2 vUv;
        in vec4 vColAlp;
        out vec4 fragColor;
        void main() {
          float d2 = dot(vUv, vUv);
          if (d2 > 1.0) discard;
          float core = exp(-d2 * 5.2);
          float halo = exp(-d2 * 1.9) * 0.45;
          float glow = clamp(core + halo, 0.0, 1.0);
          float a = glow * vColAlp.a;
          vec3 rgb = mix(vColAlp.rgb, vec3(1.0, 0.99, 0.98), core * 0.65);
          fragColor = vec4(rgb * a, a);
        }`;

      // ======================================================================
      // 8. LIVE SYNCHRONIZED CLINICAL TELEMETRY WAVEFORM SCOPE (2D CANVAS)
      // ======================================================================
      function createTelemetryMonitor(canvasEl) {
        var ctx = canvasEl ? canvasEl.getContext('2d') : null;
        var w = 280, h = 76;

        function resize() {
          if (!canvasEl || !ctx) return;
          var r = canvasEl.getBoundingClientRect();
          w = Math.max(180, Math.round(r.width || 280));
          h = Math.max(60, Math.round(r.height || 76));
          var dpr = Math.min(window.devicePixelRatio || 1, 2);
          canvasEl.width = Math.round(w * dpr);
          canvasEl.height = Math.round(h * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        resize();
        window.addEventListener('resize', resize, { passive: true });

        function sampleWave(organId, xNorm, t) {
          var phase = (xNorm * 2.2 - t * 0.95) % 1.0;
          if (phase < 0) phase += 1.0;

          if (!organId || organId === 'heart' || organId === 'tissues') {
            // Authentic P-QRS-T Electrocardiogram Waveform
            var p = 0.14 * Math.exp(-Math.pow((phase - 0.16) / 0.032, 2));
            var q = -0.14 * Math.exp(-Math.pow((phase - 0.27) / 0.012, 2));
            var r = 0.88 * Math.exp(-Math.pow((phase - 0.30) / 0.014, 2));
            var s = -0.26 * Math.exp(-Math.pow((phase - 0.335) / 0.014, 2));
            var tw = 0.26 * Math.exp(-Math.pow((phase - 0.54) / 0.055, 2));
            return p + q + r + s + tw;
          }
          if (organId === 'lungs') {
            return 0.52 * Math.sin(xNorm * 8.0 - t * 2.1) + 0.16 * Math.sin(xNorm * 16.0 - t * 4.2);
          }
          if (organId === 'liver') {
            return 0.38 * Math.sin(xNorm * 10.0 - t * 2.8) + 0.22 * Math.cos(xNorm * 21.0 - t * 4.5);
          }
          if (organId === 'kidneys') {
            var pulse = Math.pow(0.5 + 0.5 * Math.sin(xNorm * 14.0 - t * 4.6), 3.0);
            return -0.25 + pulse * 0.82;
          }
          if (organId === 'pancreas') {
            var burst = Math.exp(-Math.pow((phase - 0.4) / 0.08, 2)) * Math.sin(phase * 60.0);
            return 0.65 * burst + 0.12 * Math.sin(xNorm * 12.0 - t * 3.0);
          }
          if (organId === 'intestine') {
            return 0.44 * Math.sin(xNorm * 14.0 - t * 3.8) * (0.65 + 0.35 * Math.cos(xNorm * 4.5 - t * 1.4));
          }
          if (organId === 'corneas') {
            var d = xNorm - 0.5;
            return 0.62 * Math.cos(d * 28.0 - t * 5.2) * Math.exp(-d * d * 7.5);
          }
          return 0.35 * Math.sin(xNorm * 10.0 - t * 2.5);
        }

        function draw(timeSec, organId, isDark, accentHex) {
          if (!ctx) return;
          ctx.clearRect(0, 0, w, h);

          // Precision subtle clinical grid
          ctx.strokeStyle = isDark ? 'rgba(94, 234, 212, 0.09)' : 'rgba(36, 120, 112, 0.10)';
          ctx.lineWidth = 1;
          for (var gx = 20; gx < w; gx += 24) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
          }
          ctx.beginPath(); ctx.moveTo(0, h * 0.58); ctx.lineTo(w, h * 0.58); ctx.stroke();

          var strokeCol = accentHex || (isDark ? '#5eead4' : '#247870');
          var baseY = h * 0.60;
          var amp = h * 0.42;

          // Soft under-curve glow fill
          ctx.beginPath();
          var steps = 96;
          for (var i = 0; i <= steps; i++) {
            var u = i / steps;
            var x = u * w;
            var y = baseY - sampleWave(organId, u, timeSec) * amp;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = strokeCol;
          ctx.lineWidth = 2.1;
          ctx.lineJoin = 'round';
          ctx.shadowColor = strokeCol;
          ctx.shadowBlur = isDark ? 10 : 6;
          ctx.stroke();

          // Live glowing cursor dot at right leading edge
          var endY = baseY - sampleWave(organId, 1.0, timeSec) * amp;
          ctx.shadowBlur = 12;
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(w - 4, endY, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }

        return { draw: draw, resize: resize };
      }

      // ======================================================================
      // 9. VITA-LUMINA 3D ENGINE CONTROLLER (EXPOSED ON window.RJCLOUD_ANATOMY_3D)
      // ======================================================================
      function mountVitaLumina(options) {
        var hostEl = options.hostEl;
        var FOV_RAD = 38 * Math.PI / 180;
        var TAN_HALF_Y = Math.tan(FOV_RAD * 0.5);

        var state = {
          selectedOrganId: null,
          isSoloMode: false,
          isDark: Boolean(options.isDark),
          showScan: true,
          showVessels: true,
          showParticles: true,
          yaw: 0.14,
          pitch: 0.05,
          targetYaw: 0.14,
          targetPitch: 0.05,
          camDist: 4.95,
          targetCamDist: 4.95,
          lookAt: [0.0, 0.06, 0.0],
          targetLookAt: [0.0, 0.06, 0.0],
          aspect: 0.85,
          organAlpha: {},
          organScale: {},
          organAnimBlend: {},
          destroyed: false
        };

        EIGHT_ORGANS.forEach(function (o) {
          state.organAlpha[o.id] = o.id === 'tissues' ? 0.36 : 0.95;
          state.organScale[o.id] = 1.0;
          state.organAnimBlend[o.id] = o.id === 'heart' || o.id === 'lungs' ? 0.25 : 0.0;
        });

        function findOrgan(id) {
          for (var i = 0; i < EIGHT_ORGANS.length; i++) {
            if (EIGHT_ORGANS[i].id === id) return EIGHT_ORGANS[i];
          }
          return null;
        }

        function computeFullBodyDist(aspect) {
          var safeAsp = Math.max(0.32, aspect || 0.8);
          var tanX = TAN_HALF_Y * safeAsp;
          var fitH = 1.88 / TAN_HALF_Y;
          var fitW = 1.02 / tanX;
          return Math.max(fitH, fitW) + 0.22;
        }

        function computeCameraGoal(alignYaw) {
          var organ = findOrgan(state.selectedOrganId);
          var fullDist = computeFullBodyDist(state.aspect);
          var tanX = TAN_HALF_Y * Math.max(0.32, state.aspect);

          if (organ) {
            state.targetLookAt = organ.focusPos.slice();
            var minW = (organ.focusRadius * 1.95) / tanX + 0.45;
            var targetD = state.isSoloMode ? organ.camDist * 0.90 : Math.min(fullDist * 0.86, organ.camDist * 1.15);
            state.targetCamDist = Math.min(fullDist, Math.max(targetD, minW));
            if (alignYaw) {
              state.targetYaw += wrapAngleDiff(state.targetYaw, organ.idealYaw);
              state.targetPitch = 0.06;
            }
          } else {
            state.targetLookAt = [0.0, 0.06, 0.0];
            state.targetCamDist = fullDist;
            if (alignYaw) {
              state.targetYaw += wrapAngleDiff(state.targetYaw, 0.0);
              state.targetPitch = 0.05;
            }
          }
        }

        function syncAspect() {
          var r = hostEl.getBoundingClientRect();
          var w = Math.max(160, r.width || 360);
          var h = Math.max(280, r.height || 520);
          state.aspect = w / h;
          computeCameraGoal(false);
          return { w: w, h: h };
        }
        syncAspect();
        state.camDist = state.targetCamDist;
        state.lookAt = state.targetLookAt.slice();

        function getCamVectors() {
          var cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
          var sy = Math.sin(state.yaw), cy = Math.cos(state.yaw);
          var target = state.lookAt;
          var eye = [
            target[0] + state.camDist * cp * sy,
            target[1] + state.camDist * sp,
            target[2] + state.camDist * cp * cy
          ];
          return { eye: eye, target: target };
        }

        function computePhysioPhases(organId, timeSec) {
          if (organId === 'heart' || organId === 'tissues') {
            var cyc = (timeSec * 1.20) % 1.0;
            var lub = Math.exp(-Math.pow((cyc - 0.14) / 0.052, 2));
            var dub = Math.exp(-Math.pow((cyc - 0.31) / 0.062, 2)) * 0.62;
            return [Math.min(1.0, lub + dub), cyc];
          }
          if (organId === 'lungs') {
            var cycL = (timeSec * 0.25) % 1.0;
            return [0.5 - 0.5 * Math.cos(cycL * Math.PI * 2), cycL];
          }
          if (organId === 'liver') {
            return [0.5 + 0.5 * Math.sin(timeSec * 2.4), (timeSec * 0.45) % 1.0];
          }
          if (organId === 'kidneys') {
            return [0.5 + 0.5 * Math.sin(timeSec * 3.1), (timeSec * 0.72) % 1.0];
          }
          return [0.5 + 0.5 * Math.sin(timeSec * 2.6), (timeSec * 0.5) % 1.0];
        }

        function stepSim(dt) {
          var ease = 1 - Math.exp(-dt * 7.2);
          state.yaw += (state.targetYaw - state.yaw) * ease;
          state.pitch += (state.targetPitch - state.pitch) * ease;
          state.camDist += (state.targetCamDist - state.camDist) * ease;
          for (var k = 0; k < 3; k++) {
            state.lookAt[k] += (state.targetLookAt[k] - state.lookAt[k]) * ease;
          }

          var hasSel = Boolean(state.selectedOrganId);
          for (var i = 0; i < EIGHT_ORGANS.length; i++) {
            var o = EIGHT_ORGANS[i];
            var isSel = o.id === state.selectedOrganId;
            var targetA = 0.96;
            if (!hasSel) {
              targetA = o.id === 'tissues' ? 0.34 : 0.94;
            } else if (isSel) {
              targetA = 1.0;
            } else {
              targetA = state.isSoloMode ? 0.0 : 0.14;
            }
            state.organAlpha[o.id] += (targetA - state.organAlpha[o.id]) * (1 - Math.exp(-dt * 8.2));

            // Keep gentle living heartbeat/breath in overview; full power when selected!
            var idleAnim = (!hasSel && (o.id === 'heart' || o.id === 'lungs')) ? 0.28 : 0.0;
            var targetAnim = isSel ? 1.0 : idleAnim;
            state.organAnimBlend[o.id] += (targetAnim - state.organAnimBlend[o.id]) * (1 - Math.exp(-dt * 6.5));

            var targetS = isSel ? 1.06 : 1.0;
            state.organScale[o.id] += (targetS - state.organScale[o.id]) * (1 - Math.exp(-dt * 8.8));
          }
        }

        function buildRenderList(timeSec, scanY) {
          var opaque = [];
          var transparent = [];
          var cam = getCamVectors();

          // Floor holographic 360° compass pedestal rings
          transparent.push({
            key: 'ring',
            model: mat4Id(),
            baseColor: state.isDark ? [0.36, 0.92, 0.84, 0.28] : [0.14, 0.47, 0.44, 0.26],
            rimColor: [0.56, 0.98, 0.92, 1.4],
            params: [3.0, 0.2, 0.25, 0.0],
            animMeta: [0.0, 0.0, 0.0, 0.0],
            distSq: 999
          });

          // Systemic Arterial & Venous Vascular Tree
          if (state.showVessels) {
            var vAlpha = state.selectedOrganId ? (state.isSoloMode ? 0.08 : 0.26) : 0.68;
            transparent.push({
              key: 'vessels',
              model: mat4Id(),
              baseColor: [0.80, 0.18, 0.34, vAlpha],
              rimColor: [1.0, 0.56, 0.72, 1.8],
              params: [2.0, 0.25, 0.42, 0.0],
              animMeta: [0.0, 0.0, 0.0, 0.0],
              distSq: 8.0
            });
          }

          // All 8 Multi-Part Organs
          for (var i = 0; i < EIGHT_ORGANS.length; i++) {
            var o = EIGHT_ORGANS[i];
            var alpha = state.organAlpha[o.id];
            if (alpha < 0.012) continue;
            var isSel = o.id === state.selectedOrganId;
            var sc = state.organScale[o.id];
            var model = sc === 1.0 ? mat4Id() : mat4ScaleAbout(o.focusPos, sc, sc, sc);
            var animBlend = state.organAnimBlend[o.id] || 0.0;
            var ph = computePhysioPhases(o.id, timeSec);
            var pulse = isSel ? (0.40 + 0.45 * ph[0]) : 0.0;
            var d = v3Sub(o.focusPos, cam.eye);
            var item = {
              key: o.id,
              model: model,
              baseColor: [o.baseColor[0], o.baseColor[1], o.baseColor[2], alpha],
              rimColor: [o.rimColor[0], o.rimColor[1], o.rimColor[2], isSel ? 1.9 : 2.5],
              params: [0.0, pulse, isSel ? 0.68 : 0.38, isSel ? 1.0 : 0.0],
              animMeta: [o.animType, animBlend, ph[0], ph[1]],
              distSq: v3Dot(d, d)
            };
            if (alpha >= 0.92) opaque.push(item);
            else transparent.push(item);
          }

          // Translucent Sculpted Crystal Human Body Shell (Always rendered over internal organs)
          var bodyOp = (state.selectedOrganId && state.isSoloMode)
            ? (state.isDark ? 0.09 : 0.10)
            : (state.isDark ? 0.25 : 0.27);
          transparent.push({
            key: 'body',
            model: mat4Id(),
            baseColor: state.isDark ? [0.46, 0.74, 0.92, bodyOp] : [0.34, 0.56, 0.68, bodyOp],
            rimColor: state.isDark ? [0.42, 0.94, 0.88, 2.1] : [0.16, 0.54, 0.52, 2.1],
            params: [1.0, 0.0, 0.52, 0.0],
            animMeta: [0.0, 0.0, 0.0, 0.0],
            distSq: -1
          });

          // Volumetric MRI Diagnostic Laser Scan Ring
          if (state.showScan) {
            transparent.push({
              key: 'scanRing',
              model: mat4TranslateY(scanY),
              baseColor: [0.32, 0.95, 0.88, 0.64],
              rimColor: [1.0, 0.62, 0.76, 1.2],
              params: [4.0, 0.6, 0.5, 0.0],
              animMeta: [0.0, 0.0, 0.0, 0.0],
              distSq: -2
            });
          }

          transparent.sort(function (a, b) { return b.distSq - a.distSq; });
          return { opaque: opaque, transparent: transparent };
        }

        // 3D Tap Picking
        function pickOrganAt(clientX, clientY) {
          var rect = hostEl.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return null;
          var cxClick = clientX - rect.left;
          var cyClick = clientY - rect.top;
          var cam = getCamVectors();
          var proj = mat4Persp(FOV_RAD, rect.width / Math.max(1, rect.height), 0.1, 24.0, false);
          var look = mat4LookAt(cam.eye, cam.target, [0, 1, 0]);
          var vp = mat4Mul(proj, look.mat);

          var bestId = null, bestDist = Infinity;
          for (var i = 0; i < EIGHT_ORGANS.length; i++) {
            var o = EIGHT_ORGANS[i];
            if (o.id === 'tissues' || state.organAlpha[o.id] < 0.08) continue;
            var p = o.focusPos;
            var x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12];
            var y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13];
            var w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
            if (w <= 0.05) continue;
            var sx = (x / w * 0.5 + 0.5) * rect.width;
            var sy = (0.5 - y / w * 0.5) * rect.height;
            var dPx = Math.hypot(cxClick - sx, cyClick - sy);
            var hitR = Math.max(24, (o.focusRadius / Math.max(1.2, w)) * rect.height * 0.88);
            if (dPx <= hitR && dPx < bestDist) {
              bestDist = dPx;
              bestId = o.id;
            }
          }
          return bestId;
        }

        // Pointer 360° Drag (Touch pan-y Safe + Mouse Pitch + Wheel Zoom)
        var ptr = { active: false, id: null, type: 'mouse', sx: 0, sy: 0, lx: 0, ly: 0, moved: 0, captured: false, dragging: false };
        hostEl.style.cursor = 'grab';
        hostEl.style.touchAction = 'pan-y';

        hostEl.addEventListener('pointerdown', function (e) {
          if (e.button !== undefined && e.button !== 0) return;
          ptr.active = true; ptr.id = e.pointerId; ptr.type = e.pointerType || 'mouse';
          ptr.sx = ptr.lx = e.clientX; ptr.sy = ptr.ly = e.clientY;
          ptr.moved = 0; ptr.captured = false; ptr.dragging = false;
          if (ptr.type !== 'touch' && hostEl.setPointerCapture) {
            try { hostEl.setPointerCapture(e.pointerId); ptr.captured = true; } catch (_) {}
          }
        });

        hostEl.addEventListener('pointermove', function (e) {
          if (!ptr.active || e.pointerId !== ptr.id) return;
          var dx = e.clientX - ptr.lx;
          var dy = e.clientY - ptr.ly;
          var tx = e.clientX - ptr.sx;
          var ty = e.clientY - ptr.sy;
          ptr.moved += Math.hypot(dx, dy);

          if (ptr.type === 'touch' && !ptr.captured) {
            if (Math.abs(tx) > 7 && Math.abs(tx) > Math.abs(ty) * 1.1) {
              ptr.captured = true; ptr.dragging = true;
              hostEl.style.cursor = 'grabbing';
              if (hostEl.setPointerCapture) { try { hostEl.setPointerCapture(e.pointerId); } catch (_) {} }
            } else if (Math.abs(ty) > 10 && Math.abs(ty) > Math.abs(tx) * 1.2) {
              ptr.active = false; ptr.dragging = false;
              return;
            }
          }

          if (ptr.moved > 5) {
            ptr.dragging = true;
            hostEl.style.cursor = 'grabbing';
          }
          if (ptr.dragging) {
            state.targetYaw -= dx * 0.0092;
            if (ptr.type !== 'touch') {
              state.targetPitch = Math.max(-0.68, Math.min(0.76, state.targetPitch + dy * 0.0068));
            }
          }
          ptr.lx = e.clientX; ptr.ly = e.clientY;
        });

        function onPtrEnd(e) {
          if (!ptr.active || e.pointerId !== ptr.id) return;
          var wasTap = !ptr.dragging && ptr.moved < 8 && e.type === 'pointerup';
          ptr.active = false; ptr.dragging = false;
          hostEl.style.cursor = 'grab';
          if (ptr.captured && hostEl.releasePointerCapture) {
            try { hostEl.releasePointerCapture(e.pointerId); } catch (_) {}
          }
          ptr.captured = false;
          if (wasTap && e && typeof e.clientX === 'number') {
            var hitId = pickOrganAt(e.clientX, e.clientY);
            if (hitId && options.onSelectOrgan) {
              options.onSelectOrgan(hitId);
            }
          }
        }
        hostEl.addEventListener('pointerup', onPtrEnd);
        hostEl.addEventListener('pointercancel', onPtrEnd);

        hostEl.addEventListener('wheel', function (e) {
          e.preventDefault();
          state.targetCamDist = Math.max(1.55, Math.min(6.4, state.targetCamDist + e.deltaY * 0.0022));
        }, { passive: false });

        var particles = createParticleSystem();
        var meshes = buildVitaLuminaMeshes();
        var onFrameCb = typeof options.onFrame === 'function' ? options.onFrame : null;

        function createFreshCanvas() {
          hostEl.innerHTML = '';
          var cv = document.createElement('canvas');
          cv.style.cssText = 'display:block;width:100%;height:100%;background:transparent;';
          hostEl.appendChild(cv);
          return cv;
        }

        // ---- WEBGPU BACKEND (PRIMARY) ----
        async function bootWebGPU() {
          if (!navigator.gpu) return false;
          var adapter = null;
          try { adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); } catch (_) {}
          if (!adapter) { try { adapter = await navigator.gpu.requestAdapter(); } catch (_) {} }
          if (!adapter) return false;

          var device = null;
          try { device = await adapter.requestDevice(); } catch (_) { return false; }
          if (!device) return false;

          var format = navigator.gpu.getPreferredCanvasFormat();
          var cv = createFreshCanvas();
          var context = cv.getContext('webgpu');
          if (!context) return false;
          context.configure({ device: device, format: format, alphaMode: 'premultiplied' });

          device.pushErrorScope('validation');
          var mainMod = device.createShaderModule({ code: WGSL_MAIN });
          var partMod = device.createShaderModule({ code: WGSL_PARTICLE });
          var info1 = await mainMod.getCompilationInfo();
          var info2 = await partMod.getCompilationInfo();
          if (info1.messages.some(function (m) { return m.type === 'error'; }) ||
              info2.messages.some(function (m) { return m.type === 'error'; })) {
            await device.popErrorScope();
            return false;
          }

          var sceneBgl = device.createBindGroupLayout({
            entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } }]
          });
          var objBgl = device.createBindGroupLayout({
            entries: [{ binding: 0, visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } }]
          });
          var mainLayout = device.createPipelineLayout({ bindGroupLayouts: [sceneBgl, objBgl] });
          var partLayout = device.createPipelineLayout({ bindGroupLayouts: [sceneBgl] });

          var mainVLayout = [{
            arrayStride: 24,
            attributes: [
              { shaderLocation: 0, offset: 0, format: 'float32x3' },
              { shaderLocation: 1, offset: 12, format: 'float32x3' }
            ]
          }];

          var premulBlend = {
            color: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' },
            alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' }
          };

          var opaquePipe = await device.createRenderPipelineAsync({
            layout: mainLayout,
            vertex: { module: mainMod, entryPoint: 'vs_main', buffers: mainVLayout },
            fragment: { module: mainMod, entryPoint: 'fs_main', targets: [{ format: format }] },
            primitive: { topology: 'triangle-list', cullMode: 'back' },
            depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' }
          });

          var transPipe = await device.createRenderPipelineAsync({
            layout: mainLayout,
            vertex: { module: mainMod, entryPoint: 'vs_main', buffers: mainVLayout },
            fragment: { module: mainMod, entryPoint: 'fs_main', targets: [{ format: format, blend: premulBlend }] },
            primitive: { topology: 'triangle-list', cullMode: 'back' },
            depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less' }
          });

          var partPipe = await device.createRenderPipelineAsync({
            layout: partLayout,
            vertex: {
              module: partMod,
              entryPoint: 'vs_part',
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
              module: partMod,
              entryPoint: 'fs_part',
              targets: [{
                format: format,
                blend: {
                  color: { srcFactor: 'one', dstFactor: 'one', operation: 'add' },
                  alpha: { srcFactor: 'one', dstFactor: 'one-minus-src-alpha', operation: 'add' }
                }
              }]
            },
            primitive: { topology: 'triangle-list', cullMode: 'none' },
            depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less' }
          });

          var valErr = await device.popErrorScope();
          if (valErr) return false;

          var sceneUniformBuf = device.createBuffer({ size: 144, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
          var sceneBg = device.createBindGroup({
            layout: sceneBgl,
            entries: [{ binding: 0, resource: { buffer: sceneUniformBuf } }]
          });

          var quadBuf = device.createBuffer({ size: PARTICLE_QUAD_VERTS.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
          device.queue.writeBuffer(quadBuf, 0, PARTICLE_QUAD_VERTS);
          var instBuf = device.createBuffer({ size: particles.data.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });

          var gpuMeshes = {};
          Object.keys(meshes).forEach(function (k) {
            var m = meshes[k];
            var vb = device.createBuffer({ size: m.vertices.byteLength, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
            device.queue.writeBuffer(vb, 0, m.vertices);
            var ib = device.createBuffer({ size: m.indices.byteLength, usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST });
            device.queue.writeBuffer(ib, 0, m.indices);
            var ub = device.createBuffer({ size: 128, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
            var bg = device.createBindGroup({ layout: objBgl, entries: [{ binding: 0, resource: { buffer: ub } }] });
            gpuMeshes[k] = { vb: vb, ib: ib, count: m.indexCount, ub: ub, bg: bg, uArr: new Float32Array(32) };
          });

          var depthTex = null;
          function syncSize() {
            var dim = syncAspect();
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            var nw = Math.max(160, Math.round(dim.w * dpr));
            var nh = Math.max(260, Math.round(dim.h * dpr));
            if (cv.width !== nw || cv.height !== nh || !depthTex) {
              cv.width = nw; cv.height = nh;
              if (depthTex) { try { depthTex.destroy(); } catch (_) {} }
              depthTex = device.createTexture({
                size: [nw, nh, 1],
                format: 'depth24plus',
                usage: GPUTextureUsage.RENDER_ATTACHMENT
              });
            }
          }
          syncSize();

          var sceneArr = new Float32Array(36);
          var lastTs = performance.now();

          function writeObj(gm, it) {
            gm.uArr.set(it.model, 0);
            gm.uArr.set(it.baseColor, 16);
            gm.uArr.set(it.rimColor, 20);
            gm.uArr.set(it.params, 24);
            gm.uArr.set(it.animMeta, 28);
            device.queue.writeBuffer(gm.ub, 0, gm.uArr);
          }

          if (options.onEngineReady) options.onEngineReady('webgpu');

          function frame(now) {
            if (state.destroyed) return;
            requestAnimationFrame(frame);
            if (document.hidden) return;
            syncSize();

            var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) * 0.001));
            lastTs = now;
            var t = now * 0.001;
            var scanY = Math.sin(t * 0.72) * 1.32;

            stepSim(dt);
            var cam = getCamVectors();
            var proj = mat4Persp(FOV_RAD, cv.width / Math.max(1, cv.height), 0.1, 24.0, true);
            var look = mat4LookAt(cam.eye, cam.target, [0, 1, 0]);
            var vp = mat4Mul(proj, look.mat);

            sceneArr.set(vp, 0);
            sceneArr[16] = cam.eye[0]; sceneArr[17] = cam.eye[1]; sceneArr[18] = cam.eye[2]; sceneArr[19] = t;
            sceneArr[20] = 0.62; sceneArr[21] = 0.80; sceneArr[22] = 0.65; sceneArr[23] = state.isDark ? 1.0 : 0.0;
            sceneArr[24] = scanY; sceneArr[25] = state.showScan ? 1.0 : 0.0; sceneArr[26] = 0.0; sceneArr[27] = 0.0;
            sceneArr[28] = look.right[0]; sceneArr[29] = look.right[1]; sceneArr[30] = look.right[2]; sceneArr[31] = 0.0;
            sceneArr[32] = look.up[0]; sceneArr[33] = look.up[1]; sceneArr[34] = look.up[2]; sceneArr[35] = 0.0;
            device.queue.writeBuffer(sceneUniformBuf, 0, sceneArr);

            if (state.showParticles) {
              var pData = particles.update(dt, t, state.selectedOrganId, true);
              device.queue.writeBuffer(instBuf, 0, pData);
            }

            var list = buildRenderList(t, scanY);
            list.opaque.forEach(function (it) { writeObj(gpuMeshes[it.key], it); });
            list.transparent.forEach(function (it) { writeObj(gpuMeshes[it.key], it); });

            try {
              var enc = device.createCommandEncoder();
              var pass = enc.beginRenderPass({
                colorAttachments: [{
                  view: context.getCurrentTexture().createView(),
                  loadOp: 'clear',
                  storeOp: 'store',
                  clearValue: { r: 0, g: 0, b: 0, a: 0 }
                }],
                depthStencilAttachment: {
                  view: depthTex.createView(),
                  depthClearValue: 1.0,
                  depthLoadOp: 'clear',
                  depthStoreOp: 'store'
                }
              });

              pass.setBindGroup(0, sceneBg);

              pass.setPipeline(opaquePipe);
              list.opaque.forEach(function (it) {
                var gm = gpuMeshes[it.key];
                pass.setBindGroup(1, gm.bg);
                pass.setVertexBuffer(0, gm.vb);
                pass.setIndexBuffer(gm.ib, 'uint32');
                pass.drawIndexed(gm.count);
              });

              pass.setPipeline(transPipe);
              list.transparent.forEach(function (it) {
                var gm = gpuMeshes[it.key];
                pass.setBindGroup(1, gm.bg);
                pass.setVertexBuffer(0, gm.vb);
                pass.setIndexBuffer(gm.ib, 'uint32');
                pass.drawIndexed(gm.count);
              });

              if (state.showParticles) {
                pass.setPipeline(partPipe);
                pass.setBindGroup(0, sceneBg);
                pass.setVertexBuffer(0, quadBuf);
                pass.setVertexBuffer(1, instBuf);
                pass.draw(6, particles.count, 0, 0);
              }

              pass.end();
              device.queue.submit([enc.finish()]);
            } catch (_) {}

            if (onFrameCb) onFrameCb(t);
          }
          requestAnimationFrame(frame);
          return true;
        }

        // ---- WEBGL2 BACKEND (AUTOMATIC FALLBACK) ----
        function bootWebGL2() {
          var cv = createFreshCanvas();
          var gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
          if (!gl) return false;

          function compile(type, src) {
            var sh = gl.createShader(type);
            gl.shaderSource(sh, src);
            gl.compileShader(sh);
            if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
            return sh;
          }
          function makeProg(vsSrc, fsSrc) {
            var p = gl.createProgram();
            gl.attachShader(p, compile(gl.VERTEX_SHADER, vsSrc));
            gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fsSrc));
            gl.linkProgram(p);
            if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
            return p;
          }

          var mainProg = makeProg(GLSL_MAIN_VS, GLSL_MAIN_FS);
          var partProg = makeProg(GLSL_PART_VS, GLSL_PART_FS);

          var mLoc = {
            vp: gl.getUniformLocation(mainProg, 'uViewProj'),
            model: gl.getUniformLocation(mainProg, 'uModel'),
            camTime: gl.getUniformLocation(mainProg, 'uCamPosTime'),
            light: gl.getUniformLocation(mainProg, 'uLightDirMode'),
            scan: gl.getUniformLocation(mainProg, 'uScanMeta'),
            base: gl.getUniformLocation(mainProg, 'uBaseColor'),
            rim: gl.getUniformLocation(mainProg, 'uRimColor'),
            params: gl.getUniformLocation(mainProg, 'uParams'),
            anim: gl.getUniformLocation(mainProg, 'uAnimMeta')
          };
          var pLoc = {
            vp: gl.getUniformLocation(partProg, 'uViewProj'),
            right: gl.getUniformLocation(partProg, 'uCamRight'),
            up: gl.getUniformLocation(partProg, 'uCamUp')
          };

          var glMeshes = {};
          Object.keys(meshes).forEach(function (k) {
            var m = meshes[k];
            var vao = gl.createVertexArray();
            gl.bindVertexArray(vao);
            var vb = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, vb);
            gl.bufferData(gl.ARRAY_BUFFER, m.vertices, gl.STATIC_DRAW);
            gl.enableVertexAttribArray(0);
            gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
            gl.enableVertexAttribArray(1);
            gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
            var ib = gl.createBuffer();
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.indices, gl.STATIC_DRAW);
            gl.bindVertexArray(null);
            glMeshes[k] = { vao: vao, count: m.indexCount };
          });

          // Instanced Particle VAO
          var pVao = gl.createVertexArray();
          gl.bindVertexArray(pVao);
          var qVb = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, qVb);
          gl.bufferData(gl.ARRAY_BUFFER, PARTICLE_QUAD_VERTS, gl.STATIC_DRAW);
          gl.enableVertexAttribArray(0);
          gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
          var iVb = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, iVb);
          gl.bufferData(gl.ARRAY_BUFFER, particles.data.byteLength, gl.DYNAMIC_DRAW);
          gl.enableVertexAttribArray(1);
          gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0);
          gl.vertexAttribDivisor(1, 1);
          gl.enableVertexAttribArray(2);
          gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
          gl.vertexAttribDivisor(2, 1);
          gl.bindVertexArray(null);

          function syncSize() {
            var dim = syncAspect();
            var dpr = Math.min(window.devicePixelRatio || 1, 2);
            var nw = Math.max(160, Math.round(dim.w * dpr));
            var nh = Math.max(260, Math.round(dim.h * dpr));
            if (cv.width !== nw || cv.height !== nh) {
              cv.width = nw; cv.height = nh;
              gl.viewport(0, 0, nw, nh);
            }
          }
          syncSize();

          if (options.onEngineReady) options.onEngineReady('webgl2');

          var lastTs = performance.now();
          function frame(now) {
            if (state.destroyed) return;
            requestAnimationFrame(frame);
            if (document.hidden) return;
            syncSize();

            var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) * 0.001));
            lastTs = now;
            var t = now * 0.001;
            var scanY = Math.sin(t * 0.72) * 1.32;

            stepSim(dt);
            var cam = getCamVectors();
            var proj = mat4Persp(FOV_RAD, cv.width / Math.max(1, cv.height), 0.1, 24.0, false);
            var look = mat4LookAt(cam.eye, cam.target, [0, 1, 0]);
            var vp = mat4Mul(proj, look.mat);

            gl.clearColor(0, 0, 0, 0);
            gl.enable(gl.DEPTH_TEST);
            gl.enable(gl.CULL_FACE);
            gl.cullFace(gl.BACK);
            gl.depthMask(true);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

            gl.useProgram(mainProg);
            gl.uniformMatrix4fv(mLoc.vp, false, vp);
            gl.uniform4f(mLoc.camTime, cam.eye[0], cam.eye[1], cam.eye[2], t);
            gl.uniform4f(mLoc.light, 0.62, 0.80, 0.65, state.isDark ? 1.0 : 0.0);
            gl.uniform4f(mLoc.scan, scanY, state.showScan ? 1.0 : 0.0, 0.0, 0.0);

            var list = buildRenderList(t, scanY);

            gl.disable(gl.BLEND);
            gl.depthMask(true);
            list.opaque.forEach(function (it) {
              var gm = glMeshes[it.key];
              gl.uniformMatrix4fv(mLoc.model, false, it.model);
              gl.uniform4fv(mLoc.base, it.baseColor);
              gl.uniform4fv(mLoc.rim, it.rimColor);
              gl.uniform4fv(mLoc.params, it.params);
              gl.uniform4fv(mLoc.anim, it.animMeta);
              gl.bindVertexArray(gm.vao);
              gl.drawElements(gl.TRIANGLES, gm.count, gl.UNSIGNED_INT, 0);
            });

            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            gl.depthMask(false);
            list.transparent.forEach(function (it) {
              var gm = glMeshes[it.key];
              gl.uniformMatrix4fv(mLoc.model, false, it.model);
              gl.uniform4fv(mLoc.base, it.baseColor);
              gl.uniform4fv(mLoc.rim, it.rimColor);
              gl.uniform4fv(mLoc.params, it.params);
              gl.uniform4fv(mLoc.anim, it.animMeta);
              gl.bindVertexArray(gm.vao);
              gl.drawElements(gl.TRIANGLES, gm.count, gl.UNSIGNED_INT, 0);
            });

            if (state.showParticles) {
              var pData = particles.update(dt, t, state.selectedOrganId, true);
              gl.useProgram(partProg);
              gl.uniformMatrix4fv(pLoc.vp, false, vp);
              gl.uniform4f(pLoc.right, look.right[0], look.right[1], look.right[2], 0.0);
              gl.uniform4f(pLoc.up, look.up[0], look.up[1], look.up[2], 0.0);
              gl.disable(gl.CULL_FACE);
              gl.blendFunc(gl.ONE, gl.ONE);
              gl.bindVertexArray(pVao);
              gl.bindBuffer(gl.ARRAY_BUFFER, iVb);
              gl.bufferSubData(gl.ARRAY_BUFFER, 0, pData);
              gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, particles.count);
              gl.enable(gl.CULL_FACE);
            }

            gl.depthMask(true);
            if (onFrameCb) onFrameCb(t);
          }
          requestAnimationFrame(frame);
          return true;
        }

        (async function boot() {
          var ok = false;
          try { ok = await bootWebGPU(); } catch (_) { ok = false; }
          if (!ok) {
            try { ok = bootWebGL2(); } catch (_) { ok = false; }
          }
          if (!ok && options.onEngineReady) options.onEngineReady('unsupported');
        })();

        return {
          selectOrgan: function (id, alignCam) {
            state.selectedOrganId = findOrgan(id) ? id : null;
            computeCameraGoal(Boolean(alignCam));
          },
          setSoloMode: function (b) {
            state.isSoloMode = Boolean(b);
            if (state.isSoloMode && !state.selectedOrganId) state.selectedOrganId = 'heart';
            computeCameraGoal(false);
          },
          setScan: function (b) { state.showScan = Boolean(b); },
          setVessels: function (b) { state.showVessels = Boolean(b); },
          setParticles: function (b) { state.showParticles = Boolean(b); },
          setCameraPreset: function (preset) {
            if (preset === 'front') {
              state.targetYaw += wrapAngleDiff(state.targetYaw, 0.0);
              state.targetPitch = 0.05;
            } else if (preset === 'back') {
              state.targetYaw += wrapAngleDiff(state.targetYaw, Math.PI);
              state.targetPitch = 0.05;
            } else if (preset === 'angle') {
              state.targetYaw += wrapAngleDiff(state.targetYaw, 0.62);
              state.targetPitch = 0.14;
            }
          },
          resetCamera: function () {
            state.targetYaw += wrapAngleDiff(state.targetYaw, 0.0);
            state.targetPitch = 0.05;
            computeCameraGoal(false);
          },
          setTheme: function (isDark) { state.isDark = Boolean(isDark); },
          getOrgansData: function () { return EIGHT_ORGANS; },
          destroy: function () { state.destroyed = true; }
        };
      }

      global.RJCLOUD_ANATOMY_3D = { version: '3.0.0-vita-lumina', mount: mountVitaLumina };

      // ======================================================================
      // 10. UI ORCHESTRATION & LIVE TELEMETRY BINDING
      // ======================================================================
      window.onload = function () {
        var isDark = (document.documentElement.getAttribute('data-theme') || 'light') === 'dark';
        var selectedId = null;
        var soloMode = false;
        var showScan = true;
        var showVessels = true;
        var showParticles = true;

        var leftList = document.getElementById('leftOrganList');
        var rightList = document.getElementById('rightOrganList');
        var mobileStrip = document.getElementById('mobileOrganStrip');
        var themeBtn = document.getElementById('themeToggleBtn');
        var themeIcon = document.getElementById('themeIcon');
        var themeLabel = document.getElementById('themeLabel');
        var engineBadgeText = document.getElementById('engineBadgeText');
        var bioToast = document.getElementById('bioToast');
        var bioToastText = document.getElementById('bioToastText');
        var toastTimer = null;

        function showToast(msg) {
          bioToastText.textContent = msg;
          bioToast.classList.add('is-show');
          clearTimeout(toastTimer);
          toastTimer = setTimeout(function () { bioToast.classList.remove('is-show'); }, 2600);
        }

        var scope = createTelemetryMonitor(document.getElementById('telemetryCanvas'));

        var controller = mountVitaLumina({
          hostEl: document.getElementById('vitaLumina3DHost'),
          isDark: isDark,
          onSelectOrgan: function (id) {
            handleSelect(selectedId === id ? null : id, true);
          },
          onEngineReady: function (backend) {
            if (engineBadgeText) {
              engineBadgeText.textContent = backend === 'webgpu'
                ? 'WEBGPU 3D • WGSL'
                : (backend === 'webgl2' ? 'WEBGL2 3D • GLSL' : 'UNSUPPORTED');
            }
          },
          onFrame: function (t) {
            var cur = EIGHT_ORGANS.find(function (o) { return o.id === selectedId; });
            scope.draw(t, selectedId, isDark, cur ? cur.accentHex : null);
          }
        });

        function renderOrganSelectors() {
          function makeDesktopBtn(o) {
            var act = o.id === selectedId;
            return (
              '<button type="button" data-organ="' + o.id + '" class="organ-node-btn touch-target' + (act ? ' is-active' : '') + '">' +
                '<span class="w-9 h-9 rounded-2xl flex items-center justify-center text-lg shrink-0" style="background: var(--neu-bg); box-shadow: var(--shadow-pressed-sm);">' + o.icon + '</span>' +
                '<div class="min-w-0 flex-1 leading-tight">' +
                  '<span class="font-display font-bold text-xs block truncate">' + o.nameTH + '</span>' +
                  '<span class="font-mono text-[9.5px] block mt-0.5" style="color: var(--neu-teal);">' + o.lives + '</span>' +
                '</div>' +
                '<span class="organ-dot-glow" style="background:' + o.accentHex + ';color:' + o.accentHex + ';"></span>' +
              '</button>'
            );
          }

          if (leftList) leftList.innerHTML = EIGHT_ORGANS.slice(0, 4).map(makeDesktopBtn).join('');
          if (rightList) rightList.innerHTML = EIGHT_ORGANS.slice(4, 8).map(makeDesktopBtn).join('');

          if (mobileStrip) {
            mobileStrip.innerHTML = EIGHT_ORGANS.map(function (o) {
              var act = o.id === selectedId;
              return (
                '<button type="button" data-organ="' + o.id + '" class="neu-btn shrink-0 px-3.5 py-2 text-xs font-display font-bold' + (act ? ' is-active' : '') + '">' +
                  '<span>' + o.icon + '</span>' +
                  '<span>' + o.shortTH + '</span>' +
                '</button>'
              );
            }).join('');
          }

          document.querySelectorAll('[data-organ]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var id = btn.getAttribute('data-organ');
              handleSelect(selectedId === id ? null : id, true);
            });
          });
        }

        function syncInfoCard() {
          var cur = EIGHT_ORGANS.find(function (o) { return o.id === selectedId; });
          document.getElementById('infoIcon').textContent = cur ? cur.icon : '✨';
          document.getElementById('infoLives').textContent = cur ? cur.lives : '1 ผู้บริจาค = สูงสุด 8 ชีวิตใหม่';
          document.getElementById('infoTitle').textContent = cur ? cur.nameTH : 'กายวิภาค 3 มิติ ครบ 8 อวัยวะ';
          document.getElementById('infoCitBadge').textContent = cur ? cur.cit : '24/7 COLD CHAIN';
          document.getElementById('scopeLabel').textContent = cur ? cur.scopeLabel : 'LIVE PHYSIOLOGY • HARMONIC VITAL';
          document.getElementById('scopeMetric').textContent = cur ? cur.scopeMetric : '72 BPM • 15 RPM';
          document.getElementById('infoPhysLabel').textContent = cur
            ? cur.animLabelTH
            : '✨ กำลังจำลองการไหลเวียนโลหิต 420 อนุภาค พร้อมโครงข่ายหลอดเลือดและอวัยวะทั้ง 8 ในร่างแก้วโฮโลแกรม';
          document.getElementById('infoDesc').textContent = cur
            ? cur.descTH
            : 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี ผู้บุกเบิกการผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันแห่งแรกของไทยในปี พ.ศ. 2532 — ลองแตะเลือกอวัยวะหรือลากหมุนดูด้านหลังเพื่อชมไต 2 ข้างและแนวกระดูกสันหลังได้ค่ะ';

          ['btnAllOrgansDesktop', 'btnAllOrgansMobile'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.classList.toggle('is-active', !cur);
          });
          ['btnModeSolo', 'btnModeSoloMobile'].forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.classList.toggle('is-active', soloMode);
          });
        }

        function handleSelect(id, alignCam) {
          selectedId = id;
          controller.selectOrgan(id, alignCam);
          renderOrganSelectors();
          syncInfoCard();
          var cur = EIGHT_ORGANS.find(function (o) { return o.id === id; });
          if (cur) showToast(cur.icon + ' โฟกัส: ' + cur.nameTH);
        }

        // Bind All Controls
        ['btnAllOrgansDesktop', 'btnAllOrgansMobile'].forEach(function (id) {
          var el = document.getElementById(id);
          if (el) el.addEventListener('click', function () {
            soloMode = false;
            controller.setSoloMode(false);
            handleSelect(null, true);
          });
        });

        ['btnModeSolo', 'btnModeSoloMobile'].forEach(function (id) {
          var el = document.getElementById(id);
          if (el) el.addEventListener('click', function () {
            soloMode = !soloMode;
            if (soloMode && !selectedId) selectedId = 'heart';
            controller.setSoloMode(soloMode);
            controller.selectOrgan(selectedId, true);
            renderOrganSelectors();
            syncInfoCard();
            showToast(soloMode ? '💎 เปิดโหมดแยกเดี่ยว Solo แล้วค่ะ' : '🔬 กลับสู่โหมด X-Ray ซ้อนจาง');
          });
        });

        ['btnToggleScan', 'btnToggleScanMobile'].forEach(function (id) {
          var el = document.getElementById(id);
          if (el) el.addEventListener('click', function () {
            showScan = !showScan;
            controller.setScan(showScan);
            ['btnToggleScan', 'btnToggleScanMobile'].forEach(function (bid) {
              var b = document.getElementById(bid);
              if (b) b.classList.toggle('is-active', showScan);
            });
          });
        });

        var btnVessels = document.getElementById('btnToggleVessels');
        if (btnVessels) {
          btnVessels.addEventListener('click', function () {
            showVessels = !showVessels;
            controller.setVessels(showVessels);
            btnVessels.classList.toggle('is-active', showVessels);
          });
        }

        var btnPart = document.getElementById('btnToggleParticles');
        if (btnPart) {
          btnPart.addEventListener('click', function () {
            showParticles = !showParticles;
            controller.setParticles(showParticles);
            btnPart.classList.toggle('is-active', showParticles);
          });
        }

        document.querySelectorAll('[data-cam-preset]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            controller.setCameraPreset(btn.getAttribute('data-cam-preset'));
          });
        });

        var resetBtn = document.getElementById('btnResetCamera');
        if (resetBtn) resetBtn.addEventListener('click', function () { controller.resetCamera(); });

        function applyTheme(nextDark, persist) {
          isDark = Boolean(nextDark);
          var mode = isDark ? 'dark' : 'light';
          document.documentElement.setAttribute('data-theme', mode);
          var meta = document.querySelector('meta[name="theme-color"]');
          if (meta) meta.setAttribute('content', isDark ? '#1c222b' : '#e6ebf0');
          if (themeIcon) themeIcon.textContent = isDark ? '☀️' : '🌙';
          if (themeLabel) themeLabel.textContent = isDark ? 'โหมดสว่าง' : 'โหมดมืด';
          controller.setTheme(isDark);
          if (persist) {
            try {
              localStorage.setItem('rjcloud_theme_v3', mode);
              localStorage.setItem('rjcloud_theme_v2', mode);
            } catch (_) {}
          }
        }
        applyTheme(isDark, false);
        if (themeBtn) themeBtn.addEventListener('click', function () { applyTheme(!isDark, true); });

        renderOrganSelectors();
        syncInfoCard();
      };
    })(window);
  </script>
</body>
</html>
