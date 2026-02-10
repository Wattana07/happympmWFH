/**
 * Calendar API Auto Load Page
 * Happy MPM CMS
 * 
 * ดึงหมวดหมู่ทั้งหมดและข้อมูลแต่ละเดือนอัตโนมัติ
 */

import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Download,
  Zap,
  ChevronRight,
  ChevronDown,
  Calendar,
  Globe,
  Search,
  Filter,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  X,
  ExternalLink,
  Users,
  MapPin,
  Power,
  Save,
} from 'lucide-react';
import { createCalendarEvents, getCalendarEvents } from '../../services/calendarEvents';
import './ApiTest.css';

const BASE_URL_PROD = 'https://calendar-api-rho.vercel.app';
const BASE_URL_DEV = 'http://localhost:5173';

const ApiTest = () => {
  const [baseUrl, setBaseUrl] = useState(BASE_URL_PROD);
  const [categories, setCategories] = useState([]);
  const [monthlyData, setMonthlyData] = useState({});
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingMonthly, setLoadingMonthly] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [expandedMonths, setExpandedMonths] = useState({});
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterEmpty, setFilterEmpty] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [lastFullFetch, setLastFullFetch] = useState(null);
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true);
  const [refreshStatus, setRefreshStatus] = useState('idle'); // idle, checking, updated
  const [selectedMonthDetail, setSelectedMonthDetail] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // { success: true/false, message: string }

  // Auto Load: Fetch all categories
  const fetchAllCategories = async () => {
    setLoadingCategories(true);
    setError(null);

    try {
      const url = `${baseUrl}/api/public/events?maxResults=1`;
      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}: ${res.statusText}`);
      }

      // Extract unique categories from calendars
      if (data.calendars && Array.isArray(data.calendars)) {
        const uniqueCategories = [...new Set(
          data.calendars
            .map(cal => cal.category)
            .filter(cat => cat && cat !== 'all')
        )];
        setCategories(uniqueCategories.sort());
        const now = new Date();
        setLastUpdated(now);
        if (!lastFullFetch) {
          setLastFullFetch(now);
        }
      } else if (data.events && Array.isArray(data.events)) {
        // Fallback: extract from events
        const uniqueCategories = [...new Set(
          data.events
            .map(event => event.category)
            .filter(cat => cat)
        )];
        setCategories(uniqueCategories.sort());
        const now2 = new Date();
        setLastUpdated(now2);
        if (!lastFullFetch) {
          setLastFullFetch(now2);
        }
      } else {
        setCategories([]);
      }
    } catch (err) {
      setError({
        message: err.message,
        stack: err.stack,
      });
      setCategories([]);
    } finally {
      setLoadingCategories(false);
    }
  };

  // Auto Load: Fetch monthly data for a category
  const fetchMonthlyDataForCategory = async (category, year) => {
    const months = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const monthlyResults = {};

    setLoadingMonthly(true);

    try {
      // Fetch data for each month in parallel
      const promises = months.map(async (month) => {
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59);
        
        const timeMin = startDate.toISOString();
        const timeMax = endDate.toISOString();

        const params = new URLSearchParams();
        if (category) params.append('category', category);
        params.append('timeMin', timeMin);
        params.append('timeMax', timeMax);
        params.append('maxResults', '1000');

        const url = `${baseUrl}/api/public/events?${params.toString()}`;
        
        try {
          const res = await fetch(url);
          const data = await res.json();

          if (res.ok && data.events) {
            return {
              month,
              year,
              count: data.count || data.events.length,
              events: data.events,
              success: true,
            };
          } else {
            return {
              month,
              year,
              count: 0,
              events: [],
              success: false,
              error: data.error,
            };
          }
        } catch (err) {
          return {
            month,
            year,
            count: 0,
            events: [],
            success: false,
            error: err.message,
          };
        }
      });

      const results = await Promise.all(promises);
      
      // Organize results by month
      results.forEach(result => {
        monthlyResults[result.month] = result;
      });

      setMonthlyData(prev => ({
        ...prev,
        [`${category}_${year}`]: monthlyResults,
      }));
      const now = new Date();
      setLastUpdated(now);
      if (!lastFullFetch) {
        setLastFullFetch(now);
      }
    } catch (err) {
      setError({
        message: `Error fetching monthly data: ${err.message}`,
        stack: err.stack,
      });
    } finally {
      setLoadingMonthly(false);
    }
  };

  // Auto Load: Fetch all monthly data for all categories
  const fetchAllMonthlyData = async () => {
    let catsToFetch = categories;
    
    if (categories.length === 0) {
      // First fetch categories
      setLoadingCategories(true);
      try {
        const url = `${baseUrl}/api/public/events?maxResults=1`;
        const res = await fetch(url);
        const data = await res.json();

        if (res.ok) {
          if (data.calendars && Array.isArray(data.calendars)) {
            catsToFetch = [...new Set(
              data.calendars
                .map(cal => cal.category)
                .filter(cat => cat && cat !== 'all')
            )];
          } else if (data.events && Array.isArray(data.events)) {
            catsToFetch = [...new Set(
              data.events
                .map(event => event.category)
                .filter(cat => cat)
            )];
          }
          setCategories(catsToFetch.sort());
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError({ message: err.message });
      } finally {
        setLoadingCategories(false);
      }
    }

    // Fetch monthly data for all categories
    if (catsToFetch.length > 0) {
      setLoadingMonthly(true);
      // Fetch in batches to avoid overwhelming the API
      for (let i = 0; i < catsToFetch.length; i++) {
        await fetchMonthlyDataForCategory(catsToFetch[i], selectedYear);
        // Small delay between categories
        if (i < catsToFetch.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
      setLoadingMonthly(false);
    }
  };

  // Toggle category expansion
  const toggleCategory = (category) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category],
    }));

    // Auto fetch if not already loaded
    const key = `${category}_${selectedYear}`;
    if (!monthlyData[key] && !loadingMonthly) {
      fetchMonthlyDataForCategory(category, selectedYear);
    }
  };

  // Toggle month expansion
  const toggleMonth = (category, month) => {
    const key = `${category}_${month}`;
    setExpandedMonths(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Open month detail modal
  const openMonthDetail = (category, month, monthData) => {
    setSelectedMonthDetail({
      category,
      month,
      monthName: getMonthName(month),
      year: selectedYear,
      data: monthData,
    });
  };

  // Close month detail modal
  const closeMonthDetail = () => {
    setSelectedMonthDetail(null);
  };

  // Save all events to database
  const saveAllEventsToDatabase = async () => {
    setSaving(true);
    setSaveStatus(null);
    setError(null);

    try {
      // Collect all events from monthlyData
      const allEvents = [];
      
      Object.keys(monthlyData).forEach(key => {
        const monthlyResults = monthlyData[key];
        Object.keys(monthlyResults).forEach(month => {
          const monthData = monthlyResults[month];
          if (monthData.events && Array.isArray(monthData.events)) {
            monthData.events.forEach(event => {
              // Extract date from start.dateTime or start.date
              let eventDate = '';
              if (event.start) {
                if (event.start.dateTime) {
                  eventDate = event.start.dateTime.split('T')[0];
                } else if (event.start.date) {
                  eventDate = event.start.date;
                }
              }
              
              // Extract time from start.dateTime
              let eventTime = '13:00';
              if (event.start && event.start.dateTime) {
                const timeMatch = event.start.dateTime.match(/T(\d{2}):(\d{2})/);
                if (timeMatch) {
                  eventTime = `${timeMatch[1]}:${timeMatch[2]}`;
                }
              } else if (event.start && event.start.date) {
                eventTime = '00:00';
              }

              // Extract category from event or use category from key
              const category = event.category || key.split('_')[0];

              // Extract lecturer/organizer
              let lecturer = '';
              if (event.organizer && event.organizer.email) {
                lecturer = event.organizer.email;
              }

              // Only add if has date
              if (eventDate) {
                allEvents.push({
                  title: event.title || event.summary || '',
                  category: category,
                  date: eventDate,
                  time: eventTime,
                  lecturer: lecturer,
                  location: event.location || '',
                  event_name: event.title || event.summary || '',
                  details: event.description || '',
                  image_url: event.image_url || event.imageUrl || '',
                  is_active: event.status !== 'cancelled',
                });
              }
            });
          }
        });
      });

      if (allEvents.length === 0) {
        setSaveStatus({
          success: false,
          message: 'ไม่มีข้อมูลที่จะบันทึก กรุณาดึงข้อมูลก่อน'
        });
        setSaving(false);
        return;
      }

      // Get existing events to check for duplicates
      const existingEvents = await getCalendarEvents({ activeOnly: false });
      const existingKeys = new Set(
        existingEvents.map(ev => `${ev.date}-${ev.time}-${ev.title}`)
      );

      // Filter out duplicates
      const newEvents = allEvents.filter(ev => {
        const key = `${ev.date}-${ev.time}-${ev.title}`;
        return !existingKeys.has(key);
      });

      if (newEvents.length === 0) {
        setSaveStatus({
          success: true,
          message: `ข้อมูลทั้งหมด ${allEvents.length} รายการมีอยู่ในฐานข้อมูลแล้ว ไม่มีการบันทึกใหม่`
        });
        setSaving(false);
        return;
      }

      // Save in batches of 100
      const batchSize = 100;
      let savedCount = 0;
      let skippedCount = allEvents.length - newEvents.length;

      for (let i = 0; i < newEvents.length; i += batchSize) {
        const batch = newEvents.slice(i, i + batchSize);
        try {
          await createCalendarEvents(batch);
          savedCount += batch.length;
        } catch (err) {
          console.error(`Error saving batch ${i / batchSize + 1}:`, err);
          // Continue with next batch
        }
      }

      setSaveStatus({
        success: true,
        message: `บันทึกสำเร็จ: ${savedCount} รายการใหม่, ข้าม: ${skippedCount} รายการ (ซ้ำ)`
      });

    } catch (err) {
      console.error('Error saving events:', err);
      setSaveStatus({
        success: false,
        message: `เกิดข้อผิดพลาด: ${err.message}`
      });
      setError({
        message: err.message,
        stack: err.stack,
      });
    } finally {
      setSaving(false);
    }
  };

  // Expand/Collapse all categories
  const toggleAllCategories = () => {
    const allExpanded = categories.every(cat => expandedCategories[cat]);
    const newState = {};
    categories.forEach(cat => {
      newState[cat] = !allExpanded;
    });
    setExpandedCategories(newState);
  };

  // Get month name in Thai
  const getMonthName = (month) => {
    const months = [
      'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน',
      'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม',
      'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
    ];
    return months[month - 1] || `เดือน ${month}`;
  };

  // Get filtered categories
  const getFilteredCategories = () => {
    let filtered = categories;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(cat =>
        cat.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter empty categories
    if (filterEmpty) {
      filtered = filtered.filter(cat => {
        const key = `${cat}_${selectedYear}`;
        const data = monthlyData[key];
        if (!data) return false;
        const totalEvents = Object.values(data).reduce(
          (sum, monthData) => sum + (monthData.count || 0),
          0
        );
        return totalEvents > 0;
      });
    }

    return filtered;
  };

  // Calculate total events
  const getTotalEvents = () => {
    return Object.keys(monthlyData).reduce((sum, key) => {
      const data = monthlyData[key];
      return sum + Object.values(data).reduce(
        (s, m) => s + (m.count || 0),
        0
      );
    }, 0);
  };

  // Calculate categories with data
  const getCategoriesWithData = () => {
    return categories.filter(cat => {
      const key = `${cat}_${selectedYear}`;
      return monthlyData[key];
    }).length;
  };

  // Check for new data (compare counts)
  const checkForNewData = async () => {
    if (!autoRefreshEnabled || loadingCategories || loadingMonthly) {
      return;
    }

    setRefreshStatus('checking');

    try {
      // Quick check: fetch one event to get current count
      const url = `${baseUrl}/api/public/events?maxResults=1`;
      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) {
        setRefreshStatus('idle');
        return;
      }

      // Get current total count from API
      const currentTotalCount = data.count || 0;
      
      // Calculate our current total count
      const ourTotalCount = Object.keys(monthlyData).reduce((sum, key) => {
        const data = monthlyData[key];
        return sum + Object.values(data).reduce(
          (s, m) => s + (m.count || 0),
          0
        );
      }, 0);

      // If counts differ, there's new data
      if (currentTotalCount !== ourTotalCount && ourTotalCount > 0) {
        setRefreshStatus('updated');
        // Auto refresh all data
        await fetchAllCategories();
        await fetchAllMonthlyData();
        
        // Show notification
        setTimeout(() => {
          setRefreshStatus('idle');
        }, 3000);
      } else {
        setRefreshStatus('idle');
      }
    } catch (err) {
      console.error('Error checking for new data:', err);
      setRefreshStatus('idle');
    }
  };

  // Auto-load categories when component mounts
  useEffect(() => {
    fetchAllCategories();
  }, [baseUrl]);

  // Auto-refresh: Check every 1 minute
  useEffect(() => {
    if (!autoRefreshEnabled) return;

    const interval = setInterval(() => {
      checkForNewData();
    }, 60000); // 1 minute

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefreshEnabled, baseUrl]);

  // Full refresh: Every 24 hours
  useEffect(() => {
    if (!autoRefreshEnabled) return;

    const checkFullRefresh = () => {
      const now = new Date();
      const lastFetch = lastFullFetch ? new Date(lastFullFetch) : null;

      // If no last fetch or more than 24 hours passed
      if (!lastFetch || (now - lastFetch) >= 24 * 60 * 60 * 1000) {
        fetchAllCategories().then(() => {
          fetchAllMonthlyData().then(() => {
            setLastFullFetch(now);
          });
        });
      }
    };

    // Check immediately
    checkFullRefresh();

    // Check every hour
    const interval = setInterval(checkFullRefresh, 60 * 60 * 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefreshEnabled, lastFullFetch, baseUrl]);

  // Clear error after 5 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const filteredCategories = getFilteredCategories();
  const totalEvents = getTotalEvents();
  const categoriesWithData = getCategoriesWithData();

  return (
    <div className="api-test-auto-load">
      {/* Header */}
      <div className="auto-load-header">
        <div className="header-content">
          <div className="header-title">
            <Calendar size={32} />
            <div>
              <h1>Calendar Events Overview</h1>
              <p>ดูข้อมูล Events แบบอัตโนมัติตามหมวดหมู่และเดือน</p>
            </div>
          </div>
          <div className="header-actions">
            <div className="base-url-selector">
              <Globe size={18} />
              <select 
                value={baseUrl} 
                onChange={(e) => {
                  setBaseUrl(e.target.value);
                  setCategories([]);
                  setMonthlyData({});
                }}
                className="base-url-select"
              >
                <option value={BASE_URL_PROD}>Production</option>
                <option value={BASE_URL_DEV}>Development</option>
              </select>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="summary-stats">
          <div className="stat-box">
            <div className="stat-icon">
              <TrendingUp size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{categories.length}</div>
              <div className="stat-label">หมวดหมู่ทั้งหมด</div>
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-icon">
              <Calendar size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{totalEvents.toLocaleString()}</div>
              <div className="stat-label">Events ทั้งหมด</div>
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-icon">
              <CheckCircle size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{categoriesWithData}</div>
              <div className="stat-label">หมวดหมู่ที่มีข้อมูล</div>
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-icon">
              <Clock size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{selectedYear}</div>
              <div className="stat-label">ปีที่เลือก</div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="auto-load-controls">
          <div className="controls-left">
            <div className="control-group">
              <label>ปีที่ต้องการดู</label>
              <input
                type="number"
                value={selectedYear}
                onChange={(e) => {
                  const year = parseInt(e.target.value) || new Date().getFullYear();
                  setSelectedYear(year);
                  setMonthlyData({});
                  setExpandedCategories({});
                }}
                min="2020"
                max="2030"
                className="year-input"
              />
            </div>
            <button
              className="btn-primary"
              onClick={fetchAllCategories}
              disabled={loadingCategories}
            >
              {loadingCategories ? (
                <>
                  <RefreshCw size={18} className="spinning" />
                  กำลังดึงหมวดหมู่...
                </>
              ) : (
                <>
                  <Download size={18} />
                  ดึงหมวดหมู่
                </>
              )}
            </button>
            <button
              className="btn-primary btn-success"
              onClick={fetchAllMonthlyData}
              disabled={loadingMonthly || categories.length === 0}
            >
              {loadingMonthly ? (
                <>
                  <RefreshCw size={18} className="spinning" />
                  กำลังดึงข้อมูล...
                </>
              ) : (
                <>
                  <Zap size={18} />
                  ดึงข้อมูลทั้งหมด
                </>
              )}
            </button>
            <button
              className="btn-primary"
              onClick={saveAllEventsToDatabase}
              disabled={saving || Object.keys(monthlyData).length === 0}
              style={{
                backgroundColor: saving ? '#94a3b8' : '#3b82f6',
                marginLeft: '10px'
              }}
            >
              {saving ? (
                <>
                  <RefreshCw size={18} className="spinning" />
                  กำลังบันทึก...
                </>
              ) : (
                <>
                  <Save size={18} />
                  บันทึกข้อมูลลงฐานข้อมูล
                </>
              )}
            </button>
          </div>
          <div className="controls-right">
            <div className="search-filter-group">
              <div className="search-box">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="ค้นหาหมวดหมู่..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="search-input"
                />
                {searchQuery && (
                  <button
                    className="clear-search"
                    onClick={() => setSearchQuery('')}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              <label className="filter-checkbox">
                <input
                  type="checkbox"
                  checked={filterEmpty}
                  onChange={(e) => setFilterEmpty(e.target.checked)}
                />
                <Filter size={16} />
                <span>ซ่อนหมวดหมู่ที่ไม่มีข้อมูล</span>
              </label>
            </div>
            {categories.length > 0 && (
              <button
                className="btn-secondary"
                onClick={toggleAllCategories}
              >
                {categories.every(cat => expandedCategories[cat])
                  ? 'ย่อทั้งหมด'
                  : 'ขยายทั้งหมด'}
              </button>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-banner">
            <AlertCircle size={20} />
            <span>{error.message}</span>
            <button onClick={() => setError(null)}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* Save Status Message */}
        {saveStatus && (
          <div className={`status-banner ${saveStatus.success ? 'success' : 'error'}`} style={{
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            backgroundColor: saveStatus.success ? '#d1fae5' : '#fee2e2',
            color: saveStatus.success ? '#065f46' : '#991b1b',
            border: `1px solid ${saveStatus.success ? '#10b981' : '#ef4444'}`
          }}>
            {saveStatus.success ? (
              <CheckCircle size={20} />
            ) : (
              <AlertCircle size={20} />
            )}
            <span>{saveStatus.message}</span>
            <button 
              onClick={() => setSaveStatus(null)}
              style={{
                marginLeft: 'auto',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'inherit'
              }}
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Auto Refresh Status */}
        <div className="auto-refresh-status">
          <div className="refresh-controls">
            <label className="auto-refresh-toggle">
              <input
                type="checkbox"
                checked={autoRefreshEnabled}
                onChange={(e) => setAutoRefreshEnabled(e.target.checked)}
              />
              <span>Auto Refresh</span>
            </label>
            {refreshStatus === 'checking' && (
              <div className="refresh-indicator checking">
                <RefreshCw size={14} className="spinning" />
                <span>กำลังตรวจสอบ...</span>
              </div>
            )}
            {refreshStatus === 'updated' && (
              <div className="refresh-indicator updated">
                <CheckCircle size={14} />
                <span>พบข้อมูลใหม่! กำลังอัพเดท...</span>
              </div>
            )}
          </div>
          {lastUpdated && (
            <div className="last-updated">
              <Clock size={14} />
              <span>
                อัพเดตล่าสุด: {lastUpdated.toLocaleString('th-TH', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          )}
          {lastFullFetch && (
            <div className="last-full-fetch">
              <Clock size={14} />
              <span>
                ดึงข้อมูลเต็มครั้งล่าสุด: {lastFullFetch.toLocaleString('th-TH', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Categories List */}
      <div className="categories-container">
        {loadingCategories && categories.length === 0 ? (
          <div className="loading-state">
            <RefreshCw size={32} className="spinning" />
            <p>กำลังโหลดหมวดหมู่...</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="empty-state">
            <Calendar size={64} />
            <h3>
              {searchQuery || filterEmpty
                ? 'ไม่พบหมวดหมู่ที่ตรงกับเงื่อนไข'
                : 'ยังไม่มีหมวดหมู่'}
            </h3>
            <p>
              {searchQuery || filterEmpty
                ? 'ลองเปลี่ยนคำค้นหาหรือลบตัวกรอง'
                : 'กดปุ่ม "ดึงหมวดหมู่" เพื่อเริ่มต้น'}
            </p>
          </div>
        ) : (
          <div className="categories-grid">
            {filteredCategories.map((category, idx) => {
              const key = `${category}_${selectedYear}`;
              const data = monthlyData[key];
              const isExpanded = expandedCategories[category];
              const totalEvents = data
                ? Object.values(data).reduce(
                    (sum, monthData) => sum + (monthData.count || 0),
                    0
                  )
                : 0;
              const monthsWithEvents = data
                ? Object.values(data).filter(m => m.count > 0).length
                : 0;

              return (
                <div key={idx} className="category-card">
                  <div
                    className="category-header"
                    onClick={() => toggleCategory(category)}
                  >
                    <div className="category-info">
                      <h3>{category}</h3>
                      <div className="category-meta">
                        {data ? (
                          <>
                            <span className="meta-item">
                              {totalEvents.toLocaleString()} events
                            </span>
                            <span className="meta-item">
                              {monthsWithEvents} เดือน
                            </span>
                          </>
                        ) : (
                          <span className="meta-item pending">
                            ยังไม่ได้โหลด
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="category-actions">
                      {isExpanded ? (
                        <ChevronDown size={24} />
                      ) : (
                        <ChevronRight size={24} />
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="category-content">
                      {loadingMonthly && !data ? (
                        <div className="loading-monthly">
                          <RefreshCw size={20} className="spinning" />
                          <span>กำลังโหลดข้อมูล...</span>
                        </div>
                      ) : data ? (
                        <div className="monthly-grid">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(
                            (month) => {
                              const monthData = data[month];
                              if (!monthData) return null;

                              const monthKey = `${category}_${month}`;
                              const isMonthExpanded = expandedMonths[monthKey];
                              
                              return (
                                <div
                                  key={month}
                                  className={`month-card ${
                                    monthData.count > 0
                                      ? 'has-events'
                                      : 'no-events'
                                  }`}
                                >
                                  <div className="month-header">
                                    <span className="month-name">
                                      {getMonthName(month)}
                                    </span>
                                    <span className="month-count">
                                      {monthData.count || 0}
                                    </span>
                                  </div>
                                  {monthData.events &&
                                    monthData.events.length > 0 && (
                                      <>
                                        <div className="month-events-preview">
                                          {monthData.events
                                            .slice(0, isMonthExpanded ? undefined : 3)
                                            .map((event, eventIdx) => (
                                              <div
                                                key={eventIdx}
                                                className="event-preview"
                                                onClick={() => openMonthDetail(category, month, monthData)}
                                              >
                                                <span className="event-title">
                                                  {event.title ||
                                                    event.summary ||
                                                    'No title'}
                                                </span>
                                                {/* แสดงวันที่และเวลา */}
                                                {event.start?.dateTime && (
                                                  <span className="event-date">
                                                    📅 {new Date(
                                                      event.start.dateTime
                                                    ).toLocaleDateString('th-TH', {
                                                      year: 'numeric',
                                                      month: 'long',
                                                      day: 'numeric',
                                                      hour: '2-digit',
                                                      minute: '2-digit',
                                                    })}
                                                  </span>
                                                )}
                                                {event.start?.date && !event.start?.dateTime && (
                                                  <span className="event-date">
                                                    📅 {new Date(
                                                      event.start.date
                                                    ).toLocaleDateString('th-TH', {
                                                      year: 'numeric',
                                                      month: 'long',
                                                      day: 'numeric',
                                                    })} (ทั้งวัน)
                                                  </span>
                                                )}
                                                {event.location && (
                                                  <span className="event-location">
                                                    📍 {event.location}
                                                  </span>
                                                )}
                                              </div>
                                            ))}
                                        </div>
                                        {monthData.events.length > 3 && !isMonthExpanded && (
                                          <div className="month-actions">
                                            <button
                                              className="btn-view-more"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                toggleMonth(category, month);
                                              }}
                                            >
                                              ดูทั้งหมด {monthData.events.length} รายการ
                                            </button>
                                            <button
                                              className="btn-view-detail"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                openMonthDetail(category, month, monthData);
                                              }}
                                            >
                                              ดูรายละเอียด
                                            </button>
                                          </div>
                                        )}
                                        {isMonthExpanded && (
                                          <div className="month-actions">
                                            <button
                                              className="btn-view-less"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                toggleMonth(category, month);
                                              }}
                                            >
                                              ย่อ
                                            </button>
                                            <button
                                              className="btn-view-detail"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                openMonthDetail(category, month, monthData);
                                              }}
                                            >
                                              ดูรายละเอียด
                                            </button>
                                          </div>
                                        )}
                                      </>
                                    )}
                                </div>
                              );
                            }
                          )}
                        </div>
                      ) : (
                        <div className="no-data">
                          <p>ยังไม่ได้ดึงข้อมูล</p>
                          <p className="hint">
                            กำลังโหลดข้อมูลอัตโนมัติ...
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Month Detail Modal */}
      {selectedMonthDetail && (
        <div className="month-detail-modal" onClick={closeMonthDetail}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>{selectedMonthDetail.monthName} {selectedMonthDetail.year}</h2>
                <p className="modal-category">{selectedMonthDetail.category}</p>
                <p className="modal-count">
                  {selectedMonthDetail.data.count || 0} events
                </p>
              </div>
              <button className="modal-close" onClick={closeMonthDetail}>
                <X size={24} />
              </button>
            </div>

            <div className="modal-body">
              {selectedMonthDetail.data.events &&
              selectedMonthDetail.data.events.length > 0 ? (
                <div className="events-list">
                  {selectedMonthDetail.data.events.map((event, idx) => (
                    <div key={idx} className="event-detail-card">
                      <div className="event-detail-header">
                        <h3>{event.title || event.summary || 'No title'}</h3>
                        {event.status && (
                          <span className={`event-status status-${event.status}`}>
                            {event.status}
                          </span>
                        )}
                      </div>

                      <div className="event-detail-info">
                        {/* แสดงวันที่และเวลา - เริ่มต้น */}
                        {event.start?.dateTime && (
                          <div className="info-item">
                            <Calendar size={18} />
                            <div>
                              <strong>วันที่และเวลาเริ่มต้น:</strong>{' '}
                              <span style={{ color: '#0066cc', fontWeight: 'bold' }}>
                                {new Date(event.start.dateTime).toLocaleString('th-TH', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                              {event.start.timeZone && (
                                <span className="timezone">
                                  {' '}({event.start.timeZone})
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                        {event.start?.date && !event.start?.dateTime && (
                          <div className="info-item">
                            <Calendar size={18} />
                            <div>
                              <strong>วันที่เริ่มต้น:</strong>{' '}
                              <span style={{ color: '#0066cc', fontWeight: 'bold' }}>
                                {new Date(event.start.date).toLocaleDateString('th-TH', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                })} (ทั้งวัน)
                              </span>
                            </div>
                          </div>
                        )}

                        {/* แสดงวันที่และเวลา - สิ้นสุด */}
                        {event.end?.dateTime && (
                          <div className="info-item">
                            <Clock size={18} />
                            <div>
                              <strong>วันที่และเวลาสิ้นสุด:</strong>{' '}
                              <span style={{ color: '#0066cc', fontWeight: 'bold' }}>
                                {new Date(event.end.dateTime).toLocaleString('th-TH', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                              {event.end.timeZone && (
                                <span className="timezone">
                                  {' '}({event.end.timeZone})
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                        {event.end?.date && !event.end?.dateTime && (
                          <div className="info-item">
                            <Clock size={18} />
                            <div>
                              <strong>วันที่สิ้นสุด:</strong>{' '}
                              <span style={{ color: '#0066cc', fontWeight: 'bold' }}>
                                {new Date(event.end.date).toLocaleDateString('th-TH', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric',
                                })} (ทั้งวัน)
                              </span>
                            </div>
                          </div>
                        )}

                        {event.location && (
                          <div className="info-item">
                            <Calendar size={18} />
                            <div>
                              <strong>สถานที่:</strong> {event.location}
                            </div>
                          </div>
                        )}

                        {event.description && (
                          <div className="info-item">
                            <div className="info-description">
                              <strong>รายละเอียด:</strong>
                              <p>{event.description}</p>
                            </div>
                          </div>
                        )}

                        {event.organizer && (
                          <div className="info-item">
                            <div>
                              <strong>ผู้จัด:</strong> {event.organizer.email || event.organizer.displayName || 'N/A'}
                            </div>
                          </div>
                        )}

                        {event.attendees && event.attendees.length > 0 && (
                          <div className="info-item">
                            <div>
                              <strong>ผู้เข้าร่วม:</strong> {event.attendees.length} คน
                              <div className="attendees-list">
                                {event.attendees.slice(0, 5).map((attendee, aIdx) => (
                                  <span key={aIdx} className="attendee-tag">
                                    {attendee.email || attendee.displayName || 'N/A'}
                                  </span>
                                ))}
                                {event.attendees.length > 5 && (
                                  <span className="attendee-more">
                                    +{event.attendees.length - 5} คน
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        {event.htmlLink && (
                          <div className="info-item">
                            <a
                              href={event.htmlLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="event-link"
                            >
                              เปิดใน Google Calendar
                            </a>
                          </div>
                        )}

                        {event.conferenceLink && (
                          <div className="info-item">
                            <a
                              href={event.conferenceLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="event-link conference-link"
                            >
                              เข้าร่วมการประชุม
                            </a>
                          </div>
                        )}

                        {event.calendarName && (
                          <div className="info-item">
                            <div>
                              <strong>Calendar:</strong> {event.calendarName}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-events-message">
                  <Calendar size={48} />
                  <p>ไม่มี events ในเดือนนี้</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApiTest;
