# 📅 Calendar Events API Server

API Server สำหรับให้บริการข้อมูลตารางกิจกรรม (Calendar Events) ไปยังเว็บไซต์หรือแอปพลิเคชันภายนอก

## 🚀 Quick Start

### 1. ติดตั้ง Dependencies

```bash
cd api
npm install
```

### 2. ตั้งค่า Environment Variables

คัดลอกไฟล์ `.env.example` เป็น `.env` และแก้ไขค่าให้ถูกต้อง:

```bash
cp .env.example .env
```

แก้ไขไฟล์ `.env`:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key_here
API_PORT=3002
```

### 3. รัน Server

**Development Mode:**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

Server จะรันที่ `http://localhost:3002`

---

## 📚 API Endpoints

### Health Check
```http
GET /health
```

### ดึง Events ทั้งหมด
```http
GET /api/calendar/events
```

**Query Parameters:**
- `category` - Filter by category
- `start_date` - Start date (YYYY-MM-DD)
- `end_date` - End date (YYYY-MM-DD)
- `active_only` - true/false (default: true)
- `limit` - Limit results (default: 100)
- `offset` - Pagination offset (default: 0)

**Example:**
```bash
curl http://localhost:3002/api/calendar/events?category=MEET CEO&limit=10
```

### ดึง Event เดี่ยวตาม ID
```http
GET /api/calendar/events/:id
```

**Example:**
```bash
curl http://localhost:3002/api/calendar/events/1
```

### ดึง Events ของวันเฉพาะ
```http
GET /api/calendar/events/date/:date
```

**Example:**
```bash
curl http://localhost:3002/api/calendar/events/date/2025-12-15
```

### ดึง Events ของเดือน
```http
GET /api/calendar/events/month/:year/:month
```

**Example:**
```bash
curl http://localhost:3002/api/calendar/events/month/2025/12
```

### ดึง Events ที่กำลังจะมาถึง
```http
GET /api/calendar/events/upcoming
```

**Query Parameters:**
- `limit` - Number of events (default: 10)

**Example:**
```bash
curl http://localhost:3002/api/calendar/events/upcoming?limit=5
```

### ดึง Categories
```http
GET /api/calendar/categories
```

### ดึงสถิติ
```http
GET /api/calendar/stats
```

---

## 🔒 Security

### API Key Authentication (Optional)

หากต้องการใช้ API Key:

1. แก้ไขไฟล์ `.env`:
```env
API_KEYS=your_secret_key_1,your_secret_key_2
```

2. ส่ง API Key ใน request:
```bash
# วิธีที่ 1: Header
curl -H "X-API-Key: your_secret_key_1" http://localhost:3002/api/calendar/events

# วิธีที่ 2: Query Parameter
curl http://localhost:3002/api/calendar/events?api_key=your_secret_key_1
```

---

## 📦 Response Format

### Success Response
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 100,
    "limit": 10,
    "offset": 0,
    "has_more": true
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message"
}
```

---

## 🌐 CORS Configuration

แก้ไข `ALLOWED_ORIGINS` ในไฟล์ `.env` เพื่อกำหนด domains ที่อนุญาตให้เข้าถึง API:

```env
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com,https://anotherdomain.com
```

---

## 🚢 Deployment

### Deploy บน Vercel

1. สร้างไฟล์ `vercel.json`:
```json
{
  "version": 2,
  "builds": [
    {
      "src": "api/server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "api/server.js"
    }
  ]
}
```

2. Deploy:
```bash
vercel
```

### Deploy บน Railway/Render/Heroku

1. ตั้งค่า Environment Variables บน platform
2. Deploy โดยใช้ `npm start`

---

## 📝 License

MIT

