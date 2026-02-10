import React, { useState, useEffect, useRef } from "react";
import "./App.css";
import { useNavigate, useParams, useLocation } from "react-router-dom";
// Note: translations import removed - ใช้ t จาก props แทน (มาจาก CMS หรือ static)
import Intro from "./components/Intro/Intro"; // <-- ดึง intro แยกไฟล์
import ChatSystem from "./components/ChatSystem/ChatSystem";
import AwardsDetail from "./pages/AwardsDetail/AwardsDetail";
import SocialActivity from "./pages/SocialActivity/SocialActivity";
import SocialActivityDetail from "./pages/SocialActivityDetail/SocialActivityDetail";
import ExecutiveDetail from "./pages/ExecutiveDetail/ExecutiveDetail";
import BusinessToolDetail from "./pages/BusinessToolDetail/BusinessToolDetail";
import CalendarOfEvents from "./pages/CalendarOfEvents/CalendarOfEvents";
import NewsArticleDetail from "./pages/NewsArticleDetail/NewsArticleDetail";
import AllNews from "./pages/AllNews/AllNews";
import JoinOurBusiness from "./pages/JoinOurBusiness/JoinOurBusiness";
import JoinOurBusinessDetail from "./pages/JoinOurBusinessDetail/JoinOurBusinessDetail";
import AllPromotions from "./pages/AllPromotions/AllPromotions";
import PromotionDetail from "./pages/PromotionDetail/PromotionDetail";
import BranchesNew from "./pages/BranchesNew/BranchesNew";
import KnowledgeBaseDetail from "./pages/KnowledgeBaseDetail/KnowledgeBaseDetail";
import AllKnowledgeBase from "./pages/AllKnowledgeBase/AllKnowledgeBase";
import History from "./pages/History/History";
import Vision from "./pages/Vision/Vision";
import OrderedSections from "./components/OrderedSections/OrderedSections";


