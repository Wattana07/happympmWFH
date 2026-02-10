/**
 * Ordered Sections Component
 * Happy MPM CMS
 * 
 * Renders homepage sections in the order defined by CMS
 */

import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import { getAllSectionTitles } from '../../lib/api/seo';

// Import all section components
import HeroSection from '../HeroSection/HeroSection';
import ProductsSection from '../ProductsSection/ProductsSection';
import KnowledgeBase from '../KnowledgeBase/KnowledgeBase';
import BusinessOpportunity from '../BusinessOpportunity/BusinessOpportunity';
import PromotionsSection from '../PromotionsSection/PromotionsSection';
import TravelRewardsSection from '../TravelRewardsSection/TravelRewardsSection';
import NewsArticles from '../NewsArticles/NewsArticles';
import BusinessTools from '../BusinessTools/BusinessTools';
import ContactUs from '../ContactUs/ContactUs';
import Footer from '../Footer/Footer';

// Default section order
const DEFAULT_ORDER = [
  'hero',
  'products',
  'knowledge-base',
  'business-opportunity',
  'promotions',
  'travel-rewards',
  'news-articles',
  'business-tools',
  'contact-us',
  'footer',
];

const OrderedSections = ({
  language,
  t,
  footerT,  // Static translations for Footer
  setCurrentPage,
  setLanguage,
  setArticleId,
  setBusinessToolId,
}) => {
  const [sectionOrder, setSectionOrder] = useState(null);
  const [sectionTitles, setSectionTitles] = useState({});
  const [isLoading, setIsLoading] = useState(false); // Don't block page render

  // Load section order from CMS
  useEffect(() => {
    const loadSectionOrder = async () => {
      const TIMEOUT_MS = 5000; // 5 seconds timeout
      
      try {
        // Create timeout promise
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Section order load timeout')), TIMEOUT_MS);
        });

        // Race between fetch and timeout
        const fetchPromise = supabase
          .from('site_content')
          .select('*')
          .eq('section_id', 'section-order')
          .eq('content_key', 'home')
          .single();

        const { data, error } = await Promise.race([fetchPromise, timeoutPromise]);

        if (error && error.code !== 'PGRST116') {
          throw error;
        }

        if (data?.content_value_th) {
          try {
            const parsed = typeof data.content_value_th === 'string' 
              ? JSON.parse(data.content_value_th) 
              : data.content_value_th;
            if (parsed?.sections) {
              setSectionOrder(parsed.sections);
            }
          } catch (e) {
            console.warn('Error parsing section order:', e);
          }
        }
      } catch (err) {
        if (err.message === 'Section order load timeout') {
          console.warn('⚠️ Section order load timeout, using default order');
        } else {
          console.warn('Error loading section order:', err);
        }
        // Use default order if CMS fails
        setSectionOrder(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadSectionOrder();
    getAllSectionTitles().then(setSectionTitles).catch(() => {});

    // Subscribe to realtime updates
    const channel = supabase
      .channel('section-order-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'site_content',
          filter: 'section_id=eq.section-order'
        },
        (payload) => {
          console.log('Section order updated:', payload);
          if (payload.new?.content_value_th) {
            try {
              const parsed = typeof payload.new.content_value_th === 'string' 
                ? JSON.parse(payload.new.content_value_th) 
                : payload.new.content_value_th;
              if (parsed?.sections) {
                setSectionOrder(parsed.sections);
              }
            } catch (e) {
              console.warn('Error parsing realtime section order:', e);
            }
          }
        }
      )
      .subscribe();

    // Listen for CMS refresh signals
    const handleMessage = (event) => {
      if (event.data === 'CMS_REFRESH_SECTION_ORDER') {
        loadSectionOrder();
      }
    };
    window.addEventListener('message', handleMessage);

    return () => {
      channel.unsubscribe();
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  // Get ordered and visible sections
  const orderedSections = useMemo(() => {
    if (!sectionOrder) {
      return DEFAULT_ORDER.map(id => ({ id, visible: true }));
    }

    // Build ordered list with visibility
    const ordered = [];
    
    sectionOrder.forEach(section => {
      if (section.visible !== false) {
        ordered.push(section);
      }
    });

    // Add any missing sections at the end
    DEFAULT_ORDER.forEach(id => {
      if (!ordered.find(s => s.id === id)) {
        ordered.push({ id, visible: true });
      }
    });

    // Filter out hidden sections, but always ensure footer is visible
    const filtered = ordered.filter(s => s.visible !== false);
    
    // Ensure footer is always at the end and visible
    const footerIndex = filtered.findIndex(s => s.id === 'footer');
    if (footerIndex === -1) {
      // Footer is missing, add it
      filtered.push({ id: 'footer', visible: true });
    } else if (footerIndex !== filtered.length - 1) {
      // Footer exists but not at the end, move it to the end
      const footer = filtered.splice(footerIndex, 1)[0];
      filtered.push({ ...footer, visible: true });
    } else {
      // Footer is at the end, ensure it's visible
      filtered[footerIndex] = { ...filtered[footerIndex], visible: true };
    }

    return filtered;
  }, [sectionOrder]);

  // Section component map
  const renderSection = (sectionId) => {
    switch (sectionId) {
      case 'hero':
        return (
          <HeroSection key="hero" language={language} />
        );
      case 'products':
        return (
          <ProductsSection
            key="products"
            language={language}
            t={t}
            sectionTitle={sectionTitles.products}
          />
        );
      case 'knowledge-base':
        return (
          <div key="knowledge-base" id="knowledge-base">
            <KnowledgeBase
              language={language}
              t={t}
              setCurrentPage={setCurrentPage}
              sectionTitle={sectionTitles['knowledge-base']}
            />
          </div>
        );
      case 'business-opportunity':
        return (
          <BusinessOpportunity
            key="business-opportunity"
            language={language}
            t={t}
            setCurrentPage={setCurrentPage}
            setLanguage={setLanguage}
            sectionTitle={sectionTitles['business-opportunity']}
          />
        );
      case 'promotions':
        return (
          <PromotionsSection
            key="promotions"
            language={language}
            t={t}
            setCurrentPage={setCurrentPage}
            sectionTitle={sectionTitles.promotions}
          />
        );
      case 'travel-rewards':
        return (
          <TravelRewardsSection key="travel-rewards" language={language} t={t} sectionTitle={sectionTitles['travel-rewards']} />
        );
      case 'news-articles':
        return (
          <div key="news-articles" id="all-news">
            <NewsArticles
              language={language}
              t={t}
              setCurrentPage={setCurrentPage}
              setArticleId={setArticleId}
              sectionTitle={sectionTitles['news-articles']}
            />
          </div>
        );
      case 'business-tools':
        return (
          <div key="business-tools" id="business-tools">
            <BusinessTools
              language={language}
              t={t}
              setCurrentPage={setCurrentPage}
              setBusinessToolId={setBusinessToolId}
              sectionTitle={sectionTitles['business-tools']}
            />
          </div>
        );
      case 'contact-us':
        return (
          <div key="contact-us" id="contact-us">
            <ContactUs
              language={language}
              t={t}
              setCurrentPage={setCurrentPage}
              sectionTitle={sectionTitles['contact-us']}
            />
          </div>
        );
      case 'footer':
        return (
          <div key="footer" id="footer">
            <Footer language={language} t={footerT || t} setCurrentPage={setCurrentPage} isDetailPage={false} />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <>
      {orderedSections.map(section => renderSection(section.id))}
    </>
  );
};

export default OrderedSections;

