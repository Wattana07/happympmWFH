# 🚀 Deploy แบบ Git Integration (ต้อง Login)

## 📋 ขั้นตอนการ Deploy แบบ Git Integration

### ขั้นตอนที่ 1: สร้าง Git Repository

```bash
# 1. ไปที่โฟลเดอร์โปรเจค
cd happympm-web-main

# 2. สร้าง Git repository
git init

# 3. เพิ่มไฟล์ทั้งหมด
git add .

# 4. Commit
git commit -m "Initial commit - Ready for deployment"

# 5. สร้าง repository บน GitHub/GitLab/Bitbucket
#    - ไปที่ GitHub.com → New Repository
#    - ตั้งชื่อ repository (เช่น: happympm-web)
#    - อย่าเพิ่ม README, .gitignore, หรือ license (เพราะมีอยู่แล้ว)

# 6. เชื่อมต่อกับ remote repository
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# 7. Push โค้ดขึ้น Git
git branch -M main
git push -u origin main
```

---

### ขั้นตอนที่ 2: ตั้งค่าใน Vercel Dashboard

#### สำหรับโปรเจค `happympm-web-main` (หน้าบ้าน):

1. **Login Vercel**
   - ไปที่ https://vercel.com/login
   - Login ด้วย GitHub/GitLab/Bitbucket

2. **เชื่อมต่อ Git Repository**
   - ไปที่ https://vercel.com/sukits-projects-68402536
   - คลิกที่โปรเจค `happympm-web-main`
   - คลิก **"Settings"** → **"Git"**
   - คลิก **"Connect Git Repository"**
   - เลือก repository ที่เพิ่งสร้าง

3. **ตั้งค่า Build Settings**
   - ไปที่ **"Settings"** → **"General"**
   - **Framework Preset:** `Create React App`
   - **Root Directory:** `.` (root)
   - **Build Command:** `npm run build:public`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`

4. **ตั้งค่า Environment Variables**
   - ไปที่ **"Settings"** → **"Environment Variables"**
   - เพิ่ม:
     ```
     REACT_APP_MODE = public
     REACT_APP_SUPABASE_URL = (URL ของ Supabase)
     REACT_APP_SUPABASE_ANON_KEY = (Key ของ Supabase)
     ```
   - เลือก **Production, Preview, Development** ทั้งหมด
   - คลิก **"Save"**

5. **สร้างไฟล์ vercel.json**
   - ใน root ของโปรเจค สร้างไฟล์ `vercel.json`
   - คัดลอกเนื้อหาจาก `vercel-public.json`
   - Commit และ push:
     ```bash
     git add vercel.json
     git commit -m "Add vercel.json for public deployment"
     git push
     ```

#### สำหรับโปรเจค `happympm-admin` (หลังบ้าน):

1. **สร้างโปรเจคใหม่ใน Vercel**
   - ไปที่ https://vercel.com/new
   - เลือก repository เดียวกัน (แต่จะใช้ config ต่างกัน)

2. **ตั้งค่าโปรเจค**
   - **Project Name:** `happympm-admin`
   - **Framework Preset:** `Create React App`
   - **Root Directory:** `.` (root)
   - **Build Command:** `npm run build:admin`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`

3. **ตั้งค่า Environment Variables**
   - เพิ่ม:
     ```
     REACT_APP_MODE = admin
     REACT_APP_SUPABASE_URL = (URL ของ Supabase)
     REACT_APP_SUPABASE_ANON_KEY = (Key ของ Supabase)
     ```

4. **สร้างไฟล์ vercel.json สำหรับ Admin**
   - ใช้ `vercel-admin.json` เป็น template
   - หรือสร้าง branch แยกสำหรับ admin

---

### ขั้นตอนที่ 3: Auto Deploy

เมื่อตั้งค่าเสร็จแล้ว:
- **ทุกครั้งที่ push โค้ด** → Vercel จะ auto deploy
- **Production:** เมื่อ push ไปที่ branch `main` หรือ `master`
- **Preview:** เมื่อ push ไปที่ branch อื่น

---

## 🔄 วิธี Deploy แบบ Manual (ไม่ต้องใช้ Git)

### ใช้ Vercel CLI (ต้อง Login):

```bash
# 1. Login Vercel
vercel login

# 2. Deploy หน้าบ้าน
cd happympm-web-main
copy vercel-public.json vercel.json
set REACT_APP_MODE=public
npm run build
vercel --prod

# 3. Deploy หลังบ้าน
copy vercel-admin.json vercel.json
set REACT_APP_MODE=admin
npm run build
vercel --prod
```

---

## 📝 Checklist

- [ ] สร้าง Git repository
- [ ] Push โค้ดขึ้น GitHub/GitLab/Bitbucket
- [ ] Login Vercel
- [ ] เชื่อมต่อ Git repository ใน Vercel
- [ ] ตั้งค่า Build Command (`npm run build:public` หรือ `npm run build:admin`)
- [ ] ตั้งค่า Environment Variables
- [ ] สร้าง `vercel.json` (ถ้ายังไม่มี)
- [ ] Push โค้ด → Vercel จะ auto deploy

---

## 🌐 URLs หลัง Deploy

- **หน้าบ้าน:** https://happympm-web-main.vercel.app
- **หลังบ้าน:** https://happympm-admin.vercel.app

---

## ⚠️ หมายเหตุ

- **Git Integration** = Deploy อัตโนมัติเมื่อ push โค้ด (แนะนำ)
- **Manual Deploy** = Deploy ด้วย CLI หรือ Dashboard (ไม่ต้องใช้ Git)
- ต้องตั้งค่า Environment Variables ใน Vercel Dashboard
- ใช้ `vercel-public.json` สำหรับหน้าบ้าน
- ใช้ `vercel-admin.json` สำหรับหลังบ้าน

