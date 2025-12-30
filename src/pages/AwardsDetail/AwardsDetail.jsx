import React from "react";
import Footer from "../../components/Footer/Footer";
import "./awardsDetail.css";

const AwardsDetail = ({ language = "th", t, setCurrentPage, setLanguage, setBusinessToolId }) => {
  const handleBackToAbout = () => {
    setCurrentPage("history");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const awards = t?.awardsPage || {};

  return (
    <div className="awards-detail-page">

      {/* AWARDS DETAIL CONTENT */}
      <main className="awards-detail-content">
        <section className="awards-detail-hero">
          <div className="container">
            <h1 className="awards-detail-title">{awards.title || "รางวัลของเรา"}</h1>
            <p className="awards-detail-subtitle">{awards.subtitle || "การยอมรับความมุ่งมั่นสู่ความเป็นเลิศและคุณภาพของเรา"}</p>
          </div>
        </section>

        {/* Featured Award */}
        <section className="awards-detail-featured">
          <div className="container">
            <div className="awards-detail-featured-content">
              <div className="awards-detail-featured-image">
                <img src="/images/44887_1668913446_87959 (1).jpg" alt="Featured Award" />
              </div>
              <div className="awards-detail-featured-text">
                <h3 className="awards-detail-featured-title">{awards.featuredTitle || "รางวัลนวัตกรรมผลิตภัณฑ์ดีเด่น"}</h3>
                <p className="awards-detail-featured-description">
                  {awards.featuredDesc1 || "กลุ่มผลิตภัณฑ์เซอร์นิตินของเราได้รับรางวัล \"ผลิตภัณฑ์ดีเด่นด้านนวัตกรรม\""}
                </p>
                <p className="awards-detail-featured-description">
                  {awards.featuredDesc2 || "ผลิตภัณฑ์เพื่อสุขภาพของ Happy MPM มาจากส่วนผสมจากธรรมชาติ 100%"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Closing Statement */}
        <section className="awards-detail-closing">
          <div className="container">
            <p className="awards-detail-closing-text">
              {awards.closingText || "ด้วยการบริหารที่มีประสบการณ์ วิสัยทัศน์ที่ชัดเจน ผลิตภัณฑ์พรีเมียม และกลยุทธ์การตลาดที่พิสูจน์แล้ว Happy MPM นำพาผู้ประกอบการสู่ความสำเร็จ"}
            </p>
            <p className="awards-detail-closing-note">
              {awards.closingNote || "เหล่านี้คือรางวัลหลักของเรา เรายังได้รับการรับรองอื่นๆ อีกมากมาย"}
            </p>
            <button 
              className="awards-detail-back-button"
              onClick={handleBackToAbout}
            >
              {awards.backToAbout || "← กลับไปหน้าเกี่ยวกับ"}
            </button>
          </div>
        </section>
      </main>

      <Footer t={t} language={language} setCurrentPage={setCurrentPage} />
    </div>
  );
};

export default AwardsDetail;
