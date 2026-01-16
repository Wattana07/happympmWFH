/**
 * Calendar Events Service
 * API functions สำหรับจัดการ Calendar Events
 */

import { supabase } from '../lib/supabase';

// ==================== READ ====================

/**
 * ดึง calendar events ทั้งหมด
 * @param {Object} options - ตัวเลือกการ filter
 * @returns {Promise<Array>}
 */
export const getCalendarEvents = async (options = {}) => {
  const { 
    category = null, 
    startDate = null, 
    endDate = null,
    activeOnly = true 
  } = options;

  let query = supabase
    .from('calendar_events')
    .select('*')
    .order('date', { ascending: true })
    .order('time', { ascending: true });

  if (activeOnly) {
    query = query.eq('is_active', true);
  }

  if (category && category !== 'All') {
    query = query.eq('category', category);
  }

  if (startDate) {
    query = query.gte('date', startDate);
  }

  if (endDate) {
    query = query.lte('date', endDate);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching calendar events:', error);
    throw error;
  }

  return data || [];
};

/**
 * ดึง event เดี่ยวตาม ID
 * @param {number} id 
 * @returns {Promise<Object>}
 */
export const getCalendarEventById = async (id) => {
  const { data, error } = await supabase
    .from('calendar_events')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching calendar event:', error);
    throw error;
  }

  return data;
};

/**
 * ดึง events ตามเดือน
 * @param {number} year 
 * @param {number} month (1-12)
 * @returns {Promise<Array>}
 */
export const getEventsByMonth = async (year, month) => {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const endDate = `${year}-${String(month).padStart(2, '0')}-${lastDay}`;

  return getCalendarEvents({ startDate, endDate });
};

/**
 * ดึง events ตามวัน
 * @param {string} date - YYYY-MM-DD
 * @returns {Promise<Array>}
 */
export const getEventsByDate = async (date) => {
  const { data, error } = await supabase
    .from('calendar_events')
    .select('*')
    .eq('date', date)
    .eq('is_active', true)
    .order('time', { ascending: true });

  if (error) {
    console.error('Error fetching events by date:', error);
    throw error;
  }

  return data || [];
};

// ==================== CREATE ====================

/**
 * สร้าง event ใหม่
 * @param {Object} eventData 
 * @returns {Promise<Object>}
 */
export const createCalendarEvent = async (eventData) => {
  const { data, error } = await supabase
    .from('calendar_events')
    .insert([{
      title: eventData.title,
      category: eventData.category || 'MEET CEO',
      date: eventData.date,
      time: eventData.time || '13:00',
      lecturer: eventData.lecturer || '',
      location: eventData.location || '',
      event_name: eventData.event_name || eventData.title,
      details: eventData.details || '',
      image_url: eventData.image_url || '',
      is_active: eventData.is_active !== false,
    }])
    .select()
    .single();

  if (error) {
    console.error('Error creating calendar event:', error);
    throw error;
  }

  return data;
};

/**
 * สร้างหลาย events พร้อมกัน
 * @param {Array} eventsData 
 * @returns {Promise<Array>}
 */
export const createCalendarEvents = async (eventsData) => {
  const formattedEvents = eventsData.map(event => ({
    title: event.title,
    category: event.category || 'MEET CEO',
    date: event.date,
    time: event.time || '13:00',
    lecturer: event.lecturer || '',
    location: event.location || '',
    event_name: event.event_name || event.title,
    details: event.details || '',
    image_url: event.image_url || '',
    is_active: event.is_active !== false,
  }));

  const { data, error } = await supabase
    .from('calendar_events')
    .insert(formattedEvents)
    .select();

  if (error) {
    console.error('Error creating calendar events:', error);
    throw error;
  }

  return data;
};

// ==================== UPDATE ====================

/**
 * อัพเดท event
 * @param {number} id 
 * @param {Object} updates 
 * @returns {Promise<Object>}
 */
export const updateCalendarEvent = async (id, updates) => {
  const { data, error } = await supabase
    .from('calendar_events')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating calendar event:', error);
    throw error;
  }

  return data;
};

/**
 * Toggle active status
 * @param {number} id 
 * @param {boolean} isActive 
 * @returns {Promise<Object>}
 */
export const toggleEventActive = async (id, isActive) => {
  return updateCalendarEvent(id, { is_active: isActive });
};

// ==================== DELETE ====================

/**
 * ลบ event (hard delete)
 * @param {number} id 
 * @returns {Promise<boolean>}
 */
export const deleteCalendarEvent = async (id) => {
  const { error } = await supabase
    .from('calendar_events')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting calendar event:', error);
    throw error;
  }

  return true;
};

/**
 * Soft delete (set is_active = false)
 * @param {number} id 
 * @returns {Promise<Object>}
 */
export const softDeleteCalendarEvent = async (id) => {
  return toggleEventActive(id, false);
};

// ==================== CATEGORIES ====================

/**
 * ดึง categories ทั้งหมดที่มีใช้งาน
 * @returns {Promise<Array>}
 */
export const getEventCategories = async () => {
  const { data, error } = await supabase
    .from('calendar_events')
    .select('category')
    .eq('is_active', true);

  if (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }

  // Get unique categories
  const categories = [...new Set(data.map(item => item.category))];
  return ['All', ...categories];
};

// ==================== STATS ====================

/**
 * ดึงสถิติ events
 * @returns {Promise<Object>}
 */
export const getEventStats = async () => {
  const { data, error } = await supabase
    .from('calendar_events')
    .select('id, category, date, is_active');

  if (error) {
    console.error('Error fetching event stats:', error);
    throw error;
  }

  const today = new Date().toISOString().split('T')[0];
  const stats = {
    total: data.length,
    active: data.filter(e => e.is_active).length,
    upcoming: data.filter(e => e.date >= today && e.is_active).length,
    past: data.filter(e => e.date < today && e.is_active).length,
    byCategory: {},
  };

  // Count by category
  data.forEach(event => {
    if (!stats.byCategory[event.category]) {
      stats.byCategory[event.category] = 0;
    }
    stats.byCategory[event.category]++;
  });

  return stats;
};

// ==================== HELPER ====================

/**
 * Convert DB event to frontend format
 * @param {Object} dbEvent 
 * @returns {Object}
 */
export const formatEventForFrontend = (dbEvent) => {
  return {
    id: dbEvent.id,
    title: dbEvent.title,
    category: dbEvent.category,
    date: dbEvent.date,
    time: dbEvent.time?.substring(0, 5) || '13:00', // HH:MM format
    lecturer: dbEvent.lecturer || '',
    location: dbEvent.location || '',
    eventName: dbEvent.event_name || dbEvent.title,
    details: dbEvent.details || '',
    imagePreview: dbEvent.image_url || '/images/profile.jpg',
    isActive: dbEvent.is_active,
  };
};

/**
 * Convert multiple events
 * @param {Array} dbEvents 
 * @returns {Array}
 */
export const formatEventsForFrontend = (dbEvents) => {
  return dbEvents.map(formatEventForFrontend);
};

const calendarEventsService = {
  getCalendarEvents,
  getCalendarEventById,
  getEventsByMonth,
  getEventsByDate,
  createCalendarEvent,
  createCalendarEvents,
  updateCalendarEvent,
  toggleEventActive,
  deleteCalendarEvent,
  softDeleteCalendarEvent,
  getEventCategories,
  getEventStats,
  formatEventForFrontend,
  formatEventsForFrontend,
};

export default calendarEventsService;

