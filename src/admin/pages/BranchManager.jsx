/**
 * Branch Manager
 * Happy MPM CMS
 * 
 * ระบบจัดการสาขา - เปิด/ปิด และแก้ไขข้อมูลสาขา
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  MapPin,
  Phone,
  Mail,
  Clock,
  Search,
  Save,
  X,
} from 'lucide-react';
import './BranchManager.css';

const BranchManager = () => {
  const { profile, isAdmin } = useAuth();
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRegion, setFilterRegion] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const regions = [
    { id: 'north', name: 'ภาคเหนือ' },
    { id: 'northeast', name: 'ภาคตะวันออกเฉียงเหนือ' },
    { id: 'central', name: 'ภาคกลาง / ภาคตะวันออก' },
    { id: 'south', name: 'ภาคใต้' },
  ];

  const [formLang, setFormLang] = useState('th');
  const LANG_TABS = [
    { id: 'th', label: 'ไทย' },
    { id: 'en', label: 'English' },
    { id: 'id', label: 'Indonesia' },
    { id: 'ms', label: 'Melayu' },
    { id: 'ar', label: 'العربية' },
  ];
  const [formData, setFormData] = useState({
    name: '',
    city: '',
    name_en: '', city_en: '', name_id: '', city_id: '', name_ms: '', city_ms: '', name_ar: '', city_ar: '',
    address: '',
    address_en: '', address_id: '', address_ms: '', address_ar: '',
    hours: '', closed: '',
    hours_en: '', closed_en: '', hours_id: '', closed_id: '', hours_ms: '', closed_ms: '', hours_ar: '', closed_ar: '',
    province_id: '',
    region_id: '',
    phone: '',
    email: '',
    line: '',
    google_map_url: '',
    qr_code_url: '',
    is_open: true,
    is_active: true,
  });

  useEffect(() => {
    loadBranches();
  }, []);

  const loadBranches = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('branches')
        .select('*')
        .order('region_id', { ascending: true })
        .order('name', { ascending: true });

      if (error) throw error;
      setBranches(data || []);
    } catch (error) {
      console.error('Error loading branches:', error);
      alert('เกิดข้อผิดพลาดในการโหลดข้อมูลสาขา: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleOpen = async (branch) => {
    try {
      const { error } = await supabase
        .from('branches')
        .update({ 
          is_open: !branch.is_open,
          updated_by: profile?.id 
        })
        .eq('id', branch.id);

      if (error) throw error;
      await loadBranches();
    } catch (error) {
      console.error('Error toggling branch status:', error);
      alert('เกิดข้อผิดพลาดในการเปลี่ยนสถานะ: ' + error.message);
    }
  };

  const handleToggleActive = async (branch) => {
    try {
      const { error } = await supabase
        .from('branches')
        .update({ 
          is_active: !branch.is_active,
          updated_by: profile?.id 
        })
        .eq('id', branch.id);

      if (error) throw error;
      await loadBranches();
    } catch (error) {
      console.error('Error toggling branch active:', error);
      alert('เกิดข้อผิดพลาดในการเปลี่ยนสถานะ: ' + error.message);
    }
  };

  const handleEdit = (branch) => {
    setEditingBranch(branch);
    setFormData({
      name: branch.name || '',
      city: branch.city || '',
      name_en: branch.name_en || '',
      city_en: branch.city_en || '',
      name_id: branch.name_id || '',
      city_id: branch.city_id || '',
      name_ms: branch.name_ms || '',
      city_ms: branch.city_ms || '',
      name_ar: branch.name_ar || '',
      city_ar: branch.city_ar || '',
      province_id: branch.province_id || '',
      region_id: branch.region_id || '',
      phone: branch.phone || '',
      email: branch.email || '',
      line: branch.line || '',
      address: branch.address || '',
      address_en: branch.address_en || '',
      address_id: branch.address_id || '',
      address_ms: branch.address_ms || '',
      address_ar: branch.address_ar || '',
      google_map_url: branch.google_map_url || '',
      hours: branch.hours || '',
      closed: branch.closed || '',
      hours_en: branch.hours_en || '',
      closed_en: branch.closed_en || '',
      hours_id: branch.hours_id || '',
      closed_id: branch.closed_id || '',
      hours_ms: branch.hours_ms || '',
      closed_ms: branch.closed_ms || '',
      hours_ar: branch.hours_ar || '',
      closed_ar: branch.closed_ar || '',
      qr_code_url: branch.qr_code_url || '',
      is_open: branch.is_open !== false,
      is_active: branch.is_active !== false,
    });
    setShowForm(true);
  };

  const handleAddNew = () => {
    setEditingBranch(null);
    setFormData({
      name: '',
      city: '',
      name_en: '', city_en: '', name_id: '', city_id: '', name_ms: '', city_ms: '', name_ar: '', city_ar: '',
      address: '',
      address_en: '', address_id: '', address_ms: '', address_ar: '',
      hours: '', closed: '',
      hours_en: '', closed_en: '', hours_id: '', closed_id: '', hours_ms: '', closed_ms: '', hours_ar: '', closed_ar: '',
      province_id: '',
      region_id: '',
      phone: '',
      email: '',
      line: '',
      google_map_url: '',
      qr_code_url: '',
      is_open: true,
      is_active: true,
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.city.trim() || !formData.province_id.trim() || !formData.region_id.trim()) {
      alert('กรุณากรอกข้อมูลที่จำเป็น: ชื่อสาขา, เมือง, รหัสจังหวัด, และภูมิภาค');
      return;
    }

    try {
      setSaving(true);
      const branchData = {
        ...formData,
        updated_by: profile?.id,
      };

      if (editingBranch) {
        // Update
        const { error } = await supabase
          .from('branches')
          .update(branchData)
          .eq('id', editingBranch.id);

        if (error) throw error;
        alert('บันทึกข้อมูลสาขาเรียบร้อยแล้ว');
      } else {
        // Insert
        branchData.created_by = profile?.id;
        const { error } = await supabase
          .from('branches')
          .insert([branchData]);

        if (error) throw error;
        alert('เพิ่มสาขาเรียบร้อยแล้ว');
      }

      setShowForm(false);
      setEditingBranch(null);
      await loadBranches();
    } catch (error) {
      console.error('Error saving branch:', error);
      alert('เกิดข้อผิดพลาดในการบันทึก: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (branch) => {
    if (!isAdmin()) {
      alert('เฉพาะ Admin เท่านั้นที่สามารถลบสาขาได้');
      return;
    }

    try {
      const { error } = await supabase
        .from('branches')
        .delete()
        .eq('id', branch.id);

      if (error) throw error;
      setDeleteConfirm(null);
      await loadBranches();
      alert('ลบสาขาเรียบร้อยแล้ว');
    } catch (error) {
      console.error('Error deleting branch:', error);
      alert('เกิดข้อผิดพลาดในการลบ: ' + error.message);
    }
  };

  // Filter branches
  const filteredBranches = branches.filter(branch => {
    const matchesSearch = 
      branch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      branch.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      branch.province_id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRegion = filterRegion === 'all' || branch.region_id === filterRegion;
    
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'open' && branch.is_open && branch.is_active) ||
      (filterStatus === 'closed' && !branch.is_open) ||
      (filterStatus === 'inactive' && !branch.is_active);

    return matchesSearch && matchesRegion && matchesStatus;
  });

  // Group by region
  const groupedBranches = filteredBranches.reduce((acc, branch) => {
    if (!acc[branch.region_id]) {
      acc[branch.region_id] = [];
    }
    acc[branch.region_id].push(branch);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="branch-manager">
        <div className="loading-spinner">กำลังโหลด...</div>
      </div>
    );
  }

  return (
    <div className="branch-manager">
      <div className="branch-manager-header">
        <div>
          <h1>จัดการสาขา</h1>
          <p>เปิด/ปิด และแก้ไขข้อมูลสาขาทั้งหมด</p>
        </div>
        <button className="btn-primary" onClick={handleAddNew}>
          <Plus size={20} />
          เพิ่มสาขาใหม่
        </button>
      </div>

      {/* Filters */}
      <div className="branch-filters">
        <div className="filter-group">
          <Search size={18} />
          <input
            type="text"
            placeholder="ค้นหาสาขา..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <select
          value={filterRegion}
          onChange={(e) => setFilterRegion(e.target.value)}
          className="filter-select"
        >
          <option value="all">ทุกภูมิภาค</option>
          {regions.map(region => (
            <option key={region.id} value={region.id}>{region.name}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="filter-select"
        >
          <option value="all">ทุกสถานะ</option>
          <option value="open">เปิดและแสดงผล</option>
          <option value="closed">ปิด</option>
          <option value="inactive">ซ่อน</option>
        </select>
      </div>

      {/* Branches List */}
      <div className="branches-list">
        {Object.keys(groupedBranches).length === 0 ? (
          <div className="empty-state">
            <MapPin size={48} />
            <p>ไม่พบสาขา</p>
          </div>
        ) : (
          Object.entries(groupedBranches).map(([regionId, regionBranches]) => {
            const region = regions.find(r => r.id === regionId);
            return (
              <div key={regionId} className="region-group">
                <h2 className="region-title">{region?.name || regionId}</h2>
                <div className="branches-grid">
                  {regionBranches.map(branch => (
                    <div
                      key={branch.id}
                      className={`branch-card ${!branch.is_active ? 'inactive' : ''} ${!branch.is_open ? 'closed' : ''}`}
                    >
                      <div className="branch-card-header">
                        <h3>{branch.name}</h3>
                        <div className="branch-actions">
                          <button
                            className="btn-icon"
                            onClick={() => handleToggleOpen(branch)}
                            title={branch.is_open ? 'ปิดสาขา' : 'เปิดสาขา'}
                          >
                            {branch.is_open ? <Eye size={16} /> : <EyeOff size={16} />}
                          </button>
                          <button
                            className="btn-icon"
                            onClick={() => handleToggleActive(branch)}
                            title={branch.is_active ? 'ซ่อน' : 'แสดง'}
                          >
                            {branch.is_active ? <Eye size={16} /> : <EyeOff size={16} />}
                          </button>
                          <button
                            className="btn-icon"
                            onClick={() => handleEdit(branch)}
                            title="แก้ไข"
                          >
                            <Edit size={16} />
                          </button>
                          {isAdmin() && (
                            <button
                              className="btn-icon btn-danger"
                              onClick={() => setDeleteConfirm(branch)}
                              title="ลบ"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="branch-card-body">
                        <div className="branch-info">
                          <div className="info-item">
                            <MapPin size={14} />
                            <span>{branch.city} ({branch.province_id})</span>
                          </div>
                          {branch.phone && (
                            <div className="info-item">
                              <Phone size={14} />
                              <span>{branch.phone}</span>
                            </div>
                          )}
                          {branch.email && branch.email !== '-' && (
                            <div className="info-item">
                              <Mail size={14} />
                              <span>{branch.email}</span>
                            </div>
                          )}
                          {branch.hours && (
                            <div className="info-item">
                              <Clock size={14} />
                              <span>{branch.hours}</span>
                            </div>
                          )}
                        </div>
                        <div className="branch-status">
                          <span className={`status-badge ${branch.is_open ? 'open' : 'closed'}`}>
                            {branch.is_open ? 'เปิด' : 'ปิด'}
                          </span>
                          <span className={`status-badge ${branch.is_active ? 'active' : 'inactive'}`}>
                            {branch.is_active ? 'แสดงผล' : 'ซ่อน'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => !saving && setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingBranch ? 'แก้ไขสาขา' : 'เพิ่มสาขาใหม่'}</h2>
              <button className="btn-icon" onClick={() => setShowForm(false)} disabled={saving}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="branch-form-lang-tabs" style={{ display: 'flex', gap: '8px', marginBottom: '1rem', flexWrap: 'wrap' }}>
                {LANG_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFormLang(tab.id)}
                    style={{
                      padding: '6px 12px',
                      border: formLang === tab.id ? '2px solid #1d4ed8' : '1px solid #e2e8f0',
                      borderRadius: '6px',
                      background: formLang === tab.id ? '#eff6ff' : '#fff',
                      cursor: 'pointer',
                      fontSize: '14px',
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>{formLang === 'th' ? 'ชื่อสาขา' : 'Branch name'} *</label>
                  <input
                    type="text"
                    value={formData[formLang === 'th' ? 'name' : `name_${formLang}`] ?? ''}
                    onChange={(e) => setFormData({ ...formData, [formLang === 'th' ? 'name' : `name_${formLang}`]: e.target.value })}
                    placeholder={formLang === 'th' ? 'เช่น สาขาเชียงใหม่' : 'e.g. Chiang Mai Branch'}
                  />
                </div>
                <div className="form-group">
                  <label>{formLang === 'th' ? 'เมือง' : 'City'} *</label>
                  <input
                    type="text"
                    value={formData[formLang === 'th' ? 'city' : `city_${formLang}`] ?? ''}
                    onChange={(e) => setFormData({ ...formData, [formLang === 'th' ? 'city' : `city_${formLang}`]: e.target.value })}
                    placeholder={formLang === 'th' ? 'เช่น เชียงใหม่' : 'e.g. Chiang Mai'}
                  />
                </div>
                <div className="form-group">
                  <label>รหัสจังหวัด *</label>
                  <input
                    type="text"
                    value={formData.province_id}
                    onChange={(e) => setFormData({ ...formData, province_id: e.target.value })}
                    placeholder="เช่น TH-50"
                  />
                </div>
                <div className="form-group">
                  <label>ภูมิภาค *</label>
                  <select
                    value={formData.region_id}
                    onChange={(e) => setFormData({ ...formData, region_id: e.target.value })}
                  >
                    <option value="">เลือกภูมิภาค</option>
                    {regions.map(region => (
                      <option key={region.id} value={region.id}>{region.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>เบอร์โทร</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="เช่น 066-097-0521"
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="เช่น cm@happympm.com"
                  />
                </div>
                <div className="form-group">
                  <label>LINE</label>
                  <input
                    type="text"
                    value={formData.line}
                    onChange={(e) => setFormData({ ...formData, line: e.target.value })}
                    placeholder="เช่น https://line.me/ti/p/..."
                  />
                </div>
                <div className="form-group full-width">
                  <label>{formLang === 'th' ? 'ที่อยู่' : 'Address'}</label>
                  <textarea
                    value={formData[formLang === 'th' ? 'address' : `address_${formLang}`] ?? ''}
                    onChange={(e) => setFormData({ ...formData, [formLang === 'th' ? 'address' : `address_${formLang}`]: e.target.value })}
                    placeholder={formLang === 'th' ? 'ที่อยู่เต็มของสาขา' : 'Full address'}
                    rows={3}
                  />
                </div>
                <div className="form-group full-width">
                  <label>ลิงก์ Google Maps</label>
                  <input
                    type="url"
                    value={formData.google_map_url}
                    onChange={(e) => setFormData({ ...formData, google_map_url: e.target.value })}
                    placeholder="https://maps.google.com/..."
                  />
                </div>
                <div className="form-group">
                  <label>{formLang === 'th' ? 'เวลาทำการ' : 'Business hours'}</label>
                  <input
                    type="text"
                    value={formData[formLang === 'th' ? 'hours' : `hours_${formLang}`] ?? ''}
                    onChange={(e) => setFormData({ ...formData, [formLang === 'th' ? 'hours' : `hours_${formLang}`]: e.target.value })}
                    placeholder={formLang === 'th' ? 'เช่น 09:00 - 18:00 น.' : 'e.g. 09:00 - 18:00'}
                  />
                </div>
                <div className="form-group">
                  <label>{formLang === 'th' ? 'วันหยุด' : 'Closed days'}</label>
                  <input
                    type="text"
                    value={formData[formLang === 'th' ? 'closed' : `closed_${formLang}`] ?? ''}
                    onChange={(e) => setFormData({ ...formData, [formLang === 'th' ? 'closed' : `closed_${formLang}`]: e.target.value })}
                    placeholder={formLang === 'th' ? 'เช่น ปิดทุกวันพฤหัสบดี' : 'e.g. Closed every Thursday'}
                  />
                </div>
                <div className="form-group full-width">
                  <label>QR Code URL</label>
                  <input
                    type="text"
                    value={formData.qr_code_url}
                    onChange={(e) => setFormData({ ...formData, qr_code_url: e.target.value })}
                    placeholder="URL ของ QR Code image"
                  />
                </div>
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.is_open}
                      onChange={(e) => setFormData({ ...formData, is_open: e.target.checked })}
                    />
                    สาขาเปิด
                  </label>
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
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowForm(false)} disabled={saving}>
                ยกเลิก
              </button>
              <button className="btn-primary" onClick={handleSave} disabled={saving}>
                <Save size={18} />
                {saving ? 'กำลังบันทึก...' : 'บันทึก'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-content modal-small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>ยืนยันการลบ</h2>
            </div>
            <div className="modal-body">
              <p>คุณแน่ใจหรือไม่ว่าต้องการลบสาขา "{deleteConfirm.name}"?</p>
              <p className="text-warning">การกระทำนี้ไม่สามารถยกเลิกได้</p>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>
                ยกเลิก
              </button>
              <button className="btn-danger" onClick={() => handleDelete(deleteConfirm)}>
                <Trash2 size={18} />
                ลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BranchManager;

