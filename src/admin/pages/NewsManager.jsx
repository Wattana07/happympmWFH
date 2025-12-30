/**
 * News Manager Page
 * Happy MPM CMS
 * 
 * หน้าจัดการข่าวสาร - เลือกข่าวที่จะแก้ไข
 * ดึงข้อมูลจริงจาก Supabase
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { logCreate, logUpdate, logDelete } from '../../lib/activityLogger';
import { getSocialActivitiesAsNews } from '../../lib/api/socialActivity';
import {
  FileText,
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
import './NewsManager.css';

// Default categories (fallback)
const DEFAULT_CATEGORIES = [
  { key: 'events', label: 'Events', labelTh: 'กิจกรรม' },
  { key: 'business', label: 'Business', labelTh: 'ธุรกิจ' },
  { key: 'training', label: 'Training', labelTh: 'การอบรม' },
  { key: 'announcements', label: 'Announcements', labelTh: 'ประกาศ' },
  { key: 'products', label: 'Products', labelTh: 'สินค้า' },
  { key: 'anniversary', label: 'Anniversary', labelTh: 'ครบรอบ' },
  { key: 'news', label: 'News', labelTh: 'ข่าวสาร' },
  { key: 'csr', label: 'CSR', labelTh: 'กิจกรรมเพื่อสังคม CSR' },
];

const NewsManager = () => {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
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

  // Load articles from Supabase (real data) + CSR articles
  const loadArticles = useCallback(async (includeCSR = false) => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('site_content')
        .select('*')
        .eq('section_id', 'news-articles')
        .eq('is_active', true);

      if (error) {
        console.error('Error loading articles:', error);
        setArticles([]);
        return;
      }

      // Find articles data
      const articlesRow = data?.find(item => item.content_key === 'articles');
      
      let parsed = [];
      if (articlesRow) {
        try {
          parsed = JSON.parse(articlesRow.content_value_th || '[]');
        } catch (e) {
          console.warn('Error parsing articles:', e);
        }
      }

      // Load CSR articles from social-activities if requested
      let csrArticles = [];
      if (includeCSR) {
        try {
          csrArticles = await getSocialActivitiesAsNews('th');
          console.log('✅ Loaded CSR articles:', csrArticles.length, 'items');
        } catch (error) {
          console.warn('Error loading CSR articles:', error);
        }
      }

      // Merge regular articles with CSR articles
      const allArticles = [...parsed, ...csrArticles];

      if (Array.isArray(allArticles) && allArticles.length > 0) {
        // Ensure each article has required fields
        const formattedArticles = allArticles.map((article, index) => ({
          id: article.id || `csr-${index + 1}`,
          title: article.title || article.titleEn || article.titleTh || '',
          titleTh: article.titleTh || article.title || '',
          titleEn: article.titleEn || article.title || '',
          image: article.image || '/images/placeholder.jpg',
          date: article.date || new Date().toISOString().split('T')[0],
          category: article.category || 'news',
          featured: article.featured || false,
          visible: article.visible !== false,
          summary: article.summary || article.summaryTh || '',
          summaryTh: article.summaryTh || article.summary || '',
          content: article.content || '',
          contentTh: article.contentTh || article.content || '',
          source: article.source || 'news-articles', // Mark source
        }));
        setArticles(formattedArticles);
        console.log('✅ Loaded', formattedArticles.length, 'articles total (including', csrArticles.length, 'CSR articles)');
      } else {
        setArticles([]);
      }
    } catch (error) {
      console.error('Error loading articles:', error);
      setArticles([]);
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
        .eq('section_id', 'news-articles')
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

  // Save categories to CMS
  const saveCategoriesToDB = async (categoriesToSave) => {
    try {
      const { error } = await supabase
        .from('site_content')
        .upsert({
          section_id: 'news-articles',
          content_key: 'categories',
          content_value_th: JSON.stringify(categoriesToSave),
          content_value_en: JSON.stringify(categoriesToSave),
          content_value_id: JSON.stringify(categoriesToSave),
          content_value_ms: JSON.stringify(categoriesToSave),
          content_value_ar: JSON.stringify(categoriesToSave),
          content_type: 'json',
          is_active: true,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'section_id,content_key'
        });

      if (error) throw error;
      console.log('Categories saved to database');
    } catch (error) {
      console.error('Error saving categories:', error);
      throw error;
    }
  };

  // Category management functions
  const handleAddCategory = async () => {
    if (!newCategoryKey.trim() || !newCategoryLabelTh.trim()) {
      alert('กรุณากรอก Key และชื่อภาษาไทย');
      return;
    }

    // Check if key already exists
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
      logCreate('news-categories', newCategory.key, newCategory.labelTh);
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

    // Check if key already exists (excluding current editing category)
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
      
      // Update articles that use this category
      const updatedArticles = articles.map(article =>
        article.category === editingCategory.key
          ? { ...article, category: newCategoryKey.trim() }
          : article
      );
      if (updatedArticles.length !== articles.length || 
          updatedArticles.some((a, i) => a.category !== articles[i].category)) {
        setArticles(updatedArticles);
        await saveArticlesToDB(updatedArticles);
      }
      
      setEditingCategory(null);
      setNewCategoryKey('');
      setNewCategoryLabel('');
      setNewCategoryLabelTh('');
      logUpdate('news-categories', editingCategory.key, newCategoryLabelTh.trim());
    } catch (error) {
      console.error('Error updating category:', error);
      alert('เกิดข้อผิดพลาดในการอัปเดตหมวดหมู่');
      loadCategories();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (category) => {
    // Check if category is used by any articles
    const articlesUsingCategory = articles.filter(a => a.category === category.key);
    if (articlesUsingCategory.length > 0) {
      if (!window.confirm(
        `หมวดหมู่ "${category.labelTh}" ถูกใช้โดย ${articlesUsingCategory.length} ข่าว\n` +
        `คุณต้องการลบหมวดหมู่นี้หรือไม่? (ข่าวที่ใช้หมวดหมู่นี้จะถูกเปลี่ยนเป็น "news")`
      )) {
        return;
      }
      
      // Update articles to use 'news' category
      const updatedArticles = articles.map(article =>
        article.category === category.key
          ? { ...article, category: 'news' }
          : article
      );
      setArticles(updatedArticles);
      await saveArticlesToDB(updatedArticles);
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
      logDelete('news-categories', category.key, category.labelTh);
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
    loadArticles();
    loadCategories();
  }, [loadArticles, loadCategories]);

  // Save articles to Supabase
  const saveArticlesToDB = async (updatedArticles) => {
    try {
      const { error } = await supabase
        .from('site_content')
        .upsert({
          section_id: 'news-articles',
          content_key: 'articles',
          content_value_th: JSON.stringify(updatedArticles),
          content_value_en: JSON.stringify(updatedArticles),
          is_active: true,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'section_id,content_key'
        });

      if (error) throw error;
      console.log('Articles saved to database');
    } catch (error) {
      console.error('Error saving articles:', error);
      throw error;
    }
  };

  const handleEditArticle = (articleId) => {
    navigate(`/article-editor/${articleId}`);
  };

  const handleToggleVisible = async (article) => {
    try {
      setSaving(true);
      const updatedArticles = articles.map(a => 
        a.id === article.id ? { ...a, visible: !a.visible } : a
      );
      setArticles(updatedArticles);
      await saveArticlesToDB(updatedArticles);
      logUpdate('news', article.id, article.titleTh || article.title, { 
        action: article.visible ? 'ซ่อน' : 'แสดง' 
      });
    } catch (error) {
      console.error('Error toggling visibility:', error);
      // Revert on error
      loadArticles();
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (article) => {
    try {
      setSaving(true);
      const updatedArticles = articles.map(a => 
        a.id === article.id ? { ...a, featured: !a.featured } : a
      );
      setArticles(updatedArticles);
      await saveArticlesToDB(updatedArticles);
      logUpdate('news', article.id, article.titleTh || article.title, { 
        action: article.featured ? 'ยกเลิกแนะนำ' : 'ตั้งเป็นแนะนำ' 
      });
    } catch (error) {
      console.error('Error toggling featured:', error);
      loadArticles();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteArticle = async (article) => {
    if (!window.confirm(`คุณต้องการลบข่าว "${article.titleTh || article.title}" หรือไม่?`)) {
      return;
    }
    
    try {
      setSaving(true);
      const updatedArticles = articles.filter(a => a.id !== article.id);
      setArticles(updatedArticles);
      await saveArticlesToDB(updatedArticles);
      logDelete('news', article.id, article.titleTh || article.title);
    } catch (error) {
      console.error('Error deleting article:', error);
      loadArticles();
    } finally {
      setSaving(false);
    }
  };

  const handleAddArticle = async () => {
    const newId = Math.max(...articles.map(a => a.id), 0) + 1;
    const newArticle = {
      id: newId,
      title: 'New Article',
      titleTh: 'ข่าวใหม่',
      titleEn: 'New Article',
      image: '/images/news-articles/placeholder.jpg',
      date: new Date().toISOString().split('T')[0],
      category: 'news',
      featured: false,
      visible: false,
      summary: '',
      summaryTh: '',
      content: '',
      contentTh: '',
    };
    
    try {
      setSaving(true);
      const updatedArticles = [newArticle, ...articles];
      setArticles(updatedArticles);
      await saveArticlesToDB(updatedArticles);
      navigate(`/article-editor/${newId}`);
    } catch (error) {
      console.error('Error adding article:', error);
      loadArticles();
    } finally {
      setSaving(false);
    }
  };

  const filteredArticles = articles.filter(article => {
    const matchSearch = 
      article.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      article.titleTh?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = filterCategory === 'all' || article.category === filterCategory;
    return matchSearch && matchCategory;
  });

  const getCategoryLabel = (category) => {
    const cat = categories.find(c => c.key === category);
    return cat ? cat.labelTh : category;
  };

  // Get categories for dropdown (with 'all' option)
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
      <div className="news-manager-loading">
        <div className="loading-spinner"></div>
        <p>กำลังโหลดข่าวสาร...</p>
      </div>
    );
  }

  return (
    <div className="news-manager">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">📰 จัดการข่าวสาร</h1>
          <p className="page-subtitle">ข้อมูลจากฐานข้อมูลจริง • {articles.length} ข่าว</p>
        </div>
        <div className="header-actions">
          <button 
            className="btn btn-secondary" 
            onClick={() => loadArticles(false)}
            disabled={loading}
            title="โหลดข่าวปกติเท่านั้น"
          >
            <RefreshCw size={18} className={loading ? 'spinning' : ''} />
            รีเฟรช
          </button>
          <button 
            className="btn btn-info" 
            onClick={() => loadArticles(true)}
            disabled={loading}
            title="โหลดข่าวทั้งหมดรวม CSR"
            style={{
              background: '#10b981',
              color: '#fff',
              border: 'none'
            }}
          >
            <RefreshCw size={18} className={loading ? 'spinning' : ''} />
            โหลดข่าว CSR
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleAddArticle}
            disabled={saving}
          >
            <Plus size={20} />
            เพิ่มข่าวใหม่
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="news-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <FileText size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{articles.length}</span>
            <span className="stat-label">ข่าวทั้งหมด</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon featured">
            <Star size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{articles.filter(a => a.featured).length}</span>
            <span className="stat-label">ข่าวแนะนำ</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon visible">
            <Eye size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{articles.filter(a => a.visible).length}</span>
            <span className="stat-label">แสดงอยู่</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="news-toolbar">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="ค้นหาข่าว..."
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

      {/* Articles Grid */}
      <div className="articles-grid">
        {filteredArticles.map(article => (
          <div 
            key={article.id} 
            className={`article-card ${!article.visible ? 'hidden-article' : ''}`}
          >
            <div className="article-image">
              <img 
                src={article.image} 
                alt={article.titleTh || article.title}
                onError={(e) => {
                  e.target.src = '/images/placeholder.jpg';
                }}
              />
              {article.featured && (
                <span className="featured-badge">
                  <Star size={14} /> แนะนำ
                </span>
              )}
              {!article.visible && (
                <span className="hidden-badge">
                  <EyeOff size={14} /> ซ่อน
                </span>
              )}
            </div>
            
            <div className="article-content">
              <div className="article-meta">
                <span className="article-category">{getCategoryLabel(article.category)}</span>
                <span className="article-date">
                  <Calendar size={14} />
                  {formatDate(article.date)}
                </span>
              </div>
              
              <h3 className="article-title">{article.titleTh || article.title}</h3>
              <p className="article-title-en">{article.title}</p>
            </div>

            <div className="article-actions">
              <button 
                className="btn btn-primary btn-sm"
                onClick={() => handleEditArticle(article.id)}
                title="แก้ไขข่าว"
              >
                <Edit size={16} />
                แก้ไข
              </button>
              
              <button 
                className={`btn btn-sm ${article.visible ? 'btn-secondary' : 'btn-success'}`}
                onClick={() => handleToggleVisible(article)}
                disabled={saving}
                title={article.visible ? 'ซ่อนข่าว' : 'แสดงข่าว'}
              >
                {article.visible ? <EyeOff size={16} /> : <Eye size={16} />}
                {article.visible ? 'ซ่อน' : 'แสดง'}
              </button>
              
              <button 
                className={`btn btn-sm ${article.featured ? 'btn-warning' : 'btn-outline'}`}
                onClick={() => handleToggleFeatured(article)}
                disabled={saving}
                title={article.featured ? 'ยกเลิกแนะนำ' : 'ตั้งเป็นแนะนำ'}
              >
                {article.featured ? <StarOff size={16} /> : <Star size={16} />}
                {article.featured ? 'ยกเลิก' : 'แนะนำ'}
              </button>
              
              <button 
                className="btn btn-sm btn-danger btn-delete"
                onClick={() => handleDeleteArticle(article)}
                disabled={saving}
                title="ลบข่าว"
              >
                <Trash2 size={16} />
                <span className="btn-delete-text">ลบ</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredArticles.length === 0 && (
        <div className="empty-state">
          <FileText size={48} />
          <p>ไม่พบข่าวสาร</p>
          <button className="btn btn-primary" onClick={handleAddArticle}>
            <Plus size={18} />
            เพิ่มข่าวใหม่
          </button>
        </div>
      )}

      {/* View on Site Link */}
      <div className="view-site-section">
        <a 
          href="/all-news" 
          target="_blank" 
          rel="noopener noreferrer"
          className="view-site-link"
        >
          <ExternalLink size={18} />
          ดูหน้าข่าวสารบนเว็บไซต์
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
                จัดการหมวดหมู่ข่าว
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
                    placeholder="เช่น events, business"
                    disabled={!!editingCategory}
                  />
                </div>
                <div className="form-group">
                  <label>ชื่อภาษาไทย *</label>
                  <input
                    type="text"
                    value={newCategoryLabelTh}
                    onChange={(e) => setNewCategoryLabelTh(e.target.value)}
                    placeholder="เช่น กิจกรรม, ธุรกิจ"
                  />
                </div>
                <div className="form-group">
                  <label>ชื่อภาษาอังกฤษ</label>
                  <input
                    type="text"
                    value={newCategoryLabel}
                    onChange={(e) => setNewCategoryLabel(e.target.value)}
                    placeholder="เช่น Events, Business"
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
                    const articlesCount = articles.filter(a => a.category === category.key).length;
                    return (
                      <div key={category.key} className="category-card">
                        <div className="category-info">
                          <div className="category-key">{category.key}</div>
                          <div className="category-label">{category.labelTh}</div>
                          {category.label && category.label !== category.key && (
                            <div className="category-label-en">{category.label}</div>
                          )}
                          <div className="category-count">
                            ใช้โดย {articlesCount} ข่าว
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

export default NewsManager;

