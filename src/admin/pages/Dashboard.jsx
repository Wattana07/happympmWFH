/**
 * Admin Dashboard Page
 * Happy MPM CMS
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Image,
  Eye,
  Clock,
  Shield,
  Edit3,
  UserCheck,
  Mail,
  Monitor,
} from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const { profile, user, isAdmin } = useAuth();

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

