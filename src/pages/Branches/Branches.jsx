import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { supabase } from "../../lib/supabase";
import "./branches.css";

// QR Code images จากโฟลเดอร์ qr/ (ใช้ร่วมกับ BranchesNew ผ่าน branchQrMap.js)
import qrHeadquarters from './qr/Happy MPM Headquarters.png';
import qrChiangMai from './qr/Happy MPM Chiang Mai Branch.png';
import qrChiangRai from './qr/Happy MPM, Chiang Rai Branch.png';
import qrPhitsanulok from './qr/Happy MPM Phitsanulok Branch.png';
import qrKhonKaen from './qr/Happy MPM, Khon Kaen Branch.png';
import qrRoiEt from './qr/Happy MPM, Roi Et Branch.png';
import qrUbon from './qr/Happy MPM, Ubon Ratchathani Branch.png';
import qrSakonNakhon from './qr/Happy MPM, Sakon Nakhon Branch.png';
import qrKorat from './qr/Happy MPM, Korat Branch .png';
import qrSamutSakhon from './qr/Happy MPM, Samut Sakhon Branch.png';
import qrAyutthaya from './qr/Happy MPM, Phra Nakhon Si Ayutthaya Branch.png';
import qrSriracha from './qr/Happy MPM Sriracha Branch.png';
import qrAranyaprathet from './qr/Happy MPM Aranyaprathet Branch.png';
import qrChanthaburi from './qr/Happy MPM, Chanthaburi Branch.png';
import qrChumphon from './qr/Happy MPM, Chumphon Branch.png';
import qrSuratThani from './qr/Happy MPM, Surat Thani Branch.png';
import qrNakhonSi from './qr/Happy MPM, Nakhon Si Thammarat Branch.png';
import qrHatYai from './qr/Happy MPM, Hat Yai Branch.png';
import qrTrang from './qr/Happy MPM, Trang Branch.png';
import { BRANCH_QR_MAP } from './branchQrMap';

// รายชื่อจังหวัดที่มีสาขา (ใช้เพื่อกำหนดสีบนแผนที่)
const PROVINCES_WITH_BRANCHES = new Set([
  "TH-10", // กรุงเทพมหานคร (สำนักงานใหญ่)
  "TH-14", // พระนครศรีอยุธยา
  "TH-20", // ชลบุรี (ศรีราชา)
  "TH-22", // จันทบุรี
  "TH-27", // สระแก้ว (อรัญประเทศ)
  "TH-30", // นครราชสีมา (โคราช)
  "TH-34", // อุบลราชธานี
  "TH-40", // ขอนแก่น
  "TH-45", // ร้อยเอ็ด
  "TH-47", // สกลนคร
  "TH-50", // เชียงใหม่
  "TH-57", // เชียงราย
  "TH-65", // พิษณุโลก
  "TH-74", // สมุทรสาคร
  "TH-80", // นครศรีธรรมราช
  "TH-84", // สุราษฎร์ธานี
  "TH-86", // ชุมพร
  "TH-90", // สงขลา (หาดใหญ่)
  "TH-92", // ตรัง
]);

// ข้อมูลสาขาแบบรวมตามภูมิภาค พร้อมรายละเอียดครบถ้วน
const regionPanels = [
  {
    id: "north",
    title: "ภาคเหนือ",
    centerProvinceId: "TH-50",
    branches: [
      { 
        name: "สาขาเชียงใหม่", 
        phone: "066-097-0521",
        city: "เชียงใหม่", 
        provinceId: "TH-50",
        address: "111/59 โครงการเค พาร์ค ตำบลหนองหอย อำเภอเมือง จังหวัดเชียงใหม่ 50000",
        line: "https://line.me/ti/p/mUJPdTfgkh",
        email: "cm@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrChiangMai,
        is_open: true
      },
      { 
        name: "สาขาเชียงราย", 
        phone: "066-097-0522",
        city: "เชียงราย", 
        provinceId: "TH-57",
        address: "643 ถนนพหลโยธิน ตำบลบ้านดู่ อำเภอเมืองเชียงราย จังหวัดเชียงราย 57100",
        line: "https://line.me/ti/p/et1FJSVWmv",
        email: "cr@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrChiangRai,
        is_open: true
      },
      { 
        name: "สาขาพิษณุโลก", 
        phone: "066-097-0523", 
        city: "พิษณุโลก", 
        provinceId: "TH-65",
        address: "337/29 ถนนสี่หลาดเท็กโช้ไช ตำบลในเมือง อำเภอเมือง จังหวัดพิษณุโลก 65000",
        line: "https://line.me/ti/p/RNDY7T3eJQ",
        email: "pl@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrPhitsanulok,
        is_open: true
      },
    ],
  },
  {
    id: "northeast",
    title: "ภาคตะวันออกเฉียงเหนือ",
    centerProvinceId: "TH-40",
    branches: [
      { 
        name: "สาขาขอนแก่น", 
        phone: "066-097-0539",
        city: "ขอนแก่น", 
        provinceId: "TH-40",
        address: "485/20-21 หมู่ 9 ถนนศรีจันทร์ ตำบลพระลับ อำเภอเมืองขอนแก่น จังหวัดขอนแก่น 40000",
        line: "https://lin.ee/62358jL",
        email: "kk@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrKhonKaen,
        is_open: true
      },
      { 
        name: "สาขาร้อยเอ็ด", 
        phone: "066-097-0542", 
        city: "ร้อยเอ็ด", 
        provinceId: "TH-45",
        address: "118 หมู่ 3 บ้านอ้น ตำบลดงลาน อำเภอเมืองร้อยเอ็ด จังหวัดร้อยเอ็ด 45000",
        line: "https://lin.ee/62358jL",
        email: "-",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrRoiEt,
        is_open: true
      },
      { 
        name: "สาขาอุบลราชธานี", 
        phone: "066-097-0538",
        city: "อุบลราชธานี", 
        provinceId: "TH-34",
        address: "464/55-56 หมู่ 18 ถนนชยางกูร ตำบลขามใหญ่ อำเภอเมืองอุบลราชธานี จังหวัดอุบลราชธานี 34000",
        line: "https://lin.ee/62358jL",
        email: "ub@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrUbon,
        is_open: true
      },
      { 
        name: "สาขาสกลนคร", 
        phone: "066-097-0540",
        city: "สกลนคร", 
        provinceId: "TH-47",
        address: "386/29 ซอยสกลธวาภิ 4 ถนนสกลธวาภิ ตำบลธาตุเชิงชุม อำเภอเมืองสกลนคร จังหวัดสกลนคร",
        line: "https://lin.ee/62358jL",
        email: "sn@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrSakonNakhon,
        is_open: true
      },
      { 
        name: "สาขาโคราช", 
        phone: "066-097-0541", 
        city: "นครราชสีมา", 
        provinceId: "TH-30",
        address: "1184 ถนนมิตรภาพ ตำบลในเมือง อำเภอเมือง จังหวัดนครราชสีมา 30000",
        line: "https://lin.ee/62358jL",
        email: "-",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrKorat,
        is_open: true
      },
    ],
  },
  {
    id: "central",
    title: "ภาคกลาง / ภาคตะวันออก",
    centerProvinceId: "TH-10",
    branches: [
      { 
        name: "สำนักงานใหญ่ แฮปปี้ เอ็มพีเอ็ม", 
        phone: "02-642-5425", 
        city: "กรุงเทพมหานคร", 
        provinceId: "TH-10",
        address: "35/30 อาคารโนเบิ้ล เฮ้าส์ พญาไท ถนนพญาไท แขวงพญาไท เขตราชเทวี กรุงเทพฯ 10400",
        line: "-",
        email: "info@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrHeadquarters,
        is_open: true
      },
      { 
        name: "สาขาสมุทรสาคร", 
        phone: "066-097-0529",
        city: "สมุทรสาคร", 
        provinceId: "TH-74",
        address: "108/5 หมู่ 5 ตำบลท่าไม้ อำเภอกระทุ่มแบน จังหวัดสมุทรสาคร 74110",
        line: "https://lin.ee/e7CrrxFX",
        email: "ss@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrSamutSakhon,
        is_open: true
      },
      { 
        name: "สาขาพระนครศรีอยุธยา", 
        phone: "066-097-0530", 
        city: "พระนครศรีอยุธยา", 
        provinceId: "TH-14",
        address: "อมิโก้ ทอสคาน่า 155/30-31 หมู่ 3 ตำบลคลองสวนพลู อำเภอพระนครศรีอยุธยา จังหวัดพระนครศรีอยุธยา 13000",
        line: "https://line.me/ti/p/cSeJ6-z2ee",
        email: "ay@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrAyutthaya,
        is_open: true
      },
      { 
        name: "สาขาศรีราชา", 
        phone: "066-097-0533",
        city: "ชลบุรี", 
        provinceId: "TH-20",
        address: "101/72 หมู่ 10 ถนนศรีราชา-หนองยายบู่ ตำบลหนองขาม อำเภอศรีราชา จังหวัดชลบุรี 20230",
        line: "https://line.me/ti/p/Ond3GMQ1t2",
        email: "cb@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrSriracha,
        is_open: true
      },
      { 
        name: "สาขาอรัญประเทศ", 
        phone: "066-097-0535", 
        city: "สระแก้ว", 
        provinceId: "TH-27",
        address: "307/28 หมู่ 7 ตำบลป่าไร่ อำเภออรัญประเทศ จังหวัดสระแก้ว 27120",
        line: "https://line.me/ti/p/156pTF4HzB",
        email: "SK@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrAranyaprathet,
        is_open: true
      },
      { 
        name: "สาขาจันทบุรี", 
        phone: "066-097-0534",
        city: "จันทบุรี", 
        provinceId: "TH-22",
        address: "59/55-56 ถนนพระยาตรัง ตำบลวัดใหม่ อำเภอเมือง จังหวัดจันทบุรี 22000",
        line: "https://lin.ee/e7CrrxFX",
        email: "ct@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrChanthaburi,
        is_open: true
      },
    ],
  },
  {
    id: "south",
    title: "ภาคใต้",
    centerProvinceId: "TH-80",
    branches: [
      { 
        name: "สาขาชุมพร", 
        phone: "066-097-0544",
        city: "ชุมพร", 
        provinceId: "TH-86",
        address: "96/27 หมู่ 1 ตำบลนาชะอัง อำเภอเมืองชุมพร จังหวัดชุมพร 86000",
        line: "https://line.me/ti/p/n5ARcV7afP",
        email: "cp@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrChumphon,
        is_open: true
      },
      { 
        name: "สาขาสุราษฎร์ธานี", 
        phone: "066-097-0545",
        city: "สุราษฎร์ธานี", 
        provinceId: "TH-84",
        address: "55/73 หมู่ 4 ตำบลมะขามเตี้ย อำเภอเมือง จังหวัดสุราษฎร์ธานี 84000",
        line: "https://line.me/ti/p/5zpJTyN0VS",
        email: "sr@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrSuratThani,
        is_open: true
      },
      { 
        name: "สาขานครศรีธรรมราช", 
        phone: "066-097-0546", 
        city: "นครศรีธรรมราช", 
        provinceId: "TH-80",
        address: "129/570 โครงการเมืองทอง ถนนวันดี โฆษิตกุลพร ตำบลปากนคร อำเภอเมือง จังหวัดนครศรีธรรมราช 80000",
        line: "https://line.me/ti/p/Hao4rXmX6t",
        email: "ns@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrNakhonSi,
        is_open: true
      },
      { 
        name: "สาขาหาดใหญ่", 
        phone: "066-097-0547",
        city: "สงขลา", 
        provinceId: "TH-90",
        address: "46/10 ถนนเพชรเกษม ตำบลหาดใหญ่ อำเภอหาดใหญ่ จังหวัดสงขลา 90110",
        line: "https://line.me/ti/p/ZQ-Wdzwihq",
        email: "hy@happympm.com",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrHatYai,
        is_open: true
      },
      { 
        name: "สาขาตรัง", 
        phone: "066-097-0548", 
        city: "ตรัง", 
        provinceId: "TH-92",
        address: "โครงการเจริญกิจ 206/8 ถนนตรังวงแหวน ตำบลบ้านโพธิ์ อำเภอเมืองตรัง จังหวัดตรัง",
        line: "https://lin.ee/98bYjT9",
        email: "-",
        hours: "09:00 - 18:00 น.",
        closed: "ปิดทุกวันพฤหัสบดี",
        qrCode: qrTrang,
        is_open: true
      },
    ],
  },
];

// จังหวัดไหนอยู่ภูมิภาคไหน (ไว้ใช้เลือก panel ปลายทาง)
const PROVINCE_REGION = {
  "TH-50": "north", // เชียงใหม่
  "TH-57": "north", // เชียงราย
  "TH-65": "north", // พิษณุโลก

  "TH-40": "northeast", // ขอนแก่น
  "TH-45": "northeast", // ร้อยเอ็ด
  "TH-34": "northeast", // อุบลราชธานี
  "TH-47": "northeast", // สกลนคร
  "TH-30": "northeast", // นครราชสีมา (โคราช)

  "TH-10": "central", // กรุงเทพฯ
  "TH-74": "central", // สมุทรสาคร
  "TH-14": "central", // อยุธยา
  "TH-27": "central", // สระแก้ว
  "TH-20": "central", // ชลบุรี (ศรีราชา)
  "TH-22": "central", // จันทบุรี

  "TH-86": "south", // ชุมพร
  "TH-84": "south", // สุราษฎร์ฯ
  "TH-80": "south", // นครศรีฯ
  "TH-90": "south", // สงขลา
  "TH-92": "south", // ตรัง
};

// พิกัดกลางของจังหวัดบนแผนที่ (เปอร์เซ็นต์ 0-100)
// ใช้สำหรับวาดเส้นไปยังจังหวัด
const PROVINCE_CENTERS = {
  // ภาคเหนือ
  "TH-50": { x: 28, y: 12 }, // เชียงใหม่
  "TH-57": { x: 32, y: 5 },  // เชียงราย
  "TH-65": { x: 35, y: 25 }, // พิษณุโลก
  
  // ภาคอีสาน
  "TH-40": { x: 58, y: 28 }, // ขอนแก่น
  "TH-47": { x: 60, y: 18 }, // สกลนคร
  "TH-45": { x: 62, y: 32 }, // ร้อยเอ็ด
  "TH-34": { x: 70, y: 35 }, // อุบลราชธานี
  "TH-30": { x: 55, y: 38 }, // นครราชสีมา (โคราช)
  
  // ภาคกลาง / ตะวันออก
  "TH-10": { x: 45, y: 48 }, // กรุงเทพ
  "TH-14": { x: 45, y: 42 }, // อยุธยา
  "TH-74": { x: 40, y: 52 }, // สมุทรสาคร (ทางตะวันตกของ กทม.)
  "TH-27": { x: 60, y: 42 }, // สระแก้ว (อรัญประเทศ - ทางตะวันออก ติดกัมพูชา)
  "TH-20": { x: 52, y: 50 }, // ชลบุรี (ศรีราชา)
  "TH-22": { x: 58, y: 52 }, // จันทบุรี
  
  // ภาคใต้
  "TH-86": { x: 40, y: 60 }, // ชุมพร
  "TH-84": { x: 42, y: 68 }, // สุราษฎร์ธานี
  "TH-80": { x: 44, y: 78 }, // นครศรีธรรมราช
  "TH-90": { x: 45, y: 90 }, // สงขลา (หาดใหญ่)
  "TH-92": { x: 38, y: 82 }, // ตรัง
};

