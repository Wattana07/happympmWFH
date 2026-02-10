# 🚀 คู่มือ Deploy ขึ้น Vercel (แยกหน้าบ้านและหลังบ้าน)

## 📋 ข้อมูล Project IDs

- **หน้าบ้าน (Public)**: `prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7`
- **หลังบ้าน (Admin)**: `prj_Fyf2krDGJixz32zLnTrnV9VRGKvv`

---

## 🔧 วิธี Deploy

### วิธีที่ 1: ใช้ Vercel CLI (แนะนำ)

#### 1. ติดตั้ง Vercel CLI (ถ้ายังไม่มี)
```bash
npm install -g vercel
```

#### 2. Login เข้า Vercel
```bash
vercel login
```

#### 3. Deploy หน้าบ้าน (Public)
```bash
# ใช้ config สำหรับหน้าบ้าน
vercel --prod --config vercel-public.json --project prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7
```

#### 4. Deploy หลังบ้าน (Admin)
```bash
# ใช้ config สำหรับหลังบ้าน
vercel --prod --config vercel-admin.json --project prj_Fyf2krDGJixz32zLnTrnV9VRGKvv
```

---

### วิธีที่ 2: ใช้ Vercel Dashboard (Web UI)

#### 1. Deploy หน้าบ้าน (Public)
1. ไปที่ [Vercel Dashboard](https://vercel.com/dashboard)
2. เลือก Project ID: `prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7`
3. ไปที่ Settings → General
4. ตั้งค่า:
   - **Build Command**: `npm run build:public`
   - **Output Directory**: `build`
   - **Install Command**: `npm install`
   - **Framework Preset**: Create React App
5. ไปที่ Settings → Environment Variables
   - เพิ่ม: `REACT_APP_MODE` = `public`
6. Deploy ใหม่

#### 2. Deploy หลังบ้าน (Admin)
1. ไปที่ [Vercel Dashboard](https://vercel.com/dashboard)
2. เลือก Project ID: `prj_Fyf2krDGJixz32zLnTrnV9VRGKvv`
3. ไปที่ Settings → General
4. ตั้งค่า:
   - **Build Command**: `npm run build:admin`
   - **Output Directory**: `build`
   - **Install Command**: `npm install`
   - **Framework Preset**: Create React App
5. ไปที่ Settings → Environment Variables
   - เพิ่ม: `REACT_APP_MODE` = `admin`
6. Deploy ใหม่

---

### วิธีที่ 3: ใช้ Git Integration (อัตโนมัติ)

#### 1. เชื่อมต่อ Git Repository
1. ไปที่ Vercel Dashboard
2. เลือก Project → Settings → Git
3. เชื่อมต่อกับ GitHub/GitLab/Bitbucket

#### 2. ตั้งค่า Branch และ Build
- **หน้าบ้าน**: ใช้ `vercel-public.json` เป็น config
- **หลังบ้าน**: ใช้ `vercel-admin.json` เป็น config

#### 3. ตั้งค่า Environment Variables
- **หน้าบ้าน**: `REACT_APP_MODE=public`
- **หลังบ้าน**: `REACT_APP_MODE=admin`

---

## 🔐 Environment Variables ที่ต้องตั้งค่า

### หน้าบ้าน (Public)
```
REACT_APP_MODE=public
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### หลังบ้าน (Admin)
```
REACT_APP_MODE=admin
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key (ถ้าจำเป็น)
```

---

## 📝 Scripts สำหรับ Deploy

### Windows (PowerShell)
```powershell
# Deploy หน้าบ้าน
.\deploy-vercel-public.ps1

# Deploy หลังบ้าน
.\deploy-vercel-admin.ps1
```

### Windows (Batch)
```batch
# Deploy หน้าบ้าน
deploy-vercel-public.bat

# Deploy หลังบ้าน
deploy-vercel-admin.bat
```

### Linux/Mac
```bash
# Deploy หน้าบ้าน
vercel --prod --config vercel-public.json --project prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7

# Deploy หลังบ้าน
vercel --prod --config vercel-admin.json --project prj_Fyf2krDGJixz32zLnTrnV9VRGKvv
```

---

## ✅ ตรวจสอบหลัง Deploy

### 1. ตรวจสอบ Build Logs
- ไปที่ Vercel Dashboard → Project → Deployments
- ดู Build Logs ว่ามี error หรือไม่

### 2. ตรวจสอบ Environment Variables
- ไปที่ Settings → Environment Variables
- ตรวจสอบว่ามี `REACT_APP_MODE` ถูกต้อง

### 3. ตรวจสอบ Functionality
- **หน้าบ้าน**: ตรวจสอบว่าหน้าสาธารณะทำงานได้
- **หลังบ้าน**: ตรวจสอบว่า Admin Panel ทำงานได้

---

## 🐛 Troubleshooting

### Build Error: "REACT_APP_MODE is not defined"
**แก้ไข**: เพิ่ม Environment Variable `REACT_APP_MODE` ใน Vercel Dashboard

### Build Error: "Module not found"
**แก้ไข**: 
1. ลบ `node_modules` และ `package-lock.json`
2. รัน `npm install` ใหม่
3. Deploy ใหม่

### Routing ไม่ทำงาน
**แก้ไข**: ตรวจสอบว่า `rewrites` ใน `vercel.json` ถูกต้อง

---

## 📚 เอกสารเพิ่มเติม

- [Vercel Documentation](https://vercel.com/docs)
- [Create React App Deployment](https://create-react-app.dev/docs/deployment/#vercel)

---

## 🎯 Quick Deploy Commands

```bash
# Deploy ทั้งสองพร้อมกัน (ต้องรันแยก terminal)
vercel --prod --config vercel-public.json --project prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7 &
vercel --prod --config vercel-admin.json --project prj_Fyf2krDGJixz32zLnTrnV9VRGKvv
```

