-- =====================================================
-- Branch Map Positions Table
-- เก็บข้อมูลตำแหน่งเส้นและหมุดบนแผนที่สาขา
-- =====================================================

-- Drop table if exists (for re-running)
DROP TABLE IF EXISTS branch_map_positions CASCADE;

-- Create table
CREATE TABLE branch_map_positions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- ข้อมูลตำแหน่งเส้น (JSON)
  -- ตัวอย่าง: {"line-id-1": {x: 50, y: 30, offset: 10}, "line-id-2": {...}}
  line_positions JSONB DEFAULT '{}'::jsonb,
  
  -- ข้อมูลสีจังหวัดที่เลือกเอง (JSON)
  -- ตัวอย่าง: {"TH-50": {fill: "#1d4ed8", stroke: "#ffffff", strokeWidth: "2px"}, ...}
  province_colors JSONB DEFAULT '{}'::jsonb,
  
  -- ข้อมูลตำแหน่งหมุด (JSON) - สำหรับเก็บตำแหน่งที่แก้ไขแล้ว
  -- ตัวอย่าง: {"TH-50": {x: 28, y: 12}, "TH-57": {x: 32, y: 5}, ...}
  pin_positions JSONB DEFAULT '{}'::jsonb,
  
  -- ข้อมูลตำแหน่ง label (ชื่อสาขา) บนเส้น (JSON)
  -- ตัวอย่าง: {"line-id-label": {offset: 50, dy: -6}, "line-id-2-label": {offset: 30, dy: 10}, ...}
  label_positions JSONB DEFAULT '{}'::jsonb,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- ใช้ single row pattern (id = 'main')
  CONSTRAINT single_row CHECK (id = '00000000-0000-0000-0000-000000000000'::uuid)
);

-- Insert default row
INSERT INTO branch_map_positions (id, line_positions, province_colors, pin_positions, label_positions)
VALUES ('00000000-0000-0000-0000-000000000000'::uuid, '{}'::jsonb, '{}'::jsonb, '{}'::jsonb, '{}'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_branch_map_positions_id ON branch_map_positions(id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_branch_map_positions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS trigger_update_branch_map_positions_updated_at ON branch_map_positions;
CREATE TRIGGER trigger_update_branch_map_positions_updated_at
  BEFORE UPDATE ON branch_map_positions
  FOR EACH ROW
  EXECUTE FUNCTION update_branch_map_positions_updated_at();

-- Enable Row Level Security
ALTER TABLE branch_map_positions ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Anyone can view branch map positions" ON branch_map_positions;
DROP POLICY IF EXISTS "Authenticated users can view branch map positions" ON branch_map_positions;
DROP POLICY IF EXISTS "Admin/Editor can update branch map positions" ON branch_map_positions;

-- RLS Policies
-- 1. ใครก็ได้สามารถดูข้อมูลได้ (public read)
CREATE POLICY "Anyone can view branch map positions"
  ON branch_map_positions
  FOR SELECT
  USING (true);

-- 2. Admin/Editor สามารถแก้ไขได้
CREATE POLICY "Admin/Editor can update branch map positions"
  ON branch_map_positions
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

-- 3. Admin/Editor สามารถ insert ได้ (ถ้ายังไม่มี row)
CREATE POLICY "Admin/Editor can insert branch map positions"
  ON branch_map_positions
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL 
    AND EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role IN ('admin', 'editor')
    )
  );

-- Grant permissions
GRANT SELECT ON branch_map_positions TO anon, authenticated;
GRANT UPDATE ON branch_map_positions TO authenticated;
GRANT INSERT ON branch_map_positions TO authenticated;

-- =====================================================
-- Comments
-- =====================================================
COMMENT ON TABLE branch_map_positions IS 'เก็บข้อมูลตำแหน่งเส้น หมุด และ label (ชื่อสาขา) บนแผนที่สาขา';
COMMENT ON COLUMN branch_map_positions.line_positions IS 'JSON เก็บตำแหน่งเส้นที่ลากปรับได้';
COMMENT ON COLUMN branch_map_positions.province_colors IS 'JSON เก็บสีจังหวัดที่เลือกเอง';
COMMENT ON COLUMN branch_map_positions.pin_positions IS 'JSON เก็บตำแหน่งหมุดที่แก้ไขแล้ว';
COMMENT ON COLUMN branch_map_positions.label_positions IS 'JSON เก็บตำแหน่ง label (ชื่อสาขา) บนเส้น {line-id-label: {offset: 50, dy: -6}}';

