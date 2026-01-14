/**
 * Admin Dashboard Page
 * Happy MPM CMS
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import {
  getTotalPageViews,
  getUniqueVisitors,
} from '../../lib/api/analytics';
import {
  Image,
  Eye,
  Clock,
  Shield,
  Edit3,
  UserCheck,
  Mail,
  Monitor,
  Users,
  FileText,
  Calendar,
  TrendingUp,
  RefreshCw,
  BarChart3,
} from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const { profile, user, isAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalViews: 0,
    uniqueVisitors: 0,
    totalUsers: 0,
    totalNews: 0,
    totalEvents: 0,
  });

  // Load dashboard stats
  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoading(true);
        
        // Load all stats in parallel
        const [totalViews, uniqueVisitors, usersCount, newsCount, eventsCount] = await Promise.all([
          getTotalPageViews({ period: 'all' }).catch(() => 0),
          getUniqueVisitors({ period: 'all' }).catch(() => 0),
          supabase.from('profiles').select('id', { count: 'exact', head: true }).then(({ count }) => count || 0).catch(() => 0),
          supabase.from('news').select('id', { count: 'exact', head: true }).then(({ count }) => count || 0).catch(() => 0),
          supabase.from('calendar_events').select('id', { count: 'exact', head: true }).then(({ count }) => count || 0).catch(() => 0),
        ]);

        setStats({
          totalViews: totalViews || 0,
          uniqueVisitors: uniqueVisitors || 0,
          totalUsers: usersCount || 0,
          totalNews: newsCount || 0,
          totalEvents: eventsCount || 0,
        });
      } catch (error) {
        console.error('Error loading dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'สวัสดีตอนเช้า';
    if (hour < 17) return 'สวัสดีตอนบ่าย';
    return 'สวัสดีตอนเย็น';
  };

  // Get role display info
  const getRoleInfo = () => {
    switch (profile?.role) {
      case 'admin':
        return { 
          label: 'ผู้ดูแลระบบ', 
          icon: Shield, 
          color: 'red',
          description: 'เข้าถึงได้ทุกฟีเจอร์'
        };
      case 'editor':
        return { 
          label: 'ผู้แก้ไข', 
          icon: Edit3, 
          color: 'blue',
          description: 'สร้างและแก้ไขเนื้อหา'
        };
      default:
        return { 
          label: 'ผู้ชม', 
          icon: UserCheck, 
          color: 'gray',
          description: 'ดูเนื้อหาอย่างเดียว'
        };
    }
  };

  const roleInfo = getRoleInfo();
  const RoleIcon = roleInfo.icon;

  return (
    <div className="dashboard">
      {/* Welcome Section */}
      <div className="dashboard-welcome">
        <div className="welcome-text">
          <h1>{getGreeting()}, {profile?.full_name || 'ผู้ใช้'}! 👋</h1>
          <p>ยินดีต้อนรับสู่ระบบจัดการเนื้อหา Happy MPM CMS</p>
        </div>
        <Link to="/live-editor" className="btn-primary">
          <Monitor size={20} />
          เปิด Live Editor
        </Link>
      </div>

      {/* User Info Card */}
      <div className="user-info-card">
        <div className="user-info-header">
          <div className="user-avatar-large">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.full_name} />
            ) : (
              <span>{profile?.full_name?.charAt(0) || profile?.email?.charAt(0) || 'U'}</span>
            )}
          </div>
          <div className="user-details">
            <h3>{profile?.full_name || 'ไม่ระบุชื่อ'}</h3>
            <div className="user-email">
              <Mail size={14} />
              <span>{user?.email || profile?.email}</span>
            </div>
          </div>
        </div>
        <div className={`user-role-badge role-${roleInfo.color}`}>
          <RoleIcon size={18} />
          <div className="role-text">
            <span className="role-label">{roleInfo.label}</span>
            <span className="role-description">{roleInfo.description}</span>
          </div>
        </div>
        {isAdmin() && (
          <div className="admin-notice">
            ✨ คุณมีสิทธิ์เข้าถึงทุกฟีเจอร์รวมถึง ผู้ใช้งาน และ ตั้งค่าเว็บไซต์
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <Link to="/admin/analytics" className="stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="stat-icon blue">
            <Eye size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{loading ? '...' : stats.totalViews.toLocaleString()}</div>
            <div className="stat-label">จำนวนการเข้าชม</div>
          </div>
        </Link>
        <Link to="/admin/analytics" className="stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="stat-icon green">
            <Users size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{loading ? '...' : stats.uniqueVisitors.toLocaleString()}</div>
            <div className="stat-label">ผู้เข้าชมไม่ซ้ำ</div>
          </div>
        </Link>
        <Link to="/admin/users" className="stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="stat-icon purple">
            <UserCheck size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{loading ? '...' : stats.totalUsers.toLocaleString()}</div>
            <div className="stat-label">จำนวนผู้ใช้</div>
          </div>
        </Link>
        <Link to="/admin/news" className="stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="stat-icon yellow">
            <FileText size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{loading ? '...' : stats.totalNews.toLocaleString()}</div>
            <div className="stat-label">จำนวนข่าวสาร</div>
          </div>
        </Link>
        <Link to="/admin/calendar-editor" className="stat-card" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="stat-icon blue">
            <Calendar size={24} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{loading ? '...' : stats.totalEvents.toLocaleString()}</div>
            <div className="stat-label">จำนวนกิจกรรม</div>
          </div>
        </Link>
      </div>

      {/* Quick Actions */}
      <div className="dashboard-section">
        <h2>ทางลัด</h2>
        <div className="quick-actions">
          <Link to="/live-editor" className="quick-action-card featured">
            <div className="action-icon">
              <Monitor size={24} />
            </div>
            <span>🎨 Live Editor</span>
          </Link>

          <Link to="/admin/calendar-editor" className="quick-action-card">
            <div className="action-icon">
              <Clock size={24} />
            </div>
            <span>📅 ปฏิทินกิจกรรม</span>
          </Link>

          <Link to="/admin/news" className="quick-action-card">
            <div className="action-icon">
              <Eye size={24} />
            </div>
            <span>📰 จัดการข่าวสาร</span>
          </Link>

          <Link to="/admin/media" className="quick-action-card">
            <div className="action-icon">
              <Image size={24} />
            </div>
            <span>🖼️ ไฟล์มีเดีย</span>
          </Link>

          <a href="/" target="_blank" rel="noopener noreferrer" className="quick-action-card">
            <div className="action-icon">
              <Eye size={24} />
            </div>
            <span>🌐 ดูเว็บไซต์</span>
          </a>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;

