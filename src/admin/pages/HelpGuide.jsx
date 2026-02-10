/**
 * Help Guide Page
 * คู่มือการใช้งานระบบหลังบ้าน Happy MPM CMS
 * อัปเดตเป็นเว็บสมัยใหม่ (2024–2025)
 */

import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  LayoutDashboard,
  Monitor,
  Calendar,
  FileText,
  Mail,
  MessageCircle,
  Image,
  Users,
  Activity,
  Download,
  ChevronDown,
  ChevronRight,
  Search,
  Lightbulb,
  AlertCircle,
  CheckCircle,
  Play,
  Settings,
  ArrowUp,
  Menu,
} from 'lucide-react';
import './HelpGuide.css';

const HelpGuide = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedSections, setExpandedSections] = useState(['getting-started']);
  const [tocOpen, setTocOpen] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const expandAll = () => {
    setExpandedSections(guides.map(g => g.id));
  };

  const collapseAll = () => {
    setExpandedSections([]);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(`guide-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTocOpen(false);
  };

  // Back to top visibility
  React.useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const guides = [
    {
      id: 'getting-started',
      icon: Play,
      title: '🚀 เริ่มต้นใช้งาน',
      description: 'สิ่งที่ต้องรู้ก่อนเริ่มใช้งานระบบ',
      content: [
        {
          type: 'welcome',
          title: 'ยินดีต้อนรับสู่ Happy MPM CMS',
          text: 'ระบบจัดการเนื้อหาเว็บไซต์ที่ช่วยให้คุณสามารถแก้ไข เพิ่ม และลบเนื้อหาบนเว็บไซต์ได้ง่ายๆ โดยไม่ต้องมีความรู้ด้านการเขียนโค้ด'
        },
        {
          type: 'steps',
          title: '📝 ขั้นตอนการเข้าสู่ระบบ',
          items: [
            { step: 1, title: 'เปิดหน้าล็อกอิน', desc: 'ไปที่ URL ของหลังบ้าน เช่น yoursite.com/admin' },
            { step: 2, title: 'กรอกอีเมล', desc: 'ใส่อีเมลที่ได้รับจากผู้ดูแลระบบ' },
            { step: 3, title: 'กรอกรหัสผ่าน', desc: 'ใส่รหัสผ่านที่ได้รับ (ตรวจสอบตัวพิมพ์ใหญ่-เล็ก)' },
            { step: 4, title: 'กดปุ่ม "เข้าสู่ระบบ"', desc: 'รอสักครู่ ระบบจะพาคุณไปยังหน้า Dashboard' },
          ]
        },
        {
          type: 'feature',
          title: '🎯 ส่วนประกอบหลักของหน้าจอ',
          items: [
            '📌 Sidebar (แถบด้านซ้าย) - เมนูสำหรับเข้าถึงหน้าต่างๆ',
            '📌 Header (แถบด้านบน) - แสดงชื่อผู้ใช้ และปุ่มออกจากระบบ',
            '📌 Content Area (พื้นที่ตรงกลาง) - แสดงเนื้อหาของหน้าที่เลือก',
          ]
        },
        {
          type: 'roles',
          title: '👥 ระดับสิทธิ์ผู้ใช้งาน',
          items: [
            { role: 'Admin (ผู้ดูแลระบบ)', color: '#dc2626', perms: 'เข้าถึงได้ทุกฟังก์ชัน สามารถจัดการผู้ใช้อื่นได้' },
            { role: 'Editor (ผู้แก้ไข)', color: '#2563eb', perms: 'แก้ไขเนื้อหาได้ แต่ไม่สามารถจัดการผู้ใช้' },
            { role: 'Viewer (ผู้ชม)', color: '#6b7280', perms: 'ดูข้อมูลได้อย่างเดียว ไม่สามารถแก้ไข' },
          ]
        },
        {
          type: 'tip',
          text: 'หากลืมรหัสผ่าน กรุณาติดต่อผู้ดูแลระบบ (Admin) เพื่อรีเซ็ตรหัสผ่านใหม่'
        }
      ]
    },
    {
      id: 'dashboard',
      icon: LayoutDashboard,
      title: '📊 แดชบอร์ด',
      description: 'ภาพรวมของระบบและสถิติต่างๆ',
      content: [
        {
          type: 'info',
          text: 'แดชบอร์ดเป็นหน้าแรกที่คุณจะเห็นหลังล็อกอิน แสดงภาพรวมของระบบทั้งหมดในที่เดียว'
        },
        {
          type: 'feature',
          title: '📈 การ์ดสถิติที่แสดง',
          items: [
            '📰 จำนวนข่าวสาร - ข่าวทั้งหมดในระบบ',
            '🖼️ จำนวนไฟล์มีเดีย - รูปภาพและไฟล์ที่อัปโหลด',
            '👤 จำนวนผู้ใช้งาน - ผู้ใช้ที่มีสิทธิ์เข้าระบบ',
            '✉️ จำนวนข้อความ - ข้อความจากลูกค้าที่ยังไม่ได้อ่าน',
          ]
        },
        {
          type: 'steps',
          title: '🖱️ วิธีใช้งาน',
          items: [
            { step: 1, title: 'ดูภาพรวม', desc: 'ตัวเลขบนการ์ดจะอัปเดตอัตโนมัติ แสดงสถานะล่าสุด' },
            { step: 2, title: 'คลิกที่การ์ด', desc: 'กดที่การ์ดใดก็ได้เพื่อไปยังหน้าจัดการของส่วนนั้นโดยตรง' },
            { step: 3, title: 'ดูกิจกรรมล่าสุด', desc: 'เลื่อนลงมาดูรายการการแก้ไขล่าสุดในระบบ' },
          ]
        },
        {
          type: 'tip',
          text: 'เข้าดูแดชบอร์ดเป็นประจำเพื่อตรวจสอบว่ามีข้อความใหม่หรือมีอะไรต้องดำเนินการ'
        }
      ]
    },
    {
      id: 'live-editor',
      icon: Monitor,
      title: '✏️ Live Editor',
      description: 'แก้ไขเนื้อหาเว็บไซต์แบบเรียลไทม์',
      content: [
        {
          type: 'info',
          text: 'Live Editor เป็นเครื่องมือหลักในการแก้ไขเนื้อหาบนหน้าเว็บไซต์ คุณจะเห็นการเปลี่ยนแปลงทันทีในหน้าตัวอย่าง'
        },
        {
          type: 'layout',
          title: '🖥️ ส่วนประกอบหน้าจอ',
          items: [
            { area: 'ด้านซ้าย', desc: 'รายการ Section ที่แก้ไขได้ เช่น Hero, Products, Promotions' },
            { area: 'ตรงกลาง', desc: 'หน้าตัวอย่างเว็บไซต์ (Preview) แสดงผลแบบเรียลไทม์' },
            { area: 'ด้านขวา', desc: 'ฟอร์มแก้ไขเนื้อหาของ Section ที่เลือก' },
          ]
        },
        {
          type: 'steps',
          title: '📝 ขั้นตอนการแก้ไขเนื้อหา',
          items: [
            { step: 1, title: 'เลือก Section', desc: 'คลิกที่ชื่อ Section ในเมนูด้านซ้าย เช่น "Hero Section"' },
            { step: 2, title: 'ดู Preview', desc: 'หน้าตัวอย่างจะเลื่อนไปที่ Section นั้นโดยอัตโนมัติ' },
            { step: 3, title: 'เลือกภาษา', desc: 'เลือกภาษาที่ต้องการแก้ไข (TH, EN, ID, MS, AR)' },
            { step: 4, title: 'แก้ไขข้อความ', desc: 'พิมพ์ข้อความใหม่ในช่องทางด้านขวา' },
            { step: 5, title: 'กดบันทึก', desc: 'กดปุ่ม "บันทึก" สีเขียว เพื่อบันทึกการเปลี่ยนแปลง' },
          ]
        },
        {
          type: 'feature',
          title: '🌐 การแก้ไขหลายภาษา',
          items: [
            '🇹🇭 TH - ภาษาไทย (ภาษาหลัก)',
            '🇬🇧 EN - ภาษาอังกฤษ',
            '🇮🇩 ID - ภาษาอินโดนีเซีย',
            '🇲🇾 MS - ภาษามาเลย์',
            '🇸🇦 AR - ภาษาอาหรับ',
          ]
        },
        {
          type: 'steps',
          title: '⚙️ การตั้งค่า URL หน้าบ้าน (กรณี Preview ไม่แสดง)',
          items: [
            { step: 1, title: 'กดไอคอน ⚙️', desc: 'คลิกไอคอนฟันเฟืองที่มุมขวาบน' },
            { step: 2, title: 'กรอก URL', desc: 'ใส่ URL ของหน้าบ้าน เช่น http://localhost:3000 หรือ https://yoursite.com' },
            { step: 3, title: 'กดบันทึก', desc: 'กดปุ่มบันทึก URL' },
          ]
        },
        {
          type: 'warning',
          text: '⚠️ สำคัญ: กดปุ่ม "บันทึก" ทุกครั้งหลังแก้ไข มิฉะนั้นข้อมูลจะหายเมื่อออกจากหน้า'
        },
        {
          type: 'tip',
          text: 'ใช้ปุ่ม "รีเฟรช" ถ้าหน้าตัวอย่างไม่อัปเดต หลังจากบันทึกแล้ว'
        }
      ]
    },
    {
      id: 'calendar',
      icon: Calendar,
      title: '📅 ปฏิทินกิจกรรม',
      description: 'จัดการกิจกรรมและอีเวนต์ต่างๆ',
      content: [
        {
          type: 'info',
          text: 'ใช้สำหรับเพิ่ม แก้ไข และลบกิจกรรมที่จะแสดงในปฏิทินบนหน้าเว็บไซต์ เช่น งานอบรม งานสัมมนา โปรโมชั่น'
        },
        {
          type: 'steps',
          title: '➕ วิธีเพิ่มกิจกรรมใหม่',
          items: [
            { step: 1, title: 'คลิกที่วันที่', desc: 'คลิกตรงวันที่ที่ต้องการเพิ่มกิจกรรมบนปฏิทิน' },
            { step: 2, title: 'กรอกชื่อกิจกรรม', desc: 'พิมพ์ชื่อกิจกรรม เช่น "อบรมการขายออนไลน์"' },
            { step: 3, title: 'เลือกเวลา', desc: 'ตั้งเวลาเริ่มต้นและสิ้นสุดของกิจกรรม' },
            { step: 4, title: 'เลือกสี', desc: 'เลือกสีของกิจกรรมเพื่อแยกประเภท' },
            { step: 5, title: 'กรอกรายละเอียด', desc: 'ใส่รายละเอียดเพิ่มเติม (ถ้ามี)' },
            { step: 6, title: 'กดบันทึก', desc: 'กดปุ่ม "บันทึก" หรือ "เพิ่มกิจกรรม"' },
          ]
        },
        {
          type: 'steps',
          title: '✏️ วิธีแก้ไขกิจกรรม',
          items: [
            { step: 1, title: 'คลิกที่กิจกรรม', desc: 'คลิกบนกิจกรรมที่ต้องการแก้ไขบนปฏิทิน' },
            { step: 2, title: 'แก้ไขข้อมูล', desc: 'เปลี่ยนชื่อ เวลา หรือรายละเอียดตามต้องการ' },
            { step: 3, title: 'กดบันทึก', desc: 'กดปุ่มบันทึกเพื่อยืนยันการแก้ไข' },
          ]
        },
        {
          type: 'steps',
          title: '🗑️ วิธีลบกิจกรรม',
          items: [
            { step: 1, title: 'คลิกที่กิจกรรม', desc: 'คลิกบนกิจกรรมที่ต้องการลบ' },
            { step: 2, title: 'กดปุ่มลบ', desc: 'คลิกปุ่ม "ลบ" หรือไอคอนถังขยะ' },
            { step: 3, title: 'ยืนยัน', desc: 'กดยืนยันเพื่อลบกิจกรรม' },
          ]
        },
        {
          type: 'feature',
          title: '🎨 ความหมายของสีกิจกรรม (แนะนำ)',
          items: [
            '🔵 สีน้ำเงิน - งานอบรม/สัมมนา',
            '🟢 สีเขียว - โปรโมชั่น/ส่วนลด',
            '🔴 สีแดง - กิจกรรมสำคัญ/ด่วน',
            '🟡 สีเหลือง - ประกาศ/แจ้งเตือน',
            '🟣 สีม่วง - งานท่องเที่ยว/รางวัล',
          ]
        },
        {
          type: 'tip',
          text: 'ลากกิจกรรมไปวางวันอื่นเพื่อย้ายวันที่ได้โดยไม่ต้องแก้ไข'
        }
      ]
    },
    {
      id: 'news',
      icon: FileText,
      title: '📰 จัดการข่าวสาร',
      description: 'เพิ่ม แก้ไข และลบข่าวสารบนเว็บไซต์',
      content: [
        {
          type: 'info',
          text: 'จัดการข่าวสารและบทความทั้งหมดที่แสดงในส่วน "ข่าวสาร" บนหน้าเว็บไซต์'
        },
        {
          type: 'layout',
          title: '🖥️ ส่วนประกอบหน้าจอ',
          items: [
            { area: 'ด้านบน', desc: 'ปุ่ม "เพิ่มข่าวใหม่" และช่องค้นหา' },
            { area: 'ตรงกลาง', desc: 'รายการข่าวทั้งหมด แสดงเป็นตาราง' },
            { area: 'แต่ละแถว', desc: 'แสดงชื่อข่าว, วันที่, สถานะ, และปุ่มดำเนินการ' },
          ]
        },
        {
          type: 'steps',
          title: '➕ วิธีเพิ่มข่าวใหม่',
          items: [
            { step: 1, title: 'กดปุ่ม "เพิ่มข่าวใหม่"', desc: 'คลิกปุ่มสีน้ำเงินที่มุมขวาบน' },
            { step: 2, title: 'กรอกหัวข้อข่าว', desc: 'พิมพ์หัวข้อข่าวที่ต้องการ' },
            { step: 3, title: 'เลือกหมวดหมู่', desc: 'เลือกหมวดหมู่ เช่น Events, Business, Training' },
            { step: 4, title: 'อัปโหลดรูปภาพ', desc: 'คลิก "เลือกรูป" เพื่ออัปโหลดรูปปก (แนะนำขนาด 16:9)' },
            { step: 5, title: 'เขียนเนื้อหา', desc: 'พิมพ์เนื้อหาข่าวในช่อง "เนื้อหา"' },
            { step: 6, title: 'กดบันทึก', desc: 'กดปุ่ม "บันทึก" เพื่อเผยแพร่ข่าว' },
          ]
        },
        {
          type: 'steps',
          title: '✏️ วิธีแก้ไขข่าว',
          items: [
            { step: 1, title: 'หาข่าวที่ต้องการ', desc: 'ใช้ช่องค้นหา หรือเลื่อนหาในรายการ' },
            { step: 2, title: 'กดปุ่มแก้ไข', desc: 'คลิกไอคอนดินสอ ✏️ ที่แถวของข่าวนั้น' },
            { step: 3, title: 'แก้ไขข้อมูล', desc: 'เปลี่ยนหัวข้อ เนื้อหา หรือรูปภาพ' },
            { step: 4, title: 'กดบันทึก', desc: 'กดปุ่ม "บันทึก" เพื่อยืนยัน' },
          ]
        },
        {
          type: 'feature',
          title: '⚡ การจัดการสถานะข่าว',
          items: [
            '👁️ เปิด/ปิดการแสดง - คลิก Toggle เพื่อซ่อน/แสดงข่าวบนเว็บ',
            '⭐ ตั้งเป็นข่าวเด่น - คลิกดาว ⭐ เพื่อให้ข่าวแสดงตำแหน่งเด่น',
            '🗑️ ลบข่าว - คลิกถังขยะ 🗑️ และยืนยันการลบ',
          ]
        },
        {
          type: 'warning',
          text: '⚠️ ข่าวที่ลบแล้วจะไม่สามารถกู้คืนได้ กรุณาตรวจสอบให้แน่ใจก่อนลบ'
        },
        {
          type: 'tip',
          text: 'ใช้รูปภาพขนาด 1200x675 pixels (อัตราส่วน 16:9) เพื่อให้แสดงผลสวยงาม'
        }
      ]
    },
    {
      id: 'inbox',
      icon: Mail,
      title: '✉️ กล่องข้อความ',
      description: 'ดูข้อความติดต่อจากลูกค้า',
      content: [
        {
          type: 'info',
          text: 'รวมข้อความที่ลูกค้าส่งมาผ่านฟอร์ม "ติดต่อเรา" บนหน้าเว็บไซต์ คุณสามารถอ่านและจัดการสถานะได้ที่นี่'
        },
        {
          type: 'layout',
          title: '🖥️ ส่วนประกอบหน้าจอ',
          items: [
            { area: 'ด้านบน', desc: 'ตัวกรองสถานะ (ทั้งหมด, ยังไม่อ่าน, ตอบแล้ว, เก็บถาวร)' },
            { area: 'รายการข้อความ', desc: 'แสดงชื่อ, อีเมล, หัวข้อ, วันที่, และสถานะ' },
          ]
        },
        {
          type: 'steps',
          title: '📖 วิธีอ่านข้อความ',
          items: [
            { step: 1, title: 'คลิกที่ข้อความ', desc: 'คลิกแถวของข้อความที่ต้องการอ่าน' },
            { step: 2, title: 'อ่านรายละเอียด', desc: 'ดูชื่อ, อีเมล, เบอร์โทร, และเนื้อหาข้อความ' },
            { step: 3, title: 'ติดต่อกลับ', desc: 'ใช้ข้อมูลที่แสดงเพื่อติดต่อกลับลูกค้า' },
          ]
        },
        {
          type: 'feature',
          title: '🏷️ สถานะข้อความ',
          items: [
            '🔵 ยังไม่อ่าน - ข้อความใหม่ที่ยังไม่ได้เปิดอ่าน',
            '🟢 อ่านแล้ว - เปิดอ่านแล้ว แต่ยังไม่ได้ตอบ',
            '🟣 ตอบแล้ว - ติดต่อกลับลูกค้าเรียบร้อยแล้ว',
            '⚫ เก็บถาวร - จัดเก็บข้อความที่จัดการเสร็จแล้ว',
          ]
        },
        {
          type: 'steps',
          title: '🔄 วิธีเปลี่ยนสถานะ',
          items: [
            { step: 1, title: 'เปิดข้อความ', desc: 'คลิกที่ข้อความที่ต้องการ' },
            { step: 2, title: 'เลือกสถานะ', desc: 'คลิกปุ่ม "อ่านแล้ว", "ตอบแล้ว", หรือ "เก็บถาวร"' },
            { step: 3, title: 'ยืนยัน', desc: 'สถานะจะเปลี่ยนทันที' },
          ]
        },
        {
          type: 'warning',
          text: '⚠️ ควรตอบกลับข้อความลูกค้าภายใน 24 ชั่วโมงเพื่อสร้างความประทับใจ'
        },
        {
          type: 'tip',
          text: 'ใช้ตัวกรอง "ยังไม่อ่าน" เพื่อดูเฉพาะข้อความที่ต้องดำเนินการ'
        }
      ]
    },
    {
      id: 'chat',
      icon: MessageCircle,
      title: '💬 แชทลูกค้า',
      description: 'สนทนากับลูกค้าแบบเรียลไทม์',
      content: [
        {
          type: 'info',
          text: 'ระบบแชทสดสำหรับตอบคำถามลูกค้าที่กดเปิดแชทบนหน้าเว็บไซต์ ข้อความจะแสดงแบบเรียลไทม์'
        },
        {
          type: 'layout',
          title: '🖥️ ส่วนประกอบหน้าจอ',
          items: [
            { area: 'ด้านซ้าย', desc: 'รายการแชท (แยกเป็น แชทที่รอตอบ และ แชทที่ปิดแล้ว)' },
            { area: 'ด้านขวา', desc: 'พื้นที่สนทนา แสดงข้อความและช่องพิมพ์' },
          ]
        },
        {
          type: 'steps',
          title: '💬 วิธีตอบแชทลูกค้า',
          items: [
            { step: 1, title: 'เลือกแชท', desc: 'คลิกที่รายการแชทด้านซ้ายที่มีสถานะ "รอตอบ"' },
            { step: 2, title: 'อ่านข้อความ', desc: 'ดูข้อความที่ลูกค้าส่งมา' },
            { step: 3, title: 'พิมพ์ข้อความ', desc: 'พิมพ์คำตอบในช่องด้านล่าง' },
            { step: 4, title: 'กดส่ง', desc: 'กด Enter หรือคลิกปุ่ม "ส่ง"' },
            { step: 5, title: 'ปิดแชท', desc: 'กดปุ่ม "ปิดแชท" เมื่อสนทนาเสร็จ' },
          ]
        },
        {
          type: 'feature',
          title: '📊 สถานะแชท',
          items: [
            '🟢 Active (รอตอบ) - มีลูกค้ากำลังรอการตอบ',
            '⚫ Closed (ปิดแล้ว) - สนทนาจบแล้ว',
          ]
        },
        {
          type: 'tip',
          text: 'ข้อความจะอัปเดตแบบเรียลไทม์ ไม่ต้องรีเฟรชหน้า เปิดหน้านี้ค้างไว้เพื่อรอรับแชทใหม่'
        },
        {
          type: 'warning',
          text: '⚠️ หากปิดหน้าแชทแล้ว ลูกค้าจะต้องเริ่มแชทใหม่ กรุณาตอบให้เสร็จก่อนปิด'
        }
      ]
    },
    {
      id: 'media',
      icon: Image,
      title: '🖼️ ไฟล์มีเดีย',
      description: 'จัดการรูปภาพและไฟล์ต่างๆ',
      content: [
        {
          type: 'info',
          text: 'คลังเก็บรูปภาพและไฟล์ทั้งหมดที่ใช้ในเว็บไซต์ คุณสามารถอัปโหลด, ดู, และลบไฟล์ได้ที่นี่'
        },
        {
          type: 'layout',
          title: '🖥️ ส่วนประกอบหน้าจอ',
          items: [
            { area: 'ด้านบน', desc: 'ปุ่ม "อัปโหลดไฟล์" และช่องค้นหา' },
            { area: 'ตรงกลาง', desc: 'แสดงรูปภาพเป็น Grid (ตาราง)' },
          ]
        },
        {
          type: 'steps',
          title: '📤 วิธีอัปโหลดรูปภาพ',
          items: [
            { step: 1, title: 'กดปุ่ม "อัปโหลด"', desc: 'คลิกปุ่มอัปโหลดที่มุมขวาบน' },
            { step: 2, title: 'เลือกไฟล์', desc: 'เลือกรูปภาพจากคอมพิวเตอร์ (รองรับ JPG, PNG, GIF, WebP)' },
            { step: 3, title: 'รออัปโหลด', desc: 'รอจนกว่าแถบ Progress จะเต็ม 100%' },
            { step: 4, title: 'เสร็จสิ้น', desc: 'รูปภาพจะแสดงในคลังทันที' },
          ]
        },
        {
          type: 'steps',
          title: '📋 วิธีคัดลอก URL รูปภาพ',
          items: [
            { step: 1, title: 'คลิกที่รูป', desc: 'คลิกรูปภาพที่ต้องการ' },
            { step: 2, title: 'กดปุ่ม Copy URL', desc: 'คลิกปุ่ม "คัดลอก URL" หรือไอคอน 📋' },
            { step: 3, title: 'วาง URL', desc: 'URL จะถูกคัดลอกไป สามารถวางได้ทันที' },
          ]
        },
        {
          type: 'steps',
          title: '🗑️ วิธีลบรูปภาพ',
          items: [
            { step: 1, title: 'คลิกที่รูป', desc: 'คลิกรูปภาพที่ต้องการลบ' },
            { step: 2, title: 'กดปุ่มลบ', desc: 'คลิกปุ่ม "ลบ" หรือไอคอนถังขยะ 🗑️' },
            { step: 3, title: 'ยืนยัน', desc: 'กดยืนยันเพื่อลบรูปภาพ' },
          ]
        },
        {
          type: 'feature',
          title: '📁 ไฟล์ที่รองรับ',
          items: [
            '🖼️ JPG / JPEG - รูปภาพทั่วไป',
            '🖼️ PNG - รูปภาพที่ต้องการพื้นหลังโปร่งใส',
            '🎞️ GIF - ภาพเคลื่อนไหว',
            '🖼️ WebP - รูปภาพขนาดเล็ก โหลดเร็ว',
          ]
        },
        {
          type: 'warning',
          text: '⚠️ รูปภาพที่ลบแล้วจะไม่สามารถกู้คืนได้ และจะหายไปจากทุกที่ที่ใช้งานอยู่'
        },
        {
          type: 'tip',
          text: 'ใช้รูปภาพขนาดไม่เกิน 2MB เพื่อให้เว็บไซต์โหลดเร็ว บีบอัดรูปก่อนอัปโหลด'
        }
      ]
    },
    {
      id: 'users',
      icon: Users,
      title: '👥 ผู้ใช้งาน',
      description: 'จัดการผู้ใช้งานระบบ (เฉพาะ Admin)',
      content: [
        {
          type: 'admin-only',
          text: '🔒 หน้านี้เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น'
        },
        {
          type: 'info',
          text: 'จัดการผู้ใช้งานที่สามารถเข้าถึงระบบหลังบ้าน เพิ่ม แก้ไข Role หรือลบผู้ใช้ได้'
        },
        {
          type: 'steps',
          title: '➕ วิธีเพิ่มผู้ใช้ใหม่',
          items: [
            { step: 1, title: 'กดปุ่ม "เพิ่มผู้ใช้"', desc: 'คลิกปุ่มที่มุมขวาบน' },
            { step: 2, title: 'กรอกอีเมล', desc: 'ใส่อีเมลของผู้ใช้ใหม่' },
            { step: 3, title: 'กรอกรหัสผ่าน', desc: 'ตั้งรหัสผ่านเริ่มต้นให้ผู้ใช้' },
            { step: 4, title: 'เลือก Role', desc: 'เลือกระดับสิทธิ์ (Admin / Editor / Viewer)' },
            { step: 5, title: 'กดบันทึก', desc: 'กดปุ่มบันทึกเพื่อสร้างผู้ใช้' },
          ]
        },
        {
          type: 'steps',
          title: '🔄 วิธีเปลี่ยน Role ผู้ใช้',
          items: [
            { step: 1, title: 'หาผู้ใช้', desc: 'หาผู้ใช้ที่ต้องการในรายการ' },
            { step: 2, title: 'คลิก Dropdown', desc: 'คลิกที่ช่อง Role ของผู้ใช้นั้น' },
            { step: 3, title: 'เลือก Role ใหม่', desc: 'เลือก Admin, Editor, หรือ Viewer' },
            { step: 4, title: 'ยืนยัน', desc: 'Role จะเปลี่ยนทันที' },
          ]
        },
        {
          type: 'feature',
          title: '👥 รายละเอียดระดับสิทธิ์',
          items: [
            '🔴 Admin - ทำได้ทุกอย่าง: แก้ไขเนื้อหา, จัดการผู้ใช้, ดู Log, สำรองข้อมูล',
            '🔵 Editor - แก้ไขเนื้อหา, จัดการข่าว, ตอบแชท แต่จัดการผู้ใช้ไม่ได้',
            '⚫ Viewer - ดูข้อมูลทุกอย่างได้ แต่แก้ไขไม่ได้',
          ]
        },
        {
          type: 'warning',
          text: '⚠️ ระวังการลดสิทธิ์ตัวเอง หากเปลี่ยน Role ตัวเองเป็น Viewer จะไม่สามารถเปลี่ยนกลับได้เอง'
        },
        {
          type: 'tip',
          text: 'ควรมี Admin อย่างน้อย 2 คน เผื่อคนหนึ่งไม่สามารถเข้าระบบได้'
        }
      ]
    },
    {
      id: 'activity',
      icon: Activity,
      title: '📋 ประวัติการใช้งาน',
      description: 'ดู Log การใช้งานทั้งหมด (เฉพาะ Admin)',
      content: [
        {
          type: 'admin-only',
          text: '🔒 หน้านี้เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น'
        },
        {
          type: 'info',
          text: 'บันทึกการกระทำทั้งหมดของผู้ใช้ในระบบ ช่วยให้ตรวจสอบว่าใครทำอะไรเมื่อไหร่'
        },
        {
          type: 'feature',
          title: '📝 ข้อมูลที่บันทึก',
          items: [
            '🔐 Login - การเข้าสู่ระบบ',
            '🚪 Logout - การออกจากระบบ',
            '➕ Create - การสร้างข้อมูลใหม่',
            '✏️ Update - การแก้ไขข้อมูล',
            '🗑️ Delete - การลบข้อมูล',
            '📤 Export - การส่งออกข้อมูล',
          ]
        },
        {
          type: 'steps',
          title: '🔍 วิธีค้นหา Log',
          items: [
            { step: 1, title: 'เลือกตัวกรอง', desc: 'ใช้ Dropdown เพื่อกรองตามประเภทการกระทำ' },
            { step: 2, title: 'เลือกผู้ใช้', desc: 'กรองเฉพาะ Log ของผู้ใช้ที่ต้องการ' },
            { step: 3, title: 'ดูรายละเอียด', desc: 'คลิกที่ Log เพื่อดูรายละเอียดเพิ่มเติม' },
          ]
        },
        {
          type: 'tip',
          text: 'ตรวจสอบ Activity Log เป็นประจำเพื่อดูว่าระบบถูกใช้งานอย่างไร'
        }
      ]
    },
    {
      id: 'backup',
      icon: Download,
      title: '💾 สำรองข้อมูล',
      description: 'Export ข้อมูลเป็น JSON (เฉพาะ Admin)',
      content: [
        {
          type: 'admin-only',
          text: '🔒 หน้านี้เฉพาะผู้ดูแลระบบ (Admin) เท่านั้น'
        },
        {
          type: 'info',
          text: 'ส่งออกข้อมูลจากฐานข้อมูลเป็นไฟล์ JSON สำหรับสำรองข้อมูลหรือย้ายระบบ'
        },
        {
          type: 'steps',
          title: '📦 วิธี Export ข้อมูล',
          items: [
            { step: 1, title: 'เลือกตาราง', desc: 'ติ๊กเลือกตารางข้อมูลที่ต้องการ Export' },
            { step: 2, title: 'กดปุ่ม Export', desc: 'คลิกปุ่ม "Export" หรือ "ดาวน์โหลด"' },
            { step: 3, title: 'รอดาวน์โหลด', desc: 'ไฟล์ JSON จะถูกดาวน์โหลดอัตโนมัติ' },
            { step: 4, title: 'เก็บไฟล์ให้ปลอดภัย', desc: 'บันทึกไฟล์ไว้ในที่ปลอดภัย เช่น Google Drive' },
          ]
        },
        {
          type: 'feature',
          title: '📊 ตารางที่สามารถ Export ได้',
          items: [
            '📰 articles - ข่าวสารทั้งหมด',
            '📝 site_content - เนื้อหาเว็บไซต์',
            '📅 calendar_events - กิจกรรมในปฏิทิน',
            '✉️ contact_messages - ข้อความติดต่อ',
            '👥 profiles - ข้อมูลผู้ใช้',
          ]
        },
        {
          type: 'warning',
          text: '⚠️ ไฟล์ที่ Export อาจมีข้อมูลสำคัญ กรุณาเก็บรักษาอย่างปลอดภัย อย่าแชร์กับคนอื่น'
        },
        {
          type: 'tip',
          text: 'ควรสำรองข้อมูลเป็นประจำ อย่างน้อยสัปดาห์ละครั้ง หรือก่อนทำการเปลี่ยนแปลงครั้งใหญ่'
        }
      ]
    },
    {
      id: 'troubleshooting',
      icon: Settings,
      title: '🔧 แก้ไขปัญหาเบื้องต้น',
      description: 'วิธีแก้ปัญหาที่พบบ่อย',
      content: [
        {
          type: 'info',
          text: 'รวบรวมปัญหาที่พบบ่อยและวิธีแก้ไขเบื้องต้น'
        },
        {
          type: 'faq',
          title: '❓ ล็อกอินไม่ได้',
          answer: [
            '1. ตรวจสอบว่าพิมพ์อีเมลถูกต้อง',
            '2. ตรวจสอบ Caps Lock (ตัวพิมพ์ใหญ่)',
            '3. ลองกด "ลืมรหัสผ่าน" เพื่อรีเซ็ต',
            '4. ติดต่อ Admin หากยังไม่ได้'
          ]
        },
        {
          type: 'faq',
          title: '❓ Live Editor ไม่แสดง Preview',
          answer: [
            '1. ตรวจสอบว่าหน้าบ้านเปิดอยู่หรือไม่',
            '2. กดไอคอน ⚙️ เพื่อกรอก URL หน้าบ้านเอง',
            '3. ลองรีเฟรชหน้าใหม่',
            '4. เปิด Browser Console (F12) เพื่อดู Error'
          ]
        },
        {
          type: 'faq',
          title: '❓ บันทึกแล้วแต่ข้อมูลไม่เปลี่ยน',
          answer: [
            '1. รอสักครู่แล้ว Refresh หน้าเว็บ',
            '2. ลอง Clear Cache ของ Browser (Ctrl+Shift+R)',
            '3. ตรวจสอบว่ากดปุ่ม "บันทึก" จริงหรือไม่',
            '4. ดูว่ามีข้อความ Error แสดงหรือไม่'
          ]
        },
        {
          type: 'faq',
          title: '❓ อัปโหลดรูปไม่ได้',
          answer: [
            '1. ตรวจสอบขนาดไฟล์ (ไม่เกิน 5MB)',
            '2. ตรวจสอบนามสกุลไฟล์ (JPG, PNG, GIF, WebP)',
            '3. ลองใช้รูปอื่นหรือบีบอัดรูปก่อน',
            '4. ตรวจสอบการเชื่อมต่ออินเทอร์เน็ต'
          ]
        },
        {
          type: 'faq',
          title: '❓ แชทลูกค้าไม่แสดง',
          answer: [
            '1. รีเฟรชหน้าแชท',
            '2. ตรวจสอบว่ามีแชทใหม่จริงหรือไม่',
            '3. ตรวจสอบการเชื่อมต่อ Supabase',
            '4. ลองออกจากระบบแล้วล็อกอินใหม่'
          ]
        },
        {
          type: 'tip',
          text: 'หากแก้ไขไม่ได้ กรุณาถ่าย Screenshot ของ Error และติดต่อทีมซัพพอร์ต'
        }
      ]
    }
  ];

  const filteredGuides = useMemo(() => 
    guides.filter(guide => 
      guide.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      guide.description.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [searchTerm]
  );

  const renderContent = (content) => {
    return content.map((item, index) => {
      switch (item.type) {
        case 'welcome':
          return (
            <div key={index} className="guide-welcome">
              <h4>{item.title}</h4>
              <p>{item.text}</p>
            </div>
          );
        case 'info':
          return (
            <div key={index} className="guide-info">
              <AlertCircle size={16} />
              <p>{item.text}</p>
            </div>
          );
        case 'admin-only':
          return (
            <div key={index} className="guide-admin-only">
              <Users size={16} />
              <p>{item.text}</p>
            </div>
          );
        case 'feature':
          return (
            <div key={index} className="guide-feature">
              <h4>{item.title}</h4>
              <ul>
                {item.items.map((listItem, i) => (
                  <li key={i}>
                    <CheckCircle size={14} />
                    <span>{listItem}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        case 'steps':
          return (
            <div key={index} className="guide-steps">
              <h4>{item.title}</h4>
              <div className="steps-list">
                {item.items.map((step, i) => (
                  <div key={i} className="step-item">
                    <div className="step-number">{step.step}</div>
                    <div className="step-content">
                      <strong>{step.title}</strong>
                      <span>{step.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        case 'layout':
          return (
            <div key={index} className="guide-layout">
              <h4>{item.title}</h4>
              <div className="layout-list">
                {item.items.map((area, i) => (
                  <div key={i} className="layout-item">
                    <div className="layout-area">{area.area}</div>
                    <div className="layout-desc">{area.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        case 'roles':
          return (
            <div key={index} className="guide-roles">
              <h4>{item.title}</h4>
              <div className="roles-list">
                {item.items.map((role, i) => (
                  <div key={i} className="role-item" style={{ borderLeftColor: role.color }}>
                    <strong>{role.role}</strong>
                    <span>{role.perms}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        case 'faq':
          return (
            <div key={index} className="guide-faq">
              <h4>{item.title}</h4>
              <ul>
                {item.answer.map((ans, i) => (
                  <li key={i}>{ans}</li>
                ))}
              </ul>
            </div>
          );
        case 'tip':
          return (
            <div key={index} className="guide-tip">
              <Lightbulb size={16} />
              <p><strong>💡 Tip:</strong> {item.text}</p>
            </div>
          );
        case 'warning':
          return (
            <div key={index} className="guide-warning">
              <AlertCircle size={16} />
              <p>{item.text}</p>
            </div>
          );
        default:
          return null;
      }
    });
  };

  return (
    <div className="help-guide-page">
      {/* Hero */}
      <header className="help-guide-hero" role="banner">
        <div className="hero-inner">
          <div className="hero-badge">คู่มือระบบหลังบ้าน</div>
          <h1 className="hero-title">
            <BookOpen size={36} aria-hidden />
            คู่มือการใช้งาน
          </h1>
          <p className="hero-desc">คู่มือฉบับสมบูรณ์สำหรับ Happy MPM CMS — เริ่มต้นได้ทันที</p>
          <div className="hero-actions">
            <label className="search-wrap" htmlFor="help-search">
              <Search size={20} aria-hidden />
              <input
                id="help-search"
                type="search"
                placeholder="ค้นหาหัวข้อ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
                autoComplete="off"
                aria-label="ค้นหาคู่มือ"
              />
            </label>
            <div className="expand-buttons">
              <button type="button" onClick={expandAll} className="btn-expand">เปิดทั้งหมด</button>
              <button type="button" onClick={collapseAll} className="btn-collapse">ปิดทั้งหมด</button>
            </div>
          </div>
        </div>
      </header>

      <div className="help-guide-body">
        {/* Sticky TOC */}
        <aside className={`help-guide-toc ${tocOpen ? 'toc-open' : ''}`} aria-label="สารบัญ">
          <button
            type="button"
            className="toc-toggle"
            onClick={() => setTocOpen(v => !v)}
            aria-expanded={tocOpen}
            aria-controls="toc-list"
          >
            <Menu size={20} />
            <span>สารบัญ</span>
          </button>
          <nav id="toc-list" className="toc-nav">
            {filteredGuides.map((guide) => (
              <button
                key={guide.id}
                type="button"
                className="toc-link"
                onClick={() => scrollToSection(guide.id)}
              >
                {guide.title}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <main className="help-guide-main" id="help-main">
          {filteredGuides.map((guide) => {
            const Icon = guide.icon;
            const isExpanded = expandedSections.includes(guide.id);
            return (
              <section
                key={guide.id}
                id={`guide-${guide.id}`}
                className={`guide-section ${isExpanded ? 'expanded' : ''}`}
                aria-expanded={isExpanded}
              >
                <button
                  type="button"
                  className="guide-section-header"
                  onClick={() => toggleSection(guide.id)}
                  aria-controls={`guide-content-${guide.id}`}
                  aria-expanded={isExpanded}
                >
                  <div className="guide-title">
                    <span className="guide-icon" aria-hidden>
                      <Icon size={24} />
                    </span>
                    <span className="guide-title-text">
                      <strong>{guide.title}</strong>
                      <span className="guide-desc">{guide.description}</span>
                    </span>
                  </div>
                  <span className="guide-chevron" aria-hidden>
                    {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                  </span>
                </button>
                <div
                  id={`guide-content-${guide.id}`}
                  className="guide-section-content"
                  role="region"
                  aria-hidden={!isExpanded}
                >
                  {renderContent(guide.content)}
                </div>
              </section>
            );
          })}

          {filteredGuides.length === 0 && (
            <div className="no-results" role="status">
              <Search size={48} aria-hidden />
              <p>ไม่พบหัวข้อที่ค้นหา ลองคำอื่นดู</p>
            </div>
          )}
        </main>
      </div>

      {/* Footer CTA */}
      <footer className="help-guide-footer" role="contentinfo">
        <div className="footer-inner">
          <h2 className="footer-title">ต้องการความช่วยเหลือเพิ่มเติม?</h2>
          <p className="footer-desc">ติดต่อทีมสนับสนุนได้ที่</p>
          <div className="contact-options">
            <a href="mailto:support@happympm.com" className="contact-item">
              <Mail size={20} aria-hidden />
              <span>support@happympm.com</span>
            </a>
            <span className="contact-item contact-line">
              <MessageCircle size={20} aria-hidden />
              <span>Line: @happympm</span>
            </span>
          </div>
        </div>
      </footer>

      {/* Back to top */}
      {showBackTop && (
        <button
          type="button"
          className="back-to-top"
          onClick={scrollToTop}
          aria-label="กลับขึ้นด้านบน"
        >
          <ArrowUp size={22} aria-hidden />
        </button>
      )}
    </div>
  );
};

export default HelpGuide;
