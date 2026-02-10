/**
 * Visual Page Builder
 * Happy MPM CMS
 * 
 * Drag & Drop Page Builder แบบ Wix-style
 * - ลาก elements จาก palette ไปวางใน canvas
 * - ย้ายตำแหน่ง elements ได้
 * - แก้ไข properties ของ elements
 */

import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { updateContent, getSectionContent } from '../../lib/api/content';
import {
  DndContext,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  closestCenter,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowLeft,
  Save,
  Eye,
  Undo2,
  Redo2,
  Monitor,
  Tablet,
  Smartphone,
  Plus,
  Trash2,
  Copy,
  Settings,
  Move,
  Type,
  Image,
  Video,
  Square,
  Link2,
  List,
  Grid3X3,
  Columns,
  Heading1,
  Heading2,
  AlignLeft,
  ChevronRight,
  GripVertical,
  X,
  Check,
  RefreshCw,
  Layers,
  Palette,
  Box,
} from 'lucide-react';
import './VisualBuilder.css';

// Available components to drag
const COMPONENTS = [
  { 
    id: 'heading', 
    type: 'heading',
    name: 'หัวข้อ', 
    icon: Heading1, 
    category: 'text',
    defaultProps: { text: 'หัวข้อใหม่', level: 'h2', align: 'left' }
  },
  { 
    id: 'text', 
    type: 'text',
    name: 'ข้อความ', 
    icon: Type, 
    category: 'text',
    defaultProps: { text: 'ข้อความใหม่', align: 'left' }
  },
  { 
    id: 'image', 
    type: 'image',
    name: 'รูปภาพ', 
    icon: Image, 
    category: 'media',
    defaultProps: { src: '', alt: '', width: '100%' }
  },
  { 
    id: 'video', 
    type: 'video',
    name: 'วิดีโอ', 
    icon: Video, 
    category: 'media',
    defaultProps: { src: '', autoplay: false, loop: true }
  },
  { 
    id: 'button', 
    type: 'button',
    name: 'ปุ่ม', 
    icon: Square, 
    category: 'interactive',
    defaultProps: { text: 'คลิกที่นี่', url: '#', style: 'primary' }
  },
  { 
    id: 'divider', 
    type: 'divider',
    name: 'เส้นแบ่ง', 
    icon: AlignLeft, 
    category: 'layout',
    defaultProps: { style: 'solid', color: '#e5e7eb' }
  },
  { 
    id: 'spacer', 
    type: 'spacer',
    name: 'ช่องว่าง', 
    icon: Box, 
    category: 'layout',
    defaultProps: { height: 40 }
  },
  { 
    id: 'columns', 
    type: 'columns',
    name: '2 คอลัมน์', 
    icon: Columns, 
    category: 'layout',
    defaultProps: { columns: 2, gap: 20 }
  },
];

// Component categories
const CATEGORIES = [
  { id: 'text', name: 'ข้อความ', icon: Type },
  { id: 'media', name: 'มีเดีย', icon: Image },
  { id: 'interactive', name: 'Interactive', icon: Link2 },
  { id: 'layout', name: 'Layout', icon: Grid3X3 },
];

