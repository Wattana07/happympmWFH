-- =====================================================
-- เพิ่ม column branch_sort_order ใน branch_map_positions
-- สำหรับเก็บลำดับการแสดงสาขาที่กำหนดเอง
-- =====================================================

-- เพิ่ม column
ALTER TABLE branch_map_positions 
ADD COLUMN IF NOT EXISTS branch_sort_order JSONB DEFAULT '{}'::jsonb;

-- Update existing row with default order
UPDATE branch_map_positions 
SET branch_sort_order = '{
  "north": ["TH-57", "TH-50", "TH-65"],
  "northeast": ["TH-47", "TH-40", "TH-45", "TH-34", "TH-30"],
  "central": ["TH-10", "TH-74", "TH-14", "TH-20", "TH-27", "TH-22"],
  "south": ["TH-86", "TH-84", "TH-80", "TH-92", "TH-90"]
}'::jsonb
WHERE id = '00000000-0000-0000-0000-000000000000';

-- Comment
COMMENT ON COLUMN branch_map_positions.branch_sort_order IS 'JSON เก็บลำดับการแสดงสาขาแต่ละภาค {"north": ["TH-57", "TH-50"], "south": [...]}';

