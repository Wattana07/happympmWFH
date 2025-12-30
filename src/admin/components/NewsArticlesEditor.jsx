/**
 * News & Articles Editor - List View
 * Happy MPM CMS
 * 
 * หน้ารายการข่าว - เพิ่ม/จัดการข้อมูลพื้นฐาน
 * คลิกแก้ไขเนื้อหาจะไปหน้าแยก
 */

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Upload,
  Eye,
  EyeOff,
  Edit2,
  X,
  RefreshCw,
  Star,
  Calendar,
  User,
  Tag,
  FileText,
  ExternalLink,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { getSocialActivitiesAsNews } from '../../lib/api/socialActivity';
import './NewsArticlesEditor.css';

// Default categories (fallback)
const DEFAULT_CATEGORIES = [
  { key: 'events', label: 'Events', labelTh: 'กิจกรรม' },
  { key: 'business', label: 'Business', labelTh: 'ธุรกิจ' },
  { key: 'training', label: 'Training', labelTh: 'การอบรม' },
  { key: 'announcements', label: 'Announcements', labelTh: 'ประกาศ' },
  { key: 'products', label: 'Products', labelTh: 'สินค้า' },
  { key: 'anniversary', label: 'Anniversary', labelTh: 'ครบรอบ' },
];

const NewsArticlesEditor = ({ content, onChange, language }) => {
  const [articles, setArticles] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  // Store CSR article preferences (featured, visible) separately
  const [csrPreferences, setCsrPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem('news-csr-preferences');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Load categories from CMS
  useEffect(() => {
    const loadCategories = async () => {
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

        // Use default categories if none found
        setCategories(DEFAULT_CATEGORIES);
      } catch (error) {
        console.error('Error loading categories:', error);
        setCategories(DEFAULT_CATEGORIES);
      }
    };

    loadCategories();
  }, []);

  // Parse articles from content + Load CSR articles
  useEffect(() => {
    const loadArticles = async () => {
      try {
        let parsed = [];
        const val = content?.articles;
        
        if (val) {
          if (Array.isArray(val)) {
            parsed = val;
          } else if (typeof val === 'object' && (val.th || val.en || val.id || val.ms || val.ar)) {
            const langVal = val[language] || val.en || val.th;
            if (Array.isArray(langVal)) {
              parsed = langVal;
            } else if (typeof langVal === 'string') {
              parsed = JSON.parse(langVal);
            }
          } else if (typeof val === 'string') {
            parsed = JSON.parse(val);
          }
        }
        
        // If no articles found, use defaults
        if (!Array.isArray(parsed) || parsed.length === 0) {
          parsed = getDefaultArticles();
        }
        
        // Load CSR articles from social-activities
        let csrArticles = [];
        try {
          csrArticles = await getSocialActivitiesAsNews(language);
          console.log('✅ NewsArticlesEditor: Loaded', csrArticles.length, 'CSR articles');
        } catch (error) {
          console.warn('Error loading CSR articles in NewsArticlesEditor:', error);
        }
        
        // Apply saved preferences to CSR articles (featured, visible)
        const csrArticlesWithPreferences = csrArticles.map(csr => {
          const pref = csrPreferences[csr.id];
          // Apply preferences if exists, otherwise keep original values
          const featured = pref?.featured !== undefined ? pref.featured : (csr.featured ?? false);
          const visible = pref?.visible !== undefined ? pref.visible : (csr.visible ?? true);
          
          return { 
            ...csr, 
            featured: featured,
            visible: visible
          };
        });
        
        console.log('📋 Admin: CSR Articles with preferences:', csrArticlesWithPreferences.map(a => ({
          id: a.id,
          title: a.title || a.titleTh,
          titleTh: a.titleTh,
          titleEn: a.title,
          featured: a.featured,
          visible: a.visible,
          source: a.source,
          originalId: a.originalId
        })));
        
        console.log('💾 Admin: Stored preferences:', Object.keys(csrPreferences).map(id => ({
          id,
          ...csrPreferences[id]
        })));
        
        // Merge regular articles with CSR articles
        const allArticles = [...parsed, ...csrArticlesWithPreferences];
        setArticles(allArticles);
        console.log('✅ NewsArticlesEditor: Total articles', allArticles.length, '(regular:', parsed.length, '+ CSR:', csrArticles.length + ')');
      } catch (e) {
        console.warn('Error parsing articles:', e);
        setArticles(getDefaultArticles());
      }
    };
    
    loadArticles();
  }, [content, language, csrPreferences]); // Add csrPreferences as dependency

  // Default articles
  const getDefaultArticles = () => [
    {
      id: 1,
      title: "26 Years of Happy MPM",
      titleTh: "ครบรอบ 26 ปี Happy MPM",
      subtitle: "Celebrating decades of success and innovation",
      subtitleTh: "ฉลองความสำเร็จและนวัตกรรมตลอดหลายทศวรรษ",
      image: "/images/news-articles/26 years.jpg",
      date: "2024-05-29",
      category: "anniversary",
      author: "Happy MPM Team",
      readTime: "5 min",
      tags: ["Anniversary", "Company News"],
      summary: "Happy MPM celebrates 26 years of success.",
      summaryTh: "Happy MPM ฉลองครบรอบ 26 ปี",
      content: "<p>Content here...</p>",
      contentTh: "<p>เนื้อหาที่นี่...</p>",
      featured: true,
      visible: true,
    },
    {
      id: 2,
      title: "Open House Event 2024",
      titleTh: "งาน Open House 2024",
      subtitle: "Join us for product showcases",
      subtitleTh: "ร่วมชมการนำเสนอสินค้า",
      image: "/images/news-articles/Open House.jpg",
      date: "2024-05-25",
      category: "events",
      author: "Marketing Team",
      readTime: "3 min",
      tags: ["Events"],
      summary: "Annual Open House event.",
      summaryTh: "งาน Open House ประจำปี",
      content: "<p>Content here...</p>",
      contentTh: "<p>เนื้อหาที่นี่...</p>",
      featured: false,
      visible: true,
    },
  ];

  // Save articles (exclude CSR articles from social-activities)
  const saveArticles = (newArticles) => {
    // Filter out CSR articles (they come from social-activities section)
    const regularArticles = newArticles.filter(article => 
      article.source !== 'social-activities' && 
      !article.id?.toString().startsWith('csr-')
    );
    setArticles(newArticles); // Keep all articles in state for display
    onChange('articles', JSON.stringify(regularArticles), language); // Only save regular articles
  };

  // Add new article
  const addArticle = () => {
    const newArticle = {
      id: Date.now(),
      title: '',
      titleTh: '',
      titleId: '',
      titleMs: '',
      titleAr: '',
      subtitle: '',
      subtitleTh: '',
      subtitleId: '',
      subtitleMs: '',
      subtitleAr: '',
      image: '/images/news-articles/placeholder.jpg',
      date: new Date().toISOString().split('T')[0],
      category: 'events',
      author: '',
      readTime: '3 min',
      tags: [],
      summary: '',
      summaryTh: '',
      summaryId: '',
      summaryMs: '',
      summaryAr: '',
      content: '<p>เขียนเนื้อหาบทความที่นี่...</p>',
      contentTh: '<p>เขียนเนื้อหาบทความที่นี่...</p>',
      contentId: '<p>เขียนเนื้อหาบทความที่นี่...</p>',
      contentMs: '<p>เขียนเนื้อหาบทความที่นี่...</p>',
      contentAr: '<p>เขียนเนื้อหาบทความที่นี่...</p>',
      featured: false,
      visible: true,
    };
    const updated = [newArticle, ...articles];
    saveArticles(updated);
    setSelectedArticle(newArticle);
    setIsEditing(true);
  };

  // Update article
  const updateArticle = (id, field, value) => {
    const article = articles.find(a => a.id === id);
    const isCsrArticle = article?.source === 'social-activities' || article?.id?.toString().startsWith('csr-');
    
    const updated = articles.map(a => 
      a.id === id ? { ...a, [field]: value } : a
    );
    
    // If updating CSR article featured/visible, save to preferences
    if (isCsrArticle && (field === 'featured' || field === 'visible')) {
      const newPreferences = {
        ...csrPreferences,
        [id]: {
          ...csrPreferences[id] || {},
          [field]: value
        }
      };
      setCsrPreferences(newPreferences);
      localStorage.setItem('news-csr-preferences', JSON.stringify(newPreferences));
      // Trigger storage event for other tabs/windows
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'news-csr-preferences',
        newValue: JSON.stringify(newPreferences),
        storageArea: localStorage
      }));
      // Also trigger custom event for same-tab listeners
      window.dispatchEvent(new CustomEvent('localStorageChange', {
        detail: { key: 'news-csr-preferences', value: newPreferences }
      }));
      
      // Send postMessage to Frontend (for cross-origin sync)
      try {
        // Method 1: Send to all iframes (for Live Editor preview)
        const iframes = document.querySelectorAll('iframe');
        iframes.forEach(iframe => {
          try {
            if (iframe.contentWindow) {
              iframe.contentWindow.postMessage({
                type: 'CSR_PREFERENCES_UPDATE',
                preferences: newPreferences
              }, '*');
              console.log('📤 Sent CSR preferences to iframe:', iframe.src || 'unknown');
            }
          } catch (e) {
            // Cross-origin iframe, try anyway
            console.log('📤 Attempting to send to iframe (may be cross-origin):', iframe.src || 'unknown');
          }
        });
        
        // Method 2: Try to send to parent window (if Admin is in iframe)
        if (window.parent && window.parent !== window) {
          try {
            window.parent.postMessage({
              type: 'CSR_PREFERENCES_UPDATE',
              preferences: newPreferences
            }, '*');
            console.log('📤 Sent CSR preferences to parent window');
          } catch (e) {
            console.warn('⚠️ Cannot send to parent (cross-origin):', e);
          }
        }
        
        // Method 3: Broadcast to all windows (for same-origin tabs)
        try {
          window.postMessage({
            type: 'CSR_PREFERENCES_UPDATE',
            preferences: newPreferences
          }, '*');
          console.log('📤 Broadcasted CSR preferences to all windows');
        } catch (e) {
          console.warn('⚠️ Error broadcasting:', e);
        }
        
        // Method 4: Use BroadcastChannel API (modern browsers)
        try {
          const channel = new BroadcastChannel('csr-preferences');
          channel.postMessage({
            type: 'CSR_PREFERENCES_UPDATE',
            preferences: newPreferences
          });
          channel.close();
          console.log('📤 Sent CSR preferences via BroadcastChannel');
        } catch (e) {
          console.warn('⚠️ BroadcastChannel not supported:', e);
        }
      } catch (e) {
        console.warn('⚠️ Error sending postMessage:', e);
      }
    }
    
    setArticles(updated); // Update state immediately
    saveArticles(updated);
    if (selectedArticle?.id === id) {
      setSelectedArticle({ ...selectedArticle, [field]: value });
    }
  };

  // Delete article
  const deleteArticle = (id) => {
    if (window.confirm('ต้องการลบบทความนี้หรือไม่?')) {
      saveArticles(articles.filter(a => a.id !== id));
      setSelectedArticle(null);
      setIsEditing(false);
    }
  };

  // Set featured article (toggle)
  const setFeatured = (id) => {
    const article = articles.find(a => a.id === id);
    
    if (!article) return;
    
    const isCsrArticle = article?.source === 'social-activities' || article?.id?.toString().startsWith('csr-');
    const isCurrentlyFeatured = article?.featured;
    const newFeaturedState = !isCurrentlyFeatured;
    
    // For CSR articles: toggle that article AND unset regular articles (only one featured at a time)
    // For regular articles: toggle current and unset other regular articles AND CSR articles
    const updated = articles.map(a => {
      if (a.id === id) {
        return { ...a, featured: newFeaturedState };
      }
      // If setting a CSR article as featured, unset all regular articles
      if (isCsrArticle && newFeaturedState) {
        if (a.source !== 'social-activities' && !a.id?.toString().startsWith('csr-')) {
          return { ...a, featured: false };
        }
      }
      // If setting a regular article as featured, unset all other articles (regular + CSR)
      if (!isCsrArticle && newFeaturedState) {
        return { ...a, featured: false };
      }
      // Keep other articles as is
      return a;
    });
    
    // If CSR article, save to preferences
    if (isCsrArticle) {
      const newPreferences = {
        ...csrPreferences,
        [id]: {
          ...csrPreferences[id] || {},
          featured: newFeaturedState
        }
      };
      setCsrPreferences(newPreferences);
      localStorage.setItem('news-csr-preferences', JSON.stringify(newPreferences));
      
      console.log('💾 Admin: Saved CSR preferences:', {
        articleId: id,
        articleTitle: getText(article, 'title'),
        articleTitleTh: article.titleTh,
        articleTitleEn: article.title,
        featured: newFeaturedState,
        allPreferences: newPreferences,
        articleSource: article.source,
        articleCategory: article.category
      });
      
      // Trigger storage event for other tabs/windows
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'news-csr-preferences',
        newValue: JSON.stringify(newPreferences),
        storageArea: localStorage
      }));
      // Also trigger custom event for same-tab listeners
      window.dispatchEvent(new CustomEvent('localStorageChange', {
        detail: { key: 'news-csr-preferences', value: newPreferences }
      }));
      
      // Send postMessage to Frontend (for cross-origin sync)
      try {
        // Method 1: Send to all iframes (for Live Editor preview)
        const iframes = document.querySelectorAll('iframe');
        iframes.forEach(iframe => {
          try {
            if (iframe.contentWindow) {
              iframe.contentWindow.postMessage({
                type: 'CSR_PREFERENCES_UPDATE',
                preferences: newPreferences
              }, '*');
              console.log('📤 Sent CSR preferences to iframe:', iframe.src || 'unknown');
            }
          } catch (e) {
            // Cross-origin iframe, try anyway
            console.log('📤 Attempting to send to iframe (may be cross-origin):', iframe.src || 'unknown');
          }
        });
        
        // Method 2: Try to send to parent window (if Admin is in iframe)
        if (window.parent && window.parent !== window) {
          try {
            window.parent.postMessage({
              type: 'CSR_PREFERENCES_UPDATE',
              preferences: newPreferences
            }, '*');
            console.log('📤 Sent CSR preferences to parent window');
          } catch (e) {
            console.warn('⚠️ Cannot send to parent (cross-origin):', e);
          }
        }
        
        // Method 3: Broadcast to all windows (for same-origin tabs)
        try {
          window.postMessage({
            type: 'CSR_PREFERENCES_UPDATE',
            preferences: newPreferences
          }, '*');
          console.log('📤 Broadcasted CSR preferences to all windows');
        } catch (e) {
          console.warn('⚠️ Error broadcasting:', e);
        }
        
        // Method 4: Use BroadcastChannel API (modern browsers)
        try {
          const channel = new BroadcastChannel('csr-preferences');
          channel.postMessage({
            type: 'CSR_PREFERENCES_UPDATE',
            preferences: newPreferences
          });
          channel.close();
          console.log('📤 Sent CSR preferences via BroadcastChannel');
        } catch (e) {
          console.warn('⚠️ BroadcastChannel not supported:', e);
        }
      } catch (e) {
        console.warn('⚠️ Error sending postMessage:', e);
      }
    } else if (newFeaturedState) {
      // If setting a regular article as featured, unset all CSR articles' featured status
      const csrArticleIds = articles
        .filter(a => (a.source === 'social-activities' || a.id?.toString().startsWith('csr-')) && a.featured)
        .map(a => a.id);
      
      if (csrArticleIds.length > 0) {
        const newPreferences = { ...csrPreferences };
        csrArticleIds.forEach(csrId => {
          newPreferences[csrId] = {
            ...newPreferences[csrId] || {},
            featured: false
          };
        });
        setCsrPreferences(newPreferences);
        localStorage.setItem('news-csr-preferences', JSON.stringify(newPreferences));
        
        console.log('💾 Admin: Unset CSR featured when setting regular article:', {
          regularArticleId: id,
          unsetCsrIds: csrArticleIds
        });
        
        // Trigger storage event
        window.dispatchEvent(new StorageEvent('storage', {
          key: 'news-csr-preferences',
          newValue: JSON.stringify(newPreferences),
          storageArea: localStorage
        }));
        window.dispatchEvent(new CustomEvent('localStorageChange', {
          detail: { key: 'news-csr-preferences', value: newPreferences }
        }));
      }
    }
    
    setArticles(updated); // Update state immediately
    saveArticles(updated);
    
    // Show feedback
    const articleTitle = getText(article, 'title') || 'บทความนี้';
    if (!isCurrentlyFeatured) {
      console.log(`✅ ตั้ง "${articleTitle}" เป็นบทความเด่นแล้ว`);
    } else {
      console.log(`ℹ️ ยกเลิก "${articleTitle}" จากบทความเด่นแล้ว`);
    }
  };

  // Compress and upload image
  const compressImage = (file, maxWidth = 1200, quality = 0.85) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new window.Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob(resolve, 'image/jpeg', quality);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  // Handle cover image upload
  const handleCoverImageUpload = async (e, articleId) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      const compressedFile = await compressImage(file, 1200, 0.85);
      const fileName = `news/${Date.now()}.jpg`;

      const { error } = await supabase.storage
        .from('media')
        .upload(fileName, compressedFile, { 
          upsert: true,
          contentType: 'image/jpeg',
        });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('media')
        .getPublicUrl(fileName);

      updateArticle(articleId, 'image', urlData.publicUrl);
    } catch (error) {
      console.error('Upload error:', error);
      alert('อัพโหลดไม่สำเร็จ: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  // Open detail editor in new tab
  const openDetailEditor = (articleId) => {
    // Save current articles first
    saveArticles(articles);
    // Open in new tab (use current origin, no /admin prefix for standalone mode)
    window.open(`/article-editor/${articleId}`, '_blank');
  };

  // Filter articles
  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         article.titleTh?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || article.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Get text based on language
  const getText = (article, field) => {
    const thField = field + 'Th';
    return language === 'th' ? (article[thField] || article[field]) : article[field];
  };

  return (
    <div className="news-articles-editor">
      {/* Header Controls */}
      <div className="editor-controls">
        <button className="btn-add-article" onClick={addArticle}>
          <Plus size={18} />
          <span>เพิ่มข่าวใหม่</span>
        </button>
        
        <div className="controls-right">
          <select 
            value={filterCategory} 
            onChange={(e) => setFilterCategory(e.target.value)}
            className="category-filter"
          >
            <option value="all">ทุกหมวด</option>
            {categories.map(cat => (
              <option key={cat.key} value={cat.key}>
                {language === 'th' ? cat.labelTh : (cat.label || cat.key)}
              </option>
            ))}
          </select>
          
          <input
            type="text"
            placeholder="🔍 ค้นหา..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {/* Articles List */}
      <div className="articles-list-panel">
        {filteredArticles.length === 0 ? (
          <div className="no-articles">
            <FileText size={48} />
            <p>ยังไม่มีบทความ</p>
            <button onClick={addArticle}>+ เพิ่มบทความแรก</button>
          </div>
        ) : (
          filteredArticles.map(article => {
            // Generate unique key: use source prefix for CSR articles to avoid conflicts
            const uniqueKey = article.source === 'social-activities' 
              ? `csr-${article.id}` 
              : `article-${article.id}`;
            
            return (
            <div 
              key={uniqueKey}
              className={`article-card ${selectedArticle?.id === article.id ? 'selected' : ''} ${!article.visible ? 'hidden-article' : ''}`}
              style={{
                display: 'flex',
                gap: '14px',
                padding: '14px',
                width: '100%',
                boxSizing: 'border-box',
                alignItems: 'flex-start',
                overflow: 'visible'
              }}
            >
              <div className="article-card-image">
                <img 
                  src={article.image} 
                  alt={getText(article, 'title')}
                  onError={(e) => { e.target.src = '/images/news-articles/placeholder.jpg'; }}
                />
                {article.featured && (
                  <span className="featured-badge">
                    <Star size={12} /> เด่น
                  </span>
                )}
                {!article.visible && <div className="hidden-badge">ซ่อน</div>}
              </div>
              
              <div 
                className="article-card-info"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  flex: '1 1 auto',
                  minWidth: 0,
                  maxWidth: 'calc(100% - 280px)',
                  paddingRight: '12px',
                  visibility: 'visible',
                  opacity: 1,
                  overflow: 'visible',
                  position: 'relative',
                  zIndex: 1
                }}
              >
                <span 
                  className="article-category"
                  style={{
                    display: 'inline-flex',
                    visibility: 'visible',
                    opacity: 1
                  }}
                >
                  {categories.find(c => c.key === article.category)?.[language === 'th' ? 'labelTh' : 'label'] || categories.find(c => c.key === article.category)?.key || article.category || 'ไม่มีหมวดหมู่'}
                </span>
                <h4 
                  className="article-title"
                  style={{
                    display: '-webkit-box',
                    visibility: 'visible',
                    opacity: 1,
                    margin: 0,
                    fontSize: '15px',
                    fontWeight: 600,
                    color: '#1a4b8c'
                  }}
                >
                  {getText(article, 'title') || 'บทความใหม่'}
                </h4>
                {(getText(article, 'subtitle') || getText(article, 'summary')) && (
                  <p 
                    className="article-subtitle"
                    style={{
                      display: '-webkit-box',
                      visibility: 'visible',
                      opacity: 1,
                      fontSize: '12px',
                      color: '#64748b',
                      margin: 0
                    }}
                  >
                    {getText(article, 'subtitle') || getText(article, 'summary') || ''}
                  </p>
                )}
                <div 
                  className="article-meta"
                  style={{
                    display: 'flex',
                    visibility: 'visible',
                    opacity: 1,
                    gap: '16px',
                    fontSize: '11px',
                    color: '#7a9bc7',
                    marginTop: '4px',
                    flexWrap: 'wrap'
                  }}
                >
                  <span><Calendar size={12} /> {article.date || 'ไม่มีวันที่'}</span>
                  {article.author && <span><User size={12} /> {article.author}</span>}
                  {article.readTime && <span>⏱️ {article.readTime}</span>}
                  {article.source === 'social-activities' && (
                    <span style={{ color: '#10b981', fontWeight: 600 }}>📌 CSR</span>
                  )}
                </div>
              </div>
              
              <div 
                className="article-card-actions"
                style={{
                  display: 'flex',
                  gap: '6px',
                  flexShrink: 0,
                  flexWrap: 'nowrap',
                  minWidth: 'fit-content',
                  width: 'auto',
                  paddingLeft: '4px',
                  visibility: 'visible',
                  opacity: 1
                }}
              >
                <button 
                  className="btn-edit-basic"
                  onClick={() => {
                    setSelectedArticle(article);
                    setIsEditing(true);
                  }}
                  title="แก้ไขข้อมูลพื้นฐาน"
                >
                  <Edit2 size={14} />
                </button>
                <button 
                  className="btn-edit-content"
                  onClick={() => openDetailEditor(article.id)}
                  title="แก้ไขเนื้อหา (หน้าใหม่)"
                >
                  <ExternalLink size={14} />
                </button>
                <button 
                  className={`btn-star ${article.featured ? 'active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setFeatured(article.id);
                  }}
                  title={article.featured ? 'ยกเลิกบทความเด่น' : 'ตั้งเป็นบทความเด่น'}
                >
                  <Star size={14} fill={article.featured ? 'currentColor' : 'none'} />
                </button>
                <button 
                  className={`btn-visibility ${!article.visible ? 'hidden' : ''}`}
                  onClick={() => updateArticle(article.id, 'visible', !article.visible)}
                  title={article.visible ? 'ซ่อน' : 'แสดง'}
                >
                  {article.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                </button>
                <button 
                  className="btn-delete-article"
                  onClick={() => deleteArticle(article.id)}
                  title="ลบข่าวนี้"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            );
          })
        )}
      </div>

      {/* Quick Edit Popup - Basic Info Only */}
      {isEditing && selectedArticle && (
        <div className="quick-edit-overlay" onClick={() => setIsEditing(false)}>
          <div className="quick-edit-modal" onClick={(e) => e.stopPropagation()}>
            <div className="quick-edit-header">
              <h3><Edit2 size={18} /> แก้ไขข้อมูลพื้นฐาน</h3>
              <button className="btn-close" onClick={() => setIsEditing(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="quick-edit-body">
              {/* Cover Image */}
              <div className="quick-edit-image">
                <div className="image-preview">
                  {isUploading ? (
                    <div className="uploading">
                      <RefreshCw size={24} className="spinning" />
                    </div>
                  ) : (
                    <img 
                      src={selectedArticle.image} 
                      alt="Cover"
                      onError={(e) => { e.target.src = '/images/news-articles/placeholder.jpg'; }}
                    />
                  )}
                </div>
                <div className="upload-cover-container">
                  <input
                    type="file"
                    accept="image/*"
                    className="cover-file-input"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleCoverImageUpload(e, selectedArticle.id);
                      }
                      e.target.value = '';
                    }}
                  />
                  <div className="upload-cover-label">
                    <Upload size={14} />
                    <span>เปลี่ยนรูป</span>
                  </div>
                </div>
              </div>

              {/* Fields */}
              <div className="quick-edit-fields">
                {/* Title - 5 Languages */}
                <div className="language-fields-group">
                  <h4>📝 หัวข้อ / Title</h4>
                  <div className="field-group">
                    <label>🇹🇭 ภาษาไทย</label>
                    <input
                      type="text"
                      value={selectedArticle.titleTh || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'titleTh', e.target.value)}
                      placeholder="หัวข้อภาษาไทย"
                    />
                  </div>
                  <div className="field-group">
                    <label>🇬🇧 English</label>
                    <input
                      type="text"
                      value={selectedArticle.title || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'title', e.target.value)}
                      placeholder="English Title"
                    />
                  </div>
                  <div className="field-group">
                    <label>🇮🇩 Bahasa Indonesia</label>
                    <input
                      type="text"
                      value={selectedArticle.titleId || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'titleId', e.target.value)}
                      placeholder="Judul Artikel"
                    />
                  </div>
                  <div className="field-group">
                    <label>🇲🇾 Bahasa Melayu</label>
                    <input
                      type="text"
                      value={selectedArticle.titleMs || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'titleMs', e.target.value)}
                      placeholder="Tajuk Artikel"
                    />
                  </div>
                  <div className="field-group">
                    <label>🇸🇦 العربية</label>
                    <input
                      type="text"
                      value={selectedArticle.titleAr || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'titleAr', e.target.value)}
                      placeholder="عنوان المقال"
                      dir="rtl"
                    />
                  </div>
                </div>

                {/* Subtitle - 5 Languages */}
                <div className="language-fields-group">
                  <h4>📄 คำบรรยาย / Subtitle</h4>
                  <div className="field-group">
                    <label>🇹🇭 ภาษาไทย</label>
                    <input
                      type="text"
                      value={selectedArticle.subtitleTh || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'subtitleTh', e.target.value)}
                      placeholder="คำบรรยายภาษาไทย"
                    />
                  </div>
                  <div className="field-group">
                    <label>🇬🇧 English</label>
                    <input
                      type="text"
                      value={selectedArticle.subtitle || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'subtitle', e.target.value)}
                      placeholder="English Subtitle"
                    />
                  </div>
                  <div className="field-group">
                    <label>🇮🇩 Bahasa Indonesia</label>
                    <input
                      type="text"
                      value={selectedArticle.subtitleId || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'subtitleId', e.target.value)}
                      placeholder="Subjudul Artikel"
                    />
                  </div>
                  <div className="field-group">
                    <label>🇲🇾 Bahasa Melayu</label>
                    <input
                      type="text"
                      value={selectedArticle.subtitleMs || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'subtitleMs', e.target.value)}
                      placeholder="Sari Kata Artikel"
                    />
                  </div>
                  <div className="field-group">
                    <label>🇸🇦 العربية</label>
                    <input
                      type="text"
                      value={selectedArticle.subtitleAr || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'subtitleAr', e.target.value)}
                      placeholder="العنوان الفرعي"
                      dir="rtl"
                    />
                  </div>
                </div>

                {/* Summary - 5 Languages */}
                <div className="language-fields-group">
                  <h4>📋 สรุป / Summary</h4>
                  <div className="field-group">
                    <label>🇹🇭 ภาษาไทย</label>
                    <textarea
                      value={selectedArticle.summaryTh || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'summaryTh', e.target.value)}
                      placeholder="สรุปบทความ"
                      rows={2}
                    />
                  </div>
                  <div className="field-group">
                    <label>🇬🇧 English</label>
                    <textarea
                      value={selectedArticle.summary || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'summary', e.target.value)}
                      placeholder="Article summary"
                      rows={2}
                    />
                  </div>
                  <div className="field-group">
                    <label>🇮🇩 Bahasa Indonesia</label>
                    <textarea
                      value={selectedArticle.summaryId || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'summaryId', e.target.value)}
                      placeholder="Ringkasan artikel"
                      rows={2}
                    />
                  </div>
                  <div className="field-group">
                    <label>🇲🇾 Bahasa Melayu</label>
                    <textarea
                      value={selectedArticle.summaryMs || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'summaryMs', e.target.value)}
                      placeholder="Ringkasan artikel"
                      rows={2}
                    />
                  </div>
                  <div className="field-group">
                    <label>🇸🇦 العربية</label>
                    <textarea
                      value={selectedArticle.summaryAr || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'summaryAr', e.target.value)}
                      placeholder="ملخص المقال"
                      rows={2}
                      dir="rtl"
                    />
                  </div>
                </div>

                <div className="field-row">
                  <div className="field-group">
                    <label><Tag size={12} /> หมวดหมู่</label>
                    <select
                      value={selectedArticle.category}
                      onChange={(e) => updateArticle(selectedArticle.id, 'category', e.target.value)}
                    >
                      {categories.map(cat => (
                        <option key={cat.key} value={cat.key}>
                          {language === 'th' ? cat.labelTh : (cat.label || cat.key)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field-group">
                    <label><Calendar size={12} /> วันที่</label>
                    <input
                      type="date"
                      value={selectedArticle.date}
                      onChange={(e) => updateArticle(selectedArticle.id, 'date', e.target.value)}
                    />
                  </div>
                </div>

                <div className="field-row">
                  <div className="field-group">
                    <label><User size={12} /> ผู้เขียน</label>
                    <input
                      type="text"
                      value={selectedArticle.author || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'author', e.target.value)}
                      placeholder="ชื่อผู้เขียน"
                    />
                  </div>
                  <div className="field-group">
                    <label>⏱️ เวลาอ่าน</label>
                    <input
                      type="text"
                      value={selectedArticle.readTime || ''}
                      onChange={(e) => updateArticle(selectedArticle.id, 'readTime', e.target.value)}
                      placeholder="5 min"
                    />
                  </div>
                </div>

                <div className="field-group">
                  <label>Tags (คั่นด้วย comma)</label>
                  <input
                    type="text"
                    value={(selectedArticle.tags || []).join(', ')}
                    onChange={(e) => {
                      const tags = e.target.value.split(',').map(t => t.trim()).filter(Boolean);
                      updateArticle(selectedArticle.id, 'tags', tags);
                    }}
                    placeholder="Events, News, Promotion"
                  />
                </div>

                <div className="options-row">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={selectedArticle.featured}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFeatured(selectedArticle.id);
                        } else {
                          updateArticle(selectedArticle.id, 'featured', false);
                        }
                      }}
                    />
                    <Star size={14} />
                    <span>บทความเด่น</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={selectedArticle.visible}
                      onChange={(e) => updateArticle(selectedArticle.id, 'visible', e.target.checked)}
                    />
                    <Eye size={14} />
                    <span>เผยแพร่</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="quick-edit-footer">
              <button 
                className="btn-edit-content-large"
                onClick={() => {
                  setIsEditing(false);
                  openDetailEditor(selectedArticle.id);
                }}
              >
                <ExternalLink size={16} />
                แก้ไขเนื้อหาบทความ (หน้าใหม่)
              </button>
              <button className="btn-done" onClick={() => setIsEditing(false)}>
                ✓ เสร็จสิ้น
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="instructions">
        <p>✏️ คลิก <Edit2 size={12} style={{display:'inline'}}/> เพื่อแก้ไขข้อมูลพื้นฐาน</p>
        <p>📄 คลิก <ExternalLink size={12} style={{display:'inline'}}/> เพื่อแก้ไขเนื้อหาบทความ (เปิดหน้าใหม่พร้อม Live Preview)</p>
      </div>
    </div>
  );
};

export default NewsArticlesEditor;
