/**
 * Business Tools Editor
 * Happy MPM CMS
 * 
 * แก้ไข Business Tools Cards - ใช้ไอคอนแทนรูปภาพ
 */

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  X,
  Link,
  Wrench,
  Search,
} from 'lucide-react';
import './BusinessToolsEditor.css';

// Available icons from react-icons/md
const AVAILABLE_ICONS = [
  { id: 'MdAssignmentTurnedIn', name: 'Assignment', label: 'แผนธุรกิจ' },
  { id: 'MdPublic', name: 'Public', label: 'โลก/ออนไลน์' },
  { id: 'MdCalendarToday', name: 'Calendar', label: 'ปฏิทิน' },
  { id: 'MdPeople', name: 'People', label: 'กลุ่มคน' },
  { id: 'MdMenuBook', name: 'MenuBook', label: 'หนังสือ' },
  { id: 'MdCardTravel', name: 'CardTravel', label: 'การเดินทาง' },
  { id: 'MdTrendingUp', name: 'TrendingUp', label: 'กราฟขึ้น' },
  { id: 'MdStar', name: 'Star', label: 'ดาว' },
  { id: 'MdWork', name: 'Work', label: 'กระเป๋าทำงาน' },
  { id: 'MdSchool', name: 'School', label: 'การศึกษา' },
  { id: 'MdAttachMoney', name: 'AttachMoney', label: 'เงิน' },
  { id: 'MdStorefront', name: 'Storefront', label: 'ร้านค้า' },
  { id: 'MdHandshake', name: 'Handshake', label: 'จับมือ' },
  { id: 'MdLightbulb', name: 'Lightbulb', label: 'ไอเดีย' },
  { id: 'MdRocket', name: 'Rocket', label: 'จรวด' },
  { id: 'MdEmojiEvents', name: 'EmojiEvents', label: 'ถ้วยรางวัล' },
  { id: 'MdFavorite', name: 'Favorite', label: 'หัวใจ' },
  { id: 'MdLocalOffer', name: 'LocalOffer', label: 'แท็ก/ข้อเสนอ' },
  { id: 'MdTimeline', name: 'Timeline', label: 'ไทม์ไลน์' },
  { id: 'MdVerified', name: 'Verified', label: 'ยืนยันแล้ว' },
  { id: 'MdSupport', name: 'Support', label: 'ซัพพอร์ต' },
  { id: 'MdAnalytics', name: 'Analytics', label: 'วิเคราะห์' },
  { id: 'MdCampaign', name: 'Campaign', label: 'แคมเปญ' },
  { id: 'MdGroups', name: 'Groups', label: 'ทีม' },
];

