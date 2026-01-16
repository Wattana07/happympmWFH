/**
 * Article Detail Editor
 * Happy MPM CMS
 * 
 * หน้าแก้ไขเนื้อหาบทความแบบเต็มรูปแบบ + Live Preview จากหน้าจริง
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
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { getAllHomeContent, updateContent } from '../../lib/api/content';
import './ArticleDetailEditor.css';

// Detect public site port
const PUBLIC_PORTS = [3000, 5173, 8080];

const ArticleDetailEditor = () => {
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
  const [previewKey, setPreviewKey] = useState(0); // For forcing iframe refresh
  const [, setEditorContent] = useState(''); // Separate state for editor display (only setter used)
  const [customPreviewUrl, setCustomPreviewUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);

  // Default articles (fallback)
  const defaultArticles = [
    {
      id: 1,
      title: "26 Years of Happy MPM",
      titleTh: "ครบรอบ 26 ปี Happy MPM",
      subtitle: "Celebrating decades of success and innovation",
      subtitleTh: "ฉลองความสำเร็จและนวัตกรรมตลอดหลายทศวรรษ",
      image: "/images/news-articles/26 years.jpg",
      date: "2024-05-29",
      category: "anniversary",
      author: "Happy MPM Team",
      readTime: "5 min",
      tags: ["Anniversary", "Company News"],
      summary: "Happy MPM celebrates 26 years of success.",
      summaryTh: "Happy MPM ฉลองครบรอบ 26 ปี",
      content: "<h2>26 Years of Excellence</h2><p>Happy MPM has been serving customers for 26 years...</p>",
      contentTh: "<h2>26 ปีแห่งความเป็นเลิศ</h2><p>Happy MPM ให้บริการลูกค้ามากว่า 26 ปี...</p>",
      featured: true,
      visible: true,
    },
    {
      id: 2,
      title: "Open House Event 2024",
      titleTh: "งาน Open House 2024",
      subtitle: "Join us for product showcases",
      subtitleTh: "ร่วมชมการนำเสนอสินค้า",
      image: "/images/news-articles/Open House.jpg",
      date: "2024-05-25",
      category: "events",
      author: "Marketing Team",
      readTime: "3 min",
      tags: ["Events"],
      summary: "Annual Open House event.",
      summaryTh: "งาน Open House ประจำปี",
      content: "<p>Join us for our annual Open House event...</p>",
      contentTh: "<p>ร่วมงาน Open House ประจำปี...</p>",
      featured: false,
      visible: true,
    },
  ];

  // Load saved custom URL from localStorage
  useEffect(() => {
    const savedUrl = localStorage.getItem('articleEditorPreviewUrl');
    if (savedUrl) {
      setCustomPreviewUrl(savedUrl);
    }
  }, []);

  // Detect public site port
  useEffect(() => {
    const detectPort = async () => {
      // Check localStorage first
      const savedUrl = localStorage.getItem('articleEditorPreviewUrl');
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
            mode: 'no-cors'
          });
          setPublicPort(port);
          console.log('Public site detected on port:', port);
          return;
        } catch (e) {
          // Try next port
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
    
    const path = `/news-article/${articleId}`;
    const query = `?lang=${language}&preview=true&t=${previewKey}`;
    const fullUrl = `${baseUrl}${path}${query}`;
    console.log('Article Preview URL:', fullUrl);
    return fullUrl;
  };

  // Save custom URL
  const handleSaveUrl = () => {
    if (customPreviewUrl.trim()) {
      localStorage.setItem('articleEditorPreviewUrl', customPreviewUrl.trim());
      setPreviewKey(prev => prev + 1);
      setShowUrlInput(false);
    }
  };

  // Load article data
  const loadArticle = useCallback(async () => {
    setIsLoading(true);
    try {
      const allContent = await getAllHomeContent();
      const articlesData = allContent['news-articles']?.articles;
      
      let parsed = [];
      
      if (articlesData) {
        if (typeof articlesData.th === 'string') {
          try {
            parsed = JSON.parse(articlesData.th);
          } catch (e) {
            console.warn('Failed to parse th:', e);
          }
        } else if (typeof articlesData === 'string') {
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
      
      const targetId = parseInt(articleId);
      const found = parsed.find(a => a.id === targetId || a.id === articleId || String(a.id) === String(articleId));
      
      if (found) {
        setArticle(found);
        // Set initial editor content
        setEditorContent(language === 'th' ? found.contentTh || '' : found.content || '');
      }
    } catch (error) {
      console.error('Error loading article:', error);
      setArticles(defaultArticles);
      const found = defaultArticles.find(a => a.id === parseInt(articleId));
      if (found) {
        setArticle(found);
        setEditorContent(language === 'th' ? found.contentTh || '' : found.content || '');
      }
    } finally {
      setIsLoading(false);
    }
  }, [articleId, language]);

  useEffect(() => {
    loadArticle();
  }, [loadArticle]);

  // Update editor content when language changes
  useEffect(() => {
    if (article && lastLanguage.current !== language) {
      const content = language === 'th' ? article.contentTh || '' : article.content || '';
      setEditorContent(content);
      
      // Update editor DOM directly
      if (editorRef.current) {
        editorRef.current.innerHTML = content;
      }
      
      lastLanguage.current = language;
      isEditorInitialized.current = false;
    }
  }, [language, article]);

  // Initialize editor content
  useEffect(() => {
    if (article && editorRef.current && !isEditorInitialized.current) {
      const content = language === 'th' ? article.contentTh || '' : article.content || '';
      editorRef.current.innerHTML = content;
      isEditorInitialized.current = true;
    }
  }, [article, language]);

  // Send preview update to iframe (defined first, used by other functions)
  const sendPreviewUpdate = useCallback((updatedArticle) => {
    if (previewRef.current?.contentWindow) {
      previewRef.current.contentWindow.postMessage({
        type: 'ARTICLE_PREVIEW_UPDATE',
        article: updatedArticle,
        language: language
      }, '*');
    }
  }, [language]);

  // Update article field with live preview
  const updateField = useCallback((field, value) => {
    setArticle(prev => {
      const updated = { ...prev, [field]: value };
      // Send to iframe for live preview
      setTimeout(() => sendPreviewUpdate(updated), 0);
      return updated;
    });
    setHasChanges(true);
  }, [sendPreviewUpdate]);

  // Handle content change - with real-time preview (without causing re-render of editor)
  const handleContentChange = useCallback(() => {
    if (editorRef.current) {
      const contentField = language === 'th' ? 'contentTh' : 'content';
      const newContent = editorRef.current.innerHTML;
      
      // Update editorContent for preview generation
      setEditorContent(newContent);
      
      // Update article state without triggering editor re-render
      setArticle(prev => {
        if (!prev) return prev;
        const updated = { ...prev, [contentField]: newContent };
        // Send to iframe for live preview
        setTimeout(() => sendPreviewUpdate(updated), 0);
        return updated;
      });
      setHasChanges(true);
    }
  }, [language, sendPreviewUpdate]);

  // Save article
  const handleSave = async () => {
    if (!article) return;
    
    setIsSaving(true);
    setSaveStatus(null);

    try {
      const updatedArticles = articles.map(a => 
        a.id === article.id ? article : a
      );

      await updateContent('news-articles', 'articles', {
        th: JSON.stringify(updatedArticles),
        en: JSON.stringify(updatedArticles),
        type: 'json',
      });

      setArticles(updatedArticles);
      setSaveStatus('success');
      setHasChanges(false);
      
      // Refresh preview after save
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
      const fileName = `news/content/${Date.now()}.jpg`;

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

      const imgHtml = `<img src="${urlData.publicUrl}" alt="Article image" style="max-width: 100%; border-radius: 8px; margin: 16px 0;" />`;
      document.execCommand('insertHTML', false, imgHtml);
      handleContentChange();
    } catch (error) {
      console.error('Upload error:', error);
      alert('อัพโหลดไม่สำเร็จ: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  // Refresh preview
  const refreshPreview = () => {
    setPreviewKey(prev => prev + 1);
  };

  // Send preview update when iframe loads
  useEffect(() => {
    const handleIframeLoad = () => {
      if (article && previewRef.current?.contentWindow) {
        // Wait a bit for the page to be ready
        setTimeout(() => {
          sendPreviewUpdate(article);
        }, 500);
      }
    };

    const iframe = previewRef.current;
    if (iframe) {
      iframe.addEventListener('load', handleIframeLoad);
      return () => iframe.removeEventListener('load', handleIframeLoad);
    }
  }, [article, previewKey, sendPreviewUpdate]);

  // Preview URL with preview mode flag (using getPreviewUrl function)

  // Generate inline preview HTML for real-time display
  const generatePreviewHTML = useCallback(() => {
    if (!article) return '';
    
    const content = language === 'th' ? article.contentTh : article.content;
    const title = language === 'th' ? article.titleTh : article.title;
    const subtitle = language === 'th' ? article.subtitleTh : article.subtitle;
    const summary = language === 'th' ? article.summaryTh : article.summary;
    
    return `
      <!DOCTYPE html>
      <html lang="${language}">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${title || 'Article Preview'}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            background: #fff;
            color: #333;
            line-height: 1.6;
          }
          .preview-banner {
            background: linear-gradient(90deg, #0043a8, #0066cc);
            color: white;
            text-align: center;
            padding: 8px 16px;
            font-size: 13px;
            font-weight: 600;
          }
          .hero {
            height: 300px;
            background: linear-gradient(135deg, #0043a8, #0066cc);
            position: relative;
            display: flex;
            align-items: flex-end;
            padding: 30px;
          }
          .hero img {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            opacity: 0.8;
          }
          .hero-content {
            position: relative;
            z-index: 1;
          }
          .back-btn {
            background: rgba(255,255,255,0.95);
            color: #0043a8;
            border: none;
            padding: 10px 20px;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
          }
          .container {
            max-width: 900px;
            margin: 0 auto;
            padding: 40px 20px;
          }
          .meta {
            display: flex;
            gap: 16px;
            margin-bottom: 20px;
            flex-wrap: wrap;
            align-items: center;
          }
          .category {
            background: #0043a8;
            color: white;
            padding: 4px 12px;
            border-radius: 16px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
          }
          .date, .read-time { color: #666; font-size: 14px; }
          h1 { 
            font-size: 32px; 
            color: #1a1a1a; 
            margin-bottom: 12px;
            line-height: 1.3;
          }
          .subtitle {
            font-size: 18px;
            color: #666;
            margin-bottom: 20px;
          }
          .author { color: #666; font-size: 14px; margin-bottom: 30px; }
          .content {
            font-size: 16px;
            line-height: 1.8;
          }
          .content h2 { font-size: 24px; margin: 30px 0 15px; color: #1a1a1a; }
          .content h3 { font-size: 20px; margin: 25px 0 12px; color: #1a1a1a; }
          .content p { margin-bottom: 16px; }
          .content ul, .content ol { margin: 16px 0 16px 24px; }
          .content li { margin-bottom: 8px; }
          .content img { max-width: 100%; border-radius: 8px; margin: 16px 0; }
          .content blockquote {
            border-left: 4px solid #0043a8;
            padding: 16px 20px;
            margin: 20px 0;
            background: #f5f5f5;
            font-style: italic;
          }
          .sidebar {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin-top: 30px;
          }
          .sidebar h3 {
            font-size: 14px;
            text-transform: uppercase;
            color: #1a1a1a;
            margin-bottom: 12px;
          }
          .sidebar p { font-size: 14px; color: #666; }
        </style>
      </head>
      <body>
        <div class="preview-banner">✏️ Live Preview - อัพเดตแบบ real-time</div>
        <div class="hero">
          <img src="${article.image || '/images/news-articles/placeholder.jpg'}" alt="${title}" onerror="this.style.display='none'" />
          <div class="hero-content">
            <button class="back-btn">← กลับ</button>
          </div>
        </div>
        <div class="container">
          <div class="meta">
            <span class="category">${article.category || 'News'}</span>
            <span class="date">${article.date || ''}</span>
            <span class="read-time">📖 ${article.readTime || '5 min'}</span>
          </div>
          <h1>${title || 'หัวข้อบทความ'}</h1>
          ${subtitle ? `<p class="subtitle">${subtitle}</p>` : ''}
          <p class="author">By ${article.author || 'Happy MPM Team'}</p>
          <div class="content">${content || '<p>เนื้อหาบทความ...</p>'}</div>
          <div class="sidebar">
            <h3>สรุป</h3>
            <p>${summary || 'สรุปเนื้อหา...'}</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }, [article, language]);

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
        <p>Article ID: {articleId}</p>
        <button onClick={() => navigate('/live-editor')}>
          <ArrowLeft size={18} /> กลับ
        </button>
      </div>
    );
  }

  return (
    <div className="article-detail-editor">
      {/* Header */}
      <header className="editor-header">
        <div className="header-left">
          <button className="btn-back" onClick={() => navigate('/live-editor')}>
            <ArrowLeft size={18} />
            <span>กลับ</span>
          </button>
          <h1>แก้ไขเนื้อหา: {language === 'th' ? article.titleTh : article.title}</h1>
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
                  setCustomPreviewUrl(localStorage.getItem('articleEditorPreviewUrl') || '');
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

      {/* Main Content */}
      <div className="editor-main">
        {/* Editor Panel */}
        <div className="editor-panel">
          {/* Summary Fields */}
          <div className="summary-fields">
            <div className="field-group">
              <label>{language === 'th' ? '🇹🇭 หัวข้อรอง' : '🇬🇧 Subtitle'}</label>
              <input
                type="text"
                value={language === 'th' ? article.subtitleTh || '' : article.subtitle || ''}
                onChange={(e) => updateField(language === 'th' ? 'subtitleTh' : 'subtitle', e.target.value)}
                placeholder={language === 'th' ? 'หัวข้อรอง...' : 'Subtitle...'}
              />
            </div>
            <div className="field-group">
              <label>{language === 'th' ? '🇹🇭 สรุป' : '🇬🇧 Summary'}</label>
              <textarea
                value={language === 'th' ? article.summaryTh || '' : article.summary || ''}
                onChange={(e) => updateField(language === 'th' ? 'summaryTh' : 'summary', e.target.value)}
                placeholder={language === 'th' ? 'สรุปเนื้อหา...' : 'Summary...'}
                rows={2}
              />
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

          {/* Content Editor - using ref for content to prevent cursor jump */}
          <div
            ref={editorRef}
            className="content-editor"
            contentEditable
            suppressContentEditableWarning={true}
            onInput={handleContentChange}
            onBlur={handleContentChange}
          />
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
                onClick={refreshPreview}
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
              title="Article Preview"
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

export default ArticleDetailEditor;
