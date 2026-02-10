/**
 * Products Section Component
 * แสดง default ทันที, โหลด CMS + Realtime Updates
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import './ProductsSection.css';

// Default products (shown immediately - no waiting)
const defaultProducts = [
  { id: 1, name: 'พอลลิติน', nameEn: 'Pollitin', image: '/products/pollitin.png', visible: true },
  { id: 2, name: 'ทางเลือกเพื่อสุขภาพ', nameEn: 'Health & Wellness', image: '/products/health.png', visible: true },
  { id: 3, name: 'ความงาม & เรือนร่าง', nameEn: 'Beauty & Body', image: '/products/beauty.png', visible: true },
  { id: 4, name: 'ชุดสมัครสมาชิกออนไลน์ (CR)', nameEn: 'Online Membership (CR)', image: '/images/CR.png', visible: true },
  { id: 5, name: 'การเกษตร & อุปกรณ์', nameEn: 'Agriculture', image: '/images/happywash.png', visible: true },
];

const ProductsSection = ({ language = 'th', t, sectionTitle }) => {
  const [products, setProducts] = useState(defaultProducts);
  const [title, setTitle] = useState(t?.productsSection?.title || 'ผลิตภัณฑ์คุณภาพจาก Happy MPM');
  const displayTitle = sectionTitle && (sectionTitle.title_th || sectionTitle.title_en)
    ? (language === 'th' ? (sectionTitle.title_th || sectionTitle.title_en) : (sectionTitle.title_en || sectionTitle.title_th))
    : title;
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
        .eq('section_id', 'products')
        .eq('is_active', true);

      if (error) {
        console.error('Error loading products:', error);
        return;
      }

      data?.forEach(item => {
        if (item.content_key === 'products') {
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
              setProducts(parsed.filter(p => p.visible !== false));
              console.log('Products updated:', parsed.length, 'items');
            }
          } catch (e) {
            console.warn('Error parsing products:', e);
          }
        }
        if (item.content_key === 'title') {
          // โหลด title ตามภาษาที่เลือก (5 ภาษา)
          const langMap = {
            th: item.content_value_th,
            en: item.content_value_en,
            id: item.content_value_id,
            ms: item.content_value_ms,
            ar: item.content_value_ar,
          };
          const titleData = langMap[language] || langMap.en || langMap.th;
          if (titleData) setTitle(titleData);
        }
      });

      console.log('Products CMS loaded');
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
      channel = supabase
        .channel('products-realtime')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'site_content',
          filter: 'section_id=eq.products'
        }, (payload) => {
          console.log('Products realtime update:', payload);
          loadCMSData();
        })
        .subscribe((status) => {
          console.log('Products realtime status:', status);
        });
    };

    setupRealtimeAndLoad();

    // Listen for postMessage from admin to force refresh
    const handleMessage = (event) => {
      if (event.data?.type === 'CMS_REFRESH' || event.data?.type === 'CMS_REFRESH_PRODUCTS') {
        console.log('Products: Received refresh signal');
        loadCMSData();
      }
    };
    window.addEventListener('message', handleMessage);

    return () => {
      isMounted = false;
      window.removeEventListener('message', handleMessage);
      if (channel) {
        import('../../lib/supabase').then(({ supabase }) => {
          supabase.removeChannel(channel);
        });
      }
    };
  }, [loadCMSData]);

  // Calculate if we need scroll (more than 5 products)
  const needsScroll = products.length > 5;

  // Scroll functions
  const scrollNext = () => {
    if (rowRef.current) {
      const cardWidth = 160;
      const gap = 20;
      const scrollAmount = (cardWidth + gap) * 5; // Scroll 5 cards
      const newScroll = rowRef.current.scrollLeft + scrollAmount;
      
      isScrollingRef.current = true;
      rowRef.current.scrollTo({ left: newScroll, behavior: 'smooth' });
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
      const cardWidth = 160;
      const gap = 20;
      const scrollAmount = slideIndex === 0 ? 0 : (cardWidth + gap) * 5;
      
      isScrollingRef.current = true;
      setActiveDot(slideIndex);
      rowRef.current.scrollTo({ left: scrollAmount, behavior: 'smooth' });
      setScrolled(slideIndex > 0);
      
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
        setScrolled(scrollLeft > 50);
        const cardWidth = 160;
        const gap = 20;
        const threshold = (cardWidth + gap) * 2.5;
        setActiveDot(scrollLeft > threshold ? 1 : 0);
      }
    };

    ref.addEventListener('scroll', handleScroll);
    return () => ref.removeEventListener('scroll', handleScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Get product name based on language (5 languages: th, en, id, ms, ar)
  const getProductName = (product) => {
    const langMap = {
      th: product.name,
      en: product.nameEn || product.name,
      id: product.nameId || product.nameEn || product.name,
      ms: product.nameMs || product.nameEn || product.name,
      ar: product.nameAr || product.nameEn || product.name,
    };
    return langMap[language] || product.name;
  };

  return (
    <section className="products-section" id="products">
      <div className="container">
        <h2 className="products-title">{displayTitle}</h2>

        <div className="products-wrapper">
          <div className={`products-row ${needsScroll ? 'has-scroll' : ''}`} ref={rowRef}>
            {products.map((product) => (
              <div key={product.id} className="product-card">
                <div className="product-image">
                  <img src={product.image} alt={getProductName(product)} />
                </div>
                <div className="product-name">{getProductName(product)}</div>
              </div>
            ))}
          </div>

          {/* Show arrows if more than 5 products */}
          {needsScroll && (
            <>
              {!scrolled && (
                <button 
                  className="products-arrow products-arrow-next"
                  onClick={scrollNext}
                  aria-label="Next"
                >
                  ❯
                </button>
              )}

              {scrolled && (
                <button 
                  className="products-arrow products-arrow-prev"
                  onClick={scrollPrev}
                  aria-label="Previous"
                >
                  ❮
                </button>
              )}
            </>
          )}
        </div>

        {/* Show dots if more than 5 products */}
        {needsScroll && (
          <div className="products-dots">
            <button
              className={`product-dot ${activeDot === 0 ? "dot-active" : ""}`}
              onClick={() => scrollToSlide(0)}
              aria-label="Go to slide 1"
            />
            <button
              className={`product-dot ${activeDot === 1 ? "dot-active" : ""}`}
              onClick={() => scrollToSlide(1)}
              aria-label="Go to slide 2"
            />
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductsSection;
