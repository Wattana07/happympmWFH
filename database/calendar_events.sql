-- =====================================================
-- Calendar Events Table for Happy MPM
-- รันคำสั่งนี้ใน Supabase SQL Editor
-- =====================================================

-- สร้างตาราง calendar_events
CREATE TABLE IF NOT EXISTS calendar_events (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL DEFAULT 'MEET CEO',
  date DATE NOT NULL,
  time TIME DEFAULT '13:00',
  lecturer VARCHAR(255),
  location VARCHAR(255),
  event_name VARCHAR(255),
  details TEXT,
  image_url TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- สร้าง index สำหรับการ query
CREATE INDEX IF NOT EXISTS idx_calendar_events_date ON calendar_events(date);
CREATE INDEX IF NOT EXISTS idx_calendar_events_category ON calendar_events(category);
CREATE INDEX IF NOT EXISTS idx_calendar_events_is_active ON calendar_events(is_active);

-- สร้าง function สำหรับ update timestamp อัตโนมัติ
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- สร้าง trigger สำหรับ update timestamp
DROP TRIGGER IF EXISTS update_calendar_events_updated_at ON calendar_events;
CREATE TRIGGER update_calendar_events_updated_at
  BEFORE UPDATE ON calendar_events
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- เปิด RLS (Row Level Security)
ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;

-- ลบ policies เก่า (ถ้ามี)
DROP POLICY IF EXISTS "Public can read active calendar events" ON calendar_events;
DROP POLICY IF EXISTS "Authenticated users can read all calendar events" ON calendar_events;
DROP POLICY IF EXISTS "Authenticated users can insert calendar events" ON calendar_events;
DROP POLICY IF EXISTS "Authenticated users can update calendar events" ON calendar_events;
DROP POLICY IF EXISTS "Authenticated users can delete calendar events" ON calendar_events;
DROP POLICY IF EXISTS "Anyone can read calendar events" ON calendar_events;

-- Policy: ทุกคนอ่านได้ (ไม่ต้อง login)
CREATE POLICY "Anyone can read calendar events" 
  ON calendar_events 
  FOR SELECT 
  USING (true);

-- Policy: Authenticated users can insert
CREATE POLICY "Authenticated users can insert calendar events" 
  ON calendar_events 
  FOR INSERT 
  TO authenticated 
  WITH CHECK (true);

-- Policy: Authenticated users can update
CREATE POLICY "Authenticated users can update calendar events" 
  ON calendar_events 
  FOR UPDATE 
  TO authenticated 
  USING (true)
  WITH CHECK (true);

-- Policy: Authenticated users can delete
CREATE POLICY "Authenticated users can delete calendar events" 
  ON calendar_events 
  FOR DELETE 
  TO authenticated 
  USING (true);

-- =====================================================
-- Insert Sample Data (ตัวอย่างข้อมูล)
-- เดือน ธันวาคม 2025 และ มกราคม 2026
-- =====================================================

INSERT INTO calendar_events (title, category, date, time, lecturer, location, event_name, details, is_active) VALUES
-- ธันวาคม 2025
('Better Business', 'MEET CEO', '2025-12-15', '13:00', 'Mr. Mick Napawat', 'Hat Yai Branch', 'Better Business', 'MLM entrepreneurship ideas in the AI era', true),
('HappyCoffee Bootcamp', 'HQ Phaya Thai, Samut Sakhon, Phitsanulok', '2025-12-16', '09:00', 'Mr. Max Naphawit', 'Head office', 'HappyCoffee Bootcamp', 'Tips for making money from Happy coffee', true),
('B-Vision', 'MEET CEO', '2025-12-18', '13:00', 'Mr. Mick Napawat', 'Trang Province', 'B-Vision', 'Build business trust', true),
('Year End Party', 'MEET CEO', '2025-12-20', '18:00', 'Mr. Mick Napawat, Mr. Max Naphawit', 'Head office', 'Year End Party 2025', 'Annual party and awards ceremony', true),
('Regional Training', 'Chiang Rai, Chiang Mai and Southern Region', '2025-12-22', '10:00', 'Regional Team', 'Chiang Mai Center', 'Regional Training', 'Monthly regional training', true),
('Christmas Special', 'MEET CEO', '2025-12-25', '10:00', 'Executive Team', 'All Branches', 'Christmas Special Event', 'Special holiday promotion event', true),
('Northeastern Meeting', 'Northeastern', '2025-12-28', '14:00', 'Northeastern Team', 'Khon Kaen Branch', 'Northeastern Meeting', 'Year-end meeting', true),

-- มกราคม 2026
('New Year Kickoff', 'MEET CEO', '2026-01-05', '09:00', 'Mr. Mick Napawat, Mr. Max Naphawit', 'Head office', 'New Year Kickoff 2026', 'Annual kickoff meeting', true),
('Product Training', 'HQ Phaya Thai, Samut Sakhon, Phitsanulok', '2026-01-08', '10:00', 'Product Team', 'Samut Sakhon Branch', 'Product Training', 'Deep dive into new products', true),
('Better Business', 'MEET CEO', '2026-01-12', '13:00', 'Mr. Mick Napawat', 'Phuket Branch', 'Better Business', 'Business opportunity seminar', true),
('Happy Academy Class 32', 'MEET CEO', '2026-01-15', '10:00', 'Mr. Max Naphawit', 'Head office', 'Happy Academy', 'Training session for new partners', true),
('Regional Summit', 'Phra Nakhon Si Ayutthaya, Sriracha, Aranyaprathet, Chanthaburi', '2026-01-18', '09:00', 'Regional Directors', 'Ayutthaya Branch', 'Regional Summit', 'Quarterly summit meeting', true),
('B-Vision Mobile', 'MEET CEO', '2026-01-22', '13:00', 'Mr. Mick Napawat', 'Udon Thani Province', 'B-Vision Mobile', 'Mobile roadshow event', true),
('Coffee Tasting Event', 'HQ Phaya Thai, Samut Sakhon, Phitsanulok', '2026-01-25', '14:00', 'Coffee Expert Team', 'Head office', 'Coffee Tasting', 'New product tasting event', true);

-- =====================================================
-- Verify: ตรวจสอบข้อมูล
-- =====================================================
-- SELECT * FROM calendar_events ORDER BY date;
