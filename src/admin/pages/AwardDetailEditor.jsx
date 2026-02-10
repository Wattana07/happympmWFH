/**
 * Award Detail Editor
 * Happy MPM CMS
 * 
 * หน้าแก้ไขเนื้อหารางวัลแบบเต็มรูปแบบ + Live Preview (แบบเดียวกับ Article Detail Editor เป๊ะๆ)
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
import { getSectionContent, updateContent } from '../../lib/api/content';
import './AwardDetailEditor.css';

// Detect public site port - try current origin first, then common dev ports
const PUBLIC_PORTS = [3000, 5173, 5174, 8080, 4173];

const AwardDetailEditor = () => {
  const { awardId } = useParams();
  const navigate = useNavigate();
  const editorRef = useRef(null);
  const previewRef = useRef(null);
  const isEditorInitialized = useRef(false);
  const lastLanguage = useRef('th');

  const [award, setAward] = useState(null);
  const [awards, setAwards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [language, setLanguage] = useState('th');
  const [previewMode, setPreviewMode] = useState('desktop');
  const [isUploading, setIsUploading] = useState(false);
  const [publicPort, setPublicPort] = useState(3000);
  const [previewKey, setPreviewKey] = useState(0);
  const [customPreviewUrl, setCustomPreviewUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  const isStandalone = process.env.REACT_APP_MODE === 'admin';
  const basePath = isStandalone ? '' : '/admin';

  // Load saved custom URL from localStorage
  useEffect(() => {
    const savedUrl = localStorage.getItem('awardEditorPreviewUrl');
    if (savedUrl) {
      setCustomPreviewUrl(savedUrl);
    }
  }, []);

  // Detect public site port - use current origin or saved URL
  useEffect(() => {
    const detectPort = async () => {
      // 1. Check saved URL first
      const savedUrl = localStorage.getItem('awardEditorPreviewUrl');
      if (savedUrl) {
        try {
          const url = new URL(savedUrl);
          if (url.port) {
            setPublicPort(parseInt(url.port));
          }
          setCustomPreviewUrl(savedUrl);
          console.log('Using saved preview URL:', savedUrl);
        } catch (e) {
          // Invalid URL, continue with detection
        }
        return;
      }

      // 2. Try current window's origin (works if admin and public are same server)
      const currentPort = window.location.port ? parseInt(window.location.port) : 80;
      const currentOrigin = window.location.origin;
      
      // If running on a typical dev port, use it
      if (PUBLIC_PORTS.includes(currentPort) || currentPort === 80 || currentPort === 443) {
        try {
          const testUrl = `${currentOrigin}/awards`;
          const response = await fetch(testUrl, { method: 'HEAD', mode: 'no-cors' });
          setPublicPort(currentPort || 3000);
          console.log('Using current origin for preview:', currentOrigin);
          return;
        } catch (e) {
          // Current origin doesn't work, try other ports
        }
      }

      // 3. Try common dev ports
      for (const port of PUBLIC_PORTS) {
        if (port === currentPort) continue; // Skip current port, already tried
        try {
          await fetch(`http://localhost:${port}`, { 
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
      
      // Default to 3000 if nothing found
      console.log('No public site detected, defaulting to port 3000');
    };
    detectPort();
  }, []);

  // Get preview URL
  const getPreviewUrl = () => {
    let baseUrl;
    if (customPreviewUrl) {
      try {
        const url = new URL(customPreviewUrl);
        baseUrl = url.origin;
      } catch (e) {
        baseUrl = customPreviewUrl.replace(/\/+$/, '');
      }
    } else {
      // If running in combined mode (not standalone), use current origin
      // This allows preview to work when admin and public site are on same server
      if (!isStandalone && window.location.origin) {
        baseUrl = window.location.origin;
      } else {
        baseUrl = `http://localhost:${publicPort}`;
      }
    }
    
    const path = `/awards/${awardId}`;
    const query = `?lang=${language}&preview=true&t=${previewKey}`;
    const fullUrl = `${baseUrl}${path}${query}`;
    return fullUrl;
  };

  // Save custom URL
  const handleSaveUrl = () => {
    if (customPreviewUrl.trim()) {
      localStorage.setItem('awardEditorPreviewUrl', customPreviewUrl.trim());
      setPreviewKey(prev => prev + 1);
      setShowUrlInput(false);
    }
  };

  // Load award data
  const loadAward = useCallback(async () => {
    setIsLoading(true);
    try {
      const section = await getSectionContent('awards');
      const listRaw = section?.list?.th ?? section?.list?.en ?? '[]';
      
      let parsed = [];
      try {
        parsed = JSON.parse(listRaw);
      } catch (e) {
        console.warn('Error parsing awards list:', e);
      }

      setAwards(Array.isArray(parsed) ? parsed : []);

      const targetId = parseInt(awardId, 10);
      const found = parsed.find(a => (a.id || 0) === targetId);
      
      if (found) {
        // Ensure all fields exist
        setAward({
          id: found.id,
          title: found.title || found.title_en || found.title_th || '',
          title_th: found.title_th || found.title || '',
          title_en: found.title_en || found.title || '',
          subtitle_th: found.subtitle_th || '',
          subtitle_en: found.subtitle_en || '',
          desc_th: found.desc_th || '',
          desc_en: found.desc_en || '',
          content_th: found.content_th || '',
          content_en: found.content_en || '',
          image: found.image_url || found.image || '/images/about.jpg',
          date: found.date || new Date().toISOString().split('T')[0],
          category: found.category || 'other',
          tag_th: found.tag_th || '',
          tag_en: found.tag_en || '',
          featured: found.featured || false,
          visible: found.visible !== false,
        });
      } else {
        setAward(null);
      }
    } catch (error) {
      console.error('Load award error:', error);
      setAward(null);
      setAwards([]);
    } finally {
      setIsLoading(false);
    }
  }, [awardId]);

  useEffect(() => {
    loadAward();
  }, [loadAward]);

  // Initialize editor content when award loads or language changes
  useEffect(() => {
    if (award && editorRef.current) {
      const contentField = language === 'th' ? 'content_th' : 'content_en';
      const content = award[contentField] || '';
      
      // Only update if language changed or first initialization
      if (!isEditorInitialized.current || lastLanguage.current !== language) {
        editorRef.current.innerHTML = content;
        isEditorInitialized.current = true;
        lastLanguage.current = language;
      }
    }
  }, [award, language]);

  // Update field
  const updateField = (field, value) => {
    setAward(prev => {
      if (!prev) return null;
      return { ...prev, [field]: value };
    });
    setHasChanges(true);
  };

  // Send preview update to iframe
  const sendPreviewUpdate = useCallback((data) => {
    if (previewRef.current?.contentWindow) {
      previewRef.current.contentWindow.postMessage({
        type: 'CMS_PREVIEW_UPDATE',
        data: { ...data, previewMode: true }
      }, '*');
    }
  }, []);

  // Handle content change in rich text editor
  const handleContentChange = useCallback(() => {
    if (editorRef.current) {
      const newContent = editorRef.current.innerHTML;
      const contentField = language === 'th' ? 'content_th' : 'content_en';
      
      setAward(prev => {
        if (!prev) return null;
        const updated = { ...prev, [contentField]: newContent };
        setTimeout(() => sendPreviewUpdate(updated), 0);
        return updated;
      });
      setHasChanges(true);
    }
  }, [language, sendPreviewUpdate]);

  // Save award
  const handleSave = async () => {
    if (!award) return;
    
    setIsSaving(true);
    setSaveStatus(null);

    try {
      const updatedAwards = awards.map(a => 
        (a.id || 0) === (award.id || 0) ? {
          ...a,
          ...award,
          image_url: award.image,
        } : a
      );

      const jsonData = JSON.stringify(updatedAwards);
      await updateContent('awards', 'list', {
        th: jsonData,
        en: jsonData,
        id: jsonData,
        ms: jsonData,
        ar: jsonData,
        type: 'json',
      });

      console.log('✅ Award saved to database');
      
      setAwards(updatedAwards);
      setSaveStatus('success');
      setHasChanges(false);
      
      // Broadcast refresh to preview iframe
      if (previewRef.current?.contentWindow) {
        previewRef.current.contentWindow.postMessage({ type: 'CMS_REFRESH_AWARDS' }, '*');
      }
      
      // Broadcast to parent window (if in iframe)
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'CMS_REFRESH_AWARDS' }, '*');
      }
      
      setTimeout(() => {
        setPreviewKey(prev => prev + 1);
        setSaveStatus(null);
      }, 1000);
    } catch (error) {
      console.error('❌ Save error:', error);
      setSaveStatus('error');
      alert('เกิดข้อผิดพลาดในการบันทึก: ' + error.message);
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
      const fileName = `awards/content/${Date.now()}.jpg`;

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

      const imgHtml = `<img src="${urlData.publicUrl}" alt="Award image" style="max-width: 100%; border-radius: 8px; margin: 16px 0;" />`;
      document.execCommand('insertHTML', false, imgHtml);
      handleContentChange();
    } catch (error) {
      console.error('Upload error:', error);
      alert('อัพโหลดไม่สำเร็จ: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  // Upload cover image
  const handleCoverImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      const compressedFile = await compressImage(file, 1200, 0.85);
      const fileName = `awards/covers/${Date.now()}.jpg`;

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

      updateField('image', urlData.publicUrl);
    } catch (error) {
      console.error('Cover upload error:', error);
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
      if (award && previewRef.current?.contentWindow) {
        setTimeout(() => {
          sendPreviewUpdate(award);
        }, 500);
      }
    };

    const iframe = previewRef.current;
    if (iframe) {
      iframe.addEventListener('load', handleIframeLoad);
      return () => iframe.removeEventListener('load', handleIframeLoad);
    }
  }, [award, previewKey, sendPreviewUpdate]);

  if (isLoading) {
    return (
      <div className="award-detail-editor loading">
        <RefreshCw size={32} className="spinning" />
        <p>กำลังโหลด...</p>
      </div>
    );
  }

  if (!award) {
    return (
      <div className="award-detail-editor not-found">
        <h2>ไม่พบรางวัล</h2>
        <p>Award ID: {awardId}</p>
        <button onClick={() => navigate(`${basePath}/awards`)}>
          <ArrowLeft size={18} /> กลับ
        </button>
      </div>
    );
  }

  return (
    <div className="award-detail-editor">
      {/* Header */}
      <header className="editor-header">
        <div className="header-left">
          <button className="btn-back" onClick={() => navigate(`${basePath}/awards`)}>
            <ArrowLeft size={18} />
            <span>กลับ</span>
          </button>
          <h1>แก้ไขรางวัล: {language === 'th' ? award.title_th : award.title_en}</h1>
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
                  setCustomPreviewUrl(localStorage.getItem('awardEditorPreviewUrl') || '');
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
          {/* Cover Image */}
          <div className="cover-image-section">
            <label>รูปภาพปก</label>
            <div className="cover-image-preview">
              <img src={award.image} alt="Cover" onError={(e) => { e.target.src = '/images/about.jpg'; }} />
              <div className="cover-image-overlay">
                <input type="file" accept="image/*" onChange={handleCoverImageUpload} />
                <span>{isUploading ? 'กำลังอัพโหลด...' : 'เปลี่ยนรูป'}</span>
              </div>
            </div>
            <input
              type="text"
              value={award.image || ''}
              onChange={(e) => updateField('image', e.target.value)}
              placeholder="URL รูปภาพ"
              className="cover-url-input"
            />
          </div>

          {/* Summary Fields */}
          <div className="summary-fields">
            <div className="field-group">
              <label>{language === 'th' ? '🇹🇭 หัวข้อรอง / สโลแกน' : '🇬🇧 Subtitle / Slogan'}</label>
              <input
                type="text"
                value={language === 'th' ? award.subtitle_th || '' : award.subtitle_en || ''}
                onChange={(e) => updateField(language === 'th' ? 'subtitle_th' : 'subtitle_en', e.target.value)}
                placeholder={language === 'th' ? 'หัวข้อรอง...' : 'Subtitle...'}
              />
            </div>
            <div className="field-group">
              <label>{language === 'th' ? '🇹🇭 คำบรรยาย / สรุป' : '🇬🇧 Description / Summary'}</label>
              <textarea
                value={language === 'th' ? award.desc_th || '' : award.desc_en || ''}
                onChange={(e) => updateField(language === 'th' ? 'desc_th' : 'desc_en', e.target.value)}
                placeholder={language === 'th' ? 'คำบรรยายรางวัล...' : 'Award description...'}
                rows={2}
              />
            </div>
            <div className="field-row">
              <div className="field-group half">
                <label>{language === 'th' ? '🇹🇭 แท็ก / ป้าย' : '🇬🇧 Tag / Badge'}</label>
                <input
                  type="text"
                  value={language === 'th' ? award.tag_th || '' : award.tag_en || ''}
                  onChange={(e) => updateField(language === 'th' ? 'tag_th' : 'tag_en', e.target.value)}
                  placeholder={language === 'th' ? 'เช่น CH สวิตเซอร์แลนด์' : 'e.g. CH Switzerland'}
                />
              </div>
              <div className="field-group half">
                <label>📅 วันที่</label>
                <input
                  type="date"
                  value={award.date || ''}
                  onChange={(e) => updateField('date', e.target.value)}
                />
              </div>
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
              <span style={{ fontSize: '11px', color: '#64748b', marginLeft: '8px' }}>
                ({getPreviewUrl().split('?')[0]})
              </span>
            </div>
            <div className="preview-header-right">
              <button 
                className="btn-refresh"
                onClick={() => {
                  setPreviewError(false);
                  refreshPreview();
                }}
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
            {previewError ? (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                minHeight: '400px',
                color: '#94a3b8',
                textAlign: 'center',
                padding: '40px',
                background: '#1e293b',
                borderRadius: '12px',
              }}>
                <Eye size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                <h3 style={{ margin: '0 0 12px', color: '#e2e8f0' }}>ไม่สามารถโหลด Preview ได้</h3>
                <p style={{ margin: '0 0 20px', fontSize: '14px' }}>
                  กรุณาตรวจสอบว่าหน้าบ้านกำลังทำงานอยู่<br />
                  หรือกดปุ่ม "ตั้งค่า URL" เพื่อระบุ URL ของหน้าบ้าน
                </p>
                <p style={{ margin: '0 0 16px', fontSize: '13px', color: '#64748b' }}>
                  URL ปัจจุบัน: <code style={{ background: '#0f172a', padding: '4px 8px', borderRadius: '4px' }}>{getPreviewUrl()}</code>
                </p>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button
                    onClick={() => setShowUrlInput(true)}
                    style={{
                      padding: '10px 20px',
                      background: '#3b82f6',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600',
                    }}
                  >
                    ตั้งค่า URL
                  </button>
                  <button
                    onClick={() => {
                      setPreviewError(false);
                      refreshPreview();
                    }}
                    style={{
                      padding: '10px 20px',
                      background: '#334155',
                      color: '#e2e8f0',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    ลองใหม่
                  </button>
                </div>
              </div>
            ) : (
              <iframe 
                key={previewKey}
                ref={previewRef}
                src={getPreviewUrl()}
                className="preview-iframe"
                title="Award Preview"
                onLoad={() => {
                  console.log('✅ Iframe loaded:', getPreviewUrl());
                  setPreviewError(false);
                  if (previewRef.current?.contentWindow) {
                    console.log('Iframe contentWindow available');
                  }
                }}
                onError={(e) => {
                  console.error('❌ Iframe load error:', e);
                  setPreviewError(true);
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AwardDetailEditor;
