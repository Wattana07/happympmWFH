import React, { useState } from "react";

const NavBar = ({ 
  language, 
  t, 
  setCurrentPage, 
  setLanguage, 
  setBusinessToolId,
  onNavProductClick,
  onNavHomeClick,
  onNavBranchesClick,
  onNavAllNewsClick,
  onNavKnowledgeBaseClick,
  onNavAllPromotionsClick,
  onNavJoinBusinessClick,
  isDetailPage = false,
  currentPage = "home",
  activeSection = ""
}) => {
  // Helper function to check if nav item is active
  const isActive = (page) => {
    // If on home page and scrolling, check activeSection first
    if (currentPage === "home" && activeSection) {
      return page === activeSection;
    }
    
    // Check based on currentPage (URL)
    if (page === "home") return currentPage === "home" && !activeSection;
    if (page === "branches") return currentPage.includes("branches");
    if (page === "news") return currentPage.includes("news") || currentPage.includes("knowledge");
    if (page === "product") return currentPage.includes("product");
    if (page === "business") return currentPage.includes("business-tool") || currentPage.includes("calendar");
    if (page === "about") return currentPage.includes("about") || currentPage.includes("history") || currentPage.includes("vision");
    return false;
  };
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileLangDropdownOpen, setMobileLangDropdownOpen] = useState(false);
  const [desktopProductOpen, setDesktopProductOpen] = useState(false);
  const [desktopBusinessOpen, setDesktopBusinessOpen] = useState(false);
  const [desktopNewsOpen, setDesktopNewsOpen] = useState(false);
  const [desktopBrandOpen, setDesktopBrandOpen] = useState(false);
  const [mobileProductOpen, setMobileProductOpen] = useState(false);
  const [mobileBusinessOpen, setMobileBusinessOpen] = useState(false);
  const [topBarAboutOpen, setTopBarAboutOpen] = useState(false);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileProductOpen(false);
    setMobileBusinessOpen(false);
  };

  // Handle product section click - works for both home and detail pages
  const handleProductClick = (e) => {
    e.preventDefault();
    if (onNavProductClick) {
      onNavProductClick();
    } else {
      sessionStorage.setItem("scrollToSection", "products");
      setCurrentPage("home");
    }
    setDesktopProductOpen(false);
  };

  // Handle home click - always works from any page
  const handleHomeClick = (e) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }
    // Always scroll to top immediately (works even if already on home page)
    window.scrollTo({ top: 0, behavior: 'smooth' });
    // Also try scrolling document elements
    document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
    document.body.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Always navigate to home page (works even if already on home)
    if (onNavHomeClick) {
      onNavHomeClick();
    } else {
      // Fallback if onNavHomeClick is not provided
      setCurrentPage("home");
      // Clear hash if exists
      if (window.location.hash) {
        window.history.replaceState(null, '', window.location.pathname);
      }
    }
  };

  // Handle branches click
  const handleBranchesClick = (e) => {
    e.preventDefault();
    if (onNavBranchesClick) {
      onNavBranchesClick();
    } else {
      setCurrentPage("branches");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
      {/* TOP BAR */}
      <div className="top-bar">
        <div className="container top-bar-inner">
          <div className="top-left-links">
            <a 
              href="https://myhmpm.com/register/index" 
              target="_blank" 
              rel="noopener noreferrer"
              className="top-bar-link"
            >
              {t.topBar.startBusiness}
            </a>
            <a href="#promotions" onClick={(e) => { 
              e.preventDefault();
              if (onNavAllPromotionsClick) {
                onNavAllPromotionsClick();
              }
            }}>{t.topBar.memberBenefits}</a>
            <div className="top-bar-dropdown" 
              onMouseEnter={() => setTopBarAboutOpen(true)}
              onMouseLeave={() => setTopBarAboutOpen(false)}
            >
              <button className="top-bar-dropdown-button" onClick={(e) => {
                e.preventDefault();
                // Just open/close dropdown, don't navigate to /about
                setTopBarAboutOpen(!topBarAboutOpen);
              }}>
                {t.topBar.about} ▾
              </button>
              {topBarAboutOpen && (
                <div className="top-bar-dropdown-menu">
                  <a href="/history" onClick={(e) => { 
                    e.preventDefault(); 
                    setCurrentPage("/history");
                    setTopBarAboutOpen(false);
                  }}>{t.topBar.aboutDropdown.history}</a>
                  <a href="/vision" onClick={(e) => { 
                    e.preventDefault(); 
                    setCurrentPage("/vision");
                    setTopBarAboutOpen(false);
                  }}>{t.topBar.aboutDropdown.vision}</a>
                  <a href="/executive" onClick={(e) => { 
                    e.preventDefault(); 
                    setCurrentPage("/executive");
                    setTopBarAboutOpen(false);
                  }}>{t.topBar.aboutDropdown.management}</a>
                  <a href="/awards" onClick={(e) => { 
                    e.preventDefault(); 
                    setCurrentPage("/awards");
                    setTopBarAboutOpen(false);
                  }}>{t.topBar.aboutDropdown.awards}</a>
                  <a href="/social-activity" onClick={(e) => { 
                    e.preventDefault(); 
                    setCurrentPage("/social-activity");
                    setTopBarAboutOpen(false);
                  }}>{t.topBar.aboutDropdown.csr}</a>
                </div>
              )}
            </div>
          </div>
          <div className="top-right-info">
            <span>{t.topBar.email} info@happympm.com</span>
            <a href="#contact-us" className="top-bar-contact-link" onClick={(e) => { 
              e.preventDefault();
              if (isDetailPage) {
                sessionStorage.setItem("scrollToSection", "contact-us");
                if (onNavHomeClick) onNavHomeClick();
              } else {
                document.getElementById('contact-us')?.scrollIntoView({ behavior: 'smooth' });
              }
            }}>{t.nav.contactUs}</a>
            <div className="lang-dropdown-container">
              <button 
                className="lang-button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLangDropdownOpen(!langDropdownOpen);
                }}
              >
                {language === "th" ? "TH" : language === "en" ? "EN" : language === "id" ? "ID" : language === "ms" ? "MS" : language === "ar" ? "AR" : "EN"} ▾
              </button>
              {langDropdownOpen && (
                <div 
                  className="lang-dropdown-menu"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    className="lang-dropdown-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLanguage("th");
                      setLangDropdownOpen(false);
                    }}
                  >
                    {t.lang.th}
                  </button>
                  <button
                    className="lang-dropdown-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLanguage("en");
                      setLangDropdownOpen(false);
                    }}
                  >
                    {t.lang.en}
                  </button>
                  <button
                    className="lang-dropdown-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLanguage("id");
                      setLangDropdownOpen(false);
                    }}
                  >
                    {t.lang.id}
                  </button>
                  <button
                    className="lang-dropdown-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLanguage("ms");
                      setLangDropdownOpen(false);
                    }}
                  >
                    {t.lang.ms}
                  </button>
                  <button
                    className="lang-dropdown-item"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLanguage("ar");
                      setLangDropdownOpen(false);
                    }}
                  >
                    {t.lang.ar}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* NAVBAR */}
      <header className="main-nav">
        <div className="container nav-inner">
          <div className="nav-left-group">
            <div className="nav-logo" onClick={handleHomeClick}>HAPPY MPM</div>

            {/* DESKTOP MENU */}
            <nav className="nav-center">
              <button 
                className={`nav-link nav-link-button ${isActive("home") ? "nav-link-active" : ""}`}
                onClick={handleHomeClick}
              >
                {t.nav.home || "หน้าแรก"}
              </button>

              <button 
                className={`nav-link nav-link-button ${currentPage.includes("business-tool/4") ? "nav-link-active" : ""}`}
                onClick={(e) => {
                  e.preventDefault();
                  if (onNavAllPromotionsClick) {
                    onNavAllPromotionsClick();
                  } else {
                    setCurrentPage("/business-tool/4");
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }
                }}
              >
                {t.promotions?.promotions || "โปรโมชั่น"}
              </button>

              <div 
                className={`nav-dropdown ${desktopProductOpen ? "is-open" : ""}`}
                onMouseEnter={() => {
                  if (window.matchMedia("(hover: hover)").matches) {
                    setDesktopProductOpen(true);
                  }
                }}
                onMouseLeave={() => {
                  if (window.matchMedia("(hover: hover)").matches) {
                    setDesktopProductOpen(false);
                  }
                }}
              >
                <button 
                  className={`nav-link nav-link-button ${isActive("product") ? "nav-link-active" : ""}`}
                  onClick={(e) => {
                    if (!window.matchMedia("(hover: hover)").matches) {
                      e.preventDefault();
                      setDesktopProductOpen(!desktopProductOpen);
                    } else {
                      // On hover devices, click goes to products section
                      if (onNavProductClick) {
                        onNavProductClick();
                      }
                      setDesktopProductOpen(false);
                    }
                  }}
                >
                  {t.nav.product}▾
                </button>
                <div className="nav-dropdown-menu product-grid">
                  <div className="product-category">
                    <div className="category-image">
                      <img src="/images/politin.jpg" alt={t.products.pollitin} />
                    </div>
                    <a href="#products" className="category-title" onClick={handleProductClick}>{t.products.pollitin}</a>
                    <div className="category-items">
                      <span>Polliton สีน้ำตาล</span>
                      <span>Wheatgrass สีทกราส</span>
                      <span>Pollitromb plus สีชมพู</span>
                      <span>Mixed pollen มิ๊กซ์พอลเลน</span>
                    </div>
                  </div>
                  <div className="product-category">
                    <div className="category-image">
                      <img src="/images/Healthy choices.jpg" alt={t.products.healthWellness} />
                    </div>
                    <a href="#products" className="category-title" onClick={handleProductClick}>{t.products.healthWellness}</a>
                    <div className="category-items">
                      <span>Mxอัลบูแพลนท์โปรตีนรสข้าวโอ๊ต</span>
                      <span>Mxโปรตีนกลิ่นข้าวกล้องงาดำ</span>
                      <span>เอ็มโปรตีน รสช็อกโกแล็ต</span>
                      <span>เอ็มพีเอ็ม แฮ็ปปี้คอฟฟี่</span>
                      <span>เอ็มพีเอ็ม คอฟฟี่โกลด์</span>
                    </div>
                  </div>
                  <div className="product-category">
                    <div className="category-image">
                      <img src="/images/Beauty & body.jpg" alt={t.products.beautyBody} />
                    </div>
                    <a href="#products" className="category-title" onClick={handleProductClick}>{t.products.beautyBody}</a>
                    <div className="category-items">
                      <span>มาธาร์ลีย์ ซันสกรีน SPF50PA+++</span>
                      <span>กันแดดสูตรบำรุง</span>
                      <span>ยาสีฟันเฟรชชี่ เนเชอรัล</span>
                      <span>เฮอร์เบิล ทูรเพาท์</span>
                    </div>
                  </div>
                  <div className="product-category">
                    <div className="category-image">
                      <img src="/images/Online membership set (CR).jpg" alt={t.products.onlineMembership} />
                    </div>
                    <a href="#products" className="category-title" onClick={handleProductClick}>{t.products.onlineMembership}</a>
                    <div className="category-items">
                      <span>ชุดสมัครออนไลน์</span>
                      <span>credit register (CR)</span>
                    </div>
                  </div>
                  <div className="product-category">
                    <div className="category-image">
                      <img src="/images/Agriculture & equipment.jpg" alt={t.products.agriculture} />
                    </div>
                    <a href="#products" className="category-title" onClick={handleProductClick}>{t.products.agriculture}</a>
                    <div className="category-items">
                      <span>No.1 แฮ็ปปี้ ชุปเปอร์ EATS</span>
                      <span>No.2 แฮ็ปปี้ ชุปเปอร์ เพลนตี้</span>
                      <span>No.3 แฮ็ปปี้ ชุปเปอร์ แอนติรา</span>
                      <span>No.4 แฮ็ปปี้ ชุปเปอร์ กลู</span>
                    </div>
                  </div>
                </div>
              </div>

              <div 
                className={`nav-dropdown ${desktopNewsOpen ? "is-open" : ""}`}
                onMouseEnter={() => {
                  if (window.matchMedia("(hover: hover)").matches) {
                    setDesktopNewsOpen(true);
                  }
                }}
                onMouseLeave={() => {
                  if (window.matchMedia("(hover: hover)").matches) {
                    setDesktopNewsOpen(false);
                  }
                }}
              >
                <button 
                  className={`nav-link nav-link-button ${isActive("news") ? "nav-link-active" : ""}`}
                  onClick={(e) => {
                    if (!window.matchMedia("(hover: hover)").matches) {
                      e.preventDefault();
                      setDesktopNewsOpen(!desktopNewsOpen);
                    } else {
                      // Scroll to all-news section on home page
                      if (onNavAllNewsClick) {
                        onNavAllNewsClick();
                      }
                      setDesktopNewsOpen(false);
                    }
                  }}
                >
                  {t.nav.news}▾
                </button>
                <div className="nav-dropdown-menu">
                  <div className="news-submenu-item">
                    <a href="#knowledge-base" className="dropdown-item" onClick={(e) => { 
                      e.preventDefault(); 
                      if (onNavKnowledgeBaseClick) {
                        onNavKnowledgeBaseClick();
                      }
                      setDesktopNewsOpen(false);
                    }}>{t.newsDropdown.knowledge}</a>
                    <div className="news-submenu">
                      <img src="/images/067acbaea344f7d1c44bf92eaba620b6.jpg" alt="สุขภาพ" className="submenu-header-image" />
                      <div className="submenu-title">สุขภาพ</div>
                      <a href="#knowledge-base" className="submenu-item" onClick={(e) => { 
                        e.preventDefault(); 
                        if (onNavKnowledgeBaseClick) onNavKnowledgeBaseClick();
                        setDesktopNewsOpen(false);
                      }}>หมวดพื้นฐาน</a>
                      <a href="#knowledge-base" className="submenu-item" onClick={(e) => { 
                        e.preventDefault(); 
                        if (onNavKnowledgeBaseClick) onNavKnowledgeBaseClick();
                        setDesktopNewsOpen(false);
                      }}>หมวดการควบคุมน้ำหนัก</a>
                      <a href="#knowledge-base" className="submenu-item" onClick={(e) => { 
                        e.preventDefault(); 
                        if (onNavKnowledgeBaseClick) onNavKnowledgeBaseClick();
                        setDesktopNewsOpen(false);
                      }}>หมวดการเดินเดินอาหาร</a>
                      <a href="#knowledge-base" className="submenu-item" onClick={(e) => { 
                        e.preventDefault(); 
                        if (onNavKnowledgeBaseClick) onNavKnowledgeBaseClick();
                        setDesktopNewsOpen(false);
                      }}>หมวดหัวใจและตับ</a>
                      <a href="#knowledge-base" className="submenu-item" onClick={(e) => { 
                        e.preventDefault(); 
                        if (onNavKnowledgeBaseClick) onNavKnowledgeBaseClick();
                        setDesktopNewsOpen(false);
                      }}>หมวดกระดูก</a>
                      <a href="#knowledge-base" className="submenu-item" onClick={(e) => { 
                        e.preventDefault(); 
                        if (onNavKnowledgeBaseClick) onNavKnowledgeBaseClick();
                        setDesktopNewsOpen(false);
                      }}>หมวดภูมิคุ้มกัน</a>
                      <a href="#knowledge-base" className="submenu-item" onClick={(e) => { 
                        e.preventDefault(); 
                        if (onNavKnowledgeBaseClick) onNavKnowledgeBaseClick();
                        setDesktopNewsOpen(false);
                      }}>ผิวพรรณ</a>
                      <a href="#knowledge-base" className="submenu-item" onClick={(e) => { 
                        e.preventDefault(); 
                        if (onNavKnowledgeBaseClick) onNavKnowledgeBaseClick();
                        setDesktopNewsOpen(false);
                      }}>หมวดผู้หญิง</a>
                      <a href="#knowledge-base" className="submenu-item" onClick={(e) => { 
                        e.preventDefault(); 
                        if (onNavKnowledgeBaseClick) onNavKnowledgeBaseClick();
                        setDesktopNewsOpen(false);
                      }}>หมวดอื่นๆ</a>
                    </div>
                  </div>
                </div>
              </div>

              <div 
                className={`nav-dropdown ${desktopBrandOpen ? "is-open" : ""}`}
                onMouseEnter={() => {
                  if (window.matchMedia("(hover: hover)").matches) {
                    setDesktopBrandOpen(true);
                  }
                }}
                onMouseLeave={() => {
                  if (window.matchMedia("(hover: hover)").matches) {
                    setDesktopBrandOpen(false);
                  }
                }}
              >
                <button 
                  className={`nav-link nav-link-button ${isActive("brand") ? "nav-link-active" : ""}`}
                  onClick={(e) => {
                    if (!window.matchMedia("(hover: hover)").matches) {
                      e.preventDefault();
                      setDesktopBrandOpen(!desktopBrandOpen);
                    } else {
                      setDesktopBrandOpen(false);
                    }
                  }}
                >
                  {t.nav.brand}▾
                </button>
                <div className="nav-dropdown-menu brand-grid">
                  <div className="brand-item">
                    <div className="brand-logo">
                      <img src="/images/band/POLLITIN LOGO.png" alt="Pollitin" />
                    </div>
                  </div>
                  <div className="brand-item">
                    <div className="brand-logo">
                      <img src="/images/band/M-by-M Protein .png" alt="M-by-M Protein" />
                    </div>
                  </div>
                  <div className="brand-item">
                    <div className="brand-logo">
                      <img src="/images/band/LOGO-Mx (1).png" alt="MX" />
                    </div>
                  </div>
                  <div className="brand-item">
                    <div className="brand-logo">
                      <img src="/images/band/แก้วเชค-MX.png" alt="แก้วเชค MX" />
                    </div>
                  </div>
                  <div className="brand-item">
                    <div className="brand-logo">
                      <img src="/images/band/Logo-Happy-Coffee-Gold.png" alt="Happy Coffee Gold" />
                    </div>
                  </div>
                  <div className="brand-item">
                    <div className="brand-logo">
                      <img src="/images/band/LOGO-Happy-Freshy.png" alt="Happy Freshy" />
                    </div>
                  </div>
                  <div className="brand-item">
                    <div className="brand-logo">
                      <img src="/images/band/logo-มาธาร์ลี.png" alt="มาธาร์ลี" />
                    </div>
                  </div>
                  <div className="brand-item">
                    <div className="brand-logo">
                      <img src="/images/band/LOGO-FujiLava-ฟอนต์ดำ.png" alt="FujiLava" />
                    </div>
                  </div>
                  <div className="brand-item">
                    <div className="brand-logo">
                      <img src="/images/band/LOGO-Léa-Powder1.png" alt="Léa Powder" />
                    </div>
                  </div>
                </div>
              </div>

              <button type="button" className={`nav-link ${isActive("branches") ? "nav-link-active" : ""}`} onClick={handleBranchesClick}>
                {t.nav.branches || "Branches"}
              </button>

              <div 
                className={`nav-dropdown ${desktopBusinessOpen ? "is-open" : ""}`}
                onMouseEnter={() => {
                  if (window.matchMedia("(hover: hover)").matches) {
                    setDesktopBusinessOpen(true);
                  }
                }}
                onMouseLeave={() => {
                  if (window.matchMedia("(hover: hover)").matches) {
                    setDesktopBusinessOpen(false);
                  }
                }}
              >
                <button 
                  className={`nav-link nav-link-button ${isActive("business") ? "nav-link-active" : ""}`}
                  onClick={(e) => {
                    if (!window.matchMedia("(hover: hover)").matches) {
                      e.preventDefault();
                      setDesktopBusinessOpen(!desktopBusinessOpen);
                    } else {
                      // On hover devices, click goes to business tools section
                      if (isDetailPage) {
                        sessionStorage.setItem("scrollToSection", "business-tools");
                        if (onNavHomeClick) onNavHomeClick();
                      } else {
                        document.getElementById('business-tools')?.scrollIntoView({ behavior: 'smooth' });
                      }
                      setDesktopBusinessOpen(false);
                    }
                  }}
                >
                  {t.nav.businessperson}▾
                </button>
                <div className="nav-dropdown-menu">
                  <a href="/business-tool/1" className="dropdown-item" onClick={(e) => { e.preventDefault(); setCurrentPage("/business-tool/1"); setDesktopBusinessOpen(false); }}>{t.businessperson.businessPlan}</a>
                  <a href="/business-tool/2" className="dropdown-item" onClick={(e) => { e.preventDefault(); setCurrentPage("/business-tool/2"); setDesktopBusinessOpen(false); }}>{t.businessperson.onlineMarketing}</a>
                  <a href="/calendar-of-events" className="dropdown-item" onClick={(e) => { e.preventDefault(); setCurrentPage("/calendar-of-events"); setDesktopBusinessOpen(false); }}>{t.businessperson.calendar}</a>
                  <a href="/business-tool/5" className="dropdown-item" onClick={(e) => { e.preventDefault(); setCurrentPage("/business-tool/5"); setDesktopBusinessOpen(false); }}>{t.businessperson.lectureGuide}</a>
                  <a href="/business-tool/6" className="dropdown-item" onClick={(e) => { e.preventDefault(); setCurrentPage("/business-tool/6"); setDesktopBusinessOpen(false); }}>{t.businessperson.travelRewards}</a>
                </div>
              </div>
              
            </nav>
          </div>

          {/* DESKTOP BUTTONS */}
          <div className="nav-right">
            <a href="https://www.happympm.com/EROOM/form-login.php" target="_blank" rel="noopener noreferrer" className="btn-outline">{t.nav.onClassroom}</a>
            <a href="https://www.myhmpm.com/member/index.php" target="_blank" rel="noopener noreferrer" className="btn-solid">{t.nav.logIn}</a>
          </div>

          {/* HAMBURGER (MOBILE ONLY) */}
          <button
            className="hamburger-menu"
            aria-label="Open menu"
            onClick={() => setMobileMenuOpen(true)}
          >
            <span className="hamburger-line" />
            <span className="hamburger-line" />
            <span className="hamburger-line" />
          </button>
        </div>
      </header>

      {/* MOBILE MENU */}
      <div className={`mobile-nav-backdrop ${mobileMenuOpen ? "is-open" : ""}`}>
        <div className="mobile-nav-panel">
          <div className="mobile-lang-bar">
            <div className="mobile-lang-dropdown-container">
              <button 
                className="mobile-lang"
                onClick={(e) => {
                  e.stopPropagation();
                  setMobileLangDropdownOpen(!mobileLangDropdownOpen);
                }}
              >
                {language === "th" ? "TH" : language === "en" ? "EN" : language === "id" ? "ID" : language === "ms" ? "MS" : language === "ar" ? "AR" : "EN"} ▾
              </button>
              {mobileLangDropdownOpen && (
                <div className="mobile-lang-dropdown-menu">
                  <button
                    className="mobile-lang-dropdown-item"
                    onClick={() => {
                      setLanguage("th");
                      setMobileLangDropdownOpen(false);
                    }}
                  >
                    {t.lang.th}
                  </button>
                  <button
                    className="mobile-lang-dropdown-item"
                    onClick={() => {
                      setLanguage("en");
                      setMobileLangDropdownOpen(false);
                    }}
                  >
                    {t.lang.en}
                  </button>
                  <button
                    className="mobile-lang-dropdown-item"
                    onClick={() => {
                      setLanguage("id");
                      setMobileLangDropdownOpen(false);
                    }}
                  >
                    {t.lang.id}
                  </button>
                  <button
                    className="mobile-lang-dropdown-item"
                    onClick={() => {
                      setLanguage("ms");
                      setMobileLangDropdownOpen(false);
                    }}
                  >
                    {t.lang.ms}
                  </button>
                  <button
                    className="mobile-lang-dropdown-item"
                    onClick={() => {
                      setLanguage("ar");
                      setMobileLangDropdownOpen(false);
                    }}
                  >
                    {t.lang.ar}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mobile-menu-header">
            <span className="nav-logo-mobile" onClick={() => { closeMobileMenu(); handleHomeClick({ preventDefault: () => {} }); }}>HAPPY MPM</span>
            <button
              className="mobile-menu-close"
              aria-label="Close menu"
              onClick={closeMobileMenu}
            >
              ×
            </button>
          </div>

          <nav className="mobile-nav-list">
            <button 
              className={`mobile-link ${isActive("home") ? "nav-link-active" : ""}`}
              onClick={() => { 
                closeMobileMenu(); 
                handleHomeClick({ preventDefault: () => {} }); 
              }}
            >
              {t.nav.home || "หน้าแรก"}
            </button>

            <button 
              className={`mobile-link ${currentPage.includes("business-tool/4") ? "nav-link-active" : ""}`}
              onClick={() => { 
                closeMobileMenu(); 
                if (onNavAllPromotionsClick) {
                  onNavAllPromotionsClick();
                } else {
                  setCurrentPage("/business-tool/4");
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            >
              {t.promotions?.promotions || "โปรโมชั่น"}
            </button>

            <div className="mobile-dropdown">
              <button
                className="mobile-link"
                onClick={() => setMobileProductOpen(!mobileProductOpen)}
              >
                {t.mobile.product} ▾
              </button>
              <div className={`mobile-dropdown-menu ${mobileProductOpen ? "open" : ""}`}>
                <button className="mobile-dropdown-item" onClick={() => { closeMobileMenu(); handleProductClick({ preventDefault: () => {} }); }}>{t.products.pollitin}</button>
                <button className="mobile-dropdown-item" onClick={() => { closeMobileMenu(); handleProductClick({ preventDefault: () => {} }); }}>{t.products.healthWellness}</button>
                <button className="mobile-dropdown-item" onClick={() => { closeMobileMenu(); handleProductClick({ preventDefault: () => {} }); }}>{t.products.beautyBody}</button>
                <button className="mobile-dropdown-item" onClick={() => { closeMobileMenu(); handleProductClick({ preventDefault: () => {} }); }}>{t.products.onlineMembership}</button>
                <button className="mobile-dropdown-item" onClick={() => { closeMobileMenu(); handleProductClick({ preventDefault: () => {} }); }}>{t.products.agriculture}</button>
              </div>
            </div>

            <button className="mobile-link" onClick={() => { 
              closeMobileMenu(); 
              if (onNavAllNewsClick) onNavAllNewsClick();
            }}>{t.mobile.newsArticles}</button>

            <button className="mobile-link" onClick={() => { closeMobileMenu(); handleBranchesClick({ preventDefault: () => {} }); }}>{t.mobile.branches || "Branches"}</button>

            <div className="mobile-dropdown">
              <button
                className="mobile-link"
                onClick={() => {
                  if (mobileBusinessOpen) {
                    closeMobileMenu();
                    setCurrentPage("/business-tool/1");
                  } else {
                    setMobileBusinessOpen(true);
                  }
                }}
              >
                {t.mobile.businessperson} ▾
              </button>
              <div className={`mobile-dropdown-menu ${mobileBusinessOpen ? "open" : ""}`}>
                <button className="mobile-dropdown-item" onClick={() => { closeMobileMenu(); setCurrentPage("/business-tool/1"); }}>{t.businessperson.businessPlan}</button>
                <button className="mobile-dropdown-item" onClick={() => { closeMobileMenu(); setCurrentPage("/business-tool/2"); }}>{t.businessperson.onlineMarketing}</button>
                <button className="mobile-dropdown-item" onClick={() => { closeMobileMenu(); setCurrentPage("/calendar-of-events"); }}>{t.businessperson.calendar}</button>
                <button className="mobile-dropdown-item" onClick={() => { closeMobileMenu(); setCurrentPage("/business-tool/5"); }}>{t.businessperson.lectureGuide}</button>
                <button className="mobile-dropdown-item" onClick={() => { closeMobileMenu(); setCurrentPage("/business-tool/6"); }}>{t.businessperson.travelRewards}</button>
              </div>
            </div>

            <button className="mobile-link" onClick={() => { 
              closeMobileMenu(); 
              if (isDetailPage) {
                sessionStorage.setItem("scrollToSection", "contact-us");
                if (onNavHomeClick) onNavHomeClick();
              } else {
                document.getElementById('contact-us')?.scrollIntoView({ behavior: 'smooth' });
              }
            }}>{t.mobile.contactUs}</button>
          </nav>

          <div className="mobile-menu-footer">
            <a href="https://www.happympm.com/EROOM/form-login.php" target="_blank" rel="noopener noreferrer" className="btn-outline-mobile">{t.nav.onClassroom}</a>
            <a href="https://www.myhmpm.com/member/index.php" target="_blank" rel="noopener noreferrer" className="btn-solid-mobile">{t.nav.logIn}</a>
          </div>
        </div>
      </div>
    </>
  );
};

export default NavBar;
