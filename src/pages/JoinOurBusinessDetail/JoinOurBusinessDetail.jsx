import React from "react";
import NavBar from "../../components/NavBar/NavBar";
import Footer from "../../components/Footer/Footer";
import "./joinOurBusinessDetail.css";

const JoinOurBusinessDetail = ({ businessId, language, t, setCurrentPage, setLanguage }) => {
  const businessData = [
    {
      id: 1,
      title: t.joinBusiness?.card1?.title || "Start Your Business with Happy MPM",
      description: t.joinBusiness?.card1?.description || "Begin your entrepreneurial journey with low risk, strong support, and a business system designed for long-term success.",
      availability: t.joinBusiness?.card1?.availability || "Available year-round",
      image: "/images/join-business/tool-1/image-1.jpg",
      category: "Starter",
      highlights: ["Low startup cost", "Full training support", "Marketing materials included"],
      icon: "🚀",
      details: "Start your entrepreneurship journey with Happy MPM's proven business model. We provide comprehensive support including training, marketing materials, and ongoing mentorship to ensure your success from day one.",
      requirements: ["Minimum investment", "Commitment to training", "Customer service focus"],
      benefits: ["Recurring income", "Flexible schedule", "Supportive community", "Exclusive discounts"]
    },
    {
      id: 2,
      title: t.joinBusiness?.card2?.title || "New Member Registration",
      description: t.joinBusiness?.card2?.description || "Register to join Happy MPM community and unlock exclusive privileges, reward points, and benefits for new business partners.",
      validity: t.joinBusiness?.card2?.validity || "Now - Dec 31, 2025",
      image: "/images/join-business/tool-2/image-1.jpg",
      category: "Registration",
      highlights: ["Instant registration", "Welcome bonus", "Exclusive privileges"],
      icon: "✨",
      details: "Join our growing community of successful business partners. Registration is quick and easy, and you'll immediately start earning rewards and accessing exclusive member benefits.",
      requirements: ["Valid ID", "Email address", "Contact information"],
      benefits: ["Welcome bonus points", "Member-only discounts", "Early access to promotions", "VIP support"]
    },
    {
      id: 3,
      title: t.joinBusiness?.card3?.title || "Starter Business Package",
      description: t.joinBusiness?.card3?.description || "Get access to premium product bundles designed for new entrepreneurs. Start with confidence with high-value offers and special discounts.",
      availability: t.joinBusiness?.card3?.availability || "Limited time",
      image: "/images/join-business/tool-3/image-1.jpg",
      category: "Package",
      highlights: ["Premium products", "Special discount", "Complete toolkit"],
      icon: "📦",
      details: "Our starter package includes everything you need to begin your business journey. With premium products at special prices and complete business tools, you'll have everything to succeed.",
      requirements: ["Business registration", "Product knowledge training", "Customer commitment"],
      benefits: ["30% discount on starter products", "Free training materials", "Business support kit", "90-day guarantee"]
    },
    {
      id: 4,
      title: t.joinBusiness?.card4?.title || "Business Growth Program",
      description: t.joinBusiness?.card4?.description || "Accelerate your business growth with comprehensive training, marketing support, and mentoring program designed for success.",
      availability: t.joinBusiness?.card4?.availability || "Ongoing",
      image: "/images/join-business/tool-4/image-1.png",
      category: "Training",
      highlights: ["Expert mentoring", "Marketing support", "Growth strategies"],
      icon: "📈",
      details: "Accelerate your business success with our comprehensive growth program. Expert mentors, proven strategies, and ongoing support will help you scale your business efficiently.",
      requirements: ["Active member status", "Monthly training participation", "Sales targets"],
      benefits: ["Weekly training sessions", "1-on-1 mentoring", "Marketing resources", "Performance bonuses"]
    },
    {
      id: 5,
      title: "Special Privileges for Members",
      description: "Access exclusive discounts, travel rewards, and special benefits reserved for active Happy MPM members.",
      availability: "Year-round 2025",
      image: "/images/join-business/tool-5/image-1.jpg",
      category: "Privileges",
      highlights: ["Member discounts", "Travel rewards", "Exclusive access"],
      icon: "👑",
      details: "Enjoy exclusive member benefits including special discounts on products, travel rewards, and VIP access to special events and promotions.",
      requirements: ["Active member", "Minimum monthly purchase", "Community participation"],
      benefits: ["20% member discount", "Travel points earning", "VIP event access", "Priority customer service"]
    },
    {
      id: 6,
      title: "Partnership Opportunities",
      description: "Become a business partner and leverage Happy MPM's resources, network, and proven business model for mutual growth.",
      availability: "Ongoing",
      image: "/images/join-business/tool-1/image-2.jpg",
      category: "Partnership",
      highlights: ["Co-branding", "Revenue sharing", "Business support"],
      icon: "🤝",
      details: "Partner with Happy MPM and grow together. We offer co-branding opportunities, revenue sharing models, and full business support to ensure mutual success.",
      requirements: ["Established business", "Minimum investment", "Shared values"],
      benefits: ["Revenue sharing", "Co-branding rights", "Business resources", "Strategic partnerships"]
    },
    {
      id: 7,
      title: "Regional Expansion Program",
      description: "Establish Happy MPM presence in your region and become the regional leader with comprehensive support.",
      availability: "Available",
      image: "/images/join-business/tool-2/image-2.jpg",
      category: "Regional",
      highlights: ["Territory rights", "Regional support", "Growth potential"],
      icon: "🌍",
      details: "Lead Happy MPM's expansion in your region. Get exclusive territory rights, regional support, and the opportunity to build a significant business with unlimited growth potential.",
      requirements: ["Regional commitment", "Business experience", "Team building capability"],
      benefits: ["Exclusive territory", "Regional support team", "Marketing fund", "Training programs"]
    },
    {
      id: 8,
      title: "Corporate Solution Package",
      description: "B2B solutions for companies looking to integrate Happy MPM products and services into their operations.",
      availability: "Custom",
      image: "/images/join-business/tool-3/image-2.jpg",
      category: "Corporate",
      highlights: ["Bulk pricing", "Custom solutions", "Dedicated support"],
      icon: "🏢",
      details: "Enterprise-level solutions for corporate clients. We offer customized packages, bulk pricing, and dedicated support teams to meet your organization's specific needs.",
      requirements: ["Business registration", "Bulk order commitment", "Contract agreement"],
      benefits: ["Custom bulk pricing", "Dedicated account manager", "Priority shipping", "Flexible payment terms"]
    }
  ];

  const business = businessData.find(item => item.id === businessId);

  if (!business) {
    return (
      <div className="join-business-detail-page">
        <NavBar language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} />
        <div className="container">
          <p className="no-found">Business opportunity not found</p>
        </div>
        <Footer language={language} t={t} />
      </div>
    );
  }

  return (
    <div className="join-business-detail-page" data-business-id={businessId}>
      <NavBar language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} />

      <div className="join-business-detail-hero">
        <div className="join-business-detail-hero-content">
          <h1 className="join-business-detail-title">{business.title}</h1>
          <p className="join-business-detail-category">{business.category}</p>
        </div>
      </div>

      <section className="join-business-detail-section">
        <div className="container">
          <div className="join-business-detail-grid">
            {/* Image Section */}
            <div className="join-business-detail-image">
              <img src={business.image} alt={business.title} />
              <div className="detail-icon-badge">{business.icon}</div>
            </div>

            {/* Content Section */}
            <div className="join-business-detail-content">
              <div className="detail-card">
                <h2 className="detail-heading">{language === "th" ? "เกี่ยวกับ" : "About"}</h2>
                <p className="detail-text">{business.details}</p>
              </div>

              <div className="detail-card">
                <h2 className="detail-heading">{language === "th" ? "สิทธิประโยชน์" : "Benefits"}</h2>
                <ul className="detail-list">
                  {business.benefits.map((benefit, idx) => (
                    <li key={idx} className="detail-list-item">
                      <span className="check-icon">✓</span>
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="detail-card">
                <h2 className="detail-heading">{language === "th" ? "ข้อกำหนด" : "Requirements"}</h2>
                <ul className="detail-list">
                  {business.requirements.map((req, idx) => (
                    <li key={idx} className="detail-list-item">
                      <span className="check-icon">•</span>
                      {req}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="detail-card highlights-card">
                <h2 className="detail-heading">{language === "th" ? "ไฮไลท์" : "Highlights"}</h2>
                <div className="highlights-grid">
                  {business.highlights.map((highlight, idx) => (
                    <div key={idx} className="highlight-item">
                      <span className="highlight-icon">⭐</span>
                      <span>{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="detail-cta">
                <button className="detail-cta-btn">
                  {language === "th" ? "สนใจเข้าร่วม" : "Get Started"}
                </button>
                <p className="detail-cta-text">
                  {language === "th" ? "ติดต่อทีมงานของเราสำหรับข้อมูลเพิ่มเติม" : "Contact our team for more information"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer language={language} t={t} />
    </div>
  );
};

export default JoinOurBusinessDetail;
