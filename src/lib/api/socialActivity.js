/**
 * Social Activity API
 * API สำหรับดึงข้อมูลกิจกรรมเพื่อสังคม (CSR) และแปลงเป็นข่าว
 */

import { getAllHomeContent } from './content';

/**
 * Get social activities and convert to news articles format
 * @param {string} language - Language code (th, en, id, ms, ar)
 * @returns {Promise<Array>} - Array of news articles in CSR category
 */
export const getSocialActivitiesAsNews = async (language = 'th') => {
  try {
    const content = await getAllHomeContent();
    const activitiesData = content['social-activities']?.activities || {};

    let parsed = [];

    if (activitiesData) {
      // Try current language first, then fallback to en, then th
      const jsonString = activitiesData[language] || activitiesData.en || activitiesData.th;
      
      if (jsonString) {
        if (typeof jsonString === 'string') {
          try {
            parsed = JSON.parse(jsonString);
          } catch (e) {
            console.warn('Failed to parse JSON string for social activities:', e);
            return [];
          }
        } else if (Array.isArray(jsonString)) {
          parsed = jsonString;
        }
      }
      
      // If still no data, try direct array (legacy format)
      if (parsed.length === 0 && Array.isArray(activitiesData)) {
        parsed = activitiesData;
      }
    }

    // Convert social activities to news articles format
    const newsArticles = parsed.map((activity, index) => {
      // Extract text based on language
      const getText = (field) => {
        const langSuffix = { th: 'Th', en: 'En', id: 'Id', ms: 'Ms', ar: 'Ar' };
        const suffix = langSuffix[language] || 'Th';
        const langField = field + suffix;
        return activity[langField] || activity[field + 'Th'] || activity[field] || '';
      };

      // Generate stable ID: use activity.id if exists, otherwise use hash of title + date
      let stableId = activity.id;
      if (!stableId) {
        const title = getText('title') || activity.title || activity.titleTh || '';
        const date = activity.date || activity.created_at || '';
        // Create a simple hash from title + date
        const hashString = `${title}-${date}`;
        let hash = 0;
        for (let i = 0; i < hashString.length; i++) {
          const char = hashString.charCodeAt(i);
          hash = ((hash << 5) - hash) + char;
          hash = hash & hash; // Convert to 32bit integer
        }
        stableId = `csr-${Math.abs(hash)}`;
      }

      return {
        id: stableId,
        title: getText('title') || activity.title || '',
        titleTh: activity.titleTh || activity.title || '',
        titleEn: activity.titleEn || activity.title || '',
        titleId: activity.titleId || activity.titleEn || activity.title || '',
        titleMs: activity.titleMs || activity.titleEn || activity.title || '',
        titleAr: activity.titleAr || activity.titleEn || activity.title || '',
        subtitle: getText('subtitle') || activity.subtitle || '',
        subtitleTh: activity.subtitleTh || activity.subtitle || '',
        subtitleEn: activity.subtitleEn || activity.subtitle || '',
        subtitleId: activity.subtitleId || activity.subtitleEn || activity.subtitle || '',
        subtitleMs: activity.subtitleMs || activity.subtitleEn || activity.subtitle || '',
        subtitleAr: activity.subtitleAr || activity.subtitleEn || activity.subtitle || '',
        summary: getText('summary') || activity.summary || getText('description') || activity.description || '',
        summaryTh: activity.summaryTh || activity.summary || activity.description || '',
        summaryEn: activity.summaryEn || activity.summary || activity.description || '',
        summaryId: activity.summaryId || activity.summaryEn || activity.summary || activity.description || '',
        summaryMs: activity.summaryMs || activity.summaryEn || activity.summary || activity.description || '',
        summaryAr: activity.summaryAr || activity.summaryEn || activity.summary || activity.description || '',
        content: getText('content') || activity.content || getText('description') || activity.description || '',
        contentTh: activity.contentTh || activity.content || activity.description || '',
        contentEn: activity.contentEn || activity.content || activity.description || '',
        contentId: activity.contentId || activity.contentEn || activity.content || activity.description || '',
        contentMs: activity.contentMs || activity.contentEn || activity.content || activity.description || '',
        contentAr: activity.contentAr || activity.contentEn || activity.content || activity.description || '',
        image: activity.image || '/images/news-articles/placeholder.jpg',
        date: activity.date || activity.created_at || new Date().toISOString().split('T')[0],
        category: 'csr', // Set category to 'csr'
        author: activity.author || 'Happy MPM',
        readTime: activity.readTime || '3 min',
        tags: activity.tags || ['CSR', 'กิจกรรมเพื่อสังคม'],
        featured: activity.featured || false,
        visible: activity.visible !== false, // Default to visible
        source: 'social-activities', // Mark source
        originalId: activity.id, // Keep original ID for reference
      };
    });

    return newsArticles.filter(article => article.visible !== false);
  } catch (error) {
    console.error('Error fetching social activities as news:', error);
    return [];
  }
};

/**
 * Get social activities directly (for SocialActivity page)
 * @param {string} language - Language code
 * @returns {Promise<Array>} - Array of social activities
 */
export const getSocialActivities = async (language = 'th') => {
  try {
    const content = await getAllHomeContent();
    const activitiesData = content['social-activities']?.activities || {};

    let parsed = [];

    if (activitiesData) {
      const jsonString = activitiesData[language] || activitiesData.en || activitiesData.th;
      
      if (jsonString) {
        if (typeof jsonString === 'string') {
          try {
            parsed = JSON.parse(jsonString);
          } catch (e) {
            console.warn('Failed to parse JSON string for social activities:', e);
            return [];
          }
        } else if (Array.isArray(jsonString)) {
          parsed = jsonString;
        }
      }
      
      if (parsed.length === 0 && Array.isArray(activitiesData)) {
        parsed = activitiesData;
      }
    }

    return parsed.filter(activity => activity.visible !== false);
  } catch (error) {
    console.error('Error fetching social activities:', error);
    return [];
  }
};

const socialActivityAPI = {
  getSocialActivitiesAsNews,
  getSocialActivities,
};

export default socialActivityAPI;

