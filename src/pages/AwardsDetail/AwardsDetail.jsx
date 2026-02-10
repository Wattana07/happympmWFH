import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Footer from "../../components/Footer/Footer";
import { getSectionContent, getContentValue } from "../../lib/api/content";
import "./awardsDetail.css";

/** รูป placeholder เมื่อรางวัลไม่มี image_url */
const DEFAULT_AWARD_IMAGE = "/images/about.jpg";

/** หมวดหมู่รางวัล default */
const DEFAULT_CATEGORIES = {
  product: { th: 'รางวัลผลิตภัณฑ์', en: 'Product Award' },
  executive: { th: 'รางวัลผู้บริหาร', en: 'Executive Award' },
  company: { th: 'รางวัลบริษัท', en: 'Company Award' },
  csr: { th: 'รางวัล CSR', en: 'CSR Award' },
  international: { th: 'รางวัลระดับสากล', en: 'International Award' },
  other: { th: 'อื่นๆ', en: 'Other' },
};

const parseAwardsList = (raw) => {
  if (!raw) return [];
  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
};

const getCategoryLabel = (categoryKey, language) => {
  const cat = DEFAULT_CATEGORIES[categoryKey];
  if (!cat) return categoryKey;
  return language === 'en' ? cat.en : cat.th;
};

