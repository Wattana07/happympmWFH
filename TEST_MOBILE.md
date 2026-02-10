# วิธีทดสอบบน Mobile

## วิธีที่ 1: ใช้ DevTools (ง่ายที่สุด - ไม่ต้องใช้ mobile จริง)

### Chrome/Edge:
1. เปิด browser และกด **F12** (หรือคลิกขวา → Inspect)
2. กด **Ctrl+Shift+M** (หรือคลิกไอคอน 📱 Toggle device toolbar)
3. เลือก device:
   - iPhone 12/13/14 Pro
   - Samsung Galaxy S20/S21
   - หรือ Custom size: **375x667** (iPhone SE) หรือ **390x844** (iPhone 12/13)
4. Refresh หน้าเว็บ (F5)
5. ไปที่หน้า Branches เพื่อทดสอบ

### Firefox:
1. กด **F12** → คลิกไอคอน Responsive Design Mode
2. เลือก device หรือตั้ง custom size

---

## วิธีที่ 2: ทดสอบบน Mobile จริง (ผ่าน Local Network)

### ขั้นตอน:

1. **เริ่ม Development Server:**
   ```bash
   npm run start:public
   ```
   หรือถ้าต้องการให้รับ connection จาก network:
   ```bash
   set HOST=0.0.0.0 && npm run start:public
   ```

2. **หา IP Address ของคอมพิวเตอร์:**
   - Windows: เปิด Command Prompt → พิมพ์ `ipconfig`
   - หา **IPv4 Address** (เช่น `192.168.1.15`)

3. **เชื่อมต่อ Mobile กับ WiFi เดียวกัน:**
   - ตรวจสอบว่า mobile ใช้ WiFi เดียวกับคอมพิวเตอร์

4. **เปิด Browser บน Mobile:**
   - ไปที่: `http://192.168.1.15:3000/branches`
   - แทนที่ `192.168.1.15` ด้วย IP ของคุณ

### หมายเหตุ:
- ถ้า Firewall บล็อก ให้อนุญาต port 3000
- ถ้าเข้าไม่ได้ ลองใช้ `http://localhost:3000` จาก mobile (บางครั้งใช้ได้)

---

## วิธีที่ 3: Deploy ขึ้น Vercel (ทดสอบบน Production)

### ขั้นตอน:

1. **Deploy Frontend:**
   ```bash
   .\deploy-vercel-public.ps1
   ```

2. **เปิด URL ที่ได้จาก Vercel:**
   - ตัวอย่าง: `https://your-project.vercel.app/branches`
   - เปิดจาก mobile browser

---

## วิธีที่ 4: ใช้ ngrok (Tunnel Local Server)

### ขั้นตอน:

1. **ติดตั้ง ngrok:**
   - ดาวน์โหลดจาก: https://ngrok.com/
   - หรือใช้: `npm install -g ngrok`

2. **เริ่ม Dev Server:**
   ```bash
   npm run start:public
   ```

3. **เปิด Terminal ใหม่ และรัน ngrok:**
   ```bash
   ngrok http 3000
   ```

4. **ใช้ URL ที่ได้จาก ngrok:**
   - ตัวอย่าง: `https://abc123.ngrok.io/branches`
   - เปิดจาก mobile browser (ไม่ต้องใช้ WiFi เดียวกัน)

---

## Tips:

- **ทดสอบหลายขนาดหน้าจอ:** iPhone SE (375px), iPhone 12/13 (390px), Samsung (360px)
- **ทดสอบทั้ง Portrait และ Landscape:** หมุนหน้าจอ
- **ทดสอบ Touch Events:** กดที่จังหวัดเพื่อดู modal
- **ทดสอบ Performance:** ดูว่า smooth หรือไม่

---

## ปัญหาที่พบบ่อย:

### ❌ Mobile เข้าไม่ได้:
- ตรวจสอบว่า mobile ใช้ WiFi เดียวกับคอมพิวเตอร์
- ตรวจสอบ Firewall อนุญาต port 3000
- ลองใช้ IP address อื่น (บางครั้งมีหลาย IP)

### ❌ DevTools ไม่แสดง mobile view:
- กด Ctrl+Shift+M อีกครั้ง
- Refresh หน้าเว็บ
- ลองใช้ browser อื่น (Chrome, Edge, Firefox)

### ❌ ตำแหน่งชื่อจังหวัดไม่ตรง:
- ตรวจสอบว่า resize event listener ทำงาน
- ลอง refresh หน้าเว็บ
- ตรวจสอบ console สำหรับ errors

