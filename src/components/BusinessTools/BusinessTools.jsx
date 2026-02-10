import React, { useState, useEffect, useCallback } from "react";
import "./businessTools.css";
import { 
  MdAssignmentTurnedIn, 
  MdPublic, 
  MdCalendarToday, 
  MdPeople, 
  MdMenuBook, 
  MdCardTravel,
  MdTrendingUp,
  MdStar,
  MdWork,
  MdSchool,
  MdAttachMoney,
  MdStorefront,
  MdHandshake,
  MdLightbulb,
  MdRocketLaunch,
  MdEmojiEvents,
  MdFavorite,
  MdLocalOffer,
  MdTimeline,
  MdVerified,
  MdSupportAgent,
  MdAnalytics,
  MdCampaign,
  MdGroups,
  MdHelpOutline,
} from "react-icons/md";
import { supabase } from "../../lib/supabase";
import { getAllHomeContent } from '../../lib/api/content';

// Icon mapping
const ICON_MAP = {
  MdAssignmentTurnedIn: MdAssignmentTurnedIn,
  MdPublic: MdPublic,
  MdCalendarToday: MdCalendarToday,
  MdPeople: MdPeople,
  MdMenuBook: MdMenuBook,
  MdCardTravel: MdCardTravel,
  MdTrendingUp: MdTrendingUp,
  MdStar: MdStar,
  MdWork: MdWork,
  MdSchool: MdSchool,
  MdAttachMoney: MdAttachMoney,
  MdStorefront: MdStorefront,
  MdHandshake: MdHandshake,
  MdLightbulb: MdLightbulb,
  MdRocket: MdRocketLaunch,
  MdEmojiEvents: MdEmojiEvents,
  MdFavorite: MdFavorite,
  MdLocalOffer: MdLocalOffer,
  MdTimeline: MdTimeline,
  MdVerified: MdVerified,
  MdSupport: MdSupportAgent,
  MdAnalytics: MdAnalytics,
  MdCampaign: MdCampaign,
  MdGroups: MdGroups,
};

