import React, { useState, useMemo } from "react";
import "./allPromotions.css";
import Footer from "../../components/Footer/Footer";

const AllPromotions = ({ language, t, setCurrentPage, setLanguage }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const categories = useMemo(() => [
    { key: "all", label: t.promotions?.categories?.all || "All" },
    { key: "package", label: t.promotions?.categories?.package || "Package" },
    { key: "bonus", label: t.promotions?.categories?.bonus || "Bonus" },
    { key: "discount", label: t.promotions?.categories?.discount || "Discount" },
    { key: "installment", label: t.promotions?.categories?.installment || "Installment" },
    { key: "referral", label: t.promotions?.categories?.referral || "Referral" },
  ], [t.promotions?.categories, language]); // Add language dependency

  const filteredPromotions = useMemo(() => {
    const promotions = [
      {
        id: 1,
        title: t.promotions?.starterPackage?.title || "Starter Package",
        category: "package",
        audience: t.promotions?.starterPackage?.audience || "For New Applicants",
        description: t.promotions?.starterPackage?.description || "Unlock strong value bundles.",
        duration: t.promotions?.starterPackage?.duration || "Now - Dec 31, 2025",
        image: "/promotions/starter-package.jpg",
      },
      {
        id: 2,
        title: t.promotions?.welcomeBonus?.title || "Welcome Bonus Points",
        category: "bonus",
        audience: t.promotions?.welcomeBonus?.audience || "For New Members",
        description: t.promotions?.welcomeBonus?.description || "Get special reward points.",
        duration: t.promotions?.welcomeBonus?.duration || "From Sep 1, 2025",
        image: "/promotions/welcome-bonus.jpg",
      },
      {
        id: 3,
        title: t.promotions?.installment?.title || "0% Installment Plan",
        category: "installment",
        audience: t.promotions?.installment?.audience || "For New Applicants",
        description: t.promotions?.installment?.description || "Interest-free installment.",
        duration: t.promotions?.installment?.duration || "Jul 1 - Dec 31, 2025",
        image: "/promotions/installment-plan.jpg",
      },
      {
        id: 4,
        title: t.promotions?.fastTrack?.title || "Fast Track Bonus",
        category: "bonus",
        audience: t.promotions?.fastTrack?.audience || "For Active Members",
        description: t.promotions?.fastTrack?.description || "Accelerate your earnings.",
        duration: t.promotions?.fastTrack?.duration || "Jul - Dec 2025",
        image: "/promotions/fast-track.jpg",
      },
      {
        id: 5,
        title: t.promotions?.specialDiscount?.title || "Special Discount",
        category: "discount",
        audience: t.promotions?.specialDiscount?.audience || "For All Members",
        description: t.promotions?.specialDiscount?.description || "Exclusive discounts.",
        duration: t.promotions?.specialDiscount?.duration || "Year-round 2025",
        image: "/promotions/starter-package.jpg",
      },
      {
        id: 6,
        title: t.promotions?.referralProgram?.title || "Referral Program",
        category: "referral",
        audience: t.promotions?.referralProgram?.audience || "For All Members",
        description: t.promotions?.referralProgram?.description || "Earn rewards for referrals.",
        duration: t.promotions?.referralProgram?.duration || "Year-round 2025",
        image: "/promotions/welcome-bonus.jpg",
      },
    ];
    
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
  }, [activeCategory, searchQuery, t.promotions, language]); // Add language dependency

  return (
    <div className="all-promotions-page">
      <div className="all-promotions-hero">
        <div className="all-promotions-hero-content">
          <h1 className="all-promotions-hero-title">
            {t.promotions?.categories?.all || "All"} {t.promotions?.title || "Promotions"}
          </h1>
          <p className="all-promotions-hero-subtitle">{t.promotions?.subtitle || ""}</p>
        </div>
      </div>

      <section className="all-promotions-section">
        <div className="container">
          {/* Search Bar */}
          <div className="all-promotions-search-container">
            <input
              type="text"
              placeholder={t.promotions?.searchPlaceholder || "Search promotions..."}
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
                      <strong>{t.promotions?.duration || "Duration:"} </strong>
                      {promo.duration}
                    </div>
                  </div>
                  <div className="all-promotions-card-footer">
                    <button 
                      className="all-promotions-card-btn"
                      onClick={() => window.location.hash = `promotion-detail-${promo.id}`}
                    >
                      {t.promotions?.viewDetails || "View Details →"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="all-promotions-no-results">
              <p>{t.promotions?.noResults || "No promotions found"}</p>
            </div>
          )}
        </div>
      </section>

      <Footer language={language} t={t} />
    </div>
  );
};

export default AllPromotions;
