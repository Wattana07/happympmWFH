-- =====================================================
-- แก้ไข RLS Policy สำหรับ branch_map_positions table
-- ให้ public user (anon) และ authenticated user สามารถ update/insert ได้
-- =====================================================

-- ลบ policy เก่าทั้งหมด
DROP POLICY IF EXISTS "Admin/Editor can update branch map positions" ON branch_map_positions;
DROP POLICY IF EXISTS "Admin/Editor can insert branch map positions" ON branch_map_positions;
DROP POLICY IF EXISTS "Authenticated users can update branch map positions" ON branch_map_positions;
DROP POLICY IF EXISTS "Authenticated users can insert branch map positions" ON branch_map_positions;

-- Grant UPDATE และ INSERT ให้ anon (public user)
GRANT UPDATE ON branch_map_positions TO anon;
GRANT INSERT ON branch_map_positions TO anon;

-- สร้าง policy ใหม่ที่ใครก็ได้สามารถ update/insert ได้ (public-facing feature)
-- 1. ใครก็ได้สามารถ update ได้
CREATE POLICY "Anyone can update branch map positions"
  ON branch_map_positions
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- 2. ใครก็ได้สามารถ insert ได้
CREATE POLICY "Anyone can insert branch map positions"
  ON branch_map_positions
  FOR INSERT
  WITH CHECK (true);

-- =====================================================
-- ทดสอบ
-- =====================================================
-- UPDATE branch_map_positions SET line_positions = '{}' WHERE id = '00000000-0000-0000-0000-000000000000';

