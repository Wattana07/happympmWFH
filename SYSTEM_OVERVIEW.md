# 📋 Happy MPM - ภาพรวมระบบทั้งหมด

## 🏗️ สถาปัตยกรรมระบบ

### โครงสร้างหลัก
- **Frontend (Public)**: React.js - หน้าบ้านสำหรับผู้เยี่ยมชม
- **Admin Panel**: React.js - ระบบจัดการเนื้อหา (CMS)
- **Backend**: Supabase (PostgreSQL + Storage + Realtime)
- **ภาษา**: รองรับ 5 ภาษา (ไทย, อังกฤษ, อินโดนีเซีย, มาเลเซีย, อาหรับ)

---

## 🌐 หน้าบ้าน (Frontend - Public Site)

### 1. หน้าแรก (Homepage)
**URL**: `/`

**Sections (เรียงตามลำดับจาก CMS)**:
- **Hero Section**: วิดีโอ/รูปภาพหลัก + ข้อความต้อนรับ
- **Products Section**: แสดงสินค้า
- **Promotions Section**: โปรโมชั่นและข้อเสนอพิเศษ
- **Knowledge Base Section**: บทความความรู้
- **Travel Rewards Section**: รางวัลการเดินทาง
- **Join Business Section**: ร่วมธุรกิจกับเรา
- **News & Articles Section**: ข่าวสารและบทความ (รวม CSR)
- **Business Tools Section**: เครื่องมือธุรกิจ
- **Contact Us Section**: ข้อมูลติดต่อ
- **Footer**: ส่วนท้ายเว็บไซต์

**Features**:
- ✅ Intro Animation (แสดงครั้งแรก)
- ✅ Chat System (Live Chat)
- ✅ Back to Top Button
- ✅ Scroll Detection (เปลี่ยน NavBar active)
- ✅ Realtime Updates (อัพเดทอัตโนมัติเมื่อ CMS เปลี่ยน)

### 2. หน้าข้อมูลบริษัท (About Pages)

#### ประวัติบริษัท (`/history`)
- ประวัติความเป็นมา
- การก่อตั้ง
- ข้อมูลผู้ก่อตั้ง

#### วิสัยทัศน์และพันธกิจ (`/vision`)
- วิสัยทัศน์
- พันธกิจ
- เป้าหมาย

#### เกียรติรางวัล (`/awards`)
- รางวัลที่ได้รับ
- การยอมรับ

#### ทีมผู้บริหาร (`/executive`)
- รายชื่อผู้บริหาร
- ข้อมูลผู้บริหารแต่ละคน

#### กิจกรรมเพื่อสังคม (`/social-activity`)
- รายการกิจกรรม CSR
- รายละเอียดแต่ละกิจกรรม

### 3. หน้าสินค้าและบริการ

#### สินค้า (`/#products`)
- แสดงสินค้าทั้งหมด
- หมวดหมู่สินค้า
- รายละเอียดสินค้า

#### โปรโมชั่น (`/all-promotions`)
- รายการโปรโมชั่นทั้งหมด
- หมวดหมู่โปรโมชั่น
- รายละเอียดโปรโมชั่น (`/promotion/:id`)

### 4. หน้าข่าวสารและบทความ

#### ข่าวสารและบทความ (`/all-news`)
- รายการข่าวทั้งหมด
- หมวดหมู่: Events, Business, Training, Announcements, Products, Anniversary, CSR
- รายละเอียดข่าว (`/news-article/:id`)

#### คลังความรู้ (`/knowledge-base/all`)
- บทความความรู้ด้านสุขภาพ
- หมวดหมู่ความรู้
- รายละเอียดบทความ (`/knowledge-base/article/:slug`)

### 5. หน้าธุรกิจ

#### ร่วมธุรกิจ (`/join-business`)
- ข้อมูลโอกาสทางธุรกิจ
- รายละเอียดโปรแกรม (`/join-business/:id`)

#### เครื่องมือธุรกิจ (`/#business-tools`)
- เครื่องมือช่วยทำธุรกิจ
- รายละเอียดเครื่องมือ (`/business-tool/:id`)

#### รางวัลการเดินทาง (`/#travel-rewards`)
- รางวัลและโปรแกรมธุรกิจ
- ข้อมูลการเดินทาง

### 6. หน้าอื่นๆ

