/**
 * Social Activity Detail Editor
 * Happy MPM CMS
 * 
 * หน้าแก้ไขเนื้อหากิจกรรมเพื่อสังคมแบบเต็มรูปแบบ + Live Preview จากหน้าจริง
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Eye,
  RefreshCw,
  Check,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Link as LinkIcon,
  Image,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  Code,
  Minus,
  Undo,
  Redo,
  Type,
  Palette,
  X,
  Monitor,
  Smartphone,
  Tablet,
  ExternalLink,
  Plus,
  Trash2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import DOMPurify from 'dompurify';
import { getAllHomeContent, updateContent, getSectionContent } from '../../lib/api/content';
import './ArticleDetailEditor.css';

// Detect public site port
const PUBLIC_PORTS = [3000, 5173, 8080];

const SocialActivityDetailEditor = () => {
  const { activityId } = useParams();
  const navigate = useNavigate();
  const editorRef = useRef(null);
  const previewRef = useRef(null);
  const isEditorInitialized = useRef(false);
  const lastLanguage = useRef('th');

  const [activity, setActivity] = useState(null);
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [language, setLanguage] = useState('th');
  const [previewMode, setPreviewMode] = useState('desktop');
  const [isUploading, setIsUploading] = useState(false);
  const [publicPort, setPublicPort] = useState(3000);
  const [previewKey, setPreviewKey] = useState(0);
  const [editorContent, setEditorContent] = useState('');
  const [customPreviewUrl, setCustomPreviewUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);

  // Default activities (fallback)
  const defaultActivities = [
    {
      id: 1,
      title: "สร้างถนนสู่โรงเรียนบ้านกุดน้ำใส",
      titleTh: "สร้างถนนสู่โรงเรียนบ้านกุดน้ำใส",
      heroSubtitle: "บริจาคเงินเพื่อโครงสร้างพื้นฐานด้านการศึกษา",
      heroSubtitleTh: "บริจาคเงินเพื่อโครงสร้างพื้นฐานด้านการศึกษา",
      mainTitle: "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
      mainTitleTh: "Happy MPM ร่วมบริจาคเงินสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
      description1: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด ดำเนินกิจกรรมเพื่อสังคม (CSR) ต่อเนื่องกับโครงการ \"เติมฝัน แบ่งปันน้ำใจสู่เด็ก\" ด้วยการบริจาคเงิน 150,000 บาท เพื่อสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และทีมนักธุรกิจจากสาขาสกลนคร",
      description1Th: "บริษัท แฮ็ปปี้ เอ็มพีเอ็ม จำกัด ดำเนินกิจกรรมเพื่อสังคม (CSR) ต่อเนื่องกับโครงการ \"เติมฝัน แบ่งปันน้ำใจสู่เด็ก\" ด้วยการบริจาคเงิน 150,000 บาท เพื่อสร้างถนนทางเข้าโรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร นำโดยคุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ และทีมนักธุรกิจจากสาขาสกลนคร",
      details: [
        "โครงการ: เติมฝัน แบ่งปันน้ำใจสู่เด็ก",
        "จำนวนเงินบริจาค: 150,000 บาท",
        "สถานที่: โรงเรียนบ้านกุดน้ำใส จังหวัดสกลนคร",
        "นำโดย: คุณณพวัฒน์ สัตย์เพริศพราย ประธานเจ้าหน้าที่ฝ่ายปฏิบัติการ",
        "วัตถุประสงค์: สร้างถนนทางเข้าเพื่อการเข้าถึงโรงเรียนที่ดีขึ้น"
      ],
      closing: "กิจกรรม CSR นี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการสนับสนุนการศึกษาและพัฒนาคุณภาพชีวิตของชุมชน",
      closingTh: "กิจกรรม CSR นี้แสดงให้เห็นถึงความมุ่งมั่นของ Happy MPM ในการสนับสนุนการศึกษาและพัฒนาคุณภาพชีวิตของชุมชน",
      image: "/images/8100_1643603010_65984 (1).jpg",
      visible: true,
    },
  ];

  // Load activity from CMS
  const loadActivity = useCallback(async () => {
    setIsLoading(true);
    try {
      const content = await getAllHomeContent();
      const activitiesData = content['social-activities']?.activities || {};
      
      let parsed = [];
      if (activitiesData) {
        if (typeof activitiesData === 'string') {
          try {
            parsed = JSON.parse(activitiesData);
          } catch (e) {
            console.warn('Failed to parse string:', e);
          }
        } else if (Array.isArray(activitiesData)) {
          parsed = activitiesData;
        } else if (typeof activitiesData === 'object') {
          const val = activitiesData.th || activitiesData.en || activitiesData;
          if (typeof val === 'string') {
            try {
              parsed = JSON.parse(val);
            } catch (e) {
              console.warn('Failed to parse object value:', e);
            }
          } else if (Array.isArray(val)) {
            parsed = val;
          }
        }
      }
      
      if (!parsed || parsed.length === 0) {
        console.log('No activities found in CMS, using default activities');
        parsed = defaultActivities;
      }
      
      setActivities(parsed);
      
      const targetId = parseInt(activityId);
      const found = parsed.find(a => {
        const id = a.id;
        return id === targetId || 
               id === activityId || 
               String(id) === String(activityId) ||
               String(id) === String(targetId);
      });
      
      if (found) {
        console.log('✅ Found activity:', found);
        setActivity(found);
        // Get content based on current language
        const langField = `description1${language === 'th' ? 'Th' : language === 'en' ? '' : language.charAt(0).toUpperCase() + language.slice(1)}`;
        const contentValue = found[langField] || found.description1 || '';
        setEditorContent(contentValue);
      } else {
        console.warn('⚠️ Activity not found, creating new one with ID:', activityId);
        // Create new activity if not found
        const newActivity = {
          id: targetId || Date.now(),
          title: `กิจกรรมใหม่ ${activityId}`,
          titleTh: `กิจกรรมใหม่ ${activityId}`,
          heroSubtitle: '',
          heroSubtitleTh: '',
          mainTitle: '',
          mainTitleTh: '',
          description1: '',
          description1Th: '',
          details: [],
          closing: '',
          closingTh: '',
          image: '/images/8100_1643603010_65984 (1).jpg',
          visible: true,
        };
        setActivity(newActivity);
        setEditorContent('');
      }
    } catch (error) {
      console.error('Error loading activity:', error);
      setActivities(defaultActivities);
      const targetId = parseInt(activityId);
      const found = defaultActivities.find(a => a.id === targetId);
      if (found) {
        setActivity(found);
        const langField = `description1${language === 'th' ? 'Th' : language === 'en' ? '' : language.charAt(0).toUpperCase() + language.slice(1)}`;
        setEditorContent(found[langField] || found.description1 || '');
      } else {
        // Create new activity if not found even in defaults
        const newActivity = {
          id: targetId || Date.now(),
          title: `กิจกรรมใหม่ ${activityId}`,
          titleTh: `กิจกรรมใหม่ ${activityId}`,
          heroSubtitle: '',
          heroSubtitleTh: '',
          mainTitle: '',
          mainTitleTh: '',
          description1: '',
          description1Th: '',
          details: [],
          closing: '',
          closingTh: '',
          image: '/images/8100_1643603010_65984 (1).jpg',
          visible: true,
        };
        setActivity(newActivity);
        setEditorContent('');
      }
    } finally {
      setIsLoading(false);
    }
  }, [activityId, language]);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  // Helper to get field value by language
  const getFieldValue = (field, lang) => {
    if (!activity) return '';
    const langField = `${field}${lang === 'th' ? 'Th' : lang === 'en' ? '' : lang.charAt(0).toUpperCase() + lang.slice(1)}`;
    return activity[langField] || activity[field] || '';
  };

  // Update editor content when language changes
  useEffect(() => {
    if (activity && lastLanguage.current !== language) {
      const langField = `description1${language === 'th' ? 'Th' : language === 'en' ? '' : language.charAt(0).toUpperCase() + language.slice(1)}`;
      const content = activity[langField] || activity.description1 || '';
      setEditorContent(content);
      
      // Update editor DOM directly
      if (editorRef.current) {
        editorRef.current.innerHTML = content;
      }
      
      lastLanguage.current = language;
      isEditorInitialized.current = false;
    }
  }, [language, activity]);

  // Initialize editor content
  useEffect(() => {
    if (activity && editorRef.current && !isEditorInitialized.current) {
      const langField = `description1${language === 'th' ? 'Th' : language === 'en' ? '' : language.charAt(0).toUpperCase() + language.slice(1)}`;
      const content = activity[langField] || activity.description1 || '';
      editorRef.current.innerHTML = content;
      isEditorInitialized.current = true;
    }
  }, [activity, language]);

  // Send preview update to iframe
  const sendPreviewUpdate = useCallback((updatedActivity) => {
    if (previewRef.current?.contentWindow) {
      previewRef.current.contentWindow.postMessage({
        type: 'SOCIAL_ACTIVITY_PREVIEW_UPDATE',
        activity: updatedActivity,
        language: language
      }, '*');
    }
  }, [language]);

  // Update activity field with live preview (auto-detect language suffix)
  const updateField = useCallback((field, value) => {
    setActivity(prev => {
      if (!prev) return prev;
      // Auto-detect if field already has language suffix, otherwise add it
      let fieldName = field;
      if (!field.endsWith('Th') && !field.endsWith('En') && !field.endsWith('Id') && !field.endsWith('Ms') && !field.endsWith('Ar')) {
        // Add language suffix
        if (language === 'th') {
          fieldName = `${field}Th`;
        } else if (language === 'en') {
          fieldName = field; // Keep original for English
        } else {
          fieldName = `${field}${language.charAt(0).toUpperCase() + language.slice(1)}`;
        }
      }
      const updated = { ...prev, [fieldName]: value };
      setTimeout(() => sendPreviewUpdate(updated), 0);
      return updated;
    });
    setHasChanges(true);
  }, [sendPreviewUpdate, language]);

  // Handle content change
  const handleContentChange = useCallback(() => {
    if (editorRef.current) {
      const contentField = language === 'th' ? 'description1Th' : 
                          language === 'en' ? 'description1' :
                          `description1${language.charAt(0).toUpperCase() + language.slice(1)}`;
      const newContent = editorRef.current.innerHTML;
      
      // Sanitize content before setting state or saving
      const sanitizedContent = DOMPurify.sanitize(newContent);
      setEditorContent(sanitizedContent);
      
      setActivity(prev => {
        if (!prev) return prev;
        const updated = { ...prev, [contentField]: sanitizedContent };
        setTimeout(() => sendPreviewUpdate(updated), 0);
        return updated;
      });
      setHasChanges(true);
    }
  }, [language, sendPreviewUpdate]);

  // Add detail item
  const addDetail = () => {
    setActivity(prev => {
      if (!prev) return prev;
      const currentDetails = prev.details || [];
      const updated = { 
        ...prev, 
        details: [...currentDetails, 'รายละเอียดใหม่: ค่าที่ต้องการแสดง'] 
      };
      setTimeout(() => sendPreviewUpdate(updated), 0);
      return updated;
    });
    setHasChanges(true);
  };

  // Update detail item
  const updateDetail = (index, value) => {
    setActivity(prev => {
      if (!prev) return prev;
      const currentDetails = prev.details || [];
      const updated = { 
        ...prev, 
        details: currentDetails.map((item, i) => i === index ? value : item)
      };
      setTimeout(() => sendPreviewUpdate(updated), 0);
      return updated;
    });
    setHasChanges(true);
  };

  // Remove detail item
  const removeDetail = (index) => {
    setActivity(prev => {
      if (!prev) return prev;
      const currentDetails = prev.details || [];
      const updated = { 
        ...prev, 
        details: currentDetails.filter((_, i) => i !== index)
      };
      setTimeout(() => sendPreviewUpdate(updated), 0);
      return updated;
    });
    setHasChanges(true);
  };

  // Save activity
  const handleSave = async () => {
    if (!activity) {
      alert('ไม่มีข้อมูลกิจกรรมที่จะบันทึก');
      return;
    }
    
    setIsSaving(true);
    setSaveStatus(null);

    try {
      // Get current activities list
      let currentActivities = [...activities];
      
      // Check if activity exists in list
      const existingIndex = currentActivities.findIndex(a => {
        const id = a.id;
        const targetId = activity.id;
        return id === targetId || 
               String(id) === String(targetId) ||
               parseInt(id) === parseInt(targetId);
      });
      
      if (existingIndex >= 0) {
        // Update existing activity
        currentActivities[existingIndex] = activity;
      } else {
        // Add new activity
        currentActivities.push(activity);
      }
      
      console.log('Saving activities:', currentActivities);

      await updateContent('social-activities', 'activities', {
        th: JSON.stringify(currentActivities),
        en: JSON.stringify(currentActivities),
        type: 'json',
      });

      setActivities(currentActivities);
      setSaveStatus('success');
      setHasChanges(false);
      
      // Reload to ensure consistency
      setTimeout(async () => {
        await loadActivity();
        setPreviewKey(prev => prev + 1);
        setSaveStatus(null);
        // Show success message
        alert('บันทึกข้อมูลเรียบร้อยแล้ว!');
      }, 500);
    } catch (error) {
      console.error('Save error:', error);
      setSaveStatus('error');
      alert('เกิดข้อผิดพลาดในการบันทึก: ' + (error.message || error));
    } finally {
      setIsSaving(false);
    }
  };

  // Rich text formatting
  const formatText = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    handleContentChange();
  };

  // Compress image
  const compressImage = (file, maxWidth = 800, quality = 0.8) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new window.Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
          
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob(resolve, 'image/jpeg', quality);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  // Insert image into content
  const insertImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      const compressedFile = await compressImage(file, 800, 0.8);
      const fileName = `social-activity/content/${Date.now()}.jpg`;

      const { error } = await supabase.storage
        .from('media')
        .upload(fileName, compressedFile, { 
          upsert: true,
          contentType: 'image/jpeg',
        });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('media')
        .getPublicUrl(fileName);

      const imgHtml = `<img src="${urlData.publicUrl}" alt="Activity image" style="max-width: 100%; border-radius: 8px; margin: 16px 0;" />`;
      document.execCommand('insertHTML', false, imgHtml);
      handleContentChange();
    } catch (error) {
      console.error('Upload error:', error);
      alert('เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ');
    } finally {
      setIsUploading(false);
    }
  };

  // Load saved custom URL from localStorage
  useEffect(() => {
    const savedUrl = localStorage.getItem('socialActivityEditorPreviewUrl');
    if (savedUrl) {
      setCustomPreviewUrl(savedUrl);
    }
  }, []);

  // Detect public site port
  useEffect(() => {
    const detectPort = async () => {
      // Check localStorage first
      const savedUrl = localStorage.getItem('socialActivityEditorPreviewUrl');
      if (savedUrl) {
        try {
          const url = new URL(savedUrl);
          if (url.port) {
            setPublicPort(parseInt(url.port));
          }
        } catch (e) {
          // Invalid URL, continue with detection
        }
        return;
      }

      for (const port of PUBLIC_PORTS) {
        try {
          const response = await fetch(`http://localhost:${port}`, { 
            method: 'HEAD',
            mode: 'no-cors',
            signal: AbortSignal.timeout(300)
          });
          setPublicPort(port);
          return;
        } catch (e) {
          continue;
        }
      }
    };
    detectPort();
  }, []);

  // Get preview URL
  const getPreviewUrl = () => {
    let baseUrl;
    if (customPreviewUrl) {
      try {
        // Parse URL to extract only origin (protocol + host + port)
        const url = new URL(customPreviewUrl);
        baseUrl = url.origin;
      } catch (e) {
        // If URL parsing fails, treat as base URL and remove trailing slash
        baseUrl = customPreviewUrl.replace(/\/+$/, '');
      }
    } else {
      baseUrl = `http://localhost:${publicPort}`;
    }
    
    // Use correct path format: /social-activity/:id
    const path = `/social-activity/${activityId}`;
    const query = `?preview=true&t=${previewKey}`;
    const fullUrl = `${baseUrl}${path}${query}`;
    console.log('Social Activity Preview URL:', fullUrl);
    return fullUrl;
  };

  // Save custom URL
  const handleSaveUrl = () => {
    if (customPreviewUrl.trim()) {
      localStorage.setItem('socialActivityEditorPreviewUrl', customPreviewUrl.trim());
      setPreviewKey(prev => prev + 1); // Force iframe reload
      setShowUrlInput(false);
    }
  };

  // Get field values based on current language (reactive to language changes)
  // NOTE: Hooks must be called before any early returns
  const getLangField = useCallback((field) => {
    if (!activity) return '';
    const langField = `${field}${language === 'th' ? 'Th' : language === 'en' ? '' : language.charAt(0).toUpperCase() + language.slice(1)}`;
    return activity[langField] || activity[field] || '';
  }, [activity, language]);

  // Re-compute field values when language or activity changes (useMemo for reactivity)
  const fieldValues = useMemo(() => {
    if (!activity) {
      return {
        title: '',
        heroSubtitle: '',
        mainTitle: '',
        content: '',
        closing: '',
        details: []
      };
    }
    
    const langField = (field) => `${field}${language === 'th' ? 'Th' : language === 'en' ? '' : language.charAt(0).toUpperCase() + language.slice(1)}`;
    
    return {
      title: activity[langField('title')] || activity.title || '',
      heroSubtitle: activity[langField('heroSubtitle')] || activity.heroSubtitle || '',
      mainTitle: activity[langField('mainTitle')] || activity.mainTitle || '',
      content: editorContent || activity[langField('description1')] || activity.description1 || '',
      closing: activity[langField('closing')] || activity.closing || '',
      details: activity.details || []
    };
  }, [activity, language, editorContent]);

  const { title, heroSubtitle, mainTitle, content, closing, details } = fieldValues;

  if (isLoading) {
    return (
      <div className="article-detail-editor loading">
        <RefreshCw size={32} className="spinning" />
        <p>กำลังโหลด...</p>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="article-detail-editor not-found">
        <h2>ไม่พบกิจกรรม</h2>
        <p>ไม่พบกิจกรรมที่ต้องการแก้ไข</p>
        <button onClick={() => navigate('/live-editor')}>กลับไป Live Editor</button>
      </div>
    );
  }

  return (
    <div className="article-detail-editor">
      {/* Header */}
      <header className="editor-header">
        <div className="header-left">
          <button className="btn-back" onClick={() => navigate('/live-editor')}>
            <ArrowLeft size={20} />
            <span>กลับ</span>
          </button>
          <h1>แก้ไขกิจกรรมเพื่อสังคม</h1>
        </div>
        <div className="header-center">
          {/* URL Input */}
          {showUrlInput ? (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              background: '#0f172a',
              padding: '4px 8px',
              borderRadius: '6px',
              border: '1px solid #334155'
            }}>
              <input
                type="text"
                value={customPreviewUrl}
                onChange={(e) => setCustomPreviewUrl(e.target.value)}
                placeholder="http://localhost:3000 หรือ URL หน้าบ้าน"
                style={{
                  padding: '6px 10px',
                  background: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '4px',
                  color: '#e2e8f0',
                  fontSize: '12px',
                  width: '300px',
                  outline: 'none'
                }}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleSaveUrl();
                  }
                }}
                autoFocus
              />
              <button
                onClick={handleSaveUrl}
                style={{
                  padding: '6px 12px',
                  background: '#10b981',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '12px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                บันทึก
              </button>
              <button
                onClick={() => {
                  setShowUrlInput(false);
                  setCustomPreviewUrl(localStorage.getItem('socialActivityEditorPreviewUrl') || '');
                }}
                style={{
                  padding: '6px 10px',
                  background: '#334155',
                  color: '#94a3b8',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <>
              {/* Language Toggle - 5 Languages */}
              <div className="language-toggle">
                <button 
                  className={language === 'th' ? 'active' : ''}
                  onClick={() => setLanguage('th')}
                  title="ภาษาไทย"
                >
                  🇹🇭 TH
                </button>
                <button 
                  className={language === 'en' ? 'active' : ''}
                  onClick={() => setLanguage('en')}
                  title="English"
                >
                  🇬🇧 EN
                </button>
                <button 
                  className={language === 'id' ? 'active' : ''}
                  onClick={() => setLanguage('id')}
                  title="Bahasa Indonesia"
                >
                  🇮🇩 ID
                </button>
                <button 
                  className={language === 'ms' ? 'active' : ''}
                  onClick={() => setLanguage('ms')}
                  title="Bahasa Melayu"
                >
                  🇲🇾 MS
                </button>
                <button 
                  className={language === 'ar' ? 'active' : ''}
                  onClick={() => setLanguage('ar')}
                  title="العربية"
                >
                  🇸🇦 AR
                </button>
              </div>

              {/* Preview Mode */}
              <div className="preview-mode-toggle">
                <button 
                  className={previewMode === 'desktop' ? 'active' : ''}
                  onClick={() => setPreviewMode('desktop')}
                  title="Desktop"
                >
                  <Monitor size={16} />
                </button>
                <button 
                  className={previewMode === 'tablet' ? 'active' : ''}
                  onClick={() => setPreviewMode('tablet')}
                  title="Tablet"
                >
                  <Tablet size={16} />
                </button>
                <button 
                  className={previewMode === 'mobile' ? 'active' : ''}
                  onClick={() => setPreviewMode('mobile')}
                  title="Mobile"
                >
                  <Smartphone size={16} />
                </button>
              </div>

              {/* URL Button */}
              <button
                onClick={() => setShowUrlInput(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  background: '#334155',
                  border: 'none',
                  borderRadius: '6px',
                  color: '#94a3b8',
                  fontSize: '12px',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
                title="ตั้งค่า URL สำหรับ Preview"
              >
                <ExternalLink size={14} />
                {customPreviewUrl ? 'URL' : 'ตั้งค่า URL'}
              </button>
            </>
          )}
        </div>

        <div className="header-right">
          {hasChanges && (
            <span className="unsaved-badge">ยังไม่บันทึก</span>
          )}
          <button 
            className={`btn-save ${hasChanges ? 'has-changes' : ''}`}
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
          >
            {isSaving ? (
              <RefreshCw size={16} className="spinning" />
            ) : saveStatus === 'success' ? (
              <Check size={16} />
            ) : (
              <Save size={16} />
            )}
            <span>{isSaving ? 'กำลังบันทึก...' : saveStatus === 'success' ? 'บันทึกแล้ว!' : 'บันทึก'}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="editor-main">
        {/* Editor Panel */}
        <div className="editor-panel">
          {/* Summary Fields */}
          <div className="summary-fields">
            <div className="field-group">
              <label>
                {language === 'th' && '🇹🇭 หัวข้อหลัก'}
                {language === 'en' && '🇬🇧 Title'}
                {language === 'id' && '🇮🇩 Judul'}
                {language === 'ms' && '🇲🇾 Tajuk'}
                {language === 'ar' && '🇸🇦 العنوان'}
              </label>
              <input
                type="text"
                value={title || ''}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder={
                  language === 'th' ? 'หัวข้อหลัก...' :
                  language === 'en' ? 'Title...' :
                  language === 'id' ? 'Judul...' :
                  language === 'ms' ? 'Tajuk...' :
                  'العنوان...'
                }
              />
            </div>
            <div className="field-group">
              <label>
                {language === 'th' && '🇹🇭 คำบรรยาย Hero'}
                {language === 'en' && '🇬🇧 Hero Subtitle'}
                {language === 'id' && '🇮🇩 Subjudul Hero'}
                {language === 'ms' && '🇲🇾 Subtajuk Hero'}
                {language === 'ar' && '🇸🇦 العنوان الفرعي'}
              </label>
              <textarea
                value={heroSubtitle || ''}
                onChange={(e) => updateField('heroSubtitle', e.target.value)}
                placeholder={
                  language === 'th' ? 'คำบรรยาย Hero...' :
                  language === 'en' ? 'Hero Subtitle...' :
                  language === 'id' ? 'Subjudul Hero...' :
                  language === 'ms' ? 'Subtajuk Hero...' :
                  'العنوان الفرعي...'
                }
                rows={2}
              />
            </div>
            <div className="field-group">
              <label>
                {language === 'th' && '🇹🇭 หัวข้อหลัก (Main Title)'}
                {language === 'en' && '🇬🇧 Main Title'}
                {language === 'id' && '🇮🇩 Judul Utama'}
                {language === 'ms' && '🇲🇾 Tajuk Utama'}
                {language === 'ar' && '🇸🇦 العنوان الرئيسي'}
              </label>
              <input
                type="text"
                value={mainTitle || ''}
                onChange={(e) => updateField('mainTitle', e.target.value)}
                placeholder={
                  language === 'th' ? 'หัวข้อหลัก...' :
                  language === 'en' ? 'Main Title...' :
                  language === 'id' ? 'Judul Utama...' :
                  language === 'ms' ? 'Tajuk Utama...' :
                  'العنوان الرئيسي...'
                }
              />
            </div>
            <div className="field-group">
              <label>
                {language === 'th' && '🇹🇭 ข้อความปิดท้าย'}
                {language === 'en' && '🇬🇧 Closing'}
                {language === 'id' && '🇮🇩 Penutup'}
                {language === 'ms' && '🇲🇾 Penutup'}
                {language === 'ar' && '🇸🇦 الختام'}
              </label>
              <textarea
                value={closing || ''}
                onChange={(e) => updateField('closing', e.target.value)}
                placeholder={
                  language === 'th' ? 'ข้อความปิดท้าย...' :
                  language === 'en' ? 'Closing...' :
                  language === 'id' ? 'Penutup...' :
                  language === 'ms' ? 'Penutup...' :
                  'الختام...'
                }
                rows={2}
              />
            </div>
            <div className="field-group">
              <label>
                {language === 'th' && '🇹🇭 รูปภาพ'}
                {language === 'en' && '🇬🇧 Image'}
                {language === 'id' && '🇮🇩 Gambar'}
                {language === 'ms' && '🇲🇾 Imej'}
                {language === 'ar' && '🇸🇦 الصورة'}
              </label>
              <input
                type="text"
                value={activity?.image || ''}
                onChange={(e) => updateField('image', e.target.value)}
                placeholder="/images/activity.jpg"
              />
            </div>
            
            {/* Visible Toggle */}
            <div className="field-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={activity?.visible !== false}
                  onChange={(e) => updateField('visible', e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <span>
                  {language === 'th' && 'แสดงกิจกรรม'}
                  {language === 'en' && 'Show Activity'}
                  {language === 'id' && 'Tampilkan Aktivitas'}
                  {language === 'ms' && 'Tunjukkan Aktiviti'}
                  {language === 'ar' && 'إظهار النشاط'}
                </span>
              </label>
            </div>
          </div>

          {/* Rich Text Toolbar */}
          <div className="editor-toolbar">
            <button onClick={() => formatText('undo')} title="Undo"><Undo size={16} /></button>
            <button onClick={() => formatText('redo')} title="Redo"><Redo size={16} /></button>
            <div className="divider" />
            <button onClick={() => formatText('bold')} title="Bold"><Bold size={16} /></button>
            <button onClick={() => formatText('italic')} title="Italic"><Italic size={16} /></button>
            <button onClick={() => formatText('underline')} title="Underline"><Underline size={16} /></button>
            <button onClick={() => formatText('strikeThrough')} title="Strike"><Strikethrough size={16} /></button>
            <div className="divider" />
            <button onClick={() => formatText('formatBlock', '<h2>')} title="H2"><Heading1 size={16} /></button>
            <button onClick={() => formatText('formatBlock', '<h3>')} title="H3"><Heading2 size={16} /></button>
            <button onClick={() => formatText('formatBlock', '<h4>')} title="H4"><Heading3 size={16} /></button>
            <button onClick={() => formatText('formatBlock', '<p>')} title="Paragraph"><Type size={16} /></button>
            <div className="divider" />
            <button onClick={() => formatText('insertUnorderedList')} title="Bullet List"><List size={16} /></button>
            <button onClick={() => formatText('insertOrderedList')} title="Numbered List"><ListOrdered size={16} /></button>
            <button onClick={() => formatText('formatBlock', '<blockquote>')} title="Quote"><Quote size={16} /></button>
            <button onClick={() => formatText('formatBlock', '<pre>')} title="Code"><Code size={16} /></button>
            <div className="divider" />
            <button onClick={() => formatText('justifyLeft')} title="Align Left"><AlignLeft size={16} /></button>
            <button onClick={() => formatText('justifyCenter')} title="Center"><AlignCenter size={16} /></button>
            <button onClick={() => formatText('justifyRight')} title="Align Right"><AlignRight size={16} /></button>
            <div className="divider" />
            <button onClick={() => formatText('insertHorizontalRule')} title="Horizontal Rule"><Minus size={16} /></button>
            <button onClick={() => {
              const url = prompt('ใส่ URL:');
              if (url) formatText('createLink', url);
            }} title="Link"><LinkIcon size={16} /></button>
            <div className="upload-btn-wrapper">
              <input type="file" accept="image/*" onChange={insertImage} />
              <button title="Insert Image" disabled={isUploading}>
                {isUploading ? <RefreshCw size={16} className="spinning" /> : <Image size={16} />}
              </button>
            </div>
            <div className="divider" />
            <div className="color-picker-wrapper">
              <button title="Text Color"><Palette size={16} /></button>
              <div className="color-options">
                {['#000000', '#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#2563eb', '#7c3aed', '#db2777', '#ffffff'].map(color => (
                  <button 
                    key={color}
                    style={{ backgroundColor: color }}
                    onClick={() => formatText('foreColor', color)}
                  />
                ))}
              </div>
            </div>
            <button onClick={() => formatText('removeFormat')} title="Clear Format"><X size={16} /></button>
          </div>

          {/* Content Editor */}
          <div
            ref={editorRef}
            className="content-editor"
            contentEditable
            suppressContentEditableWarning={true}
            onInput={handleContentChange}
            onBlur={handleContentChange}
          />

          {/* Details Section */}
          <div className="field-group" style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #334155' }}>
            <label style={{ marginBottom: '12px', display: 'block' }}>รายละเอียด (Details)</label>
              <div style={{ 
                marginTop: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                {details.map((detail, index) => {
                  // แยก label และ value
                  const parts = detail.split(':');
                  const label = parts[0]?.trim() || '';
                  const value = parts.slice(1).join(':').trim() || detail;
                  
                  return (
                    <div key={index} style={{
                      background: '#1e293b',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      padding: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span style={{ 
                          fontSize: '12px', 
                          color: '#94a3b8',
                          fontWeight: '600'
                        }}>
                          การ์ด #{index + 1}
                        </span>
                        <button
                          onClick={() => removeDetail(index)}
                          style={{
                            background: '#dc2626',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            padding: '4px 8px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <Trash2 size={12} />
                          ลบ
                        </button>
                      </div>
                      <input
                        type="text"
                        value={detail}
                        onChange={(e) => updateDetail(index, e.target.value)}
                        placeholder="ชื่อรายละเอียด: ค่าที่ต้องการแสดง"
                        style={{
                          width: '100%',
                          padding: '10px',
                          background: '#0f172a',
                          border: '1px solid #334155',
                          borderRadius: '6px',
                          color: '#e2e8f0',
                          fontSize: '14px',
                          outline: 'none'
                        }}
                      />
                      <div style={{ 
                        fontSize: '11px', 
                        color: '#64748b',
                        marginTop: '4px',
                        padding: '8px',
                        background: '#0f172a',
                        borderRadius: '4px',
                        border: '1px dashed #334155'
                      }}>
                        💡 <strong>รูปแบบ:</strong> ใช้เครื่องหมาย <code style={{ color: '#10b981' }}>:</code> เพื่อแยกชื่อและค่า<br/>
                        <strong>ตัวอย่าง:</strong> <code style={{ color: '#10b981' }}>โครงการ: เติมฝัน แบ่งปันน้ำใจสู่เด็ก</code>
                      </div>
                    </div>
                  );
                })}
                <button
                  onClick={addDetail}
                  style={{
                    background: '#10b981',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    marginTop: '8px'
                  }}
                >
                  <Plus size={16} />
                  เพิ่มรายละเอียด
                </button>
                {details.length === 0 && (
                  <div style={{
                    textAlign: 'center',
                    padding: '24px',
                    background: '#1e293b',
                    border: '1px dashed #334155',
                    borderRadius: '8px',
                    color: '#94a3b8'
                  }}>
                    <p style={{ margin: 0 }}>ยังไม่มีรายละเอียด</p>
                    <p style={{ margin: '8px 0 0 0', fontSize: '12px' }}>คลิก "เพิ่มรายละเอียด" เพื่อเพิ่มการ์ดใหม่</p>
                  </div>
                )}
              </div>
          </div>
        </div>

        {/* Preview Panel */}
        <div className={`preview-panel ${previewMode}`}>
          <div className="preview-header">
            <div className="preview-header-left">
              <Eye size={16} />
              <span>Live Preview</span>
            </div>
            <div className="preview-header-right">
              <button 
                className="btn-refresh"
                onClick={() => setPreviewKey(prev => prev + 1)}
                title="รีเฟรช Preview"
              >
                <RefreshCw size={14} />
              </button>
              <a 
                href={getPreviewUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-open-new"
                title="เปิดในหน้าต่างใหม่"
              >
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
          <div className="preview-container">
            <iframe 
              key={previewKey}
              ref={previewRef}
              src={getPreviewUrl()}
              className="preview-iframe"
              title="Activity Preview"
              onLoad={() => {
                console.log('Iframe loaded:', getPreviewUrl());
                if (previewRef.current?.contentWindow) {
                  console.log('Iframe contentWindow available');
                }
              }}
              onError={(e) => {
                console.error('Iframe load error:', e);
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SocialActivityDetailEditor;