// Icon Preview Component - renders SVG based on icon name
const IconPreview = ({ iconId, size = 40 }) => {
  const iconMap = {
    MdAssignmentTurnedIn: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm-2 14l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>
      </svg>
    ),
    MdPublic: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
      </svg>
    ),
    MdCalendarToday: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z"/>
      </svg>
    ),
    MdPeople: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
      </svg>
    ),
    MdMenuBook: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M21 5c-1.11-.35-2.33-.5-3.5-.5-1.95 0-4.05.4-5.5 1.5-1.45-1.1-3.55-1.5-5.5-1.5S2.45 4.9 1 6v14.65c0 .25.25.5.5.5.1 0 .15-.05.25-.05C3.1 20.45 5.05 20 6.5 20c1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.3 4.75 1.05.1.05.15.05.25.05.25 0 .5-.25.5-.5V6c-.6-.45-1.25-.75-2-1zm0 13.5c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V8c1.35-.85 3.8-1.5 5.5-1.5 1.2 0 2.4.15 3.5.5v11.5z"/>
      </svg>
    ),
    MdCardTravel: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M20 6h-3V4c0-1.11-.89-2-2-2H9c-1.11 0-2 .89-2 2v2H4c-1.11 0-2 .89-2 2v11c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zM9 4h6v2H9V4zm11 15H4v-2h16v2zm0-5H4V8h3v2h2V8h6v2h2V8h3v6z"/>
      </svg>
    ),
    MdTrendingUp: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"/>
      </svg>
    ),
    MdStar: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>
      </svg>
    ),
    MdWork: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z"/>
      </svg>
    ),
    MdSchool: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M5 13.18v4L12 21l7-3.82v-4L12 17l-7-3.82zM12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/>
      </svg>
    ),
    MdAttachMoney: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/>
      </svg>
    ),
    MdStorefront: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z"/>
      </svg>
    ),
    MdHandshake: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M12.22 19.85c-.18.18-.5.21-.71 0L3 11.41V5.64l1.94 1.94c.66.66 1.56 1.03 2.49 1.03H9.4l3.61 3.61c.39.39.39 1.02 0 1.41l-2.3 2.3 1.41 1.41 2.91-2.91c.78-.78.78-2.05 0-2.83l-3.03-3.03L13.41 6h2.17c.93 0 1.83.37 2.49 1.03L21 9.97v5.66l-8.78 4.22zM20 4V2h-4v2H8V2H4v2H2v7.41l8.51 8.44c.39.39.92.58 1.46.56l8.03-3.87V4h-2z"/>
      </svg>
    ),
    MdLightbulb: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M9 21c0 .5.4 1 1 1h4c.6 0 1-.5 1-1v-1H9v1zm3-19C8.1 2 5 5.1 5 9c0 2.4 1.2 4.5 3 5.7V17c0 .5.4 1 1 1h6c.6 0 1-.5 1-1v-2.3c1.8-1.3 3-3.4 3-5.7 0-3.9-3.1-7-7-7z"/>
      </svg>
    ),
    MdRocket: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M12 2.5s-5 5.5-5 10.5c0 3.13 2.24 5.75 5.2 6.35.1.24.15.5.15.77 0 .96-.76 1.73-1.7 1.85-.1.01-.2.03-.3.03H9v1h6v-1h-1.35c-.1 0-.2-.02-.3-.03-.94-.12-1.7-.89-1.7-1.85 0-.27.05-.53.15-.77C14.76 18.75 17 16.13 17 13c0-5-5-10.5-5-10.5zm0 11.5c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/>
      </svg>
    ),
    MdEmojiEvents: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>
      </svg>
    ),
    MdFavorite: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
      </svg>
    ),
    MdLocalOffer: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z"/>
      </svg>
    ),
    MdTimeline: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M23 8c0 1.1-.9 2-2 2-.18 0-.35-.02-.51-.07l-3.56 3.55c.05.16.07.34.07.52 0 1.1-.9 2-2 2s-2-.9-2-2c0-.18.02-.36.07-.52l-2.55-2.55c-.16.05-.34.07-.52.07s-.36-.02-.52-.07l-4.55 4.56c.05.16.07.33.07.51 0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2c.18 0 .35.02.51.07l4.56-4.55C8.02 9.36 8 9.18 8 9c0-1.1.9-2 2-2s2 .9 2 2c0 .18-.02.36-.07.52l2.55 2.55c.16-.05.34-.07.52-.07s.36.02.52.07l3.55-3.56C19.02 8.35 19 8.18 19 8c0-1.1.9-2 2-2s2 .9 2 2z"/>
      </svg>
    ),
    MdVerified: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12zm-12.91 4.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z"/>
      </svg>
    ),
    MdSupport: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/>
      </svg>
    ),
    MdAnalytics: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-5h2v5zm4 0h-2v-3h2v3zm0-5h-2v-2h2v2zm4 5h-2V7h2v10z"/>
      </svg>
    ),
    MdCampaign: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M18 11v2h4v-2h-4zm-2 6.61c.96.71 2.21 1.65 3.2 2.39.4-.53.8-1.07 1.2-1.6-.99-.74-2.24-1.68-3.2-2.4-.4.54-.8 1.08-1.2 1.61zM20.4 5.6c-.4-.53-.8-1.07-1.2-1.6-.99.74-2.24 1.68-3.2 2.4.4.53.8 1.07 1.2 1.6.96-.72 2.21-1.65 3.2-2.4zM4 9c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v4h2v-4h1l5 3V6L8 9H4zm11.5 3c0-1.33-.58-2.53-1.5-3.35v6.69c.92-.81 1.5-2.01 1.5-3.34z"/>
      </svg>
    ),
    MdGroups: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <path d="M12 12.75c1.63 0 3.07.39 4.24.9 1.08.48 1.76 1.56 1.76 2.73V18H6v-1.61c0-1.18.68-2.26 1.76-2.73 1.17-.52 2.61-.91 4.24-.91zM4 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm1.13 1.1c-.37-.06-.74-.1-1.13-.1-.99 0-1.93.21-2.78.58C.48 14.9 0 15.62 0 16.43V18h4.5v-1.61c0-.83.23-1.61.63-2.29zM20 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm4 3.43c0-.81-.48-1.53-1.22-1.85-.85-.37-1.79-.58-2.78-.58-.39 0-.76.04-1.13.1.4.68.63 1.46.63 2.29V18H24v-1.57zM12 6c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3z"/>
      </svg>
    ),
  };
  
  return iconMap[iconId] || (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
    </svg>
  );
};

