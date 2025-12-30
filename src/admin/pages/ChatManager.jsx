/**
 * Chat Manager Page
 * Happy MPM CMS
 * 
 * หน้าจัดการแชท - ตอบกลับลูกค้าแบบ Realtime
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { logActivity } from '../../lib/activityLogger';
import {
  MessageCircle,
  Send,
  Search,
  RefreshCw,
  User,
  Phone,
  Mail,
  Clock,
  Check,
  X,
  Archive,
  Filter,
  Circle,
} from 'lucide-react';
import './ChatManager.css';

const ChatManager = () => {
  const { profile } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('active');
  const messagesEndRef = useRef(null);
  const sessionChannelRef = useRef(null);
  const messageChannelRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load sessions
  const loadSessions = useCallback(async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('chat_sessions')
        .select('*')
        .order('last_message_at', { ascending: false });

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error loading sessions:', error);
        setSessions([]);
      } else {
        setSessions(data || []);
      }
    } catch (error) {
      console.error('Error:', error);
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  // Initial load and realtime subscription
  useEffect(() => {
    loadSessions();

    // Subscribe to new sessions
    const channel = supabase
      .channel('admin-chat-sessions')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'chat_sessions'
      }, () => {
        console.log('Session update detected');
        loadSessions();
      })
      .subscribe();

    sessionChannelRef.current = channel;

    return () => {
      if (sessionChannelRef.current) {
        supabase.removeChannel(sessionChannelRef.current);
      }
    };
  }, [loadSessions]);

  // Load messages when session selected
  const loadMessages = useCallback(async (sessionId) => {
    if (!sessionId) return;

    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error loading messages:', error);
        return;
      }

      setMessages(data || []);

      // Mark messages as read & reset unread count
      await supabase
        .from('chat_messages')
        .update({ is_read: true })
        .eq('session_id', sessionId)
        .eq('sender_type', 'visitor');

      await supabase
        .from('chat_sessions')
        .update({ unread_count: 0 })
        .eq('session_id', sessionId);

      // Update local state
      setSessions(prev => prev.map(s => 
        s.session_id === sessionId ? { ...s, unread_count: 0 } : s
      ));
    } catch (error) {
      console.error('Error:', error);
    }
  }, []);

  // Subscribe to messages when session selected
  useEffect(() => {
    if (!selectedSession) return;

    loadMessages(selectedSession.session_id);

    // Subscribe to new messages for this session
    const channel = supabase
      .channel(`admin-messages-${selectedSession.session_id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `session_id=eq.${selectedSession.session_id}`
      }, (payload) => {
        console.log('New message:', payload);
        const newMsg = payload.new;
        
        setMessages(prev => {
          if (prev.some(m => m.id === newMsg.id)) return prev;
          return [...prev, newMsg];
        });

        // Mark as read if from visitor
        if (newMsg.sender_type === 'visitor') {
          supabase
            .from('chat_messages')
            .update({ is_read: true })
            .eq('id', newMsg.id);
        }
      })
      .subscribe();

    messageChannelRef.current = channel;

    return () => {
      if (messageChannelRef.current) {
        supabase.removeChannel(messageChannelRef.current);
      }
    };
  }, [selectedSession, loadMessages]);

  // Send message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || !selectedSession) return;

    const messageText = inputMessage.trim();
    setInputMessage('');
    setSending(true);

    try {
      const { error } = await supabase
        .from('chat_messages')
        .insert([{
          session_id: selectedSession.session_id,
          sender_type: 'admin',
          sender_name: profile?.full_name || 'Admin',
          sender_id: profile?.id,
          message: messageText,
          is_read: true,
        }]);

      if (error) {
        console.error('Error sending message:', error);
        alert('ไม่สามารถส่งข้อความได้');
      } else {
        logActivity({
          action: 'reply',
          entityType: 'chat',
          entityId: selectedSession.session_id,
          entityName: `ตอบกลับ ${selectedSession.visitor_name}`,
        });
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setSending(false);
    }
  };

  // Close session
  const handleCloseSession = async (sessionId) => {
    if (!window.confirm('คุณต้องการปิดการสนทนานี้หรือไม่?')) return;

    try {
      const session = sessions.find(s => s.session_id === sessionId);
      await supabase
        .from('chat_sessions')
        .update({ status: 'closed' })
        .eq('session_id', sessionId);

      logActivity({
        action: 'close',
        entityType: 'chat',
        entityId: sessionId,
        entityName: `ปิดการสนทนากับ ${session?.visitor_name}`,
      });

      setSessions(prev => prev.map(s => 
        s.session_id === sessionId ? { ...s, status: 'closed' } : s
      ));

      if (selectedSession?.session_id === sessionId) {
        setSelectedSession(null);
        setMessages([]);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  // Filter sessions
  const filteredSessions = sessions.filter(session => {
    const searchMatch = 
      session.visitor_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.visitor_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      session.visitor_phone?.includes(searchTerm);
    return searchMatch;
  });

  // Stats
  const stats = {
    total: sessions.length,
    active: sessions.filter(s => s.status === 'active').length,
    unread: sessions.reduce((sum, s) => sum + (s.unread_count || 0), 0),
  };

  const getCategoryLabel = (category) => {
    const labels = {
      business: '💼 สมัครธุรกิจ',
      support: '🆘 ฝ่ายสนับสนุน',
      product: '📦 ผลิตภัณฑ์',
      other: '💬 อื่นๆ',
    };
    return labels[category] || category;
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (minutes < 1) return 'เมื่อสักครู่';
    if (minutes < 60) return `${minutes} นาที`;
    if (hours < 24) return `${hours} ชม.`;
    return date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
  };

  if (loading && sessions.length === 0) {
    return (
      <div className="chat-manager-loading">
        <div className="loading-spinner"></div>
        <p>กำลังโหลดการสนทนา...</p>
      </div>
    );
  }

  return (
    <div className="chat-manager">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">💬 จัดการแชท</h1>
          <p className="page-subtitle">
            ตอบกลับลูกค้าแบบ Realtime • {stats.active} สนทนาที่กำลังดำเนินอยู่
            {stats.unread > 0 && <span className="unread-badge">{stats.unread} ยังไม่อ่าน</span>}
          </p>
        </div>
        <button className="btn btn-secondary" onClick={loadSessions}>
          <RefreshCw size={18} className={loading ? 'spinning' : ''} />
          รีเฟรช
        </button>
      </div>

      {/* Main Content */}
      <div className="chat-container">
        {/* Sessions List */}
        <div className="sessions-panel">
          {/* Search & Filter */}
          <div className="sessions-toolbar">
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="ค้นหา..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="filter-tabs">
              <button 
                className={filterStatus === 'active' ? 'active' : ''}
                onClick={() => setFilterStatus('active')}
              >
                กำลังสนทนา
              </button>
              <button 
                className={filterStatus === 'closed' ? 'active' : ''}
                onClick={() => setFilterStatus('closed')}
              >
                ปิดแล้ว
              </button>
              <button 
                className={filterStatus === 'all' ? 'active' : ''}
                onClick={() => setFilterStatus('all')}
              >
                ทั้งหมด
              </button>
            </div>
          </div>

          {/* Sessions List */}
          <div className="sessions-list">
            {filteredSessions.length === 0 ? (
              <div className="empty-state">
                <MessageCircle size={40} />
                <p>ไม่มีการสนทนา</p>
              </div>
            ) : (
              filteredSessions.map(session => (
                <div
                  key={session.session_id}
                  className={`session-item ${selectedSession?.session_id === session.session_id ? 'selected' : ''} ${session.status === 'closed' ? 'closed' : ''}`}
                  onClick={() => setSelectedSession(session)}
                >
                  <div className="session-avatar">
                    <User size={20} />
                    {session.status === 'active' && (
                      <span className="online-dot"></span>
                    )}
                  </div>
                  <div className="session-info">
                    <div className="session-header">
                      <span className="session-name">{session.visitor_name}</span>
                      <span className="session-time">{formatTime(session.last_message_at)}</span>
                    </div>
                    <div className="session-category">{getCategoryLabel(session.category)}</div>
                  </div>
                  {session.unread_count > 0 && (
                    <span className="unread-count">{session.unread_count}</span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Panel */}
        <div className="chat-panel">
          {selectedSession ? (
            <>
              {/* Chat Header */}
              <div className="chat-header">
                <div className="visitor-info">
                  <div className="visitor-avatar">
                    <User size={24} />
                  </div>
                  <div className="visitor-details">
                    <h3>{selectedSession.visitor_name}</h3>
                    <div className="visitor-contact">
                      <span><Mail size={12} /> {selectedSession.visitor_email}</span>
                      <span><Phone size={12} /> {selectedSession.visitor_phone}</span>
                    </div>
                  </div>
                </div>
                <div className="chat-actions">
                  <span className={`status-badge ${selectedSession.status}`}>
                    <Circle size={8} />
                    {selectedSession.status === 'active' ? 'กำลังสนทนา' : 'ปิดแล้ว'}
                  </span>
                  {selectedSession.status === 'active' && (
                    <button 
                      className="btn btn-sm btn-danger"
                      onClick={() => handleCloseSession(selectedSession.session_id)}
                    >
                      <X size={14} />
                      ปิดสนทนา
                    </button>
                  )}
                </div>
              </div>

              {/* Messages */}
              <div className="messages-container">
                {messages.map(msg => (
                  <div 
                    key={msg.id} 
                    className={`message ${msg.sender_type === 'admin' ? 'message-admin' : 'message-visitor'}`}
                  >
                    {msg.sender_type === 'admin' && msg.sender_name && (
                      <div className="message-sender">{msg.sender_name}</div>
                    )}
                    <div className="message-bubble">
                      <p>{msg.message}</p>
                      <span className="message-time">
                        {new Date(msg.created_at).toLocaleTimeString('th-TH', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                        {msg.sender_type === 'visitor' && msg.is_read && ' ✓'}
                      </span>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              {selectedSession.status === 'active' && (
                <form className="message-input-form" onSubmit={handleSendMessage}>
                  <input
                    type="text"
                    placeholder="พิมพ์ข้อความตอบกลับ..."
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    disabled={sending}
                  />
                  <button type="submit" disabled={sending || !inputMessage.trim()}>
                    <Send size={20} />
                  </button>
                </form>
              )}
            </>
          ) : (
            <div className="no-chat-selected">
              <MessageCircle size={60} />
              <h3>เลือกการสนทนา</h3>
              <p>เลือกการสนทนาจากรายการด้านซ้ายเพื่อเริ่มตอบกลับ</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatManager;

