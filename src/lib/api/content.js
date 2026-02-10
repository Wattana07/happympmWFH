/**
 * Site Content API
 * Happy MPM CMS
 * 
 * API สำหรับจัดการ content ของเว็บไซต์
 * รองรับ 5 ภาษา: TH, EN, ID, MS, AR
 */

import { supabase } from '../supabase';

// Supported languages
export const SUPPORTED_LANGUAGES = ['th', 'en', 'id', 'ms', 'ar'];

export const LANGUAGE_LABELS = {
  th: { name: 'ไทย', flag: '🇹🇭', native: 'ภาษาไทย' },
  en: { name: 'English', flag: '🇬🇧', native: 'English' },
  id: { name: 'Indonesian', flag: '🇮🇩', native: 'Bahasa Indonesia' },
  ms: { name: 'Malay', flag: '🇲🇾', native: 'Bahasa Melayu' },
  ar: { name: 'Arabic', flag: '🇸🇦', native: 'العربية', rtl: true },
};

/**
 * Get all content for a section
 * @param {string} sectionId - Section ID (e.g., 'hero', 'products')
 * @returns {Promise<Object>} - Content object keyed by content_key
 */
export const getSectionContent = async (sectionId) => {
  const { data, error } = await supabase
    .from('site_content')
    .select('*')
    .eq('section_id', sectionId)
    .eq('is_active', true)
    .order('sort_order');

  if (error) {
    console.error('Error fetching section content:', error);
    throw error;
  }

  // Convert array to object keyed by content_key (5 languages)
  const contentObj = {};
  data?.forEach(item => {
    contentObj[item.content_key] = {
      _id: item.id, // Database ID (renamed to avoid conflict with Indonesian)
      th: item.content_value_th,
      en: item.content_value_en,
      id: item.content_value_id,  // Indonesian
      ms: item.content_value_ms,  // Malay
      ar: item.content_value_ar,  // Arabic
      type: item.content_type,
      metadata: item.metadata,
    };
  });

  return contentObj;
};

/**
 * Get all homepage content with timeout
 * @returns {Promise<Object>} - All content grouped by section
 */
export const getAllHomeContent = async () => {
  const TIMEOUT_MS = 10000; // 10 seconds timeout for larger data
  
  try {
    // Create a timeout promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Content load timeout')), TIMEOUT_MS);
    });

    // Race between fetch and timeout
    const fetchPromise = supabase
      .from('site_content')
      .select('*')
      .eq('is_active', true)
      .order('section_id')
      .order('sort_order');

    const { data, error } = await Promise.race([fetchPromise, timeoutPromise]);

    if (error) {
      console.error('Error fetching all content:', error);
      throw error;
    }

    // Group by section_id (5 languages)
    const grouped = {};
    data?.forEach(item => {
      if (!grouped[item.section_id]) {
        grouped[item.section_id] = {};
      }
      grouped[item.section_id][item.content_key] = {
        _id: item.id,
        th: item.content_value_th,
        en: item.content_value_en,
        id: item.content_value_id,  // Indonesian
        ms: item.content_value_ms,  // Malay
        ar: item.content_value_ar,  // Arabic
        type: item.content_type,
        metadata: item.metadata,
      };
    });

    return grouped;
  } catch (error) {
    if (error.message === 'Content load timeout') {
      console.error('⏱️ Content load timeout after 10 seconds');
      throw new Error('Request timeout - please check your connection');
    }
    throw error;
  }
};

/**
 * Update a single content item
 * @param {string} sectionId - Section ID
 * @param {string} contentKey - Content key
 * @param {Object} values - { th, en, id, ms, ar, type?, metadata? }
 * @returns {Promise<Object>} - Updated content
 */
export const updateContent = async (sectionId, contentKey, values) => {
  const { data: existing } = await supabase
    .from('site_content')
    .select('id')
    .eq('section_id', sectionId)
    .eq('content_key', contentKey)
    .single();

  // Build update object with all 5 languages
  const updateData = {
    content_value_th: values.th,
    content_value_en: values.en,
    content_value_id: values.id,  // Indonesian
    content_value_ms: values.ms,  // Malay
    content_value_ar: values.ar,  // Arabic
    content_type: values.type || 'text',
    metadata: values.metadata || {},
    updated_at: new Date().toISOString(),
  };

  // Remove undefined values (only update fields that are provided)
  Object.keys(updateData).forEach(key => {
    if (updateData[key] === undefined) {
      delete updateData[key];
    }
  });

  if (existing) {
    // Update existing
    const { data, error } = await supabase
      .from('site_content')
      .update(updateData)
      .eq('id', existing.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } else {
    // Insert new
    const { data, error } = await supabase
      .from('site_content')
      .insert({
        section_id: sectionId,
        content_key: contentKey,
        ...updateData,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};

/**
 * Update multiple content items at once
 * @param {Array} items - Array of { sectionId, contentKey, th, en, id, ms, ar, type?, metadata? }
 * @returns {Promise<Array>} - Updated items
 */
export const updateMultipleContent = async (items) => {
  const results = [];
  
  for (const item of items) {
    try {
      const result = await updateContent(
        item.sectionId,
        item.contentKey,
        {
          th: item.th,
          en: item.en,
          id: item.id,  // Indonesian
          ms: item.ms,  // Malay
          ar: item.ar,  // Arabic
          type: item.type,
          metadata: item.metadata,
        }
      );
      results.push(result);
    } catch (error) {
      console.error(`Error updating ${item.sectionId}/${item.contentKey}:`, error);
    }
  }

  return results;
};

/**
 * Get content value with fallback to default
 * @param {Object} content - Content object from getSectionContent
 * @param {string} key - Content key
 * @param {string} language - 'th', 'en', 'id', 'ms', 'ar'
 * @param {string} fallback - Fallback value
 * @returns {string}
 */
export const getContentValue = (content, key, language = 'th', fallback = '') => {
  if (!content || !content[key]) return fallback;
  
  // Try requested language first, then fallback chain: en -> th -> fallback
  return content[key][language] || content[key].en || content[key].th || fallback;
};

/**
 * Delete a content item
 * @param {string} id - Content ID
 */
export const deleteContent = async (id) => {
  const { error } = await supabase
    .from('site_content')
    .delete()
    .eq('id', id);

  if (error) throw error;
};

/**
 * Get content history/versions (if implemented)
 */
export const getContentHistory = async (sectionId, contentKey) => {
  // TODO: Implement content versioning when history table is available
  console.warn('Content history not implemented yet');
  return [];
};

const contentAPI = {
  SUPPORTED_LANGUAGES,
  LANGUAGE_LABELS,
  getSectionContent,
  getAllHomeContent,
  updateContent,
  updateMultipleContent,
  getContentValue,
  deleteContent,
  getContentHistory,
};

export default contentAPI;

