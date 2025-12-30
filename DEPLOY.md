# คำแนะนำการ Deploy บน Netlify

## ไฟล์ที่สร้างไว้แล้ว:
- ✅ `netlify.toml` - ไฟล์ config สำหรับ Netlify
- ✅ `public/_redirects` - สำหรับ React Router (SPA routing)

## วิธี Deploy:

### วิธีที่ 1: Deploy ผ่าน Git (แนะนำ)

1. **Push โค้ดขึ้น GitHub/GitLab/Bitbucket**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Login Netlify**
   - ไปที่ https://app.netlify.com
   - Login ด้วย GitHub/GitLab/Bitbucket

3. **สร้าง Site ใหม่**
   - คลิก "Add new site" > "Import an existing project"
   - เลือก repository ที่ต้องการ
   - Netlify จะ detect `netlify.toml` อัตโนมัติ

4. **Settings ที่สำคัญ:**
   - **Build command:** `npm run build` (มีใน netlify.toml แล้ว)
   - **Publish directory:** `build` (มีใน netlify.toml แล้ว)
   - **Node version:** 18 หรือ 20 (แนะนำ)

### วิธีที่ 2: Deploy ผ่าน Drag & Drop

1. **Build โปรเจค:**
   ```bash
   npm install
   npm run build
   ```

2. **Deploy:**
   - ไปที่ https://app.netlify.com/drop
   - ลากโฟลเดอร์ `build` ไปวาง

### Environment Variables (ถ้ามี):
- ไปที่ Site settings > Environment variables
- เพิ่ม variables ที่จำเป็น

## หลังจาก Deploy:

- Netlify จะสร้าง URL ให้อัตโนมัติ (เช่น `random-name-123.netlify.app`)
- สามารถเปลี่ยนชื่อได้ที่ Site settings > Change site name
- สามารถเชื่อมต่อ Custom Domain ได้

## ⚠️ หมายเหตุสำคัญ:

1. **React Router ทำงาน:** ไฟล์ `_redirects` จะทำให้ทุก route กลับไปที่ `index.html` สำหรับ client-side routing

2. **Build Path:** ตรวจสอบว่า build output อยู่ใน `build/` folder

3. **Node Version:** ตรวจสอบ package.json ว่าใช้ Node version ที่ Netlify รองรับ

4. **Environment Variables:** ถ้ามี API keys หรือ secrets อื่นๆ ให้ตั้งค่าใน Netlify dashboard

## Troubleshooting:

- **404 Error:** ตรวจสอบว่า `_redirects` อยู่ใน `public/` folder และถูก copy ไปใน build
- **Build Failed:** ตรวจสอบ build log ใน Netlify dashboard
- **Routing ไม่ทำงาน:** ตรวจสอบ `netlify.toml` และ `_redirects`



