import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "../../components/Footer/Footer";
import { supabase } from "../../lib/supabase";
import "./businessToolDetail.css";
import { MdChevronLeft, MdChevronRight, MdZoomIn, MdZoomOut, MdDownload } from "react-icons/md";

const BusinessToolDetail = ({ language = "th", t, setCurrentPage, setLanguage, setBusinessToolId, toolId = 1 }) => {
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [cmsTools, setCmsTools] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Completed Trips state (for toolId 6)
  const [completedTrips, setCompletedTrips] = useState([]);
  const [selectedYear, setSelectedYear] = useState(2025); // Default to 2025 for the hardcoded trip
  const [availableYears, setAvailableYears] = useState([2025]); // Always include 2025
  const [tripsLoading, setTripsLoading] = useState(false);

  // ตรวจสอบ environment เพื่อจัดการการแสดง PDF ให้เหมาะกับแต่ละที่
  const isVercelEnv =
    typeof window !== "undefined" && window.location.hostname.includes("vercel.app");

  // Tool data with detailed information and image galleries
  const toolsData = {
    1: {
      title: "",
      shortTitle: "",
      description: "",
      fullDescription: "",
      features: [],
      color: "#0043a8",
      icon: "",
      images: [
        "/images/join-business/tool-1/image-1.jpg",
        "/images/join-business/tool-1/image-2.jpg",
        "/images/join-business/tool-1/image-3.jpg",
        "/images/join-business/tool-1/image-4.jpg",
        "/images/join-business/tool-1/image-5.jpg",
        "/images/join-business/tool-1/image-6.jpg",
        "/images/join-business/tool-1/image-7.jpg",
        "/images/join-business/tool-1/image-8.jpg",
        "/images/join-business/tool-1/image-9.jpg",
        "/images/join-business/tool-1/image-10.jpg",
        "/images/join-business/tool-1/image-11.jpg",
        "/images/join-business/tool-1/image-12.jpg",
        "/images/join-business/tool-1/image-13.jpg",
        "/images/join-business/tool-1/image-14.jpg",
        "/images/join-business/tool-1/image-15.jpg",
        "/images/join-business/tool-1/image-16.jpg",
      ]
    },
    2: {
      title: "Global Marketplace Platform",
      shortTitle: "Global Market",
      description: "Businessmen who wish to do online marketing correctly",
      fullDescription: "Official permission must be obtained from HappyMPM Co., Ltd. only, and the \"HOB\" Happy Online Business Card must be displayed at all sales channels. Violators are considered to have violated the company's regulations and will be subject to punishment according to CBPM regulations, with the highest penalty being revocation of membership status. Applications can be submitted and the test taken at Line@HappySmiles.",
      features: [],
      color: "#0089c8",
      icon: "🌍",
      images: [
        "/images/join-business/tool-2/image-1.jpg",
        "/images/join-business/tool-2/image-2.jpg",
        "/images/join-business/tool-2/image-3.jpg",
        "/images/join-business/tool-2/image-4.jpg",
        "/images/join-business/tool-2/image-5.jpg",
      ]
    },
    3: {
      title: "Event Management System",
      shortTitle: "Event Management",
      description: "Organize, manage, and host successful business events effortlessly",
      fullDescription: "Our Event Management System simplifies the entire event lifecycle - from planning and promotion to execution and analytics. Create memorable experiences for your customers, partners, and team members. Track attendance, manage registrations, and measure event success with comprehensive reporting tools.",
      features: ["Event planning tools", "Registration management", "Ticketing system", "Attendee tracking", "Post-event analytics", "Marketing automation"],
      color: "#4caf50",
      icon: "📅",
      images: [
        "/images/join-business/tool-3/image-1.jpg",
        "/images/join-business/tool-3/image-2.jpg",
        "/images/join-business/tool-3/image-3.jpg",
      ]
    },
    4: {
      title: "Special privileges for new members",
      shortTitle: "Community",
      description: "Join us as a business partner at Happy Businessman MPM or",
      fullDescription: "https://www.myhmpm.com/register/index",
      features: [],
      color: "#ff9800",
      icon: "🤝",
      images: [
        "/images/join-business/tool-4/image-1.png",
      ]
    },
    5: {
      title: "Training & Development",
      shortTitle: "Training",
      description: "Elevate your skills with professional training and continuous learning programs",
      fullDescription: "Invest in your success with our comprehensive Training & Development platform. Access expert-led courses, webinars, and certifications designed for business professionals. Learn the latest strategies, tools, and best practices from industry leaders. Develop leadership skills, business acumen, and specialized expertise to advance your career.",
      features: [],
      color: "#9c27b0",
      icon: "📚",
      isPdf: true,
      pdfUrl: "/images/join-business/tool-5/1.pdf",
      images: [
        "/images/join-business/tool-5/image-1.jpg",
        "/images/join-business/tool-5/image-2.jpg",
        "/images/join-business/tool-5/image-3.jpg",
      ]
    },
    6: {
      title: "Travel Rewards Program",
      shortTitle: "Travel Rewards",
      description: "Explore our exclusive travel rewards program",
      fullDescription: "Click the link below to access the Travel Rewards Program",
      features: [],
      color: "#ff5722",
      icon: "✈️",
      isLink: true,
      linkUrl: "https://www.happympm.com/TravelRewards/",
      images: []
    },
  };

  // Load tools from CMS
  const loadCMSData = useCallback(async () => {
    if (!language) return;
    setIsLoading(true);
    try {
      const { data: results, error } = await supabase
        .from('site_content')
        .select('*')
        .eq('section_id', 'business-tools')
        .eq('content_key', 'tools')
        .eq('is_active', true)
        .order('updated_at', { ascending: false })
        .limit(1);

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading business tools:', error);
        return;
      }

      const data = Array.isArray(results) && results.length > 0 ? results[0] : results;
      
      if (data) {
        // Get content based on language with fallback chain: language -> en -> th
        const langField = `content_value_${language}`;
        const contentValue = data[langField] || data.content_value_en || data.content_value_th || '[]';
        
        try {
          const parsed = typeof contentValue === 'string' ? JSON.parse(contentValue) : contentValue;
          if (Array.isArray(parsed) && parsed.length > 0) {
            setCmsTools(parsed.filter(tool => tool.visible !== false));
            console.log('BusinessToolDetail loaded:', parsed.length, 'tools (language:', language + ')');
          }
        } catch (e) {
          console.warn('Error parsing tools data:', e);
        }
      }
    } catch (error) {
      console.error('Error loading CMS:', error);
    } finally {
      setIsLoading(false);
    }
  }, [language]);

  useEffect(() => {
    loadCMSData();
  }, [loadCMSData]);

  // Load completed trips from database
  const loadCompletedTrips = useCallback(async () => {
    if (toolId !== 6) return;
    
    try {
      setTripsLoading(true);
      const { data, error } = await supabase
        .from('completed_trips')
        .select('*')
        .eq('is_active', true)
        .order('year', { ascending: false })
        .order('trip_date', { ascending: false });

      if (error) throw error;

      setCompletedTrips(data || []);
      
      // Extract unique years and always include 2025 for the default trip
      const years = [...new Set((data || []).map(trip => trip.year))];
      if (!years.includes(2025)) {
        years.push(2025);
      }
      years.sort((a, b) => b - a);
      setAvailableYears(years.length > 0 ? years : [2025]);
      
      if (years.length > 0 && !years.includes(selectedYear)) {
        setSelectedYear(years[0]);
      }
    } catch (error) {
      console.error('Error loading completed trips:', error);
    } finally {
      setTripsLoading(false);
    }
  }, [toolId, selectedYear]);

  useEffect(() => {
    if (toolId === 6) {
      loadCompletedTrips();
    }
  }, [toolId, loadCompletedTrips]);

  // Helper function to get text based on language (supports 5 languages: th, en, id, ms, ar)
  const getToolText = useCallback((tool, field) => {
    if (!tool) return '';
    const langSuffix = { 
      th: '', 
      en: 'En', 
      id: 'Id', 
      ms: 'Ms', 
      ar: 'Ar' 
    };
    const suffix = langSuffix[language] || '';
    const langField = suffix ? `${field}${suffix}` : field;
    return tool[langField] || tool[`${field}En`] || tool[field] || '';
  }, [language]);

  // Get tool from CMS or fallback to hardcoded data
  const tool = useMemo(() => {
    const cmsTool = cmsTools.find(t => t.id === toolId || t.id === parseInt(toolId));
    if (cmsTool) {
      return cmsTool;
    }
    // Fallback to hardcoded data
    return toolsData[toolId] || toolsData[1];
  }, [cmsTools, toolId]);

  const currentImage = tool && tool.images ? tool.images[currentImageIndex] : null;

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => 
      prev === 0 ? tool.images.length - 1 : prev - 1
    );
    setZoom(100);
  };

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => 
      prev === tool.images.length - 1 ? 0 : prev + 1
    );
    setZoom(100);
  };

  const handleSelectImage = (index) => {
    setCurrentImageIndex(index);
    setZoom(100);
    setPanX(0);
    setPanY(0);
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 20, 300));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 20, 100));
    if (zoom - 20 <= 100) {
      setPanX(0);
      setPanY(0);
    }
  };

  const handleMouseDown = (e) => {
    if (zoom > 100) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - panX, y: e.clientY - panY });
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging && zoom > 100) {
      const newPanX = e.clientX - dragStart.x;
      const newPanY = e.clientY - dragStart.y;
      setPanX(newPanX);
      setPanY(newPanY);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleDownload = () => {
    // Create a link element and trigger download
    const link = document.createElement('a');
    link.href = currentImage;
    const shortTitle = getToolText(tool, 'shortTitle') || getToolText(tool, 'title');
    link.download = `${shortTitle}-image-${currentImageIndex + 1}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="business-tool-detail-page">
      {/* MAIN CONTENT */}
      <main className="business-tool-detail-main">
        <div className="container">
          {/* BACK BUTTON */}
          <button 
            className="back-button"
            onClick={() => {
              sessionStorage.setItem("scrollToSection", "business-tools");
              navigate("/");
            }}
          >
            ← {t?.common?.backToHome || "กลับหน้าหลัก"}
          </button>

          {/* INFO SECTION - Show if tool has description/fullDescription */}
          {getToolText(tool, 'description') && (
            <section className="tool-info-section">
              <div className="info-content">
                <h2>{getToolText(tool, 'description')}</h2>
                <p>{getToolText(tool, 'fullDescription')}</p>
                
                {/* Show completed trips summary for toolId 6 */}
                {toolId === 6 && completedTrips.length > 0 && (() => {
                  // Separate completed trips (year <= 2024) and upcoming trips (year >= 2025)
                  const pastTrips = completedTrips.filter(trip => trip.year <= 2024);
                  const upcomingTrips = completedTrips.filter(trip => trip.year >= 2025);
                  
                  return (
                    <>
                      {/* Upcoming/Current Trips (2025-2026) */}
                      {upcomingTrips.length > 0 && (
                        <div className="completed-trips-summary upcoming-trips">
                          <h3>
                            {language === 'th' ? 'ทริปที่กำลังดำเนินการ' :
                             language === 'en' ? 'Upcoming Trips' :
                             language === 'id' ? 'Perjalanan Mendatang' :
                             language === 'ms' ? 'Perjalanan Akan Datang' : 'الرحلات القادمة'}
                          </h3>
                          <div className="trips-summary-list">
                            {upcomingTrips
                              .sort((a, b) => b.year - a.year)
                              .map((trip) => {
                                const getTripText = (field) => {
                                  const langField = language === 'th' ? field : `${field}_${language}`;
                                  return trip[langField] || trip[`${field}_en`] || trip[`${field}_th`] || '';
                                };
                                const title = getTripText('title');
                                const destination = getTripText('destination');
                                
                                return (
                                  <div key={trip.id} className="trip-summary-item upcoming">
                                    {trip.image_url && (
                                      <img 
                                        src={trip.image_url} 
                                        alt={title} 
                                        className="trip-summary-image"
                                      />
                                    )}
                                    <div className="trip-summary-content">
                                      <span className="trip-year">{trip.year}</span>
                                      <span className="trip-title">{title || 'ไม่มีชื่อ'}</span>
                                      {destination && (
                                        <span className="trip-dest">• {destination}</span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                          </div>
                        </div>
                      )}
                      
                      {/* Past Trips (2024 and earlier) */}
                      {pastTrips.length > 0 && (
                        <div className="completed-trips-summary">
                          <h3>
                            {language === 'th' ? 'ทริปที่ผ่านมา' :
                             language === 'en' ? 'Past Trips' :
                             language === 'id' ? 'Perjalanan Sebelumnya' :
                             language === 'ms' ? 'Perjalanan Lalu' : 'الرحلات السابقة'}
                          </h3>
                          <div className="trips-summary-list">
                            {pastTrips
                              .sort((a, b) => b.year - a.year) // Sort by year descending (newest first)
                              .slice(0, 5) // Show only first 5 trips
                              .map((trip) => {
                                const getTripText = (field) => {
                                  const langField = language === 'th' ? field : `${field}_${language}`;
                                  return trip[langField] || trip[`${field}_en`] || trip[`${field}_th`] || '';
                                };
                                const title = getTripText('title');
                                const destination = getTripText('destination');
                                
                                return (
                                  <div key={trip.id} className="trip-summary-item">
                                    {trip.image_url && (
                                      <img 
                                        src={trip.image_url} 
                                        alt={title} 
                                        className="trip-summary-image"
                                      />
                                    )}
                                    <div className="trip-summary-content">
                                      <span className="trip-year">{trip.year}</span>
                                      <span className="trip-title">{title || 'ไม่มีชื่อ'}</span>
                                      {destination && (
                                        <span className="trip-dest">• {destination}</span>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            {pastTrips.length > 5 && (
                              <div className="trip-more">
                                {language === 'th' ? `และอีก ${pastTrips.length - 5} ทริป` :
                                 language === 'en' ? `and ${pastTrips.length - 5} more trips` :
                                 language === 'id' ? `dan ${pastTrips.length - 5} perjalanan lagi` :
                                 language === 'ms' ? `dan ${pastTrips.length - 5} perjalanan lagi` : `و ${pastTrips.length - 5} رحلات أخرى`}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            </section>
          )}

          {/* TRAVEL REWARDS TRIPS SECTION - Show only for toolId 6 */}
          {toolId === 6 && (
            <section className="travel-rewards-trips-section">
              <div className="trips-container">
                <div className="trips-header">
                  <h2 className="trips-title">ทริปที่มีอยู่ในบริษัท</h2>
                  <div className="year-filter-frontend">
                    <label htmlFor="year-select">เลือกปี:</label>
                    <select
                      id="year-select"
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                      className="year-select-frontend"
                    >
                      {availableYears.map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="trips-grid">
                  {/* Default Hardcoded Trip - HAPPY MPM GLOBAL BUSINESS SEMINAR 2025 */}
                  {/* แสดงเฉพาะเมื่อไม่มีทริปใน Database สำหรับปี 2025 */}
                  {Number(selectedYear) === 2025 && completedTrips.filter(trip => trip.year === 2025).length === 0 && (
                      <div className="trip-card">
                        <div className="trip-image">
                          <img src="/assets/img/S__87130255_0.jpg" alt="Switzerland & Austria Trip" />
                        </div>
                        <div className="trip-content">
                          <h3 className="trip-name">HAPPY MPM GLOBAL BUSINESS SEMINAR 2025</h3>
                          <p className="trip-description">
                            {language === 'th' ? 'ทริปแห่งความสำเร็จ: รางวัลแห่งความมุ่งมั่นกับ Happy MPM สู่สวิตเซอร์แลนด์กับออสเตรีย' :
                             language === 'en' ? 'A journey of success: Rewards of determination with Happy MPM to Switzerland & Austria' :
                             language === 'id' ? 'Perjalanan kesuksesan: Hadiah tekad dengan Happy MPM ke Swiss & Austria' :
                             language === 'ms' ? 'Perjalanan kejayaan: Hadiah tekad dengan Happy MPM ke Switzerland & Austria' :
                             'رحلة النجاح: مكافآت العزيمة مع Happy MPM إلى سويسرا والنمسا'}
                          </p>
                          <p className="trip-destination">🇨🇭 {language === 'th' ? 'สวิตเซอร์แลนด์' : language === 'en' ? 'Switzerland' : language === 'id' ? 'Swiss' : language === 'ms' ? 'Switzerland' : 'سويسرا'} & 🇦🇹 {language === 'th' ? 'ออสเตรีย' : language === 'en' ? 'Austria' : language === 'id' ? 'Austria' : language === 'ms' ? 'Austria' : 'النمسا'}</p>
                          <button 
                            className="trip-detail-btn"
                            onClick={() => navigate('/travel-rewards')}
                          >
                            {language === 'th' ? 'ดูรายละเอียด' :
                             language === 'en' ? 'View Details' :
                             language === 'id' ? 'Lihat Detail' :
                             language === 'ms' ? 'Lihat Butiran' : 'عرض التفاصيل'}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Trips from Database */}
                    {completedTrips
                      .filter(trip => trip.year === selectedYear)
                      .map((trip) => {
                        // Get text based on language
                        const getTripText = (field) => {
                          const langField = language === 'th' ? field : `${field}_${language}`;
                          return trip[langField] || trip[`${field}_en`] || trip[`${field}_th`] || '';
                        };

                        const title = getTripText('title');
                        const description = getTripText('description');
                        const destination = getTripText('destination');

                        return (
                          <div key={trip.id} className="trip-card">
                            {trip.image_url && (
                              <div className="trip-image">
                                <img src={trip.image_url} alt={title} />
                              </div>
                            )}
                            <div className="trip-content">
                              <h3 className="trip-name">{title || 'ไม่มีชื่อ'}</h3>
                              {description && (
                                <p className="trip-description">{description}</p>
                              )}
                              {destination && (
                                <p className="trip-destination">{destination}</p>
                              )}
                              {trip.trip_date && (
                                <p className="trip-date">
                                  {new Date(trip.trip_date).toLocaleDateString(
                                    language === 'th' ? 'th-TH' : 
                                    language === 'en' ? 'en-US' :
                                    language === 'id' ? 'id-ID' :
                                    language === 'ms' ? 'ms-MY' : 'ar-SA',
                                    { year: 'numeric', month: 'long', day: 'numeric' }
                                  )}
                                </p>
                              )}
                              <button 
                                className="trip-detail-btn"
                                onClick={() => navigate('/travel-rewards')}
                              >
                                {language === 'th' ? 'ดูรายละเอียด' :
                                 language === 'en' ? 'View Details' :
                                 language === 'id' ? 'Lihat Detail' :
                                 language === 'ms' ? 'Lihat Butiran' : 'عرض التفاصيل'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    
                  {/* Empty State - Only show if no trips at all (no default and no database trips) */}
                  {Number(selectedYear) !== 2025 && completedTrips.filter(trip => trip.year === selectedYear).length === 0 && (
                    <div className="trips-empty">
                      <p>{language === 'th' ? 'ยังไม่มีทริปในปีนี้' :
                          language === 'en' ? 'No trips available for this year' :
                          language === 'id' ? 'Tidak ada perjalanan untuk tahun ini' :
                          language === 'ms' ? 'Tiada perjalanan untuk tahun ini' : 'لا توجد رحلات لهذا العام'}</p>
                    </div>
                  )}
                  
                  {/* Loading indicator for database trips */}
                  {tripsLoading && (
                    <div className="trips-loading" style={{ gridColumn: '1 / -1' }}>
                      กำลังโหลดทริปเพิ่มเติม...
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* GALLERY SECTION - Hide for toolId 6 (Travel Rewards) or when no images */}
          {toolId !== 6 && !tool.isLink && tool && tool.images && Array.isArray(tool.images) && tool.images.length > 0 && (
            <section className="tool-detail-gallery">
              {/* Main Image Viewer */}
              <div 
                className="gallery-main"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                <div className="main-image-container">
                  {tool.isPdf ? (
                    isVercelEnv ? (
                      // บน Vercel: แสดงปุ่ม/ลิงก์ใหญ่ให้เปิด PDF ในแท็บใหม่ (ไม่พึ่ง embed ภายในหน้า)
                      <div style={{ textAlign: "center", padding: "24px" }}>
                        <p style={{ marginBottom: "16px" }}>
                          คลิกปุ่มด้านล่างเพื่อเปิดไฟล์ PDF ในแท็บใหม่
                        </p>
                        <a
                          href={tool.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: "inline-block",
                            padding: "12px 32px",
                            borderRadius: "999px",
                            background:
                              "linear-gradient(135deg, #0043a8 0%, #0056d4 100%)",
                            color: "#fff",
                            fontWeight: 700,
                            textDecoration: "none",
                          }}
                        >
                          เปิดไฟล์ PDF
                        </a>
                      </div>
                    ) : (
                      // บน localhost: ฝัง PDF โดยตรงในหน้า
                      <object
                        data={tool.pdfUrl}
                        type="application/pdf"
                        className="pdf-viewer"
                      >
                        <p style={{ textAlign: "center", padding: "24px" }}>
                          ไม่สามารถแสดงไฟล์ PDF ในหน้านี้ได้{" "}
                          <a href={tool.pdfUrl} target="_blank" rel="noopener noreferrer">
                            คลิกที่นี่เพื่อเปิดไฟล์ในแท็บใหม่
                          </a>
                        </p>
                      </object>
                    )
                  ) : (
                  <img 
                    src={currentImage} 
                    alt={`${currentImageIndex + 1}`}
                    className="main-image"
                    style={{ 
                      transform: `translate(${panX}px, ${panY}px) scale(${zoom / 100})`,
                      cursor: zoom > 100 ? (isDragging ? 'grabbing' : 'grab') : 'zoom-in'
                    }}
                    draggable="false"
                  />
                )}
              </div>

              {/* Navigation Arrows - Hide for PDF/Link */}
              {!tool.isPdf && !tool.isLink && (
                <>
                  <button className="gallery-nav-btn gallery-nav-prev" onClick={handlePrevImage}>
                    <MdChevronLeft size={32} />
                  </button>
                  <button className="gallery-nav-btn gallery-nav-next" onClick={handleNextImage}>
                    <MdChevronRight size={32} />
                  </button>

                  {/* Image Counter */}
                  <div className="image-counter">
                    {currentImageIndex + 1} / {tool.images.length}
                  </div>
                </>
              )}
            </div>

            {/* Controls - Hide for PDF/Link */}
            {!tool.isPdf && !tool.isLink && (
              <div className="gallery-controls">
                <div className="control-group">
                  <button 
                    className="control-btn zoom-btn"
                    onClick={handleZoomOut}
                    disabled={zoom === 100}
                    title="Zoom Out"
                  >
                    <MdZoomOut size={24} />
                  </button>
                  <span className="zoom-level">{zoom}%</span>
                  <button 
                    className="control-btn zoom-btn"
                    onClick={handleZoomIn}
                    disabled={zoom === 300}
                    title="Zoom In"
                  >
                    <MdZoomIn size={24} />
                  </button>
                </div>

                <div className="control-group">
                  <button 
                    className="control-btn download-btn"
                    onClick={handleDownload}
                    title="Download Image"
                  >
                    <MdDownload size={24} />
                    Download
                  </button>
                </div>
              </div>
            )}

            {/* Thumbnail Gallery - Hide for PDF/Link */}
            {!tool.isPdf && !tool.isLink && (
              <div className="thumbnail-gallery">
                {tool.images.map((image, index) => (
                  <div
                    key={index}
                    className={`thumbnail ${index === currentImageIndex ? 'active' : ''}`}
                    onClick={() => handleSelectImage(index)}
                  >
                    <img src={image} alt={`Thumbnail ${index + 1}`} />
                    <div className="thumbnail-number">{index + 1}</div>
                  </div>
                ))}
              </div>
            )}
            </section>
          )}
        </div>
      </main>

      {/* FOOTER */}
      <Footer t={t} language={language} setLanguage={setLanguage} setCurrentPage={setCurrentPage} />
    </div>
  );
};

export default BusinessToolDetail;
