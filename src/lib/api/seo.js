/**
 * SEO API - โหลด/บันทึก meta สำหรับแต่ละหน้า
 * เก็บใน site_content: section_id = 'seo', content_key = pageKey
 * ค่าใน content_value_th = JSON { title_th, title_en, description_th, description_en, og_image }
 */

import { supabase } from '../supabase';
import { updateContent } from './content';

const SECTION_ID = 'seo';

/** ค่า default ใช้เมื่อยังไม่มีใน CMS */
export const DEFAULT_SITE_TITLE = 'Happy MPM | เราพัฒนาชีวิต บนธุรกิจที่ดีกว่า';
export const DEFAULT_SITE_DESCRIPTION = 'Happy MPM ธุรกิจเครือข่ายคุณภาพ ผลิตภัณฑ์เพื่อสุขภาพและความงาม ร่วมธุรกิจกับเรา';

/**
 * แปลง pathname เป็น page key สำหรับดึง SEO
 */
export const pathToSeoPageKey = (pathname) => {
  if (!pathname || pathname === '/') return 'home';
  const path = pathname.replace(/^\/+/, '').split('/')[0];
  const map = {
    history: 'history',
    vision: 'vision',
    awards: 'awards',
    executive: 'executive',
    'social-activity': 'social-activity',
    'join-our-business': 'join-our-business',
    'business-tool': 'business-tool',
    'calendar-of-events': 'calendar-of-events',
    'all-promotions': 'all-promotions',
    'all-news': 'all-news',
    'news-article': 'news-article',
    'knowledge-base': 'knowledge-base',
    branches: 'branches',
    'branches-new': 'branches',
  };
  if (map[path]) return map[path];
  if (pathname.startsWith('/awards/')) return 'awards';
  if (pathname.startsWith('/news-article/')) return 'news-article';
  if (pathname.startsWith('/social-activity/')) return 'social-activity';
  if (pathname.startsWith('/knowledge-base/')) return 'knowledge-base';
  return 'home';
};

/**
 * รายการหน้าสำหรับจัดการ SEO ในหลังบ้าน
 */
export const SEO_PAGES = [
  { key: 'home', label_th: 'หน้าแรก', label_en: 'Home', path: '/' },
  { key: 'history', label_th: 'ความเป็นมา', label_en: 'Our History', path: '/history' },
  { key: 'vision', label_th: 'วิสัยทัศน์', label_en: 'Vision & Mission', path: '/vision' },
  { key: 'awards', label_th: 'เกียรติรางวัล', label_en: 'Awards', path: '/awards' },
  { key: 'executive', label_th: 'ทีมผู้บริหาร', label_en: 'Executive Team', path: '/executive' },
  { key: 'social-activity', label_th: 'กิจกรรมเพื่อสังคม (CSR)', label_en: 'Social Activities', path: '/social-activity' },
  { key: 'join-our-business', label_th: 'ร่วมธุรกิจกับเรา', label_en: 'Join Our Business', path: '/join-our-business' },
  { key: 'business-tool', label_th: 'เครื่องมือธุรกิจ', label_en: 'Business Tools', path: '/business-tool/1' },
  { key: 'calendar-of-events', label_th: 'ปฏิทินกิจกรรม', label_en: 'Calendar of Events', path: '/calendar-of-events' },
  { key: 'all-promotions', label_th: 'โปรโมชันทั้งหมด', label_en: 'All Promotions', path: '/all-promotions' },
  { key: 'all-news', label_th: 'ข่าวสารทั้งหมด', label_en: 'All News', path: '/all-news' },
  { key: 'news-article', label_th: 'บทความข่าว (เทมเพลต)', label_en: 'News Article (template)', path: '/news-article/1' },
  { key: 'knowledge-base', label_th: 'คลังความรู้', label_en: 'Knowledge Base', path: '/knowledge-base/all' },
  { key: 'branches', label_th: 'สาขา', label_en: 'Branches', path: '/branches' },
];

/**
 * โหลด SEO meta สำหรับหนึ่งหน้า
 * @param {string} pageKey
 * @returns {Promise<{ title_th, title_en, description_th, description_en, og_image }|null>}
 */
export const getSeoForPage = async (pageKey) => {
  try {
    const { data, error } = await supabase
      .from('site_content')
      .select('content_value_th')
      .eq('section_id', SECTION_ID)
      .eq('content_key', pageKey)
      .eq('is_active', true)
      .maybeSingle();

    if (error) throw error;
    if (!data?.content_value_th) return null;
    const parsed = typeof data.content_value_th === 'string'
      ? JSON.parse(data.content_value_th)
      : data.content_value_th;
    return {
      title_th: parsed.title_th ?? '',
      title_en: parsed.title_en ?? '',
      description_th: parsed.description_th ?? '',
      description_en: parsed.description_en ?? '',
      og_image: parsed.og_image ?? '',
    };
  } catch (e) {
    console.warn('SEO getSeoForPage:', e);
    return null;
  }
};