#### ปฏิทินกิจกรรม (`/calendar`)
- ปฏิทินกิจกรรมประจำเดือน
- รายละเอียดกิจกรรม

#### สาขา (`/branches`)
- รายชื่อสาขาทั้งหมด
- ข้อมูลสาขา

---

## 🔧 Admin Panel (CMS)

### 1. Dashboard (`/admin`)
- ภาพรวมระบบ
- สถิติการใช้งาน
- Quick Actions

### 2. Live Editor (`/live-editor`)
**ฟีเจอร์หลัก**:
- ✅ แก้ไขเนื้อหาบนหน้าแรกแบบ Real-time
- ✅ Preview หน้าบ้านแบบ Live
- ✅ Resizable Panels (ปรับขนาดได้)
- ✅ แก้ไขได้ทุก Section:
  - Hero Banner
  - Products
  - Promotions
  - Knowledge Base
  - Travel Rewards
  - Join Business
  - News & Articles (รวม CSR)
  - Business Tools
  - Contact Us
  - Footer
- ✅ รองรับ 5 ภาษา (แก้ไขพร้อมกัน)
- ✅ PostMessage Communication (sync กับ preview)

### 3. จัดการข่าวสาร (`/admin/news`)
**Features**:
- ✅ เพิ่ม/แก้ไข/ลบข่าว
- ✅ จัดการหมวดหมู่ (เพิ่ม/แก้ไข/ลบ)
- ✅ ตั้งเป็นบทความเด่น (Featured)
- ✅ ซ่อน/แสดงข่าว
- ✅ อัพโหลดรูปภาพ
- ✅ รองรับ 5 ภาษา
- ✅ แสดง CSR Articles (จาก Social Activities)
- ✅ CSR Preferences (featured/visible) เก็บใน localStorage

### 4. จัดการภาษา (Translations) (`/admin/translations`)
**Features**:
- ✅ แสดง CMS Translations และ Static Translations
- ✅ แก้ไข Translations แบบ Inline
- ✅ Migrate Static → CMS
- ✅ รองรับ 5 ภาษา
- ✅ JSON Editor
- ✅ Search & Filter

### 5. Pages Manager (`/admin/pages`)
- จัดการหน้าทั้งหมด
- เพิ่ม/แก้ไข/ลบหน้า
- จัดการเนื้อหาหน้า

### 6. Sections Manager (`/admin/sections`)
- จัดการลำดับ Section บนหน้าแรก
- Drag & Drop เรียงลำดับ

### 7. Visual Builder (`/admin/visual-builder`)
- สร้างหน้าใหม่แบบ Visual
- Drag & Drop Components

### 8. Media Library (`/admin/media`)
**Features**:
- ✅ อัพโหลดไฟล์ (รูปภาพ, วิดีโอ)
- ✅ จัดการไฟล์
- ✅ ลบไฟล์
- ✅ Supabase Storage Integration

### 9. ปฏิทินกิจกรรม (`/admin/calendar-editor`)
- จัดการปฏิทินกิจกรรม
- เพิ่ม/แก้ไข/ลบกิจกรรม

### 10. กล่องข้อความ (`/admin/inbox`)
- ข้อความจากผู้เยี่ยมชม
- ตอบกลับข้อความ

### 11. แชทลูกค้า (`/admin/chat`)
- จัดการแชทจาก Chat System
- ตอบกลับแชท

### 12. ผู้ใช้งาน (`/admin/users`) - Admin Only
- จัดการผู้ใช้งาน
- กำหนด Role (Admin, Editor)
- เพิ่ม/แก้ไข/ลบผู้ใช้

### 13. ประวัติการใช้งาน (`/admin/activity`) - Admin Only
- Activity Log
- ติดตามการเปลี่ยนแปลง
- ดูประวัติการแก้ไข

### 14. สำรองข้อมูล (`/admin/backup`) - Admin Only
- Export ข้อมูล
- Import ข้อมูล
- Backup/Restore

### 15. Settings (`/admin/settings`) - Admin Only
- ตั้งค่าระบบ
- ตั้งค่า Supabase
- ตั้งค่าอื่นๆ

### 16. Help Guide (`/admin/help`)
- คู่มือการใช้งาน
- คำถามที่พบบ่อย

---

## 🎨 ระบบพิเศษ

