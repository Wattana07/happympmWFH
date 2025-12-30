# 🚀 วิธี Deploy ที่แนะนำ (ใช้ Git Integration)

เนื่องจาก Vercel CLI มีปัญหา File size limit (100 MB) เมื่อ upload ทั้ง project

## ✅ วิธีที่แนะนำ: ใช้ Git Integration

### ขั้นตอนที่ 1: Push โค้ดขึ้น Git

```bash
git add .
git commit -m "Ready for deployment - Add back button to travel rewards"
git push origin main
```

### ขั้นตอนที่ 2: ตั้งค่าใน Vercel Dashboard

#### สำหรับโปรเจค `happympm-web-main` (หน้าบ้าน):

1. ไปที่ https://vercel.com/sukits-projects-68402536
2. คลิกที่โปรเจค `happympm-web-main`
3. คลิก **"Settings"** → **"General"**
4. ตั้งค่า:
   - **Framework Preset:** `Create React App`
   - **Build Command:** `npm run build:public`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`
5. ไปที่ **"Environment Variables"** → เพิ่ม:
   ```
   REACT_APP_MODE = public
   REACT_APP_SUPABASE_URL = (URL ของคุณ)
   REACT_APP_SUPABASE_ANON_KEY = (Key ของคุณ)
   ```
6. ไปที่ **"Git"** → เชื่อมต่อ Repository (ถ้ายังไม่ได้เชื่อม)
7. สร้างไฟล์ `vercel.json` ใน root (คัดลอกจาก `vercel-public.json`)

#### สำหรับโปรเจค `happympm-admin` (หลังบ้าน):

1. คลิกที่โปรเจค `happympm-admin`
2. ทำเหมือนขั้นตอนด้านบน แต่:
   - **Build Command:** `npm run build:admin`
   - **Environment Variable:** `REACT_APP_MODE = admin`
   - ใช้ `vercel-admin.json` แทน

### ขั้นตอนที่ 3: Deploy

- เมื่อ push โค้ดขึ้น Git → Vercel จะ auto deploy
- หรือคลิก **"Deployments"** → **"Redeploy"**

---

## 🔧 วิธีที่ 2: ใช้ Vercel Dashboard (Manual Deploy)

1. ไปที่โปรเจคใน Vercel Dashboard
2. คลิก **"Deployments"** → **"Create Deployment"**
3. เลือก branch และ commit
4. คลิก **"Deploy"**

---

## ⚠️ หมายเหตุ

- Vercel จะ build บน server ของตัวเอง (ไม่ต้อง upload node_modules)
- ต้องตั้งค่า Build Command ให้ถูกต้อง
- ต้องตั้งค่า Environment Variables ใน Dashboard
- ใช้ `vercel-public.json` สำหรับหน้าบ้าน
- ใช้ `vercel-admin.json` สำหรับหลังบ้าน

