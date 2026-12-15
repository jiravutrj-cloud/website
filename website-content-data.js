/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * organ cloud 2.0 — Centralized Website Content, Links & Bilingual Audio Data
 * File: website-content-data.js (v2027.194 • Complete Self-Contained Data Module)
 * Public Export: window.RJCLOUD_WEBSITE_DATA
 *
 * วิธีแก้ไขข้อมูลในอนาคต:
 *  - แก้ข้อความ 2 ภาษา / Myth vs. Fact      -> WEB_I18N
 *  - แก้ตัวเลขตั้งต้นสภากาชาดไทย            -> RED_CROSS_BASELINE
 *  - เพิ่มปี พ.ศ. ผลงาน / ลิงก์ NOED / คลังเรียน -> PORTAL_LINKS
 *  - แก้ข้อมูล 8 อวัยวะ + 48 คลิปเสียง       -> EIGHT_ORGANS
 *  - เพิ่ม/ลบวิดีโอ YouTube ทีมสหวิชาชีพ      -> MDT_GROUPS
 *  - แก้สคริปต์เสียงต้อนรับ / Myth           -> WEBSITE_WELCOME_BY_LANG, MYTH_BY_LANG
 * ============================================================================
 */
(function (global) {
  'use strict';

  var VERSION = '2027.194';
  var AUDIO_CACHE_VER = '2027194';

  // ==========================================================================
  // 1. OFFICIAL COPYRIGHT & IP METADATA
  // ==========================================================================
  var COPYRIGHT_META = Object.freeze({
    ownerTH: 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์',
    ownerEN: 'Center of Excellence in Organ Transplantation, Rajavithi Hospital, Thailand',
    shortTH: '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ • สงวนลิขสิทธิ์',
    shortEN: '© 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital • All Rights Reserved',
    version: VERSION
  });

  // ==========================================================================
  // 2. THAI RED CROSS BASELINE STATS (AUTO-UPDATED MONTHLY ON THE 15TH)
  // ==========================================================================
  var RED_CROSS_BASELINE = {
    pledged: 148218,
    donated: 526,
    transplanted: 1168,
    waiting: 8100,
    asOfLabel: '31 ต.ค. 2569',
    asOfLabelEN: 'Oct 31, 2026',
    donateUrl: 'https://eyeorgandonate.redcross.or.th/',
    sourceUrl: 'https://organdonate.redcross.or.th/',
    sourceNote: 'แหล่งข้อมูลจริง: ศูนย์รับบริจาคอวัยวะ สภากาชาดไทย (organdonate.redcross.or.th) • อัปเดตอัตโนมัติทุกวันที่ 15 ของทุกเดือน'
  };

  // ==========================================================================
  // 3. PORTAL LINKS (PERFORMANCE REPORTS, NOED, LEARNING ARCHIVE, MDT, ABOUT)
  // ==========================================================================
  var PORTAL_LINKS = {
    organEyePerformance: [
      { yearBE: '2568', yearAD: '2025', colorVar: 'var(--neu-teal)', url: 'https://drive.google.com/drive/folders/19qw86Jdu0i7G_LZ2wpN93i197iZMc1tl' },
      { yearBE: '2569', yearAD: '2026', colorVar: 'var(--neu-sky)',  url: 'https://drive.google.com/drive/folders/1WrsGzMY2BF2SySnbG64bXzak3BoJZzR9' },
      { yearBE: '2570', yearAD: '2027', colorVar: 'var(--neu-rose)', url: 'https://drive.google.com/drive/folders/1bSzRJjDFpNSE0MEq6GOWLmb-FXYo5_7r' }
    ],
    noedLoginUrl: 'https://data.rajavithi.go.th/app/DONOR/login/logindonor.php',
    noedFolders: [
      { yearBE: '2568', yearAD: '2025', colorVar: 'var(--neu-teal)', url: 'https://drive.google.com/drive/folders/1QvFMrFCjKbf7aFMld9ZTiAw-DcL45wVF' },
      { yearBE: '2569', yearAD: '2026', colorVar: 'var(--neu-sky)',  url: 'https://drive.google.com/drive/folders/16lt-_BuXcpxa7qXFCHNlaVlp13yZgTE8' },
      { yearBE: '2570', yearAD: '2027', colorVar: 'var(--neu-rose)', url: 'https://drive.google.com/drive/folders/1-yYKPaINkhfACb5gWgxn8ViVLyG4q1WI' }
    ],
    learningArchiveUrl: 'https://info.coerj.com/share-gallery',
    mdtRegisterUrl: 'https://organttls.coerj.com/',
    hallOfFameUrl: 'https://info.coerj.com/hall-of-fame',
    aboutUsUrl: 'https://info.coerj.com/'
  };

  // ==========================================================================
  // 4. FULL WEBSITE I18N DICTIONARY (100% THAI OR 100% ENGLISH)
  // ==========================================================================
  var WEB_I18N = {
    th: {
      docTitle: 'website organ cloud 2.0 — ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี',
      headerVoiceIdle: 'เสียง AI',
      headerVoiceStop: '❚❚ หยุดเสียง',
      themeDark: 'โหมดมืด',
      themeLight: 'โหมดสว่าง',
      heroBadge: 'CENTER OF EXCELLENCE IN ORGAN TRANSPLANTATION • RAJAVITHI HOSPITAL',
      heroTitleSub: 'ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ',
      heroDesc: 'โรงพยาบาลราชวิถี กรมการแพทย์ — ผู้บุกเบิกการผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกัน รวมถึงการผ่าตัดเปลี่ยนปอดข้างเดียวแห่งแรกของประเทศไทยในปี ค.ศ. 1989 สู่มาตรฐาน 2027 เพราะการให้ที่ยิ่งใหญ่ที่สุด คือการให้ชีวิต',
      heroVoiceIdle: 'ฟังแนะนำเว็บไซต์ (ภาษาไทย)',
      heroVoiceStop: '❚❚ หยุดเสียงแนะนำเว็บไซต์',
      rcTitle: 'สถิติศูนย์รับบริจาคอวัยวะ สภากาชาดไทย',
      rcLblPledged: 'ผู้แสดงความจำนง',
      rcSubPledged: 'ราย (ข้อมูลปี 2569)',
      rcLblDonated: 'ผู้ที่บริจาคแล้ว',
      rcSubDonated: 'ผู้ให้ชีวิตใหม่',
      rcLblTransplanted: 'ผู้ได้รับการปลูกถ่าย',
      rcSubTransplanted: 'รายที่ได้รับชีวิตใหม่',
      rcLblWaiting: 'ผู้รออวัยวะ',
      rcSubWaiting: 'รายทั่วประเทศ',
      rcSourceNote: 'แหล่งข้อมูลจริง: ศูนย์รับบริจาคอวัยวะ สภากาชาดไทย (organdonate.redcross.or.th) • อัปเดตอัตโนมัติทุกวันที่ 15 ของทุกเดือน',
      rcDonateBtn: 'แสดงความจำนงบริจาคอวัยวะ ↗',
      mythTitle: 'ไข 4 ข้อข้องใจยอดฮิต (Myth vs. Fact)',
      mythVoiceIdle: '🔊 ฟังข้อเท็จจริง (ภาษาไทย)',
      mythVoiceStop: '❚❚ หยุดเสียงข้อเท็จจริง',
      myths: [
        { m: 'ความเชื่อ: บริจาคแล้วร่างกายจะไม่สมบูรณ์ จัดพิธีรดน้ำศพไม่ได้', f: 'ทีมศัลยแพทย์จะดูแลและเย็บตกแต่งร่างอย่างประณีตสมเกียรติที่สุด สามารถรดน้ำศพและประกอบพิธีทางศาสนาได้ตามปกติทุกประการค่ะ', fLbl: 'ความจริง:' },
        { m: 'ความเชื่อ: ครอบครัวผู้บริจาคต้องเสียค่าผ่าตัดเพิ่มเติม', f: 'ไม่มีค่าใช้จ่ายใดๆ ที่เกี่ยวข้องกับการผ่าตัดนำอวัยวะออกสำหรับครอบครัวผู้บริจาค และยังได้รับเกียรติบัตรเชิดชูเกียรติจากสภากาชาดไทยค่ะ', fLbl: 'ความจริง:' },
        { m: 'ความเชื่อ: อวัยวะอาจถูกนำไปซื้อขายหรือเลือกให้เฉพาะผู้มีฐานะ', f: 'การจัดสรรอวัยวะทุกชิ้นอยู่ภายใต้ศูนย์รับบริจาคอวัยวะ สภากาชาดไทย ตามเกณฑ์ความเข้ากันได้ของเนื้อเยื่อและความเร่งด่วนทางการแพทย์อย่างโปร่งใส ตรวจสอบได้ 100% ค่ะ', fLbl: 'ความจริง:' },
        { m: 'ความเชื่อ: ภาวะสมองตายยังมีโอกาสฟื้นคืนมาได้', f: 'ภาวะสมองตายคือการเสียชีวิตอย่างถาวรทั้งทางการแพทย์และกฎหมาย ซึ่งวินิจฉัยโดยคณะแพทย์ตามเกณฑ์แพทยสภาอย่างเคร่งครัด 2 ครั้งห่างกันอย่างน้อย 6 ชั่วโมงค่ะ', fLbl: 'ความจริง:' }
      ],
      domeAllBtn: '✨ รวม 8',
      domeSoloBtn: '🔬 แยกเดี่ยว',
      domeBackBtn: '🔄 หลัง',
      perfTitle1: 'ผลการดำเนินงาน อวัยวะ&ดวงตา',
      perfSub1: '(ข้อมูลจากศูนย์รับบริจาค สภากาชาดไทย)',
      perfSub2: '(โปรแกรมบันทึกข้อมูลผู้บริจาคเชิงรุก)',
      noedLoginBtn: '🔐 เข้าระบบ NOED Dashboard',
      learnArchiveTitle: 'ศูนย์การเรียนย้อนหลัง',
      learnArchiveSub: '(การอบรม vdo slide picture)',
      learnArchiveBtn: '📂 เปิดคลังศูนย์การเรียนย้อนหลัง',
      mdtIntroDesc: 'พลังความร่วมมือของทีมสหวิชาชีพด้านการรับบริจาคและปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี พร้อมคลังวิดีโอองค์ความรู้เฉพาะทาง',
      mdtStaffNotice: 'สำหรับบุคลากร โรงพยาบาลราชวิถี เท่านั้น',
      mdtDescCoord: 'ให้คำปรึกษาแนะนำแก่ผู้ป่วยก่อนและหลังปลูกถ่ายอวัยวะแบบองค์รวม และการรับบริจาคอวัยวะจากญาติผู้เสียชีวิตสมองตาย',
      mdtDescWard: 'บริการดูแลผู้ป่วยโดยพยาบาลเชี่ยวชาญเฉพาะทาง หอผู้ป่วยปลูกถ่ายอวัยวะ และผู้ป่วยปลูกถ่ายไขกระดูก',
      mdtDescTeams: 'ทีมศัลยแพทย์ วิสัญญีแพทย์ อายุรแพทย์ และผู้เชี่ยวชาญสหสาขาในการผ่าตัดและดูแลผู้ป่วยปลูกถ่ายอวัยวะ',
      hofSub: 'ให้ความงามที่แท้จริง ของคุณเปล่งประกาย',
      aboutSub: 'สวัสดี, เรา ราชวิถี!',
      anatomyWatermark: '© ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ รพ.ราชวิถี • Vita-Lumina 3D Anatomy 7.0',
      ipFooterShort: '© 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ • สงวนลิขสิทธิ์',
      ipFooterSub: 'หอสังเกตการณ์กายวิภาค 3 มิติ (Vita-Lumina 3D Anatomy 7.0 8 อวัยวะ), ฉาก Dawn Peach Tree 3D และระบบเสียงบรรยาย AI 2 ภาษา เป็นทรัพย์สินทางปัญญาของโรงพยาบาลราชวิถี จัดทำเพื่อการศึกษาและสาธารณประโยชน์',
      ipFooterBtn: '© รายละเอียดลิขสิทธิ์และข้อกำหนดการใช้งาน',
      toastStopped: 'หยุดเสียงบรรยายแล้วค่ะ',
      toastPlaying: '🔊 กำลังเล่นเสียงสตูดิโอ 24kHz: ',
      toastBackView: 'หมุนสู่มุมด้านหลัง — ชมไตคู่ ต่อมหมวกไต และกระดูกสันหลังค่ะ',
      toastPeachMood: 'สลับแสงห้องโดมเป็นโทน Peach Horizon ค่ะ',
      toastPearlMood: 'สลับแสงห้องโดมเป็นโทน Gallery Pearl ค่ะ',
      toastLangSwitched: 'เปลี่ยนเป็นภาษาไทยทั้งเว็บไซต์เรียบร้อยค่ะ',
      welcomeLabel: 'แนะนำเว็บไซต์ organ cloud 2.0 (ภาษาไทย)',
      mythLabel: 'ไข 4 ข้อข้องใจ Myth vs. Fact (ภาษาไทย)'
    },
    en: {
      docTitle: 'website organ cloud 2.0 — Center of Excellence in Organ Transplantation, Rajavithi Hospital',
      headerVoiceIdle: 'AI Voice',
      headerVoiceStop: '❚❚ Stop Voice',
      themeDark: 'Dark',
      themeLight: 'Light',
      heroBadge: 'CENTER OF EXCELLENCE IN ORGAN TRANSPLANTATION • RAJAVITHI HOSPITAL',
      heroTitleSub: 'Center of Excellence in Organ Transplantation',
      heroDesc: "Rajavithi Hospital, Department of Medical Services — Pioneer of Thailand's first combined heart-lung and single-lung transplants in 1989, advancing toward the 2027 standard. Because the greatest gift of all is the gift of life.",
      heroVoiceIdle: 'Listen to Website Guide (English)',
      heroVoiceStop: '❚❚ Stop Website Guide',
      rcTitle: 'Thai Red Cross Organ Donation Statistics',
      rcLblPledged: 'Registered Donors',
      rcSubPledged: 'People (2026 Data)',
      rcLblDonated: 'Actual Donors',
      rcSubDonated: 'Life-Saving Heroes',
      rcLblTransplanted: 'Transplanted',
      rcSubTransplanted: 'New Lives Restored',
      rcLblWaiting: 'Waiting List',
      rcSubWaiting: 'Patients Nationwide',
      rcSourceNote: 'Official Source: Thai Red Cross Organ Donation Center (organdonate.redcross.or.th) • Auto-updated on the 15th monthly',
      rcDonateBtn: 'Pledge Organ Donation ↗',
      mythTitle: '4 Common Myths vs. Medical Facts',
      mythVoiceIdle: '🔊 Listen to Facts (English)',
      mythVoiceStop: '❚❚ Stop Facts Narration',
      myths: [
        { m: 'Myth: Organ donation disfigures the body and prevents religious funerals.', f: 'Surgical teams restore and care for the donor body with utmost precision and dignity. Open-casket and traditional ceremonies proceed normally.', fLbl: 'Fact:' },
        { m: 'Myth: The donor’s family must pay extra surgery fees.', f: 'There is zero extra cost to donor families for organ recovery, and families receive an official certificate of honor from the Thai Red Cross.', fLbl: 'Fact:' },
        { m: 'Myth: Organs may be bought, sold, or prioritized for the wealthy.', f: 'All allocations are managed strictly and transparently by the Thai Red Cross Organ Donation Center based solely on tissue compatibility and medical urgency.', fLbl: 'Fact:' },
        { m: 'Myth: Someone declared brain dead can still recover.', f: 'Brain death is medically and legally permanent death, strictly confirmed by a panel of physicians across 2 separate exams at least 6 hours apart.', fLbl: 'Fact:' }
      ],
      domeAllBtn: '✨ All 8',
      domeSoloBtn: '🔬 Solo',
      domeBackBtn: '🔄 Back',
      perfTitle1: 'Organ & Eye Performance Reports',
      perfSub1: '(Official Data from Thai Red Cross Center)',
      perfSub2: '(Proactive Organ Donor Registration System)',
      noedLoginBtn: '🔐 Open NOED Dashboard',
      learnArchiveTitle: 'Learning Archive',
      learnArchiveSub: '(Training Videos, Slides & Photo Gallery)',
      learnArchiveBtn: '📂 Open Learning Archive',
      mdtIntroDesc: 'Collaborative excellence by the Multidisciplinary Organ Donation & Transplantation Team at Rajavithi Hospital with specialized clinical video libraries.',
      mdtStaffNotice: 'For Rajavithi Hospital Personnel Only',
      mdtDescCoord: 'Holistic counseling for pre- and post-transplant patients and compassionate family approach for brain-dead organ donation.',
      mdtDescWard: 'Specialized nursing care at the Organ Transplant Ward and Bone Marrow Transplantation Unit.',
      mdtDescTeams: 'Surgeons, anesthesiologists, physicians, and allied specialists dedicated to transplant surgery and long-term patient care.',
      hofSub: 'Let your true beauty shine bright',
      aboutSub: 'Hello, we are Rajavithi!',
      anatomyWatermark: '© Rajavithi Hospital COE in Organ Transplantation • Vita-Lumina 3D Anatomy 7.0',
      ipFooterShort: '© 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital • All Rights Reserved',
      ipFooterSub: 'Interactive 3D Anatomy Observatory (Vita-Lumina 7.0 • 8 Organs), Dawn Peach Tree 3D, and bilingual 24kHz AI audio guides are intellectual property of Rajavithi Hospital for education and public benefit.',
      ipFooterBtn: '© Intellectual Property & Terms of Use',
      toastStopped: 'Narration stopped',
      toastPlaying: '🔊 Playing 24kHz Studio Audio: ',
      toastBackView: 'Rotated to Posterior View — Kidneys, Adrenals & Spine',
      toastPeachMood: 'Dome lighting switched to Peach Horizon',
      toastPearlMood: 'Dome lighting switched to Gallery Pearl',
      toastLangSwitched: 'Switched website language to English',
      welcomeLabel: 'Website Guide (English)',
      mythLabel: 'Myth vs. Fact (English)'
    }
  };

  // ==========================================================================
  // 5. ALL 8 ORGANS DATA (FULL 3-TOPIC BILINGUAL GUIDE + 48 VOICE CLIPS)
  // ==========================================================================
  var EIGHT_ORGANS = [
    {
      id: 'heart', icon: '❤️', shortTH: 'หัวใจ', nameTH: 'หัวใจ (Heart)', nameEN: 'Heart',
      lives: '1 ชีวิตใหม่', livesEN: '1 New Life', cit: '4 – 6 ชม.', citEN: '4 – 6 hrs',
      anatomyTagsTH: ['4 ห้องหัวใจ', 'เอออร์ตา 3 แขนง', 'หลอดเลือดโคโรนารี'],
      anatomyTagsEN: ['4 Chambers', 'Aortic Arch', 'Coronary Arteries'],
      animLabelTH: '💓 สูบฉีดโลหิต Lub-Dub 72 BPM + คลื่นความดันเอออร์ตาและโคโรนารี',
      animLabelEN: '💓 72 BPM Lub-Dub Pumping + Aortic & Coronary Pressure Wave',
      guideTH: {
        how: 'หัวใจเป็นกล้ามเนื้อ 4 ห้องที่ทำงานสูบฉีดเลือดที่มีออกซิเจนและสารอาหารไปเลี้ยงสมองและทุกเซลล์ทั่วร่างกายตลอด 24 ชั่วโมงโดยไม่หยุดพัก',
        howPoints: [
          'เต้นเฉลี่ย 60–100 ครั้ง/นาที หรือกว่า 100,000 ครั้ง/วัน สูบฉีดเลือดราว 5 ลิตร/นาที (กว่า 7,000 ลิตร/วัน)',
          'ห้องล่างซ้ายส่งเลือดแดงผ่านหลอดเลือดแดงใหญ่ (Aorta) ขณะที่ห้องขวาผลักเลือดดำไปฟอกออกซิเจนที่ปอด',
          'หลอดเลือดโคโรนารี (Coronary Arteries) หล่อเลี้ยงกล้ามเนื้อหัวใจโดยตรง หากขาดเลือดเพียงไม่กี่นาทีเซลล์จะเสียหายถาวร'
        ],
        causes: 'โรคกล้ามเนื้อหัวใจเสื่อมระยะสุดท้าย, หลอดเลือดหัวใจตีบรุนแรง, ลิ้นหัวใจพิการ หรือหัวใจพิการแต่กำเนิด',
        symptoms: 'เมื่อหัวใจสูบฉีดเลือดไม่เพียงพอ (หัวใจล้มเหลวระยะสุดท้าย) ผู้ป่วยจะมีอาการเด่นดังนี้:',
        symptomsPoints: [
          'เหนื่อยหอบง่ายแม้ทำกิจวัตรเบาๆ นอนราบไม่ได้ต้องหนุนหมอนสูง (Orthopnea) และตื่นหอบกลางดึก',
          'ขา ข้อเท้า และท้องบวมน้ำจากภาวะน้ำคั่ง น้ำหนักตัวขึ้นเร็วผิดปกติ',
          'อ่อนเพลียรุนแรง ใจสั่น หน้ามืดเป็นลม และเสี่ยงหัวใจหยุดเต้นเฉียบพลัน'
        ],
        gained: 'ผู้ป่วยกลับมาหายใจได้โล่ง นอนราบได้ เดินเหิน ทำงาน และใช้ชีวิตกับครอบครัวได้ใกล้เคียงปกติ (รพ.ราชวิถีบุกเบิกเปลี่ยนหัวใจ–ปอดแห่งแรกของไทยปี ค.ศ. 1989)',
        carePoints: [
          'รับประทานยากดภูมิคุ้มกันตรงเวลาทุกวัน ห้ามหยุดหรือปรับขนาดยาเอง',
          'คุมอาหารลดเค็ม ลดไขมันอิ่มตัว งดอาหารดิบ บุหรี่ และแอลกอฮอล์โดยเด็ดขาด',
          'ฟื้นฟูสมรรถภาพหัวใจ สวมหน้ากากในที่แออัด และตรวจ Echo/เจาะเลือดตามนัดสม่ำเสมอ'
        ],
        redFlags: 'สัญญาณเตือน: มีไข้สูง เหนื่อยหอบเพิ่มขึ้นเร็ว น้ำหนักขึ้นเกิน 1–2 กก. ใน 2 วัน ขาบวม ใจสั่น หรือเจ็บแน่นหน้าอก'
      },
      guideEN: {
        how: 'A four-chambered muscular pump delivering oxygen- and nutrient-rich blood to the brain and every cell 24/7 without rest.',
        howPoints: [
          'Beats over 100,000 times/day, pumping ~5 liters/minute (over 7,000 liters daily).',
          'Left ventricle drives oxygenated blood through the aorta while the right side sends venous blood to the lungs.',
          'Coronary arteries supply the myocardium itself; even minutes of interruption can cause permanent damage.'
        ],
        causes: 'End-stage cardiomyopathy, severe coronary artery disease, refractory valvular disease, or complex congenital heart defects.',
        symptoms: 'When pumping output fails (end-stage heart failure), patients face daily life-limiting signs:',
        symptomsPoints: [
          'Severe shortness of breath even at rest, inability to lie flat (orthopnea), and waking up gasping at night.',
          'Fluid retention causing swollen ankles, legs, and abdomen with sudden weight gain.',
          'Profound fatigue, irregular heartbeats, dizziness, and risk of sudden cardiac arrest.'
        ],
        gained: 'Restores comfortable breathing, active daily living, and renewed time with family (pioneered in Thailand at Rajavithi Hospital in 1989).',
        carePoints: [
          'Take immunosuppressant medications strictly on schedule every day—never skip or self-adjust doses.',
          'Follow a low-sodium, heart-healthy cooked diet; strictly avoid raw foods, tobacco, and alcohol.',
          'Attend cardiac rehabilitation, prevent infections in crowded spaces, and keep routine blood and echo check-ups.'
        ],
        redFlags: 'Seek urgent care if: fever, sudden breathlessness, weight gain >1–2 kg in 2 days, leg swelling, or chest tightness.'
      },
      tele: { title: 'ECG LEAD II • P-QRS-T', val: '72', unit: 'BPM', colL: '#d9486b', colD: '#fda4af', coldTH: '4–6 ชม. • 4°C', coldEN: '4–6 hrs • 4°C' },
      voiceClipsTH: [
        { key: 'organ_heart_th_1', edgeFile: 'organ-heart-th-1', lang: 'th-TH', gapAfterMs: 140, text: 'หัวใจ... หนึ่งดวงสามารถช่วยชีวิตใหม่ได้หนึ่งชีวิตค่ะ... หัวข้อที่หนึ่ง การทำงานและความสำคัญ... หัวใจเป็นกล้ามเนื้อสี่ห้องที่คอยสูบฉีดเลือดซึ่งมีออกซิเจนและสารอาหารไปเลี้ยงสมองและทุกส่วนของร่างกายตลอดยี่สิบสี่ชั่วโมง... โดยเต้นมากกว่าหนึ่งแสนครั้งต่อวัน สูบฉีดเลือดกว่าเจ็ดพันลิตรทุกวันค่ะ' },
        { key: 'organ_heart_th_2', edgeFile: 'organ-heart-th-2', lang: 'th-TH', gapAfterMs: 140, text: 'หัวข้อที่สอง อาการเมื่อหัวใจเสื่อมระยะสุดท้าย... เมื่อหัวใจสูบฉีดเลือดไม่เพียงพอ ผู้ป่วยจะเหนื่อยหอบง่ายแม้ทำกิจวัตรเบาๆ นอนราบไม่ได้ต้องหนุนหมอนสูง ตื่นหอบกลางดึก ขาและท้องบวมน้ำ อ่อนเพลียมาก ใจสั่น หน้ามืด และเสี่ยงภาวะหัวใจหยุดเต้นเฉียบพลันค่ะ' },
        { key: 'organ_heart_th_3', edgeFile: 'organ-heart-th-3', lang: 'th-TH', gapAfterMs: 0, text: 'หัวข้อที่สาม สิ่งที่ได้รับหลังปลูกถ่ายและการดูแลตนเอง... หลังได้รับหัวใจใหม่ ผู้ป่วยจะกลับมาหายใจได้โล่ง นอนราบได้ และใช้ชีวิตกับครอบครัวได้ใกล้เคียงปกติค่ะ... การดูแลสำคัญคือทานยากดภูมิคุ้มกันตรงเวลาทุกวัน คุมอาหารลดเค็ม งดของดิบ บุหรี่ และแอลกอฮอล์ ออกกำลังกายฟื้นฟูหัวใจตามแพทย์แนะนำ และหากมีไข้ เหนื่อยเพิ่ม ขาบวม หรือแน่นหน้าอก ต้องรีบพบแพทย์ทันทีค่ะ... ขอบคุณค่ะ' }
      ],
      voiceClipsEN: [
        { key: 'organ_heart_en_1', edgeFile: 'organ-heart-en-1', lang: 'en-US', gapAfterMs: 140, text: 'The heart... one donated heart can save one new life. First, how it works and why it matters. Your heart is a four-chambered muscle that pumps oxygen-rich blood and nutrients to the brain and every cell twenty-four hours a day, beating over one hundred thousand times and moving more than seven thousand liters of blood daily.' },
        { key: 'organ_heart_en_2', edgeFile: 'organ-heart-en-2', lang: 'en-US', gapAfterMs: 140, text: 'Second, symptoms when the heart fails. In end-stage heart failure, patients experience severe shortness of breath even at rest, cannot lie flat without extra pillows, wake up gasping at night, develop swollen legs and abdomen from fluid buildup, feel extreme fatigue, and face a high risk of sudden cardiac arrest.' },
        { key: 'organ_heart_en_3', edgeFile: 'organ-heart-en-3', lang: 'en-US', gapAfterMs: 0, text: 'Third, life after transplant and long-term care. A heart transplant restores comfortable breathing and active daily living with loved ones. Recipients protect their new heart by taking immunosuppressants strictly on schedule, eating freshly cooked low-sodium meals, avoiding raw food, tobacco, and alcohol, attending cardiac rehab, and seeking urgent care for fever, sudden breathlessness, rapid weight gain, or chest tightness. Thank you.' }
      ]
    },
    {
      id: 'lungs', icon: '🫁', shortTH: 'ปอด 2 ข้าง', nameTH: 'ปอด 2 ข้าง (Lungs)', nameEN: 'Lungs (Bilateral)',
      lives: 'สูงสุด 2 ชีวิต', livesEN: 'Up to 2 Lives', cit: '4 – 6 ชม.', citEN: '4 – 6 hrs',
      anatomyTagsTH: ['ปอดขวา 3 กลีบ', 'ปอดซ้าย 2 กลีบ', 'แขนงหลอดลมภายใน'],
      anatomyTagsEN: ['Right 3 Lobes', 'Left 2 Lobes', 'Bronchial Tree'],
      animLabelTH: '🌬️ ขยายตัวหายใจเข้า–ออก 15 ครั้ง/นาที + คลื่นออกซิเจนจากหลอดลม',
      animLabelEN: '🌬️ 15 Breaths/min Expansion + Bronchial Oxygen Wave',
      guideTH: {
        how: 'ปอดทั้งสองข้าง (ขวา 3 กลีบ ซ้าย 2 กลีบ) ทำหน้าที่แลกเปลี่ยนก๊าซรับออกซิเจนเข้าสู่เลือดและขับคาร์บอนไดออกไซด์ออกจากร่างกายทุกลมหายใจ',
        howPoints: [
          'หายใจเฉลี่ย 12–20 ครั้ง/นาที หรือกว่า 20,000 ครั้ง/วัน ผ่านถุงลมขนาดเล็กกว่า 300 ล้านถุง',
          'รักษาระดับออกซิเจนในเลือด (SpO₂) ให้อยู่ที่ 95–100% เพื่อหล่อเลี้ยงสมอง หัวใจ และทุกเซลล์',
          'ทำงานคู่กับกล้ามเนื้อกระบังลมและแขนงหลอดลม พร้อมระบบดักจับฝุ่นและเชื้อโรคในทางเดินหายใจ'
        ],
        causes: 'โรคพังผืดในปอด (Pulmonary Fibrosis), โรคถุงลมโป่งพอง/COPD ระยะสุดท้าย, ความดันหลอดเลือดปอดสูง (PAH)',
        symptoms: 'เมื่อเนื้อปอดถูกทำลายหรือแข็งตัวจนแลกเปลี่ยนออกซิเจนไม่ได้ ผู้ป่วยจะมีอาการ:',
        symptomsPoints: [
          'หายใจลำบาก เหนื่อยหอบตลอดเวลา แม้เดินเพียงไม่กี่ก้าว อาบน้ำ หรือพูดประโยคยาวก็หมดแรง',
          'ไอแห้งเรื้อรัง แน่นหน้าอก ค่าออกซิเจนต่ำจนปลายนิ้วหรือริมฝีปากคล้ำ',
          'ต้องพึ่งพาถังหรือเครื่องผลิตออกซิเจนตลอด 24 ชั่วโมง และเสี่ยงภาวะหายใจล้มเหลวเฉียบพลัน'
        ],
        gained: 'ช่วยได้สูงสุด 2 ชีวิต คืนอิสรภาพแห่งลมหายใจให้กลับมาสูดอากาศได้ลึกโดยไม่ต้องพึ่งถังออกซิเจน',
        carePoints: [
          'รับประทานยากดภูมิคุ้มกันและยาป้องกันการติดเชื้อตามแพทย์สั่งอย่างเคร่งครัดทุกวัน',
          'หลีกเลี่ยงฝุ่น PM2.5 ควันบุหรี่ ควันธูป เชื้อรา และสวมหน้ากากอนามัยในที่สาธารณะ',
          'ฝึกหายใจและกายภาพบำบัดปอด เป่าเครื่องวัดแรงเป่าปอดที่บ้าน และมาตรวจสมรรถภาพปอดตามนัด'
        ],
        redFlags: 'สัญญาณเตือน: เหนื่อยหอบเพิ่มขึ้น ไอมีเสมหะสีเปลี่ยน มีไข้ หรือค่าออกซิเจนปลายนิ้วต่ำกว่าเกณฑ์'
      },
      guideEN: {
        how: 'Both lungs (3 right lobes, 2 left lobes) deliver life-giving oxygen into the blood and expel carbon dioxide on every breath.',
        howPoints: [
          'Breathes ~20,000 times/day across more than 300 million microscopic alveoli.',
          'Maintains healthy blood oxygen saturation (SpO₂ 95–100%) to power the brain, heart, and muscles.',
          'Filters inhaled air particles while working seamlessly with the bronchial tree and diaphragm.'
        ],
        causes: 'End-stage pulmonary fibrosis, severe COPD/emphysema, pulmonary arterial hypertension, or advanced bronchiectasis.',
        symptoms: 'As lung tissue scars or loses elasticity, oxygen exchange drops sharply:',
        symptomsPoints: [
          'Relentless breathlessness even during light dressing, walking a few steps, or speaking.',
          'Chronic cough, chest tightness, and low oxygen levels causing bluish lips or fingertips.',
          '24/7 dependence on supplemental oxygen and high risk of acute respiratory failure.'
        ],
        gained: 'Saves up to 2 lives (single or bilateral transplant), restoring deep, independent breathing free from oxygen tanks.',
        carePoints: [
          'Take immunosuppressants and prophylactic anti-infection medicines strictly on schedule.',
          'Avoid tobacco smoke, PM2.5 dust, mold, and crowded unmasked environments.',
          'Practice daily pulmonary rehab, track home spirometry values, and attend scheduled lung-function checks.'
        ],
        redFlags: 'Seek urgent care if: worsening shortness of breath, fever, productive/colored cough, or declining home spirometry.'
      },
      tele: { title: 'CAPNOGRAPHY • SpO2 99%', val: '15', unit: 'BR/M', colL: '#0284c7', colD: '#7dd3fc', coldTH: '4–6 ชม. • 4°C', coldEN: '4–6 hrs • 4°C' },
      voiceClipsTH: [
        { key: 'organ_lungs_th_1', edgeFile: 'organ-lungs-th-1', lang: 'th-TH', gapAfterMs: 140, text: 'ปอดทั้งสองข้าง... สามารถช่วยชีวิตผู้ป่วยได้สูงสุดถึงสองชีวิตค่ะ... หัวข้อที่หนึ่ง การทำงานและความสำคัญ... ปอดทำหน้าที่รับออกซิเจนเข้าสู่เลือดและขับคาร์บอนไดออกไซด์ออกจากร่างกายในทุกลมหายใจ โดยเราหายใจมากกว่าสองหมื่นครั้งต่อวัน เพื่อส่งออกซิเจนไปหล่อเลี้ยงสมอง หัวใจ และทุกเซลล์ในร่างกายค่ะ' },
        { key: 'organ_lungs_th_2', edgeFile: 'organ-lungs-th-2', lang: 'th-TH', gapAfterMs: 140, text: 'หัวข้อที่สอง อาการเมื่อปอดเสื่อมระยะสุดท้าย... เช่น โรคพังผืดในปอดหรือถุงลมโป่งพองรุนแรง ผู้ป่วยจะหายใจลำบากและเหนื่อยหอบตลอดเวลา แม้เดินเพียงไม่กี่ก้าวหรืออาบน้ำก็หมดแรง ไอแห้งเรื้อรัง ออกซิเจนในเลือดต่ำจนปลายนิ้วหรือริมฝีปากคล้ำ และต้องพึ่งเครื่องผลิตออกซิเจนตลอดยี่สิบสี่ชั่วโมงค่ะ' },
        { key: 'organ_lungs_th_3', edgeFile: 'organ-lungs-th-3', lang: 'th-TH', gapAfterMs: 0, text: 'หัวข้อที่สาม สิ่งที่ได้รับหลังปลูกถ่ายและการดูแลตนเอง... การปลูกถ่ายปอดช่วยคืนอิสรภาพแห่งลมหายใจให้ผู้ป่วยกลับมาสูดอากาศได้ลึกโดยไม่ต้องพึ่งถังออกซิเจนค่ะ... การดูแลสำคัญคือทานยากดภูมิคุ้มกันและยาป้องกันการติดเชื้อทุกวัน หลีกเลี่ยงฝุ่นพีเอ็มสองจุดห้า ควันบุหรี่ เชื้อรา สวมหน้ากากในที่สาธารณะ ฝึกหายใจและตรวจสมรรถภาพปอดตามนัดค่ะ... หากเหนื่อยเพิ่ม ไอมีเสมหะ หรือมีไข้ ควรรีบพบแพทย์ทันทีนะคะ... ขอบคุณค่ะ' }
      ],
      voiceClipsEN: [
        { key: 'organ_lungs_en_1', edgeFile: 'organ-lungs-en-1', lang: 'en-US', gapAfterMs: 140, text: 'The lungs... two donated lungs can save up to two lives. First, how they work and why they matter. Both lungs deliver life-giving oxygen into the bloodstream and expel carbon dioxide on every breath—breathing around twenty thousand times a day to keep the brain, heart, and muscles energized.' },
        { key: 'organ_lungs_en_2', edgeFile: 'organ-lungs-en-2', lang: 'en-US', gapAfterMs: 140, text: 'Second, symptoms when the lungs fail. In severe pulmonary fibrosis or end-stage lung disease, patients suffer relentless breathlessness even when walking a few steps or speaking, along with chronic cough, low oxygen levels, bluish lips or fingertips, and round-the-clock dependence on oxygen tanks.' },
        { key: 'organ_lungs_en_3', edgeFile: 'organ-lungs-en-3', lang: 'en-US', gapAfterMs: 0, text: 'Third, life after transplant and long-term care. A single or double lung transplant restores deep, independent breathing free from oxygen tubes. Recipients protect their new lungs by taking daily immunosuppressants and infection-prevention medicines, avoiding smoke, dust, and mold, practicing pulmonary rehab, monitoring home breathing tests, and seeking prompt care for fever, cough, or worsening breathlessness. Thank you.' }
      ]
    },
    {
      id: 'liver', icon: '🫀', shortTH: 'ตับ', nameTH: 'ตับ & ถุงน้ำดี (Liver)', nameEN: 'Liver & Gallbladder',
      lives: '1 – 2 ชีวิต', livesEN: '1 – 2 Lives', cit: '8 – 12 ชม.', citEN: '8 – 12 hrs',
      anatomyTagsTH: ['กลีบตับขวา–ซ้าย', 'ถุงน้ำดีสีมรกต', 'เมตาบอลิซึมสีอำพัน'],
      anatomyTagsEN: ['Right & Left Lobes', 'Gallbladder', 'Portal Metabolism'],
      animLabelTH: '✨ การไหลเวียน Portal Vein + เมตาบอลิซึมสีทองอำพันทั่วกลีบตับ',
      animLabelEN: '✨ Portal Vein Perfusion + Hepatic Metabolic Flux',
      guideTH: {
        how: 'ตับเป็นศูนย์กลางเมตาบอลิซึมและโรงงานกำจัดสารพิษที่ใหญ่ที่สุดในร่างกาย มีหน้าที่สำคัญกว่า 500 กระบวนการที่เครื่องจักรใดยังทดแทนไม่ได้สมบูรณ์',
        howPoints: [
          'กรองสารพิษ ยา และของเสียจากเลือดที่ไหลผ่าน Portal Vein ประมาณ 1.45 ลิตร/นาที',
          'ผลิตน้ำดีช่วยย่อยไขมัน และสังเคราะห์โปรตีนอัลบูมินกับสารช่วยการแข็งตัวของเลือด',
          'สะสมพลังงานในรูปไกลโคเจน วิตามิน และมีคุณสมบัติพิเศษที่สามารถงอกขยายฟื้นตัวได้'
        ],
        causes: 'ภาวะตับแข็งระยะสุดท้าย, ตับวายเฉียบพลัน, มะเร็งตับระยะเริ่มต้น หรือท่อน้ำดีตีบตันในเด็ก',
        symptoms: 'เมื่อเซลล์ตับเสื่อมสภาพจนไม่สามารถกรองสารพิษและสร้างโปรตีนได้ ผู้ป่วยจะเกิดอาการ:',
        symptomsPoints: [
          'ตัวเหลือง ตาเหลือง (ดีซ่าน) ปัสสาวะสีชาเข้ม และคันตามผิวหนัง',
          'ท้องมานบวมน้ำ ขาบวม และเสี่ยงหลอดเลือดขอดในหลอดอาหารแตกจนอาเจียนเป็นเลือด',
          'เลือดออกง่าย ฟกช้ำง่าย อ่อนเพลียเรื้อรัง และอาจซึมหรือสับสนจากของเสียคั่งในสมอง'
        ],
        gained: 'แบ่งกลีบตับ (Split-Liver) ช่วยได้ 1–2 ชีวิตทั้งผู้ใหญ่และเด็ก อาการดีซ่านและท้องมานหายไป ร่างกายกลับมาแข็งแรง',
        carePoints: [
          'ทานยากดภูมิคุ้มกันตรงเวลาทุกวัน ห้ามซื้อยา สมุนไพร หรืออาหารเสริมทานเองเด็ดขาด',
          'งดแอลกอฮอล์ 100% ตลอดชีวิต ทานอาหารปรุงสุกใหม่สะอาด ลดหวาน–มัน–เค็ม',
          'ฉีดวัคซีนตามคำแนะนำแพทย์ และเจาะเลือดตรวจค่าเอนไซม์ตับตามนัดอย่างสม่ำเสมอ'
        ],
        redFlags: 'สัญญาณเตือน: ตัวหรือตาเริ่มกลับมาเหลือง ปัสสาวะสีเข้ม อุจจาระสีซีด ปวดแน่นชายโครงขวา หรือมีไข้หนาวสั่น'
      },
      guideEN: {
        how: "The body's largest metabolic hub, performing over 500 essential biochemical roles that no machine can fully replace.",
        howPoints: [
          'Filters toxins and processes ~1.45 liters/minute of nutrient-rich blood via the portal vein.',
          'Produces bile (stored in the gallbladder) to digest fats and synthesizes albumin and blood-clotting factors.',
          'Stores glycogen, vitamins, and iron, with a remarkable natural ability to regenerate tissue.'
        ],
        causes: 'End-stage cirrhosis (viral hepatitis B/C, fatty liver, alcohol), acute liver failure, early-stage liver cancer, or pediatric biliary atresia.',
        symptoms: 'When hepatic filtering and protein synthesis fail, systemic complications emerge:',
        symptomsPoints: [
          'Jaundice (yellow eyes/skin), dark tea-colored urine, and persistent itching from bilirubin buildup.',
          'Fluid buildup in the abdomen (ascites), leg swelling, and risk of internal variceal bleeding.',
          'Easy bruising, extreme fatigue, and confusion or drowsiness (hepatic encephalopathy).'
        ],
        gained: 'Split-liver transplantation saves 1 to 2 lives (adult and child), clearing jaundice and ascites while restoring full metabolic health.',
        carePoints: [
          'Take immunosuppressants strictly on time; never take unprescribed herbs, supplements, or over-the-counter drugs.',
          'Maintain 100% lifelong alcohol abstinence and eat freshly cooked, balanced meals to prevent fatty liver.',
          'Keep routine blood tests for liver enzymes and drug levels to protect the graft early.'
        ],
        redFlags: 'Seek urgent care if: yellowing skin/eyes, dark urine, pale stools, right upper abdominal pain, or fever.'
      },
      tele: { title: 'HEPATIC PORTAL FLUX', val: '1.45', unit: 'L/MIN', colL: '#b45309', colD: '#fbbf24', coldTH: '8–12 ชม. • 4°C', coldEN: '8–12 hrs • 4°C' },
      voiceClipsTH: [
        { key: 'organ_liver_th_1', edgeFile: 'organ-liver-th-1', lang: 'th-TH', gapAfterMs: 140, text: 'ตับ... หนึ่งอวัยวะสามารถช่วยผู้ป่วยได้หนึ่งถึงสองชีวิตค่ะ... หัวข้อที่หนึ่ง การทำงานและความสำคัญ... ตับเป็นศูนย์กลางการกำจัดสารพิษและสร้างพลังงานที่สำคัญที่สุดในร่างกาย ทำหน้าที่มากกว่าห้าร้อยกระบวนการ ทั้งกรองของเสีย ผลิตน้ำดีช่วยย่อยไขมัน สร้างสารช่วยการแข็งตัวของเลือด และยังมีความพิเศษที่สามารถงอกฟื้นตัวได้ค่ะ' },
        { key: 'organ_liver_th_2', edgeFile: 'organ-liver-th-2', lang: 'th-TH', gapAfterMs: 140, text: 'หัวข้อที่สอง อาการเมื่อตับเสื่อมระยะสุดท้าย... เช่น ภาวะตับแข็ง ตับวาย หรือท่อน้ำดีตีบตันในเด็ก ผู้ป่วยจะมีอาการตัวเหลือง ตาเหลือง ปัสสาวะสีชาเข้ม ท้องมานบวมน้ำ ขาบวม เลือดออกง่าย ฟกช้ำง่าย เสี่ยงอาเจียนเป็นเลือด และอาจซึมหรือสับสนจากของเสียคั่งในสมองค่ะ' },
        { key: 'organ_liver_th_3', edgeFile: 'organ-liver-th-3', lang: 'th-TH', gapAfterMs: 0, text: 'หัวข้อที่สาม สิ่งที่ได้รับหลังปลูกถ่ายและการดูแลตนเอง... ด้วยเทคนิคการแบ่งกลีบตับ สามารถช่วยได้ทั้งผู้ใหญ่และเด็ก อาการตัวเหลืองและท้องมานจะหายไป ร่างกายกลับมาแข็งแรงอีกครั้งค่ะ... การดูแลสำคัญคือทานยากดภูมิตรงเวลาทุกวัน ห้ามซื้อยาหรือสมุนไพรทานเอง งดแอลกอฮอล์ตลอดชีวิต ทานอาหารปรุงสุกสะอาด ตรวจค่าตับตามนัด และหากตัวเหลือง ปัสสาวะเข้ม ปวดชายโครงขวา หรือมีไข้ ต้องรีบพบแพทย์ค่ะ... ขอบคุณค่ะ' }
      ],
      voiceClipsEN: [
        { key: 'organ_liver_en_1', edgeFile: 'organ-liver-en-1', lang: 'en-US', gapAfterMs: 140, text: "The liver... one donated liver can save one to two lives. First, how it works and why it matters. The liver is the body's largest metabolic center, performing over five hundred vital tasks—from filtering toxins and making bile for digestion to producing blood-clotting proteins—and it can even regenerate naturally." },
        { key: 'organ_liver_en_2', edgeFile: 'organ-liver-en-2', lang: 'en-US', gapAfterMs: 140, text: 'Second, symptoms when the liver fails. In end-stage cirrhosis, acute liver failure, or pediatric biliary atresia, patients develop yellow skin and eyes, dark urine, severe abdominal fluid swelling, easy bruising, internal bleeding risks, and confusion from toxin buildup.' },
        { key: 'organ_liver_en_3', edgeFile: 'organ-liver-en-3', lang: 'en-US', gapAfterMs: 0, text: 'Third, life after transplant and long-term care. Split-liver transplantation can save both an adult and a child, clearing jaundice and restoring healthy metabolism. Recipients protect their new liver by taking immunosuppressants strictly on time, avoiding unprescribed herbs or supplements, staying completely alcohol-free for life, eating balanced cooked meals, and seeing a doctor promptly for yellowing skin, dark urine, right abdominal pain, or fever. Thank you.' }
      ]
    },
    {
      id: 'kidneys', icon: '🫘', shortTH: 'ไต 2 ข้าง', nameTH: 'ไต 2 ข้าง (Kidneys)', nameEN: 'Kidneys (Bilateral)',
      lives: '2 ชีวิตใหม่', livesEN: '2 New Lives', cit: '24 – 36 ชม.', citEN: '24 – 36 hrs',
      anatomyTagsTH: ['ต่อมหมวกไต', 'หลอดเลือดไต', 'ท่อไตด้านหลัง'],
      anatomyTagsEN: ['Adrenal Glands', 'Renal Vessels', 'Bilateral Ureters'],
      animLabelTH: '💧 กรองของเสียด้านหลังช่องท้อง + คลื่นลำเลียงลงท่อไตทั้ง 2 ข้าง',
      animLabelEN: '💧 Retroperitoneal Filtration + Bilateral Ureter Flow',
      guideTH: {
        how: 'ไตคู่ด้านหลังช่องท้องทำหน้าที่กรองของเสียและน้ำส่วนเกินออกจากกระแสเลือดตลอด 24 ชั่วโมง พร้อมรักษาสมดุลเกลือแร่และฮอร์โมนสำคัญ',
        howPoints: [
          'กรองเลือดได้ราว 180 ลิตร/วัน ผ่านหน่วยไตกว่า 2 ล้านหน่วย เพื่อขับของเสียออกเป็นปัสสาวะ',
          'ควบคุมความดันโลหิตและสมดุลโซเดียม โพแทสเซียม และความเป็นกรด–ด่างในเลือดให้คงที่',
          'สร้างฮอร์โมน Erythropoietin กระตุ้นการสร้างเม็ดเลือดแดง และกระตุ้นวิตามินดีช่วยบำรุงกระดูก'
        ],
        causes: 'โรคไตเรื้อรังระยะสุดท้าย (ระยะ 5) จากเบาหวาน ความดันโลหิตสูง ไตอักเสบเรื้อรัง หรือยาแก้ปวดกลุ่ม NSAIDs',
        symptoms: 'เมื่อไตเสื่อมจนเหลือการทำงานต่ำกว่า 15% ของเสียและน้ำจะคั่งสะสมทั่วร่างกาย:',
        symptomsPoints: [
          'ปัสสาวะออกน้อยลงหรือมีฟอง บวมที่เปลือกตา ใบหน้า และขา ความดันโลหิตสูงควบคุมยาก',
          'ซีด อ่อนเพลีย เหนื่อยง่าย คลื่นไส้ เบื่ออาหาร ผิวแห้งคัน และเป็นตะคริวบ่อย',
          'ต้องพึ่งการฟอกเลือดด้วยเครื่องไตเทียม (2–3 ครั้ง/สัปดาห์) หรือล้างไตทางช่องท้องตลอดชีวิต'
        ],
        gained: 'ช่วยได้ถึง 2 ชีวิต หลุดพ้นจากการฟอกเลือด กลับไปทำงาน ท่องเที่ยว ทานอาหารได้หลากหลาย และมีอายุยืนยาวขึ้นมาก',
        carePoints: [
          'ทานยากดภูมิคุ้มกันตรงเวลาทุกวัน ห้ามขาดยาเด็ดขาด และดื่มน้ำสะอาดให้เพียงพอตามแพทย์แนะนำ',
          'เลี่ยงอาหารเค็มจัด หมักดอง ของดิบ และห้ามใช้ยาแก้ปวดกลุ่ม NSAIDs หรือสมุนไพรที่มีพิษต่อไต',
          'วัดความดันโลหิต คุมน้ำตาล และเจาะเลือดตรวจค่าไต (Creatinine/eGFR) ตามนัดสม่ำเสมอ'
        ],
        redFlags: 'สัญญาณเตือน: ปัสสาวะออกน้อยลง ปวดหรือบวมตึงบริเวณแผลวางไตใหม่ มีไข้ หรือปัสสาวะแสบขัด/ขุ่น'
      },
      guideEN: {
        how: 'Positioned behind the abdomen, both kidneys filter metabolic waste and excess water 24/7 while balancing vital electrolytes and hormones.',
        howPoints: [
          'Filters ~180 liters of blood plasma daily through over 2 million nephrons to form urine.',
          'Regulates blood pressure, sodium/potassium balance, and healthy blood pH.',
          'Produces erythropoietin for red blood cell creation and activates vitamin D for strong bones.'
        ],
        causes: 'End-stage renal disease (Stage 5 CKD) from diabetes, hypertension, chronic glomerulonephritis, polycystic kidney disease, or nephrotoxic drugs.',
        symptoms: 'When kidney function falls below 15%, fluid and uremic toxins build up:',
        symptomsPoints: [
          'Decreased or foamy urination, facial/leg swelling, and difficult-to-control high blood pressure.',
          'Anemia, persistent fatigue, nausea, loss of appetite, itchy skin, and muscle cramps.',
          'Lifelong need for hemodialysis (2–3 times/week) or daily peritoneal dialysis.'
        ],
        gained: 'Transforms 2 lives, freeing recipients from dialysis with vastly improved energy, freedom, and longevity.',
        carePoints: [
          'Take immunosuppressants strictly on schedule and stay well-hydrated as guided by your transplant nephrologist.',
          'Limit sodium, avoid raw/unhygienic foods, and strictly avoid NSAID painkillers or unverified herbal remedies.',
          'Monitor blood pressure, blood sugar, and attend regular Creatinine/eGFR and drug-level checks.'
        ],
        redFlags: 'Seek urgent care if: reduced urine output, tenderness or swelling over the transplant graft, fever, or painful/cloudy urination.'
      },
      tele: { title: 'RENAL FILTRATION WAVE', val: '108', unit: 'eGFR', colL: '#7c3aed', colD: '#c4b5fd', coldTH: '24–36 ชม. • 4°C', coldEN: '24–36 hrs • 4°C' },
      voiceClipsTH: [
        { key: 'organ_kidneys_th_1', edgeFile: 'organ-kidneys-th-1', lang: 'th-TH', gapAfterMs: 140, text: 'ไตทั้งสองข้าง... สามารถมอบชีวิตใหม่ให้ผู้ป่วยได้ถึงสองชีวิตค่ะ... หัวข้อที่หนึ่ง การทำงานและความสำคัญ... ไตทั้งสองข้างคอยกรองของเสียและน้ำส่วนเกินออกจากเลือดตลอดยี่สิบสี่ชั่วโมง ควบคุมความดันโลหิต สมดุลเกลือแร่ และสร้างฮอร์โมนช่วยสร้างเม็ดเลือดแดงกับบำรุงกระดูกให้แข็งแรงค่ะ' },
        { key: 'organ_kidneys_th_2', edgeFile: 'organ-kidneys-th-2', lang: 'th-TH', gapAfterMs: 140, text: 'หัวข้อที่สอง อาการเมื่อไตเสื่อมระยะสุดท้าย... เมื่อไตทำงานเหลือต่ำกว่าสิบห้าเปอร์เซ็นต์ ของเสียและน้ำจะคั่งในร่างกาย ทำให้ปัสสาวะน้อยลง หน้าและขาบวม ความดันสูง ซีด อ่อนเพลีย คลื่นไส้ คันตามผิวหนัง และต้องพึ่งการฟอกเลือดหรือล้างไตทางช่องท้องไปตลอดชีวิตค่ะ' },
        { key: 'organ_kidneys_th_3', edgeFile: 'organ-kidneys-th-3', lang: 'th-TH', gapAfterMs: 0, text: 'หัวข้อที่สาม สิ่งที่ได้รับหลังปลูกถ่ายและการดูแลตนเอง... การปลูกถ่ายไตช่วยให้ผู้ป่วยหลุดพ้นจากการฟอกเลือด กลับไปทำงาน ท่องเที่ยว และมีคุณภาพชีวิตที่ดีขึ้นมากค่ะ... การดูแลสำคัญคือทานยากดภูมิตรงเวลาทุกวัน ดื่มน้ำสะอาดให้เพียงพอ เลี่ยงอาหารเค็มจัด ของดิบ ห้ามซื้อยาแก้ปวดหรือสมุนไพรที่ทำร้ายไตทานเอง ตรวจค่าไตตามนัด และหากปัสสาวะน้อยลง มีไข้ หรือปวดตึงบริเวณแผลปลูกถ่าย ต้องรีบพบแพทย์ค่ะ... ขอบคุณค่ะ' }
      ],
      voiceClipsEN: [
        { key: 'organ_kidneys_en_1', edgeFile: 'organ-kidneys-en-1', lang: 'en-US', gapAfterMs: 140, text: 'The kidneys... two donated kidneys can transform two lives. First, how they work and why they matter. Both kidneys filter waste and excess fluid from your blood around the clock, regulate blood pressure and minerals, and help produce red blood cells and strong bones.' },
        { key: 'organ_kidneys_en_2', edgeFile: 'organ-kidneys-en-2', lang: 'en-US', gapAfterMs: 140, text: 'Second, symptoms when the kidneys fail. When kidney function drops below fifteen percent, waste and fluid build up—causing reduced urine, swollen eyes and legs, high blood pressure, fatigue, nausea, itchy skin, and lifelong dependence on regular dialysis.' },
        { key: 'organ_kidneys_en_3', edgeFile: 'organ-kidneys-en-3', lang: 'en-US', gapAfterMs: 0, text: 'Third, life after transplant and long-term care. A kidney transplant frees recipients from dialysis, restoring energy, freedom, and longevity. Daily care includes taking immunosuppressants strictly on schedule, staying well-hydrated, limiting salt, avoiding raw foods and kidney-harming painkillers or unverified herbs, keeping regular kidney checks, and seeking prompt care for reduced urine, fever, or graft tenderness. Thank you.' }
      ]
    },
    {
      id: 'pancreas', icon: '🧬', shortTH: 'ตับอ่อน', nameTH: 'ตับอ่อน (Pancreas)', nameEN: 'Pancreas',
      lives: '1 ชีวิตใหม่', livesEN: '1 New Life', cit: '12 – 18 ชม.', citEN: '12 – 18 hrs',
      anatomyTagsTH: ['กลุ่มเซลล์ไอส์เล็ต', 'ท่อตับอ่อน', 'ส่วนโค้งดูโอดีนัม'],
      anatomyTagsEN: ['Islets of Langerhans', 'Pancreatic Duct', 'Duodenal Loop'],
      animLabelTH: '🧬 กะพริบหลั่งอินซูลินจากกลุ่มเซลล์ไอส์เล็ตตามท่อตับอ่อนสู่ดูโอดีนัม',
      animLabelEN: '🧬 Islet Insulin Secretion Along Pancreatic Duct',
      guideTH: {
        how: 'ตับอ่อนโอบรับอยู่ใต้กระเพาะอาหาร ทำหน้าที่สองระบบพร้อมกันคือควบคุมน้ำตาลในเลือดและสร้างน้ำย่อยอาหารหลัก',
        howPoints: [
          'ระบบต่อมไร้ท่อ: กลุ่มเซลล์ไอส์เล็ตหลั่งอินซูลินและกลูคากอนรักษาน้ำตาลในเลือดให้สมดุลตลอดวัน',
          'ระบบต่อมมีท่อ: หลั่งเอนไซม์ช่วยย่อยแป้ง ไขมัน และโปรตีนผ่านท่อตับอ่อน',
          'ป้องกันไม่ให้น้ำตาลสูงทำลายหลอดเลือดฝอยที่ไต จอประสาทตา หัวใจ และปลายประสาท'
        ],
        causes: 'โรคเบาหวานชนิดที่ 1 รุนแรงที่ควบคุมน้ำตาลไม่ได้แม้ฉีดอินซูลิน (มักปลูกถ่ายร่วมกับไตในผู้ป่วยเบาหวานลงไต)',
        symptoms: 'เมื่อตับอ่อนหยุดสร้างอินซูลินอย่างถาวร ผู้ป่วยจะเผชิญภาวะแทรกซ้อนที่อันตราย:',
        symptomsPoints: [
          'ระดับน้ำตาลเหวี่ยงรุนแรง เสี่ยงน้ำตาลต่ำเฉียบพลันจนหมดสติโดยไม่มีอาการเตือนล่วงหน้า',
          'เกิดภาวะเลือดเป็นกรด (DKA) เข้าห้องฉุกเฉินซ้ำๆ กระหายน้ำมาก ปัสสาวะบ่อย และน้ำหนักลด',
          'เกิดโรคแทรกซ้อนลุกลามที่ไต ดวงตา และปลายประสาท'
        ],
        gained: 'ร่างกายกลับมาผลิตอินซูลินได้เองตามธรรมชาติ ระดับน้ำตาลคงที่โดยไม่ต้องฉีดอินซูลิน และช่วยชะลอโรคแทรกซ้อนจากเบาหวาน',
        carePoints: [
          'ทานยากดภูมิคุ้มกันตรงเวลาทุกวันเพื่อป้องกันภาวะสลัดตับอ่อน',
          'ทานอาหารครบ 5 หมู่ ลดหวานจัด–ไขมันสูง ควบคุมน้ำหนัก และงดบุหรี่–แอลกอฮอล์เด็ดขาด',
          'ตรวจระดับน้ำตาลและค่าเอนไซม์ตับอ่อน (Amylase/Lipase) กับ HbA1c ตามนัด'
        ],
        redFlags: 'สัญญาณเตือน: ค่าน้ำตาลพุ่งสูงผิดปกติ ปวดท้องรุนแรง มีไข้ หรือคลื่นไส้อาเจียน'
      },
      guideEN: {
        how: 'Nestled along the duodenal C-loop, the pancreas performs two essential roles: blood-sugar regulation and nutrient digestion.',
        howPoints: [
          'Endocrine role: Islets of Langerhans secrete insulin and glucagon to maintain steady blood glucose.',
          'Exocrine role: Releases digestive enzymes via the pancreatic duct to break down carbs, fats, and proteins.',
          'Shields delicate blood vessels in the kidneys, retinas, heart, and nerves from glucose injury.'
        ],
        causes: 'Severe, brittle type 1 diabetes—often performed as a simultaneous pancreas-kidney transplant when diabetic kidney failure develops.',
        symptoms: 'Without natural insulin regulation, patients face unpredictable daily dangers:',
        symptomsPoints: [
          'Wild glucose swings and life-threatening hypoglycemia unawareness (sudden loss of consciousness).',
          'Recurrent diabetic ketoacidosis (DKA), intense thirst, frequent urination, and fatigue.',
          'Progressive complications affecting kidneys, vision (retinopathy), nerves, and circulation.'
        ],
        gained: 'Restores natural insulin production, stabilizes blood glucose without daily injections, and helps halt diabetic organ damage.',
        carePoints: [
          'Take immunosuppressants strictly on schedule to prevent graft rejection.',
          'Follow balanced nutrition, maintain healthy weight, and strictly avoid alcohol and smoking.',
          'Monitor glucose trends and attend routine HbA1c and pancreatic enzyme follow-ups.'
        ],
        redFlags: 'Seek urgent care if: rising blood sugar readings, sharp abdominal pain, fever, or persistent nausea/vomiting.'
      },
      tele: { title: 'ISLET INSULIN PULSE', val: '88', unit: 'mg/dL', colL: '#b45309', colD: '#fde68a', coldTH: '12–18 ชม. • 4°C', coldEN: '12–18 hrs • 4°C' },
      voiceClipsTH: [
        { key: 'organ_pancreas_th_1', edgeFile: 'organ-pancreas-th-1', lang: 'th-TH', gapAfterMs: 140, text: 'ตับอ่อน... หนึ่งอวัยวะสามารถช่วยชีวิตใหม่ได้หนึ่งชีวิตค่ะ... หัวข้อที่หนึ่ง การทำงานและความสำคัญ... ตับอ่อนทำหน้าที่สำคัญสองอย่างพร้อมกัน คือผลิตฮอร์โมนอินซูลินเพื่อควบคุมระดับน้ำตาลในเลือดให้สมดุล และสร้างน้ำย่อยช่วยย่อยอาหาร พร้อมช่วยปกป้องไต ดวงตา และเส้นประสาทจากพิษของน้ำตาลสูงค่ะ' },
        { key: 'organ_pancreas_th_2', edgeFile: 'organ-pancreas-th-2', lang: 'th-TH', gapAfterMs: 140, text: 'หัวข้อที่สอง อาการเมื่อตับอ่อนเสื่อม... ในผู้ป่วยเบาหวานชนิดที่หนึ่งรุนแรงที่ร่างกายหยุดสร้างอินซูลิน ระดับน้ำตาลจะเหวี่ยงรุนแรง เสี่ยงน้ำตาลต่ำเฉียบพลันจนหมดสติโดยไม่มีอาการเตือน เกิดภาวะเลือดเป็นกรดเข้าโรงพยาบาลซ้ำๆ และลุกลามเป็นไตวายหรือเบาหวานขึ้นตาจนเสี่ยงตาบอดค่ะ' },
        { key: 'organ_pancreas_th_3', edgeFile: 'organ-pancreas-th-3', lang: 'th-TH', gapAfterMs: 0, text: 'หัวข้อที่สาม สิ่งที่ได้รับหลังปลูกถ่ายและการดูแลตนเอง... หลังปลูกถ่าย ร่างกายจะกลับมาผลิตอินซูลินได้เองตามธรรมชาติ น้ำตาลคงที่โดยไม่ต้องฉีดยา และช่วยชะลอโรคแทรกซ้อนจากเบาหวานค่ะ... การดูแลสำคัญคือทานยากดภูมิตรงเวลาทุกวัน ทานอาหารครบห้าหมู่ลดหวานและมัน งดบุหรี่และแอลกอฮอล์ ตรวจน้ำตาลและค่าตับอ่อนตามนัด และหากน้ำตาลพุ่งสูง ปวดท้องมาก หรือมีไข้ ต้องรีบพบแพทย์ค่ะ... ขอบคุณค่ะ' }
      ],
      voiceClipsEN: [
        { key: 'organ_pancreas_en_1', edgeFile: 'organ-pancreas-en-1', lang: 'en-US', gapAfterMs: 140, text: 'The pancreas... one donated pancreas can restore one new life. First, how it works and why it matters. The pancreas performs two vital roles at once—producing insulin to keep blood sugar steady and releasing digestive enzymes—while protecting delicate vessels in the kidneys, eyes, and nerves.' },
        { key: 'organ_pancreas_en_2', edgeFile: 'organ-pancreas-en-2', lang: 'en-US', gapAfterMs: 140, text: 'Second, symptoms when the pancreas fails. In severe type one diabetes, patients suffer dangerous blood sugar swings, sudden loss of consciousness from low sugar without warning, repeated emergency admissions, and progressive kidney, eye, and nerve complications.' },
        { key: 'organ_pancreas_en_3', edgeFile: 'organ-pancreas-en-3', lang: 'en-US', gapAfterMs: 0, text: 'Third, life after transplant and long-term care. A pancreas transplant restores natural insulin production, stabilizes blood sugar without daily injections, and helps halt diabetic organ damage. Recipients protect their new organ by taking immunosuppressants strictly on time, eating balanced meals, avoiding alcohol and smoking, keeping routine check-ups, and seeking prompt care for rising blood sugar, sharp abdominal pain, or fever. Thank you.' }
      ]
    },
    {
      id: 'intestine', icon: '🩹', shortTH: 'ลำไส้เล็ก', nameTH: 'ลำไส้เล็ก (Small Intestine)', nameEN: 'Small Intestine',
      lives: '1 ชีวิตใหม่', livesEN: '1 New Life', cit: '6 – 8 ชม.', citEN: '6 – 8 hrs',
      anatomyTagsTH: ['ขดลำไส้ 3 มิติ', 'คลื่น Peristalsis', 'การดูดซึมสารอาหาร'],
      anatomyTagsEN: ['3D Coiled Loops', 'Peristalsis Wave', 'Nutrient Absorption'],
      animLabelTH: '〰️ คลื่นบีบตัว 3 มิติ (Peristalsis) เคลื่อนตัวต่อเนื่องตลอดขดลำไส้',
      animLabelEN: '〰️ 3D Enteric Peristalsis Wave Along Coiled Loops',
      guideTH: {
        how: 'ลำไส้เล็กยาวประมาณ 6 เมตร มีขนวิลไลนับล้านเป็นพื้นที่หลักในการย่อยและดูดซึมสารอาหาร น้ำ วิตามิน และเกลือแร่กว่า 90% เข้าสู่กระแสเลือด',
        howPoints: [
          'เคลื่อนไหวบีบตัวเป็นคลื่น (Peristalsis) ต่อเนื่องเพื่อคลุกเคล้าและลำเลียงสารอาหาร',
          'ส่งมอบพลังงาน โปรตีน และเกลือแร่เพื่อการเจริญเติบโตและซ่อมแซมเซลล์ทั่วร่างกาย',
          'มีเนื้อเยื่อน้ำเหลืองจำนวนมากทำหน้าที่เป็นด่านภูมิคุ้มกันสำคัญของระบบทางเดินอาหาร'
        ],
        causes: 'ภาวะลำไส้สั้นรุนแรง (Short Bowel Syndrome), ลำไส้ขาดเลือด หรือความผิดปกติของการบีบตัวแต่กำเนิด',
        symptoms: 'เมื่อลำไส้เล็กล้มเหลวถาวรจนไม่สามารถดูดซึมสารอาหารทางปากได้:',
        symptomsPoints: [
          'ท้องเสียถ่ายเหลวรุนแรง ขาดน้ำ ขาดสารอาหารจนน้ำหนักลดฮวบ',
          'ต้องพึ่งการให้สารอาหารทางหลอดเลือดดำ (TPN) ตลอดชีวิต วันละหลายชั่วโมง',
          'เสี่ยงติดเชื้อในกระแสเลือดจากสายสวน หลอดเลือดอุดตัน และภาวะตับวายระยะยาว'
        ],
        gained: 'ผู้ป่วยกลับมารับประทานอาหารทางปากและดูดซึมสารอาหารได้เอง ลดหรือเลิกการพึ่งพาสายอาหารทางหลอดเลือด',
        carePoints: [
          'รับประทานยากดภูมิคุ้มกันอย่างเคร่งครัดตรงเวลาทุกวัน',
          'ทานอาหารปรุงสุกใหม่สะอาด แบ่งมื้อย่อย ดื่มน้ำและเกลือแร่ชดเชยให้เพียงพอ',
          'ล้างมือก่อนทานอาหารทุกครั้ง เลี่ยงอาหารดิบ และติดตามตรวจส่องกล้องตามนัด'
        ],
        redFlags: 'สัญญาณเตือน: ถ่ายเหลวบ่อยผิดปกติ มีไข้ ปวดบิดท้อง ท้องอืดแน่น หรือถ่ายมีมูกเลือด'
      },
      guideEN: {
        how: 'Measuring ~6 meters and lined with millions of villi, the small intestine absorbs over 90% of daily nutrients, vitamins, minerals, and water.',
        howPoints: [
          'Continuous peristalsis waves mix food with digestive enzymes and propel nutrients smoothly.',
          'Fuels body growth, energy, and cellular repair across every organ system.',
          'Houses extensive lymphoid tissue serving as a major immune barrier.'
        ],
        causes: 'Severe short bowel syndrome, mesenteric ischemia, volvulus, or congenital motility disorders causing irreversible intestinal failure.',
        symptoms: 'When oral absorption fails permanently, life-threatening complications arise:',
        symptomsPoints: [
          'Severe diarrhea, dehydration, electrolyte imbalance, and profound malnutrition.',
          'Lifelong dependence on intravenous nutrition (TPN) for many hours each day.',
          'High risk of catheter bloodstream infections, venous thrombosis, and TPN-induced liver injury.'
        ],
        gained: 'Enables oral eating and natural nutrient absorption again, freeing patients from IV feeding lines and restoring everyday independence.',
        carePoints: [
          'Maintain strict daily immunosuppressant timing due to high intestinal immune sensitivity.',
          'Eat freshly cooked, hygienic small meals as guided by a clinical dietitian and stay well-hydrated.',
          'Practice rigorous hand hygiene and attend scheduled endoscopic graft monitoring.'
        ],
        redFlags: 'Seek urgent care if: sudden watery diarrhea, fever, abdominal cramping/bloating, or blood/mucus in stool.'
      },
      tele: { title: 'ENTERIC PERISTALSIS', val: '11.4', unit: 'CPM', colL: '#c2410c', colD: '#fdba74', coldTH: '6–8 ชม. • 4°C', coldEN: '6–8 hrs • 4°C' },
      voiceClipsTH: [
        { key: 'organ_intestine_th_1', edgeFile: 'organ-intestine-th-1', lang: 'th-TH', gapAfterMs: 140, text: 'ลำไส้เล็ก... สามารถช่วยชีวิตใหม่ได้หนึ่งชีวิตค่ะ... หัวข้อที่หนึ่ง การทำงานและความสำคัญ... ลำไส้เล็กมีความยาวราวหกเมตร เป็นพื้นที่หลักในการย่อยและดูดซึมสารอาหาร น้ำ วิตามิน และเกลือแร่มากกว่าเก้าสิบเปอร์เซ็นต์เข้าสู่ร่างกาย เพื่อมอบพลังงานและการเจริญเติบโต พร้อมเป็นด่านภูมิคุ้มกันสำคัญของระบบทางเดินอาหารค่ะ' },
        { key: 'organ_intestine_th_2', edgeFile: 'organ-intestine-th-2', lang: 'th-TH', gapAfterMs: 140, text: 'หัวข้อที่สอง อาการเมื่อลำไส้เล็กเสื่อมถาวร... ผู้ป่วยจะท้องเสียถ่ายเหลวรุนแรง ขาดน้ำและสารอาหารจนน้ำหนักลดฮวบ ต้องพึ่งการให้สารอาหารทางหลอดเลือดดำวันละหลายชั่วโมงตลอดชีวิต และเสี่ยงติดเชื้อในกระแสเลือดหรือตับวายจากสายสวนระยะยาวค่ะ' },
        { key: 'organ_intestine_th_3', edgeFile: 'organ-intestine-th-3', lang: 'th-TH', gapAfterMs: 0, text: 'หัวข้อที่สาม สิ่งที่ได้รับหลังปลูกถ่ายและการดูแลตนเอง... ผู้ป่วยจะกลับมารับประทานอาหารทางปากและดูดซึมสารอาหารได้เอง ไม่ต้องพึ่งสายอาหารทางหลอดเลือด และกลับมามีชีวิตอิสระค่ะ... การดูแลสำคัญคือทานยากดภูมิอย่างเคร่งครัดตรงเวลา ทานอาหารปรุงสุกใหม่สะอาด แบ่งมื้อย่อย ล้างมือก่อนทานทุกครั้ง มาตรวจติดตามตามนัด และหากถ่ายเหลวบ่อย มีไข้ ปวดบิดท้อง หรือถ่ายมีมูกเลือด ต้องรีบพบแพทย์ทันทีค่ะ... ขอบคุณค่ะ' }
      ],
      voiceClipsEN: [
        { key: 'organ_intestine_en_1', edgeFile: 'organ-intestine-en-1', lang: 'en-US', gapAfterMs: 140, text: 'The small intestine... one donated small intestine can give one patient a new life. First, how it works and why it matters. Measuring about six meters long, it absorbs over ninety percent of our daily nutrients, vitamins, minerals, and water to fuel energy, growth, and immune defense.' },
        { key: 'organ_intestine_en_2', edgeFile: 'organ-intestine-en-2', lang: 'en-US', gapAfterMs: 140, text: 'Second, symptoms when the small intestine fails. Patients suffer severe diarrhea, dehydration, and profound malnutrition, requiring lifelong intravenous nutrition for many hours each day with high risks of bloodstream infections and liver injury.' },
        { key: 'organ_intestine_en_3', edgeFile: 'organ-intestine-en-3', lang: 'en-US', gapAfterMs: 0, text: 'Third, life after transplant and long-term care. Transplantation enables patients to eat by mouth and absorb nutrients naturally again, restoring everyday freedom beyond feeding lines. Care requires strict daily immunosuppressant timing, freshly cooked hygienic small meals, careful hand washing, routine monitoring, and urgent care for sudden watery diarrhea, fever, abdominal cramps, or blood in the stool. Thank you.' }
      ]
    },
    {
      id: 'corneas', icon: '👁️', shortTH: 'กระจกตา', nameTH: 'กระจกตา 2 ดวง (Corneas)', nameEN: 'Corneas (Bilateral)',
      lives: 'คืนแสงสว่าง 2 ราย', livesEN: 'Sight for 2 People', cit: '7 – 14 วัน', citEN: '7 – 14 days',
      anatomyTagsTH: ['กระจกตาใส', 'ม่านตาสีฟ้าคราม', 'เส้นประสาทตา'],
      anatomyTagsEN: ['Clear Cornea', 'Iris Aperture', 'Optic Nerve'],
      animLabelTH: '👁️ ปรับโฟกัสการหักเหแสงผ่านกระจกตาใสส่งสัญญาณสู่เส้นประสาทตา',
      animLabelEN: '👁️ Optical Refraction Focus to Optic Nerve',
      guideTH: {
        how: 'กระจกตาคือเนื้อเยื่อใสไร้หลอดเลือดทรงโดมอยู่ด้านหน้าสุดของลูกตา เป็นหน้าต่างบานแรกที่เปิดรับโลกกว้างและโฟกัสภาพให้คมชัด',
        howPoints: [
          'รับผิดชอบกำลังการหักเหแสงราว 65–75% ของดวงตา (ประมาณ 43 ไดออปเตอร์)',
          'ทำหน้าที่เป็นเกราะใสป้องกันฝุ่นละออง รังสี UV และเชื้อโรคไม่ให้เข้าสู่ภายในลูกตา',
          'ไม่มีเส้นเลือดหล่อเลี้ยงโดยตรง จึงมีโอกาสเกิดภาวะต่อต้านต่ำและเก็บรักษาได้นาน 7–14 วัน'
        ],
        causes: 'แผลเป็นกระจกตาจากการติดเชื้อหรือสารเคมี, กระจกตาเสื่อมบวมน้ำ หรือกระจกตาโก่งรุนแรง',
        symptoms: 'เมื่อกระจกตาสูญเสียความใส เกิดฝ้าขาว หรือโค้งผิดรูป ผู้ป่วยจะมีอาการ:',
        symptomsPoints: [
          'ตามัวลงเรื่อยๆ มองเห็นภาพเป็นหมอกฝ้าหรือภาพซ้อน ไม่สามารถแก้ไขด้วยแว่นสายตาได้',
          'แพ้แสงจ้า แสบตา น้ำตาไหล หรือปวดตาเรื้อรัง',
          'สูญเสียการมองเห็นจนไม่สามารถอ่านหนังสือ ทำงาน หรือเดินทางด้วยตนเองได้'
        ],
        gained: 'คืนแสงสว่างและการมองเห็นให้ผู้ป่วยได้ถึง 2 ท่าน ให้กลับมาเห็นใบหน้าคนรักและพึ่งพาตนเองได้อีกครั้ง',
        carePoints: [
          'หยอดยาต้านการอักเสบและยาป้องกันการปฏิเสธกระจกตาตามเวลาที่จักษุแพทย์สั่งอย่างเคร่งครัด',
          'ห้ามขยี้ตาเด็ดขาด สวมแว่นกันแดดกันลม/ฝุ่น และระวังไม่ให้น้ำไม่สะอาดเข้าตา',
          'หลีกเลี่ยงการยกของหนัก ก้มศีรษะแรง และตรวจตาตามนัดอย่างสม่ำเสมอ'
        ],
        redFlags: 'จำหลัก RSVP ที่ต้องรีบพบจักษุแพทย์ทันที: Redness (ตาแดง) • Sensitivity to light (แพ้แสง) • Vision loss (ตามัวลง) • Pain (ปวดตา)'
      },
      guideEN: {
        how: 'The clear, avascular dome at the very front of the eye—our primary optical window for crisp sight and eye protection.',
        howPoints: [
          "Provides ~65–75% of the eye's total focusing power (~43 diopters) to project sharp images onto the retina.",
          'Shields inner eye structures from dust, UV light, and microbes.',
          'Lacking direct blood vessels, corneas have lower rejection rates and stay viable 7–14 days in Eye Bank media.'
        ],
        causes: 'Infectious or traumatic corneal scarring, corneal edema/dystrophy, advanced keratoconus, or chemical eye burns.',
        symptoms: 'Clouding, scarring, or distortion of the cornea steadily dims vision:',
        symptomsPoints: [
          'Progressive cloudy, foggy, or distorted sight that glasses cannot correct.',
          'Severe glare/light sensitivity, tearing, and aching from swollen corneal layers.',
          'Corneal blindness that restricts reading, work, and independent mobility.'
        ],
        gained: 'Restores clear sight for up to 2 recipients, allowing them to see loved ones, read, and regain full independence.',
        carePoints: [
          'Use prescribed anti-rejection and steroid eye drops faithfully—never stop without ophthalmologist guidance.',
          'Never rub the eye; wear protective eyewear/sunglasses outdoors and keep unclean water out of the eye.',
          'Avoid heavy lifting or eye impact during healing and attend all scheduled eye exams.'
        ],
        redFlags: 'Remember RSVP—seek urgent eye care for: Redness, Sensitivity to light, Vision drop, or Pain.'
      },
      tele: { title: 'OPTICAL REFRACTION', val: '43.2', unit: 'DIOPT', colL: '#0369a1', colD: '#7dd3fc', coldTH: '7–14 วัน • EYE', coldEN: '7–14 days • EYE' },
      voiceClipsTH: [
        { key: 'organ_corneas_th_1', edgeFile: 'organ-corneas-th-1', lang: 'th-TH', gapAfterMs: 140, text: 'กระจกตาทั้งสองดวง... สามารถคืนแสงสว่างและการมองเห็นได้ถึงสองท่านค่ะ... หัวข้อที่หนึ่ง การทำงานและความสำคัญ... กระจกตาคือเนื้อเยื่อใสที่อยู่ด้านหน้าสุดของลูกตา เป็นเหมือนหน้าต่างบานแรกที่คอยรวมแสงให้เรามองเห็นภาพคมชัด พร้อมเป็นเกราะป้องกันฝุ่นและเชื้อโรคไม่ให้เข้าสู่ดวงตาค่ะ' },
        { key: 'organ_corneas_th_2', edgeFile: 'organ-corneas-th-2', lang: 'th-TH', gapAfterMs: 140, text: 'หัวข้อที่สอง อาการเมื่อกระจกตาเสื่อมหรือเกิดฝ้าขาว... ผู้ป่วยจะตามัวลงเรื่อยๆ มองเห็นภาพเป็นหมอกฝ้าหรือภาพซ้อนที่ไม่สามารถแก้ด้วยแว่นตาได้ แพ้แสงจ้า แสบตา ปวดตา จนไม่สามารถอ่านหนังสือ ทำงาน หรือเดินทางด้วยตนเองได้ค่ะ' },
        { key: 'organ_corneas_th_3', edgeFile: 'organ-corneas-th-3', lang: 'th-TH', gapAfterMs: 0, text: 'หัวข้อที่สาม สิ่งที่ได้รับหลังปลูกถ่ายและการดูแลตนเอง... การเปลี่ยนกระจกตาช่วยให้ผู้ป่วยกลับมามองเห็นใบหน้าคนรัก อ่านหนังสือ และพึ่งพาตนเองได้อีกครั้งค่ะ... การดูแลสำคัญคือหยอดยาตามเวลาที่จักษุแพทย์สั่งอย่างเคร่งครัด ห้ามขยี้ตาเด็ดขาด สวมแว่นกันลมและฝุ่น ระวังน้ำไม่สะอาดเข้าตา เลี่ยงการยกของหนัก และหากตาแดง แพ้แสง ตามัวลง หรือปวดตา ต้องรีบพบจักษุแพทย์ทันทีค่ะ... ขอบคุณค่ะ' }
      ],
      voiceClipsEN: [
        { key: 'organ_corneas_en_1', edgeFile: 'organ-corneas-en-1', lang: 'en-US', gapAfterMs: 140, text: "The corneas... two donated corneas can restore sight to two people. First, how they work and why they matter. The cornea is the crystal-clear dome at the very front of the eye, providing most of the eye's focusing power for sharp vision while shielding the inner eye from dust and microbes." },
        { key: 'organ_corneas_en_2', edgeFile: 'organ-corneas-en-2', lang: 'en-US', gapAfterMs: 140, text: 'Second, symptoms when the cornea is damaged. Scarring, swelling, or distortion causes progressive cloudy or foggy vision that glasses cannot fix, along with painful glare, tearing, and corneal blindness that limits reading and independent daily life.' },
        { key: 'organ_corneas_en_3', edgeFile: 'organ-corneas-en-3', lang: 'en-US', gapAfterMs: 0, text: 'Third, life after transplant and long-term care. A corneal transplant brings back clear sight so recipients can see loved ones and regain independence. Care includes using prescribed eye drops faithfully, never rubbing the eye, wearing protective sunglasses outdoors, avoiding heavy lifting during recovery, and seeking immediate eye care for redness, light sensitivity, vision loss, or eye pain. Thank you.' }
      ]
    },
    {
      id: 'tissues', icon: '✨', shortTH: 'เนื้อเยื่อ', nameTH: 'ลิ้นหัวใจ กระดูก & ผิวหนัง', nameEN: 'Heart Valves, Bone & Skin',
      lives: 'ช่วยได้อีกหลายสิบราย', livesEN: 'Dozens More Lives', cit: 'ธนาคารเนื้อเยื่อ', citEN: 'Tissue Bank',
      anatomyTagsTH: ['ลิ้นหัวใจ 3 แฉก', 'ซี่โครง 7 คู่', 'โครงกระดูกและเนื้อเยื่อ'],
      anatomyTagsEN: ['Tri-Leaflet Valves', 'Skeletal Matrix', 'Tissue Grafts'],
      animLabelTH: '⚡ จังหวะเปิด–ปิดลิ้นหัวใจ 3 แฉก + คลื่นฟื้นฟูโครงสร้างซี่โครงและกระดูก',
      animLabelEN: '⚡ Tri-Leaflet Valve Motion + Skeletal Regeneration',
      guideTH: {
        how: 'เนื้อเยื่อมนุษย์ (ลิ้นหัวใจ กระดูก เส้นเอ็น และผิวหนัง) เป็นโครงสร้างชีวภาพสำคัญที่ค้ำจุนการไหลเวียน การเคลื่อนไหว และเกราะป้องกันร่างกาย',
        howPoints: [
          'ลิ้นหัวใจ: เปิด–ปิดควบคุมทิศทางการไหลของเลือดไม่ให้ไหลย้อนกลับ ทำงานเข้ากับร่างกายได้ดีโดยเฉพาะในเด็ก',
          'กระดูกและเส้นเอ็น: ค้ำจุนน้ำหนักร่างกาย ปกป้องอวัยวะภายใน และช่วยให้แขนขาเคลื่อนไหวได้อย่างมั่นคง',
          'ผิวหนัง: เกราะป้องกันการติดเชื้อ รักษาสมดุลน้ำ เกลือแร่ และอุณหภูมิของร่างกาย'
        ],
        causes: 'เด็กโรคหัวใจพิการแต่กำเนิด, มะเร็ง/เนื้องอกกระดูก, อุบัติเหตุกระดูกแตกละเอียด และแผลไฟไหม้–น้ำร้อนลวกรุนแรง',
        symptoms: 'เมื่อเนื้อเยื่อเหล่านี้เสียหายรุนแรงจะคุกคามทั้งชีวิตและคุณภาพการเคลื่อนไหว:',
        symptomsPoints: [
          'ลิ้นหัวใจพิการ: เด็กตัวเขียว เหนื่อยง่าย เลี้ยงไม่โต และเสี่ยงหัวใจวายตั้งแต่เยาว์วัย',
          'เนื้องอก/ความเสียหายกระดูก: ปวดรุนแรง กระดูกหักง่าย และอาจจำเป็นต้องตัดแขนขาหากไม่มีกระดูกทดแทน',
          'แผลไฟไหม้รุนแรง: สูญเสียน้ำและโปรตีนปริมาณมาก เจ็บปวดทรมาน และเสี่ยงติดเชื้อในกระแสเลือดถึงชีวิต'
        ],
        gained: 'ผู้บริจาค 1 ท่านช่วยซ่อมแซมหัวใจเด็ก รักษาแขนขาให้กลับมาเดินได้ และปิดแผลไฟไหม้ช่วยชีวิตได้อีกหลายสิบราย (ส่วนใหญ่ไม่ต้องทานยากดภูมิระยะยาว)',
        carePoints: [
          'ดูแลความสะอาดแผลผ่าตัดตามแผนแพทย์ และหลีกเลี่ยงการลงน้ำหนักก่อนกระดูกเชื่อมติดสมบูรณ์',
          'ฝึกกายภาพบำบัดอย่างสม่ำเสมอเพื่อฟื้นฟูช่วงการเคลื่อนไหวและความแข็งแรงของกล้ามเนื้อ',
          'รับประทานอาหารโปรตีนสูง แคลเซียม และวิตามินช่วยสมานเนื้อเยื่อ และมาตรวจตามนัดแพทย์'
        ],
        redFlags: 'สัญญาณเตือน: แผลผ่าตัดบวมแดงร้อนหรือมีหนอง มีไข้ ปวดบริเวณข้อ/กระดูกมากขึ้น หรือเหนื่อยหอบผิดปกติ'
      },
      guideEN: {
        how: 'Human tissues—heart valves, bone, tendons, and skin—provide vital biological structure for circulation, mobility, and protective defense.',
        howPoints: [
          'Heart valves ensure one-way blood flow and offer superior compatibility, especially for children.',
          'Bone and tendons support body weight, protect organs, and enable stable limb movement.',
          'Skin serves as an indispensable barrier against infection, dehydration, and heat loss.'
        ],
        causes: 'Congenital heart valve defects, bone tumors/sarcomas, severe orthopedic trauma, and extensive deep burns.',
        symptoms: 'Severe tissue loss threatens both survival and lifelong mobility:',
        symptomsPoints: [
          'Defective valves: cyanosis, fatigue, and poor growth in young children.',
          'Bone tumors/loss: severe pain, fractures, and risk of limb amputation without bone grafts.',
          'Severe burns: critical fluid/protein loss, intense pain, and life-threatening bloodstream infection.'
        ],
        gained: "One donor's tissues repair children's hearts, save limbs from amputation, and cover critical burns for dozens of patients (often without lifelong immunosuppressants).",
        carePoints: [
          'Keep surgical or graft wounds clean and dry; follow weight-bearing limits until bone healing is confirmed.',
          'Commit to guided physiotherapy to restore joint range of motion and muscle strength.',
          'Eat protein-, calcium-, and vitamin-rich nutrition to support healing and attend specialist follow-ups.'
        ],
        redFlags: 'Seek urgent care if: wound redness/warmth/discharge, fever, worsening limb pain, or unusual breathlessness (valve recipients).'
      },
      tele: { title: 'VALVE DOPPLER • REGEN', val: '3.4', unit: 'cm²', colL: '#247870', colD: '#5eead4', coldTH: 'TISSUE BANK', coldEN: 'TISSUE BANK' },
      voiceClipsTH: [
        { key: 'organ_tissues_th_1', edgeFile: 'organ-tissues-th-1', lang: 'th-TH', gapAfterMs: 140, text: 'เนื้อเยื่อ... ได้แก่ ลิ้นหัวใจ กระดูก เส้นเอ็น และผิวหนัง สามารถช่วยผู้ป่วยได้อีกหลายสิบชีวิตค่ะ... หัวข้อที่หนึ่ง การทำงานและความสำคัญ... ลิ้นหัวใจช่วยควบคุมเลือดไม่ให้ไหลย้อนกลับ กระดูกและเส้นเอ็นช่วยค้ำจุนการเคลื่อนไหว และผิวหนังเป็นเกราะป้องกันการติดเชื้อของร่างกายค่ะ' },
        { key: 'organ_tissues_th_2', edgeFile: 'organ-tissues-th-2', lang: 'th-TH', gapAfterMs: 140, text: 'หัวข้อที่สอง อาการเมื่อเนื้อเยื่อเสียหายรุนแรง... เด็กที่ลิ้นหัวใจพิการจะตัวเขียว เหนื่อยง่าย และเสี่ยงหัวใจวาย ผู้ป่วยเนื้องอกกระดูกจะปวดมากและอาจต้องตัดแขนขาหากไม่มีกระดูกทดแทน ส่วนผู้ป่วยแผลไฟไหม้รุนแรงจะสูญเสียน้ำและเสี่ยงติดเชื้อในกระแสเลือดถึงชีวิตค่ะ' },
        { key: 'organ_tissues_th_3', edgeFile: 'organ-tissues-th-3', lang: 'th-TH', gapAfterMs: 0, text: 'หัวข้อที่สาม สิ่งที่ได้รับหลังปลูกถ่ายและการดูแลตนเอง... เนื้อเยื่อจากผู้บริจาคหนึ่งท่านช่วยซ่อมหัวใจเด็ก รักษาแขนขาให้กลับมาเดินได้ และปิดแผลไฟไหม้ช่วยชีวิตได้อีกหลายสิบราย โดยส่วนใหญ่ไม่ต้องทานยากดภูมิระยะยาวค่ะ... การดูแลสำคัญคือรักษาความสะอาดแผล ฝึกกายภาพบำบัดสม่ำเสมอ ทานอาหารโปรตีนและแคลเซียมสูง และหากแผลบวมแดง มีไข้ ปวดมากขึ้น หรือเหนื่อยผิดปกติ ควรรีบพบแพทย์ค่ะ... ขอบคุณค่ะ' }
      ],
      voiceClipsEN: [
        { key: 'organ_tissues_en_1', edgeFile: 'organ-tissues-en-1', lang: 'en-US', gapAfterMs: 140, text: 'Human tissues... including heart valves, bone, tendons, and skin, can heal dozens more lives. First, how they work and why they matter. Heart valves keep blood flowing in one direction, bone and tendons support safe movement, and skin acts as a vital barrier against infection.' },
        { key: 'organ_tissues_en_2', edgeFile: 'organ-tissues-en-2', lang: 'en-US', gapAfterMs: 140, text: 'Second, symptoms when tissues are severely damaged. Children with valve defects struggle with fatigue and heart failure, bone tumor patients face severe pain and risk of limb amputation, and extensive burn survivors face life-threatening fluid loss and infection.' },
        { key: 'organ_tissues_en_3', edgeFile: 'organ-tissues-en-3', lang: 'en-US', gapAfterMs: 0, text: "Third, life after transplant and long-term care. One donor's tissues repair children's hearts, save limbs, and cover critical burns for dozens of patients, often without lifelong immunosuppressants. Care focuses on keeping wounds clean, following physiotherapy and weight-bearing guidance, eating protein- and calcium-rich foods, and seeing a doctor promptly for wound redness, fever, rising pain, or unusual breathlessness. Thank you." }
      ]
    }
  ];

  // ==========================================================================
  // 6. BILINGUAL WELCOME & MYTH VS. FACT 24kHz VOICE SCRIPTS
  // ==========================================================================
  var WEBSITE_WELCOME_BY_LANG = {
    th: [
      { key: 'web_b1', edgeFile: 'website-b1', lang: 'th-TH', gapAfterMs: 220, text: 'สวัสดีค่ะ... ยินดีต้อนรับเข้าสู่ ออร์แกน คลาวด์ สองจุดศูนย์... โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ค่ะ... จากจุดเริ่มต้นของโรงพยาบาลแห่งแรกในประเทศไทย ที่ประสบความสำเร็จในการผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกัน รวมถึงการผ่าตัดเปลี่ยนปอดข้างเดียว ในปี ค.ศ. 1989... สู่แพลตฟอร์มความรู้และสาธารณประโยชน์มาตรฐานปี 2027 ค่ะ' },
      { key: 'web_b2', edgeFile: 'website-b2', lang: 'th-TH', gapAfterMs: 220, text: 'ในรุ่นอัปเดตล่าสุด ท่านสามารถสำรวจหอสังเกตการณ์กายวิภาคสามมิติ อะนาโตมี ทรีดี ครบทั้งแปดอวัยวะที่หมุนซูมดูได้รอบทิศทาง พร้อมจอมอนิเตอร์สัญญาณชีพ และคำอธิบายสองภาษาที่เข้าใจง่ายค่ะ... อีกทั้งยังเชื่อมต่อพี่เลี้ยงอัจฉริยะ เอไอ มาสเตอร์ อัลตรา เจ็ดจุดศูนย์ ที่ช่วยไขข้อข้องใจเรื่องการบริจาคอวัยวะและสั่งควบคุมมุมมองสามมิติได้ทันที... ควบคู่กับสถิติจริงจากศูนย์รับบริจาคอวัยวะ สภากาชาดไทย และไขสี่ข้อข้องใจยอดฮิต เพื่อสะท้อนความจริงว่า หนึ่งผู้บริจาค สามารถต่อชีวิตใหม่ได้ถึงแปดชีวิตค่ะ' },
      { key: 'web_b3', edgeFile: 'website-b3', lang: 'th-TH', gapAfterMs: 0, text: 'นอกจากนี้ เรายังรวบรวมผลการดำเนินงานด้านอวัยวะและดวงตา โปรแกรมเอ็นโออีดี แดชบอร์ด ศูนย์การเรียนย้อนหลัง คลังวิดีโอทีมสหวิชาชีพ เอ็มดีที คอนเฟอเรนซ์ 2027 รวมถึงหน้าฮอลล์ ออฟ เฟม และอะเบาท์ อัส ค่ะ... ทั้งนี้ เว็บไซต์ อะนาโตมี ทรีดี และชุดเสียงบรรยายทั้งหมด เป็นลิขสิทธิ์ของศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ จัดทำเพื่อการศึกษาและสาธารณประโยชน์ ขอสงวนสิทธิ์ห้ามคัดลอกหรือนำไปใช้เชิงพาณิชย์โดยไม่ได้รับอนุญาต... เพราะการให้ที่ยิ่งใหญ่ที่สุด คือการให้ชีวิต... ขอบคุณค่ะ' }
    ],
    en: [
      { key: 'web_b4_en', edgeFile: 'website-b4-en', lang: 'en-US', gapAfterMs: 240, text: 'Welcome to Organ Cloud 2.0, by the Center of Excellence in Organ Transplantation at Rajavithi Hospital, Department of Medical Services. Having pioneered Thailand’s first combined heart-lung and single-lung transplants in 1989, our newly updated platform invites you to explore the interactive 3D Anatomy Observatory across all eight organs with live vitals and bilingual guides—now paired with AI Master Ultra 7.0, your spatial 3D co-pilot, alongside live Thai Red Cross statistics and clear Myth versus Fact insights showing how one donor can save up to eight lives.' },
      { key: 'web_b5_en', edgeFile: 'website-b5-en', lang: 'en-US', gapAfterMs: 0, text: 'You can also access our Organ and Eye Performance records, the Proactive Donor NOED Dashboard, the Learning Archive, Multidisciplinary Team videos, MDT Conference 2027 registration, and our Hall of Fame and About Us pages. Please note that this website, our 3D Anatomy Observatory, and all bilingual audio guides are copyrighted intellectual property of the Center of Excellence in Organ Transplantation, Rajavithi Hospital, reserved strictly for medical education and public health awareness. Because the greatest gift of all is the gift of life... thank you.' }
    ]
  };

  var MYTH_BY_LANG = {
    th: [
      { key: 'myth_th', edgeFile: 'myth-th', lang: 'th-TH', gapAfterMs: 0, text: 'ข้อเท็จจริงสำคัญของการบริจาคอวัยวะทั้งสี่ข้อคือ... ข้อแรก ทีมศัลยแพทย์จะดูแลและเย็บตกแต่งร่างอย่างประณีตสมเกียรติ สามารถรดน้ำศพและประกอบพิธีทางศาสนาได้ตามปกติค่ะ... ข้อสอง ไม่มีค่าใช้จ่ายเพิ่มเติมสำหรับการผ่าตัดนำอวัยวะออกสำหรับครอบครัวผู้บริจาค... ข้อสาม การจัดสรรอวัยวะทุกชิ้นอยู่ภายใต้ศูนย์รับบริจาคอวัยวะ สภากาชาดไทย อย่างโปร่งใส ตรวจสอบได้... และข้อสี่ ภาวะสมองตายคือการเสียชีวิตอย่างถาวร ซึ่งวินิจฉัยโดยคณะแพทย์ตามเกณฑ์แพทยสภาอย่างเคร่งครัดค่ะ... ขอบคุณค่ะ' }
    ],
    en: [
      { key: 'myth_en', edgeFile: 'myth-en', lang: 'en-US', gapAfterMs: 0, text: 'Here are four key facts about organ donation... First, surgical teams honor every donor with care and dignity, restoring the body for traditional and religious ceremonies. Second, there is zero extra cost to donor families. Third, every organ is allocated transparently by the Thai Red Cross Organ Donation Center. And fourth, brain death is medically and legally permanent death, strictly confirmed by medical specialists. Thank you.' }
    ]
  };

  // ==========================================================================
  // 7. MULTIDISCIPLINARY TEAM (MDT) YOUTUBE VIDEO CATALOG (9 VIDEOS)
  // ==========================================================================
  var MDT_GROUPS = [
    {
      key: 'coord', btnHostId: 'mdtCoordBtns', playerHostId: 'mdtCoordPlayer',
      videos: [
        { title: 'Brain Death', titleEN: 'Brain Death', ytId: 'hVPPGyFDTfc', url: 'https://www.youtube.com/watch?v=hVPPGyFDTfc' },
        { title: 'การเจรจาขอรับบริจาคอวัยวะจากครอบครัวผู้เสียชีวิตสมองตาย', titleEN: 'Family Approach for Brain-Dead Organ Donation', ytId: 'W-4eLqVt6as', url: 'https://www.youtube.com/watch?v=W-4eLqVt6as' }
      ]
    },
    {
      key: 'ward', btnHostId: 'mdtWardBtns', playerHostId: 'mdtWardPlayer',
      videos: [
        { title: 'EP 1 การปฏิบัติตัวหลังผ่าตัด', titleEN: 'EP 1 Post-Operative Care After Surgery', ytId: '9W1sKQpNoAM', url: 'https://www.youtube.com/watch?v=9W1sKQpNoAM' },
        { title: 'EP 2 ภาพรวมการปลูกถ่ายไต', titleEN: 'EP 2 Overview of Kidney Transplantation', ytId: 'wGWDa7Y7Dwo', url: 'https://www.youtube.com/watch?v=wGWDa7Y7Dwo' },
        { title: 'EP 3 การปฏิบัติตัวหลังปลูกถ่าย ยา', titleEN: 'EP 3 Post-Transplant Care: Medications', ytId: 'zxDkx_Akqbg', url: 'https://www.youtube.com/watch?v=zxDkx_Akqbg' },
        { title: 'EP 4 โภชนาการอาหาร', titleEN: 'EP 4 Post-Transplant Nutrition & Diet', ytId: 'sAFiLzBC1Ho', url: 'https://www.youtube.com/watch?v=sAFiLzBC1Ho' },
        { title: 'EP 5 ขั้นตอนการเข้ารับบริการคลินิกปลูกถ่ายไต', titleEN: 'EP 5 Kidney Transplant Clinic Service Guide', ytId: 'D9VFbB8DkQQ', url: 'https://youtu.be/D9VFbB8DkQQ?si=W_Hyedz4IWmhtMRK' },
        { title: 'EP 6 ขั้นตอนการดูแลผู้ป่วยปลูกถ่ายไตในระยะต่างๆ', titleEN: 'EP 6 Phased Care for Kidney Transplant Recipients', ytId: 'CwE-xwgVbOc', url: 'https://youtu.be/CwE-xwgVbOc?si=VnwkVNcz0r5Kt5cD' }
      ]
    },
    {
      key: 'teams', btnHostId: 'mdtTeamBtns', playerHostId: 'mdtTeamPlayer',
      videos: [
        { title: 'Kidney Procurement', titleEN: 'Kidney Procurement', ytId: 'wQeQI8wCKHk', url: 'https://youtu.be/wQeQI8wCKHk?si=OZ94GMnQ-oVKUP2Y' }
      ]
    }
  ];

  function getOrganById(id) {
    if (!id) return null;
    for (var i = 0; i < EIGHT_ORGANS.length; i++) {
      if (EIGHT_ORGANS[i].id === id) return EIGHT_ORGANS[i];
    }
    return null;
  }

  function getI18n(lang) {
    return lang === 'en' ? WEB_I18N.en : WEB_I18N.th;
  }

  global.RJCLOUD_WEBSITE_DATA = {
    version: VERSION,
    AUDIO_CACHE_VER: AUDIO_CACHE_VER,
    COPYRIGHT_META: COPYRIGHT_META,
    RED_CROSS_BASELINE: RED_CROSS_BASELINE,
    PORTAL_LINKS: PORTAL_LINKS,
    WEB_I18N: WEB_I18N,
    EIGHT_ORGANS: EIGHT_ORGANS,
    WEBSITE_WELCOME_BY_LANG: WEBSITE_WELCOME_BY_LANG,
    MYTH_BY_LANG: MYTH_BY_LANG,
    MDT_GROUPS: MDT_GROUPS,
    getOrganById: getOrganById,
    getI18n: getI18n
  };
})(typeof window !== 'undefined' ? window : globalThis);
