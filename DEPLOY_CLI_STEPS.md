# 🚀 Deploy ด้วย Vercel CLI (วิธีที่ 2)

## ⚠️ ปัญหา: File size limit exceeded

เมื่อใช้ `vercel --prod` โดยตรง Vercel จะพยายาม upload ทั้ง project รวม node_modules ซึ่งทำให้เกิน 100 MB

## ✅ วิธีแก้: ตั้งค่าใน Dashboard ก่อน

### ขั้นตอนที่ 1: ตั้งค่าใน Vercel Dashboard

#### สำหรับโปรเจค `happympm-public` (หน้าบ้าน):

1. ไปที่ https://vercel.com/sukits-projects-68402536
2. คลิกที่โปรเจค `happympm-public` (หรือ `happympm-web-main`)
3. ไปที่ **Settings** → **General** → **Build & Development Settings**
4. ตั้งค่า:
   - **Framework Preset:** `Create React App`
   - **Root Directory:** `.` (root)
   - **Build Command:** `REACT_APP_MODE=public npm run build`
   - **Output Directory:** `build`
   - **Install Command:** `npm install`

5. ไปที่ **Settings** → **Environment Variables**
   - คลิก **Add New**
   - **Key:** `REACT_APP_MODE`
   - **Value:** `public`
   - เลือก **Production, Preview, Development** ทั้งหมด
   - คลิก **Save**

#### สำหรับโปรเจค `happympm-admin` (หลังบ้าน):

1. คลิกที่โปรเจค `happympm-admin`
2. ตั้งค่าเหมือนกัน แต่:
   - **Build Command:** `REACT_APP_MODE=admin npm run build`
   - **Environment Variable:** `REACT_APP_MODE` = `admin`

### ขั้นตอนที่ 2: Deploy ผ่าน CLI

หลังจากตั้งค่าใน Dashboard แล้ว:

```bash
# หน้าบ้าน
cd happympm-web-main
Remove-Item vercel.json -ErrorAction SilentlyContinue
Copy-Item vercel-public.json vercel.json
vercel --prod --yes

# หลังบ้าน
Remove-Item vercel.json -ErrorAction SilentlyContinue
Copy-Item vercel-admin.json vercel.json
vercel --prod --yes
```

**หมายเหตุ:** เมื่อตั้งค่า Build Command ใน Dashboard แล้ว Vercel จะ build บน server ของตัวเอง ไม่ต้อง upload node_modules

---

## 🔄 หรือใช้วิธี: Deploy ผ่าน Dashboard

1. ไปที่โปรเจคใน Vercel Dashboard
2. คลิก **Deployments** tab
3. คลิก **Redeploy** ที่ deployment ล่าสุด
4. หรือคลิก **Create Deployment** → เลือก branch/commit

---

## ⚠️ ข้อควรระวัง

- **อย่าใช้ `vercel deploy build`** เพราะจะ deploy แค่ build folder
- **ใช้ `vercel --prod`** เพื่อให้ Vercel build บน server
- **ต้องตั้งค่า Build Command ใน Dashboard ก่อน** เพื่อให้ Vercel รู้ว่าต้อง build อย่างไร

