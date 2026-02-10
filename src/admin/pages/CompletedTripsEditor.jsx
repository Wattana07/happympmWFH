/**
 * Completed Trips Editor (จัดการทัวร์จบทริป)
 * Happy MPM CMS
 * 
 * จัดการทัวร์จบทริป (Travel Rewards Completed Trips)
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import {
  Plus,
  Trash2,
  Upload,
  Edit,
  Eye,
  EyeOff,
  Calendar,
  Save,
  X,
  RefreshCw,
  Image as ImageIcon,
} from 'lucide-react';
import './CompletedTripsEditor.css';

const CompletedTripsEditor = () => {
  const { user, isAdmin } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [availableYears, setAvailableYears] = useState([]);
  const [editingTrip, setEditingTrip] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadingTripId, setUploadingTripId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title_th: '',
    title_en: '',
    title_id: '',
    title_ms: '',
    title_ar: '',
    description_th: '',
    description_en: '',
    description_id: '',
    description_ms: '',
    description_ar: '',
    destination_th: '',
    destination_en: '',
    destination_id: '',
    destination_ms: '',
    destination_ar: '',
    image_url: '',
    year: new Date().getFullYear(),
    trip_date: '',
    is_active: true,
  });

  // Load trips from database
  const loadTrips = async () => {
    try {
      setLoading(true);
      
      // Check session (Supabase will auto-refresh token if needed)
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) {
        console.error('Session error:', sessionError);
        throw new Error('Session error: ' + sessionError.message);
      }
      
      if (!session) {
        console.error('No session found');
        throw new Error('กรุณาเข้าสู่ระบบก่อน');
      }
      
      const { data, error } = await supabase
        .from('completed_trips')
        .select('*')
        .order('year', { ascending: false })
        .order('trip_date', { ascending: false });

      if (error) {
        console.error('Query error:', error);
        throw error;
      }

      setTrips(data || []);
      
      // Extract unique years
      const years = [...new Set((data || []).map(trip => trip.year))].sort((a, b) => b - a);
      setAvailableYears(years.length > 0 ? years : [new Date().getFullYear()]);
      
      if (years.length > 0 && !years.includes(selectedYear)) {
        setSelectedYear(years[0]);
      }
    } catch (error) {
      console.error('Error loading trips:', error);
      alert('เกิดข้อผิดพลาดในการโหลดข้อมูล: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && isAdmin()) {
      loadTrips();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]); // Only depend on user, not isAdmin (function reference changes)

  // Filter trips by year
  const filteredTrips = trips.filter(trip => trip.year === selectedYear);

  // Handle image upload
  const handleImageUpload = async (tripId, file) => {
    if (!file) return;

    try {
      setIsUploading(true);
      setUploadingTripId(tripId);

      const fileExt = file.name.split('.').pop();
      const fileName = `completed-trips/${tripId || 'new'}-${Date.now()}.${fileExt}`;
      const filePath = `public/${fileName}`;

      // Upload to Supabase Storage (use 'media' bucket like other admin pages)
      const { error: uploadError } = await supabase.storage
        .from('media')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('media')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('เกิดข้อผิดพลาดในการอัพโหลดรูปภาพ: ' + error.message);
      return null;
    } finally {
      setIsUploading(false);
      setUploadingTripId(null);
    }
  };

  // Handle save (create or update)
  const handleSave = async () => {
    try {
      let imageUrl = formData.image_url;

      // Upload image if it's a file
      if (formData.image_url instanceof File) {
        imageUrl = await handleImageUpload(editingTrip?.id || null, formData.image_url);
        if (!imageUrl) return;
      }

      const tripData = {
        ...formData,
        image_url: imageUrl,
        year: parseInt(formData.year),
        trip_date: formData.trip_date || null,
      };

      if (editingTrip) {
        // Update existing trip
        const { error } = await supabase
          .from('completed_trips')
          .update(tripData)
          .eq('id', editingTrip.id);

        if (error) throw error;
        alert('อัพเดททริปสำเร็จ!');
      } else {
        // Create new trip
        const { error } = await supabase
          .from('completed_trips')
          .insert([tripData]);

        if (error) throw error;
        alert('เพิ่มทริปสำเร็จ!');
      }

      // Reset form
      resetForm();
      loadTrips();
    } catch (error) {
      console.error('Error saving trip:', error);
      alert('เกิดข้อผิดพลาดในการบันทึก: ' + error.message);
    }
  };

  // Handle delete
  const handleDelete = async (tripId) => {
    if (!window.confirm('คุณแน่ใจหรือไม่ว่าต้องการลบทริปนี้?')) return;

    try {
      const { error } = await supabase
        .from('completed_trips')
        .delete()
        .eq('id', tripId);

      if (error) throw error;
      alert('ลบทริปสำเร็จ!');
      loadTrips();
    } catch (error) {
      console.error('Error deleting trip:', error);
      alert('เกิดข้อผิดพลาดในการลบ: ' + error.message);
    }
  };

  // Handle edit
  const handleEdit = (trip) => {
    setEditingTrip(trip);
    setFormData({
      title_th: trip.title_th || '',
      title_en: trip.title_en || '',
      title_id: trip.title_id || '',
      title_ms: trip.title_ms || '',
      title_ar: trip.title_ar || '',
      description_th: trip.description_th || '',
      description_en: trip.description_en || '',
      description_id: trip.description_id || '',
      description_ms: trip.description_ms || '',
      description_ar: trip.description_ar || '',
      destination_th: trip.destination_th || '',
      destination_en: trip.destination_en || '',
      destination_id: trip.destination_id || '',
      destination_ms: trip.destination_ms || '',
      destination_ar: trip.destination_ar || '',
      image_url: trip.image_url || '',
      year: trip.year || new Date().getFullYear(),
      trip_date: trip.trip_date || '',
      is_active: trip.is_active !== false,
    });
    setShowAddForm(true);
  };

  // Reset form
  const resetForm = () => {
    setEditingTrip(null);
    setFormData({
      title_th: '',
      title_en: '',
      title_id: '',
      title_ms: '',
      title_ar: '',
      description_th: '',
      description_en: '',
      description_id: '',
      description_ms: '',
      description_ar: '',
      destination_th: '',
      destination_en: '',
      destination_id: '',
      destination_ms: '',
      destination_ar: '',
      image_url: '',
      year: new Date().getFullYear(),
      trip_date: '',
      is_active: true,
    });
    setShowAddForm(false);
  };

  // Toggle active status
  const handleToggleActive = async (trip) => {
    try {
      const { error } = await supabase
        .from('completed_trips')
        .update({ is_active: !trip.is_active })
        .eq('id', trip.id);

      if (error) throw error;
      loadTrips();
    } catch (error) {
      console.error('Error toggling active:', error);
      alert('เกิดข้อผิดพลาด: ' + error.message);
    }
  };

  if (!user || !isAdmin()) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <p>คุณไม่มีสิทธิ์เข้าถึงหน้านี้</p>
      </div>
    );
  }

  return (
    <div className="completed-trips-editor">
      <div className="editor-header">
        <h1>🗺️ จัดการทัวร์จบทริป (Completed Trips)</h1>
        <div className="header-actions">
          <button
            className="btn-primary"
            onClick={() => {
              resetForm();
              setShowAddForm(true);
            }}
          >
            <Plus size={18} />
            เพิ่มทริปใหม่
          </button>
          <button className="btn-secondary" onClick={loadTrips}>
            <RefreshCw size={18} />
            รีเฟรช
          </button>
        </div>
      </div>

      {/* Year Filter */}
      <div className="year-filter">
        <label>เลือกปี:</label>
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(parseInt(e.target.value))}
          className="year-select"
        >
          {availableYears.map(year => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>
        <span className="trip-count">
          ({filteredTrips.length} ทริป)
        </span>
      </div>

      {/* Add/Edit Form */}
      {showAddForm && (
        <div className="trip-form-modal">
          <div className="trip-form-content">
            <div className="form-header">
              <h2>{editingTrip ? 'แก้ไขทริป' : 'เพิ่มทริปใหม่'}</h2>
              <button className="close-btn" onClick={resetForm}>
                <X size={20} />
              </button>
            </div>

            <div className="form-grid">
              {/* Thai */}
              <div className="form-section">
                <h3>🇹🇭 ภาษาไทย</h3>
                <div className="form-group">
                  <label>ชื่อทริป (TH) *</label>
                  <input
                    type="text"
                    value={formData.title_th}
                    onChange={(e) => setFormData({ ...formData, title_th: e.target.value })}
                    placeholder="เช่น HAPPY MPM GLOBAL BUSINESS SEMINAR 2025"
                  />
                </div>
                <div className="form-group">
                  <label>คำอธิบาย (TH)</label>
                  <textarea
                    value={formData.description_th}
                    onChange={(e) => setFormData({ ...formData, description_th: e.target.value })}
                    placeholder="คำอธิบายทริป..."
                    rows={3}
                  />
                </div>
                <div className="form-group">
                  <label>จุดหมายปลายทาง (TH)</label>
                  <input
                    type="text"
                    value={formData.destination_th}
                    onChange={(e) => setFormData({ ...formData, destination_th: e.target.value })}
                    placeholder="เช่น 🇨🇭 สวิตเซอร์แลนด์ & 🇦🇹 ออสเตรีย"
                  />
                </div>
              </div>

              {/* English */}
              <div className="form-section">
                <h3>🇬🇧 English</h3>
                <div className="form-group">
                  <label>Trip Title (EN)</label>
                  <input
                    type="text"
                    value={formData.title_en}
                    onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
                    placeholder="e.g. HAPPY MPM GLOBAL BUSINESS SEMINAR 2025"
                  />
                </div>
                <div className="form-group">
                  <label>Description (EN)</label>
                  <textarea
                    value={formData.description_en}
                    onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                    placeholder="Trip description..."
                    rows={3}
                  />
                </div>
                <div className="form-group">
                  <label>Destination (EN)</label>
                  <input
                    type="text"
                    value={formData.destination_en}
                    onChange={(e) => setFormData({ ...formData, destination_en: e.target.value })}
                    placeholder="e.g. 🇨🇭 Switzerland & 🇦🇹 Austria"
                  />
                </div>
              </div>
            </div>

            {/* Common Fields */}
            <div className="form-common">
              <div className="form-group">
                <label>รูปภาพ</label>
                {formData.image_url && !(formData.image_url instanceof File) && (
                  <div className="image-preview">
                    <img src={formData.image_url} alt="Preview" />
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setFormData({ ...formData, image_url: file });
                    }
                  }}
                />
                <small>หรือใส่ URL รูปภาพ:</small>
                <input
                  type="text"
                  value={typeof formData.image_url === 'string' ? formData.image_url : ''}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>ปี *</label>
                  <input
                    type="number"
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) || new Date().getFullYear() })}
                    min="2000"
                    max="2100"
                  />
                </div>
                <div className="form-group">
                  <label>วันที่ไปทริป</label>
                  <input
                    type="date"
                    value={formData.trip_date}
                    onChange={(e) => setFormData({ ...formData, trip_date: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    />
                    แสดงผล
                  </label>
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button className="btn-primary" onClick={handleSave} disabled={isUploading || !formData.title_th}>
                <Save size={18} />
                {isUploading ? 'กำลังบันทึก...' : 'บันทึก'}
              </button>
              <button className="btn-secondary" onClick={resetForm}>
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Trips List */}
      {loading ? (
        <div className="loading">กำลังโหลด...</div>
      ) : (
        <div className="trips-list">
          {filteredTrips.length === 0 ? (
            <div className="empty-state">
              <p>ยังไม่มีทริปในปี {selectedYear}</p>
              <button className="btn-primary" onClick={() => {
                resetForm();
                setFormData({ ...formData, year: selectedYear });
                setShowAddForm(true);
              }}>
                <Plus size={18} />
                เพิ่มทริปแรก
              </button>
            </div>
          ) : (
            <div className="trips-grid">
              {filteredTrips.map((trip) => (
                <div key={trip.id} className={`trip-card ${!trip.is_active ? 'inactive' : ''}`}>
                  <div className="trip-card-image">
                    {trip.image_url ? (
                      <img src={trip.image_url} alt={trip.title_th} />
                    ) : (
                      <div className="no-image">
                        <ImageIcon size={40} />
                      </div>
                    )}
                    <div className="trip-card-badge">
                      {trip.year}
                    </div>
                  </div>
                  <div className="trip-card-content">
                    <h3>{trip.title_th || trip.title_en || 'ไม่มีชื่อ'}</h3>
                    {trip.destination_th && (
                      <p className="destination">{trip.destination_th}</p>
                    )}
                    {trip.trip_date && (
                      <p className="trip-date">
                        <Calendar size={14} />
                        {new Date(trip.trip_date).toLocaleDateString('th-TH')}
                      </p>
                    )}
                    <div className="trip-card-actions">
                      <button
                        className="btn-icon"
                        onClick={() => handleToggleActive(trip)}
                        title={trip.is_active ? 'ซ่อน' : 'แสดง'}
                      >
                        {trip.is_active ? <Eye size={18} /> : <EyeOff size={18} />}
                      </button>
                      <button
                        className="btn-icon"
                        onClick={() => handleEdit(trip)}
                        title="แก้ไข"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        className="btn-icon btn-danger"
                        onClick={() => handleDelete(trip.id)}
                        title="ลบ"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CompletedTripsEditor;

