# 🚀 Deploy ง่ายๆ (วิธีที่ถูกต้อง)

## ⚠️ ปัญหา: File size limit exceeded

เมื่อใช้ `vercel --prod` โดยตรง Vercel จะพยายาม upload ทั้ง project รวม node_modules

## ✅ วิธีแก้: ตั้งค่า Build Command ใน Dashboard

### ขั้นตอน:

1. **ไปที่ Vercel Dashboard:**
   - https://vercel.com/sukits-projects-68402536

2. **สำหรับโปรเจค `happympm-public` หรือ `happympm-web-main`:**
   - คลิกที่โปรเจค
   - **Settings** → **General** → **Build & Development Settings**
   - ตั้งค่า:
     - **Framework Preset:** `Create React App`
     - **Build Command:** `REACT_APP_MODE=public npm run build`
     - **Output Directory:** `build`
     - **Install Command:** `npm install`

3. **ตรวจสอบ Environment Variables:**
   - **Settings** → **Environment Variables**
   - ตรวจสอบว่า `REACT_APP_MODE` = `public` มีอยู่แล้ว

4. **Deploy:**
   - ไปที่ **Deployments** tab
   - คลิก **Redeploy** ที่ deployment ล่าสุด
   - หรือใช้ CLI: `vercel --prod`

### สำหรับโปรเจค `happympm-admin`:
- ตั้งค่าเหมือนกัน แต่:
  - **Build Command:** `REACT_APP_MODE=admin npm run build`
  - **Environment Variable:** `REACT_APP_MODE` = `admin`

---

## 💡 ทำไมต้องตั้งค่า Build Command?

เมื่อตั้งค่า Build Command แล้ว Vercel จะ:
- ✅ Build บน server ของตัวเอง
- ✅ ไม่ต้อง upload node_modules
- ✅ ไม่มีปัญหา File size limit
- ✅ ทำงานได้ถูกต้อง

---

## 🎯 วิธีที่ง่ายที่สุด:

**ตั้งค่า Build Command ใน Dashboard → Redeploy** 

ง่ายและเร็วที่สุด! 🚀