const BusinessToolsEditor = ({ content, onChange, language }) => {
  const [selectedCard, setSelectedCard] = useState(null);
  const [pendingNewTool, setPendingNewTool] = useState(null);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [iconSearch, setIconSearch] = useState('');

  // Get tools array from content
  const getTools = () => {
    try {
      const val = content?.tools;
      if (!val) return getDefaultTools();
      
      if (Array.isArray(val)) return val;
      
      if (typeof val === 'object' && (val.th || val.en || val.id || val.ms || val.ar)) {
        const langVal = val[language] || val.en || val.th;
        if (Array.isArray(langVal)) return langVal;
        if (typeof langVal === 'string') {
          const parsed = JSON.parse(langVal);
          return Array.isArray(parsed) ? parsed : getDefaultTools();
        }
      }
      
      if (typeof val === 'string') {
        const parsed = JSON.parse(val);
        return Array.isArray(parsed) ? parsed : getDefaultTools();
      }
      
      return getDefaultTools();
    } catch (e) {
      console.warn('Error parsing business tools:', e);
      return getDefaultTools();
    }
  };

  // Default tools - ข้อมูลจริงจากหน้าบ้าน
  const getDefaultTools = () => [
    {
      id: 1,
      icon: 'MdAssignmentTurnedIn',
      title: 'แผนธุรกิจสู่ความสำเร็จ',
      titleEn: 'Business success plan',
      description: 'เริ่มต้นวางแผนธุรกิจอย่างมืออาชีพ',
      descriptionEn: 'Start planning your business professionally',
      buttonText: 'Details',
      hasDetail: true,
      visible: true,
    },
    {
      id: 2,
      icon: 'MdPublic',
      title: 'การตลาดออนไลน์',
      titleEn: 'Online marketing',
      description: 'เครื่องมือการตลาดดิจิทัลครบวงจร',
      descriptionEn: 'Complete digital marketing tools',
      buttonText: 'Details',
      hasDetail: true,
      visible: true,
    },
    {
      id: 3,
      icon: 'MdCalendarToday',
      title: 'ปฏิทินกิจกรรม',
      titleEn: 'Calendar of events',
      description: 'กิจกรรมและอีเวนต์ตลอดปี',
      descriptionEn: 'Year-round activities and events',
      buttonText: 'Details',
      hasDetail: true,
      visible: true,
    },
    {
      id: 4,
      icon: 'MdPeople',
      title: 'โปรโมชั่นพิเศษ',
      titleEn: 'Special promotions',
      description: 'ข้อเสนอพิเศษสำหรับนักธุรกิจ',
      descriptionEn: 'Special offers for business people',
      buttonText: 'Details',
      hasDetail: true,
      visible: true,
    },
    {
      id: 5,
      icon: 'MdMenuBook',
      title: 'คู่มือการบรรยาย',
      titleEn: 'Lecture guide',
      description: 'สื่อและเอกสารประกอบการบรรยาย',
      descriptionEn: 'Media and presentation materials',
      buttonText: 'Details',
      hasDetail: true,
      visible: true,
    },
    {
      id: 6,
      icon: 'MdCardTravel',
      title: 'รางวัลการเดินทาง',
      titleEn: 'Travel rewards',
      description: 'ท่องเที่ยวฟรีกับ Happy MPM',
      descriptionEn: 'Free travel with Happy MPM',
      buttonText: 'Details',
      hasDetail: true,
      visible: true,
    },
  ];

  const tools = getTools();

  // Save tools
  const saveTools = (newTools) => {
    onChange('tools', JSON.stringify(newTools), language);
  };

  // Add new tool
  const addTool = () => {
    const newId = Date.now();
    const newTool = {
      id: newId,
      icon: 'MdStar',
      title: '',
      titleEn: '',
      description: '',
      descriptionEn: '',
      buttonText: 'Details',
      hasDetail: true,
      visible: true,
    };
    const updated = [...tools, newTool];
    saveTools(updated);
    setPendingNewTool(newId);
  };

  // Open popup after adding
  useEffect(() => {
    if (pendingNewTool) {
      setSelectedCard(pendingNewTool);
      setPendingNewTool(null);
    }
  }, [pendingNewTool, tools]);

  // Update tool
  const updateTool = (id, field, value) => {
    const updated = tools.map(t => 
      t.id === id ? { ...t, [field]: value } : t
    );
    saveTools(updated);
  };

  // Delete tool
  const deleteTool = (id) => {
    saveTools(tools.filter(t => t.id !== id));
    setSelectedCard(null);
  };

  // Move tool
  const moveTool = (id, direction) => {
    const index = tools.findIndex(t => t.id === id);
    if (index === -1) return;
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= tools.length) return;

    const newTools = [...tools];
    [newTools[index], newTools[newIndex]] = [newTools[newIndex], newTools[index]];
    saveTools(newTools);
  };

  // Filter icons
  const filteredIcons = AVAILABLE_ICONS.filter(icon => 
    icon.label.toLowerCase().includes(iconSearch.toLowerCase()) ||
    icon.name.toLowerCase().includes(iconSearch.toLowerCase())
  );

  const selectedTool = tools.find(t => t.id === selectedCard);

  return (
    <div className="business-tools-editor">
      {/* Cards Grid */}
      <div className="bt-cards-grid">
        {tools.map((tool, index) => (
          <div
            key={tool.id}
            className={`bt-card-item ${selectedCard === tool.id ? 'selected' : ''} ${!tool.visible ? 'hidden-card' : ''}`}
            onClick={() => setSelectedCard(tool.id)}
          >
            <div className="bt-card-icon">
              <IconPreview iconId={tool.icon} size={40} />
              {!tool.visible && <div className="hidden-overlay">ซ่อน</div>}
              <div className="edit-overlay">
                <span>✏️ แก้ไข</span>
              </div>
            </div>
            <div className="bt-card-title">
              {language === 'th' ? tool.title : tool.titleEn || 'เครื่องมือใหม่'}
            </div>
            <div className="bt-card-index">#{index + 1}</div>
          </div>
        ))}
        
        {/* Add New Card Button */}
        <div className="bt-card-item add-card" onClick={addTool}>
          <Plus size={32} />
          <span>เพิ่มเครื่องมือ</span>
        </div>
      </div>

      {/* Edit Popup Modal */}
      {selectedTool && (
        <div className="bt-popup-overlay" onClick={() => setSelectedCard(null)}>
          <div className="bt-popup-modal" onClick={(e) => e.stopPropagation()}>
            <div className="popup-header">
              <h3><Wrench size={20} /> แก้ไขเครื่องมือ #{tools.findIndex(t => t.id === selectedTool.id) + 1}</h3>
              <button className="btn-close-popup" onClick={() => setSelectedCard(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="popup-body">
              {/* Left Side - Icon */}
              <div className="popup-left">
                <div className="popup-icon-preview">
                  <IconPreview iconId={selectedTool.icon} size={80} />
                </div>
                <button 
                  className="btn-change-icon"
                  onClick={() => setShowIconPicker(!showIconPicker)}
                >
                  🎨 เปลี่ยนไอคอน
                </button>

                {/* Icon Picker */}
                {showIconPicker && (
                  <div className="icon-picker">
                    <div className="icon-search">
                      <Search size={16} />
                      <input
                        type="text"
                        placeholder="ค้นหาไอคอน..."
                        value={iconSearch}
                        onChange={(e) => setIconSearch(e.target.value)}
                      />
                    </div>
                    <div className="icon-grid">
                      {filteredIcons.map(icon => (
                        <button
                          key={icon.id}
                          className={`icon-option ${selectedTool.icon === icon.id ? 'selected' : ''}`}
                          onClick={() => {
                            updateTool(selectedTool.id, 'icon', icon.id);
                            setShowIconPicker(false);
                            setIconSearch('');
                          }}
                          title={icon.label}
                        >
                          <IconPreview iconId={icon.id} size={28} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Side - Fields (5 Languages) */}
              <div className="popup-right">
                {/* Title - 5 Languages */}
                <div className="language-fields-group">
                  <h4>📝 ชื่อเครื่องมือ / Title</h4>
                  <div className="field-group"><label>🇹🇭 ภาษาไทย</label><input type="text" value={selectedTool.title || ''} onChange={(e) => updateTool(selectedTool.id, 'title', e.target.value)} placeholder="ชื่อเครื่องมือ" /></div>
                  <div className="field-group"><label>🇬🇧 English</label><input type="text" value={selectedTool.titleEn || ''} onChange={(e) => updateTool(selectedTool.id, 'titleEn', e.target.value)} placeholder="Tool Title" /></div>
                  <div className="field-group"><label>🇮🇩 Bahasa Indonesia</label><input type="text" value={selectedTool.titleId || ''} onChange={(e) => updateTool(selectedTool.id, 'titleId', e.target.value)} placeholder="Nama Alat" /></div>
                  <div className="field-group"><label>🇲🇾 Bahasa Melayu</label><input type="text" value={selectedTool.titleMs || ''} onChange={(e) => updateTool(selectedTool.id, 'titleMs', e.target.value)} placeholder="Nama Alat" /></div>
                  <div className="field-group"><label>🇸🇦 العربية</label><input type="text" value={selectedTool.titleAr || ''} onChange={(e) => updateTool(selectedTool.id, 'titleAr', e.target.value)} placeholder="اسم الأداة" dir="rtl" /></div>
                </div>

                {/* Description - 5 Languages */}
                <div className="language-fields-group">
                  <h4>📄 คำอธิบาย / Description</h4>
                  <div className="field-group"><label>🇹🇭 ภาษาไทย</label><textarea value={selectedTool.description || ''} onChange={(e) => updateTool(selectedTool.id, 'description', e.target.value)} placeholder="คำอธิบายเครื่องมือ" rows={2} /></div>
                  <div className="field-group"><label>🇬🇧 English</label><textarea value={selectedTool.descriptionEn || ''} onChange={(e) => updateTool(selectedTool.id, 'descriptionEn', e.target.value)} placeholder="Tool description" rows={2} /></div>
                  <div className="field-group"><label>🇮🇩 Bahasa Indonesia</label><textarea value={selectedTool.descriptionId || ''} onChange={(e) => updateTool(selectedTool.id, 'descriptionId', e.target.value)} placeholder="Deskripsi alat" rows={2} /></div>
                  <div className="field-group"><label>🇲🇾 Bahasa Melayu</label><textarea value={selectedTool.descriptionMs || ''} onChange={(e) => updateTool(selectedTool.id, 'descriptionMs', e.target.value)} placeholder="Penerangan alat" rows={2} /></div>
                  <div className="field-group"><label>🇸🇦 العربية</label><textarea value={selectedTool.descriptionAr || ''} onChange={(e) => updateTool(selectedTool.id, 'descriptionAr', e.target.value)} placeholder="وصف الأداة" rows={2} dir="rtl" /></div>
                </div>

                <div className="fields-row">
                  <div className="field-group">
                    <label>🔘 ข้อความปุ่ม</label>
                    <input type="text" value={selectedTool.buttonText || 'Details'} onChange={(e) => updateTool(selectedTool.id, 'buttonText', e.target.value)} placeholder="Details" />
                  </div>
                  <div className="field-group">
                    <label>📄 มีหน้า Detail</label>
                    <select value={selectedTool.hasDetail ? 'true' : 'false'} onChange={(e) => updateTool(selectedTool.id, 'hasDetail', e.target.value === 'true')}>
                      <option value="true">มี</option>
                      <option value="false">ไม่มี</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="popup-footer">
              <div className="footer-left">
                <button 
                  className="btn-action"
                  onClick={() => moveTool(selectedTool.id, 'up')}
                  disabled={tools.findIndex(t => t.id === selectedTool.id) === 0}
                >
                  <ChevronUp size={16} /> ย้ายขึ้น
                </button>
                <button 
                  className="btn-action"
                  onClick={() => moveTool(selectedTool.id, 'down')}
                  disabled={tools.findIndex(t => t.id === selectedTool.id) === tools.length - 1}
                >
                  <ChevronDown size={16} /> ย้ายลง
                </button>
                <button 
                  className={`btn-action ${selectedTool.visible ? '' : 'active'}`}
                  onClick={() => updateTool(selectedTool.id, 'visible', !selectedTool.visible)}
                >
                  {selectedTool.visible ? <EyeOff size={16} /> : <Eye size={16} />}
                  {selectedTool.visible ? 'ซ่อน' : 'แสดง'}
                </button>
              </div>
              <div className="footer-right">
                <button 
                  className="btn-action danger"
                  onClick={() => deleteTool(selectedTool.id)}
                >
                  <Trash2 size={16} /> ลบเครื่องมือ
                </button>
                <button 
                  className="btn-done"
                  onClick={() => setSelectedCard(null)}
                >
                  ✓ เสร็จสิ้น
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      {!selectedTool && (
        <div className="instructions">
          <p>👆 คลิกที่การ์ดเพื่อแก้ไข</p>
          <p>➕ คลิก "เพิ่มเครื่องมือ" เพื่อเพิ่มการ์ดใหม่</p>
          <p>🎨 เลือกไอคอนจาก 24 แบบที่มีให้</p>
        </div>
      )}
    </div>
  );
};

export default BusinessToolsEditor;

