/**
 * Pages API
 * Happy MPM CMS
 */

import { supabase } from '../supabase';

/**
 * Get all pages
 */
export const getPages = async (status = null) => {
  let query = supabase
    .from('pages')
    .select(`
      *,
      created_by_profile:profiles!pages_created_by_fkey(full_name, email),
      updated_by_profile:profiles!pages_updated_by_fkey(full_name, email)
    `)
    .order('updated_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Get single page by ID
 */
export const getPageById = async (id) => {
  const { data, error } = await supabase
    .from('pages')
    .select(`
      *,
      created_by_profile:profiles!pages_created_by_fkey(full_name, email),
      updated_by_profile:profiles!pages_updated_by_fkey(full_name, email)
    `)
    .eq('id', id)
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Get page by slug (for public viewing)
 */
export const getPageBySlug = async (slug) => {
  const { data, error } = await supabase
    .from('pages')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Create new page
 */
export const createPage = async (pageData, userId) => {
  const { data, error } = await supabase
    .from('pages')
    .insert({
      slug: pageData.slug,
      title: pageData.title || { th: '', en: '' },
      description: pageData.description || { th: '', en: '' },
      content: pageData.content || [],
      status: pageData.status || 'draft',
      seo_settings: pageData.seo_settings || {},
      created_by: userId,
      updated_by: userId,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Update page
 */
export const updatePage = async (id, pageData, userId) => {
  const { data, error } = await supabase
    .from('pages')
    .update({
      ...pageData,
      updated_by: userId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Update page content only (for page builder)
 */
export const updatePageContent = async (id, content, userId) => {
  const { data, error } = await supabase
    .from('pages')
    .update({
      content,
      updated_by: userId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Publish page
 */
export const publishPage = async (id, userId) => {
  const { data, error } = await supabase
    .from('pages')
    .update({
      status: 'published',
      published_at: new Date().toISOString(),
      updated_by: userId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  // Create version snapshot
  await createPageVersion(id, data.content, userId);

  return data;
};

/**
 * Unpublish page (set to draft)
 */
export const unpublishPage = async (id, userId) => {
  const { data, error } = await supabase
    .from('pages')
    .update({
      status: 'draft',
      updated_by: userId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Delete page
 */
export const deletePage = async (id) => {
  const { error } = await supabase
    .from('pages')
    .delete()
    .eq('id', id);

  if (error) {
    throw error;
  }

  return true;
};

/**
 * Duplicate page
 */
export const duplicatePage = async (id, userId) => {
  // Get original page
  const original = await getPageById(id);
  
  // Create new page with copied content
  const newPage = await createPage({
    slug: `${original.slug}-copy-${Date.now()}`,
    title: {
      th: `${original.title.th} (สำเนา)`,
      en: `${original.title.en} (Copy)`,
    },
    description: original.description,
    content: original.content,
    status: 'draft',
    seo_settings: original.seo_settings,
  }, userId);

  return newPage;
};

/**
 * Create page version (for history)
 */
export const createPageVersion = async (pageId, content, userId) => {
  // Get latest version number
  const { data: versions } = await supabase
    .from('page_versions')
    .select('version_number')
    .eq('page_id', pageId)
    .order('version_number', { ascending: false })
    .limit(1);

  const nextVersion = versions && versions.length > 0 
    ? versions[0].version_number + 1 
    : 1;

  const { data, error } = await supabase
    .from('page_versions')
    .insert({
      page_id: pageId,
      version_number: nextVersion,
      content,
      created_by: userId,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Get page versions
 */
export const getPageVersions = async (pageId) => {
  const { data, error } = await supabase
    .from('page_versions')
    .select(`
      *,
      created_by_profile:profiles!page_versions_created_by_fkey(full_name, email)
    `)
    .eq('page_id', pageId)
    .order('version_number', { ascending: false });

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Restore page version
 */
export const restorePageVersion = async (pageId, versionId, userId) => {
  // Get version content
  const { data: version, error: versionError } = await supabase
    .from('page_versions')
    .select('content')
    .eq('id', versionId)
    .single();

  if (versionError) {
    throw versionError;
  }

  // Update page with version content
  const { data, error } = await supabase
    .from('pages')
    .update({
      content: version.content,
      updated_by: userId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', pageId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Check if slug is available
 */
export const isSlugAvailable = async (slug, excludeId = null) => {
  let query = supabase
    .from('pages')
    .select('id')
    .eq('slug', slug);

  if (excludeId) {
    query = query.neq('id', excludeId);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return data.length === 0;
};

