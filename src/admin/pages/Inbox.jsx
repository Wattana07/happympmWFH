/**
 * Inbox Page - Contact Messages
 * Happy MPM CMS
 * 
 * ดูข้อความจากหน้า Contact Us
 */

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { logUpdate, logDelete } from '../../lib/activityLogger';
import {
  Mail,
  MailOpen,
  Search,
  Trash2,
  Archive,
  Reply,
  RefreshCw,
  User,
  Phone,
  Calendar,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  Filter,
} from 'lucide-react';
import './Inbox.css';

const Inbox = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  // Load messages from Supabase
  const loadMessages = useCallback(async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error loading messages:', error);
        setMessages([]);
      } else {
        setMessages(data || []);
      }
    } catch (error) {
      console.error('Error:', error);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  // Update message status
  const updateStatus = async (id, status) => {
    try {
      const msg = messages.find(m => m.id === id);
      const { error } = await supabase
        .from('contact_messages')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
      
      logUpdate('contact_message', id, `ข้อความจาก ${msg?.first_name || msg?.email}`, { status });
      
      setMessages(messages.map(m => 
        m.id === id ? { ...m, status } : m
      ));
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  // Delete message
  const deleteMessage = async (id) => {
    if (!window.confirm('คุณต้องการลบข้อความนี้หรือไม่?')) return;
    
    try {
      const msg = messages.find(m => m.id === id);
      const { error } = await supabase
        .from('contact_messages')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      logDelete('contact_message', id, `ข้อความจาก ${msg?.first_name || msg?.email}`);
      
      setMessages(messages.filter(m => m.id !== id));
      if (selectedMessage?.id === id) setSelectedMessage(null);
    } catch (error) {
      console.error('Error deleting message:', error);
      alert('ไม่สามารถลบข้อความได้');
    }
  };

  // Mark as read when opening
  const openMessage = (message) => {
    setSelectedMessage(message);
    if (message.status === 'unread') {
      updateStatus(message.id, 'read');
    }
  };

  // Filter messages
  const filteredMessages = messages.filter(msg => {
    const searchMatch = 
      msg.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.message?.toLowerCase().includes(searchTerm.toLowerCase());
    return searchMatch;
  });

  // Stats
  const stats = {
    total: messages.length,
    unread: messages.filter(m => m.status === 'unread').length,
    read: messages.filter(m => m.status === 'read').length,
    replied: messages.filter(m => m.status === 'replied').length,
    archived: messages.filter(m => m.status === 'archived').length,
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'เมื่อวาน';
    } else if (days < 7) {
      return `${days} วันที่แล้ว`;
    } else {
      return date.toLocaleDateString('th-TH', { 
        day: 'numeric', 
        month: 'short',
        year: 'numeric'
      });
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'unread': return { label: 'ยังไม่อ่าน', class: 'badge-warning' };
      case 'read': return { label: 'อ่านแล้ว', class: 'badge-info' };
      case 'replied': return { label: 'ตอบแล้ว', class: 'badge-success' };
      case 'archived': return { label: 'เก็บถาวร', class: 'badge-secondary' };
      default: return { label: status, class: 'badge-secondary' };
    }
  };

  if (loading) {
    return (
      <div className="inbox-loading">
        <div className="loading-spinner"></div>
        <p>กำลังโหลดข้อความ...</p>
      </div>
    );
  }

  return (
    <div className="inbox-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">📧 กล่องข้อความ</h1>
          <p className="page-subtitle">ข้อความจากหน้า Contact Us • {stats.total} ข้อความ</p>
        </div>
        <button className="btn btn-secondary" onClick={loadMessages}>
          <RefreshCw size={18} className={loading ? 'spinning' : ''} />
          รีเฟรช
        </button>
      </div>

      {/* Stats */}
      <div className="inbox-stats">
        <div className={`stat-card ${filterStatus === 'all' ? 'active' : ''}`} onClick={() => setFilterStatus('all')}>
          <Mail size={20} />
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">ทั้งหมด</span>
        </div>
        <div className={`stat-card unread ${filterStatus === 'unread' ? 'active' : ''}`} onClick={() => setFilterStatus('unread')}>
          <Mail size={20} />
          <span className="stat-value">{stats.unread}</span>
          <span className="stat-label">ยังไม่อ่าน</span>
        </div>
        <div className={`stat-card read ${filterStatus === 'read' ? 'active' : ''}`} onClick={() => setFilterStatus('read')}>
          <MailOpen size={20} />
          <span className="stat-value">{stats.read}</span>
          <span className="stat-label">อ่านแล้ว</span>
        </div>
        <div className={`stat-card replied ${filterStatus === 'replied' ? 'active' : ''}`} onClick={() => setFilterStatus('replied')}>
          <Reply size={20} />
          <span className="stat-value">{stats.replied}</span>
          <span className="stat-label">ตอบแล้ว</span>
        </div>
      </div>

      {/* Search */}
      <div className="inbox-toolbar">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="ค้นหาข้อความ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Messages List */}
      <div className="messages-container">
        <div className="messages-list">
          {filteredMessages.length === 0 ? (
            <div className="empty-state">
              <Mail size={48} />
              <p>ไม่มีข้อความ</p>
            </div>
          ) : (
            filteredMessages.map(msg => (
              <div 
                key={msg.id} 
                className={`message-item ${msg.status === 'unread' ? 'unread' : ''} ${selectedMessage?.id === msg.id ? 'selected' : ''}`}
                onClick={() => openMessage(msg)}
              >
                <div className="message-avatar">
                  <User size={20} />
                </div>
                <div className="message-content">
                  <div className="message-header">
                    <span className="message-sender">
                      {msg.first_name} {msg.last_name}
                    </span>
                    <span className="message-date">{formatDate(msg.created_at)}</span>
                  </div>
                  <div className="message-email">{msg.email}</div>
                  <div className="message-preview">{msg.message?.substring(0, 100)}...</div>
                </div>
                <span className={`status-badge ${getStatusBadge(msg.status).class}`}>
                  {getStatusBadge(msg.status).label}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Message Detail */}
        {selectedMessage && (
          <div className="message-detail">
            <div className="detail-header">
              <h3>รายละเอียดข้อความ</h3>
              <button className="btn-close" onClick={() => setSelectedMessage(null)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="detail-content">
              <div className="sender-info">
                <div className="sender-avatar">
                  <User size={32} />
                </div>
                <div className="sender-details">
                  <h4>{selectedMessage.first_name} {selectedMessage.last_name}</h4>
                  <div className="sender-contact">
                    <span><Mail size={14} /> {selectedMessage.email}</span>
                    {selectedMessage.phone && <span><Phone size={14} /> {selectedMessage.phone}</span>}
                  </div>
                </div>
              </div>

              <div className="message-meta">
                <span><Calendar size={14} /> {new Date(selectedMessage.created_at).toLocaleString('th-TH')}</span>
                <span className={`status-badge ${getStatusBadge(selectedMessage.status).class}`}>
                  {getStatusBadge(selectedMessage.status).label}
                </span>
              </div>

              <div className="message-body">
                {selectedMessage.message}
              </div>

              <div className="message-actions">
                <a 
                  href={`mailto:${selectedMessage.email}?subject=Re: ข้อความจาก Happy MPM`}
                  className="btn btn-primary"
                  onClick={() => updateStatus(selectedMessage.id, 'replied')}
                >
                  <Reply size={16} />
                  ตอบกลับทางอีเมล
                </a>
                <button 
                  className="btn btn-secondary"
                  onClick={() => updateStatus(selectedMessage.id, 'archived')}
                >
                  <Archive size={16} />
                  เก็บถาวร
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={() => deleteMessage(selectedMessage.id)}
                >
                  <Trash2 size={16} />
                  ลบ
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Inbox;

