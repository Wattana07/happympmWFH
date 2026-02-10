/**
 * Analytics API
 * Happy MPM CMS
 * 
 * API สำหรับบันทึกและดึงข้อมูลสถิติการเข้าชมเว็บไซต์
 */

import { supabase } from '../supabase';

/**
 * Generate session ID (เก็บใน localStorage)
 */
export const getSessionId = () => {
  let sessionId = localStorage.getItem('analytics_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('analytics_session_id', sessionId);
  }
  return sessionId;
};

// Mapping English province names to Thai
const PROVINCE_MAPPING = {
  'Bangkok': 'กรุงเทพมหานคร',
  'Krabi': 'กระบี่',
  'Kanchanaburi': 'กาญจนบุรี',
  'Kalasin': 'กาฬสินธุ์',
  'Kamphaeng Phet': 'กำแพงเพชร',
  'Khon Kaen': 'ขอนแก่น',
  'Chanthaburi': 'จันทบุรี',
  'Chachoengsao': 'ฉะเชิงเทรา',
  'Chon Buri': 'ชลบุรี',
  'Chai Nat': 'ชัยนาท',
  'Chaiyaphum': 'ชัยภูมิ',
  'Chumphon': 'ชุมพร',
  'Chiang Rai': 'เชียงราย',
  'Chiang Mai': 'เชียงใหม่',
  'Trang': 'ตรัง',
  'Trat': 'ตราด',
  'Tak': 'ตาก',
  'Nakhon Nayok': 'นครนายก',
  'Nakhon Pathom': 'นครปฐม',
  'Nakhon Phanom': 'นครพนม',
  'Nakhon Ratchasima': 'นครราชสีมา',
  'Nakhon Si Thammarat': 'นครศรีธรรมราช',
  'Nakhon Sawan': 'นครสวรรค์',
  'Nonthaburi': 'นนทบุรี',
  'Narathiwat': 'นราธิวาส',
  'Nan': 'น่าน',
  'Bueng Kan': 'บึงกาฬ',
  'Buriram': 'บุรีรัมย์',
  'Pathum Thani': 'ปทุมธานี',
  'Prachuap Khiri Khan': 'ประจวบคีรีขันธ์',
  'Prachin Buri': 'ปราจีนบุรี',
  'Pattani': 'ปัตตานี',
  'Phra Nakhon Si Ayutthaya': 'พระนครศรีอยุธยา',
  'Phayao': 'พะเยา',
  'Phangnga': 'พังงา',
  'Phatthalung': 'พัทลุง',
  'Phichit': 'พิจิตร',
  'Phitsanulok': 'พิษณุโลก',
  'Phetchaburi': 'เพชรบุรี',
  'Phetchabun': 'เพชรบูรณ์',
  'Phrae': 'แพร่',
  'Phuket': 'ภูเก็ต',
  'Maha Sarakham': 'มหาสารคาม',
  'Mukdahan': 'มุกดาหาร',
  'Mae Hong Son': 'แม่ฮ่องสอน',
  'Yasothon': 'ยโสธร',
  'Yala': 'ยะลา',
  'Roi Et': 'ร้อยเอ็ด',
  'Ranong': 'ระนอง',
  'Rayong': 'ระยอง',
  'Ratchaburi': 'ราชบุรี',
  'Lop Buri': 'ลพบุรี',
  'Lampang': 'ลำปาง',
  'Lamphun': 'ลำพูน',
  'Loei': 'เลย',
  'Si Sa Ket': 'ศรีสะเกษ',
  'Sakon Nakhon': 'สกลนคร',
  'Songkhla': 'สงขลา',
  'Satun': 'สตูล',
  'Samut Prakan': 'สมุทรปราการ',
  'Samut Songkhram': 'สมุทรสงคราม',
  'Samut Sakhon': 'สมุทรสาคร',
  'Sa Kaeo': 'สระแก้ว',
  'Saraburi': 'สระบุรี',
  'Sing Buri': 'สิงห์บุรี',
  'Sukhothai': 'สุโขทัย',
  'Suphan Buri': 'สุพรรณบุรี',
  'Surat Thani': 'สุราษฎร์ธานี',
  'Surin': 'สุรินทร์',
  'Nong Khai': 'หนองคาย',
  'Nong Bua Lam Phu': 'หนองบัวลำภู',
  'Ang Thong': 'อ่างทอง',
  'Amnat Charoen': 'อำนาจเจริญ',
  'Udon Thani': 'อุดรธานี',
  'Uttaradit': 'อุตรดิตถ์',
  'Uthai Thani': 'อุทัยธานี',
  'Ubon Ratchathani': 'อุบลราชธานี'
};

