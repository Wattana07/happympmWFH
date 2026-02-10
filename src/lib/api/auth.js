/**
 * Authentication API
 * Happy MPM CMS
 */

import { supabase } from '../supabase';

/**
 * Sign in with email and password
 */
export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Sign up new user
 */
export const signUp = async (email, password, fullName) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    throw error;
  }

  // Create profile after signup
  if (data.user) {
    await supabase.from('profiles').insert({
      id: data.user.id,
      email: email,
      full_name: fullName,
      role: 'viewer', // Default role
    });
  }

  return data;
};

/**
 * Sign out current user
 */
export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }
};

/**
 * Get current session
 */
export const getSession = async () => {
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) {
    throw error;
  }
  return session;
};

/**
 * Get current user with profile - Optimized for speed
 */
export const getCurrentUserWithProfile = async () => {
  try {
    // Use getSession() instead of getUser() - faster (uses cached session)
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !session?.user) {
      return null;
    }

    const user = session.user;

    // Fetch profile with timeout (max 2 seconds)
    const profilePromise = supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Profile fetch timeout')), 2000)
    );

    let profile;
    try {
      const { data, error: profileError } = await Promise.race([
        profilePromise,
        timeoutPromise
      ]);

      if (profileError) {
        throw profileError;
      }

      profile = data;
    } catch (err) {
      // If profile doesn't exist or timeout, return user info as fallback
      // Fallback profile (กรณี query profiles ไม่สำเร็จ)
      // หมายเหตุ: ตั้งเป็น viewer เพื่อความปลอดภัย
      // สิทธิ์จริงจะอิงจากข้อมูลในตาราง profiles เมื่อโหลดสำเร็จ
      profile = {
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || '',
        role: 'viewer',
        avatar_url: null
      };
    }

    return { user, profile };
  } catch (error) {
    console.error('Error in getCurrentUserWithProfile:', error);
    return null;
  }
};

/**
 * Update user profile
 */
export const updateProfile = async (userId, updates) => {
  const { data, error } = await supabase
    .from('profiles')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Reset password
 */
export const resetPassword = async (email) => {
  const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/admin/reset-password`,
  });

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Update password
 */
export const updatePassword = async (newPassword) => {
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Check if user has required role
 */
export const hasRole = async (requiredRoles) => {
  const result = await getCurrentUserWithProfile();
  
  if (!result || !result.profile) {
    return false;
  }

  const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
  return roles.includes(result.profile.role);
};

/**
 * Get all users (admin only)
 */
export const getAllUsers = async () => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Update user role (admin only)
 */
export const updateUserRole = async (userId, newRole) => {
  const { data, error } = await supabase
    .from('profiles')
    .update({ role: newRole, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
};

/**
 * Create new user (admin only)
 * Note: This uses Supabase Auth admin functions
 */
export const createUser = async ({ email, password, full_name, role = 'viewer' }) => {
  try {
    // First, sign up the user using regular auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name,
        },
      },
    });

    if (authError) {
      throw authError;
    }

    if (!authData.user) {
      throw new Error('ไม่สามารถสร้างผู้ใช้ได้');
    }

    // Create profile with specified role
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: authData.user.id,
        email: email,
        full_name: full_name,
        role: role,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (profileError) {
      console.error('Error creating profile:', profileError);
      // Return basic info even if profile creation fails
      return {
        id: authData.user.id,
        email: email,
        full_name: full_name,
        role: role,
        created_at: new Date().toISOString(),
      };
    }

    return profile;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

/**
 * Delete user (admin only)
 * Note: This only deletes the profile, not the auth user
 * Full deletion requires admin API access
 */
export const deleteUser = async (userId) => {
  try {
    // Delete profile
    const { error: profileError } = await supabase
      .from('profiles')
      .delete()
      .eq('id', userId);

    if (profileError) {
      throw profileError;
    }

    return true;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};

