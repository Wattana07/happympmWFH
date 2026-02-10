-- =====================================================
-- ลบสาขาซ้ำ (ลาว / กัมพูชา) เหลือสาขาละ 1 แถว
-- รันเมื่อมีข้อมูลซ้ำจาก migration รันหลายครั้ง
-- =====================================================

-- ลบแถวซ้ำโดยเก็บแถวที่มี id เล็กที่สุดต่อ province_id
DELETE FROM branches a
USING branches b
WHERE a.province_id = b.province_id
  AND a.name = b.name
  AND a.id > b.id
  AND (a.province_id LIKE 'LA-%' OR a.province_id LIKE 'KH-%');

-- ตรวจสอบหลังลบ
SELECT province_id, name, city, phone
FROM branches
WHERE province_id LIKE 'LA-%' OR province_id LIKE 'KH-%'
ORDER BY province_id, name;
