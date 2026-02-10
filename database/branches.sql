-- =====================================================
-- Branches Table
-- เก็บข้อมูลสาขาทั้งหมดของ Happy MPM
-- =====================================================

-- Drop table if exists (for re-running)
DROP TABLE IF EXISTS branches CASCADE;

-- Create table
CREATE TABLE branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- ข้อมูลพื้นฐาน
  name TEXT NOT NULL, -- ชื่อสาขา เช่น "สาขาเชียงใหม่"
  city TEXT NOT NULL, -- ชื่อเมือง เช่น "เชียงใหม่"
  province_id TEXT NOT NULL, -- รหัสจังหวัด เช่น "TH-50"
  region_id TEXT NOT NULL, -- รหัสภูมิภาค เช่น "north", "northeast", "central", "south"
  
  -- ข้อมูลติดต่อ
  phone TEXT,
  email TEXT,
  line TEXT,
  address TEXT,
  
  -- เวลาทำการ
  hours TEXT, -- เช่น "09:00 - 18:00 น."
  closed TEXT, -- เช่น "ปิดทุกวันพฤหัสบดี"
  
  -- QR Code
  qr_code_url TEXT, -- URL ของ QR Code image
  
  -- สถานะ
  is_open BOOLEAN DEFAULT true, -- สาขาเปิดหรือปิด
  is_active BOOLEAN DEFAULT true, -- แสดงผลหรือไม่
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES profiles(id),
  updated_by UUID REFERENCES profiles(id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_branches_province_id ON branches(province_id);
CREATE INDEX IF NOT EXISTS idx_branches_region_id ON branches(region_id);
CREATE INDEX IF NOT EXISTS idx_branches_is_open ON branches(is_open);
CREATE INDEX IF NOT EXISTS idx_branches_is_active ON branches(is_active);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_branches_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS trigger_update_branches_updated_at ON branches;
CREATE TRIGGER trigger_update_branches_updated_at
  BEFORE UPDATE ON branches
  FOR EACH ROW
  EXECUTE FUNCTION update_branches_updated_at();

-- Enable Row Level Security
ALTER TABLE branches ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Anyone can view active branches" ON branches;
DROP POLICY IF EXISTS "Authenticated users can view all branches" ON branches;
DROP POLICY IF EXISTS "Admin/Editor can insert branches" ON branches;
DROP POLICY IF EXISTS "Admin/Editor can update branches" ON branches;
DROP POLICY IF EXISTS "Admin can delete branches" ON branches;

-- RLS Policies
-- 1. ใครก็ได้สามารถดูสาขาที่เปิดและ active ได้
CREATE POLICY "Anyone can view active branches"
  ON branches
  FOR SELECT
  USING (is_active = true AND is_open = true);

-- 2. Admin/Editor สามารถดูสาขาทั้งหมดได้
CREATE POLICY "Authenticated users can view all branches"
  ON branches
  FOR SELECT
  USING (
    auth.uid() IS NOT NULL 
    AND EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'editor')
    )
  );

-- 3. Admin/Editor สามารถเพิ่มสาขาได้
CREATE POLICY "Admin/Editor can insert branches"
  ON branches
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL 
    AND EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'editor')
    )
  );

-- 4. Admin/Editor สามารถแก้ไขสาขาได้
CREATE POLICY "Admin/Editor can update branches"
  ON branches
  FOR UPDATE
  USING (
    auth.uid() IS NOT NULL 
    AND EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'editor')
    )
  )
  WITH CHECK (
    auth.uid() IS NOT NULL 
    AND EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'editor')
    )
  );

-- 5. Admin เท่านั้นที่สามารถลบสาขาได้
CREATE POLICY "Admin can delete branches"
  ON branches
  FOR DELETE
  USING (
    auth.uid() IS NOT NULL 
    AND EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Grant permissions
GRANT SELECT ON branches TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON branches TO authenticated;

-- =====================================================
-- Comments
-- =====================================================
COMMENT ON TABLE branches IS 'เก็บข้อมูลสาขาทั้งหมดของ Happy MPM';
COMMENT ON COLUMN branches.is_open IS 'สถานะเปิด/ปิดสาขา (true = เปิด, false = ปิด)';
COMMENT ON COLUMN branches.is_active IS 'แสดงผลหรือไม่ (true = แสดง, false = ซ่อน)';

