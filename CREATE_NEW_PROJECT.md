# 🚀 สร้างโปรเจคใหม่ใน Vercel (วิธีที่ถูกต้อง)

## ⚠️ ปัญหา: File size limit exceeded (100 MB)

เมื่อใช้ `vercel --prod` โดยตรง Vercel จะพยายาม upload ทั้ง project รวม node_modules ซึ่งทำให้เกิน 100 MB

## ✅ วิธีแก้: สร้างโปรเจคใหม่ผ่าน Dashboard

### ขั้นตอนที่ 1: สร้างโปรเจคใหม่ใน Vercel Dashboard

#### สำหรับหน้าบ้าน (Public):

1. **ไปที่ Vercel Dashboard:**
   - https://vercel.com/new
   - หรือ https://vercel.com/dashboard

2. **คลิก "Add New..." → "Project"**

3. **Import Git Repository (ถ้ามี):**
   - เลือก repository ของคุณ
   - หรือคลิก "Deploy without Git Repository"

4. **ตั้งค่าโปรเจค:**
   - **Project Name:** `happympm-public`
   - **Framework Preset:** `Create React App`
   - **Root Directory:** `.` (root)
   - **Build Command:** `REACT_APP_MODE=public npm run build`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`

5. **ตั้งค่า Environment Variables:**
   - คลิก **"Environment Variables"**
   - เพิ่ม:
     - `REACT_APP_MODE` = `public`
     - `REACT_APP_SUPABASE_URL` = (URL ของคุณ)
     - `REACT_APP_SUPABASE_ANON_KEY` = (Key ของคุณ)
   - เลือก **Production, Preview, Development** ทั้งหมด

6. **Deploy:**
   - คลิก **"Deploy"**

#### สำหรับหลังบ้าน (Admin):

1. **สร้างโปรเจคใหม่:**
   - ไปที่ https://vercel.com/new
   - เลือก repository เดียวกัน (หรือ Deploy without Git)

2. **ตั้งค่าโปรเจค:**
   - **Project Name:** `happympm-admin`
   - **Framework Preset:** `Create React App`
   - **Root Directory:** `.` (root)
   - **Build Command:** `REACT_APP_MODE=admin npm run build`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`

3. **ตั้งค่า Environment Variables:**
   - `REACT_APP_MODE` = `admin`
   - `REACT_APP_SUPABASE_URL` = (URL ของคุณ)
   - `REACT_APP_SUPABASE_ANON_KEY` = (Key ของคุณ)

4. **Deploy:**
   - คลิก **"Deploy"**

---

## 🔄 หรือใช้ CLI (ถ้าไม่มี Git):

### วิธีที่ 1: Deploy ผ่าน Dashboard (แนะนำ)

1. ไปที่ https://vercel.com/new
2. เลือก "Deploy without Git Repository"
3. ลากโฟลเดอร์ `happympm-web-main` ไปวาง
4. ตั้งค่า Build Command และ Environment Variables
5. Deploy

### วิธีที่ 2: ใช้ Git Integration (ดีที่สุด)

1. Push โค้ดขึ้น GitHub
2. Import repository ใน Vercel
3. ตั้งค่า Build Command และ Environment Variables
4. Auto deploy!

---

## 💡 ทำไมต้องตั้งค่า Build Command?

เมื่อตั้งค่า Build Command แล้ว:
- ✅ Vercel จะ build บน server ของตัวเอง
- ✅ ไม่ต้อง upload node_modules
- ✅ ไม่มีปัญหา File size limit
- ✅ ทำงานได้ถูกต้อง

---

## 📝 Checklist:

- [ ] สร้างโปรเจคใหม่ใน Dashboard
- [ ] ตั้งค่า Build Command
- [ ] ตั้งค่า Environment Variables
- [ ] Deploy
- [ ] ตรวจสอบว่าเว็บทำงานได้

---

## 🎯 สรุป:

**วิธีที่ดีที่สุด:** สร้างโปรเจคใหม่ผ่าน Dashboard → ตั้งค่า Build Command → Deploy

ง่ายและไม่มีปัญหา File size limit! 🚀

