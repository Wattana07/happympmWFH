/**
 * News & Articles Section Component
 * ข่าวสารและบทความ - ดึงข้อมูลจาก CMS + Realtime Updates
 */

import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { getAllHomeContent } from '../../lib/api/content';
import { getSocialActivitiesAsNews } from '../../lib/api/socialActivity';
import "./newsArticles.css";

// Default articles - แสดงทันทีก่อนโหลด CMS
const defaultArticles = [
  {
    id: 1,
    title: "ครบรอบ 26 ปี Happy MPM",
    titleEn: "26 Years of Happy MPM",
    subtitle: "ฉลองความสำเร็จและนวัตกรรมตลอดหลายทศวรรษ",
    subtitleEn: "Celebrating decades of success and innovation",
    date: "2024-05-29",
    category: "anniversary",
    image: "/images/news-articles/26 years.jpg",
    featured: true,
    visible: true,
  },
  {
    id: 2,
    title: "งาน Open House 2024",
    titleEn: "Open House Event 2024",
    date: "2024-05-25",
    category: "events",
    image: "/images/news-articles/Open House.jpg",
    visible: true,
  },
  {
    id: 3,
    title: "ยินดีกับนักธุรกิจที่ประสบความสำเร็จ",
    titleEn: "Congratulations to Our Top Performers",
    date: "2024-05-20",
    category: "business",
    image: "/images/news-articles/Congratulations.jpg",
    visible: true,
  },
  {
    id: 4,
    title: "ขอขอบคุณทุกท่าน",
    titleEn: "We Express Our Gratitude",
    date: "2024-05-15",
    category: "announcements",
    image: "/images/news-articles/We express.jpg",
    visible: true,
  },
  {
    id: 5,
    title: "กิจกรรมชุมชน Happy MPM",
    titleEn: "Happy MPM Community Event",
    date: "2024-05-10",
    category: "events",
    image: "/images/news-articles/Happy MPM.jpg",
    visible: true,
  },
  {
    id: 6,
    title: "เปิดตัวโปรแกรมการอบรมใหม่",
    titleEn: "New Training Program Launched",
    date: "2024-05-05",
    category: "training",
    image: "/images/news-articles/Happy MPM.jpg",
    visible: true,
  },
  {
    id: 7,
    title: "งานมอบรางวัลประจำปี 2024",
    titleEn: "Awards Ceremony 2024",
    date: "2024-04-30",
    category: "events",
    image: "/images/news-articles/26 years.jpg",
    visible: true,
  },
  {
    id: 8,
    title: "อัพเดตนวัตกรรมผลิตภัณฑ์",
    titleEn: "Product Innovation Update",
    date: "2024-04-25",
    category: "business",
    image: "/images/news-articles/Open House.jpg",
    visible: true,
  },
];

// Default category labels (fallback)
const defaultCategoryLabels = {
  events: { th: 'กิจกรรม', en: 'Events', id: 'Events', ms: 'Events', ar: 'Events' },
  business: { th: 'ธุรกิจ', en: 'Business', id: 'Business', ms: 'Business', ar: 'Business' },
  training: { th: 'การอบรม', en: 'Training', id: 'Training', ms: 'Training', ar: 'Training' },
  announcements: { th: 'ประกาศ', en: 'Announcements', id: 'Announcements', ms: 'Announcements', ar: 'Announcements' },
  products: { th: 'สินค้า', en: 'Products', id: 'Products', ms: 'Products', ar: 'Products' },
  anniversary: { th: 'ครบรอบ', en: 'Anniversary', id: 'Anniversary', ms: 'Anniversary', ar: 'Anniversary' },
  news: { th: 'ข่าวสาร', en: 'News', id: 'News', ms: 'News', ar: 'News' },
  csr: { th: 'กิจกรรมเพื่อสังคม CSR', en: 'CSR Social Activities', id: 'Kegiatan Sosial CSR', ms: 'Aktiviti Sosial CSR', ar: 'أنشطة اجتماعية للمسؤولية الاجتماعية' },
};

