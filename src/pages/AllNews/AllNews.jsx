import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { getAllHomeContent } from "../../lib/api/content";
import { getSocialActivitiesAsNews } from "../../lib/api/socialActivity";
import Footer from "../../components/Footer/Footer";
import "./allNews.css";

const AllNews = ({ language = "th", t, setCurrentPage, setLanguage, setBusinessToolId, setArticleId }) => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [articles, setArticles] = useState([]);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
            // Build categories array with translated labels
            const allCategory = language === 'th' ? "ทั้งหมด" : language === 'en' ? "All" : language === 'id' ? "Semua" : language === 'ms' ? "Semua" : "الكل";
            const categoryList = [
              allCategory,
              ...parsed.map(cat => language === 'th' ? cat.labelTh : (cat.label || cat.key))
            ];
            setCategories(categoryList);
            return;
          }
        } catch (e) {
          console.warn('Error parsing categories:', e);
        }
      }

      // Default categories if none found
      const defaultCategories = [
        language === 'th' ? "ทั้งหมด" : language === 'en' ? "All" : language === 'id' ? "Semua" : language === 'ms' ? "Semua" : "الكل",
        language === 'th' ? "ข่าว" : language === 'en' ? "News" : language === 'id' ? "Berita" : language === 'ms' ? "Berita" : "الأخبار",
        language === 'th' ? "กิจกรรม" : language === 'en' ? "Events" : language === 'id' ? "Acara" : language === 'ms' ? "Acara" : "الأحداث",
        language === 'th' ? "ธุรกิจ" : language === 'en' ? "Business" : language === 'id' ? "Bisnis" : language === 'ms' ? "Perniagaan" : "الأعمال",
        language === 'th' ? "ผลิตภัณฑ์" : language === 'en' ? "Products" : language === 'id' ? "Produk" : language === 'ms' ? "Produk" : "المنتجات",
        language === 'th' ? "การฝึกอบรม" : language === 'en' ? "Training" : language === 'id' ? "Pelatihan" : language === 'ms' ? "Latihan" : "التدريب",
        language === 'th' ? "ครบรอบ" : language === 'en' ? "Anniversary" : language === 'id' ? "Peringatan" : language === 'ms' ? "Peringatan" : "الذكرى السنوية",
        language === 'th' ? "กิจกรรมเพื่อสังคม CSR" : language === 'en' ? "CSR Social Activities" : language === 'id' ? "Kegiatan Sosial CSR" : language === 'ms' ? "Aktiviti Sosial CSR" : "أنشطة اجتماعية للمسؤولية الاجتماعية"
      ];
      setCategories(defaultCategories);
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  }, [language]);

  // Load articles from CMS
  const loadArticles = useCallback(async () => {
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
        console.log('Loaded CSR articles from social-activities:', csrArticles.length, 'items');
      } catch (error) {
        console.warn('Error loading CSR articles:', error);
      }

      // Merge regular articles with CSR articles
      const allArticles = [...parsed, ...csrArticles];

      if (Array.isArray(allArticles)) {
        // Filter out articles with deleted categories
        const visibleArticles = allArticles.filter(a => {
          if (a.visible === false) return false;
          // Check if category exists in categories list (if categories loaded)
          if (a.category && categories.length > 0) {
            const categoryKeys = categories.map(cat => {
              // Extract key from translated label
              const allCategory = language === 'th' ? "ทั้งหมด" : language === 'en' ? "All" : language === 'id' ? "Semua" : language === 'ms' ? "Semua" : "الكل";
              if (cat === allCategory) return 'all';
              // Try to match by label
              return cat.toLowerCase();
            });
            return true; // For now, show all if categories not fully loaded
          }
          return true;
        });
        setArticles(visibleArticles);
      }
    } catch (error) {
      console.error('Error loading articles:', error);
    }
  }, [language, categories]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  // Get category key from translated label
  const getCategoryKey = (translatedCat) => {
    const allCategory = language === 'th' ? "ทั้งหมด" : language === 'en' ? "All" : language === 'id' ? "Semua" : language === 'ms' ? "Semua" : "الكل";
    if (translatedCat === allCategory) return "all";
    
    // Try to find matching category from CMS
    // This is a simplified approach - in production, you'd want to store the mapping
    const categoryMap = {
      [language === 'th' ? "ข่าว" : language === 'en' ? "News" : language === 'id' ? "Berita" : language === 'ms' ? "Berita" : "الأخبار"]: "news",
      [language === 'th' ? "กิจกรรม" : language === 'en' ? "Events" : language === 'id' ? "Acara" : language === 'ms' ? "Acara" : "الأحداث"]: "events",
      [language === 'th' ? "ธุรกิจ" : language === 'en' ? "Business" : language === 'id' ? "Bisnis" : language === 'ms' ? "Perniagaan" : "الأعمال"]: "business",
      [language === 'th' ? "ผลิตภัณฑ์" : language === 'en' ? "Products" : language === 'id' ? "Produk" : language === 'ms' ? "Produk" : "المنتجات"]: "products",
      [language === 'th' ? "การฝึกอบรม" : language === 'en' ? "Training" : language === 'id' ? "Pelatihan" : language === 'ms' ? "Latihan" : "التدريب"]: "training",
      [language === 'th' ? "ครบรอบ" : language === 'en' ? "Anniversary" : language === 'id' ? "Peringatan" : language === 'ms' ? "Peringatan" : "الذكرى السنوية"]: "anniversary",
      [language === 'th' ? "กิจกรรมเพื่อสังคม CSR" : language === 'en' ? "CSR Social Activities" : language === 'id' ? "Kegiatan Sosial CSR" : language === 'ms' ? "Aktiviti Sosial CSR" : "أنشطة اجتماعية للمسؤولية الاجتماعية"]: "csr",
    };
    return categoryMap[translatedCat] || translatedCat.toLowerCase();
  };

  // Get text based on language
  const getText = (article, field) => {
    const langSuffix = { th: 'Th', en: 'En', id: 'Id', ms: 'Ms', ar: 'Ar' };
    const suffix = langSuffix[language] || 'Th';
    const langField = field + suffix;
    return article[langField] || article[field + 'Th'] || article[field] || '';
  };

  // Filter news by category and search query
  const filteredNews = useMemo(() => {
    const categoryKey = getCategoryKey(selectedCategory);
    
    return articles.filter((article) => {
      const matchesCategory = categoryKey === "all" || article.category?.toLowerCase() === categoryKey.toLowerCase();
      const title = getText(article, 'title');
      const summary = getText(article, 'summary') || '';
      const matchesSearch = title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           summary.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery, articles, language]);

  const handleArticleClick = (articleId) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    navigate(`/news-article/${articleId}`);
  };

  return (
    <div className="all-news-page">
      {/* HERO SECTION */}
      <section className="all-news-hero">
        <div className="container">
          <h1>{t.newsArticles?.title || "News & Articles"}</h1>
          <p>{t.newsArticles?.subtitle || "Latest news, insightful articles, and updates from Happy MPM"}</p>
        </div>
      </section>

      {/* SEARCH & FILTER SECTION */}
      <section className="all-news-controls">
        <div className="container">
          {/* Search Bar */}
          <div className="search-bar">
            <input
              type="text"
              placeholder={t.newsArticles?.allNews || "Search articles..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          {/* Category Filter */}
          <div className="category-filter">
            {categories.map((category) => (
              <button
                key={category}
                className={`filter-btn ${selectedCategory === category ? "active" : ""}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* NEWS GRID */}
      <section className="all-news-section">
        <div className="container">
          {filteredNews.length > 0 ? (
            <div className="news-grid">
              {filteredNews.map((article) => {
                const title = getText(article, 'title');
                const summary = getText(article, 'summary') || '';
                const formatDate = (dateStr) => {
                  if (!dateStr) return '';
                  try {
                    const date = new Date(dateStr);
                    return date.toLocaleDateString(language === 'th' ? 'th-TH' : language === 'en' ? 'en-US' : 'en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    });
                  } catch {
                    return dateStr;
                  }
                };
                return (
                  <article key={article.id} className="news-card" onClick={() => handleArticleClick(article.id)}>
                    <div className="news-image">
                      <img 
                        src={article.image} 
                        alt={title}
                        onError={(e) => { e.target.src = '/images/news-articles/placeholder.jpg'; }}
                      />
                      <span className="news-category">{article.category || 'news'}</span>
                    </div>
                    <div className="news-content">
                      <h3>{title}</h3>
                      <p className="news-summary">{summary}</p>
                      <div className="news-meta">
                        <span className="news-date">{formatDate(article.date)}</span>
                        <span className="news-read-time">{article.readTime || '3 min read'}</span>
                      </div>
                      {article.tags && article.tags.length > 0 && (
                        <div className="news-tags">
                          {article.tags.map((tag, idx) => (
                            <span key={idx} className="tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="no-results">
              <p>{t.newsArticles?.allNews || "No articles found"}</p>
            </div>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <Footer language={language} t={t} />
    </div>
  );
};

export default AllNews;
