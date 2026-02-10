/**
 * Auth Context
 * Happy MPM CMS
 * 
 * Provides authentication state and methods to admin components
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { getCurrentUserWithProfile } from '../../lib/api/auth';
import { logLogin, logLogout } from '../../lib/activityLogger';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Quick session check - very fast
  const quickSessionCheck = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        // Set default profile immediately for fast UI
        // ตั้งค่าโปรไฟล์เริ่มต้นแบบปลอดภัย (viewer) ระหว่างรอโหลดจากฐานข้อมูล
        setProfile({ 
          id: session.user.id, 
          email: session.user.email,
          full_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
          role: 'viewer' // จะถูกอัปเดตเป็น role จริงจากตาราง profiles ภายหลัง
        });
        return session.user;
      }
      return null;
    } catch (e) {
      console.error('Quick session check failed:', e);
      return null;
    }
  };

  // Fetch full profile in background (non-blocking)
  const fetchFullProfile = async (userId) => {
    try {
      const result = await getCurrentUserWithProfile();
      if (result?.profile) {
        setProfile(result.profile);
      }
    } catch (err) {
      console.warn('Profile fetch failed, using default:', err);
    }
  };

  // Fast initial load - Optimized for speed
  useEffect(() => {
    let isMounted = true;
    
    const initAuth = async () => {
      try {
        // Quick check first with timeout (max 300ms)
        const sessionPromise = quickSessionCheck();
        const timeoutPromise = new Promise(resolve => setTimeout(() => resolve(null), 300));
        
        const sessionUser = await Promise.race([sessionPromise, timeoutPromise]);
        
        if (!isMounted) return;
        
        // Stop loading immediately (don't wait for profile)
        setLoading(false);
        
        // Fetch full profile in background if logged in (non-blocking)
        if (sessionUser) {
          // Use setTimeout to defer profile fetch (non-blocking)
          setTimeout(() => {
            if (isMounted) {
              fetchFullProfile(sessionUser.id);
            }
          }, 100);
        }
      } catch (error) {
        console.error('Auth init error:', error);
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    
    initAuth();

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event);
        
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          if (session?.user) {
            setUser(session.user);
            setProfile({ 
              id: session.user.id, 
              email: session.user.email,
              full_name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
              role: 'admin'
            });
            fetchFullProfile(session.user.id);
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          setProfile(null);
        }
      }
    );

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  // Fetch user and profile (for refresh)
  const fetchUserAndProfile = async () => {
    const sessionUser = await quickSessionCheck();
    if (sessionUser) {
      await fetchFullProfile(sessionUser.id);
    }
  };

  // Sign in
  const signIn = async (email, password) => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      await fetchUserAndProfile();
      
      // Log login activity
      logLogin().catch(console.error);
      
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Sign up
  const signUp = async (email, password, fullName) => {
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) throw error;
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Sign out
  const signOut = async () => {
    setLoading(true);
    
    try {
      // Log logout activity before signing out
      await logLogout().catch(console.error);
      
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      setUser(null);
      setProfile(null);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Reset password
  const resetPassword = async (email) => {
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });

      if (error) throw error;
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Update password
  const updatePassword = async (newPassword) => {
    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Check if user has role
  const hasRole = (roles) => {
    if (!profile) return false;
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes(profile.role);
  };

  // Check if user is admin
  const isAdmin = () => hasRole('admin');

  // Check if userเป็นกลุ่มที่แก้ไขคอนเทนต์ได้ (admin + editor + แผนกต่างๆ)
  const isEditor = () => hasRole(['admin', 'editor', 'marketing', 'branch_manager']);

  // Refresh profile
  const refreshProfile = async () => {
    await fetchUserAndProfile();
  };

  const value = {
    user,
    profile,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    hasRole,
    isAdmin,
    isEditor,
    refreshProfile,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;

