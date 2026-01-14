# 🚀 คู่มือ Deploy Happy MPM บน Vercel (แยก Frontend/Backend)

## 📋 สารบัญ

1. [ภาพรวม](#ภาพรวม)
2. [เตรียมความพร้อม](#เตรียมความพร้อม)
3. [Deploy หน้าบ้าน (Public)](#deploy-หน้าบ้าน-public)
4. [Deploy หลังบ้าน (Admin)](#deploy-หลังบ้าน-admin)
5. [ตั้งค่า Environment Variables](#ตั้งค่า-environment-variables)
6. [ตรวจสอบการ Deploy](#ตรวจสอบการ-deploy)
7. [แก้ไขปัญหา](#แก้ไขปัญหา)

---

## 🎯 ภาพรวม

โปรเจค Happy MPM แยกเป็น 2 ส่วน:

| ส่วน | Project ID | URL ตัวอย่าง | Environment Variable |
|------|-----------|-------------|---------------------|
| **หน้าบ้าน (Public)** | `prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7` | `https://happympm.vercel.app` | `REACT_APP_MODE=public` |
| **หลังบ้าน (Admin)** | `prj_Fyf2krDGJixz32zLnTrnV9VRGKvv` | `https://happympm-admin.vercel.app` | `REACT_APP_MODE=admin` |

ทั้งสองส่วนใช้โค้ดเดียวกัน แต่ build ด้วย environment variable ที่ต่างกัน

> 💡 **หมายเหตุ:** Project IDs ใช้สำหรับ link โปรเจคกับ local directory และ deploy ผ่าน CLI

---

## 📦 เตรียมความพร้อม

### 1. ติดตั้ง Vercel CLI (ถ้ายังไม่มี)

```bash
npm install -g vercel
```

### 2. Login เข้า Vercel

```bash
vercel login
```

### 3. ตรวจสอบไฟล์ที่จำเป็น

- ✅ `package.json` - มี script `vercel-build`
- ✅ `vercel-public.json` - config สำหรับหน้าบ้าน
- ✅ `vercel-admin.json` - config สำหรับหลังบ้าน

---

## 🌐 Deploy หน้าบ้าน (Public)

### วิธีที่ 1: ใช้ Vercel Dashboard (แนะนำ)

1. **ไปที่ Vercel Dashboard:**
   - https://vercel.com/new
   - หรือ https://vercel.com/dashboard

2. **คลิก "Add New..." → "Project"**

3. **Import Git Repository:**
   - เลือก repository ของคุณ
   - หรือคลิก "Deploy without Git Repository" แล้วลากโฟลเดอร์ไปวาง

4. **ตั้งค่าโปรเจค:**
   - **Project Name:** `happympm-public` (หรือชื่อที่คุณต้องการ)
   - **Framework Preset:** `Create React App`
   - **Root Directory:** `.` (root)
   - **Build Command:** `npm run vercel-build`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`

5. **ตั้งค่า Environment Variables:**
   - คลิก **"Environment Variables"**
   - เพิ่มตัวแปรต่อไปนี้:
     ```
     REACT_APP_MODE = public
     REACT_APP_SUPABASE_URL = (URL ของ Supabase)
     REACT_APP_SUPABASE_ANON_KEY = (Key ของ Supabase)
     ```
   - เลือก **Production, Preview, Development** ทั้งหมด

6. **Deploy:**
   - คลิก **"Deploy"**
   - รอให้ build เสร็จ (ประมาณ 2-5 นาที)

### วิธีที่ 2: ใช้ Vercel CLI

```bash
# 1. ไปที่โฟลเดอร์โปรเจค
cd happympm-web-main

# 2. Link กับ Project ID (ครั้งแรกเท่านั้น)
vercel link --project prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7 --yes

# 3. Deploy โดยใช้ vercel-public.json
vercel --prod --local-config vercel-public.json
```

### วิธีที่ 3: ใช้ Script (Windows)

```bash
# ใช้ Batch file
deploy-vercel-public.bat

# หรือ PowerShell
.\deploy-vercel-public.ps1
```

---

## 🔐 Deploy หลังบ้าน (Admin)

### วิธีที่ 1: ใช้ Vercel Dashboard (แนะนำ)

1. **สร้างโปรเจคใหม่:**
   - ไปที่ https://vercel.com/new
   - เลือก repository เดียวกัน (หรือ Deploy without Git)

2. **ตั้งค่าโปรเจค:**
   - **Project Name:** `happympm-admin` (หรือชื่อที่คุณต้องการ)
   - **Framework Preset:** `Create React App`
   - **Root Directory:** `.` (root)
   - **Build Command:** `npm run vercel-build`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`

3. **ตั้งค่า Environment Variables:**
   - คลิก **"Environment Variables"**
   - เพิ่มตัวแปรต่อไปนี้:
     ```
     REACT_APP_MODE = admin
     REACT_APP_SUPABASE_URL = (URL ของ Supabase)
     REACT_APP_SUPABASE_ANON_KEY = (Key ของ Supabase)
     ```
   - เลือก **Production, Preview, Development** ทั้งหมด

4. **Deploy:**
   - คลิก **"Deploy"**
   - รอให้ build เสร็จ

### วิธีที่ 2: ใช้ Vercel CLI

```bash
# 1. ไปที่โฟลเดอร์โปรเจค
cd happympm-web-main

# 2. Link กับ Project ID (ครั้งแรกเท่านั้น)
vercel link --project prj_Fyf2krDGJixz32zLnTrnV9VRGKvv --yes

# 3. Deploy โดยใช้ vercel-admin.json
vercel --prod --local-config vercel-admin.json
```

### วิธีที่ 3: ใช้ Script (Windows)

```bash
# ใช้ Batch file
deploy-vercel-admin.bat

# หรือ PowerShell
.\deploy-vercel-admin.ps1
```

---

## ⚙️ ตั้งค่า Environment Variables

### Environment Variables ที่จำเป็น

| Variable | หน้าบ้าน | หลังบ้าน | คำอธิบาย |
|----------|---------|---------|----------|
| `REACT_APP_MODE` | `public` | `admin` | กำหนดโหมดการทำงาน |
| `REACT_APP_SUPABASE_URL` | ✅ | ✅ | URL ของ Supabase Project |
| `REACT_APP_SUPABASE_ANON_KEY` | ✅ | ✅ | Anon Key ของ Supabase |

### วิธีตั้งค่าใน Vercel Dashboard

1. ไปที่ **Project Settings** → **Environment Variables**
2. คลิก **"Add New"**
3. ใส่ชื่อและค่า
4. เลือก Environment: **Production**, **Preview**, **Development**
5. คลิก **"Save"**

### วิธีตั้งค่าผ่าน CLI

```bash
# สำหรับหน้าบ้าน
vercel env add REACT_APP_MODE production
# ตอบ: public

vercel env add REACT_APP_SUPABASE_URL production
# ตอบ: (URL ของคุณ)

vercel env add REACT_APP_SUPABASE_ANON_KEY production
# ตอบ: (Key ของคุณ)

# สำหรับหลังบ้าน (ต้องไปที่โปรเจค admin ก่อน)
cd happympm-admin
vercel env add REACT_APP_MODE production
# ตอบ: admin
```

---

## ✅ ตรวจสอบการ Deploy

### 1. ตรวจสอบ Build Logs

- ไปที่ Vercel Dashboard → Project → Deployments
- คลิกที่ deployment ล่าสุด
- ดู Build Logs ว่ามี error หรือไม่

### 2. ตรวจสอบ URL

- **หน้าบ้าน:** `https://happympm-public.vercel.app`
- **หลังบ้าน:** `https://happympm-admin.vercel.app`

### 3. ตรวจสอบว่าเว็บทำงานถูกต้อง

**หน้าบ้าน (Public):**
- ✅ เปิดหน้าแรกได้
- ✅ Navigation ทำงาน
- ✅ หน้า About, Products, News ทำงาน

**หลังบ้าน (Admin):**
- ✅ เปิดหน้า Login ได้
- ✅ Login เข้าได้
- ✅ Dashboard แสดงข้อมูล

---

## 🔧 แก้ไขปัญหา

### ปัญหา: Build ล้มเหลว

**สาเหตุ:**
- Environment Variables ไม่ถูกต้อง
- Build Command ไม่ถูกต้อง
- Dependencies ไม่ครบ

**วิธีแก้:**
1. ตรวจสอบ Build Logs ใน Vercel Dashboard
2. ตรวจสอบ Environment Variables
3. ลอง build ท้องถิ่นก่อน:
   ```bash
   npm install
   REACT_APP_MODE=public npm run build
   ```

### ปัญหา: หน้าเว็บแสดง 404

**สาเหตุ:**
- Routing ไม่ถูกต้อง
- Rewrites ไม่ถูกตั้งค่า

**วิธีแก้:**
- ตรวจสอบ `vercel.json` หรือ `vercel-public.json` / `vercel-admin.json`
- ต้องมี rewrite rule ที่ส่งทุก request ไปที่ `/index.html`

### ปัญหา: Environment Variables ไม่ทำงาน

**สาเหตุ:**
- ตั้งค่าไม่ครบทุก Environment
- ต้อง rebuild หลังตั้งค่า

**วิธีแก้:**
1. ตรวจสอบว่าเลือก Production, Preview, Development ทั้งหมด
2. Redeploy หลังตั้งค่า Environment Variables

### ปัญหา: Supabase Connection Error

**สาเหตุ:**
- URL หรือ Key ไม่ถูกต้อง
- CORS ไม่ได้ตั้งค่า

**วิธีแก้:**
1. ตรวจสอบ Environment Variables
2. ตรวจสอบ Supabase Dashboard → Settings → API
3. ตรวจสอบ CORS settings ใน Supabase

---

## 📝 Checklist

### ก่อน Deploy

- [ ] ติดตั้ง Vercel CLI แล้ว
- [ ] Login เข้า Vercel แล้ว
- [ ] มี Supabase URL และ Key แล้ว
- [ ] ตรวจสอบว่าโค้ด build ได้ท้องถิ่น

### Deploy หน้าบ้าน

- [ ] สร้างโปรเจค `happympm-public`
- [ ] ตั้งค่า Build Command: `npm run vercel-build`
- [ ] ตั้งค่า Output Directory: `build`
- [ ] ตั้งค่า `REACT_APP_MODE = public`
- [ ] ตั้งค่า Supabase credentials
- [ ] Deploy สำเร็จ
- [ ] ตรวจสอบว่าเว็บทำงานได้

### Deploy หลังบ้าน

- [ ] สร้างโปรเจค `happympm-admin`
- [ ] ตั้งค่า Build Command: `npm run vercel-build`
- [ ] ตั้งค่า Output Directory: `build`
- [ ] ตั้งค่า `REACT_APP_MODE = admin`
- [ ] ตั้งค่า Supabase credentials
- [ ] Deploy สำเร็จ
- [ ] ตรวจสอบว่าเว็บทำงานได้

---

## 🎉 เสร็จสิ้น!

หลังจาก deploy เสร็จแล้ว คุณจะมี:

- ✅ **หน้าบ้าน:** `https://happympm-public.vercel.app` (Project ID: `prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7`)
- ✅ **หลังบ้าน:** `https://happympm-admin.vercel.app` (Project ID: `prj_Fyf2krDGJixz32zLnTrnV9VRGKvv`)

ทั้งสองส่วนแยกกันอย่างสมบูรณ์ และสามารถ deploy อิสระจากกันได้!

> 📝 **ดูข้อมูล Project IDs เพิ่มเติม:** [VERCEL_PROJECT_IDS.md](./VERCEL_PROJECT_IDS.md)

---

## 📚 เอกสารเพิ่มเติม

- [Vercel Documentation](https://vercel.com/docs)
- [Create React App Deployment](https://create-react-app.dev/docs/deployment/#vercel)
- [Environment Variables in Vercel](https://vercel.com/docs/concepts/projects/environment-variables)

---

**คำถามหรือปัญหา?** ตรวจสอบ Build Logs ใน Vercel Dashboard หรือดูที่ [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)

