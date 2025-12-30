/**
 * Section Order Editor
 * Happy MPM CMS
 * 
 * ลากเลื่อนเพื่อจัดลำดับ Sections ในหน้าเว็บ
 */

import React, { useState, useEffect } from 'react';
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
import {
  GripVertical,
  Eye,
  EyeOff,
  RotateCcw,
  Save,
  Check,
  AlertCircle,
  Layers,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import './SectionOrderEditor.css';

// Default sections with their default order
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
const SortableItem = ({ section, onToggleVisibility }) => {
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
    opacity: isDragging ? 0.8 : 1,
    zIndex: isDragging ? 1000 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`sortable-section-item ${isDragging ? 'dragging' : ''} ${!section.visible ? 'hidden-section' : ''}`}
    >
      <div className="drag-handle" {...attributes} {...listeners}>
        <GripVertical size={20} />
      </div>
      <div className="section-icon">{section.icon}</div>
      <div className="section-name">{section.name}</div>
      <button
        className={`visibility-toggle ${section.visible ? 'visible' : 'hidden'}`}
        onClick={() => onToggleVisibility(section.id)}
        title={section.visible ? 'ซ่อน Section นี้' : 'แสดง Section นี้'}
      >
        {section.visible ? <Eye size={18} /> : <EyeOff size={18} />}
      </button>
    </div>
  );
};

const SectionOrderEditor = ({ pageId = 'home', onClose, onSave }) => {
  const [sections, setSections] = useState(DEFAULT_SECTIONS);
  const [originalSections, setOriginalSections] = useState(DEFAULT_SECTIONS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // Minimum drag distance before activating
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load section order from database
  useEffect(() => {
    const loadSectionOrder = async () => {
      try {
        const { data, error } = await supabase
          .from('site_content')
          .select('content')
          .eq('section_id', `section-order-${pageId}`)
          .single();

        if (error && error.code !== 'PGRST116') {
          throw error;
        }

        if (data?.content?.sections) {
          // Merge saved order with default sections (in case new sections were added)
          const savedSections = data.content.sections;
          const mergedSections = [];
          
          // Add sections in saved order
          savedSections.forEach(saved => {
            const defaultSection = DEFAULT_SECTIONS.find(d => d.id === saved.id);
            if (defaultSection) {
              mergedSections.push({
                ...defaultSection,
                visible: saved.visible !== undefined ? saved.visible : true,
              });
            }
          });
          
          // Add any new sections that weren't in saved order
          DEFAULT_SECTIONS.forEach(def => {
            if (!mergedSections.find(m => m.id === def.id)) {
              mergedSections.push(def);
            }
          });
          
          setSections(mergedSections);
          setOriginalSections(mergedSections);
        }
      } catch (err) {
        console.warn('Error loading section order:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadSectionOrder();
  }, [pageId]);

  // Check for changes
  useEffect(() => {
    const changed = JSON.stringify(sections) !== JSON.stringify(originalSections);
    setHasChanges(changed);
  }, [sections, originalSections]);

  // Handle drag end
  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setSections((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  // Toggle section visibility
  const toggleVisibility = (sectionId) => {
    setSections(prev =>
      prev.map(s =>
        s.id === sectionId ? { ...s, visible: !s.visible } : s
      )
    );
  };

  // Reset to original order
  const handleReset = () => {
    setSections(originalSections);
  };

  // Reset to default order
  const handleResetToDefault = () => {
    setSections(DEFAULT_SECTIONS);
  };

  // Save section order
  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus(null);

    try {
      const orderData = {
        sections: sections.map(s => ({
          id: s.id,
          visible: s.visible,
        })),
        updatedAt: new Date().toISOString(),
      };

      // Check if record exists
      const { data: existing } = await supabase
        .from('site_content')
        .select('id')
        .eq('section_id', `section-order-${pageId}`)
        .single();

      if (existing) {
        // Update existing
        const { error } = await supabase
          .from('site_content')
          .update({ content: orderData })
          .eq('section_id', `section-order-${pageId}`);

        if (error) throw error;
      } else {
        // Insert new
        const { error } = await supabase
          .from('site_content')
          .insert({
            section_id: `section-order-${pageId}`,
            page_id: pageId,
            content: orderData,
          });

        if (error) throw error;
      }

      setOriginalSections(sections);
      setSaveStatus('success');
      
      // Notify parent and refresh preview
      if (onSave) {
        onSave(sections);
      }

      setTimeout(() => setSaveStatus(null), 3000);
    } catch (err) {
      console.error('Error saving section order:', err);
      setSaveStatus('error');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="section-order-editor loading">
        <div className="loading-spinner"></div>
        <p>กำลังโหลด...</p>
      </div>
    );
  }

  return (
    <div className="section-order-editor">
      <div className="editor-header">
        <div className="header-title">
          <Layers size={24} />
          <h2>จัดลำดับ Sections</h2>
        </div>
        <p className="header-description">
          ลากเพื่อเปลี่ยนลำดับ • คลิกไอคอนตาเพื่อซ่อน/แสดง
        </p>
      </div>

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
              <div key={section.id} className="section-wrapper">
                <div className="section-index">{index + 1}</div>
                <SortableItem
                  section={section}
                  onToggleVisibility={toggleVisibility}
                />
              </div>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="editor-footer">
        <div className="footer-left">
          <button
            className="btn-reset"
            onClick={handleReset}
            disabled={!hasChanges}
            title="ยกเลิกการเปลี่ยนแปลง"
          >
            <RotateCcw size={16} />
            ยกเลิก
          </button>
          <button
            className="btn-reset-default"
            onClick={handleResetToDefault}
            title="กลับไปค่าเริ่มต้น"
          >
            ค่าเริ่มต้น
          </button>
        </div>
        <div className="footer-right">
          {saveStatus === 'success' && (
            <span className="save-status success">
              <Check size={16} /> บันทึกแล้ว
            </span>
          )}
          {saveStatus === 'error' && (
            <span className="save-status error">
              <AlertCircle size={16} /> เกิดข้อผิดพลาด
            </span>
          )}
          <button
            className="btn-save"
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
          >
            {isSaving ? (
              <>กำลังบันทึก...</>
            ) : (
              <>
                <Save size={16} />
                บันทึกลำดับ
              </>
            )}
          </button>
        </div>
      </div>

      {hasChanges && (
        <div className="unsaved-warning">
          <AlertCircle size={16} />
          มีการเปลี่ยนแปลงที่ยังไม่ได้บันทึก
        </div>
      )}
    </div>
  );
};

export default SectionOrderEditor;

