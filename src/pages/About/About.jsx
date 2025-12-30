import React, { useState, useRef } from "react";
import Footer from "../../components/Footer/Footer";
import "./about.css";

const About = ({ language = "th", t, setCurrentPage, setLanguage, setSocialActivityId, setBusinessToolId }) => {
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [joinBusinessScrolled, setJoinBusinessScrolled] = useState(false);
  const [activeJoinBusinessDot, setActiveJoinBusinessDot] = useState(0);
  const joinBusinessRowRef = useRef(null);
  const [socialActivitiesScrolled, setSocialActivitiesScrolled] = useState(false);
  const [activeSocialActivitiesDot, setActiveSocialActivitiesDot] = useState(0);
  const socialActivitiesRowRef = useRef(null);

  const carouselImages = [
    "/images/img1.jpg",
    "/images/img2.jpg",
    "/images/img3.jpg"
  ];

  const handlePrevCarousel = () => {
    setCarouselIndex((prev) => (prev === 0 ? carouselImages.length - 1 : prev - 1));
  };

  const handleNextCarousel = () => {
    setCarouselIndex((prev) => (prev === carouselImages.length - 1 ? 0 : prev + 1));
  };

  const scrollJoinBusinessNext = () => {
    if (joinBusinessRowRef.current) {
      joinBusinessRowRef.current.scrollBy({ left: 300, behavior: "smooth" });
      setTimeout(() => {
        if (joinBusinessRowRef.current) {
          const scrollLeft = joinBusinessRowRef.current.scrollLeft;
          const scrollWidth = joinBusinessRowRef.current.scrollWidth;
          const clientWidth = joinBusinessRowRef.current.clientWidth;
          setActiveJoinBusinessDot(scrollLeft > scrollWidth / 2 - clientWidth / 2 ? 1 : 0);
          if (scrollLeft + clientWidth >= scrollWidth - 10) {
            setJoinBusinessScrolled(true);
          }
        }
      }, 300);
    }
  };

  const scrollJoinBusinessPrev = () => {
    if (joinBusinessRowRef.current) {
      joinBusinessRowRef.current.scrollBy({ left: -300, behavior: "smooth" });
      setTimeout(() => {
        if (joinBusinessRowRef.current) {
          const scrollLeft = joinBusinessRowRef.current.scrollLeft;
          setActiveJoinBusinessDot(scrollLeft > 50 ? 1 : 0);
          if (scrollLeft <= 10) {
            setJoinBusinessScrolled(false);
          }
        }
      }, 300);
    }
  };

  const scrollJoinBusinessToSlide = (index) => {
    if (joinBusinessRowRef.current) {
      const cardWidth = joinBusinessRowRef.current.children[0].offsetWidth;
      joinBusinessRowRef.current.scrollBy({ left: (index * cardWidth * 2) - joinBusinessRowRef.current.scrollLeft, behavior: "smooth" });
      setActiveJoinBusinessDot(index);
    }
  };

  const scrollSocialActivitiesNext = () => {
    if (socialActivitiesRowRef.current) {
      socialActivitiesRowRef.current.scrollBy({ left: 300, behavior: "smooth" });
      setTimeout(() => {
        if (socialActivitiesRowRef.current) {
          const scrollLeft = socialActivitiesRowRef.current.scrollLeft;
          const scrollWidth = socialActivitiesRowRef.current.scrollWidth;
          const clientWidth = socialActivitiesRowRef.current.clientWidth;
          setActiveSocialActivitiesDot(scrollLeft > scrollWidth / 2 - clientWidth / 2 ? 1 : 0);
          if (scrollLeft + clientWidth >= scrollWidth - 10) {
            setSocialActivitiesScrolled(true);
          }
        }
      }, 300);
    }
  };

  const scrollSocialActivitiesPrev = () => {
    if (socialActivitiesRowRef.current) {
      socialActivitiesRowRef.current.scrollBy({ left: -300, behavior: "smooth" });
      setTimeout(() => {
        if (socialActivitiesRowRef.current) {
          const scrollLeft = socialActivitiesRowRef.current.scrollLeft;
          setActiveSocialActivitiesDot(scrollLeft > 50 ? 1 : 0);
          if (scrollLeft <= 10) {
            setSocialActivitiesScrolled(false);
          }
        }
      }, 300);
    }
  };

  const scrollSocialActivitiesToSlide = (index) => {
    if (socialActivitiesRowRef.current) {
      const cardWidth = socialActivitiesRowRef.current.children[0].offsetWidth;
      socialActivitiesRowRef.current.scrollBy({ left: (index * cardWidth * 2) - socialActivitiesRowRef.current.scrollLeft, behavior: "smooth" });
      setActiveSocialActivitiesDot(index);
    }
  };

  return (
    <div className="about-page">

      {/* ABOUT PAGE CONTENT */}
      <main className="about-content">
        
        {/* HERO SECTION */}
        <section className="about-hero">
          <div className="about-hero-background">
            <img src="/images/about.jpg" alt="About Us Background" className="about-hero-img" />
          </div>
          <button 
            className="back-to-home-button"
            onClick={() => {
              setCurrentPage("home");
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            ← {t.nav?.home || "Home"}
          </button>
          <div className="about-hero-content">
            <h1 className="about-hero-title-top">{t?.aboutPage?.heroTitle || "เกี่ยวกับเรา Happy MPM"}</h1>
            <div className="container about-hero-inner">
              <div className="about-hero-left">
                <div className="about-hero-video">
                  <iframe 
                    width="560" 
                    height="315" 
                    src="https://www.youtube-nocookie.com/embed/v0opxNPCgP4?si=kYc30K8pVuD3oCTz" 
                    title="YouTube video player" 
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                    referrerPolicy="strict-origin-when-cross-origin" 
                    allowFullScreen>
                  </iframe>
                </div>
              </div>
              <div className="about-hero-right">
                <p className="about-hero-subtitle">
                  {t?.aboutPage?.heroSubtitle || "วิสัยทัศน์สู่อนาคต แรงบันดาลใจจากอดีต เพื่อนักธุรกิจของเรา"}
                </p>
                <p className="about-hero-description">
                  {t?.aboutPage?.heroDesc || "ความต่อเนื่องและความมั่นคงคือหัวใจของการพัฒนาธุรกิจของเรา ด้วยสาขาทั่วประเทศและระบบสนับสนุนที่พร้อมอยู่เสมอ Happy MPM ได้พัฒนาโครงสร้างธุรกิจที่รองรับการเติบโตอย่างค่อยเป็นค่อยไป มีคุณภาพและยั่งยืน"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2 - YOUR BETTER BUSINESS */}
        <section className="about-section">
          <div className="container about-section-inner">
            <div className="about-section-left">
              <h2 className="about-section-title">{t?.aboutPage?.section2Title || "Happy MPM"}</h2>
              <p className="about-section-subtitle">{t?.aboutPage?.section2Subtitle || "ธุรกิจที่ดีกว่า พันธมิตรที่ดีกว่า"}</p>
              <p className="about-section-description">
                {t?.aboutPage?.section2Desc || "เราคือธุรกิจและพันธมิตรที่ดีกว่า ด้วยประสบการณ์เกือบสามทศวรรษ Happy MPM เข้าใจทุกการเปลี่ยนแปลง จากแอนะล็อกสู่ดิจิทัล และตอนนี้เข้าสู่ยุค AI อย่างเต็มที่ เราสนับสนุนการเติบโตที่มั่นคงของคุณ"}
              </p>
            </div>
            <div className="about-section-right">
              <div className="about-section-video">
                <iframe 
                  width="560" 
                  height="315" 
                  src="https://www.youtube-nocookie.com/embed/VdnHNnMdhnw?si=exc5iJbYYXRsbCkn" 
                  title="YouTube video player" 
                  frameBorder="0" 
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                  referrerPolicy="strict-origin-when-cross-origin" 
                  allowFullScreen>
                </iframe>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3 - KNOW OUR HISTORY */}
        <section className="about-history">
          <div className="container about-history-inner">
            <h2 className="about-history-title">{t?.aboutPage?.historyTitle || "ความเป็นมาของเรา"}</h2>
            
            <div className="about-history-content">
              {/* LEFT - IMAGE */}
              <div className="about-history-left">
                <img src="/images/32637_1754997515_16828 (1).jpg" alt="Heritage of Heart" className="about-history-image" />
              </div>

              {/* RIGHT - TEXT AND VIDEOS */}
              <div className="about-history-right">
                {/* SECTION 1 */}
                <div className="about-history-section">
                  <h3 className="about-history-heading">{t?.aboutPage?.heritageTitle || "มรดกแห่งหัวใจ พลังสู่อนาคต"}</h3>
                  <p className="about-history-label">{t?.aboutPage?.heritageSubtitle || "สืบทอดคุณค่าจากหัวใจเพื่อพลังแห่งอนาคต"}</p>
                  <p className="about-history-text">
                    {t?.aboutPage?.heritageDesc1 || "ทุกบริษัทมีจุดเริ่มต้น แต่ไม่ใช่ทุกบริษัทที่จะยืนหยัดและเติบโตมากว่าสองทศวรรษเหมือน Happy MPM เบื้องหลังทุกก้าวย่างคือ \"หัวใจ\" หัวใจของผู้ก่อตั้งที่กล้าเดินในวันที่ไม่มีใครมองเห็นอนาคต"}
                  </p>
                  <p className="about-history-text">
                    {t?.aboutPage?.heritageDesc2 || "การเดินทางไม่ราบรื่น มีอุปสรรค ความผิดหวัง และบททดสอบมากมาย แต่ทุกก้าวที่เดินกลายเป็นบทเรียน ทุกอุปสรรคที่ผ่านกลายเป็นรากฐาน"}
                  </p>
                  <p className="about-history-text">
                    {t?.aboutPage?.heritageDesc3 || "เราไม่ได้แค่ส่งต่อธุรกิจ แต่เราส่งต่อ \"คุณค่า\" ที่จะอยู่เหนือกาลเวลา"}
                  </p>
                </div>

                {/* VIDEO 1 */}
                <div className="about-history-video">
                  <iframe 
                    width="560" 
                    height="315" 
                    src="https://www.youtube-nocookie.com/embed/KQcD-eteHns?si=3dmJYzp3yKqL78nD" 
                    title="YouTube video player" 
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                    referrerPolicy="strict-origin-when-cross-origin" 
                    allowFullScreen>
                  </iframe>
                </div>

                {/* SECTION 2 */}
                <div className="about-history-section">
                  <h3 className="about-history-heading">{t?.aboutPage?.founderTitle || "เรื่องราวผู้ก่อตั้ง"}</h3>
                  <p className="about-history-label">{t?.aboutPage?.founderSubtitle || "Happy MPM - ผ่านทุกพายุ เรายังยืนหยัด"}</p>
                  <p className="about-history-text">
                    {t?.aboutPage?.founderDesc1 || "เราผ่านช่วงเวลาที่ยากลำบาก เผชิญพายุลูกแล้วลูกเล่า จนหลายคนสงสัยว่าเราจะรอดหรือไม่ แต่ทุกครั้ง เราลุกขึ้นยืนอีกครั้ง เพราะเราไม่เคยเดินคนเดียว"}
                  </p>
                  <p className="about-history-text">
                    {t?.aboutPage?.founderDesc2 || "สำหรับเรา Happy MPM ไม่ใช่แค่บริษัท แต่คือ \"บ้านหลังสุดท้าย\" ของคุณ ที่คุณมั่นใจได้ว่าจะคลี่คลายชีวิต... และความฝันของคุณ"}
                  </p>
                </div>

                {/* VIDEO 2 */}
                <div className="about-history-video">
                  <iframe 
                    width="560" 
                    height="315" 
                    src="https://www.youtube-nocookie.com/embed/25n6loiSgGg?si=QtrquBy-qQxODrC2" 
                    title="YouTube video player" 
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                    referrerPolicy="strict-origin-when-cross-origin" 
                    allowFullScreen>
                  </iframe>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4 - OUR AWARDS */}
        <section className="about-awards">
          <div className="container about-awards-inner">
            <h2 className="about-awards-title">{t?.aboutPage?.awardsTitle || "รางวัลของเรา"}</h2>

            {/* AWARD 1 */}
            <div className="about-award-card">
              <div className="about-award-image">
                <img src="/images/44887_1668913446_87959 (1).jpg" alt="Award 2019" />
              </div>
              <div className="about-award-content">
                <h3 className="about-award-heading">{t?.aboutPage?.award1Title || "รางวัลคุณภาพ 2019 \"รางวัลผลิตภัณฑ์ธุรกิจดีเด่น 2019\""}</h3>
                <p className="about-award-text">
                  {t?.aboutPage?.award1Desc || "Happy Coffee คว้ารางวัลคุณภาพสูงสุดจาก The Quality Awards 2019"}
                </p>
              </div>
            </div>

            {/* AWARD 2 */}
            <div className="about-award-card">
              <div className="about-award-image">
                <img src="/images/44887_1668913446_87959 (1).jpg" alt="Award Founded" />
              </div>
              <div className="about-award-content">
                <h3 className="about-award-heading">{t?.aboutPage?.award2Title || "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด ก่อตั้งเมื่อวันที่ 10 มิถุนายน พ.ศ. 2542"}</h3>
                <p className="about-award-text">
                  {t?.aboutPage?.award2Desc || "บริษัทก่อตั้งขึ้นบนความมุ่งมั่นของประธานกรรมการและคณะผู้บริหารในการนำเสนอผลิตภัณฑ์คุณภาพและมีประโยชน์"}
                </p>
                <button className="about-award-button" onClick={() => setCurrentPage("awardsDetail")}>{t?.aboutPage?.moreDetail || "รายละเอียดเพิ่มเติม →"}</button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5 - OUR VISION, MISSION, ULTIMATE GOALS */}
        <section className="about-vision-section">
          <div className="about-vision-header">
            <h2 className="about-vision-header-title">{t?.aboutPage?.visionTitle || "วิสัยทัศน์ พันธกิจ เป้าหมายสูงสุด"}</h2>
          </div>

          {/* CAROUSEL */}
          <div className="about-carousel">
            <div className="about-carousel-container">
              <img 
                src={carouselImages[carouselIndex]} 
                alt={`Carousel ${carouselIndex + 1}`}
                className="about-carousel-image"
              />
            </div>

            {/* CAROUSEL CONTROLS */}
            <button 
              className="about-carousel-btn about-carousel-btn-prev"
              onClick={handlePrevCarousel}
              aria-label="Previous"
            >
              ‹
            </button>
            <button 
              className="about-carousel-btn about-carousel-btn-next"
              onClick={handleNextCarousel}
              aria-label="Next"
            >
              ›
            </button>

            {/* CAROUSEL DOTS */}
            <div className="about-carousel-indicators">
              {carouselImages.map((_, index) => (
                <button
                  key={index}
                  className={`about-carousel-indicator ${index === carouselIndex ? "active" : ""}`}
                  onClick={() => setCarouselIndex(index)}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6 - OUR SOCIAL ACTIVITIES */}
        <section className="about-social-activities">
          <div className="container">
            <div className="about-social-header">
              <h2 className="about-social-title">{t?.aboutPage?.honorsTitle || "เกียรติรางวัล"}</h2>
              <button 
                className="about-social-view-all"
                onClick={() => { 
                  window.scrollTo(0, 0); 
                  setTimeout(() => { 
                    setCurrentPage("awardsDetail"); 
                  }, 0); 
                }}
              >
                {t?.aboutPage?.viewAll || "ดูทั้งหมด"}
              </button>
            </div>

            <div className="about-social-wrapper">
              {!socialActivitiesScrolled && (
                <button
                  className="about-social-arrow about-social-arrow-next"
                  onClick={scrollSocialActivitiesNext}
                  aria-label="Next"
                >
                  ❯
                </button>
              )}

              <div className="about-social-row" ref={socialActivitiesRowRef}>
                {/* ACTIVITY 1 */}
                <div className="about-social-card">
                  <div className="about-social-image">
                    <img src="/images/8100_1643603010_65984 (1).jpg" alt="Activity 1" />
                  </div>
                  <p className="about-social-description">
                    {t?.aboutPage?.social1 || "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร"}
                  </p>
                  <button className="about-social-button" onClick={() => { window.scrollTo(0, 0); setTimeout(() => { setCurrentPage("socialActivityDetail"); setSocialActivityId(1); }, 0); }}>{t?.aboutPage?.moreDetail || "รายละเอียดเพิ่มเติม →"}</button>
                </div>

                {/* ACTIVITY 2 */}
                <div className="about-social-card">
                  <div className="about-social-image">
                    <img src="/images/8100_1643603010_65984 (1).jpg" alt="Activity 2" />
                  </div>
                  <p className="about-social-description">
                    {t?.aboutPage?.social2 || "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ CSR \"เพาะปัญญา โอบรับความรู้\""}
                  </p>
                  <button className="about-social-button" onClick={() => { window.scrollTo(0, 0); setTimeout(() => { setCurrentPage("socialActivityDetail"); setSocialActivityId(2); }, 0); }}>{t?.aboutPage?.moreDetail || "รายละเอียดเพิ่มเติม →"}</button>
                </div>

                {/* ACTIVITY 3 */}
                <div className="about-social-card">
                  <div className="about-social-image">
                    <img src="/images/8100_1643603010_65984 (1).jpg" alt="Activity 3" />
                  </div>
                  <p className="about-social-description">
                    {t?.aboutPage?.social3 || "Happy MPM ร่วมช่วยเหลือผู้ประสบภัยน้ำท่วมในจังหวัดอุบลราชธานี"}
                  </p>
                  <button className="about-social-button" onClick={() => { window.scrollTo(0, 0); setTimeout(() => { setCurrentPage("socialActivityDetail"); setSocialActivityId(3); }, 0); }}>{t?.aboutPage?.moreDetail || "รายละเอียดเพิ่มเติม →"}</button>
                </div>

                {/* ACTIVITY 4 */}
                <div className="about-social-card">
                  <div className="about-social-image">
                    <img src="/images/8100_1643603010_65984 (1).jpg" alt="Activity 4" />
                  </div>
                  <p className="about-social-description">
                    {t?.aboutPage?.social4 || "Happy MPM สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย"}
                  </p>
                  <button className="about-social-button" onClick={() => { window.scrollTo(0, 0); setTimeout(() => { setCurrentPage("socialActivityDetail"); setSocialActivityId(4); }, 0); }}>{t?.aboutPage?.moreDetail || "รายละเอียดเพิ่มเติม →"}</button>
                </div>
              </div>

              {socialActivitiesScrolled && (
                <button
                  className="about-social-arrow about-social-arrow-prev"
                  onClick={scrollSocialActivitiesPrev}
                  aria-label="Previous"
                >
                  ❮
                </button>
              )}
            </div>

            <div className="about-social-dots">
              <button
                className={`about-social-dot ${activeSocialActivitiesDot === 0 ? "dot-active" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  scrollSocialActivitiesToSlide(0);
                }}
                aria-label="Go to slide 1"
              />
              <button
                className={`about-social-dot ${activeSocialActivitiesDot === 1 ? "dot-active" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  scrollSocialActivitiesToSlide(1);
                }}
                aria-label="Go to slide 2"
              />
            </div>
          </div>
        </section>

        {/* SECTION 7 - OUR EXECUTIVE COMMITTEE */}
        <section className="about-executive-section">
          <div className="container">
            <div className="about-executive-content">
              <h2 className="about-executive-title">{t?.aboutPage?.executiveTitle || "คณะผู้บริหาร"}</h2>
              <p className="about-executive-subtitle">{t?.aboutPage?.executiveSubtitle || "ทีมผู้นำที่ขับเคลื่อนวิสัยทัศน์ กลยุทธ์ และการเติบโตระยะยาว"}</p>
              <button 
                className="about-executive-button"
                onClick={() => { window.scrollTo(0, 0); setTimeout(() => { setCurrentPage("executiveDetail"); }, 0); }}
              >
                {t?.aboutPage?.seeAllDetails || "ดูรายละเอียดทั้งหมดที่นี่ →"}
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 8 - JOIN OUR BUSINESS */}
        <section className="join-business-section" id="join-business">
          <div className="container">
            <div className="join-business-header">
              <div className="join-business-title-wrapper">
                <h2 className="join-business-title">{t.joinBusiness.title}</h2>
                <p className="join-business-subtitle">{t.joinBusiness.subtitle}</p>
              </div>
              <a href="https://myhmpm.com/register/index" target="_blank" rel="noopener noreferrer" className="join-business-view-all">{t.joinBusiness.viewAll}</a>
            </div>

            <div className="join-business-wrapper">
              {!joinBusinessScrolled && (
                <button
                  className="join-business-arrow join-business-arrow-next"
                  onClick={scrollJoinBusinessNext}
                  aria-label="Next"
                >
                  ❯
                </button>
              )}

              <div className="join-business-row" ref={joinBusinessRowRef}>
                {/* Card 1: Start Your Business */}
                <div className="join-business-card join-business-card-1">
                  <div className="join-business-card-image">
                    <img src="/join-business/start-business.jpg" alt="Start Your Business" />
                    <div className="join-business-image-overlay">
                      <a href="https://myhmpm.com/register/index" target="_blank" rel="noopener noreferrer" className="join-business-image-overlay-text">{t.joinBusiness.moreDetail}</a>
                    </div>
                  </div>
                  <div className="join-business-card-content">
                    <div className="join-business-card-banner">{t.joinBusiness.card1.title}</div>
                    <p className="join-business-card-description">{t.joinBusiness.card1.description}</p>
                    <div className="join-business-card-footer">
                      <div className="join-business-card-availability">{t.joinBusiness.card1.availability}</div>
                      <a href="https://myhmpm.com/register/index" target="_blank" rel="noopener noreferrer" className="join-business-card-button">{t.joinBusiness.card1.button}</a>
                    </div>
                  </div>
                </div>

                {/* Card 2: New Member Registration */}
                <div className="join-business-card join-business-card-2">
                  <div className="join-business-card-image">
                    <img src="/join-business/new-member.jpg" alt="New Member Registration" />
                    <div className="join-business-image-overlay">
                      <a href="https://myhmpm.com/register/index" target="_blank" rel="noopener noreferrer" className="join-business-image-overlay-text">{t.joinBusiness.moreDetail}</a>
                    </div>
                  </div>
                  <div className="join-business-card-content">
                    <div className="join-business-card-banner">{t.joinBusiness.card2.title}</div>
                    <p className="join-business-card-description">{t.joinBusiness.card2.description}</p>
                    <div className="join-business-card-footer">
                      <div className="join-business-card-availability">{t.joinBusiness.card2.validity}</div>
                      <a href="https://myhmpm.com/register/index" target="_blank" rel="noopener noreferrer" className="join-business-card-button">{t.joinBusiness.card2.button}</a>
                    </div>
                  </div>
                </div>

                {/* Card 3: Starter Business Package */}
                <div className="join-business-card join-business-card-3">
                  <div className="join-business-card-image">
                    <img src="/join-business/starter-package.jpg" alt="Starter Business Package" />
                    <div className="join-business-image-overlay">
                      <a href="https://myhmpm.com/register/index" target="_blank" rel="noopener noreferrer" className="join-business-image-overlay-text">{t.joinBusiness.moreDetail}</a>
                    </div>
                  </div>
                  <div className="join-business-card-content">
                    <div className="join-business-card-banner">{t.joinBusiness.card3.title}</div>
                    <p className="join-business-card-description">{t.joinBusiness.card3.description}</p>
                    <div className="join-business-card-footer">
                      <div className="join-business-card-availability">{t.joinBusiness.card3.availability}</div>
                      <a href="https://myhmpm.com/register/index" target="_blank" rel="noopener noreferrer" className="join-business-card-button">{t.joinBusiness.card3.button}</a>
                    </div>
                  </div>
                </div>

                {/* Card 4: Business Growth Program */}
                <div className="join-business-card join-business-card-4">
                  <div className="join-business-card-image">
                    <img src="/join-business/growth-program.jpg" alt="Business Growth Program" />
                    <div className="join-business-image-overlay">
                      <a href="https://myhmpm.com/register/index" target="_blank" rel="noopener noreferrer" className="join-business-image-overlay-text">{t.joinBusiness.moreDetail}</a>
                    </div>
                  </div>
                  <div className="join-business-card-content">
                    <div className="join-business-card-banner">{t.joinBusiness.card4.title}</div>
                    <p className="join-business-card-description">{t.joinBusiness.card4.description}</p>
                    <div className="join-business-card-footer">
                      <div className="join-business-card-availability">{t.joinBusiness.card4.availability}</div>
                      <a href="https://myhmpm.com/register/index" target="_blank" rel="noopener noreferrer" className="join-business-card-button">{t.joinBusiness.card4.button}</a>
                    </div>
                  </div>
                </div>
              </div>

              {joinBusinessScrolled && (
                <button
                  className="join-business-arrow join-business-arrow-prev"
                  onClick={scrollJoinBusinessPrev}
                  aria-label="Previous"
                >
                  ❮
                </button>
              )}
            </div>

            <div className="join-business-dots">
              <button
                className={`join-business-dot ${activeJoinBusinessDot === 0 ? "dot-active" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  scrollJoinBusinessToSlide(0);
                }}
                aria-label="Go to slide 1"
              />
              <button
                className={`join-business-dot ${activeJoinBusinessDot === 1 ? "dot-active" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  scrollJoinBusinessToSlide(1);
                }}
                aria-label="Go to slide 2"
              />
            </div>
          </div>
        </section>

      </main>

      <Footer t={t} language={language} setCurrentPage={setCurrentPage} />
    </div>
  );
};

export default About;
