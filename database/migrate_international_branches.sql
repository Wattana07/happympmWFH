-- =====================================================
-- Migration Script: Insert International Branches
-- สาขาต่างประเทศ: ลาว, กัมพูชา, ออสเตรเลีย
-- =====================================================

-- เพิ่มข้อมูลสาขาต่างประเทศ
INSERT INTO branches (name, city, province_id, region_id, phone, email, line, address, hours, closed, is_open, is_active) VALUES

-- ===== ลาว (Laos) =====
('สาขาหลวงพระบาง', 'หลวงพระบาง', 'LA-LP', 'laos', '02054596199', 'lp@happympm.com', '-', 'หลวงพระบาง ສປປ.ລາວ', '09:00 - 18:00 น.', '-', true, true),

('สาขาเวียงจันทน์', 'เวียงจันทน์', 'LA-VT', 'laos', '02055907177', 'lp@happympm.com', '-', 'นครหลวงเวียงจันทน์ ສປປ.ລາວ', '09:00 - 18:00 น.', '-', true, true),

('สาขาสะหวันนะเขต', 'สะหวันนะเขต', 'LA-SV', 'laos', '02055757776', 'lao@happympm.com', '-', 'แขวงสะหวันนะเขต ສປປ.ລາວ', '09:00 - 18:00 น.', '-', true, true),

-- ===== กัมพูชา (Cambodia) =====
('Happy MPM (Cambodia) Co., Ltd.', 'พนมเปญ', 'KH-PP', 'cambodia', '+855 68 881 248', 'pnh.cambodia@happympm.com', '-', 'Orkide the Royal Villa (2004), No. SHR2-061, St.Nakhre, Trapeang Chhouk Village, Sangkat Teuk Thla, Khan Sen Sok, Phnom Penh', '09:00 - 18:00', '-', true, true)

ON CONFLICT DO NOTHING;

-- ตรวจสอบข้อมูลสาขาต่างประเทศ
SELECT 
  name,
  city,
  province_id,
  phone,
  email,
  is_open,
  is_active
FROM branches
WHERE province_id LIKE 'LA-%' 
   OR province_id LIKE 'KH-%'
ORDER BY province_id;

-- สรุปจำนวนสาขาทั้งหมดแยกตามประเทศ
SELECT 
  CASE 
    WHEN province_id LIKE 'TH-%' THEN 'Thailand'
    WHEN province_id LIKE 'LA-%' THEN 'Laos'
    WHEN province_id LIKE 'KH-%' THEN 'Cambodia'
    ELSE 'Other'
  END as country,
  COUNT(*) as total_branches,
  COUNT(*) FILTER (WHERE is_open = true AND is_active = true) as active_branches
FROM branches
GROUP BY 
  CASE 
    WHEN province_id LIKE 'TH-%' THEN 'Thailand'
    WHEN province_id LIKE 'LA-%' THEN 'Laos'
    WHEN province_id LIKE 'KH-%' THEN 'Cambodia'
    ELSE 'Other'
  END
ORDER BY country;
