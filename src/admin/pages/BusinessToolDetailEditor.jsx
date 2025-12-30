/**
 * Business Tool Detail Editor
 * Happy MPM CMS
 * 
 * หน้าแก้ไขเนื้อหาเครื่องมือธุรกิจแบบเต็มรูปแบบ + Live Preview จากหน้าจริง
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

const BusinessToolDetailEditor = () => {
  const { toolId } = useParams();
  const navigate = useNavigate();
  const previewRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);

  const [tool, setTool] = useState(null);
  const [tools, setTools] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [language, setLanguage] = useState('th');
  const [previewMode, setPreviewMode] = useState('desktop');
  const [publicPort, setPublicPort] = useState(3000);
  const [previewKey, setPreviewKey] = useState(0);
  const [customPreviewUrl, setCustomPreviewUrl] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);

  // Default tools (fallback)
  const defaultTools = [
    {
      id: 1,
      title: "",
      titleTh: "",
      shortTitle: "",
      shortTitleTh: "",
      description: "",
      descriptionTh: "",
      fullDescription: "",
      fullDescriptionTh: "",
      features: [],
      color: "#0043a8",
      icon: "",
      images: [],
      visible: true,
    },
    {
      id: 2,
      title: "Global Marketplace Platform",
      titleTh: "แพลตฟอร์มตลาดโลก",
      shortTitle: "Global Market",
      shortTitleTh: "ตลาดโลก",
      description: "Businessmen who wish to do online marketing correctly",
      descriptionTh: "นักธุรกิจที่ต้องการทำการตลาดออนไลน์อย่างถูกต้อง",
      fullDescription: "Official permission must be obtained from HappyMPM Co., Ltd. only, and the \"HOB\" Happy Online Business Card must be displayed at all sales channels. Violators are considered to have violated the company's regulations and will be subject to punishment according to CBPM regulations, with the highest penalty being revocation of membership status. Applications can be submitted and the test taken at Line@HappySmiles.",
      fullDescriptionTh: "ต้องได้รับอนุญาตอย่างเป็นทางการจาก HappyMPM Co., Ltd. เท่านั้น และต้องแสดง \"HOB\" Happy Online Business Card ในช่องทางการขายทั้งหมด ผู้ละเมิดจะถือว่าละเมิดกฎระเบียบของบริษัทและจะถูกลงโทษตามกฎระเบียบ CBPM โดยโทษสูงสุดคือการเพิกถอนสถานะสมาชิก สามารถส่งใบสมัครและทำการทดสอบได้ที่ Line@HappySmiles",
      features: [],
      color: "#0089c8",
      icon: "🌍",
      images: [],
      visible: true,
    },
  ];

  // Load tool from CMS
  const loadTool = useCallback(async () => {
    setIsLoading(true);
    try {
      const content = await getAllHomeContent();
      const toolsData = content['business-tools']?.tools || {};
      
      let parsed = [];
      if (toolsData) {
        if (typeof toolsData === 'string') {
          try {
            parsed = JSON.parse(toolsData);
          } catch (e) {
            console.warn('Failed to parse string:', e);
          }
        } else if (Array.isArray(toolsData)) {
          parsed = toolsData;
        } else if (typeof toolsData === 'object') {
          const val = toolsData.th || toolsData.en || toolsData;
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
        console.log('Using default tools');
        parsed = defaultTools;
      }
      
      setTools(parsed);
      
      const targetId = parseInt(toolId);
      const found = parsed.find(t => 
        t.id === targetId || 
        t.id === toolId || 
        String(t.id) === String(toolId)
      );
      
      if (found) {
        setTool(found);
      }
    } catch (error) {
      console.error('Error loading tool:', error);
      setTools(defaultTools);
      const found = defaultTools.find(t => t.id === parseInt(toolId));
      if (found) {
        setTool(found);
      }
    } finally {
      setIsLoading(false);
    }
  }, [toolId]);

  useEffect(() => {
    loadTool();
  }, [loadTool]);

  // Send preview update to iframe
  const sendPreviewUpdate = useCallback((updatedTool) => {
    if (previewRef.current?.contentWindow) {
      previewRef.current.contentWindow.postMessage({
        type: 'BUSINESS_TOOL_PREVIEW_UPDATE',
        tool: updatedTool,
        language: language
      }, '*');
    }
  }, [language]);

  // Update tool field with live preview
  const updateField = useCallback((field, value) => {
    setTool(prev => {
      const updated = { ...prev, [field]: value };
      setTimeout(() => sendPreviewUpdate(updated), 0);
      return updated;
    });
    setHasChanges(true);
  }, [sendPreviewUpdate]);

  // Add image
  const addImage = () => {
    setTool(prev => ({
      ...prev,
      images: [...(prev.images || []), '']
    }));
    setHasChanges(true);
  };

  // Remove image
  const removeImage = (index) => {
    setTool(prev => {
      const newImages = [...(prev.images || [])];
      newImages.splice(index, 1);
      return { ...prev, images: newImages };
    });
    setHasChanges(true);
  };

  // Update image
  const updateImage = (index, value) => {
    setTool(prev => {
      const newImages = [...(prev.images || [])];
      newImages[index] = value;
      return { ...prev, images: newImages };
    });
    setHasChanges(true);
  };

  // Add feature
  const addFeature = () => {
    setTool(prev => ({
      ...prev,
      features: [...(prev.features || []), '']
    }));
    setHasChanges(true);
  };

  // Remove feature
  const removeFeature = (index) => {
    setTool(prev => {
      const newFeatures = [...(prev.features || [])];
      newFeatures.splice(index, 1);
      return { ...prev, features: newFeatures };
    });
    setHasChanges(true);
  };

  // Update feature
  const updateFeature = (index, value) => {
    setTool(prev => {
      const newFeatures = [...(prev.features || [])];
      newFeatures[index] = value;
      return { ...prev, features: newFeatures };
    });
    setHasChanges(true);
  };

  // Save tool
  const handleSave = async () => {
    if (!tool) return;
    
    setIsSaving(true);
    setSaveStatus(null);

    try {
      const updatedTools = tools.map(t => 
        t.id === tool.id ? tool : t
      );

      await updateContent('business-tools', 'tools', {
        th: JSON.stringify(updatedTools),
        en: JSON.stringify(updatedTools),
        type: 'json',
      });

      setTools(updatedTools);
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

  // Upload image
  const uploadImage = async (e, index) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      const compressedFile = await compressImage(file, 800, 0.8);
      const fileName = `business-tools/tool-${toolId}/image-${Date.now()}.jpg`;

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

      updateImage(index, urlData.publicUrl);
    } catch (error) {
      console.error('Upload error:', error);
      alert('เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ');
    } finally {
      setIsUploading(false);
    }
  };

  // Load saved custom URL from localStorage
  useEffect(() => {
    const savedUrl = localStorage.getItem('businessToolEditorPreviewUrl');
    if (savedUrl) {
      setCustomPreviewUrl(savedUrl);
    }
  }, []);

  // Detect public site port
  useEffect(() => {
    const detectPort = async () => {
      // Check localStorage first
      const savedUrl = localStorage.getItem('businessToolEditorPreviewUrl');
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
    
    const path = `/business-tool/${toolId}`;
    const query = `?preview=true&t=${previewKey}`;
    return `${baseUrl}${path}${query}`;
  };

  // Save custom URL
  const handleSaveUrl = () => {
    if (customPreviewUrl.trim()) {
      localStorage.setItem('businessToolEditorPreviewUrl', customPreviewUrl.trim());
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

  if (!tool) {
    return (
      <div className="article-detail-editor not-found">
        <h2>ไม่พบเครื่องมือ</h2>
        <p>ไม่พบเครื่องมือที่ต้องการแก้ไข</p>
        <button onClick={() => navigate('/live-editor')}>กลับไป Live Editor</button>
      </div>
    );
  }

  const title = language === 'th' ? tool.titleTh || tool.title : tool.title;
  const shortTitle = language === 'th' ? tool.shortTitleTh || tool.shortTitle : tool.shortTitle;
  const description = language === 'th' ? tool.descriptionTh || tool.description : tool.description;
  const fullDescription = language === 'th' ? tool.fullDescriptionTh || tool.fullDescription : tool.fullDescription;

  return (
    <div className="article-detail-editor">
      {/* Header */}
      <header className="editor-header">
        <div className="header-left">
          <button className="btn-back" onClick={() => navigate('/live-editor')}>
            <ArrowLeft size={20} />
            <span>กลับ</span>
          </button>
          <h1>แก้ไขเครื่องมือธุรกิจ</h1>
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
                  setCustomPreviewUrl(localStorage.getItem('businessToolEditorPreviewUrl') || '');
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
              <label>หัวข้อหลัก (TH)</label>
              <input
                type="text"
                value={tool.titleTh || ''}
                onChange={(e) => updateField('titleTh', e.target.value)}
                placeholder="หัวข้อหลัก"
              />
            </div>

            <div className="field-group">
              <label>Title (EN)</label>
              <input
                type="text"
                value={tool.title || ''}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="Title"
              />
            </div>

            <div className="field-group">
              <label>หัวข้อสั้น (TH)</label>
              <input
                type="text"
                value={tool.shortTitleTh || ''}
                onChange={(e) => updateField('shortTitleTh', e.target.value)}
                placeholder="หัวข้อสั้น"
              />
            </div>

            <div className="field-group">
              <label>Short Title (EN)</label>
              <input
                type="text"
                value={tool.shortTitle || ''}
                onChange={(e) => updateField('shortTitle', e.target.value)}
                placeholder="Short Title"
              />
            </div>

            <div className="field-group">
              <label>คำอธิบาย (TH)</label>
              <textarea
                value={tool.descriptionTh || ''}
                onChange={(e) => updateField('descriptionTh', e.target.value)}
                placeholder="คำอธิบาย"
                rows={2}
              />
            </div>

            <div className="field-group">
              <label>Description (EN)</label>
              <textarea
                value={tool.description || ''}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Description"
                rows={2}
              />
            </div>

            <div className="field-group">
              <label>คำอธิบายเต็ม (TH)</label>
              <textarea
                value={tool.fullDescriptionTh || ''}
                onChange={(e) => updateField('fullDescriptionTh', e.target.value)}
                placeholder="คำอธิบายเต็ม"
                rows={4}
              />
            </div>

            <div className="field-group">
              <label>Full Description (EN)</label>
              <textarea
                value={tool.fullDescription || ''}
                onChange={(e) => updateField('fullDescription', e.target.value)}
                placeholder="Full Description"
                rows={4}
              />
            </div>

            <div className="field-group">
              <label>สี</label>
              <input
                type="color"
                value={tool.color || '#0043a8'}
                onChange={(e) => updateField('color', e.target.value)}
              />
            </div>

            <div className="field-group">
              <label>ไอคอน (Emoji)</label>
              <input
                type="text"
                value={tool.icon || ''}
                onChange={(e) => updateField('icon', e.target.value)}
                placeholder="🌍"
              />
            </div>

            {/* Features Section */}
            <div className="field-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <label>Features</label>
                <button 
                  onClick={addFeature}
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
                  เพิ่ม Feature
                </button>
              </div>

              {(tool.features || []).map((feature, index) => (
                <div key={index} style={{
                  display: 'flex',
                  gap: '8px',
                  marginBottom: '8px',
                  alignItems: 'center'
                }}>
                  <input
                    type="text"
                    value={feature}
                    onChange={(e) => updateFeature(index, e.target.value)}
                    placeholder="Feature"
                    style={{ flex: 1, padding: '8px' }}
                  />
                  <button
                    onClick={() => removeFeature(index)}
                    style={{
                      background: '#ff4444',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '8px 12px',
                      cursor: 'pointer'
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            {/* Images Section */}
            <div className="field-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <label>รูปภาพ</label>
                <button 
                  onClick={addImage}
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
                  เพิ่มรูปภาพ
                </button>
              </div>

              {(tool.images || []).map((image, index) => (
                <div key={index} style={{
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  padding: '12px',
                  marginBottom: '12px',
                  background: '#f9f9f9'
                }}>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <input
                      type="text"
                      value={image}
                      onChange={(e) => updateImage(index, e.target.value)}
                      placeholder="/images/join-business/tool-1/image-1.jpg"
                      style={{ flex: 1, padding: '8px' }}
                    />
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '8px 12px',
                      background: '#1a4b8c',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '13px'
                    }}>
                      <Image size={14} />
                      อัปโหลด
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={(e) => uploadImage(e, index)} 
                        style={{ display: 'none' }} 
                      />
                    </label>
                    <button
                      onClick={() => removeImage(index)}
                      style={{
                        background: '#ff4444',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '4px',
                        padding: '8px 12px',
                        cursor: 'pointer'
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  {image && (
                    <img 
                      src={image} 
                      alt={`Tool ${index + 1}`}
                      style={{ 
                        maxWidth: '100%', 
                        maxHeight: '200px', 
                        borderRadius: '4px',
                        marginTop: '8px'
                      }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Special Options */}
            <div className="field-group">
              <label>
                <input
                  type="checkbox"
                  checked={tool.isPdf || false}
                  onChange={(e) => updateField('isPdf', e.target.checked)}
                />
                เป็น PDF
              </label>
            </div>

            {tool.isPdf && (
              <div className="field-group">
                <label>PDF URL</label>
                <input
                  type="text"
                  value={tool.pdfUrl || ''}
                  onChange={(e) => updateField('pdfUrl', e.target.value)}
                  placeholder="/images/join-business/tool-5/1.pdf"
                />
              </div>
            )}

            <div className="field-group">
              <label>
                <input
                  type="checkbox"
                  checked={tool.isLink || false}
                  onChange={(e) => updateField('isLink', e.target.checked)}
                />
                เป็นลิงก์ภายนอก
              </label>
            </div>

            {tool.isLink && (
              <div className="field-group">
                <label>Link URL</label>
                <input
                  type="text"
                  value={tool.linkUrl || ''}
                  onChange={(e) => updateField('linkUrl', e.target.value)}
                  placeholder="https://www.happympm.com/TravelRewards/"
                />
              </div>
            )}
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

export default BusinessToolDetailEditor;

