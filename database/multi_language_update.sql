-- ============================================
-- Multi-Language Support Update
-- เพิ่มรองรับ 5 ภาษา: TH, EN, ID, MS, AR
-- ============================================

-- 1. Add new language columns to site_content table
ALTER TABLE site_content 
ADD COLUMN IF NOT EXISTS content_value_id TEXT,
ADD COLUMN IF NOT EXISTS content_value_ms TEXT,
ADD COLUMN IF NOT EXISTS content_value_ar TEXT;

-- 2. Add comments for clarity
COMMENT ON COLUMN site_content.content_value_th IS 'Thai (ภาษาไทย)';
COMMENT ON COLUMN site_content.content_value_en IS 'English';
COMMENT ON COLUMN site_content.content_value_id IS 'Indonesian (Bahasa Indonesia)';
COMMENT ON COLUMN site_content.content_value_ms IS 'Malay (Bahasa Melayu)';
COMMENT ON COLUMN site_content.content_value_ar IS 'Arabic (العربية)';

-- 3. Copy existing TH content to new columns as fallback (optional)
-- UPDATE site_content SET 
--   content_value_id = content_value_th,
--   content_value_ms = content_value_th,
--   content_value_ar = content_value_th
-- WHERE content_value_id IS NULL;

-- 4. Verify columns were added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'site_content' 
AND column_name LIKE 'content_value_%';