// Draggable Component Item in Palette
const DraggableComponent = ({ component }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useSortable({
    id: `palette-${component.id}`,
    data: {
      type: 'palette-item',
      component: component,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.5 : 1,
  };

  const Icon = component.icon;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="palette-item"
    >
      <Icon size={20} />
      <span>{component.name}</span>
    </div>
  );
};

// Sortable Canvas Element
const SortableElement = ({ element, isSelected, onSelect, onDelete, onDuplicate }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: element.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const renderElement = () => {
    switch (element.type) {
      case 'heading':
        const HeadingTag = element.props.level || 'h2';
        return (
          <HeadingTag style={{ textAlign: element.props.align }}>
            {element.props.text}
          </HeadingTag>
        );
      case 'text':
        return (
          <p style={{ textAlign: element.props.align }}>
            {element.props.text}
          </p>
        );
      case 'image':
        return element.props.src ? (
          <img src={element.props.src} alt={element.props.alt} style={{ width: element.props.width }} />
        ) : (
          <div className="placeholder-image">
            <Image size={48} />
            <span>คลิกเพื่อเลือกรูปภาพ</span>
          </div>
        );
      case 'video':
        return element.props.src ? (
          <video src={element.props.src} controls />
        ) : (
          <div className="placeholder-video">
            <Video size={48} />
            <span>คลิกเพื่อเลือกวิดีโอ</span>
          </div>
        );
      case 'button':
        return (
          <button className={`preview-button ${element.props.style}`}>
            {element.props.text}
          </button>
        );
      case 'divider':
        return (
          <hr style={{ borderStyle: element.props.style, borderColor: element.props.color }} />
        );
      case 'spacer':
        return (
          <div style={{ height: element.props.height }} className="spacer-element">
            <span>{element.props.height}px</span>
          </div>
        );
      case 'columns':
        return (
          <div className="columns-element" style={{ gap: element.props.gap }}>
            {Array(element.props.columns).fill(0).map((_, i) => (
              <div key={i} className="column-placeholder">
                คอลัมน์ {i + 1}
              </div>
            ))}
          </div>
        );
      default:
        return <div>Unknown element</div>;
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`canvas-element ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelect(element)}
    >
      <div className="element-toolbar">
        <button {...attributes} {...listeners} className="drag-handle">
          <GripVertical size={14} />
        </button>
        <span className="element-type">{element.type}</span>
        <button onClick={(e) => { e.stopPropagation(); onDuplicate(element); }}>
          <Copy size={14} />
        </button>
        <button onClick={(e) => { e.stopPropagation(); onDelete(element.id); }} className="delete-btn">
          <Trash2 size={14} />
        </button>
      </div>
      <div className="element-content">
        {renderElement()}
      </div>
    </div>
  );
};

// Properties Panel
const PropertiesPanel = ({ element, onChange, onClose }) => {
  if (!element) return null;

  const updateProp = (key, value) => {
    onChange(element.id, { ...element.props, [key]: value });
  };

  const renderProperties = () => {
    switch (element.type) {
      case 'heading':
        return (
          <>
            <div className="prop-group">
              <label>ข้อความ</label>
              <input
                type="text"
                value={element.props.text}
                onChange={(e) => updateProp('text', e.target.value)}
              />
            </div>
            <div className="prop-group">
              <label>ระดับหัวข้อ</label>
              <select
                value={element.props.level}
                onChange={(e) => updateProp('level', e.target.value)}
              >
                <option value="h1">H1 - ใหญ่มาก</option>
                <option value="h2">H2 - ใหญ่</option>
                <option value="h3">H3 - ปานกลาง</option>
                <option value="h4">H4 - เล็ก</option>
              </select>
            </div>
            <div className="prop-group">
              <label>การจัดเรียง</label>
              <div className="align-buttons">
                <button 
                  className={element.props.align === 'left' ? 'active' : ''}
                  onClick={() => updateProp('align', 'left')}
                >ซ้าย</button>
                <button 
                  className={element.props.align === 'center' ? 'active' : ''}
                  onClick={() => updateProp('align', 'center')}
                >กลาง</button>
                <button 
                  className={element.props.align === 'right' ? 'active' : ''}
                  onClick={() => updateProp('align', 'right')}
                >ขวา</button>
              </div>
            </div>
          </>
        );

      case 'text':
        return (
          <>
            <div className="prop-group">
              <label>ข้อความ</label>
              <textarea
                value={element.props.text}
                onChange={(e) => updateProp('text', e.target.value)}
                rows={4}
              />
            </div>
            <div className="prop-group">
              <label>การจัดเรียง</label>
              <div className="align-buttons">
                <button 
                  className={element.props.align === 'left' ? 'active' : ''}
                  onClick={() => updateProp('align', 'left')}
                >ซ้าย</button>
                <button 
                  className={element.props.align === 'center' ? 'active' : ''}
                  onClick={() => updateProp('align', 'center')}
                >กลาง</button>
                <button 
                  className={element.props.align === 'right' ? 'active' : ''}
                  onClick={() => updateProp('align', 'right')}
                >ขวา</button>
              </div>
            </div>
          </>
        );

      case 'image':
        return (
          <>
            <div className="prop-group">
              <label>URL รูปภาพ</label>
              <input
                type="text"
                value={element.props.src}
                onChange={(e) => updateProp('src', e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="prop-group">
              <label>Alt Text</label>
              <input
                type="text"
                value={element.props.alt}
                onChange={(e) => updateProp('alt', e.target.value)}
                placeholder="คำอธิบายรูปภาพ"
              />
            </div>
            <div className="prop-group">
              <label>ความกว้าง</label>
              <input
                type="text"
                value={element.props.width}
                onChange={(e) => updateProp('width', e.target.value)}
                placeholder="100% หรือ 300px"
              />
            </div>
          </>
        );

      case 'video':
        return (
          <>
            <div className="prop-group">
              <label>URL วิดีโอ</label>
              <input
                type="text"
                value={element.props.src}
                onChange={(e) => updateProp('src', e.target.value)}
                placeholder="/videos/xxx.mp4"
              />
            </div>
            <div className="prop-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={element.props.autoplay}
                  onChange={(e) => updateProp('autoplay', e.target.checked)}
                />
                เล่นอัตโนมัติ
              </label>
            </div>
            <div className="prop-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={element.props.loop}
                  onChange={(e) => updateProp('loop', e.target.checked)}
                />
                เล่นซ้ำ
              </label>
            </div>
          </>
        );

      case 'button':
        return (
          <>
            <div className="prop-group">
              <label>ข้อความปุ่ม</label>
              <input
                type="text"
                value={element.props.text}
                onChange={(e) => updateProp('text', e.target.value)}
              />
            </div>
            <div className="prop-group">
              <label>URL</label>
              <input
                type="text"
                value={element.props.url}
                onChange={(e) => updateProp('url', e.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="prop-group">
              <label>สไตล์</label>
              <div className="style-buttons">
                <button 
                  className={`style-btn primary ${element.props.style === 'primary' ? 'active' : ''}`}
                  onClick={() => updateProp('style', 'primary')}
                >Primary</button>
                <button 
                  className={`style-btn secondary ${element.props.style === 'secondary' ? 'active' : ''}`}
                  onClick={() => updateProp('style', 'secondary')}
                >Secondary</button>
                <button 
                  className={`style-btn outline ${element.props.style === 'outline' ? 'active' : ''}`}
                  onClick={() => updateProp('style', 'outline')}
                >Outline</button>
              </div>
            </div>
          </>
        );

      case 'spacer':
        return (
          <div className="prop-group">
            <label>ความสูง (px)</label>
            <input
              type="number"
              value={element.props.height}
              onChange={(e) => updateProp('height', parseInt(e.target.value) || 0)}
              min={0}
              max={500}
            />
          </div>
        );

      case 'divider':
        return (
          <>
            <div className="prop-group">
              <label>สไตล์เส้น</label>
              <select
                value={element.props.style}
                onChange={(e) => updateProp('style', e.target.value)}
              >
                <option value="solid">เส้นทึบ</option>
                <option value="dashed">เส้นประ</option>
                <option value="dotted">จุด</option>
              </select>
            </div>
            <div className="prop-group">
              <label>สีเส้น</label>
              <input
                type="color"
                value={element.props.color}
                onChange={(e) => updateProp('color', e.target.value)}
              />
            </div>
          </>
        );

      case 'columns':
        return (
          <>
            <div className="prop-group">
              <label>จำนวนคอลัมน์</label>
              <select
                value={element.props.columns}
                onChange={(e) => updateProp('columns', parseInt(e.target.value))}
              >
                <option value={2}>2 คอลัมน์</option>
                <option value={3}>3 คอลัมน์</option>
                <option value={4}>4 คอลัมน์</option>
              </select>
            </div>
            <div className="prop-group">
              <label>ช่องว่าง (px)</label>
              <input
                type="number"
                value={element.props.gap}
                onChange={(e) => updateProp('gap', parseInt(e.target.value) || 0)}
                min={0}
                max={100}
              />
            </div>
          </>
        );

      default:
        return <p>ไม่มีการตั้งค่า</p>;
    }
  };

  return (
    <div className="properties-panel">
      <div className="panel-header">
        <h3>
          <Settings size={18} />
          แก้ไข {element.type}
        </h3>
        <button onClick={onClose}>
          <X size={18} />
        </button>
      </div>
      <div className="panel-content">
        {renderProperties()}
      </div>
    </div>
  );
};

// Main Visual Builder Component
const VisualBuilder = () => {
  const navigate = useNavigate();
  const [elements, setElements] = useState([]);
  const [selectedElement, setSelectedElement] = useState(null);
  const [activeCategory, setActiveCategory] = useState('text');
  const [deviceMode, setDeviceMode] = useState('desktop');
  const [draggedItem, setDraggedItem] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Load content
  useEffect(() => {
    const loadContent = async () => {
        try {
            const content = await getSectionContent('visual-builder');
            if (content['page-layout']) {
                const savedElements = JSON.parse(content['page-layout'].th || '[]');
                setElements(savedElements);
            }
        } catch (error) {
            console.error('Load error:', error);
        }
    };
    loadContent();
  }, []);

  // Handle drag start
  const handleDragStart = (event) => {
    const { active } = event;
    setDraggedItem(active.data.current);
  };

  // Handle drag end
  const handleDragEnd = (event) => {
    const { active, over } = event;
    setDraggedItem(null);

    if (!over) return;

    // Check if dragging from palette
    if (active.id.toString().startsWith('palette-')) {
      const component = active.data.current.component;
      const newElement = {
        id: `element-${Date.now()}`,
        type: component.type,
        props: { ...component.defaultProps },
      };
      setElements([...elements, newElement]);
      setSelectedElement(newElement);
      setHasChanges(true);
      return;
    }

    // Reordering existing elements
    if (active.id !== over.id) {
      const oldIndex = elements.findIndex((el) => el.id === active.id);
      const newIndex = elements.findIndex((el) => el.id === over.id);
      
      if (oldIndex !== -1 && newIndex !== -1) {
        setElements(arrayMove(elements, oldIndex, newIndex));
        setHasChanges(true);
      }
    }
  };

  // Update element props
  const updateElement = useCallback((id, newProps) => {
    setElements((prev) =>
      prev.map((el) => (el.id === id ? { ...el, props: newProps } : el))
    );
    setHasChanges(true);
  }, []);

  // Delete element
  const deleteElement = useCallback((id) => {
    setElements((prev) => prev.filter((el) => el.id !== id));
    if (selectedElement?.id === id) {
      setSelectedElement(null);
    }
    setHasChanges(true);
  }, [selectedElement]);

  // Duplicate element
  const duplicateElement = useCallback((element) => {
    const newElement = {
      ...element,
      id: `element-${Date.now()}`,
      props: { ...element.props },
    };
    setElements((prev) => [...prev, newElement]);
    setSelectedElement(newElement);
    setHasChanges(true);
  }, []);

  // Save
  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateContent('visual-builder', 'page-layout', {
        th: JSON.stringify(elements),
        en: JSON.stringify(elements), 
        type: 'json',
      });
      setHasChanges(false);
      alert('บันทึกเรียบร้อยแล้ว');
    } catch (error) {
      console.error('Save error:', error);
      alert('เกิดข้อผิดพลาดในการบันทึก: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const filteredComponents = COMPONENTS.filter(
    (c) => c.category === activeCategory
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="visual-builder">
        {/* Header */}
        <header className="builder-header">
          <div className="header-left">
            <button className="btn-back" onClick={() => navigate(-1)}>
              <ArrowLeft size={20} />
            </button>
            <h1>Visual Page Builder</h1>
          </div>

          <div className="header-center">
            <div className="device-switcher">
              <button
                className={deviceMode === 'desktop' ? 'active' : ''}
                onClick={() => setDeviceMode('desktop')}
              >
                <Monitor size={18} />
              </button>
              <button
                className={deviceMode === 'tablet' ? 'active' : ''}
                onClick={() => setDeviceMode('tablet')}
              >
                <Tablet size={18} />
              </button>
              <button
                className={deviceMode === 'mobile' ? 'active' : ''}
                onClick={() => setDeviceMode('mobile')}
              >
                <Smartphone size={18} />
              </button>
            </div>
          </div>

          <div className="header-right">
            <button className="btn-undo" disabled>
              <Undo2 size={18} />
            </button>
            <button className="btn-redo" disabled>
              <Redo2 size={18} />
            </button>
            <button className="btn-preview">
              <Eye size={18} />
              Preview
            </button>
            <button
              className={`btn-save ${hasChanges ? 'has-changes' : ''}`}
              onClick={handleSave}
              disabled={!hasChanges || isSaving}
            >
              {isSaving ? <RefreshCw size={18} className="spinning" /> : <Save size={18} />}
              {isSaving ? 'กำลังบันทึก...' : 'บันทึก'}
            </button>
          </div>
        </header>

        {/* Main Content */}
        <div className="builder-content">
          {/* Components Palette */}
          <aside className="components-palette">
            <div className="palette-header">
              <Palette size={18} />
              <span>Components</span>
            </div>

            {/* Categories */}
            <div className="palette-categories">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    className={activeCategory === cat.id ? 'active' : ''}
                    onClick={() => setActiveCategory(cat.id)}
                  >
                    <Icon size={16} />
                    {cat.name}
                  </button>
                );
              })}
            </div>

            {/* Components List */}
            <div className="palette-items">
              <SortableContext
                items={filteredComponents.map((c) => `palette-${c.id}`)}
                strategy={verticalListSortingStrategy}
              >
                {filteredComponents.map((component) => (
                  <DraggableComponent key={component.id} component={component} />
                ))}
              </SortableContext>
            </div>

            <div className="palette-hint">
              💡 ลากไปวางใน Canvas ด้านขวา
            </div>
          </aside>

          {/* Canvas Area */}
          <main className={`builder-canvas device-${deviceMode}`}>
            <div className="canvas-container">
              {elements.length === 0 ? (
                <div className="canvas-empty">
                  <Layers size={48} />
                  <h3>ยังไม่มี Elements</h3>
                  <p>ลาก components จากแถบซ้ายมาวางที่นี่</p>
                </div>
              ) : (
                <SortableContext
                  items={elements.map((el) => el.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {elements.map((element) => (
                    <SortableElement
                      key={element.id}
                      element={element}
                      isSelected={selectedElement?.id === element.id}
                      onSelect={setSelectedElement}
                      onDelete={deleteElement}
                      onDuplicate={duplicateElement}
                    />
                  ))}
                </SortableContext>
              )}
            </div>
          </main>

          {/* Properties Panel */}
          {selectedElement && (
            <PropertiesPanel
              element={selectedElement}
              onChange={updateElement}
              onClose={() => setSelectedElement(null)}
            />
          )}
        </div>

        {/* Drag Overlay */}
        <DragOverlay>
          {draggedItem?.component && (
            <div className="drag-preview">
              {React.createElement(draggedItem.component.icon, { size: 20 })}
              <span>{draggedItem.component.name}</span>
            </div>
          )}
        </DragOverlay>
      </div>
    </DndContext>
  );
};

export default VisualBuilder;
