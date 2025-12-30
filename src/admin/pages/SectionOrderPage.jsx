/**
 * Section Order Page
 * Happy MPM CMS
 * 
 * หน้าจัดลำดับ Sections แบบเต็มจอ พร้อม Live Preview
 */

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  RotateCcw,
  Eye,
  EyeOff,
  GripVertical,
  Monitor,
  Tablet,
  Smartphone,
  RefreshCw,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { supabase } from '../../lib/supabase';
import './SectionOrderPage.css';

// Default sections configuration
const DEFAULT_SECTIONS = [
  { id: 'hero', name: 'Hero Banner', icon: '🎬', visible: true },
  { id: 'products', name: 'Products', icon: '📦', visible: true },
  { id: 'knowledge-base', name: 'บทความ คลังความรู้', icon: '📚', visible: true },
  { id: 'business-opportunity', name: 'Business Opportunity', icon: '💼', visible: true },
  { id: 'promotions', name: 'Promotions', icon: '🎁', visible: true },
  { id: 'travel-rewards', name: 'รางวัลการเดินทาง', icon: '✈️', visible: true },
  { id: 'news-articles', name: 'News & Articles', icon: '📰', visible: true },
  { id: 'business-tools', name: 'Business Tools', icon: '🛠️', visible: true },
  { id: 'contact-us', name: 'Contact Us', icon: '📞', visible: true },
  { id: 'footer', name: 'Footer', icon: '📋', visible: true },
];

// Sortable Item Component
const SortableItem = ({ section, index, onToggleVisibility }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`sortable-section-item ${isDragging ? 'dragging' : ''} ${!section.visible ? 'hidden-section' : ''}`}
    >
      <div className="item-order">{index + 1}</div>
      
      <button className="drag-handle" {...attributes} {...listeners}>
        <GripVertical size={20} />
      </button>

      <div className="item-icon">{section.icon}</div>
      
      <div className="item-info">
        <span className="item-name">{section.name}</span>
        <span className="item-id">{section.id}</span>
      </div>

      <button
        className={`visibility-toggle ${section.visible ? 'visible' : 'hidden'}`}
        onClick={() => onToggleVisibility(section.id)}
        title={section.visible ? 'ซ่อน section นี้' : 'แสดง section นี้'}
      >
        {section.visible ? <Eye size={20} /> : <EyeOff size={20} />}
      </button>
    </div>
  );
};

