import React from "react";
import Footer from "../../components/Footer/Footer";
import "./history.css";

const History = ({ language = "th", t, setCurrentPage, setLanguage }) => {
  const hp = t?.historyPage || {};
  
  return (
    <div className="history-page">
      {/* HERO SECTION */}
      <section className="history-hero">
        <div className="history-hero-background">
          <img src="/images/about.jpg" alt="History Background" className="history-hero-img" />
        </div>
        <div className="history-hero-content">
          <h1 className="history-hero-title">
            {hp.title || "Our History"}
          </h1>
          <p className="history-hero-subtitle">
            {hp.subtitle || "The 25+ years journey of Happy MPM"}
          </p>
        </div>
      </section>

      {/* SECTION - COMPANY FOUNDATION */}
      <section className="history-section">
        <div className="container history-section-inner">
          <div className="history-section-left">
            <h2 className="history-section-title">
              {hp.foundation?.title || "Company Foundation"}
            </h2>
            <p className="history-section-date">
              {hp.foundation?.date || "June 10, 1999"}
            </p>
            <p className="history-section-text">
              {hp.foundation?.text1 || "Happy MPM Co., Ltd. was founded by Mr. Sukit Satperisaprai."}
            </p>
            <p className="history-section-text">
              {hp.foundation?.text2 || "The company policy focuses on long-term business operations."}
            </p>
          </div>
          <div className="history-section-right">
            <img src="/images/32637_1754997515_16828 (1).jpg" alt="Company Foundation" className="history-section-image" />
          </div>
        </div>
      </section>

      {/* SECTION - FOUNDER */}
      <section className="history-section history-section-alt">
        <div className="container history-section-inner reverse">
          <div className="history-section-left">
            <img src="/images/about.jpg" alt="Founder" className="history-section-image" />
          </div>
          <div className="history-section-right">
            <h2 className="history-section-title">
              {hp.founder?.title || "Founder"}
            </h2>
            <p className="history-section-subtitle">
              {hp.founder?.name || "Mr. Sukit Satperisaprai"}
            </p>
            <p className="history-section-label">
              {hp.founder?.position || "Chairman"}
            </p>
            <p className="history-section-text">
              {hp.founder?.text || "With vision and determination, he built a strong foundation for Happy MPM."}
            </p>
            <blockquote className="history-quote">
              "{hp.founder?.quote || "A better business for the best life"}"
            </blockquote>
          </div>
        </div>
      </section>

      {/* SECTION - GROWTH */}
      <section className="history-section">
        <div className="container">
          <h2 className="history-center-title">
            {hp.growth?.title || "Happy MPM Growth"}
          </h2>
          
          <div className="history-stats-grid">
            <div className="history-stat-card">
              <span className="history-stat-number">25+</span>
              <span className="history-stat-label">{hp.growth?.stats?.years || "Years of Success"}</span>
            </div>
            <div className="history-stat-card">
              <span className="history-stat-number">30+</span>
              <span className="history-stat-label">{hp.growth?.stats?.branches || "Branches Nationwide"}</span>
            </div>
            <div className="history-stat-card">
              <span className="history-stat-number">5</span>
              <span className="history-stat-label">{hp.growth?.stats?.countries || "ASEAN Countries"}</span>
            </div>
            <div className="history-stat-card">
              <span className="history-stat-number">100K+</span>
              <span className="history-stat-label">{hp.growth?.stats?.members || "Members Nationwide"}</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION - SUCCESSION */}
      <section className="history-section history-section-alt">
        <div className="container">
          <h2 className="history-center-title">
            {hp.succession?.title || "Passing Success to the Next Generation"}
          </h2>
          <p className="history-center-subtitle">
            {hp.succession?.subtitle || "Second Generation"}
          </p>
          
          <div className="history-successors-grid">
            <div className="history-successor-card">
              <div className="history-successor-image">
                <img src="/images/executives/cmo.jpg" alt="CEO" />
              </div>
              <h3>{hp.succession?.ceo?.name || "Mr. Noppawit Satperisaprai"}</h3>
              <p>{hp.succession?.ceo?.position || "Chief Executive Officer (CEO)"}</p>
            </div>
            
            <div className="history-successor-card">
              <div className="history-successor-image">
                <img src="/images/executives/coo.jpg" alt="CMO" />
              </div>
              <h3>{hp.succession?.cmo?.name || "Mr. Noppawat Satperisaprai"}</h3>
              <p>{hp.succession?.cmo?.position || "Chief Marketing Officer (CMO)"}</p>
            </div>
          </div>
          
          <p className="history-succession-text">
            {hp.succession?.text || "The twin heirs have taken senior executive positions."}
          </p>
        </div>
      </section>

      <Footer language={language} t={t} setCurrentPage={setCurrentPage} />
    </div>
  );
};

export default History;
