import React from "react";
import "./businessOpportunity.css";

const BusinessOpportunity = ({ language = "th", t, setCurrentPage, sectionTitle }) => {
  const sectionHeading = sectionTitle && (sectionTitle.title_th || sectionTitle.title_en)
    ? (language === 'th' ? (sectionTitle.title_th || sectionTitle.title_en) : (sectionTitle.title_en || sectionTitle.title_th))
    : (t?.businessOpportunity?.title || "โอกาสทางธุรกิจ");
  const handleJoinBusiness = () => {
    window.open("https://myhmpm.com/register/index", "_blank");
  };

  const opportunity = {
    id: 1,
    title: t.businessOpportunity?.card1?.title || "เริ่มต้นธุรกิจกับ Happy MPM",
    description: t.businessOpportunity?.card1?.description || "เริ่มต้นเส้นทางผู้ประกอบการของคุณด้วยความเสี่ยงต่ำ การสนับสนุนที่เข้มแข็ง",
    image: "/images/join-business/tool-1/image-1.jpg",
    tag: "Business",
    highlights: [
      t.businessOpportunity?.highlight1 || "ความเสี่ยงต่ำ",
      t.businessOpportunity?.highlight2 || "การสนับสนุนแข็งแรง",
      t.businessOpportunity?.highlight3 || "ระบบธุรกิจพิสูจน์แล้ว"
    ]
  };

  return (
    <section className="business-opportunity-section">
      <div className="container">
        {/* Header */}
        <div className="business-opportunity-header">
          <div className="business-opportunity-title-wrapper">
            <h2 className="business-opportunity-title">
              {sectionHeading}
            </h2>
            <p className="business-opportunity-subtitle">
              {t.businessOpportunity?.description || "เข้าร่วมชุมชนธุรกิจของเรา"}
            </p>
          </div>
          <button 
            className="business-opportunity-view-all"
            onClick={handleJoinBusiness}
          >
            {t.businessOpportunity?.viewAll || "ดูทั้งหมด →"}
          </button>
        </div>

        {/* Card with Content Left and Image Right */}
        <div className="business-opportunity-card">
          <div className="business-opportunity-card-content">
            <span className="business-opportunity-tag">{opportunity.tag}</span>
            <h3 className="business-opportunity-card-title">{opportunity.title}</h3>
            <p className="business-opportunity-card-description">{opportunity.description}</p>
            
            {/* Highlights/Benefits */}
            <ul className="business-opportunity-highlights">
              {opportunity.highlights.map((highlight, index) => (
                <li key={index}>{highlight}</li>
              ))}
            </ul>
            
            <button 
              className="business-opportunity-button"
              onClick={handleJoinBusiness}
            >
              {t.businessOpportunity?.buttonText || "สมัครนักธุรกิจ Happy MPM"}
            </button>
          </div>
          <div className="business-opportunity-card-image">
            <img src={opportunity.image} alt={opportunity.title} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default BusinessOpportunity;
