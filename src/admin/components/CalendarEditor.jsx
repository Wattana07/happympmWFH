/**
 * Calendar Events Editor - Interactive Calendar Style
 * คลิกวันที่ → Popup ขึ้นมา → เพิ่ม/ดู/แก้ไขกิจกรรม
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Calendar, Plus, Edit2, Trash2, Save, X, Clock, MapPin, User,
  ChevronLeft, ChevronRight, Check, AlertCircle, Eye, EyeOff, Image, Upload
} from 'lucide-react';
import { uploadFile } from '../../lib/api/media';
import {
  getCalendarEvents,
  createCalendarEvent,
  updateCalendarEvent,
  deleteCalendarEvent,
  toggleEventActive,
} from '../../services/calendarEvents';
import { logCreate, logUpdate, logDelete } from '../../lib/activityLogger';
import './CalendarEditor.css';

// Categories
const CATEGORIES = [
  'MEET CEO',
  'HQ Phaya Thai, Samut Sakhon, Phitsanulok',
  'Phra Nakhon Si Ayutthaya, Sriracha, Aranyaprathet, Chanthaburi',
  'Chiang Rai, Chiang Mai and Southern Region',
  'Northeastern',
];

const CATEGORY_COLORS = {
  'MEET CEO': { bg: '#fef08a', text: '#713f12', dot: '#eab308' },
  'HQ Phaya Thai, Samut Sakhon, Phitsanulok': { bg: '#bfdbfe', text: '#1e40af', dot: '#3b82f6' },
  'Phra Nakhon Si Ayutthaya, Sriracha, Aranyaprathet, Chanthaburi': { bg: '#e9d5ff', text: '#6b21a8', dot: '#a855f7' },
  'Chiang Rai, Chiang Mai and Southern Region': { bg: '#bbf7d0', text: '#166534', dot: '#22c55e' },
  'Northeastern': { bg: '#fecaca', text: '#7f1d1d', dot: '#ef4444' },
};

const WEEKDAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

const CalendarEditor = () => {
  // Calendar state
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Popup state
  const [selectedDate, setSelectedDate] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const popupRef = useRef(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    category: 'MEET CEO',
    time: '13:00',
    lecturer: '',
    location: '',
    event_name: '',
    details: '',
    image_url: '',
    is_active: true,
  });
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // Load events
  useEffect(() => {
    loadEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMonth, currentYear]);

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        if (!showEventForm) {
          setShowPopup(false);
          setSelectedDate(null);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showEventForm]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const startDate = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-01`;
      const lastDay = new Date(currentYear, currentMonth + 1, 0).getDate();
      const endDate = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${lastDay}`;
      
      const data = await getCalendarEvents({
        startDate,
        endDate,
        activeOnly: false,
      });
      setEvents(data || []);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('ไม่สามารถโหลดข้อมูลได้');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  // Get events for a specific date
  const getEventsForDate = (date) => {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
    return events.filter(e => e.date === dateStr);
  };

  // Generate calendar days
  const generateCalendarDays = () => {
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();
    
    const days = [];
    
    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({ day: daysInPrevMonth - i, isCurrentMonth: false });
    }
    
    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ day: i, isCurrentMonth: true });
    }
    
    // Next month days
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ day: i, isCurrentMonth: false });
    }
    
    return days;
  };

  // Navigate months
  const goToPrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
    setShowPopup(false);
  };

  const goToNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
    setShowPopup(false);
  };

  // Handle date click
  const handleDateClick = (day, isCurrentMonth) => {
    if (!isCurrentMonth) return;
    setSelectedDate(day);
    setShowPopup(true);
    setShowEventForm(false);
    setEditingEvent(null);
  };

  // Open add form
  const handleAddEvent = () => {
    setFormData({
      title: '',
      category: 'MEET CEO',
      time: '13:00',
      lecturer: '',
      location: '',
      event_name: '',
      details: '',
      image_url: '',
      is_active: true,
    });
    setEditingEvent(null);
    setShowEventForm(true);
  };

  // Open edit form
  const handleEditEvent = (event) => {
    setFormData({
      title: event.title || '',
      category: event.category || 'MEET CEO',
      time: event.time?.substring(0, 5) || '13:00',
      lecturer: event.lecturer || '',
      location: event.location || '',
      event_name: event.event_name || '',
      details: event.details || '',
      image_url: event.image_url || '',
      is_active: event.is_active !== false,
    });
    setEditingEvent(event);
    setShowEventForm(true);
  };

  // Handle image upload
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('กรุณาเลือกไฟล์รูปภาพเท่านั้น');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('ไฟล์ต้องมีขนาดไม่เกิน 5MB');
      return;
    }

    try {
      setUploading(true);
      setError(null);
      const result = await uploadFile(file, 'calendar-events', null);
      setFormData({ ...formData, image_url: result.url });
      setSuccess('อัพโหลดรูปสำเร็จ!');
    } catch (err) {
      console.error('Upload error:', err);
      setError('ไม่สามารถอัพโหลดรูปได้');
    } finally {
      setUploading(false);
    }
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title) {
      setError('กรุณากรอกชื่อกิจกรรม');
      return;
    }

    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(selectedDate).padStart(2, '0')}`;

    try {
      setSaving(true);
      setError(null);
      
      if (editingEvent) {
        await updateCalendarEvent(editingEvent.id, { ...formData, date: dateStr });
        logUpdate('event', editingEvent.id, formData.title);
        setSuccess('อัพเดทสำเร็จ!');
      } else {
        const newEvent = await createCalendarEvent({ ...formData, date: dateStr });
        logCreate('event', newEvent?.id, formData.title);
        setSuccess('เพิ่มกิจกรรมสำเร็จ!');
      }
      
      setShowEventForm(false);
      setEditingEvent(null);
      loadEvents();
    } catch (err) {
      console.error(err);
      setError('เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setSaving(false);
      setTimeout(() => setSuccess(null), 3000);
    }
  };

  // Handle delete
  const handleDelete = async (id) => {
    try {
      setSaving(true);
      const eventToDelete = events.find(e => e.id === id);
      await deleteCalendarEvent(id);
      logDelete('event', id, eventToDelete?.title);
      setSuccess('ลบสำเร็จ!');
      setDeleteConfirm(null);
      loadEvents();
    } catch (err) {
      console.error(err);
      setError('ไม่สามารถลบได้');
    } finally {
      setSaving(false);
      setTimeout(() => setSuccess(null), 3000);
    }
  };

  // Handle toggle active
  const handleToggleActive = async (event) => {
    try {
      await toggleEventActive(event.id, !event.is_active);
      loadEvents();
    } catch (err) {
      console.error(err);
      setError('ไม่สามารถเปลี่ยนสถานะได้');
    }
  };

  const isToday = (day) => {
    const today = new Date();
    return day === today.getDate() && 
           currentMonth === today.getMonth() && 
           currentYear === today.getFullYear();
  };

  const days = generateCalendarDays();
  const dateEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  return (
    <div className="calendar-editor-v2">
      {/* Header */}
      <div className="cal-header">
        <div className="cal-title">
          <Calendar size={20} />
          <span>ปฏิทินกิจกรรม</span>
        </div>
        <div className="cal-nav">
          <button onClick={goToPrevMonth}><ChevronLeft size={18} /></button>
          <span className="cal-month-label">
            {MONTHS[currentMonth]} {currentYear + 543}
          </span>
          <button onClick={goToNextMonth}><ChevronRight size={18} /></button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="cal-alert error">
          <AlertCircle size={16} />
          {error}
          <button onClick={() => setError(null)}><X size={14} /></button>
        </div>
      )}
      {success && (
        <div className="cal-alert success">
          <Check size={16} />
          {success}
        </div>
      )}

      {/* Calendar Grid */}
      <div className="cal-grid">
        {/* Weekday headers */}
        {WEEKDAYS.map(day => (
          <div key={day} className="cal-weekday">{day}</div>
        ))}
        
        {/* Days */}
        {days.map((item, index) => {
          const dayEvents = item.isCurrentMonth ? getEventsForDate(item.day) : [];
          const hasEvents = dayEvents.length > 0;
          
          return (
            <div
              key={index}
              className={`cal-day ${!item.isCurrentMonth ? 'other-month' : ''} ${isToday(item.day) && item.isCurrentMonth ? 'today' : ''} ${selectedDate === item.day && item.isCurrentMonth ? 'selected' : ''} ${hasEvents ? 'has-events' : ''}`}
              onClick={() => handleDateClick(item.day, item.isCurrentMonth)}
            >
              <span className="day-number">{item.day}</span>
              {hasEvents && (
                <div className="day-dots">
                  {dayEvents.slice(0, 3).map((ev, i) => {
                    const color = CATEGORY_COLORS[ev.category]?.dot || '#64748b';
                    return (
                      <span 
                        key={i} 
                        className="event-dot" 
                        style={{ backgroundColor: color }}
                        title={ev.title}
                      />
                    );
                  })}
                  {dayEvents.length > 3 && (
                    <span className="more-dots">+{dayEvents.length - 3}</span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="cal-legend">
        {Object.entries(CATEGORY_COLORS).map(([cat, colors]) => (
          <div key={cat} className="legend-item">
            <span className="legend-dot" style={{ backgroundColor: colors.dot }} />
            <span className="legend-text">{cat.split(',')[0]}</span>
          </div>
        ))}
      </div>

      {/* Popup */}
      {showPopup && selectedDate && (
        <div className="cal-popup-overlay">
          <div className="cal-popup" ref={popupRef}>
            <div className="popup-header">
              <h3>
                📅 {selectedDate} {MONTHS[currentMonth]} {currentYear + 543}
              </h3>
              <button className="close-btn" onClick={() => { setShowPopup(false); setShowEventForm(false); }}>
                <X size={18} />
              </button>
            </div>

            {/* Delete Confirmation */}
            {deleteConfirm && (
              <div className="delete-confirm">
                <p>⚠️ ยืนยันลบกิจกรรมนี้?</p>
                <div className="confirm-actions">
                  <button className="btn-cancel" onClick={() => setDeleteConfirm(null)}>ยกเลิก</button>
                  <button className="btn-danger" onClick={() => handleDelete(deleteConfirm)} disabled={saving}>
                    {saving ? 'กำลังลบ...' : 'ลบ'}
                  </button>
                </div>
              </div>
            )}

            {/* Event Form */}
            {showEventForm && !deleteConfirm ? (
              <form className="event-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>ชื่อกิจกรรม *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="เช่น Better Business"
                    autoFocus
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>เวลา</label>
                    <input
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({...formData, time: e.target.value})}
                    />
                  </div>
                  <div className="form-group">
                    <label>หมวดหมู่</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                    >
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat.split(',')[0]}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>วิทยากร</label>
                  <input
                    type="text"
                    value={formData.lecturer}
                    onChange={(e) => setFormData({...formData, lecturer: e.target.value})}
                    placeholder="เช่น Mr. Mick Napawat"
                  />
                </div>

                {/* รูปผู้บรรยาย */}
                <div className="form-group">
                  <label><Image size={14} /> รูปผู้บรรยาย</label>
                  <div className="image-upload-section">
                    {formData.image_url && (
                      <div className="image-preview">
                        <img src={formData.image_url} alt="Lecturer" />
                        <button 
                          type="button" 
                          className="btn-remove-image"
                          onClick={() => setFormData({...formData, image_url: ''})}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}
                    <div className="image-input-row">
                      <input
                        type="text"
                        value={formData.image_url}
                        onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                        placeholder="URL รูปภาพ หรือ อัพโหลด..."
                      />
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImageUpload}
                        accept="image/*"
                        style={{ display: 'none' }}
                      />
                      <button 
                        type="button" 
                        className="btn-upload"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                      >
                        {uploading ? '...' : <Upload size={16} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label>สถานที่</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({...formData, location: e.target.value})}
                    placeholder="เช่น Head office"
                  />
                </div>

                <div className="form-group">
                  <label>รายละเอียด</label>
                  <textarea
                    value={formData.details}
                    onChange={(e) => setFormData({...formData, details: e.target.value})}
                    placeholder="รายละเอียดเพิ่มเติม..."
                    rows={2}
                  />
                </div>

                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                  />
                  <span>เปิดใช้งาน (แสดงบนเว็บไซต์)</span>
                </label>

                <div className="form-actions">
                  <button type="button" className="btn-cancel" onClick={() => setShowEventForm(false)}>
                    ยกเลิก
                  </button>
                  <button type="submit" className="btn-save" disabled={saving}>
                    {saving ? (
                      <>กำลังบันทึก...</>
                    ) : (
                      <>
                        <Save size={16} />
                        {editingEvent ? 'อัพเดท' : 'บันทึก'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : !deleteConfirm && (
              /* Events List */
              <div className="popup-content">
                {dateEvents.length === 0 ? (
                  <div className="no-events">
                    <Calendar size={32} />
                    <p>ไม่มีกิจกรรมในวันนี้</p>
                  </div>
                ) : (
                  <div className="events-list">
                    {dateEvents.map(event => {
                      const catColor = CATEGORY_COLORS[event.category] || { bg: '#f1f5f9', text: '#64748b' };
                      return (
                        <div key={event.id} className={`event-card ${!event.is_active ? 'inactive' : ''}`}>
                          <div className="event-header">
                            <span 
                              className="event-category"
                              style={{ backgroundColor: catColor.bg, color: catColor.text }}
                            >
                              {event.category?.split(',')[0]}
                            </span>
                            <div className="event-actions">
                              <button 
                                className="btn-icon"
                                onClick={() => handleToggleActive(event)}
                                title={event.is_active ? 'ปิดใช้งาน' : 'เปิดใช้งาน'}
                              >
                                {event.is_active ? <Eye size={14} /> : <EyeOff size={14} />}
                              </button>
                              <button 
                                className="btn-icon edit"
                                onClick={() => handleEditEvent(event)}
                                title="แก้ไข"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button 
                                className="btn-icon delete"
                                onClick={() => setDeleteConfirm(event.id)}
                                title="ลบ"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                          <h4 className="event-title">{event.title}</h4>
                          <div className="event-meta">
                            <span><Clock size={12} /> {event.time?.substring(0, 5) || '13:00'}</span>
                            {event.location && <span><MapPin size={12} /> {event.location}</span>}
                          </div>
                          {event.lecturer && (
                            <div className="event-lecturer-section">
                              {event.image_url && (
                                <img 
                                  src={event.image_url} 
                                  alt={event.lecturer}
                                  className="lecturer-image"
                                />
                              )}
                              <div className="event-lecturer">
                                <User size={12} /> {event.lecturer}
                              </div>
                            </div>
                          )}
                          {event.details && (
                            <p className="event-details">{event.details}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <button className="btn-add-event" onClick={handleAddEvent}>
                  <Plus size={18} />
                  เพิ่มกิจกรรม
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {loading && (
        <div className="cal-loading">
          <div className="spinner"></div>
        </div>
      )}
    </div>
  );
};

export default CalendarEditor;
