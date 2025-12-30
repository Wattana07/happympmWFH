/**
 * useTranslations Hook
 * ดึง translations จาก CMS และอัปเดตอัตโนมัติเมื่อมีการเปลี่ยนแปลง
 * 
 * ระบบจะ:
 * 1. ดึง translations จาก Supabase CMS (section_id = 'translations')
 * 2. Merge กับ static translations.js เป็น fallback
 * 3. Subscribe realtime updates เพื่ออัปเดตอัตโนมัติ
 * 4. Cache translations ใน memory เพื่อประสิทธิภาพ
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { translations as staticTranslations } from '../translations';

// Cache translations in memory
let cachedTranslations = null;
let cacheTimestamp = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Parse JSON string safely
 */
const parseJSON = (str, fallback = {}) => {
  if (!str) return fallback;
  try {
    return JSON.parse(str);
  } catch (e) {
    console.warn('Failed to parse JSON:', e);
    return fallback;
  }
};

/**
 * Deep merge two objects
 */
const deepMerge = (target, source) => {
  const output = { ...target };
  
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      if (isObject(source[key])) {
        if (!(key in target)) {
          Object.assign(output, { [key]: source[key] });
        } else {
          output[key] = deepMerge(target[key], source[key]);
        }
      } else {
        Object.assign(output, { [key]: source[key] });
      }
    });
  }
  
  return output;
};

const isObject = (item) => {
  return item && typeof item === 'object' && !Array.isArray(item);
};

/**
 * Load translations from CMS with timeout
 */
const loadTranslationsFromCMS = async () => {
  const TIMEOUT_MS = 5000; // 5 seconds timeout
  
  try {
    // Create a timeout promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Translation load timeout')), TIMEOUT_MS);
    });

    // Race between fetch and timeout
    const fetchPromise = supabase
      .from('site_content')
      .select('*')
      .eq('section_id', 'translations')
      .eq('is_active', true)
      .order('content_key');

    const { data, error } = await Promise.race([fetchPromise, timeoutPromise]);

    if (error) {
      console.error('Error loading translations from CMS:', error);
      return null;
    }

    if (!data || data.length === 0) {
      console.log('No translations found in CMS, using static translations');
      return null;
    }

    // Build translations object from CMS data
    // Structure: { th: {...}, en: {...}, id: {...}, ms: {...}, ar: {...} }
    const cmsTranslations = {
      th: {},
      en: {},
      id: {},
      ms: {},
      ar: {}
    };

    data.forEach(item => {
      const contentKey = item.content_key; // e.g., 'common', 'nav', 'promotions'
      
      // Parse each language's content
      const thContent = parseJSON(item.content_value_th);
      const enContent = parseJSON(item.content_value_en);
      const idContent = parseJSON(item.content_value_id);
      const msContent = parseJSON(item.content_value_ms);
      const arContent = parseJSON(item.content_value_ar);

      // Merge into translations structure
      if (thContent && Object.keys(thContent).length > 0) {
        cmsTranslations.th[contentKey] = thContent;
      }
      if (enContent && Object.keys(enContent).length > 0) {
        cmsTranslations.en[contentKey] = enContent;
      }
      if (idContent && Object.keys(idContent).length > 0) {
        cmsTranslations.id[contentKey] = idContent;
      }
      if (msContent && Object.keys(msContent).length > 0) {
        cmsTranslations.ms[contentKey] = msContent;
      }
      if (arContent && Object.keys(arContent).length > 0) {
        cmsTranslations.ar[contentKey] = arContent;
      }
    });

    console.log('✅ Translations loaded from CMS:', Object.keys(cmsTranslations));
    return cmsTranslations;
  } catch (error) {
    // Timeout or other errors - fallback to static translations
    if (error.message === 'Translation load timeout') {
      console.warn('⚠️ Translation load timeout, using static translations');
    } else {
      console.error('Error loading translations from CMS:', error);
    }
    return null;
  }
};

/**
 * useTranslations Hook
 * @param {string} language - Current language ('th', 'en', 'id', 'ms', 'ar')
 * @returns {Object} - Translations object for current language
 */
export const useTranslations = (language = 'th') => {
  const [cmsTranslations, setCmsTranslations] = useState(null);
  const [isLoading, setIsLoading] = useState(false); // Start with false - use static translations immediately

  // Load translations from CMS
  const loadTranslations = useCallback(async () => {
    // Check cache first
    const now = Date.now();
    if (cachedTranslations && cacheTimestamp && (now - cacheTimestamp) < CACHE_DURATION) {
      console.log('📦 Using cached translations');
      setCmsTranslations(cachedTranslations);
      setIsLoading(false);
      return;
    }

    // Load in background - don't block page render
    setIsLoading(true);
    try {
      const translations = await loadTranslationsFromCMS();
      
      if (translations) {
        cachedTranslations = translations;
        cacheTimestamp = now;
        setCmsTranslations(translations);
      } else {
        setCmsTranslations(null);
      }
    } catch (error) {
      console.error('Failed to load translations:', error);
      setCmsTranslations(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadTranslations();
  }, [loadTranslations]);

  // Subscribe to realtime updates
  useEffect(() => {
    let channel = null;

    const setupSubscription = async () => {
      channel = supabase
        .channel('translations-realtime')
        .on(
          'postgres_changes',
          {
            event: '*', // INSERT, UPDATE, DELETE
            schema: 'public',
            table: 'site_content',
            filter: 'section_id=eq.translations'
          },
          (payload) => {
            console.log('🔄 Translations updated in CMS, reloading...', payload.eventType);
            // Clear cache and reload
            cachedTranslations = null;
            cacheTimestamp = null;
            loadTranslations();
          }
        )
        .subscribe();
    };

    setupSubscription();

    return () => {
      if (channel) {
        channel.unsubscribe();
      }
    };
  }, [loadTranslations]);

  // Merge CMS translations with static translations
  // CMS translations take priority, static translations are fallback
  const mergedTranslations = useMemo(() => {
    if (!cmsTranslations) {
      // No CMS translations, use static only
      return staticTranslations;
    }

    // Merge CMS translations with static translations
    const merged = {
      th: deepMerge(staticTranslations.th || {}, cmsTranslations.th || {}),
      en: deepMerge(staticTranslations.en || {}, cmsTranslations.en || {}),
      id: deepMerge(staticTranslations.id || {}, cmsTranslations.id || {}),
      ms: deepMerge(staticTranslations.ms || {}, cmsTranslations.ms || {}),
      ar: deepMerge(staticTranslations.ar || {}, cmsTranslations.ar || {})
    };

    return merged;
  }, [cmsTranslations]);

  // Return translations for current language
  const t = useMemo(() => {
    return mergedTranslations[language] || mergedTranslations.th || {};
  }, [mergedTranslations, language]);

  return {
    t,
    isLoading,
    translations: mergedTranslations
  };
};

export default useTranslations;

