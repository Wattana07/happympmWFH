import React, { useState, useMemo } from "react";
import NavBar from "../../components/NavBar/NavBar";
import Footer from "../../components/Footer/Footer";
import "./joinOurBusiness.css";

const JoinOurBusiness = ({ language = "en", t, setCurrentPage, setLanguage, setBusinessToolId }) => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Business opportunities data
  const businessData = [
    {
      id: 1,
      title: t.joinBusiness?.card1?.title || "Start Your Business with Happy MPM",
      description: t.joinBusiness?.card1?.description || "Begin your entrepreneurial journey with low risk, strong support, and a business system designed for long-term success.",
      availability: t.joinBusiness?.card1?.availability || "Available year-round",
      image: "/images/join-business/tool-1/image-1.jpg",
      category: "Starter",
      highlights: ["Low startup cost", "Full training support", "Marketing materials included"],
      icon: "🚀"
    },
    {
      id: 2,
      title: t.joinBusiness?.card2?.title || "New Member Registration",
      description: t.joinBusiness?.card2?.description || "Register to join Happy MPM community and unlock exclusive privileges, reward points, and benefits for new business partners.",
      validity: t.joinBusiness?.card2?.validity || "Now - Dec 31, 2025",
      image: "/images/join-business/tool-2/image-1.jpg",
      category: "Registration",
      highlights: ["Instant registration", "Welcome bonus", "Exclusive privileges"],
      icon: "✨"
    },
    {
      id: 3,
      title: t.joinBusiness?.card3?.title || "Starter Business Package",
      description: t.joinBusiness?.card3?.description || "Get access to premium product bundles designed for new entrepreneurs. Start with confidence with high-value offers and special discounts.",
      availability: t.joinBusiness?.card3?.availability || "Limited time",
      image: "/images/join-business/tool-3/image-1.jpg",
      category: "Package",
      highlights: ["Premium products", "Special discount", "Complete toolkit"],
      icon: "📦"
    },
    {
      id: 4,
      title: t.joinBusiness?.card4?.title || "Business Growth Program",
      description: t.joinBusiness?.card4?.description || "Accelerate your business growth with comprehensive training, marketing support, and mentoring program designed for success.",
      availability: t.joinBusiness?.card4?.availability || "Ongoing",
      image: "/images/join-business/tool-4/image-1.png",
      category: "Training",
      highlights: ["Expert mentoring", "Marketing support", "Growth strategies"],
      icon: "📈"
    },
    {
      id: 5,
      title: "Special Privileges for Members",
      description: "Access exclusive discounts, travel rewards, and special benefits reserved for active Happy MPM members.",
      availability: "Year-round 2025",
      image: "/images/join-business/tool-5/image-1.jpg",
      category: "Privileges",
      highlights: ["Member discounts", "Travel rewards", "Exclusive access"],
      icon: "👑"
    },
    {
      id: 6,
      title: "Partnership Opportunities",
      description: "Become a business partner and leverage Happy MPM's resources, network, and proven business model for mutual growth.",
      availability: "Ongoing",
      image: "/images/join-business/tool-1/image-2.jpg",
      category: "Partnership",
      highlights: ["Co-branding", "Revenue sharing", "Business support"],
      icon: "🤝"
    },
    {
      id: 7,
      title: "Regional Expansion Program",
      description: "Establish Happy MPM presence in your region and become the regional leader with comprehensive support.",
      availability: "Available",
      image: "/images/join-business/tool-2/image-2.jpg",
      category: "Regional",
      highlights: ["Territory rights", "Regional support", "Growth potential"],
      icon: "🌍"
    },
    {
      id: 8,
      title: "Corporate Solution Package",
      description: "B2B solutions for companies looking to integrate Happy MPM products and services into their operations.",
      availability: "Custom",
      image: "/images/join-business/tool-3/image-2.jpg",
      category: "Corporate",
      highlights: ["Bulk pricing", "Custom solutions", "Dedicated support"],
      icon: "🏢"
    },
  ];

  const categories = ["All", "Starter", "Registration", "Package", "Training", "Privileges", "Partnership", "Regional", "Corporate"];

  // Filter business by category and search query
  const filteredBusiness = useMemo(() => {
    return businessData.filter((item) => {
      const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="join-business-page">
      {/* NAVBAR */}
      <NavBar
        language={language}
        t={t}
        setCurrentPage={setCurrentPage}
        setLanguage={setLanguage}
        setBusinessToolId={setBusinessToolId}
      />

      {/* HERO SECTION */}
      <section className="join-business-hero">
        <div className="container">
          <h1>{t.joinBusiness?.title || "Join Our Business"}</h1>
          <p>{t.joinBusiness?.subtitle || "Build your business with strong support, valuable promotions, and rapid growth opportunities."}</p>
        </div>
      </section>

      {/* SEARCH & FILTER SECTION */}
      <section className="join-business-controls">
        <div className="container">
          {/* Search Bar */}
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search opportunities..."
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

      {/* BUSINESS OPPORTUNITIES GRID */}
      <section className="business-section">
        <div className="container">
          {filteredBusiness.length > 0 ? (
            <div className="business-grid">
              {filteredBusiness.map((item) => (
                <div key={item.id} className="business-card">
                  <div className="business-image">
                    <img src={item.image} alt={item.title} />
                    <span className="business-icon">{item.icon}</span>
                    <span className="business-category">{item.category}</span>
                  </div>
                  <div className="business-content">
                    <h3>{item.title}</h3>
                    <p className="business-description">{item.description}</p>
                    
                    <div className="business-highlights">
                      {item.highlights.map((highlight, idx) => (
                        <div key={idx} className="highlight-item">
                          <span className="highlight-check">✓</span>
                          <span>{highlight}</span>
                        </div>
                      ))}
                    </div>

                    <div className="business-footer">
                      <span className="availability">
                        {item.availability || item.validity}
                      </span>
                      <button 
                        className="learn-more-btn"
                        onClick={() => window.location.hash = `business-detail-${item.id}`}
                      >
                        Learn More →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-results">
              <p>No opportunities found</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="join-cta-section">
        <div className="container">
          <h2>Ready to Start Your Journey?</h2>
          <p>Join thousands of successful entrepreneurs in the Happy MPM community</p>
          <button className="cta-button">Get Started Today</button>
        </div>
      </section>

      {/* FOOTER */}
      <Footer language={language} t={t} />
    </div>
  );
};

export default JoinOurBusiness;
