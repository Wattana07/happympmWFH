/**
 * Settings Page
 * Happy MPM CMS
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getAllSettings, setMultipleSettings, SETTINGS_KEYS } from '../../lib/api/settings';
import { Save, Globe, Palette, Share2, Mail, BarChart3 } from 'lucide-react';
import './Settings.css';

const Settings = () => {
  const { profile } = useAuth();
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const data = await getAllSettings();
      setSettings(data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => {
    setSettings({ ...settings, [key]: value });
    setHasChanges(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await setMultipleSettings(settings, profile.id);
      setHasChanges(false);
      alert('บันทึกการตั้งค่าเรียบร้อย');
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('เกิดข้อผิดพลาดในการบันทึก');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'general', label: 'ทั่วไป', icon: Globe },
    { id: 'theme', label: 'ธีมและสไตล์', icon: Palette },
    { id: 'social', label: 'โซเชียลมีเดีย', icon: Share2 },
    { id: 'contact', label: 'ข้อมูลติดต่อ', icon: Mail },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  if (loading) {
    return (
      <div className="settings-loading">
        <div className="loading-spinner"></div>
        <p>กำลังโหลด...</p>
      </div>
    );
  }

  return (
    <div className="settings-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">ตั้งค่าเว็บไซต์</h1>
          <p className="page-subtitle">จัดการการตั้งค่าทั่วไปของเว็บไซต์</p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={handleSave}
          disabled={saving || !hasChanges}
        >
          <Save size={20} />
          {saving ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
        </button>
      </div>

      <div className="settings-container">
        {/* Tabs */}
        <div className="settings-tabs">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                className={`tab-item ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="settings-content">
          {/* General */}
          {activeTab === 'general' && (
            <div className="settings-section">
              <h2>ข้อมูลเว็บไซต์</h2>
              
              <div className="form-group">
                <label>ชื่อเว็บไซต์ (ไทย)</label>
                <input
                  type="text"
                  value={settings[SETTINGS_KEYS.SITE_NAME]?.th || ''}
                  onChange={(e) => handleChange(SETTINGS_KEYS.SITE_NAME, {
                    ...settings[SETTINGS_KEYS.SITE_NAME],
                    th: e.target.value
                  })}
                  placeholder="Happy MPM"
                />
              </div>

              <div className="form-group">
                <label>ชื่อเว็บไซต์ (English)</label>
                <input
                  type="text"
                  value={settings[SETTINGS_KEYS.SITE_NAME]?.en || ''}
                  onChange={(e) => handleChange(SETTINGS_KEYS.SITE_NAME, {
                    ...settings[SETTINGS_KEYS.SITE_NAME],
                    en: e.target.value
                  })}
                  placeholder="Happy MPM"
                />
              </div>

              <div className="form-group">
                <label>คำอธิบายเว็บไซต์</label>
                <textarea
                  value={settings[SETTINGS_KEYS.SITE_DESCRIPTION]?.th || ''}
                  onChange={(e) => handleChange(SETTINGS_KEYS.SITE_DESCRIPTION, {
                    ...settings[SETTINGS_KEYS.SITE_DESCRIPTION],
                    th: e.target.value
                  })}
                  placeholder="คำอธิบายสั้นๆ เกี่ยวกับเว็บไซต์"
                  rows={3}
                />
              </div>
            </div>
          )}

          {/* Theme */}
          {activeTab === 'theme' && (
            <div className="settings-section">
              <h2>ธีมและสไตล์</h2>
              
              <div className="form-row">
                <div className="form-group">
                  <label>สีหลัก (Primary)</label>
                  <div className="color-input">
                    <input
                      type="color"
                      value={settings[SETTINGS_KEYS.PRIMARY_COLOR] || '#2563eb'}
                      onChange={(e) => handleChange(SETTINGS_KEYS.PRIMARY_COLOR, e.target.value)}
                    />
                    <input
                      type="text"
                      value={settings[SETTINGS_KEYS.PRIMARY_COLOR] || '#2563eb'}
                      onChange={(e) => handleChange(SETTINGS_KEYS.PRIMARY_COLOR, e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>สีรอง (Secondary)</label>
                  <div className="color-input">
                    <input
                      type="color"
                      value={settings[SETTINGS_KEYS.SECONDARY_COLOR] || '#1e40af'}
                      onChange={(e) => handleChange(SETTINGS_KEYS.SECONDARY_COLOR, e.target.value)}
                    />
                    <input
                      type="text"
                      value={settings[SETTINGS_KEYS.SECONDARY_COLOR] || '#1e40af'}
                      onChange={(e) => handleChange(SETTINGS_KEYS.SECONDARY_COLOR, e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>สีเน้น (Accent)</label>
                  <div className="color-input">
                    <input
                      type="color"
                      value={settings[SETTINGS_KEYS.ACCENT_COLOR] || '#f59e0b'}
                      onChange={(e) => handleChange(SETTINGS_KEYS.ACCENT_COLOR, e.target.value)}
                    />
                    <input
                      type="text"
                      value={settings[SETTINGS_KEYS.ACCENT_COLOR] || '#f59e0b'}
                      onChange={(e) => handleChange(SETTINGS_KEYS.ACCENT_COLOR, e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Font Family</label>
                <select
                  value={settings[SETTINGS_KEYS.FONT_FAMILY] || 'Kanit, sans-serif'}
                  onChange={(e) => handleChange(SETTINGS_KEYS.FONT_FAMILY, e.target.value)}
                >
                  <option value="Kanit, sans-serif">Kanit</option>
                  <option value="Sarabun, sans-serif">Sarabun</option>
                  <option value="Prompt, sans-serif">Prompt</option>
                  <option value="Noto Sans Thai, sans-serif">Noto Sans Thai</option>
                </select>
              </div>
            </div>
          )}

          {/* Social */}
          {activeTab === 'social' && (
            <div className="settings-section">
              <h2>ลิงก์โซเชียลมีเดีย</h2>
              
              <div className="form-group">
                <label>Facebook</label>
                <input
                  type="url"
                  value={settings[SETTINGS_KEYS.FACEBOOK_URL] || ''}
                  onChange={(e) => handleChange(SETTINGS_KEYS.FACEBOOK_URL, e.target.value)}
                  placeholder="https://facebook.com/yourpage"
                />
              </div>

              <div className="form-group">
                <label>Instagram</label>
                <input
                  type="url"
                  value={settings[SETTINGS_KEYS.INSTAGRAM_URL] || ''}
                  onChange={(e) => handleChange(SETTINGS_KEYS.INSTAGRAM_URL, e.target.value)}
                  placeholder="https://instagram.com/yourpage"
                />
              </div>

              <div className="form-group">
                <label>LINE Official</label>
                <input
                  type="url"
                  value={settings[SETTINGS_KEYS.LINE_URL] || ''}
                  onChange={(e) => handleChange(SETTINGS_KEYS.LINE_URL, e.target.value)}
                  placeholder="https://line.me/yourpage"
                />
              </div>

              <div className="form-group">
                <label>YouTube</label>
                <input
                  type="url"
                  value={settings[SETTINGS_KEYS.YOUTUBE_URL] || ''}
                  onChange={(e) => handleChange(SETTINGS_KEYS.YOUTUBE_URL, e.target.value)}
                  placeholder="https://youtube.com/yourchannel"
                />
              </div>

              <div className="form-group">
                <label>TikTok</label>
                <input
                  type="url"
                  value={settings[SETTINGS_KEYS.TIKTOK_URL] || ''}
                  onChange={(e) => handleChange(SETTINGS_KEYS.TIKTOK_URL, e.target.value)}
                  placeholder="https://tiktok.com/@yourpage"
                />
              </div>
            </div>
          )}

          {/* Contact */}
          {activeTab === 'contact' && (
            <div className="settings-section">
              <h2>ข้อมูลติดต่อ</h2>
              
              <div className="form-group">
                <label>อีเมล</label>
                <input
                  type="email"
                  value={settings[SETTINGS_KEYS.CONTACT_EMAIL] || ''}
                  onChange={(e) => handleChange(SETTINGS_KEYS.CONTACT_EMAIL, e.target.value)}
                  placeholder="contact@example.com"
                />
              </div>

              <div className="form-group">
                <label>เบอร์โทรศัพท์</label>
                <input
                  type="tel"
                  value={settings[SETTINGS_KEYS.CONTACT_PHONE] || ''}
                  onChange={(e) => handleChange(SETTINGS_KEYS.CONTACT_PHONE, e.target.value)}
                  placeholder="02-xxx-xxxx"
                />
              </div>

              <div className="form-group">
                <label>ที่อยู่</label>
                <textarea
                  value={settings[SETTINGS_KEYS.CONTACT_ADDRESS] || ''}
                  onChange={(e) => handleChange(SETTINGS_KEYS.CONTACT_ADDRESS, e.target.value)}
                  placeholder="ที่อยู่สำนักงาน"
                  rows={3}
                />
              </div>
            </div>
          )}

          {/* Analytics */}
          {activeTab === 'analytics' && (
            <div className="settings-section">
              <h2>Analytics & Tracking</h2>
              
              <div className="form-group">
                <label>Google Analytics ID</label>
                <input
                  type="text"
                  value={settings[SETTINGS_KEYS.GOOGLE_ANALYTICS_ID] || ''}
                  onChange={(e) => handleChange(SETTINGS_KEYS.GOOGLE_ANALYTICS_ID, e.target.value)}
                  placeholder="G-XXXXXXXXXX"
                />
                <small>รหัส Measurement ID จาก Google Analytics 4</small>
              </div>

              <div className="form-group">
                <label>Facebook Pixel ID</label>
                <input
                  type="text"
                  value={settings[SETTINGS_KEYS.FACEBOOK_PIXEL_ID] || ''}
                  onChange={(e) => handleChange(SETTINGS_KEYS.FACEBOOK_PIXEL_ID, e.target.value)}
                  placeholder="XXXXXXXXXXXXXXX"
                />
                <small>รหัส Pixel จาก Facebook Business</small>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;

