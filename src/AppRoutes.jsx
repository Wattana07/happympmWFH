import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { translations } from "./translations";
import { useTranslations } from "./hooks/useTranslations";
import { usePageTracking } from "./hooks/usePageTracking";
import NavBar from "./components/NavBar/NavBar";
import App from "./App";
import { ROUTES } from "./routes";
import AdminApp from "./admin/AdminApp";
import TravelRewards from "./pages/TravelRewards/TravelRewards";
import SeoHelmet from "./components/SeoHelmet/SeoHelmet";

/**
 * AppRoutes Component
 * จัดการ Routing ทั้งหมดของเว็บไซต์ Happy MPM
 * 
 * ดู routes/routesConfig.js สำหรับรายละเอียดเส้นทางทั้งหมด
 */
const AppRoutes = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Load language from localStorage or default to 'th' (Thai)
  const [language, setLanguageState] = useState(() => {
    const saved = localStorage.getItem('selectedLanguage');
    return saved || 'th';
  });
  
  // Wrapper function to save language to localStorage when it changes
  const setLanguage = (lang) => {
    setLanguageState(lang);
    localStorage.setItem('selectedLanguage', lang);
  };
  const [, setBusinessToolId] = useState(1);
  const [activeSection, setActiveSection] = useState("");
  
  // ============================================
  // แยกส่วนการทำงานให้ชัดเจน:
  // 1. Static Translations: สำหรับ NavBar, Footer (ไม่มีการเพิ่ม/แก้/ลบ)
  // 2. CMS Translations: สำหรับ Content Pages (มีการเพิ่ม/แก้/ลบ)
  // ============================================
  
  // Static translations - สำหรับ NavBar, Footer (ใช้ static เท่านั้น ไม่ merge กับ CMS)
  const staticT = translations[language] || translations.th;
  
  // CMS translations - สำหรับ Content Pages (merge กับ static เป็น fallback)
  // useTranslations hook จะ merge CMS กับ static อัตโนมัติ
  const { t: contentT } = useTranslations(language);
  
  // สำหรับ NavBar และ Footer: ใช้ static translations เท่านั้น (ไม่ merge กับ CMS)
  const navBarT = staticT;
  const footerT = staticT;
  
  // สำหรับ Content Pages: ใช้ CMS translations (merge กับ static เป็น fallback)
  // contentT จะมี CMS translations ครอบทับ static translations
  
  const isDetailPage = location.pathname !== "/";
  
  // Check if we're on admin routes
  // Include standalone admin routes (live-editor, login, builder, section-order, article-editor, social-activity-editor, etc.)
  const adminPaths = [
    '/admin', 
    '/live-editor', 
    '/login', 
    '/builder', 
    '/section-order', 
    '/article-editor',
    '/social-activity-editor',
    '/knowledge-base-editor',
    '/business-tool-editor'
  ];
  const isAdminRoute = adminPaths.some(path => location.pathname.startsWith(path));

  // Check if we're on TravelRewards routes (standalone page, no NavBar)
  const isTravelRewardsRoute = location.pathname.startsWith('/TravelRewards');

  // Track page views for public site
  usePageTracking({ userType: 'public', enabled: !isAdminRoute && !isTravelRewardsRoute });

  // Scroll detection for sections on home page
  useEffect(() => {
    if (isDetailPage) {
      setActiveSection("");
      return;
    }

    // Sections in order from top to bottom
    const sections = [
      { id: "products", nav: "product" },
      { id: "knowledge-base", nav: "news" },
      { id: "promotions", nav: "promotions" },
      { id: "join-business", nav: "business" },
      { id: "all-news", nav: "news" },
      { id: "business-tools", nav: "business" },
      { id: "contact-us", nav: "contact" }
    ];

    const handleScroll = () => {
      // Get scroll position from multiple sources
      const scrollY = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      
      // If at top of page, show Home as active
      if (scrollY < 300) {
        setActiveSection("");
        return;
      }

      const scrollPosition = scrollY + 150; // offset for navbar
      let currentSection = "";

      // Check each section from top to bottom
      // The last section that we've scrolled past becomes active
      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (element) {
          const offsetTop = element.offsetTop;
          if (scrollPosition >= offsetTop) {
            currentSection = section.nav;
          }
        }
      }

      setActiveSection(currentSection);
    };

    // Add scroll listeners to window, document, body, and html
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("scroll", handleScroll, { passive: true });
    document.body.addEventListener("scroll", handleScroll, { passive: true });
    document.documentElement.addEventListener("scroll", handleScroll, { passive: true });
    
    // Initial check after DOM is ready
    const timer = setTimeout(handleScroll, 500);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("scroll", handleScroll);
      document.body.removeEventListener("scroll", handleScroll);
      document.documentElement.removeEventListener("scroll", handleScroll);
      clearTimeout(timer);
    };
  }, [isDetailPage]);

  // Navigate to home page
  const handleNavHomeClick = () => {
    // Always scroll to top first (works even if already on home)
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
    document.body.scrollTo({ top: 0, behavior: 'smooth' });
    
    window.location.hash = '';
    navigate("/");
  };

  // Navigate to home and scroll to a specific section
  const navigateToHomeAndScroll = (sectionId) => {
    if (isDetailPage) {
      // Store the target section in sessionStorage
      sessionStorage.setItem("scrollToSection", sectionId);
      navigate("/");
    } else {
      // Already on home page, just scroll
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleNavProductClick = () => {
    navigateToHomeAndScroll('products');
  };

  const handleNavBranchesClick = () => {
    navigate("/branches");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Scroll to All News section on home page
  const handleNavAllNewsClick = () => {
    navigateToHomeAndScroll('all-news');
  };

  // Scroll to Knowledge Base section on home page
  const handleNavKnowledgeBaseClick = () => {
    navigateToHomeAndScroll('knowledge-base');
  };

  // Scroll to Promotions section on home page
  const handleNavAllPromotionsClick = () => {
    navigateToHomeAndScroll('promotions');
  };

  // Scroll to Join Business section on home page
  const handleNavJoinBusinessClick = () => {
    navigateToHomeAndScroll('join-business');
  };

  const handleSetCurrentPage = (page) => {
    navigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Debug: แสดงชื่อหน้าปัจจุบัน (สามารถใช้สำหรับ analytics หรือ breadcrumb)
  // console.log('Current Page:', currentPageName, '| Path:', location.pathname);

  // If admin route, render AdminApp directly (it has its own Routes)
  if (isAdminRoute) {
    return <AdminApp />;
  }

  // If Travel Rewards route, render without NavBar (standalone page)
  if (isTravelRewardsRoute) {
    return (
      <Routes>
        <Route path="/TravelRewards/*" element={<TravelRewards />} />
      </Routes>
    );
  }

  return (
    <>
      {/* SEO: ตั้ง title / meta ตาม path และภาษา (เฉพาะหน้าบ้าน) */}
      {!isAdminRoute && !isTravelRewardsRoute && (
        <SeoHelmet language={language} />
      )}
      {/* Hide main NavBar on TravelRewards pages */}
      {!isTravelRewardsRoute && (
        <NavBar 
          language={language}
          t={navBarT}
          setCurrentPage={handleSetCurrentPage}
          setLanguage={setLanguage}
          setBusinessToolId={setBusinessToolId}
          isDetailPage={isDetailPage}
          currentPage={location.pathname === "/" ? "home" : location.pathname}
          activeSection={activeSection}
          onNavHomeClick={handleNavHomeClick}
          onNavProductClick={handleNavProductClick}
          onNavBranchesClick={handleNavBranchesClick}
          onNavAllNewsClick={handleNavAllNewsClick}
          onNavKnowledgeBaseClick={handleNavKnowledgeBaseClick}
          onNavAllPromotionsClick={handleNavAllPromotionsClick}
          onNavJoinBusinessClick={handleNavJoinBusinessClick}
        />
      )}
      
      {/* 
        ==================== ROUTES CONFIGURATION ====================
        ดูรายละเอียดทั้งหมดได้ที่: src/routes/routesConfig.js
        
        หมวดหมู่หลัก:
        - MAIN: หน้าหลัก (/)
        - ABOUT: เกี่ยวกับเรา (/history, /vision, /awards, /executive, /social-activity/:id)
        - BUSINESS: ธุรกิจ (/join-our-business, /business-tool/:id, /calendar-of-events, /all-promotions)
        - NEWS: ข่าวสาร (/all-news, /news-article/:id)
        - KNOWLEDGE: ความรู้ (/knowledge-base/all, /knowledge-base/:slug)
        - CONTACT: ติดต่อ (/branches)
        - ADMIN: ระบบจัดการเนื้อหา (/admin/*)
        ================================================================
      */}
      
      <Routes>
        {/* หน้าหลัก - Home */}
        <Route path={ROUTES.HOME} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        
        {/* เกี่ยวกับเรา - About (หน้าแยก) */}
        <Route path={ROUTES.HISTORY} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        <Route path={ROUTES.VISION} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        <Route path={ROUTES.AWARDS} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        <Route path={ROUTES.EXECUTIVE} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        <Route path={ROUTES.SOCIAL_ACTIVITY} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        <Route path={ROUTES.SOCIAL_ACTIVITY_DETAIL} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        
        {/* ธุรกิจ - Business */}
        <Route path={ROUTES.JOIN_OUR_BUSINESS} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        <Route path={ROUTES.BUSINESS_TOOL} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        <Route path={ROUTES.CALENDAR_OF_EVENTS} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        <Route path={ROUTES.ALL_PROMOTIONS} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        
        {/* ข่าวสาร - News */}
        <Route path={ROUTES.ALL_NEWS} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        <Route path={ROUTES.NEWS_ARTICLE} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        
        {/* ความรู้ - Knowledge */}
        <Route path={ROUTES.KNOWLEDGE_BASE_ALL} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        <Route path={ROUTES.KNOWLEDGE_BASE_DETAIL} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        
        {/* สาขา - Branches (ใช้ BranchesNew เป็นหลัก) */}
        <Route path={ROUTES.BRANCHES} element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        {/* redirect /branches-new → /branches */}
        <Route path="/branches-new" element={<App language={language} setLanguage={setLanguage} t={contentT} footerT={footerT} />} />
        
        {/* Travel Rewards - รางวัลการท่องเที่ยว */}
        <Route path="/travel-rewards/*" element={<TravelRewards />} />
      </Routes>
    </>
  );
};

export default AppRoutes;
