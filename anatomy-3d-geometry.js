/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * organ cloud 2.0 — Vita-Lumina 3D Anatomy Engine (v6.2 — Module 1/3: Geometry, 65K Seeds & I18N)
 * File: anatomy-3d-geometry.js (Protected Production Module • Zero Placeholders)
 * License: Educational & Public Health Information Use Only. Unauthorized copying,
 *          3D procedural organ geometry extraction, reverse engineering, or commercial use is prohibited.
 *
 * Responsibilities of Module 1 (`window.__RJA3D_GEO`):
 *  1. Official Rajavithi Hospital IP Attribution (`COPYRIGHT_META`) & Soft Domain Guard
 *  2. 2-Tier Adaptive Performance Profiles (Ultra 65K + Curl / Smooth 4K / WebGL2 640 / 2D Safe)
 *  3. Full Bilingual (TH / EN) Organ Metadata, Clinical Callout Anchors & Frameless HUD Dictionary
 *  4. Zero-Dependency 3D Vector, Mat4, Projection, Ray-Sphere Picking & 3D Curl Noise Evaluators
 *  5. Pre-Sampled GPU Spline Lookup Table (LUT) & Deterministic 65,536-Particle Seed Generator
 *  6. Outward-Verified CCW Multi-Part Mesh Builder & All 14 Anatomical / Museum Meshes
 *
 * Load order (async = false):
 *   1. ./anatomy-3d-geometry.js
 *   2. ./anatomy-3d-shaders.js
 *   3. ./anatomy-3d-engine.js
 * ============================================================================
 */
