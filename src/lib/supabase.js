/**
 * Supabase Client Configuration
 * Happy MPM CMS
 */

import { createClient } from '@supabase/supabase-js';

// Get environment variables with fallback
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'https://efysmnckgicgojgskzoj.supabase.co';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'sb_publishable__oSW-E864aWhf63JKWZIHA_VkvKFpta';

// Log for debugging (only in development)
// Suppress warning - fallback values are configured and working

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

// Helper to get current user
export const getCurrentUser = async () => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) {
    console.error('Error getting user:', error);
    return null;
  }
  return user;
};

// Helper to get user profile with role
export const getUserProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  
  if (error) {
    console.error('Error getting profile:', error);
    return null;
  }
  return data;
};

// Auth state change listener
export const onAuthStateChange = (callback) => {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
};

export default supabase;

