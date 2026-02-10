# ⚡ Quick Deploy Guide - Vercel

## 🚀 Deploy เร็วๆ (3 ขั้นตอน)

### 1. ติดตั้ง Vercel CLI (ถ้ายังไม่มี)
```bash
npm install -g vercel
vercel login
```

### 2. Deploy หน้าบ้าน
```bash
vercel --prod --config vercel-public.json --project prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7
```

### 3. Deploy หลังบ้าน
```bash
vercel --prod --config vercel-admin.json --project prj_Fyf2krDGJixz32zLnTrnV9VRGKvv
```

---

## 📝 ใช้ Script (Windows)

### PowerShell
```powershell
# หน้าบ้าน
.\deploy-vercel-public.ps1

# หลังบ้าน
.\deploy-vercel-admin.ps1
```

### Batch
```batch
# หน้าบ้าน
deploy-vercel-public.bat

# หลังบ้าน
deploy-vercel-admin.bat
```

---

## ⚙️ Environment Variables ที่ต้องตั้งค่า

### ใน Vercel Dashboard → Settings → Environment Variables

#### หน้าบ้าน (prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7)
```
REACT_APP_MODE = public
REACT_APP_SUPABASE_URL = (your_url)
REACT_APP_SUPABASE_ANON_KEY = (your_key)
```

#### หลังบ้าน (prj_Fyf2krDGJixz32zLnTrnV9VRGKvv)
```
REACT_APP_MODE = admin
REACT_APP_SUPABASE_URL = (your_url)
REACT_APP_SUPABASE_ANON_KEY = (your_key)
```

---

## ✅ ตรวจสอบหลัง Deploy

1. ไปที่ Vercel Dashboard
2. ดู Deployments → ตรวจสอบ Build Logs
3. ตรวจสอบว่าไม่มี error
4. ทดสอบ URL ที่ได้

---

## 🐛 ถ้า Build Error

1. ตรวจสอบ Environment Variables
2. ตรวจสอบ Build Command:
   - หน้าบ้าน: `npm run build:public`
   - หลังบ้าน: `npm run build:admin`
3. ตรวจสอบ Output Directory: `build`

---

ดูรายละเอียดเพิ่มเติมใน `DEPLOY_VERCEL_SEPARATE.md`