const SectionOrderPage = () => {
  const navigate = useNavigate();
  const iframeRef = useRef(null);
  
  const [sections, setSections] = useState([]);
  const [originalSections, setOriginalSections] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [deviceMode, setDeviceMode] = useState('desktop');
  const [isPreviewLoading, setIsPreviewLoading] = useState(true);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Device widths
  const deviceWidths = {
    desktop: '100%',
    tablet: '768px',
    mobile: '375px',
  };

  // Load section order from database
  useEffect(() => {
    const loadSectionOrder = async () => {
      try {
        const { data, error } = await supabase
          .from('site_content')
          .select('*')
          .eq('section_id', 'section-order')
          .eq('content_key', 'home')
          .single();

        if (error && error.code !== 'PGRST116') {
          throw error;
        }

        if (data?.content_value_th) {
          let savedOrder;
          try {
            savedOrder = typeof data.content_value_th === 'string' 
              ? JSON.parse(data.content_value_th) 
              : data.content_value_th;
          } catch (e) {
            console.warn('Error parsing section order:', e);
            savedOrder = null;
          }

          if (savedOrder?.sections) {
            const savedSections = savedOrder.sections.map(s => ({
              ...DEFAULT_SECTIONS.find(ds => ds.id === s.id),
              ...s,
            })).filter(Boolean);

            // Add any missing sections
            DEFAULT_SECTIONS.forEach(ds => {
              if (!savedSections.find(s => s.id === ds.id)) {
                savedSections.push(ds);
              }
            });

            setSections(savedSections);
            setOriginalSections(JSON.parse(JSON.stringify(savedSections)));
          } else {
            setSections([...DEFAULT_SECTIONS]);
            setOriginalSections([...DEFAULT_SECTIONS]);
          }
        } else {
          setSections([...DEFAULT_SECTIONS]);
          setOriginalSections([...DEFAULT_SECTIONS]);
        }
      } catch (err) {
        console.error('Error loading section order:', err);
        setSections([...DEFAULT_SECTIONS]);
        setOriginalSections([...DEFAULT_SECTIONS]);
      } finally {
        setIsLoading(false);
      }
    };

    loadSectionOrder();
  }, []);

  // Check for changes
  useEffect(() => {
    const changed = JSON.stringify(sections) !== JSON.stringify(originalSections);
    setHasChanges(changed);
  }, [sections, originalSections]);

  // Handle drag end
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      setSections((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  // Toggle visibility
  const handleToggleVisibility = (sectionId) => {
    setSections(prev => prev.map(s => 
      s.id === sectionId ? { ...s, visible: !s.visible } : s
    ));
  };

  // Reset to default
  const handleReset = () => {
    setSections([...DEFAULT_SECTIONS]);
  };

  // Save section order
  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus(null);

    try {
      const orderData = sections.map(s => ({
        id: s.id,
        visible: s.visible,
      }));

      // Check if record exists
      const { data: existing } = await supabase
        .from('site_content')
        .select('id')
        .eq('section_id', 'section-order')
        .eq('content_key', 'home')
        .single();

      let error;
      if (existing) {
        // Update
        const result = await supabase
          .from('site_content')
          .update({
            content_value_th: JSON.stringify({ sections: orderData }),
            content_value_en: JSON.stringify({ sections: orderData }),
            content_type: 'json',
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);
        error = result.error;
      } else {
        // Insert
        const result = await supabase
          .from('site_content')
          .insert({
            section_id: 'section-order',
            content_key: 'home',
            content_value_th: JSON.stringify({ sections: orderData }),
            content_value_en: JSON.stringify({ sections: orderData }),
            content_type: 'json',
            is_active: true,
          });
        error = result.error;
      }

      if (error) throw error;

      setOriginalSections(JSON.parse(JSON.stringify(sections)));
      setSaveStatus('success');

      // Refresh iframe
      if (iframeRef.current) {
        iframeRef.current.contentWindow?.postMessage('CMS_REFRESH_SECTION_ORDER', '*');
        setTimeout(() => {
          const currentSrc = iframeRef.current.src;
          iframeRef.current.src = currentSrc;
        }, 100);
      }

      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err) {
      console.error('Error saving section order:', err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(null), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  // Refresh preview
  const refreshPreview = () => {
    setIsPreviewLoading(true);
    if (iframeRef.current) {
      iframeRef.current.src = `http://localhost:3000?_t=${Date.now()}`;
    }
  };

  return (
    <div className="section-order-page">
      {/* Header */}
      <header className="order-page-header">
        <div className="header-left">
          <button className="btn-back" onClick={() => navigate('/live-editor')}>
            <ArrowLeft size={20} />
            <span>กลับไป Live Editor</span>
          </button>
        </div>

        <div className="header-center">
          <h1>🔀 จัดลำดับ Sections</h1>
          <p>ลากเพื่อเปลี่ยนลำดับ • คลิกไอคอนตาเพื่อซ่อน/แสดง</p>
        </div>

        <div className="header-right">
          <button 
            className="btn-reset"
            onClick={handleReset}
            title="รีเซ็ตเป็นค่าเริ่มต้น"
          >
            <RotateCcw size={18} />
            <span>ค่าเริ่มต้น</span>
          </button>

          <button
            className={`btn-save ${hasChanges ? 'has-changes' : ''}`}
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
          >
            {isSaving ? (
              <RefreshCw size={18} className="spinning" />
            ) : saveStatus === 'success' ? (
              <Check size={18} />
            ) : (
              <Save size={18} />
            )}
            <span>
              {isSaving ? 'กำลังบันทึก...' : 
               saveStatus === 'success' ? 'บันทึกแล้ว!' : 
               'บันทึก'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="order-page-content">
        {/* Left Panel - Section List */}
        <div className="sections-panel">
          <div className="panel-title">
            <span>📑 รายการ Sections</span>
            <span className="section-count">{sections.length} รายการ</span>
          </div>

          {isLoading ? (
            <div className="loading-state">
              <RefreshCw size={24} className="spinning" />
              <p>กำลังโหลด...</p>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={sections.map(s => s.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="sections-list">
                  {sections.map((section, index) => (
                    <SortableItem
                      key={section.id}
                      section={section}
                      index={index}
                      onToggleVisibility={handleToggleVisibility}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}

          {/* Summary */}
          <div className="sections-summary">
            <div className="summary-item">
              <Eye size={16} />
              <span>แสดง: {sections.filter(s => s.visible).length}</span>
            </div>
            <div className="summary-item hidden">
              <EyeOff size={16} />
              <span>ซ่อน: {sections.filter(s => !s.visible).length}</span>
            </div>
          </div>
        </div>

        {/* Right Panel - Live Preview */}
        <div className="preview-panel">
          <div className="preview-toolbar">
            <span className="preview-title">👁️ Live Preview</span>

            <div className="device-switcher">
              <button 
                className={`device-btn ${deviceMode === 'desktop' ? 'active' : ''}`}
                onClick={() => setDeviceMode('desktop')}
                title="Desktop"
              >
                <Monitor size={18} />
              </button>
              <button 
                className={`device-btn ${deviceMode === 'tablet' ? 'active' : ''}`}
                onClick={() => setDeviceMode('tablet')}
                title="Tablet"
              >
                <Tablet size={18} />
              </button>
              <button 
                className={`device-btn ${deviceMode === 'mobile' ? 'active' : ''}`}
                onClick={() => setDeviceMode('mobile')}
                title="Mobile"
              >
                <Smartphone size={18} />
              </button>
            </div>

            <button className="btn-refresh" onClick={refreshPreview}>
              <RefreshCw size={18} />
            </button>
          </div>

          <div className="preview-container">
            <div 
              className={`preview-frame device-${deviceMode}`}
              style={{ maxWidth: deviceWidths[deviceMode] }}
            >
              {isPreviewLoading && (
                <div className="preview-loading">
                  <RefreshCw size={32} className="spinning" />
                  <p>กำลังโหลดหน้าเว็บ...</p>
                </div>
              )}
              <iframe
                ref={iframeRef}
                src="http://localhost:3000"
                title="Live Preview"
                className="preview-iframe"
                onLoad={() => setIsPreviewLoading(false)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <footer className="order-page-footer">
        <div className="status-left">
          {hasChanges && (
            <span className="status-unsaved">
              <AlertCircle size={14} />
              มีการเปลี่ยนแปลงที่ยังไม่ได้บันทึก
            </span>
          )}
        </div>
        <div className="status-right">
          {saveStatus === 'success' && (
            <span className="status-success">
              <Check size={14} />
              บันทึกลำดับสำเร็จ!
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="status-error">
              <AlertCircle size={14} />
              เกิดข้อผิดพลาดในการบันทึก
            </span>
          )}
        </div>
      </footer>
    </div>
  );
};

export default SectionOrderPage;