const Branches = ({ language, t, setCurrentPage, setLanguage, setBusinessToolId }) => {
  // ตรวจสอบว่าเป็น mobile หรือไม่
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= 768;
  });

  // ตรวจสอบขนาดหน้าจอเมื่อ resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // State สำหรับ mobile - จังหวัดที่เลือก
  const [selectedProvinceMobile, setSelectedProvinceMobile] = useState(null);

  // ตรวจสอบสิทธิ์เข้าถึงโหมดแก้ไข (ใช้ Supabase database แทน localStorage เพื่อ sync ข้าม domain)
  const [hasEditAccess, setHasEditAccess] = useState(() => {
    // ตรวจสอบ URL parameter ?edit=true (priority 1)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('edit') === 'true') {
      console.log('✅ Edit access enabled via URL parameter');
      return true;
    }
      return false;
  });

  // โหลดค่า edit mode จาก Supabase database (ใช้ได้ข้าม domain)
  useEffect(() => {
    const loadEditModeFromDatabase = async () => {
      try {
        const { data, error } = await supabase
          .from('branch_map_positions')
          .select('edit_mode_enabled')
          .eq('id', '00000000-0000-0000-0000-000000000000')
          .single();

        if (error) {
          console.warn('Error loading edit mode from database:', error);
          return;
        }

        const dbValue = data?.edit_mode_enabled || false;
        // URL parameter มีความสำคัญกว่า database
        const urlParams = new URLSearchParams(window.location.search);
        const urlEdit = urlParams.get('edit') === 'true';
        const shouldHaveAccess = urlEdit || dbValue;

        setHasEditAccess(prev => {
          if (prev !== shouldHaveAccess) {
            console.log('🔄 Edit access loaded from database:', { 
              dbValue, 
              urlParam: urlEdit, 
              result: shouldHaveAccess 
            });
            return shouldHaveAccess;
          }
          return prev;
        });
      } catch (err) {
        console.error('Error in loadEditModeFromDatabase:', err);
      }
    };

    // โหลดครั้งแรก
    loadEditModeFromDatabase();

    // Poll ทุก 3 วินาที เพื่อ sync กับ admin (ไม่ต้องถี่มากเหมือน localStorage)
    const pollInterval = setInterval(() => {
      loadEditModeFromDatabase();
    }, 3000);

    return () => {
      clearInterval(pollInterval);
    };
  }, []);
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [customPositions, setCustomPositions] = useState({});
  const [labelPositions, setLabelPositions] = useState({}); // เก็บตำแหน่ง label (ชื่อสาขา) แยกจาก line positions
  const [draggingPoint, setDraggingPoint] = useState(null);
  const [tempDragPosition, setTempDragPosition] = useState(null); // สำหรับตำแหน่งที่กำลังลาก
  const [mapReady, setMapReady] = useState(false); // สำหรับ trigger re-calculation เมื่อ map render เสร็จ
  const [customColors, setCustomColors] = useState({});
  const [isLoadingPositions, setIsLoadingPositions] = useState(true);
  const [selectedProvince, setSelectedProvince] = useState(null); // จังหวัดที่กำลังเลือก
  const [tempColorValues, setTempColorValues] = useState({}); // เก็บค่าสีชั่วคราวก่อน apply
  const [mapTransformKey, setMapTransformKey] = useState(0); // สำหรับ force update เมื่อ pan/zoom
  const [zoomedProvince, setZoomedProvince] = useState(null); // จังหวัดที่กำลัง zoom
  const [selectedLine, setSelectedLine] = useState(null); // เส้นที่กำลังเลือก
  const [hoveredLine, setHoveredLine] = useState(null); // เส้นที่กำลัง hover
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 }); // ตำแหน่ง tooltip
  const mapRef = useRef(null);
  const chartRef = useRef(null);
  const resizeTimeoutRef = useRef(null);

  // โหลดข้อมูลตำแหน่งจาก Database
  useEffect(() => {
    const loadPositions = async () => {
      try {
        setIsLoadingPositions(true);
        const { data, error } = await supabase
          .from('branch_map_positions')
          .select('line_positions, province_colors, pin_positions, label_positions, branch_sort_order')
          .eq('id', '00000000-0000-0000-0000-000000000000')
          .single();

        if (error) {
          // ถ้ายังไม่มีข้อมูล ให้สร้าง default row
          if (error.code === 'PGRST116') {
            const { data: newData, error: insertError } = await supabase
              .from('branch_map_positions')
              .insert({
                id: '00000000-0000-0000-0000-000000000000',
                line_positions: {},
                province_colors: {},
                pin_positions: {},
                label_positions: {}
              })
              .select()
              .single();

            if (insertError) {
              console.error('Error creating default positions:', insertError);
              return;
            }

            setCustomPositions(newData.line_positions || {});
            setCustomColors(newData.province_colors || {});
            setLabelPositions(newData.label_positions || {});
          } else {
            console.error('Error loading positions:', error);
          }
          return;
        }

        if (data) {
          setCustomPositions(data.line_positions || {});
          setCustomColors(data.province_colors || {});
          setLabelPositions(data.label_positions || {});
          const loadedOrder = data.branch_sort_order || {};
          console.log('📥 Loaded branch_sort_order from database:', loadedOrder);
          
          // ตรวจสอบและเติม region ที่ขาดหายไป (ถ้ามี)
          // แต่ต้องรอให้ branchesData โหลดเสร็จก่อน (จะทำใน useEffect แยก)
          setCustomBranchOrder(loadedOrder);
        }
      } catch (err) {
        console.error('Error in loadPositions:', err);
      } finally {
        setIsLoadingPositions(false);
      }
    };

    loadPositions();
  }, []);

  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  // ลำดับสาขาที่กำหนดเอง (โหลดจาก database)
  const [customBranchOrder, setCustomBranchOrder] = useState({});
  // State key เพื่อ force re-render เมื่อลำดับเปลี่ยน
  const [panelsKey, setPanelsKey] = useState(0);

  // โหลดข้อมูลสาขาจากฐานข้อมูล
  const [branchesData, setBranchesData] = useState([]);
  const [loadingBranches, setLoadingBranches] = useState(true);

  useEffect(() => {
    const loadBranches = async () => {
      try {
        setLoadingBranches(true);
        // ดึงเฉพาะสาขาที่ active (ไม่ filter is_open เพื่อให้เห็นสถานะเปิด/ปิด)
        const { data, error } = await supabase
          .from('branches')
          .select('*')
          .eq('is_active', true)
          .order('region_id', { ascending: true })
          .order('name', { ascending: true });

        if (error) {
          console.error('Error loading branches:', error);
          // Fallback to hardcoded data if database fails
          setBranchesData([]);
        } else {
          setBranchesData(data || []);
        }
      } catch (err) {
        console.error('Error in loadBranches:', err);
        setBranchesData([]);
      } finally {
        setLoadingBranches(false);
      }
    };

    loadBranches();
  }, []);

  // Validate และเติม customBranchOrder เมื่อ branchesData โหลดเสร็จ
  useEffect(() => {
    if (loadingBranches || branchesData.length === 0) return;
    
    setCustomBranchOrder(prev => {
      const updated = { ...prev };
      let hasChanges = false;
      
      const regions = ['north', 'northeast', 'central', 'south'];
      regions.forEach(regionId => {
        const regionBranches = branchesData
          .filter(b => b.region_id === regionId)
          .map(b => b.province_id);
        
        if (regionBranches.length === 0) return;
        
        let regionOrder = updated[regionId];
        
        // ถ้ายังไม่มี order หรือ order ไม่ครบ
        if (!regionOrder || !Array.isArray(regionOrder) || regionOrder.length === 0) {
          // สร้าง default order
          regionOrder = [...regionBranches].sort((a, b) => {
            const orderA = BRANCH_SORT_ORDER[a] || 999;
            const orderB = BRANCH_SORT_ORDER[b] || 999;
            return orderA - orderB;
          });
          updated[regionId] = regionOrder;
          hasChanges = true;
          console.log(`📝 Added missing order for ${regionId}:`, regionOrder);
        } else {
          // ตรวจสอบว่า order มี provinceId ครบหรือไม่
          const missingIds = regionBranches.filter(id => !regionOrder.includes(id));
          if (missingIds.length > 0) {
            // เพิ่ม missing IDs ไปท้ายสุด
            updated[regionId] = [...regionOrder, ...missingIds];
            hasChanges = true;
            console.log(`⚠️ Added missing IDs to ${regionId}:`, missingIds);
          }
          
          // ตรวจสอบว่า order มี provinceId ที่ไม่มีใน branchesData หรือไม่
          const extraIds = regionOrder.filter(id => !regionBranches.includes(id));
          if (extraIds.length > 0) {
            // ลบ extra IDs
            updated[regionId] = regionOrder.filter(id => regionBranches.includes(id));
            hasChanges = true;
            console.log(`🗑️ Removed extra IDs from ${regionId}:`, extraIds);
          }
        }
      });
      
      if (hasChanges) {
        console.log('🔄 Updated customBranchOrder:', updated);
      }
      
      return updated;
    });
  }, [branchesData, loadingBranches]);

  // QR map จากโฟลเดอร์ qr/ (alias สำหรับ backward compatibility)
  const qrCodeMap = BRANCH_QR_MAP;

  // กำหนดลำดับการแสดงสาขาที่ชัดเจน (ใช้ province_id เพื่อเรียงลำดับ)
  const BRANCH_SORT_ORDER = {
    // ภาคเหนือ (เรียงจากเหนือลงใต้)
    'TH-57': 1,  // เชียงราย
    'TH-50': 2,  // เชียงใหม่
    'TH-65': 3,  // พิษณุโลก
    
    // ภาคอีสาน (เรียงจากเหนือลงใต้, ตะวันตกไปตะวันออก)
    'TH-47': 10, // สกลนคร
    'TH-40': 11, // ขอนแก่น
    'TH-45': 12, // ร้อยเอ็ด
    'TH-34': 13, // อุบลราชธานี
    'TH-30': 14, // โคราช
    
    // ภาคกลาง / ตะวันออก (สำนักงานใหญ่ก่อน แล้วเรียงตามที่ตั้ง)
    'TH-10': 20, // กรุงเทพ (สำนักงานใหญ่)
    'TH-74': 21, // สมุทรสาคร
    'TH-14': 22, // อยุธยา
    'TH-20': 23, // ชลบุรี (ศรีราชา)
    'TH-27': 24, // สระแก้ว (อรัญประเทศ)
    'TH-22': 25, // จันทบุรี
    
    // ภาคใต้ (เรียงจากเหนือลงใต้)
    'TH-86': 30, // ชุมพร
    'TH-84': 31, // สุราษฎร์ธานี
    'TH-80': 32, // นครศรีธรรมราช
    'TH-92': 33, // ตรัง
    'TH-90': 34, // สงขลา (หาดใหญ่)
  };

  // แปลงข้อมูลจากฐานข้อมูลเป็นรูปแบบ regionPanels
  const panels = useMemo(() => {
    // ถ้ายังไม่มีข้อมูลจากฐานข้อมูล ให้ใช้ hardcoded data
    if (loadingBranches || branchesData.length === 0) {
      return regionPanels;
    }

    // จัดกลุ่มตาม region_id
    const regionMap = {
      'north': { id: 'north', title: 'ภาคเหนือ', centerProvinceId: 'TH-50', branches: [] },
      'northeast': { id: 'northeast', title: 'ภาคตะวันออกเฉียงเหนือ', centerProvinceId: 'TH-40', branches: [] },
      'central': { id: 'central', title: 'ภาคกลาง / ภาคตะวันออก', centerProvinceId: 'TH-10', branches: [] },
      'south': { id: 'south', title: 'ภาคใต้', centerProvinceId: 'TH-80', branches: [] },
    };

    // แปลงข้อมูลจากฐานข้อมูล
    branchesData.forEach(branch => {
      const region = regionMap[branch.region_id];
      if (region) {
        // Map QR code
        let qrCode = null;
        if (branch.qr_code_url) {
          qrCode = branch.qr_code_url;
        } else {
          // Fallback to imported image จากโฟลเดอร์ qr/
          qrCode = qrCodeMap[branch.name] || null;
        }

        region.branches.push({
          name: branch.name,
          phone: branch.phone || '',
          city: branch.city,
          provinceId: branch.province_id,
          address: branch.address || '',
          line: branch.line || '-',
          email: branch.email || '-',
          hours: branch.hours || '',
          closed: branch.closed || '',
          qrCode: qrCode,
          is_open: branch.is_open || false,
        });
      }
    });

    // Sort branches ตามลำดับที่กำหนดเอง (customBranchOrder) หรือใช้ default (BRANCH_SORT_ORDER)
    Object.values(regionMap).forEach(region => {
      const regionOrder = customBranchOrder[region.id]; // เช่น customBranchOrder.north = ["TH-57", "TH-50", "TH-65"]
      
      // Debug: ตรวจสอบข้อมูลก่อน sort
      const branchIds = region.branches.map(b => b.provinceId);
      console.log(`🔍 Sorting ${region.id}:`, { 
        branchIds, 
        regionOrder, 
        hasCustomOrder: !!(regionOrder && Array.isArray(regionOrder) && regionOrder.length > 0)
      });
      
      if (regionOrder && Array.isArray(regionOrder) && regionOrder.length > 0) {
        // ตรวจสอบว่า regionOrder มี provinceId ทั้งหมดที่อยู่ใน region.branches หรือไม่
        const missingIds = branchIds.filter(id => !regionOrder.includes(id));
        if (missingIds.length > 0) {
          console.warn(`⚠️ Missing IDs in order for ${region.id}:`, missingIds);
          // เพิ่ม missing IDs ไปท้ายสุด
          regionOrder.push(...missingIds);
        }
        
        // ใช้ลำดับจาก database
        const beforeSort = [...region.branches.map(b => b.provinceId)];
        region.branches.sort((a, b) => {
          const indexA = regionOrder.indexOf(a.provinceId);
          const indexB = regionOrder.indexOf(b.provinceId);
          // ถ้าไม่อยู่ใน array ให้ไปท้ายสุด
          const orderA = indexA === -1 ? 999 : indexA;
          const orderB = indexB === -1 ? 999 : indexB;
          return orderA - orderB;
        });
        const afterSort = region.branches.map(b => b.provinceId);
        console.log(`✅ Sorted ${region.id}:`, { before: beforeSort, after: afterSort, order: regionOrder });
      } else {
        // ใช้ลำดับ default
        const beforeSort = [...region.branches.map(b => b.provinceId)];
        region.branches.sort((a, b) => {
          const orderA = BRANCH_SORT_ORDER[a.provinceId] || 999;
          const orderB = BRANCH_SORT_ORDER[b.provinceId] || 999;
          return orderA - orderB;
        });
        const afterSort = region.branches.map(b => b.provinceId);
        console.log(`📋 Using default order for ${region.id}:`, { before: beforeSort, after: afterSort });
      }
    });

    // Return panels with data
    const result = Object.values(regionMap).filter(region => region.branches.length > 0);
    
    // Debug: log เมื่อ panels เปลี่ยน
    console.log('📊 Panels recalculated, customBranchOrder:', customBranchOrder);
    result.forEach(panel => {
      console.log(`  ${panel.id}:`, panel.branches.map(b => b.provinceId));
    });
    
    return result;
  }, [branchesData, loadingBranches, customBranchOrder, panelsKey]);

  // Watch customBranchOrder และ force re-render เมื่อเปลี่ยน (ใช้ JSON.stringify เพื่อ compare)
  const prevBranchOrderRef = useRef(JSON.stringify(customBranchOrder));
  useEffect(() => {
    const currentOrderStr = JSON.stringify(customBranchOrder);
    if (prevBranchOrderRef.current !== currentOrderStr) {
      console.log('🔄 customBranchOrder changed, forcing panels re-render');
      prevBranchOrderRef.current = currentOrderStr;
      setPanelsKey(prev => prev + 1);
    }
  }, [customBranchOrder]);

  // อัพเดท PROVINCES_WITH_BRANCHES จากข้อมูลจริง
  const activeProvincesWithBranches = useMemo(() => {
    if (branchesData.length > 0) {
      return new Set(branchesData.map(b => b.province_id));
    }
    return PROVINCES_WITH_BRANCHES;
  }, [branchesData]);

  // ฟังก์ชันเลื่อนลำดับสาขาขึ้น
  const moveBranchUp = useCallback((regionId, branchIndex) => {
    if (branchIndex <= 0) return; // ถ้าอยู่บนสุดแล้วไม่ต้องทำอะไร
    
    console.log('🔼 moveBranchUp:', { regionId, branchIndex });
    
    setCustomBranchOrder(prev => {
      // สร้าง currentOrder จาก branchesData โดยตรง (ไม่ใช้ panels เพื่อหลีกเลี่ยง circular dependency)
      let currentOrder = prev[regionId];
      
      if (!currentOrder || !Array.isArray(currentOrder) || currentOrder.length === 0) {
        // ถ้ายังไม่มี custom order ให้สร้างจาก branchesData
        const regionBranches = branchesData
          .filter(b => b.region_id === regionId)
          .map(b => b.province_id);
        
        // Sort ตาม BRANCH_SORT_ORDER
        currentOrder = [...regionBranches].sort((a, b) => {
          const orderA = BRANCH_SORT_ORDER[a] || 999;
          const orderB = BRANCH_SORT_ORDER[b] || 999;
          return orderA - orderB;
        });
        console.log('📋 Created new order from branchesData:', currentOrder);
      } else {
        currentOrder = [...currentOrder];
        console.log('📋 Using existing order:', currentOrder);
      }
      
      // สลับตำแหน่ง
      const temp = currentOrder[branchIndex - 1];
      currentOrder[branchIndex - 1] = currentOrder[branchIndex];
      currentOrder[branchIndex] = temp;
      
      console.log('✅ New order after swap:', currentOrder);
      
      return {
        ...prev,
        [regionId]: currentOrder
      };
    });
    
    // Force re-render panels (เรียกภายนอก callback)
    setPanelsKey(prev => prev + 1);
  }, [branchesData]);

  // ฟังก์ชันเลื่อนลำดับสาขาลง
  const moveBranchDown = useCallback((regionId, branchIndex, totalBranches) => {
    if (branchIndex >= totalBranches - 1) return; // ถ้าอยู่ล่างสุดแล้วไม่ต้องทำอะไร
    
    console.log('🔽 moveBranchDown:', { regionId, branchIndex, totalBranches });
    
    setCustomBranchOrder(prev => {
      // สร้าง currentOrder จาก branchesData โดยตรง (ไม่ใช้ panels เพื่อหลีกเลี่ยง circular dependency)
      let currentOrder = prev[regionId];
      
      if (!currentOrder || !Array.isArray(currentOrder) || currentOrder.length === 0) {
        // ถ้ายังไม่มี custom order ให้สร้างจาก branchesData
        const regionBranches = branchesData
          .filter(b => b.region_id === regionId)
          .map(b => b.province_id);
        
        // Sort ตาม BRANCH_SORT_ORDER
        currentOrder = [...regionBranches].sort((a, b) => {
          const orderA = BRANCH_SORT_ORDER[a] || 999;
          const orderB = BRANCH_SORT_ORDER[b] || 999;
          return orderA - orderB;
        });
        console.log('📋 Created new order from branchesData:', currentOrder);
      } else {
        currentOrder = [...currentOrder];
        console.log('📋 Using existing order:', currentOrder);
      }
      
      // สลับตำแหน่ง
      const temp = currentOrder[branchIndex];
      currentOrder[branchIndex] = currentOrder[branchIndex + 1];
      currentOrder[branchIndex + 1] = temp;
      
      console.log('✅ New order after swap:', currentOrder);
      
      return {
        ...prev,
        [regionId]: currentOrder
      };
    });
    
    // Force re-render panels (เรียกภายนอก callback)
    setPanelsKey(prev => prev + 1);
  }, [branchesData]);

  // ฟังก์ชันบันทึกข้อมูลจริงไปที่ Database (เรียกจากปุ่มบันทึก)
  const handleSaveToDatabase = useCallback(async () => {
    setIsSaving(true);
    setSaveStatus(null);

    try {
      // แยก label positions ออกจาก line positions
      const linePositionsOnly = {};
      const labelPositionsOnly = {};
      
      Object.keys(customPositions).forEach(key => {
        if (key.endsWith('-label')) {
          // เป็น label position
          labelPositionsOnly[key] = customPositions[key];
        } else {
          // เป็น line position
          linePositionsOnly[key] = customPositions[key];
        }
      });
      
      // รวมกับ label positions ที่มีอยู่แล้ว (รวมทั้งที่ลากใหม่)
      const finalLabelPositions = { ...labelPositions };

      // สร้าง branch_sort_order ที่ครบทุก region (รวมทั้งที่ยังไม่เคยเลื่อน)
      const completeBranchOrder = { ...customBranchOrder };
      
      // เพิ่ม region ที่ยังไม่มีใน customBranchOrder (ใช้ default order)
      if (branchesData.length > 0) {
        const regions = ['north', 'northeast', 'central', 'south'];
        regions.forEach(regionId => {
          if (!completeBranchOrder[regionId] || !Array.isArray(completeBranchOrder[regionId]) || completeBranchOrder[regionId].length === 0) {
            // สร้าง default order สำหรับ region นี้
            const regionBranches = branchesData
              .filter(b => b.region_id === regionId)
              .map(b => b.province_id);
            
            const defaultOrder = [...regionBranches].sort((a, b) => {
              const orderA = BRANCH_SORT_ORDER[a] || 999;
              const orderB = BRANCH_SORT_ORDER[b] || 999;
              return orderA - orderB;
            });
            
            completeBranchOrder[regionId] = defaultOrder;
            console.log(`📝 Added default order for ${regionId}:`, defaultOrder);
          }
        });
      }
      
      console.log('💾 Saving complete branch_sort_order:', completeBranchOrder);

      const { error } = await supabase
        .from('branch_map_positions')
        .upsert({
          id: '00000000-0000-0000-0000-000000000000',
          line_positions: linePositionsOnly,
          province_colors: customColors,
          label_positions: finalLabelPositions,
          branch_sort_order: completeBranchOrder,
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'id'
        });

      if (error) {
        console.error('Error saving positions to database:', error);
        setSaveStatus('error');
        alert('เกิดข้อผิดพลาดในการบันทึก: ' + error.message);
        // Fallback: บันทึกไปที่ localStorage เป็น backup
        try {
          localStorage.setItem('branchLinePositions', JSON.stringify(customPositions));
          localStorage.setItem('provinceCustomColors', JSON.stringify(customColors));
        } catch (localErr) {
          console.error('Error saving to localStorage:', localErr);
        }
      } else {
        console.log('✅ Saved positions to database');
        console.log('💾 Saved branch_sort_order:', customBranchOrder);
        setSaveStatus('success');
        setTimeout(() => setSaveStatus(null), 3000);
      }
    } catch (err) {
      console.error('Error in handleSaveToDatabase:', err);
      setSaveStatus('error');
      alert('เกิดข้อผิดพลาดในการบันทึก: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  }, [customPositions, customColors, labelPositions, customBranchOrder]);

  // ใช้ useMemo เพื่อคำนวณ lines โดยตรง - จะอัพเดททันทีเมื่อ tempDragPosition หรือ customPositions เปลี่ยน
  const lines = useMemo(() => {
    if (!mapRef.current || !mapReady || loadingBranches) return [];
    
    console.log('📐 Recalculating lines, mapTransformKey:', mapTransformKey); // Debug

    const mapContainer = mapRef.current;
    const mapRect = mapContainer.getBoundingClientRect();
    const newLines = [];

    // หา SVG element ของ amCharts
    const svg = document.querySelector('#chartdiv svg');
    if (!svg) {
      return [];
    }

    // สร้าง map สำหรับเก็บ province centers ที่หาได้
    const provinceCentersMap = {};

    // ลองหา province elements ทั้งหมดจาก SVG ก่อน
    const allPaths = svg.querySelectorAll('path, polygon');
    allPaths.forEach((elem) => {
      // amCharts อาจเก็บ id ในหลายรูปแบบ
      let foundId = null;
      
      // ลองหาจาก id attribute
      const id = elem.getAttribute('id');
      if (id && id.startsWith('TH-')) {
        foundId = id;
      }
      
      // ลองหาจาก data-id
      if (!foundId) {
        const dataId = elem.getAttribute('data-id');
        if (dataId && dataId.startsWith('TH-')) {
          foundId = dataId;
        }
      }
      
      // ลองหาจาก title
      if (!foundId) {
        const title = elem.getAttribute('title');
        if (title) {
          // ลอง match กับ province IDs
          const provinceIds = Object.keys(PROVINCE_CENTERS);
          for (const pid of provinceIds) {
            if (title.includes(pid) || title.toLowerCase().includes(pid.toLowerCase())) {
              foundId = pid;
              break;
            }
          }
        }
      }

      if (foundId && PROVINCE_CENTERS[foundId]) {
        try {
          // ใช้ getBBox() เพื่อความแม่นยำ
          let bbox;
          if (elem.getBBox && typeof elem.getBBox === 'function') {
            bbox = elem.getBBox();
            // แปลง SVG coordinates เป็น pixel coordinates
            const svgRect = svg.getBoundingClientRect();
            const svgViewBox = svg.viewBox.baseVal;
            
            if (svgViewBox && svgViewBox.width && svgViewBox.height) {
              // มี viewBox - แปลงพิกัด
              const scaleX = svgRect.width / svgViewBox.width;
              const scaleY = svgRect.height / svgViewBox.height;
              
              provinceCentersMap[foundId] = {
                x: (bbox.x + bbox.width / 2) * scaleX,
                y: (bbox.y + bbox.height / 2) * scaleY,
              };
            } else {
              // ไม่มี viewBox - ใช้พิกัดโดยตรง
              provinceCentersMap[foundId] = {
                x: bbox.x + bbox.width / 2,
                y: bbox.y + bbox.height / 2,
              };
            }
          } else {
            // Fallback: ใช้ getBoundingClientRect
            const rect = elem.getBoundingClientRect();
            provinceCentersMap[foundId] = {
              x: rect.left + rect.width / 2 - mapRect.left,
              y: rect.top + rect.height / 2 - mapRect.top,
            };
          }
        } catch (e) {
          // ถ้าเกิด error ใช้ fallback
        }
      }
    });

    // วนลูปทุกสาขาในทุก panel (ใช้ panels ที่มาจากฐานข้อมูล)
    // แสดงเฉพาะสาขาที่เปิด (is_open = true) บนแผนที่
    panels.forEach((panel) => {
      panel.branches.forEach((branch) => {
        // ข้ามสาขาที่ปิด (ไม่แสดงเส้นบนแผนที่)
        if (branch.is_open === false) return;
        
        const provinceId = branch.provinceId;
        if (!provinceId) return;

        // หา branch item element ใน DOM
        const branchItemSelector = `[data-branch-id="${panel.id}-${branch.name}"]`;
        const branchItem = document.querySelector(branchItemSelector);
        if (!branchItem) return;

        const branchRect = branchItem.getBoundingClientRect();
        
        // คำนวณ center point ของ branch item ก่อน (เพื่อใช้หาทิศทาง)
        const branchCenterX = branchRect.left + branchRect.width / 2 - mapRect.left;
        const branchCenterY = branchRect.top + branchRect.height / 2 - mapRect.top;

        // หา province center - ใช้จาก temp drag position, custom positions, map ที่สร้างไว้, หรือ fallback
        const lineId = `${panel.id}-${branch.name}`;
        let provinceCenter = null;
        
        // ตรวจสอบว่ากำลังลากจุดนี้อยู่หรือไม่ (ใช้ตำแหน่งชั่วคราว)
        if (tempDragPosition && tempDragPosition.id === lineId) {
          provinceCenter = {
            x: (tempDragPosition.x / 100) * mapRect.width,
            y: (tempDragPosition.y / 100) * mapRect.height,
          };
        }
        // ตรวจสอบว่ามี custom position หรือไม่
        else if (customPositions[lineId]) {
          // ใช้ custom position - แปลงจากเปอร์เซ็นต์เป็นพิกเซล
          const custom = customPositions[lineId];
          provinceCenter = {
            x: (custom.x / 100) * mapRect.width,
            y: (custom.y / 100) * mapRect.height,
          };
        } else {
          // ใช้จาก map ที่สร้างไว้ หรือ fallback
          provinceCenter = provinceCentersMap[provinceId];
          
          if (!provinceCenter) {
            // ใช้ fallback coordinates
            const fallback = PROVINCE_CENTERS[provinceId];
            if (!fallback) return;
            
            provinceCenter = {
              x: (fallback.x / 100) * mapRect.width,
              y: (fallback.y / 100) * mapRect.height,
            };
          }
        }

        // คำนวณทิศทางจาก branch ไป province
        const dx = provinceCenter.x - branchCenterX;
        const dy = provinceCenter.y - branchCenterY;
        
        // คำนวณจุดเริ่มต้นที่ขอบของกล่อง (แทนที่จะเป็นตรงกลาง)
        const boxHalfWidth = branchRect.width / 2;
        const boxHalfHeight = branchRect.height / 2;
        
        let branchEdgeX = branchCenterX;
        let branchEdgeY = branchCenterY;
        
        // หาว่าควรเชื่อมจากขอบไหน (ซ้าย/ขวา/บน/ล่าง)
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);
        
        if (absDx > absDy) {
          // เชื่อมจากขอบซ้ายหรือขวา
          if (dx > 0) {
            // Province อยู่ทางขวา -> เชื่อมจากขอบขวา
            branchEdgeX = branchCenterX + boxHalfWidth;
          } else {
            // Province อยู่ทางซ้าย -> เชื่อมจากขอบซ้าย
            branchEdgeX = branchCenterX - boxHalfWidth;
          }
        } else {
          // เชื่อมจากขอบบนหรือล่าง
          if (dy > 0) {
            // Province อยู่ด้านล่าง -> เชื่อมจากขอบล่าง
            branchEdgeY = branchCenterY + boxHalfHeight;
          } else {
            // Province อยู่ด้านบน -> เชื่อมจากขอบบน
            branchEdgeY = branchCenterY - boxHalfHeight;
          }
        }

        const distance = Math.sqrt(dx * dx + dy * dy);
        const curveOffset = Math.min(distance * 0.3, 50);
        
        // รวบรวม middle points ทั้งหมดสำหรับเส้นนี้
        const midPoints = [];
        
        // หาจำนวน middle points ที่มี
        let midIndex = 0;
        while (true) {
          const midPointId = `${lineId}-mid-${midIndex}`;
          let foundPoint = null;
          
          // ตรวจสอบ temp drag position
          if (tempDragPosition && tempDragPosition.id === midPointId) {
            foundPoint = {
              x: (tempDragPosition.x / 100) * mapRect.width,
              y: (tempDragPosition.y / 100) * mapRect.height,
              id: midPointId
            };
          } else if (customPositions[midPointId]) {
            foundPoint = {
              x: (customPositions[midPointId].x / 100) * mapRect.width,
              y: (customPositions[midPointId].y / 100) * mapRect.height,
              id: midPointId
            };
          }
          
          if (foundPoint) {
            midPoints.push(foundPoint);
            midIndex++;
          } else {
            break;
          }
        }
        
        // ถ้าไม่มี custom mid points ให้ใช้จุดกลาง default
        if (midPoints.length === 0) {
          const defaultMidX = (branchEdgeX + provinceCenter.x) / 2;
          const defaultMidY = branchEdgeY < provinceCenter.y
            ? branchEdgeY - curveOffset
            : branchEdgeY + curveOffset;
          midPoints.push({
            x: defaultMidX,
            y: defaultMidY,
            id: `${lineId}-mid-0`,
            isDefault: true
          });
        }

        newLines.push({
          id: `${panel.id}-${branch.name}`,
          branchName: branch.name, // ชื่อสาขาสำหรับ tooltip
          regionName: panel.title, // ชื่อภาค
          provinceId: provinceId, // รหัสจังหวัด (ใช้สำหรับ zoom)
          startX: branchEdgeX,
          startY: branchEdgeY,
          endX: provinceCenter.x,
          endY: provinceCenter.y,
          midPoints: midPoints,
          hasMidPoint: midPoints.length > 0 && !midPoints[0].isDefault,
        });
      });
    });

    return newLines;
  }, [tempDragPosition, customPositions, mapReady, mapTransformKey, panels]);

  // ฟังก์ชันสำหรับตั้งค่าสีจังหวัด
  const applyProvinceColors = useCallback(() => {
    const svg = document.querySelector('#chartdiv svg');
    if (!svg) {
      console.log('❌ SVG not found in applyProvinceColors');
      return;
    }

    console.log('🎨 Applying province colors, customColors:', customColors); // Debug

    // ใช้ DOM manipulation โดยตรง - amCharts 3 ไม่มี setColor method
    const allPaths = svg.querySelectorAll('path, polygon, g');
    let appliedCount = 0;
    
    allPaths.forEach((elem) => {
      // หา id ของจังหวัด - ลองหลายวิธี
      let foundId = null;
      
      // วิธีที่ 1: หาจาก id attribute
      const id = elem.getAttribute('id');
      if (id && id.startsWith('TH-')) {
        foundId = id;
      }
      
      // วิธีที่ 2: หาจาก data-id
      if (!foundId) {
        const dataId = elem.getAttribute('data-id');
        if (dataId && dataId.startsWith('TH-')) {
          foundId = dataId;
        }
      }
      
      // วิธีที่ 3: หาจาก class (amCharts อาจใช้ class)
      if (!foundId) {
        const className = elem.getAttribute('class');
        if (className) {
          const match = className.match(/TH-\d+/);
          if (match) {
            foundId = match[0];
          }
        }
      }
      
      // วิธีที่ 4: หาจาก parent element
      if (!foundId && elem.parentElement) {
        const parentId = elem.parentElement.getAttribute('id') || elem.parentElement.getAttribute('data-id');
        if (parentId && parentId.startsWith('TH-')) {
          foundId = parentId;
        }
      }
      
      // วิธีที่ 5: หาจาก title (amCharts อาจเก็บ id ใน title)
      if (!foundId) {
        const title = elem.getAttribute('title');
        if (title) {
          const match = title.match(/TH-\d+/);
          if (match) {
            foundId = match[0];
          }
        }
      }

      if (foundId) {
        // ตรวจสอบว่ามีสีที่เลือกไว้หรือไม่
        const customColor = customColors[foundId];
        const hasBranch = activeProvincesWithBranches.has(foundId);
        
        let fillColor, strokeColor, strokeWidth;
        
        if (customColor) {
          // ใช้สีที่เลือกไว้
          fillColor = customColor.fill || '#1d4ed8';
          strokeColor = customColor.stroke || '#ffffff';
          strokeWidth = customColor.strokeWidth || '2px';
          console.log(`🎨 ${foundId}: Using custom color - fill: ${fillColor}, stroke: ${strokeColor}`); // Debug
        } else if (hasBranch) {
          // จังหวัดที่มีสาขา → สีน้ำเงินเข้ม + ขอบสีขาว
          fillColor = '#1d4ed8';
          strokeColor = '#ffffff';
          strokeWidth = '2px';
          console.log(`🎨 ${foundId}: Using default branch color - fill: ${fillColor}, stroke: ${strokeColor}`); // Debug
        } else {
          // จังหวัดที่ไม่มีสาขา → สีขาว + ขอบสีน้ำเงิน
          fillColor = '#ffffff';
          strokeColor = '#1d4ed8';
          strokeWidth = '1px';
        }
        
        // ตั้งค่าทั้ง attribute และ style เพื่อให้แน่ใจว่าสีถูก apply
        elem.setAttribute('fill', fillColor);
        elem.setAttribute('stroke', strokeColor);
        elem.setAttribute('stroke-width', strokeWidth.replace('px', ''));
        
        // ใช้ !important เพื่อ override style อื่นๆ
        elem.style.setProperty('fill', fillColor, 'important');
        elem.style.setProperty('stroke', strokeColor, 'important');
        elem.style.setProperty('stroke-width', strokeWidth, 'important');
        elem.style.removeProperty('opacity');
        
        appliedCount++;
        
        // เพิ่ม data attribute และ style สำหรับคลิกที่จังหวัดในโหมดแก้ไข
        if (isEditMode) {
          elem.style.cursor = 'pointer';
          elem.style.pointerEvents = 'auto';
          elem.setAttribute('data-province-id', foundId);
          elem.setAttribute('data-editable', 'true');
          // เพิ่ม class เพื่อให้หาได้ง่าย
          if (elem.classList) {
            elem.classList.add('province-editable');
          }
        } else {
          elem.style.cursor = 'default';
          elem.style.pointerEvents = 'auto';
          elem.removeAttribute('data-editable');
          if (elem.classList) {
            elem.classList.remove('province-editable');
          }
        }
      }
    });
    
    console.log(`✅ Applied colors to ${appliedCount} provinces`); // Debug
  }, [customColors, isEditMode, activeProvincesWithBranches]);

  // ฟังก์ชันซ่อน/แสดงชื่อจังหวัด พร้อม animation
  const toggleProvinceLabels = useCallback((show, animate = false) => {
    const labels = document.querySelectorAll('.province-label-mobile');
    labels.forEach(label => {
      if (animate) {
        label.style.transition = 'opacity 0.3s ease';
        label.style.opacity = show ? '1' : '0';
        if (!show) {
          setTimeout(() => {
            label.style.display = 'none';
          }, 300);
        } else {
          label.style.display = 'block';
        }
      } else {
        label.style.display = show ? 'block' : 'none';
        label.style.opacity = show ? '1' : '0';
      }
    });
  }, []);

  // ฟังก์ชันเพิ่มชื่อจังหวัดบนแผนที่สำหรับ mobile
  const addProvinceLabels = useCallback((map) => {
    if (!map || window.innerWidth > 768) {
      // ลบ labels ถ้าไม่ใช่ mobile
      const existingLabels = document.querySelectorAll('.province-label-mobile');
      existingLabels.forEach(label => label.remove());
      return;
    }
    
    // ลบ labels เก่าถ้ามี
    const existingLabels = document.querySelectorAll('.province-label-mobile');
    existingLabels.forEach(label => label.remove());
    
    // หา SVG container
    const svg = document.querySelector('#chartdiv svg');
    if (!svg) return;
    
    // Mapping ชื่อจังหวัดแบบสั้น (สำหรับ mobile)
    const provinceNames = {
      "TH-10": "กรุงเทพ",
      "TH-14": "อยุธยา",
      "TH-20": "ชลบุรี",
      "TH-22": "จันทบุรี",
      "TH-27": "สระแก้ว",
      "TH-30": "โคราช",
      "TH-34": "อุบล",
      "TH-40": "ขอนแก่น",
      "TH-45": "ร้อยเอ็ด",
      "TH-47": "สกลนคร",
      "TH-50": "เชียงใหม่",
      "TH-57": "เชียงราย",
      "TH-65": "พิษณุโลก",
      "TH-74": "สมุทรสาคร",
      "TH-80": "นครศรีฯ",
      "TH-84": "สุราษฎร์",
      "TH-86": "ชุมพร",
      "TH-90": "สงขลา",
      "TH-92": "ตรัง",
    };
    
    // หา map objects จาก amCharts เพื่อดึงชื่อจังหวัดจริง
    const mapObjects = map.dataProvider?.areas || [];
    const provinceMap = {};
    mapObjects.forEach(area => {
      if (area.title) {
        provinceMap[area.id] = area.title;
      }
    });
    
    // ใช้วิธีเดียวกับ applyProvinceColors - วนหา element ทั้งหมด
    const allPaths = svg.querySelectorAll('path, polygon, g');
    
    // สร้าง map เพื่อเก็บ element ตาม province ID (เก็บแค่ path/polygon ไม่เก็บ g)
    const provinceElements = new Map();
    
    // วนหา element ที่ตรงกับ province ID (ใช้วิธีเดียวกับ applyProvinceColors)
    allPaths.forEach((elem) => {
      // หา id ของจังหวัด - ลองหลายวิธี (เหมือน applyProvinceColors)
      let foundId = null;
      
      // วิธีที่ 1: หาจาก id attribute
      const id = elem.getAttribute('id');
      if (id && id.startsWith('TH-')) {
        foundId = id;
      }
      
      // วิธีที่ 2: หาจาก data-id
      if (!foundId) {
        const dataId = elem.getAttribute('data-id');
        if (dataId && dataId.startsWith('TH-')) {
          foundId = dataId;
        }
      }
      
      // วิธีที่ 3: หาจาก class (amCharts อาจใช้ class)
      if (!foundId) {
        const className = elem.getAttribute('class');
        if (className) {
          const match = className.match(/TH-\d+/);
          if (match) {
            foundId = match[0];
          }
        }
      }
      
      // วิธีที่ 4: หาจาก parent element
      if (!foundId && elem.parentElement) {
        const parentId = elem.parentElement.getAttribute('id') || elem.parentElement.getAttribute('data-id');
        if (parentId && parentId.startsWith('TH-')) {
          foundId = parentId;
        }
      }
      
      // วิธีที่ 5: หาจาก title (amCharts อาจเก็บ id ใน title)
      if (!foundId) {
        const title = elem.getAttribute('title');
        if (title) {
          const match = title.match(/TH-\d+/);
          if (match) {
            foundId = match[0];
          }
        }
      }
      
      // เก็บเฉพาะ path หรือ polygon (ไม่เก็บ g เพราะมันเป็น container)
      if (foundId && (elem.tagName === 'path' || elem.tagName === 'polygon')) {
        // ถ้ายังไม่มี หรือ element นี้เป็น path/polygon (ดีกว่า g)
        if (!provinceElements.has(foundId) || elem.tagName !== 'g') {
          provinceElements.set(foundId, elem);
        }
      }
    });
    
    // ฟังก์ชันอัพเดทตำแหน่ง label (เรียกใช้ทุกครั้งที่ resize/zoom)
    const updateLabelPosition = (textElement, provinceElement) => {
      try {
        const svgEl = provinceElement.ownerSVGElement || svg;
        if (!svgEl) return;
        
        // ใช้ getBoundingClientRect() เพื่อหาตำแหน่ง center จาก screen coordinates
        const rect = provinceElement.getBoundingClientRect();
        const svgRect = svgEl.getBoundingClientRect();
        
        // คำนวณ center จาก screen coordinates
        const screenCenterX = rect.left + rect.width / 2;
        const screenCenterY = rect.top + rect.height / 2;
        
        // แปลงจาก screen coordinates เป็น SVG coordinates
        const svgPoint = svgEl.createSVGPoint();
        svgPoint.x = screenCenterX;
        svgPoint.y = screenCenterY;
        
        // ใช้ getScreenCTM() เพื่อแปลง coordinates
        const ctm = svgEl.getScreenCTM();
        let centerX, centerY;
        if (ctm) {
          const inverseCTM = ctm.inverse();
          const svgCoords = svgPoint.matrixTransform(inverseCTM);
          centerX = svgCoords.x;
          centerY = svgCoords.y;
        } else {
          // Fallback: ใช้ getBBox() ถ้า getScreenCTM() ไม่ได้
          const bbox = provinceElement.getBBox();
          centerX = bbox.x + bbox.width / 2;
          centerY = bbox.y + bbox.height / 2;
        }
        
        // อัพเดทตำแหน่ง
        textElement.setAttribute("x", centerX);
        textElement.setAttribute("y", centerY);
      } catch (e) {
        // ถ้าไม่ได้ ให้ลบ label
        try {
          textElement.remove();
        } catch (removeErr) {
          // ignore
        }
      }
    };
    
    // ฟังก์ชันหา province elements ใหม่ (ใช้เมื่อ resize)
    const refreshProvinceElements = () => {
      provinceElements.clear();
      const allPaths = svg.querySelectorAll('path, polygon, g');
      
      allPaths.forEach((elem) => {
        let foundId = null;
        const id = elem.getAttribute('id');
        if (id && id.startsWith('TH-')) {
          foundId = id;
        }
        if (!foundId) {
          const dataId = elem.getAttribute('data-id');
          if (dataId && dataId.startsWith('TH-')) {
            foundId = dataId;
          }
        }
        if (!foundId) {
          const className = elem.getAttribute('class');
          if (className) {
            const match = className.match(/TH-\d+/);
            if (match) {
              foundId = match[0];
            }
          }
        }
        if (!foundId && elem.parentElement) {
          const parentId = elem.parentElement.getAttribute('id') || elem.parentElement.getAttribute('data-id');
          if (parentId && parentId.startsWith('TH-')) {
            foundId = parentId;
          }
        }
        if (!foundId) {
          const title = elem.getAttribute('title');
          if (title) {
            const match = title.match(/TH-\d+/);
            if (match) {
              foundId = match[0];
            }
          }
        }
        
        if (foundId && (elem.tagName === 'path' || elem.tagName === 'polygon')) {
          if (!provinceElements.has(foundId) || elem.tagName !== 'g') {
            provinceElements.set(foundId, elem);
          }
        }
      });
    };
    
    // เพิ่มชื่อจังหวัดสำหรับจังหวัดที่มีสาขา
    activeProvincesWithBranches.forEach(provinceId => {
      const provinceElement = provinceElements.get(provinceId);
      
      if (!provinceElement) {
        // ไม่แสดง warning เพราะอาจเป็นเพราะ map ยัง render ไม่เสร็จ
        return;
      }
      
      // ใช้ชื่อสั้นสำหรับ mobile หรือชื่อเต็มจาก amCharts
      let provinceName = provinceNames[provinceId] || provinceMap[provinceId] || provinceId;
      
      // ถ้าชื่อยาวเกินไป ให้ใช้ชื่อสั้น
      if (provinceName && provinceName.length > 8 && provinceNames[provinceId]) {
        provinceName = provinceNames[provinceId];
      }
      
      let x, y;
      
      try {
        // ใช้ getBoundingClientRect() เพื่อหาตำแหน่ง center ที่แม่นยำ (คำนวณจาก screen coordinates)
        const rect = provinceElement.getBoundingClientRect();
        const svgRect = svg.getBoundingClientRect();
        
        // คำนวณ center จาก screen coordinates แล้วแปลงเป็น SVG coordinates
        const screenCenterX = rect.left + rect.width / 2;
        const screenCenterY = rect.top + rect.height / 2;
        
        // แปลงจาก screen coordinates เป็น SVG coordinates
        const svgPoint = svg.createSVGPoint();
        svgPoint.x = screenCenterX;
        svgPoint.y = screenCenterY;
        
        // ใช้ getScreenCTM() เพื่อแปลง coordinates
        const ctm = svg.getScreenCTM();
        if (ctm) {
          const inverseCTM = ctm.inverse();
          const svgCoords = svgPoint.matrixTransform(inverseCTM);
          x = svgCoords.x;
          y = svgCoords.y;
        } else {
          // Fallback: ใช้ getBBox() ถ้า getScreenCTM() ไม่ได้
          const bbox = provinceElement.getBBox();
          x = bbox.x + bbox.width / 2;
          y = bbox.y + bbox.height / 2;
        }
      } catch (e) {
        // ข้ามถ้า getBBox() ไม่ได้
        return;
      }
      
      // สร้าง text element
      const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
      text.setAttribute("x", x);
      text.setAttribute("y", y);
      text.setAttribute("class", "province-label-mobile");
      text.setAttribute("data-province-id", provinceId); // เก็บ province ID เพื่ออัพเดทตำแหน่ง
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("dominant-baseline", "middle");
      text.setAttribute("font-size", "12");
      text.setAttribute("font-weight", "600");
      text.setAttribute("fill", "#ffffff"); // สีขาว
      text.setAttribute("stroke", "#1e40af"); // ขอบสีน้ำเงิน
      text.setAttribute("stroke-width", "0.5"); // ขอบบาง
      text.setAttribute("pointer-events", "none");
      text.style.fontFamily = "'Kanit', sans-serif";
      text.textContent = provinceName;
      
      svg.appendChild(text);
    });
    
    // ฟังก์ชันอัพเดทตำแหน่ง labels ทั้งหมด
    const updateAllLabels = () => {
      if (window.innerWidth > 768) return; // ไม่ต้องอัพเดทถ้าไม่ใช่ mobile
      
      const labels = svg.querySelectorAll('.province-label-mobile');
      labels.forEach(label => {
        const provinceId = label.getAttribute('data-province-id');
        if (provinceId) {
          const provinceElement = provinceElements.get(provinceId);
          if (provinceElement) {
            updateLabelPosition(label, provinceElement);
          }
        }
      });
    };
    
    // เพิ่ม event listener สำหรับ resize (debounce)
    let resizeTimeout;
    const handleResize = () => {
      if (window.innerWidth > 768) {
        // ลบ labels ถ้าไม่ใช่ mobile
        const existingLabels = document.querySelectorAll('.province-label-mobile');
        existingLabels.forEach(label => label.remove());
        return;
      }
      
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        // อัพเดท province elements ใหม่ (เพราะอาจมีการเปลี่ยนแปลง)
        refreshProvinceElements();
        updateAllLabels();
      }, 100);
    };
    
    window.addEventListener('resize', handleResize);
    
    // เพิ่ม event listener สำหรับ amCharts zoom (ถ้ามี)
    if (map && map.addListener) {
      map.addListener('zoomed', () => {
        setTimeout(() => {
          updateAllLabels();
        }, 100);
      });
    }
    
    // เก็บ cleanup function ใน map object
    if (!map._labelCleanup) {
      map._labelCleanup = () => {
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [activeProvincesWithBranches]);

  // ฟังก์ชันปิด Mobile Modal - จัดการทุกอย่างในที่เดียว (ต้องอยู่หลัง addProvinceLabels)
  const closeMobileModal = useCallback(() => {
    // 1. ซ่อนชื่อจังหวัดก่อน (fade out)
    toggleProvinceLabels(false, true);
    
    // 2. ปิด modal
    setSelectedProvinceMobile(null);
    
    // 3. Zoom แผนที่กลับไปตำแหน่งเดิม
    try {
      const map = chartRef.current;
      if (map) {
        if (typeof map.goHome === 'function') {
          map.goHome();
        } else if (typeof map.zoomHome === 'function') {
          map.zoomHome();
        }
        
        // 4. รอให้แผนที่ zoom animation เสร็จ แล้วคำนวณตำแหน่งชื่อจังหวัดใหม่
        setTimeout(() => {
          // ลบ labels เก่า
          const oldLabels = document.querySelectorAll('.province-label-mobile');
          oldLabels.forEach(label => label.remove());
          
          // รอให้ DOM update
          requestAnimationFrame(() => {
            // สร้าง labels ใหม่
            addProvinceLabels(map);
            
            // Fade in ชื่อจังหวัด
            setTimeout(() => {
              const newLabels = document.querySelectorAll('.province-label-mobile');
              newLabels.forEach(label => {
                label.style.opacity = '0';
                label.style.transition = 'opacity 0.4s ease';
                requestAnimationFrame(() => {
                  label.style.opacity = '1';
                });
              });
            }, 50);
          });
        }, 600); // รอให้ zoom animation เสร็จ
      }
    } catch (e) {
      console.warn('Close modal error:', e);
      // Fallback: แสดงชื่อจังหวัดเลย
      toggleProvinceLabels(true);
    }
  }, [toggleProvinceLabels, addProvinceLabels]);

  // ฟังก์ชันสำหรับรอให้ amCharts render เสร็จ
  const waitForMapRender = useCallback(() => {
    // ไม่ต้องทำอะไร เพราะ lines จะคำนวณใหม่อัตโนมัติเมื่อ component re-render
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.AmCharts || !window.AmCharts.makeChart) {
      return;
    }

    // สร้าง areas array พร้อมข้อมูลสาขา
    const areas = [
      { id: "TH-10", value: 43.2 },
      { id: "TH-11", value: 15.2 },
      { id: "TH-12", value: 23.3 },
      { id: "TH-13", value: 6.1 },
      { id: "TH-14", value: 0.6 },
      { id: "TH-15", value: 0.1 },
      { id: "TH-16", value: 12.3 },
      { id: "TH-17", value: 16.9 },
      { id: "TH-18", value: 15 },
      { id: "TH-19", value: 12.1 },
      { id: "TH-20", value: 11.4 },
      { id: "TH-21", value: 19 },
      { id: "TH-22", value: 19.1 },
      { id: "TH-23", value: 8.6 },
      { id: "TH-24", value: 9.9 },
      { id: "TH-25", value: 1.4 },
      { id: "TH-26", value: 6.8 },
      { id: "TH-27", value: 2.5 },
      { id: "TH-28", value: 5 },
      { id: "TH-29", value: 14.7 },
      { id: "TH-30", value: 2.1 },
      { id: "TH-31", value: 18 },
      { id: "TH-32", value: 2.7 },
      { id: "TH-33", value: 2.2 },
      { id: "TH-34", value: 10.4 },
      { id: "TH-35", value: 19.4 },
      { id: "TH-36", value: 13.1 },
      { id: "TH-37", value: 11.7 },
      { id: "TH-38", value: 8.3 },
      { id: "TH-39", value: 2.8 },
      { id: "TH-40", value: 17.6 },
      { id: "TH-41", value: 18.9 },
      { id: "TH-42", value: 5.1 },
      { id: "TH-43", value: 2.2 },
      { id: "TH-44", value: 18 },
      { id: "TH-45", value: 17.9 },
      { id: "TH-46", value: 2.8 },
      { id: "TH-47", value: 7.3 },
      { id: "TH-48", value: 17.2 },
      { id: "TH-49", value: 10.5 },
      { id: "TH-50", value: 21.1 },
      { id: "TH-51", value: 3.5 },
      { id: "TH-52", value: 1.4 },
      { id: "TH-53", value: 11.7 },
      { id: "TH-54", value: 7.4 },
      { id: "TH-55", value: 6.5 },
      { id: "TH-56", value: 5.9 },
      { id: "TH-57", value: 0.9 },
      { id: "TH-58", value: 8 },
      { id: "TH-59", value: 8.2 },
      { id: "TH-60", value: 6 },
      { id: "TH-61", value: 16.9 },
      { id: "TH-62", value: 1.6 },
      { id: "TH-63", value: 0.2 },
      { id: "TH-64", value: 10.1 },
      { id: "TH-65", value: 7.5 },
      { id: "TH-66", value: 2.5 },
      { id: "TH-67", value: 12.1 },
      { id: "TH-68", value: 14.8 },
      { id: "TH-69", value: 12.2 },
      { id: "TH-70", value: 5.5 },
      { id: "TH-71", value: 18.8 },
      { id: "TH-72", value: 4.7 },
      { id: "TH-73", value: 2.2 },
      { id: "TH-74", value: 12.1 },
      { id: "TH-75", value: 9.8 },
      { id: "TH-76", value: 10.9 },
      { id: "TH-77", value: 15.8 },
      { id: "TH-78", value: 11 },
      { id: "TH-79", value: 12.6 },
      { id: "TH-80", value: 5.2 },
      { id: "TH-81", value: 10.5 },
      { id: "TH-82", value: 12.1 },
      { id: "TH-83", value: 11.4 },
      { id: "TH-84", value: 19.6 },
      { id: "TH-85", value: 3.7 },
      { id: "TH-86", value: 7.2 },
      { id: "TH-87", value: 1.9 },
      { id: "TH-88", value: 8.4 },
      { id: "TH-89", value: 11.4 },
      { id: "TH-90", value: 0.3 },
      { id: "TH-91", value: 15 },
      { id: "TH-92", value: 18.4 },
      { id: "TH-93", value: 6.4 },
      { id: "TH-94", value: 19.7 },
      { id: "TH-95", value: 13.5 },
      { id: "TH-96", value: 19.4 },
      { id: "TH-LKSG", value: 5.4 },
    ].map((area) => {
      // จังหวัดที่มีสาขา → สีน้ำเงินเข้ม
      // จังหวัดที่ไม่มีสาขา → สีขาว + ขอบสีน้ำเงินเข้ม
      if (activeProvincesWithBranches.has(area.id)) {
        return {
          ...area,
          color: "#1d4ed8", // สีน้ำเงินเข้ม
          outlineColor: "#ffffff", // ขอบสีขาว
          // ใช้ value สูงเพื่อให้ amCharts ใช้สีน้ำเงิน
          value: 100,
        };
      } else {
        return {
          ...area,
          color: "#ffffff", // สีขาว
          outlineColor: "#1d4ed8", // ขอบสีน้ำเงินเข้ม
          // ใช้ value ต่ำเพื่อให้ amCharts ใช้สีขาว
          value: 0,
        };
      }
    });

    const mapConfig = {
      type: "map",
      theme: "light",
      colorSteps: 2, // ใช้ 2 steps: สีขาว (0) และสีน้ำเงิน (100)
      backgroundColor: "#ffffff",
      backgroundAlpha: 1,
      dataProvider: {
        map: "thailandLow",
        areas: areas,
      },
      areasSettings: {
        autoZoom: true, // เปิด auto zoom ของ amCharts
        rollOverOutlineColor: "#FFFFFF",
        rollOverColor: "#3b82f6", // สีเมื่อ hover (สีน้ำเงินอ่อน)
        alpha: 1, // ใช้ alpha = 1 เพื่อให้สีชัดเจน
        unlistedAreasAlpha: 1, // ใช้ alpha = 1 เพื่อให้สีขาวเห็นชัด
        balloonText: "[[title]]<br/>[[description]]",
        outlineThickness: 1, // ความหนาของขอบ
        outlineAlpha: 1, // ความทึบของขอบ
        outlineColor: "#1d4ed8", // สีขอบสำหรับทุกจังหวัด
        color: "#ffffff", // สีพื้นหลังเริ่มต้น (สำหรับจังหวัดที่ไม่มีสาขา)
        selectable: true, // เปิดให้เลือกจังหวัดได้
      },
      panEventsEnabled: false, // ปิด pan ไม่ให้เลื่อนแผนที่
      mouseWheelZoomEnabled: false, // ล็อคลูกกลิ้งเมาส์ ไม่ให้ zoom แผนที่
      zoomControl: {
        panControlEnabled: false, // ปิด pan control
        zoomControlEnabled: true, // เปิด zoom control buttons
        homeButtonEnabled: true, // เปิด home button เพื่อกลับหน้าแรก
      },
      dragMap: false, // ปิดไม่ให้ลากแผนที่
      export: {
        enabled: true,
      },
    };

    const map = window.AmCharts.makeChart("chartdiv", mapConfig);
    chartRef.current = map;

    // ตั้งค่าสีให้กับแต่ละจังหวัดหลังจาก map render เสร็จ
    map.addListener("rendered", function() {
      setTimeout(() => {
        if (applyProvinceColors) {
          applyProvinceColors();
        }
        
        // เพิ่มชื่อจังหวัดสำหรับ mobile view (รอให้ applyProvinceColors ทำงานเสร็จก่อน)
        if (window.innerWidth <= 768) {
          setTimeout(() => {
            addProvinceLabels(map);
          }, 300);
        }
      }, 500);
    });

    // Debug: แสดงรายชื่อจังหวัดทั้งหมดใน amCharts map
    console.log('🗺️ === amCharts Province IDs ===');
    if (map.dataProvider && map.dataProvider.areas) {
      map.dataProvider.areas.forEach(area => {
        if (activeProvincesWithBranches.has(area.id)) {
          console.log(`📌 ${area.id} = ${area.title || 'no title'} (มีสาขา)`);
        }
      });
    }
    console.log('================================');

    // ฟัง event เมื่อคลิกที่จังหวัด - ใช้ autoZoom ของ amCharts
    map.addListener("clickMapObject", function(event) {
      try {
        const provinceId = event.mapObject.id;
        const provinceTitle = event.mapObject.title || provinceId;
        console.log('');
        console.log('🖱️ ===== CLICKED ON MAP =====');
        console.log('   Province ID:', provinceId);
        console.log('   Province Title:', provinceTitle);
        
        if (activeProvincesWithBranches.has(provinceId)) {
          console.log('   ✅ มีสาขา - แสดง detail panel');
          
          // สำหรับ mobile: แสดง modal แทน zoom
          if (window.innerWidth <= 768) {
            setSelectedProvinceMobile(provinceId);
            // ซ่อนชื่อจังหวัดเมื่อเปิด modal
            toggleProvinceLabels(false);
          } else {
            // Desktop: ใช้ zoom และ detail panel
          setZoomedProvince(provinceId);
          }
        } else {
          console.log('   ⚠️ ไม่มีสาขาในจังหวัดนี้');
        }
        console.log('=============================');
      } catch (e) {
        console.error('Click map object error:', e);
      }
    });

    // ฟัง event เมื่อมีการ zoom - ตรวจสอบว่ามีจังหวัดที่ถูก zoom หรือไม่
    // ปิด event listener นี้ชั่วคราวเพื่อป้องกัน error ซ้ำๆ
    // map.addListener("zoomed", function(event) {
    //   // ปิดไว้ก่อนเพื่อป้องกัน error
    // });

    // ไม่ต้องเพิ่ม event listeners ที่นี่ เพราะจะเพิ่มใน useEffect แทน เพื่อให้มี debounce

    // รอให้ map render เสร็จแล้วค่อย trigger re-calculation
    const checkMapReady = setInterval(() => {
      const svg = document.querySelector('#chartdiv svg');
      if (svg && svg.querySelector('path, polygon')) {
        clearInterval(checkMapReady);
        // รออีกนิดเพื่อให้ render เสร็จสมบูรณ์
        setTimeout(() => {
          applyProvinceColors(); // เรียกใช้ตั้งค่าสี
          setMapReady(true);
          // เพิ่มชื่อจังหวัดสำหรับ mobile (รอให้ applyProvinceColors ทำงานเสร็จก่อน)
          if (window.innerWidth <= 768 && chartRef.current) {
            setTimeout(() => {
              addProvinceLabels(chartRef.current);
            }, 200);
          }
        }, 500);
      }
    }, 100);

    // timeout หลังจาก 10 วินาที
    setTimeout(() => {
      clearInterval(checkMapReady);
      applyProvinceColors(); // เรียกใช้ตั้งค่าสี
      setMapReady(true);
      // เพิ่มชื่อจังหวัดสำหรับ mobile (รอให้ applyProvinceColors ทำงานเสร็จก่อน)
      if (window.innerWidth <= 768 && chartRef.current) {
        setTimeout(() => {
          addProvinceLabels(chartRef.current);
        }, 200);
      }
    }, 10000);

    // จัดการ resize event
    const handleResize = () => {
      // ไม่ต้องทำอะไร เพราะ useMemo จะคำนวณใหม่อัตโนมัติเมื่อ component re-render
      // แต่เราอาจจะ force re-render ด้วยการ trigger state change
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
      // Force re-render โดยการ trigger state update
      resizeTimeoutRef.current = setTimeout(() => {
        // Trigger re-render โดยการอัพเดท state เล็กน้อย
        setCustomPositions(prev => ({ ...prev }));
        
        // อัพเดท labels สำหรับ mobile (รอให้ applyProvinceColors ทำงานเสร็จก่อน)
        if (window.innerWidth <= 768 && chartRef.current) {
          setTimeout(() => {
            addProvinceLabels(chartRef.current);
          }, 300);
        } else {
          // ลบ labels ถ้าไม่ใช่ mobile
          const existingLabels = document.querySelectorAll('.province-label-mobile');
          existingLabels.forEach(label => label.remove());
        }
      }, 300);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
      if (map && typeof map.clear === "function") {
        map.clear();
      }
    };
  }, [waitForMapRender]);

  // Keyboard shortcut สำหรับเปิด/ปิดโหมดแก้ไข (Ctrl+Shift+E)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl+Shift+E = เปิด/ปิดสิทธิ์แก้ไข
      if (e.ctrlKey && e.shiftKey && e.key === 'E') {
        e.preventDefault();
        setHasEditAccess(prev => {
          const newValue = !prev;
          try {
            if (newValue) {
              localStorage.setItem('branchMapEditAccess', 'true');
              // Trigger custom event for same-tab sync
              window.dispatchEvent(new CustomEvent('branchMapEditAccessChanged'));
              console.log('🔓 เปิดสิทธิ์แก้ไขแผนที่สาขา');
              alert('✅ เปิดสิทธิ์แก้ไขแผนที่สาขาแล้ว');
            } else {
              localStorage.removeItem('branchMapEditAccess');
              // Trigger custom event for same-tab sync
              window.dispatchEvent(new CustomEvent('branchMapEditAccessChanged'));
              setIsEditMode(false);
              console.log('🔒 ปิดสิทธิ์แก้ไขแผนที่สาขา');
              alert('❌ ปิดสิทธิ์แก้ไขแผนที่สาขาแล้ว');
            }
          } catch (err) {
            console.warn('Failed to save edit access:', err);
            alert('เกิดข้อผิดพลาดในการบันทึก: ' + err.message);
          }
          return newValue;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // ฟังก์ชันสำหรับลากจุดปลายเส้น
  const handleMouseDown = (e, lineId) => {
    if (!isEditMode) return;
    e.preventDefault();
    e.stopPropagation();
    setDraggingPoint(lineId);
  };

  const handleMouseMove = useCallback((e) => {
    if (!draggingPoint || !mapRef.current) return;
    
    const mapContainer = mapRef.current;
    const mapRect = mapContainer.getBoundingClientRect();
    
    const x = e.clientX - mapRect.left;
    const y = e.clientY - mapRect.top;
    
    // ตรวจสอบว่าเป็นการลาก label หรือไม่
    if (draggingPoint.endsWith('-label')) {
      // ลาก label - คำนวณ offset บนเส้น
      const lineId = draggingPoint.replace('-label', '');
      const line = lines.find(l => l.id === lineId);
      
      if (line) {
        // คำนวณจุดที่ใกล้ที่สุดบนเส้น
        const allPoints = [
          { x: line.startX, y: line.startY },
          ...line.midPoints.map(mp => ({ x: mp.x, y: mp.y })),
          { x: line.endX, y: line.endY }
        ];
        
        // คำนวณความยาวรวมและหา offset
        let totalLength = 0;
        const segmentLengths = [];
        for (let i = 0; i < allPoints.length - 1; i++) {
          const dx = allPoints[i + 1].x - allPoints[i].x;
          const dy = allPoints[i + 1].y - allPoints[i].y;
          segmentLengths.push(Math.sqrt(dx * dx + dy * dy));
          totalLength += segmentLengths[i];
        }
        
        // หาจุดที่ใกล้ที่สุดบนแต่ละ segment
        let minDist = Infinity;
        let bestOffset = 50;
        let accumulated = 0;
        
        for (let i = 0; i < allPoints.length - 1; i++) {
          const p1 = allPoints[i];
          const p2 = allPoints[i + 1];
          
          // คำนวณจุดที่ใกล้ที่สุดบน segment นี้
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const lenSq = dx * dx + dy * dy;
          
          let t = 0;
          if (lenSq > 0) {
            t = Math.max(0, Math.min(1, ((x - p1.x) * dx + (y - p1.y) * dy) / lenSq));
          }
          
          const closestX = p1.x + t * dx;
          const closestY = p1.y + t * dy;
          const dist = Math.sqrt((x - closestX) ** 2 + (y - closestY) ** 2);
          
          if (dist < minDist) {
            minDist = dist;
            bestOffset = ((accumulated + t * segmentLengths[i]) / totalLength) * 100;
          }
          
          accumulated += segmentLengths[i];
        }
        
        // จำกัด offset ไว้ที่ 5-95%
        bestOffset = Math.max(5, Math.min(95, bestOffset));
        
        setTempDragPosition({
          id: draggingPoint,
          offset: bestOffset
        });
        
        setLabelPositions(prev => {
          const updated = {
            ...prev,
            [draggingPoint]: { offset: bestOffset }
          };
          // ไม่บันทึกอัตโนมัติ - รอให้กดปุ่มบันทึก
          return updated;
        });
      }
    } else {
      // ลากจุดปกติ - ใช้ x, y coordinates
      const clampedX = Math.max(0, Math.min(x, mapRect.width));
      const clampedY = Math.max(0, Math.min(y, mapRect.height));
      
      const percentX = (clampedX / mapRect.width) * 100;
      const percentY = (clampedY / mapRect.height) * 100;
      
      setTempDragPosition({
        id: draggingPoint,
        x: percentX,
        y: percentY
      });
      
      setCustomPositions(prev => {
        const updated = {
          ...prev,
          [draggingPoint]: { x: percentX, y: percentY }
        };
        // ไม่บันทึกอัตโนมัติ - รอให้กดปุ่มบันทึก
        return updated;
      });
    }
  }, [draggingPoint, lines]);

  const handleMouseUp = useCallback(() => {
    setDraggingPoint(null);
    setTempDragPosition(null);
  }, []);

  // จัดการ mouse events
  useEffect(() => {
    if (draggingPoint) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggingPoint, handleMouseMove, handleMouseUp]);

  // อัพเดทสีเมื่อ customColors หรือ isEditMode เปลี่ยน
  useEffect(() => {
    if (mapReady && applyProvinceColors) {
      applyProvinceColors();
    }
  }, [customColors, isEditMode, mapReady, applyProvinceColors]);

  // ใช้ระบบ zoom ของ amCharts โดยตรง (autoZoom: true)

  // ไม่ต้องอัพเดทเส้นเมื่อ zoomedProvince เปลี่ยน เพราะไม่มีการ zoom map แล้ว
  // เส้นจะถูกซ่อน/แสดงผ่าน CSS เท่านั้น

  // ไม่ต้องใช้ polling loop เพราะปิดการ pan/zoom แล้ว เส้นจะอยู่ที่เดิมตลอด

  // Event delegation สำหรับคลิกที่จังหวัดในโหมดแก้ไข
  useEffect(() => {
    if (!isEditMode || !mapReady) {
      // ไม่ต้อง reset selectedProvince เพื่อให้กดได้หลายครั้ง
      return;
    }

    const handleProvinceClick = (e) => {
      console.log('🔍 Event triggered, target:', e.target.tagName, e.target); // Debug
      
      // หา element ที่มี data-editable
      let target = e.target;
      let foundProvince = null;
      let maxDepth = 10; // จำกัดความลึกเพื่อป้องกัน infinite loop
      let depth = 0;
      
      // ตรวจสอบ target และ parent elements
      while (target && target !== document.body && depth < maxDepth) {
        if (target.getAttribute) {
          const editable = target.getAttribute('data-editable');
          const provinceId = target.getAttribute('data-province-id');
          
          if (editable === 'true' && provinceId) {
            foundProvince = provinceId;
            console.log('✅ Found province:', foundProvince); // Debug
            break;
          }
        }
        target = target.parentElement;
        depth++;
      }

      if (foundProvince) {
        e.stopPropagation();
        e.preventDefault();
        console.log('✅ Clicked province:', foundProvince); // Debug
        setSelectedProvince(foundProvince);
        return false;
      } else {
        console.log('❌ No province found in click target'); // Debug
      }
    };

    // ใช้ทั้ง click และ mousedown บน chartdiv
    const chartDiv = document.querySelector('#chartdiv');
    if (chartDiv) {
      console.log('✅ Adding event listeners to chartdiv'); // Debug
      chartDiv.addEventListener('mousedown', handleProvinceClick, true);
      chartDiv.addEventListener('click', handleProvinceClick, true);
      
      return () => {
        console.log('🗑️ Removing event listeners'); // Debug
        chartDiv.removeEventListener('mousedown', handleProvinceClick, true);
        chartDiv.removeEventListener('click', handleProvinceClick, true);
      };
    } else {
      console.log('❌ chartdiv not found'); // Debug
    }
  }, [isEditMode, mapReady]);

  // ฟังก์ชันรีเซ็ตตำแหน่ง
  const handleResetPositions = async () => {
    setCustomPositions({});
    try {
      const { error } = await supabase
        .from('branch_map_positions')
        .update({
          line_positions: {},
          updated_at: new Date().toISOString()
        })
        .eq('id', '00000000-0000-0000-0000-000000000000');

      if (error) {
        console.error('Error resetting positions:', error);
        alert('เกิดข้อผิดพลาดในการล้างตำแหน่ง');
      } else {
        console.log('✅ ล้างตำแหน่งหมุดทั้งหมดแล้ว');
        alert('ล้างตำแหน่งหมุดทั้งหมดแล้ว! กรุณา refresh หน้า (Ctrl+Shift+R)');
      }
    } catch (err) {
      console.warn('Failed to clear positions:', err);
      alert('เกิดข้อผิดพลาดในการล้างตำแหน่ง');
    }
  };

  // ฟังก์ชัน Debug - แสดงข้อมูลสาขาและ Province ID
  const handleShowDebugInfo = () => {
    console.log('');
    console.log('🔍 ===== DEBUG: ข้อมูลสาขาทั้งหมด =====');
    console.log('📊 ข้อมูลจากฐานข้อมูล:', branchesData.length, 'สาขา');
    panels.forEach(panel => {
      console.log(`\n📍 ${panel.title}:`);
      panel.branches.forEach(branch => {
        console.log(`   - ${branch.name}`);
        console.log(`     Province ID: ${branch.provinceId}`);
        console.log(`     City: ${branch.city}`);
      });
    });
    console.log('\n🗺️ PROVINCE_CENTERS (พิกัดหมุด):');
    Object.entries(PROVINCE_CENTERS).forEach(([id, pos]) => {
      console.log(`   ${id}: x=${pos.x}, y=${pos.y}`);
    });
    console.log('=====================================');
    alert('ดู Console (F12) เพื่อดูข้อมูล Debug');
  };

  // ฟังก์ชันสำหรับเปลี่ยนสีจังหวัด
  const handleProvinceColorChange = (provinceId, colorType, value) => {
    setCustomColors(prev => {
      const updated = {
        ...prev,
        [provinceId]: {
          ...prev[provinceId],
          [colorType]: value
        }
      };
      // ไม่บันทึกอัตโนมัติ - รอให้กดปุ่มบันทึก
      return updated;
    });
    // เรียกใช้ applyProvinceColors อีกครั้ง
    setTimeout(() => {
      applyProvinceColors();
    }, 100);
  };

  // ฟังก์ชันสำหรับอัพเดทค่าชั่วคราว (ไม่ apply ทันที)
  const handleTempColorChange = (provinceId, colorType, value) => {
    setTempColorValues(prev => ({
      ...prev,
      [provinceId]: {
        ...prev[provinceId],
        [colorType]: value
      }
    }));
  };

  // ฟังก์ชันสำหรับ apply สี (ใช้ค่าจาก tempColorValues)
  const handleApplyColor = (provinceId) => {
    const tempValues = tempColorValues[provinceId];
    const currentValues = customColors[provinceId] || {};
    
    // ใช้ค่าจาก tempColorValues ถ้ามี หรือใช้ค่าปัจจุบัน
    const fillColor = tempValues?.fill && /^#[0-9A-Fa-f]{6}$/.test(tempValues.fill) 
      ? tempValues.fill 
      : (currentValues.fill || '#1d4ed8');
    const strokeColor = tempValues?.stroke && /^#[0-9A-Fa-f]{6}$/.test(tempValues.stroke)
      ? tempValues.stroke
      : (currentValues.stroke || '#ffffff');
    const strokeWidth = tempValues?.strokeWidth || currentValues.strokeWidth || '2px';

    console.log(`✅ Applying colors to ${provinceId}: fill=${fillColor}, stroke=${strokeColor}`); // Debug

    setCustomColors(prev => {
      const updated = {
        ...prev,
        [provinceId]: {
          fill: fillColor,
          stroke: strokeColor,
          strokeWidth: strokeWidth
        }
      };
      // ไม่บันทึกอัตโนมัติ - รอให้กดปุ่มบันทึก
      console.log('💾 Applied color (will save when clicking save button):', updated); // Debug
      return updated;
    });

    // Clear temp values
    setTempColorValues(prev => {
      const updated = { ...prev };
      delete updated[provinceId];
      return updated;
    });
  };

  // ฟังก์ชันสำหรับรีเซ็ตสีจังหวัด
  const handleResetProvinceColor = (provinceId) => {
    console.log(`🔄 Resetting color for ${provinceId}`); // Debug
    setCustomColors(prev => {
      const updated = { ...prev };
      delete updated[provinceId];
      // ไม่บันทึกอัตโนมัติ - รอให้กดปุ่มบันทึก
      console.log('💾 Reset color (will save when clicking save button):', updated); // Debug
      return updated;
    });
    // Clear temp values
    setTempColorValues(prev => {
      const updated = { ...prev };
      delete updated[provinceId];
      return updated;
    });
  };

  // Debug: Log edit access status
  useEffect(() => {
    console.log('🔍 Branch Edit Access Status:', {
      hasEditAccess,
      localStorageValue: localStorage.getItem('branchMapEditAccess'),
      urlParam: new URLSearchParams(window.location.search).get('edit')
    });
  }, [hasEditAccess]);

  return (
    <div className="branches-page">
      {/* ปุ่มควบคุมโหมดแก้ไข - แสดงเฉพาะเมื่อมีสิทธิ์ (Ctrl+Shift+E หรือ ?edit=true) */}
      {hasEditAccess && (
      <div className="edit-mode-controls">
        <button
          className={`edit-mode-btn ${isEditMode ? 'active' : ''}`}
          onClick={() => setIsEditMode(!isEditMode)}
        >
          {isEditMode ? '🔒 ปิดโหมดแก้ไข' : '✏️ เปิดโหมดแก้ไข'}
        </button>
        {isEditMode && (
          <>
            <button
              className="save-database-btn"
              onClick={handleSaveToDatabase}
              disabled={isSaving || isLoadingPositions}
              style={{
                background: saveStatus === 'success' ? '#10b981' : saveStatus === 'error' ? '#ef4444' : '#3b82f6',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                padding: '8px 16px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: (isSaving || isLoadingPositions) ? 'not-allowed' : 'pointer',
                opacity: (isSaving || isLoadingPositions) ? 0.6 : 1,
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              {isSaving ? (
                <>⏳ กำลังบันทึก...</>
              ) : saveStatus === 'success' ? (
                <>✅ บันทึกสำเร็จ</>
              ) : saveStatus === 'error' ? (
                <>❌ บันทึกผิดพลาด</>
              ) : (
                <>💾 บันทึกลงฐานข้อมูล</>
              )}
            </button>
            <button
              className="reset-positions-btn"
              onClick={handleResetPositions}
            >
              🔄 รีเซ็ตตำแหน่ง
            </button>
            <button
              className="reset-positions-btn"
              onClick={handleShowDebugInfo}
              style={{ background: '#6366f1' }}
            >
              🔍 Debug Info
            </button>
            {selectedProvince && (
              <div className="color-picker-panel" style={{ 
                position: 'fixed',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                background: '#ffffff',
                padding: '20px',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                zIndex: 10000,
                minWidth: '300px'
              }}>
                <div style={{ marginBottom: '15px', fontWeight: 'bold', fontSize: '16px' }}>
                  เปลี่ยนสีจังหวัด: {selectedProvince}
        </div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>สีพื้น:</label>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <input
                      type="color"
                      value={tempColorValues[selectedProvince]?.fill || customColors[selectedProvince]?.fill || '#1d4ed8'}
                      onChange={(e) => {
                        handleProvinceColorChange(selectedProvince, 'fill', e.target.value);
                        handleTempColorChange(selectedProvince, 'fill', e.target.value);
                      }}
                      style={{ width: '60px', height: '40px', cursor: 'pointer', flexShrink: 0 }}
                    />
                    <input
                      type="text"
                      value={tempColorValues[selectedProvince]?.fill || customColors[selectedProvince]?.fill || '#1d4ed8'}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (/^#[0-9A-Fa-f]{0,6}$/.test(value) || value === '') {
                          handleTempColorChange(selectedProvince, 'fill', value);
                        }
                      }}
                      placeholder="#1d4ed8"
                      style={{ 
                        flex: 1, 
                        padding: '8px', 
                        borderRadius: '4px', 
                        border: '1px solid #ccc',
                        fontFamily: 'monospace',
                        fontSize: '14px'
                      }}
                    />
      </div>
                </div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>สีขอบ:</label>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <input
                      type="color"
                      value={tempColorValues[selectedProvince]?.stroke || customColors[selectedProvince]?.stroke || '#ffffff'}
                      onChange={(e) => {
                        handleProvinceColorChange(selectedProvince, 'stroke', e.target.value);
                        handleTempColorChange(selectedProvince, 'stroke', e.target.value);
                      }}
                      style={{ width: '60px', height: '40px', cursor: 'pointer', flexShrink: 0 }}
                    />
                    <input
                      type="text"
                      value={tempColorValues[selectedProvince]?.stroke || customColors[selectedProvince]?.stroke || '#ffffff'}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (/^#[0-9A-Fa-f]{0,6}$/.test(value) || value === '') {
                          handleTempColorChange(selectedProvince, 'stroke', value);
                        }
                      }}
                      placeholder="#ffffff"
                      style={{ 
                        flex: 1, 
                        padding: '8px', 
                        borderRadius: '4px', 
                        border: '1px solid #ccc',
                        fontFamily: 'monospace',
                        fontSize: '14px'
                      }}
                    />
                  </div>
                </div>
                <div style={{ marginBottom: '15px', display: 'flex', gap: '10px' }}>
                <button
                    onClick={() => handleApplyColor(selectedProvince)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      background: '#1d4ed8',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      fontSize: '14px'
                    }}
                  >
                    ✅ ลงสี
                </button>
            </div>
                <div style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>ความหนาขอบ:</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={customColors[selectedProvince]?.strokeWidth?.replace('px', '') || '2'}
                    onChange={(e) => handleProvinceColorChange(selectedProvince, 'strokeWidth', `${e.target.value}px`)}
                    style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
                  />
          </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={() => handleResetProvinceColor(selectedProvince)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      background: '#ef4444',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: 'bold'
                    }}
                  >
                    รีเซ็ตสี
                  </button>
                  <button
                    onClick={() => setSelectedProvince(null)}
                    style={{
                      flex: 1,
                      padding: '10px',
                      background: '#6b7280',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: 'bold'
                    }}
                  >
                    ปิด
                  </button>
            </div>
                  </div>
            )}
          </>
        )}
                    </div>
      )}

      <div className="map-container-wrapper" ref={mapRef}>
        <div id="chartdiv" className="chartdiv" />
        <svg 
          className={`branch-lines ${isEditMode ? 'edit-mode-active' : ''}`}
          preserveAspectRatio="none"
          style={{ 
            pointerEvents: 'none',
            display: zoomedProvince ? 'none' : 'block', // ซ่อนเมื่อ zoom
            zIndex: isEditMode ? 100 : 2 // เมื่อเปิดโหมดแก้ไข ให้อยู่เหนือกล่องข้อความ
          }}
        >
          {/* SVG Definitions - ไม่มี gradient หรือ filter สำหรับหน้าแสดง (ลด lag) */}
          
          {lines.map((line, lineIndex) => {
            // สร้าง path จาก start -> mid points -> end
            let d;
            if (line.hasMidPoint) {
              // ใช้เส้นตรงผ่านจุดกลางทั้งหมด
              const midPath = line.midPoints.map(mp => `L ${mp.x} ${mp.y}`).join(' ');
              d = `M ${line.startX} ${line.startY} ${midPath} L ${line.endX} ${line.endY}`;
            } else if (line.midPoints.length === 1) {
              // ใช้ Bezier curve สำหรับจุดกลางเดียว (default)
              const mp = line.midPoints[0];
              d = `M ${line.startX} ${line.startY} Q ${mp.x} ${mp.y} ${line.endX} ${line.endY}`;
            } else {
              // fallback
              d = `M ${line.startX} ${line.startY} L ${line.endX} ${line.endY}`;
            }
            
            const isSelected = selectedLine === line.id;
            
            return (
              <g key={line.id}>
                {/* เส้น highlight เมื่อเลือก */}
                {isSelected && isEditMode && (
                  <path
                    d={d}
                    className="branch-line-highlight"
                    style={{ pointerEvents: 'none' }}
                  />
                )}
                {/* ไม่มี particle animations หรือ effect สำหรับหน้าแสดง (ลด lag) */}
                
                {/* เส้นหลัก - คลิกเพื่อเลือก + hover แสดง tooltip */}
                <path
                  d={d}
                  className={`branch-line ${isSelected && isEditMode ? 'selected' : ''} ${hoveredLine === line.id ? 'hovered' : ''}`}
                  style={{ pointerEvents: 'stroke' }}
                  onClick={(e) => {
                    if (!isEditMode) return;
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedLine(isSelected ? null : line.id);
                  }}
                  onMouseEnter={() => setHoveredLine(line.id)}
                  onMouseLeave={() => setHoveredLine(null)}
                  onMouseMove={(e) => {
                    const mapRect = mapRef.current.getBoundingClientRect();
                    setTooltipPos({
                      x: e.clientX - mapRect.left + 15,
                      y: e.clientY - mapRect.top - 10
                    });
                  }}
                />
                
                {/* หมุดจุดเริ่มต้น (ที่กล่องรายชื่อสาขา) */}
                <circle
                  cx={line.startX}
                  cy={line.startY}
                  r="4"
                  className="line-start-point"
                  style={{ pointerEvents: 'none' }}
                />
                {/* หมุดจุดกลางทั้งหมด (แสดงเฉพาะในโหมดแก้ไขและเมื่อเส้นถูกเลือก) */}
                {isEditMode && (isSelected || line.hasMidPoint) && line.midPoints.map((mp, idx) => (
                  <circle
                    key={mp.id}
                    cx={mp.x}
                    cy={mp.y}
                    r="6"
                    className={`line-mid-point ${mp.isDefault ? 'default-mid' : ''} ${isSelected ? 'visible' : ''}`}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedLine(line.id);
                      handleMouseDown(e, mp.id);
                    }}
                    style={{ 
                      cursor: draggingPoint === mp.id ? 'grabbing' : 'grab',
                      pointerEvents: 'all',
                      opacity: mp.isDefault && !isSelected ? 0 : (mp.isDefault ? 0.5 : 1)
                    }}
                  />
                ))}
                {/* หมุดจุดปลายเส้นสำหรับลาก (แสดงตลอดเวลา แต่ลากได้เฉพาะโหมดแก้ไข) */}
                {/* กดที่หมุดจะซูมเข้าจังหวัด (ถ้าไม่อยู่ในโหมดแก้ไข) - ใช้ amCharts zoom */}
                <circle
                  cx={line.endX}
                  cy={line.endY}
                  r="6"
                  className="line-end-point"
                  onClick={(e) => {
                    // ถ้าไม่อยู่ในโหมดแก้ไข ให้ซูมเข้าจังหวัด
                    if (!isEditMode && line.provinceId) {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('');
                      console.log('📌 ===== CLICKED ON PIN =====');
                      console.log('   สาขา:', line.branchName);
                      console.log('   Province ID ในระบบ:', line.provinceId);
                      console.log('   Line ID:', line.id);
                      console.log('   พิกัดหมุด: x=' + line.endX.toFixed(0) + ', y=' + line.endY.toFixed(0));
                      
                      // ใช้ amCharts zoom เหมือนกดที่จังหวัด
                      try {
                        const map = chartRef.current;
                        if (map && map.dataProvider && map.dataProvider.areas) {
                          // หา area object ของจังหวัดนั้น
                          const areaObject = map.getObjectById(line.provinceId);
                          if (areaObject) {
                            console.log('   amCharts Area ID:', areaObject.id);
                            console.log('   amCharts Area Title:', areaObject.title);
                            console.log('   → กำลัง zoom ไปที่:', areaObject.title);
                            // ใช้ clickMapObject เพื่อ trigger zoom เหมือนกด
                            map.clickMapObject(areaObject);
                          } else {
                            // ถ้าหา area ไม่เจอ
                            console.log('   ⚠️ ไม่พบ Area สำหรับ:', line.provinceId);
                            setZoomedProvince(line.provinceId);
                          }
                        } else {
                          // Fallback: แค่แสดง detail panel
                          setZoomedProvince(line.provinceId);
                        }
                      } catch (err) {
                        console.warn('Zoom error:', err);
                        setZoomedProvince(line.provinceId);
                      }
                      console.log('=============================');
                    }
                  }}
                  onMouseDown={(e) => {
                    if (!isEditMode) return;
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedLine(line.id);
                    handleMouseDown(e, line.id);
                  }}
                  style={{ 
                    cursor: isEditMode ? (draggingPoint === line.id ? 'grabbing' : 'grab') : 'pointer',
                    pointerEvents: 'all'
                  }}
                />
                {/* แสดง Province ID ใกล้หมุด (เฉพาะโหมดแก้ไข) */}
                {isEditMode && (
                  <text
                    x={line.endX}
                    y={line.endY - 18}
                    textAnchor="middle"
                    style={{
                      fontSize: '9px',
                      fontWeight: 'bold',
                      fill: '#dc2626',
                      fontFamily: 'monospace',
                      pointerEvents: 'none',
                      textShadow: '0 0 3px white, 0 0 3px white'
                    }}
                  >
                    {line.provinceId}
                  </text>
                )}
                {/* ชื่อสาขาบนเส้น - แสดงตลอดเวลา + ลากเลื่อนได้ในโหมดแก้ไข */}
                {(() => {
                  const pathId = `path-${line.id}`;
                  const labelPosId = `${line.id}-label`;
                  
                  // ดึงตำแหน่ง label จาก labelPositions (0-100%)
                  let labelOffset = 50; // default กลางเส้น
                  let labelDy = -6; // default offset ขึ้นเล็กน้อย
                  
                  if (tempDragPosition && tempDragPosition.id === labelPosId) {
                    labelOffset = tempDragPosition.offset ?? labelOffset;
                    labelDy = tempDragPosition.dy ?? labelDy;
                  } else if (labelPositions[labelPosId]) {
                    labelOffset = labelPositions[labelPosId].offset ?? labelOffset;
                    labelDy = labelPositions[labelPosId].dy ?? labelDy;
                  }
                  
                  // คำนวณตำแหน่งจริงบนเส้นสำหรับ drag handle
                  const t = labelOffset / 100;
                  let labelX, labelY;
                  
                  if (line.midPoints.length === 1 && !line.hasMidPoint) {
                    // Bezier curve - คำนวณจุดบน curve
                    const mp = line.midPoints[0];
                    const t1 = 1 - t;
                    labelX = t1 * t1 * line.startX + 2 * t1 * t * mp.x + t * t * line.endX;
                    labelY = t1 * t1 * line.startY + 2 * t1 * t * mp.y + t * t * line.endY;
                  } else {
                    // เส้นตรงหลายท่อน - คำนวณตำแหน่งตาม segment
                    const allPoints = [
                      { x: line.startX, y: line.startY },
                      ...line.midPoints.map(mp => ({ x: mp.x, y: mp.y })),
                      { x: line.endX, y: line.endY }
                    ];
                    
                    // คำนวณความยาวรวมและหาตำแหน่ง
                    let totalLength = 0;
                    const segmentLengths = [];
                    for (let i = 0; i < allPoints.length - 1; i++) {
                      const dx = allPoints[i + 1].x - allPoints[i].x;
                      const dy = allPoints[i + 1].y - allPoints[i].y;
                      const len = Math.sqrt(dx * dx + dy * dy);
                      segmentLengths.push(len);
                      totalLength += len;
                    }
                    
                    const targetLength = totalLength * t;
                    let accumulated = 0;
                    labelX = allPoints[0].x;
                    labelY = allPoints[0].y;
                    
                    for (let i = 0; i < segmentLengths.length; i++) {
                      if (accumulated + segmentLengths[i] >= targetLength) {
                        const segT = (targetLength - accumulated) / segmentLengths[i];
                        labelX = allPoints[i].x + segT * (allPoints[i + 1].x - allPoints[i].x);
                        labelY = allPoints[i].y + segT * (allPoints[i + 1].y - allPoints[i].y);
                        break;
                      }
                      accumulated += segmentLengths[i];
                    }
                  }
                  
                  // คำนวณมุมของเส้นที่ตำแหน่ง label
                  let angle = 0;
                  const allPts = [
                    { x: line.startX, y: line.startY },
                    ...line.midPoints.map(mp => ({ x: mp.x, y: mp.y })),
                    { x: line.endX, y: line.endY }
                  ];
                  
                  // หาจุดใกล้เคียงเพื่อคำนวณมุม
                  const tAngle = labelOffset / 100;
                  let totalLen = 0;
                  const segLens = [];
                  for (let i = 0; i < allPts.length - 1; i++) {
                    const dx = allPts[i + 1].x - allPts[i].x;
                    const dy = allPts[i + 1].y - allPts[i].y;
                    segLens.push(Math.sqrt(dx * dx + dy * dy));
                    totalLen += segLens[i];
                  }
                  
                  const targetLen = totalLen * tAngle;
                  let accum = 0;
                  for (let i = 0; i < segLens.length; i++) {
                    if (accum + segLens[i] >= targetLen) {
                      const dx = allPts[i + 1].x - allPts[i].x;
                      const dy = allPts[i + 1].y - allPts[i].y;
                      angle = Math.atan2(dy, dx) * (180 / Math.PI);
                      break;
                    }
                    accum += segLens[i];
                  }
                  
                  // ปรับมุมให้อ่านง่าย (ไม่กลับหัว)
                  if (angle > 90) angle -= 180;
                  if (angle < -90) angle += 180;
                  
                  // ตำแหน่งข้อความ (ใช้ labelDy เป็น offset แนวตั้งฉากกับเส้น)
                  const perpAngle = (angle + 90) * (Math.PI / 180);
                  const textX = labelX + labelDy * Math.cos(perpAngle);
                  const textY = labelY + labelDy * Math.sin(perpAngle);
                  
                  return (
                    <g>
                      {/* ข้อความบนเส้น - ใช้ตำแหน่งคำนวณ + หมุนตามมุมเส้น */}
                      <text
                        x={textX}
                        y={textY}
                        className="line-label-text"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${angle}, ${textX}, ${textY})`}
                        style={{
                          fontSize: '11px',
                          fontWeight: '600',
                          fill: '#1d4ed8',
                          fontFamily: 'Kanit, sans-serif',
                          pointerEvents: 'none',
                          paintOrder: 'stroke fill',
                          stroke: 'white',
                          strokeWidth: '3px',
                          strokeLinecap: 'round',
                          strokeLinejoin: 'round'
                        }}
                      >
                        {line.branchName}
                      </text>
                      
                      {/* Drag handle + ปุ่มปรับ (แสดงเฉพาะโหมดแก้ไข) */}
                      {isEditMode && isSelected && (
                        <g>
                          {/* Drag handle สำหรับเลื่อนตำแหน่ง label */}
                          <circle
                            cx={textX}
                            cy={textY}
                            r="10"
                            className="line-label-handle"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setDraggingPoint(labelPosId);
                            }}
                            style={{
                              fill: '#8b5cf6',
                              stroke: '#ffffff',
                              strokeWidth: 2,
                              cursor: draggingPoint === labelPosId ? 'grabbing' : 'grab',
                              pointerEvents: 'all',
                              filter: 'drop-shadow(0 2px 4px rgba(139, 92, 246, 0.5))'
                            }}
                          />
                          {/* ปุ่มเลื่อนออกจากเส้น (ห่างขึ้น) */}
                          <g
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const newDy = labelDy - 8;
                              setLabelPositions(prev => {
                                const current = prev[labelPosId] || { offset: labelOffset };
                                const updated = { ...prev, [labelPosId]: { ...current, dy: newDy } };
                                // ไม่บันทึกอัตโนมัติ - รอให้กดปุ่มบันทึก
                                return updated;
                              });
                            }}
                            style={{ cursor: 'pointer', pointerEvents: 'all' }}
                          >
                            <circle cx={textX - 25} cy={textY} r="8" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
                            <text x={textX - 25} y={textY + 4} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">−</text>
                          </g>
                          {/* ปุ่มเลื่อนเข้าหาเส้น (ใกล้ขึ้น) */}
                          <g
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const newDy = labelDy + 8;
                              setLabelPositions(prev => {
                                const current = prev[labelPosId] || { offset: labelOffset };
                                const updated = { ...prev, [labelPosId]: { ...current, dy: newDy } };
                                // ไม่บันทึกอัตโนมัติ - รอให้กดปุ่มบันทึก
                                return updated;
                              });
                            }}
                            style={{ cursor: 'pointer', pointerEvents: 'all' }}
                          >
                            <circle cx={textX + 25} cy={textY} r="8" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
                            <text x={textX + 25} y={textY + 4} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">+</text>
                          </g>
                          {/* ปุ่มพลิกฝั่ง */}
                          <g
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              // พลิกฝั่งโดยเปลี่ยนเครื่องหมาย dy
                              const newDy = -labelDy;
                              setLabelPositions(prev => {
                                const current = prev[labelPosId] || { offset: labelOffset };
                                const updated = { ...prev, [labelPosId]: { ...current, dy: newDy } };
                                // ไม่บันทึกอัตโนมัติ - รอให้กดปุ่มบันทึก
                                return updated;
                              });
                            }}
                            style={{ cursor: 'pointer', pointerEvents: 'all' }}
                          >
                            <circle cx={textX} cy={textY - 25} r="9" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
                            <text x={textX} y={textY - 21} textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">⇅</text>
                          </g>
                        </g>
                      )}
                    </g>
                  );
                })()}
              </g>
            );
          })}
        </svg>
        
        {/* Tooltip แสดงชื่อสาขาเมื่อ hover บนเส้น (Desktop only) */}
        {!isMobile && hoveredLine && (() => {
          const line = lines.find(l => l.id === hoveredLine);
          if (!line) return null;
          return (
            <div 
              className="line-tooltip"
              style={{
                position: 'absolute',
                left: tooltipPos.x,
                top: tooltipPos.y,
                background: 'linear-gradient(135deg, #1d4ed8 0%, #3b82f6 100%)',
                color: '#ffffff',
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: '600',
                boxShadow: '0 4px 12px rgba(29, 78, 216, 0.4)',
                pointerEvents: 'none',
                zIndex: 300,
                whiteSpace: 'nowrap',
                transform: 'translateY(-100%)',
                border: '2px solid rgba(255, 255, 255, 0.3)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '16px' }}>📍</span>
                <span>{line.branchName}</span>
            </div>
          </div>
          );
        })()}
        
        {/* Line Editing Toolbar - แสดงเมื่อเลือกเส้นในโหมดแก้ไข */}
        {isEditMode && selectedLine && (() => {
          const line = lines.find(l => l.id === selectedLine);
          if (!line) return null;
          
          const customMidCount = line.midPoints.filter(mp => !mp.isDefault).length;
          
          return (
            <div className="line-edit-toolbar" style={{
              position: 'absolute',
              top: '10px',
              left: '50%',
              transform: 'translateX(-50%)',
              background: '#ffffff',
              padding: '10px 15px',
              borderRadius: '8px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              zIndex: 200,
              border: '2px solid #1d4ed8'
            }}>
              <span style={{ 
                fontSize: '13px', 
                fontWeight: '600', 
                color: '#1d4ed8',
                whiteSpace: 'nowrap'
              }}>
                เส้น: {selectedLine.split('-').slice(1).join(' ')}
              </span>
              <div style={{ width: '1px', height: '24px', background: '#e5e7eb' }} />
              <button
                onClick={() => {
                  // เพิ่มจุดกลางใหม่ตรงกลางระหว่างจุดสุดท้ายกับจุดปลาย
                  const lastMidPoint = line.midPoints[line.midPoints.length - 1];
                  const newX = (lastMidPoint.x + line.endX) / 2;
                  const newY = (lastMidPoint.y + line.endY) / 2;
                  
                  const mapRect = mapRef.current.getBoundingClientRect();
                  const percentX = (newX / mapRect.width) * 100;
                  const percentY = (newY / mapRect.height) * 100;
                  
                  const newMidPointId = `${selectedLine}-mid-${customMidCount}`;
                  
                  setCustomPositions(prev => {
                    const updated = {
                      ...prev,
                      [newMidPointId]: { x: percentX, y: percentY }
                    };
                    // ไม่บันทึกอัตโนมัติ - รอให้กดปุ่มบันทึก
                    return updated;
                  });
                  }}
                  style={{
                  background: '#10b981',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 16px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span style={{ fontSize: '18px' }}>+</span> เพิ่มจุด
              </button>
              <button
                onClick={() => {
                  if (customMidCount === 0) return;
                  // ลบจุดกลางล่าสุด
                  const lastMidId = `${selectedLine}-mid-${customMidCount - 1}`;
                  setCustomPositions(prev => {
                    const updated = { ...prev };
                    delete updated[lastMidId];
                    // ไม่บันทึกอัตโนมัติ - รอให้กดปุ่มบันทึก
                    return updated;
                  });
                }}
                disabled={customMidCount === 0}
                style={{
                  background: customMidCount === 0 ? '#d1d5db' : '#ef4444',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 16px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: customMidCount === 0 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span style={{ fontSize: '18px' }}>−</span> ลบจุด ({customMidCount})
              </button>
              <div style={{ width: '1px', height: '24px', background: '#e5e7eb' }} />
              <button
                onClick={() => setSelectedLine(null)}
                style={{
                  background: '#6b7280',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  padding: '8px 12px',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                ✕ ปิด
              </button>
            </div>
          );
        })()}
        
        {/* Region panels - ซ่อนเมื่อ zoom และซ่อนสำหรับ mobile */}
        {!zoomedProvince && !isMobile && (
          <div className="branches-info-panels" key={panelsKey}>
            {panels.map((panel) => (
              <div
                key={panel.id}
                className={`branch-info-panel region-panel region-${panel.id}`}
              >
                <div className="branch-region-title">{panel.title}</div>
                <div className="branch-region-list">
                  {panel.branches.map((b, idx) => (
                    <div 
                      key={`${panel.id}-${b.provinceId}`}
                      className={`branch-region-item ${b.is_open === false ? 'branch-closed' : ''}`}
                      data-branch-id={`${panel.id}-${b.name}`}
                      style={{ position: 'relative' }}
                    >
                      <div className="branch-header-row">
                      <div className="branch-name">{b.name}</div>
                        <span className={`branch-status-badge ${b.is_open ? 'status-open' : 'status-closed'}`}>
                          {b.is_open ? 'เปิด' : 'ปิด'}
                        </span>
                      </div>
                      <div className="branch-phone">{b.phone}</div>
                      <div className="branch-address">{b.city}</div>
                      
                      {/* ปุ่มเลื่อนลำดับ - แสดงเฉพาะโหมดแก้ไข */}
                      {isEditMode && (
                        <div style={{
                          position: 'absolute',
                          right: '5px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px'
                        }}>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              moveBranchUp(panel.id, idx);
                            }}
                            disabled={idx === 0}
                            style={{
                              width: '24px',
                              height: '24px',
                              padding: '0',
                              border: '1px solid #1d4ed8',
                              borderRadius: '4px',
                              background: idx === 0 ? '#e5e7eb' : '#ffffff',
                              color: idx === 0 ? '#9ca3af' : '#1d4ed8',
                              cursor: idx === 0 ? 'not-allowed' : 'pointer',
                              fontSize: '14px',
                              fontWeight: 'bold',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                            title="เลื่อนขึ้น"
                          >
                            ▲
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              moveBranchDown(panel.id, idx, panel.branches.length);
                            }}
                            disabled={idx === panel.branches.length - 1}
                            style={{
                              width: '24px',
                              height: '24px',
                              padding: '0',
                              border: '1px solid #1d4ed8',
                              borderRadius: '4px',
                              background: idx === panel.branches.length - 1 ? '#e5e7eb' : '#ffffff',
                              color: idx === panel.branches.length - 1 ? '#9ca3af' : '#1d4ed8',
                              cursor: idx === panel.branches.length - 1 ? 'not-allowed' : 'pointer',
                              fontSize: '14px',
                              fontWeight: 'bold',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                            title="เลื่อนลง"
                          >
                            ▼
                          </button>
                        </div>
                      )}
                  </div>
                  ))}
                    </div>
                    </div>
            ))}
                    </div>
        )}

        {/* Branch detail panel - แสดงเมื่อ zoom */}
        {zoomedProvince && (() => {
          // หาสาขาที่อยู่ในจังหวัดนี้
          const provinceBranches = [];
          regionPanels.forEach(panel => {
            panel.branches.forEach(branch => {
              if (branch.provinceId === zoomedProvince) {
                provinceBranches.push(branch);
              }
            });
          });

          if (provinceBranches.length > 0) {
            return (
              <div className="branch-detail-panel" style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                bottom: '20px',
                background: '#ffffff',
                padding: '25px',
                borderRadius: '12px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                zIndex: 1000,
                width: '350px',
                overflowY: 'auto'
              }}>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginBottom: '20px',
                  borderBottom: '2px solid #1d4ed8',
                  paddingBottom: '15px'
                }}>
                  <h2 style={{ margin: 0, color: '#1d4ed8', fontSize: '24px' }}>
                    สาขาในจังหวัด {provinceBranches[0].city}
                  </h2>
                  <button
                    onClick={() => {
                      // Reset zoom โดยใช้ amCharts และปิด detail panel
                      try {
                        const map = chartRef.current;
                        if (map) {
                          // กลับไป zoom level เริ่มต้น (ใช้ goHome)
                          if (typeof map.goHome === 'function') {
                            map.goHome();
                          } else if (typeof map.zoomHome === 'function') {
                            map.zoomHome();
                          }
                        }
                      } catch (e) {
                        console.warn('Zoom reset error:', e);
                      }
                      setZoomedProvince(null);
                    }}
                    style={{
                      background: '#ef4444',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '50%',
                      width: '36px',
                      height: '36px',
                      cursor: 'pointer',
                      fontSize: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    ×
                    </button>
                  </div>
                <div>
                  {provinceBranches.map((branch, idx) => (
                    <div 
                      key={idx}
                      style={{
                        padding: '20px',
                        marginBottom: '15px',
                        background: '#f8f9fa',
                        borderRadius: '8px',
                        border: '1px solid #e0e0e0'
                      }}
                    >
                      <div style={{ 
                        fontSize: '18px', 
                        fontWeight: 'bold', 
                        color: '#1d4ed8',
                        marginBottom: '12px'
                      }}>
                        {branch.name}
                    </div>

                      {/* ที่อยู่ */}
                      {branch.address && (
                        <div style={{ 
                          fontSize: '14px', 
                          color: '#333',
                          marginBottom: '10px',
                          lineHeight: '1.5',
                          display: 'flex',
                          alignItems: 'flex-start'
                        }}>
                          <svg style={{ width: '16px', height: '16px', marginRight: '10px', marginTop: '2px', flexShrink: 0 }} fill="none" stroke="#1d4ed8" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span>{branch.address}</span>
                    </div>
                      )}
                      
                      {/* เบอร์โทร */}
                      <div style={{ 
                        fontSize: '14px', 
                        color: '#333',
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center'
                      }}>
                        <svg style={{ width: '16px', height: '16px', marginRight: '10px', flexShrink: 0 }} fill="none" stroke="#1d4ed8" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <a href={`tel:${branch.phone}`} style={{ color: '#1d4ed8', textDecoration: 'none', fontWeight: '500' }}>
                          {branch.phone}
                        </a>
                    </div>

                      {/* LINE */}
                      {branch.line && branch.line !== '-' && (
                        <div style={{ 
                          fontSize: '14px', 
                          color: '#333',
                          marginBottom: '8px',
                          display: 'flex',
                          alignItems: 'center'
                        }}>
                          <svg style={{ width: '16px', height: '16px', marginRight: '10px', flexShrink: 0 }} fill="#06c755" viewBox="0 0 24 24">
                            <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/>
                          </svg>
                          <a href={branch.line} target="_blank" rel="noopener noreferrer" style={{ color: '#06c755', textDecoration: 'none', fontWeight: '500' }}>
                            LINE Official
                          </a>
                    </div>
                      )}
                      
                      {/* Email */}
                      {branch.email && branch.email !== '-' && (
                        <div style={{ 
                          fontSize: '14px', 
                          color: '#333',
                          marginBottom: '8px',
                          display: 'flex',
                          alignItems: 'center'
                        }}>
                          <svg style={{ width: '16px', height: '16px', marginRight: '10px', flexShrink: 0 }} fill="none" stroke="#1d4ed8" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          <a href={`mailto:${branch.email}`} style={{ color: '#1d4ed8', textDecoration: 'none' }}>
                            {branch.email}
                      </a>
                    </div>
                      )}
                      
                      {/* เวลาทำการ */}
                      {branch.hours && (
                        <div style={{ 
                          fontSize: '14px', 
                          color: '#666',
                          marginBottom: '4px',
                          display: 'flex',
                          alignItems: 'center'
                        }}>
                          <svg style={{ width: '16px', height: '16px', marginRight: '10px', flexShrink: 0 }} fill="none" stroke="#666" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>เปิดบริการ {branch.hours}</span>
                  </div>
                      )}
                      
                      {/* วันหยุด */}
                      {branch.closed && (
                        <div style={{ 
                          fontSize: '14px', 
                          color: '#dc2626',
                          display: 'flex',
                          alignItems: 'center'
                        }}>
                          <svg style={{ width: '16px', height: '16px', marginRight: '10px', flexShrink: 0 }} fill="none" stroke="#dc2626" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span>{branch.closed}</span>
                  </div>
                      )}
                      
                      {/* QR Code Google Maps */}
                      {branch.qrCode && (
                        <div style={{ 
                          marginTop: '15px',
                          paddingTop: '15px',
                          borderTop: '1px solid #e0e0e0',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center'
                        }}>
                          <div style={{ 
                            fontSize: '13px', 
                            color: '#666',
                            marginBottom: '10px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                          }}>
                            {/* Google Maps icon */}
                            <svg style={{ width: '18px', height: '18px' }} viewBox="0 0 24 24" fill="none">
                              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#EA4335"/>
                              <circle cx="12" cy="9" r="2.5" fill="#fff"/>
                            </svg>
                            สแกน QR Code เพื่อนำทางด้วย Google Maps
                </div>
                          <img 
                            src={branch.qrCode} 
                            alt={`QR Code แผนที่ ${branch.name}`}
                            style={{
                              width: '150px',
                              height: '150px',
                              borderRadius: '12px',
                              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                              border: '3px solid #4285F4'
                            }}
                          />
            </div>
                      )}
          </div>
                  ))}
        </div>
        </div>
            );
          }
          return null;
        })()}
      </div>

      {/* Mobile Modal - แสดงรายละเอียดสาขาเมื่อกดจังหวัด */}
      {isMobile && selectedProvinceMobile && (() => {
        // หาสาขาที่อยู่ในจังหวัดนี้
        const provinceBranches = [];
        panels.forEach(panel => {
          panel.branches.forEach(branch => {
            if (branch.provinceId === selectedProvinceMobile && branch.is_open !== false) {
              provinceBranches.push(branch);
            }
          });
        });

        if (provinceBranches.length === 0) {
          return null;
        }

        return (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            padding: '0',
          }}
          onClick={closeMobileModal}
          >
            <div 
              style={{
                background: '#ffffff',
                width: '100%',
                maxHeight: '80vh',
                borderTopLeftRadius: '20px',
                borderTopRightRadius: '20px',
                padding: '20px',
                overflowY: 'auto',
                boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.2)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
                paddingBottom: '15px',
                borderBottom: '2px solid #1d4ed8',
              }}>
                <h2 style={{
                  margin: 0,
                  color: '#1d4ed8',
                  fontSize: '20px',
                  fontWeight: '700',
                }}>
                  สาขาในจังหวัด {provinceBranches[0].city}
                </h2>
                <button
                  onClick={closeMobileModal}
                  style={{
                    background: '#ef4444',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '50%',
                    width: '36px',
                    height: '36px',
                    fontSize: '20px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                  }}
                >
                  ✕
                </button>
              </div>

              {/* Branch List */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}>
                {provinceBranches.map((branch, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: '#f9fafb',
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      padding: '16px',
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '12px',
                    }}>
                      <h3 style={{
                        margin: 0,
                        fontSize: '18px',
                        fontWeight: '700',
                        color: '#1e40af',
                      }}>
                        {branch.name}
                      </h3>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '600',
                        background: '#dcfce7',
                        color: '#16a34a',
                        border: '1px solid #86efac',
                      }}>
                        เปิด
                      </span>
                    </div>

                    {/* Phone */}
                    {branch.phone && (
                      <div style={{
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}>
                        <span style={{ fontSize: '16px' }}>📞</span>
                        <a
                          href={`tel:${branch.phone}`}
                          style={{
                            color: '#3b82f6',
                            textDecoration: 'none',
                            fontSize: '16px',
                            fontWeight: '600',
                          }}
                        >
                          {branch.phone}
                        </a>
                      </div>
                    )}

                    {/* Address */}
                    {branch.address && (
                      <div style={{
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '8px',
                      }}>
                        <span style={{ fontSize: '16px', marginTop: '2px' }}>📍</span>
                        <span style={{
                          color: '#64748b',
                          fontSize: '14px',
                          lineHeight: '1.5',
                        }}>
                          {branch.address}
                        </span>
                      </div>
                    )}

                    {/* Hours */}
                    {branch.hours && (
                      <div style={{
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}>
                        <span style={{ fontSize: '16px' }}>🕐</span>
                        <span style={{
                          color: '#64748b',
                          fontSize: '14px',
                        }}>
                          {branch.hours}
                        </span>
                      </div>
                    )}

                    {/* Closed */}
                    {branch.closed && (
                      <div style={{
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}>
                        <span style={{ fontSize: '16px' }}>🚫</span>
                        <span style={{
                          color: '#dc2626',
                          fontSize: '14px',
                        }}>
                          {branch.closed}
                        </span>
                      </div>
                    )}

                    {/* QR Code */}
                    {branch.qrCode && (
                      <div style={{
                        marginTop: '12px',
                        paddingTop: '12px',
                        borderTop: '1px solid #e5e7eb',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                      }}>
                        <div style={{
                          fontSize: '12px',
                          color: '#666',
                          marginBottom: '8px',
                          textAlign: 'center',
                        }}>
                          สแกน QR Code เพื่อนำทางด้วย Google Maps
                        </div>
                        <img
                          src={branch.qrCode}
                          alt={`QR Code ${branch.name}`}
                          style={{
                            width: '120px',
                            height: '120px',
                            borderRadius: '8px',
                            border: '2px solid #3b82f6',
                          }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default Branches;



