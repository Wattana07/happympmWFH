-- เพิ่มคอลัมน์ google_map_url ใน branches สำหรับลิงก์ไป Google Maps
ALTER TABLE branches ADD COLUMN IF NOT EXISTS google_map_url TEXT;