// Reverse mapping for normalization helper
const NORMALIZE_MAPPING = {};
Object.keys(PROVINCE_MAPPING).forEach(key => {
  NORMALIZE_MAPPING[key.toLowerCase()] = PROVINCE_MAPPING[key];
});

/**
 * Helper to normalize province name to Thai
 */
const normalizeProvince = (name) => {
  if (!name) return null;
  
  // If already Thai (check regex for Thai chars)
  if (/[\u0E00-\u0E7F]/.test(name)) return name;

  // Clean up English name
  let cleanName = name.toLowerCase()
    .replace(' province', '')
    .replace('changwat ', '')
    .trim();

  // Try exact match
  if (NORMALIZE_MAPPING[cleanName]) {
    return NORMALIZE_MAPPING[cleanName];
  }

  // Try partial match (e.g. "Khon Kaen" in "Khon Kaen City")
  const match = Object.keys(NORMALIZE_MAPPING).find(key => cleanName.includes(key));
  if (match) {
    return NORMALIZE_MAPPING[match];
  }

  return name; // Return original if no match found
};

/**
 * Get location from IP address
 * Uses free IP geolocation API
 */
const getIpLocation = async () => {
  try {
    // Try ipapi.co first (HTTPS supported, limited 1000/day)
    const response = await fetch('https://ipapi.co/json/');
    if (response.ok) {
      const data = await response.json();
      
      // Map province to Thai if possible
      let province = data.region || null;
      if (province) {
        province = normalizeProvince(province);
      }
      
      // Handle special cases
      if (!province && data.city === 'Bangkok') province = 'กรุงเทพมหานคร';

      return {
        province: province,
        country: data.country_name || null,
        ip: data.ip || null
      };
    }
  } catch (error) {
    console.warn('Error fetching location from ipapi.co:', error);
  }

  return { province: null, country: null, ip: null };
};

/**
 * Track page view
 * @param {Object} params
 * @param {string} params.pagePath - หน้าเว็บที่เข้าชม (เช่น '/', '/history')
 * @param {string} params.userType - 'public' (หน้าบ้าน) หรือ 'admin' (หลังบ้าน)
 * @param {string} params.province - จังหวัด (optional)
 * @param {string} params.country - ประเทศ (optional)
 * @param {string} params.gender - เพศ (optional)
 */
export const trackPageView = async ({
  pagePath,
  userType = 'public',
  province = null,
  country = null,
  // gender = null, // Removed gender
}) => {
  try {
    // Get current user (if logged in)
    const { data: { user } } = await supabase.auth.getUser();
    
    // Get location data if not provided
    let locationData = { province, country, ip: null };
    
    // Fetch location for both public and admin users if not provided
    if (!province && !country) {
      const ipLocation = await getIpLocation();
      locationData = {
        province: ipLocation.province || province,
        country: ipLocation.country || country,
        ip: ipLocation.ip
      };
    }
    
    // Get user agent
    const userAgent = navigator.userAgent;
    
    // Get referrer
    const referrer = document.referrer || null;
    
    // Get session ID
    const sessionId = getSessionId();
    
    // Insert page view
    const { error } = await supabase
      .from('page_views')
      .insert([{
        page_path: pagePath,
        user_type: userType,
        ip_address: locationData.ip,
        user_agent: userAgent,
        province: locationData.province,
        country: locationData.country,
        // gender: gender, // Removed gender tracking
        referrer: referrer,
        session_id: sessionId,
        user_id: user?.id || null,
        created_at: new Date().toISOString(),
      }]);

    if (error) {
      console.error('Error tracking page view:', error);
      // Don't throw - analytics should not break the app
    }
  } catch (error) {
    console.error('Analytics tracking error:', error);
    // Don't throw - analytics should not break the app
  }
};

/**
 * Build date range for period (ใช้ร่วมกับ count และ RPC)
 * @returns {{ startAt: string|null, endAt: string|null }}
 */
const buildDateRange = (period) => {
  const now = new Date();
  let startAt = null;
  const endAt = now.toISOString();
  switch (period) {
    case 'today':
      startAt = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      break;
    case 'week': {
      const week = new Date(now);
      week.setDate(now.getDate() - 7);
      startAt = week.toISOString();
      break;
    }
    case 'month':
      startAt = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      break;
    case 'year':
      startAt = new Date(now.getFullYear(), 0, 1).toISOString();
      break;
    case 'all':
    default:
      startAt = null;
      break;
  }
  return { startAt, endAt };
};

