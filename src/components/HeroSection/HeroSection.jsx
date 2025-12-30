/**
 * Hero Section Component
 * แสดง default ทันที, โหลด CMS + Realtime Updates
 */

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import './HeroSection.css';

const HeroSection = ({ language = 'th' }) => {
  const [content, setContent] = useState(null);

  // Load CMS data function
  const loadCMSData = useCallback(async () => {
    try {
      
      const { data, error } = await supabase
        .from('site_content')
        .select('*')
        .eq('section_id', 'hero')
        .eq('is_active', true);

      if (error) {
        console.error('Error loading hero:', error);
        return;
      }

      const contentObj = {};
      data?.forEach(item => {
        contentObj[item.content_key] = {
          th: item.content_value_th,
          en: item.content_value_en,
          id: item.content_value_id,
          ms: item.content_value_ms,
          ar: item.content_value_ar,
          type: item.content_type,
        };
      });

      setContent(contentObj);
      console.log('Hero CMS loaded:', Object.keys(contentObj));
    } catch (error) {
      console.error('Error loading CMS:', error);
    }
  }, []);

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
        .channel('hero-realtime')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'site_content',
          filter: 'section_id=eq.hero'
        }, (payload) => {
          console.log('Hero realtime update:', payload);
          loadCMSData();
        })
        .subscribe((status) => {
          console.log('Hero realtime status:', status);
        });
    };

    setupRealtimeAndLoad();

    // Listen for postMessage from admin to force refresh
    const handleMessage = (event) => {
      if (event.data?.type === 'CMS_REFRESH' || event.data?.type === 'CMS_REFRESH_HERO') {
        console.log('Hero: Received refresh signal');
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

  // Get value with language fallback (5 languages: th, en, id, ms, ar)
  const getValue = (key, defaultValue = '') => {
    if (!content || !content[key]) return defaultValue;
    // Try current language, then English, then Thai as fallback
    return content[key][language] || content[key].en || content[key].th || defaultValue;
  };

  // Parse JSON safely
  const parseJSON = (key, defaultValue = []) => {
    try {
      const value = getValue(key, '[]');
      return JSON.parse(value);
    } catch {
      return defaultValue;
    }
  };

  // Default/fallback content
  const backgroundType = getValue('backgroundType', 'video');
  const backgroundUrl = getValue('backgroundUrl', '/hero.mp4');
  const rawOverlay = getValue('overlayOpacity', '50');
  const overlayOpacity = parseInt(rawOverlay) / 100;
  const title = getValue('title', '');
  const subtitle = getValue('subtitle', '');
  const elements = parseJSON('elements', []);
  const buttons = parseJSON('buttons', []);

  return (
    <main className="hero">
      {/* Background */}
      {backgroundType === 'video' ? (
        <video
          className="hero-video"
          src={backgroundUrl}
          autoPlay
          muted
          loop
          playsInline
        />
      ) : (
        <img
          className="hero-image"
          src={backgroundUrl}
          alt="Hero background"
        />
      )}

      {/* Overlay */}
      <div className="hero-overlay" style={{ opacity: overlayOpacity }} />

      {/* Content */}
      <div className="hero-content">
        {title && <h1 className="hero-title">{title}</h1>}
        {subtitle && <p className="hero-subtitle">{subtitle}</p>}

        {/* Additional Elements */}
        {elements.filter(el => el.visible !== false).map((element) => {
          // Get element content based on language (5 languages: th, en, id, ms, ar)
          const getElementContent = () => {
            const langMap = {
              th: element.contentTh || element.content,
              en: element.contentEn || element.content,
              id: element.contentId || element.contentEn || element.content,
              ms: element.contentMs || element.contentEn || element.content,
              ar: element.contentAr || element.contentEn || element.content,
            };
            return langMap[language] || element.content || '';
          };
          
          return (
            <p
              key={element.id}
              className="hero-element"
              style={{
                fontSize: element.style?.fontSize || '18px',
                fontWeight: element.style?.fontWeight || 'normal',
                color: element.style?.color || '#ffffff',
              }}
            >
              {getElementContent()}
            </p>
          );
        })}

        {/* Buttons */}
        {buttons.length > 0 && (
          <div className="hero-buttons">
            {buttons.filter(btn => btn.visible !== false).map((button) => {
              // Get button text based on language (5 languages: th, en, id, ms, ar)
              const getButtonText = () => {
                const langMap = {
                  th: button.textTh || button.text,
                  en: button.textEn || button.text,
                  id: button.textId || button.textEn || button.text,
                  ms: button.textMs || button.textEn || button.text,
                  ar: button.textAr || button.textEn || button.text,
                };
                return langMap[language] || button.text || '';
              };
              
              return (
                <a
                  key={button.id}
                  href={button.url}
                  className={`hero-btn hero-btn-${button.style || 'primary'}`}
                >
                  {getButtonText()}
                </a>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};

export default HeroSection;
