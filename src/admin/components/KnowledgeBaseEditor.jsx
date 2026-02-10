/**
 * KnowledgeBase Section Editor
 * Happy MPM CMS
 * 
 * แก้ไข คลังความรู้ Cards - ใช้งานง่าย!
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Upload,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  X,
  RefreshCw,
  Link as LinkIcon,
  BookOpen,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import './KnowledgeBaseEditor.css';

const KnowledgeBaseEditor = ({ content, onChange, language }) => {
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadingCardId, setUploadingCardId] = useState(null);
  const [selectedCard, setSelectedCard] = useState(null);
  const [pendingNewArticle, setPendingNewArticle] = useState(null);
  const [previewImages, setPreviewImages] = useState({});

  // Get articles array from content
  const getArticles = () => {
    try {
      const val = content?.articles;
      if (!val) return getDefaultArticles();
      
      if (Array.isArray(val)) return val;
      
      if (typeof val === 'object' && (val.th || val.en || val.id || val.ms || val.ar)) {
        const langVal = val[language] || val.en || val.th;
        if (Array.isArray(langVal)) return langVal;
        if (typeof langVal === 'string') {
          const parsed = JSON.parse(langVal);
          return Array.isArray(parsed) ? parsed : getDefaultArticles();
        }
      }
      
      if (typeof val === 'string') {
        const parsed = JSON.parse(val);
        return Array.isArray(parsed) ? parsed : getDefaultArticles();
      }
      
      return getDefaultArticles();
    } catch (e) {
      console.warn('Error parsing knowledge articles:', e);
      return getDefaultArticles();
    }
  };

  // Default articles - ข้อมูลจริงจากหน้าบ้าน
  const getDefaultArticles = () => [
    {
      id: 1,
      slug: "basic-health",
      title: "หมวดพื้นฐาน",
      titleEn: "Basic Health",
      category: "สุขภาพ",
      categoryEn: "Health",
      description: "บทความพื้นฐานเกี่ยวกับการดูแลสุขภาพและคุณภาพชีวิต",
      descriptionEn: "Basic articles about health care and quality of life",
      image: "/images/newsection/1.webp",
      link: "/knowledge-base/basic-health",
      visible: true
    },
    {
      id: 2,
      slug: "weight-control",
      title: "หมวดการควบคุมน้ำหนัก",
      titleEn: "Weight Control",
      category: "สุขภาพ",
      categoryEn: "Health",
      description: "คำแนะนำและวิธีการควบคุมน้ำหนักอย่างปลอดภัยและสุขภาพ",
      descriptionEn: "Tips and safe methods for weight control",
      image: "/images/newsection/2.webp",
      link: "/knowledge-base/weight-control",
      visible: true
    },
    {
      id: 3,
      slug: "digestion",
      title: "หมวดทางเดินอาหาร",
      titleEn: "Digestion",
      category: "สุขภาพ",
      categoryEn: "Health",
      description: "ข้อมูลเกี่ยวกับการดูแลระบบทางเดินอาหารให้ดีขึ้น",
      descriptionEn: "Information about improving digestive system health",
      image: "/images/newsection/3.webp",
      link: "/knowledge-base/digestion",
      visible: true
    },
    {
      id: 4,
      slug: "heart-liver",
      title: "หมวดหัวใจและตับ",
      titleEn: "Heart & Liver",
      category: "สุขภาพ",
      categoryEn: "Health",
      description: "บทความเกี่ยวกับการดูแลสุขภาพหัวใจและตับอย่างถูกต้อง",
      descriptionEn: "Articles about proper heart and liver care",
      image: "/images/newsection/4.webp",
      link: "/knowledge-base/heart-liver",
      visible: true
    },
    {
      id: 5,
      slug: "bones",
      title: "หมวดกระดูก",
      titleEn: "Bones",
      category: "สุขภาพ",
      categoryEn: "Health",
      description: "ข้อมูลการดูแลสุขภาพกระดูกและข้อต่อให้แข็งแรง",
      descriptionEn: "Information about keeping bones and joints healthy",
      image: "/images/newsection/5.webp",
      link: "/knowledge-base/bones",
      visible: true
    },
    {
      id: 6,
      slug: "immunity",
      title: "หมวดภูมิคุ้มกัน",
      titleEn: "Immunity",
      category: "สุขภาพ",
      categoryEn: "Health",
      description: "คำแนะนำเกี่ยวกับการเสริมภูมิคุ้มกันและสุขภาพ",
      descriptionEn: "Tips for boosting immunity and health",
      image: "/images/newsection/6.webp",
      link: "/knowledge-base/immunity",
      visible: true
    },
    {
      id: 7,
      slug: "skin",
      title: "ผิวพรรณ",
      titleEn: "Skin",
      category: "สุขภาพ",
      categoryEn: "Health",
      description: "บทความเกี่ยวกับการดูแลและรักษาผิวพรรณให้สวยสดใส",
      descriptionEn: "Articles about skin care and maintaining healthy skin",
      image: "/images/newsection/7.webp",
      link: "/knowledge-base/skin",
      visible: true
    },
    {
      id: 8,
      slug: "women-health",
      title: "หมวดผู้หญิง",
      titleEn: "Women's Health",
      category: "สุขภาพ",
      categoryEn: "Health",
      description: "ข้อมูลสุขภาพโดยเฉพาะสำหรับผู้หญิงในทุกช่วงวัย",
      descriptionEn: "Health information specifically for women of all ages",
      image: "/images/newsection/8.webp",
      link: "/knowledge-base/women-health",
      visible: true
    },
    {
      id: 9,
      slug: "others",
      title: "หมวดอื่นๆ",
      titleEn: "Others",
      category: "สุขภาพ",
      categoryEn: "Health",
      description: "บทความเกี่ยวกับสุขภาพและความเป็นอยู่ที่ดีอื่นๆ",
      descriptionEn: "Other articles about health and wellness",
      image: "/images/newsection/9.webp",
      link: "/knowledge-base/others",
      visible: true
    }
  ];

  const articles = getArticles();

  // ดึงรายการบทความเดิมจาก CMS (มี faqs, titleTh, imagePath, bgColor จาก Detail Editor)
  const getExistingArticlesFromContent = () => {
    try {
      const val = content?.articles;
      if (!val) return [];
      let raw = null;
      if (typeof val === "object" && (val.th || val.en || val.id || val.ms || val.ar)) {
        raw = val.th || val.en || val.id || val.ms || val.ar;
      } else if (typeof val === "string") {
        raw = val;
      }
      if (typeof raw === "string") {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      }
      return Array.isArray(raw) ? raw : [];
    } catch (_) {
      return [];
    }
  };

  // Save articles — merge กับข้อมูลเดิมจาก CMS เพื่อไม่ให้ faqs/titleTh/imagePath/bgColor หาย
  const saveArticles = (newArticles) => {
    const existing = getExistingArticlesFromContent();
    const merged = newArticles.map((newA) => {
      const existingArticle = existing.find(
        (e) => e.id === newA.id || e.slug === newA.slug || String(e.id) === String(newA.id)
      );
      if (!existingArticle) return newA;
      return {
        ...existingArticle,
        ...newA,
        faqs: newA.faqs !== undefined ? newA.faqs : existingArticle.faqs,
        titleTh: newA.titleTh !== undefined ? newA.titleTh : existingArticle.titleTh,
        titleEn: newA.titleEn !== undefined ? newA.titleEn : existingArticle.titleEn,
        imagePath: newA.imagePath !== undefined ? newA.imagePath : existingArticle.imagePath,
        image: newA.image !== undefined ? newA.image : existingArticle.image,
        bgColor: newA.bgColor !== undefined ? newA.bgColor : existingArticle.bgColor,
      };
    });
    onChange("articles", JSON.stringify(merged), language);
  };

  // Add new article - เปิด popup ทันที
  const addArticle = () => {
    const newId = Date.now();
    const newArticle = {
      id: newId,
      slug: `article-${newId}`,
      title: '',
      titleEn: '',
      category: 'สุขภาพ',
      categoryEn: 'Health',
      description: '',
      descriptionEn: '',
      image: '/images/newsection/placeholder.webp',
      link: '#',
      visible: true,
    };
    const updated = [...articles, newArticle];
    saveArticles(updated);
    setPendingNewArticle(newId);
  };

  // เปิด popup หลังเพิ่มบทความใหม่
  useEffect(() => {
    if (pendingNewArticle) {
      setSelectedCard(pendingNewArticle);
      setPendingNewArticle(null);
    }
  }, [pendingNewArticle, articles]);

  // Update article
  const updateArticle = (id, field, value) => {
    const updated = articles.map(a => 
      a.id === id ? { ...a, [field]: value } : a
    );
    saveArticles(updated);
  };

  // Delete article
  const deleteArticle = (id) => {
    saveArticles(articles.filter(a => a.id !== id));
    setSelectedCard(null);
  };

  // Move article
  const moveArticle = (id, direction) => {
    const index = articles.findIndex(a => a.id === id);
    if (index === -1) return;
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= articles.length) return;

    const newArticles = [...articles];
    [newArticles[index], newArticles[newIndex]] = [newArticles[newIndex], newArticles[index]];
    saveArticles(newArticles);
  };

  // Compress image before upload
  const compressImage = (file, maxWidth = 600, quality = 0.8) => {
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

  // Handle image upload
  const handleImageUpload = async (e, articleId) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // แสดง preview ทันที
    const localPreview = URL.createObjectURL(file);
    setPreviewImages(prev => ({ ...prev, [articleId]: localPreview }));

    setIsUploading(true);
    setUploadingCardId(articleId);

    try {
      const compressedFile = await compressImage(file, 600, 0.8);
      const fileName = `knowledge/${Date.now()}.jpg`;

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

      updateArticle(articleId, 'image', urlData.publicUrl);
      
      setPreviewImages(prev => {
        const newPrev = { ...prev };
        delete newPrev[articleId];
        return newPrev;
      });
    } catch (error) {
      console.error('Upload error:', error);
      alert('อัพโหลดไม่สำเร็จ: ' + error.message);
      setPreviewImages(prev => {
        const newPrev = { ...prev };
        delete newPrev[articleId];
        return newPrev;
      });
    } finally {
      setIsUploading(false);
      setUploadingCardId(null);
    }
  };

  // Get image URL
  const getImageUrl = (article) => {
    return previewImages[article.id] || article.image || '/images/newsection/placeholder.webp';
  };

  const selectedArticle = articles.find(a => a.id === selectedCard);

  return (
    <div className="knowledge-editor">
      {/* Cards Grid */}
      <div className="kb-cards-grid">
        {articles.map((article, index) => (
          <div
            key={article.id}
            className={`kb-card-item ${selectedCard === article.id ? 'selected' : ''} ${!article.visible ? 'hidden-card' : ''}`}
            onClick={() => setSelectedCard(article.id)}
          >
            <div className="kb-card-image">
              <img 
                src={getImageUrl(article)} 
                alt={article.title || 'Article'} 
                onError={(e) => { e.target.src = '/images/newsection/placeholder.webp'; }}
              />
              {!article.visible && <div className="hidden-overlay">ซ่อน</div>}
              <div className="edit-overlay">
                <span>✏️ แก้ไข</span>
              </div>
            </div>
            <div className="kb-card-title">
              {language === 'th' ? article.title : article.titleEn || 'บทความใหม่'}
            </div>
            <div className="kb-card-category">{article.category}</div>
            <div className="kb-card-index">#{index + 1}</div>
          </div>
        ))}
        
        {/* Add New Card Button */}
        <div className="kb-card-item add-card" onClick={addArticle}>
          <Plus size={32} />
          <span>เพิ่มบทความ</span>
        </div>
      </div>

      {/* Edit Popup Modal */}
      {selectedArticle && (
        <div className="kb-popup-overlay" onClick={() => setSelectedCard(null)}>
          <div className="kb-popup-modal" onClick={(e) => e.stopPropagation()}>
            <div className="popup-header">
              <h3><BookOpen size={20} /> แก้ไขบทความ #{articles.findIndex(a => a.id === selectedArticle.id) + 1}</h3>
              <button className="btn-close-popup" onClick={() => setSelectedCard(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="popup-body">
              {/* Left Side - Image */}
              <div className="popup-left">
                <div className="popup-image-preview">
                  {isUploading && uploadingCardId === selectedArticle.id ? (
                    <div className="uploading">
                      <RefreshCw size={32} className="spinning" />
                      <span>กำลังอัพโหลด...</span>
                    </div>
                  ) : (
                    <img 
                      src={getImageUrl(selectedArticle)} 
                      alt={selectedArticle.title || 'Preview'} 
                      onError={(e) => { e.target.src = '/images/newsection/placeholder.webp'; }}
                    />
                  )}
                </div>
                <label className="btn-upload-image">
                  <Upload size={18} />
                  <span>อัพโหลดรูปภาพใหม่</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, selectedArticle.id)}
                    hidden
                  />
                </label>
                <div className="field-group">
                  <label>🔗 URL รูปภาพ</label>
                  <input
                    type="text"
                    value={selectedArticle.image || ''}
                    onChange={(e) => updateArticle(selectedArticle.id, 'image', e.target.value)}
                    placeholder="/images/newsection/image.webp"
                  />
                </div>
              </div>

              {/* Right Side - Fields (5 Languages) */}
              <div className="popup-right">
                {/* Title - 5 Languages */}
                <div className="language-fields-group">
                  <h4>📝 ชื่อบทความ / Title</h4>
                  <div className="field-group"><label>🇹🇭 ภาษาไทย</label><input type="text" value={selectedArticle.title || ''} onChange={(e) => updateArticle(selectedArticle.id, 'title', e.target.value)} placeholder="ชื่อบทความ" /></div>
                  <div className="field-group"><label>🇬🇧 English</label><input type="text" value={selectedArticle.titleEn || ''} onChange={(e) => updateArticle(selectedArticle.id, 'titleEn', e.target.value)} placeholder="Article Title" /></div>
                  <div className="field-group"><label>🇮🇩 Bahasa Indonesia</label><input type="text" value={selectedArticle.titleId || ''} onChange={(e) => updateArticle(selectedArticle.id, 'titleId', e.target.value)} placeholder="Judul Artikel" /></div>
                  <div className="field-group"><label>🇲🇾 Bahasa Melayu</label><input type="text" value={selectedArticle.titleMs || ''} onChange={(e) => updateArticle(selectedArticle.id, 'titleMs', e.target.value)} placeholder="Tajuk Artikel" /></div>
                  <div className="field-group"><label>🇸🇦 العربية</label><input type="text" value={selectedArticle.titleAr || ''} onChange={(e) => updateArticle(selectedArticle.id, 'titleAr', e.target.value)} placeholder="عنوان المقال" dir="rtl" /></div>
                </div>

                {/* Category - 5 Languages */}
                <div className="language-fields-group">
                  <h4>📂 หมวดหมู่ / Category</h4>
                  <div className="field-group"><label>🇹🇭 ภาษาไทย</label><input type="text" value={selectedArticle.category || ''} onChange={(e) => updateArticle(selectedArticle.id, 'category', e.target.value)} placeholder="สุขภาพ" /></div>
                  <div className="field-group"><label>🇬🇧 English</label><input type="text" value={selectedArticle.categoryEn || ''} onChange={(e) => updateArticle(selectedArticle.id, 'categoryEn', e.target.value)} placeholder="Health" /></div>
                  <div className="field-group"><label>🇮🇩 Bahasa Indonesia</label><input type="text" value={selectedArticle.categoryId || ''} onChange={(e) => updateArticle(selectedArticle.id, 'categoryId', e.target.value)} placeholder="Kesehatan" /></div>
                  <div className="field-group"><label>🇲🇾 Bahasa Melayu</label><input type="text" value={selectedArticle.categoryMs || ''} onChange={(e) => updateArticle(selectedArticle.id, 'categoryMs', e.target.value)} placeholder="Kesihatan" /></div>
                  <div className="field-group"><label>🇸🇦 العربية</label><input type="text" value={selectedArticle.categoryAr || ''} onChange={(e) => updateArticle(selectedArticle.id, 'categoryAr', e.target.value)} placeholder="الصحة" dir="rtl" /></div>
                </div>

                {/* Description - 5 Languages */}
                <div className="language-fields-group">
                  <h4>📄 คำอธิบาย / Description</h4>
                  <div className="field-group"><label>🇹🇭 ภาษาไทย</label><textarea value={selectedArticle.description || ''} onChange={(e) => updateArticle(selectedArticle.id, 'description', e.target.value)} placeholder="คำอธิบายบทความ" rows={2} /></div>
                  <div className="field-group"><label>🇬🇧 English</label><textarea value={selectedArticle.descriptionEn || ''} onChange={(e) => updateArticle(selectedArticle.id, 'descriptionEn', e.target.value)} placeholder="Article description" rows={2} /></div>
                  <div className="field-group"><label>🇮🇩 Bahasa Indonesia</label><textarea value={selectedArticle.descriptionId || ''} onChange={(e) => updateArticle(selectedArticle.id, 'descriptionId', e.target.value)} placeholder="Deskripsi artikel" rows={2} /></div>
                  <div className="field-group"><label>🇲🇾 Bahasa Melayu</label><textarea value={selectedArticle.descriptionMs || ''} onChange={(e) => updateArticle(selectedArticle.id, 'descriptionMs', e.target.value)} placeholder="Penerangan artikel" rows={2} /></div>
                  <div className="field-group"><label>🇸🇦 العربية</label><textarea value={selectedArticle.descriptionAr || ''} onChange={(e) => updateArticle(selectedArticle.id, 'descriptionAr', e.target.value)} placeholder="وصف المقال" rows={2} dir="rtl" /></div>
                </div>

                {/* Slug & Link */}
                <div className="fields-row">
                  <div className="field-group">
                    <label>🔗 Slug (URL)</label>
                    <input type="text" value={selectedArticle.slug || ''} onChange={(e) => updateArticle(selectedArticle.id, 'slug', e.target.value)} placeholder="basic-health" />
                  </div>
                  <div className="field-group">
                    <label><LinkIcon size={14} /> ลิงก์เมื่อคลิก</label>
                    <input type="text" value={selectedArticle.link || ''} onChange={(e) => updateArticle(selectedArticle.id, 'link', e.target.value)} placeholder="/knowledge-base/basic-health" />
                  </div>
                </div>

                {/* FAQ - Link to Detail Editor */}
                <div className="field-group" style={{ marginTop: '16px', padding: '12px', background: '#eff6ff', borderRadius: '8px', border: '1px solid #bfdbfe' }}>
                  <h4 style={{ margin: '0 0 8px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <HelpCircle size={18} color="#1a4b8c" />
                    คำถามที่พบบ่อย (FAQ)
                  </h4>
                  <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#475569' }}>
                    เพิ่มหรือแก้ไขคำถาม-คำตอบ ในบทความนี้
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const id = selectedArticle.id;
                      const slug = selectedArticle.slug || `article-${id}`;
                      setSelectedCard(null);
                      navigate(`/knowledge-base-editor/${slug}`);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 16px',
                      background: '#1a4b8c',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 600
                    }}
                  >
                    <ExternalLink size={18} />
                    ไปแก้ไข FAQ ในบทความนี้
                  </button>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="popup-footer">
              <div className="footer-left">
                <button 
                  className="btn-action"
                  onClick={() => moveArticle(selectedArticle.id, 'up')}
                  disabled={articles.findIndex(a => a.id === selectedArticle.id) === 0}
                >
                  <ChevronUp size={16} /> ย้ายขึ้น
                </button>
                <button 
                  className="btn-action"
                  onClick={() => moveArticle(selectedArticle.id, 'down')}
                  disabled={articles.findIndex(a => a.id === selectedArticle.id) === articles.length - 1}
                >
                  <ChevronDown size={16} /> ย้ายลง
                </button>
                <button 
                  className={`btn-action ${selectedArticle.visible ? '' : 'active'}`}
                  onClick={() => updateArticle(selectedArticle.id, 'visible', !selectedArticle.visible)}
                >
                  {selectedArticle.visible ? <EyeOff size={16} /> : <Eye size={16} />}
                  {selectedArticle.visible ? 'ซ่อน' : 'แสดง'}
                </button>
              </div>
              <div className="footer-right">
                <button 
                  className="btn-action danger"
                  onClick={() => deleteArticle(selectedArticle.id)}
                >
                  <Trash2 size={16} /> ลบบทความ
                </button>
                <button 
                  className="btn-done"
                  onClick={() => setSelectedCard(null)}
                >
                  ✓ เสร็จสิ้น
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      {!selectedArticle && (
        <div className="instructions">
          <p>👆 คลิกที่การ์ดเพื่อแก้ไข</p>
          <p>➕ คลิก "เพิ่มบทความ" เพื่อเพิ่มการ์ดใหม่</p>
        </div>
      )}
    </div>
  );
};

export default KnowledgeBaseEditor;

