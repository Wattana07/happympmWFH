# 📋 Vercel Project IDs

## 🎯 Project Information

### หน้าบ้าน (Public Frontend)
- **Project ID:** `prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7`
- **Config File:** `vercel-public.json`
- **Environment:** `REACT_APP_MODE=public`

### หลังบ้าน (Admin Backend)
- **Project ID:** `prj_Fyf2krDGJixz32zLnTrnV9VRGKvv`
- **Config File:** `vercel-admin.json`
- **Environment:** `REACT_APP_MODE=admin`

---

## 🚀 วิธี Deploy

### วิธีที่ 1: ใช้ Script (ง่ายที่สุด)

**Windows (Batch):**
```bash
# หน้าบ้าน
deploy-vercel-public.bat

# หลังบ้าน
deploy-vercel-admin.bat
```

**Windows (PowerShell):**
```powershell
# หน้าบ้าน
.\deploy-vercel-public.ps1

# หลังบ้าน
.\deploy-vercel-admin.ps1
```

### วิธีที่ 2: ใช้ CLI โดยตรง

**หน้าบ้าน:**
```bash
vercel link --project prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7 --yes
vercel --prod --local-config vercel-public.json
```

**หลังบ้าน:**
```bash
vercel link --project prj_Fyf2krDGJixz32zLnTrnV9VRGKvv --yes
vercel --prod --local-config vercel-admin.json
```

### วิธีที่ 3: ใช้ Vercel Dashboard

1. ไปที่ https://vercel.com/dashboard
2. เลือกโปรเจคที่ต้องการ
3. ไปที่ Settings → Git
4. Connect repository (ถ้ายังไม่ได้ connect)
5. Push code ขึ้น Git → Vercel จะ auto-deploy

---

## ⚙️ ตั้งค่า Environment Variables

### ใน Vercel Dashboard:

1. ไปที่ **Project Settings** → **Environment Variables**
2. เพิ่มตัวแปรต่อไปนี้:

**สำหรับหน้าบ้าน (prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7):**
```
REACT_APP_MODE = public
REACT_APP_SUPABASE_URL = (URL ของคุณ)
REACT_APP_SUPABASE_ANON_KEY = (Key ของคุณ)
```

**สำหรับหลังบ้าน (prj_Fyf2krDGJixz32zLnTrnV9VRGKvv):**
```
REACT_APP_MODE = admin
REACT_APP_SUPABASE_URL = (URL ของคุณ)
REACT_APP_SUPABASE_ANON_KEY = (Key ของคุณ)
```

3. เลือก **Production**, **Preview**, **Development** ทั้งหมด
4. คลิก **Save**

---

## 🔗 Link Project กับ Local Directory

ถ้าต้องการ link project กับ directory ปัจจุบัน:

**หน้าบ้าน:**
```bash
vercel link --project prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7
```

**หลังบ้าน:**
```bash
vercel link --project prj_Fyf2krDGJixz32zLnTrnV9VRGKvv
```

คำสั่งนี้จะสร้างไฟล์ `.vercel/project.json` ที่เก็บ project ID

---

## 📝 หมายเหตุ

- Project ID ใช้สำหรับระบุโปรเจคใน Vercel
- แต่ละโปรเจคมี Environment Variables แยกกัน
- สามารถ deploy อิสระจากกันได้
- หลัง deploy จะได้ URL แยกกัน

---

## 🔍 ตรวจสอบ Project

ดูรายละเอียดโปรเจคได้ที่:
- https://vercel.com/dashboard
- คลิกที่ชื่อโปรเจค

---

**คำถาม?** ดูคู่มือเพิ่มเติมที่ [VERCEL_DEPLOY_GUIDE.md](./VERCEL_DEPLOY_GUIDE.md)