/**
 * โหลด SEO ทุกหน้าที่ใช้ในเมนู (สำหรับหน้า Admin จัดการ SEO)
 */
export const getAllSeo = async () => {
  try {
    const { data, error } = await supabase
      .from('site_content')
      .select('content_key, content_value_th')
      .eq('section_id', SECTION_ID)
      .eq('is_active', true);

    if (error) throw error;
    const map = {};
    (data || []).forEach((row) => {
      try {
        const parsed = typeof row.content_value_th === 'string'
          ? JSON.parse(row.content_value_th)
          : row.content_value_th;
        map[row.content_key] = {
          title_th: parsed?.title_th ?? '',
          title_en: parsed?.title_en ?? '',
          description_th: parsed?.description_th ?? '',
          description_en: parsed?.description_en ?? '',
          og_image: parsed?.og_image ?? '',
        };
      } catch (_) {
        map[row.content_key] = {};
      }
    });
    return map;
  } catch (e) {
    console.error('getAllSeo:', e);
    return {};
  }
};

/**
 * บันทึก SEO สำหรับหนึ่งหน้า
 * @param {string} pageKey
 * @param {Object} payload - { title_th, title_en, description_th, description_en, og_image }
 */
export const saveSeoForPage = async (pageKey, payload) => {
  const json = JSON.stringify({
    title_th: payload.title_th ?? '',
    title_en: payload.title_en ?? '',
    description_th: payload.description_th ?? '',
    description_en: payload.description_en ?? '',
    og_image: payload.og_image ?? '',
  });
  await updateContent(SECTION_ID, pageKey, {
    th: json,
    en: json,
    id: json,
    ms: json,
    ar: json,
    type: 'json',
  });
};

// ========== Section-level titles (หัวข้อแต่ละ Section ในหน้าแรก) ==========
const SECTION_TITLES_SECTION_ID = 'seo_sections';

/**
 * รายการ Section ในหน้าแรก สำหรับจัดการหัวข้อ (title) แต่ละส่วน
 */
export const SEO_SECTIONS = [
  { id: 'hero', label_th: 'Hero Banner', label_en: 'Hero Banner' },
  { id: 'products', label_th: 'ผลิตภัณฑ์', label_en: 'Products' },
  { id: 'knowledge-base', label_th: 'คลังความรู้', label_en: 'Knowledge Base' },
  { id: 'business-opportunity', label_th: 'โอกาสทางธุรกิจ', label_en: 'Business Opportunity' },
  { id: 'promotions', label_th: 'โปรโมชัน', label_en: 'Promotions' },
  { id: 'travel-rewards', label_th: 'รางวัลการเดินทาง', label_en: 'Travel Rewards' },
  { id: 'news-articles', label_th: 'ข่าวสาร', label_en: 'News & Articles' },
  { id: 'business-tools', label_th: 'เครื่องมือธุรกิจ', label_en: 'Business Tools' },
  { id: 'contact-us', label_th: 'ติดต่อเรา', label_en: 'Contact Us' },
  { id: 'footer', label_th: 'Footer', label_en: 'Footer' },
];

/**
 * โหลดหัวข้อ (title) ทุก section สำหรับหน้าแรก
 * @returns {Promise<Object>} - { [sectionId]: { title_th, title_en } }
 */
export const getAllSectionTitles = async () => {
  try {
    const { data, error } = await supabase
      .from('site_content')
      .select('content_key, content_value_th')
      .eq('section_id', SECTION_TITLES_SECTION_ID)
      .eq('is_active', true);

    if (error) throw error;
    const map = {};
    (data || []).forEach((row) => {
      try {
        const parsed = typeof row.content_value_th === 'string'
          ? JSON.parse(row.content_value_th)
          : row.content_value_th;
        map[row.content_key] = {
          title_th: parsed?.title_th ?? '',
          title_en: parsed?.title_en ?? '',
        };
      } catch (_) {
        map[row.content_key] = {};
      }
    });
    return map;
  } catch (e) {
    console.error('getAllSectionTitles:', e);
    return {};
  }
};

/**
 * บันทึกหัวข้อ section
 * @param {string} sectionId - hero, products, ...
 * @param {Object} payload - { title_th, title_en }
 */
export const saveSectionTitle = async (sectionId, payload) => {
  const json = JSON.stringify({
    title_th: payload.title_th ?? '',
    title_en: payload.title_en ?? '',
  });
  await updateContent(SECTION_TITLES_SECTION_ID, sectionId, {
    th: json,
    en: json,
    id: json,
    ms: json,
    ar: json,
    type: 'json',
  });
};
