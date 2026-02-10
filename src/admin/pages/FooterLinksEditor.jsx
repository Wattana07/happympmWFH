/**
 * Footer Links Editor - แก้ไขลิงก์ใน Footer หน้าบ้าน
 * Happy MPM CMS
 */

import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Trash2, GripVertical, Save } from 'lucide-react';
import './FooterLinksEditor.css';

/* ลิงก์ด่วนชี้ไปที่ section ต่างๆ ในหน้าแรก */
const DEFAULT_QUICK_LINKS = [
  { label: 'หน้าแรก', path: '/' },
  { label: 'ผลิตภัณฑ์', path: '/#products' },
  { label: 'ร่วมธุรกิจกับเรา', path: '/#join-business' },
  { label: 'โปรโมชั่น', path: '/#promotions' },
  { label: 'ข่าวสารและบทความ', path: '/#all-news' },
  { label: 'คลังความรู้', path: '/#knowledge-base' },
  { label: 'บริการและเครื่องมือ', path: '/#business-tools' },
  { label: 'ติดต่อเรา', path: '/#contact-us' },
];

const DEFAULT_PRODUCT_LINKS = [
  { label: 'ผลิตภัณฑ์', path: '/#products' },
  { label: 'โปรโมชั่น', path: '/all-promotions' },
  { label: 'ปฏิทินกิจกรรม', path: '/calendar-of-events' },
  { label: 'วิสัยทัศน์และพันธกิจ', path: '/vision' },
  { label: 'ทีมผู้บริหาร', path: '/executive' },
];

export default function FooterLinksEditor() {
  const [quickLinks, setQuickLinks] = useState([...DEFAULT_QUICK_LINKS]);
  const [productLinks, setProductLinks] = useState([...DEFAULT_PRODUCT_LINKS]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    loadFooterLinks();
  }, []);

  const loadFooterLinks = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('site_content')
        .select('*')
        .eq('section_id', 'footer')
        .eq('content_key', 'links')
        .maybeSingle();

      if (error) throw error;

      if (data?.content_value_th) {
        try {
          const parsed = typeof data.content_value_th === 'string'
            ? JSON.parse(data.content_value_th)
            : data.content_value_th;
          if (parsed.quickLinks?.length) setQuickLinks(parsed.quickLinks);
          if (parsed.productLinks?.length) setProductLinks(parsed.productLinks);
        } catch (e) {
          console.warn('Parse footer links:', e);
        }
      }
    } catch (err) {
      console.error('Load footer links:', err);
      setMessage({ type: 'error', text: 'โหลดข้อมูลไม่สำเร็จ' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const payload = {
        quickLinks,
        productLinks,
      };
      const jsonStr = JSON.stringify(payload);

      const { data: existing } = await supabase
        .from('site_content')
        .select('id')
        .eq('section_id', 'footer')
        .eq('content_key', 'links')
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from('site_content')
          .update({
            content_value_th: jsonStr,
            content_value_en: jsonStr,
            content_type: 'json',
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('site_content')
          .insert({
            section_id: 'footer',
            content_key: 'links',
            content_value_th: jsonStr,
            content_value_en: jsonStr,
            content_type: 'json',
            is_active: true,
            sort_order: 0,
          });
        if (error) throw error;
      }
      setMessage({ type: 'success', text: 'บันทึกลิงก์ Footer สำเร็จ' });
    } catch (err) {
      console.error('Save footer links:', err);
      setMessage({ type: 'error', text: err.message || 'บันทึกไม่สำเร็จ' });
    } finally {
      setSaving(false);
    }
  };

  const addLink = (type) => {
    if (type === 'quick') {
      setQuickLinks((prev) => [...prev, { label: '', path: '/' }]);
    } else {
      setProductLinks((prev) => [...prev, { label: '', path: '/' }]);
    }
  };

  const updateLink = (type, index, field, value) => {
    if (type === 'quick') {
      setQuickLinks((prev) => {
        const next = [...prev];
        next[index] = { ...next[index], [field]: value };
        return next;
      });
    } else {
      setProductLinks((prev) => {
        const next = [...prev];
        next[index] = { ...next[index], [field]: value };
        return next;
      });
    }
  };

  const removeLink = (type, index) => {
    if (type === 'quick') {
      setQuickLinks((prev) => prev.filter((_, i) => i !== index));
    } else {
      setProductLinks((prev) => prev.filter((_, i) => i !== index));
    }
  };

  if (loading) {
    return (
      <div className="footer-links-editor">
        <div className="footer-links-loading">กำลังโหลด...</div>
      </div>
    );
  }

  return (
    <div className="footer-links-editor">
      <div className="footer-links-header">
        <h1 className="footer-links-title">แก้ไขลิงก์ Footer (หน้าบ้าน)</h1>
        <p className="footer-links-subtitle">ลิงก์ที่แสดงในส่วน Footer ของเว็บไซต์หลัก</p>
      </div>

      {message && (
        <div className={`footer-links-message footer-links-message--${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="footer-links-grid">
        <div className="footer-links-card">
          <h2 className="footer-links-card-title">ลิงก์ด่วน</h2>
          <ul className="footer-links-list">
            {quickLinks.map((item, index) => (
              <li key={index} className="footer-links-item">
                <span className="footer-links-drag"><GripVertical size={16} /></span>
                <input
                  type="text"
                  placeholder="ข้อความลิงก์"
                  value={item.label}
                  onChange={(e) => updateLink('quick', index, 'label', e.target.value)}
                  className="footer-links-input footer-links-input--label"
                />
                <input
                  type="text"
                  placeholder="path เช่น / หรือ /all-news"
                  value={item.path}
                  onChange={(e) => updateLink('quick', index, 'path', e.target.value)}
                  className="footer-links-input footer-links-input--path"
                />
                <button
                  type="button"
                  className="footer-links-btn-remove"
                  onClick={() => removeLink('quick', index)}
                  title="ลบ"
                >
                  <Trash2 size={18} />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="footer-links-btn-add" onClick={() => addLink('quick')}>
            <Plus size={18} /> เพิ่มลิงก์ด่วน
          </button>
        </div>

        <div className="footer-links-card">
          <h2 className="footer-links-card-title">ผลิตภัณฑ์และบริการ</h2>
          <ul className="footer-links-list">
            {productLinks.map((item, index) => (
              <li key={index} className="footer-links-item">
                <span className="footer-links-drag"><GripVertical size={16} /></span>
                <input
                  type="text"
                  placeholder="ข้อความลิงก์"
                  value={item.label}
                  onChange={(e) => updateLink('product', index, 'label', e.target.value)}
                  className="footer-links-input footer-links-input--label"
                />
                <input
                  type="text"
                  placeholder="path เช่น /#products หรือ /all-promotions"
                  value={item.path}
                  onChange={(e) => updateLink('product', index, 'path', e.target.value)}
                  className="footer-links-input footer-links-input--path"
                />
                <button
                  type="button"
                  className="footer-links-btn-remove"
                  onClick={() => removeLink('product', index)}
                  title="ลบ"
                >
                  <Trash2 size={18} />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="footer-links-btn-add" onClick={() => addLink('product')}>
            <Plus size={18} /> เพิ่มลิงก์
          </button>
        </div>
      </div>

      <div className="footer-links-actions">
        <button
          type="button"
          className="footer-links-btn-save"
          onClick={handleSave}
          disabled={saving}
        >
          <Save size={18} /> {saving ? 'กำลังบันทึก...' : 'บันทึก'}
        </button>
      </div>
    </div>
  );
}
