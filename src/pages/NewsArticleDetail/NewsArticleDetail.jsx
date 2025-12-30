/**
 * News Article Detail Page
 * หน้ารายละเอียดบทความ - ดึงข้อมูลจาก CMS
 */

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "../../components/Footer/Footer";
import { supabase } from "../../lib/supabase";
import { getAllHomeContent } from "../../lib/api/content";
import "./newsArticleDetail.css";

// Default articles data (fallback)
const defaultArticlesData = {
  1: {
    id: 1,
    title: "26 Years of Happy MPM",
    titleTh: "ครบรอบ 26 ปี Happy MPM",
    image: "/images/news-articles/26 years.jpg",
    date: "2024-05-29",
    category: "Anniversary",
    author: "Happy MPM Team",
    readTime: "5 min read",
    content: `
      <p>Happy MPM is celebrating 26 years of excellence in direct selling and networking. Over these two decades, we have grown from a small startup to a leading company in the industry, serving thousands of members across Southeast Asia.</p>
      
      <h3>Our Journey</h3>
      <p>Founded in 1998, Happy MPM started with a vision to empower entrepreneurs and create a platform for business growth. Through dedication and innovation, we have continuously evolved to meet the changing needs of our members.</p>
      
      <p>Our commitment to quality products and excellent customer service has been the cornerstone of our success. We have built a community of passionate entrepreneurs who believe in the power of networking and collaboration.</p>
      
      <h3>Achievements</h3>
      <ul>
        <li>Over 50,000 active members worldwide</li>
        <li>Expansion to 8 countries in Asia</li>
        <li>100+ award-winning products</li>
        <li>Continuous innovation in business tools and training</li>
      </ul>
      
      <h3>Looking Ahead</h3>
      <p>As we move forward, we remain committed to providing the best platform for our members to succeed. We will continue to innovate, improve our services, and support our community in reaching their business goals.</p>
    `,
    contentTh: `
      <p>Happy MPM ฉลองครบรอบ 26 ปีแห่งความเป็นเลิศในธุรกิจขายตรงและเครือข่าย ตลอดสองทศวรรษที่ผ่านมา เราเติบโตจากบริษัทเล็กๆ จนกลายเป็นบริษัทชั้นนำในอุตสาหกรรม ให้บริการสมาชิกหลายพันคนทั่วเอเชียตะวันออกเฉียงใต้</p>
      
      <h3>เส้นทางของเรา</h3>
      <p>ก่อตั้งในปี 1998 Happy MPM เริ่มต้นด้วยวิสัยทัศน์ในการเสริมพลังผู้ประกอบการและสร้างแพลตฟอร์มสำหรับการเติบโตทางธุรกิจ ผ่านความทุ่มเทและนวัตกรรม เราพัฒนาอย่างต่อเนื่องเพื่อตอบสนองความต้องการที่เปลี่ยนแปลงของสมาชิก</p>
      
      <h3>ความสำเร็จ</h3>
      <ul>
        <li>สมาชิกที่ใช้งานมากกว่า 50,000 คนทั่วโลก</li>
        <li>ขยายไปยัง 8 ประเทศในเอเชีย</li>
        <li>ผลิตภัณฑ์รางวัลมากกว่า 100 รายการ</li>
        <li>นวัตกรรมอย่างต่อเนื่องในเครื่องมือธุรกิจและการอบรม</li>
      </ul>
    `,
    summary: "Happy MPM celebrates 26 years of success and innovation in the direct selling industry.",
    summaryTh: "Happy MPM ฉลองครบรอบ 26 ปีแห่งความสำเร็จและนวัตกรรมในอุตสาหกรรมขายตรง",
    tags: ["Anniversary", "Company News", "Milestone"]
  },
  2: {
    id: 2,
    title: "Open House Event 2024",
    titleTh: "งาน Open House 2024",
    image: "/images/news-articles/Open House.jpg",
    date: "2024-05-25",
    category: "Events",
    author: "Marketing Team",
    readTime: "3 min read",
    content: `<p>Join us for our annual Open House event where you can learn more about Happy MPM's business opportunities and product lines.</p>`,
    contentTh: `<p>ร่วมงาน Open House ประจำปีของเรา ที่คุณสามารถเรียนรู้เพิ่มเติมเกี่ยวกับโอกาสทางธุรกิจและสายผลิตภัณฑ์ของ Happy MPM</p>`,
    summary: "Annual Open House event featuring product showcases and training sessions.",
    summaryTh: "งาน Open House ประจำปีพร้อมการนำเสนอสินค้าและการอบรม",
    tags: ["Events", "Product Launch", "Networking"]
  }
};

