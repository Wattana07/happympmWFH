/**
 * Promotions Section Component
 * ใช้ UI เดิม + ดึงข้อมูลจาก CMS + Realtime Updates
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '../../lib/supabase';

// Default promotions - ข้อมูลจริงจากหน้าบ้าน
const defaultPromotions = [
  { 
    id: 1, 
    title: 'Starter Package', 
    titleEn: 'Starter Package',
    audience: 'สำหรับผู้สมัครใหม่',
    audienceEn: 'For new applicants',
    description: 'ปลดล็อกชุดคุณค่าที่แข็งแกร่งและของขวัญพิเศษเพื่อเริ่มต้นการเดินทางของคุณด้วยความมั่นใจ',
    descriptionEn: 'Unlock a strong value package and exclusive gifts to start your journey with confidence.',
    image: '/promotions/starter-package.jpg',
    duration: 'ตอนนี้ - 31 ธ.ค. 2025',
    durationEn: 'Now – 31 Dec 2025',
    link: '#promotion-detail-1',
    cardClass: 'promotion-card-1',
    visible: true 
  },
  { 
    id: 2, 
    title: 'Welcome Bonus Points', 
    titleEn: 'Welcome Bonus Points',
    audience: 'สำหรับสมาชิกใหม่',
    audienceEn: 'For new members',
    description: 'รับคะแนนรางวัลพิเศษที่สามารถแลกเป็นผลิตภัณฑ์ ส่วนลด และสิทธิพิเศษสำหรับสมาชิกใหม่เท่านั้น',
    descriptionEn: 'Earn extra reward points redeemable for products, discounts, and exclusive privileges for new members only.',
    image: '/promotions/welcome-bonus.jpg',
    duration: 'เริ่ม 1 ก.ย. 2025 เป็นต้นไป',
    durationEn: 'From 1 Sep 2025 onward',
    link: '#promotion-detail-2',
    cardClass: 'promotion-card-2',
    visible: true 
  },
  { 
    id: 3, 
    title: '0% Installment Plan - ผ่อน 0% สูงสุด 36 เดือน', 
    titleEn: '0% Installment Plan – Up to 36 Months',
    audience: 'สำหรับผู้สมัครใหม่',
    audienceEn: 'For new applicants',
    description: '',
    descriptionEn: '',
    image: '/promotions/installment-plan.jpg',
    duration: '1 ก.ค. 2025 - 31 ธ.ค. 2025',
    durationEn: '1 Jul 2025 – 31 Dec 2025',
    durationNote: 'ระยะเวลา: ตอนนี้ - 31 ธ.ค. 2025 *เงื่อนไขและข้อกำหนด',
    durationNoteEn: 'Duration: Now – 31 Dec 2025 *Terms and conditions apply.',
    link: '#promotion-detail-3',
    cardClass: 'promotion-card-3',
    visible: true 
  },
  { 
    id: 4, 
    title: 'Fast Track Bonus', 
    titleEn: 'Fast Track Bonus',
    audience: 'สำหรับสมาชิกใหม่',
    audienceEn: 'For new members',
    description: 'รับรางวัลเพิ่มเติมโดยการบรรลุเกณฑ์ต่างๆ ภายในเดือนแรก เร่งความสำเร็จและเพิ่มรายได้ตั้งแต่จุดเริ่มต้น',
    descriptionEn: 'Receive additional rewards by achieving qualifying activities within your first month.',
    image: '/promotions/fast-track.jpg',
    duration: 'พร้อมให้บริการตลอดปี 2025',
    durationEn: 'Available throughout 2025',
    link: '#promotion-detail-4',
    cardClass: 'promotion-card-4',
    visible: true 
  },
  { 
    id: 5, 
    title: 'Special Welcome Discount - ส่วนลด 30%', 
    titleEn: 'Special Welcome Discount – Save 30%',
    audience: 'สำหรับผู้สมัครใหม่',
    audienceEn: 'For new applicants',
    description: 'รับส่วนลดพิเศษ 30% สำหรับผลิตภัณฑ์ที่เลือก เฉพาะสำหรับผู้สมัครใหม่ในครั้งแรก',
    descriptionEn: 'Enjoy a special 30% discount on selected products, exclusively for new applicants on their first purchase.',
    image: '/promotions/starter-package.jpg',
    duration: '1 ม.ค. 2025 - 28 ก.พ. 2025',
    durationEn: '1 Jan 2025 – 28 Feb 2025',
    link: '#promotion-detail-5',
    cardClass: 'promotion-card-5',
    visible: true 
  },
  { 
    id: 6, 
    title: 'Referral Rewards Program', 
    titleEn: 'Referral Rewards Program',
    audience: 'สำหรับสมาชิกใหม่',
    audienceEn: 'For new members',
    description: 'ชวนเพื่อน ครอบครัว และแนะนำคนรู้จักมาร่วม Happy MPM และได้รับรางวัลตามจำนวนที่ได้อ้างอิง',
    descriptionEn: 'Invite friends, family, and contacts to join Happy MPM and earn rewards based on successful referrals.',
    image: '/promotions/welcome-bonus.jpg',
    duration: 'ตลอดทั้งปี 2025',
    durationEn: 'Throughout 2025',
    link: '#promotion-detail-6',
    cardClass: 'promotion-card-6',
    visible: true 
  },
];

// Card colors สำหรับ promotions ใหม่ที่เพิ่มจาก CMS
const cardColors = [
  'promotion-card-1',
  'promotion-card-2', 
  'promotion-card-3',
  'promotion-card-4',
  'promotion-card-5',
  'promotion-card-6',
];

const PromotionsSection = ({ language = 'th', t, setCurrentPage, sectionTitle }) => {
  const sectionHeading = sectionTitle && (sectionTitle.title_th || sectionTitle.title_en)
    ? (language === 'th' ? (sectionTitle.title_th || sectionTitle.title_en) : (sectionTitle.title_en || sectionTitle.title_th))
    : (t?.promotions?.title || 'โปรโมชั่นพิเศษ');
  const [promotions, setPromotions] = useState(defaultPromotions);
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
        .eq('section_id', 'promotions')
        .eq('is_active', true);

      if (error) {
        console.error('Error loading promotions:', error);
        return;
      }

      data?.forEach(item => {
        if (item.content_key === 'promotions') {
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
              // อัพเดตทุกกรณี รวมถึงกรณี array ว่าง (ลบหมด)
              const withColors = parsed
                .filter(p => p.visible !== false)
                .map((p, index) => ({
                  ...p,
                  cardClass: p.cardClass || cardColors[index % cardColors.length]
                }));
              setPromotions(withColors);
              console.log('Promotions updated:', withColors.length, 'items');
            }
          } catch (e) {
            console.warn('Error parsing promotions:', e);
          }
        }
      });

      console.log('Promotions CMS loaded');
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
        .channel('promotions-realtime')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'site_content',
          filter: 'section_id=eq.promotions'
        }, (payload) => {
          console.log('Promotions realtime update:', payload);
          loadCMSData();
        })
        .subscribe((status) => {
          console.log('Promotions realtime status:', status);
        });
      } catch (error) {
        console.error('Error setting up subscription:', error);
      }
    };

    setupRealtimeAndLoad();

    // Listen for postMessage from admin to force refresh
    const handleMessage = (event) => {
      if (event.data?.type === 'CMS_REFRESH' || event.data?.type === 'CMS_REFRESH_PROMOTIONS') {
        console.log('Promotions: Received refresh signal');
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

  // Get text based on language (5 languages: th, en, id, ms, ar)
  const getText = (promo, field) => {
    const langSuffix = { th: '', en: 'En', id: 'Id', ms: 'Ms', ar: 'Ar' };
    const suffix = langSuffix[language] || '';
    const langField = suffix ? field + suffix : field;
    return promo[langField] || promo[field + 'En'] || promo[field];
  };

  return (
    <section className="promotions-section" id="promotions">
      <div className="container">
        <div className="promotions-header">
          <h2 className="promotions-title">{sectionHeading}</h2>
          <a href="#all-promotions" className="promotions-view-all">
            {t?.promotions?.viewAll || 'ดูทั้งหมด'}
          </a>
        </div>

        <div className="promotions-wrapper">
          <div className="promotions-row" ref={rowRef}>
            {promotions.filter(p => p.visible !== false).map((promo, index) => (
              <div 
                key={promo.id}
                className={`promotion-card ${promo.cardClass || cardColors[index % cardColors.length]}`}
                onClick={() => promo.link && (window.location.hash = promo.link.replace('#', ''))}
                style={{ cursor: 'pointer' }}
              >
                <div className="promotion-card-image">
                  <img src={promo.image} alt={getText(promo, 'title')} />
                </div>
                <div className="promotion-card-content">
                  <div className="promotion-audience">{getText(promo, 'audience')}</div>
                  <h3 className="promotion-title">{getText(promo, 'title')}</h3>
                  {getText(promo, 'description') && (
                    <p className="promotion-description">{getText(promo, 'description')}</p>
                  )}
                  <div className="promotion-duration">{getText(promo, 'duration')}</div>
                  {promo.durationNote && (
                    <div className="promotion-duration-note">{getText(promo, 'durationNote')}</div>
                  )}
                </div>
                <div className="promotion-card-overlay">
                  <span className="promotion-card-overlay-text">
                    {t?.promotions?.moreDetail || 'ดูรายละเอียด'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {!scrolled && promotions.length > 3 && (
            <button 
              className="promotions-arrow promotions-arrow-next"
              onClick={scrollNext}
              aria-label="Next"
            >
              ❯
            </button>
          )}

          {scrolled && (
            <button 
              className="promotions-arrow promotions-arrow-prev"
              onClick={scrollPrev}
              aria-label="Previous"
            >
              ❮
            </button>
          )}
        </div>

        {promotions.length > 3 && (
          <div className="promotions-dots">
            <button
              className={`promotion-dot ${activeDot === 0 ? "dot-active" : ""}`}
              onClick={() => scrollToSlide(0)}
              aria-label="Go to slide 1"
            />
            <button
              className={`promotion-dot ${activeDot === 1 ? "dot-active" : ""}`}
              onClick={() => scrollToSlide(1)}
              aria-label="Go to slide 2"
            />
          </div>
        )}
      </div>
    </section>
  );
};

export default PromotionsSection;
