-- =====================================================
-- เพิ่ม column edit_mode_enabled ใน branch_map_positions
-- สำหรับเก็บค่าโหมดแก้ไขแผนที่สาขา (แทน localStorage)
-- =====================================================

-- เพิ่ม column
ALTER TABLE branch_map_positions 
ADD COLUMN IF NOT EXISTS edit_mode_enabled BOOLEAN DEFAULT false;

-- Update existing row
UPDATE branch_map_positions 
SET edit_mode_enabled = false 
WHERE id = '00000000-0000-0000-0000-000000000000';

-- Comment
COMMENT ON COLUMN branch_map_positions.edit_mode_enabled IS 'เปิด/ปิดโหมดแก้ไขแผนที่สาขา (true = เปิด, false = ปิด)';

-- =====================================================
-- ทดสอบ
-- =====================================================
-- SELECT edit_mode_enabled FROM branch_map_positions WHERE id = '00000000-0000-0000-0000-000000000000';

