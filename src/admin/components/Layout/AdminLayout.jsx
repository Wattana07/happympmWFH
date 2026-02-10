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
  Cloud,
  Code,
  MapPin,
  Link2,
  Award,
  Search,
} from 'lucide-react';
import './AdminLayout.css';

// Check mode
const isStandalone = process.env.REACT_APP_MODE === 'admin';
const publicSiteUrl = isStandalone ? 'http://localhost:3000' : '/';

const AdminLayout = ({ children, basePath = '/admin' }) => {
  const { profile, user, signOut, isAdmin, hasRole } = useAuth();
  
  // Get display name (prefer full_name, fallback to email)
  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'ผู้ใช้';
  
  // Get role display in Thai
  const getRoleDisplay = (role) => {
    switch (role) {
      case 'admin': return 'ผู้ดูแลระบบ';
      case 'editor': return 'ผู้แก้ไข (คอนเทนต์ทั้งหมด)';
      case 'marketing': return 'ทีมการตลาด';
      case 'branch_manager': return 'ผู้ดูแลสาขา';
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
      // dashboard: ทุก role ที่ login เข้าได้
      requiredRoles: ['admin', 'editor', 'marketing', 'branch_manager', 'viewer'],
    },
    {
      path: '/live-editor',
      label: 'Live Editor',
      icon: Monitor,
      // แก้หน้าแรก: editor + marketing + admin
      requiredRoles: ['admin', 'editor', 'marketing'],
    },
    {
      path: `${adminPath}/translations`,
      label: 'จัดการภาษา',
      icon: Languages,
      // แก้ระบบภาษา: admin + editor
      requiredRoles: ['admin', 'editor'],
    },
    {
      path: `${adminPath}/calendar-editor`,
      label: 'ปฏิทินกิจกรรม',
      icon: Calendar,
      requiredRoles: ['admin', 'editor', 'marketing'],
    },
    {
      path: `${adminPath}/branches`,
      label: 'จัดการสาขา',
      icon: MapPin,
      // จัดการสาขา: admin + branch_manager
      requiredRoles: ['admin', 'branch_manager'],
    },
    {
      path: `${adminPath}/footer-links`,
      label: 'ลิงก์ Footer',
      icon: Link2,
      requiredRoles: ['admin', 'editor', 'marketing'],
    },
    {
      path: `${adminPath}/seo`,
      label: 'จัดการ SEO',
      icon: Search,
      requiredRoles: ['admin', 'editor', 'marketing'],
    },
    {
      path: `${adminPath}/news`,
      label: 'จัดการข่าวสาร',
      icon: FileText,
      requiredRoles: ['admin', 'editor', 'marketing'],
    },
    {
      path: `${adminPath}/awards`,
      label: 'จัดการรางวัล',
      icon: Award,
      requiredRoles: ['admin', 'editor', 'marketing'],
    },
    {
      path: `${adminPath}/inbox`,
      label: 'กล่องข้อความ',
      icon: Mail,
      requiredRoles: ['admin', 'editor', 'marketing', 'branch_manager'],
    },
    {
      path: `${adminPath}/chat`,
      label: 'แชทลูกค้า',
      icon: MessageCircle,
      requiredRoles: ['admin', 'editor', 'marketing'],
    },
    {
      path: `${adminPath}/media`,
      label: 'ไฟล์มีเดีย',
      icon: Image,
      requiredRoles: ['admin', 'editor', 'marketing'],
    },
    {
      path: `${adminPath}/users`,
      label: 'ผู้ใช้งาน',
      icon: Users,
      adminOnly: true,
      requiredRoles: ['admin'],
    },
    {
      path: `${adminPath}/analytics`,
      label: 'สถิติการเข้าชม',
      icon: BarChart3,
      adminOnly: true,
      requiredRoles: ['admin'],
    },
    {
      path: `${adminPath}/status`,
      label: 'สถานะเว็บไซต์',
      icon: Server,
      adminOnly: true,
      requiredRoles: ['admin'],
    },
    {
      path: `${adminPath}/api-test`,
      label: 'ทดสอบ API',
      icon: Code,
      adminOnly: true,
      requiredRoles: ['admin'],
    },
    {
      path: `${adminPath}/activity`,
      label: 'ประวัติการใช้งาน',
      icon: Activity,
      adminOnly: true,
      requiredRoles: ['admin'],
    },
    {
      path: `${adminPath}/backup`,
      label: 'สำรองข้อมูล',
      icon: Download,
      adminOnly: true,
      requiredRoles: ['admin'],
    },
    {
      path: `${adminPath}/help`,
      label: 'คู่มือการใช้งาน',
      icon: BookOpen,
      requiredRoles: ['admin', 'editor', 'marketing', 'branch_manager', 'viewer'],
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

            // ถ้ามีการกำหนด requiredRoles ให้ซ่อนเมนูถ้า role ปัจจุบันไม่มีสิทธิ์
            if (item.requiredRoles && !hasRole(item.requiredRoles)) {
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

