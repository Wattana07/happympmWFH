/**
 * Calendar Events API Server
 * Express.js Server สำหรับให้บริการ API ตารางกิจกรรม
 * 
 * วิธีใช้งาน:
 * 1. ติดตั้ง dependencies: npm install express cors dotenv
 * 2. ตั้งค่า environment variables ใน .env
 * 3. รัน: node api/server.js
 */

const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();
const PORT = process.env.API_PORT || 3002;

// Middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  credentials: true
}));
app.use(express.json());

// Initialize Supabase client
const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Error: Missing Supabase credentials in environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// API Key validation middleware (optional)
const validateApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'] || req.query.api_key;
  
  // ถ้าไม่ต้องการใช้ API Key validation ให้ comment ส่วนนี้
  // const validApiKeys = process.env.API_KEYS?.split(',') || [];
  // if (validApiKeys.length > 0 && !validApiKeys.includes(apiKey)) {
  //   return res.status(401).json({
  //     success: false,
  //     error: 'Invalid API Key'
  //   });
  // }
  
  next();
};

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Calendar Events API is running',
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /api/calendar/events
 * ดึง events ทั้งหมด (พร้อม filter options)
 * 
 * Query Parameters:
 * - category: Filter by category (e.g., "MEET CEO")
 * - start_date: Start date (YYYY-MM-DD)
 * - end_date: End date (YYYY-MM-DD)
 * - active_only: true/false (default: true)
 * - limit: Limit number of results (default: 100)
 * - offset: Pagination offset (default: 0)
 */
app.get('/api/calendar/events', validateApiKey, async (req, res) => {
  try {
    const {
      category,
      start_date,
      end_date,
      active_only = 'true',
      limit = 100,
      offset = 0
    } = req.query;

    let query = supabase
      .from('calendar_events')
      .select('*', { count: 'exact' })
      .order('date', { ascending: true })
      .order('time', { ascending: true })
      .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1);

    // Filter by active status
    if (active_only === 'true') {
      query = query.eq('is_active', true);
    }

    // Filter by category
    if (category) {
      query = query.eq('category', category);
    }

    // Filter by date range
    if (start_date) {
      query = query.gte('date', start_date);
    }

    if (end_date) {
      query = query.lte('date', end_date);
    }

    const { data, error, count } = await query;

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      data: data || [],
      pagination: {
        total: count || 0,
        limit: parseInt(limit),
        offset: parseInt(offset),
        has_more: count > parseInt(offset) + parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error'
    });
  }
});

/**
 * GET /api/calendar/events/:id
 * ดึง event เดี่ยวตาม ID
 */
app.get('/api/calendar/events/:id', validateApiKey, async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({
          success: false,
          error: 'Event not found'
        });
      }
      throw error;
    }

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error'
    });
  }
});

/**
 * GET /api/calendar/events/date/:date
 * ดึง events ของวันเฉพาะ (YYYY-MM-DD)
 */
app.get('/api/calendar/events/date/:date', validateApiKey, async (req, res) => {
  try {
    const { date } = req.params;

    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('date', date)
      .eq('is_active', true)
      .order('time', { ascending: true });

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      data: data || []
    });
  } catch (error) {
    console.error('Error fetching events by date:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error'
    });
  }
});

/**
 * GET /api/calendar/events/month/:year/:month
 * ดึง events ของเดือนเฉพาะ
 */
app.get('/api/calendar/events/month/:year/:month', validateApiKey, async (req, res) => {
  try {
    const { year, month } = req.params;
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .gte('date', startDate)
      .lte('date', endDate)
      .eq('is_active', true)
      .order('date', { ascending: true })
      .order('time', { ascending: true });

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      data: data || []
    });
  } catch (error) {
    console.error('Error fetching events by month:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error'
    });
  }
});

/**
 * GET /api/calendar/events/upcoming
 * ดึง events ที่กำลังจะมาถึง (ตั้งแต่วันนี้เป็นต้นไป)
 */
app.get('/api/calendar/events/upcoming', validateApiKey, async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('calendar_events')
      .select('*')
      .gte('date', today)
      .eq('is_active', true)
      .order('date', { ascending: true })
      .order('time', { ascending: true })
      .limit(parseInt(limit));

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      data: data || []
    });
  } catch (error) {
    console.error('Error fetching upcoming events:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error'
    });
  }
});

/**
 * GET /api/calendar/categories
 * ดึงรายการ categories ทั้งหมด
 */
app.get('/api/calendar/categories', validateApiKey, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('calendar_events')
      .select('category')
      .eq('is_active', true);

    if (error) {
      throw error;
    }

    // Get unique categories
    const categories = [...new Set(data.map(item => item.category))];

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error'
    });
  }
});

/**
 * GET /api/calendar/stats
 * ดึงสถิติ events
 */
app.get('/api/calendar/stats', validateApiKey, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('calendar_events')
      .select('id, category, date, is_active');

    if (error) {
      throw error;
    }

    const today = new Date().toISOString().split('T')[0];
    const stats = {
      total: data.length,
      active: data.filter(e => e.is_active).length,
      upcoming: data.filter(e => e.date >= today && e.is_active).length,
      past: data.filter(e => e.date < today && e.is_active).length,
      by_category: {}
    };

    // Count by category
    data.forEach(event => {
      if (!stats.by_category[event.category]) {
        stats.by_category[event.category] = 0;
      }
      stats.by_category[event.category]++;
    });

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Internal server error'
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Calendar Events API Server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`📍 API Base URL: http://localhost:${PORT}/api/calendar`);
});

module.exports = app;

