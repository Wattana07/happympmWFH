import React, { useState, useEffect, useRef } from "react";
import "./App.css";
import { useNavigate, useParams, useLocation } from "react-router-dom";
// Note: translations import removed - ใช้ t จาก props แทน (มาจาก CMS หรือ static)
import Intro from "./components/Intro/Intro"; // <-- ดึง intro แยกไฟล์
import NewsArticles from "./components/NewsArticles/NewsArticles";
import BusinessTools from "./components/BusinessTools/BusinessTools";
import KnowledgeBase from "./components/KnowledgeBase/KnowledgeBase";
import BusinessOpportunity from "./components/BusinessOpportunity/BusinessOpportunity";
import ContactUs from "./components/ContactUs/ContactUs";
import Footer from "./components/Footer/Footer";
import ChatSystem from "./components/ChatSystem/ChatSystem";
import HeroSection from "./components/HeroSection/HeroSection";
import ProductsSection from "./components/ProductsSection/ProductsSection";
import PromotionsSection from "./components/PromotionsSection/PromotionsSection";
import TravelRewardsSection from "./components/TravelRewardsSection/TravelRewardsSection";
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
import Branches from "./pages/Branches/Branches";
import KnowledgeBaseDetail from "./pages/KnowledgeBaseDetail/KnowledgeBaseDetail";
import AllKnowledgeBase from "./pages/AllKnowledgeBase/AllKnowledgeBase";
import History from "./pages/History/History";
import Vision from "./pages/Vision/Vision";
import OrderedSections from "./components/OrderedSections/OrderedSections";


