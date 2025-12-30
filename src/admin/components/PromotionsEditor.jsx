/**
 * Promotions Section Editor
 * Happy MPM CMS
 * 
 * แก้ไข Promotions Cards - ใช้งานง่าย!
 */

import React, { useState, useEffect } from 'react';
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
  Link,
  Calendar,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import './PromotionsEditor.css';

const PromotionsEditor = ({ content, onChange, language }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadingCardId, setUploadingCardId] = useState(null);
  const [selectedCard, setSelectedCard] = useState(null);
  const [pendingNewPromotion, setPendingNewPromotion] = useState(null);
  const [previewImages, setPreviewImages] = useState({}); // Local preview before upload

  // Get promotions array from content
  const getPromotions = () => {
    try {
      const val = content?.promotions;
      if (!val) return getDefaultPromotions();
      
      if (Array.isArray(val)) return val;
      
      if (typeof val === 'object' && (val.th || val.en || val.id || val.ms || val.ar)) {
        const langVal = val[language] || val.en || val.th;
        if (Array.isArray(langVal)) return langVal;
        if (typeof langVal === 'string') {
          const parsed = JSON.parse(langVal);
          return Array.isArray(parsed) ? parsed : getDefaultPromotions();
        }
      }
      
      if (typeof val === 'string') {
        const parsed = JSON.parse(val);
        return Array.isArray(parsed) ? parsed : getDefaultPromotions();
      }
      
      return getDefaultPromotions();
    } catch (e) {
      console.warn('Error parsing promotions:', e);
      return getDefaultPromotions();
    }
  };

  // Default promotions - ข้อมูลจริงจากหน้าบ้าน
  const getDefaultPromotions = () => [
    { 
      id: 1, 
      title: 'Starter Package', 
      titleEn: 'Starter Package',
      audience: 'สำหรับผู้สมัครใหม่',
      audienceEn: 'For new applicants',
      description: 'ปลดล็อกชุดคุณค่าที่แข็งแกร่งและของขวัญพิเศษเพื่อเริ่มต้นการเดินทางของคุณด้วยความมั่นใจ',
      descriptionEn: 'Unlock a strong value package and exclusive gifts to start your journey with confidence.',
      image: '/promotions/starter-package.jpg',
      duration: 'ตอนนี้ - 31 ธ.ค. 2025',
      durationEn: 'Now – 31 Dec 2025',
      link: '#promotion-detail-1',
      visible: true 
    },
    { 
      id: 2, 
      title: 'Welcome Bonus Points', 
      titleEn: 'Welcome Bonus Points',
      audience: 'สำหรับสมาชิกใหม่',
      audienceEn: 'For new members',
      description: 'รับคะแนนรางวัลพิเศษที่สามารถแลกเป็นผลิตภัณฑ์ ส่วนลด และสิทธิพิเศษสำหรับสมาชิกใหม่เท่านั้น',
      descriptionEn: 'Earn extra reward points redeemable for products, discounts, and exclusive privileges for new members only.',
      image: '/promotions/welcome-bonus.jpg',
      duration: 'เริ่ม 1 ก.ย. 2025 เป็นต้นไป',
      durationEn: 'From 1 Sep 2025 onward',
      link: '#promotion-detail-2',
      visible: true 
    },
    { 
      id: 3, 
      title: '0% Installment Plan - ผ่อน 0% สูงสุด 36 เดือน', 
      titleEn: '0% Installment Plan – Up to 36 Months',
      audience: 'สำหรับผู้สมัครใหม่',
      audienceEn: 'For new applicants',
      description: 'ผ่อนชำระสินค้าโดยไม่มีดอกเบี้ย สูงสุด 36 เดือน เพื่อให้คุณเริ่มต้นธุรกิจได้ง่ายขึ้น',
      descriptionEn: 'Pay for products with 0% interest for up to 36 months, making it easier to start your business.',
      image: '/promotions/installment-plan.jpg',
      duration: '1 ก.ค. 2025 - 31 ธ.ค. 2025',
      durationEn: '1 Jul 2025 – 31 Dec 2025',
      link: '#promotion-detail-3',
      visible: true 
    },
    { 
      id: 4, 
      title: 'Fast Track Bonus', 
      titleEn: 'Fast Track Bonus',
      audience: 'สำหรับสมาชิกใหม่',
      audienceEn: 'For new members',
      description: 'รับรางวัลเพิ่มเติมโดยการบรรลุเกณฑ์ต่างๆ ภายในเดือนแรก เร่งความสำเร็จและเพิ่มรายได้ตั้งแต่จุดเริ่มต้น',
      descriptionEn: 'Receive additional rewards by achieving qualifying activities within your first month.',
      image: '/promotions/fast-track.jpg',
      duration: 'พร้อมให้บริการตลอดปี 2025',
      durationEn: 'Available throughout 2025',
      link: '#promotion-detail-4',
      visible: true 
    },
    { 
      id: 5, 
      title: 'Special Welcome Discount - ส่วนลด 30%', 
      titleEn: 'Special Welcome Discount – Save 30%',
      audience: 'สำหรับผู้สมัครใหม่',
      audienceEn: 'For new applicants',
      description: 'รับส่วนลดพิเศษ 30% สำหรับผลิตภัณฑ์ที่เลือก เฉพาะสำหรับผู้สมัครใหม่ในครั้งแรก',
      descriptionEn: 'Enjoy a special 30% discount on selected products, exclusively for new applicants on their first purchase.',
      image: '/promotions/starter-package.jpg',
      duration: '1 ม.ค. 2025 - 28 ก.พ. 2025',
      durationEn: '1 Jan 2025 – 28 Feb 2025',
      link: '#promotion-detail-5',
      visible: true 
    },
    { 
      id: 6, 
      title: 'Referral Rewards Program', 
      titleEn: 'Referral Rewards Program',
      audience: 'สำหรับสมาชิกใหม่',
      audienceEn: 'For new members',
      description: 'ชวนเพื่อน ครอบครัว และแนะนำคนรู้จักมาร่วม Happy MPM และได้รับรางวัลตามจำนวนที่ได้อ้างอิง',
      descriptionEn: 'Invite friends, family, and contacts to join Happy MPM and earn rewards based on successful referrals.',
      image: '/promotions/welcome-bonus.jpg',
      duration: 'ตลอดทั้งปี 2025',
      durationEn: 'Throughout 2025',
      link: '#promotion-detail-6',
      visible: true 
    },
  ];

  const promotions = getPromotions();

  // Save promotions
  const savePromotions = (newPromotions) => {
    onChange('promotions', JSON.stringify(newPromotions), language);
  };

  // Add new promotion - เปิด popup ทันที
  const addPromotion = () => {
    const newId = Date.now();
    const newPromotion = {
      id: newId,
      title: '',
      titleEn: '',
      audience: '',
      audienceEn: '',
      description: '',
      descriptionEn: '',
      duration: '',
      durationEn: '',
      image: '/promotions/placeholder.jpg',
      link: '#',
      visible: true,
    };
    const updated = [...promotions, newPromotion];
    savePromotions(updated);
    // Set pending เพื่อเปิด popup หลัง state อัพเดต
    setPendingNewPromotion(newId);
  };

  // เปิด popup หลังเพิ่มโปรโมชั่นใหม่
  useEffect(() => {
    if (pendingNewPromotion) {
      setSelectedCard(pendingNewPromotion);
      setPendingNewPromotion(null);
    }
  }, [pendingNewPromotion, promotions]);

  // Update promotion
  const updatePromotion = (id, field, value) => {
    const updated = promotions.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    );
    savePromotions(updated);
  };

  // Delete promotion
  const deletePromotion = (id) => {
    savePromotions(promotions.filter(p => p.id !== id));
    setSelectedCard(null);
  };

  // Move promotion
  const movePromotion = (id, direction) => {
    const index = promotions.findIndex(p => p.id === id);
    if (index === -1) return;
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= promotions.length) return;

    const newPromotions = [...promotions];
    [newPromotions[index], newPromotions[newIndex]] = [newPromotions[newIndex], newPromotions[index]];
    savePromotions(newPromotions);
  };

  // Compress image before upload
  const compressImage = (file, maxWidth = 800, quality = 0.8) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          
          // Scale down if too large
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

  // Handle image upload - FAST with compression + instant preview
  const handleImageUpload = async (e, promotionId) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // แสดง preview ทันที (ก่อนอัพโหลด)
    const localPreview = URL.createObjectURL(file);
    setPreviewImages(prev => ({ ...prev, [promotionId]: localPreview }));

    setIsUploading(true);
    setUploadingCardId(promotionId);

    try {
      // Compress image first (max 800px, 80% quality)
      const compressedFile = await compressImage(file, 800, 0.8);
      
      const fileName = `promotions/${Date.now()}.jpg`;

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

      updatePromotion(promotionId, 'image', urlData.publicUrl);
      
      // ลบ local preview หลังอัพเสร็จ
      setPreviewImages(prev => {
        const newPrev = { ...prev };
        delete newPrev[promotionId];
        return newPrev;
      });
    } catch (error) {
      console.error('Upload error:', error);
      alert('อัพโหลดไม่สำเร็จ: ' + error.message);
      // ลบ preview ถ้า error
      setPreviewImages(prev => {
        const newPrev = { ...prev };
        delete newPrev[promotionId];
        return newPrev;
      });
    } finally {
      setIsUploading(false);
      setUploadingCardId(null);
    }
  };

  // Get image URL (preview or actual)
  const getImageUrl = (promo) => {
    return previewImages[promo.id] || promo.image || '/promotions/placeholder.jpg';
  };

  const selectedPromotion = promotions.find(p => p.id === selectedCard);

  return (
    <div className="promotions-editor">
      {/* Cards Grid - คลิกเพื่อเปิด Popup */}
      <div className="promo-cards-grid">
        {promotions.map((promo, index) => (
          <div
            key={promo.id}
            className={`promo-card-item ${selectedCard === promo.id ? 'selected' : ''} ${!promo.visible ? 'hidden-card' : ''}`}
            onClick={() => setSelectedCard(promo.id)}
          >
            <div className="promo-card-image">
              <img 
                src={getImageUrl(promo)} 
                alt={promo.title || 'Promotion'} 
                onError={(e) => { e.target.src = '/promotions/placeholder.jpg'; }}
              />
              {!promo.visible && <div className="hidden-overlay">ซ่อน</div>}
              <div className="edit-overlay">
                <span>✏️ แก้ไข</span>
              </div>
            </div>
            <div className="promo-card-title">
              {language === 'th' ? promo.title : promo.titleEn || 'โปรโมชั่นใหม่'}
            </div>
            <div className="promo-card-index">#{index + 1}</div>
          </div>
        ))}
        
        {/* Add New Card Button */}
        <div className="promo-card-item add-card" onClick={addPromotion}>
          <Plus size={32} />
          <span>เพิ่มโปรโมชั่น</span>
        </div>
      </div>

      {/* Edit Popup Modal */}
      {selectedPromotion && (
        <div className="promo-popup-overlay" onClick={() => setSelectedCard(null)}>
          <div className="promo-popup-modal" onClick={(e) => e.stopPropagation()}>
            <div className="popup-header">
              <h3>🎁 แก้ไขโปรโมชั่น #{promotions.findIndex(p => p.id === selectedPromotion.id) + 1}</h3>
              <button className="btn-close-popup" onClick={() => setSelectedCard(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="popup-body">
              {/* Left Side - Image */}
              <div className="popup-left">
                <div className="popup-image-preview">
                  {isUploading && uploadingCardId === selectedPromotion.id ? (
                    <div className="uploading">
                      <RefreshCw size={32} className="spinning" />
                      <span>กำลังอัพโหลด...</span>
                    </div>
                  ) : (
                    <img 
                      src={getImageUrl(selectedPromotion)} 
                      alt={selectedPromotion.title || 'Preview'} 
                      onError={(e) => { e.target.src = '/promotions/placeholder.jpg'; }}
                    />
                  )}
                </div>
                <label className="btn-upload-image">
                  <Upload size={18} />
                  <span>อัพโหลดรูปภาพใหม่</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, selectedPromotion.id)}
                    hidden
                  />
                </label>
                <div className="field-group">
                  <label>🔗 หรือใส่ URL รูปภาพ</label>
                  <input
                    type="text"
                    value={selectedPromotion.image || ''}
                    onChange={(e) => updatePromotion(selectedPromotion.id, 'image', e.target.value)}
                    placeholder="/promotions/image.jpg"
                  />
                </div>
              </div>

              {/* Right Side - Fields (5 Languages) */}
              <div className="popup-right">
                {/* Title - 5 Languages */}
                <div className="language-fields-group">
                  <h4>📝 ชื่อโปรโมชั่น / Title</h4>
                  <div className="field-group">
                    <label>🇹🇭 ภาษาไทย</label>
                    <input type="text" value={selectedPromotion.title || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'title', e.target.value)} placeholder="ชื่อโปรโมชั่น" />
                  </div>
                  <div className="field-group">
                    <label>🇬🇧 English</label>
                    <input type="text" value={selectedPromotion.titleEn || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'titleEn', e.target.value)} placeholder="Promotion Title" />
                  </div>
                  <div className="field-group">
                    <label>🇮🇩 Bahasa Indonesia</label>
                    <input type="text" value={selectedPromotion.titleId || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'titleId', e.target.value)} placeholder="Judul Promosi" />
                  </div>
                  <div className="field-group">
                    <label>🇲🇾 Bahasa Melayu</label>
                    <input type="text" value={selectedPromotion.titleMs || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'titleMs', e.target.value)} placeholder="Tajuk Promosi" />
                  </div>
                  <div className="field-group">
                    <label>🇸🇦 العربية</label>
                    <input type="text" value={selectedPromotion.titleAr || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'titleAr', e.target.value)} placeholder="عنوان العرض" dir="rtl" />
                  </div>
                </div>

                {/* Audience - 5 Languages */}
                <div className="language-fields-group">
                  <h4>👥 กลุ่มเป้าหมาย / Audience</h4>
                  <div className="field-group">
                    <label>🇹🇭 ภาษาไทย</label>
                    <input type="text" value={selectedPromotion.audience || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'audience', e.target.value)} placeholder="สำหรับผู้สมัครใหม่" />
                  </div>
                  <div className="field-group">
                    <label>🇬🇧 English</label>
                    <input type="text" value={selectedPromotion.audienceEn || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'audienceEn', e.target.value)} placeholder="For new applicants" />
                  </div>
                  <div className="field-group">
                    <label>🇮🇩 Bahasa Indonesia</label>
                    <input type="text" value={selectedPromotion.audienceId || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'audienceId', e.target.value)} placeholder="Untuk pendaftar baru" />
                  </div>
                  <div className="field-group">
                    <label>🇲🇾 Bahasa Melayu</label>
                    <input type="text" value={selectedPromotion.audienceMs || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'audienceMs', e.target.value)} placeholder="Untuk pemohon baharu" />
                  </div>
                  <div className="field-group">
                    <label>🇸🇦 العربية</label>
                    <input type="text" value={selectedPromotion.audienceAr || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'audienceAr', e.target.value)} placeholder="للمتقدمين الجدد" dir="rtl" />
                  </div>
                </div>

                {/* Description - 5 Languages */}
                <div className="language-fields-group">
                  <h4>📄 รายละเอียด / Description</h4>
                  <div className="field-group">
                    <label>🇹🇭 ภาษาไทย</label>
                    <textarea value={selectedPromotion.description || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'description', e.target.value)} placeholder="รายละเอียดโปรโมชั่น" rows={2} />
                  </div>
                  <div className="field-group">
                    <label>🇬🇧 English</label>
                    <textarea value={selectedPromotion.descriptionEn || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'descriptionEn', e.target.value)} placeholder="Promotion description" rows={2} />
                  </div>
                  <div className="field-group">
                    <label>🇮🇩 Bahasa Indonesia</label>
                    <textarea value={selectedPromotion.descriptionId || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'descriptionId', e.target.value)} placeholder="Deskripsi promosi" rows={2} />
                  </div>
                  <div className="field-group">
                    <label>🇲🇾 Bahasa Melayu</label>
                    <textarea value={selectedPromotion.descriptionMs || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'descriptionMs', e.target.value)} placeholder="Penerangan promosi" rows={2} />
                  </div>
                  <div className="field-group">
                    <label>🇸🇦 العربية</label>
                    <textarea value={selectedPromotion.descriptionAr || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'descriptionAr', e.target.value)} placeholder="وصف العرض" rows={2} dir="rtl" />
                  </div>
                </div>

                {/* Duration - 5 Languages */}
                <div className="language-fields-group">
                  <h4>📅 ระยะเวลา / Duration</h4>
                  <div className="field-group">
                    <label>🇹🇭 ภาษาไทย</label>
                    <input type="text" value={selectedPromotion.duration || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'duration', e.target.value)} placeholder="ตอนนี้ - 31 ธ.ค. 2025" />
                  </div>
                  <div className="field-group">
                    <label>🇬🇧 English</label>
                    <input type="text" value={selectedPromotion.durationEn || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'durationEn', e.target.value)} placeholder="Now – 31 Dec 2025" />
                  </div>
                  <div className="field-group">
                    <label>🇮🇩 Bahasa Indonesia</label>
                    <input type="text" value={selectedPromotion.durationId || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'durationId', e.target.value)} placeholder="Sekarang – 31 Des 2025" />
                  </div>
                  <div className="field-group">
                    <label>🇲🇾 Bahasa Melayu</label>
                    <input type="text" value={selectedPromotion.durationMs || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'durationMs', e.target.value)} placeholder="Sekarang – 31 Dis 2025" />
                  </div>
                  <div className="field-group">
                    <label>🇸🇦 العربية</label>
                    <input type="text" value={selectedPromotion.durationAr || ''} onChange={(e) => updatePromotion(selectedPromotion.id, 'durationAr', e.target.value)} placeholder="الآن – 31 ديسمبر 2025" dir="rtl" />
                  </div>
                </div>

                <div className="field-group full-width">
                  <label><Link size={14} /> ลิงก์เมื่อคลิก</label>
                  <input
                    type="text"
                    value={selectedPromotion.link || ''}
                    onChange={(e) => updatePromotion(selectedPromotion.id, 'link', e.target.value)}
                    placeholder="#promotion-detail-1"
                  />
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="popup-footer">
              <div className="footer-left">
                <button 
                  className="btn-action"
                  onClick={() => movePromotion(selectedPromotion.id, 'up')}
                  disabled={promotions.findIndex(p => p.id === selectedPromotion.id) === 0}
                >
                  <ChevronUp size={16} /> ย้ายขึ้น
                </button>
                <button 
                  className="btn-action"
                  onClick={() => movePromotion(selectedPromotion.id, 'down')}
                  disabled={promotions.findIndex(p => p.id === selectedPromotion.id) === promotions.length - 1}
                >
                  <ChevronDown size={16} /> ย้ายลง
                </button>
                <button 
                  className={`btn-action ${selectedPromotion.visible ? '' : 'active'}`}
                  onClick={() => updatePromotion(selectedPromotion.id, 'visible', !selectedPromotion.visible)}
                >
                  {selectedPromotion.visible ? <EyeOff size={16} /> : <Eye size={16} />}
                  {selectedPromotion.visible ? 'ซ่อน' : 'แสดง'}
                </button>
              </div>
              <div className="footer-right">
                <button 
                  className="btn-action danger"
                  onClick={() => deletePromotion(selectedPromotion.id)}
                >
                  <Trash2 size={16} /> ลบโปรโมชั่น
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
      {!selectedPromotion && (
        <div className="instructions">
          <p>👆 คลิกที่การ์ดเพื่อแก้ไข</p>
          <p>➕ คลิก "เพิ่มโปรโมชั่น" เพื่อเพิ่มการ์ดใหม่</p>
        </div>
      )}
    </div>
  );
};

export default PromotionsEditor;

