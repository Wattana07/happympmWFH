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
              </div>
            </section>
          )}

          {/* TRAVEL REWARDS TRIPS SECTION - Show only for toolId 6 */}
          {toolId === 6 && (
            <section className="travel-rewards-trips-section">
              <div className="trips-container">
                <h2 className="trips-title">ทริปที่มีอยู่ในบริษัท</h2>
                <div className="trips-grid">
                  <div className="trip-card">
                    <div className="trip-image">
                      <img src="/assets/img/S__87130255_0.jpg" alt="Switzerland & Austria Trip" />
                    </div>
                    <div className="trip-content">
                      <h3 className="trip-name">HAPPY MPM GLOBAL BUSINESS SEMINAR 2025</h3>
                      <p className="trip-description">
                        ทริปแห่งความสำเร็จ: รางวัลแห่งความมุ่งมั่นกับ Happy MPM สู่สวิตเซอร์แลนด์กับออสเตรีย
                      </p>
                      <p className="trip-destination">🇨🇭 สวิตเซอร์แลนด์ & 🇦🇹 ออสเตรีย</p>
                      <button 
                        className="trip-detail-btn"
                        onClick={() => navigate('/travel-rewards')}
                      >
                        ดูรายละเอียด
                      </button>
                    </div>
                  </div>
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
                  <iframe 
                    src={tool.pdfUrl} 
                    title="PDF Viewer"
                    className="pdf-viewer"
                  />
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
