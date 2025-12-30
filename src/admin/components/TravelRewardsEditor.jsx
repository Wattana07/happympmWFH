/**
 * Travel Rewards (รางวัลการเดินทาง) Editor
 * Happy MPM CMS
 * 
 * แก้ไข รางวัลการเดินทาง Cards - ใช้งานง่าย!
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
  Plane,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import './TravelRewardsEditor.css';

const TravelRewardsEditor = ({ content, onChange, language }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadingCardId, setUploadingCardId] = useState(null);
  const [selectedCard, setSelectedCard] = useState(null);
  const [pendingNewReward, setPendingNewReward] = useState(null);
  const [previewImages, setPreviewImages] = useState({});

  // Get rewards array from content
  const getRewards = () => {
    try {
      const val = content?.rewards;
      if (!val) return getDefaultRewards();
      
      if (Array.isArray(val)) return val;
      
      if (typeof val === 'object' && (val.th || val.en || val.id || val.ms || val.ar)) {
        const langVal = val[language] || val.en || val.th;
        if (Array.isArray(langVal)) return langVal;
        if (typeof langVal === 'string') {
          const parsed = JSON.parse(langVal);
          return Array.isArray(parsed) ? parsed : getDefaultRewards();
        }
      }
      
      if (typeof val === 'string') {
        const parsed = JSON.parse(val);
        return Array.isArray(parsed) ? parsed : getDefaultRewards();
      }
      
      return getDefaultRewards();
    } catch (e) {
      console.warn('Error parsing travel rewards:', e);
      return getDefaultRewards();
    }
  };

  // Default rewards - ข้อมูลจริงจากหน้าบ้าน
  const getDefaultRewards = () => [
    {
      id: 1,
      title: "เริ่มต้นธุรกิจกับ Happy MPM",
      titleEn: "Start your business with Happy MPM",
      description: "เริ่มต้นเส้นทางผู้ประกอบการของคุณด้วยความเสี่ยงต่ำ การสนับสนุนที่เข้มแข็ง และระบบธุรกิจที่สร้างมาเพื่อความสำเร็จระยะยาว",
      descriptionEn: "Begin your entrepreneurial journey with low risk, strong support, and a business system built for long-term success.",
      availability: "เปิดรับตลอดปี",
      availabilityEn: "Open all year",
      image: "/join-business/start-business.jpg",
      link: "#business-detail-1",
      cardClass: "join-business-card-1",
      visible: true
    },
    {
      id: 2,
      title: "สมัครสมาชิกใหม่",
      titleEn: "New member registration",
      description: "สมัครเข้าร่วมชุมชน Happy MPM เพื่อรับสิทธิพิเศษ คะแนนสะสม และสิทธิประโยชน์สำหรับสมาชิกใหม่",
      descriptionEn: "Register to join the Happy MPM community and unlock exclusive privileges, reward points, and special benefits for new members.",
      availability: "วันนี้ - 31 ธ.ค. 2025",
      availabilityEn: "Today – 31 Dec 2025",
      image: "/join-business/new-member.jpg",
      link: "#business-detail-2",
      cardClass: "join-business-card-2",
      visible: true
    },
    {
      id: 3,
      title: "ชุดเริ่มต้นธุรกิจ",
      titleEn: "Business starter set",
      description: "รับชุดผลิตภัณฑ์คุณภาพสำหรับผู้เริ่มต้นธุรกิจ เริ่มต้นอย่างมั่นใจด้วยราคาพิเศษและส่วนลดเพิ่มเติม",
      descriptionEn: "Get a premium product bundle designed for new entrepreneurs. Start with confidence with special pricing and additional discounts.",
      availability: "ระยะเวลาจำกัด",
      availabilityEn: "Limited time only",
      image: "/join-business/starter-package.jpg",
      link: "#business-detail-3",
      cardClass: "join-business-card-3",
      visible: true
    },
    {
      id: 4,
      title: "โปรแกรมเติบโตธุรกิจ",
      titleEn: "Business growth program",
      description: "เร่งการเติบโตของธุรกิจด้วยการอบรมโดยผู้เชี่ยวชาญ การสนับสนุนการตลาด และที่ปรึกษาที่ออกแบบมาเพื่อความสำเร็จ",
      descriptionEn: "Accelerate your business growth with expert training, marketing support, and mentoring programs designed for success.",
      availability: "พร้อมให้เข้าร่วมอย่างต่อเนื่อง",
      availabilityEn: "Available on an ongoing basis",
      image: "/join-business/growth-program.jpg",
      link: "#business-detail-4",
      cardClass: "join-business-card-4",
      visible: true
    },
  ];

  // Card colors
  const cardColors = [
    'join-business-card-1',
    'join-business-card-2',
    'join-business-card-3',
    'join-business-card-4',
    'join-business-card-5',
    'join-business-card-6',
  ];

  const rewards = getRewards();

  // Save rewards
  const saveRewards = (newRewards) => {
    onChange('rewards', JSON.stringify(newRewards), language);
  };

  // Add new reward
  const addReward = () => {
    const newId = Date.now();
    const newReward = {
      id: newId,
      title: '',
      titleEn: '',
      description: '',
      descriptionEn: '',
      availability: '',
      availabilityEn: '',
      image: '/join-business/placeholder.jpg',
      link: '#',
      cardClass: cardColors[rewards.length % cardColors.length],
      visible: true,
    };
    const updated = [...rewards, newReward];
    saveRewards(updated);
    setPendingNewReward(newId);
  };

  // Open popup after adding
  useEffect(() => {
    if (pendingNewReward) {
      setSelectedCard(pendingNewReward);
      setPendingNewReward(null);
    }
  }, [pendingNewReward, rewards]);

  // Update reward
  const updateReward = (id, field, value) => {
    const updated = rewards.map(r => 
      r.id === id ? { ...r, [field]: value } : r
    );
    saveRewards(updated);
  };

  // Delete reward
  const deleteReward = (id) => {
    saveRewards(rewards.filter(r => r.id !== id));
    setSelectedCard(null);
  };

  // Move reward
  const moveReward = (id, direction) => {
    const index = rewards.findIndex(r => r.id === id);
    if (index === -1) return;
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= rewards.length) return;

    const newRewards = [...rewards];
    [newRewards[index], newRewards[newIndex]] = [newRewards[newIndex], newRewards[index]];
    saveRewards(newRewards);
  };

  // Compress image
  const compressImage = (file, maxWidth = 800, quality = 0.8) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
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
  const handleImageUpload = async (e, rewardId) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const localPreview = URL.createObjectURL(file);
    setPreviewImages(prev => ({ ...prev, [rewardId]: localPreview }));

    setIsUploading(true);
    setUploadingCardId(rewardId);

    try {
      const compressedFile = await compressImage(file, 800, 0.8);
      const fileName = `travel-rewards/${Date.now()}.jpg`;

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

      updateReward(rewardId, 'image', urlData.publicUrl);
      
      setPreviewImages(prev => {
        const newPrev = { ...prev };
        delete newPrev[rewardId];
        return newPrev;
      });
    } catch (error) {
      console.error('Upload error:', error);
      alert('อัพโหลดไม่สำเร็จ: ' + error.message);
      setPreviewImages(prev => {
        const newPrev = { ...prev };
        delete newPrev[rewardId];
        return newPrev;
      });
    } finally {
      setIsUploading(false);
      setUploadingCardId(null);
    }
  };

  // Get image URL
  const getImageUrl = (reward) => {
    return previewImages[reward.id] || reward.image || '/join-business/placeholder.jpg';
  };

  const selectedReward = rewards.find(r => r.id === selectedCard);

  return (
    <div className="travel-rewards-editor">
      {/* Cards Grid */}
      <div className="tr-cards-grid">
        {rewards.map((reward, index) => (
          <div
            key={reward.id}
            className={`tr-card-item ${selectedCard === reward.id ? 'selected' : ''} ${!reward.visible ? 'hidden-card' : ''}`}
            onClick={() => setSelectedCard(reward.id)}
          >
            <div className="tr-card-image">
              <img 
                src={getImageUrl(reward)} 
                alt={reward.title || 'Reward'} 
                onError={(e) => { e.target.src = '/join-business/placeholder.jpg'; }}
              />
              {!reward.visible && <div className="hidden-overlay">ซ่อน</div>}
              <div className="edit-overlay">
                <span>✏️ แก้ไข</span>
              </div>
            </div>
            <div className="tr-card-title">
              {language === 'th' ? reward.title : reward.titleEn || 'รางวัลใหม่'}
            </div>
            <div className="tr-card-index">#{index + 1}</div>
          </div>
        ))}
        
        {/* Add New Card Button */}
        <div className="tr-card-item add-card" onClick={addReward}>
          <Plus size={32} />
          <span>เพิ่มรางวัล</span>
        </div>
      </div>

      {/* Edit Popup Modal */}
      {selectedReward && (
        <div className="tr-popup-overlay" onClick={() => setSelectedCard(null)}>
          <div className="tr-popup-modal" onClick={(e) => e.stopPropagation()}>
            <div className="popup-header">
              <h3><Plane size={20} /> แก้ไขรางวัล #{rewards.findIndex(r => r.id === selectedReward.id) + 1}</h3>
              <button className="btn-close-popup" onClick={() => setSelectedCard(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="popup-body">
              {/* Left Side - Image */}
              <div className="popup-left">
                <div className="popup-image-preview">
                  {isUploading && uploadingCardId === selectedReward.id ? (
                    <div className="uploading">
                      <RefreshCw size={32} className="spinning" />
                      <span>กำลังอัพโหลด...</span>
                    </div>
                  ) : (
                    <img 
                      src={getImageUrl(selectedReward)} 
                      alt={selectedReward.title || 'Preview'} 
                      onError={(e) => { e.target.src = '/join-business/placeholder.jpg'; }}
                    />
                  )}
                </div>
                <label className="btn-upload-image">
                  <Upload size={18} />
                  <span>อัพโหลดรูปภาพใหม่</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, selectedReward.id)}
                    hidden
                  />
                </label>
                <div className="field-group">
                  <label>🔗 URL รูปภาพ</label>
                  <input
                    type="text"
                    value={selectedReward.image || ''}
                    onChange={(e) => updateReward(selectedReward.id, 'image', e.target.value)}
                    placeholder="/join-business/image.jpg"
                  />
                </div>
              </div>

              {/* Right Side - Fields (5 Languages) */}
              <div className="popup-right">
                {/* Title - 5 Languages */}
                <div className="language-fields-group">
                  <h4>📝 ชื่อรางวัล / Title</h4>
                  <div className="field-group"><label>🇹🇭 ภาษาไทย</label><input type="text" value={selectedReward.title || ''} onChange={(e) => updateReward(selectedReward.id, 'title', e.target.value)} placeholder="ชื่อรางวัล" /></div>
                  <div className="field-group"><label>🇬🇧 English</label><input type="text" value={selectedReward.titleEn || ''} onChange={(e) => updateReward(selectedReward.id, 'titleEn', e.target.value)} placeholder="Reward Title" /></div>
                  <div className="field-group"><label>🇮🇩 Bahasa Indonesia</label><input type="text" value={selectedReward.titleId || ''} onChange={(e) => updateReward(selectedReward.id, 'titleId', e.target.value)} placeholder="Judul Hadiah" /></div>
                  <div className="field-group"><label>🇲🇾 Bahasa Melayu</label><input type="text" value={selectedReward.titleMs || ''} onChange={(e) => updateReward(selectedReward.id, 'titleMs', e.target.value)} placeholder="Tajuk Ganjaran" /></div>
                  <div className="field-group"><label>🇸🇦 العربية</label><input type="text" value={selectedReward.titleAr || ''} onChange={(e) => updateReward(selectedReward.id, 'titleAr', e.target.value)} placeholder="عنوان الجائزة" dir="rtl" /></div>
                </div>

                {/* Description - 5 Languages */}
                <div className="language-fields-group">
                  <h4>📄 รายละเอียด / Description</h4>
                  <div className="field-group"><label>🇹🇭 ภาษาไทย</label><textarea value={selectedReward.description || ''} onChange={(e) => updateReward(selectedReward.id, 'description', e.target.value)} placeholder="รายละเอียดรางวัล" rows={2} /></div>
                  <div className="field-group"><label>🇬🇧 English</label><textarea value={selectedReward.descriptionEn || ''} onChange={(e) => updateReward(selectedReward.id, 'descriptionEn', e.target.value)} placeholder="Reward description" rows={2} /></div>
                  <div className="field-group"><label>🇮🇩 Bahasa Indonesia</label><textarea value={selectedReward.descriptionId || ''} onChange={(e) => updateReward(selectedReward.id, 'descriptionId', e.target.value)} placeholder="Deskripsi hadiah" rows={2} /></div>
                  <div className="field-group"><label>🇲🇾 Bahasa Melayu</label><textarea value={selectedReward.descriptionMs || ''} onChange={(e) => updateReward(selectedReward.id, 'descriptionMs', e.target.value)} placeholder="Penerangan ganjaran" rows={2} /></div>
                  <div className="field-group"><label>🇸🇦 العربية</label><textarea value={selectedReward.descriptionAr || ''} onChange={(e) => updateReward(selectedReward.id, 'descriptionAr', e.target.value)} placeholder="وصف الجائزة" rows={2} dir="rtl" /></div>
                </div>

                {/* Availability - 5 Languages */}
                <div className="language-fields-group">
                  <h4>📅 ระยะเวลา / Availability</h4>
                  <div className="field-group"><label>🇹🇭 ภาษาไทย</label><input type="text" value={selectedReward.availability || ''} onChange={(e) => updateReward(selectedReward.id, 'availability', e.target.value)} placeholder="เปิดรับตลอดปี" /></div>
                  <div className="field-group"><label>🇬🇧 English</label><input type="text" value={selectedReward.availabilityEn || ''} onChange={(e) => updateReward(selectedReward.id, 'availabilityEn', e.target.value)} placeholder="Open all year" /></div>
                  <div className="field-group"><label>🇮🇩 Bahasa Indonesia</label><input type="text" value={selectedReward.availabilityId || ''} onChange={(e) => updateReward(selectedReward.id, 'availabilityId', e.target.value)} placeholder="Tersedia sepanjang tahun" /></div>
                  <div className="field-group"><label>🇲🇾 Bahasa Melayu</label><input type="text" value={selectedReward.availabilityMs || ''} onChange={(e) => updateReward(selectedReward.id, 'availabilityMs', e.target.value)} placeholder="Dibuka sepanjang tahun" /></div>
                  <div className="field-group"><label>🇸🇦 العربية</label><input type="text" value={selectedReward.availabilityAr || ''} onChange={(e) => updateReward(selectedReward.id, 'availabilityAr', e.target.value)} placeholder="متاح طوال السنة" dir="rtl" /></div>
                </div>

                <div className="field-group full-width">
                  <label><Link size={14} /> ลิงก์เมื่อคลิก</label>
                  <input type="text" value={selectedReward.link || ''} onChange={(e) => updateReward(selectedReward.id, 'link', e.target.value)} placeholder="#business-detail-1" />
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="popup-footer">
              <div className="footer-left">
                <button 
                  className="btn-action"
                  onClick={() => moveReward(selectedReward.id, 'up')}
                  disabled={rewards.findIndex(r => r.id === selectedReward.id) === 0}
                >
                  <ChevronUp size={16} /> ย้ายขึ้น
                </button>
                <button 
                  className="btn-action"
                  onClick={() => moveReward(selectedReward.id, 'down')}
                  disabled={rewards.findIndex(r => r.id === selectedReward.id) === rewards.length - 1}
                >
                  <ChevronDown size={16} /> ย้ายลง
                </button>
                <button 
                  className={`btn-action ${selectedReward.visible ? '' : 'active'}`}
                  onClick={() => updateReward(selectedReward.id, 'visible', !selectedReward.visible)}
                >
                  {selectedReward.visible ? <EyeOff size={16} /> : <Eye size={16} />}
                  {selectedReward.visible ? 'ซ่อน' : 'แสดง'}
                </button>
              </div>
              <div className="footer-right">
                <button 
                  className="btn-action danger"
                  onClick={() => deleteReward(selectedReward.id)}
                >
                  <Trash2 size={16} /> ลบรางวัล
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
      {!selectedReward && (
        <div className="instructions">
          <p>👆 คลิกที่การ์ดเพื่อแก้ไข</p>
          <p>➕ คลิก "เพิ่มรางวัล" เพื่อเพิ่มการ์ดใหม่</p>
        </div>
      )}
    </div>
  );
};

export default TravelRewardsEditor;

