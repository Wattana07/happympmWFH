/**
 * Hero Section Editor
 * Happy MPM CMS
 * 
 * Visual editor สำหรับแก้ไข Hero Section
 * - อัพโหลดรูป/วิดีโอ
 * - เพิ่ม/ลบปุ่ม
 * - เพิ่ม/ลบข้อความ
 */

import React, { useState, useRef } from 'react';
import {
  Upload,
  Video,
  Image,
  Type,
  Plus,
  Trash2,
  GripVertical,
  Link2,
  Palette,
  Move,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import './HeroEditor.css';

const HeroEditor = ({ content, onChange, language }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState(''); // '', 'uploading', 'processing', 'done', 'error'
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadFileSize, setUploadFileSize] = useState(0);
  const [activeTab, setActiveTab] = useState('background'); // background, content, buttons
  const fileInputRef = useRef(null);

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  console.log('HeroEditor content:', content);
  console.log('HeroEditor language:', language);

  // Initialize content with defaults - handle both string and object values (5 languages)
  const getValue = (key, defaultValue) => {
    const val = content?.[key];
    if (!val) return defaultValue;
    // If val is an object with language keys (th, en, id, ms, ar)
    if (typeof val === 'object' && (val.th !== undefined || val.en !== undefined || val.id !== undefined || val.ms !== undefined || val.ar !== undefined)) {
      return val[language] || val.en || val.th || defaultValue;
    }
    // If val is a string directly
    return val;
  };

  // Safe JSON parse
  const safeJsonParse = (value, defaultValue = []) => {
    if (!value || value === '') return defaultValue;
    if (Array.isArray(value)) return value;
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : defaultValue;
    } catch (e) {
      console.warn('JSON parse error:', e, 'value:', value);
      return defaultValue;
    }
  };

  const heroContent = {
    backgroundType: getValue('backgroundType', 'video'),
    backgroundUrl: getValue('backgroundUrl', '/hero.mp4'),
    overlayOpacity: getValue('overlayOpacity', '50'),
    title: getValue('title', ''),
    subtitle: getValue('subtitle', ''),
    elements: safeJsonParse(getValue('elements', '[]')),
    buttons: safeJsonParse(getValue('buttons', '[]')),
  };
  
  console.log('HeroEditor heroContent:', heroContent);

  // Handle file upload with simulated progress
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 50MB for video, 10MB for image)
    const isVideo = file.type.startsWith('video/');
    const maxSize = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
    
    if (file.size > maxSize) {
      alert(`ไฟล์ใหญ่เกินไป! สูงสุด ${isVideo ? '50MB' : '10MB'}`);
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadStatus('uploading');
    setUploadFileName(file.name);
    setUploadFileSize(file.size);

    // Simulate progress based on file size
    const estimatedTime = Math.max(2000, file.size / 50000); // Estimate upload time
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + Math.random() * 10;
      });
    }, estimatedTime / 10);

    try {
      // Clean filename - remove special characters
      const cleanName = file.name
        .replace(/[^a-zA-Z0-9.-]/g, '_')
        .replace(/_+/g, '_');
      const fileName = `hero/${Date.now()}-${cleanName}`;

      console.log('Uploading file:', fileName, 'Size:', formatFileSize(file.size));

      // Upload using Supabase client
      const { data, error } = await supabase.storage
        .from('media')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true,
        });

      clearInterval(progressInterval);

      if (error) {
        console.error('Supabase upload error:', error);
        throw error;
      }

      setUploadProgress(100);
      setUploadStatus('processing');

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('media')
        .getPublicUrl(fileName);

      console.log('Upload complete:', urlData.publicUrl);

      // Update content
      onChange('backgroundType', isVideo ? 'video' : 'image', language);
      onChange('backgroundUrl', urlData.publicUrl, language);

      setUploadStatus('done');

      // Reset after 2 seconds
      setTimeout(() => {
        setUploadStatus('');
        setUploadProgress(0);
      }, 2000);

    } catch (error) {
      clearInterval(progressInterval);
      console.error('Upload error:', error);
      setUploadStatus('error');
      
      // Better error message
      let errorMsg = error.message;
      if (error.message?.includes('Bucket not found')) {
        errorMsg = 'ยังไม่มี Storage Bucket "media" กรุณาสร้างใน Supabase Dashboard';
      } else if (error.message?.includes('not allowed')) {
        errorMsg = 'ไม่มีสิทธิ์อัพโหลด กรุณาตรวจสอบ Storage Policy';
      }
      
      alert('เกิดข้อผิดพลาด: ' + errorMsg);
    } finally {
      setIsUploading(false);
    }
  };

  // Add new text element
  const addTextElement = () => {
    const newElements = [
      ...heroContent.elements,
      {
        id: Date.now(),
        type: 'text',
        content: 'ข้อความใหม่',
        contentTh: 'ข้อความใหม่',
        contentEn: 'New Text',
        contentId: 'Teks Baru',
        contentMs: 'Teks Baharu',
        contentAr: 'نص جديد',
        style: {
          fontSize: '18px',
          fontWeight: 'normal',
          color: '#ffffff',
        },
        visible: true,
      }
    ];
    onChange('elements', JSON.stringify(newElements), language);
  };

  // Add new button
  const addButton = () => {
    const newButtons = [
      ...heroContent.buttons,
      {
        id: Date.now(),
        text: 'ปุ่มใหม่',
        textTh: 'ปุ่มใหม่',
        textEn: 'New Button',
        textId: 'Tombol Baru',
        textMs: 'Butang Baharu',
        textAr: 'زر جديد',
        url: '#',
        style: 'primary', // primary, secondary, outline
        visible: true,
      }
    ];
    onChange('buttons', JSON.stringify(newButtons), language);
  };

  // Update element
  const updateElement = (id, field, value) => {
    const newElements = heroContent.elements.map(el => 
      el.id === id ? { ...el, [field]: value } : el
    );
    onChange('elements', JSON.stringify(newElements), language);
  };

  // Update element style
  const updateElementStyle = (id, styleField, value) => {
    const newElements = heroContent.elements.map(el => 
      el.id === id ? { ...el, style: { ...el.style, [styleField]: value } } : el
    );
    onChange('elements', JSON.stringify(newElements), language);
  };

  // Delete element
  const deleteElement = (id) => {
    const newElements = heroContent.elements.filter(el => el.id !== id);
    onChange('elements', JSON.stringify(newElements), language);
  };

  // Update button
  const updateButton = (id, field, value) => {
    const newButtons = heroContent.buttons.map(btn => 
      btn.id === id ? { ...btn, [field]: value } : btn
    );
    onChange('buttons', JSON.stringify(newButtons), language);
  };

  // Delete button
  const deleteButton = (id) => {
    const newButtons = heroContent.buttons.filter(btn => btn.id !== id);
    onChange('buttons', JSON.stringify(newButtons), language);
  };

  // Move element up/down
  const moveElement = (id, direction) => {
    const index = heroContent.elements.findIndex(el => el.id === id);
    if (index === -1) return;
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= heroContent.elements.length) return;

    const newElements = [...heroContent.elements];
    [newElements[index], newElements[newIndex]] = [newElements[newIndex], newElements[index]];
    onChange('elements', JSON.stringify(newElements), language);
  };

  return (
    <div className="hero-editor">
      {/* Tabs */}
      <div className="editor-tabs">
        <button 
          className={`tab ${activeTab === 'background' ? 'active' : ''}`}
          onClick={() => setActiveTab('background')}
        >
          <Image size={16} />
          พื้นหลัง
        </button>
        <button 
          className={`tab ${activeTab === 'content' ? 'active' : ''}`}
          onClick={() => setActiveTab('content')}
        >
          <Type size={16} />
          เนื้อหา
        </button>
        <button 
          className={`tab ${activeTab === 'buttons' ? 'active' : ''}`}
          onClick={() => setActiveTab('buttons')}
        >
          <Link2 size={16} />
          ปุ่ม
        </button>
      </div>

      {/* Background Tab */}
      {activeTab === 'background' && (
        <div className="tab-content">
          {/* Background Type */}
          <div className="editor-group">
            <label>ประเภทพื้นหลัง</label>
            <div className="type-selector">
              <button
                className={`type-btn ${heroContent.backgroundType === 'video' ? 'active' : ''}`}
                onClick={() => onChange('backgroundType', 'video', language)}
              >
                <Video size={18} />
                วิดีโอ
              </button>
              <button
                className={`type-btn ${heroContent.backgroundType === 'image' ? 'active' : ''}`}
                onClick={() => onChange('backgroundType', 'image', language)}
              >
                <Image size={18} />
                รูปภาพ
              </button>
            </div>
          </div>

          {/* Upload Area */}
          <div className="editor-group">
            <label>อัพโหลด {heroContent.backgroundType === 'video' ? 'วิดีโอ' : 'รูปภาพ'}</label>
            <div 
              className={`upload-area ${isUploading ? 'uploading' : ''} ${uploadStatus}`}
              onClick={() => !isUploading && fileInputRef.current?.click()}
            >
              {isUploading || uploadStatus ? (
                <div className="upload-progress-container">
                  <div className="upload-progress">
                    <div className="progress-bar" style={{ width: `${uploadProgress}%` }} />
                  </div>
                  <div className="upload-info">
                    {uploadStatus === 'uploading' && (
                      <>
                        <span className="upload-percent">{uploadProgress}%</span>
                        <span className="upload-detail">
                          กำลังอัพโหลด: {uploadFileName}
                        </span>
                        <span className="upload-size">
                          {formatFileSize(uploadFileSize * uploadProgress / 100)} / {formatFileSize(uploadFileSize)}
                        </span>
                      </>
                    )}
                    {uploadStatus === 'processing' && (
                      <>
                        <span className="upload-percent">✓</span>
                        <span className="upload-detail">กำลังประมวลผล...</span>
                      </>
                    )}
                    {uploadStatus === 'done' && (
                      <>
                        <span className="upload-percent success">✓</span>
                        <span className="upload-detail success">อัพโหลดสำเร็จ!</span>
                      </>
                    )}
                    {uploadStatus === 'error' && (
                      <>
                        <span className="upload-percent error">✗</span>
                        <span className="upload-detail error">เกิดข้อผิดพลาด</span>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <Upload size={32} />
                  <span>คลิกเพื่ออัพโหลด หรือลากไฟล์มาวาง</span>
                  <small>
                    {heroContent.backgroundType === 'video' 
                      ? 'รองรับ: MP4, WebM (สูงสุด 50MB)'
                      : 'รองรับ: JPG, PNG, WebP (สูงสุด 10MB)'}
                  </small>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept={heroContent.backgroundType === 'video' ? 'video/*' : 'image/*'}
                onChange={handleFileUpload}
                hidden
              />
            </div>
          </div>

          {/* Current Background */}
          <div className="editor-group">
            <label>URL พื้นหลังปัจจุบัน</label>
            <input
              type="text"
              value={heroContent.backgroundUrl}
              onChange={(e) => onChange('backgroundUrl', e.target.value, language)}
              placeholder="/hero.mp4 หรือ URL"
            />
          </div>

          {/* Preview */}
          {heroContent.backgroundUrl && (
            <div className="editor-group">
              <label>ตัวอย่าง</label>
              <div className="preview-box">
                {heroContent.backgroundType === 'video' ? (
                  <video 
                    src={heroContent.backgroundUrl} 
                    muted 
                    loop 
                    autoPlay
                    playsInline
                  />
                ) : (
                  <img src={heroContent.backgroundUrl} alt="Hero background" />
                )}
              </div>
            </div>
          )}

          {/* Overlay Opacity */}
          <div className="editor-group">
            <label>ความเข้ม Overlay ({heroContent.overlayOpacity}%)</label>
            <input
              type="range"
              min="0"
              max="100"
              value={heroContent.overlayOpacity}
              onChange={(e) => onChange('overlayOpacity', e.target.value, language)}
            />
          </div>
        </div>
      )}

      {/* Content Tab */}
      {activeTab === 'content' && (
        <div className="tab-content">
          {/* Main Title */}
          <div className="editor-group">
            <label>หัวข้อหลัก</label>
            <input
              type="text"
              value={heroContent.title}
              onChange={(e) => onChange('title', e.target.value, language)}
              placeholder="Happy MPM"
            />
          </div>

          {/* Subtitle */}
          <div className="editor-group">
            <label>คำบรรยาย</label>
            <textarea
              value={heroContent.subtitle}
              onChange={(e) => onChange('subtitle', e.target.value, language)}
              placeholder="เราพัฒนาชีวิต บนธุรกิจที่ดีกว่า"
              rows={2}
            />
          </div>

          {/* Additional Text Elements */}
          <div className="editor-group">
            <div className="group-header">
              <label>ข้อความเพิ่มเติม</label>
              <button className="btn-add" onClick={addTextElement}>
                <Plus size={16} />
                เพิ่มข้อความ
              </button>
            </div>

            <div className="elements-list">
              {heroContent.elements.map((element, index) => (
                <div key={element.id} className="element-item">
                  <div className="element-header">
                    <GripVertical size={16} className="drag-handle" />
                    <span className="element-type">
                      <Type size={14} />
                      ข้อความ {index + 1}
                    </span>
                    <div className="element-actions">
                      <button onClick={() => moveElement(element.id, 'up')} disabled={index === 0}>
                        <ChevronUp size={14} />
                      </button>
                      <button onClick={() => moveElement(element.id, 'down')} disabled={index === heroContent.elements.length - 1}>
                        <ChevronDown size={14} />
                      </button>
                      <button onClick={() => updateElement(element.id, 'visible', !element.visible)}>
                        {element.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                      </button>
                      <button className="btn-delete" onClick={() => deleteElement(element.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="element-content">
                    {/* Content - 5 Languages */}
                    <div className="language-fields-group" style={{ marginBottom: '12px' }}>
                      <div className="field-group" style={{ marginBottom: '8px' }}>
                        <label style={{ fontSize: '12px', marginBottom: '4px' }}>🇹🇭 ภาษาไทย</label>
                        <input
                          type="text"
                          value={element.contentTh || element.content || ''}
                          onChange={(e) => updateElement(element.id, 'contentTh', e.target.value)}
                          placeholder="ข้อความ..."
                          style={{ fontSize: '13px', padding: '6px' }}
                        />
                      </div>
                      <div className="field-group" style={{ marginBottom: '8px' }}>
                        <label style={{ fontSize: '12px', marginBottom: '4px' }}>🇬🇧 English</label>
                        <input
                          type="text"
                          value={element.contentEn || ''}
                          onChange={(e) => updateElement(element.id, 'contentEn', e.target.value)}
                          placeholder="Text..."
                          style={{ fontSize: '13px', padding: '6px' }}
                        />
                      </div>
                      <div className="field-group" style={{ marginBottom: '8px' }}>
                        <label style={{ fontSize: '12px', marginBottom: '4px' }}>🇮🇩 Bahasa Indonesia</label>
                        <input
                          type="text"
                          value={element.contentId || ''}
                          onChange={(e) => updateElement(element.id, 'contentId', e.target.value)}
                          placeholder="Teks..."
                          style={{ fontSize: '13px', padding: '6px' }}
                        />
                      </div>
                      <div className="field-group" style={{ marginBottom: '8px' }}>
                        <label style={{ fontSize: '12px', marginBottom: '4px' }}>🇲🇾 Bahasa Melayu</label>
                        <input
                          type="text"
                          value={element.contentMs || ''}
                          onChange={(e) => updateElement(element.id, 'contentMs', e.target.value)}
                          placeholder="Teks..."
                          style={{ fontSize: '13px', padding: '6px' }}
                        />
                      </div>
                      <div className="field-group" style={{ marginBottom: '8px' }}>
                        <label style={{ fontSize: '12px', marginBottom: '4px' }}>🇸🇦 العربية</label>
                        <input
                          type="text"
                          value={element.contentAr || ''}
                          onChange={(e) => updateElement(element.id, 'contentAr', e.target.value)}
                          placeholder="نص..."
                          dir="rtl"
                          style={{ fontSize: '13px', padding: '6px' }}
                        />
                      </div>
                    </div>
                    <div className="element-styles">
                      <select
                        value={element.style?.fontSize || '18px'}
                        onChange={(e) => updateElementStyle(element.id, 'fontSize', e.target.value)}
                      >
                        <option value="14px">เล็ก</option>
                        <option value="18px">ปกติ</option>
                        <option value="24px">ใหญ่</option>
                        <option value="32px">ใหญ่มาก</option>
                      </select>
                      <select
                        value={element.style?.fontWeight || 'normal'}
                        onChange={(e) => updateElementStyle(element.id, 'fontWeight', e.target.value)}
                      >
                        <option value="normal">ปกติ</option>
                        <option value="bold">หนา</option>
                      </select>
                      <input
                        type="color"
                        value={element.style?.color || '#ffffff'}
                        onChange={(e) => updateElementStyle(element.id, 'color', e.target.value)}
                        title="สีข้อความ"
                      />
                    </div>
                  </div>
                </div>
              ))}

              {heroContent.elements.length === 0 && (
                <div className="empty-state">
                  <Type size={24} />
                  <span>ยังไม่มีข้อความเพิ่มเติม</span>
                  <button onClick={addTextElement}>
                    <Plus size={16} />
                    เพิ่มข้อความ
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Buttons Tab */}
      {activeTab === 'buttons' && (
        <div className="tab-content">
          <div className="editor-group">
            <div className="group-header">
              <label>ปุ่ม CTA</label>
              <button className="btn-add" onClick={addButton}>
                <Plus size={16} />
                เพิ่มปุ่ม
              </button>
            </div>

            <div className="buttons-list">
              {heroContent.buttons.map((button, index) => (
                <div key={button.id} className="button-item">
                  <div className="button-header">
                    <GripVertical size={16} className="drag-handle" />
                    <span className="button-label">ปุ่ม {index + 1}</span>
                    <div className="button-actions">
                      <button onClick={() => updateButton(button.id, 'visible', !button.visible)}>
                        {button.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                      </button>
                      <button className="btn-delete" onClick={() => deleteButton(button.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="button-content">
                    {/* Button Text - 5 Languages */}
                    <div className="language-fields-group" style={{ marginBottom: '12px' }}>
                      <h4 style={{ fontSize: '13px', marginBottom: '8px' }}>ข้อความปุ่ม / Button Text</h4>
                      <div className="field-group" style={{ marginBottom: '8px' }}>
                        <label style={{ fontSize: '12px', marginBottom: '4px' }}>🇹🇭 ภาษาไทย</label>
                        <input
                          type="text"
                          value={button.textTh || button.text || ''}
                          onChange={(e) => updateButton(button.id, 'textTh', e.target.value)}
                          placeholder="ข้อความปุ่ม"
                          style={{ fontSize: '13px', padding: '6px' }}
                        />
                      </div>
                      <div className="field-group" style={{ marginBottom: '8px' }}>
                        <label style={{ fontSize: '12px', marginBottom: '4px' }}>🇬🇧 English</label>
                        <input
                          type="text"
                          value={button.textEn || ''}
                          onChange={(e) => updateButton(button.id, 'textEn', e.target.value)}
                          placeholder="Button Text"
                          style={{ fontSize: '13px', padding: '6px' }}
                        />
                      </div>
                      <div className="field-group" style={{ marginBottom: '8px' }}>
                        <label style={{ fontSize: '12px', marginBottom: '4px' }}>🇮🇩 Bahasa Indonesia</label>
                        <input
                          type="text"
                          value={button.textId || ''}
                          onChange={(e) => updateButton(button.id, 'textId', e.target.value)}
                          placeholder="Teks Tombol"
                          style={{ fontSize: '13px', padding: '6px' }}
                        />
                      </div>
                      <div className="field-group" style={{ marginBottom: '8px' }}>
                        <label style={{ fontSize: '12px', marginBottom: '4px' }}>🇲🇾 Bahasa Melayu</label>
                        <input
                          type="text"
                          value={button.textMs || ''}
                          onChange={(e) => updateButton(button.id, 'textMs', e.target.value)}
                          placeholder="Teks Butang"
                          style={{ fontSize: '13px', padding: '6px' }}
                        />
                      </div>
                      <div className="field-group" style={{ marginBottom: '8px' }}>
                        <label style={{ fontSize: '12px', marginBottom: '4px' }}>🇸🇦 العربية</label>
                        <input
                          type="text"
                          value={button.textAr || ''}
                          onChange={(e) => updateButton(button.id, 'textAr', e.target.value)}
                          placeholder="نص الزر"
                          dir="rtl"
                          style={{ fontSize: '13px', padding: '6px' }}
                        />
                      </div>
                    </div>
                    <div className="input-row">
                      <input
                        type="text"
                        value={button.url}
                        onChange={(e) => updateButton(button.id, 'url', e.target.value)}
                        placeholder="URL ลิงก์"
                      />
                    </div>
                    <div className="button-style-selector">
                      <button
                        className={`style-option primary ${button.style === 'primary' ? 'selected' : ''}`}
                        onClick={() => updateButton(button.id, 'style', 'primary')}
                      >
                        Primary
                      </button>
                      <button
                        className={`style-option secondary ${button.style === 'secondary' ? 'selected' : ''}`}
                        onClick={() => updateButton(button.id, 'style', 'secondary')}
                      >
                        Secondary
                      </button>
                      <button
                        className={`style-option outline ${button.style === 'outline' ? 'selected' : ''}`}
                        onClick={() => updateButton(button.id, 'style', 'outline')}
                      >
                        Outline
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {heroContent.buttons.length === 0 && (
                <div className="empty-state">
                  <Link2 size={24} />
                  <span>ยังไม่มีปุ่ม</span>
                  <button onClick={addButton}>
                    <Plus size={16} />
                    เพิ่มปุ่ม
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Button Preview */}
          {heroContent.buttons.length > 0 && (
            <div className="editor-group">
              <label>ตัวอย่างปุ่ม</label>
              <div className="buttons-preview">
                {heroContent.buttons.filter(b => b.visible).map(button => (
                  <a
                    key={button.id}
                    href={button.url}
                    className={`preview-btn ${button.style}`}
                    onClick={(e) => e.preventDefault()}
                  >
                    {button.text}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HeroEditor;

