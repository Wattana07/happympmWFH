import React from "react";
import Footer from "../../components/Footer/Footer";
import "./vision.css";

const Vision = ({ language = "th", t, setCurrentPage, setLanguage }) => {
  const vp = t?.visionPage || {};
  
  return (
    <div className="vision-page">
      {/* HERO SECTION */}
      <section className="vision-hero">
        <div className="vision-hero-background">
          <img src="/images/about.jpg" alt="Vision Background" className="vision-hero-img" />
        </div>
        <div className="vision-hero-content">
          <h1 className="vision-hero-title">
            {vp.title || "Vision & Mission"}
          </h1>
          <p className="vision-hero-subtitle">
            {vp.subtitle || "We develop lives on a better business for the best life"}
          </p>
        </div>
      </section>

      {/* SECTION - VISION & MISSION */}
      <section className="vision-section">
        <div className="container">
          <div className="vision-vm-grid">
            <div className="vision-vm-card">
              <div className="vision-vm-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <circle cx="12" cy="12" r="6"/>
                  <circle cx="12" cy="12" r="2"/>
                </svg>
              </div>
              <h2>{vp.vision?.title || "Vision"}</h2>
              <p className="vision-vm-quote">
                "{vp.vision?.quote || "We develop lives on a better business for the best life"}"
              </p>
              <p className="vision-vm-text">
                {vp.vision?.text || "Vision serves as a compass that determines the direction of organizational development."}
              </p>
            </div>
            
            <div className="vision-vm-card">
              <div className="vision-vm-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                  <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
              </div>
              <h2>{vp.mission?.title || "Mission"}</h2>
              <p className="vision-vm-quote">
                "{vp.mission?.quote || "To be by your side for the best life"}"
              </p>
              <p className="vision-vm-text">
                {vp.mission?.text || "We see business as the participation of all parties, creating value from people's trust."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION - CORE VALUES */}
      <section className="vision-section vision-section-alt">
        <div className="container">
          <h2 className="vision-center-title">
            {vp.coreValues?.title || "Core Values"} - HAPPY
          </h2>
          
          <div className="vision-values-grid">
            <div className="vision-value-card">
              <span className="vision-value-letter">H</span>
              <h3>{vp.coreValues?.H?.title || "HERITAGE"}</h3>
              <p>{vp.coreValues?.H?.desc || "Stability for today and the future"}</p>
            </div>
            <div className="vision-value-card">
              <span className="vision-value-letter">A</span>
              <h3>{vp.coreValues?.A?.title || "ACCESSIBLE"}</h3>
              <p>{vp.coreValues?.A?.desc || "Open for everyone, attentive to details"}</p>
            </div>
            <div className="vision-value-card">
              <span className="vision-value-letter">P</span>
              <h3>{vp.coreValues?.P?.title || "PEOPLE CENTRIC"}</h3>
              <p>{vp.coreValues?.P?.desc || "Meeting everyone's needs"}</p>
            </div>
            <div className="vision-value-card">
              <span className="vision-value-letter">P</span>
              <h3>{vp.coreValues?.P2?.title || "POSSIBLE"}</h3>
              <p>{vp.coreValues?.P2?.desc || "Operating with sincerity on what's achievable"}</p>
            </div>
            <div className="vision-value-card">
              <span className="vision-value-letter">Y</span>
              <h3>{vp.coreValues?.Y?.title || "YOUTH"}</h3>
              <p>{vp.coreValues?.Y?.desc || "Thai business, global vision, adapting to change"}</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION - 2R's PRINCIPLES */}
      <section className="vision-section">
        <div className="container">
          <h2 className="vision-center-title">
            {vp.principles?.title || "2R's Business Principles"}
          </h2>
          <p className="vision-center-subtitle">
            {vp.principles?.subtitle || "Principles Happy MPM has upheld for over 25 years"}
          </p>
          
          <div className="vision-principles-grid">
            <div className="vision-principle-card">
              <h3>{vp.principles?.relation?.title || "Relation (Relationships)"}</h3>
              <p>{vp.principles?.relation?.text || "Building long-term relationships with consumers, businesspeople, and teams."}</p>
              <ul>
                {(vp.principles?.relation?.items || ["Consumers", "Business Partners", "Team Members"]).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
            
            <div className="vision-principle-card">
              <h3>{vp.principles?.responsibility?.title || "Responsibility"}</h3>
              <p>{vp.principles?.responsibility?.text || "Responsible from upstream to downstream, caring for every step."}</p>
              <ul>
                {(vp.principles?.responsibility?.items || ["Production", "Management", "Distribution"]).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION - WORD OF MOUTH */}
      <section className="vision-section vision-section-alt">
        <div className="container vision-wom-inner">
          <div className="vision-wom-left">
            <h2>{vp.wordOfMouth?.title || "Heart of the Business"}</h2>
            <h3 className="vision-wom-highlight">{vp.wordOfMouth?.highlight || "Word of Mouth Advertising"}</h3>
            <p>{vp.wordOfMouth?.text || "Real consumer word-of-mouth. Network expansion comes from real experience."}</p>
            <ul className="vision-wom-list">
              {(vp.wordOfMouth?.items || ["Business Transparency", "Product Quality", "Proven Results"]).map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="vision-wom-right">
            <img src="/images/about.jpg" alt="Word of Mouth" className="vision-wom-image" />
          </div>
        </div>
      </section>

      <Footer language={language} t={t} setCurrentPage={setCurrentPage} />
    </div>
  );
};

export default Vision;