const NewsArticleDetail = ({ language = "th", t, setCurrentPage, setLanguage, setBusinessToolId, articleId = 1 }) => {
  const navigate = useNavigate();
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [previewArticle, setPreviewArticle] = useState(null); // For live preview from admin
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  // Listen for preview updates from admin panel
  useEffect(() => {
    // Check if we're in preview mode (loaded in iframe from admin)
    const urlParams = new URLSearchParams(window.location.search);
    const previewMode = urlParams.get('preview') === 'true';
    setIsPreviewMode(previewMode);

    const handleMessage = (event) => {
      // Accept messages from admin panel
      if (event.data?.type === 'ARTICLE_PREVIEW_UPDATE') {
        console.log('Received preview update:', event.data);
        setPreviewArticle(event.data.article);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Load articles from CMS
  const loadCMSData = useCallback(async () => {
    if (!language) return; // Wait for language to be set
    setIsLoading(true);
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

      if (Array.isArray(parsed) && parsed.length > 0) {
        setArticles(parsed);
        console.log('NewsArticleDetail loaded:', parsed.length, 'articles (language:', language + ')');
      }
    } catch (error) {
      console.error('Error loading CMS:', error);
    } finally {
      setIsLoading(false);
    }
  }, [language]);

  useEffect(() => {
    loadCMSData();
  }, [loadCMSData]);

  // Scroll to top when article changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [articleId]);

  // Get article from CMS, preview, or fallback
  const article = useMemo(() => {
    // If we have a preview article from admin panel, use it (for live editing)
    if (previewArticle && (previewArticle.id === articleId || String(previewArticle.id) === String(articleId))) {
      return previewArticle;
    }
    
    // Otherwise use CMS data
    const cmsArticle = articles.find(a => a.id === articleId);
    if (cmsArticle) return cmsArticle;
    return defaultArticlesData[articleId] || defaultArticlesData[1];
  }, [articles, articleId, previewArticle]);

  // Get related articles
  const relatedArticles = useMemo(() => {
    const source = articles.length > 0 ? articles : Object.values(defaultArticlesData);
    return source
      .filter(a => a.id !== articleId && a.category === article?.category)
      .slice(0, 3);
  }, [articles, articleId, article?.category]);

  // Get text based on language (supports 5 languages: th, en, id, ms, ar)
  const getText = (obj, field) => {
    if (!obj) return '';
    const langSuffix = {
      th: 'Th',
      en: '',
      id: 'Id',
      ms: 'Ms',
      ar: 'Ar'
    };
    const suffix = langSuffix[language] || '';
    const langField = suffix ? field + suffix : field;
    
    // Try language-specific field first
    if (obj[langField]) {
      return obj[langField];
    }
    
    // Fallback chain: requested language -> En -> Th -> base field
    if (language !== 'en' && obj[field]) {
      return obj[field]; // English (no suffix)
    }
    if (language !== 'th' && obj[field + 'Th']) {
      return obj[field + 'Th']; // Thai
    }
    if (obj[field + 'En']) {
      return obj[field + 'En']; // English (with suffix)
    }
    
    // Last resort: base field
    return obj[field] || '';
  };

  // Format date (supports 5 languages)
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      const localeMap = {
        th: 'th-TH',
        en: 'en-US',
        id: 'id-ID',
        ms: 'ms-MY',
        ar: 'ar-SA'
      };
      const locale = localeMap[language] || 'en-US';
      return date.toLocaleDateString(locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  if (isLoading) {
    return (
      <div className="news-article-detail-page">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="news-article-detail-page">
        <div className="not-found">
          <h2>ไม่พบบทความ</h2>
          <button onClick={() => navigate('/')}>กลับหน้าแรก</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`news-article-detail-page ${isPreviewMode ? 'preview-mode' : ''}`}>
      {/* Preview Mode Indicator */}
      {isPreviewMode && previewArticle && (
        <div className="preview-mode-banner">
          ✏️ Live Preview Mode - กำลังแสดงตัวอย่างแบบ real-time
        </div>
      )}
      
      <main className="news-article-detail-main">
        {/* Back Button - Top */}
        <div className="article-top-bar">
          <div className="container">
            <button 
              className="back-button-top"
              onClick={() => {
                sessionStorage.setItem("scrollToSection", "all-news");
                navigate("/");
              }}
            >
              ← {t?.common?.back || "กลับ"}
            </button>
          </div>
        </div>

        {/* Hero Image */}
        <div className="article-hero-image-wrapper">
          <img 
            src={article.image} 
            alt={getText(article, 'title')} 
            className="article-hero-image"
            onError={(e) => { e.target.src = '/images/news-articles/placeholder.jpg'; }}
          />
        </div>

        {/* Article Content */}
        <div className="article-content-wrapper">
          <div className="container">
            <div className="article-layout">
              {/* Main Article */}
              <article className="article-main-content">
                {/* Article Header */}
                <header className="article-header-new">
                  <div className="article-meta-new">
                    <span className="category-badge-new">{article.category || "ข่าวสาร"}</span>
                    <span className="article-date-new">{formatDate(article.date)}</span>
                    {article.readTime && <span className="read-time-new">⏱ {article.readTime}</span>}
                  </div>
                  <h1 className="article-title-new">{getText(article, 'title')}</h1>
                  {article.author && (
                    <div className="article-author-new">
                      <span className="author-label">ผู้เขียน:</span>
                      <span className="author-name-new">{article.author}</span>
                    </div>
                  )}
                </header>

                {/* Article Body */}
                <div 
                  className="article-body-new"
                  dangerouslySetInnerHTML={{ __html: getText(article, 'content') }}
                />

                {/* Article Footer */}
                <footer className="article-footer-new">
                  {/* Tags */}
                  {article.tags && article.tags.length > 0 && (
                    <div className="article-tags-new">
                      <span className="tags-label">แท็ก:</span>
                      <div className="tags-list">
                        {article.tags.map(tag => (
                          <span key={tag} className="tag-new">{tag}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Share Section */}
                  <div className="article-share-new">
                    <span className="share-label">{t?.common?.share || "แชร์บทความนี้"}</span>
                    <div className="share-buttons-new">
                      <button 
                        className="share-btn-new facebook" 
                        title="Share on Facebook"
                        onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${window.location.href}`, '_blank')}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                        </svg>
                      </button>
                      <button 
                        className="share-btn-new twitter" 
                        title="Share on Twitter"
                        onClick={() => window.open(`https://twitter.com/intent/tweet?url=${window.location.href}&text=${getText(article, 'title')}`, '_blank')}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                        </svg>
                      </button>
                      <button 
                        className="share-btn-new linkedin" 
                        title="Share on LinkedIn"
                        onClick={() => window.open(`https://www.linkedin.com/shareArticle?mini=true&url=${window.location.href}&title=${getText(article, 'title')}`, '_blank')}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                        </svg>
                      </button>
                      <button 
                        className="share-btn-new copy" 
                        title="Copy Link"
                        onClick={() => {
                          navigator.clipboard.writeText(window.location.href);
                          alert('คัดลอกลิงก์แล้ว!');
                        }}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                      </button>
                    </div>
                  </div>
                </footer>
              </article>

              {/* Sidebar */}
              <aside className="article-sidebar-new">
                {/* Article Summary */}
                {article.summary && (
                  <div className="sidebar-widget-new summary-widget">
                    <h3 className="widget-title">{t?.news?.summary || "สรุป"}</h3>
                    <p className="widget-content">{getText(article, 'summary')}</p>
                  </div>
                )}

                {/* Related Articles */}
                {relatedArticles.length > 0 && (
                  <div className="sidebar-widget-new related-widget">
                    <h3 className="widget-title">{t?.common?.relatedArticles || "บทความที่เกี่ยวข้อง"}</h3>
                    <div className="related-articles-new">
                      {relatedArticles.map(related => (
                        <div 
                          key={related.id} 
                          className="related-article-item-new"
                          onClick={() => {
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                            navigate(`/news-article/${related.id}`);
                          }}
                        >
                          <div className="related-image-wrapper">
                            <img 
                              src={related.image} 
                              alt={getText(related, 'title')}
                              onError={(e) => { e.target.src = '/images/news-articles/placeholder.jpg'; }}
                            />
                          </div>
                          <div className="related-content">
                            <h4 className="related-title">{getText(related, 'title')}</h4>
                            <p className="related-date-new">{formatDate(related.date)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </aside>
            </div>
          </div>
        </div>
      </main>

      <Footer t={t} language={language} setLanguage={setLanguage} setCurrentPage={setCurrentPage} />
    </div>
  );
};

export default NewsArticleDetail;
