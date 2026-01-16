/**
 * Activity Logger
 * บันทึกประวัติการใช้งานระบบ
 */

import { supabase } from './supabase';

/**
 * Log an activity
 * @param {Object} params
 * @param {string} params.action - create, update, delete, login, logout, view
 * @param {string} params.entityType - news, event, media, user, settings, etc.
 * @param {string} params.entityId - ID of the entity
 * @param {string} params.entityName - Name/title of the entity
 * @param {Object} params.details - Additional details (optional)
 */
export const logActivity = async ({
  action,
  entityType = null,
  entityId = null,
  entityName = null,
  details = null,
}) => {
  try {
    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      console.log('No user logged in, skipping activity log');
      return;
    }

    // Get user profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single();

    // Insert log
    const { error } = await supabase
      .from('activity_logs')
      .insert([{
        user_id: user.id,
        user_email: user.email,
        user_name: profile?.full_name || user.email?.split('@')[0],
        action,
        entity_type: entityType,
        entity_id: entityId,
        entity_name: entityName,
        details,
        created_at: new Date().toISOString(),
      }]);

    if (error) {
      console.error('Error logging activity:', error);
    }
  } catch (error) {
    console.error('Activity logger error:', error);
  }
};

/**
 * Log login activity
 */
export const logLogin = async () => {
  await logActivity({
    action: 'login',
    entityType: 'session',
    entityName: 'เข้าสู่ระบบ',
  });
};

/**
 * Log logout activity
 */
export const logLogout = async () => {
  await logActivity({
    action: 'logout',
    entityType: 'session',
    entityName: 'ออกจากระบบ',
  });
};

/**
 * Log content creation
 */
export const logCreate = async (entityType, entityId, entityName, details = null) => {
  await logActivity({
    action: 'create',
    entityType,
    entityId,
    entityName,
    details,
  });
};

/**
 * Log content update
 */
export const logUpdate = async (entityType, entityId, entityName, details = null) => {
  await logActivity({
    action: 'update',
    entityType,
    entityId,
    entityName,
    details,
  });
};

/**
 * Log content deletion
 */
export const logDelete = async (entityType, entityId, entityName) => {
  await logActivity({
    action: 'delete',
    entityType,
    entityId,
    entityName,
  });
};

const activityLogger = {
  logActivity,
  logLogin,
  logLogout,
  logCreate,
  logUpdate,
  logDelete,
};

export default activityLogger;