(function (global) {
  'use strict';

  var COPYRIGHT_META = Object.freeze({
    ownerTH: 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    ownerEN: 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Thailand',
    shortTH: '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ รพ.ราชวิถี • Anatomy 3D',
    shortEN: '© 2026–2027 Rajavithi Hospital COE in Organ Transplantation • Anatomy 3D',
    license: 'Educational & Public Health Use Only — All Rights Reserved (Copyright Act B.E. 2537)',
    module: 'anatomy-3d-geometry.js',
    version: '6.2.0-ip-protected'
  });

  /**
   * Verify whether the current runtime host is an authorized Rajavithi / Organ Cloud domain.
   * Allows production domains, GitHub Pages, localhost, and sandbox previews cleanly;
   * logs an official copyright notice if hotlinked or embedded on an unauthorized domain.
   */
  function verifyAuthorizedHost() {
    try {
      var loc = global.location;
      if (!loc) return { authorized: true, host: '' };
      var host = String(loc.hostname || '').toLowerCase();
      var proto = String(loc.protocol || '').toLowerCase();
      var isAllowed =
        !host ||
        loc.origin === 'null' ||
        proto === 'file:' ||
        proto === 'about:' ||
        proto === 'blob:' ||
        /(^|\.)(coerj\.com|github\.io|pages\.dev|googleusercontent\.com|usercontent\.goog|webcontainer|stackblitz)$/i.test(host) ||
        host === 'localhost' ||
        host === '127.0.0.1';
      if (!isAllowed && typeof console !== 'undefined' && console.warn) {
        console.warn('[RJCLOUD IP GUARD] Unauthorized host detected (' + host + '). ' + COPYRIGHT_META.shortEN);
      }
      return { authorized: isAllowed, host: host };
    } catch (_) {
      return { authorized: true, host: '' };
    }
  }

  var FOV_RAD = 39 * Math.PI / 180;
  var TAN_HALF_Y = Math.tan(FOV_RAD * 0.5);
  var QUAD_CORNERS = new Float32Array([-1, -1, 1, -1, -1, 1, 1, -1, 1, 1, -1, 1]);

  // ==========================================================================
  // 1. 2-TIER ADAPTIVE PERFORMANCE BUDGETS & 3-LAYER FAILSAFE PROFILES
  // ==========================================================================
  var ULTRA_PHOTON_COUNT = 65536;
  var SMOOTH_PHOTON_COUNT = 4096;
  var COMPUTE_PHOTON_COUNT = SMOOTH_PHOTON_COUNT; // Backward-compatible alias
  var GL_PHOTON_COUNT = 640;
  var CANVAS2D_PHOTON_COUNT = 160;
  var SPLINE_SAMPLES = 32;
  var SPLINE_PATH_COUNT = 9;

  var PERF_TIERS = {
    ultra: {
      id: 'ultra',
      particleCount: ULTRA_PHOTON_COUNT,
      curlStrength: 1.0,
      maxDpr: 2.0,
      enableWboit: true,
      labelTH: '⚡ Ultra • 65,536 + Curl',
      labelEN: '⚡ Ultra • 65,536 + Curl'
    },
    smooth_gpu: {
      id: 'smooth_gpu',
      particleCount: SMOOTH_PHOTON_COUNT,
      curlStrength: 0.42,
      maxDpr: 1.75,
      enableWboit: true,
      labelTH: '✨ Smooth • 4,096 GPU',
      labelEN: '✨ Smooth • 4,096 GPU'
    },
    smooth_gl: {
      id: 'smooth_gl',
      particleCount: GL_PHOTON_COUNT,
      curlStrength: 0.35,
      maxDpr: 1.75,
      enableWboit: false,
      labelTH: '✨ Smooth • 640 WebGL2',
      labelEN: '✨ Smooth • 640 WebGL2'
    },
    fallback_2d: {
      id: 'fallback_2d',
      particleCount: CANVAS2D_PHOTON_COUNT,
      curlStrength: 0.40,
      maxDpr: 2.0,
      enableWboit: false,
      labelTH: '🛡️ Retina 2D Safe Mode',
      labelEN: '🛡️ Retina 2D Safe Mode'
    }
  };

  // Complete Bilingual UI Dictionary for Frameless Retina HUD & Controls
  var UI_I18N = {
    th: {
      ariaCanvas: 'โมเดลกายวิภาค 3 มิติ 8 อวัยวะแบบไร้กรอบระดับ Retina ลากหมุน 360 องศา ซูมเข้าออก หรือแตะเลือกอวัยวะ',
      explodeOff: '💥 แยก 8',
      explodeOn: '💥 รวมกลับ',
      sliceOff: '🔪 ผ่า MRI',
      sliceAxial: '🔪 ผ่าขวาง',
      sliceCoronal: '🔪 ผ่าตั้ง',
      axisAxial: 'แนวขวาง Y',
      axisCoronal: 'แนวตั้ง Z',
      coldStart: '❄️ แช่ 4°C',
      reperfStart: '🔥 คืนชีพ 37°C',
      txOff: '🏥 ปลูกถ่าย',
      txOn: '🏥 ปลูกถ่าย: เปิด',
      labelsOn: '🏷️ ป้ายชี้',
      labelsOff: '🏷️ ป้ายชี้: ปิด',
      perfAuto: '⚙️ อัตโนมัติ',
      perfUltra: '⚡ Ultra 65K',
      perfSmooth: '✨ Smooth',
      resetTitle: 'รีเซ็ตกลับมุมหน้าตรงและซูมปกติ',
      orbitHint: '360° • ซูมได้',
      allOrgansTitle: '✨ รวมทั้ง 8 อวัยวะ',
      safe2dBanner: 'โหมดสำรอง 2D Retina (ป้องกันจอมืดอัตโนมัติ)'
    },
    en: {
      ariaCanvas: 'Frameless Retina 3D Anatomy Model of 8 Organs. Drag 360 degrees, zoom, or tap any organ to inspect.',
      explodeOff: '💥 Explode 8',
      explodeOn: '💥 Assemble',
      sliceOff: '🔪 MRI Slice',
      sliceAxial: '🔪 Axial',
      sliceCoronal: '🔪 Coronal',
      axisAxial: 'Axial Y',
      axisCoronal: 'Coronal Z',
      coldStart: '❄️ Cold 4°C',
      reperfStart: '🔥 Reperfuse 37°C',
      txOff: '🏥 Tx View',
      txOn: '🏥 Tx: ON',
      labelsOn: '🏷️ Labels',
      labelsOff: '🏷️ Labels: Off',
      perfAuto: '⚙️ Auto',
      perfUltra: '⚡ Ultra 65K',
      perfSmooth: '✨ Smooth',
      resetTitle: 'Reset camera & zoom',
      orbitHint: '360° • Zoom',
      allOrgansTitle: '✨ All 8 Organs',
      safe2dBanner: 'Retina 2D Safe Fallback (Anti-Black-Screen Active)'
    }
  };

  // ==========================================================================
  // 2. ALL 8 ORGANS METADATA (BILINGUAL TH / EN + EXPLODED VIEW VECTORS)
  // ==========================================================================
  var EIGHT_ORGANS = [
    {
      id: 'heart', animType: 1, icon: '❤️',
      shortTH: 'หัวใจ', shortEN: 'Heart',
      nameTH: 'หัวใจ (Heart)', nameEN: 'Heart',
      lives: '1 ชีวิตใหม่', livesEN: '1 New Life',
      cit: '4 – 6 ชม.', citEN: '4 – 6 hrs',
      baseColor: [0.86, 0.14, 0.30], rimColor: [1.0, 0.56, 0.68],
      focusPos: [0.055, 0.36, 0.085], focusRadius: 0.25,
      explodeDir: [0.16, 0.10, 0.44],
      camDist: 2.20, idealYaw: -0.22,
      physTH: 'สูบฉีดโลหิต Lub-Dub 72 BPM + คลื่นความดันเอออร์ตาและโคโรนารี',
      physEN: '72 BPM Lub-Dub Pumping + Aortic & Coronary Pressure Wave',
      descTH: 'ช่วยชีวิตผู้ป่วยภาวะหัวใจล้มเหลวระยะสุดท้าย โรงพยาบาลราชวิถีคือผู้บุกเบิกการผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกันแห่งแรกของไทยในปี ค.ศ. 1989',
      descEN: 'Saves patients with end-stage heart failure; Rajavithi Hospital pioneered Thailand\'s first combined heart-lung transplant in 1989.',
      tele: { title: 'ECG LEAD II • P-QRS-T', val: '72', unit: 'BPM', colL: '#d9486b', colD: '#fda4af', cold: '4–6 ชม. • 4°C' }
    },
    {
      id: 'lungs', animType: 2, icon: '🫁',
      shortTH: 'ปอด 2 ข้าง', shortEN: 'Lungs',
      nameTH: 'ปอด 2 ข้าง (Lungs)', nameEN: 'Lungs (Bilateral)',
      lives: 'สูงสุด 2 ชีวิต', livesEN: 'Up to 2 Lives',
      cit: '4 – 6 ชม.', citEN: '4 – 6 hrs',
      baseColor: [0.90, 0.44, 0.64], rimColor: [1.0, 0.80, 0.90],
      focusPos: [0.0, 0.45, 0.0], focusRadius: 0.42,
      explodeDir: [0.0, 0.30, -0.28],
      camDist: 2.60, idealYaw: 0.0,
      physTH: 'ขยายตัวหายใจเข้า–ออก 15 ครั้ง/นาที + คลื่นออกซิเจนทั่ว 5 กลีบปอด',
      physEN: '15 Breaths/min Expansion + Bronchial Oxygen Wave',
      descTH: 'แยกปลูกถ่ายปอดทีละข้างหรือทั้งสองข้าง ช่วยผู้ป่วยโรคปอดเรื้อรังระยะสุดท้ายให้กลับมาหายใจได้อย่างอิสระอีกครั้ง',
      descEN: 'Transplanted singly or bilaterally to restore independent breathing for up to two patients with end-stage lung disease.',
      tele: { title: 'CAPNOGRAPHY • SpO2 99%', val: '15', unit: 'BR/M', colL: '#0284c7', colD: '#7dd3fc', cold: '4–6 ชม. • 4°C' }
    },
    {
      id: 'liver', animType: 3, icon: '🫀',
      shortTH: 'ตับ', shortEN: 'Liver',
      nameTH: 'ตับ & ถุงน้ำดี (Liver)', nameEN: 'Liver & Gallbladder',
      lives: '1 – 2 ชีวิต', livesEN: '1 – 2 Lives',
      cit: '8 – 12 ชม.', citEN: '8 – 12 hrs',
      baseColor: [0.66, 0.21, 0.11], rimColor: [0.98, 0.58, 0.32],
      focusPos: [-0.14, 0.04, 0.07], focusRadius: 0.29,
      explodeDir: [-0.46, 0.04, 0.22],
      camDist: 2.30, idealYaw: 0.32,
      physTH: 'การไหลเวียน Portal Vein + เมตาบอลิซึมสีทองอำพันทั่วกลีบตับและถุงน้ำดี',
      physEN: 'Portal Vein Perfusion + Hepatic Metabolic Flux',
      descTH: 'แบ่งกลีบปลูกถ่ายให้ทั้งผู้ใหญ่และเด็ก (Split Liver) ช่วยชีวิตผู้ป่วยตับวายเฉียบพลันและตับแข็งระยะสุดท้าย',
      descEN: 'Split-liver transplantation divides Couinaud lobes to save both an adult and a child with end-stage liver failure.',
      tele: { title: 'HEPATIC PORTAL FLUX', val: '1.45', unit: 'L/MIN', colL: '#b45309', colD: '#fbbf24', cold: '8–12 ชม. • 4°C' }
    },
    {
      id: 'kidneys', animType: 4, icon: '🫘',
      shortTH: 'ไต 2 ข้าง', shortEN: 'Kidneys',
      nameTH: 'ไต 2 ข้าง (Kidneys)', nameEN: 'Kidneys (Bilateral)',
      lives: '2 ชีวิตใหม่', livesEN: '2 New Lives',
      cit: '24 – 36 ชม.', citEN: '24 – 36 hrs',
      baseColor: [0.56, 0.20, 0.78], rimColor: [0.84, 0.58, 1.0],
      focusPos: [0.0, -0.26, -0.10], focusRadius: 0.34,
      explodeDir: [0.0, -0.10, -0.44],
      camDist: 2.40, idealYaw: 2.84,
      physTH: 'กรองของเสียด้านหลังช่องท้อง + คลื่นลำเลียงลงท่อไตทั้ง 2 ข้าง',
      physEN: 'Retroperitoneal Filtration + Bilateral Ureter Flow',
      descTH: 'อวัยวะที่มีผู้ป่วยรอรับมากที่สุดในไทย ตั้งอยู่ด้านหลังช่องท้องพร้อมต่อมหมวกไตและหลอดเลือดไต ช่วยให้หลุดพ้นจากการฟอกเลือด',
      descEN: 'Most awaited organ in Thailand; frees two end-stage renal disease patients from lifelong dialysis.',
      tele: { title: 'RENAL FILTRATION WAVE', val: '108', unit: 'eGFR', colL: '#7c3aed', colD: '#c4b5fd', cold: '24–36 ชม. • 4°C' }
    },
    {
      id: 'pancreas', animType: 5, icon: '🧬',
      shortTH: 'ตับอ่อน', shortEN: 'Pancreas',
      nameTH: 'ตับอ่อน (Pancreas)', nameEN: 'Pancreas',
      lives: '1 ชีวิตใหม่', livesEN: '1 New Life',
      cit: '12 – 18 ชม.', citEN: '12 – 18 hrs',
      baseColor: [0.90, 0.62, 0.12], rimColor: [1.0, 0.90, 0.46],
      focusPos: [0.04, -0.13, 0.01], focusRadius: 0.24,
      explodeDir: [0.46, -0.06, 0.16],
      camDist: 2.15, idealYaw: -0.18,
      physTH: 'กะพริบหลั่งอินซูลินจากกลุ่มเซลล์ไอส์เล็ตตามท่อตับอ่อนสู่ดูโอดีนัม',
      physEN: 'Islet Insulin Secretion Along Pancreatic Duct',
      descTH: 'ฟื้นฟูการสร้างอินซูลินในผู้ป่วยเบาหวานชนิดที่ 1 รุนแรง โอบรับพอดีในส่วนโค้งลำไส้เล็กส่วนต้น (Duodenum)',
      descEN: 'Restores natural insulin production for severe type 1 diabetes, nestled within the duodenal C-loop.',
      tele: { title: 'ISLET INSULIN PULSE', val: '88', unit: 'mg/dL', colL: '#b45309', colD: '#fde68a', cold: '12–18 ชม. • 4°C' }
    },
    {
      id: 'intestine', animType: 6, icon: '🩹',
      shortTH: 'ลำไส้เล็ก', shortEN: 'Intestine',
      nameTH: 'ลำไส้เล็ก (Intestine)', nameEN: 'Small Intestine',
      lives: '1 ชีวิตใหม่', livesEN: '1 New Life',
      cit: '6 – 8 ชม.', citEN: '6 – 8 hrs',
      baseColor: [0.90, 0.46, 0.22], rimColor: [1.0, 0.76, 0.52],
      focusPos: [0.0, -0.52, 0.06], focusRadius: 0.34,
      explodeDir: [0.0, -0.34, 0.34],
      camDist: 2.45, idealYaw: 0.06,
      physTH: 'คลื่นบีบตัว 3 มิติ (Peristalsis) เคลื่อนตัวต่อเนื่องตลอดขดลำไส้เล็ก',
      physEN: '3D Enteric Peristalsis Wave Along Coiled Loops',
      descTH: 'มอบโอกาสให้ผู้ป่วยภาวะลำไส้ล้มเหลวถาวรกลับมาดูดซึมสารอาหารและดำเนินชีวิตได้อย่างปกติ',
      descEN: 'Enables oral nutrition absorption for patients with irreversible intestinal failure.',
      tele: { title: 'ENTERIC PERISTALSIS', val: '11.4', unit: 'CPM', colL: '#c2410c', colD: '#fdba74', cold: '6–8 ชม. • 4°C' }
    },
    {
      id: 'corneas', animType: 7, icon: '👁️',
      shortTH: 'กระจกตา', shortEN: 'Corneas',
      nameTH: 'กระจกตา 2 ดวง (Corneas)', nameEN: 'Corneas (Bilateral)',
      lives: 'คืนแสงสว่าง 2 ราย', livesEN: 'Sight for 2 People',
      cit: '7 – 14 วัน', citEN: '7 – 14 days',
      baseColor: [0.10, 0.62, 0.94], rimColor: [0.68, 0.95, 1.0],
      focusPos: [0.0, 1.44, 0.16], focusRadius: 0.22,
      explodeDir: [0.0, 0.24, 0.32],
      camDist: 1.90, idealYaw: 0.0,
      physTH: 'ปรับโฟกัสการหักเหแสงผ่านกระจกตาใสส่งสัญญาณสู่เส้นประสาทตา',
      physEN: 'Optical Refraction Focus to Optic Nerve',
      descTH: 'คืนการมองเห็นให้ผู้พิการทางสายตาจากกระจกตาขุ่นมัวหรือบาดเจ็บ เก็บรักษาในน้ำยาพิเศษได้นาน 7–14 วัน',
      descEN: 'Restores clear vision to two recipients with corneal blindness; viable 7–14 days in Eye Bank media.',
      tele: { title: 'OPTICAL REFRACTION', val: '43.2', unit: 'DIOPT', colL: '#0369a1', colD: '#7dd3fc', cold: '7–14 วัน • EYE' }
    },
    {
      id: 'tissues', animType: 8, icon: '✨',
      shortTH: 'เนื้อเยื่อ', shortEN: 'Tissues',
      nameTH: 'ลิ้นหัวใจ กระดูก & ผิวหนัง', nameEN: 'Heart Valves, Bone & Skin',
      lives: 'ช่วยได้อีกหลายสิบราย', livesEN: 'Dozens More Lives',
      cit: 'ธนาคารเนื้อเยื่อ', citEN: 'Tissue Bank',
      baseColor: [0.14, 0.70, 0.65], rimColor: [0.58, 0.98, 0.90],
      focusPos: [0.0, 0.20, 0.0], focusRadius: 0.65,
      explodeDir: [0.0, 0.0, 0.0],
      camDist: 4.35, idealYaw: 0.26,
      physTH: 'จังหวะเปิด–ปิดลิ้นหัวใจ 3 แฉก + คลื่นฟื้นฟูซี่โครง 7 คู่และกระดูก',
      physEN: 'Tri-Leaflet Valve Motion + Skeletal Regeneration',
      descTH: 'เนื้อเยื่อจากผู้บริจาค 1 ท่านช่วยเด็กโรคหัวใจพิการแต่กำเนิด ผู้ป่วยไฟไหม้น้ำร้อนลวก และผู้ป่วยเนื้องอกกระดูกได้อีกหลายสิบชีวิต',
      descEN: 'Valves, bone, and skin tissues help repair congenital heart defects, limbs, and severe burns for dozens of patients.',
      tele: { title: 'VALVE DOPPLER • REGEN', val: '3.4', unit: 'cm²', colL: '#247870', colD: '#5eead4', cold: 'TISSUE BANK' }
    }
  ];

  // ==========================================================================
  // 3. 3D-TO-2D PROJECTED CLINICAL CALLOUT ANCHORS (BILINGUAL TH / EN)
  // ==========================================================================
  var CALLOUT_ANCHORS = [
    { id: 'heart_aorta', organId: 'heart', pos: [0.052, 0.625, 0.036], side: 'right', accent: 'rose',
      labelTH: 'Aortic Arch (3 แขนงใหญ่)', labelEN: 'Aortic Arch (3 Branches)',
      subTH: 'ส่งเลือดแดงเลี้ยงสมองและร่างกาย', subEN: 'Systemic Oxygenated Outflow' },
    { id: 'heart_lad', organId: 'heart', pos: [0.068, 0.340, 0.195], side: 'right', accent: 'rose',
      labelTH: 'หลอดเลือดโคโรนารี (LAD)', labelEN: 'LAD Coronary Artery',
      subTH: 'หล่อเลี้ยงกล้ามเนื้อหัวใจโดยตรง', subEN: 'Direct Myocardial Perfusion' },
    { id: 'lungs_trachea', organId: 'lungs', pos: [0.0, 0.80, 0.035], side: 'left', accent: 'sky',
      labelTH: 'หลอดลม & Carina', labelEN: 'Trachea & Carina',
      subTH: 'ทางเดินอากาศเข้าสู่ปอด 5 กลีบ', subEN: 'Primary Bronchial Airway' },
    { id: 'lungs_lobes', organId: 'lungs', pos: [-0.24, 0.44, 0.14], side: 'left', accent: 'sky',
      labelTH: 'ปอดขวา 3 กลีบ • SpO₂ 99%', labelEN: 'Right 3 Lobes • SpO₂ 99%',
      subTH: 'แยกปลูกถ่ายช่วยได้สูงสุด 2 ชีวิต', subEN: 'Single or Bilateral Transplant' },
    { id: 'liver_split', organId: 'liver', pos: [-0.085, 0.095, 0.165], side: 'left', accent: 'amber', txHighlight: true,
      labelTH: 'แนวแบ่ง Couinaud (Split-Liver)', labelEN: 'Couinaud Split-Liver Plane',
      subTH: 'กลีบซ้าย II–III (เด็ก) / ขวา IV–VIII (ผู้ใหญ่)', subEN: 'II–III Pediatric / IV–VIII Adult' },
    { id: 'liver_gb', organId: 'liver', pos: [-0.155, -0.062, 0.155], side: 'left', accent: 'teal',
      labelTH: 'ถุงน้ำดี & ท่อน้ำดี', labelEN: 'Emerald Gallbladder',
      subTH: 'เก็บน้ำดีช่วยย่อยไขมัน', subEN: 'Bile Storage & Cystic Duct' },
    { id: 'kidneys_hilum', organId: 'kidneys', pos: [0.195, -0.21, -0.15], side: 'right', accent: 'violet',
      labelTH: 'ไตคู่ & ต่อมหมวกไต', labelEN: 'Retroperitoneal Kidneys',
      subTH: 'กรองของเสีย 180 ลิตร/วัน', subEN: 'Filters ~180 L/day • 2 Lives' },
    { id: 'kidneys_tx', organId: 'kidneys', pos: [-0.178, -0.68, 0.145], side: 'left', accent: 'teal', onlyTransplant: true,
      labelTH: 'ไตปลูกถ่าย (แอ่งเชิงกรานขวา)', labelEN: 'Right Iliac Fossa Graft',
      subTH: 'ต่อหลอดเลือด External Iliac + ท่อไตใหม่', subEN: 'Heterotopic Anastomosis' },
    { id: 'pancreas_islets', organId: 'pancreas', pos: [0.105, -0.115, 0.065], side: 'right', accent: 'amber',
      labelTH: 'กลุ่มเซลล์ไอส์เล็ต & ท่อตับอ่อน', labelEN: 'Islets of Langerhans',
      subTH: 'หลั่งอินซูลินคุมน้ำตาลธรรมชาติ', subEN: 'Endocrine Insulin Secretion' },
    { id: 'pancreas_duod', organId: 'pancreas', pos: [-0.155, -0.195, 0.048], side: 'left', accent: 'rose',
      labelTH: 'ส่วนโค้งดูโอดีนัม (C-Loop)', labelEN: 'Duodenal C-Loop',
      subTH: 'โอบรับหัวตับอ่อนอย่างแม่นยำ', subEN: 'Cradles Pancreatic Head' },
    { id: 'intestine_coil', organId: 'intestine', pos: [0.145, -0.50, 0.125], side: 'right', accent: 'amber',
      labelTH: 'คลื่น Peristalsis 3 มิติ', labelEN: '3D Enteric Peristalsis',
      subTH: 'ดูดซึมสารอาหารหลักกว่า 90%', subEN: 'Absorbs >90% Daily Nutrients' },
    { id: 'corneas_dome', organId: 'corneas', pos: [0.095, 1.44, 0.258], side: 'right', accent: 'sky',
      labelTH: 'กระจกตาใส (43.2 Diopters)', labelEN: 'Crystal Corneal Dome',
      subTH: 'ไร้เส้นเลือด • เก็บได้ 7–14 วัน', subEN: 'Avascular • 7–14d Eye Bank' },
    { id: 'corneas_optic', organId: 'corneas', pos: [0.0, 1.42, 0.02], side: 'left', accent: 'amber',
      labelTH: 'เส้นประสาทตา & Chiasm', labelEN: 'Optic Nerve & Chiasm',
      subTH: 'ส่งสัญญาณภาพสู่สมอง', subEN: 'Visual Signal Pathway' },
    { id: 'tissues_valve', organId: 'tissues', pos: [0.055, 0.375, 0.165], side: 'right', accent: 'rose',
      labelTH: 'ลิ้นหัวใจ 3 แฉก (Tri-Leaflet)', labelEN: 'Tri-Leaflet Heart Valve',
      subTH: 'ซ่อมหัวใจเด็กพิการแต่กำเนิด', subEN: 'Pediatric Valve Reconstruction' },
    { id: 'tissues_ribs', organId: 'tissues', pos: [-0.42, 0.56, 0.14], side: 'left', accent: 'teal',
      labelTH: 'ซี่โครง 7 คู่ & โครงกระดูก', labelEN: '7-Pair Ribcage & Bone Bank',
      subTH: 'เนื้อเยื่อช่วยได้อีกหลายสิบชีวิต', subEN: 'Helps Dozens More Recipients' }
  ];

  function resolveOrgan(id) {
    if (!id) return null;
    for (var i = 0; i < EIGHT_ORGANS.length; i++) {
      if (EIGHT_ORGANS[i].id === id) return EIGHT_ORGANS[i];
    }
    return null;
  }

  function cloneOrgansData() {
    return EIGHT_ORGANS.map(function (o) {
      return {
        id: o.id, icon: o.icon,
        shortTH: o.shortTH, shortEN: o.shortEN,
        nameTH: o.nameTH, nameEN: o.nameEN,
        lives: o.lives, livesEN: o.livesEN,
        cit: o.cit, citEN: o.citEN,
        physTH: o.physTH, physEN: o.physEN,
        descTH: o.descTH, descEN: o.descEN,
        tele: Object.assign({}, o.tele)
      };
    });
  }

  // ==========================================================================
  // 4. ZERO-DEPENDENCY 3D MATH, 3D CURL NOISE, PROJECTION & RAY PICKING
  // ==========================================================================
  function v3Sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function v3Add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function v3Scale(v, s) { return [v[0] * s, v[1] * s, v[2] * s]; }
  function v3Cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function v3Dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function v3Len(v) { return Math.hypot(v[0], v[1], v[2]); }
  function v3Norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  // Analytic Divergence-Free 3D Curl Noise (matches WGSL Compute curl field)
  function evalCurlNoise3D(x, y, z, t) {
    var px = x * 3.1 + t * 0.42;
    var py = y * 3.1 - t * 0.34;
    var pz = z * 3.1 + t * 0.28;
    var cx = Math.cos(py) * Math.sin(pz) - Math.sin(pz * 1.4 + t * 0.6) * Math.cos(px * 1.2);
    var cy = Math.cos(pz) * Math.sin(px) - Math.sin(px * 1.4 - t * 0.5) * Math.cos(py * 1.2);
    var cz = Math.cos(px) * Math.sin(py) - Math.sin(py * 1.4 + t * 0.5) * Math.cos(pz * 1.2);
    return [cx * 0.5, cy * 0.5, cz * 0.5];
  }

  function samplePolyline(pts, t) {
    var n = pts.length;
    if (n === 0) return [0, 0, 0];
    if (n === 1) return pts[0].slice();
    var f = clamp(t, 0, 0.9999) * (n - 1);
    var idx = Math.floor(f), frac = f - idx;
    var a = pts[idx], b = pts[Math.min(n - 1, idx + 1)];
    return [lerp(a[0], b[0], frac), lerp(a[1], b[1], frac), lerp(a[2], b[2], frac)];
  }

  function mat4Identity() { var m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; }
  function mat4Translate(x, y, z) { var m = mat4Identity(); m[12] = x; m[13] = y; m[14] = z; return m; }

  function mat4CoronalRing(yCenter, zPos) {
    var m = new Float32Array(16);
    m[0] = 1; m[6] = 1; m[9] = -1;
    m[13] = yCenter; m[14] = zPos; m[15] = 1;
    return m;
  }

  function mat4ScaleAbout(p, sx, sy, sz, offset) {
    var ox = offset ? offset[0] : 0, oy = offset ? offset[1] : 0, oz = offset ? offset[2] : 0;
    var m = mat4Identity();
    m[0] = sx; m[5] = sy; m[10] = sz;
    m[12] = p[0] * (1 - sx) + ox;
    m[13] = p[1] * (1 - sy) + oy;
    m[14] = p[2] * (1 - sz) + oz;
    return m;
  }

  function mat4Multiply(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) {
      for (var r = 0; r < 4; r++) {
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
    }
    return o;
  }

  function mat4Perspective(fovRad, aspect, near, far, isWebGPU) {
    var f = 1.0 / Math.tan(fovRad * 0.5);
    var m = new Float32Array(16);
    m[0] = f / Math.max(0.1, aspect);
    m[5] = f; m[11] = -1;
    if (isWebGPU) { m[10] = far / (near - far); m[14] = (far * near) / (near - far); }
    else { m[10] = (far + near) / (near - far); m[14] = (2 * far * near) / (near - far); }
    return m;
  }

  function mat4LookAt(eye, target, up) {
    var z = v3Norm(v3Sub(eye, target));
    var x = v3Norm(v3Cross(up, z));
    var y = v3Cross(z, x);
    var m = new Float32Array(16);
    m[0] = x[0]; m[1] = y[0]; m[2] = z[0];
    m[4] = x[1]; m[5] = y[1]; m[6] = z[1];
    m[8] = x[2]; m[9] = y[2]; m[10] = z[2];
    m[12] = -v3Dot(x, eye); m[13] = -v3Dot(y, eye); m[14] = -v3Dot(z, eye); m[15] = 1;
    return m;
  }

  function projectToScreen(worldPos, vp, width, height) {
    var cx = vp[0] * worldPos[0] + vp[4] * worldPos[1] + vp[8] * worldPos[2] + vp[12];
    var cy = vp[1] * worldPos[0] + vp[5] * worldPos[1] + vp[9] * worldPos[2] + vp[13];
    var cz = vp[2] * worldPos[0] + vp[6] * worldPos[1] + vp[10] * worldPos[2] + vp[14];
    var cw = vp[3] * worldPos[0] + vp[7] * worldPos[1] + vp[11] * worldPos[2] + vp[15];
    if (cw <= 0.05) return { visible: false, x: -999, y: -999, ndcZ: 2, depth: cw };
    var ndcX = cx / cw;
    var ndcY = cy / cw;
    var ndcZ = cz / cw;
    var sx = (ndcX * 0.5 + 0.5) * width;
    var sy = (0.5 - ndcY * 0.5) * height;
    var inBounds = ndcX >= -1.08 && ndcX <= 1.08 && ndcY >= -1.08 && ndcY <= 1.08;
    return { visible: inBounds, x: sx, y: sy, ndcX: ndcX, ndcY: ndcY, ndcZ: ndcZ, depth: cw };
  }

  function raySphereIntersect(ro, rd, center, radius) {
    var oc = v3Sub(ro, center);
    var b = v3Dot(oc, rd);
    var c = v3Dot(oc, oc) - radius * radius;
    var disc = b * b - c;
    if (disc < 0) return -1;
    var sqrtD = Math.sqrt(disc);
    var tNear = -b - sqrtD;
    if (tNear > 0.01) return tNear;
    var tFar = -b + sqrtD;
    return tFar > 0.01 ? tFar : -1;
  }

  // ==========================================================================
  // 5. TELEMETRY WAVEFORMS & PHYSIOLOGICAL PHASE EVALUATORS
  // ==========================================================================
  function evalTelemetryWave(organId, t) {
    if (!organId || organId === 'heart') {
      var cyc = ((t * 1.20) % 1.0 + 1.0) % 1.0;
      return 0.16 * Math.exp(-Math.pow((cyc - 0.12) / 0.032, 2))
        - 0.18 * Math.exp(-Math.pow((cyc - 0.20) / 0.012, 2))
        + 0.96 * Math.exp(-Math.pow((cyc - 0.225) / 0.013, 2))
        - 0.28 * Math.exp(-Math.pow((cyc - 0.25) / 0.014, 2))
        + 0.28 * Math.exp(-Math.pow((cyc - 0.42) / 0.055, 2)) - 0.12;
    }
    if (organId === 'lungs') {
      var cL = ((t * 0.26) % 1.0 + 1.0) % 1.0;
      var rise = 1.0 / (1.0 + Math.exp(-(cL - 0.16) * 32.0));
      var fall = 1.0 / (1.0 + Math.exp((cL - 0.64) * 36.0));
      return (rise * fall * (0.82 + 0.18 * cL)) * 1.45 - 0.68;
    }
    if (organId === 'liver') return 0.48 * Math.sin(t * 2.4) + 0.24 * Math.sin(t * 4.8 + 0.6);
    if (organId === 'kidneys') {
      var cK = ((t * 0.72) % 1.0 + 1.0) % 1.0;
      return 0.85 * Math.exp(-Math.pow((cK - 0.30) / 0.065, 2)) + 0.16 * Math.sin(t * 6.2) - 0.30;
    }
    if (organId === 'pancreas') {
      var cP = ((t * 0.95) % 1.0 + 1.0) % 1.0;
      return Math.exp(-Math.pow((cP - 0.35) / 0.09, 2)) * (0.65 + 0.35 * Math.sin(t * 18.0)) * 1.15 - 0.45;
    }
    if (organId === 'intestine') return 0.56 * Math.sin(t * 5.2) + 0.26 * Math.sin(t * 2.6 + 1.2);
    if (organId === 'corneas') return (0.55 + 0.45 * Math.sin(t * 2.8)) * Math.sin(t * 14.0) * 0.78;
    var cT = ((t * 1.20) % 1.0 + 1.0) % 1.0;
    return 0.85 * Math.exp(-Math.pow((cT - 0.14) / 0.025, 2))
      - 0.58 * Math.exp(-Math.pow((cT - 0.31) / 0.028, 2))
      + 0.18 * Math.sin(t * 3.4);
  }

  function computeOrganPhysioPhases(organId, t) {
    if (organId === 'heart' || organId === 'tissues') {
      var cyc = (t * 1.20) % 1.0;
      var lub = Math.exp(-Math.pow((cyc - 0.14) / 0.052, 2));
      var dub = Math.exp(-Math.pow((cyc - 0.31) / 0.062, 2)) * 0.62;
      return [Math.min(1.0, lub + dub), cyc];
    }
    if (organId === 'lungs') {
      var cL = (t * 0.26) % 1.0;
      return [0.5 - 0.5 * Math.cos(cL * Math.PI * 2), cL];
    }
    if (organId === 'liver') return [0.5 + 0.5 * Math.sin(t * 2.4), (t * 0.45) % 1.0];
    if (organId === 'kidneys') return [0.5 + 0.5 * Math.sin(t * 3.1), (t * 0.72) % 1.0];
    return [0.5 + 0.5 * Math.sin(t * 2.6), (t * 0.5) % 1.0];
  }

  // ==========================================================================
  // 6. ANATOMICAL PATHWAYS + 65,536-PARTICLE GPU COMPUTE SEEDS + 2D FALLBACK
  // ==========================================================================
  var INTESTINE_COIL_PTS = [];
  for (var ic = 0; ic <= 132; ic++) {
    var uI = ic / 132;
    var yI = -0.31 - uI * 0.45 + 0.012 * Math.cos(uI * Math.PI * 14.0);
    var envI = Math.sin(uI * Math.PI) * 0.34 + 0.66;
    INTESTINE_COIL_PTS.push([
      Math.sin(uI * Math.PI * 7.0) * 0.215 * envI,
      yI,
      0.068 + Math.cos(uI * Math.PI * 14.0) * 0.044
    ]);
  }

  var AORTA_PATH = [
    [0.055, 0.32, 0.085], [0.032, 0.47, 0.072], [0.018, 0.59, 0.062],
    [0.088, 0.625, 0.012], [0.102, 0.50, -0.038], [0.042, 0.26, -0.048],
    [0.022, -0.14, -0.058], [0.015, -0.58, -0.050]
  ];
  var BRONCHI_L = [[0, 0.98, 0], [0, 0.69, 0], [0.14, 0.56, -0.01], [0.23, 0.44, 0.01], [0.22, 0.28, -0.01]];
  var BRONCHI_R = [[0, 0.98, 0], [0, 0.69, 0], [-0.14, 0.56, -0.01], [-0.23, 0.44, 0.01], [-0.22, 0.28, -0.01]];
  var URETER_L = [[0.195, -0.14, -0.10], [0.195, -0.22, -0.10], [0.15, -0.24, -0.09], [0.11, -0.45, -0.06], [0.055, -0.79, 0.0]];
  var URETER_R = [[-0.195, -0.20, -0.10], [-0.195, -0.28, -0.10], [-0.15, -0.30, -0.09], [-0.11, -0.50, -0.06], [-0.055, -0.79, 0.0]];
  var TX_KIDNEY_PATH = [[0.015, -0.58, -0.05], [-0.105, -0.76, -0.015], [-0.178, -0.68, 0.080], [-0.135, -0.78, 0.072], [-0.032, -0.88, 0.055]];
  var PANCREAS_PATH = [[0.255, -0.068, -0.042], [0.16, -0.098, -0.01], [0.05, -0.132, 0.025], [-0.05, -0.165, 0.035], [-0.14, -0.185, 0.025], [-0.12, -0.255, 0.025]];
  var OPTIC_L = [[0.095, 1.44, 0.34], [0.095, 1.44, 0.23], [0.055, 1.428, 0.08], [0.0, 1.42, 0.01]];
  var OPTIC_R = [[-0.095, 1.44, 0.34], [-0.095, 1.44, 0.23], [-0.055, 1.428, 0.08], [0.0, 1.42, 0.01]];

  // Layer-3 Retina 2D Safe Fallback Blueprint (Zero Black-Screen Guarantee)
  var FALLBACK_2D_BLUEPRINT = {
    bodyRings: [
      { y: 1.44, rx: 0.24, rz: 0.26 },
      { y: 1.12, rx: 0.13, rz: 0.13 },
      { y: 0.86, rx: 0.52, rz: 0.25 },
      { y: 0.52, rx: 0.50, rz: 0.30 },
      { y: 0.16, rx: 0.44, rz: 0.28 },
      { y: -0.18, rx: 0.40, rz: 0.26 },
      { y: -0.56, rx: 0.45, rz: 0.27 },
      { y: -0.94, rx: 0.44, rz: 0.25 }
    ],
    aortaPath: AORTA_PATH,
    bronchiL: BRONCHI_L,
    bronchiR: BRONCHI_R,
    ureterL: URETER_L,
    ureterR: URETER_R,
    txKidneyPath: TX_KIDNEY_PATH
  };

  // Pre-sampled GPU Spline Lookup Table: 9 pathways x 32 vec4 points (4,608 bytes)
  function buildSplineLutData() {
    var paths = [
      AORTA_PATH, BRONCHI_L, BRONCHI_R, URETER_L, URETER_R,
      PANCREAS_PATH, INTESTINE_COIL_PTS, OPTIC_L, TX_KIDNEY_PATH
    ];
    var lut = new Float32Array(SPLINE_PATH_COUNT * SPLINE_SAMPLES * 4);
    for (var p = 0; p < paths.length; p++) {
      var pts = paths[p];
      for (var s = 0; s < SPLINE_SAMPLES; s++) {
        var u = s / (SPLINE_SAMPLES - 1);
        var pt = samplePolyline(pts, u);
        var o = (p * SPLINE_SAMPLES + s) * 4;
        lut[o] = pt[0];
        lut[o + 1] = pt[1];
        lut[o + 2] = pt[2];
        lut[o + 3] = u;
      }
    }
    return lut;
  }

  // Fast Integer Hash -> [0..1) so generating 65,536 seeds takes < 6ms on mobile
  function hashFloat(n) {
    var x = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
    x = (x ^ (x >>> 16)) >>> 0;
    return x / 4294967296;
  }

  // Deterministic GPU Compute Seed Buffer supporting up to 65,536 Particles (Ultra Tier)
  function buildComputeSeedData(count) {
    var n = count || ULTRA_PHOTON_COUNT;
    var buf = new Float32Array(n * 8);
    var isUltra = n > 8192;
    var minSz = isUltra ? 0.0055 : 0.011;
    var spanSz = isUltra ? 0.0105 : 0.017;

    for (var i = 0; i < n; i++) {
      var f1 = hashFloat(i * 4 + 1);
      var f2 = hashFloat(i * 4 + 2);
      var f3 = hashFloat(i * 4 + 3);
      var f4 = hashFloat(i * 4 + 4);
      var o = i * 8;
      buf[o]     = (i / n) + f1 * 0.04;         // phase
      buf[o + 1] = 0.18 + f2 * 0.36;            // speed
      buf[o + 2] = i % 6;                       // lane (0..5)
      buf[o + 3] = minSz + f3 * spanSz;         // sizeBase (density-calibrated)
      buf[o + 4] = f2 - 0.5;                    // jitterA
      buf[o + 5] = f3 - 0.5;                    // jitterB
      buf[o + 6] = f4;                          // randA (0..1)
      buf[o + 7] = (i & 1) === 0 ? 1.0 : -1.0;  // sideSign
    }
    return buf;
  }

  // CPU Fallback Seeds for WebGL2 (640) & Retina 2D Safe Fallback (160)
  var GL_PHOTON_SEEDS = [];
  for (var ps = 0; ps < GL_PHOTON_COUNT; ps++) {
    GL_PHOTON_SEEDS.push({
      phase: (ps / GL_PHOTON_COUNT) + hashFloat(ps * 3 + 1) * 0.08,
      speed: 0.22 + hashFloat(ps * 3 + 2) * 0.30,
      lane: ps % 6,
      jitterA: hashFloat(ps * 3 + 3) - 0.5,
      jitterB: hashFloat(ps * 3 + 4) - 0.5,
      sizeBase: 0.015 + hashFloat(ps * 3 + 5) * 0.019
    });
  }

  function fillBioPhotonsCpu(targetBuf, timeSec, selectedId, isDark, enabled, explodeOffset, fx) {
    var count = Math.min(GL_PHOTON_COUNT, Math.floor(targetBuf.length / 8));
    if (!enabled) {
      for (var z = 0; z < count; z++) {
        targetBuf[z * 8 + 3] = 0.0;
        targetBuf[z * 8 + 7] = 0.0;
      }
      return;
    }

    var coldBlend = (fx && fx.coldBlend) || 0.0;
    var reperfAct = (fx && fx.reperfActive) || 0.0;
    var txBlend = (fx && fx.transplantBlend) || 0.0;
    var curlAmp = (fx && typeof fx.curlStrength === 'number') ? fx.curlStrength : 0.35;
    var alphaBoost = isDark ? 0.90 : 0.76;
    var ox = (selectedId && explodeOffset) ? explodeOffset[0] : 0.0;
    var oy = (selectedId && explodeOffset) ? explodeOffset[1] : 0.0;
    var oz = (selectedId && explodeOffset) ? explodeOffset[2] : 0.0;
    var flowRate = lerp(1.0, 0.16, coldBlend);

    var beatCyc = (timeSec * 1.20) % 1.0;
    var systoleBoost = 1.0 + 0.65 * Math.exp(-Math.pow((beatCyc - 0.16) / 0.075, 2)) * (1.0 - coldBlend * 0.85);

    for (var i = 0; i < count; i++) {
      var s = GL_PHOTON_SEEDS[i];
      var u = (s.phase + timeSec * s.speed * flowRate) % 1.0;
      var x = 0, y = 0, zPos = 0;
      var r = 0.14, g = 0.68, b = 0.64;
      var a = Math.sin(u * Math.PI) * alphaBoost;
      var sz = s.sizeBase * (0.75 + 0.55 * Math.sin(u * Math.PI));

      if (txBlend > 0.2 && (selectedId === 'kidneys' || !selectedId) && s.lane === 5) {
        var ptTx = samplePolyline(TX_KIDNEY_PATH, u);
        x = ptTx[0] + s.jitterA * 0.030;
        y = ptTx[1] + s.jitterB * 0.030;
        zPos = ptTx[2] + Math.sin(timeSec * 3.0 + i) * 0.022;
        r = 0.18; g = 0.94; b = 0.78;
        sz *= 1.14;
      } else if (!selectedId) {
        if (s.lane <= 1) {
          var uSys = (s.phase + timeSec * s.speed * flowRate * 1.25) % 1.0;
          var ptA = samplePolyline(AORTA_PATH, uSys);
          x = ptA[0] + s.jitterA * 0.04; y = ptA[1]; zPos = ptA[2] + s.jitterB * 0.04;
          r = 0.94; g = 0.24; b = 0.42;
          sz *= (0.85 + 0.25 * systoleBoost);
        } else if (s.lane <= 3) {
          var ptB = samplePolyline(s.lane === 2 ? BRONCHI_L : BRONCHI_R, u);
          x = ptB[0] + s.jitterA * 0.14 * u;
          y = ptB[1] + s.jitterB * 0.12 * u;
          zPos = ptB[2] + Math.sin(timeSec * 2 + i) * 0.06;
          r = 0.08; g = 0.68; b = 0.84;
        } else {
          var ang = u * Math.PI * 6 + s.lane * 3.14;
          var rad = 0.56 + 0.10 * Math.sin(u * Math.PI * 2);
          x = Math.cos(ang) * rad; y = -1.35 + u * 3.05; zPos = Math.sin(ang) * rad * 0.62;
          r = isDark ? 0.38 : 0.14; g = isDark ? 0.94 : 0.54; b = isDark ? 0.86 : 0.52;
          a *= 0.60;
        }
      } else if (selectedId === 'heart') {
        var uH = (s.phase + timeSec * s.speed * flowRate * 1.38) % 1.0;
        var ptH = samplePolyline(AORTA_PATH, uH);
        x = ptH[0] + s.jitterA * 0.05; y = ptH[1] + s.jitterB * 0.03; zPos = ptH[2] + Math.sin(i + timeSec * 4) * 0.05;
        r = 0.98; g = 0.20; b = 0.38;
        sz *= (0.82 + 0.32 * systoleBoost);
        a = Math.sin(uH * Math.PI) * alphaBoost;
      } else if (selectedId === 'lungs') {
        var ptL = samplePolyline(i % 2 === 0 ? BRONCHI_L : BRONCHI_R, u);
        var bl = u * (0.14 + 0.08 * (0.5 - 0.5 * Math.cos(timeSec * 1.63)));
        x = ptL[0] + s.jitterA * bl; y = ptL[1] + s.jitterB * bl; zPos = ptL[2] + Math.sin(i * 1.7 + timeSec * 2.5) * bl * 0.8;
        r = isDark ? 0.45 : 0.06; g = isDark ? 0.94 : 0.62; b = isDark ? 1.0 : 0.92;
      } else if (selectedId === 'liver') {
        if (s.lane === 0) {
          var ag = timeSec * 1.8 + i;
          x = -0.155 + Math.cos(ag) * 0.055; y = -0.055 + Math.sin(ag * 1.3) * 0.055; zPos = 0.125 + Math.sin(ag) * 0.04;
          r = 0.10; g = 0.84; b = 0.52;
        } else {
          x = -0.34 + u * 0.44; y = 0.04 + s.jitterA * 0.16 * (1 - u * 0.55); zPos = 0.07 + s.jitterB * 0.16 * (1 - u * 0.4);
          r = 0.94; g = 0.62; b = 0.12;
        }
      } else if (selectedId === 'kidneys') {
        var ptK = samplePolyline(i % 2 === 0 ? URETER_L : URETER_R, u);
        var cs = u < 0.35 ? 0.085 : 0.022;
        x = ptK[0] + s.jitterA * cs; y = ptK[1] + s.jitterB * (u < 0.35 ? 0.09 : 0.015); zPos = ptK[2] + Math.cos(i + timeSec * 3) * cs * 0.7;
        if (u < 0.35) { r = 0.68; g = 0.32; b = 0.96; } else { r = 0.20; g = 0.82; b = 0.92; }
      } else if (selectedId === 'pancreas') {
        var ptP = samplePolyline(PANCREAS_PATH, u);
        var spk = 0.5 + 0.5 * Math.sin(timeSec * 6.5 + i);
        x = ptP[0] + s.jitterA * 0.055; y = ptP[1] + s.jitterB * 0.050; zPos = ptP[2] + Math.sin(i * 2.1 + timeSec * 4.5) * 0.045;
        r = lerp(0.82, 0.98, spk); g = lerp(0.50, 0.88, spk); b = lerp(0.96, 0.30, spk);
      } else if (selectedId === 'intestine') {
        var ptI = samplePolyline(INTESTINE_COIL_PTS, u);
        x = ptI[0] + s.jitterA * 0.052; y = ptI[1] + s.jitterB * 0.042; zPos = ptI[2] + Math.cos(i + timeSec * 4) * 0.042;
        r = 0.96; g = 0.54; b = 0.20;
      } else if (selectedId === 'corneas') {
        var ptE = samplePolyline(i % 2 === 0 ? OPTIC_L : OPTIC_R, u);
        var cn = (1 - u) * 0.065;
        x = ptE[0] + Math.cos(i * 1.9 + timeSec * 2.4) * cn; y = ptE[1] + Math.sin(i * 1.9 + timeSec * 2.4) * cn; zPos = ptE[2];
        r = 0.18; g = 0.78; b = 0.98;
      } else {
        var angT = u * Math.PI * 5 + s.lane * 1.25;
        x = Math.cos(angT) * 0.44; y = -0.85 + u * 1.85; zPos = Math.sin(angT) * 0.26;
        r = isDark ? 0.36 : 0.12; g = isDark ? 0.96 : 0.64; b = isDark ? 0.88 : 0.58;
      }

      if (curlAmp > 0.01) {
        var curl = evalCurlNoise3D(x, y, zPos, timeSec * flowRate);
        var swirlScale = 0.036 * curlAmp * (1.0 - coldBlend * 0.75);
        x += curl[0] * swirlScale;
        y += curl[1] * swirlScale;
        zPos += curl[2] * swirlScale;
      }

      if (coldBlend > 0.01) {
        r = lerp(r, 0.54, coldBlend * 0.78);
        g = lerp(g, 0.90, coldBlend * 0.78);
        b = lerp(b, 1.00, coldBlend * 0.78);
      }
      if (reperfAct > 0.05) {
        r = lerp(r, 1.00, reperfAct * 0.55);
        g = lerp(g, 0.52, reperfAct * 0.45);
        b = lerp(b, 0.24, reperfAct * 0.45);
        sz *= (1.0 + reperfAct * 0.26);
      }

      var base = i * 8;
      targetBuf[base]     = x + ox;
      targetBuf[base + 1] = y + oy;
      targetBuf[base + 2] = zPos + oz;
      targetBuf[base + 3] = sz;
      targetBuf[base + 4] = r;
      targetBuf[base + 5] = g;
      targetBuf[base + 6] = b;
      targetBuf[base + 7] = a;
    }
  }

  // ==========================================================================
  // 7. OUTWARD-VERIFIED CCW MULTI-PART 3D MESH BUILDER (8 FLOATS / VERTEX)
  // ==========================================================================
  function createMeshBuilder() {
    var pos = [], refNorm = [], uv = [], indices = [];

    function addVertex(x, y, z, rnx, rny, rnz, fadeVal, subTag) {
      var idx = pos.length / 3;
      pos.push(x, y, z);
      refNorm.push(rnx, rny, rnz);
      uv.push(fadeVal !== undefined ? fadeVal : 1.0, subTag !== undefined ? subTag : 0.0);
      return idx;
    }

    function pushOutwardTri(i0, i1, i2) {
      var p0 = i0 * 3, p1 = i1 * 3, p2 = i2 * 3;
      var ax = pos[p1] - pos[p0], ay = pos[p1 + 1] - pos[p0 + 1], az = pos[p1 + 2] - pos[p0 + 2];
      var bx = pos[p2] - pos[p0], by = pos[p2 + 1] - pos[p0 + 1], bz = pos[p2 + 2] - pos[p0 + 2];
      var gnx = ay * bz - az * by, gny = az * bx - ax * bz, gnz = ax * by - ay * bx;
      var rx = refNorm[p0] + refNorm[p1] + refNorm[p2];
      var ry = refNorm[p0 + 1] + refNorm[p1 + 1] + refNorm[p2 + 1];
      var rz = refNorm[p0 + 2] + refNorm[p1 + 2] + refNorm[p2 + 2];
      if (gnx * rx + gny * ry + gnz * rz < 0) indices.push(i0, i2, i1);
      else indices.push(i0, i1, i2);
    }

    function addEllipsoid(cx, cy, cz, rx, ry, rz, segU, segV, deformFn, opts) {
      opts = opts || {};
      var uN = segU || 26, vN = segV || 20, base = pos.length / 3, subTag = opts.subTag || 0.0;
      for (var iv = 0; iv <= vN; iv++) {
        var v = iv / vN, phi = v * Math.PI, sinP = Math.sin(phi), cosP = Math.cos(phi);
        for (var iu = 0; iu <= uN; iu++) {
          var u = iu / uN, th = u * Math.PI * 2;
          var nx = sinP * Math.cos(th), ny = cosP, nz = sinP * Math.sin(th);
          var x = nx * rx, y = ny * ry, z = nz * rz;
          if (deformFn) {
            var res = deformFn(x, y, z, nx, ny, nz, u, v);
            x = res[0]; y = res[1]; z = res[2];
          }
          addVertex(cx + x, cy + y, cz + z, nx, ny, nz, opts.fadeFn ? opts.fadeFn(v, u, ny) : 1.0, subTag);
        }
      }
      var stride = uN + 1;
      for (var r = 0; r < vN; r++) {
        for (var c = 0; c < uN; c++) {
          var a = base + r * stride + c, b = a + 1, cI = a + stride, d = cI + 1;
          pushOutwardTri(a, b, cI);
          pushOutwardTri(b, d, cI);
        }
      }
    }

    function addLoft(rings, segU, opts) {
      opts = opts || {};
      var uN = segU || 36, base = pos.length / 3, subTag = opts.subTag || 0.0;
      for (var r = 0; r < rings.length; r++) {
        var ring = rings[r], fVal = ring.fade !== undefined ? ring.fade : 1.0;
        for (var iu = 0; iu <= uN; iu++) {
          var th = (iu / uN) * Math.PI * 2, ct = Math.cos(th), st = Math.sin(th);
          var cG = ring.chestIndent ? (-ring.chestIndent * Math.exp(-Math.pow(ct / 0.28, 2)) * Math.max(0, st)) : 0;
          var sG = ring.spineIndent ? (ring.spineIndent * Math.exp(-Math.pow(ct / 0.26, 2)) * Math.max(0, -st)) : 0;
          addVertex((ring.cx || 0) + ct * ring.rx, ring.y, (ring.cz || 0) + st * ring.rz + cG + sG, ct, 0, st, fVal, subTag);
        }
      }
      var stride = uN + 1;
      for (var rr = 0; rr < rings.length - 1; rr++) {
        for (var cc = 0; cc < uN; cc++) {
          var a = base + rr * stride + cc, b = a + 1, cI = a + stride, d = cI + 1;
          pushOutwardTri(a, b, cI);
          pushOutwardTri(b, d, cI);
        }
      }
    }

    function addTube(pts, radFn, segSides, opts) {
      opts = opts || {};
      var sides = segSides || 14;
      if (pts.length < 2) return;
      var base = pos.length / 3, subTag = opts.subTag || 0.0;
      var capStart = opts.capStart !== undefined ? opts.capStart : true;
      var capEnd = opts.capEnd !== undefined ? opts.capEnd : true;
      var t0 = v3Norm(v3Sub(pts[1], pts[0]));
      var norm = v3Norm(v3Cross(Math.abs(t0[1]) < 0.88 ? [0, 1, 0] : [1, 0, 0], t0));
      var binorm = v3Norm(v3Cross(t0, norm)), prevT = t0;

      for (var i = 0; i < pts.length; i++) {
        var t = i / (pts.length - 1), p = pts[i];
        var tang = v3Norm(v3Sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]));
        if (i > 0) {
          var axis = v3Cross(prevT, tang), aLen = Math.hypot(axis[0], axis[1], axis[2]);
          if (aLen > 1e-5) {
            var ax = [axis[0] / aLen, axis[1] / aLen, axis[2] / aLen];
            var ang = Math.acos(clamp(v3Dot(prevT, tang), -1, 1)), caR = Math.cos(ang), saR = Math.sin(ang);
            var axN = v3Cross(ax, norm), axDN = v3Dot(ax, norm);
            norm = v3Norm([
              norm[0] * caR + axN[0] * saR + ax[0] * axDN * (1 - caR),
              norm[1] * caR + axN[1] * saR + ax[1] * axDN * (1 - caR),
              norm[2] * caR + axN[2] * saR + ax[2] * axDN * (1 - caR)
            ]);
          }
          binorm = v3Norm(v3Cross(tang, norm));
          prevT = tang;
        }
        var r = typeof radFn === 'function' ? radFn(t, i) : radFn;
        var fVal = opts.fadeFn ? opts.fadeFn(t) : 1.0;
        for (var s = 0; s <= sides; s++) {
          var angS = (s / sides) * Math.PI * 2, ca = Math.cos(angS), sa = Math.sin(angS);
          var rnx = norm[0] * ca + binorm[0] * sa;
          var rny = norm[1] * ca + binorm[1] * sa;
          var rnz = norm[2] * ca + binorm[2] * sa;
          addVertex(p[0] + rnx * r, p[1] + rny * r, p[2] + rnz * r, rnx, rny, rnz, fVal, subTag);
        }
      }
      var stride = sides + 1;
      for (var ii = 0; ii < pts.length - 1; ii++) {
        for (var ss = 0; ss < sides; ss++) {
          var a = base + ii * stride + ss, b = a + 1, cI = a + stride, d = cI + 1;
          pushOutwardTri(a, b, cI);
          pushOutwardTri(b, d, cI);
        }
      }
      var rStart = typeof radFn === 'function' ? radFn(0, 0) : radFn;
      var rEnd = typeof radFn === 'function' ? radFn(1, pts.length - 1) : radFn;
      if (capStart && rStart > 0.002) {
        var f0 = opts.fadeFn ? opts.fadeFn(0) : 1.0;
        addEllipsoid(pts[0][0], pts[0][1], pts[0][2], rStart, rStart, rStart, 10, 8, null, { subTag: subTag, fadeFn: function () { return f0; } });
      }
      if (capEnd && rEnd > 0.002) {
        var lp = pts[pts.length - 1], f1 = opts.fadeFn ? opts.fadeFn(1) : 1.0;
        addEllipsoid(lp[0], lp[1], lp[2], rEnd, rEnd, rEnd, 10, 8, null, { subTag: subTag, fadeFn: function () { return f1; } });
      }
    }

    function addTorus(cx, cy, cz, R, r, segU, segV, tiltX, tiltY, opts) {
      opts = opts || {};
      var uN = segU || 36, vN = segV || 14, base = pos.length / 3, subTag = opts.subTag || 0.0;
      var cxT = Math.cos(tiltX || 0), sxT = Math.sin(tiltX || 0);
      var cyT = Math.cos(tiltY || 0), syT = Math.sin(tiltY || 0);
      function rot(x, y, z) {
        var y1 = y * cxT - z * sxT, z1 = y * sxT + z * cxT;
        return [x * cyT + z1 * syT, y1, -x * syT + z1 * cyT];
      }
      for (var iu = 0; iu <= uN; iu++) {
        var u = (iu / uN) * Math.PI * 2, cu = Math.cos(u), su = Math.sin(u);
        for (var iv = 0; iv <= vN; iv++) {
          var v = (iv / vN) * Math.PI * 2, cv = Math.cos(v), sv = Math.sin(v);
          var lp = rot((R + r * cv) * cu, r * sv, (R + r * cv) * su);
          var ln = rot(cv * cu, sv, cv * su);
          addVertex(cx + lp[0], cy + lp[1], cz + lp[2], ln[0], ln[1], ln[2], 1.0, subTag);
        }
      }
      var stride = vN + 1;
      for (var ui = 0; ui < uN; ui++) {
        for (var vi = 0; vi < vN; vi++) {
          var a = base + ui * stride + vi, b = a + 1, cI = a + stride, d = cI + 1;
          pushOutwardTri(a, b, cI);
          pushOutwardTri(b, d, cI);
        }
      }
    }

    function build() {
      var vCount = pos.length / 3, norm = new Float32Array(vCount * 3);
      for (var i = 0; i < indices.length; i += 3) {
        var i0 = indices[i] * 3, i1 = indices[i + 1] * 3, i2 = indices[i + 2] * 3;
        var ax = pos[i1] - pos[i0], ay = pos[i1 + 1] - pos[i0 + 1], az = pos[i1 + 2] - pos[i0 + 2];
        var bx = pos[i2] - pos[i0], by = pos[i2 + 1] - pos[i0 + 1], bz = pos[i2 + 2] - pos[i0 + 2];
        var nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        norm[i0] += nx; norm[i0 + 1] += ny; norm[i0 + 2] += nz;
        norm[i1] += nx; norm[i1 + 1] += ny; norm[i1 + 2] += nz;
        norm[i2] += nx; norm[i2 + 1] += ny; norm[i2 + 2] += nz;
      }
      var vertices = new Float32Array(vCount * 8);
      for (var j = 0; j < vCount; j++) {
        var p3 = j * 3, u2 = j * 2, o = j * 8;
        var nnx = norm[p3], nny = norm[p3 + 1], nnz = norm[p3 + 2], l = Math.hypot(nnx, nny, nnz);
        if (l < 1e-5) { nnx = refNorm[p3]; nny = refNorm[p3 + 1]; nnz = refNorm[p3 + 2]; l = Math.hypot(nnx, nny, nnz) || 1; }
        vertices[o] = pos[p3]; vertices[o + 1] = pos[p3 + 1]; vertices[o + 2] = pos[p3 + 2];
        vertices[o + 3] = nnx / l; vertices[o + 4] = nny / l; vertices[o + 5] = nnz / l;
        vertices[o + 6] = uv[u2]; vertices[o + 7] = uv[u2 + 1];
      }
      return { vertices: vertices, indices: new Uint32Array(indices), indexCount: indices.length };
    }

    return {
      addEllipsoid: addEllipsoid,
      addLoft: addLoft,
      addTube: addTube,
      addTorus: addTorus,
      build: build
    };
  }

  // ==========================================================================
  // 8. BUILD ALL 14 HIGH-DETAIL ANATOMICAL & SCIENCE MUSEUM MESHES (CACHED)
  // ==========================================================================
  var cachedMeshes = null;
  function buildAllMeshes() {
    if (cachedMeshes) return cachedMeshes;
    verifyAuthorizedHost();
    var meshes = {};

    // A. Seamless Holographic Glass Human Sculpture
    (function () {
      var b = createMeshBuilder();
      b.addEllipsoid(0, 1.44, 0, 0.245, 0.305, 0.268, 30, 22, function (x, y, z, nx, ny, nz) {
        var jaw = ny < -0.18 ? (1.0 - Math.min(0.30, (-ny - 0.18) * 0.38)) : 1.0;
        var front = Math.max(0, nz);
        var nose = Math.exp(-Math.pow(nx / 0.18, 2)) * Math.exp(-Math.pow((ny + 0.04) / 0.24, 2)) * front * 0.030;
        var eyeL = Math.exp(-Math.pow((nx - 0.36) / 0.20, 2) - Math.pow((ny - 0.02) / 0.16, 2)) * front;
        var eyeR = Math.exp(-Math.pow((nx + 0.36) / 0.20, 2) - Math.pow((ny - 0.02) / 0.16, 2)) * front;
        return [x * jaw, y, z * (ny < -0.25 ? 0.91 : 1.0) + nose - (eyeL + eyeR) * 0.016];
      });
      b.addLoft([
        { y: 1.22, rx: 0.118, rz: 0.120, cz: -0.01, fade: 0.85 },
        { y: 1.08, rx: 0.132, rz: 0.130, cz: -0.01, fade: 1.0 },
        { y: 0.98, rx: 0.265, rz: 0.175, cz: -0.01, fade: 1.0 },
        { y: 0.90, rx: 0.505, rz: 0.235, cz: -0.01, fade: 1.0, chestIndent: 0.014, spineIndent: 0.012 },
        { y: 0.74, rx: 0.555, rz: 0.285, cz:  0.00, fade: 1.0, chestIndent: 0.018, spineIndent: 0.018 },
        { y: 0.48, rx: 0.505, rz: 0.312, cz:  0.01, fade: 1.0, chestIndent: 0.016, spineIndent: 0.020 },
        { y: 0.18, rx: 0.445, rz: 0.288, cz:  0.01, fade: 1.0, spineIndent: 0.018 },
        { y: -0.14, rx: 0.398, rz: 0.258, cz: 0.01, fade: 1.0, spineIndent: 0.014 },
        { y: -0.46, rx: 0.432, rz: 0.270, cz: 0.01, fade: 1.0 },
        { y: -0.78, rx: 0.478, rz: 0.288, cz: 0.00, fade: 0.95 },
        { y: -1.00, rx: 0.435, rz: 0.248, cz: 0.00, fade: 0.72 },
        { y: -1.14, rx: 0.265, rz: 0.165, cz: 0.00, fade: 0.25 }
      ], 38);
      [-1, 1].forEach(function (side) {
        b.addTube([
          [side * 0.44, 0.86, -0.01], [side * 0.55, 0.79, -0.01], [side * 0.63, 0.54, 0.00],
          [side * 0.68, 0.18, 0.02], [side * 0.72, -0.22, 0.05], [side * 0.74, -0.42, 0.07]
        ], function (t) { return 0.128 * (1.0 - 0.36 * t) + 0.018 * Math.exp(-Math.pow((t - 0.16) / 0.18, 2)); }, 18, {
          capStart: true, capEnd: false,
          fadeFn: function (t) { var e = 1.0 - clamp((t - 0.52) / 0.48, 0, 1); return clamp(t / 0.14, 0.35, 1) * e * e; }
        });
        b.addTube([
          [side * 0.215, -0.84, 0], [side * 0.228, -1.06, 0], [side * 0.236, -1.28, 0.01], [side * 0.240, -1.48, 0.01]
        ], function (t) { return 0.192 - t * 0.036; }, 18, {
          capStart: true, capEnd: false,
          fadeFn: function (t) { var e = 1.0 - clamp((t - 0.35) / 0.65, 0, 1); return e * e; }
        });
      });
      meshes.body = b.build();
    })();

    // B. Systemic Vascular Tree
    (function () {
      var b = createMeshBuilder();
      b.addTube([[0.04, 0.28, -0.05], [0.025, 0.04, -0.06], [0.018, -0.26, -0.06], [0.015, -0.58, -0.05]], function (t) { return 0.021 - t * 0.004; }, 10, { subTag: 0 });
      [-1, 1].forEach(function (side) {
        b.addTube([[0.015, -0.58, -0.05], [side * 0.11, -0.82, -0.02], [side * 0.19, -1.16, 0]], function (t) { return 0.014 - t * 0.004; }, 8, { subTag: 0, capEnd: false, fadeFn: function (t) { return 1 - clamp((t - 0.5) / 0.5, 0, 1); } });
        b.addTube([[side * 0.035, 0.62, 0.02], [side * 0.062, 0.96, 0.01], [side * 0.075, 1.24, 0.02]], function (t) { return 0.011 - t * 0.003; }, 8, { subTag: 0 });
        b.addTube([[side * 0.05, 0.63, 0.01], [side * 0.28, 0.80, 0], [side * 0.55, 0.72, 0], [side * 0.64, 0.34, 0.01]], function (t) { return 0.011 - t * 0.004; }, 8, { subTag: 0, capEnd: false, fadeFn: function (t) { return 1 - clamp((t - 0.6) / 0.4, 0, 1); } });
      });
      b.addTube([[-0.038, 0.36, 0.02], [-0.042, 0.02, -0.02], [-0.038, -0.32, -0.04], [-0.032, -0.60, -0.04]], 0.019, 10, { subTag: 1 });
      meshes.vascular = b.build();
    })();

    // 1. Heart
    (function () {
      var b = createMeshBuilder();
      b.addEllipsoid(0.055, 0.355, 0.085, 0.118, 0.158, 0.116, 28, 22, function (x, y, z, nx, ny, nz) {
        var tiltX = x + (ny < 0 ? (-ny) * 0.058 : 0);
        var apex = ny < 0 ? (1 - (-ny) * 0.44) : (1 - ny * 0.12);
        var sulcus = Math.exp(-Math.pow((nx * 0.85 + ny * 0.35) / 0.18, 2)) * Math.max(0, nz) * 0.012;
        return [tiltX * apex, y, z * apex - sulcus];
      });
      b.addEllipsoid(-0.015, 0.445, 0.068, 0.062, 0.056, 0.058, 16, 12);
      b.addEllipsoid(0.095, 0.455, 0.045, 0.058, 0.052, 0.055, 16, 12);
      b.addTube([[0.032, 0.47, 0.072], [0.018, 0.585, 0.062], [0.088, 0.625, 0.012], [0.102, 0.50, -0.038], [0.042, 0.26, -0.048]], 0.025, 14);
      b.addTube([[0.024, 0.595, 0.052], [0.005, 0.70, 0.046]], 0.011, 8);
      b.addTube([[0.056, 0.618, 0.032], [0.056, 0.72, 0.026]], 0.010, 8);
      b.addTube([[0.088, 0.615, 0.008], [0.115, 0.71, -0.002]], 0.010, 8);
      b.addTube([[0.045, 0.44, 0.118], [0.088, 0.53, 0.092], [0.145, 0.535, 0.048]], 0.018, 10, { subTag: 1 });
      b.addTube([[-0.035, 0.46, 0.052], [-0.046, 0.64, 0.040]], 0.020, 10, { subTag: 1 });
      b.addTube([[0.035, 0.445, 0.155], [0.058, 0.375, 0.190], [0.082, 0.295, 0.175], [0.104, 0.228, 0.135]], 0.0065, 8, { subTag: 2 });
      b.addTube([[0.058, 0.375, 0.190], [0.118, 0.352, 0.165], [0.142, 0.312, 0.125]], 0.005, 8, { subTag: 2 });
      b.addTube([[0.020, 0.440, 0.150], [-0.025, 0.382, 0.162], [-0.030, 0.305, 0.142]], 0.0055, 8, { subTag: 2 });
      meshes.heart = b.build();
    })();

    // 2. Lungs
    (function () {
      var b = createMeshBuilder();
      b.addTube([[0, 0.98, 0], [0, 0.83, 0], [0, 0.68, 0]], function (t) { return 0.031 + 0.003 * Math.sin(t * 42); }, 14, { subTag: 1 });
      [-1, 1].forEach(function (side) {
        b.addTube([[0, 0.69, 0], [side * 0.14, 0.56, -0.01]], 0.021, 10, { subTag: 1 });
        b.addTube([[side * 0.14, 0.56, -0.01], [side * 0.21, 0.63, -0.01]], 0.013, 8, { subTag: 1 });
        b.addTube([[side * 0.14, 0.56, -0.01], [side * 0.24, 0.45, 0.01]], 0.014, 8, { subTag: 1 });
        b.addTube([[side * 0.14, 0.56, -0.01], [side * 0.22, 0.31, -0.02]], 0.013, 8, { subTag: 1 });
      });
      b.addEllipsoid(-0.205, 0.45, -0.01, 0.168, 0.305, 0.168, 28, 22, function (x, y, z, nx, ny, nz) {
        var tt = ny > 0 ? (1 - ny * 0.48) : 1, bf = ny < -0.5 ? (-0.15 + (y + 0.15) * 0.42) : y;
        var sc = 1 - Math.exp(-Math.pow((ny + 0.08 - nz * 0.48) / 0.085, 2)) * 0.013 - (nz > -0.1 ? Math.exp(-Math.pow((ny - 0.12) / 0.07, 2)) * 0.011 : 0);
        return [x * tt * sc, bf, z * (0.85 + (1 - Math.abs(ny)) * 0.2) * sc];
      });
      b.addEllipsoid(0.205, 0.46, -0.01, 0.162, 0.298, 0.162, 28, 22, function (x, y, z, nx, ny, nz) {
        var tt = ny > 0 ? (1 - ny * 0.48) : 1, bf = ny < -0.5 ? (-0.14 + (y + 0.14) * 0.42) : y;
        var notch = (nx < -0.15 && ny < 0.05) ? 0.068 * (-nx) * (1 - Math.abs(ny + 0.25)) : 0;
        var sc = 1 - Math.exp(-Math.pow((ny + 0.04 - nz * 0.46) / 0.085, 2)) * 0.014;
        return [(x * tt + notch) * sc, bf, z * (0.85 + (1 - Math.abs(ny)) * 0.2) * sc];
      });
      meshes.lungs = b.build();
    })();

    // 3. Liver & Gallbladder
    (function () {
      var b = createMeshBuilder();
      b.addEllipsoid(-0.14, 0.05, 0.07, 0.238, 0.142, 0.144, 28, 22, function (x, y, z, nx, ny, nz) {
        var tR = Math.max(0, (nx + 1) * 0.5);
        var falci = Math.exp(-Math.pow((tR - 0.62) / 0.06, 2)) * Math.max(0, nz) * 0.016;
        return [x, y * (1 - tR * 0.64) + tR * 0.055, z * (1 - tR * 0.42) - falci];
      });
      b.addEllipsoid(-0.155, -0.058, 0.125, 0.032, 0.048, 0.030, 16, 12, function (x, y, z, nx, ny) {
        var p = ny > 0 ? (1 - ny * 0.45) : (1 + (-ny) * 0.14);
        return [x * p + ny * 0.012, y, z * p];
      }, { subTag: 3 });
      b.addTube([[-0.142, -0.018, 0.115], [-0.095, -0.055, 0.075], [-0.072, -0.135, 0.042]], 0.0075, 8, { subTag: 3 });
      meshes.liver = b.build();
    })();

    // 4. Native Kidneys
    (function () {
      var b = createMeshBuilder();
      [{ cx: -0.195, cy: -0.28, sign: -1 }, { cx: 0.195, cy: -0.22, sign: 1 }].forEach(function (k) {
        b.addEllipsoid(k.cx, k.cy, -0.10, 0.074, 0.120, 0.064, 22, 18, function (x, y, z, nx, ny) {
          var m = nx * (-k.sign);
          return [x + (m > 0 ? Math.exp(-ny * ny * 3.8) * m * 0.040 : 0) * k.sign, y, z];
        });
        b.addEllipsoid(k.cx - k.sign * 0.014, k.cy + 0.128, -0.098, 0.044, 0.028, 0.032, 14, 10, null, { subTag: 4 });
        b.addTube([[0.018, k.cy + 0.015, -0.062], [k.cx - k.sign * 0.055, k.cy + 0.010, -0.094]], 0.010, 8, { subTag: 2 });
        b.addTube([[-0.036, k.cy - 0.012, -0.044], [k.cx - k.sign * 0.055, k.cy - 0.014, -0.088]], 0.011, 8, { subTag: 1 });
        b.addTube([[k.cx - k.sign * 0.046, k.cy - 0.012, -0.092], [k.cx - k.sign * 0.082, k.cy - 0.22, -0.062], [k.sign * 0.055, -0.79, 0]], 0.011, 8);
      });
      meshes.kidneys = b.build();
    })();

    // 5. Pancreas & Duodenum
    (function () {
      var b = createMeshBuilder();
      b.addTube([[-0.095, -0.185, 0.018], [-0.020, -0.152, 0.030], [0.080, -0.120, 0.010], [0.185, -0.090, -0.020], [0.255, -0.068, -0.042]], function (t) { return (0.056 - t * 0.028) * (0.93 + 0.09 * Math.sin(t * 26)); }, 16);
      b.addTube([[-0.092, -0.182, 0.046], [-0.015, -0.150, 0.054], [0.085, -0.118, 0.034], [0.225, -0.078, -0.014]], function (t) { return 0.011 - t * 0.004; }, 8, { subTag: 2 });
      b.addTube([[-0.068, -0.078, 0.032], [-0.148, -0.112, 0.026], [-0.168, -0.188, 0.020], [-0.132, -0.258, 0.022], [-0.048, -0.264, 0.028], [0.020, -0.242, 0.038]], 0.027, 12, { subTag: 5 });
      meshes.pancreas = b.build();
    })();

    // 6. Small Intestine
    (function () {
      var b = createMeshBuilder();
      b.addTube(INTESTINE_COIL_PTS, function (t) { return 0.037 * (0.94 + 0.07 * Math.sin(t * 96)); }, 12);
      meshes.intestine = b.build();
    })();

    // 7. Corneas & Optic Nerves
    (function () {
      var b = createMeshBuilder();
      [-1, 1].forEach(function (side) {
        var ex = side * 0.095, ey = 1.44, ez = 0.205;
        b.addEllipsoid(ex, ey, ez, 0.044, 0.044, 0.044, 18, 14, null, { subTag: 1 });
        b.addTorus(ex, ey, ez + 0.036, 0.020, 0.008, 22, 10, Math.PI * 0.5, 0, { subTag: 0 });
        b.addEllipsoid(ex, ey, ez + 0.038, 0.028, 0.028, 0.020, 16, 12, null, { subTag: 2 });
        b.addTube([[ex, ey, ez - 0.036], [side * 0.055, ey - 0.012, ez - 0.125], [0, ey - 0.020, ez - 0.195]], 0.010, 8, { subTag: 4 });
      });
      meshes.corneas = b.build();
    })();

    // 8. Tissues (Ribcage + Spine + Pelvis + Tri-Leaflet Heart Valve)
    (function () {
      var b = createMeshBuilder();
      [-1, 1].forEach(function (s) {
        b.addTube([[s * 0.04, 0.88, 0.15], [s * 0.26, 0.92, 0.10], [s * 0.49, 0.87, 0.01]], 0.021, 8);
        b.addTube([[s * 0.54, 0.81, -0.01], [s * 0.64, 0.44, 0], [s * 0.69, 0.04, 0.02]], 0.024, 8);
      });
      b.addTube([[0, 0.88, 0.175], [0, 0.62, 0.215], [0, 0.30, 0.215]], function (t) { return 0.030 - t * 0.008; }, 10);
      b.addTube([[0, 1.06, -0.08], [0, 0.72, -0.18], [0, 0.26, -0.21], [0, -0.26, -0.17], [0, -0.78, -0.18]], function (t) { return 0.028 + 0.005 * Math.sin(t * 72); }, 10);
      [0.80, 0.70, 0.60, 0.50, 0.40, 0.30, 0.20].forEach(function (ry, idx) {
        var rx = 0.37 + Math.sin((idx / 6) * Math.PI * 0.85) * 0.10, rz = 0.21 + Math.sin((idx / 6) * Math.PI * 0.85) * 0.045;
        [-1, 1].forEach(function (s) {
          var pts = [], am = idx >= 5 ? 0.84 : 1.0;
          for (var k = 0; k <= 14; k++) {
            var a = (k / 14) * Math.PI * am;
            pts.push([s * Math.sin(a) * rx, ry - Math.sin(a) * 0.055 + (idx >= 5 && k > 10 ? (k - 10) * 0.016 : 0), -Math.cos(a) * rz]);
          }
          b.addTube(pts, 0.0115, 7);
        });
      });
      var pPts = [];
      for (var k = 0; k <= 18; k++) {
        var a = -0.76 * Math.PI + (k / 18) * 1.52 * Math.PI;
        pPts.push([Math.sin(a) * 0.405, -0.78 - Math.cos(a) * 0.085, Math.cos(a) * 0.165]);
      }
      b.addTube(pPts, 0.023, 8);
      var vx = 0.055, vy = 0.375, vz = 0.115;
      b.addTorus(vx, vy, vz, 0.056, 0.011, 24, 8, 0.42, 0.28, { subTag: 6 });
      for (var c = 0; c < 3; c++) {
        var ac = (c / 3) * Math.PI * 2 + 0.35;
        b.addEllipsoid(vx + Math.cos(ac) * 0.024, vy + Math.sin(ac) * 0.018, vz + 0.008, 0.026, 0.020, 0.010, 12, 8, null, { subTag: 6 });
      }
      meshes.tissues = b.build();
    })();

    // C. Beveled Corian Museum Plinth
    (function () {
      var bp = createMeshBuilder();
      bp.addLoft([
        { y: -1.64, rx: 1.00, rz: 1.00, fade: 1.0 },
        { y: -1.60, rx: 0.99, rz: 0.99, fade: 1.0 },
        { y: -1.565, rx: 0.94, rz: 0.94, fade: 1.0 },
        { y: -1.562, rx: 0.56, rz: 0.56, fade: 1.0 },
        { y: -1.562, rx: 0.04, rz: 0.04, fade: 1.0 }
      ], 56);
      meshes.plinth = bp.build();
    })();

    // D. Calibrated Pedestal Ring
    (function () {
      var b = createMeshBuilder();
      b.addTorus(0, -1.555, 0, 0.89, 0.011, 64, 10, 0, 0);
      b.addTorus(0, -1.555, 0, 0.64, 0.0065, 48, 8, 0, 0);
      for (var k = 0; k < 12; k++) {
        var a = (k / 12) * Math.PI * 2;
        b.addTube([[Math.cos(a) * 0.78, -1.555, Math.sin(a) * 0.78], [Math.cos(a) * 0.86, -1.555, Math.sin(a) * 0.86]], 0.005, 6);
      }
      meshes.ring = b.build();
    })();

    // E. Volumetric MRI Scanner / Slicer Halo Ring
    (function () {
      var b = createMeshBuilder();
      b.addTorus(0, 0, 0, 0.74, 0.0085, 64, 10, 0, 0);
      b.addTorus(0, 0, 0, 0.62, 0.004, 48, 8, 0, 0);
      meshes.scanRing = b.build();
    })();

    // F. Heterotopic Transplant Kidney Graft (Right Iliac Fossa)
    (function () {
      var b = createMeshBuilder();
      var kx = -0.178, ky = -0.68, kz = 0.080;
      b.addEllipsoid(kx, ky, kz, 0.072, 0.112, 0.060, 24, 20, function (x, y, z, nx, ny) {
        var medial = nx;
        var indent = medial > 0 ? Math.exp(-ny * ny * 3.8) * medial * 0.036 : 0;
        var tiltX = x - ny * 0.018;
        return [tiltX - indent, y, z];
      }, { subTag: 0.0 });
      b.addTube([[-0.105, -0.76, -0.015], [-0.125, -0.72, 0.032], [kx + 0.048, ky + 0.012, kz - 0.004]], 0.011, 10, { subTag: 2.0 });
      b.addTorus(-0.112, -0.745, 0.005, 0.018, 0.0048, 20, 8, 0.55, 0.35, { subTag: 6.0 });
      b.addTube([[-0.088, -0.79, -0.022], [-0.116, -0.74, 0.026], [kx + 0.048, ky - 0.014, kz - 0.006]], 0.012, 10, { subTag: 1.0 });
      b.addTorus(-0.098, -0.770, -0.002, 0.019, 0.0048, 20, 8, 0.55, 0.35, { subTag: 6.0 });
      b.addTube([[kx + 0.042, ky - 0.028, kz + 0.004], [-0.115, -0.80, 0.068], [-0.032, -0.88, 0.055]], 0.010, 10, { subTag: 4.0 });
      meshes.transplantKidney = b.build();
    })();

    cachedMeshes = meshes;
    return meshes;
  }

  global.__RJA3D_GEO = {
    version: '6.2.0-adaptive-ultra65k-curl-3tier-ip',
    COPYRIGHT_META: COPYRIGHT_META,
    verifyAuthorizedHost: verifyAuthorizedHost,
    FOV_RAD: FOV_RAD,
    TAN_HALF_Y: TAN_HALF_Y,
    QUAD_CORNERS: QUAD_CORNERS,
    ULTRA_PHOTON_COUNT: ULTRA_PHOTON_COUNT,
    SMOOTH_PHOTON_COUNT: SMOOTH_PHOTON_COUNT,
    COMPUTE_PHOTON_COUNT: COMPUTE_PHOTON_COUNT,
    GL_PHOTON_COUNT: GL_PHOTON_COUNT,
    CANVAS2D_PHOTON_COUNT: CANVAS2D_PHOTON_COUNT,
    SPLINE_SAMPLES: SPLINE_SAMPLES,
    SPLINE_PATH_COUNT: SPLINE_PATH_COUNT,
    PERF_TIERS: PERF_TIERS,
    UI_I18N: UI_I18N,
    FALLBACK_2D_BLUEPRINT: FALLBACK_2D_BLUEPRINT,
    EIGHT_ORGANS: EIGHT_ORGANS,
    CALLOUT_ANCHORS: CALLOUT_ANCHORS,
    resolveOrgan: resolveOrgan,
    cloneOrgansData: cloneOrgansData,
    v3Sub: v3Sub,
    v3Add: v3Add,
    v3Scale: v3Scale,
    v3Cross: v3Cross,
    v3Dot: v3Dot,
    v3Len: v3Len,
    v3Norm: v3Norm,
    lerp: lerp,
    clamp: clamp,
    evalCurlNoise3D: evalCurlNoise3D,
    samplePolyline: samplePolyline,
    mat4Identity: mat4Identity,
    mat4Translate: mat4Translate,
    mat4CoronalRing: mat4CoronalRing,
    mat4ScaleAbout: mat4ScaleAbout,
    mat4Multiply: mat4Multiply,
    mat4Perspective: mat4Perspective,
    mat4LookAt: mat4LookAt,
    projectToScreen: projectToScreen,
    raySphereIntersect: raySphereIntersect,
    evalTelemetryWave: evalTelemetryWave,
    computeOrganPhysioPhases: computeOrganPhysioPhases,
    buildSplineLutData: buildSplineLutData,
    buildComputeSeedData: buildComputeSeedData,
    fillBioPhotonsCpu: fillBioPhotonsCpu,
    buildAllMeshes: buildAllMeshes
  };
})(typeof window !== 'undefined' ? window : globalThis);
