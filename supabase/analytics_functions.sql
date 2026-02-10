-- =====================================================
-- ANALYTICS RPC FUNCTIONS
-- ใช้สำหรับนับสถิติการเข้าชมแบบไม่จำกัด 1000 แถว
-- รันใน Supabase SQL Editor ครั้งเดียว
-- =====================================================

-- 1. นับจำนวน unique visitors (count distinct session_id)
CREATE OR REPLACE FUNCTION get_unique_visitors_count(
  p_start_at TIMESTAMPTZ DEFAULT NULL,
  p_end_at TIMESTAMPTZ DEFAULT NULL,
  p_user_type TEXT DEFAULT NULL
)
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result_count BIGINT;
BEGIN
  SELECT COUNT(DISTINCT session_id)::BIGINT INTO result_count
  FROM page_views
  WHERE (p_start_at IS NULL OR created_at >= p_start_at)
    AND (p_end_at IS NULL OR created_at <= p_end_at)
    AND (p_user_type IS NULL OR user_type = p_user_type);
  RETURN COALESCE(result_count, 0);
END;
$$;

-- 2. สถิติรายวัน (สำหรับกราฟ)
CREATE OR REPLACE FUNCTION get_daily_stats(
  p_start_at TIMESTAMPTZ DEFAULT NULL,
  p_end_at TIMESTAMPTZ DEFAULT NULL,
  p_user_type TEXT DEFAULT NULL
)
RETURNS TABLE(day_date DATE, view_count BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT (created_at AT TIME ZONE 'Asia/Bangkok')::DATE AS day_date,
         COUNT(*)::BIGINT AS view_count
  FROM page_views
  WHERE (p_start_at IS NULL OR created_at >= p_start_at)
    AND (p_end_at IS NULL OR created_at <= p_end_at)
    AND (p_user_type IS NULL OR user_type = p_user_type)
  GROUP BY (created_at AT TIME ZONE 'Asia/Bangkok')::DATE
  ORDER BY day_date;
END;
$$;

-- 3. สถิติแยกตามจังหวัด
CREATE OR REPLACE FUNCTION get_province_stats(
  p_start_at TIMESTAMPTZ DEFAULT NULL,
  p_end_at TIMESTAMPTZ DEFAULT NULL,
  p_user_type TEXT DEFAULT NULL
)
RETURNS TABLE(province_name TEXT, view_count BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT COALESCE(NULLIF(TRIM(province), ''), 'ไม่ระบุ')::TEXT AS province_name,
         COUNT(*)::BIGINT AS view_count
  FROM page_views
  WHERE (p_start_at IS NULL OR created_at >= p_start_at)
    AND (p_end_at IS NULL OR created_at <= p_end_at)
    AND (p_user_type IS NULL OR user_type = p_user_type)
  GROUP BY COALESCE(NULLIF(TRIM(province), ''), 'ไม่ระบุ')
  ORDER BY view_count DESC;
END;
$$;

-- Grant execute to authenticated (admin/editor ดูได้จาก RLS ของ table อยู่แล้ว; function ใช้ SECURITY DEFINER)
GRANT EXECUTE ON FUNCTION get_unique_visitors_count(TIMESTAMPTZ, TIMESTAMPTZ, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_daily_stats(TIMESTAMPTZ, TIMESTAMPTZ, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_province_stats(TIMESTAMPTZ, TIMESTAMPTZ, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_unique_visitors_count(TIMESTAMPTZ, TIMESTAMPTZ, TEXT) TO anon;
GRANT EXECUTE ON FUNCTION get_daily_stats(TIMESTAMPTZ, TIMESTAMPTZ, TEXT) TO anon;
GRANT EXECUTE ON FUNCTION get_province_stats(TIMESTAMPTZ, TIMESTAMPTZ, TEXT) TO anon;
