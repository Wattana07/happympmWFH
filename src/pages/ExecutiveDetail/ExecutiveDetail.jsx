import React, { useState } from "react";
import Footer from "../../components/Footer/Footer";
import BusinessOpportunity from "../../components/BusinessOpportunity/BusinessOpportunity";
import "./executiveDetail.css";

const ExecutiveDetail = ({ language = "th", t, setCurrentPage, setLanguage, setBusinessToolId }) => {
  const [selectedRole, setSelectedRole] = useState("all");
  const [expandedCard, setExpandedCard] = useState(null);

  const executives = [
    {
      id: 1,
      name: 'Sukit & Araya Satperisaprai',
      position: 'Chairman & Vice Chairman',
      image: '/images/Executive/1.jpg',
      isCoPair: true,
      role: 'leadership',
      bio: 'Visionary founders with 30+ years of combined experience in business development and strategic growth.'
    },
    {
      id: 2,
      name: 'Nopphawit Satperisaprai',
      position: 'Chief Marketing Officer',
      image: '/images/Executive/2.jpg',
      role: 'executive',
      bio: 'Leading global brand strategy and market expansion initiatives across Asia-Pacific regions.'
    },
    {
      id: 3,
      name: 'Napawat Satperisaprai',
      position: 'Chief Operating Officer',
      image: '/images/Executive/3.png',
      role: 'executive',
      bio: 'Driving operational excellence and process optimization for sustainable business growth.'
    },
    {
      id: 4,
      name: 'Jirun Satperisaprai',
      position: 'Chief Production Officer',
      image: '/images/Executive/4.jpg',
      role: 'executive',
      bio: 'Overseeing product innovation and quality assurance across our premium product lines.'
    },
    {
      id: 5,
      name: 'Satchavasai Boonbinnun',
      position: 'Executive Board Member',
      image: '/images/Executive/5.jpg',
      role: 'board',
      bio: 'Strategic advisor bringing deep expertise in financial management and corporate governance.'
    },
    {
      id: 6,
      name: 'Piritayaning Langtae',
      position: 'Executive Board Member',
      image: '/images/Executive/6.jpg',
      role: 'board',
      bio: 'Guiding organizational development and talent management across all divisions.'
    },
    {
      id: 7,
      name: 'Porsiphitch Suratkaew',
      position: 'Operations Director',
      image: '/images/Executive/7.jpg',
      role: 'board',
      bio: 'Managing day-to-day operations and ensuring seamless execution of strategic initiatives.'
    },
    {
      id: 8,
      name: 'Napawat Satperisaprai',
      position: 'Operations Director',
      image: '/images/Executive/8.jpg',
      role: 'board',
      bio: 'Supporting operational teams and fostering innovation in supply chain management.'
    }
  ];

  const roleFilters = [
    { 
      value: 'all', 
      label: language === 'th' ? 'ทั้งหมด' :
             language === 'en' ? 'All' :
             language === 'id' ? 'Semua' :
             language === 'ms' ? 'Semua' :
             'الكل'
    },
    { 
      value: 'leadership', 
      label: language === 'th' ? 'ผู้นำ' :
             language === 'en' ? 'Leadership' :
             language === 'id' ? 'Kepemimpinan' :
             language === 'ms' ? 'Kepimpinan' :
             'القيادة'
    },
    { 
      value: 'executive', 
      label: language === 'th' ? 'ผู้บริหาร' :
             language === 'en' ? 'Executives' :
             language === 'id' ? 'Eksekutif' :
             language === 'ms' ? 'Eksekutif' :
             'المديرون التنفيذيون'
    },
    { 
      value: 'board', 
      label: language === 'th' ? 'คณะกรรมการ' :
             language === 'en' ? 'Board' :
             language === 'id' ? 'Dewan' :
             language === 'ms' ? 'Lembaga' :
             'المجلس'
    }
  ];

  const filteredExecutives = selectedRole === 'all' 
    ? executives 
    : executives.filter(exec => exec.role === selectedRole);

  return (
    <div className="executive-detail-page">
      {/* MAIN CONTENT */}
      <main className="executive-detail-main">
        <div className="container">
          {/* HERO SECTION */}
          <section className="executive-detail-hero">
            <h1 className="executive-detail-hero-title">
              {language === 'th' ? 'ทีมผู้นำ' :
               language === 'en' ? 'Leadership Team' :
               language === 'id' ? 'Tim Kepemimpinan' :
               language === 'ms' ? 'Pasukan Kepimpinan' :
               'فريق القيادة'}
            </h1>
            <p className="executive-detail-hero-subtitle">
              {language === 'th' ? 'พบกับผู้นำที่มีวิสัยทัศน์ที่ขับเคลื่อนภารกิจของ Happy MPM ในการส่งมอบความเป็นเลิศและนวัตกรรม' :
               language === 'en' ? "Meet the visionary leaders driving Happy MPM's mission to deliver excellence and innovation." :
               language === 'id' ? 'Temui para pemimpin visioner yang mendorong misi Happy MPM untuk memberikan keunggulan dan inovasi.' :
               language === 'ms' ? 'Temui pemimpin visioner yang mendorong misi Happy MPM untuk menyampaikan kecemerlangan dan inovasi.' :
               'تعرف على القادة ذوي الرؤية الذين يقودون مهمة Happy MPM لتقديم التميز والابتكار.'}
            </p>
          </section>

          {/* FILTER SECTION */}
          <section className="executive-detail-filters">
            <div className="filter-label">Filter by Role:</div>
            <div className="filter-buttons">
              {roleFilters.map((filter) => (
                <button
                  key={filter.value}
                  className={`filter-button ${selectedRole === filter.value ? 'active' : ''}`}
                  onClick={() => setSelectedRole(filter.value)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </section>

          {/* EXECUTIVE CARDS - FLAT GRID VIEW */}
          {selectedRole !== 'all' ? (
            <section className="executive-detail-grid-section">
              <div className="executive-detail-flat-grid">
                {filteredExecutives.map((executive, idx) => (
                  <div 
                    key={executive.id} 
                    className="executive-detail-card expandable"
                    style={{ animationDelay: `${idx * 0.1}s` }}
                    onClick={() => setExpandedCard(expandedCard === executive.id ? null : executive.id)}
                  >
                    <div className="executive-detail-image-wrapper">
                      <img src={executive.image} alt={executive.name} className="executive-detail-image" />
                      <div className="executive-detail-overlay"></div>
                      <div className="executive-role-badge">{executive.role}</div>
                    </div>
                    <div className="executive-detail-info">
                      <h3 className="executive-detail-name">{executive.name}</h3>
                      <p className="executive-detail-position">{executive.position}</p>
                      {expandedCard === executive.id && (
                        <p className="executive-detail-bio">{executive.bio}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <section className="executive-detail-grid-section">
              <div className="executive-detail-grid">
                {/* LEVEL 0 - CHAIRMAN & VICE CHAIRMAN */}
                <div className="executive-detail-card-large">
                  {executives.slice(0, 1).map((executive) => (
                    <div 
                      key={executive.id} 
                      className="executive-detail-card"
                      onClick={() => setExpandedCard(expandedCard === executive.id ? null : executive.id)}
                    >
                      <div className="executive-detail-image-wrapper">
                        <img src={executive.image} alt={executive.name} className="executive-detail-image" />
                        <div className="executive-detail-overlay"></div>
                        <div className="executive-role-badge leadership">{executive.role}</div>
                      </div>
                      <div className="executive-detail-info">
                        <h3 className="executive-detail-name">{executive.name}</h3>
                        <p className="executive-detail-position">{executive.position}</p>
                        {expandedCard === executive.id && (
                          <p className="executive-detail-bio">{executive.bio}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* LEVEL 1 - CMO, COO, CPO */}
                <div className="executive-detail-level-1">
                  {executives.slice(1, 4).map((executive, idx) => (
                    <div 
                      key={executive.id} 
                      className="executive-detail-card"
                      onClick={() => setExpandedCard(expandedCard === executive.id ? null : executive.id)}
                    >
                      <div className="executive-detail-image-wrapper">
                        <img src={executive.image} alt={executive.name} className="executive-detail-image" />
                        <div className="executive-detail-overlay"></div>
                        <div className="executive-role-badge executive">{executive.role}</div>
                      </div>
                      <div className="executive-detail-info">
                        <h3 className="executive-detail-name">{executive.name}</h3>
                        <p className="executive-detail-position">{executive.position}</p>
                        {expandedCard === executive.id && (
                          <p className="executive-detail-bio">{executive.bio}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* LEVEL 2 - BOARD MEMBERS & DIRECTORS */}
                <div className="executive-detail-level-2">
                  {executives.slice(4).map((executive, idx) => (
                    <div 
                      key={executive.id} 
                      className="executive-detail-card"
                      onClick={() => setExpandedCard(expandedCard === executive.id ? null : executive.id)}
                    >
                      <div className="executive-detail-image-wrapper">
                        <img src={executive.image} alt={executive.name} className="executive-detail-image" />
                        <div className="executive-detail-overlay"></div>
                        <div className="executive-role-badge board">{executive.role}</div>
                      </div>
                      <div className="executive-detail-info">
                        <h3 className="executive-detail-name">{executive.name}</h3>
                        <p className="executive-detail-position">{executive.position}</p>
                        {expandedCard === executive.id && (
                          <p className="executive-detail-bio">{executive.bio}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

        </div>
      </main>

      {/* BUSINESS OPPORTUNITY SECTION */}
      <BusinessOpportunity language={language} t={t} setCurrentPage={setCurrentPage} />

      {/* FOOTER */}
      <Footer t={t} language={language} setLanguage={setLanguage} setCurrentPage={setCurrentPage} />
    </div>
  );
};

export default ExecutiveDetail;