const NewsArticles = ({ language = 'th', t, setCurrentPage, setArticleId, sectionTitle }) => {
  const sectionHeading = sectionTitle && (sectionTitle.title_th || sectionTitle.title_en)
    ? (language === 'th' ? (sectionTitle.title_th || sectionTitle.title_en) : (sectionTitle.title_en || sectionTitle.title_th))
    : (t?.newsArticles?.title || 'ข่าวสารและบทความ');
  const navigate = useNavigate();
  const [articles, setArticles] = useState(defaultArticles);
  const [activeTab, setActiveTab] = useState("all");
  const [categories, setCategories] = useState([]);
  const [categoryLabels, setCategoryLabels] = useState(defaultCategoryLabels);
  const [isLoading, setIsLoading] = useState(false);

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
            // Ensure 'csr' category exists (for CSR articles from social-activities)
            const hasCsr = parsed.some(cat => cat.key === 'csr');
            const categoriesWithCsr = hasCsr 
              ? parsed 
              : [...parsed, { key: 'csr', label: 'CSR', labelTh: 'กิจกรรมเพื่อสังคม CSR' }];
            
            setCategories(categoriesWithCsr);
            
            // Build category labels map
            const labelsMap = {};
            categoriesWithCsr.forEach(cat => {
              labelsMap[cat.key] = {
                th: cat.labelTh || cat.key,
                en: cat.label || cat.key,
                id: cat.label || cat.key,
                ms: cat.label || cat.key,
                ar: cat.label || cat.key,
              };
            });
            // Add CSR to categoryLabels if not exists
            if (!labelsMap.csr) {
              labelsMap.csr = defaultCategoryLabels.csr;
            }
            setCategoryLabels(labelsMap);
            return;
          }
        } catch (e) {
          console.warn('Error parsing categories:', e);
        }
      }

      // Use default categories if none found
      const defaultCategories = [
        { key: 'events', label: 'Events', labelTh: 'กิจกรรม' },
        { key: 'business', label: 'Business', labelTh: 'ธุรกิจ' },
        { key: 'training', label: 'Training', labelTh: 'การอบรม' },
        { key: 'announcements', label: 'Announcements', labelTh: 'ประกาศ' },
        { key: 'products', label: 'Products', labelTh: 'สินค้า' },
        { key: 'anniversary', label: 'Anniversary', labelTh: 'ครบรอบ' },
        { key: 'news', label: 'News', labelTh: 'ข่าวสาร' },
        { key: 'csr', label: 'CSR', labelTh: 'กิจกรรมเพื่อสังคม CSR' },
      ];
      setCategories(defaultCategories);
      setCategoryLabels(defaultCategoryLabels);
    } catch (error) {
      console.error('Error loading categories:', error);
      setCategoryLabels(defaultCategoryLabels);
    }
  }, []);

  // Load CMS data
  const loadCMSData = useCallback(async (showLoading = false) => {
    if (showLoading) setIsLoading(true);
    try {
      const content = await getAllHomeContent();
      const articlesData = content['news-articles']?.articles || {};

      let parsed = [];
      if (articlesData) {
        if (typeof articlesData === 'object') {
          const jsonString = articlesData[language] || articlesData.en || articlesData.th;
          if (typeof jsonString === 'string') {
            try {
              parsed = JSON.parse(jsonString);
            } catch (e) {
              console.warn('Error parsing articles JSON string:', e);
            }
          } else if (Array.isArray(jsonString)) {
            parsed = jsonString;
          }
        } else if (Array.isArray(articlesData)) {
          parsed = articlesData;
        } else if (typeof articlesData === 'string') {
          try {
            parsed = JSON.parse(articlesData);
          } catch (e) {
            console.warn('Error parsing direct articles string:', e);
          }
        }
      }

      // Load social activities as news articles (CSR category)
      let csrArticles = [];
      try {
        csrArticles = await getSocialActivitiesAsNews(language);
        console.log('✅ Loaded CSR articles from social-activities:', csrArticles.length, 'items');
      } catch (error) {
        console.warn('⚠️ Error loading CSR articles (non-critical):', error.message);
        // Don't throw - CSR articles are optional
      }

      // Load CSR preferences from localStorage (featured, visible states)
      let csrPreferences = {};
      try {
        const saved = localStorage.getItem('news-csr-preferences');
        if (saved) {
          csrPreferences = JSON.parse(saved);
          console.log('✅ Loaded CSR preferences from localStorage:', Object.keys(csrPreferences).length, 'items', csrPreferences);
        } else {
          console.log('⚠️ No CSR preferences found in localStorage');
        }
      } catch (e) {
        console.warn('⚠️ Error loading CSR preferences:', e);
      }

      // Apply saved preferences to CSR articles (featured, visible)
      // Try to match by ID first (with type coercion), then by title as fallback
      const csrArticlesWithPreferences = csrArticles.map(csr => {
        // Try multiple ID formats for matching
        let pref = csrPreferences[csr.id] 
          || csrPreferences[String(csr.id)]
          || csrPreferences[Number(csr.id)];
        
        // Fallback: try to match by title if ID doesn't match
        if (!pref) {
          const csrTitle = csr.title || csr.titleTh || '';
          // Find preference by matching title
          for (const [prefId, prefData] of Object.entries(csrPreferences)) {
            // Try to find article with this ID to get its title
            const prefArticle = csrArticles.find(a => 
              String(a.id) === String(prefId) || 
              Number(a.id) === Number(prefId) ||
              a.id === prefId
            );
            if (prefArticle) {
              const prefTitle = prefArticle.title || prefArticle.titleTh || '';
              if (prefTitle && csrTitle && prefTitle.trim() === csrTitle.trim()) {
                pref = prefData;
                console.log(`🔄 Matched CSR preference by title: "${csrTitle}" (ID: ${prefId} -> ${csr.id})`);
                // Update preference key to use current ID
                if (prefId !== csr.id) {
                  csrPreferences[csr.id] = prefData;
                  delete csrPreferences[prefId];
                  localStorage.setItem('news-csr-preferences', JSON.stringify(csrPreferences));
                }
                break;
              }
            }
          }
        }
        
        // Apply preferences if exists, otherwise keep original values
        const featured = pref?.featured !== undefined ? pref.featured : (csr.featured ?? false);
        const visible = pref?.visible !== undefined ? pref.visible : (csr.visible ?? true);
        
        return { 
          ...csr, 
          featured: featured,
          visible: visible
        };
      });
      
      console.log('📋 CSR Articles with preferences:', csrArticlesWithPreferences.map(a => ({
        id: a.id,
        title: a.title || a.titleTh,
        featured: a.featured,
        visible: a.visible
      })));
      
      const prefKeys = Object.keys(csrPreferences);
      console.log('💾 Stored preferences:', prefKeys.length > 0 ? prefKeys.map(id => ({
        id,
        ...csrPreferences[id]
      })) : '[] (empty)', 'Full object:', csrPreferences);
      
      // Also check localStorage directly
      const directCheck = localStorage.getItem('news-csr-preferences');
      console.log('🔍 Direct localStorage check:', directCheck ? JSON.parse(directCheck) : 'null');

      // Merge regular articles with CSR articles
      const allArticles = [...parsed, ...csrArticlesWithPreferences];

      if (Array.isArray(allArticles)) {
        // Filter out articles with deleted categories
        // Always show CSR articles (category = 'csr') even if categories not loaded yet
        const visibleArticles = allArticles.filter(a => {
          // Check visible first (apply preferences)
          if (a.visible === false) return false;
          
          // Always show CSR articles (if visible)
          if (a.category === 'csr' || a.source === 'social-activities') {
            return true;
          }
          
          // Check if category exists in categories list for other articles
          if (a.category && categories.length > 0) {
            return categories.some(cat => cat.key === a.category);
          }
          
          // If no categories loaded yet, show all
          return true;
        });
        
        // Sort: featured articles first (only one should be featured at a time)
        // Priority: Regular featured > CSR featured > Others (by date)
        visibleArticles.sort((a, b) => {
          const aIsFeatured = a.featured;
          const bIsFeatured = b.featured;
          const aIsCsr = a.source === 'social-activities' || a.category === 'csr';
          const bIsCsr = b.source === 'social-activities' || b.category === 'csr';
          
          // Priority 1: Regular featured articles come first (if any)
          if (aIsFeatured && !aIsCsr && (!bIsFeatured || bIsCsr)) return -1;
          if (bIsFeatured && !bIsCsr && (!aIsFeatured || aIsCsr)) return 1;
          
          // Priority 2: CSR featured articles (if no regular featured)
          if (aIsFeatured && aIsCsr && !bIsFeatured) return -1;
          if (bIsFeatured && bIsCsr && !aIsFeatured) return 1;
          
          // Priority 3: If both featured (shouldn't happen, but just in case), regular first
          if (aIsFeatured && bIsFeatured) {
            if (!aIsCsr && bIsCsr) return -1;
            if (aIsCsr && !bIsCsr) return 1;
            // Both same type, sort by date
            const dateA = new Date(a.date || 0);
            const dateB = new Date(b.date || 0);
            return dateB - dateA; // Newest first
          }
          
          // Priority 4: If both not featured, sort by date
          const dateA = new Date(a.date || 0);
          const dateB = new Date(b.date || 0);
          return dateB - dateA; // Newest first
        });
        
        const featuredCount = visibleArticles.filter(a => a.featured).length;
        const featuredArticles = visibleArticles.filter(a => a.featured);
        
        console.log('✅ NewsArticles updated:', {
          total: visibleArticles.length,
          regular: parsed.length,
          csr: csrArticles.length,
          featured: featuredCount,
          featuredArticles: featuredArticles.map(a => ({
            id: a.id,
            title: a.title || a.titleTh,
            source: a.source || 'regular'
          })),
          language: language
        });
        
        setArticles(visibleArticles);
      }
    } catch (error) {
      console.error('❌ Error loading CMS:', error);
      // Set default articles on error to prevent blank page
      setArticles(defaultArticles);
    } finally {
      if (showLoading) setIsLoading(false);
    }
  }, [language, categories]); // Add categories dependency

  // Manual reload function
  const handleReload = useCallback(async () => {
    console.log('🔄 Reload button clicked - Loading news and CSR articles...');
    await loadCategories();
    await loadCMSData(true);
    console.log('✅ Reload complete');
  }, [loadCategories, loadCMSData]);

  // Load categories on mount
  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // Initial load + Realtime subscription
  useEffect(() => {
    let channel = null;
    let isMounted = true;
    let pollInterval = null;

    const setupRealtimeAndLoad = async () => {
      await loadCMSData();

      if (!isMounted) return;

      // Subscribe to both news-articles and social-activities changes
      channel = supabase
        .channel('news-articles-realtime')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'site_content',
          filter: 'section_id=eq.news-articles'
        }, () => {
          console.log('NewsArticles realtime update detected');
          loadCategories(); // Reload categories first
          loadCMSData();
        })
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'site_content',
          filter: 'section_id=eq.social-activities'
        }, () => {
          console.log('Social activities realtime update detected');
          loadCMSData(); // Reload to get updated CSR articles
        })
        .subscribe();
    };

    setupRealtimeAndLoad();

    // Listen for postMessage from admin
    const handleMessage = (event) => {
      if (event.data?.type === 'CMS_REFRESH' || event.data?.type === 'CMS_REFRESH_NEWS-ARTICLES') {
        console.log('NewsArticles: Received refresh signal');
        loadCategories(); // Reload categories first
        loadCMSData();
      } else if (event.data?.type === 'CSR_PREFERENCES_UPDATE') {
        console.log('📥 NewsArticles: Received CSR preferences update from admin', event.data.preferences);
        // Update localStorage with new preferences
        if (event.data.preferences) {
          localStorage.setItem('news-csr-preferences', JSON.stringify(event.data.preferences));
          console.log('💾 Updated localStorage with new preferences:', event.data.preferences);
          loadCMSData(); // Reload to apply new preferences
        }
      }
    };
    window.addEventListener('message', handleMessage);
    
    // Also listen for BroadcastChannel (modern browsers)
    let broadcastChannel = null;
    try {
      broadcastChannel = new BroadcastChannel('csr-preferences');
      broadcastChannel.onmessage = (event) => {
        if (event.data?.type === 'CSR_PREFERENCES_UPDATE') {
          console.log('📥 NewsArticles: Received CSR preferences via BroadcastChannel', event.data.preferences);
          if (event.data.preferences) {
            localStorage.setItem('news-csr-preferences', JSON.stringify(event.data.preferences));
            console.log('💾 Updated localStorage with new preferences (BroadcastChannel)');
            loadCMSData();
          }
        }
      };
    } catch (e) {
      console.warn('⚠️ BroadcastChannel not supported:', e);
    }

    // Listen for localStorage changes (CSR preferences)
    const handleStorageChange = (e) => {
      if (e.key === 'news-csr-preferences') {
        console.log('📢 NewsArticles: CSR preferences changed (storage event), reloading...', e.newValue);
        try {
          const newPrefs = e.newValue ? JSON.parse(e.newValue) : {};
          console.log('📢 Parsed new preferences:', newPrefs);
        } catch (err) {
          console.warn('⚠️ Error parsing new preferences:', err);
        }
        loadCMSData(); // Reload to apply new preferences
      }
    };
    window.addEventListener('storage', handleStorageChange);
    
    // Also listen for custom storage events (for same-tab updates)
    const handleLocalStorageChange = (e) => {
      if (e.detail?.key === 'news-csr-preferences') {
        console.log('📢 NewsArticles: CSR preferences changed (custom event), reloading...', e.detail.value);
        loadCMSData();
      }
    };
    window.addEventListener('localStorageChange', handleLocalStorageChange);
    
    // Also poll localStorage periodically (fallback for same-tab updates)
    let lastPreferences = localStorage.getItem('news-csr-preferences');
    pollInterval = setInterval(() => {
      const currentPreferences = localStorage.getItem('news-csr-preferences');
      if (currentPreferences !== lastPreferences) {
        console.log('📢 NewsArticles: CSR preferences changed (polling), reloading...');
        console.log('📢 Old:', lastPreferences);
        console.log('📢 New:', currentPreferences);
        lastPreferences = currentPreferences;
        loadCMSData();
      }
    }, 500); // Check every 500ms for faster sync

    return () => {
      isMounted = false;
      window.removeEventListener('message', handleMessage);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('localStorageChange', handleLocalStorageChange);
      if (broadcastChannel) {
        broadcastChannel.close();
      }
      if (pollInterval) {
        clearInterval(pollInterval);
      }
      if (channel) {
        channel.unsubscribe();
      }
    };
  }, [loadCMSData, loadCategories]);

  // Get text based on language (5 languages: th, en, id, ms, ar)
  const getText = (article, field) => {
    const langSuffix = { th: 'Th', en: 'En', id: 'Id', ms: 'Ms', ar: 'Ar' };
    const suffix = langSuffix[language] || 'Th';
    const langField = field + suffix;
    // Try language-specific field first, then fallback to Thai then base field
    return article[langField] || article[field + 'Th'] || article[field];
  };

  // Get featured article (prioritize CSR featured, then regular featured, then first article)
  const featuredArticles = articles.filter(a => a.featured);
  const mainNews = featuredArticles.length > 0 
    ? featuredArticles[0] // First featured article (already sorted: CSR first if both featured)
    : articles[0]; // Fallback to first article if no featured

  // Get remaining articles (excluding mainNews)
  const otherArticles = articles.filter(a => a.id !== mainNews?.id);
  
  // Debug log
  if (featuredArticles.length > 0) {
    console.log('⭐ Featured articles found:', featuredArticles.length, featuredArticles.map(a => ({
      id: a.id,
      title: a.title || a.titleTh,
      source: a.source || 'regular'
    })));
  }

  // Category tabs - dynamically generated from CMS categories
  const categoryTabs = [
    { key: "all", label: t?.newsArticles?.allNews || "ทั้งหมด" },
    ...categories.map(cat => ({
      key: cat.key,
      label: language === 'th' ? (cat.labelTh || cat.key) : (cat.label || cat.key)
    }))
  ];

  // Filter articles by category
  const filteredArticles = activeTab === "all" 
    ? otherArticles 
    : otherArticles.filter(article => article.category?.toLowerCase() === activeTab.toLowerCase());

  // Format date
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now - date;
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      
      if (diffDays < 1) return language === 'th' ? 'วันนี้' : 'Today';
      if (diffDays < 7) return language === 'th' ? `${diffDays} วันที่แล้ว` : `${diffDays} days ago`;
      if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7);
        return language === 'th' ? `${weeks} สัปดาห์ที่แล้ว` : `${weeks} weeks ago`;
      }
      const months = Math.floor(diffDays / 30);
      return language === 'th' ? `${months} เดือนที่แล้ว` : `${months} months ago`;
    } catch {
      return dateStr;
    }
  };

  // Get category label
  const getCategoryLabel = (category) => {
    return categoryLabels[category]?.[language] || category;
  };

  return (
    <section className="news-articles-section">
      <div className="container">
        {/* Header */}
        <div className="news-articles-header">
          <h1 className="section-title">{sectionHeading}</h1>
          <button 
            className="reload-news-btn"
            onClick={handleReload}
            disabled={isLoading}
            title="โหลดข่าวใหม่ (รวม CSR)"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              background: isLoading ? '#94a3b8' : '#1a4b8c',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
              visibility: 'visible',
              opacity: 1
            }}
          >
            <RefreshCw size={16} className={isLoading ? 'spinning' : ''} />
            <span>{isLoading ? 'กำลังโหลด...' : 'โหลดข่าวใหม่'}</span>
          </button>
        </div>

        {!mainNews ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#666' }}>
            <p>ไม่มีข่าวในขณะนี้</p>
            <button 
              className="reload-news-btn"
              onClick={handleReload}
              disabled={isLoading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                background: isLoading ? '#94a3b8' : '#1a4b8c',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                marginTop: '20px'
              }}
            >
              <RefreshCw size={16} className={isLoading ? 'spinning' : ''} />
              <span>{isLoading ? 'กำลังโหลด...' : 'โหลดข่าวใหม่'}</span>
            </button>
          </div>
        ) : (

        <div className="news-articles-container">
          {/* Main News */}
          <div className="main-news-section">
            <div 
              className="main-news-card"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                navigate(`/news-article/${mainNews.id}`);
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className="main-news-image">
                <img 
                  src={mainNews.image} 
                  alt={getText(mainNews, 'title')}
                  onError={(e) => { e.target.src = '/images/news-articles/placeholder.jpg'; }}
                />
                <span className="news-tag">{getCategoryLabel(mainNews.category)}</span>
              </div>
              <div className="main-news-content">
                <h2 className="main-news-title">{getText(mainNews, 'title')}</h2>
                <p className="main-news-subtitle">{getText(mainNews, 'subtitle')}</p>
                <p className="news-date">{formatDate(mainNews.date)}</p>
              </div>
            </div>
          </div>

          {/* Articles Section */}
          <div className="articles-section">
            {/* Category Tabs */}
            <div className="articles-header">
              <h3 className="articles-title">{t?.common?.allArticles || "บทความ"}</h3>
              <div className="category-tabs">
                {categoryTabs.map((category) => (
                  <button
                    key={category.key}
                    className={`category-tab ${activeTab === category.key ? "active" : ""}`}
                    onClick={() => setActiveTab(category.key)}
                  >
                    {category.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Articles List */}
            <div className="articles-list">
              {filteredArticles.map((article, index) => {
                // Generate unique key: use source prefix for CSR articles to avoid conflicts
                const uniqueKey = article.source === 'social-activities' 
                  ? `csr-${article.id}` 
                  : `article-${article.id}`;
                
                return (
                <div key={uniqueKey} className="article-item">
                  <div className="article-number">{index + 1}</div>
                  <div className="article-image">
                    <img 
                      src={article.image} 
                      alt={getText(article, 'title')}
                      onError={(e) => { e.target.src = '/images/news-articles/placeholder.jpg'; }}
                    />
                  </div>
                  <div className="article-content">
                    <h4 className="article-title">{getText(article, 'title')}</h4>
                    <p className="article-date">{formatDate(article.date)}</p>
                  </div>
                  <button 
                    className="read-more-btn"
                    onClick={() => {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                      navigate(`/news-article/${article.id}`);
                    }}
                  >
                    {t?.common?.readMore || "อ่านเพิ่มเติม"} →
                  </button>
                </div>
                );
              })}
            </div>

            {/* Read All News Button */}
            <div className="read-all-news">
              <button 
                className="read-all-news-link"
                onClick={() => navigate('/all-news')}
              >
                {t?.news?.readAllNews || "อ่านข่าวทั้งหมด"} →
              </button>
            </div>
          </div>
        </div>
        )}
      </div>
    </section>
  );
};

export default NewsArticles;
