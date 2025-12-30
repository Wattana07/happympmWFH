# 📖 คู่มือใช้งานระบบ CMS Translations

## ✅ สถานะ: พร้อมใช้งานแล้ว!

ระบบได้ถูกอัปเดตให้ใช้ **CMS Translations** แล้ว โดยมี **Static Translations** เป็น fallback

## 🎯 วิธีเพิ่ม/แก้ไข Translations ใน Admin Panel

### ขั้นตอนที่ 1: เข้า Admin Panel
1. ไปที่ `http://localhost:3001` (Admin Panel)
2. Login เข้าระบบ
3. ไปที่ **Content Management** หรือ **Live Editor**

### ขั้นตอนที่ 2: เพิ่ม Translation ใหม่

#### วิธีที่ 1: ผ่าน Content Management
1. เลือก **Section**: `translations`
2. กด **"Add New Content"** หรือ **"เพิ่มเนื้อหาใหม่"**
3. กรอกข้อมูล:
   - **Content Key**: เช่น `newSection`, `common`, `nav`
   - **Content Type**: `json`
   - **Thai (content_value_th)**: 
     ```json
     {
       "title": "หัวข้อ",
       "subtitle": "คำบรรยาย",
       "button": "คลิกที่นี่"
     }
     ```
   - **English (content_value_en)**:
     ```json
     {
       "title": "Title",
       "subtitle": "Subtitle",
       "button": "Click Here"
     }
     ```
   - **Indonesian (content_value_id)**:
     ```json
     {
       "title": "Judul",
       "subtitle": "Subjudul",
       "button": "Klik Di Sini"
     }
     ```
   - **Malay (content_value_ms)**:
     ```json
     {
       "title": "Tajuk",
       "subtitle": "Subtajuk",
       "button": "Klik Di Sini"
     }
     ```
   - **Arabic (content_value_ar)**:
     ```json
     {
       "title": "عنوان",
       "subtitle": "عنوان فرعي",
       "button": "انقر هنا"
     }
     ```
4. กด **Save** → Frontend จะอัปเดตทันที! 🎉

#### วิธีที่ 2: ผ่าน Live Editor
1. ไปที่ **Live Editor**
2. เลือก Section ที่ต้องการแก้ไข
3. แก้ไขข้อความในแต่ละภาษา
4. กด **Save** → อัปเดตทันที

### ขั้นตอนที่ 3: แก้ไข Translation ที่มีอยู่
1. ไปที่ **Content Management**
2. เลือก **Section**: `translations`
3. ค้นหา **Content Key** ที่ต้องการแก้
4. แก้ไข JSON ในภาษาใดภาษาหนึ่ง
5. กด **Save** → Frontend จะอัปเดตทันที (ไม่ต้อง refresh)

## 📝 ตัวอย่าง Content Keys ที่ใช้อยู่

### 1. `common` - ข้อความทั่วไป
```json
{
  "viewDetails": "ดูรายละเอียด →",
  "backToHome": "กลับหน้าแรก",
  "loading": "กำลังโหลด...",
  "noResults": "ไม่พบข้อมูล"
}
```

### 2. `nav` - เมนูนำทาง
```json
{
  "home": "หน้าแรก",
  "products": "ผลิตภัณฑ์",
  "about": "เกี่ยวกับเรา",
  "contact": "ติดต่อเรา"
}
```

### 3. `promotions` - โปรโมชั่น
```json
{
  "title": "โปรโมชั่น",
  "categories": {
    "all": "ทั้งหมด",
    "package": "แพ็กเกจ",
    "bonus": "โบนัส"
  }
}
```

## 🔄 ระบบทำงานอย่างไร

### Priority System:
1. **CMS Translations** (สูงสุด) - ครอบทับ static
2. **Static Translations** (fallback) - ถ้า CMS ไม่มี

### Realtime Updates:
- เมื่อแก้ไขใน Admin Panel → Frontend อัปเดตทันที
- ไม่ต้อง refresh หน้า
- ใช้ Supabase Realtime

### Cache:
- Cache 5 นาที เพื่อประสิทธิภาพ
- ถ้าแก้ไขแล้วไม่เห็นผล → รอ 5 นาที หรือ clear cache

## ✨ ข้อดี

### สำหรับ Admin:
- ✅ **ไม่ต้องแก้โค้ด** - เพิ่ม/แก้ translations ได้ผ่านหลังบ้าน
- ✅ **Realtime Updates** - อัปเดตทันทีไม่ต้อง refresh
- ✅ **จัดการง่าย** - UI ใน Admin Panel
- ✅ **รองรับหลายภาษา** - จัดการ 5 ภาษาในที่เดียว

### สำหรับ Developer:
- ✅ **Safe Fallback** - ถ้า CMS ลง ยังใช้ static translations ได้
- ✅ **Performance** - มี cache 5 นาที
- ✅ **Flexible** - สามารถ override static translations ได้บางส่วน

## 🚨 ข้อควรระวัง

1. **JSON Format**: ต้องเป็น JSON ที่ถูกต้อง
   - ✅ ถูก: `{"key": "value"}`
   - ❌ ผิด: `{key: value}` (ไม่มี quotes)

2. **Content Key**: ต้องตรงกับที่ใช้ในโค้ด
   - ตรวจสอบในโค้ดว่าใช้ `t?.common?.viewDetails` หรือ `t?.nav?.home`

3. **Language Codes**: ใช้ตัวพิมพ์เล็ก
   - ✅ `th`, `en`, `id`, `ms`, `ar`
   - ❌ `TH`, `EN`, `ID`, `MS`, `AR`

## 🔍 ตรวจสอบว่าใช้งานได้

1. เปิด Browser Console (F12)
2. ดู log: `✅ Translations loaded from CMS:`
3. ถ้าเห็น log นี้ = ระบบทำงานถูกต้อง

## 📞 ถ้ามีปัญหา

1. **ไม่เห็นการอัปเดต**: 
   - รอ 5 นาที (cache)
   - หรือ refresh หน้า

2. **Error ใน Console**:
   - ตรวจสอบ JSON format
   - ตรวจสอบ Supabase connection

3. **ใช้ Static Translations**:
   - ตรวจสอบว่า CMS มีข้อมูลหรือไม่
   - ตรวจสอบ `section_id = 'translations'`

---

**สรุป**: ตอนนี้คุณสามารถเพิ่ม/แก้ไข translations ผ่าน Admin Panel ได้แล้ว! 🎉

