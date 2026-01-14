/**
 * Page Tracking Hook
 * Happy MPM CMS
 * 
 * Hook สำหรับติดตามการเข้าชมหน้าเว็บ (Analytics)
 */

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '../lib/api/analytics';

/**
 * Hook สำหรับ track page views
 * @param {Object} options
 * @param {string} options.userType - 'public' (หน้าบ้าน) หรือ 'admin' (หลังบ้าน)
 * @param {boolean} options.enabled - เปิด/ปิด tracking (default: true)
 */
export const usePageTracking = ({ userType = 'public', enabled = true } = {}) => {
  const location = useLocation();

  useEffect(() => {
    if (!enabled) return;

    // Track page view
    const trackView = async () => {
      try {
        // Get current path
        const pagePath = location.pathname || '/';
        
        // Track page view (province, country, gender จะ detect จาก server-side หรือ API ภายนอก)
        await trackPageView({
          pagePath,
          userType,
          province: null, // จะ detect จาก IP geolocation API
          country: null,
          gender: null, // จะต้องมีข้อมูลจาก user profile หรือ form
        });
      } catch (error) {
        // Silently fail - analytics should not break the app
        console.error('Page tracking error:', error);
      }
    };

    // Small delay to ensure page is loaded
    const timeoutId = setTimeout(trackView, 100);

    return () => clearTimeout(timeoutId);
  }, [location.pathname, userType, enabled]);
};

export default usePageTracking;