### 1. ระบบภาษา (Multi-language)
**รองรับ 5 ภาษา**:
- 🇹🇭 ไทย (Thai)
- 🇬🇧 อังกฤษ (English)
- 🇮🇩 อินโดนีเซีย (Indonesian)
- 🇲🇾 มาเลเซีย (Malay)
- 🇸🇦 อาหรับ (Arabic) - RTL Support

**ระบบ Translation**:
- **Static Translations**: สำหรับ NavBar, Footer (ไม่เปลี่ยนแปลง)
- **CMS Translations**: สำหรับ Content (แก้ไขได้)
- **Hybrid System**: ใช้ Static สำหรับ UI, CMS สำหรับ Content

### 2. ระบบ Realtime Updates
- ✅ Supabase Realtime Subscriptions
- ✅ อัพเดทอัตโนมัติเมื่อ CMS เปลี่ยน
- ✅ PostMessage Communication (Admin ↔ Frontend)

### 3. ระบบ Chat
- ✅ Live Chat สำหรับผู้เยี่ยมชม
- ✅ แบ่งหมวดหมู่คำถาม
- ✅ จัดการแชทใน Admin Panel

### 4. ระบบ CSR Integration
- ✅ Social Activities → News Articles
- ✅ แสดง CSR Articles ใน News Section
- ✅ จัดการ Featured/Visible State
- ✅ Preferences เก็บใน localStorage

### 5. ระบบ Authentication
- ✅ Supabase Auth
- ✅ Role-based Access (Admin, Editor)
- ✅ Protected Routes

### 6. ระบบ Activity Logging
- ✅ บันทึกการเปลี่ยนแปลง
- ✅ ติดตามการแก้ไข
- ✅ ดูประวัติการใช้งาน

---

## 📁 โครงสร้างไฟล์หลัก

```
src/
├── admin/              # Admin Panel
│   ├── pages/         # หน้าต่างๆ ใน Admin
│   ├── components/    # Components สำหรับ Admin
│   └── contexts/      # Context (Auth)
├── components/         # Components หน้าบ้าน
├── pages/              # หน้าต่างๆ หน้าบ้าน
├── lib/                # Libraries & APIs
│   ├── api/           # API Functions
│   └── supabase.js    # Supabase Client
├── hooks/              # Custom Hooks
├── routes/             # Route Configuration
└── translations.js    # Static Translations
```

---

## 🔌 APIs & Integrations

### Supabase Services
- **Database**: PostgreSQL (site_content table)
- **Storage**: Media files (images, videos)
- **Auth**: User authentication
- **Realtime**: Real-time updates

### API Functions (`lib/api/`)
- `content.js`: จัดการเนื้อหา
- `media.js`: จัดการไฟล์
- `pages.js`: จัดการหน้า
- `settings.js`: ตั้งค่าระบบ
- `socialActivity.js`: CSR Activities → News
- `auth.js`: Authentication

---

## 🚀 Features Summary

### Frontend Features
✅ Multi-language (5 languages)  
✅ Responsive Design  
✅ Realtime Updates  
✅ Live Chat  
✅ SEO Friendly  
✅ Fast Loading  
✅ Scroll Detection  
✅ Back to Top  

### Admin Features
✅ Live Editor (Real-time editing)  
✅ Media Library  
✅ User Management  
✅ Activity Logging  
✅ Backup/Restore  
✅ Multi-language Content Management  
✅ Role-based Access Control  
✅ Visual Builder  

---

## 📊 ข้อมูลที่เก็บใน CMS

### Tables (Supabase)
- `site_content`: เนื้อหาทั้งหมด (sections, pages, translations)
- `users`: ผู้ใช้งาน
- `activity_log`: ประวัติการใช้งาน
- `media`: ไฟล์มีเดีย (metadata)

### Storage Buckets
- `media`: รูปภาพ, วิดีโอ

---

## 🎯 การทำงานหลัก

1. **Frontend**: ดึงข้อมูลจาก Supabase → แสดงผล → Realtime Updates
2. **Admin**: แก้ไขข้อมูล → บันทึก Supabase → Frontend อัพเดทอัตโนมัติ
3. **Translations**: Static (NavBar/Footer) + CMS (Content)
4. **CSR Articles**: Social Activities → News Articles (Auto-sync)

---

*อัพเดทล่าสุด: 2025*

