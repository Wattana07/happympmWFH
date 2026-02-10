-- =====================================================
-- PAGE VIEWS / ANALYTICS TABLE
-- ระบบติดตามสถิติการเข้าชมเว็บไซต์
-- =====================================================

CREATE TABLE IF NOT EXISTS page_views (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_path TEXT NOT NULL,                    -- หน้าเว็บที่เข้าชม (เช่น '/', '/history')
  user_type TEXT NOT NULL DEFAULT 'public',   -- 'public' (หน้าบ้าน) หรือ 'admin' (หลังบ้าน)
  ip_address TEXT,                            -- IP Address
  user_agent TEXT,                            -- User Agent (Browser)
  province TEXT,                              -- จังหวัด (จาก IP geolocation)
  country TEXT,                               -- ประเทศ
  gender TEXT,                                -- เพศ (ถ้ามีข้อมูล)
  referrer TEXT,                              -- มาจากไหน
  session_id TEXT,                            -- Session ID
  user_id UUID REFERENCES profiles(id),       -- ผู้ใช้ (ถ้า login)
  created_at TIMESTAMPTZ DEFAULT NOW()        -- เวลาที่เข้าชม
);

-- Enable RLS
ALTER TABLE page_views ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (for re-running)
DROP POLICY IF EXISTS "Anyone can insert page views" ON page_views;
DROP POLICY IF EXISTS "Admins can view all page views" ON page_views;
DROP POLICY IF EXISTS "Editors can view page views" ON page_views;
DROP POLICY IF EXISTS "Admins and editors can view page views" ON page_views;

-- Policies for page_views

-- 1. INSERT: Allow anyone (anon + authenticated) to track views
CREATE POLICY "Anyone can insert page views"
  ON page_views FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- 2. SELECT: Allow only Admins and Editors to view data
CREATE POLICY "Admins and editors can view page views"
  ON page_views FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'editor', 'marketing', 'branch_manager')
    )
  );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_page_views_created_at ON page_views(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_page_views_page_path ON page_views(page_path);
CREATE INDEX IF NOT EXISTS idx_page_views_user_type ON page_views(user_type);
CREATE INDEX IF NOT EXISTS idx_page_views_province ON page_views(province);
CREATE INDEX IF NOT EXISTS idx_page_views_user_id ON page_views(user_id);
CREATE INDEX IF NOT EXISTS idx_page_views_session_id ON page_views(session_id);

-- =====================================================
-- CRITICAL: GRANT PERMISSIONS
-- ต้องให้สิทธิ์ Table แก่ Role ต่างๆ เพื่อแก้ Error 42501
-- =====================================================

-- 1. ให้ authenticated (User ที่ Login) ทำได้ทุกอย่าง (ตาม RLS)
GRANT ALL ON page_views TO authenticated;

-- 2. ให้ anon (User ทั่วไป) สามารถ INSERT (Track views) ได้เท่านั้น
GRANT INSERT ON page_views TO anon;

-- 3. ให้ service_role ทำได้ทุกอย่าง (Bypass RLS)
GRANT ALL ON page_views TO service_role;

-- 4. ตรวจสอบ Sequence (ถ้ามี)
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;