function App({ language, setLanguage, t, footerT }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [businessToolId, setBusinessToolId] = useState(1);
  // Menu state variables - kept for future use
  // const [mobileProductOpen, setMobileProductOpen] = useState(false);
  // const [mobileBusinessOpen, setMobileBusinessOpen] = useState(false);
  // const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopProductOpen, setDesktopProductOpen] = useState(false);
  const [desktopBusinessOpen, setDesktopBusinessOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [mobileLangDropdownOpen, setMobileLangDropdownOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState("home");
  const [socialActivityId, setSocialActivityId] = useState(1);
  const [articleId, setArticleId] = useState(1);
  const [businessId, setBusinessId] = useState(1);
  const [promotionId, setPromotionId] = useState(1);
  const [knowledgeArticleId, setKnowledgeArticleId] = useState(1);
  const [, setPromotionsScrolled] = useState(false);
  const [, setActivePromotionDot] = useState(0);
  const [, setProductsScrolled] = useState(false);
  const [, setActiveProductDot] = useState(0);
  // joinBusinessScrolled and activeJoinBusinessDot moved to TravelRewardsSection
  const promotionsRowRef = useRef(null);
  const productsRowRef = useRef(null);
  // joinBusinessRowRef moved to TravelRewardsSection
  const isPromotionScrollingRef = useRef(false);
  const isProductScrollingRef = useRef(false);
  // isJoinBusinessScrollingRef moved to TravelRewardsSection

  



  // Use translations from props (มาจาก CMS merge กับ static หรือ static เท่านั้น)
  // t จะมาจาก contentT (CMS merge static) หรือ staticT (static เท่านั้น)

  // Update currentPage based on hash URL
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      
      // Check if it's a detail page with ID (e.g., business-detail-1, promotion-detail-2)
      if (hash.startsWith('business-detail-')) {
        const id = parseInt(hash.replace('business-detail-', ''));
        setBusinessId(id);
        setCurrentPage('joinOurBusinessDetail');
      } else if (hash.startsWith('promotion-detail-')) {
        const id = parseInt(hash.replace('promotion-detail-', ''));
        setPromotionId(id);
        setCurrentPage('promotionDetail');
      } else {
        switch (hash) {
          case 'all-news':
            setCurrentPage('allNews');
            break;
          case 'all-promotions':
            setCurrentPage('allPromotions');
            break;
          case 'join-our-business':
            setCurrentPage('joinOurBusiness');
            break;
          case 'awards':
            setCurrentPage('awardsDetail');
            break;
          case 'executive':
            setCurrentPage('executiveDetail');
            break;
          case 'calendar-of-events':
            setCurrentPage('calendarOfEvents');
            break;
          case 'branches':
            setCurrentPage('branches');
            break;
          default:
            setCurrentPage('home');
        }
      }
    };

    // Call on mount
    handleHashChange();
    
    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);
    
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  // scrollToNext function removed - not used

  const handleBackToTop = () => {
    console.log("Back to top clicked");

    const candidates = [
      document.scrollingElement,
      document.documentElement,
      document.body,
      document.getElementById("root"),
      document.querySelector(".page"),
    ].filter(Boolean);

    candidates.forEach((el) => {
      try {
        if (typeof el.scrollTo === "function") {
          el.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          el.scrollTop = 0;
        }
      } catch (e) {
        try {
          el.scrollTop = 0;
        } catch (_) {}
      }
    });
  };

  // scrollToPrev function removed - not used

  // scrollToSlide function removed - not used

  // closeMobileMenu function removed - not used

  // Handle click outside for desktop dropdowns (mobile/touch devices)
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Only close on touch/click devices, not on hover devices
      if (window.matchMedia("(hover: hover)").matches) {
        return; // Desktop with hover support - let hover handle it
      }

      // For touch devices, close if clicking outside
      const target = event.target;
      const isClickInsideDropdown = 
        target.closest(".nav-dropdown") !== null;
      
      if (!isClickInsideDropdown) {
        setDesktopProductOpen(false);
        setDesktopBusinessOpen(false);
      }
    };

    // Only add listener on touch devices
    if (!window.matchMedia("(hover: hover)").matches) {
      document.addEventListener("click", handleClickOutside);
      return () => {
        document.removeEventListener("click", handleClickOutside);
      };
    }
  }, []);

  // Handle click outside for language dropdowns
  useEffect(() => {
    const handleClickOutside = (event) => {
      const target = event.target;
      if (!target.closest(".lang-dropdown-container") && !target.closest(".mobile-lang-dropdown-container")) {
        setLangDropdownOpen(false);
        setMobileLangDropdownOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  // Handle scroll position for promotions
  useEffect(() => {
    const handleScroll = () => {
      if (promotionsRowRef.current && !isPromotionScrollingRef.current) {
        const scrollLeft = promotionsRowRef.current.scrollLeft;
        const cardWidth = 400;
        const gap = 24;
        const threshold = (cardWidth + gap) * 2; // เกณฑ์สำหรับเปลี่ยน slide
        
        // ถ้า scroll ไปเกือบถึงจุดสิ้นสุด ให้แสดงปุ่มย้อนกลับ
        if (scrollLeft > 50) {
          setPromotionsScrolled(true);
        } else {
          setPromotionsScrolled(false);
        }

        // อัปเดต active dot ตาม scroll position
        if (scrollLeft < threshold) {
          setActivePromotionDot(0);
        } else {
          setActivePromotionDot(1);
        }
      }
    };

    if (promotionsRowRef.current) {
      const currentRef = promotionsRowRef.current;
      currentRef.addEventListener('scroll', handleScroll);
      // เรียก handleScroll ทันทีเพื่ออัปเดต state เริ่มต้น
      handleScroll();
      return () => {
        if (currentRef) {
          currentRef.removeEventListener('scroll', handleScroll);
        }
      };
    }
  }, []);

  // Products scroll functions removed - not used

  // Handle scroll position for products
  useEffect(() => {
    const handleScroll = () => {
      if (productsRowRef.current && !isProductScrollingRef.current) {
        const scrollLeft = productsRowRef.current.scrollLeft;
        const cardWidth = 160;
        const gap = 20;
        const threshold = (cardWidth + gap) * 2.5; // เกณฑ์สำหรับเปลี่ยน slide
        
        if (scrollLeft > 50) {
          setProductsScrolled(true);
        } else {
          setProductsScrolled(false);
        }

        // อัปเดต active dot ตาม scroll position
        if (scrollLeft < threshold) {
          setActiveProductDot(0);
        } else {
          setActiveProductDot(1);
        }
      }
    };

    if (productsRowRef.current) {
      const currentRef = productsRowRef.current;
      currentRef.addEventListener('scroll', handleScroll);
      // เรียก handleScroll ทันทีเพื่ออัปเดต state เริ่มต้น
      handleScroll();
      return () => {
        if (currentRef) {
          currentRef.removeEventListener('scroll', handleScroll);
        }
      };
    }
  }, []);

  // Join Business scroll functions moved to TravelRewardsSection component

  // Intro state - ใช้ localStorage เพื่อให้ไม่เล่นซ้ำ
  const [showIntro, setShowIntro] = useState(() => {
    // ตรวจสอบว่า Intro เคยแสดงแล้วหรือไม่
    const introShown = localStorage.getItem("introShown");
    return !introShown; // ถ้าไม่เคยแสดง ให้แสดง (true), ถ้าเคยแล้วให้ซ่อน (false)
  });

  // บันทึกว่า Intro ได้แสดงแล้ว
  const handleIntroFinish = () => {
    setShowIntro(false);
    localStorage.setItem("introShown", "true");
  };

  // Handle scroll to business-tools when returning from business tool detail
  useEffect(() => {
    if (currentPage === "home" && sessionStorage.getItem("scrollToBusinessTools")) {
      sessionStorage.removeItem("scrollToBusinessTools");
      setTimeout(() => {
        const businessToolsSection = document.getElementById("business-tools");
        if (businessToolsSection) {
          businessToolsSection.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    }
  }, [currentPage]);

  // Handle scroll to section from NavBar
  useEffect(() => {
    if (currentPage === "home" && sessionStorage.getItem("scrollToSection")) {
      const sectionId = sessionStorage.getItem("scrollToSection");
      sessionStorage.removeItem("scrollToSection");
      setTimeout(() => {
        const section = document.getElementById(sectionId);
        if (section) {
          section.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    }
  }, [currentPage]);

  // Handle messages from Live Editor (postMessage)
  useEffect(() => {
    const handleMessage = (event) => {
      // Handle scroll to section
      if (event.data?.type === 'SCROLL_TO_SECTION') {
        const sectionId = event.data.sectionId;
        console.log('Live Editor: Scroll to section:', sectionId);
        
        // Map section IDs to actual element IDs
        const sectionMap = {
          'hero': null, // Hero is at top, just scroll to top
          'products': 'products',
          'promotions': 'promotions',
          'join-business': 'join-business',
          'all-news': 'all-news',
          'business-tools': 'business-tools',
          'contact-us': 'contact-us',
          'footer': 'footer',
          'knowledge-base': 'knowledge-base',
        };

        if (sectionId === 'hero') {
          // Scroll to top for hero
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          const elementId = sectionMap[sectionId] || sectionId;
          const element = document.getElementById(elementId);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          } else {
            console.warn('Section not found:', elementId);
          }
        }
      }
      
      // Handle language change from Live Editor
      if (event.data?.type === 'CHANGE_LANGUAGE') {
        const newLanguage = event.data.language;
        console.log('Live Editor: Change language to:', newLanguage);
        
        // Validate language
        const supportedLanguages = ['th', 'en', 'id', 'ms', 'ar'];
        if (supportedLanguages.includes(newLanguage) && setLanguage) {
          setLanguage(newLanguage);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [setLanguage]);

  // Read URL and update currentPage accordingly
  useEffect(() => {
    const pathname = location.pathname;
    
    if (pathname === "/") {
      setCurrentPage("home");
    } else if (pathname === "/history") {
      setCurrentPage("history");
    } else if (pathname === "/vision") {
      setCurrentPage("vision");
    } else if (pathname === "/awards") {
      setCurrentPage("awardsDetail");
    } else if (pathname === "/social-activity") {
      setCurrentPage("socialActivity");
    } else if (pathname.startsWith("/social-activity/")) {
      const activityId = pathname.split("/").pop();
      setSocialActivityId(parseInt(activityId) || 1);
      setCurrentPage("socialActivityDetail");
    } else if (pathname === "/executive") {
      setCurrentPage("executiveDetail");
    } else if (pathname.startsWith("/business-tool/")) {
      const toolId = pathname.split("/").pop();
      setBusinessToolId(parseInt(toolId) || 1);
      setCurrentPage("businessToolDetail");
    } else if (pathname === "/calendar-of-events") {
      setCurrentPage("calendarOfEvents");
    } else if (pathname.startsWith("/news-article/")) {
      const articleId = pathname.split("/").pop();
      setArticleId(parseInt(articleId) || 1);
      setCurrentPage("newsArticleDetail");
    } else if (pathname.startsWith("/knowledge-base/")) {
      const slug = pathname.split("/").pop();
      if (slug === "all") {
        setCurrentPage("allKnowledgeBase");
      } else {
        // Map slug to article ID
        const slugToId = {
          "basic-health": 1,
          "weight-control": 2,
          "digestion": 3,
          "heart-liver": 4,
          "bones": 5,
          "immunity": 6,
          "skin": 7,
          "women-health": 8,
          "others": 9
        };
        setKnowledgeArticleId(slugToId[slug] || 1);
        setCurrentPage("knowledgeBaseDetail");
      }
    } else if (pathname === "/branches") {
      setCurrentPage("branches");
    } else if (pathname === "/branches-new") {
      navigate("/branches", { replace: true });
      setCurrentPage("branches");
    } else if (pathname === "/all-news") {
      setCurrentPage("allNews");
    } else if (pathname === "/all-promotions") {
      setCurrentPage("allPromotions");
    } else if (pathname === "/join-our-business") {
      setCurrentPage("joinOurBusiness");
    }
  }, [location.pathname]);

  // Sync currentPage with URL
  useEffect(() => {
    if (currentPage === "home") {
      navigate("/");
    } else if (currentPage === "history") {
      navigate("/history");
    } else if (currentPage === "vision") {
      navigate("/vision");
    } else if (currentPage === "awardsDetail") {
      navigate("/awards");
    } else if (currentPage === "socialActivity") {
      navigate("/social-activity");
    } else if (currentPage === "socialActivityDetail") {
      navigate(`/social-activity/${socialActivityId}`);
    } else if (currentPage === "executiveDetail") {
      navigate("/executive");
    } else if (currentPage === "businessToolDetail") {
      navigate(`/business-tool/${businessToolId}`);
    } else if (currentPage === "calendarOfEvents") {
      navigate("/calendar-of-events");
    } else if (currentPage === "knowledgeBaseDetail") {
      const idToSlug = {
        1: "basic-health",
        2: "weight-control",
        3: "digestion",
        4: "heart-liver",
        5: "bones",
        6: "immunity",
        7: "skin",
        8: "women-health",
        9: "others"
      };
      const slug = idToSlug[knowledgeArticleId] || "basic-health";
      navigate(`/knowledge-base/${slug}`);
    } else if (currentPage === "allKnowledgeBase") {
      navigate("/knowledge-base/all");
    } else if (currentPage === "branches") {
      navigate("/branches");
    } else if (currentPage === "allNews") {
      navigate("/all-news");
    } else if (currentPage === "allPromotions") {
      navigate("/all-promotions");
    } else if (currentPage === "joinOurBusiness") {
      navigate("/join-our-business");
    } else if (currentPage === "newsArticleDetail") {
      navigate(`/news-article/${articleId}`);
    }
  }, [currentPage, socialActivityId, businessToolId, knowledgeArticleId, articleId, navigate]);

  return (
    <div className="page">
      {currentPage === "history" && <History language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} />}
      {currentPage === "vision" && <Vision language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} />}
      {currentPage === "awardsDetail" && <AwardsDetail language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} setBusinessToolId={setBusinessToolId} />}
      {currentPage === "socialActivity" && <SocialActivity language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} setSocialActivityId={setSocialActivityId} setBusinessToolId={setBusinessToolId} />}
      {currentPage === "socialActivityDetail" && <SocialActivityDetail activity={socialActivityId} language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} setSocialActivityId={setSocialActivityId} setBusinessToolId={setBusinessToolId} />}
      {currentPage === "executiveDetail" && <ExecutiveDetail language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} setBusinessToolId={setBusinessToolId} />}
      {currentPage === "businessToolDetail" && <BusinessToolDetail toolId={businessToolId} language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} setBusinessToolId={setBusinessToolId} />}
      {currentPage === "calendarOfEvents" && <CalendarOfEvents language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} setBusinessToolId={setBusinessToolId} />}
      {currentPage === "newsArticleDetail" && <NewsArticleDetail articleId={articleId} language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} setBusinessToolId={setBusinessToolId} setArticleId={setArticleId} />}
      {currentPage === "knowledgeBaseDetail" && <KnowledgeBaseDetail articleId={knowledgeArticleId} language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} />}
      {currentPage === "allKnowledgeBase" && <AllKnowledgeBase language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} />}
      {currentPage === "allNews" && <AllNews language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} setBusinessToolId={setBusinessToolId} setArticleId={setArticleId} />}
      {currentPage === "allPromotions" && <AllPromotions language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} />}
      {currentPage === "joinOurBusinessDetail" && <JoinOurBusinessDetail businessId={businessId} language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} />}
      {currentPage === "promotionDetail" && <PromotionDetail promotionId={promotionId} language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} />}
      {currentPage === "joinOurBusiness" && <JoinOurBusiness language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} setBusinessToolId={setBusinessToolId} />}
      {currentPage === "branches" && <BranchesNew language={language} t={t} setCurrentPage={setCurrentPage} />}

      {currentPage === "home" && (
      <>
      {showIntro && <Intro onFinish={handleIntroFinish} />}
      <ChatSystem language={language} t={t} />

      {/* ORDERED SECTIONS - ลำดับจาก CMS */}
      <OrderedSections
        language={language}
        t={t}
        footerT={footerT}
        setCurrentPage={setCurrentPage}
        setLanguage={setLanguage}
        setArticleId={setArticleId}
        setBusinessToolId={setBusinessToolId}
      />

      <button
        className="back-to-top"
        type="button"
        onClick={handleBackToTop}
        aria-label={t?.common?.backToHome || "กลับขึ้นด้านบน"}
      >
        ↑
      </button>

      </>
      )}
    </div>
  );
}

export default App;
