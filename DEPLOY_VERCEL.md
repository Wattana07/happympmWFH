# 🚀 คู่มือ Deploy บน Vercel - แยกหน้าบ้านและหลังบ้าน

## 📋 ภาพรวม

โปรเจค Happy MPM แยกเป็น 2 โปรเจคบน Vercel:
- **หน้าบ้าน (Public)** → `happympm-web-main` 
- **หลังบ้าน (Admin)** → `happympm-admin`

---

## 🔧 ขั้นตอนการ Deploy

### วิธีที่ 1: ใช้ Script (แนะนำ)

#### Deploy หน้าบ้าน (Public)
```bash
# 1. เปิด Command Prompt หรือ PowerShell
# 2. ไปที่โฟลเดอร์โปรเจค
cd happympm-web-main

# 3. รัน script
deploy-vercel-public.bat
```

#### Deploy หลังบ้าน (Admin)
```bash
# 1. เปิด Command Prompt หรือ PowerShell
# 2. ไปที่โฟลเดอร์โปรเจค
cd happympm-web-main

# 3. รัน script
deploy-vercel-admin.bat
```

---

### วิธีที่ 2: Deploy ผ่าน Vercel Dashboard

#### สำหรับโปรเจค `happympm-web-main` (หน้าบ้าน):

1. **เชื่อมต่อ Git Repository**
   - ไปที่ https://vercel.com/sukits-projects-68402536
   - คลิกที่โปรเจค `happympm-web-main`
   - คลิก "Connect Git Repository"
   - เลือก repository ของคุณ

2. **ตั้งค่า Environment Variables**
   - ไปที่ Settings > Environment Variables
   - เพิ่ม:
     ```
     REACT_APP_MODE = public
     REACT_APP_SUPABASE_URL = (URL ของ Supabase)
     REACT_APP_SUPABASE_ANON_KEY = (Key ของ Supabase)
     ```

3. **ตั้งค่า Build Command**
   - ไปที่ Settings > General > Build & Development Settings
   - **Build Command:** `npm run build:public`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`

4. **ตั้งค่า Vercel Config**
   - สร้างไฟล์ `vercel.json` ใน root (หรือใช้ `vercel-public.json`)
   - คัดลอกเนื้อหาจาก `vercel-public.json`

#### สำหรับโปรเจค `happympm-admin` (หลังบ้าน):

1. **เชื่อมต่อ Git Repository**
   - ไปที่โปรเจค `happympm-admin`
   - คลิก "Connect Git Repository"
   - เลือก repository เดียวกัน (แต่จะใช้ config ต่างกัน)

2. **ตั้งค่า Environment Variables**
   - ไปที่ Settings > Environment Variables
   - เพิ่ม:
     ```
     REACT_APP_MODE = admin
     REACT_APP_SUPABASE_URL = (URL ของ Supabase)
     REACT_APP_SUPABASE_ANON_KEY = (Key ของ Supabase)
     ```

3. **ตั้งค่า Build Command**
   - **Build Command:** `npm run build:admin`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`

4. **ตั้งค่า Vercel Config**
   - ใช้ไฟล์ `vercel-admin.json` หรือสร้าง `vercel.json` ใหม่

---

### วิธีที่ 3: ใช้ Vercel CLI

#### ติดตั้ง Vercel CLI
```bash
npm install -g vercel
```

#### Login
```bash
vercel login
```

#### Deploy หน้าบ้าน
```bash
# 1. Copy config
copy vercel-public.json vercel.json

# 2. Build
set REACT_APP_MODE=public
npm run build

# 3. Deploy
vercel --prod
```

#### Deploy หลังบ้าน
```bash
# 1. Copy config
copy vercel-admin.json vercel.json

# 2. Build
set REACT_APP_MODE=admin
npm run build

# 3. Deploy
vercel --prod
```

---

## ⚙️ การตั้งค่าใน Vercel Dashboard

### สำหรับแต่ละโปรเจค:

1. **Project Settings > General**
   - Framework Preset: `Create React App`
   - Root Directory: `.` (root)
   - Build Command: 
     - Public: `npm run build:public`
     - Admin: `npm run build:admin`
   - Output Directory: `build`
   - Install Command: `npm install`

2. **Project Settings > Environment Variables**
   - `REACT_APP_MODE` = `public` หรือ `admin`
   - `REACT_APP_SUPABASE_URL` = (URL ของคุณ)
   - `REACT_APP_SUPABASE_ANON_KEY` = (Key ของคุณ)

3. **Project Settings > Git**
   - เชื่อมต่อ Git repository
   - ตั้งค่า Branch สำหรับ Production (ปกติเป็น `main` หรือ `master`)

---

## 🔄 Auto Deploy

เมื่อเชื่อมต่อ Git แล้ว:
- ทุกครั้งที่ push ไปที่ branch `main` จะ auto deploy
- สามารถตั้งค่า Preview Deployments สำหรับ branch อื่นได้

---

## 📝 Checklist ก่อน Deploy

- [ ] ตรวจสอบว่าโค้ดพร้อมแล้ว (ไม่มี errors)
- [ ] ตั้งค่า Environment Variables ใน Vercel
- [ ] ตรวจสอบ Supabase credentials
- [ ] ทดสอบ build ในเครื่องก่อน:
  ```bash
  # หน้าบ้าน
  set REACT_APP_MODE=public && npm run build
  
  # หลังบ้าน
  set REACT_APP_MODE=admin && npm run build
  ```

---

## 🌐 URLs หลัง Deploy

- **หน้าบ้าน:** https://happympm-web-main.vercel.app
- **หลังบ้าน:** https://happympm-admin.vercel.app

---

## 🛠 Troubleshooting

### Build ล้มเหลว
- ตรวจสอบ Environment Variables
- ตรวจสอบ Build Command
- ดู Logs ใน Vercel Dashboard

### หน้าเว็บว่างเปล่า
- ตรวจสอบ `vercel.json` routing
- ตรวจสอบว่า build สำเร็จ

### Environment Variables ไม่ทำงาน
- ตรวจสอบว่า set ใน Vercel Dashboard แล้ว
- Redeploy หลังจากเพิ่ม Environment Variables

---

## 📞 หมายเหตุ

- **สำคัญ:** ต้อง deploy แยกกัน 2 ครั้ง (หน้าบ้านและหลังบ้าน)
- ใช้ `vercel-public.json` สำหรับหน้าบ้าน
- ใช้ `vercel-admin.json` สำหรับหลังบ้าน
- ตรวจสอบว่า Environment Variables ถูกต้องสำหรับแต่ละโปรเจค

