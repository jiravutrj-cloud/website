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

  var VERSION = '2027.196';
  var AUDIO_CACHE_VER = '2027196';

  // ==========================================================================
  // 1. OFFICIAL COPYRIGHT & IP METADATA
  // ==========================================================================
  // 6. BILINGUAL WELCOME & MYTH VS. FACT 24kHz VOICE SCRIPTS (v2027.196)
  // ==========================================================================
  var WEBSITE_WELCOME_BY_LANG = {
    th: [
      { key: 'web_b1', edgeFile: 'website-b1', lang: 'th-TH', gapAfterMs: 220, text: 'สวัสดีค่ะ... ยินดีต้อนรับเข้าสู่เว็บไซต์ ออร์แกน คลาวด์ สองจุดศูนย์... โดยศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ค่ะ... สืบสานเกียรติภูมิโรงพยาบาลแห่งแรกในประเทศไทย ที่ประสบความสำเร็จในการผ่าตัดเปลี่ยนหัวใจและปอดพร้อมกัน รวมถึงการผ่าตัดเปลี่ยนปอดข้างเดียวตั้งแต่ปี ค.ศ. 1989... สู่ศูนย์กลางความรู้ด้านการรับบริจาคและปลูกถ่ายอวัยวะมาตรฐานปี 2027 ค่ะ' },
      { key: 'web_b2', edgeFile: 'website-b2', lang: 'th-TH', gapAfterMs: 220, text: 'ในรุ่นอัปเดตใหม่ล่าสุด ท่านจะได้สัมผัสหอสังเกตการณ์กายวิภาคสามมิติ ไวต้า ลูมินา เจ็ดจุดศูนย์ ดีไซน์กระจกโปร่งแสงสไตล์แอปเปิล ครบทั้งแปดอวัยวะที่หมุนซูมดูได้รอบทิศทาง... พร้อมสตอรี่สี่ขั้นตอน หนึ่งผู้ให้เท่ากับแปดชีวิต โหมดแยกแปดอวัยวะ ระนาบผ่าตัดขวางเอ็มอาร์ไอ โหมดแช่เย็นสี่องศาและคลื่นคืนชีพสามสิบเจ็ดองศา... โดยสามารถแตะป้ายชี้บนอวัยวะหรือสั่งงานด้วยเสียงผ่านพี่เลี้ยง เอไอ มาสเตอร์ อัลตรา เจ็ดจุดศูนย์ ได้ทันที ควบคู่กับสถิติจริงจากสภากาชาดไทยและไขสี่ข้อข้องใจยอดฮิตค่ะ' },
      { key: 'web_b3', edgeFile: 'website-b3', lang: 'th-TH', gapAfterMs: 0, text: 'นอกจากนี้ ท่านยังสามารถติดตามผลการดำเนินงานด้านอวัยวะและดวงตา โปรแกรมเอ็นโออีดี แดชบอร์ด ศูนย์การเรียนย้อนหลัง คลังวิดีโอทีมสหวิชาชีพ เอ็มดีที คอนเฟอเรนซ์ 2027 รวมถึงหน้าฮอลล์ ออฟ เฟม และอะเบาท์ อัส ได้ครบในหน้าเดียวค่ะ... ทั้งนี้ เว็บไซต์ หุ่นกายวิภาคสามมิติ ไวต้า ลูมินา เจ็ดจุดศูนย์ และชุดเสียงบรรยายทั้งหมด เป็นลิขสิทธิ์ของศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์ จัดทำเพื่อการศึกษาและสาธารณประโยชน์ ขอสงวนสิทธิ์ห้ามคัดลอกหรือนำไปใช้เชิงพาณิชย์โดยไม่ได้รับอนุญาต... เพราะการให้ที่ยิ่งใหญ่ที่สุด คือการให้ชีวิต... ขอบคุณค่ะ' }
    ],
    en: [
      { key: 'web_b4_en', edgeFile: 'website-b4-en', lang: 'en-US', gapAfterMs: 240, text: 'Welcome to Organ Cloud 2.0, by the Center of Excellence in Organ Transplantation at Rajavithi Hospital, Department of Medical Services. Building on our 1989 legacy as Thailand’s pioneer of combined heart-lung and single-lung transplantation, our newly upgraded website introduces Vita-Lumina 3D Anatomy 7.0—featuring all eight organs in Liquid Glass design with a four-stage Organ Journey Story, interactive MRI cross-section slicer, Explode Eight view, and Cold-Chain preservation to warm reperfusion—seamlessly directed by AI Master Ultra 7.0 alongside live Thai Red Cross statistics.' },
      { key: 'web_b5_en', edgeFile: 'website-b5-en', lang: 'en-US', gapAfterMs: 0, text: 'You can also explore our Organ and Eye Performance records, the Proactive Donor NOED Dashboard, the Learning Archive, Multidisciplinary Team videos, MDT Conference 2027 registration, and our Hall of Fame and About Us pages. Please note that this website, Vita-Lumina 3D Anatomy 7.0, and all bilingual audio guides are copyrighted intellectual property of the Center of Excellence in Organ Transplantation, Rajavithi Hospital, reserved strictly for medical education and public health awareness. Because the greatest gift of all is the gift of life... thank you.' }
    ]
  };

  var MYTH_BY_LANG = {
    th: [
      { key: 'myth_th', edgeFile: 'myth-th', lang: 'th-TH', gapAfterMs: 0, text: 'ข้อเท็จจริงสำคัญของการบริจาคอวัยวะทั้งสี่ข้อคือ... ข้อแรก ทีมศัลยแพทย์จะดูแลและเย็บตกแต่งร่างผู้บริจาคอย่างประณีตสมเกียรติที่สุด สามารถจัดพิธีรดน้ำศพและพิธีทางศาสนาได้ตามปกติทุกประการค่ะ... ข้อสอง ครอบครัวผู้บริจาคไม่มีค่าใช้จ่ายเพิ่มเติมใดๆ จากการผ่าตัดจัดเก็บอวัยวะ และยังได้รับเกียรติบัตรเชิดชูเกียรติจากสภากาชาดไทยค่ะ... ข้อสาม การจัดสรรอวัยวะทุกชิ้นอยู่ภายใต้ศูนย์รับบริจาคอวัยวะ สภากาชาดไทย ตามเกณฑ์ทางการแพทย์อย่างโปร่งใส ตรวจสอบได้ร้อยเปอร์เซ็นต์ค่ะ... และข้อสี่ ภาวะสมองตายคือการเสียชีวิตอย่างถาวรทั้งทางการแพทย์และกฎหมาย วินิจฉัยโดยคณะแพทย์ตามเกณฑ์แพทยสภาอย่างเคร่งครัดสองครั้งห่างกันอย่างน้อยหกชั่วโมงค่ะ... ขอบคุณค่ะ' }
    ],
    en: [
      { key: 'myth_en', edgeFile: 'myth-en', lang: 'en-US', gapAfterMs: 0, text: 'Here are four essential medical facts about organ donation... First, surgical teams honor every donor with utmost precision and dignity, restoring the body so traditional open-casket and religious ceremonies proceed normally. Second, there is zero extra surgical recovery cost to donor families, who also receive an official certificate of honor from the Thai Red Cross. Third, every organ is allocated transparently by the Thai Red Cross Organ Donation Center based purely on compatibility and medical urgency. And fourth, brain death is medically and legally permanent death, strictly confirmed by independent specialists across two separate examinations at least six hours apart. Thank you.' }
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