function App({ language, setLanguage, t, footerT }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { page, id } = useParams();

  const [businessToolId, setBusinessToolId] = useState(1);
  const [mobileProductOpen, setMobileProductOpen] = useState(false);
  const [mobileBusinessOpen, setMobileBusinessOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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
  const [promotionsScrolled, setPromotionsScrolled] = useState(false);
  const [activePromotionDot, setActivePromotionDot] = useState(0);
  const [productsScrolled, setProductsScrolled] = useState(false);
  const [activeProductDot, setActiveProductDot] = useState(0);
  // joinBusinessScrolled and activeJoinBusinessDot moved to TravelRewardsSection
  const promotionsRowRef = useRef(null);
  const productsRowRef = useRef(null);
  // joinBusinessRowRef moved to TravelRewardsSection
  const isPromotionScrollingRef = useRef(false);
  const isProductScrollingRef = useRef(false);
  // isJoinBusinessScrollingRef moved to TravelRewardsSection

  



  // Use translations from props (มาจาก CMS merge กับ static หรือ static เท่านั้น)
  // t จะมาจาก contentT (CMS merge static) หรือ staticT (static เท่านั้น)
  const currentT = t || {};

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

  const scrollToNext = () => {
    if (promotionsRowRef.current) {
      const cardWidth = 400; // width of each card
      const gap = 24; // gap between cards
      const scrollAmount = (cardWidth + gap) * 3; // เลื่อนไป 3 การ์ดเพื่อเห็นการ์ดที่ 4 แบบเต็ม
      
      // ตั้ง flag เพื่อป้องกัน scroll event listener override
      isPromotionScrollingRef.current = true;
      
      promotionsRowRef.current.scrollTo({
        left: scrollAmount,
        behavior: 'smooth'
      });
      setPromotionsScrolled(true);
      setActivePromotionDot(1);
      
      // รีเซ็ต flag หลังจาก scroll เสร็จ
      setTimeout(() => {
        isPromotionScrollingRef.current = false;
      }, 600);
    }
  };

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

  const scrollToPrev = () => {
    if (promotionsRowRef.current) {
      // ตั้ง flag เพื่อป้องกัน scroll event listener override
      isPromotionScrollingRef.current = true;
      
      promotionsRowRef.current.scrollTo({
        left: 0,
        behavior: 'smooth'
      });
      setPromotionsScrolled(false);
      setActivePromotionDot(0);
      
      // รีเซ็ต flag หลังจาก scroll เสร็จ
      setTimeout(() => {
        isPromotionScrollingRef.current = false;
      }, 600);
    }
  };

  const scrollToSlide = (slideIndex) => {
    if (promotionsRowRef.current) {
      const cardWidth = 400;
      const gap = 24;
      
      // ตั้ง flag เพื่อป้องกัน scroll event listener override
      isPromotionScrollingRef.current = true;
      
      // อัปเดต state ทันที
      setActivePromotionDot(slideIndex);
      
      if (slideIndex === 0) {
        // เลื่อนกลับไปจุดเริ่มต้น (การ์ด 1-3)
        promotionsRowRef.current.scrollTo({
          left: 0,
          behavior: 'smooth'
        });
        setPromotionsScrolled(false);
      } else {
        // เลื่อนไปการ์ดที่ 4 แบบเต็ม
        const scrollAmount = (cardWidth + gap) * 3; // เลื่อนไป 3 การ์ดเพื่อเห็นการ์ดที่ 4 แบบเต็ม
        promotionsRowRef.current.scrollTo({
          left: scrollAmount,
          behavior: 'smooth'
        });
        setPromotionsScrolled(true);
      }
      
      // รีเซ็ต flag หลังจาก scroll เสร็จ
      setTimeout(() => {
        isPromotionScrollingRef.current = false;
      }, 600);
    }
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileProductOpen(false);
    setMobileBusinessOpen(false);
  };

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
      promotionsRowRef.current.addEventListener('scroll', handleScroll);
      // เรียก handleScroll ทันทีเพื่ออัปเดต state เริ่มต้น
      handleScroll();
      return () => {
        if (promotionsRowRef.current) {
          promotionsRowRef.current.removeEventListener('scroll', handleScroll);
        }
      };
    }
  }, []);

  // Products scroll functions
  const scrollProductsNext = () => {
    if (productsRowRef.current) {
      const cardWidth = 160;
      const gap = 20;
      const scrollAmount = (cardWidth + gap) * 3; // เลื่อนไป 3 การ์ด
      
      // ตั้ง flag เพื่อป้องกัน scroll event listener override
      isProductScrollingRef.current = true;
      
      productsRowRef.current.scrollTo({
        left: scrollAmount,
        behavior: 'smooth'
      });
      setProductsScrolled(true);
      setActiveProductDot(1);
      
      // รีเซ็ต flag หลังจาก scroll เสร็จ
      setTimeout(() => {
        isProductScrollingRef.current = false;
      }, 600);
    }
  };

  const scrollProductsPrev = () => {
    if (productsRowRef.current) {
      // ตั้ง flag เพื่อป้องกัน scroll event listener override
      isProductScrollingRef.current = true;
      
      productsRowRef.current.scrollTo({
        left: 0,
        behavior: 'smooth'
      });
      setProductsScrolled(false);
      setActiveProductDot(0);
      
      // รีเซ็ต flag หลังจาก scroll เสร็จ
      setTimeout(() => {
        isProductScrollingRef.current = false;
      }, 600);
    }
  };

  const scrollProductsToSlide = (slideIndex) => {
    if (productsRowRef.current) {
      const cardWidth = 160;
      const gap = 20;
      
      // ตั้ง flag เพื่อป้องกัน scroll event listener override
      isProductScrollingRef.current = true;
      
      // อัปเดต state ทันที
      setActiveProductDot(slideIndex);
      
      if (slideIndex === 0) {
        productsRowRef.current.scrollTo({
          left: 0,
          behavior: 'smooth'
        });
        setProductsScrolled(false);
      } else {
        // เลื่อนไปการ์ดที่ 4 (index 3) เพื่อแสดงการ์ด 4-5
        const scrollAmount = (cardWidth + gap) * 3; // เลื่อนไป 3 การ์ด
        productsRowRef.current.scrollTo({
          left: scrollAmount,
          behavior: 'smooth'
        });
        setProductsScrolled(true);
      }
      
      // รีเซ็ต flag หลังจาก scroll เสร็จ
      setTimeout(() => {
        isProductScrollingRef.current = false;
      }, 600);
    }
  };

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
      productsRowRef.current.addEventListener('scroll', handleScroll);
      // เรียก handleScroll ทันทีเพื่ออัปเดต state เริ่มต้น
      handleScroll();
      return () => {
        if (productsRowRef.current) {
          productsRowRef.current.removeEventListener('scroll', handleScroll);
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
      {currentPage === "branches" && <Branches language={language} t={t} setCurrentPage={setCurrentPage} setLanguage={setLanguage} setBusinessToolId={setBusinessToolId} />}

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