const BusinessTools = ({ language = 'th', t, setCurrentPage, setBusinessToolId = () => {}, sectionTitle }) => {
  const sectionHeading = sectionTitle && (sectionTitle.title_th || sectionTitle.title_en)
    ? (language === 'th' ? (sectionTitle.title_th || sectionTitle.title_en) : (sectionTitle.title_en || sectionTitle.title_th))
    : (t?.businessTools?.title || 'เครื่องมือธุรกิจ');
  const [cmsTools, setCmsTools] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Default tools from translations (fallback)
  const getDefaultTools = () => {
    const safeT = t || {};
    return [
      {
        id: 1,
        icon: 'MdAssignmentTurnedIn',
        title: safeT.businessTools?.tools?.tool1?.title || 'แผนธุรกิจสู่ความสำเร็จ',
        titleEn: 'Business success plan',
        description: safeT.businessTools?.tools?.tool1?.description || 'เริ่มต้นวางแผนธุรกิจอย่างมืออาชีพ',
        descriptionEn: 'Start planning your business professionally',
        buttonText: 'Details',
        hasDetail: true,
        visible: true,
      },
      {
        id: 2,
        icon: 'MdPublic',
        title: safeT.businessTools?.tools?.tool2?.title || 'การตลาดออนไลน์',
        titleEn: 'Online marketing',
        description: safeT.businessTools?.tools?.tool2?.description || 'เครื่องมือการตลาดดิจิทัลครบวงจร',
        descriptionEn: 'Complete digital marketing tools',
        buttonText: 'Details',
        hasDetail: true,
        visible: true,
      },
      {
        id: 3,
        icon: 'MdCalendarToday',
        title: safeT.businessTools?.tools?.tool3?.title || 'ปฏิทินกิจกรรม',
        titleEn: 'Calendar of events',
        description: safeT.businessTools?.tools?.tool3?.description || 'กิจกรรมและอีเวนต์ตลอดปี',
        descriptionEn: 'Year-round activities and events',
        buttonText: 'Details',
        hasDetail: true,
        visible: true,
      },
      {
        id: 4,
        icon: 'MdPeople',
        title: safeT.businessTools?.tools?.tool4?.title || 'โปรโมชั่นพิเศษ',
        titleEn: 'Special promotions',
        description: safeT.businessTools?.tools?.tool4?.description || 'ข้อเสนอพิเศษสำหรับนักธุรกิจ',
        descriptionEn: 'Special offers for business people',
        buttonText: 'Details',
        hasDetail: true,
        visible: true,
      },
      {
        id: 5,
        icon: 'MdMenuBook',
        title: safeT.businessTools?.tools?.tool5?.title || 'คู่มือการบรรยาย',
        titleEn: 'Lecture guide',
        description: safeT.businessTools?.tools?.tool5?.description || 'สื่อและเอกสารประกอบการบรรยาย',
        descriptionEn: 'Media and presentation materials',
        buttonText: 'Details',
        hasDetail: true,
        visible: true,
      },
      {
        id: 6,
        icon: 'MdCardTravel',
        title: safeT.businessTools?.tools?.tool6?.title || 'รางวัลการเดินทาง',
        titleEn: 'Travel rewards',
        description: safeT.businessTools?.tools?.tool6?.description || 'ท่องเที่ยวฟรีกับ Happy MPM',
        descriptionEn: 'Free travel with Happy MPM',
        buttonText: 'Details',
        hasDetail: true,
        visible: true,
      },
    ];
  };

  // Load tools from CMS
  const loadTools = useCallback(async () => {
    try {
      setIsLoading(true);
      // Use limit(1) instead of maybeSingle() to avoid 406 error when multiple rows exist
      const { data: results, error } = await supabase
        .from('site_content')
        .select('*')
        .eq('section_id', 'business-tools')
        .eq('content_key', 'tools')
        .eq('is_active', true)
        .order('updated_at', { ascending: false })
        .limit(1);

      if (error) {
        // Only log error if it's not a "not found" error
        if (error.code !== 'PGRST116') {
          console.error('Error loading business tools:', error);
        }
        // Silently fail and use default tools
        return;
      }

      // Handle case when results is null, undefined, or empty
      if (!results || (Array.isArray(results) && results.length === 0)) {
        // No data found, use default tools
        return;
      }

      // Get first result if array is returned
      const data = Array.isArray(results) && results.length > 0 ? results[0] : results;

      // โหลดข้อมูลตามภาษาที่เลือก (5 ภาษา: th, en, id, ms, ar)
      const langMap = {
        th: data.content_value_th,
        en: data.content_value_en,
        id: data.content_value_id,
        ms: data.content_value_ms,
        ar: data.content_value_ar,
      };
      
      // Get content value for current language with fallback
      const contentValue = langMap[language] || langMap.en || langMap.th;
      
      if (!contentValue) {
        // No content value, use default tools
        return;
      }

      let toolsData = contentValue;
      
      // Handle different data types
      if (typeof toolsData === 'string') {
        try {
          toolsData = JSON.parse(toolsData);
        } catch (parseError) {
          // Invalid JSON, use default tools
          console.warn('Failed to parse business tools JSON:', parseError);
          return;
        }
      }
      
      // Ensure toolsData is an array
      if (Array.isArray(toolsData) && toolsData.length > 0) {
        setCmsTools(toolsData.filter(tool => tool.visible !== false));
      }
    } catch (err) {
      // Silently handle errors - use default tools
      // Remove console.warn to avoid noise in console
    } finally {
      setIsLoading(false);
    }
  }, [language]);

  useEffect(() => {
    loadTools();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('business-tools-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'site_content',
          filter: 'section_id=eq.business-tools'
        },
        () => {
          // Call loadTools to reload with current language
          loadTools();
        }
      )
      .subscribe();

    // Listen for CMS refresh signals
    const handleMessage = (event) => {
      if (event.data === 'CMS_REFRESH' || event.data === 'CMS_REFRESH_business-tools') {
        loadTools();
      }
    };
    window.addEventListener('message', handleMessage);

    return () => {
      channel.unsubscribe();
      window.removeEventListener('message', handleMessage);
    };
  }, [loadTools]); // Use loadTools as dependency instead of language

  // Get tools to display
  const tools = cmsTools.length > 0 ? cmsTools : getDefaultTools();

  // Get text based on language (5 languages: th, en, id, ms, ar)
  const getToolText = (tool, field) => {
    const langSuffix = { th: '', en: 'En', id: 'Id', ms: 'Ms', ar: 'Ar' };
    const suffix = langSuffix[language] || '';
    const langField = suffix ? `${field}${suffix}` : field;
    return tool[langField] || tool[`${field}En`] || tool[field] || '';
  };

  // Get icon component
  const getIconComponent = (iconId) => {
    return ICON_MAP[iconId] || MdHelpOutline;
  };

  const handleToolClick = (tool) => {
    if (tool.hasDetail) {
      window.scrollTo(0, 0);
      if (tool.id === 3) {
        // Tool 3 goes to Calendar of Events
        setTimeout(() => {
          setCurrentPage("calendarOfEvents");
        }, 0);
      } else {
        // Other tools go to Business Tool Detail
        setBusinessToolId(tool.id);
        setTimeout(() => {
          setCurrentPage("businessToolDetail");
        }, 0);
      }
    } else if (tool.externalLink) {
      window.open(tool.externalLink, "_blank");
    }
  };

  return (
    <section className="business-tools-section">
      <div className="business-tools-bg">
        <img
          src="/images/492599373_1078600380966689_5233720880464695950_n.jpg"
          alt="Business Background"
          className="business-tools-bg-img"
        />
        <div className="business-tools-overlay"></div>
      </div>

      <div className="container">
        <div className="business-tools-content">
          {/* Header */}
          <div className="business-tools-header">
            <h1 className="business-tools-title">
              {sectionHeading}
            </h1>
            <p className="business-tools-subtitle">
              {t?.businessTools?.subtitle || 'ครบครันเครื่องมือที่ช่วยให้ธุรกิจเติบโต'}
            </p>
          </div>

          {/* Description */}
          <p className="business-tools-description">
            {t?.businessTools?.description || 'เครื่องมือที่จะช่วยให้คุณประสบความสำเร็จในธุรกิจ'}
          </p>

          {/* Tools Grid */}
          <div className="business-tools-label">{t?.businessTools?.label?.toUpperCase() || 'BUSINESS TOOLS'}</div>
          <div className="business-tools-grid">
            {tools.map((tool) => {
              const IconComponent = getIconComponent(tool.icon);
              return (
                <div key={tool.id} className="business-tool-card">
                  <div className="tool-icon">
                    <IconComponent size={40} />
                  </div>
                  <h3 className="tool-title">{getToolText(tool, 'title')}</h3>
                  <p className="tool-description">{getToolText(tool, 'description')}</p>
                  <button 
                    className="tool-button"
                    onClick={() => handleToolClick(tool)}
                  >
                    {tool.buttonText || t?.common?.viewDetails || 'Details'} →
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BusinessTools;
