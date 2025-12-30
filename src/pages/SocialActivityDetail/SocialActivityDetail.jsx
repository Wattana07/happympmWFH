import React, { useState, useEffect, useCallback, useMemo } from "react";
import { RefreshCw } from "lucide-react";
import Footer from "../../components/Footer/Footer";
import { getAllHomeContent } from "../../lib/api/content";
import { supabase } from "../../lib/supabase";
import "./socialActivityDetail.css";

const SocialActivityDetail = ({ activity = 1, language = "th", t, setCurrentPage, setLanguage, setSocialActivityId, setBusinessToolId }) => {
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const handleBackToSocialActivity = () => {
    setCurrentPage("socialActivity");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Load activities from CMS
  const loadCMSData = useCallback(async () => {
    if (!language) return; // Wait for language to be set
    setIsLoading(true);
    try {
      const content = await getAllHomeContent();
      
      console.log('All content loaded:', content);
      console.log('Social activities section:', content['social-activities']);
      
      const activitiesData = content['social-activities']?.activities || {};
      console.log('Activities data:', activitiesData);
      console.log('Current language:', language);
      
      let parsed = [];
      
      // Handle different data structures
      if (activitiesData) {
        // Case 1: Object with th/en/id/ms/ar properties (from getAllHomeContent) - MOST COMMON
        if (typeof activitiesData === 'object' && !Array.isArray(activitiesData)) {
          // Try current language first, then fallback to en, then th
          const jsonString = activitiesData[language] || activitiesData.en || activitiesData.th;
          console.log(`Trying to load language: ${language}, found:`, jsonString ? 'yes' : 'no');
          
          if (jsonString) {
            if (typeof jsonString === 'string') {
              try {
                parsed = JSON.parse(jsonString);
                console.log(`✅ Parsed activities for language ${language}:`, parsed.length, 'items');
              } catch (e) {
                console.warn('Failed to parse JSON string:', e, 'String:', jsonString?.substring(0, 100));
              }
            } else if (Array.isArray(jsonString)) {
              parsed = jsonString;
              console.log(`✅ Loaded activities array for language ${language}:`, parsed.length, 'items');
            }
          }
        }
        // Case 2: Direct array (legacy format)
        else if (Array.isArray(activitiesData)) {
          parsed = activitiesData;
          console.log('Found direct array:', parsed.length, 'items');
        }
        // Case 3: Direct string (JSON) - legacy format
        else if (typeof activitiesData === 'string') {
          try {
            parsed = JSON.parse(activitiesData);
            console.log('Parsed from direct string:', parsed.length, 'items');
          } catch (e) {
            console.warn('Failed to parse direct string:', e);
          }
        }
      }
      
      if (Array.isArray(parsed) && parsed.length > 0) {
        setActivities(parsed);
        console.log('✅ SocialActivityDetail loaded successfully:', parsed.length, 'activities');
        console.log('Activities:', parsed);
      } else {
        console.warn('⚠️ No activities found in database, using fallback');
        setActivities([]);
      }
    } catch (error) {
      console.error('❌ Error loading CMS:', error);
      setActivities([]);
    } finally {
      setIsLoading(false);
    }
  }, [language]); // Add language dependency to reload when language changes

  useEffect(() => {
    loadCMSData();
  }, [loadCMSData, activity]); // Reload when activity ID changes

  // Set up real-time subscription to refresh when data changes
  useEffect(() => {
    let subscription = null;
    
    try {
      subscription = supabase
        .channel('social-activities-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'site_content',
            filter: `section_id=eq.social-activities`
          },
          (payload) => {
            console.log('Social activities data changed, reloading...', payload);
            // Reload data when changes detected
            loadCMSData();
          }
        )
        .subscribe();
    } catch (error) {
      console.error('Error setting up subscription:', error);
    }

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [loadCMSData]);

  // Get activity from CMS or fallback
  const activityData = useMemo(() => {
    const cmsActivity = activities.find(a => a.id === activity || a.id === parseInt(activity));
    if (cmsActivity) {
      console.log('✅ Found activity in CMS:', cmsActivity);
      console.log('Activity details:', cmsActivity.details);
      return cmsActivity;
    }
    
    console.log('⚠️ Activity not found in CMS, using fallback');
    // Fallback to translation data
    const social = t?.socialActivity || {};
    const fallback = social.activities?.[activity] || {};
    console.log('Fallback activity:', fallback);
    return fallback;
  }, [activities, activity, t]);

  const social = t?.socialActivity || {};

  // Fallback activity content
  const fallbackContent = {
    1: {
      title: "สร้างถนนสู่โรงเรียนบ้านกุดน้ำใส",
      heroSubtitle: "บริจาคเงินเพื่อโครงสร้างพื้นฐานด้านการศึกษา",
      mainTitle: "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
      description1: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด ดำเนินกิจกรรมเพื่อสังคม (CSR) ต่อเนื่องกับโครงการ \"เติมฝัน แบ่งปันน้ำใจสู่เด็ก\" ด้วยการบริจาคเงิน 150,000 บาท เพื่อสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และทีมนักธุรกิจจากสาขาสกลนคร",
      details: [
        "โครงการ: เติมฝัน แบ่งปันน้ำใจสู่เด็ก",
        "จำนวนเงินบริจาค: 150,000 บาท",
        "สถานที่: โรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
        "นำโดย: คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ",
        "วัตถุประสงค์: สร้างถนนทางเข้าเพื่อการเข้าถึงโรงเรียนที่ดีขึ้น"
      ],
      closing: "กิจกรรม CSR นี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการสนับสนุนการศึกษาและพัฒนาคุณภาพชีวิตของชุมชน"
    },
    2: {
      title: "เพาะปัญญา โอบรับความรู้",
      heroSubtitle: "สนับสนุนการศึกษาและโครงการทุนการศึกษา",
      mainTitle: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ CSR \"เพาะปัญญา โอบรับความรู้\"",
      description1: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ \"เพาะปัญญา โอบรับความรู้\" มุ่งจุดประกายแสงสว่างในความมืดและสร้างโอกาสในการพัฒนาศักยภาพทางความรู้ จัดขึ้นเมื่อวันพฤหัสบดีที่ 27 มิถุนายน ณ โรงเรียนธรรมิกาวิทยาราม ในพระบรมราชูปถัมภ์ จังหวัดเพชรบุรี ระดมทุนได้มากกว่า 210,000 บาท",
      details: [
        "โครงการ: เพาะปัญญา โอบรับความรู้",
        "วันที่: วันพฤหัสบดีที่ 27 มิถุนายน",
        "สถานที่: โรงเรียนธรรมิกาวิทยาราม ในพระบรมราชูปถัมภ์ จังหวัดเพชรบุรี",
        "ระดมทุนได้: มากกว่า 210,000 บาท",
        "วัตถุประสงค์: ทุนการศึกษาและการสนับสนุนการศึกษาสำหรับนักเรียนด้อยโอกาส"
      ],
      closing: "โครงการทุนการศึกษานี้สะท้อนความเชื่อของ Happy MPM ที่ว่าการศึกษาคือเส้นทางสู่อนาคตที่สดใสของเยาวชนไทย"
    },
    3: {
      title: "ช่วยเหลือผู้ประสบภัยน้ำท่วมอุบลราชธานี",
      heroSubtitle: "การบรรเทาทุกข์ฉุกเฉินและการสนับสนุนชุมชน",
      mainTitle: "Happy MPM ร่วมช่วยเหลือผู้ประสบภัยน้ำท่วมในจังหวัดอุบลราชธานี",
      description1: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด นำโดยคุณสุกิจและคุณอารยา สัตย์เพริศพราย ประธานและรองประธาน คุณณพวิทย์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายการตลาด คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และผู้บริหาร บริจาคเงินเพื่อช่วยเหลือผู้ประสบภัยน้ำท่วม",
      details: [
        "วันที่: วันพฤหัสบดีที่ 26 กันยายน",
        "สถานที่: จังหวัดอุบลราชธานี",
        "นำโดย: คุณสุกิจและคุณอารยา สัตย์เพริศพราย (ประธานและรองประธาน)",
        "ตัวแทน: คุณพีรพงษ์ ลางพูล",
        "การช่วยเหลือ: เงินทุนและสิ่งของจำเป็น"
      ],
      closing: "การตอบสนองอย่างรวดเร็วของ Happy MPM ต่อภัยธรรมชาติแสดงให้เห็นถึงความมุ่งมั่นในการสนับสนุนชุมชนในยามวิกฤต"
    },
    4: {
      title: "สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
      heroSubtitle: "เสริมพลังนักกีฬาและสนับสนุนชุมชน",
      mainTitle: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
      description1: "เมื่อวันที่ 13 กันยายน บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ ยืนยันความมุ่งมั่นในการคืนความสุขสู่สังคมด้วยการบริจาคเงิน 734,100 บาท ให้แก่สมาคมกีฬาคนพิการแห่งประเทศไทย ในพระบรมราชูปถัมภ์",
      details: [
        "วันที่: 13 กันยายน",
        "จำนวนเงินบริจาค: 734,100 บาท",
        "ผู้รับ: สมาคมกีฬาคนพิการแห่งประเทศไทย ในพระบรมราชูปถัมภ์",
        "นำโดย: คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ",
        "วัตถุประสงค์: สนับสนุนกีฬายิงธนูและเตรียมทีมแข่งขัน ASEAN Para Games"
      ],
      closing: "การบริจาคนี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการเสริมพลังผู้พิการและสนับสนุนการพัฒนากีฬาพาราลิมปิกของไทย"
    }
  };

  // Helper function to get field value based on language (supports 5 languages: th, en, id, ms, ar)
  const getLangField = useCallback((field) => {
    if (!activityData) return '';
    const langSuffix = {
      th: 'Th',
      en: '',
      id: 'Id',
      ms: 'Ms',
      ar: 'Ar'
    };
    const suffix = langSuffix[language] || '';
    const langField = suffix ? field + suffix : field;
    
    // Try language-specific field first
    if (activityData[langField]) {
      return activityData[langField];
    }
    
    // Fallback chain: requested language -> En -> Th -> base field
    if (language !== 'en' && activityData[field]) {
      return activityData[field]; // English (no suffix)
    }
    if (language !== 'th' && activityData[field + 'Th']) {
      return activityData[field + 'Th']; // Thai
    }
    if (activityData[field + 'En']) {
      return activityData[field + 'En']; // English (with suffix)
    }
    
    // Last resort: base field
    return activityData[field] || '';
  }, [activityData, language]);

  const content = useMemo(() => {
    const fallback = fallbackContent[activity] || {};
    return {
      title: getLangField('title') || fallback.title || '',
      heroSubtitle: getLangField('heroSubtitle') || fallback.heroSubtitle || '',
      mainTitle: getLangField('mainTitle') || fallback.mainTitle || '',
      description1: getLangField('description1') || fallback.description1 || '',
      details: activityData?.details || fallback.details || [],
      closing: getLangField('closing') || fallback.closing || '',
      image: activityData?.image || "/images/8100_1643603010_65984 (1).jpg",
    };
  }, [activityData, activity, language, getLangField]);

  if (isLoading) {
    return (
      <div className="social-activity-detail-page">
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          minHeight: '50vh',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '4px solid #f3f3f3',
            borderTop: '4px solid #0043a8',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p>{t?.common?.loading || 'กำลังโหลด...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="social-activity-detail-page">
      <main className="social-activity-detail-content">
        {/* Hero Image Section */}
        <div className="activity-hero-image-wrapper">
          <img 
            src={content.image} 
            alt={content.title} 
            className="activity-hero-image"
            onError={(e) => {
              e.target.src = "/images/8100_1643603010_65984 (1).jpg";
            }}
          />
          <button 
            className="activity-back-button"
            onClick={handleBackToSocialActivity}
          >
            ← {social.backToSocialActivity || "กลับไปหน้ากิจกรรมเพื่อสังคม"}
          </button>
        </div>

        {/* Article Content */}
        <div className="activity-content-wrapper">
          <div className="container">
            <article className="activity-main-content">
              {/* Article Header */}
              <header className="activity-header">
                <div className="activity-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexWrap: 'wrap', gap: '12px' }}>
                  <span className="activity-category">
                    {social.title || t?.socialActivity?.title || 'กิจกรรมเพื่อสังคม'}
                  </span>
                  <button
                    onClick={loadCMSData}
                    disabled={isLoading}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 16px',
                      background: isLoading ? '#94a3b8' : '#0043a8',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: isLoading ? 'not-allowed' : 'pointer',
                      transition: 'all 0.3s ease',
                      opacity: isLoading ? 0.7 : 1
                    }}
                    onMouseEnter={(e) => {
                      if (!isLoading) {
                        e.currentTarget.style.background = '#003285';
                        e.currentTarget.style.transform = 'scale(1.05)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isLoading) {
                        e.currentTarget.style.background = '#0043a8';
                        e.currentTarget.style.transform = 'scale(1)';
                      }
                    }}
                    title="รีเฟรชข้อมูลจากฐานข้อมูล"
                  >
                    <RefreshCw size={16} style={{ animation: isLoading ? 'spin 1s linear infinite' : 'none' }} />
                    {isLoading ? 'กำลังโหลด...' : 'รีเฟรช'}
                  </button>
                </div>
                <h1 className="activity-title">{content.title}</h1>
                <p className="activity-subtitle">{content.heroSubtitle}</p>
              </header>

              {/* Main Title */}
              <h2 className="activity-main-title">{content.mainTitle}</h2>

              {/* Article Body */}
              <div className="activity-body">
                <p className="activity-description">
                  {content.description1}
                </p>
              </div>

              {/* Details Section */}
              <section className="activity-details-section">
                <h3 className="activity-details-title">{social.details || "รายละเอียด"}</h3>
                <div className="activity-details-grid">
                  {content.details.map((detail, index) => {
                    // แยก label และ value
                    const parts = detail.split(':');
                    const label = parts[0]?.trim() || '';
                    const value = parts.slice(1).join(':').trim() || detail;
                    
                    return (
                      <div key={index} className="activity-detail-card">
                        <div className="activity-detail-header">
                          <span className="activity-detail-icon">•</span>
                          <span className="activity-detail-label">{label}</span>
                        </div>
                        <p className="activity-detail-value">{value}</p>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Closing Statement */}
              <div className="activity-closing">
                <p className="activity-closing-text">
                  {content.closing}
                </p>
              </div>
            </article>
          </div>
        </div>
      </main>

      <Footer t={t} language={language} setCurrentPage={setCurrentPage} />
    </div>
  );
};

export default SocialActivityDetail;
