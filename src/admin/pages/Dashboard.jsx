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
  MapPin,
  ToggleLeft,
  ToggleRight,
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
  
  // Branch Map Edit Access (ใช้ Supabase database แทน localStorage เพื่อ sync ข้าม domain)
  const [branchMapEditAccess, setBranchMapEditAccess] = useState(false);
  const [loadingEditAccess, setLoadingEditAccess] = useState(true);

  // โหลดค่า edit mode จาก Supabase
  useEffect(() => {
    const loadEditMode = async () => {
      try {
        const { data, error } = await supabase
          .from('branch_map_positions')
          .select('edit_mode_enabled')
          .eq('id', '00000000-0000-0000-0000-000000000000')
          .single();

        if (error) {
          console.warn('Error loading edit mode:', error);
          setBranchMapEditAccess(false);
        } else {
          setBranchMapEditAccess(data?.edit_mode_enabled || false);
        }
      } catch (err) {
        console.error('Error in loadEditMode:', err);
        setBranchMapEditAccess(false);
      } finally {
        setLoadingEditAccess(false);
      }
    };

    loadEditMode();
  }, []);

  const toggleBranchMapEditAccess = async () => {
    const newValue = !branchMapEditAccess;
    
    try {
      // บันทึกค่าไป Supabase database (ใช้ได้ข้าม domain)
      const { error } = await supabase
        .from('branch_map_positions')
        .update({ edit_mode_enabled: newValue })
        .eq('id', '00000000-0000-0000-0000-000000000000');

      if (error) {
        console.error('Error updating edit mode:', error);
        alert('เกิดข้อผิดพลาดในการบันทึกการตั้งค่า: ' + error.message);
        return;
      }

      setBranchMapEditAccess(newValue);
      console.log(newValue ? '✅ เปิดโหมดแก้ไขแผนที่สาขา - saved to database' : '❌ ปิดโหมดแก้ไขแผนที่สาขา - saved to database');
      
      // Show success message with instructions
      if (newValue) {
        alert('✅ เปิดโหมดแก้ไขแผนที่สาขาแล้ว\n\n' +
              'วิธีใช้งาน:\n' +
              '1. ไปที่หน้าสาขา (Public)\n' +
              '2. หรือใช้ URL: /branches?edit=true\n' +
              '3. กด Ctrl+Shift+E ในหน้าสาขา\n\n' +
              'ปุ่มแก้ไขจะแสดงขึ้นมาอัตโนมัติ\n\n' +
              '⚠️ ค่านี้ถูกบันทึกในฐานข้อมูล ใช้ได้ข้าม domain');
      } else {
        alert('❌ ปิดโหมดแก้ไขแผนที่สาขาแล้ว');
      }
    } catch (err) {
      console.error('Failed to save branch map edit access:', err);
      alert('เกิดข้อผิดพลาดในการบันทึกการตั้งค่า: ' + err.message);
    }
  };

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
          supabase.from('news').select('id', { count: 'exact', head: true }).then(({ count }) => count || 0).catch((err) => {
            // Table might not exist, return 0
            if (err.code === 'PGRST116' || err.message?.includes('404')) {
              return 0;
            }
            console.warn('Error loading news count:', err);
            return 0;
          }),
          supabase.from('calendar_events').select('id', { count: 'exact', head: true }).then(({ count }) => count || 0).catch((err) => {
            // Table might not exist, return 0
            if (err.code === 'PGRST116' || err.message?.includes('404')) {
              return 0;
            }
            console.warn('Error loading events count:', err);
            return 0;
          }),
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

          <Link to="/admin/completed-trips" className="quick-action-card">
            <div className="action-icon">
              <Calendar size={24} />
            </div>
            <span>✈️ จัดการทัวร์จบทริป</span>
          </Link>

          <a href="/" target="_blank" rel="noopener noreferrer" className="quick-action-card">
            <div className="action-icon">
              <Eye size={24} />
            </div>
            <span>🌐 ดูเว็บไซต์</span>
          </a>
        </div>
      </div>

      {/* Branch Map Editor Section */}
      {isAdmin() && (
        <div className="dashboard-section">
          <h2>🗺️ จัดการแผนที่สาขา</h2>
          <div className="branch-map-control" style={{
            background: '#f8fafc',
            borderRadius: '12px',
            padding: '20px',
            border: '1px solid #e2e8f0'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '15px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: branchMapEditAccess ? '#dcfce7' : '#fee2e2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <MapPin size={24} color={branchMapEditAccess ? '#16a34a' : '#dc2626'} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '600' }}>
                    โหมดแก้ไขแผนที่สาขา
                  </h3>
                  <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#64748b' }}>
                    {branchMapEditAccess 
                      ? '✅ เปิดใช้งานอยู่ - สามารถแก้ไขตำแหน่งหมุดได้' 
                      : '❌ ปิดใช้งาน - ผู้ใช้ทั่วไปจะไม่เห็นปุ่มแก้ไข'}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button
                  onClick={toggleBranchMapEditAccess}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: 'none',
                    background: branchMapEditAccess ? '#dc2626' : '#16a34a',
                    color: '#ffffff',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  {branchMapEditAccess ? (
                    <>
                      <ToggleRight size={20} />
                      ปิดโหมดแก้ไข
                    </>
                  ) : (
                    <>
                      <ToggleLeft size={20} />
                      เปิดโหมดแก้ไข
                    </>
                  )}
                </button>
                <a
                  href="/branches?edit=true"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '10px 20px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    color: '#1d4ed8',
                    fontWeight: '600',
                    textDecoration: 'none',
                    cursor: 'pointer'
                  }}
                  onClick={(e) => {
                    // Also set localStorage before navigating
                    if (branchMapEditAccess) {
                      try {
                        localStorage.setItem('branchMapEditAccess', 'true');
                      } catch (err) {
                        console.warn('Failed to set localStorage:', err);
                      }
                    }
                  }}
                >
                  <Eye size={20} />
                  ดูหน้าสาขา (พร้อมโหมดแก้ไข)
                </a>
              </div>
            </div>
            <div style={{
              marginTop: '15px',
              padding: '12px',
              background: '#eff6ff',
              borderRadius: '8px',
              fontSize: '13px',
              color: '#1e40af'
            }}>
              <strong>💡 คำแนะนำ:</strong> เมื่อเปิดโหมดแก้ไข จะสามารถ:
              <ul style={{ margin: '8px 0 0', paddingLeft: '20px' }}>
                <li>ลากหมุดเพื่อปรับตำแหน่งบนแผนที่</li>
                <li>เพิ่ม/ลบจุดหักมุมของเส้น</li>
                <li>ปรับตำแหน่งชื่อสาขาบนเส้น</li>
                <li>เปลี่ยนสีจังหวัดได้</li>
              </ul>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;

