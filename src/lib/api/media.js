/**
 * Media Library API
 * Happy MPM CMS
 */

import { supabase } from '../supabase';

const BUCKET_NAME = 'media';

/**
 * Get all media files
 */
export const getMediaFiles = async (folder = null) => {
  let query = supabase
    .from('media')
    .select(`
      *,
      uploaded_by_profile:profiles!media_uploaded_by_fkey(full_name, email)
    `)
    .order('created_at', { ascending: false });

  if (folder) {
    query = query.eq('folder', folder);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Get single media file by ID
 */
export const getMediaById = async (id) => {
  const { data, error } = await supabase
    .from('media')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Upload file to storage
 */
export const uploadFile = async (file, folder = 'uploads', userId) => {
  // Generate unique filename
  const fileExt = file.name.split('.').pop();
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

  // Upload to Supabase Storage
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  // Get public URL
  const { data: { publicUrl } } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(fileName);

  // Create thumbnail URL for images
  let thumbnailUrl = null;
  if (file.type.startsWith('image/')) {
    const { data: { publicUrl: thumbUrl } } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(fileName, {
        transform: {
          width: 200,
          height: 200,
          resize: 'cover',
        },
      });
    thumbnailUrl = thumbUrl;
  }

  // Save to database
  const { data: mediaData, error: dbError } = await supabase
    .from('media')
    .insert({
      filename: fileName,
      original_name: file.name,
      mime_type: file.type,
      size: file.size,
      url: publicUrl,
      thumbnail_url: thumbnailUrl,
      folder,
      uploaded_by: userId,
    })
    .select()
    .single();

  if (dbError) {
    // If database insert fails, try to delete the uploaded file
    await supabase.storage.from(BUCKET_NAME).remove([fileName]);
    throw dbError;
  }

  return mediaData;
};

/**
 * Upload multiple files
 */
export const uploadMultipleFiles = async (files, folder = 'uploads', userId) => {
  const results = [];
  const errors = [];

  for (const file of files) {
    try {
      const result = await uploadFile(file, folder, userId);
      results.push(result);
    } catch (error) {
      errors.push({ file: file.name, error: error.message });
    }
  }

  return { results, errors };
};

/**
 * Delete media file
 */
export const deleteMedia = async (id) => {
  // Get file info first
  const { data: media, error: fetchError } = await supabase
    .from('media')
    .select('filename')
    .eq('id', id)
    .single();

  if (fetchError) {
    throw fetchError;
  }

  // Delete from storage
  const { error: storageError } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([media.filename]);

  if (storageError) {
    console.error('Error deleting from storage:', storageError);
    // Continue to delete from database anyway
  }

  // Delete from database
  const { error: dbError } = await supabase
    .from('media')
    .delete()
    .eq('id', id);

  if (dbError) {
    throw dbError;
  }

  return true;
};

/**
 * Delete multiple media files
 */
export const deleteMultipleMedia = async (ids) => {
  const results = [];
  const errors = [];

  for (const id of ids) {
    try {
      await deleteMedia(id);
      results.push(id);
    } catch (error) {
      errors.push({ id, error: error.message });
    }
  }

  return { results, errors };
};

/**
 * Update media metadata
 */
export const updateMedia = async (id, updates) => {
  const { data, error } = await supabase
    .from('media')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Get media folders
 */
export const getMediaFolders = async () => {
  const { data, error } = await supabase
    .from('media')
    .select('folder')
    .order('folder');

  if (error) {
    throw error;
  }

  // Get unique folders
  const folders = [...new Set(data.map(item => item.folder))];
  return folders;
};

/**
 * Move media to folder
 */
export const moveMediaToFolder = async (id, newFolder) => {
  const { data, error } = await supabase
    .from('media')
    .update({ folder: newFolder })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Search media by name
 */
export const searchMedia = async (searchTerm) => {
  const { data, error } = await supabase
    .from('media')
    .select('*')
    .ilike('original_name', `%${searchTerm}%`)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Get media by type
 */
export const getMediaByType = async (type) => {
  let mimePattern;
  switch (type) {
    case 'image':
      mimePattern = 'image/%';
      break;
    case 'video':
      mimePattern = 'video/%';
      break;
    case 'document':
      mimePattern = 'application/%';
      break;
    default:
      return getMediaFiles();
  }

  const { data, error } = await supabase
    .from('media')
    .select('*')
    .like('mime_type', mimePattern)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data;
};

