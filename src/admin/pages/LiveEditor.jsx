/**
 * Live Visual Editor
 * Happy MPM CMS
 * 
 * แก้ไขหน้าบ้านแบบ Visual - เห็นหน้าจริงและคลิกเลือก section มาแก้ไข
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  Edit3,
  Save,
  X,
  Monitor,
  Tablet,
  Smartphone,
  RefreshCw,
  ChevronRight,
  Settings,
  Layers,
  Check,
  AlertCircle,
  Globe,
  ChevronDown,
  Search,
  Plus,
  Trash2,
  EyeOff,
} from 'lucide-react';
import { getAllHomeContent, getSectionContent, updateContent } from '../../lib/api/content';
import { supabase } from '../../lib/supabase';
import HeroEditor from '../components/HeroEditor';
import ProductsEditor from '../components/ProductsEditor';
import PromotionsEditor from '../components/PromotionsEditor';
import KnowledgeBaseEditor from '../components/KnowledgeBaseEditor';
import TravelRewardsEditor from '../components/TravelRewardsEditor';
import NewsArticlesEditor from '../components/NewsArticlesEditor';
import BusinessToolsEditor from '../components/BusinessToolsEditor';
import CalendarEditor from '../components/CalendarEditor';
import './LiveEditor.css';

// Define available pages (ใช้ path ที่ตรงกับ routes จริงเท่านั้น)
const PAGES = [
  // ==================== ใส่ URL เอง ====================
  { 
    id: 'custom-url', 
    name: 'ใส่ URL เอง', 
    path: '', 
    icon: '🔗',
    category: 'custom',
    isCustom: true,
  },
  // ==================== หน้าแรก ====================
  { 
    id: 'home', 
    name: 'หน้าแรก', 
    path: '/', 
    icon: '🏠',
    isDefault: true,
    category: 'main',
  },
  // ==================== สินค้า ====================
  { 
    id: 'products', 
    name: 'สินค้า', 
    path: '/#products', 
    icon: '📦',
    category: 'section',
    note: 'Section บนหน้าแรก',
  },
  // ==================== โปรโมชั่น ====================
  { 
    id: 'all-promotions', 
    name: 'โปรโมชั่น', 
    path: '/all-promotions', 
    icon: '🎁',
    category: 'page',
  },
  // ==================== คลังความรู้ ====================
  { 
    id: 'knowledge-all', 
    name: 'คลังความรู้', 
    path: '/knowledge-base/all', 
    icon: '📚',
    category: 'page',
  },
  // ==================== รางวัลการเดินทาง ====================
  { 
    id: 'travel-rewards', 
    name: 'รางวัลการเดินทาง', 
    path: '/#travel-rewards', 
    icon: '✈️',
    category: 'section',
    note: 'Section บนหน้าแรก',
  },
  // ==================== ร่วมธุรกิจ ====================
  { 
    id: 'join-business', 
    name: 'ร่วมธุรกิจ', 
    path: '/join-our-business', 
    icon: '🤝',
    category: 'page',
  },
  // ==================== ข่าวสาร ====================
  { 
    id: 'all-news', 
    name: 'ข่าวสาร', 
    path: '/all-news', 
    icon: '📰',
    category: 'page',
  },
  // ==================== เกี่ยวกับเรา ====================
  { 
    id: 'about', 
    name: 'เกี่ยวกับเรา', 
    path: '/about', 
    icon: '🏢',
    category: 'page',
  },
  // ==================== ประวัติ ====================
  { 
    id: 'history', 
    name: 'ประวัติ', 
    path: '/history', 
    icon: '📜',
    category: 'page',
  },
  // ==================== วิสัยทัศน์ ====================
  { 
    id: 'vision', 
    name: 'วิสัยทัศน์', 
    path: '/vision', 
    icon: '🎯',
    category: 'page',
  },
  // ==================== เกียรติรางวัล ====================
  { 
    id: 'awards', 
    name: 'เกียรติรางวัล', 
    path: '/awards', 
    icon: '🏆',
    category: 'page',
  },
  // ==================== ทีมผู้บริหาร ====================
  { 
    id: 'executive', 
    name: 'ทีมผู้บริหาร', 
    path: '/executive', 
    icon: '👔',
    category: 'page',
  },
  // ==================== ปฏิทินกิจกรรม ====================
  { 
    id: 'calendar', 
    name: 'ปฏิทินกิจกรรม', 
    path: '/calendar-of-events', 
    icon: '📅',
    category: 'page',
  },
  // ==================== สาขา ====================
  { 
    id: 'branches', 
    name: 'สาขา', 
    path: '/branches', 
    icon: '📍',
    category: 'page',
  },
  // ==================== กิจกรรมเพื่อสังคม ====================
  { 
    id: 'social-activity', 
    name: 'กิจกรรมเพื่อสังคม', 
    path: '/social-activity', 
    icon: '❤️',
    category: 'page',
  },
  // ==================== รายละเอียดกิจกรรมเพื่อสังคม ====================
  { 
    id: 'social-activity-detail', 
    name: 'รายละเอียดกิจกรรมเพื่อสังคม', 
    path: '/social-activity/1', 
    icon: '📋',
    category: 'page',
    note: 'ตัวอย่าง: /social-activity/1',
  },
  // ==================== รายละเอียดข่าว ====================
  { 
    id: 'news-article-detail', 
    name: 'รายละเอียดข่าว', 
    path: '/news-article/1', 
    icon: '📄',
    category: 'page',
    note: 'ตัวอย่าง: /news-article/1',
  },
  // ==================== รายละเอียดบทความความรู้ ====================
  { 
    id: 'knowledge-base-detail', 
    name: 'รายละเอียดบทความความรู้', 
    path: '/knowledge-base/example', 
    icon: '📖',
    category: 'page',
    note: 'ตัวอย่าง: /knowledge-base/example',
  },
  // ==================== เครื่องมือธุรกิจ ====================
  { 
    id: 'business-tool-detail', 
    name: 'เครื่องมือธุรกิจ', 
    path: '/business-tool/1', 
    icon: '🛠️',
    category: 'page',
    note: 'ตัวอย่าง: /business-tool/1 (1-6)',
  },
];

// Define sections for each page (sections ที่แก้ไขได้ในแต่ละหน้า)
// ใช้ section_id ที่เฉพาะเจาะจงสำหรับแต่ละหน้า เช่น 'hero-history', 'hero-vision'
const PAGE_SECTIONS = {
  // หน้าแรก - แสดงทุก sections
  home: ['hero', 'products', 'promotions', 'knowledge-base', 'travel-rewards', 'join-business', 'news-articles', 'business-tools', 'contact-us', 'footer'],
  // Sections บนหน้าแรก
  products: ['hero', 'products'],
  'travel-rewards': ['hero', 'travel-rewards'],
  // หน้าแยก - ใช้ hero section ร่วมกัน แต่สามารถแก้ไขได้แยกกัน
  'all-promotions': ['hero', 'promotions'],
  'knowledge-all': ['hero', 'knowledge-base'],
  'join-business': ['hero', 'join-business'],
  'all-news': ['hero', 'news-articles'],
  // หน้าประวัติ - ใช้ hero section ที่เฉพาะเจาะจง
  history: ['hero-history', 'history-content'],
  vision: ['hero-vision', 'vision-content'],
  awards: ['hero-awards', 'awards-content', 'awards'],
  executive: ['hero-executive', 'executive-content'],
  calendar: ['hero', 'calendar-events'],
  branches: ['hero', 'contact-us'],
  // หน้าที่ยังไม่มี
  'social-activity': ['hero-social-activity', 'social-activity-content'],
  'social-activity-detail': ['hero-social-activity-detail'],
  'news-article-detail': ['hero-news-detail'],
  'knowledge-base-detail': ['hero-knowledge-detail'],
  'business-tool-detail': ['hero-business-tool-detail'],
};

// Define editable sections (all available)
const SECTIONS = [
  { 
    id: 'hero', 
    name: 'Hero Banner', 
    icon: '🎬', 
    description: 'Video และข้อความหน้าแรก',
    fields: [
      { key: 'video_url', label: 'Video URL', type: 'text', placeholder: '/hero.mp4' },
      { key: 'title', label: 'หัวข้อหลัก', type: 'text', placeholder: 'Happy MPM' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'เราพัฒนาชีวิต...' },
    ]
  },
  { 
    id: 'products', 
    name: 'Products', 
    icon: '📦', 
    description: 'หัวข้อส่วนสินค้า',
    fields: [
      { key: 'title', label: 'หัวข้อ', type: 'text', placeholder: 'สินค้าคุณภาพ' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'ผลิตภัณฑ์ที่ได้รับการรับรอง...' },
    ]
  },
  { 
    id: 'promotions', 
    name: 'Promotions', 
    icon: '🎁', 
    description: 'โปรโมชั่นและข้อเสนอพิเศษ',
    fields: [
      { key: 'title', label: 'หัวข้อ', type: 'text', placeholder: 'โปรโมชั่นพิเศษ' },
      { key: 'view_all_text', label: 'ข้อความลิงก์', type: 'text', placeholder: 'ดูทั้งหมด' },
    ]
  },
  { 
    id: 'knowledge-base', 
    name: 'บทความ คลังความรู้', 
    icon: '📚', 
    description: 'บทความความรู้ด้านสุขภาพ',
    fields: [
      { key: 'title', label: 'หัวข้อ', type: 'text', placeholder: 'บทความ คลังความรู้' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'เรียนรู้เพิ่มเติม...' },
      { key: 'view_all_text', label: 'ข้อความลิงก์', type: 'text', placeholder: 'ดูทั้งหมด' },
    ]
  },
  { 
    id: 'travel-rewards', 
    name: 'รางวัลการเดินทาง', 
    icon: '✈️', 
    description: 'รางวัลและโปรแกรมธุรกิจ',
    fields: [
      { key: 'title', label: 'หัวข้อ', type: 'text', placeholder: 'รางวัลการเดินทาง' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'สร้างอนาคตความสำเร็จ...' },
      { key: 'view_all_text', label: 'ข้อความลิงก์', type: 'text', placeholder: 'ดูทั้งหมด' },
    ]
  },
  { 
    id: 'join-business', 
    name: 'Join Business', 
    icon: '🤝', 
    description: 'ร่วมธุรกิจกับเรา',
    fields: [
      { key: 'title', label: 'หัวข้อ', type: 'text', placeholder: 'ร่วมธุรกิจกับเรา' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'โอกาสทางธุรกิจที่ดีที่สุด' },
      { key: 'view_all_text', label: 'ข้อความลิงก์', type: 'text', placeholder: 'ดูทั้งหมด' },
    ]
  },
  { 
    id: 'news-articles', 
    name: 'News & Articles', 
    icon: '📰', 
    description: 'ข่าวสารและบทความ',
    fields: [
      { key: 'title', label: 'หัวข้อ', type: 'text', placeholder: 'ข่าวสารและบทความ' },
      { key: 'view_all_text', label: 'ข้อความลิงก์', type: 'text', placeholder: 'ดูทั้งหมด' },
    ]
  },
  { 
    id: 'business-tools', 
    name: 'Business Tools', 
    icon: '🛠️', 
    description: 'เครื่องมือธุรกิจ',
    fields: [
      { key: 'title', label: 'หัวข้อ', type: 'text', placeholder: 'เครื่องมือธุรกิจ' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'เครื่องมือที่ช่วยให้ธุรกิจเติบโต' },
    ]
  },
  { 
    id: 'contact-us', 
    name: 'Contact Us', 
    icon: '📞', 
    description: 'ข้อมูลติดต่อ',
    fields: [
      { key: 'title', label: 'หัวข้อ', type: 'text', placeholder: 'ติดต่อเรา' },
      { key: 'phone', label: 'เบอร์โทรศัพท์', type: 'text', placeholder: '02-xxx-xxxx' },
      { key: 'email', label: 'อีเมล', type: 'text', placeholder: 'info@example.com' },
      { key: 'address', label: 'ที่อยู่', type: 'textarea', placeholder: 'ที่อยู่บริษัท...' },
      { key: 'business_hours', label: 'เวลาทำการ', type: 'text', placeholder: '09.00 - 18.00 น.' },
    ]
  },
  { 
    id: 'footer', 
    name: 'Footer', 
    icon: '📋', 
    description: 'ส่วนท้ายเว็บไซต์',
    fields: [
      { key: 'copyright', label: 'ข้อความลิขสิทธิ์', type: 'text', placeholder: '© 2024 Happy MPM...' },
    ]
  },
  { 
    id: 'calendar-events', 
    name: 'Calendar Events', 
    icon: '📅', 
    description: 'จัดการปฏิทินกิจกรรม',
    hasCustomEditor: true, // Uses custom editor component
    fields: []
  },
  // ==================== Hero Sections สำหรับหน้าต่างๆ ====================
  { 
    id: 'hero-history', 
    name: 'Hero - ประวัติ', 
    icon: '📜', 
    description: 'Hero section หน้าประวัติ',
    fields: [
      { key: 'title', label: 'หัวข้อหลัก', type: 'text', placeholder: 'Our History' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'The 25+ years journey...' },
      { key: 'background_image', label: 'รูปพื้นหลัง', type: 'text', placeholder: '/images/about.jpg' },
    ]
  },
  { 
    id: 'hero-vision', 
    name: 'Hero - วิสัยทัศน์', 
    icon: '🎯', 
    description: 'Hero section หน้าวิสัยทัศน์',
    fields: [
      { key: 'title', label: 'หัวข้อหลัก', type: 'text', placeholder: 'Vision & Mission' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'We develop lives...' },
      { key: 'background_image', label: 'รูปพื้นหลัง', type: 'text', placeholder: '/images/about.jpg' },
    ]
  },
  { 
    id: 'hero-awards', 
    name: 'Hero - เกียรติรางวัล', 
    icon: '🏆', 
    description: 'Hero section หน้าเกียรติรางวัล',
    fields: [
      { key: 'title', label: 'หัวข้อหลัก', type: 'text', placeholder: 'Awards & Recognition' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'การยอมรับความมุ่งมั่น...' },
      { key: 'background_image', label: 'รูปพื้นหลัง', type: 'text', placeholder: '/images/about.jpg' },
    ]
  },
  { 
    id: 'hero-executive', 
    name: 'Hero - ทีมผู้บริหาร', 
    icon: '👔', 
    description: 'Hero section หน้าทีมผู้บริหาร',
    fields: [
      { key: 'title', label: 'หัวข้อหลัก', type: 'text', placeholder: 'Executive Team' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'ทีมผู้บริหารของเรา...' },
      { key: 'background_image', label: 'รูปพื้นหลัง', type: 'text', placeholder: '/images/about.jpg' },
    ]
  },
  { 
    id: 'hero-social-activity', 
    name: 'Hero - กิจกรรมเพื่อสังคม', 
    icon: '❤️', 
    description: 'Hero section หน้ากิจกรรมเพื่อสังคม',
    fields: [
      { key: 'title', label: 'หัวข้อหลัก', type: 'text', placeholder: 'Social Activities' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'กิจกรรมเพื่อสังคม...' },
      { key: 'background_image', label: 'รูปพื้นหลัง', type: 'text', placeholder: '/images/about.jpg' },
    ]
  },
  { 
    id: 'hero-social-activity-detail', 
    name: 'Hero - รายละเอียดกิจกรรม', 
    icon: '📋', 
    description: 'Hero section หน้ารายละเอียดกิจกรรม',
    fields: [
      { key: 'title', label: 'หัวข้อหลัก', type: 'text', placeholder: 'Activity Title' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'Activity Description' },
      { key: 'background_image', label: 'รูปพื้นหลัง', type: 'text', placeholder: '/images/activity.jpg' },
    ]
  },
  { 
    id: 'hero-news-detail', 
    name: 'Hero - รายละเอียดข่าว', 
    icon: '📄', 
    description: 'Hero section หน้ารายละเอียดข่าว',
    fields: [
      { key: 'title', label: 'หัวข้อหลัก', type: 'text', placeholder: 'News Title' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'News Description' },
      { key: 'background_image', label: 'รูปพื้นหลัง', type: 'text', placeholder: '/images/news.jpg' },
    ]
  },
  { 
    id: 'hero-knowledge-detail', 
    name: 'Hero - รายละเอียดบทความ', 
    icon: '📖', 
    description: 'Hero section หน้ารายละเอียดบทความ',
    fields: [
      { key: 'title', label: 'หัวข้อหลัก', type: 'text', placeholder: 'Article Title' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'Article Description' },
      { key: 'background_image', label: 'รูปพื้นหลัง', type: 'text', placeholder: '/images/article.jpg' },
    ]
  },
  { 
    id: 'hero-business-tool-detail', 
    name: 'Hero - เครื่องมือธุรกิจ', 
    icon: '🛠️', 
    description: 'Hero section หน้าเครื่องมือธุรกิจ',
    fields: [
      { key: 'title', label: 'หัวข้อหลัก', type: 'text', placeholder: 'Business Tool Title' },
      { key: 'subtitle', label: 'คำบรรยาย', type: 'textarea', placeholder: 'Business Tool Description' },
      { key: 'background_image', label: 'รูปพื้นหลัง', type: 'text', placeholder: '/images/business.jpg' },
    ]
  },
  // ==================== Content Sections สำหรับหน้าต่างๆ ====================
  { 
    id: 'history-content', 
    name: 'เนื้อหา - ประวัติ', 
    icon: '📝', 
    description: 'เนื้อหาหน้าประวัติ',
    fields: [
      { key: 'foundation_title', label: 'หัวข้อ: การก่อตั้ง', type: 'text', placeholder: 'Company Foundation' },
      { key: 'foundation_date', label: 'วันที่ก่อตั้ง', type: 'text', placeholder: 'June 10, 1999' },
      { key: 'foundation_text1', label: 'ข้อความ 1', type: 'textarea', placeholder: 'Happy MPM was founded...' },
      { key: 'foundation_text2', label: 'ข้อความ 2', type: 'textarea', placeholder: 'The company policy...' },
    ]
  },
  { 
    id: 'vision-content', 
    name: 'เนื้อหา - วิสัยทัศน์', 
    icon: '📝', 
    description: 'เนื้อหาหน้าวิสัยทัศน์',
    fields: [
      { key: 'vision_title', label: 'หัวข้อ: วิสัยทัศน์', type: 'text', placeholder: 'Vision' },
      { key: 'vision_quote', label: 'คำคม', type: 'textarea', placeholder: 'We develop lives...' },
      { key: 'vision_text', label: 'ข้อความ', type: 'textarea', placeholder: 'Vision serves as a compass...' },
      { key: 'mission_title', label: 'หัวข้อ: พันธกิจ', type: 'text', placeholder: 'Mission' },
      { key: 'mission_text', label: 'ข้อความ', type: 'textarea', placeholder: 'Our mission is...' },
    ]
  },
  { 
    id: 'awards-content', 
    name: 'เนื้อหา - เกียรติรางวัล', 
    icon: '📝', 
    description: 'เนื้อหาหน้าเกียรติรางวัล',
    fields: [
      { key: 'intro_text', label: 'ข้อความแนะนำ', type: 'textarea', placeholder: 'รางวัลและการยอมรับ...' },
      { key: 'featured_title', label: 'หัวข้อรางวัลเด่น', type: 'text', placeholder: 'รางวัลนวัตกรรมผลิตภัณฑ์ดีเด่น' },
      { key: 'featured_desc1', label: 'คำบรรยายรางวัลเด่น 1', type: 'textarea', placeholder: 'กลุ่มผลิตภัณฑ์เซอร์นิติน...' },
      { key: 'featured_desc2', label: 'คำบรรยายรางวัลเด่น 2', type: 'textarea', placeholder: 'ผลิตภัณฑ์เพื่อสุขภาพ...' },
      { key: 'major_awards_title', label: 'หัวข้อรายการรางวัล', type: 'text', placeholder: 'รางวัลและการยอมรับหลักของเรา' },
      { key: 'closing_text', label: 'ข้อความปิดท้าย', type: 'textarea', placeholder: 'ด้วยการบริหารที่มีประสบการณ์...' },
      { key: 'closing_note', label: 'หมายเหตุปิดท้าย', type: 'textarea', placeholder: 'เหล่านี้คือรางวัลหลักของเรา...' },
      { key: 'back_to_about', label: 'ปุ่มกลับ', type: 'text', placeholder: '← กลับไปหน้าเกี่ยวกับ' },
    ]
  },
  { 
    id: 'executive-content', 
    name: 'เนื้อหา - ทีมผู้บริหาร', 
    icon: '📝', 
    description: 'เนื้อหาหน้าทีมผู้บริหาร',
    fields: [
      { key: 'intro_text', label: 'ข้อความแนะนำ', type: 'textarea', placeholder: 'ทีมผู้บริหารของเรา...' },
    ]
  },
  { 
    id: 'social-activity-content', 
    name: 'เนื้อหา - กิจกรรมเพื่อสังคม', 
    icon: '📝', 
    description: 'เนื้อหาหน้ากิจกรรมเพื่อสังคม',
    fields: [
      { key: 'intro_text', label: 'ข้อความแนะนำ', type: 'textarea', placeholder: 'กิจกรรมเพื่อสังคม...' },
    ]
  },
];

// Language labels helper
const LANGUAGE_DISPLAY = {
  th: '🇹🇭 ภาษาไทย',
  en: '🇬🇧 English',
  id: '🇮🇩 Bahasa Indonesia',
  ms: '🇲🇾 Bahasa Melayu',
  ar: '🇸🇦 العربية',
};

const getLanguageLabel = (lang) => LANGUAGE_DISPLAY[lang] || lang.toUpperCase();

const LiveEditor = () => {
  const navigate = useNavigate();
  const iframeRef = useRef(null);
  const pendingSectionIdRef = useRef(null);
  
  // States
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingContent, setIsLoadingContent] = useState(true);
  const [selectedSection, setSelectedSection] = useState(null);
  const [deviceMode, setDeviceMode] = useState('desktop');
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [hoveredSection, setHoveredSection] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [activeLanguage, setActiveLanguage] = useState('th');
  const [orderedSections, setOrderedSections] = useState(null);
  const [panelWidth, setPanelWidth] = useState(() => {
    const saved = localStorage.getItem('liveEditorPanelWidth');
    return saved ? parseInt(saved) : 450;
  });
  
  // Content state
  const [allContent, setAllContent] = useState({});
  const [editedContent, setEditedContent] = useState({});
  
  // Activities list state (for social-activity page)
  const [activitiesList, setActivitiesList] = useState([]);
  const [isLoadingActivities, setIsLoadingActivities] = useState(false);
  const [isSavingActivities, setIsSavingActivities] = useState(false);

  // Awards list state (for awards page)
  const [awardsList, setAwardsList] = useState([]);
  const [isLoadingAwards, setIsLoadingAwards] = useState(false);
  const [isSavingAwards, setIsSavingAwards] = useState(false);
  
  // Helper function to get localStorage key for page URL
  const getPageUrlKey = (pageId) => {
    return `liveEditorCustomPageUrl_${pageId || 'custom'}`;
  };

  // Page Selection States - Default to home (skip custom-url option)
  const [selectedPage, setSelectedPage] = useState(() => {
    // Default to home page
    return PAGES.find(p => p.id === 'home') || PAGES[1];
  });
  const [isPageDropdownOpen, setIsPageDropdownOpen] = useState(false);
  const [pageSearchTerm, setPageSearchTerm] = useState('');
  const pageDropdownRef = useRef(null);
  
  // Auto-detect public site URL
  const [publicSiteUrl, setPublicSiteUrl] = useState('');
  const [isDetectingPort, setIsDetectingPort] = useState(true);
  const [availablePorts, setAvailablePorts] = useState([]);
  
  // Custom URL input (for public site URL)
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState('');
  
  // Custom page URL (for individual page URL) - Direct input mode
  // Must be declared before useEffect that uses it
  const [customPageUrl, setCustomPageUrl] = useState(() => {
    // Will be loaded when selectedPage is set
    return '';
  });
  const [isCustomUrlMode, setIsCustomUrlMode] = useState(false);
  
  // Load saved URL when selectedPage changes (must be after all state declarations)
  useEffect(() => {
    if (selectedPage) {
      const savedUrl = localStorage.getItem(getPageUrlKey(selectedPage.id));
      if (savedUrl) {
        setCustomPageUrl(savedUrl);
        setIsCustomUrlMode(true);
        // Automatically load the saved URL in iframe if publicSiteUrl is available
        if (publicSiteUrl && iframeRef.current) {
          setIsLoading(true);
          setTimeout(() => {
            if (iframeRef.current) {
              let finalUrl = '';
              if (savedUrl.startsWith('http://') || savedUrl.startsWith('https://')) {
                finalUrl = savedUrl;
              } else {
                const path = savedUrl.startsWith('/') ? savedUrl : `/${savedUrl}`;
                finalUrl = `${publicSiteUrl}${path}`;
              }
              iframeRef.current.src = `${finalUrl}?_t=${Date.now()}`;
            }
          }, 100);
        }
      } else {
        setCustomPageUrl('');
        setIsCustomUrlMode(false);
      }
    }
  }, [selectedPage?.id, publicSiteUrl]);

  // Auto-detect public site URL - Smart version for both Dev and Production
  useEffect(() => {
    const detectPublicSite = async () => {
      // 0. Check localStorage for custom URL first (highest priority)
      const savedCustomUrl = localStorage.getItem('liveEditorCustomUrl');
      if (savedCustomUrl) {
        setPublicSiteUrl(savedCustomUrl);
        setCustomUrlInput(savedCustomUrl);
        setIsDetectingPort(false);
        console.log('Using custom URL from localStorage:', savedCustomUrl);
        
        // Load saved URL for current page if exists
        const currentPageId = selectedPage?.id || 'home';
        const savedUrl = localStorage.getItem(getPageUrlKey(currentPageId));
        if (savedUrl) {
          setCustomPageUrl(savedUrl);
          setIsCustomUrlMode(true);
        }
        return;
      }
      
      // 1. If manually set via env, use that
      if (process.env.REACT_APP_PUBLIC_URL) {
        setPublicSiteUrl(process.env.REACT_APP_PUBLIC_URL);
        setIsDetectingPort(false);
        return;
      }

      const currentHostname = window.location.hostname;
      const isLocalhost = currentHostname === 'localhost' || currentHostname === '127.0.0.1';
      
      // 2. If in Production (not localhost), use same origin (since public and admin are same deployment)
      if (!isLocalhost) {
        const productionUrl = window.location.origin;
        setPublicSiteUrl(productionUrl);
        setIsDetectingPort(false);
        console.log('Using production URL (same origin):', productionUrl);
        return;
      }

      // 3. Development mode (localhost) - detect port
      // Check cached port first
      const cachedPort = sessionStorage.getItem('liveEditorPublicPort');
      if (cachedPort) {
        setPublicSiteUrl(`http://localhost:${cachedPort}`);
        setAvailablePorts([parseInt(cachedPort)]);
        setIsDetectingPort(false);
        return;
      }

      const currentPort = parseInt(window.location.port) || 80;
      
      // Quick check: assume port 3000 if we're on 3001
      if (currentPort === 3001) {
        setPublicSiteUrl('http://localhost:3000');
        setAvailablePorts([3000]);
        sessionStorage.setItem('liveEditorPublicPort', '3000');
        setIsDetectingPort(false);
        return;
      }

      // Fast parallel check - only common ports, 300ms timeout (reduced from 500ms)
      const portsToCheck = [3000, 3001, 3002, 5173, 8080];
      const otherPorts = portsToCheck.filter(p => p !== currentPort);
      
      // Check all ports in parallel with shorter timeout for faster detection
      const checkPort = async (port) => {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 300); // Reduced from 500ms
          await fetch(`http://localhost:${port}`, { 
            method: 'HEAD', 
            mode: 'no-cors',
            signal: controller.signal 
          });
          clearTimeout(timeoutId);
          return port;
        } catch {
          return null;
        }
      };

      // Use Promise.race with timeout to avoid waiting too long
      const portCheckPromise = Promise.all(otherPorts.map(checkPort));
      const timeoutPromise = new Promise(resolve => setTimeout(() => resolve([]), 1000));
      
      const results = await Promise.race([portCheckPromise, timeoutPromise]);
      const foundPorts = Array.isArray(results) ? results.filter(p => p !== null) : [];
      
      setAvailablePorts(foundPorts);
      
      if (foundPorts.length > 0) {
        const preferredPort = foundPorts.includes(3000) ? 3000 : foundPorts[0];
        setPublicSiteUrl(`http://localhost:${preferredPort}`);
        sessionStorage.setItem('liveEditorPublicPort', preferredPort.toString());
      } else {
        // Default to port 3000
        setPublicSiteUrl('http://localhost:3000');
      }
      
      setIsDetectingPort(false);
    };

    detectPublicSite();
  }, []);

  // Close page dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pageDropdownRef.current && !pageDropdownRef.current.contains(event.target)) {
        setIsPageDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle page selection - change iframe URL
  const handlePageSelect = (page) => {
    // Skip custom-url option (now handled by direct input)
    if (page.isCustom) {
      setIsPageDropdownOpen(false);
      return;
    }
    
    setSelectedPage(page);
    setSelectedSection(null); // Reset selected section
    setIsPageDropdownOpen(false);
    setPageSearchTerm('');
    
    // Load saved URL for this page from localStorage
    const savedUrl = localStorage.getItem(getPageUrlKey(page.id));
    if (savedUrl) {
      // If there's a saved URL for this page, use it
      setCustomPageUrl(savedUrl);
      setIsCustomUrlMode(true);
    } else {
      // Otherwise, use default path
      setIsCustomUrlMode(false);
      setCustomPageUrl('');
    }
    
    // Immediately reload iframe when page is selected
    if (publicSiteUrl && iframeRef.current) {
      setIsLoading(true);
      
      // Use saved URL if exists, otherwise use default path
      const urlToLoad = savedUrl || page?.path || '/';
      let url = '';
      let sectionId = null;
      
      if (savedUrl) {
        // If saved URL is full URL
        if (savedUrl.startsWith('http://') || savedUrl.startsWith('https://')) {
          const urlObj = new URL(savedUrl);
          if (urlObj.hash) {
            sectionId = urlObj.hash.substring(1);
            url = savedUrl.split('#')[0];
          } else {
            url = savedUrl;
          }
        } else {
          // If saved URL is relative path
          let path = savedUrl.startsWith('/') ? savedUrl : `/${savedUrl}`;
          if (path.includes('#')) {
            const parts = path.split('#');
            path = parts[0];
            sectionId = parts[1];
          }
          url = `${publicSiteUrl}${path}`;
        }
      } else {
        // Use default path
        const path = urlToLoad;
        if (path.includes('#')) {
          const parts = path.split('#');
          const pagePath = parts[0] === '/#' ? '/' : parts[0];
          sectionId = parts[1];
          url = `${publicSiteUrl}${pagePath}`;
        } else {
          const cleanPath = path.startsWith('/#') ? '/' : path;
          url = `${publicSiteUrl}${cleanPath}`;
        }
      }
      
      if (url) {
        // Store section ID to scroll after load
        pendingSectionIdRef.current = sectionId;
        // Force reload with timestamp
        iframeRef.current.src = `${url}?_t=${Date.now()}`;
      }
    } else {
      // If publicSiteUrl not ready, just set loading state
      // useEffect will handle the reload when publicSiteUrl is ready
      setIsLoading(true);
    }
  };

  // Reload iframe when page changes or custom URL changes
  useEffect(() => {
    // Wait for publicSiteUrl to be set before loading iframe
    if (!publicSiteUrl) return;
    
    if (isCustomUrlMode && customPageUrl) {
      // Custom URL mode - reload when URL changes
      setIsLoading(true);
      if (iframeRef.current) {
        const { url, sectionId } = getIframeUrl();
        if (url) {
          // Store section ID to scroll after load
          pendingSectionIdRef.current = sectionId;
          iframeRef.current.src = `${url}?_t=${Date.now()}`;
        }
      }
    } else if (publicSiteUrl && selectedPage && !selectedPage?.isCustom) {
      // Normal page mode - reload when page changes
      setIsLoading(true);
      if (iframeRef.current) {
        const { url, sectionId } = getIframeUrl();
        if (url) {
          // Store section ID to scroll after load
          pendingSectionIdRef.current = sectionId;
          iframeRef.current.src = `${url}?_t=${Date.now()}`;
        }
      }
    }
  }, [selectedPage?.id, publicSiteUrl, selectedPage?.path, isCustomUrlMode, customPageUrl]);

  // Filter pages by search term
  const filteredPages = PAGES.filter(page =>
    page.name.toLowerCase().includes(pageSearchTerm.toLowerCase()) ||
    page.path.toLowerCase().includes(pageSearchTerm.toLowerCase())
  );

  // Get sections for current page
  const getCurrentPageSections = () => {
    const pageSectionIds = PAGE_SECTIONS[selectedPage?.id] || PAGE_SECTIONS.home;
    // ใช้ orderedSections เฉพาะหน้าแรก (มี section-order) ไม่งั้นใช้ SECTIONS เพื่อให้หน้าอื่นเช่น awards มีรายการ section
    const allSections = selectedPage?.id === 'home' && orderedSections?.length ? orderedSections : SECTIONS;
    return allSections.filter(section => pageSectionIds.includes(section.id));
  };

  // Get iframe URL based on selected page (returns { url, sectionId })
  const getIframeUrl = () => {
    let url = '';
    let sectionId = null;
    
    // Priority 1: Custom URL mode (direct input)
    if (isCustomUrlMode && customPageUrl) {
      // If custom URL is full URL (http:// or https://), use it directly
      if (customPageUrl.startsWith('http://') || customPageUrl.startsWith('https://')) {
        // Extract section from full URL
        const urlObj = new URL(customPageUrl);
        if (urlObj.hash) {
          sectionId = urlObj.hash.substring(1); // Remove #
          url = customPageUrl.split('#')[0]; // Remove hash from URL
        } else {
          url = customPageUrl;
        }
        return { url, sectionId };
      }
      
      // If custom URL is relative path, check for section
      let path = customPageUrl.startsWith('/') ? customPageUrl : `/${customPageUrl}`;
      
      // Check if path contains section (#)
      if (path.includes('#')) {
        const parts = path.split('#');
        path = parts[0]; // Page path
        sectionId = parts[1]; // Section ID
      }
      
      url = `${publicSiteUrl}${path}`;
      return { url, sectionId };
    }
    
    // Priority 2: Selected page from dropdown
    if (!publicSiteUrl) return { url: '', sectionId: null };
    const path = selectedPage?.path || '/';
    
    // Check if path contains section (#)
    if (path.includes('#')) {
      const parts = path.split('#');
      const pagePath = parts[0] === '/#' ? '/' : parts[0]; // Handle /#section case
      sectionId = parts[1]; // Section ID
      url = `${publicSiteUrl}${pagePath}`;
    } else {
      // Remove hash from path if present (for sections)
      const cleanPath = path.startsWith('/#') ? '/' : path;
      url = `${publicSiteUrl}${cleanPath}`;
    }
    
    return { url, sectionId };
  };

  // Device widths
  const deviceWidths = {
    desktop: '100%',
    tablet: '768px',
    mobile: '375px',
  };

  // Load activities list for social-activity page
  const loadActivitiesList = useCallback(async () => {
    if (selectedPage?.id !== 'social-activity') {
      setActivitiesList([]);
      return;
    }
    
    setIsLoadingActivities(true);
    try {
      const allContent = await getAllHomeContent();
      const activitiesData = allContent['social-activities']?.activities || {};
      
      // Default activities (fallback) - ข้อมูลจริงจากหน้าบ้าน
      const defaultActivities = [
        {
          id: 1,
          title: "สร้างถนนสู่โรงเรียนบ้านกุดน้ำใส",
          titleTh: "สร้างถนนสู่โรงเรียนบ้านกุดน้ำใส",
          heroSubtitle: "บริจาคเงินเพื่อโครงสร้างพื้นฐานด้านการศึกษา",
          heroSubtitleTh: "บริจาคเงินเพื่อโครงสร้างพื้นฐานด้านการศึกษา",
          mainTitle: "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
          mainTitleTh: "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
          description1: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด ดำเนินกิจกรรมเพื่อสังคม (CSR) ต่อเนื่องกับโครงการ \"เติมฝัน แบ่งปันน้ำใจสู่เด็ก\" ด้วยการบริจาคเงิน 150,000 บาท เพื่อสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และทีมนักธุรกิจจากสาขาสกลนคร",
          description1Th: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด ดำเนินกิจกรรมเพื่อสังคม (CSR) ต่อเนื่องกับโครงการ \"เติมฝัน แบ่งปันน้ำใจสู่เด็ก\" ด้วยการบริจาคเงิน 150,000 บาท เพื่อสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และทีมนักธุรกิจจากสาขาสกลนคร",
          details: [
            "โครงการ: เติมฝัน แบ่งปันน้ำใจสู่เด็ก",
            "จำนวนเงินบริจาค: 150,000 บาท",
            "สถานที่: โรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
            "นำโดย: คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ",
            "วัตถุประสงค์: สร้างถนนทางเข้าเพื่อการเข้าถึงโรงเรียนที่ดีขึ้น"
          ],
          closing: "กิจกรรม CSR นี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการสนับสนุนการศึกษาและพัฒนาคุณภาพชีวิตของชุมชน",
          closingTh: "กิจกรรม CSR นี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการสนับสนุนการศึกษาและพัฒนาคุณภาพชีวิตของชุมชน",
          image: "/images/8100_1643603010_65984 (1).jpg",
          visible: true,
        },
        {
          id: 2,
          title: "เพาะปัญญา โอบรับความรู้",
          titleTh: "เพาะปัญญา โอบรับความรู้",
          heroSubtitle: "สนับสนุนการศึกษาและโครงการทุนการศึกษา",
          heroSubtitleTh: "สนับสนุนการศึกษาและโครงการทุนการศึกษา",
          mainTitle: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ CSR \"เพาะปัญญา โอบรับความรู้\"",
          mainTitleTh: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ CSR \"เพาะปัญญา โอบรับความรู้\"",
          description1: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ \"เพาะปัญญา โอบรับความรู้\" มุ่งจุดประกายแสงสว่างในความมืดและสร้างโอกาสในการพัฒนาศักยภาพทางความรู้ จัดขึ้นเมื่อวันพฤหัสบดีที่ 27 มิถุนายน ณ โรงเรียนธรรมิกาวิทยาราม ในพระบรมราชูปถัมภ์ จังหวัดเพชรบุรี ระดมทุนได้มากกว่า 210,000 บาท",
          description1Th: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ \"เพาะปัญญา โอบรับความรู้\" มุ่งจุดประกายแสงสว่างในความมืดและสร้างโอกาสในการพัฒนาศักยภาพทางความรู้ จัดขึ้นเมื่อวันพฤหัสบดีที่ 27 มิถุนายน ณ โรงเรียนธรรมิกาวิทยาราม ในพระบรมราชูปถัมภ์ จังหวัดเพชรบุรี ระดมทุนได้มากกว่า 210,000 บาท",
          details: [
            "โครงการ: เพาะปัญญา โอบรับความรู้",
            "วันที่: วันพฤหัสบดีที่ 27 มิถุนายน",
            "สถานที่: โรงเรียนธรรมิกาวิทยาราม ในพระบรมราชูปถัมภ์ จังหวัดเพชรบุรี",
            "ระดมทุนได้: มากกว่า 210,000 บาท",
            "วัตถุประสงค์: ทุนการศึกษาและการสนับสนุนการศึกษาสำหรับนักเรียนด้อยโอกาส"
          ],
          closing: "โครงการทุนการศึกษานี้สะท้อนความเชื่อของ Happy MPM ที่ว่าการศึกษาคือเส้นทางสู่อนาคตที่สดใสของเยาวชนไทย",
          closingTh: "โครงการทุนการศึกษานี้สะท้อนความเชื่อของ Happy MPM ที่ว่าการศึกษาคือเส้นทางสู่อนาคตที่สดใสของเยาวชนไทย",
          image: "/images/8100_1643603010_65984 (1).jpg",
          visible: true,
        },
        {
          id: 3,
          title: "ช่วยเหลือผู้ประสบภัยน้ำท่วมอุบลราชธานี",
          titleTh: "ช่วยเหลือผู้ประสบภัยน้ำท่วมอุบลราชธานี",
          heroSubtitle: "การบรรเทาทุกข์ฉุกเฉินและการสนับสนุนชุมชน",
          heroSubtitleTh: "การบรรเทาทุกข์ฉุกเฉินและการสนับสนุนชุมชน",
          mainTitle: "Happy MPM ร่วมช่วยเหลือผู้ประสบภัยน้ำท่วมในจังหวัดอุบลราชธานี",
          mainTitleTh: "Happy MPM ร่วมช่วยเหลือผู้ประสบภัยน้ำท่วมในจังหวัดอุบลราชธานี",
          description1: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด นำโดยคุณสุกิจและคุณอารยา สัตย์เพริศพราย ประธานและรองประธาน คุณณพวิทย์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายการตลาด คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และผู้บริหาร บริจาคเงินเพื่อช่วยเหลือผู้ประสบภัยน้ำท่วม",
          description1Th: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด นำโดยคุณสุกิจและคุณอารยา สัตย์เพริศพราย ประธานและรองประธาน คุณณพวิทย์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายการตลาด คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และผู้บริหาร บริจาคเงินเพื่อช่วยเหลือผู้ประสบภัยน้ำท่วม",
          details: [
            "วันที่: วันพฤหัสบดีที่ 26 กันยายน",
            "สถานที่: จังหวัดอุบลราชธานี",
            "นำโดย: คุณสุกิจและคุณอารยา สัตย์เพริศพราย (ประธานและรองประธาน)",
            "ตัวแทน: คุณพีรพงษ์ ลางพูล",
            "การช่วยเหลือ: เงินทุนและสิ่งของจำเป็น"
          ],
          closing: "การตอบสนองอย่างรวดเร็วของ Happy MPM ต่อภัยธรรมชาติแสดงให้เห็นถึงความมุ่งมั่นในการสนับสนุนชุมชนในยามวิกฤต",
          closingTh: "การตอบสนองอย่างรวดเร็วของ Happy MPM ต่อภัยธรรมชาติแสดงให้เห็นถึงความมุ่งมั่นในการสนับสนุนชุมชนในยามวิกฤต",
          image: "/images/8100_1643603010_65984 (1).jpg",
          visible: true,
        },
        {
          id: 4,
          title: "สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
          titleTh: "สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
          heroSubtitle: "เสริมพลังนักกีฬาและสนับสนุนชุมชน",
          heroSubtitleTh: "เสริมพลังนักกีฬาและสนับสนุนชุมชน",
          mainTitle: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
          mainTitleTh: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
          description1: "เมื่อวันที่ 13 กันยายน บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ ยืนยันความมุ่งมั่นในการคืนความสุขสู่สังคมด้วยการบริจาคเงิน 734,100 บาท ให้แก่สมาคมกีฬาคนพิการแห่งประเทศไทย ในพระบรมราชูปถัมภ์",
          description1Th: "เมื่อวันที่ 13 กันยายน บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ ยืนยันความมุ่งมั่นในการคืนความสุขสู่สังคมด้วยการบริจาคเงิน 734,100 บาท ให้แก่สมาคมกีฬาคนพิการแห่งประเทศไทย ในพระบรมราชูปถัมภ์",
          details: [
            "วันที่: 13 กันยายน",
            "จำนวนเงินบริจาค: 734,100 บาท",
            "ผู้รับ: สมาคมกีฬาคนพิการแห่งประเทศไทย ในพระบรมราชูปถัมภ์",
            "นำโดย: คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ",
            "วัตถุประสงค์: สนับสนุนกีฬายิงธนูและเตรียมทีมแข่งขัน ASEAN Para Games"
          ],
          closing: "การบริจาคนี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการเสริมพลังผู้พิการและสนับสนุนการพัฒนากีฬาพาราลิมปิกของไทย",
          closingTh: "การบริจาคนี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการเสริมพลังผู้พิการและสนับสนุนการพัฒนากีฬาพาราลิมปิกของไทย",
          image: "/images/8100_1643603010_65984 (1).jpg",
          visible: true,
        },
      ];
      
      let parsed = [];
      if (activitiesData) {
        if (typeof activitiesData === 'string') {
          try {
            parsed = JSON.parse(activitiesData);
          } catch (e) {
            console.warn('Failed to parse activities string:', e);
          }
        } else if (Array.isArray(activitiesData)) {
          parsed = activitiesData;
        } else if (typeof activitiesData === 'object') {
          const val = activitiesData.th || activitiesData.en || activitiesData;
          if (typeof val === 'string') {
            try {
              parsed = JSON.parse(val);
            } catch (e) {
              console.warn('Failed to parse activities object value:', e);
            }
          } else if (Array.isArray(val)) {
            parsed = val;
          }
        }
      }
      
      // Use default if no data found
      if (!parsed || parsed.length === 0) {
        console.log('No activities found in CMS, using default activities');
        parsed = defaultActivities;
      }
      
      setActivitiesList(Array.isArray(parsed) ? parsed : defaultActivities);
    } catch (error) {
      console.error('Error loading activities:', error);
      // Use default on error - ข้อมูลจริงจากหน้าบ้าน
      const defaultActivities = [
        {
          id: 1,
          title: "สร้างถนนสู่โรงเรียนบ้านกุดน้ำใส",
          titleTh: "สร้างถนนสู่โรงเรียนบ้านกุดน้ำใส",
          heroSubtitle: "บริจาคเงินเพื่อโครงสร้างพื้นฐานด้านการศึกษา",
          heroSubtitleTh: "บริจาคเงินเพื่อโครงสร้างพื้นฐานด้านการศึกษา",
          mainTitle: "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
          mainTitleTh: "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
          description1: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด ดำเนินกิจกรรมเพื่อสังคม (CSR) ต่อเนื่องกับโครงการ \"เติมฝัน แบ่งปันน้ำใจสู่เด็ก\" ด้วยการบริจาคเงิน 150,000 บาท เพื่อสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
          description1Th: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด ดำเนินกิจกรรมเพื่อสังคม (CSR) ต่อเนื่องกับโครงการ \"เติมฝัน แบ่งปันน้ำใจสู่เด็ก\" ด้วยการบริจาคเงิน 150,000 บาท เพื่อสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
          details: ["โครงการ: เติมฝัน แบ่งปันน้ำใจสู่เด็ก", "จำนวนเงินบริจาค: 150,000 บาท"],
          closing: "กิจกรรม CSR นี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM",
          closingTh: "กิจกรรม CSR นี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM",
          image: "/images/8100_1643603010_65984 (1).jpg",
          visible: true,
        },
        {
          id: 2,
          title: "โครงการเพาะปัญญา โอบรับความรู้",
          titleTh: "โครงการเพาะปัญญา โอบรับความรู้",
          mainTitle: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ CSR \"เพาะปัญญา โอบรับความรู้\"",
          mainTitleTh: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ CSR \"เพาะปัญญา โอบรับความรู้\"",
          image: "/images/8100_1643603010_65984 (1).jpg",
          visible: true,
        },
        {
          id: 3,
          title: "ช่วยเหลือผู้ประสบภัยน้ำท่วม",
          titleTh: "ช่วยเหลือผู้ประสบภัยน้ำท่วม",
          mainTitle: "Happy MPM ร่วมช่วยเหลือผู้ประสบภัยน้ำท่วมในจังหวัดอุบลราชธานี",
          mainTitleTh: "Happy MPM ร่วมช่วยเหลือผู้ประสบภัยน้ำท่วมในจังหวัดอุบลราชธานี",
          image: "/images/8100_1643603010_65984 (1).jpg",
          visible: true,
        },
        {
          id: 4,
          title: "สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
          titleTh: "สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
          mainTitle: "Happy MPM สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
          mainTitleTh: "Happy MPM สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
          image: "/images/8100_1643603010_65984 (1).jpg",
          visible: true,
        },
      ];
      setActivitiesList(defaultActivities);
    } finally {
      setIsLoadingActivities(false);
    }
  }, [selectedPage]);

  // Load activities when social-activity page is selected
  useEffect(() => {
    if (selectedPage?.id === 'social-activity') {
      loadActivitiesList();
    }
  }, [selectedPage, loadActivitiesList]);

  // Load awards list for awards page
  const loadAwardsList = useCallback(async () => {
    if (selectedPage?.id !== 'awards') {
      setAwardsList([]);
      return;
    }
    setIsLoadingAwards(true);
    try {
      const content = await getSectionContent('awards');
      const listData = content?.list || {};
      const raw = listData.th || listData.en || listData;
      let parsed = [];
      if (raw) {
        try {
          parsed = typeof raw === 'string' ? JSON.parse(raw) : (Array.isArray(raw) ? raw : []);
        } catch (e) {
          console.warn('Parse awards list:', e);
        }
      }
      const defaultAwards = [
        { id: 1, title_th: 'รางวัลผลิตภัณฑ์ธุรกิจดีเด่น', title_en: 'Outstanding Business Product Award', desc_th: 'บริษัทของเราได้รับการรับรองว่าเป็นบริษัทที่พัฒนาและผลิตผลิตภัณฑ์คุณภาพสูงสุดตามมาตรฐานสากล', desc_en: 'Our company has been certified as a company that has developed and produced the highest quality products with international standards.', image_url: '' },
        { id: 2, title_th: 'รางวัลผู้บริหารดีเด่น', title_en: 'Outstanding Executive Award', desc_th: 'ได้รับการยอมรับสำหรับแนวทางการบริหารอย่างเป็นระบบทั้งในด้านการขายผลิตภัณฑ์และการคืนสินค้าแก่ผู้บริโภค', desc_en: 'Recognized for our systematic management approach in both product sales and consumer returns.', image_url: '' },
        { id: 3, title_th: 'รางวัลบุคคลแห่งปี', title_en: 'Outstanding Person of the Year', desc_th: 'รางวัลสำหรับการส่งเสริมโครงการเกษตรกรรมยั่งยืน เราผลิตผลิตภัณฑ์จากวัตถุดิบธรรมชาติและดูแลธรรมชาติเพื่อคนรุ่นหลัง', desc_en: 'Award for promoting sustainable agriculture projects. We produce products using natural raw materials.', image_url: '' },
        { id: 4, title_th: 'รางวัลกระดิ่งทอง', title_en: 'Golden Bell Award', desc_th: 'การมีส่วนร่วมที่โดดเด่นต่อสังคมและประเทศชาติ เราดำเนินโครงการ CSR เพื่อสังคมอย่างสม่ำเสมอ', desc_en: 'Outstanding contribution to society and the nation. We regularly conduct CSR projects.', image_url: '' },
      ];
      setAwardsList(Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultAwards);
    } catch (err) {
      console.error('Load awards list:', err);
      setAwardsList([
        { id: 1, title_th: 'รางวัลผลิตภัณฑ์ธุรกิจดีเด่น', title_en: 'Outstanding Business Product Award', desc_th: 'บริษัทของเราได้รับการรับรองว่าเป็นบริษัทที่พัฒนาและผลิตผลิตภัณฑ์คุณภาพสูงสุดตามมาตรฐานสากล', desc_en: 'Our company has been certified as a company that has developed and produced the highest quality products with international standards.', image_url: '' },
        { id: 2, title_th: 'รางวัลผู้บริหารดีเด่น', title_en: 'Outstanding Executive Award', desc_th: 'ได้รับการยอมรับสำหรับแนวทางการบริหารอย่างเป็นระบบ', desc_en: 'Recognized for our systematic management approach.', image_url: '' },
        { id: 3, title_th: 'รางวัลบุคคลแห่งปี', title_en: 'Outstanding Person of the Year', desc_th: 'รางวัลสำหรับการส่งเสริมโครงการเกษตรกรรมยั่งยืน', desc_en: 'Award for promoting sustainable agriculture projects.', image_url: '' },
        { id: 4, title_th: 'รางวัลกระดิ่งทอง', title_en: 'Golden Bell Award', desc_th: 'การมีส่วนร่วมที่โดดเด่นต่อสังคมและประเทศชาติ', desc_en: 'Outstanding contribution to society and the nation.', image_url: '' },
      ]);
    } finally {
      setIsLoadingAwards(false);
    }
  }, [selectedPage]);

  useEffect(() => {
    if (selectedPage?.id === 'awards') {
      loadAwardsList();
    }
  }, [selectedPage, loadAwardsList]);

  // Load content for current page - Optimized with sequential loading for better performance
  const loadContent = useCallback(async (pageId = null) => {
    const targetPageId = pageId || selectedPage?.id || 'home';
    
    // ไม่ต้องรอโหลด - ใช้ default content จาก editors
    setIsLoadingContent(false);
    
    try {
      // Get sections for this page
      const pageSectionIds = PAGE_SECTIONS[targetPageId] || PAGE_SECTIONS.home;
      
      // Load content sequentially (faster than parallel for small datasets)
      // Only load first 3 sections immediately, rest in background
      const prioritySections = pageSectionIds.slice(0, 3);
      const backgroundSections = pageSectionIds.slice(3);
      
      const combinedContent = {};
      
      // Load priority sections first
      for (const sectionId of prioritySections) {
        try {
          const content = await getSectionContent(sectionId);
          combinedContent[sectionId] = content || {};
        } catch (err) {
          console.warn(`Error loading section ${sectionId}:`, err.message);
          combinedContent[sectionId] = {};
        }
      }
      
      // Update UI immediately with priority sections
      setAllContent(prev => ({ ...prev, ...combinedContent }));
      setEditedContent(prev => ({ ...prev, ...combinedContent }));
      
      // Load remaining sections in background
      if (backgroundSections.length > 0) {
        Promise.all(
          backgroundSections.map(sectionId => 
            getSectionContent(sectionId).catch(err => {
              console.warn(`Error loading section ${sectionId}:`, err.message);
              return {};
            })
          )
        ).then(backgroundContents => {
          backgroundSections.forEach((sectionId, index) => {
            combinedContent[sectionId] = backgroundContents[index] || {};
          });
          setAllContent(prev => ({ ...prev, ...combinedContent }));
          setEditedContent(prev => ({ ...prev, ...combinedContent }));
        });
      }
      
      console.log(`Content loaded for page "${targetPageId}"`);
    } catch (error) {
      console.warn('Content load error (using defaults):', error.message);
      // Don't clear existing content, just log the error
    }
  }, [selectedPage]);

  // Load content on mount and when page changes
  useEffect(() => {
    loadContent();
  }, [loadContent, selectedPage?.id]);

  // Load section order on mount
  useEffect(() => {
    const loadSectionOrder = async () => {
      try {
        const { data, error } = await supabase
          .from('site_content')
          .select('*')
          .eq('section_id', 'section-order')
          .eq('content_key', 'home')
          .single();

        if (error && error.code !== 'PGRST116') {
          throw error;
        }

        let savedOrder = null;
        if (data?.content_value_th) {
          try {
            const parsed = typeof data.content_value_th === 'string' 
              ? JSON.parse(data.content_value_th) 
              : data.content_value_th;
            savedOrder = parsed?.sections;
          } catch (e) {
            console.warn('Error parsing section order:', e);
          }
        }

        if (savedOrder) {
          // Map saved order to full section objects
          const fullSections = savedOrder.map(ord => {
            const original = SECTIONS.find(s => s.id === ord.id);
            return original ? { ...original, visible: ord.visible } : null;
          }).filter(Boolean);
          
          // Add any missing sections at the end
          SECTIONS.forEach(s => {
            if (!fullSections.find(fs => fs.id === s.id)) {
              fullSections.push(s);
            }
          });
          
          setOrderedSections(fullSections);
        }
      } catch (err) {
        console.warn('Error loading section order:', err);
      }
    };

    loadSectionOrder();
  }, []);

  // Handle iframe load
  const handleIframeLoad = () => {
    setIsLoading(false);
    
    // Check if iframe loaded successfully (basic check)
    try {
      const iframe = iframeRef.current;
      if (iframe) {
        const iframeUrl = iframe.src;
        console.log('Iframe loaded:', iframeUrl);
        
        // If there's a pending section ID, scroll to it
        if (pendingSectionIdRef.current) {
          setTimeout(() => {
            scrollToSection(pendingSectionIdRef.current);
            pendingSectionIdRef.current = null;
          }, 500);
        }
        
        // Note: We can't check iframe content for 404 due to cross-origin restrictions
        // The iframe will fire onLoad even for 404 pages
        // User will see the 404 page in the iframe
      }
    } catch (e) {
      // Cross-origin or other error - this is normal
      console.log('Iframe loaded (cross-origin check skipped)');
      
      // Still try to scroll if pending
      if (pendingSectionIdRef.current) {
        setTimeout(() => {
          scrollToSection(pendingSectionIdRef.current);
          pendingSectionIdRef.current = null;
        }, 500);
      }
    }
  };

  // Scroll to section in iframe
  const scrollToSection = (sectionId) => {
    if (!sectionId || !iframeRef.current) return;
    
    const iframe = iframeRef.current;
    try {
      // Try multiple methods to scroll to section
      const attemptScroll = () => {
        try {
          if (iframe.contentWindow && iframe.contentDocument) {
            // Method 1: Direct element scroll
            const sectionElement = iframe.contentDocument.getElementById(sectionId);
            if (sectionElement) {
              sectionElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
              console.log('Scrolled to section:', sectionId);
              return true;
            }
            
            // Method 2: Try with data-section attribute
            const sectionByAttr = iframe.contentDocument.querySelector(`[data-section="${sectionId}"]`);
            if (sectionByAttr) {
              sectionByAttr.scrollIntoView({ behavior: 'smooth', block: 'start' });
              console.log('Scrolled to section by data-section:', sectionId);
              return true;
            }
            
            // Method 3: Try with class name
            const sectionByClass = iframe.contentDocument.querySelector(`.${sectionId}`);
            if (sectionByClass) {
              sectionByClass.scrollIntoView({ behavior: 'smooth', block: 'start' });
              console.log('Scrolled to section by class:', sectionId);
              return true;
            }
            
            // Method 4: Send postMessage to iframe to handle scroll
            iframe.contentWindow.postMessage({
              type: 'CMS_SCROLL_TO_SECTION',
              sectionId: sectionId
            }, '*');
            console.log('Sent scroll message to iframe:', sectionId);
          }
        } catch (e) {
          console.warn('Scroll attempt failed:', e);
        }
        return false;
      };
      
      // Try immediately
      if (attemptScroll()) return;
      
      // Wait for iframe to load, then scroll
      const scrollInterval = setInterval(() => {
        if (attemptScroll()) {
          clearInterval(scrollInterval);
        }
      }, 100);
      
      // Timeout after 3 seconds
      setTimeout(() => clearInterval(scrollInterval), 3000);
    } catch (e) {
      console.warn('Could not scroll to section:', e);
    }
  };

  // Handle language change - update editor and sync to iframe
  const handleLanguageChange = (lang) => {
    setActiveLanguage(lang);
    
    // Send language change to iframe
    const iframe = iframeRef.current;
    if (iframe && iframe.contentWindow) {
      try {
        iframe.contentWindow.postMessage({
          type: 'CHANGE_LANGUAGE',
          language: lang
        }, '*');
        console.log('Sent language change to iframe:', lang);
      } catch (e) {
        console.log('Language change postMessage failed:', e);
      }
    }
  };

  // Handle section selection
  const handleSelectSection = (section) => {
    setSelectedSection(section);
    scrollToSection(section.id);
  };

  // Refresh iframe
  const refreshIframe = () => {
    setIsLoading(true);
    if (iframeRef.current) {
      // Add timestamp to force reload
      const baseUrl = publicSiteUrl.split('?')[0];
      iframeRef.current.src = `${baseUrl}?_t=${Date.now()}`;
    }
  };

  // Clear cache and reload
  const forceReload = () => {
    sessionStorage.removeItem('liveEditorPublicPort');
    window.location.reload();
  };

  // Handle content change (supports 5 languages: th, en, id, ms, ar)
  const handleContentChange = (sectionId, contentKey, value, language) => {
    console.log('Content change:', { sectionId, contentKey, value, language });
    
    setEditedContent(prev => {
      const newContent = JSON.parse(JSON.stringify(prev)); // Deep clone
      if (!newContent[sectionId]) {
        newContent[sectionId] = {};
      }
      if (!newContent[sectionId][contentKey]) {
        // Initialize with all 5 languages
        newContent[sectionId][contentKey] = { 
          th: '', en: '', id: '', ms: '', ar: '', 
          type: 'text' 
        };
      }
      
      // Update value for specific language
      newContent[sectionId][contentKey][language] = value;
      
      // knowledge-base articles: ใช้ค่าเดียวกันทุกภาษา (เป็น JSON array เดียวกัน)
      if (sectionId === 'knowledge-base' && contentKey === 'articles') {
        newContent[sectionId][contentKey].th = value;
        newContent[sectionId][contentKey].en = value;
        newContent[sectionId][contentKey].id = value;
        newContent[sectionId][contentKey].ms = value;
        newContent[sectionId][contentKey].ar = value;
      }
      
      // Also update all languages if it's a setting (like backgroundType)
      if (['backgroundType', 'overlayOpacity'].includes(contentKey)) {
        newContent[sectionId][contentKey].th = value;
        newContent[sectionId][contentKey].en = value;
        newContent[sectionId][contentKey].id = value;
        newContent[sectionId][contentKey].ms = value;
        newContent[sectionId][contentKey].ar = value;
      }
      
      console.log('Updated content:', newContent[sectionId][contentKey]);
      return newContent;
    });
    setHasChanges(true);
  };

  // Get content value
  const getContentValue = (sectionId, contentKey, language) => {
    const section = editedContent[sectionId];
    if (!section) return '';
    const content = section[contentKey];
    if (!content) return '';
    return content[language] || '';
  };

  // Send refresh signal to iframe (fast, no reload)
  const sendRefreshSignal = (sectionId = null) => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentWindow) return;
    
    try {
      // Send general refresh signal
      iframe.contentWindow.postMessage({
        type: 'CMS_REFRESH',
      }, '*');
      
      // Also send section-specific refresh if applicable
      if (sectionId) {
        iframe.contentWindow.postMessage({
          type: `CMS_REFRESH_${sectionId.toUpperCase()}`,
        }, '*');
      }
      
      console.log('Sent CMS refresh signal to iframe');
    } catch (e) {
      console.warn('Could not send refresh signal:', e);
    }
  };

  // CRUD Functions for Social Activities (must be after sendRefreshSignal)
  const createNewActivity = useCallback(() => {
    const newId = activitiesList.length > 0 
      ? Math.max(...activitiesList.map(a => a.id || 0)) + 1 
      : 1;
    
    const newActivity = {
      id: newId,
      title: `กิจกรรมใหม่ ${newId}`,
      titleTh: `กิจกรรมใหม่ ${newId}`,
      mainTitle: `กิจกรรมใหม่ ${newId}`,
      mainTitleTh: `กิจกรรมใหม่ ${newId}`,
      heroSubtitle: '',
      heroSubtitleTh: '',
      description1: '',
      description1Th: '',
      details: [],
      closing: '',
      closingTh: '',
      image: '/images/placeholder.jpg',
      visible: true,
    };
    
    const updated = [...activitiesList, newActivity];
    setActivitiesList(updated);
    setHasChanges(true);
    
    // Navigate to editor for new activity
    setTimeout(() => {
      navigate(`/social-activity-editor/${newId}`);
    }, 100);
  }, [activitiesList, navigate]);
  
  const deleteActivity = useCallback((activityId) => {
    if (!window.confirm('คุณต้องการลบกิจกรรมนี้หรือไม่?')) {
      return;
    }
    
    const updated = activitiesList.filter(a => a.id !== activityId);
    setActivitiesList(updated);
    setHasChanges(true);
    sendRefreshSignal('social-activities');
  }, [activitiesList]);
  
  const toggleActivityVisible = useCallback((activityId) => {
    const updated = activitiesList.map(a => 
      a.id === activityId ? { ...a, visible: !a.visible } : a
    );
    setActivitiesList(updated);
    setHasChanges(true);
    sendRefreshSignal('social-activities');
  }, [activitiesList]);
  
  const saveActivitiesList = useCallback(async () => {
    setIsSavingActivities(true);
    setSaveStatus(null);
    
    try {
      // Save activities for all 5 languages
      await updateContent('social-activities', 'activities', {
        th: JSON.stringify(activitiesList),
        en: JSON.stringify(activitiesList),
        id: JSON.stringify(activitiesList),  // Indonesian
        ms: JSON.stringify(activitiesList),  // Malay
        ar: JSON.stringify(activitiesList),  // Arabic
        type: 'json',
      });
      
      setSaveStatus('success');
      setHasChanges(false);
      sendRefreshSignal('social-activities');
      
      setTimeout(() => setSaveStatus(null), 2000);
    } catch (error) {
      console.error('Error saving activities:', error);
      setSaveStatus('error');
    } finally {
      setIsSavingActivities(false);
    }
  }, [activitiesList]);

  // CRUD for Awards list
  const createAward = useCallback(() => {
    const newId = awardsList.length > 0 ? Math.max(...awardsList.map(a => a.id || 0)) + 1 : 1;
    const newAward = {
      id: newId,
      title_th: `รางวัลใหม่ ${newId}`,
      title_en: `New Award ${newId}`,
      desc_th: '',
      desc_en: '',
      image_url: '',
      tag_th: '',
      tag_en: '',
    };
    setAwardsList(prev => [...prev, newAward]);
    setHasChanges(true);
  }, [awardsList]);

  const deleteAward = useCallback((awardId) => {
    if (!window.confirm('คุณต้องการลบรางวัลนี้หรือไม่?')) return;
    setAwardsList(prev => prev.filter(a => a.id !== awardId));
    setHasChanges(true);
    sendRefreshSignal('awards');
  }, []);

  const updateAwardItem = useCallback((awardId, field, value) => {
    setAwardsList(prev => prev.map(a => a.id === awardId ? { ...a, [field]: value } : a));
    setHasChanges(true);
  }, []);

  const saveAwardsList = useCallback(async () => {
    setIsSavingAwards(true);
    setSaveStatus(null);
    try {
      await updateContent('awards', 'list', {
        th: JSON.stringify(awardsList),
        en: JSON.stringify(awardsList),
        id: JSON.stringify(awardsList),
        ms: JSON.stringify(awardsList),
        ar: JSON.stringify(awardsList),
        type: 'json',
      });
      setSaveStatus('success');
      setHasChanges(false);
      sendRefreshSignal('awards');
      setTimeout(() => setSaveStatus(null), 2000);
    } catch (error) {
      console.error('Error saving awards:', error);
      setSaveStatus('error');
    } finally {
      setIsSavingAwards(false);
    }
  }, [awardsList]);

  // Function to initialize activities data in database if not exists
  const initializeActivitiesData = useCallback(async () => {
    try {
      const allContent = await getAllHomeContent();
      const activitiesData = allContent['social-activities']?.activities || {};
      
      // Check if data exists
      let hasData = false;
      if (activitiesData) {
        if (Array.isArray(activitiesData) && activitiesData.length > 0) {
          hasData = true;
        } else if (typeof activitiesData === 'object' && (activitiesData.th || activitiesData.en)) {
          const jsonString = activitiesData.th || activitiesData.en;
          if (typeof jsonString === 'string') {
            try {
              const parsed = JSON.parse(jsonString);
              if (Array.isArray(parsed) && parsed.length > 0) {
                hasData = true;
              }
            } catch (e) {
              // Not valid JSON
            }
          }
        }
      }
      
      // If no data exists, save default activities
      if (!hasData) {
        console.log('No activities data found, initializing with default data...');
        const defaultActivities = [
          {
            id: 1,
            title: "สร้างถนนสู่โรงเรียนบ้านกุดน้ำใส",
            titleTh: "สร้างถนนสู่โรงเรียนบ้านกุดน้ำใส",
            heroSubtitle: "บริจาคเงินเพื่อโครงสร้างพื้นฐานด้านการศึกษา",
            heroSubtitleTh: "บริจาคเงินเพื่อโครงสร้างพื้นฐานด้านการศึกษา",
            mainTitle: "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
            mainTitleTh: "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
            description1: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด ดำเนินกิจกรรมเพื่อสังคม (CSR) ต่อเนื่องกับโครงการ \"เติมฝัน แบ่งปันน้ำใจสู่เด็ก\" ด้วยการบริจาคเงิน 150,000 บาท เพื่อสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และทีมนักธุรกิจจากสาขาสกลนคร",
            description1Th: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด ดำเนินกิจกรรมเพื่อสังคม (CSR) ต่อเนื่องกับโครงการ \"เติมฝัน แบ่งปันน้ำใจสู่เด็ก\" ด้วยการบริจาคเงิน 150,000 บาท เพื่อสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และทีมนักธุรกิจจากสาขาสกลนคร",
            details: [
              "โครงการ: เติมฝัน แบ่งปันน้ำใจสู่เด็ก",
              "จำนวนเงินบริจาค: 150,000 บาท",
              "สถานที่: โรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
              "นำโดย: คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ",
              "วัตถุประสงค์: สร้างถนนทางเข้าเพื่อการเข้าถึงโรงเรียนที่ดีขึ้น"
            ],
            closing: "กิจกรรม CSR นี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการสนับสนุนการศึกษาและพัฒนาคุณภาพชีวิตของชุมชน",
            closingTh: "กิจกรรม CSR นี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการสนับสนุนการศึกษาและพัฒนาคุณภาพชีวิตของชุมชน",
            image: "/images/8100_1643603010_65984 (1).jpg",
            visible: true,
          },
          {
            id: 2,
            title: "เพาะปัญญา โอบรับความรู้",
            titleTh: "เพาะปัญญา โอบรับความรู้",
            heroSubtitle: "สนับสนุนการศึกษาและโครงการทุนการศึกษา",
            heroSubtitleTh: "สนับสนุนการศึกษาและโครงการทุนการศึกษา",
            mainTitle: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ CSR \"เพาะปัญญา โอบรับความรู้\"",
            mainTitleTh: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ CSR \"เพาะปัญญา โอบรับความรู้\"",
            description1: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ \"เพาะปัญญา โอบรับความรู้\" มุ่งจุดประกายแสงสว่างในความมืดและสร้างโอกาสในการพัฒนาศักยภาพทางความรู้ จัดขึ้นเมื่อวันพฤหัสบดีที่ 27 มิถุนายน ณ โรงเรียนธรรมิกาวิทยาราม ในพระบรมราชูปถัมภ์ จังหวัดเพชรบุรี ระดมทุนได้มากกว่า 210,000 บาท",
            description1Th: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ \"เพาะปัญญา โอบรับความรู้\" มุ่งจุดประกายแสงสว่างในความมืดและสร้างโอกาสในการพัฒนาศักยภาพทางความรู้ จัดขึ้นเมื่อวันพฤหัสบดีที่ 27 มิถุนายน ณ โรงเรียนธรรมิกาวิทยาราม ในพระบรมราชูปถัมภ์ จังหวัดเพชรบุรี ระดมทุนได้มากกว่า 210,000 บาท",
            details: [
              "โครงการ: เพาะปัญญา โอบรับความรู้",
              "วันที่: วันพฤหัสบดีที่ 27 มิถุนายน",
              "สถานที่: โรงเรียนธรรมิกาวิทยาราม ในพระบรมราชูปถัมภ์ จังหวัดเพชรบุรี",
              "ระดมทุนได้: มากกว่า 210,000 บาท",
              "วัตถุประสงค์: ทุนการศึกษาและการสนับสนุนการศึกษาสำหรับนักเรียนด้อยโอกาส"
            ],
            closing: "โครงการทุนการศึกษานี้สะท้อนความเชื่อของ Happy MPM ที่ว่าการศึกษาคือเส้นทางสู่อนาคตที่สดใสของเยาวชนไทย",
            closingTh: "โครงการทุนการศึกษานี้สะท้อนความเชื่อของ Happy MPM ที่ว่าการศึกษาคือเส้นทางสู่อนาคตที่สดใสของเยาวชนไทย",
            image: "/images/8100_1643603010_65984 (1).jpg",
            visible: true,
          },
          {
            id: 3,
            title: "ช่วยเหลือผู้ประสบภัยน้ำท่วมอุบลราชธานี",
            titleTh: "ช่วยเหลือผู้ประสบภัยน้ำท่วมอุบลราชธานี",
            heroSubtitle: "การบรรเทาทุกข์ฉุกเฉินและการสนับสนุนชุมชน",
            heroSubtitleTh: "การบรรเทาทุกข์ฉุกเฉินและการสนับสนุนชุมชน",
            mainTitle: "Happy MPM ร่วมช่วยเหลือผู้ประสบภัยน้ำท่วมในจังหวัดอุบลราชธานี",
            mainTitleTh: "Happy MPM ร่วมช่วยเหลือผู้ประสบภัยน้ำท่วมในจังหวัดอุบลราชธานี",
            description1: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด นำโดยคุณสุกิจและคุณอารยา สัตย์เพริศพราย ประธานและรองประธาน คุณณพวิทย์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายการตลาด คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และผู้บริหาร บริจาคเงินเพื่อช่วยเหลือผู้ประสบภัยน้ำท่วม",
            description1Th: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด นำโดยคุณสุกิจและคุณอารยา สัตย์เพริศพราย ประธานและรองประธาน คุณณพวิทย์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายการตลาด คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และผู้บริหาร บริจาคเงินเพื่อช่วยเหลือผู้ประสบภัยน้ำท่วม",
            details: [
              "วันที่: วันพฤหัสบดีที่ 26 กันยายน",
              "สถานที่: จังหวัดอุบลราชธานี",
              "นำโดย: คุณสุกิจและคุณอารยา สัตย์เพริศพราย (ประธานและรองประธาน)",
              "ตัวแทน: คุณพีรพงษ์ ลางพูล",
              "การช่วยเหลือ: เงินทุนและสิ่งของจำเป็น"
            ],
            closing: "การตอบสนองอย่างรวดเร็วของ Happy MPM ต่อภัยธรรมชาติแสดงให้เห็นถึงความมุ่งมั่นในการสนับสนุนชุมชนในยามวิกฤต",
            closingTh: "การตอบสนองอย่างรวดเร็วของ Happy MPM ต่อภัยธรรมชาติแสดงให้เห็นถึงความมุ่งมั่นในการสนับสนุนชุมชนในยามวิกฤต",
            image: "/images/8100_1643603010_65984 (1).jpg",
            visible: true,
          },
          {
            id: 4,
            title: "สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
            titleTh: "สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
            heroSubtitle: "เสริมพลังนักกีฬาและสนับสนุนชุมชน",
            heroSubtitleTh: "เสริมพลังนักกีฬาและสนับสนุนชุมชน",
            mainTitle: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
            mainTitleTh: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
            description1: "เมื่อวันที่ 13 กันยายน บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ ยืนยันความมุ่งมั่นในการคืนความสุขสู่สังคมด้วยการบริจาคเงิน 734,100 บาท ให้แก่สมาคมกีฬาคนพิการแห่งประเทศไทย ในพระบรมราชูปถัมภ์",
            description1Th: "เมื่อวันที่ 13 กันยายน บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ ยืนยันความมุ่งมั่นในการคืนความสุขสู่สังคมด้วยการบริจาคเงิน 734,100 บาท ให้แก่สมาคมกีฬาคนพิการแห่งประเทศไทย ในพระบรมราชูปถัมภ์",
            details: [
              "วันที่: 13 กันยายน",
              "จำนวนเงินบริจาค: 734,100 บาท",
              "ผู้รับ: สมาคมกีฬาคนพิการแห่งประเทศไทย ในพระบรมราชูปถัมภ์",
              "นำโดย: คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ",
              "วัตถุประสงค์: สนับสนุนกีฬายิงธนูและเตรียมทีมแข่งขัน ASEAN Para Games"
            ],
            closing: "การบริจาคนี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการเสริมพลังผู้พิการและสนับสนุนการพัฒนากีฬาพาราลิมปิกของไทย",
            closingTh: "การบริจาคนี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการเสริมพลังผู้พิการและสนับสนุนการพัฒนากีฬาพาราลิมปิกของไทย",
            image: "/images/8100_1643603010_65984 (1).jpg",
            visible: true,
          },
        ];
        
        await updateContent('social-activities', 'activities', {
          th: JSON.stringify(defaultActivities),
          en: JSON.stringify(defaultActivities),
          id: JSON.stringify(defaultActivities),  // Indonesian
          ms: JSON.stringify(defaultActivities),  // Malay
          ar: JSON.stringify(defaultActivities),  // Arabic
          type: 'json',
        });
        
        setActivitiesList(defaultActivities);
        console.log('✅ Initialized activities data in database');
      }
    } catch (error) {
      console.error('Error initializing activities data:', error);
    }
  }, []);

  // Save all changes - FAST version
  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus(null);
    
    try {
      // Find changed items
      const changedItems = [];
      const changedSections = new Set();
      
      for (const sectionId of Object.keys(editedContent)) {
        for (const contentKey of Object.keys(editedContent[sectionId])) {
          const edited = editedContent[sectionId][contentKey];
          const original = allContent[sectionId]?.[contentKey];
          
          // Check all 5 languages for changes
          const editedTh = edited?.th ?? '';
          const editedEn = edited?.en ?? '';
          const editedId = edited?.id ?? '';
          const editedMs = edited?.ms ?? '';
          const editedAr = edited?.ar ?? '';
          
          const originalTh = original?.th ?? '';
          const originalEn = original?.en ?? '';
          const originalId = original?.id ?? '';
          const originalMs = original?.ms ?? '';
          const originalAr = original?.ar ?? '';
          
          // Check if any language changed
          const hasChange = 
            editedTh !== originalTh || 
            editedEn !== originalEn ||
            editedId !== originalId ||
            editedMs !== originalMs ||
            editedAr !== originalAr;
          
          if (hasChange) {
            changedItems.push({
              sectionId,
              contentKey,
              th: editedTh,
              en: editedEn,
              id: editedId,
              ms: editedMs,
              ar: editedAr,
              type: edited?.type || 'text',
            });
            changedSections.add(sectionId);
          }
        }
      }

      console.log('Saving changes:', changedItems.length, 'items');

      if (changedItems.length === 0) {
        setSaveStatus('success');
        setHasChanges(false);
        setTimeout(() => setSaveStatus(null), 2000);
        return;
      }

      // Save ALL items in PARALLEL (much faster!) - all 5 languages
      await Promise.all(changedItems.map(item => 
        updateContent(item.sectionId, item.contentKey, {
          th: item.th,
          en: item.en,
          id: item.id,
          ms: item.ms,
          ar: item.ar,
          type: item.type,
        })
      ));

      // Update local state (no need to reload from DB)
      setAllContent({ ...allContent, ...editedContent });
      
      setSaveStatus('success');
      setHasChanges(false);
      
      // Send refresh signal to iframe (fast - no full reload)
      // Supabase Realtime จะ trigger ด้วย แต่ postMessage เร็วกว่า
      changedSections.forEach(sectionId => {
        sendRefreshSignal(sectionId);
      });
      
      setTimeout(() => setSaveStatus(null), 2000);
    } catch (error) {
      console.error('Error saving:', error);
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="live-editor">
      {/* Header Toolbar */}
      <header className="live-editor-header">
        <div className="header-left">
          <button className="btn-back" onClick={() => navigate('/admin')}>
            <ArrowLeft size={20} />
            <span>กลับ</span>
          </button>
          
          <div className="header-divider" />
          
          <h1 className="editor-title">
            <Edit3 size={20} />
            Live Editor
          </h1>
          
          <div className="header-divider" />
          
          {/* Edit Detail Button - Show for detail pages */}
          {selectedPage && ['news-article-detail', 'social-activity-detail', 'knowledge-base-detail', 'business-tool-detail'].includes(selectedPage.id) && (
            <>
              <button
                className="btn-edit-detail"
                onClick={() => {
                  // Extract ID from path (e.g., /news-article/1 -> 1)
                  const pathParts = selectedPage.path.split('/');
                  const itemId = pathParts[pathParts.length - 1];
                  
                  // Navigate to appropriate detail editor
                  if (selectedPage.id === 'news-article-detail') {
                    navigate(`/article-editor/${itemId}`);
                  } else if (selectedPage.id === 'social-activity-detail') {
                    navigate(`/social-activity-editor/${itemId}`);
                  } else if (selectedPage.id === 'knowledge-base-detail') {
                    // Extract slug from path (e.g., /knowledge-base/example -> example)
                    navigate(`/knowledge-base-editor/${itemId}`);
                  } else if (selectedPage.id === 'business-tool-detail') {
                    navigate(`/business-tool-editor/${itemId}`);
                  } else {
                    alert(`ระบบแก้ไข ${selectedPage.name} กำลังพัฒนา`);
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  background: '#fff',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  color: '#1a4b8c',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                <Edit3 size={16} />
                <span>แก้ไข Detail</span>
              </button>
              <div className="header-divider" />
            </>
          )}
          
          {/* Page URL Input - Direct input mode */}
          <div className="page-url-input-wrapper" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            minWidth: '400px',
            maxWidth: '600px',
            flex: 1
          }}>
            <input
              type="text"
              className="page-url-input"
              placeholder="ใส่ URL เช่น: /all-promotions หรือ /#products (section) หรือ http://localhost:3000/history#products"
              value={isCustomUrlMode ? customPageUrl : (selectedPage?.path || '')}
              onChange={(e) => {
                const value = e.target.value;
                if (value.trim()) {
                  setIsCustomUrlMode(true);
                  setCustomPageUrl(value);
                  // Save URL for current page (or custom-url if no page selected)
                  const pageId = selectedPage?.id || 'custom';
                  localStorage.setItem(getPageUrlKey(pageId), value);
                } else {
                  setIsCustomUrlMode(false);
                  setCustomPageUrl('');
                  // Remove saved URL for current page
                  const pageId = selectedPage?.id || 'custom';
                  localStorage.removeItem(getPageUrlKey(pageId));
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const url = e.target.value.trim();
                  if (url) {
                    setIsCustomUrlMode(true);
                    setCustomPageUrl(url);
                    // Save URL for current page
                    const pageId = selectedPage?.id || 'custom';
                    localStorage.setItem(getPageUrlKey(pageId), url);
                    setIsLoading(true);
                    // Trigger iframe reload
                    setTimeout(() => {
                      if (iframeRef.current && publicSiteUrl) {
                        const finalUrl = url.startsWith('http://') || url.startsWith('https://') 
                          ? url 
                          : `${publicSiteUrl}${url.startsWith('/') ? '' : '/'}${url}`;
                        iframeRef.current.src = `${finalUrl}?_t=${Date.now()}`;
                      }
                    }, 100);
                  }
                }
              }}
              style={{
                flex: 1,
                padding: '8px 12px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '14px',
                outline: 'none',
                background: isCustomUrlMode ? '#f0f9ff' : '#fff'
              }}
            />
            <button
              onClick={() => {
                if (customPageUrl && publicSiteUrl) {
                  // Save URL to localStorage for current page (or custom-url if no page selected)
                  const pageId = selectedPage?.id || 'custom';
                  const urlToSave = customPageUrl.trim();
                  
                  // Save to localStorage
                  localStorage.setItem(getPageUrlKey(pageId), urlToSave);
                  console.log(`✅ บันทึก URL สำหรับหน้า "${pageId}": ${urlToSave}`);
                  
                  setIsCustomUrlMode(true);
                  
                  // If no page selected, set to custom-url
                  if (!selectedPage || selectedPage.id === 'custom-url') {
                    const customPage = PAGES.find(p => p.id === 'custom-url');
                    if (customPage) {
                      setSelectedPage(customPage);
                    }
                  }
                  
                  setIsLoading(true);
                  
                  // Parse URL to get page and section
                  let finalUrl = '';
                  let sectionId = null;
                  
                  if (urlToSave.startsWith('http://') || urlToSave.startsWith('https://')) {
                    const urlObj = new URL(urlToSave);
                    if (urlObj.hash) {
                      sectionId = urlObj.hash.substring(1);
                      finalUrl = urlToSave.split('#')[0];
                    } else {
                      finalUrl = urlToSave;
                    }
                  } else {
                    let path = urlToSave.startsWith('/') ? urlToSave : `/${urlToSave}`;
                    if (path.includes('#')) {
                      const parts = path.split('#');
                      path = parts[0];
                      sectionId = parts[1];
                    }
                    finalUrl = `${publicSiteUrl}${path}`;
                  }
                  
                  setTimeout(() => {
                    if (iframeRef.current) {
                      // Store section ID to scroll after load
                      pendingSectionIdRef.current = sectionId;
                      iframeRef.current.src = `${finalUrl}?_t=${Date.now()}`;
                      console.log(`🔄 กำลังโหลดหน้า: ${finalUrl}`);
                    }
                  }, 100);
                  
                  // Show success message
                  setSaveStatus('success');
                  setTimeout(() => setSaveStatus(null), 2000);
                } else {
                  alert('กรุณาใส่ URL และรอให้ระบบตรวจจับ URL หน้าบ้านเสร็จก่อน');
                }
              }}
              disabled={!customPageUrl || !publicSiteUrl}
              style={{
                padding: '8px 16px',
                background: (customPageUrl && publicSiteUrl) ? '#10b981' : '#ccc',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: (customPageUrl && publicSiteUrl) ? 'pointer' : 'not-allowed',
                fontSize: '14px',
                fontWeight: '500',
                whiteSpace: 'nowrap'
              }}
              title="บันทึก URL และโหลดหน้า"
            >
              บันทึก URL
            </button>
          </div>

          <div className="header-divider" />

          {/* Page Selector Dropdown - Alternative option */}
          <div className="page-selector-wrapper" ref={pageDropdownRef}>
            <button 
              className="page-selector-btn"
              onClick={() => setIsPageDropdownOpen(!isPageDropdownOpen)}
              title="เลือกหน้าจากรายการ"
            >
              <span className="page-icon">
                {isCustomUrlMode ? '🔗' : (selectedPage?.icon || '📋')}
              </span>
              <span className="page-name">
                {isCustomUrlMode 
                  ? 'Custom URL' 
                  : (selectedPage?.name || 'เลือกหน้า')
                }
              </span>
              <ChevronDown size={16} className={isPageDropdownOpen ? 'rotate' : ''} />
            </button>
            
            {isPageDropdownOpen && (
              <div className="page-dropdown">
                <div className="page-search">
                  <Search size={14} />
                  <input
                    type="text"
                    placeholder="ค้นหาหน้า..."
                    value={pageSearchTerm}
                    onChange={(e) => setPageSearchTerm(e.target.value)}
                    autoFocus
                  />
                </div>
                
                <div className="page-list">
                  {filteredPages.map(page => (
                    <button
                      key={page.id}
                      className={`page-option ${page.category === 'section' ? 'section' : ''} ${selectedPage?.id === page.id ? 'active' : ''}`}
                      onClick={() => handlePageSelect(page)}
                    >
                      <span className="page-icon">{page.icon}</span>
                      <span className="page-name-text">{page.name}</span>
                      <span className="page-path">{page.path}</span>
                      {page.note && <span className="page-note">{page.note}</span>}
                    </button>
                  ))}
                  
                  {filteredPages.length === 0 && (
                    <div className="no-pages">ไม่พบหน้าที่ค้นหา</div>
                  )}
                </div>
              </div>
            )}
          </div>
          
          {selectedSection && (
            <div className="selected-section-badge">
              <span className="section-icon">{selectedSection.icon}</span>
              <span>{selectedSection.name}</span>
              <button onClick={() => setSelectedSection(null)}>
                <X size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="header-center">
          {/* Language Switcher - 5 Languages */}
          <div className="language-switcher">
            <button 
              className={`lang-btn ${activeLanguage === 'th' ? 'active' : ''}`}
              onClick={() => handleLanguageChange('th')}
              title="ภาษาไทย"
            >
              🇹🇭
            </button>
            <button 
              className={`lang-btn ${activeLanguage === 'en' ? 'active' : ''}`}
              onClick={() => handleLanguageChange('en')}
              title="English"
            >
              🇬🇧
            </button>
            <button 
              className={`lang-btn ${activeLanguage === 'id' ? 'active' : ''}`}
              onClick={() => handleLanguageChange('id')}
              title="Bahasa Indonesia"
            >
              🇮🇩
            </button>
            <button 
              className={`lang-btn ${activeLanguage === 'ms' ? 'active' : ''}`}
              onClick={() => handleLanguageChange('ms')}
              title="Bahasa Melayu"
            >
              🇲🇾
            </button>
            <button 
              className={`lang-btn ${activeLanguage === 'ar' ? 'active' : ''}`}
              onClick={() => handleLanguageChange('ar')}
              title="العربية"
            >
              🇸🇦
            </button>
          </div>

          <div className="header-divider" />

          {/* Device Switcher */}
          <div className="device-switcher">
            <button 
              className={`device-btn ${deviceMode === 'desktop' ? 'active' : ''}`}
              onClick={() => setDeviceMode('desktop')}
              title="Desktop"
            >
              <Monitor size={18} />
            </button>
            <button 
              className={`device-btn ${deviceMode === 'tablet' ? 'active' : ''}`}
              onClick={() => setDeviceMode('tablet')}
              title="Tablet"
            >
              <Tablet size={18} />
            </button>
            <button 
              className={`device-btn ${deviceMode === 'mobile' ? 'active' : ''}`}
              onClick={() => setDeviceMode('mobile')}
              title="Mobile"
            >
              <Smartphone size={18} />
            </button>
          </div>
        </div>

        <div className="header-right">
          <button 
            className="btn-refresh"
            onClick={refreshIframe}
            onDoubleClick={forceReload}
            title="Refresh (Double-click to force reload)"
          >
            <RefreshCw size={18} />
          </button>

          {/* Port Selector */}
          {availablePorts.length > 1 && (
            <select 
              className="port-selector"
              value={publicSiteUrl}
              onChange={(e) => {
                setPublicSiteUrl(e.target.value);
                setIsLoading(true);
              }}
            >
              {availablePorts.map(port => (
                <option key={port} value={`http://localhost:${port}`}>
                  Port {port}
                </option>
              ))}
            </select>
          )}

          {/* URL Settings Button */}
          <button 
            className="btn-url-settings"
            onClick={() => {
              setCustomUrlInput(publicSiteUrl);
              setShowUrlInput(true);
            }}
            title="ตั้งค่า URL หน้าบ้าน"
          >
            <Settings size={18} />
          </button>

          <a 
            href={publicSiteUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="btn-preview"
          >
            <Eye size={18} />
            <span>ดูเว็บไซต์</span>
          </a>

          <button 
            className={`btn-save ${hasChanges ? 'has-changes' : ''}`}
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
          >
            {isSaving ? (
              <RefreshCw size={16} className="spinning" />
            ) : saveStatus === 'success' ? (
              <Check size={16} />
            ) : (
              <Save size={16} />
            )}
            <span>บันทึก</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="live-editor-content">
        {/* Sections Panel */}
        <aside className={`sections-panel ${isPanelOpen ? 'open' : 'closed'}`}>
          <div className="panel-header">
            <h3>
              <Layers size={18} />
              Sections
            </h3>
            <button 
              className="btn-toggle-panel"
              onClick={() => setIsPanelOpen(!isPanelOpen)}
            >
              {isPanelOpen ? <ChevronRight size={18} /> : <Layers size={18} />}
            </button>
          </div>

          {isPanelOpen && (
            <>
            {/* Button to open section order page */}
            <button
              className="btn-reorder-sections"
              onClick={() => navigate('/section-order')}
              title="จัดลำดับ Sections"
            >
              <Layers size={16} />
              <span>จัดลำดับ Sections</span>
            </button>
            
            <div className="sections-list">
              {getCurrentPageSections().filter(s => {
                // If we have ordered sections with visibility, filter hidden ones
                if (orderedSections) {
                  const orderedSection = orderedSections.find(os => os.id === s.id);
                  return orderedSection?.visible !== false;
                }
                return true;
              }).map((section) => (
                <button
                  key={section.id}
                  className={`section-item ${selectedSection?.id === section.id ? 'active' : ''}`}
                  onClick={() => handleSelectSection(section)}
                  onMouseEnter={() => setHoveredSection(section.id)}
                  onMouseLeave={() => setHoveredSection(null)}
                >
                  <span className="section-icon">{section.icon}</span>
                  <div className="section-info">
                    <span className="section-name">{section.name}</span>
                    <span className="section-desc">{section.description}</span>
                  </div>
                  <ChevronRight size={16} className="section-arrow" />
                </button>
              ))}
              
              {/* Show message when page has no sections */}
              {getCurrentPageSections().length === 0 && (
                <div className="no-sections-message">
                  <p>หน้านี้ยังไม่มี sections</p>
                </div>
              )}
            </div>
            </>
          )}
        </aside>

        {/* Preview Area */}
        <main className="preview-area">
          <div 
            className={`preview-container device-${deviceMode}`}
            style={{ maxWidth: deviceWidths[deviceMode] }}
          >
            {(isLoading || isDetectingPort) && (
              <div className="preview-loading">
                <RefreshCw size={32} className="spinning" />
                <p>{isDetectingPort ? 'กำลังค้นหาเว็บไซต์...' : 'กำลังโหลดหน้าเว็บ...'}</p>
                {isDetectingPort && (
                  <span className="detecting-info">ตรวจสอบ port ที่ใช้งานได้</span>
                )}
              </div>
            )}
            
            {!isDetectingPort && publicSiteUrl && (
              <>
                <iframe
                  ref={iframeRef}
                  src={getIframeUrl().url}
                  title="Live Preview"
                  className="preview-iframe"
                  onLoad={handleIframeLoad}
                  onError={(e) => {
                    console.error('Iframe load error:', e);
                    setIsLoading(false);
                  }}
                  sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals"
                />
                {/* Show URL for debugging */}
                <div style={{ 
                  position: 'absolute', 
                  bottom: 10, 
                  left: 10, 
                  background: 'rgba(0,0,0,0.7)', 
                  color: 'white', 
                  padding: '4px 8px', 
                  borderRadius: '4px', 
                  fontSize: '11px',
                  zIndex: 1000
                }}>
                  {getIframeUrl().url}
                </div>
              </>
            )}
            
            {!isDetectingPort && !publicSiteUrl && (
              <div className="preview-error">
                <AlertCircle size={48} />
                <h3>ไม่พบเว็บไซต์หน้าบ้าน</h3>
                <p>กรุณาเปิดเว็บไซต์หน้าบ้านก่อน แล้วรีเฟรชหน้านี้</p>
                <code>npm start</code>
              </div>
            )}

            {hoveredSection && (
              <div className="section-highlight-indicator">
                <span>🎯 {SECTIONS.find(s => s.id === hoveredSection)?.name}</span>
              </div>
            )}
          </div>
        </main>

        {/* Properties Panel - Right Sidebar */}
        {selectedSection ? (
          <aside className="properties-panel" style={{ width: panelWidth }}>
            <div 
              className="properties-panel-resize-handle"
              onMouseDown={(e) => {
                e.preventDefault();
                const startX = e.clientX;
                const startWidth = panelWidth;
                const minWidth = 350;
                const maxWidth = 800;
                
                const handleMouseMove = (e) => {
                  const diff = startX - e.clientX; // Reverse because we're resizing from left
                  const newWidth = Math.max(minWidth, Math.min(maxWidth, startWidth + diff));
                  setPanelWidth(newWidth);
                };
                
                  const handleMouseUp = () => {
                  document.removeEventListener('mousemove', handleMouseMove);
                  document.removeEventListener('mouseup', handleMouseUp);
                  document.body.style.cursor = '';
                  document.body.style.userSelect = '';
                  // Save width to localStorage
                  const currentWidth = parseInt(document.querySelector('.properties-panel')?.style.width || '450');
                  localStorage.setItem('liveEditorPanelWidth', currentWidth.toString());
                };
                
                document.addEventListener('mousemove', handleMouseMove);
                document.addEventListener('mouseup', handleMouseUp);
                document.body.style.cursor = 'col-resize';
                document.body.style.userSelect = 'none';
              }}
            />
            <div className="panel-header">
              <h3>
                <Settings size={18} />
                แก้ไข: {selectedSection.name}
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={() => setSelectedSection(null)}>
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="properties-content">
              {selectedSection.id === 'hero' && isLoadingContent ? (
                <div className="loading-content">
                  <RefreshCw size={24} className="spinning" />
                  <p>กำลังโหลด...</p>
                </div>
              ) : selectedSection.id === 'hero' ? (
                /* Hero Section - Special Editor */
                <div className="section-editor">
                  <div className="current-language">
                    <Globe size={14} />
                    <span>กำลังแก้ไข: {getLanguageLabel(activeLanguage)}</span>
                  </div>
                  <HeroEditor
                    content={editedContent['hero'] || {}}
                    onChange={(key, value, lang) => handleContentChange('hero', key, value, lang)}
                    language={activeLanguage}
                  />
                  {hasChanges && (
                    <div className="save-reminder">
                      <AlertCircle size={16} />
                      <span>มีการเปลี่ยนแปลง กด "บันทึก" เพื่อเก็บข้อมูล</span>
                    </div>
                  )}
                </div>
              ) : selectedSection.id === 'products' ? (
                /* Products Section - Card Editor */
                <div className="section-editor">
                  <div className="current-language">
                    <Globe size={14} />
                    <span>กำลังแก้ไข: {getLanguageLabel(activeLanguage)}</span>
                  </div>
                  <ProductsEditor
                    content={editedContent['products'] || {}}
                    onChange={(key, value, lang) => handleContentChange('products', key, value, lang)}
                    language={activeLanguage}
                  />
                  {hasChanges && (
                    <div className="save-reminder">
                      <AlertCircle size={16} />
                      <span>มีการเปลี่ยนแปลง กด "บันทึก" เพื่อเก็บข้อมูล</span>
                    </div>
                  )}
                </div>
              ) : selectedSection.id === 'promotions' ? (
                /* Promotions Section - Card Editor */
                <div className="section-editor">
                  <div className="current-language">
                    <Globe size={14} />
                    <span>กำลังแก้ไข: {getLanguageLabel(activeLanguage)}</span>
                  </div>
                  <PromotionsEditor
                    content={editedContent['promotions'] || {}}
                    onChange={(key, value, lang) => handleContentChange('promotions', key, value, lang)}
                    language={activeLanguage}
                  />
                  {hasChanges && (
                    <div className="save-reminder">
                      <AlertCircle size={16} />
                      <span>มีการเปลี่ยนแปลง กด "บันทึก" เพื่อเก็บข้อมูล</span>
                    </div>
                  )}
                </div>
              ) : selectedSection.id === 'knowledge-base' ? (
                /* Knowledge Base Section - Card Editor */
                <div className="section-editor">
                  <div className="current-language">
                    <Globe size={14} />
                    <span>กำลังแก้ไข: {getLanguageLabel(activeLanguage)}</span>
                  </div>
                  <KnowledgeBaseEditor
                    content={editedContent['knowledge-base'] || {}}
                    onChange={(key, value, lang) => handleContentChange('knowledge-base', key, value, lang)}
                    language={activeLanguage}
                  />
                  {hasChanges && (
                    <div className="save-reminder">
                      <AlertCircle size={16} />
                      <span>มีการเปลี่ยนแปลง กด "บันทึก" เพื่อเก็บข้อมูล</span>
                    </div>
                  )}
                </div>
              ) : selectedSection.id === 'travel-rewards' ? (
                /* Travel Rewards Section - Card Editor */
                <div className="section-editor">
                  <div className="current-language">
                    <Globe size={14} />
                    <span>กำลังแก้ไข: {getLanguageLabel(activeLanguage)}</span>
                  </div>
                  <TravelRewardsEditor
                    content={editedContent['travel-rewards'] || {}}
                    onChange={(key, value, lang) => handleContentChange('travel-rewards', key, value, lang)}
                    language={activeLanguage}
                  />
                  {hasChanges && (
                    <div className="save-reminder">
                      <AlertCircle size={16} />
                      <span>มีการเปลี่ยนแปลง กด "บันทึก" เพื่อเก็บข้อมูล</span>
                    </div>
                  )}
                </div>
              ) : selectedSection.id === 'news-articles' ? (
                /* News & Articles Section - Full Article Editor */
                <div className="section-editor">
                  <div className="current-language">
                    <Globe size={14} />
                    <span>กำลังแก้ไข: {getLanguageLabel(activeLanguage)}</span>
                  </div>
                  <NewsArticlesEditor
                    content={editedContent['news-articles'] || {}}
                    onChange={(key, value, lang) => handleContentChange('news-articles', key, value, lang)}
                    language={activeLanguage}
                  />
                  {hasChanges && (
                    <div className="save-reminder">
                      <AlertCircle size={16} />
                      <span>มีการเปลี่ยนแปลง กด "บันทึก" เพื่อเก็บข้อมูล</span>
                    </div>
                  )}
                </div>
              ) : selectedSection.id === 'business-tools' ? (
                /* Business Tools Section - Card Editor with Icons */
                <div className="section-editor">
                  <div className="current-language">
                    <Globe size={14} />
                    <span>กำลังแก้ไข: {getLanguageLabel(activeLanguage)}</span>
                  </div>
                  <BusinessToolsEditor
                    content={editedContent['business-tools'] || {}}
                    onChange={(key, value, lang) => handleContentChange('business-tools', key, value, lang)}
                    language={activeLanguage}
                  />
                  {hasChanges && (
                    <div className="save-reminder">
                      <AlertCircle size={16} />
                      <span>มีการเปลี่ยนแปลง กด "บันทึก" เพื่อเก็บข้อมูล</span>
                    </div>
                  )}
                </div>
              ) : selectedSection.id === 'calendar-events' ? (
                /* Calendar Events Section - Full Calendar Editor */
                <div className="section-editor calendar-editor-wrapper">
                  <CalendarEditor />
                </div>
              ) : selectedSection.id === 'social-activity-content' ? (
                /* Social Activity Content - Show Activities List */
                <div className="section-editor">
                  <div className="current-language">
                    <Globe size={14} />
                    <span>กำลังแก้ไข: {getLanguageLabel(activeLanguage)}</span>
                  </div>

                  {/* Intro Text Field */}
                  {selectedSection.fields.map((field) => (
                    <div key={field.key} className="editor-group" style={{ marginBottom: '24px' }}>
                      <label>{field.label}</label>
                      {field.type === 'textarea' ? (
                        <textarea
                          value={getContentValue(selectedSection.id, field.key, activeLanguage)}
                          placeholder={field.placeholder}
                          rows={3}
                          onChange={(e) => handleContentChange(
                            selectedSection.id, 
                            field.key, 
                            e.target.value, 
                            activeLanguage
                          )}
                        />
                      ) : (
                        <input
                          type="text"
                          value={getContentValue(selectedSection.id, field.key, activeLanguage)}
                          placeholder={field.placeholder}
                          onChange={(e) => handleContentChange(
                            selectedSection.id, 
                            field.key, 
                            e.target.value, 
                            activeLanguage
                          )}
                        />
                      )}
                    </div>
                  ))}

                  {/* Activities List - Card Style */}
                  <div className="activities-list-section" style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid #334155' }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      marginBottom: '20px',
                      flexWrap: 'wrap',
                      gap: '12px'
                    }}>
                      <h4 style={{ 
                        margin: 0,
                        fontSize: '16px', 
                        fontWeight: '600',
                        color: '#e2e8f0',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}>
                        <Layers size={16} />
                        รายการกิจกรรม ({activitiesList.length} รายการ)
                      </h4>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {activitiesList.length < 4 && (
                          <button
                            onClick={async () => {
                              if (window.confirm('ต้องการโหลดข้อมูลเริ่มต้น 4 กิจกรรมจากหน้าบ้านหรือไม่? (จะบันทึกทับข้อมูลเดิม)')) {
                                setIsSavingActivities(true);
                                try {
                                  // Default activities 4 อัน
                                  const defaultActivities = [
                                    {
                                      id: 1,
                                      title: "สร้างถนนสู่โรงเรียนบ้านกุดน้ำใส",
                                      titleTh: "สร้างถนนสู่โรงเรียนบ้านกุดน้ำใส",
                                      heroSubtitle: "บริจาคเงินเพื่อโครงสร้างพื้นฐานด้านการศึกษา",
                                      heroSubtitleTh: "บริจาคเงินเพื่อโครงสร้างพื้นฐานด้านการศึกษา",
                                      mainTitle: "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
                                      mainTitleTh: "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
                                      description1: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด ดำเนินกิจกรรมเพื่อสังคม (CSR) ต่อเนื่องกับโครงการ \"เติมฝัน แบ่งปันน้ำใจสู่เด็ก\" ด้วยการบริจาคเงิน 150,000 บาท เพื่อสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และทีมนักธุรกิจจากสาขาสกลนคร",
                                      description1Th: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด ดำเนินกิจกรรมเพื่อสังคม (CSR) ต่อเนื่องกับโครงการ \"เติมฝัน แบ่งปันน้ำใจสู่เด็ก\" ด้วยการบริจาคเงิน 150,000 บาท เพื่อสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และทีมนักธุรกิจจากสาขาสกลนคร",
                                      details: [
                                        "โครงการ: เติมฝัน แบ่งปันน้ำใจสู่เด็ก",
                                        "จำนวนเงินบริจาค: 150,000 บาท",
                                        "สถานที่: โรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
                                        "นำโดย: คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ",
                                        "วัตถุประสงค์: สร้างถนนทางเข้าเพื่อการเข้าถึงโรงเรียนที่ดีขึ้น"
                                      ],
                                      closing: "กิจกรรม CSR นี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการสนับสนุนการศึกษาและพัฒนาคุณภาพชีวิตของชุมชน",
                                      closingTh: "กิจกรรม CSR นี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการสนับสนุนการศึกษาและพัฒนาคุณภาพชีวิตของชุมชน",
                                      image: "/images/8100_1643603010_65984 (1).jpg",
                                      visible: true,
                                    },
                                    {
                                      id: 2,
                                      title: "เพาะปัญญา โอบรับความรู้",
                                      titleTh: "เพาะปัญญา โอบรับความรู้",
                                      heroSubtitle: "สนับสนุนการศึกษาและโครงการทุนการศึกษา",
                                      heroSubtitleTh: "สนับสนุนการศึกษาและโครงการทุนการศึกษา",
                                      mainTitle: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ CSR \"เพาะปัญญา โอบรับความรู้\"",
                                      mainTitleTh: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ CSR \"เพาะปัญญา โอบรับความรู้\"",
                                      description1: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ \"เพาะปัญญา โอบรับความรู้\" มุ่งจุดประกายแสงสว่างในความมืดและสร้างโอกาสในการพัฒนาศักยภาพทางความรู้ จัดขึ้นเมื่อวันพฤหัสบดีที่ 27 มิถุนายน ณ โรงเรียนธรรมิกาวิทยาราม ในพระบรมราชูปถัมภ์ จังหวัดเพชรบุรี ระดมทุนได้มากกว่า 210,000 บาท",
                                      description1Th: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ \"เพาะปัญญา โอบรับความรู้\" มุ่งจุดประกายแสงสว่างในความมืดและสร้างโอกาสในการพัฒนาศักยภาพทางความรู้ จัดขึ้นเมื่อวันพฤหัสบดีที่ 27 มิถุนายน ณ โรงเรียนธรรมิกาวิทยาราม ในพระบรมราชูปถัมภ์ จังหวัดเพชรบุรี ระดมทุนได้มากกว่า 210,000 บาท",
                                      details: [
                                        "โครงการ: เพาะปัญญา โอบรับความรู้",
                                        "วันที่: วันพฤหัสบดีที่ 27 มิถุนายน",
                                        "สถานที่: โรงเรียนธรรมิกาวิทยาราม ในพระบรมราชูปถัมภ์ จังหวัดเพชรบุรี",
                                        "ระดมทุนได้: มากกว่า 210,000 บาท",
                                        "วัตถุประสงค์: ทุนการศึกษาและการสนับสนุนการศึกษาสำหรับนักเรียนด้อยโอกาส"
                                      ],
                                      closing: "โครงการทุนการศึกษานี้สะท้อนความเชื่อของ Happy MPM ที่ว่าการศึกษาคือเส้นทางสู่อนาคตที่สดใสของเยาวชนไทย",
                                      closingTh: "โครงการทุนการศึกษานี้สะท้อนความเชื่อของ Happy MPM ที่ว่าการศึกษาคือเส้นทางสู่อนาคตที่สดใสของเยาวชนไทย",
                                      image: "/images/8100_1643603010_65984 (1).jpg",
                                      visible: true,
                                    },
                                    {
                                      id: 3,
                                      title: "ช่วยเหลือผู้ประสบภัยน้ำท่วมอุบลราชธานี",
                                      titleTh: "ช่วยเหลือผู้ประสบภัยน้ำท่วมอุบลราชธานี",
                                      heroSubtitle: "การบรรเทาทุกข์ฉุกเฉินและการสนับสนุนชุมชน",
                                      heroSubtitleTh: "การบรรเทาทุกข์ฉุกเฉินและการสนับสนุนชุมชน",
                                      mainTitle: "Happy MPM ร่วมช่วยเหลือผู้ประสบภัยน้ำท่วมในจังหวัดอุบลราชธานี",
                                      mainTitleTh: "Happy MPM ร่วมช่วยเหลือผู้ประสบภัยน้ำท่วมในจังหวัดอุบลราชธานี",
                                      description1: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด นำโดยคุณสุกิจและคุณอารยา สัตย์เพริศพราย ประธานและรองประธาน คุณณพวิทย์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายการตลาด คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และผู้บริหาร บริจาคเงินเพื่อช่วยเหลือผู้ประสบภัยน้ำท่วม",
                                      description1Th: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด นำโดยคุณสุกิจและคุณอารยา สัตย์เพริศพราย ประธานและรองประธาน คุณณพวิทย์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายการตลาด คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และผู้บริหาร บริจาคเงินเพื่อช่วยเหลือผู้ประสบภัยน้ำท่วม",
                                      details: [
                                        "วันที่: วันพฤหัสบดีที่ 26 กันยายน",
                                        "สถานที่: จังหวัดอุบลราชธานี",
                                        "นำโดย: คุณสุกิจและคุณอารยา สัตย์เพริศพราย (ประธานและรองประธาน)",
                                        "ตัวแทน: คุณพีรพงษ์ ลางพูล",
                                        "การช่วยเหลือ: เงินทุนและสิ่งของจำเป็น"
                                      ],
                                      closing: "การตอบสนองอย่างรวดเร็วของ Happy MPM ต่อภัยธรรมชาติแสดงให้เห็นถึงความมุ่งมั่นในการสนับสนุนชุมชนในยามวิกฤต",
                                      closingTh: "การตอบสนองอย่างรวดเร็วของ Happy MPM ต่อภัยธรรมชาติแสดงให้เห็นถึงความมุ่งมั่นในการสนับสนุนชุมชนในยามวิกฤต",
                                      image: "/images/8100_1643603010_65984 (1).jpg",
                                      visible: true,
                                    },
                                    {
                                      id: 4,
                                      title: "สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
                                      titleTh: "สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
                                      heroSubtitle: "เสริมพลังนักกีฬาและสนับสนุนชุมชน",
                                      heroSubtitleTh: "เสริมพลังนักกีฬาและสนับสนุนชุมชน",
                                      mainTitle: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
                                      mainTitleTh: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
                                      description1: "เมื่อวันที่ 13 กันยายน บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ ยืนยันความมุ่งมั่นในการคืนความสุขสู่สังคมด้วยการบริจาคเงิน 734,100 บาท ให้แก่สมาคมกีฬาคนพิการแห่งประเทศไทย ในพระบรมราชูปถัมภ์",
                                      description1Th: "เมื่อวันที่ 13 กันยายน บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ ยืนยันความมุ่งมั่นในการคืนความสุขสู่สังคมด้วยการบริจาคเงิน 734,100 บาท ให้แก่สมาคมกีฬาคนพิการแห่งประเทศไทย ในพระบรมราชูปถัมภ์",
                                      details: [
                                        "วันที่: 13 กันยายน",
                                        "จำนวนเงินบริจาค: 734,100 บาท",
                                        "ผู้รับ: สมาคมกีฬาคนพิการแห่งประเทศไทย ในพระบรมราชูปถัมภ์",
                                        "นำโดย: คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ",
                                        "วัตถุประสงค์: สนับสนุนกีฬายิงธนูและเตรียมทีมแข่งขัน ASEAN Para Games"
                                      ],
                                      closing: "การบริจาคนี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการเสริมพลังผู้พิการและสนับสนุนการพัฒนากีฬาพาราลิมปิกของไทย",
                                      closingTh: "การบริจาคนี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการเสริมพลังผู้พิการและสนับสนุนการพัฒนากีฬาพาราลิมปิกของไทย",
                                      image: "/images/8100_1643603010_65984 (1).jpg",
                                      visible: true,
                                    },
                                  ];
                                  
                                  await updateContent('social-activities', 'activities', {
                                    th: JSON.stringify(defaultActivities),
                                    en: JSON.stringify(defaultActivities),
                                    id: JSON.stringify(defaultActivities),  // Indonesian
                                    ms: JSON.stringify(defaultActivities),  // Malay
                                    ar: JSON.stringify(defaultActivities),  // Arabic
                                    type: 'json',
                                  });
                                  
                                  setActivitiesList(defaultActivities);
                                  setHasChanges(false);
                                  sendRefreshSignal('social-activities');
                                  alert('✅ โหลดข้อมูล 4 กิจกรรมเรียบร้อยแล้ว!');
                                } catch (error) {
                                  console.error('Error loading default data:', error);
                                  alert('เกิดข้อผิดพลาดในการโหลดข้อมูล: ' + error.message);
                                } finally {
                                  setIsSavingActivities(false);
                                }
                              }
                            }}
                            disabled={isSavingActivities}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '8px 14px',
                              background: isSavingActivities ? '#64748b' : '#3b82f6',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '6px',
                              fontSize: '13px',
                              fontWeight: '600',
                              cursor: isSavingActivities ? 'not-allowed' : 'pointer',
                              transition: 'all 0.2s'
                            }}
                            title="โหลดข้อมูลเริ่มต้น 4 กิจกรรมจากหน้าบ้าน"
                          >
                            <RefreshCw size={16} className={isSavingActivities ? "spinning" : ""} />
                            <span>{isSavingActivities ? 'กำลังโหลด...' : 'โหลดข้อมูล 4 กิจกรรม'}</span>
                          </button>
                        )}
                        <button
                          onClick={createNewActivity}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '8px 14px',
                            background: '#10b981',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.background = '#059669';
                            e.target.style.transform = 'translateY(-1px)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = '#10b981';
                            e.target.style.transform = 'translateY(0)';
                          }}
                        >
                          <Plus size={16} />
                          <span>เพิ่มกิจกรรม</span>
                        </button>
                      </div>
                    </div>

                    {isLoadingActivities ? (
                      <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
                        <RefreshCw size={24} className="spinning" style={{ marginBottom: '12px', display: 'block', margin: '0 auto 12px' }} />
                        <p>กำลังโหลด...</p>
                      </div>
                    ) : activitiesList.length === 0 ? (
                      <div style={{ 
                        textAlign: 'center', 
                        padding: '40px 20px', 
                        color: '#94a3b8',
                        background: '#1e293b',
                        borderRadius: '8px',
                        border: '1px dashed #334155'
                      }}>
                        <Layers size={32} style={{ marginBottom: '12px', opacity: 0.5 }} />
                        <p style={{ margin: 0 }}>ยังไม่มีกิจกรรม</p>
                      </div>
                    ) : (
                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                        gap: '16px'
                      }}>
                        {activitiesList.map((activity, index) => {
                          const title = activeLanguage === 'th' 
                            ? (activity.titleTh || activity.title || activity.mainTitleTh || activity.mainTitle || `กิจกรรม ${index + 1}`)
                            : (activity.title || activity.titleTh || activity.mainTitle || activity.mainTitleTh || `Activity ${index + 1}`);
                          const image = activity.image || '/images/placeholder.jpg';
                          
                          return (
                            <div 
                              key={activity.id || index}
                              style={{
                                background: '#1e293b',
                                border: '1px solid #334155',
                                borderRadius: '12px',
                                overflow: 'hidden',
                                transition: 'all 0.3s',
                                cursor: 'pointer',
                                position: 'relative'
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = '#10b981';
                                e.currentTarget.style.transform = 'translateY(-4px)';
                                e.currentTarget.style.boxShadow = '0 8px 24px rgba(16, 185, 129, 0.2)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = '#334155';
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                              }}
                            >
                              {/* Image */}
                              <div style={{
                                width: '100%',
                                height: '180px',
                                overflow: 'hidden',
                                background: '#0f172a',
                                position: 'relative'
                              }}>
                                <img 
                                  src={image} 
                                  alt={title}
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    objectFit: 'cover',
                                    transition: 'transform 0.3s'
                                  }}
                                  onError={(e) => {
                                    e.target.src = '/images/placeholder.jpg';
                                  }}
                                  onMouseEnter={(e) => {
                                    e.target.style.transform = 'scale(1.05)';
                                  }}
                                  onMouseLeave={(e) => {
                                    e.target.style.transform = 'scale(1)';
                                  }}
                                />
                                <div style={{
                                  position: 'absolute',
                                  top: '8px',
                                  right: '8px',
                                  display: 'flex',
                                  gap: '4px',
                                  alignItems: 'flex-start'
                                }}>
                                  <div style={{
                                    background: 'rgba(0, 0, 0, 0.6)',
                                    color: '#fff',
                                    padding: '4px 8px',
                                    borderRadius: '4px',
                                    fontSize: '11px',
                                    fontWeight: '600'
                                  }}>
                                    #{activity.id || index + 1}
                                  </div>
                                  {activity.visible === false && (
                                    <div style={{
                                      background: 'rgba(239, 68, 68, 0.8)',
                                      color: '#fff',
                                      padding: '4px 6px',
                                      borderRadius: '4px',
                                      fontSize: '10px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '4px'
                                    }}>
                                      <EyeOff size={10} />
                                      <span>ซ่อน</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                              
                              {/* Content */}
                              <div style={{ padding: '16px' }}>
                                <h5 style={{
                                  margin: 0,
                                  marginBottom: '12px',
                                  fontSize: '15px',
                                  fontWeight: '600',
                                  color: activity.visible === false ? '#64748b' : '#e2e8f0',
                                  lineHeight: '1.4',
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden',
                                  minHeight: '42px',
                                  textDecoration: activity.visible === false ? 'line-through' : 'none',
                                  opacity: activity.visible === false ? 0.6 : 1
                                }}>
                                  {title}
                                </h5>
                                
                                {/* Action Buttons */}
                                <div style={{ 
                                  display: 'flex', 
                                  gap: '8px',
                                  marginTop: '12px'
                                }}>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigate(`/social-activity-editor/${activity.id || index + 1}`);
                                    }}
                                    style={{
                                      flex: 1,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      gap: '6px',
                                      padding: '8px 12px',
                                      background: '#10b981',
                                      color: '#fff',
                                      border: 'none',
                                      borderRadius: '6px',
                                      fontSize: '13px',
                                      fontWeight: '600',
                                      cursor: 'pointer',
                                      transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={(e) => {
                                      e.target.style.background = '#059669';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.target.style.background = '#10b981';
                                    }}
                                  >
                                    <Edit3 size={14} />
                                    <span>แก้ไข</span>
                                  </button>
                                  
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      toggleActivityVisible(activity.id || index + 1);
                                    }}
                                    title={activity.visible !== false ? 'ซ่อนกิจกรรม' : 'แสดงกิจกรรม'}
                                    style={{
                                      padding: '8px 10px',
                                      background: activity.visible === false ? '#10b981' : '#64748b',
                                      color: '#fff',
                                      border: 'none',
                                      borderRadius: '6px',
                                      cursor: 'pointer',
                                      transition: 'all 0.2s',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center'
                                    }}
                                    onMouseEnter={(e) => {
                                      e.target.style.background = activity.visible === false ? '#059669' : '#475569';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.target.style.background = activity.visible === false ? '#10b981' : '#64748b';
                                    }}
                                  >
                                    {activity.visible === false ? <Eye size={14} /> : <EyeOff size={14} />}
                                  </button>
                                  
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteActivity(activity.id || index + 1);
                                    }}
                                    title="ลบกิจกรรม"
                                    style={{
                                      padding: '8px 10px',
                                      background: '#ef4444',
                                      color: '#fff',
                                      border: 'none',
                                      borderRadius: '6px',
                                      cursor: 'pointer',
                                      transition: 'all 0.2s',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center'
                                    }}
                                    onMouseEnter={(e) => {
                                      e.target.style.background = '#dc2626';
                                    }}
                                    onMouseLeave={(e) => {
                                      e.target.style.background = '#ef4444';
                                    }}
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Save Button for Activities List */}
                  {hasChanges && (
                    <div style={{
                      marginTop: '24px',
                      paddingTop: '24px',
                      borderTop: '1px solid #334155',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fbbf24' }}>
                        <AlertCircle size={16} />
                        <span style={{ fontSize: '13px' }}>มีการเปลี่ยนแปลง</span>
                      </div>
                      <button
                        onClick={saveActivitiesList}
                        disabled={isSavingActivities}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          padding: '10px 20px',
                          background: isSavingActivities ? '#64748b' : '#10b981',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '14px',
                          fontWeight: '600',
                          cursor: isSavingActivities ? 'not-allowed' : 'pointer',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSavingActivities) {
                            e.target.style.background = '#059669';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isSavingActivities) {
                            e.target.style.background = '#10b981';
                          }
                        }}
                      >
                        {isSavingActivities ? (
                          <>
                            <RefreshCw size={16} className="spinning" />
                            <span>กำลังบันทึก...</span>
                          </>
                        ) : (
                          <>
                            <Save size={16} />
                            <span>บันทึกกิจกรรม</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              ) : selectedSection.id === 'awards-content' ? (
                /* Awards Content - รายการรางวัล (ตัวแสดงรางวัล) อยู่บนสุด แล้วค่อยฟิลด์ข้อความ */
                <div className="section-editor">
                  <div className="current-language">
                    <Globe size={14} />
                    <span>กำลังแก้ไข: {getLanguageLabel(activeLanguage)}</span>
                  </div>

                  {/* ส่วนนี้คือตัวแสดงรางวัลบนหน้าบ้าน - แก้ไข/เพิ่ม/ลบรางวัล */}
                  <h4 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: '600', color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Layers size={18} />
                    รายการรางวัล (ตัวที่แสดงบนหน้า /awards)
                  </h4>
                  <div className="activities-list-section" style={{ marginTop: '0', marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid #334155' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                      <span style={{ fontSize: '14px', color: '#94a3b8' }}>{awardsList.length} รายการ</span>
                      <button
                        onClick={createAward}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
                      >
                        <Plus size={16} />
                        เพิ่มรางวัล
                      </button>
                    </div>

                    {isLoadingAwards ? (
                      <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8' }}>
                        <RefreshCw size={24} className="spinning" style={{ marginBottom: '12px', display: 'block', margin: '0 auto 12px' }} />
                        <p>กำลังโหลด...</p>
                      </div>
                    ) : awardsList.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '40px 20px', color: '#94a3b8', background: '#1e293b', borderRadius: '8px', border: '1px dashed #334155' }}>
                        <Layers size={32} style={{ marginBottom: '12px', opacity: 0.5 }} />
                        <p style={{ margin: 0 }}>ยังไม่มีรางวัล</p>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {awardsList.map((award, index) => (
                          <div key={award.id || index} style={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', padding: '16px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                              <span style={{ color: '#94a3b8', fontSize: '13px', fontWeight: '600' }}>#{award.id || index + 1}</span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span style={{ fontSize: '12px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }} title="แก้ไขในช่องด้านล่าง">
                                  <Edit3 size={14} />
                                  แก้ไข
                                </span>
                                <button onClick={() => deleteAward(award.id)} title="ลบรางวัล" style={{ padding: '6px 10px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                  <Trash2 size={14} />
                                  ลบ
                                </button>
                              </div>
                            </div>
                            <div style={{ display: 'grid', gap: '10px' }}>
                              <input type="text" placeholder="หัวข้อ (ไทย)" value={award.title_th || ''} onChange={(e) => updateAwardItem(award.id, 'title_th', e.target.value)} style={{ padding: '8px 12px', background: '#0f172a', border: '1px solid #334155', borderRadius: '6px', color: '#e2e8f0', fontSize: '14px' }} />
                              <input type="text" placeholder="Title (EN)" value={award.title_en || ''} onChange={(e) => updateAwardItem(award.id, 'title_en', e.target.value)} style={{ padding: '8px 12px', background: '#0f172a', border: '1px solid #334155', borderRadius: '6px', color: '#e2e8f0', fontSize: '14px' }} />
                              <textarea placeholder="คำบรรยาย (ไทย)" value={award.desc_th || ''} onChange={(e) => updateAwardItem(award.id, 'desc_th', e.target.value)} rows={2} style={{ padding: '8px 12px', background: '#0f172a', border: '1px solid #334155', borderRadius: '6px', color: '#e2e8f0', fontSize: '14px', resize: 'vertical' }} />
                              <textarea placeholder="Description (EN)" value={award.desc_en || ''} onChange={(e) => updateAwardItem(award.id, 'desc_en', e.target.value)} rows={2} style={{ padding: '8px 12px', background: '#0f172a', border: '1px solid #334155', borderRadius: '6px', color: '#e2e8f0', fontSize: '14px', resize: 'vertical' }} />
                              <input type="text" placeholder="URL รูป (ไม่บังคับ)" value={award.image_url || ''} onChange={(e) => updateAwardItem(award.id, 'image_url', e.target.value)} style={{ padding: '8px 12px', background: '#0f172a', border: '1px solid #334155', borderRadius: '6px', color: '#e2e8f0', fontSize: '14px' }} />
                              <input type="text" placeholder="แท็ก/ป้าย (ไทย) เช่น CH สวิตเซอร์แลนด์" value={award.tag_th || ''} onChange={(e) => updateAwardItem(award.id, 'tag_th', e.target.value)} style={{ padding: '8px 12px', background: '#0f172a', border: '1px solid #334155', borderRadius: '6px', color: '#e2e8f0', fontSize: '14px' }} />
                              <input type="text" placeholder="Tag (EN) e.g. CH Switzerland" value={award.tag_en || ''} onChange={(e) => updateAwardItem(award.id, 'tag_en', e.target.value)} style={{ padding: '8px 12px', background: '#0f172a', border: '1px solid #334155', borderRadius: '6px', color: '#e2e8f0', fontSize: '14px' }} />
                                                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {hasChanges && (
                      <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fbbf24' }}>
                          <AlertCircle size={16} />
                          <span style={{ fontSize: '13px' }}>มีการเปลี่ยนแปลง</span>
                        </div>
                        <button onClick={saveAwardsList} disabled={isSavingAwards} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: isSavingAwards ? '#64748b' : '#10b981', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: '600', cursor: isSavingAwards ? 'not-allowed' : 'pointer' }}>
                          {isSavingAwards ? <><RefreshCw size={16} className="spinning" /> กำลังบันทึก...</> : <><Save size={16} /> บันทึกรางวัล</>}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* ข้อความหน้าหลัก (หัวข้อรางวัลเด่น, ปิดท้าย ฯลฯ) */}
                  <h4 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: '600', color: '#94a3b8' }}>ข้อความหน้าหลัก</h4>
                  {selectedSection.fields.map((field) => (
                    <div key={field.key} className="editor-group" style={{ marginBottom: '24px' }}>
                      <label>{field.label}</label>
                      {field.type === 'textarea' ? (
                        <textarea
                          value={getContentValue(selectedSection.id, field.key, activeLanguage)}
                          placeholder={field.placeholder}
                          rows={3}
                          onChange={(e) => handleContentChange(selectedSection.id, field.key, e.target.value, activeLanguage)}
                        />
                      ) : (
                        <input
                          type="text"
                          value={getContentValue(selectedSection.id, field.key, activeLanguage)}
                          placeholder={field.placeholder}
                          onChange={(e) => handleContentChange(selectedSection.id, field.key, e.target.value, activeLanguage)}
                        />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                /* Other Sections - Simple Editor */
                <div className="section-editor">
                  <div className="current-language">
                    <Globe size={14} />
                    <span>กำลังแก้ไข: {getLanguageLabel(activeLanguage)}</span>
                  </div>

                  {selectedSection.fields.map((field) => (
                    <div key={field.key} className="editor-group">
                      <label>{field.label}</label>
                      {field.type === 'textarea' ? (
                        <textarea
                          value={getContentValue(selectedSection.id, field.key, activeLanguage)}
                          placeholder={field.placeholder}
                          rows={3}
                          onChange={(e) => handleContentChange(
                            selectedSection.id, 
                            field.key, 
                            e.target.value, 
                            activeLanguage
                          )}
                        />
                      ) : (
                        <input
                          type="text"
                          value={getContentValue(selectedSection.id, field.key, activeLanguage)}
                          placeholder={field.placeholder}
                          onChange={(e) => handleContentChange(
                            selectedSection.id, 
                            field.key, 
                            e.target.value, 
                            activeLanguage
                          )}
                        />
                      )}
                    </div>
                  ))}

                  {hasChanges && (
                    <div className="save-reminder">
                      <AlertCircle size={16} />
                      <span>มีการเปลี่ยนแปลง กด "บันทึก" เพื่อเก็บข้อมูล</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </aside>
        ) : (
          /* Right Sidebar - Show Detail Editor Button when detail page is selected but no section selected */
          selectedPage && ['news-article-detail', 'social-activity-detail', 'knowledge-base-detail', 'business-tool-detail'].includes(selectedPage.id) && (
            <aside className="properties-panel" style={{ 
              display: 'flex', 
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px 20px',
              minWidth: '300px'
            }}>
              <div style={{
                textAlign: 'center',
                width: '100%'
              }}>
                <div style={{
                  marginBottom: '20px',
                  fontSize: '48px'
                }}>
                  <Edit3 size={48} style={{ color: '#1a4b8c' }} />
                </div>
                <h3 style={{
                  marginBottom: '12px',
                  color: '#1a4b8c',
                  fontSize: '18px',
                  fontWeight: '600'
                }}>
                  แก้ไข Detail
                </h3>
                <p style={{
                  marginBottom: '24px',
                  color: '#666',
                  fontSize: '14px',
                  lineHeight: '1.5'
                }}>
                  คลิกปุ่มด้านล่างเพื่อแก้ไขเนื้อหา Detail ของหน้านี้
                </p>
                <button
                  onClick={() => {
                    // Extract ID from path (e.g., /news-article/1 -> 1)
                    const pathParts = selectedPage.path.split('/');
                    const itemId = pathParts[pathParts.length - 1];
                    
                    // Navigate to appropriate detail editor
                    if (selectedPage.id === 'news-article-detail') {
                      navigate(`/article-editor/${itemId}`);
                    } else if (selectedPage.id === 'social-activity-detail') {
                      navigate(`/social-activity-editor/${itemId}`);
                    } else if (selectedPage.id === 'knowledge-base-detail') {
                      navigate(`/knowledge-base-editor/${itemId}`);
                    } else if (selectedPage.id === 'business-tool-detail') {
                      navigate(`/business-tool-editor/${itemId}`);
                    }
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px 20px',
                    background: '#1a4b8c',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '15px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = '#0f3a6b';
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = '#1a4b8c';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                  }}
                >
                  <Edit3 size={18} />
                  <span>เปิด Detail Editor</span>
                </button>
              </div>
            </aside>
          )
        )}
      </div>

      {/* Status Bar */}
      <footer className="live-editor-footer">
        <div className="status-left">
          <span className="status-info">
            {selectedSection 
              ? `กำลังแก้ไข: ${selectedSection.name} (${activeLanguage.toUpperCase()})` 
              : 'เลือก section จากแถบด้านซ้ายเพื่อเริ่มแก้ไข'}
          </span>
          {publicSiteUrl && (
            <span className="status-port">
              🌐 {getIframeUrl().url}
            </span>
          )}
        </div>
        <div className="status-right">
          {saveStatus === 'success' && (
            <span className="status-success">
              <Check size={14} />
              บันทึกสำเร็จ!
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="status-error">
              <AlertCircle size={14} />
              เกิดข้อผิดพลาดในการบันทึก
            </span>
          )}
          {hasChanges && !saveStatus && (
            <span className="status-unsaved">
              <AlertCircle size={14} />
              มีการเปลี่ยนแปลงที่ยังไม่ได้บันทึก
            </span>
          )}
        </div>
      </footer>

      {/* URL Settings Modal (Public Site URL) */}
      {showUrlInput && (
        <div className="url-modal-overlay" onClick={() => setShowUrlInput(false)}>
          <div className="url-modal" onClick={(e) => e.stopPropagation()}>
            <div className="url-modal-header">
              <h3>
                <Globe size={20} />
                ตั้งค่า URL หน้าบ้าน
              </h3>
              <button className="btn-close-modal" onClick={() => setShowUrlInput(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="url-modal-body">
              <p className="url-modal-description">
                กรอก URL ของเว็บไซต์หน้าบ้านที่ต้องการเชื่อมต่อ เช่น:
              </p>
              <ul className="url-examples">
                <li>https://happympm.com</li>
                <li>https://your-domain.vercel.app</li>
                <li>http://localhost:3000</li>
              </ul>
              <div className="url-input-group">
                <input
                  type="url"
                  className="url-input"
                  placeholder="https://example.com"
                  value={customUrlInput}
                  onChange={(e) => setCustomUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const url = customUrlInput.trim();
                      if (url) {
                        localStorage.setItem('liveEditorCustomUrl', url);
                        setPublicSiteUrl(url);
                        setShowUrlInput(false);
                        setIsLoading(true);
                      }
                    }
                  }}
                />
              </div>
              <p className="url-current">
                <strong>URL ปัจจุบัน:</strong> {publicSiteUrl || 'ไม่ได้ตั้งค่า'}
              </p>
            </div>
            <div className="url-modal-footer">
              <button 
                className="btn-reset-url"
                onClick={() => {
                  localStorage.removeItem('liveEditorCustomUrl');
                  setCustomUrlInput('');
                  setPublicSiteUrl('');
                  setIsDetectingPort(true);
                  setShowUrlInput(false);
                  // Re-trigger auto detection
                  window.location.reload();
                }}
              >
                รีเซ็ต (ตรวจจับอัตโนมัติ)
              </button>
              <button 
                className="btn-cancel-url"
                onClick={() => setShowUrlInput(false)}
              >
                ยกเลิก
              </button>
              <button 
                className="btn-save-url"
                onClick={() => {
                  const url = customUrlInput.trim();
                  if (url) {
                    localStorage.setItem('liveEditorCustomUrl', url);
                    setPublicSiteUrl(url);
                    setShowUrlInput(false);
                    setIsLoading(true);
                  }
                }}
                disabled={!customUrlInput.trim()}
              >
                บันทึก URL
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default LiveEditor;
