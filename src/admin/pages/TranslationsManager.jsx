/**
 * Translations Manager Page
 * Happy MPM CMS
 * 
 * หน้าจัดการ Translations - จัดการข้อความหลายภาษา
 * แสดงและแก้ไขข้อมูลจาก translations.js และ CMS
 */

import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { logCreate, logUpdate, logDelete } from '../../lib/activityLogger';
import { translations as staticTranslations } from '../../translations';
import {
  Languages,
  Search,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Database,
  FileCode,
} from 'lucide-react';
import './TranslationsManager.css';

const LANGUAGE_LABELS = {
  th: { name: 'ไทย', flag: '🇹🇭', native: 'ภาษาไทย' },
  en: { name: 'English', flag: '🇬🇧', native: 'English' },
  id: { name: 'Indonesian', flag: '🇮🇩', native: 'Bahasa Indonesia' },
  ms: { name: 'Malay', flag: '🇲🇾', native: 'Bahasa Melayu' },
  ar: { name: 'Arabic', flag: '🇸🇦', native: 'العربية', rtl: true },
};

const TranslationsManager = () => {
  const [cmsTranslations, setCmsTranslations] = useState([]);
  const [staticTranslationsData, setStaticTranslationsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingKey, setEditingKey] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [viewMode, setViewMode] = useState('all'); // 'all', 'cms', 'static'
  const [newForm, setNewForm] = useState({
    content_key: '',
    content_value_th: '{}',
    content_value_en: '{}',
    content_value_id: '{}',
    content_value_ms: '{}',
    content_value_ar: '{}',
  });

  // Load translations from CMS
  const loadCmsTranslations = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('site_content')
        .select('*')
        .eq('section_id', 'translations')
        .eq('is_active', true)
        .order('content_key');

      if (error) {
        console.error('Error loading CMS translations:', error);
        setCmsTranslations([]);
        return;
      }

      setCmsTranslations(data || []);
    } catch (error) {
      console.error('Error loading CMS translations:', error);
      setCmsTranslations([]);
    }
  }, []);

  // Load static translations from translations.js
  const loadStaticTranslations = useCallback(() => {
    try {
      if (!staticTranslations || typeof staticTranslations !== 'object') {
        console.warn('staticTranslations is not available');
        setStaticTranslationsData([]);
        return;
      }

      const staticData = [];
      // const languages = ['th', 'en', 'id', 'ms', 'ar']; // Not used
      
      // Get all top-level keys from Thai (excluding language codes like 'th', 'en', etc.)
      const thData = staticTranslations.th || {};
      const thKeys = Object.keys(thData).filter(key => 
        !['th', 'en', 'id', 'ms', 'ar'].includes(key) && 
        typeof thData[key] === 'object' && 
        thData[key] !== null &&
        !Array.isArray(thData[key])
      );
      
      thKeys.forEach(key => {
        try {
          const item = {
            content_key: key,
            source: 'static',
            content_value_th: JSON.stringify(thData[key] || {}, null, 2),
            content_value_en: JSON.stringify(staticTranslations.en?.[key] || {}, null, 2),
            content_value_id: JSON.stringify(staticTranslations.id?.[key] || {}, null, 2),
            content_value_ms: JSON.stringify(staticTranslations.ms?.[key] || {}, null, 2),
            content_value_ar: JSON.stringify(staticTranslations.ar?.[key] || {}, null, 2),
          };
          staticData.push(item);
        } catch (e) {
          console.warn(`Error processing key ${key}:`, e);
        }
      });
      
      // Sort by key name
      staticData.sort((a, b) => a.content_key.localeCompare(b.content_key));
      
      setStaticTranslationsData(staticData);
    } catch (error) {
      console.error('Error loading static translations:', error);
      setStaticTranslationsData([]);
    }
  }, []);

  // Load all translations
  const loadTranslations = useCallback(async () => {
    setLoading(true);
    await loadCmsTranslations();
    loadStaticTranslations();
    setLoading(false);
  }, [loadCmsTranslations, loadStaticTranslations]);

  // Initial load
  useEffect(() => {
    loadTranslations();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('translations-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'site_content',
          filter: 'section_id=eq.translations'
        },
        (payload) => {
          console.log('Translations updated:', payload);
          loadTranslations();
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [loadTranslations]);

  // Start editing
  const startEdit = (item) => {
    setEditingKey(item.content_key);
    
    // If editing static translation, load current values
    let formData = {
      content_key: item.content_key,
      content_value_th: item.content_value_th || '{}',
      content_value_en: item.content_value_en || '{}',
      content_value_id: item.content_value_id || '{}',
      content_value_ms: item.content_value_ms || '{}',
      content_value_ar: item.content_value_ar || '{}',
    };

    // If item has source 'static', format JSON properly
    if (item.source === 'static') {
      // Values are already JSON strings from loadStaticTranslations
      formData = {
        content_key: item.content_key,
        content_value_th: item.content_value_th || '{}',
        content_value_en: item.content_value_en || '{}',
        content_value_id: item.content_value_id || '{}',
        content_value_ms: item.content_value_ms || '{}',
        content_value_ar: item.content_value_ar || '{}',
      };
    }

    setEditForm(formData);
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingKey(null);
    setEditForm({});
  };

  // Save translation
  const saveTranslation = async () => {
    try {
      setSaving(true);

      // Validate JSON
      const languages = ['th', 'en', 'id', 'ms', 'ar'];
      for (const lang of languages) {
        const field = `content_value_${lang}`;
        try {
          JSON.parse(editForm[field] || '{}');
        } catch (e) {
          alert(`JSON ไม่ถูกต้องในภาษา ${LANGUAGE_LABELS[lang].name}: ${e.message}`);
          setSaving(false);
          return;
        }
      }

      // Check if exists in CMS
      const existing = cmsTranslations.find(t => t.content_key === editForm.content_key);

      if (existing) {
        // Update existing CMS record
        const { error } = await supabase
          .from('site_content')
          .update({
            content_value_th: editForm.content_value_th,
            content_value_en: editForm.content_value_en,
            content_value_id: editForm.content_value_id,
            content_value_ms: editForm.content_value_ms,
            content_value_ar: editForm.content_value_ar,
            updated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);

        if (error) throw error;

        await logUpdate('site_content', existing.id, 'translations', editForm.content_key);
      } else {
        // Insert new CMS record (from static or new)
        // This will override static translations in frontend
        const { error } = await supabase
          .from('site_content')
          .insert({
            section_id: 'translations',
            content_key: editForm.content_key,
            content_type: 'json',
            content_value_th: editForm.content_value_th,
            content_value_en: editForm.content_value_en,
            content_value_id: editForm.content_value_id,
            content_value_ms: editForm.content_value_ms,
            content_value_ar: editForm.content_value_ar,
            is_active: true,
          });

        if (error) throw error;

        // Log as create if new, or update if from static
        const isFromStatic = staticTranslationsData.find(s => s.content_key === editForm.content_key);
        if (isFromStatic) {
          // This is migrating from static to CMS
          console.log(`Migrated "${editForm.content_key}" from static to CMS`);
        }
      }

      setEditingKey(null);
      setEditForm({});
      await loadCmsTranslations();
    } catch (error) {
      console.error('Error saving translation:', error);
      alert('เกิดข้อผิดพลาดในการบันทึก: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Add new translation
  const addTranslation = async () => {
    try {
      setSaving(true);

      // Validate
      if (!newForm.content_key.trim()) {
        alert('กรุณากรอก Content Key');
        setSaving(false);
        return;
      }

      // Validate JSON
      const languages = ['th', 'en', 'id', 'ms', 'ar'];
      for (const lang of languages) {
        const field = `content_value_${lang}`;
        try {
          JSON.parse(newForm[field] || '{}');
        } catch (e) {
          alert(`JSON ไม่ถูกต้องในภาษา ${LANGUAGE_LABELS[lang].name}: ${e.message}`);
          setSaving(false);
          return;
        }
      }

      // Check if key exists in CMS
      const exists = cmsTranslations.find(t => t.content_key === newForm.content_key);
      if (exists) {
        alert('Content Key นี้มีอยู่แล้วใน CMS');
        setSaving(false);
        return;
      }

      // Insert
      const { error } = await supabase
        .from('site_content')
        .insert({
          section_id: 'translations',
          content_key: newForm.content_key,
          content_type: 'json',
          content_value_th: newForm.content_value_th,
          content_value_en: newForm.content_value_en,
          content_value_id: newForm.content_value_id,
          content_value_ms: newForm.content_value_ms,
          content_value_ar: newForm.content_value_ar,
          is_active: true,
        });

      if (error) throw error;

      await logCreate('site_content', 'translations', newForm.content_key);

      setShowAddForm(false);
      setNewForm({
        content_key: '',
        content_value_th: '{}',
        content_value_en: '{}',
        content_value_id: '{}',
        content_value_ms: '{}',
        content_value_ar: '{}',
      });
      await loadCmsTranslations();
    } catch (error) {
      console.error('Error adding translation:', error);
      alert('เกิดข้อผิดพลาดในการเพิ่ม: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete translation
  const deleteTranslation = async (item) => {
    if (!window.confirm(`ต้องการลบ "${item.content_key}" ใช่หรือไม่?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('site_content')
        .update({ is_active: false })
        .eq('id', item.id);

      if (error) throw error;

      await logDelete('site_content', item.id, 'translations', item.content_key);
      await loadCmsTranslations();
    } catch (error) {
      console.error('Error deleting translation:', error);
      alert('เกิดข้อผิดพลาดในการลบ: ' + error.message);
    }
  };

  // Get all translations (CMS + Static)
  const allTranslations = [
    ...cmsTranslations.map(t => ({ ...t, source: 'cms' })),
    ...staticTranslationsData.filter(s => !cmsTranslations.find(c => c.content_key === s.content_key))
  ];

  // Filter by view mode
  let displayTranslations = allTranslations;
  if (viewMode === 'cms') {
    displayTranslations = cmsTranslations.map(t => ({ ...t, source: 'cms' }));
  } else if (viewMode === 'static') {
    displayTranslations = staticTranslationsData;
  }

  // Filter by search term
  const filteredTranslations = displayTranslations.filter(item =>
    item.content_key.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Parse JSON safely
  const parseJSON = (str) => {
    try {
      return JSON.parse(str || '{}');
    } catch {
      return {};
    }
  };

  // Migrate all static translations to CMS
  const migrateAllStatic = async () => {
    if (!staticTranslationsData || staticTranslationsData.length === 0) {
      alert('ไม่มีข้อมูล static translations ที่จะ migrate');
      return;
    }

    if (!window.confirm(`ต้องการ migrate ข้อมูลทั้งหมดจาก translations.js ไปยัง CMS ใช่หรือไม่?\n\nจะอัพเดท/เพิ่ม ${staticTranslationsData.length} translations\n\nหมายเหตุ: ข้อมูลที่มีอยู่แล้วใน CMS จะถูกอัพเดทด้วยข้อมูลจาก translations.js`)) {
      return;
    }

    try {
      setSaving(true);
      let successCount = 0;
      let updateCount = 0;
      let skipCount = 0;
      let errorCount = 0;

      for (const item of staticTranslationsData) {
        if (!item || !item.content_key) {
          errorCount++;
          continue;
        }
        try {
          // Validate JSON
          const languages = ['th', 'en', 'id', 'ms', 'ar'];
          let hasError = false;
          for (const lang of languages) {
            try {
              JSON.parse(item[`content_value_${lang}`] || '{}');
            } catch (e) {
              console.warn(`Invalid JSON for ${item.content_key} (${lang}):`, e);
              hasError = true;
              break;
            }
          }

          if (hasError) {
            errorCount++;
            continue;
          }

          // Check if already exists in CMS
          const exists = cmsTranslations.find(t => t.content_key === item.content_key);
          
          if (exists) {
            // Update existing record with data from static translations
            const { error } = await supabase
              .from('site_content')
              .update({
                content_value_th: item.content_value_th,
                content_value_en: item.content_value_en,
                content_value_id: item.content_value_id,
                content_value_ms: item.content_value_ms,
                content_value_ar: item.content_value_ar,
                updated_at: new Date().toISOString(),
              })
              .eq('id', exists.id);

            if (error) {
              console.error(`Error updating ${item.content_key}:`, error);
              errorCount++;
            } else {
              updateCount++;
              await logUpdate('site_content', exists.id, item.content_key, 'Updated from static translations');
            }
          } else {
            // Insert new record to CMS
            const { error } = await supabase
              .from('site_content')
              .insert({
                section_id: 'translations',
                content_key: item.content_key,
                content_type: 'json',
                content_value_th: item.content_value_th,
                content_value_en: item.content_value_en,
                content_value_id: item.content_value_id,
                content_value_ms: item.content_value_ms,
                content_value_ar: item.content_value_ar,
                is_active: true,
              });

            if (error) {
              console.error(`Error migrating ${item.content_key}:`, error);
              errorCount++;
            } else {
              successCount++;
              await logCreate('site_content', 'translations', item.content_key, 'Migrated from static translations');
            }
          }
        } catch (error) {
          console.error(`Error processing ${item.content_key}:`, error);
          errorCount++;
        }
      }

      await loadCmsTranslations();
      
      alert(
        `Migration เสร็จสิ้น!\n\n` +
        `✅ เพิ่มสำเร็จ: ${successCount}\n` +
        `🔄 อัพเดท: ${updateCount}\n` +
        `⏭️ ข้าม: ${skipCount}\n` +
        `❌ เกิดข้อผิดพลาด: ${errorCount}`
      );
    } catch (error) {
      console.error('Error migrating translations:', error);
      alert('เกิดข้อผิดพลาดในการ migrate: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="translations-manager">
      <div className="page-header">
        <div className="header-left">
          <Languages size={24} />
          <div>
            <h1>จัดการภาษา (Translations)</h1>
            <p className="page-subtitle">จัดการข้อความหลายภาษา - แสดงและแก้ไขจาก translations.js และ CMS</p>
          </div>
        </div>
        <div className="header-actions">
          {staticTranslationsData.length > 0 && (
            <button
              className="btn btn-success"
              onClick={migrateAllStatic}
              disabled={saving || loading}
              title="Migrate ข้อมูลทั้งหมดจาก translations.js ไปยัง CMS"
            >
              <Database size={18} />
              Migrate ทั้งหมด ({staticTranslationsData.length})
            </button>
          )}
          <button
            className="btn btn-primary"
            onClick={() => setShowAddForm(true)}
          >
            <Plus size={18} />
            เพิ่มใหม่
          </button>
          <button
            className="btn btn-secondary"
            onClick={loadTranslations}
            disabled={loading}
          >
            <RefreshCw size={18} className={loading ? 'spinning' : ''} />
            รีเฟรช
          </button>
        </div>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="add-form-card">
          <div className="form-header">
            <h3>เพิ่ม Translation ใหม่</h3>
            <button onClick={() => setShowAddForm(false)}>
              <X size={20} />
            </button>
          </div>
          <div className="form-content">
            <div className="form-group">
              <label>Content Key *</label>
              <input
                type="text"
                value={newForm.content_key}
                onChange={(e) => setNewForm({ ...newForm, content_key: e.target.value })}
                placeholder="เช่น common, nav, promotions"
              />
            </div>
            {['th', 'en', 'id', 'ms', 'ar'].map(lang => (
              <div key={lang} className="form-group">
                <label>
                  {LANGUAGE_LABELS[lang].flag} {LANGUAGE_LABELS[lang].name} (JSON) *
                </label>
                <textarea
                  value={newForm[`content_value_${lang}`]}
                  onChange={(e) => setNewForm({ ...newForm, [`content_value_${lang}`]: e.target.value })}
                  placeholder={`{"key": "value"}`}
                  rows={4}
                />
              </div>
            ))}
            <div className="form-actions">
              <button className="btn btn-secondary" onClick={() => setShowAddForm(false)}>
                ยกเลิก
              </button>
              <button className="btn btn-primary" onClick={addTranslation} disabled={saving}>
                <Save size={18} />
                {saving ? 'กำลังบันทึก...' : 'บันทึก'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filter */}
      <div className="search-filter-bar">
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="ค้นหา Content Key..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="view-mode-toggle">
          <button
            className={`view-mode-btn ${viewMode === 'all' ? 'active' : ''}`}
            onClick={() => setViewMode('all')}
          >
            ทั้งหมด ({allTranslations.length})
          </button>
          <button
            className={`view-mode-btn ${viewMode === 'cms' ? 'active' : ''}`}
            onClick={() => setViewMode('cms')}
          >
            <Database size={16} />
            CMS ({cmsTranslations.length})
          </button>
          <button
            className={`view-mode-btn ${viewMode === 'static' ? 'active' : ''}`}
            onClick={() => setViewMode('static')}
          >
            <FileCode size={16} />
            Static ({staticTranslationsData.length})
          </button>
        </div>
      </div>

      {/* Translations List */}
      {loading ? (
        <div className="loading-state">
          <RefreshCw size={32} className="spinning" />
          <p>กำลังโหลด...</p>
        </div>
      ) : filteredTranslations.length === 0 ? (
        <div className="empty-state">
          <Languages size={48} />
          <p>ไม่พบ Translations</p>
          <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
            <Plus size={18} />
            เพิ่ม Translation ใหม่
          </button>
        </div>
      ) : (
        <div className="translations-table-container">
          <table className="translations-table">
            <thead>
              <tr>
                <th style={{ width: '200px' }}>Content Key</th>
                <th style={{ width: '80px' }}>Source</th>
                <th>🇹🇭 ไทย</th>
                <th>🇬🇧 English</th>
                <th>🇮🇩 Indonesian</th>
                <th>🇲🇾 Malay</th>
                <th>🇸🇦 Arabic</th>
                <th style={{ width: '100px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTranslations.map((item, index) => (
                <tr key={item.id || `static-${item.content_key}` || `item-${index}`} className={editingKey === item.content_key ? 'editing' : ''}>
                  {editingKey === item.content_key ? (
                    // Edit Mode - Full Row
                    <>
                      <td>
                        <strong>{item.content_key}</strong>
                      </td>
                      <td>
                        {item.source && (
                          <span className={`source-badge ${item.source === 'cms' ? 'cms' : 'static'}`}>
                            {item.source === 'cms' ? <Database size={12} /> : <FileCode size={12} />}
                            {item.source}
                          </span>
                        )}
                      </td>
                      {['th', 'en', 'id', 'ms', 'ar'].map(lang => (
                        <td key={lang}>
                          <textarea
                            className="edit-textarea"
                            value={editForm[`content_value_${lang}`]}
                            onChange={(e) => setEditForm({ ...editForm, [`content_value_${lang}`]: e.target.value })}
                            rows={3}
                            placeholder="JSON..."
                          />
                        </td>
                      ))}
                      <td>
                        <div className="action-buttons">
                          <button className="btn-icon btn-success" onClick={saveTranslation} disabled={saving} title="บันทึก">
                            <Save size={16} />
                          </button>
                          <button className="btn-icon" onClick={cancelEdit} title="ยกเลิก">
                            <X size={16} />
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    // View Mode
                    <>
                      <td>
                        <strong>{item.content_key}</strong>
                      </td>
                      <td>
                        {item.source && (
                          <span className={`source-badge ${item.source === 'cms' ? 'cms' : 'static'}`}>
                            {item.source === 'cms' ? <Database size={12} /> : <FileCode size={12} />}
                            {item.source}
                          </span>
                        )}
                      </td>
                      {['th', 'en', 'id', 'ms', 'ar'].map(lang => {
                        const data = parseJSON(item[`content_value_${lang}`]);
                        const keys = Object.keys(data);
                        const preview = keys.length > 0 
                          ? `${keys[0]}: ${String(data[keys[0]]).substring(0, 30)}${String(data[keys[0]]).length > 30 ? '...' : ''}`
                          : 'ไม่มีข้อมูล';
                        return (
                          <td key={lang} className="preview-cell" title={keys.length > 0 ? `${keys.length} keys` : ''}>
                            <div className="preview-text">{preview}</div>
                            {keys.length > 1 && <span className="more-indicator">+{keys.length - 1}</span>}
                          </td>
                        );
                      })}
                      <td>
                        <div className="action-buttons">
                          <button className="btn-icon" onClick={() => startEdit(item)} title="แก้ไข">
                            <Edit size={16} />
                          </button>
                          {item.source === 'cms' && item.id && (
                            <button className="btn-icon btn-danger" onClick={() => deleteTranslation(item)} title="ลบ">
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TranslationsManager;

