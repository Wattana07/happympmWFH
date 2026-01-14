/**
 * Analytics Page
 * Happy MPM CMS
 * 
 * ระบบสถิติการเข้าชมเว็บไซต์
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Eye,
  Users,
  Calendar,
  MapPin,
  User,
  RefreshCw,
  TrendingUp,
  Clock,
  Globe,
} from 'lucide-react';
import {
  getAnalyticsStats,
  getTotalPageViews,
  getUniqueVisitors,
  getDailyStats,
  getStatsByProvince,
  getRecentPageViews,
} from '../../lib/api/analytics';
import './Analytics.css';

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('today');
  const [userType, setUserType] = useState(null); // null = all, 'public', 'admin'
  const [provinceLimit, setProvinceLimit] = useState(10); // 5, 10, 20, 50, 77 (all)
  const [recentViewsLimit, setRecentViewsLimit] = useState(50); // 10, 20, 50, 100, 200, 500, 1000
  const [totalViews, setTotalViews] = useState(0);
  const [uniqueVisitors, setUniqueVisitors] = useState(0);
  const [dailyStats, setDailyStats] = useState([]);
  const [provinceStats, setProvinceStats] = useState([]);
  const [recentViews, setRecentViews] = useState([]);

  // Load analytics data
  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      
      // Get period for daily stats (use month for daily chart)
      const dailyPeriod = period === 'all' ? 'year' : period === 'today' ? 'week' : period;
      
      // Load all stats in parallel
      const [total, unique, daily, provinces, recent] = await Promise.all([
        getTotalPageViews({ period, userType }),
        getUniqueVisitors({ period, userType }),
        getDailyStats({ period: dailyPeriod, userType }),
        getStatsByProvince({ period, userType }),
        getRecentPageViews({ limit: recentViewsLimit }),
      ]);

      setTotalViews(total);
      setUniqueVisitors(unique);
      setDailyStats(daily);
      setProvinceStats(provinces);
      setRecentViews(recent);
    } catch (error) {
      console.error('Error loading analytics:', error);
      // Set defaults on error
      setTotalViews(0);
      setUniqueVisitors(0);
      setDailyStats([]);
      setProvinceStats([]);
      setRecentViews([]);
    } finally {
      setLoading(false);
    }
  }, [period, userType, recentViewsLimit]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  // Period options
  const periodOptions = [
    { value: 'today', label: 'วันนี้' },
    { value: 'week', label: 'สัปดาห์' },
    { value: 'month', label: 'เดือน' },
    { value: 'year', label: 'ปี' },
    { value: 'all', label: 'ทั้งหมด' },
  ];

  // User type options
  const userTypeOptions = [
    { value: null, label: 'ทั้งหมด' },
    { value: 'public', label: 'หน้าบ้าน' },
    { value: 'admin', label: 'หลังบ้าน' },
  ];

  // Colors for charts
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316'];

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
  };

  // Format datetime for display
  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', { 
      day: 'numeric', 
      month: 'short', 
      year: '2-digit', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // Thai Provinces List (77 Provinces)
  const THAI_PROVINCES = [
    "กรุงเทพมหานคร", "กระบี่", "กาญจนบุรี", "กาฬสินธุ์", "กำแพงเพชร", "ขอนแก่น", "จันทบุรี", "ฉะเชิงเทรา", "ชลบุรี", "ชัยนาท",
    "ชัยภูมิ", "ชุมพร", "เชียงราย", "เชียงใหม่", "ตรัง", "ตราด", "ตาก", "นครนายก", "นครปฐม", "นครพนม", "นครราชสีมา",
    "นครศรีธรรมราช", "นครสวรรค์", "นนทบุรี", "นราธิวาส", "น่าน", "บึงกาฬ", "บุรีรัมย์", "ปทุมธานี", "ประจวบคีรีขันธ์",
    "ปราจีนบุรี", "ปัตตานี", "พระนครศรีอยุธยา", "พะเยา", "พังงา", "พัทลุง", "พิจิตร", "พิษณุโลก", "เพชรบุรี", "เพชรบูรณ์",
    "แพร่", "ภูเก็ต", "มหาสารคาม", "มุกดาหาร", "แม่ฮ่องสอน", "ยโสธร", "ยะลา", "ร้อยเอ็ด", "ระนอง", "ระยอง", "ราชบุรี",
    "ลพบุรี", "ลำปาง", "ลำพูน", "เลย", "ศรีสะเกษ", "สกลนคร", "สงขลา", "สตูล", "สมุทรปราการ", "สมุทรสงคราม", "สมุทรสาคร",
    "สระแก้ว", "สระบุรี", "สิงห์บุรี", "สุโขทัย", "สุพรรณบุรี", "สุราษฎร์ธานี", "สุรินทร์", "หนองคาย", "หนองบัวลำภู",
    "อ่างทอง", "อำนาจเจริญ", "อุดรธานี", "อุตรดิตถ์", "อุทัยธานี", "อุบลราชธานี"
  ];

  // Process province stats to include all provinces or filter top N
  const getProcessedProvinceStats = () => {
    // Create a map of existing stats
    const statsMap = {};
    provinceStats.forEach(item => {
      if (item.province) statsMap[item.province] = item.count;
    });

    // Merge with all Thai provinces
    let mergedStats = THAI_PROVINCES.map(province => ({
      province,
      count: statsMap[province] || 0
    }));

    // Add "Other/Unknown" if any
    const unknownCount = provinceStats
      .filter(item => !THAI_PROVINCES.includes(item.province))
      .reduce((sum, item) => sum + item.count, 0);
    
    if (unknownCount > 0) {
      mergedStats.push({ province: 'ไม่ระบุ/อื่นๆ', count: unknownCount });
    }

    // Sort by count descending
    mergedStats.sort((a, b) => b.count - a.count);

    // Return top N based on limit
    return mergedStats.slice(0, provinceLimit);
  };

  const displayedProvinceStats = getProcessedProvinceStats();

  if (loading) {
    return (
      <div className="analytics-page">
        <div className="analytics-loading">
          <RefreshCw className="spinner" size={32} />
          <p>กำลังโหลดข้อมูล...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">📊 สถิติการเข้าชม</h1>
          <p className="page-subtitle">ดูสถิติการเข้าชมเว็บไซต์และหลังบ้าน</p>
        </div>
        <button onClick={loadAnalytics} className="refresh-btn">
          <RefreshCw size={18} />
          รีเฟรช
        </button>
      </div>

      {/* Filters */}
      <div className="analytics-filters">
        <div className="filter-group">
          <label>ช่วงเวลา:</label>
          <div className="filter-buttons">
            {periodOptions.map(option => (
              <button
                key={option.value}
                className={`filter-btn ${period === option.value ? 'active' : ''}`}
                onClick={() => setPeriod(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className="filter-group">
          <label>ประเภท:</label>
          <div className="filter-buttons">
            {userTypeOptions.map(option => (
              <button
                key={option.value || 'all'}
                className={`filter-btn ${userType === option.value ? 'active' : ''}`}
                onClick={() => setUserType(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="analytics-stats">
        <div className="stat-card">
          <div className="stat-icon blue">
            <Eye size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{totalViews.toLocaleString()}</div>
            <div className="stat-label">จำนวนการเข้าชม</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">
            <Users size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{uniqueVisitors.toLocaleString()}</div>
            <div className="stat-label">ผู้เข้าชมไม่ซ้ำ</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">
            <TrendingUp size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">
              {dailyStats.length > 0 
                ? Math.round(dailyStats.reduce((sum, item) => sum + item.count, 0) / dailyStats.length).toLocaleString()
                : '0'}
            </div>
            <div className="stat-label">รายวัน (เฉลี่ย)</div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="analytics-charts">
        {/* Daily Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <h3>📈 ยอดเข้าดูตามวัน</h3>
          </div>
          <div className="chart-content">
            {dailyStats.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={formatDate}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => formatDate(value)}
                    formatter={(value) => [value.toLocaleString(), 'จำนวน']}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    name="จำนวนการเข้าชม"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="chart-empty">
                <p>ไม่มีข้อมูลสำหรับช่วงเวลานี้</p>
              </div>
            )}
          </div>
        </div>

        {/* Province Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
              <h3>📍 สถิติตามจังหวัด</h3>
              <select 
                value={provinceLimit} 
                onChange={(e) => setProvinceLimit(Number(e.target.value))}
                className="chart-filter-select"
                style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
              >
                <option value={5}>Top 5 อันดับ</option>
                <option value={10}>Top 10 อันดับ</option>
                <option value={20}>Top 20 อันดับ</option>
                <option value={50}>Top 50 อันดับ</option>
                <option value={78}>แสดงทั้งหมด</option>
              </select>
            </div>
          </div>
          <div className="chart-content">
            <ResponsiveContainer width="100%" height={Math.max(350, provinceLimit * 20)}>
              <BarChart 
                data={displayedProvinceStats} 
                layout="vertical"
                margin={{ top: 20, right: 30, left: 100, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} />
                <YAxis 
                  dataKey="province" 
                  type="category" 
                  width={100}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                  formatter={(value) => [value.toLocaleString(), 'จำนวนเข้าชม']}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar 
                  dataKey="count" 
                  name="จำนวนผู้เข้าชม" 
                  fill="#3b82f6" 
                  radius={[0, 4, 4, 0]} 
                  barSize={20}
                >
                  {displayedProvinceStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Visitors Table */}
      <div className="dashboard-section">
        <div className="chart-title-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: '20px' }}>
          <h2>🌐 การเข้าชมล่าสุด</h2>
          <select 
            value={recentViewsLimit} 
            onChange={(e) => setRecentViewsLimit(Number(e.target.value))}
            className="chart-filter-select"
            style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '14px', cursor: 'pointer' }}
          >
            <option value={10}>แสดง 10 รายการ</option>
            <option value={20}>แสดง 20 รายการ</option>
            <option value={50}>แสดง 50 รายการ</option>
            <option value={100}>แสดง 100 รายการ</option>
            <option value={200}>แสดง 200 รายการ</option>
            <option value={500}>แสดง 500 รายการ</option>
            <option value={1000}>แสดง 1,000 รายการ</option>
          </select>
        </div>
        <div className="recent-visitors-table-container">
          <table className="recent-visitors-table">
            <thead>
              <tr>
                <th>เวลา</th>
                <th>หน้า</th>
                <th>สถานที่</th>
                <th>ประเภท</th>
              </tr>
            </thead>
            <tbody>
              {recentViews.length > 0 ? (
                recentViews.map((view) => (
                  <tr key={view.id}>
                    <td>
                      <div className="visitor-time">
                        <Clock size={14} />
                        <span>{formatDateTime(view.created_at)}</span>
                      </div>
                    </td>
                    <td>{view.page_path}</td>
                    <td>
                      <div className="visitor-location">
                        <Globe size={14} />
                        <span>
                          {view.province ? `${view.province}, ` : ''}
                          {view.country || 'ไม่ระบุ'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={`visitor-type ${view.user_type}`}>
                        {view.user_type === 'admin' ? 'หลังบ้าน' : 'หน้าบ้าน'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center">ไม่พบข้อมูลการเข้าชม</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
