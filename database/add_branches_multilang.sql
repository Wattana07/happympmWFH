-- เพิ่มคอลัมน์หลายภาษาใน branches (รองรับ th, en, id, ms, ar)
-- ใช้ name, city, address, hours, closed เป็นภาษาไทย (fallback)
-- เพิ่ม _en, _id, _ms, _ar สำหรับภาษาอื่น

ALTER TABLE branches ADD COLUMN IF NOT EXISTS name_en TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS name_id TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS name_ms TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS name_ar TEXT;

ALTER TABLE branches ADD COLUMN IF NOT EXISTS city_en TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS city_id TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS city_ms TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS city_ar TEXT;

ALTER TABLE branches ADD COLUMN IF NOT EXISTS address_en TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS address_id TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS address_ms TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS address_ar TEXT;

ALTER TABLE branches ADD COLUMN IF NOT EXISTS hours_en TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS hours_id TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS hours_ms TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS hours_ar TEXT;

ALTER TABLE branches ADD COLUMN IF NOT EXISTS closed_en TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS closed_id TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS closed_ms TEXT;
ALTER TABLE branches ADD COLUMN IF NOT EXISTS closed_ar TEXT;