const AwardsDetail = ({ language = "th", t, setCurrentPage, setLanguage, setBusinessToolId, awardId: awardIdProp = null }) => {
  const [heroContent, setHeroContent] = useState({});
  const [pageContent, setPageContent] = useState({});
  const [awardsList, setAwardsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  /** ID รางวัลที่แสดงหน้ารายละเอียด (จาก URL /awards/:id) */
  const awardDetailId = awardIdProp != null ? awardIdProp : null;

  const fallback = t?.awardsPage || {};

  const loadFromCms = React.useCallback(() => {
    setLoading(true);
    Promise.all([
      getSectionContent("hero-awards"),
      getSectionContent("awards-content"),
      getSectionContent("awards"),
    ])
      .then(([hero, content, awardsSection]) => {
        setHeroContent(hero || {});
        setPageContent(content || {});
        const listRaw = awardsSection?.list?.[language] ?? awardsSection?.list?.th ?? awardsSection?.list?.en;
        setAwardsList(parseAwardsList(listRaw));
        console.log("✅ Awards loaded from CMS");
      })
      .catch((err) => {
        console.error("❌ Error loading awards:", err);
        setAwardsList(parseAwardsList(null));
      })
      .finally(() => setLoading(false));
  }, [language]);

  useEffect(() => {
    loadFromCms();
  }, [loadFromCms]);

  useEffect(() => {
    const onMessage = (e) => {
      if (e.data?.type === "CMS_REFRESH" || e.data?.type === "CMS_REFRESH_AWARDS" || e.data?.type === "CMS_PREVIEW_UPDATE") {
        console.log("🔄 Refreshing awards from CMS message:", e.data?.type);
        loadFromCms();
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [loadFromCms]);

  const majorAwardsTitle = getContentValue(pageContent, "major_awards_title", language) || fallback.majorAwardsTitle || "รางวัลของเรา";
  const backToAbout = getContentValue(pageContent, "back_to_about", language) || fallback.backToAbout || "← กลับไปหน้าเกี่ยวกับ";

  const defaultList = fallback.awards
    ? [
        { id: 1, title_th: fallback.awards.award1?.title, title_en: fallback.awards.award1?.title, desc_th: fallback.awards.award1?.desc, desc_en: fallback.awards.award1?.desc, tag_th: "", tag_en: "", visible: true },
        { id: 2, title_th: fallback.awards.award2?.title, title_en: fallback.awards.award2?.title, desc_th: fallback.awards.award2?.desc, desc_en: fallback.awards.award2?.desc, tag_th: "", tag_en: "", visible: true },
        { id: 3, title_th: fallback.awards.award3?.title, title_en: fallback.awards.award3?.title, desc_th: fallback.awards.award3?.desc, desc_en: fallback.awards.award3?.desc, tag_th: "", tag_en: "", visible: true },
        { id: 4, title_th: fallback.awards.award4?.title, title_en: fallback.awards.award4?.title, desc_th: fallback.awards.award4?.desc, desc_en: fallback.awards.award4?.desc, tag_th: "", tag_en: "", visible: true },
      ].filter((a) => a.title_th || a.title_en)
    : [];
  
  // ใช้ข้อมูลจาก CMS หรือ fallback, กรองเฉพาะรางวัลที่ visible=true
  const allAwards = awardsList.length > 0 ? awardsList : defaultList;
  const displayList = allAwards.filter(a => a.visible !== false);
  
  // สำหรับหน้า detail ค้นหาจาก allAwards (ไม่กรอง visible) เพื่อแสดง preview
  const selectedAward = awardDetailId ? allAwards.find((a) => (a.id || 0) === awardDetailId) : null;

  const years = [new Date().getFullYear(), new Date().getFullYear() - 1, new Date().getFullYear() - 2];

  /** กำลังโหลดหน้ารายละเอียด */
  if (awardDetailId != null && loading) {
    return (
      <div className="awards-detail-page awards-detail-page--detail">
        <div className="award-detail-section">
          <div className="container">
            <div className="awards-loading">
              <p>{language === "en" ? "Loading..." : "กำลังโหลด..."}</p>
            </div>
          </div>
        </div>
        <Footer t={t} language={language} setCurrentPage={setCurrentPage} />
      </div>
    );
  }

  /** มี ID แต่ไม่พบรางวัล (id ไม่ถูกต้อง) */
  if (awardDetailId != null && !selectedAward) {
    return (
      <div className="awards-detail-page awards-detail-page--detail">
        <div className="award-detail-section">
          <div className="container">
            <div className="awards-empty">
              <p>{language === "en" ? "Award not found." : "ไม่พบรางวัล"}</p>
              <Link to="/awards" className="award-detail-cta-btn" style={{ marginTop: 16, display: "inline-block" }}>
                {language === "en" ? "Back to list" : "กลับรายการรางวัล"}
              </Link>
            </div>
          </div>
        </div>
        <Footer t={t} language={language} setCurrentPage={setCurrentPage} />
      </div>
    );
  }

  if (selectedAward && awardDetailId) {
    const title = language === "en" ? (selectedAward.title_en || selectedAward.title_th) : (selectedAward.title_th || selectedAward.title_en);
    const subtitle = language === "en" ? (selectedAward.subtitle_en || selectedAward.subtitle_th) : (selectedAward.subtitle_th || selectedAward.subtitle_en);
    const desc = language === "en" ? (selectedAward.desc_en || selectedAward.desc_th) : (selectedAward.desc_th || selectedAward.desc_en);
    const content = language === "en" ? (selectedAward.content_en || selectedAward.content_th) : (selectedAward.content_th || selectedAward.content_en);
    const tag = language === "en" ? (selectedAward.tag_en || selectedAward.tag_th) : (selectedAward.tag_th || selectedAward.tag_en);
    const img = selectedAward.image_url || selectedAward.image || DEFAULT_AWARD_IMAGE;
    const category = selectedAward.category;
    const featured = selectedAward.featured;
    const date = selectedAward.date;

    return (
      <div className="awards-detail-page awards-detail-page--detail">
        <div className="award-detail-hero">
          <Link to="/awards" className="award-detail-back-btn">
            ← {language === "en" ? "Back to list" : "กลับรายการรางวัล"}
          </Link>
          <div className="award-detail-hero-content">
            <div className="award-detail-hero-meta">
              {category && <span className="award-detail-hero-category">{getCategoryLabel(category, language)}</span>}
              {tag && <span className="award-detail-hero-tag">{tag}</span>}
              {featured && <span className="award-detail-hero-featured">⭐ {language === "en" ? "Featured" : "แนะนำ"}</span>}
            </div>
            <h1 className="award-detail-hero-title">{title}</h1>
            {subtitle && <p className="award-detail-hero-subtitle">{subtitle}</p>}
            {date && <p className="award-detail-hero-date">{new Date(date).toLocaleDateString(language === 'en' ? 'en-US' : 'th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}</p>}
          </div>
        </div>

        <section className="award-detail-section">
          <div className="container">
            <div className="award-detail-grid">
              <div className="award-detail-image">
                <img src={img} alt={title} />
              </div>
              <div className="award-detail-content">
                {/* คำบรรยาย */}
                {desc && (
                  <div className="award-detail-card">
                    <h2 className="award-detail-heading">{language === "en" ? "About" : "เกี่ยวกับ"}</h2>
                    <p className="award-detail-text">{desc}</p>
                  </div>
                )}
                
                {/* เนื้อหาแบบ Rich Text */}
                {content && (
                  <div className="award-detail-card award-detail-card--content">
                    <h2 className="award-detail-heading">{language === "en" ? "Details" : "รายละเอียด"}</h2>
                    <div 
                      className="award-detail-richtext"
                      dangerouslySetInnerHTML={{ __html: content }}
                    />
                  </div>
                )}
                
                {/* ถ้าไม่มี desc และ content ให้แสดงข้อความว่างๆ */}
                {!desc && !content && (
                  <div className="award-detail-card">
                    <h2 className="award-detail-heading">{language === "en" ? "About" : "เกี่ยวกับ"}</h2>
                    <p className="award-detail-text">{language === "en" ? "No description available." : "ยังไม่มีรายละเอียด"}</p>
                  </div>
                )}
                
                <div className="award-detail-cta">
                  <Link to="/awards" className="award-detail-cta-btn">
                    {language === "en" ? "Back to list" : "กลับรายการรางวัล"}
                  </Link>
                  <Link to="/vision" className="award-detail-cta-link">
                    {backToAbout}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Footer t={t} language={language} setCurrentPage={setCurrentPage} />
      </div>
    );
  }

  return (
    <div className="awards-detail-page">
      <main className="awards-detail-content">
        <div className="awards-list-wrap">
          <div className="awards-white-box">
            <header className="awards-list-header">
              <div className="awards-list-header-top">
                <h1 className="awards-list-title">{majorAwardsTitle}</h1>
                <Link to="/vision" className="awards-back-about-link">{backToAbout}</Link>
              </div>
              <div className="awards-list-year">
                <label htmlFor="awards-year" className="awards-year-label">
                  {language === "en" ? "Year:" : "เลือกปี:"}
                </label>
                <select
                  id="awards-year"
                  className="awards-year-select"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                >
                  {years.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </header>

            {loading ? (
              <div className="awards-loading">
                <p>{language === "en" ? "Loading..." : "กำลังโหลด..."}</p>
              </div>
            ) : displayList.length === 0 ? (
              <div className="awards-empty">
                <p>{language === "en" ? "No awards yet." : "ยังไม่มีรางวัล"}</p>
              </div>
            ) : (
              <div className="awards-grid">
                {displayList.map((award, index) => {
                  const title = language === "en" ? (award.title_en || award.title_th) : (award.title_th || award.title_en);
                  const desc = language === "en" ? (award.desc_en || award.desc_th) : (award.desc_th || award.desc_en);
                  const tag = language === "en" ? (award.tag_en || award.tag_th) : (award.tag_th || award.tag_en);
                  const img = award.image_url || award.image || DEFAULT_AWARD_IMAGE;
                  const id = award.id || index + 1;
                  const category = award.category;
                  const featured = award.featured;
                  const date = award.date;
                  
                  return (
                    <div key={id} className={`awards-card ${featured ? 'awards-card--featured' : ''}`}>
                      <div className="awards-card-image">
                        <img src={img} alt={title || ""} />
                        {featured && (
                          <span className="awards-card-featured-badge">
                            ⭐ {language === "en" ? "Featured" : "แนะนำ"}
                          </span>
                        )}
                      </div>
                      <div className="awards-card-body">
                        <div className="awards-card-meta">
                          {category && (
                            <span className="awards-card-category">{getCategoryLabel(category, language)}</span>
                          )}
                          {date && (
                            <span className="awards-card-date">{new Date(date).toLocaleDateString(language === 'en' ? 'en-US' : 'th-TH', { year: 'numeric', month: 'short' })}</span>
                          )}
                        </div>
                        <h3 className="awards-card-title">{title || ""}</h3>
                        {desc && <p className="awards-card-desc">{desc}</p>}
                        {tag && (
                          <span className="awards-card-tag">{tag}</span>
                        )}
                      </div>
                      <div className="awards-card-footer">
                        <Link to={`/awards/${id}`} className="awards-card-btn">
                          {language === "en" ? "View Details" : "ดูรายละเอียด"}
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer t={t} language={language} setCurrentPage={setCurrentPage} />
    </div>
  );
};

export default AwardsDetail;
