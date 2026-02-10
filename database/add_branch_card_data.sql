-- =====================================================
-- เพิ่ม columns สำหรับเก็บข้อมูล Layout การ์ดสาขา
-- =====================================================

ALTER TABLE branch_map_positions
ADD COLUMN IF NOT EXISTS card_layout JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS card_size JSONB DEFAULT NULL,
ADD COLUMN IF NOT EXISTS text_scale NUMERIC DEFAULT 1.0,
ADD COLUMN IF NOT EXISTS anchor_pos JSONB DEFAULT '{"x": 20, "y": 140}'::jsonb,
ADD COLUMN IF NOT EXISTS card_links JSONB DEFAULT '{}'::jsonb;

-- Comment columns
COMMENT ON COLUMN branch_map_positions.card_layout IS 'ตำแหน่งการ์ดจังหวัด {provinceId: {x, y}}';
COMMENT ON COLUMN branch_map_positions.card_size IS 'ขนาดการ์ด {width, height}';
COMMENT ON COLUMN branch_map_positions.text_scale IS 'ขนาดตัวอักษรบนการ์ด (0.6 - 1.6)';
COMMENT ON COLUMN branch_map_positions.anchor_pos IS 'ตำแหน่งจุดเริ่มการ์ด (Anchor) {x, y}';
COMMENT ON COLUMN branch_map_positions.card_links IS 'ข้อมูลเส้นเชื่อมโยง {provinceId: {end: {x, y}, control: {x, y}}}';
