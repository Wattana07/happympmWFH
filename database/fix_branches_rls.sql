-- =====================================================
-- แก้ไข RLS Policy สำหรับ branches table
-- ให้ public user สามารถดู branches ได้โดยไม่ต้อง check profiles
-- =====================================================

-- ลบ policy เก่าที่ check profiles
DROP POLICY IF EXISTS "Anyone can view active branches" ON branches;
DROP POLICY IF EXISTS "Authenticated users can view all branches" ON branches;

-- สร้าง policy ใหม่ที่ public user สามารถดูได้
-- 1. ใครก็ได้สามารถดูสาขาที่ active ได้ (ไม่ต้อง check profiles)
CREATE POLICY "Anyone can view active branches"
  ON branches
  FOR SELECT
  USING (is_active = true);

-- 2. Authenticated users (ที่ login แล้ว) สามารถดูสาขาทั้งหมดได้
-- ไม่ check profiles เพื่อหลีกเลี่ยง permission error
CREATE POLICY "Authenticated users can view all branches"
  ON branches
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

-- =====================================================
-- ทดสอบ
-- =====================================================
-- SELECT * FROM branches WHERE is_active = true;

