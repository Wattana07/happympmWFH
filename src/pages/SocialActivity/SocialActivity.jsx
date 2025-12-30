import React, { useState, useEffect, useCallback } from "react";
import Footer from "../../components/Footer/Footer";
import { getAllHomeContent } from "../../lib/api/content";
import { supabase } from "../../lib/supabase";
import "./socialActivity.css";

const SocialActivity = ({ language = "th", t, setCurrentPage, setLanguage, setSocialActivityId, setBusinessToolId }) => {
  const social = t?.socialActivity || {};
  
  // Initialize with default activities to prevent blank page
  const getDefaultActivities = () => {
    const aboutPage = t?.aboutPage || {};
    return [
      {
        id: 1,
        title: aboutPage?.social1 || "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
        image: "/images/8100_1643603010_65984 (1).jpg"
      },
      {
        id: 2,
        title: aboutPage?.social2 || "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ CSR \"เพาะปัญญา โอบรับความรู้\"",
        image: "/images/8100_1643603010_65984 (1).jpg"
      },
      {
        id: 3,
        title: aboutPage?.social3 || "Happy MPM ร่วมช่วยเหลือผู้ประสบภัยน้ำท่วมในจังหวัดอุบลราชธานี",
        image: "/images/8100_1643603010_65984 (1).jpg"
      },
      {
        id: 4,
        title: aboutPage?.social4 || "Happy MPM สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
        image: "/images/8100_1643603010_65984 (1).jpg"
      }
    ];
  };
  
  const [activities, setActivities] = useState(getDefaultActivities());
  const [isLoading, setIsLoading] = useState(false); // Start with false - show default data immediately

  // Load activities from CMS (non-blocking - update when ready)
  const loadCMSData = useCallback(async () => {
    if (!language) {
      return; // Wait for language to be set
    }
    // Don't set loading to true - show default data while loading
    try {
      // Add timeout wrapper for getAllHomeContent
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Content load timeout')), 8000); // 8 seconds
      });
      
      const content = await Promise.race([
        getAllHomeContent(),
        timeoutPromise
      ]);

      const activitiesData = content['social-activities']?.activities || {};

      let parsed = [];

      if (activitiesData) {
        // getAllHomeContent returns: { th: "...", en: "...", id: "...", ms: "...", ar: "..." }
        // Try current language first, then fallback to en, then th
        const jsonString = activitiesData[language] || activitiesData.en || activitiesData.th;
        
        if (jsonString) {
          if (typeof jsonString === 'string') {
            try {
              parsed = JSON.parse(jsonString);
              console.log(`✅ Loaded activities for language: ${language}`, parsed.length, 'items');
            } catch (e) {
              console.warn('Failed to parse JSON string for activities:', e);
            }
          } else if (Array.isArray(jsonString)) {
            parsed = jsonString;
            console.log(`✅ Loaded activities array for language: ${language}`, parsed.length, 'items');
          }
        }
        
        // If still no data, try direct array (legacy format)
        if (parsed.length === 0 && Array.isArray(activitiesData)) {
          parsed = activitiesData;
          console.log('✅ Loaded activities as direct array', parsed.length, 'items');
        }
      }

      if (Array.isArray(parsed) && parsed.length > 0) {
        // Helper to get localized field (defined inline to avoid dependency)
        const getLocalizedField = (obj, field) => {
          if (!obj) return '';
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
          if (obj[langField]) {
            return obj[langField];
          }
          
          // Fallback chain: requested language -> En -> Th -> base field
          if (language !== 'en' && obj[field]) {
            return obj[field]; // English (no suffix)
          }
          if (language !== 'th' && obj[field + 'Th']) {
            return obj[field + 'Th']; // Thai
          }
          if (obj[field + 'En']) {
            return obj[field + 'En']; // English (with suffix)
          }
          
          // Last resort: base field
          return obj[field] || '';
        };
        
        // Map to display format with localized title
        const displayActivities = parsed.map(activity => ({
          id: activity.id,
          title: getLocalizedField(activity, 'title'),
          image: activity.image || "/images/8100_1643603010_65984 (1).jpg"
        }));
        setActivities(displayActivities);
      } else {
        // Fallback to default activities with translations
        const getLocalizedField = (obj, field) => {
          if (!obj) return '';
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
          if (obj[langField]) {
            return obj[langField];
          }
          
          // Fallback chain: requested language -> En -> Th -> base field
          if (language !== 'en' && obj[field]) {
            return obj[field]; // English (no suffix)
          }
          if (language !== 'th' && obj[field + 'Th']) {
            return obj[field + 'Th']; // Thai
          }
          if (obj[field + 'En']) {
            return obj[field + 'En']; // English (with suffix)
          }
          
          // Last resort: base field
          return obj[field] || '';
        };
        
        // Get translations
        const aboutPage = t?.aboutPage || {};
        
        const defaultActivities = [
          {
            id: 1,
            title: getLocalizedField({ titleTh: "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร" }, 'title') || aboutPage?.social1 || "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
            image: "/images/8100_1643603010_65984 (1).jpg"
          },
          {
            id: 2,
            title: getLocalizedField({ titleTh: "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ CSR \"เพาะปัญญา โอบรับความรู้\"" }, 'title') || aboutPage?.social2 || "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ CSR \"เพาะปัญญา โอบรับความรู้\"",
            image: "/images/8100_1643603010_65984 (1).jpg"
          },
          {
            id: 3,
            title: getLocalizedField({ titleTh: "Happy MPM ร่วมช่วยเหลือผู้ประสบภัยน้ำท่วมในจังหวัดอุบลราชธานี" }, 'title') || aboutPage?.social3 || "Happy MPM ร่วมช่วยเหลือผู้ประสบภัยน้ำท่วมในจังหวัดอุบลราชธานี",
            image: "/images/8100_1643603010_65984 (1).jpg"
          },
          {
            id: 4,
            title: getLocalizedField({ titleTh: "Happy MPM สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย" }, 'title') || aboutPage?.social4 || "Happy MPM สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
            image: "/images/8100_1643603010_65984 (1).jpg"
          }
        ];
        setActivities(defaultActivities);
      }
    } catch (error) {
      if (error.message === 'Content load timeout') {
        console.warn('⚠️ Content load timeout after 8 seconds, using fallback');
      } else {
        console.error('❌ Error loading CMS:', error);
      }
      // Always set fallback to prevent infinite loading
      const aboutPage = t?.aboutPage || {};
      const defaultActivities = [
        {
          id: 1,
          title: aboutPage?.social1 || "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
          image: "/images/8100_1643603010_65984 (1).jpg"
        },
        {
          id: 2,
          title: aboutPage?.social2 || "Happy MPM ดำเนินกิจกรรมคืนกำไรสู่สังคมกับโครงการ CSR \"เพาะปัญญา โอบรับความรู้\"",
          image: "/images/8100_1643603010_65984 (1).jpg"
        },
        {
          id: 3,
          title: aboutPage?.social3 || "Happy MPM ร่วมช่วยเหลือผู้ประสบภัยน้ำท่วมในจังหวัดอุบลราชธานี",
          image: "/images/8100_1643603010_65984 (1).jpg"
        },
        {
          id: 4,
          title: aboutPage?.social4 || "Happy MPM สนับสนุนสมาคมยิงธนูคนพิการแห่งประเทศไทย",
          image: "/images/8100_1643603010_65984 (1).jpg"
        }
      ];
      setActivities(defaultActivities);
    } finally {
      // Don't set isLoading here - keep showing content
    }
  }, [language, t]); // Add t as dependency to get fresh translations

  useEffect(() => {
    loadCMSData();
  }, [loadCMSData]);

  // Subscribe to realtime updates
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

  const handleActivityClick = (activityId) => {
    setSocialActivityId(activityId);
    setCurrentPage("socialActivityDetail");
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="social-activity-page">
      <main className="social-activity-content">
        {/* Hero Section */}
        <section className="social-activity-hero">
          <div className="container">
            <h1 className="social-activity-title">{social.title || "กิจกรรมเพื่อสังคม"}</h1>
            <p className="social-activity-subtitle">{social.subtitle || "การมีส่วนร่วมในสังคมและการพัฒนาอย่างยั่งยืน"}</p>
          </div>
        </section>

        {/* Activities Grid */}
        <section className="social-activity-grid-section">
          <div className="container">
            {isLoading ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  border: '4px solid #f3f3f3',
                  borderTop: '4px solid #0043a8',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                  margin: '0 auto'
                }}></div>
                <p style={{ marginTop: '16px', color: '#666' }}>
                  {t?.common?.loading || 'กำลังโหลด...'}
                </p>
              </div>
            ) : (
              <div className="social-activity-grid">
                {activities.map((activity) => (
                <div 
                  key={activity.id} 
                  className="social-activity-card"
                  onClick={() => handleActivityClick(activity.id)}
                >
                  <div className="social-activity-card-image">
                    <img src={activity.image} alt={activity.title} />
                  </div>
                  <div className="social-activity-card-content">
                    <h3 className="social-activity-card-title">{activity.title}</h3>
                    <button className="social-activity-card-button">
                      {t?.aboutPage?.moreDetail || "รายละเอียดเพิ่มเติม →"}
                    </button>
                  </div>
                </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer t={t} language={language} setCurrentPage={setCurrentPage} />
    </div>
  );
};

export default SocialActivity;