/**
 * Get analytics statistics (ดึงข้อมูลจริง – จำกัด 1000 แถวโดย PostgREST)
 * ใช้สำหรับโค้ดที่ยังอ้าง getAnalyticsStats โดยตรง
 */
export const getAnalyticsStats = async ({ period = 'all', userType = null }) => {
  try {
    const { startAt, endAt } = buildDateRange(period);
    let query = supabase.from('page_views').select('*');
    if (startAt) query = query.gte('created_at', startAt);
    if (endAt) query = query.lte('created_at', endAt);
    if (userType) query = query.eq('user_type', userType);
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Analytics API error:', error);
    throw error;
  }
};

/**
 * Get statistics by province (ใช้ RPC – ไม่ติด limit 1000)
 */
export const getStatsByProvince = async ({ period = 'all', userType = null }) => {
  try {
    const { startAt, endAt } = buildDateRange(period);
    const { data, error } = await supabase.rpc('get_province_stats', {
      p_start_at: startAt,
      p_end_at: endAt,
      p_user_type: userType,
    });
    if (error) throw error;
    const rows = data || [];
    return rows.map((row) => ({
      province: normalizeProvince(row.province_name) || row.province_name || 'ไม่ระบุ',
      count: Number(row.view_count) || 0,
    })).sort((a, b) => b.count - a.count);
  } catch (error) {
    console.error('Error getting province stats:', error);
    throw error;
  }
};

/**
 * Get daily statistics (for chart) – ใช้ RPC ไม่ติด limit 1000
 */
export const getDailyStats = async ({ period = 'month', userType = null }) => {
  try {
    const { startAt, endAt } = buildDateRange(period);
    const { data, error } = await supabase.rpc('get_daily_stats', {
      p_start_at: startAt,
      p_end_at: endAt,
      p_user_type: userType,
    });
    if (error) throw error;
    const dailyMap = {};
    (data || []).forEach((row) => {
      const raw = row.day_date;
      const dateStr = typeof raw === 'string' ? raw.split('T')[0] : (raw ? new Date(raw).toISOString().split('T')[0] : '');
      if (dateStr) dailyMap[dateStr] = Number(row.view_count) || 0;
    });

    const now = new Date();
    let daysToGenerate = 7;
    if (period === 'month') daysToGenerate = 30;
    if (period === 'year') daysToGenerate = 365;
    const result = [];
    for (let i = daysToGenerate - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      result.push({ date: dateStr, count: dailyMap[dateStr] || 0 });
    }
    return result;
  } catch (error) {
    console.error('Error getting daily stats:', error);
    throw error;
  }
};

/**
 * Get total page views count
 * @param {Object} params
 * @param {string} params.period - 'today', 'week', 'month', 'year', 'all'
 * @param {string} params.userType - 'public', 'admin', or null (all)
 * @returns {Promise<number>} Total count
 */
export const getTotalPageViews = async ({ period = 'all', userType = null }) => {
  try {
    const { startAt, endAt } = buildDateRange(period);
    let query = supabase
      .from('page_views')
      .select('*', { count: 'exact', head: true });
    if (startAt) query = query.gte('created_at', startAt);
    if (endAt) query = query.lte('created_at', endAt);
    if (userType) query = query.eq('user_type', userType);
    const { count, error } = await query;
    if (error) throw error;
    return count ?? 0;
  } catch (error) {
    console.error('Error getting total page views:', error);
    throw error;
  }
};

/**
 * Get unique visitors count (by session) – ใช้ RPC นับจริง ไม่ติด limit 1000
 */
export const getUniqueVisitors = async ({ period = 'all', userType = null }) => {
  try {
    const { startAt, endAt } = buildDateRange(period);
    const { data, error } = await supabase.rpc('get_unique_visitors_count', {
      p_start_at: startAt,
      p_end_at: endAt,
      p_user_type: userType,
    });
    if (error) throw error;
    return Number(data) ?? 0;
  } catch (error) {
    console.error('Error getting unique visitors:', error);
    throw error;
  }
};

/**
 * Get recent page views (Visitor Log)
 * @param {Object} params
 * @param {number} params.limit - Number of records to return
 * @returns {Promise<Array>} Array of page views
 */
export const getRecentPageViews = async ({ limit = 50 } = {}) => {
  try {
    const { data, error } = await supabase
      .from('page_views')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) {
      console.error('Error fetching recent page views:', error);
      throw error;
    }
    
    return data || [];
  } catch (error) {
    console.error('Error getting recent page views:', error);
    throw error;
  }
};
