/**
 * Admin Layout Component
 * Happy MPM CMS
 * 
 * Supports basePath for standalone/combined mode
 */

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { usePageTracking } from '../../../hooks/usePageTracking';
import {
  LayoutDashboard,
  Image,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Globe,
  Home,
  Monitor,
  Calendar,
  Users,
  FileText,
  Mail,
  Activity,
  Download,
  MessageCircle,
  BookOpen,
  Languages,
  BarChart3,
  Server,
} from 'lucide-react';
import './AdminLayout.css';

// Check mode
const isStandalone = process.env.REACT_APP_MODE === 'admin';
const publicSiteUrl = isStandalone ? 'http://localhost:3000' : '/';

const AdminLayout = ({ children, basePath = '/admin' }) => {
  const { profile, user, signOut, isAdmin } = useAuth();
  
  // Get display name (prefer full_name, fallback to email)
  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'ผู้ใช้';
  
  // Get role display in Thai
  const getRoleDisplay = (role) => {
    switch (role) {
      case 'admin': return 'ผู้ดูแลระบบ';
      case 'editor': return 'ผู้แก้ไข';
      default: return 'ผู้ชม';
    }
  };
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Track page views for admin panel
  usePageTracking({ userType: 'admin', enabled: true });

  // Use basePath for navigation
  const adminPath = isStandalone ? '' : basePath;

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate(`${adminPath}/login`);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const menuItems = [
    {
      path: adminPath || '/',
      label: 'แดชบอร์ด',
      icon: LayoutDashboard,
      exact: true,
    },
    {
      path: '/live-editor',
      label: 'Live Editor',
      icon: Monitor,
    },
    {
      path: `${adminPath}/translations`,
      label: 'จัดการภาษา',
      icon: Languages,
    },
    {
      path: `${adminPath}/calendar-editor`,
      label: 'ปฏิทินกิจกรรม',
      icon: Calendar,
    },
    {
      path: `${adminPath}/news`,
      label: 'จัดการข่าวสาร',
      icon: FileText,
    },
    {
      path: `${adminPath}/inbox`,
      label: 'กล่องข้อความ',
      icon: Mail,
    },
    {
      path: `${adminPath}/chat`,
      label: 'แชทลูกค้า',
      icon: MessageCircle,
    },
    {
      path: `${adminPath}/media`,
      label: 'ไฟล์มีเดีย',
      icon: Image,
    },
    {
      path: `${adminPath}/users`,
      label: 'ผู้ใช้งาน',
      icon: Users,
      adminOnly: true,
    },
    {
      path: `${adminPath}/analytics`,
      label: 'สถิติการเข้าชม',
      icon: BarChart3,
      adminOnly: true,
    },
    {
      path: `${adminPath}/status`,
      label: 'สถานะเว็บไซต์',
      icon: Server,
      adminOnly: true,
    },
    {
      path: `${adminPath}/activity`,
      label: 'ประวัติการใช้งาน',
      icon: Activity,
      adminOnly: true,
    },
    {
      path: `${adminPath}/backup`,
      label: 'สำรองข้อมูล',
      icon: Download,
      adminOnly: true,
    },
    {
      path: `${adminPath}/help`,
      label: 'คู่มือการใช้งาน',
      icon: BookOpen,
    },
  ];

  const isActive = (path, exact = false) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className={`admin-layout ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <Link to={adminPath || '/'} className="sidebar-logo">
            <img src="/logo.png" alt="Happy MPM" />
            {sidebarOpen && <span>Happy MPM CMS</span>}
          </Link>
          <button 
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            // Skip admin-only items for non-admins
            if (item.adminOnly && !isAdmin()) {
              return null;
            }

            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`sidebar-nav-item ${isActive(item.path, item.exact) ? 'active' : ''}`}
              >
                <Icon size={20} />
                {sidebarOpen && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <a 
            href={publicSiteUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="sidebar-nav-item view-site"
          >
            <Globe size={20} />
            {sidebarOpen && <span>ดูเว็บไซต์</span>}
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <div className="admin-main">
        {/* Header */}
        <header className="admin-header">
          <div className="header-left">
            <button 
              className="mobile-menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu size={24} />
            </button>
            <Link to={adminPath || '/'} className="header-home-link">
              <Home size={20} />
              <span>กลับหน้าหลัก</span>
            </Link>
          </div>

          <div className="header-right">
            <div className="user-menu">
              <button 
                className="user-menu-trigger"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
              >
                <div className={`user-avatar ${profile?.role === 'admin' ? 'admin' : profile?.role === 'editor' ? 'editor' : ''}`}>
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt={displayName} />
                  ) : (
                    <span>{displayName.charAt(0).toUpperCase()}</span>
                  )}
                </div>
                {sidebarOpen && (
                  <>
                    <div className="user-info">
                      <span className="user-name">{displayName}</span>
                      <span className={`user-role role-${profile?.role || 'viewer'}`}>
                        {getRoleDisplay(profile?.role)}
                      </span>
                    </div>
                    <ChevronDown size={16} />
                  </>
                )}
              </button>

              {userMenuOpen && (
                <div className="user-dropdown">
                  <div className="dropdown-header">
                    <strong>{displayName}</strong>
                    <small>{user?.email || profile?.email}</small>
                    <span className={`dropdown-role role-${profile?.role || 'viewer'}`}>
                      {getRoleDisplay(profile?.role)}
                    </span>
                  </div>
                  <div className="dropdown-divider"></div>
                  <button onClick={handleSignOut} className="dropdown-item text-danger">
                    <LogOut size={16} />
                    <span>ออกจากระบบ</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="admin-content">
          {children}
        </main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminLayout;

