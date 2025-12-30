/**
 * Site Settings API
 * Happy MPM CMS
 */

import { supabase } from '../supabase';

/**
 * Get all settings
 */
export const getAllSettings = async () => {
  const { data, error } = await supabase
    .from('site_settings')
    .select('*');

  if (error) {
    throw error;
  }

  // Convert to key-value object
  const settings = {};
  data.forEach(item => {
    settings[item.key] = item.value;
  });

  return settings;
};

/**
 * Get single setting by key
 */
export const getSetting = async (key) => {
  const { data, error } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', key)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      // Not found
      return null;
    }
    throw error;
  }

  return data.value;
};

/**
 * Update or create setting
 */
export const setSetting = async (key, value, userId) => {
  const { data, error } = await supabase
    .from('site_settings')
    .upsert({
      key,
      value,
      updated_by: userId,
      updated_at: new Date().toISOString(),
    }, {
      onConflict: 'key',
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Update multiple settings at once
 */
export const setMultipleSettings = async (settings, userId) => {
  const updates = Object.entries(settings).map(([key, value]) => ({
    key,
    value,
    updated_by: userId,
    updated_at: new Date().toISOString(),
  }));

  const { data, error } = await supabase
    .from('site_settings')
    .upsert(updates, {
      onConflict: 'key',
    })
    .select();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Delete setting
 */
export const deleteSetting = async (key) => {
  const { error } = await supabase
    .from('site_settings')
    .delete()
    .eq('key', key);

  if (error) {
    throw error;
  }

  return true;
};

// ==================== Predefined Settings Keys ====================

export const SETTINGS_KEYS = {
  // Site Info
  SITE_NAME: 'site_name',
  SITE_DESCRIPTION: 'site_description',
  SITE_LOGO: 'site_logo',
  FAVICON: 'favicon',
  
  // Theme
  PRIMARY_COLOR: 'primary_color',
  SECONDARY_COLOR: 'secondary_color',
  ACCENT_COLOR: 'accent_color',
  FONT_FAMILY: 'font_family',
  
  // Social Links
  FACEBOOK_URL: 'facebook_url',
  INSTAGRAM_URL: 'instagram_url',
  LINE_URL: 'line_url',
  YOUTUBE_URL: 'youtube_url',
  TIKTOK_URL: 'tiktok_url',
  
  // Contact Info
  CONTACT_EMAIL: 'contact_email',
  CONTACT_PHONE: 'contact_phone',
  CONTACT_ADDRESS: 'contact_address',
  
  // SEO
  DEFAULT_META_TITLE: 'default_meta_title',
  DEFAULT_META_DESCRIPTION: 'default_meta_description',
  DEFAULT_OG_IMAGE: 'default_og_image',
  
  // Analytics
  GOOGLE_ANALYTICS_ID: 'google_analytics_id',
  FACEBOOK_PIXEL_ID: 'facebook_pixel_id',
};

/**
 * Get default settings structure
 */
export const getDefaultSettings = () => ({
  [SETTINGS_KEYS.SITE_NAME]: { th: 'Happy MPM', en: 'Happy MPM' },
  [SETTINGS_KEYS.SITE_DESCRIPTION]: { th: '', en: '' },
  [SETTINGS_KEYS.PRIMARY_COLOR]: '#2563eb',
  [SETTINGS_KEYS.SECONDARY_COLOR]: '#1e40af',
  [SETTINGS_KEYS.ACCENT_COLOR]: '#f59e0b',
  [SETTINGS_KEYS.FONT_FAMILY]: 'Kanit, sans-serif',
});

/**
 * Initialize default settings (run once on setup)
 */
export const initializeDefaultSettings = async (userId) => {
  const defaults = getDefaultSettings();
  const existingSettings = await getAllSettings();
  
  const newSettings = {};
  Object.entries(defaults).forEach(([key, value]) => {
    if (!(key in existingSettings)) {
      newSettings[key] = value;
    }
  });

  if (Object.keys(newSettings).length > 0) {
    await setMultipleSettings(newSettings, userId);
  }

  return getAllSettings();
};

