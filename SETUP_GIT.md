# 🔧 ตั้งค่า Git Repository สำหรับ Deploy

## ขั้นตอนการตั้งค่า Git

### 1. สร้าง Git Repository

```bash
# ไปที่โฟลเดอร์โปรเจค
cd happympm-web-main

# สร้าง Git repository
git init

# เพิ่มไฟล์ทั้งหมด
git add .

# Commit ครั้งแรก
git commit -m "Initial commit - Add back button to travel rewards"
```

### 2. สร้าง Repository บน GitHub

1. ไปที่ https://github.com/new
2. ตั้งชื่อ repository (เช่น: `happympm-web`)
3. **อย่า** check:
   - ❌ Add a README file
   - ❌ Add .gitignore
   - ❌ Choose a license
4. คลิก **"Create repository"**

### 3. เชื่อมต่อกับ GitHub

```bash
# เชื่อมต่อกับ remote repository
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# เปลี่ยนชื่อ branch เป็น main
git branch -M main

# Push โค้ดขึ้น GitHub
git push -u origin main
```

### 4. ตั้งค่าใน Vercel

1. ไปที่ https://vercel.com/sukits-projects-68402536
2. คลิกที่โปรเจค `happympm-web-main`
3. คลิก **"Settings"** → **"Git"**
4. คลิก **"Connect Git Repository"**
5. เลือก repository ที่เพิ่งสร้าง
6. ตั้งค่า Build Command: `npm run build:public`
7. ตั้งค่า Environment Variables:
   - `REACT_APP_MODE = public`
   - `REACT_APP_SUPABASE_URL = (URL ของคุณ)`
   - `REACT_APP_SUPABASE_ANON_KEY = (Key ของคุณ)`

### 5. Auto Deploy

เมื่อ push โค้ดใหม่:
```bash
git add .
git commit -m "Update code"
git push
```

Vercel จะ auto deploy ให้อัตโนมัติ! 🚀

