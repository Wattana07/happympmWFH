/**
 * KnowledgeBase Section Component
 * ดึงข้อมูลจาก CMS + Realtime Updates
 */

import React, { useRef, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from '../../lib/supabase';
import "./knowledgeBase.css";

// Default articles - ข้อมูลเดิม (แสดงทันทีก่อนโหลด CMS)
const defaultArticles = [
  {
    id: 1,
    slug: "basic-health",
    title: "หมวดพื้นฐาน",
    titleEn: "Basic Health",
    category: "สุขภาพ",
    categoryEn: "Health",
    description: "บทความพื้นฐานเกี่ยวกับการดูแลสุขภาพและคุณภาพชีวิต",
    descriptionEn: "Basic articles about health care and quality of life",
    image: "/images/newsection/1.webp",
    link: "/knowledge-base/basic-health",
    visible: true
  },
  {
    id: 2,
    slug: "weight-control",
    title: "หมวดการควบคุมน้ำหนัก",
    titleEn: "Weight Control",
    category: "สุขภาพ",
    categoryEn: "Health",
    description: "คำแนะนำและวิธีการควบคุมน้ำหนักอย่างปลอดภัยและสุขภาพ",
    descriptionEn: "Tips and safe methods for weight control",
    image: "/images/newsection/2.webp",
    link: "/knowledge-base/weight-control",
    visible: true
  },
  {
    id: 3,
    slug: "digestion",
    title: "หมวดทางเดินอาหาร",
    titleEn: "Digestion",
    category: "สุขภาพ",
    categoryEn: "Health",
    description: "ข้อมูลเกี่ยวกับการดูแลระบบทางเดินอาหารให้ดีขึ้น",
    descriptionEn: "Information about improving digestive system health",
    image: "/images/newsection/3.webp",
    link: "/knowledge-base/digestion",
    visible: true
  },
  {
    id: 4,
    slug: "heart-liver",
    title: "หมวดหัวใจและตับ",
    titleEn: "Heart & Liver",
    category: "สุขภาพ",
    categoryEn: "Health",
    description: "บทความเกี่ยวกับการดูแลสุขภาพหัวใจและตับอย่างถูกต้อง",
    descriptionEn: "Articles about proper heart and liver care",
    image: "/images/newsection/4.webp",
    link: "/knowledge-base/heart-liver",
    visible: true
  },
  {
    id: 5,
    slug: "bones",
    title: "หมวดกระดูก",
    titleEn: "Bones",
    category: "สุขภาพ",
    categoryEn: "Health",
    description: "ข้อมูลการดูแลสุขภาพกระดูกและข้อต่อให้แข็งแรง",
    descriptionEn: "Information about keeping bones and joints healthy",
    image: "/images/newsection/5.webp",
    link: "/knowledge-base/bones",
    visible: true
  },
  {
    id: 6,
    slug: "immunity",
    title: "หมวดภูมิคุ้มกัน",
    titleEn: "Immunity",
    category: "สุขภาพ",
    categoryEn: "Health",
    description: "คำแนะนำเกี่ยวกับการเสริมภูมิคุ้มกันและสุขภาพ",
    descriptionEn: "Tips for boosting immunity and health",
    image: "/images/newsection/6.webp",
    link: "/knowledge-base/immunity",
    visible: true
  },
  {
    id: 7,
    slug: "skin",
    title: "ผิวพรรณ",
    titleEn: "Skin",
    category: "สุขภาพ",
    categoryEn: "Health",
    description: "บทความเกี่ยวกับการดูแลและรักษาผิวพรรณให้สวยสดใส",
    descriptionEn: "Articles about skin care and maintaining healthy skin",
    image: "/images/newsection/7.webp",
    link: "/knowledge-base/skin",
    visible: true
  },
  {
    id: 8,
    slug: "women-health",
    title: "หมวดผู้หญิง",
    titleEn: "Women's Health",
    category: "สุขภาพ",
    categoryEn: "Health",
    description: "ข้อมูลสุขภาพโดยเฉพาะสำหรับผู้หญิงในทุกช่วงวัย",
    descriptionEn: "Health information specifically for women of all ages",
    image: "/images/newsection/8.webp",
    link: "/knowledge-base/women-health",
    visible: true
  },
  {
    id: 9,
    slug: "others",
    title: "หมวดอื่นๆ",
    titleEn: "Others",
    category: "สุขภาพ",
    categoryEn: "Health",
    description: "บทความเกี่ยวกับสุขภาพและความเป็นอยู่ที่ดีอื่นๆ",
    descriptionEn: "Other articles about health and wellness",
    image: "/images/newsection/9.webp",
    link: "/knowledge-base/others",
    visible: true
  }
];

const KnowledgeBase = ({ t, setCurrentPage, language = 'th', sectionTitle }) => {
  const sectionHeading = sectionTitle && (sectionTitle.title_th || sectionTitle.title_en)
    ? (language === 'th' ? (sectionTitle.title_th || sectionTitle.title_en) : (sectionTitle.title_en || sectionTitle.title_th))
    : (t?.knowledgeBase?.title || "บทความ คลังความรู้");
  const navigate = useNavigate();
  const knowledgeBaseRowRef = useRef(null);
  const [articles, setArticles] = useState(defaultArticles);

  // Load CMS data function
  const loadCMSData = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('site_content')
        .select('*')
        .eq('section_id', 'knowledge-base')
        .eq('is_active', true);

      if (error) {
        console.error('Error loading knowledge-base:', error);
        return;
      }

      data?.forEach(item => {
        if (item.content_key === 'articles') {
          try {
            // โหลดข้อมูลตามภาษาที่เลือก (5 ภาษา: th, en, id, ms, ar)
            const langMap = {
              th: item.content_value_th,
              en: item.content_value_en,
              id: item.content_value_id,
              ms: item.content_value_ms,
              ar: item.content_value_ar,
            };
            const contentValue = langMap[language] || langMap.en || langMap.th || '[]';
            const parsed = JSON.parse(contentValue || '[]');
            if (Array.isArray(parsed)) {
              // อัพเดตทุกกรณี รวมถึง array ว่าง
              setArticles(parsed.filter(a => a.visible !== false));
              console.log('KnowledgeBase updated:', parsed.length, 'items');
            }
          } catch (e) {
            console.warn('Error parsing knowledge articles:', e);
          }
        }
      });

      console.log('KnowledgeBase CMS loaded');
    } catch (error) {
      console.error('Error loading CMS:', error);
    }
  }, [language]);

  // Initial load + Realtime subscription
  useEffect(() => {
    let channel = null;
    let isMounted = true;

    const setupRealtimeAndLoad = async () => {
      // Load immediately
      await loadCMSData();

      if (!isMounted) return;

      // Setup realtime subscription
      try {
        channel = supabase
          .channel('knowledge-base-realtime')
          .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'site_content',
          filter: 'section_id=eq.knowledge-base'
        }, (payload) => {
          console.log('KnowledgeBase realtime update:', payload);
          loadCMSData();
        })
        .subscribe((status) => {
          console.log('KnowledgeBase realtime status:', status);
        });
      } catch (error) {
        console.error('Error setting up subscription:', error);
      }
    };

    setupRealtimeAndLoad();

    // Listen for postMessage from admin to force refresh
    const handleMessage = (event) => {
      if (event.data?.type === 'CMS_REFRESH' || event.data?.type === 'CMS_REFRESH_KNOWLEDGE-BASE') {
        console.log('KnowledgeBase: Received refresh signal');
        loadCMSData();
      }
    };
    window.addEventListener('message', handleMessage);

    return () => {
      isMounted = false;
      window.removeEventListener('message', handleMessage);
      if (channel) {
        channel.unsubscribe();
      }
    };
  }, [loadCMSData]);

  const handleViewAll = () => {
    setCurrentPage("allKnowledgeBase");
    navigate("/knowledge-base/all");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollKnowledgeNext = () => {
    if (knowledgeBaseRowRef.current) {
      const cardWidth = 520;
      const gap = 20;
      const scrollAmount = (cardWidth + gap) * 1;
      knowledgeBaseRowRef.current.scrollTo({
        left: knowledgeBaseRowRef.current.scrollLeft + scrollAmount,
        behavior: "smooth"
      });
    }
  };

  const scrollKnowledgePrev = () => {
    if (knowledgeBaseRowRef.current) {
      const cardWidth = 520;
      const gap = 20;
      const scrollAmount = (cardWidth + gap) * 1;
      knowledgeBaseRowRef.current.scrollTo({
        left: knowledgeBaseRowRef.current.scrollLeft - scrollAmount,
        behavior: "smooth"
      });
    }
  };

  // Get text based on language (5 languages: th, en, id, ms, ar)
  const getText = (article, field) => {
    const langSuffix = { th: '', en: 'En', id: 'Id', ms: 'Ms', ar: 'Ar' };
    const suffix = langSuffix[language] || '';
    const langField = suffix ? field + suffix : field;
    return article[langField] || article[field + 'En'] || article[field];
  };

  return (
    <section className="knowledge-base-section" id="knowledge-base">
      <div className="container">
        <div className="knowledge-base-header">
          <div className="knowledge-base-title-wrapper">
            <h2 className="knowledge-base-title">
              {sectionHeading}
            </h2>
            <p className="knowledge-base-subtitle">
              {t?.knowledgeBase?.subtitle || "เรียนรู้เพิ่มเติมเกี่ยวกับ Happy MPM และทำให้ธุรกิจของคุณเติบโต"}
            </p>
          </div>
          <button onClick={handleViewAll} className="knowledge-base-view-all">
            {t?.knowledgeBase?.viewAll || "ดูทั้งหมด →"}
          </button>
        </div>

        <div className="knowledge-base-wrapper">
          <button
            className="knowledge-base-arrow knowledge-base-arrow-prev"
            onClick={scrollKnowledgePrev}
            aria-label="Previous"
          >
            ❮
          </button>

          <div className="knowledge-base-row" ref={knowledgeBaseRowRef}>
            {articles.filter(a => a.visible !== false).map((article) => (
              <div key={article.id} className="knowledge-base-card">
                <div className="knowledge-base-card-image">
                  <img 
                    src={article.image} 
                    alt={getText(article, 'title')} 
                    onError={(e) => { e.target.src = '/images/newsection/placeholder.webp'; }}
                  />
                </div>
                <div className="knowledge-base-card-content">
                  <div className="knowledge-base-card-category">
                    {getText(article, 'category')}
                  </div>
                  <h3 className="knowledge-base-card-title">{getText(article, 'title')}</h3>
                  <p className="knowledge-base-card-description">
                    {getText(article, 'description')}
                  </p>
                  <a 
                    href={article.link || `/knowledge-base/${article.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(article.link || `/knowledge-base/${article.slug}`);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className={`knowledge-base-card-link knowledge-base-card-link-${article.id}`}
                  >
                    {t?.knowledgeBase?.readMore || "อ่านเพิ่มเติม"} →
                  </a>
                </div>
              </div>
            ))}
          </div>

          <button
            className="knowledge-base-arrow knowledge-base-arrow-next"
            onClick={scrollKnowledgeNext}
            aria-label="Next"
          >
            ❯
          </button>
        </div>
      </div>
    </section>
  );
};

export default KnowledgeBase;
