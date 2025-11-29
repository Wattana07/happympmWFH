import React, { useState, useMemo } from "react";
import "./allPromotions.css";
import NavBar from "../../components/NavBar/NavBar";
import Footer from "../../components/Footer/Footer";

const AllPromotions = ({ language, t, setCurrentPage, setLanguage }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const promotions = [
    {
      id: 1,
      title: t.promotions.starterPackage.title,
      category: "package",
      audience: t.promotions.starterPackage.audience,
      description: t.promotions.starterPackage.description,
      duration: t.promotions.starterPackage.duration,
      image: "/promotions/starter-package.jpg",
    },
    {
      id: 2,
      title: t.promotions.welcomeBonus.title,
      category: "bonus",
      audience: t.promotions.welcomeBonus.audience,
      description: t.promotions.welcomeBonus.description,
      duration: t.promotions.welcomeBonus.duration,
      image: "/promotions/welcome-bonus.jpg",
    },
    {
      id: 3,
      title: t.promotions.installment.title,
      category: "installment",
      audience: t.promotions.installment.audience,
      description: t.promotions.installment.description,
      duration: t.promotions.installment.duration,
      image: "/promotions/installment-plan.jpg",
    },
    {
      id: 4,
      title: t.promotions.fastTrack.title,
      category: "bonus",
      audience: t.promotions.fastTrack.audience,
      description: t.promotions.fastTrack.description,
      duration: t.promotions.fastTrack.duration,
      image: "/promotions/fast-track.jpg",
    },
    {
      id: 5,
      title: t.promotions.specialDiscount.title,
      category: "discount",
      audience: t.promotions.specialDiscount.audience,
      description: t.promotions.specialDiscount.description,
      duration: t.promotions.specialDiscount.duration,
      image: "/promotions/special-discount.jpg",
    },
    {
      id: 6,
      title: t.promotions.referralProgram.title,
      category: "referral",
      audience: t.promotions.referralProgram.audience,
      description: t.promotions.referralProgram.description,
      duration: t.promotions.referralProgram.duration,
      image: "/promotions/referral-program.jpg",
    },
  ];

  const categories = [
    { key: "all", label: language === "th" ? "ทั้งหมด" : "All" },
    { key: "package", label: language === "th" ? "แพคเกจ" : "Package" },
    { key: "bonus", label: language === "th" ? "โบนัส" : "Bonus" },
    { key: "discount", label: language === "th" ? "ส่วนลด" : "Discount" },
    { key: "installment", label: language === "th" ? "ผ่อนชำระ" : "Installment" },
    { key: "referral", label: language === "th" ? "การแนะนำ" : "Referral" },
  ];

  const filteredPromotions = useMemo(() => {
    let result = promotions;

    if (activeCategory !== "all") {
      result = result.filter((promo) => promo.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (promo) =>
          promo.title.toLowerCase().includes(query) ||
          promo.description.toLowerCase().includes(query)
      );
    }

    return result;
  }, [activeCategory, searchQuery, promotions]);

  return (
    <div className="all-promotions-page">
      <NavBar language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} />

      <div className="all-promotions-hero">
        <div className="all-promotions-hero-content">
          <h1 className="all-promotions-hero-title">
            {language === "th" ? "ทั้งหมด" : "All"} {t.promotions.title}
          </h1>
          <p className="all-promotions-hero-subtitle">{t.promotions.subtitle}</p>
        </div>
      </div>

      <section className="all-promotions-section">
        <div className="container">
          {/* Search Bar */}
          <div className="all-promotions-search-container">
            <input
              type="text"
              placeholder={language === "th" ? "ค้นหาโปรโมชั่น..." : "Search promotions..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="all-promotions-search-input"
            />
            <span className="all-promotions-search-icon">🔍</span>
          </div>

          {/* Category Filter */}
          <div className="all-promotions-filters">
            {categories.map((cat) => (
              <button
                key={cat.key}
                className={`all-promotions-filter-btn ${
                  activeCategory === cat.key ? "active" : ""
                }`}
                onClick={() => setActiveCategory(cat.key)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Promotions Grid */}
          {filteredPromotions.length > 0 ? (
            <div className="all-promotions-grid">
              {filteredPromotions.map((promo) => (
                <div key={promo.id} className="all-promotions-card">
                  <div className="all-promotions-card-image">
                    <img src={promo.image} alt={promo.title} />
                    <span className="all-promotions-card-category">{promo.category.toUpperCase()}</span>
                  </div>
                  <div className="all-promotions-card-content">
                    <p className="all-promotions-card-audience">{promo.audience}</p>
                    <h3 className="all-promotions-card-title">{promo.title}</h3>
                    <p className="all-promotions-card-description">{promo.description}</p>
                    <div className="all-promotions-card-duration">
                      <strong>{language === "th" ? "ระยะเวลา: " : "Duration: "}</strong>
                      {promo.duration}
                    </div>
                  </div>
                  <div className="all-promotions-card-footer">
                    <button 
                      className="all-promotions-card-btn"
                      onClick={() => window.location.hash = `promotion-detail-${promo.id}`}
                    >
                      {language === "th" ? "ดูรายละเอียด →" : "View Details →"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="all-promotions-no-results">
              <p>{language === "th" ? "ไม่พบโปรโมชั่น" : "No promotions found"}</p>
            </div>
          )}
        </div>
      </section>

      <Footer language={language} t={t} />
    </div>
  );
};

export default AllPromotions;
