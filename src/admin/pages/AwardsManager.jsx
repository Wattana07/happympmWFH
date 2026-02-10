/**
 * Awards Manager Page
 * Happy MPM CMS
 * 
 * หน้าจัดการรางวัล - เลือกรางวัลที่จะแก้ไข (แบบเดียวกับ News Manager เป๊ะๆ)
 * ดึงข้อมูลจริงจาก Supabase
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { updateContent } from '../../lib/api/content';
import { logCreate, logUpdate, logDelete } from '../../lib/activityLogger';
import {
  Award,
  Search,
  Edit,
  Eye,
  EyeOff,
  Star,
  StarOff,
  Calendar,
  Tag,
  Plus,
  Trash2,
  ExternalLink,
  RefreshCw,
  Settings,
  X,
  Save,
} from 'lucide-react';
import './AwardsManager.css';

// Default categories (fallback)
const DEFAULT_CATEGORIES = [
  { key: 'product', label: 'Product Award', labelTh: 'รางวัลผลิตภัณฑ์' },
  { key: 'executive', label: 'Executive Award', labelTh: 'รางวัลผู้บริหาร' },
  { key: 'company', label: 'Company Award', labelTh: 'รางวัลบริษัท' },
  { key: 'csr', label: 'CSR Award', labelTh: 'รางวัล CSR' },
  { key: 'international', label: 'International Award', labelTh: 'รางวัลระดับสากล' },
  { key: 'other', label: 'Other', labelTh: 'อื่นๆ' },
];

const AwardsManager = () => {
  const navigate = useNavigate();
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [newCategoryKey, setNewCategoryKey] = useState('');
  const [newCategoryLabel, setNewCategoryLabel] = useState('');
  const [newCategoryLabelTh, setNewCategoryLabelTh] = useState('');

  // Load awards from Supabase
  const loadAwards = useCallback(async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('site_content')
        .select('*')
        .eq('section_id', 'awards')
        .eq('is_active', true);

      if (error) {
        console.error('Error loading awards:', error);
        setAwards([]);
        return;
      }

      // Find awards list data
      const awardsRow = data?.find(item => item.content_key === 'list');
      
      let parsed = [];
      if (awardsRow) {
        try {
          parsed = JSON.parse(awardsRow.content_value_th || '[]');
        } catch (e) {
          console.warn('Error parsing awards:', e);
        }
      }

      if (Array.isArray(parsed) && parsed.length > 0) {
        // Ensure each award has required fields
        const formattedAwards = parsed.map((award, index) => ({
          id: award.id || index + 1,
          title: award.title || award.title_en || award.title_th || '',
          title_th: award.title_th || award.title || '',
          title_en: award.title_en || award.title || '',
          image: award.image_url || award.image || '/images/about.jpg',
          date: award.date || new Date().toISOString().split('T')[0],
          category: award.category || 'other',
          featured: award.featured || false,
          visible: award.visible !== false,
          desc_th: award.desc_th || '',
          desc_en: award.desc_en || '',
          tag_th: award.tag_th || '',
          tag_en: award.tag_en || '',
          content_th: award.content_th || '',
          content_en: award.content_en || '',
        }));
        setAwards(formattedAwards);
        console.log('✅ Loaded', formattedAwards.length, 'awards');
      } else {
        setAwards([]);
      }
    } catch (error) {
      console.error('Error loading awards:', error);
      setAwards([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load categories from CMS
  const loadCategories = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('site_content')
        .select('*')
        .eq('section_id', 'awards')
        .eq('content_key', 'categories')
        .eq('is_active', true)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.warn('Error loading categories:', error);
        return;
      }

      if (data && data.content_value_th) {
        try {
          const parsed = JSON.parse(data.content_value_th);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setCategories(parsed);
            return;
          }
        } catch (e) {
          console.warn('Error parsing categories:', e);
        }
      }

      // If no categories found, initialize with defaults
      await saveCategoriesToDB(DEFAULT_CATEGORIES);
      setCategories(DEFAULT_CATEGORIES);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  }, []);

  // Save categories to CMS using updateContent API
  const saveCategoriesToDB = async (categoriesToSave) => {
    try {
      const jsonData = JSON.stringify(categoriesToSave);
      await updateContent('awards', 'categories', {
        th: jsonData,
        en: jsonData,
        id: jsonData,
        ms: jsonData,
        ar: jsonData,
        type: 'json',
      });
      console.log('✅ Categories saved to database');
    } catch (error) {
      console.error('❌ Error saving categories:', error);
      throw error;
    }
  };

  // Category management functions
  const handleAddCategory = async () => {
    if (!newCategoryKey.trim() || !newCategoryLabelTh.trim()) {
      alert('กรุณากรอก Key และชื่อภาษาไทย');
      return;
    }

    if (categories.find(c => c.key === newCategoryKey.trim())) {
      alert('Key นี้มีอยู่แล้ว');
      return;
    }

    try {
      setSaving(true);
      const newCategory = {
        key: newCategoryKey.trim(),
        label: newCategoryLabel.trim() || newCategoryKey.trim(),
        labelTh: newCategoryLabelTh.trim(),
      };
      const updatedCategories = [...categories, newCategory];
      setCategories(updatedCategories);
      await saveCategoriesToDB(updatedCategories);
      setNewCategoryKey('');
      setNewCategoryLabel('');
      setNewCategoryLabelTh('');
      logCreate('awards-categories', newCategory.key, newCategory.labelTh);
    } catch (error) {
      console.error('Error adding category:', error);
      alert('เกิดข้อผิดพลาดในการเพิ่มหมวดหมู่');
      loadCategories();
    } finally {
      setSaving(false);
    }
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setNewCategoryKey(category.key);
    setNewCategoryLabel(category.label);
    setNewCategoryLabelTh(category.labelTh);
  };

  const handleUpdateCategory = async () => {
    if (!newCategoryKey.trim() || !newCategoryLabelTh.trim()) {
      alert('กรุณากรอก Key และชื่อภาษาไทย');
      return;
    }

    if (categories.find(c => c.key === newCategoryKey.trim() && c.key !== editingCategory.key)) {
      alert('Key นี้มีอยู่แล้ว');
      return;
    }

    try {
      setSaving(true);
      const updatedCategories = categories.map(c =>
        c.key === editingCategory.key
          ? {
              key: newCategoryKey.trim(),
              label: newCategoryLabel.trim() || newCategoryKey.trim(),
              labelTh: newCategoryLabelTh.trim(),
            }
          : c
      );
      setCategories(updatedCategories);
      await saveCategoriesToDB(updatedCategories);
      
      // Update awards that use this category
      const updatedAwards = awards.map(award =>
        award.category === editingCategory.key
          ? { ...award, category: newCategoryKey.trim() }
          : award
      );
      if (updatedAwards.some((a, i) => a.category !== awards[i].category)) {
        setAwards(updatedAwards);
        await saveAwardsToDB(updatedAwards);
      }
      
      setEditingCategory(null);
      setNewCategoryKey('');
      setNewCategoryLabel('');
      setNewCategoryLabelTh('');
      logUpdate('awards-categories', editingCategory.key, newCategoryLabelTh.trim());
    } catch (error) {
      console.error('Error updating category:', error);
      alert('เกิดข้อผิดพลาดในการอัปเดตหมวดหมู่');
      loadCategories();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (category) => {
    const awardsUsingCategory = awards.filter(a => a.category === category.key);
    if (awardsUsingCategory.length > 0) {
      if (!window.confirm(
        `หมวดหมู่ "${category.labelTh}" ถูกใช้โดย ${awardsUsingCategory.length} รางวัล\n` +
        `คุณต้องการลบหมวดหมู่นี้หรือไม่? (รางวัลที่ใช้หมวดหมู่นี้จะถูกเปลี่ยนเป็น "other")`
      )) {
        return;
      }
      
      const updatedAwards = awards.map(award =>
        award.category === category.key
          ? { ...award, category: 'other' }
          : award
      );
      setAwards(updatedAwards);
      await saveAwardsToDB(updatedAwards);
    } else {
      if (!window.confirm(`คุณต้องการลบหมวดหมู่ "${category.labelTh}" หรือไม่?`)) {
        return;
      }
    }

    try {
      setSaving(true);
      const updatedCategories = categories.filter(c => c.key !== category.key);
      setCategories(updatedCategories);
      await saveCategoriesToDB(updatedCategories);
      logDelete('awards-categories', category.key, category.labelTh);
    } catch (error) {
      console.error('Error deleting category:', error);
      alert('เกิดข้อผิดพลาดในการลบหมวดหมู่');
      loadCategories();
    } finally {
      setSaving(false);
    }
  };

  const cancelEditCategory = () => {
    setEditingCategory(null);
    setNewCategoryKey('');
    setNewCategoryLabel('');
    setNewCategoryLabelTh('');
  };

  useEffect(() => {
    loadAwards();
    loadCategories();
  }, [loadAwards, loadCategories]);

  // Save awards to Supabase using updateContent API
  const saveAwardsToDB = async (updatedAwards) => {
    try {
      const jsonData = JSON.stringify(updatedAwards);
      await updateContent('awards', 'list', {
        th: jsonData,
        en: jsonData,
        id: jsonData,
        ms: jsonData,
        ar: jsonData,
        type: 'json',
      });
      console.log('✅ Awards saved to database');
      
      // Broadcast update to all open windows/iframes
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'CMS_REFRESH_AWARDS' }, '*');
      }
      // Also broadcast to any iframe
      const iframes = document.querySelectorAll('iframe');
      iframes.forEach(iframe => {
        try {
          iframe.contentWindow?.postMessage({ type: 'CMS_REFRESH_AWARDS' }, '*');
        } catch (e) {
          // Ignore cross-origin errors
        }
      });
    } catch (error) {
      console.error('❌ Error saving awards:', error);
      throw error;
    }
  };

  const handleEditAward = (awardId) => {
    navigate(`/award-editor/${awardId}`);
  };

  const handleToggleVisible = async (award) => {
    try {
      setSaving(true);
      const newVisible = !award.visible;
      const updatedAwards = awards.map(a => 
        a.id === award.id ? { ...a, visible: newVisible } : a
      );
      setAwards(updatedAwards);
      await saveAwardsToDB(updatedAwards);
      logUpdate('awards', award.id, award.title_th || award.title, { 
        action: newVisible ? 'แสดง' : 'ซ่อน' 
      });
      alert(`✅ ${newVisible ? 'แสดง' : 'ซ่อน'}รางวัล "${award.title_th || award.title}" แล้ว`);
    } catch (error) {
      console.error('Error toggling visibility:', error);
      alert('❌ เกิดข้อผิดพลาด: ' + error.message);
      loadAwards();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (award) => {
    try {
      setSaving(true);
      const newFeatured = !award.featured;
      const updatedAwards = awards.map(a => 
        a.id === award.id ? { ...a, featured: newFeatured } : a
      );
      setAwards(updatedAwards);
      await saveAwardsToDB(updatedAwards);
      logUpdate('awards', award.id, award.title_th || award.title, { 
        action: newFeatured ? 'ตั้งเป็นแนะนำ' : 'ยกเลิกแนะนำ' 
      });
      alert(`✅ ${newFeatured ? 'ตั้งเป็นแนะนำ' : 'ยกเลิกแนะนำ'} "${award.title_th || award.title}" แล้ว`);
    } catch (error) {
      console.error('Error toggling featured:', error);
      alert('❌ เกิดข้อผิดพลาด: ' + error.message);
      loadAwards();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAward = async (award) => {
    if (!window.confirm(`คุณต้องการลบรางวัล "${award.title_th || award.title}" หรือไม่?`)) {
      return;
    }
    
    try {
      setSaving(true);
      const updatedAwards = awards.filter(a => a.id !== award.id);
      setAwards(updatedAwards);
      await saveAwardsToDB(updatedAwards);
      logDelete('awards', award.id, award.title_th || award.title);
      alert(`✅ ลบรางวัล "${award.title_th || award.title}" แล้ว`);
    } catch (error) {
      console.error('Error deleting award:', error);
      alert('❌ เกิดข้อผิดพลาดในการลบ: ' + error.message);
      loadAwards();
    } finally {
      setSaving(false);
    }
  };

  const handleAddAward = async () => {
    const newId = Math.max(...awards.map(a => a.id || 0), 0) + 1;
    const newAward = {
      id: newId,
      title: 'New Award',
      title_th: 'รางวัลใหม่',
      title_en: 'New Award',
      image: '/images/about.jpg',
      date: new Date().toISOString().split('T')[0],
      category: 'other',
      featured: false,
      visible: false,
      desc_th: '',
      desc_en: '',
      tag_th: '',
      tag_en: '',
      content_th: '',
      content_en: '',
      subtitle_th: '',
      subtitle_en: '',
    };
    
    try {
      setSaving(true);
      const updatedAwards = [newAward, ...awards];
      setAwards(updatedAwards);
      await saveAwardsToDB(updatedAwards);
      logCreate('awards', newId, newAward.title_th);
      console.log('✅ New award created:', newId);
      navigate(`/award-editor/${newId}`);
    } catch (error) {
      console.error('Error adding award:', error);
      alert('❌ เกิดข้อผิดพลาดในการเพิ่มรางวัล: ' + error.message);
      loadAwards();
    } finally {
      setSaving(false);
    }
  };

  const filteredAwards = awards.filter(award => {
    const matchSearch = 
      (award.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (award.title_th || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = filterCategory === 'all' || award.category === filterCategory;
    return matchSearch && matchCategory;
  });

  const getCategoryLabel = (category) => {
    const cat = categories.find(c => c.key === category);
    return cat ? cat.labelTh : category;
  };

  const getCategoriesForDropdown = () => {
    return [
      { value: 'all', label: 'ทั้งหมด' },
      ...categories.map(cat => ({ value: cat.key, label: cat.labelTh }))
    ];
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="awards-manager-loading">
        <div className="loading-spinner"></div>
        <p>กำลังโหลดรางวัล...</p>
      </div>
    );
  }

  return (
    <div className="awards-manager">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">🏆 จัดการรางวัล</h1>
          <p className="page-subtitle">ข้อมูลจากฐานข้อมูลจริง • {awards.length} รางวัล</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-secondary" 
            onClick={loadAwards}
            disabled={loading}
            title="รีเฟรช"
          >
            <RefreshCw size={18} className={loading ? 'spinning' : ''} />
            รีเฟรช
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleAddAward}
            disabled={saving}
          >
            <Plus size={20} />
            เพิ่มรางวัลใหม่
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="awards-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <Award size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{awards.length}</span>
            <span className="stat-label">รางวัลทั้งหมด</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon featured">
            <Star size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{awards.filter(a => a.featured).length}</span>
            <span className="stat-label">รางวัลแนะนำ</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon visible">
            <Eye size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{awards.filter(a => a.visible).length}</span>
            <span className="stat-label">แสดงอยู่</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="awards-toolbar">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="ค้นหารางวัล..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-box">
          <Tag size={18} />
          <select 
            value={filterCategory} 
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            {getCategoriesForDropdown().map(cat => (
              <option key={cat.value} value={cat.value}>{cat.label}</option>
            ))}
          </select>
          <button
            className="btn btn-outline btn-sm btn-manage-categories"
            onClick={() => setShowCategoryManager(true)}
            title="จัดการหมวดหมู่"
          >
            <Settings size={16} />
            <span>จัดการหมวดหมู่</span>
          </button>
        </div>
      </div>

      {/* Awards Grid */}
      <div className="awards-grid">
        {filteredAwards.map(award => (
          <div 
            key={award.id} 
            className={`award-card ${!award.visible ? 'hidden-award' : ''}`}
          >
            <div className="award-image">
              <img 
                src={award.image} 
                alt={award.title_th || award.title}
                onError={(e) => {
                  e.target.src = '/images/about.jpg';
                }}
              />
              {award.featured && (
                <span className="featured-badge">
                  <Star size={14} /> แนะนำ
                </span>
              )}
              {!award.visible && (
                <span className="hidden-badge">
                  <EyeOff size={14} /> ซ่อน
                </span>
              )}
            </div>
            
            <div className="award-content">
              <div className="award-meta">
                <span className="award-category">{getCategoryLabel(award.category)}</span>
                <span className="award-date">
                  <Calendar size={14} />
                  {formatDate(award.date)}
                </span>
              </div>
              
              <h3 className="award-title">{award.title_th || award.title}</h3>
              <p className="award-title-en">{award.title_en || award.title}</p>
            </div>

            <div className="award-actions">
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => handleEditAward(award.id)}
                title="แก้ไขรางวัล"
              >
                <Edit size={16} />
                แก้ไข
              </button>
              
              <button 
                className={`btn btn-sm ${award.visible ? 'btn-secondary' : 'btn-success'}`}
                onClick={() => handleToggleVisible(award)}
                disabled={saving}
                title={award.visible ? 'ซ่อนรางวัล' : 'แสดงรางวัล'}
              >
                {award.visible ? <EyeOff size={16} /> : <Eye size={16} />}
                {award.visible ? 'ซ่อน' : 'แสดง'}
              </button>
              
              <button 
                className={`btn btn-sm ${award.featured ? 'btn-warning' : 'btn-outline'}`}
                onClick={() => handleToggleFeatured(award)}
                disabled={saving}
                title={award.featured ? 'ยกเลิกแนะนำ' : 'ตั้งเป็นแนะนำ'}
              >
                {award.featured ? <StarOff size={16} /> : <Star size={16} />}
                {award.featured ? 'ยกเลิก' : 'แนะนำ'}
              </button>
              
              <button 
                className="btn btn-sm btn-danger btn-delete"
                onClick={() => handleDeleteAward(award)}
                disabled={saving}
                title="ลบรางวัล"
              >
                <Trash2 size={16} />
                <span className="btn-delete-text">ลบ</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredAwards.length === 0 && (
        <div className="empty-state">
          <Award size={48} />
          <p>ไม่พบรางวัล</p>
          <button className="btn btn-primary" onClick={handleAddAward}>
            <Plus size={18} />
            เพิ่มรางวัลใหม่
          </button>
        </div>
      )}

      {/* View on Site Link */}
      <div className="view-site-section">
        <a 
          href="/awards" 
          target="_blank" 
          rel="noopener noreferrer"
          className="view-site-link"
        >
          <ExternalLink size={18} />
          ดูหน้ารางวัลบนเว็บไซต์
        </a>
      </div>

      {/* Category Manager Modal */}
      {showCategoryManager && (
        <div className="modal-overlay" onClick={() => {
          if (!editingCategory) setShowCategoryManager(false);
        }}>
          <div className="modal-content category-manager-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                <Tag size={20} />
                จัดการหมวดหมู่รางวัล
              </h2>
              <button 
                className="btn-close-modal"
                onClick={() => {
                  if (!editingCategory) setShowCategoryManager(false);
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              {/* Add/Edit Form */}
              <div className="category-form">
                <h3>{editingCategory ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่ใหม่'}</h3>
                <div className="form-group">
                  <label>Key (ภาษาอังกฤษ, ไม่มีช่องว่าง) *</label>
                  <input
                    type="text"
                    value={newCategoryKey}
                    onChange={(e) => setNewCategoryKey(e.target.value.replace(/\s+/g, '-').toLowerCase())}
                    placeholder="เช่น product, executive"
                    disabled={!!editingCategory}
                  />
                </div>
                <div className="form-group">
                  <label>ชื่อภาษาไทย *</label>
                  <input
                    type="text"
                    value={newCategoryLabelTh}
                    onChange={(e) => setNewCategoryLabelTh(e.target.value)}
                    placeholder="เช่น รางวัลผลิตภัณฑ์, รางวัลผู้บริหาร"
                  />
                </div>
                <div className="form-group">
                  <label>ชื่อภาษาอังกฤษ</label>
                  <input
                    type="text"
                    value={newCategoryLabel}
                    onChange={(e) => setNewCategoryLabel(e.target.value)}
                    placeholder="เช่น Product Award, Executive Award"
                  />
                </div>
                <div className="form-actions">
                  {editingCategory ? (
                    <>
                      <button 
                        className="btn btn-secondary"
                        onClick={cancelEditCategory}
                        disabled={saving}
                      >
                        ยกเลิก
                      </button>
                      <button 
                        className="btn btn-primary"
                        onClick={handleUpdateCategory}
                        disabled={saving}
                      >
                        <Save size={16} />
                        {saving ? 'กำลังบันทึก...' : 'บันทึก'}
                      </button>
                    </>
                  ) : (
                    <button 
                      className="btn btn-primary"
                      onClick={handleAddCategory}
                      disabled={saving}
                    >
                      <Plus size={16} />
                      {saving ? 'กำลังเพิ่ม...' : 'เพิ่มหมวดหมู่'}
                    </button>
                  )}
                </div>
              </div>

              {/* Categories List */}
              <div className="categories-list">
                <h3>หมวดหมู่ทั้งหมด ({categories.length})</h3>
                <div className="categories-grid">
                  {categories.map(category => {
                    const awardsCount = awards.filter(a => a.category === category.key).length;
                    return (
                      <div key={category.key} className="category-card">
                        <div className="category-info">
                          <div className="category-key">{category.key}</div>
                          <div className="category-label">{category.labelTh}</div>
                          {category.label && category.label !== category.key && (
                            <div className="category-label-en">{category.label}</div>
                          )}
                          <div className="category-count">
                            ใช้โดย {awardsCount} รางวัล
                          </div>
                        </div>
                        <div className="category-actions">
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => handleEditCategory(category)}
                            disabled={saving || !!editingCategory}
                            title="แก้ไข"
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDeleteCategory(category)}
                            disabled={saving || !!editingCategory}
                            title="ลบ"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AwardsManager;
