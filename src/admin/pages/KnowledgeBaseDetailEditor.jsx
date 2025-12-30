/**
 * Knowledge Base Detail Editor
 * Happy MPM CMS
 * 
 * หน้าแก้ไขเนื้อหาบทความความรู้แบบเต็มรูปแบบ + Live Preview จากหน้าจริง
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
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
  Link,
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
import { getAllHomeContent, updateContent } from '../../lib/api/content';
import './ArticleDetailEditor.css';

// Detect public site port
const PUBLIC_PORTS = [3000, 5173, 8080];

const KnowledgeBaseDetailEditor = () => {
  const { articleId } = useParams();
  const navigate = useNavigate();
  const editorRef = useRef(null);
  const previewRef = useRef(null);
  const isEditorInitialized = useRef(false);
  const lastLanguage = useRef('th');

  const [article, setArticle] = useState(null);
  const [articles, setArticles] = useState([]);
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

  // Default articles (fallback)
  const defaultArticles = [
    {
      id: 1,
      slug: "basic-health",
      titleTh: "หมวดพื้นฐาน",
      titleEn: "Basic Health",
      categoryTh: "หมวดพื้นฐาน",
      categoryEn: "Basic Health",
      imagePath: "/images/newsection/1.webp",
      bgColor: "#C8E6FF",
      faqs: [
        {
          question: "สุขภาพที่ดีเริ่มต้นจากสิ่งใด?",
          questionEn: "What does good health start with?",
          answer: "สุขภาพที่ดีเริ่มต้นจากการมีนิสัยดี เช่น การนอนหลับพอเพียง การออกกำลังกายสม่ำเสมอ และการกินอาหารที่มีประโยชน์",
          answerEn: "Good health starts with good habits such as getting enough sleep, regular exercise, and eating nutritious food"
        }
      ],
      visible: true,
    },
  ];

  // Load article from CMS
  const loadArticle = useCallback(async () => {
    setIsLoading(true);
    try {
      const content = await getAllHomeContent();
      const articlesData = content['knowledge-base']?.articles || {};
      
      let parsed = [];
      if (articlesData) {
        if (typeof articlesData === 'string') {
          try {
            parsed = JSON.parse(articlesData);
          } catch (e) {
            console.warn('Failed to parse string:', e);
          }
        } else if (Array.isArray(articlesData)) {
          parsed = articlesData;
        } else if (typeof articlesData === 'object') {
          const val = articlesData.th || articlesData.en || articlesData;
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
        console.log('Using default articles');
        parsed = defaultArticles;
      }
      
      setArticles(parsed);
      
      // Try to find by ID or slug
      const targetId = parseInt(articleId);
      const found = parsed.find(a => 
        a.id === targetId || 
        a.id === articleId || 
        String(a.id) === String(articleId) ||
        a.slug === articleId
      );
      
      if (found) {
        setArticle(found);
      }
    } catch (error) {
      console.error('Error loading article:', error);
      setArticles(defaultArticles);
      const found = defaultArticles.find(a => a.id === parseInt(articleId) || a.slug === articleId);
      if (found) {
        setArticle(found);
      }
    } finally {
      setIsLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    loadArticle();
  }, [loadArticle]);

  // Send preview update to iframe
  const sendPreviewUpdate = useCallback((updatedArticle) => {
    if (previewRef.current?.contentWindow) {
      previewRef.current.contentWindow.postMessage({
        type: 'KNOWLEDGE_BASE_PREVIEW_UPDATE',
        article: updatedArticle,
        language: language
      }, '*');
    }
  }, [language]);

  // Update article field with live preview
  const updateField = useCallback((field, value) => {
    setArticle(prev => {
      const updated = { ...prev, [field]: value };
      setTimeout(() => sendPreviewUpdate(updated), 0);
      return updated;
    });
    setHasChanges(true);
  }, [sendPreviewUpdate]);

  // Add FAQ
  const addFAQ = () => {
    setArticle(prev => {
      const newFAQ = {
        question: language === 'th' ? 'คำถามใหม่' : 'New Question',
        questionEn: 'New Question',
        answer: language === 'th' ? 'คำตอบ' : 'Answer',
        answerEn: 'Answer'
      };
      return {
        ...prev,
        faqs: [...(prev.faqs || []), newFAQ]
      };
    });
    setHasChanges(true);
  };

  // Remove FAQ
  const removeFAQ = (index) => {
    setArticle(prev => {
      const newFAQs = [...(prev.faqs || [])];
      newFAQs.splice(index, 1);
      return { ...prev, faqs: newFAQs };
    });
    setHasChanges(true);
  };

  // Update FAQ
  const updateFAQ = (index, field, value) => {
    setArticle(prev => {
      const newFAQs = [...(prev.faqs || [])];
      newFAQs[index] = { ...newFAQs[index], [field]: value };
      return { ...prev, faqs: newFAQs };
    });
    setHasChanges(true);
  };

  // Save article
  const handleSave = async () => {
    if (!article) return;
    
    setIsSaving(true);
    setSaveStatus(null);

    try {
      const updatedArticles = articles.map(a => 
        a.id === article.id || a.slug === article.slug ? article : a
      );

      await updateContent('knowledge-base', 'articles', {
        th: JSON.stringify(updatedArticles),
        en: JSON.stringify(updatedArticles),
        type: 'json',
      });

      setArticles(updatedArticles);
      setSaveStatus('success');
      setHasChanges(false);
      
      setTimeout(() => {
        setPreviewKey(prev => prev + 1);
        setSaveStatus(null);
      }, 1000);
    } catch (error) {
      console.error('Save error:', error);
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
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
      const fileName = `knowledge-base/content/${Date.now()}.jpg`;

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

      alert(`รูปภาพอัปโหลดสำเร็จ: ${urlData.publicUrl}`);
    } catch (error) {
      console.error('Upload error:', error);
      alert('เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ');
    } finally {
      setIsUploading(false);
    }
  };

  // Load saved custom URL from localStorage
  useEffect(() => {
    const savedUrl = localStorage.getItem('knowledgeBaseEditorPreviewUrl');
    if (savedUrl) {
      setCustomPreviewUrl(savedUrl);
    }
  }, []);

  // Detect public site port
  useEffect(() => {
    const detectPort = async () => {
      // Check localStorage first
      const savedUrl = localStorage.getItem('knowledgeBaseEditorPreviewUrl');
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
    const slug = article?.slug || articleId;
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
    
    const path = `/knowledge-base/${slug}`;
    const query = `?preview=true&t=${previewKey}`;
    return `${baseUrl}${path}${query}`;
  };

  // Save custom URL
  const handleSaveUrl = () => {
    if (customPreviewUrl.trim()) {
      localStorage.setItem('knowledgeBaseEditorPreviewUrl', customPreviewUrl.trim());
      setPreviewKey(prev => prev + 1);
      setShowUrlInput(false);
    }
  };

  if (isLoading) {
    return (
      <div className="article-detail-editor loading">
        <RefreshCw size={32} className="spinning" />
        <p>กำลังโหลด...</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="article-detail-editor not-found">
        <h2>ไม่พบบทความ</h2>
        <p>ไม่พบบทความที่ต้องการแก้ไข</p>
        <button onClick={() => navigate('/live-editor')}>กลับไป Live Editor</button>
      </div>
    );
  }

  const title = language === 'th' ? article.titleTh || article.title : article.titleEn || article.title;
  const category = language === 'th' ? article.categoryTh || article.category : article.categoryEn || article.category;

  return (
    <div className="article-detail-editor">
      {/* Header */}
      <header className="editor-header">
        <div className="header-left">
          <button className="btn-back" onClick={() => navigate('/live-editor')}>
            <ArrowLeft size={20} />
            <span>กลับ</span>
          </button>
          <h1>แก้ไขบทความความรู้</h1>
        </div>
        <div className="header-center">
          {/* Language Toggle */}
          <div className="language-toggle">
            <button 
              className={language === 'th' ? 'active' : ''}
              onClick={() => setLanguage('th')}
            >
              🇹🇭 TH
            </button>
            <button 
              className={language === 'en' ? 'active' : ''}
              onClick={() => setLanguage('en')}
            >
              🇬🇧 EN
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
          {!showUrlInput && (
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
          )}

          {/* URL Input */}
          {showUrlInput && (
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
                  setCustomPreviewUrl(localStorage.getItem('knowledgeBaseEditorPreviewUrl') || '');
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

      <div className="editor-layout">
        {/* Editor Panel */}
        <div className="editor-panel">
          <div className="editor-fields">
            <div className="field-group">
              <label>Slug (URL)</label>
              <input
                type="text"
                value={article.slug || ''}
                onChange={(e) => updateField('slug', e.target.value)}
                placeholder="basic-health"
              />
            </div>

            <div className="field-group">
              <label>หัวข้อ (TH)</label>
              <input
                type="text"
                value={article.titleTh || ''}
                onChange={(e) => updateField('titleTh', e.target.value)}
                placeholder="หมวดพื้นฐาน"
              />
            </div>

            <div className="field-group">
              <label>Title (EN)</label>
              <input
                type="text"
                value={article.titleEn || ''}
                onChange={(e) => updateField('titleEn', e.target.value)}
                placeholder="Basic Health"
              />
            </div>

            <div className="field-group">
              <label>หมวดหมู่ (TH)</label>
              <input
                type="text"
                value={article.categoryTh || ''}
                onChange={(e) => updateField('categoryTh', e.target.value)}
                placeholder="หมวดพื้นฐาน"
              />
            </div>

            <div className="field-group">
              <label>Category (EN)</label>
              <input
                type="text"
                value={article.categoryEn || ''}
                onChange={(e) => updateField('categoryEn', e.target.value)}
                placeholder="Basic Health"
              />
            </div>

            <div className="field-group">
              <label>รูปภาพ</label>
              <input
                type="text"
                value={article.imagePath || ''}
                onChange={(e) => updateField('imagePath', e.target.value)}
                placeholder="/images/newsection/1.webp"
              />
            </div>

            <div className="field-group">
              <label>สีพื้นหลัง</label>
              <input
                type="color"
                value={article.bgColor || '#C8E6FF'}
                onChange={(e) => updateField('bgColor', e.target.value)}
              />
            </div>

            {/* FAQs Section */}
            <div className="field-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <label>คำถามและคำตอบ (FAQs)</label>
                <button 
                  onClick={addFAQ}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    background: '#1a4b8c',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  <Plus size={14} />
                  เพิ่ม FAQ
                </button>
              </div>

              {(article.faqs || []).map((faq, index) => (
                <div key={index} style={{
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '16px',
                  marginBottom: '12px',
                  background: '#f9f9f9'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <strong>FAQ #{index + 1}</strong>
                    <button
                      onClick={() => removeFAQ(index)}
                      style={{
                        background: '#ff4444',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        padding: '4px 8px',
                        cursor: 'pointer'
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  
                  <div style={{ marginBottom: '12px' }}>
                    <label>คำถาม (TH)</label>
                    <input
                      type="text"
                      value={faq.question || ''}
                      onChange={(e) => updateFAQ(index, 'question', e.target.value)}
                      placeholder="คำถาม"
                      style={{ width: '100%', padding: '8px', marginTop: '4px' }}
                    />
                  </div>
                  
                  <div style={{ marginBottom: '12px' }}>
                    <label>Question (EN)</label>
                    <input
                      type="text"
                      value={faq.questionEn || ''}
                      onChange={(e) => updateFAQ(index, 'questionEn', e.target.value)}
                      placeholder="Question"
                      style={{ width: '100%', padding: '8px', marginTop: '4px' }}
                    />
                  </div>
                  
                  <div style={{ marginBottom: '12px' }}>
                    <label>คำตอบ (TH)</label>
                    <textarea
                      value={faq.answer || ''}
                      onChange={(e) => updateFAQ(index, 'answer', e.target.value)}
                      placeholder="คำตอบ"
                      rows={3}
                      style={{ width: '100%', padding: '8px', marginTop: '4px' }}
                    />
                  </div>
                  
                  <div>
                    <label>Answer (EN)</label>
                    <textarea
                      value={faq.answerEn || ''}
                      onChange={(e) => updateFAQ(index, 'answerEn', e.target.value)}
                      placeholder="Answer"
                      rows={3}
                      style={{ width: '100%', padding: '8px', marginTop: '4px' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Preview Panel */}
        <div className={`preview-panel preview-${previewMode}`}>
          <div className="preview-header">
            <div className="preview-mode-switcher">
              <button 
                className={previewMode === 'desktop' ? 'active' : ''}
                onClick={() => setPreviewMode('desktop')}
                title="Desktop"
              >
                <Monitor size={16} />
                Desktop
              </button>
              <button 
                className={previewMode === 'tablet' ? 'active' : ''}
                onClick={() => setPreviewMode('tablet')}
                title="Tablet"
              >
                <Tablet size={16} />
                Tablet
              </button>
              <button 
                className={previewMode === 'mobile' ? 'active' : ''}
                onClick={() => setPreviewMode('mobile')}
                title="Mobile"
              >
                <Smartphone size={16} />
                Mobile
              </button>
            </div>
            <a 
              href={getPreviewUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-external"
            >
              <ExternalLink size={16} />
              เปิดในแท็บใหม่
            </a>
          </div>
          <div className="preview-container">
            <iframe
              ref={previewRef}
              key={previewKey}
              src={getPreviewUrl()}
              className="preview-iframe"
              title="Live Preview"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default KnowledgeBaseDetailEditor;

