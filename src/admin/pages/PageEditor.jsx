/**
 * Page Editor (Page Builder)
 * Happy MPM CMS
 * 
 * This is the main Visual Page Builder interface
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getPageById, createPage, updatePage, publishPage } from '../../lib/api/pages';
import {
  Save,
  Eye,
  Globe,
  Settings,
  Undo,
  Redo,
  Monitor,
  Tablet,
  Smartphone,
  ArrowLeft,
  Plus,
  GripVertical,
  Trash2,
  Layers,
} from 'lucide-react';
import './PageEditor.css';

const PageEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [previewMode, setPreviewMode] = useState('desktop');
  const [, setHasChanges] = useState(false); // Track unsaved changes (only setter used)

  // Page data
  const [title, setTitle] = useState({ th: '', en: '' });
  const [slug, setSlug] = useState('');
  const [content, setContent] = useState([]);

  const isNew = !id;

  useEffect(() => {
    if (id) {
      fetchPage();
    } else {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchPage = async () => {
    try {
      const data = await getPageById(id);
      setPage(data);
      setTitle(data.title || { th: '', en: '' });
      setSlug(data.slug || '');
      setContent(data.content || []);
    } catch (error) {
      console.error('Error fetching page:', error);
      alert('ไม่พบหน้าที่ต้องการ');
      navigate('/admin/pages');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!slug.trim()) {
      alert('กรุณาระบุ URL Slug');
      return;
    }

    setSaving(true);
    try {
      if (isNew) {
        const newPage = await createPage({
          title,
          slug: slug.trim().toLowerCase().replace(/\s+/g, '-'),
          content,
        }, profile.id);
        navigate(`/admin/pages/${newPage.id}`, { replace: true });
      } else {
        await updatePage(id, {
          title,
          slug: slug.trim().toLowerCase().replace(/\s+/g, '-'),
          content,
        }, profile.id);
      }
      setHasChanges(false);
    } catch (error) {
      console.error('Error saving page:', error);
      alert('เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!page?.id) {
      await handleSave();
      return;
    }

    try {
      await publishPage(page.id, profile.id);
      alert('เผยแพร่หน้าเรียบร้อยแล้ว');
      fetchPage();
    } catch (error) {
      console.error('Error publishing:', error);
      alert('เกิดข้อผิดพลาดในการเผยแพร่');
    }
  };

  const generateSlug = (text) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\sก-๙]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  };

  if (loading) {
    return (
      <div className="editor-loading">
        <div className="loading-spinner"></div>
        <p>กำลังโหลด...</p>
      </div>
    );
  }

  return (
    <div className="page-editor">
      {/* Editor Header */}
      <header className="editor-header">
        <div className="header-left">
          <button className="back-btn" onClick={() => navigate('/admin/pages')}>
            <ArrowLeft size={20} />
          </button>
          <div className="page-info">
            <input
              type="text"
              value={title.th}
              onChange={(e) => {
                setTitle({ ...title, th: e.target.value });
                if (isNew && !slug) {
                  setSlug(generateSlug(e.target.value));
                }
                setHasChanges(true);
              }}
              placeholder="ชื่อหน้า (ภาษาไทย)"
              className="page-title-input"
            />
            <div className="page-slug-wrapper">
              <span>/</span>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlug(generateSlug(e.target.value));
                  setHasChanges(true);
                }}
                placeholder="url-slug"
                className="page-slug-input"
              />
            </div>
          </div>
        </div>

        <div className="header-center">
          <div className="preview-modes">
            <button 
              className={previewMode === 'desktop' ? 'active' : ''}
              onClick={() => setPreviewMode('desktop')}
              title="Desktop"
            >
              <Monitor size={18} />
            </button>
            <button 
              className={previewMode === 'tablet' ? 'active' : ''}
              onClick={() => setPreviewMode('tablet')}
              title="Tablet"
            >
              <Tablet size={18} />
            </button>
            <button 
              className={previewMode === 'mobile' ? 'active' : ''}
              onClick={() => setPreviewMode('mobile')}
              title="Mobile"
            >
              <Smartphone size={18} />
            </button>
          </div>
        </div>

        <div className="header-right">
          <button className="btn btn-secondary" disabled>
            <Undo size={18} />
          </button>
          <button className="btn btn-secondary" disabled>
            <Redo size={18} />
          </button>
          
          {page?.status === 'published' && (
            <a 
              href={`/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              <Eye size={18} />
              ดูหน้า
            </a>
          )}
          
          <button 
            className="btn btn-secondary"
            onClick={() => setShowSettings(!showSettings)}
          >
            <Settings size={18} />
          </button>
          
          <button 
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            <Save size={18} />
            {saving ? 'กำลังบันทึก...' : 'บันทึก'}
          </button>
          
          <button 
            className="btn btn-success"
            onClick={handlePublish}
          >
            <Globe size={18} />
            เผยแพร่
          </button>
        </div>
      </header>

      {/* Editor Body */}
      <div className="editor-body">
        {/* Component Library Sidebar */}
        <aside className="editor-sidebar">
          <div className="sidebar-section">
            <h3>
              <Plus size={16} />
              เพิ่ม Components
            </h3>
            <div className="component-list">
              {/* Layout */}
              <div className="component-category">
                <h4>Layout</h4>
                <div className="component-items">
                  <button className="component-item" draggable>
                    <GripVertical size={14} />
                    <span>Section</span>
                  </button>
                  <button className="component-item" draggable>
                    <GripVertical size={14} />
                    <span>Container</span>
                  </button>
                  <button className="component-item" draggable>
                    <GripVertical size={14} />
                    <span>Grid</span>
                  </button>
                </div>
              </div>

              {/* Basic */}
              <div className="component-category">
                <h4>Basic</h4>
                <div className="component-items">
                  <button className="component-item" draggable>
                    <GripVertical size={14} />
                    <span>Heading</span>
                  </button>
                  <button className="component-item" draggable>
                    <GripVertical size={14} />
                    <span>Text</span>
                  </button>
                  <button className="component-item" draggable>
                    <GripVertical size={14} />
                    <span>Image</span>
                  </button>
                  <button className="component-item" draggable>
                    <GripVertical size={14} />
                    <span>Button</span>
                  </button>
                </div>
              </div>

              {/* Happy MPM */}
              <div className="component-category">
                <h4>Happy MPM</h4>
                <div className="component-items">
                  <button className="component-item" draggable>
                    <GripVertical size={14} />
                    <span>Hero Section</span>
                  </button>
                  <button className="component-item" draggable>
                    <GripVertical size={14} />
                    <span>Product Card</span>
                  </button>
                  <button className="component-item" draggable>
                    <GripVertical size={14} />
                    <span>Promotion</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <h3>
              <Layers size={16} />
              Layers
            </h3>
            <div className="layers-list">
              {content.length === 0 ? (
                <p className="empty-layers">ยังไม่มี components</p>
              ) : (
                content.map((component, index) => (
                  <div key={index} className="layer-item">
                    <span>{component.type}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>

        {/* Canvas */}
        <main className={`editor-canvas preview-${previewMode}`}>
          <div className="canvas-wrapper">
            {content.length === 0 ? (
              <div className="canvas-empty">
                <Plus size={48} />
                <h3>เริ่มสร้างหน้าของคุณ</h3>
                <p>ลาก Component จากแถบด้านซ้ายมาวางที่นี่</p>
                <p className="hint">หรือคลิกที่ Component เพื่อเพิ่ม</p>
              </div>
            ) : (
              <div className="canvas-content">
                {content.map((component, index) => (
                  <div key={index} className="canvas-component">
                    <div className="component-wrapper">
                      <div className="component-toolbar">
                        <span>{component.type}</span>
                        <button onClick={() => {
                          const newContent = [...content];
                          newContent.splice(index, 1);
                          setContent(newContent);
                          setHasChanges(true);
                        }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <div className="component-preview">
                        {/* Component preview will render here */}
                        <p>Component: {component.type}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>

        {/* Properties Panel */}
        {showSettings && (
          <aside className="editor-properties">
            <div className="properties-header">
              <h3>Page Settings</h3>
              <button onClick={() => setShowSettings(false)}>×</button>
            </div>
            <div className="properties-content">
              <div className="form-group">
                <label>Title (EN)</label>
                <input
                  type="text"
                  value={title.en}
                  onChange={(e) => {
                    setTitle({ ...title, en: e.target.value });
                    setHasChanges(true);
                  }}
                  placeholder="Page Title (English)"
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <div className="status-info">
                  <span className={`status-badge ${page?.status || 'draft'}`}>
                    {page?.status === 'published' ? 'เผยแพร่แล้ว' : 'ฉบับร่าง'}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

export default PageEditor;

