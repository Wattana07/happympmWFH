/**
 * Travel Rewards Section Component
 * รางวัลการเดินทาง - ดึงข้อมูลจาก CMS + Realtime Updates
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import './TravelRewardsSection.css';

// Default rewards - ข้อมูลเดิม (แสดงทันทีก่อนโหลด CMS)
const defaultRewards = [
  {
    id: 1,
    title: "เริ่มต้นธุรกิจกับ Happy MPM",
    titleEn: "Start your business with Happy MPM",
    description: "เริ่มต้นเส้นทางผู้ประกอบการของคุณด้วยความเสี่ยงต่ำ การสนับสนุนที่เข้มแข็ง และระบบธุรกิจที่สร้างมาเพื่อความสำเร็จระยะยาว",
    descriptionEn: "Begin your entrepreneurial journey with low risk, strong support, and a business system built for long-term success.",
    availability: "เปิดรับตลอดปี",
    availabilityEn: "Open all year",
    image: "/join-business/start-business.jpg",
    link: "#business-detail-1",
    cardClass: "join-business-card-1",
    visible: true
  },
  {
    id: 2,
    title: "สมัครสมาชิกใหม่",
    titleEn: "New member registration",
    description: "สมัครเข้าร่วมชุมชน Happy MPM เพื่อรับสิทธิพิเศษ คะแนนสะสม และสิทธิประโยชน์สำหรับสมาชิกใหม่",
    descriptionEn: "Register to join the Happy MPM community and unlock exclusive privileges, reward points, and special benefits for new members.",
    availability: "วันนี้ - 31 ธ.ค. 2025",
    availabilityEn: "Today – 31 Dec 2025",
    image: "/join-business/new-member.jpg",
    link: "#business-detail-2",
    cardClass: "join-business-card-2",
    visible: true
  },
  {
    id: 3,
    title: "ชุดเริ่มต้นธุรกิจ",
    titleEn: "Business starter set",
    description: "รับชุดผลิตภัณฑ์คุณภาพสำหรับผู้เริ่มต้นธุรกิจ เริ่มต้นอย่างมั่นใจด้วยราคาพิเศษและส่วนลดเพิ่มเติม",
    descriptionEn: "Get a premium product bundle designed for new entrepreneurs. Start with confidence with special pricing and additional discounts.",
    availability: "ระยะเวลาจำกัด",
    availabilityEn: "Limited time only",
    image: "/join-business/starter-package.jpg",
    link: "#business-detail-3",
    cardClass: "join-business-card-3",
    visible: true
  },
  {
    id: 4,
    title: "โปรแกรมเติบโตธุรกิจ",
    titleEn: "Business growth program",
    description: "เร่งการเติบโตของธุรกิจด้วยการอบรมโดยผู้เชี่ยวชาญ การสนับสนุนการตลาด และที่ปรึกษาที่ออกแบบมาเพื่อความสำเร็จ",
    descriptionEn: "Accelerate your business growth with expert training, marketing support, and mentoring programs designed for success.",
    availability: "พร้อมให้เข้าร่วมอย่างต่อเนื่อง",
    availabilityEn: "Available on an ongoing basis",
    image: "/join-business/growth-program.jpg",
    link: "#business-detail-4",
    cardClass: "join-business-card-4",
    visible: true
  },
];

// Card colors
const cardColors = [
  'join-business-card-1',
  'join-business-card-2',
  'join-business-card-3',
  'join-business-card-4',
  'join-business-card-5',
  'join-business-card-6',
];

const TravelRewardsSection = ({ language = 'th', t, sectionTitle }) => {
  const sectionHeading = sectionTitle && (sectionTitle.title_th || sectionTitle.title_en)
    ? (language === 'th' ? (sectionTitle.title_th || sectionTitle.title_en) : (sectionTitle.title_en || sectionTitle.title_th))
    : (t?.joinBusiness?.title || 'รางวัลการเดินทาง');
  const [rewards, setRewards] = useState(defaultRewards);
  const [scrolled, setScrolled] = useState(false);
  const [activeDot, setActiveDot] = useState(0);
  const rowRef = useRef(null);
  const isScrollingRef = useRef(false);

  // Load CMS data function
  const loadCMSData = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('site_content')
        .select('*')
        .eq('section_id', 'travel-rewards')
        .eq('is_active', true);

      if (error) {
        console.error('Error loading travel-rewards:', error);
        return;
      }

      data?.forEach(item => {
        if (item.content_key === 'rewards') {
          try {
            // โหลดข้อมูลตามภาษาที่เลือก (5 ภาษา: th, en, id, ms, ar)
            const langMap = {
              th: item.content_value_th,
              en: item.content_value_en,
              id: item.content_value_id,
              ms: item.content_value_ms,
              ar: item.content_value_ar,
            };
            const contentValue = langMap[language] || langMap.en || langMap.th || '[]';
            const parsed = JSON.parse(contentValue || '[]');
            if (Array.isArray(parsed)) {
              // อัพเดตทุกกรณี รวมถึง array ว่าง
              const withColors = parsed
                .filter(r => r.visible !== false)
                .map((r, index) => ({
                  ...r,
                  cardClass: r.cardClass || cardColors[index % cardColors.length]
                }));
              setRewards(withColors);
              console.log('TravelRewards updated:', withColors.length, 'items');
            }
          } catch (e) {
            console.warn('Error parsing travel rewards:', e);
          }
        }
      });

      console.log('TravelRewards CMS loaded');
    } catch (error) {
      console.error('Error loading CMS:', error);
    }
  }, [language]);

  // Initial load + Realtime subscription
  useEffect(() => {
    let channel = null;
    let isMounted = true;

    const setupRealtimeAndLoad = async () => {
      // Load immediately
      await loadCMSData();

      if (!isMounted) return;

      // Setup realtime subscription
      try {
        channel = supabase
          .channel('travel-rewards-realtime')
          .on('postgres_changes', {
            event: '*',
            schema: 'public',
            table: 'site_content',
            filter: 'section_id=eq.travel-rewards'
          }, (payload) => {
            console.log('TravelRewards realtime update:', payload);
            loadCMSData();
          })
          .subscribe((status) => {
            console.log('TravelRewards realtime status:', status);
          });
      } catch (error) {
        console.error('Error setting up subscription:', error);
      }
    };

    setupRealtimeAndLoad();

    // Listen for postMessage from admin to force refresh
    const handleMessage = (event) => {
      if (event.data?.type === 'CMS_REFRESH' || event.data?.type === 'CMS_REFRESH_TRAVEL-REWARDS') {
        console.log('TravelRewards: Received refresh signal');
        loadCMSData();
      }
    };
    window.addEventListener('message', handleMessage);

    return () => {
      isMounted = false;
      window.removeEventListener('message', handleMessage);
      if (channel) {
        channel.unsubscribe();
      }
    };
  }, [loadCMSData]);

  // Scroll functions
  const scrollNext = () => {
    if (rowRef.current) {
      const cardWidth = 400;
      const gap = 24;
      const scrollAmount = (cardWidth + gap) * 3;
      
      isScrollingRef.current = true;
      rowRef.current.scrollTo({ left: scrollAmount, behavior: 'smooth' });
      setScrolled(true);
      setActiveDot(1);
      
      setTimeout(() => { isScrollingRef.current = false; }, 600);
    }
  };

  const scrollPrev = () => {
    if (rowRef.current) {
      isScrollingRef.current = true;
      rowRef.current.scrollTo({ left: 0, behavior: 'smooth' });
      setScrolled(false);
      setActiveDot(0);
      
      setTimeout(() => { isScrollingRef.current = false; }, 600);
    }
  };

  const scrollToSlide = (slideIndex) => {
    if (rowRef.current) {
      const cardWidth = 400;
      const gap = 24;
      
      isScrollingRef.current = true;
      setActiveDot(slideIndex);
      
      if (slideIndex === 0) {
        rowRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        setScrolled(false);
      } else {
        const scrollAmount = (cardWidth + gap) * 3;
        rowRef.current.scrollTo({ left: scrollAmount, behavior: 'smooth' });
        setScrolled(true);
      }
      
      setTimeout(() => { isScrollingRef.current = false; }, 600);
    }
  };

  // Handle scroll position
  useEffect(() => {
    const ref = rowRef.current;
    if (!ref) return;

    const handleScroll = () => {
      if (!isScrollingRef.current) {
        const scrollLeft = ref.scrollLeft;
        const cardWidth = 400;
        const gap = 24;
        const threshold = (cardWidth + gap) * 2;
        
        setScrolled(scrollLeft > 50);
        setActiveDot(scrollLeft < threshold ? 0 : 1);
      }
    };

    ref.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => ref.removeEventListener('scroll', handleScroll);
  }, []);

  // Get text based on language
  // Get text based on language (5 languages: th, en, id, ms, ar)
  const getText = (reward, field) => {
    const langSuffix = { th: '', en: 'En', id: 'Id', ms: 'Ms', ar: 'Ar' };
    const suffix = langSuffix[language] || '';
    const langField = suffix ? field + suffix : field;
    return reward[langField] || reward[field + 'En'] || reward[field];
  };

  return (
    <section className="join-business-section" id="join-business">
      <div className="container">
        <div className="join-business-header">
          <div className="join-business-title-wrapper">
            <h2 className="join-business-title">
              {sectionHeading}
            </h2>
            <p className="join-business-subtitle">
              {t?.joinBusiness?.subtitle || 'สร้างอนาคตความสำเร็จด้วยการสนับสนุนที่แข็งแกร่ง โปรโมชั่นที่คุ้มค่า และโอกาสเติบโตอย่างยั่งยืน'}
            </p>
          </div>
          <a href="#join-our-business" className="join-business-view-all">
            {t?.joinBusiness?.viewAll || 'ดูทั้งหมด →'}
          </a>
        </div>

        <div className="join-business-wrapper">
          {!scrolled && rewards.length > 3 && (
            <button
              className="join-business-arrow join-business-arrow-next"
              onClick={scrollNext}
              aria-label="Next"
            >
              ❯
            </button>
          )}

          <div className="join-business-row" ref={rowRef}>
            {rewards.filter(r => r.visible !== false).map((reward, index) => (
              <div 
                key={reward.id}
                className={`join-business-card ${reward.cardClass || cardColors[index % cardColors.length]}`}
              >
                <div className="join-business-card-image">
                  <img 
                    src={reward.image} 
                    alt={getText(reward, 'title')} 
                    onError={(e) => { e.target.src = '/join-business/placeholder.jpg'; }}
                  />
                  <div 
                    className="join-business-image-overlay"
                    onClick={() => reward.link && (window.location.hash = reward.link.replace('#', ''))}
                    style={{ cursor: 'pointer' }}
                  >
                    <span className="join-business-image-overlay-text">
                      {t?.joinBusiness?.moreDetail || 'ดูรายละเอียด'}
                    </span>
                  </div>
                </div>
                <div className="join-business-card-content">
                  <div className="join-business-card-banner">{getText(reward, 'title')}</div>
                  <p className="join-business-card-description">{getText(reward, 'description')}</p>
                  <div className="join-business-card-footer">
                    <div className="join-business-card-availability">{getText(reward, 'availability')}</div>
                    <button 
                      className="join-business-card-button" 
                      onClick={() => reward.link && (window.location.hash = reward.link.replace('#', ''))}
                      style={{ cursor: 'pointer' }}
                    >
                      {t?.joinBusiness?.card1?.button || 'ดูรายละเอียด →'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {scrolled && (
            <button
              className="join-business-arrow join-business-arrow-prev"
              onClick={scrollPrev}
              aria-label="Previous"
            >
              ❮
            </button>
          )}
        </div>

        {rewards.length > 3 && (
          <div className="join-business-dots">
            <button
              className={`join-business-dot ${activeDot === 0 ? "dot-active" : ""}`}
              onClick={() => scrollToSlide(0)}
              aria-label="Go to slide 1"
            />
            <button
              className={`join-business-dot ${activeDot === 1 ? "dot-active" : ""}`}
              onClick={() => scrollToSlide(1)}
              aria-label="Go to slide 2"
            />
          </div>
        )}
      </div>
    </section>
  );
};

export default TravelRewardsSection;

