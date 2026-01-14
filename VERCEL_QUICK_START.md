# ⚡ Quick Start: Deploy Vercel (แยก Frontend/Backend)

## 📋 Project IDs

- **หน้าบ้าน:** `prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7`
- **หลังบ้าน:** `prj_Fyf2krDGJixz32zLnTrnV9VRGKvv`

## 🚀 Deploy แบบเร็ว (3 ขั้นตอน)

### 1️⃣ Deploy หน้าบ้าน (Public)

```bash
# วิธีที่ 1: ใช้ Dashboard (แนะนำ)
# ไปที่ https://vercel.com/new
# - Project Name: happympm-public
# - Build Command: npm run vercel-build
# - Output Directory: build
# - Environment Variables:
#   * REACT_APP_MODE = public
#   * REACT_APP_SUPABASE_URL = (URL ของคุณ)
#   * REACT_APP_SUPABASE_ANON_KEY = (Key ของคุณ)

# วิธีที่ 2: ใช้ CLI
vercel link --project prj_If2mlu1sSWXdfLvy9fIxt6W43Sa7 --yes
vercel --prod --local-config vercel-public.json

# หรือใช้ Script (Windows)
deploy-vercel-public.bat
```

### 2️⃣ Deploy หลังบ้าน (Admin)

```bash
# วิธีที่ 1: ใช้ Dashboard (แนะนำ)
# ไปที่ https://vercel.com/new (สร้างโปรเจคใหม่)
# - Project Name: happympm-admin
# - Build Command: npm run vercel-build
# - Output Directory: build
# - Environment Variables:
#   * REACT_APP_MODE = admin
#   * REACT_APP_SUPABASE_URL = (URL ของคุณ)
#   * REACT_APP_SUPABASE_ANON_KEY = (Key ของคุณ)

# วิธีที่ 2: ใช้ CLI
vercel link --project prj_Fyf2krDGJixz32zLnTrnV9VRGKvv --yes
vercel --prod --local-config vercel-admin.json

# หรือใช้ Script (Windows)
deploy-vercel-admin.bat
```

### 3️⃣ ตรวจสอบ

- หน้าบ้าน: `https://happympm-public.vercel.app`
- หลังบ้าน: `https://happympm-admin.vercel.app`

---

## 📋 Environment Variables ที่ต้องตั้งค่า

| Variable | หน้าบ้าน | หลังบ้าน |
|----------|---------|---------|
| `REACT_APP_MODE` | `public` | `admin` |
| `REACT_APP_SUPABASE_URL` | ✅ | ✅ |
| `REACT_APP_SUPABASE_ANON_KEY` | ✅ | ✅ |

---

## 📖 ดูคู่มือแบบละเอียด

- [VERCEL_DEPLOY_GUIDE.md](./VERCEL_DEPLOY_GUIDE.md) - คู่มือแบบละเอียด
- [VERCEL_PROJECT_IDS.md](./VERCEL_PROJECT_IDS.md) - ข้อมูล Project IDs

