/**
 * Activity Log Page
 * Happy MPM CMS
 * 
 * ดูประวัติการแก้ไขของทุกคน
 */

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import {
  Activity,
  Search,
  RefreshCw,
  User,
  Calendar,
  Filter,
  Edit,
  Trash2,
  Plus,
  LogIn,
  LogOut,
  Eye,
  FileText,
  Image,
  Settings,
} from 'lucide-react';
import './ActivityLog.css';

const ActivityLog = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('all');
  const [filterUser, setFilterUser] = useState('all');
  const [users, setUsers] = useState([]);

  // Load activity logs
  const loadLogs = useCallback(async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('activity_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      if (filterAction !== 'all') {
        query = query.eq('action', filterAction);
      }

      if (filterUser !== 'all') {
        query = query.eq('user_id', filterUser);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error loading logs:', error);
        // If table doesn't exist, show empty
        setLogs([]);
      } else {
        setLogs(data || []);
      }

      // Load users for filter
      const { data: usersData } = await supabase
        .from('profiles')
        .select('id, full_name, email');
      
      setUsers(usersData || []);
    } catch (error) {
      console.error('Error:', error);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [filterAction, filterUser]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  // Filter logs by search
  const filteredLogs = logs.filter(log => {
    const searchMatch = 
      log.user_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.entity_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action?.toLowerCase().includes(searchTerm.toLowerCase());
    return searchMatch;
  });

  // Get action icon
  const getActionIcon = (action) => {
    switch (action) {
      case 'create': return <Plus size={16} />;
      case 'update': return <Edit size={16} />;
      case 'delete': return <Trash2 size={16} />;
      case 'login': return <LogIn size={16} />;
      case 'logout': return <LogOut size={16} />;
      case 'view': return <Eye size={16} />;
      case 'reply': return <FileText size={16} />;
      case 'close': return <Trash2 size={16} />;
      case 'export': return <FileText size={16} />;
      default: return <Activity size={16} />;
    }
  };

  // Get action color
  const getActionClass = (action) => {
    switch (action) {
      case 'create': return 'action-create';
      case 'update': return 'action-update';
      case 'delete': return 'action-delete';
      case 'login': return 'action-login';
      case 'logout': return 'action-logout';
      case 'reply': return 'action-create';
      case 'close': return 'action-delete';
      case 'export': return 'action-update';
      default: return 'action-default';
    }
  };

  // Get action label
  const getActionLabel = (action) => {
    switch (action) {
      case 'create': return 'สร้าง';
      case 'update': return 'แก้ไข';
      case 'delete': return 'ลบ';
      case 'login': return 'เข้าสู่ระบบ';
      case 'logout': return 'ออกจากระบบ';
      case 'view': return 'ดู';
      case 'reply': return 'ตอบกลับ';
      case 'close': return 'ปิด';
      case 'export': return 'ส่งออก';
      default: return action;
    }
  };

  // Get entity icon
  const getEntityIcon = (entityType) => {
    switch (entityType) {
      case 'news': return <FileText size={14} />;
      case 'event': return <Calendar size={14} />;
      case 'media': return <Image size={14} />;
      case 'user': return <User size={14} />;
      case 'settings': return <Settings size={14} />;
      case 'chat': return <FileText size={14} />;
      case 'contact_message': return <FileText size={14} />;
      case 'backup': return <Settings size={14} />;
      case 'session': return <User size={14} />;
      default: return <FileText size={14} />;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 1) return 'เมื่อสักครู่';
    if (minutes < 60) return `${minutes} นาทีที่แล้ว`;
    if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
    if (days < 7) return `${days} วันที่แล้ว`;
    
    return date.toLocaleDateString('th-TH', { 
      day: 'numeric', 
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Stats
  const stats = {
    total: logs.length,
    creates: logs.filter(l => l.action === 'create').length,
    updates: logs.filter(l => l.action === 'update').length,
    deletes: logs.filter(l => l.action === 'delete').length,
  };

  if (loading) {
    return (
      <div className="activity-loading">
        <div className="loading-spinner"></div>
        <p>กำลังโหลดประวัติ...</p>
      </div>
    );
  }

  return (
    <div className="activity-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">📝 ประวัติการใช้งาน</h1>
          <p className="page-subtitle">ดูประวัติการแก้ไขของทุกคน • {stats.total} รายการ</p>
        </div>
        <button className="btn btn-secondary" onClick={loadLogs}>
          <RefreshCw size={18} className={loading ? 'spinning' : ''} />
          รีเฟรช
        </button>
      </div>

      {/* Stats */}
      <div className="activity-stats">
        <div className="stat-card">
          <Activity size={20} />
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">ทั้งหมด</span>
        </div>
        <div className="stat-card create">
          <Plus size={20} />
          <span className="stat-value">{stats.creates}</span>
          <span className="stat-label">สร้างใหม่</span>
        </div>
        <div className="stat-card update">
          <Edit size={20} />
          <span className="stat-value">{stats.updates}</span>
          <span className="stat-label">แก้ไข</span>
        </div>
        <div className="stat-card delete">
          <Trash2 size={20} />
          <span className="stat-value">{stats.deletes}</span>
          <span className="stat-label">ลบ</span>
        </div>
      </div>

      {/* Filters */}
      <div className="activity-toolbar">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="ค้นหา..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-group">
          <Filter size={18} />
          <select value={filterAction} onChange={(e) => setFilterAction(e.target.value)}>
            <option value="all">ทุกการกระทำ</option>
            <option value="create">สร้าง</option>
            <option value="update">แก้ไข</option>
            <option value="delete">ลบ</option>
            <option value="login">เข้าสู่ระบบ</option>
          </select>
        </div>

        <div className="filter-group">
          <User size={18} />
          <select value={filterUser} onChange={(e) => setFilterUser(e.target.value)}>
            <option value="all">ทุกคน</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>
                {user.full_name || user.email}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Activity List */}
      <div className="activity-list">
        {filteredLogs.length === 0 ? (
          <div className="empty-state">
            <Activity size={48} />
            <p>ยังไม่มีประวัติการใช้งาน</p>
            <small>ประวัติจะปรากฏเมื่อมีการแก้ไขข้อมูลในระบบ</small>
          </div>
        ) : (
          <div className="timeline">
            {filteredLogs.map((log, index) => (
              <div key={log.id || index} className="timeline-item">
                <div className={`timeline-icon ${getActionClass(log.action)}`}>
                  {getActionIcon(log.action)}
                </div>
                <div className="timeline-content">
                  <div className="timeline-header">
                    <span className="timeline-user">
                      <User size={14} />
                      {log.user_name || log.user_email || 'Unknown'}
                    </span>
                    <span className="timeline-date">{formatDate(log.created_at)}</span>
                  </div>
                  <div className="timeline-action">
                    <span className={`action-badge ${getActionClass(log.action)}`}>
                      {getActionLabel(log.action)}
                    </span>
                    {log.entity_type && (
                      <span className="entity-type">
                        {getEntityIcon(log.entity_type)}
                        {log.entity_type}
                      </span>
                    )}
                    {log.entity_name && (
                      <span className="entity-name">"{log.entity_name}"</span>
                    )}
                  </div>
                  {log.details && (
                    <div className="timeline-details">
                      <pre>{JSON.stringify(log.details, null, 2)}</pre>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ActivityLog;

