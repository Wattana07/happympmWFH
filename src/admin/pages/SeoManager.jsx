/**
 * SeoManager - จัดการ SEO ครบ: Meta แต่ละหน้า + หัวข้อแต่ละ Section + AI
 */
import React, { useState, useEffect } from 'react';
import {
  getAllSeo,
  saveSeoForPage,
  SEO_PAGES,
  getAllSectionTitles,
  saveSectionTitle,
  SEO_SECTIONS,
} from '../../lib/api/seo';
import { supabase, supabaseUrl, supabaseAnonKey } from '../../lib/supabase';
import { Search, Save, Sparkles, X, ExternalLink, FileText, Layout, Bug, ChevronDown, ChevronUp } from 'lucide-react';
import './SeoManager.css';

const TAB_PAGES = 'pages';
const TAB_SECTIONS = 'sections';

/** แสดง preview ของ key (ไม่เปิดเผยทั้งหมด) */
function maskKey(key) {
  if (!key || typeof key !== 'string') return '(ไม่มี)';
  if (key.length <= 20) return key.slice(0, 4) + '…';
  return key.slice(0, 12) + '…' + key.slice(-4);
}

export default function SeoManager() {
  const [activeTab, setActiveTab] = useState(TAB_PAGES);
  const [seoMap, setSeoMap] = useState({});
  const [sectionTitlesMap, setSectionTitlesMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [editingKey, setEditingKey] = useState(null);
  const [editingSectionId, setEditingSectionId] = useState(null);
  const [form, setForm] = useState({
    title_th: '',
    title_en: '',
    description_th: '',
    description_en: '',
    og_image: '',
  });
  const [sectionForm, setSectionForm] = useState({ title_th: '', title_en: '' });
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sectionSearch, setSectionSearch] = useState('');
  const [debugOpen, setDebugOpen] = useState(false);
  const [debugResult, setDebugResult] = useState(null);
  const [testLoading, setTestLoading] = useState(false);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pagesData, sectionsData] = await Promise.all([
        getAllSeo(),
        getAllSectionTitles(),
      ]);
      setSeoMap(pagesData);
      setSectionTitlesMap(sectionsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openEdit = (page) => {
    const current = seoMap[page.key] || {};
    setForm({
      title_th: current.title_th ?? '',
      title_en: current.title_en ?? '',
      description_th: current.description_th ?? '',
      description_en: current.description_en ?? '',
      og_image: current.og_image ?? '',
    });
    setEditingKey(page.key);
  };

  const closeEdit = () => {
    setEditingKey(null);
    setEditingSectionId(null);
  };

  const openSectionEdit = (section) => {
    const current = sectionTitlesMap[section.id] || {};
    setSectionForm({
      title_th: current.title_th ?? '',
      title_en: current.title_en ?? '',
    });
    setEditingSectionId(section.id);
  };

  const handleSaveSection = async () => {
    if (!editingSectionId) return;
    setSaving(true);
    try {
      await saveSectionTitle(editingSectionId, sectionForm);
      setSectionTitlesMap((prev) => ({ ...prev, [editingSectionId]: { ...sectionForm } }));
      alert('บันทึกหัวข้อ Section เรียบร้อย');
      closeEdit();
    } catch (e) {
      console.error(e);
      alert('เกิดข้อผิดพลาด: ' + (e.message || ''));
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    if (!editingKey) return;
    setSaving(true);
    try {
      await saveSeoForPage(editingKey, form);
      setSeoMap((prev) => ({ ...prev, [editingKey]: { ...form } }));
      alert('บันทึก SEO เรียบร้อย');
      closeEdit();
    } catch (e) {
      console.error(e);
      alert('เกิดข้อผิดพลาด: ' + (e.message || ''));
    } finally {
      setSaving(false);
    }
  };

  const fnUrl = `${supabaseUrl.replace(/\/$/, '')}/functions/v1/suggest-seo`;
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${supabaseAnonKey}`,
  };

  const runSuggestSeoRequest = async (body = { page_key: 'home', lang: 'th' }) => {
    const res = await fetch(fnUrl, { method: 'POST', headers, body: JSON.stringify(body) });
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (_) {
      data = { _raw: text };
    }
    return { ok: res.ok, status: res.status, statusText: res.statusText, data };
  };

  const handleTestConnection = async () => {
    setTestLoading(true);
    setDebugResult(null);
    try {
      const result = await runSuggestSeoRequest({ page_key: 'home', lang: 'th' });
      setDebugResult(result);
      setDebugOpen(true);
    } catch (e) {
      setDebugResult({ ok: false, status: 0, error: e?.message || String(e) });
      setDebugOpen(true);
    } finally {
      setTestLoading(false);
    }
  };

  const handleAiSuggest = async (lang = 'th') => {
    if (!editingKey) return;
    setAiLoading(true);
    setDebugResult(null);

    try {
      const result = await runSuggestSeoRequest({ page_key: editingKey, lang });
      const { ok, status, data } = result;

      if (!ok) {
        setDebugResult(result);
        setDebugOpen(true);
        const errMsg = data?.error || data?.message || data?.details || data?.msg || `HTTP ${status}`;
        const isJwt = status === 401 || /jwt|unauthorized|authorization/i.test(errMsg);
        const hint = isJwt
          ? 'คีย์ anon ใน .env ไม่ถูกต้อง: ไปที่ Supabase Dashboard > Project Settings > API > copy ค่า "anon" (public) มาใส่ใน .env เป็น REACT_APP_SUPABASE_ANON_KEY แล้ว restart dev server'
          : 'ตรวจสอบ: 1) โปรเจกต์ตรงกับ REACT_APP_SUPABASE_URL 2) Deploy suggest-seo แล้ว 3) ตั้ง OPENAI_API_KEY ใน Edge Functions > Secrets';
        alert(`เรียก AI ไม่สำเร็จ: ${errMsg}\n\n${hint}\n\n(เปิดส่วน Debug ด้านล่างเพื่อดูรายละเอียด)`);
        return;
      }

      const suggested = data?.suggested || data;
      if (suggested?.title && suggested?.description) {
        if (lang === 'th') {
          setForm((f) => ({ ...f, title_th: suggested.title, description_th: suggested.description }));
        } else {
          setForm((f) => ({ ...f, title_en: suggested.title, description_en: suggested.description }));
        }
      } else {
        const msg = data?.error || data?.details || 'ไม่ได้รับข้อความจาก AI';
        alert(msg + ' (ตรวจสอบ OPENAI_API_KEY ใน Supabase > Edge Functions > Secrets)');
      }
    } catch (e) {
      console.error('AI suggest:', e);
      setDebugResult({ ok: false, status: 0, error: e?.message || String(e) });
      setDebugOpen(true);
      alert('เรียก AI ไม่สำเร็จ: ' + (e?.message || e) + '\n\nเปิดส่วน "🔧 Debug Edge Function" ด้านล่างเพื่อดูรายละเอียด');
    } finally {
      setAiLoading(false);
    }
  };

  const filteredSections = SEO_SECTIONS.filter(
    (s) =>
      s.label_th.toLowerCase().includes(sectionSearch.toLowerCase()) ||
      s.label_en.toLowerCase().includes(sectionSearch.toLowerCase()) ||
      s.id.toLowerCase().includes(sectionSearch.toLowerCase())
  );

  const filteredPages = SEO_PAGES.filter(
    (p) =>
      p.label_th.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.label_en.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.key.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="seo-manager-page">
        <div className="seo-loading">
          <div className="loading-spinner" />
          <p>กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="seo-manager-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">🔍 จัดการ SEO</h1>
          <p className="page-subtitle">Meta แต่ละหน้า • หัวข้อแต่ละ Section หน้าแรก • สร้างด้วย AI</p>
        </div>
      </div>

      <div className="seo-tabs">
        <button
          type="button"
          className={`seo-tab ${activeTab === TAB_PAGES ? 'active' : ''}`}
          onClick={() => setActiveTab(TAB_PAGES)}
        >
          <FileText size={18} />
          Meta หน้า (Page)
        </button>
        <button
          type="button"
          className={`seo-tab ${activeTab === TAB_SECTIONS ? 'active' : ''}`}
          onClick={() => setActiveTab(TAB_SECTIONS)}
        >
          <Layout size={18} />
          หัวข้อ Section (หน้าแรก)
        </button>
      </div>

      <div className="seo-debug-section">
        <button
          type="button"
          className="seo-debug-toggle"
          onClick={() => setDebugOpen((o) => !o)}
          aria-expanded={debugOpen}
        >
          <Bug size={18} />
          ตรวจสอบการเชื่อมต่อ Edge Function (Debug)
          {debugOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>
        {debugOpen && (
          <div className="seo-debug-content">
            <div className="seo-debug-row">
              <strong>URL ที่เรียก:</strong>
              <code className="seo-debug-code">{fnUrl}</code>
            </div>
            <div className="seo-debug-row">
              <strong>Anon Key (เปรียบเทียบกับ Dashboard):</strong>
              <code className="seo-debug-code">{maskKey(supabaseAnonKey)}</code>
              <span className="seo-debug-hint">
                ต้องตรงกับ Supabase → Project Settings → API → anon (public)
              </span>
            </div>
            <div className="seo-debug-row">
              <strong>โปรเจกต์:</strong>
              <code className="seo-debug-code">{supabaseUrl.replace('https://', '').replace('.supabase.co', '')}</code>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleTestConnection}
              disabled={testLoading}
            >
              {testLoading ? 'กำลังทดสอบ...' : 'ทดสอบเรียก suggest-seo'}
            </button>
            {debugResult && (
              <div className={`seo-debug-result ${debugResult.ok ? 'success' : 'error'}`}>
                <strong>ผลลัพธ์ล่าสุด:</strong>
                {/* สรุปการใช้ token / quota ถ้ามี */}
                {debugResult.data?.usage && (
                  <div className="seo-debug-row">
                    <span>
                      <b>การใช้ Token ล่าสุด:</b>{' '}
                      prompt {debugResult.data.usage.prompt_tokens} • completion {debugResult.data.usage.completion_tokens} • รวม {debugResult.data.usage.total_tokens}
                    </span>
                  </div>
                )}
                {debugResult.data?.rate_limits && (
                  <div className="seo-debug-row">
                    <span>
                      <b>Limit/Remaining (ตาม header):</b>{' '}
                      tokens {debugResult.data.rate_limits.remaining_tokens || '?'} / {debugResult.data.rate_limits.limit_tokens || '?'} •
                      requests {debugResult.data.rate_limits.remaining_requests || '?'} / {debugResult.data.rate_limits.limit_requests || '?'}
                    </span>
                    <span className="seo-debug-hint">
                      * ตัวเลขนี้คือ quota ตามช่วงเวลา (rate limit) ไม่ใช่เครดิตรวมของบัญชี
                    </span>
                  </div>
                )}
                <pre className="seo-debug-pre">
                  {debugResult.status !== undefined && debugResult.status !== 0 && `HTTP ${debugResult.status} ${debugResult.statusText || ''}\n`}
                  {debugResult.error != null
                    ? debugResult.error
                    : typeof debugResult.data === 'object' && debugResult.data !== null
                      ? JSON.stringify(debugResult.data, null, 2)
                      : String(debugResult.data)}
                </pre>
                {debugResult.status === 401 && (
                  <p className="seo-debug-fix">
                    → แก้ไข: ไปที่ Supabase Dashboard → Project Settings → API → copy ค่า <b>anon public</b> มาใส่ในไฟล์ .env เป็น REACT_APP_SUPABASE_ANON_KEY แล้ว restart dev server (ปิดแล้วเปิด npm run start:admin ใหม่)
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {activeTab === TAB_PAGES && (
        <>
          <div className="seo-toolbar">
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="ค้นหาหน้า..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="seo-list">
        {filteredPages.map((page) => {
          const meta = seoMap[page.key] || {};
          const hasTitle = meta.title_th || meta.title_en;
          return (
            <div key={page.key} className="seo-card">
              <div className="seo-card-main">
                <div className="seo-card-info">
                  <span className="seo-card-label">{page.label_th}</span>
                  <span className="seo-card-path">{page.path}</span>
                  {hasTitle && (
                    <span className="seo-card-meta">
                      Title: {meta.title_th || meta.title_en || '(ว่าง)'}
                    </span>
                  )}
                </div>
                <div className="seo-card-actions">
                  <a
                    href={page.path}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-ghost"
                    title="เปิดหน้าดู"
                  >
                    <ExternalLink size={16} />
                  </a>
                  <button type="button" className="btn btn-sm btn-primary" onClick={() => openEdit(page)}>
                    แก้ไข
                  </button>
                </div>
              </div>
            </div>
          );
        })}
          </div>
        </>
      )}

      {activeTab === TAB_SECTIONS && (
        <>
          <div className="seo-toolbar">
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="ค้นหา section..."
                value={sectionSearch}
                onChange={(e) => setSectionSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="seo-list">
            {filteredSections.map((section) => {
              const meta = sectionTitlesMap[section.id] || {};
              const hasTitle = meta.title_th || meta.title_en;
              return (
                <div key={section.id} className="seo-card">
                  <div className="seo-card-main">
                    <div className="seo-card-info">
                      <span className="seo-card-label">{section.label_th}</span>
                      <span className="seo-card-path">#{section.id}</span>
                      {hasTitle && (
                        <span className="seo-card-meta">
                          {meta.title_th || meta.title_en || '(ว่าง)'}
                        </span>
                      )}
                    </div>
                    <div className="seo-card-actions">
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => openSectionEdit(section)}
                      >
                        แก้ไข
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {editingKey && (
        <div className="seo-modal-overlay" onClick={closeEdit}>
          <div className="seo-modal" onClick={(e) => e.stopPropagation()}>
            <div className="seo-modal-header">
              <h2>แก้ไข SEO: {SEO_PAGES.find((p) => p.key === editingKey)?.label_th}</h2>
              <button type="button" className="seo-modal-close" onClick={closeEdit}>
                <X size={24} />
              </button>
            </div>
            <div className="seo-modal-body">
              <div className="seo-ai-actions">
                <span className="seo-ai-label">สร้างด้วย AI (Open AI):</span>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleAiSuggest('th')}
                  disabled={aiLoading}
                >
                  <Sparkles size={16} />
                  {aiLoading ? ' กำลังสร้าง...' : ' สร้างภาษาไทย'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleAiSuggest('en')}
                  disabled={aiLoading}
                >
                  <Sparkles size={16} />
                  {aiLoading ? ' ...' : ' สร้างภาษาอังกฤษ'}
                </button>
              </div>
              <div className="seo-form-group">
                <label>Title (ไทย)</label>
                <input
                  type="text"
                  value={form.title_th}
                  onChange={(e) => setForm((f) => ({ ...f, title_th: e.target.value }))}
                  placeholder="หัวข้อสำหรับภาษาไทย"
                />
              </div>
              <div className="seo-form-group">
                <label>Title (English)</label>
                <input
                  type="text"
                  value={form.title_en}
                  onChange={(e) => setForm((f) => ({ ...f, title_en: e.target.value }))}
                  placeholder="Title for English"
                />
              </div>
              <div className="seo-form-group">
                <label>Description (ไทย)</label>
                <textarea
                  rows={3}
                  value={form.description_th}
                  onChange={(e) => setForm((f) => ({ ...f, description_th: e.target.value }))}
                  placeholder="คำอธิบายสั้นๆ สำหรับ search และแชร์ลิงก์"
                />
              </div>
              <div className="seo-form-group">
                <label>Description (English)</label>
                <textarea
                  rows={3}
                  value={form.description_en}
                  onChange={(e) => setForm((f) => ({ ...f, description_en: e.target.value }))}
                  placeholder="Short description for search and sharing"
                />
              </div>
              <div className="seo-form-group">
                <label>รูปแชร์ (OG Image URL)</label>
                <input
                  type="text"
                  value={form.og_image}
                  onChange={(e) => setForm((f) => ({ ...f, og_image: e.target.value }))}
                  placeholder="https://... หรือ /images/og-default.jpg"
                />
              </div>
            </div>
            <div className="seo-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeEdit}>
                ยกเลิก
              </button>
              <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving}>
                <Save size={18} />
                {saving ? ' กำลังบันทึก...' : ' บันทึก'}
              </button>
            </div>
          </div>
        </div>
      )}

      {editingSectionId && (
        <div className="seo-modal-overlay" onClick={closeEdit}>
          <div className="seo-modal" onClick={(e) => e.stopPropagation()}>
            <div className="seo-modal-header">
              <h2>หัวข้อ Section: {SEO_SECTIONS.find((s) => s.id === editingSectionId)?.label_th}</h2>
              <button type="button" className="seo-modal-close" onClick={closeEdit}>
                <X size={24} />
              </button>
            </div>
            <div className="seo-modal-body">
              <div className="seo-form-group">
                <label>หัวข้อ (ไทย)</label>
                <input
                  type="text"
                  value={sectionForm.title_th}
                  onChange={(e) => setSectionForm((f) => ({ ...f, title_th: e.target.value }))}
                  placeholder="หัวข้อ section ภาษาไทย"
                />
              </div>
              <div className="seo-form-group">
                <label>หัวข้อ (English)</label>
                <input
                  type="text"
                  value={sectionForm.title_en}
                  onChange={(e) => setSectionForm((f) => ({ ...f, title_en: e.target.value }))}
                  placeholder="Section title (English)"
                />
              </div>
            </div>
            <div className="seo-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeEdit}>
                ยกเลิก
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleSaveSection}
                disabled={saving}
              >
                <Save size={18} />
                {saving ? ' กำลังบันทึก...' : ' บันทึก'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
