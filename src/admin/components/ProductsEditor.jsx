/**
 * Products Section Editor - Improved UX
 * Happy MPM CMS
 * 
 * แก้ไข Products Cards - ใช้งานง่าย!
 */

import React, { useState, useEffect, useRef } from 'react';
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
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import './ProductsEditor.css';

const ProductsEditor = ({ content, onChange, language }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadingCardId, setUploadingCardId] = useState(null);
  const [selectedCard, setSelectedCard] = useState(null);
  const [pendingNewProduct, setPendingNewProduct] = useState(null);
  const [previewImages, setPreviewImages] = useState({}); // Local preview before upload

  // Get products array from content (supports 5 languages: th, en, id, ms, ar)
  const getProducts = () => {
    try {
      const val = content?.products;
      if (!val) return getDefaultProducts();
      
      if (Array.isArray(val)) return val;
      
      // Check for language object (th, en, id, ms, ar)
      if (typeof val === 'object' && (val.th || val.en || val.id || val.ms || val.ar)) {
        const langVal = val[language] || val.en || val.th;
        if (Array.isArray(langVal)) return langVal;
        if (typeof langVal === 'string') {
          const parsed = JSON.parse(langVal);
          return Array.isArray(parsed) ? parsed : getDefaultProducts();
        }
      }
      
      if (typeof val === 'string') {
        const parsed = JSON.parse(val);
        return Array.isArray(parsed) ? parsed : getDefaultProducts();
      }
      
      return getDefaultProducts();
    } catch (e) {
      console.warn('Error parsing products:', e);
      return getDefaultProducts();
    }
  };

  // Default products
  const getDefaultProducts = () => [
    { id: 1, name: 'พอลลิติน', nameEn: 'Pollitin', image: '/products/pollitin.png', visible: true },
    { id: 2, name: 'ทางเลือกเพื่อสุขภาพ', nameEn: 'Health & Wellness', image: '/products/health.png', visible: true },
    { id: 3, name: 'ความงาม & เรือนร่าง', nameEn: 'Beauty & Body', image: '/products/beauty.png', visible: true },
    { id: 4, name: 'ชุดสมัครสมาชิกออนไลน์ (CR)', nameEn: 'Online Membership (CR)', image: '/images/CR.png', visible: true },
    { id: 5, name: 'การเกษตร & อุปกรณ์', nameEn: 'Agriculture', image: '/images/happywash.png', visible: true },
  ];

  const products = getProducts();

  // Save products
  const saveProducts = (newProducts) => {
    onChange('products', JSON.stringify(newProducts), language);
  };

  // Add new product - เปิด popup ทันที
  const addProduct = () => {
    const newId = Date.now();
    const newProduct = {
      id: newId,
      name: '',
      nameEn: '',
      image: '/products/pollitin.png',
      visible: true,
    };
    const updated = [...products, newProduct];
    saveProducts(updated);
    // Set pending เพื่อเปิด popup หลัง state อัพเดต
    setPendingNewProduct(newId);
  };

  // เปิด popup หลังเพิ่มสินค้าใหม่
  useEffect(() => {
    if (pendingNewProduct) {
      setSelectedCard(pendingNewProduct);
      setPendingNewProduct(null);
    }
  }, [pendingNewProduct, products]);

  // Update product
  const updateProduct = (id, field, value) => {
    const updated = products.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    );
    saveProducts(updated);
  };

  // Delete product
  const deleteProduct = (id) => {
    saveProducts(products.filter(p => p.id !== id));
    setSelectedCard(null);
  };

  // Move product
  const moveProduct = (id, direction) => {
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return;
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= products.length) return;

    const newProducts = [...products];
    [newProducts[index], newProducts[newIndex]] = [newProducts[newIndex], newProducts[index]];
    saveProducts(newProducts);
  };

  // Compress image before upload
  const compressImage = (file, maxWidth = 400, quality = 0.8) => {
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
  const handleImageUpload = async (e, productId) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // แสดง preview ทันที (ก่อนอัพโหลด)
    const localPreview = URL.createObjectURL(file);
    setPreviewImages(prev => ({ ...prev, [productId]: localPreview }));

    setIsUploading(true);
    setUploadingCardId(productId);

    try {
      // Compress image first (max 400px for products, 80% quality)
      const compressedFile = await compressImage(file, 400, 0.8);
      
      const fileName = `products/${Date.now()}.jpg`;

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

      updateProduct(productId, 'image', urlData.publicUrl);
      
      // ลบ local preview หลังอัพเสร็จ
      setPreviewImages(prev => {
        const newPrev = { ...prev };
        delete newPrev[productId];
        return newPrev;
      });
    } catch (error) {
      console.error('Upload error:', error);
      alert('อัพโหลดไม่สำเร็จ: ' + error.message);
      setPreviewImages(prev => {
        const newPrev = { ...prev };
        delete newPrev[productId];
        return newPrev;
      });
    } finally {
      setIsUploading(false);
      setUploadingCardId(null);
    }
  };

  // Get image URL (preview or actual)
  const getImageUrl = (product) => {
    return previewImages[product.id] || product.image || '/products/pollitin.png';
  };

  const selectedProduct = products.find(p => p.id === selectedCard);

  return (
    <div className="products-editor-v2">
      {/* Cards Grid - คลิกเพื่อเปิด Popup */}
      <div className="cards-grid">
        {products.map((product, index) => (
          <div
            key={product.id}
            className={`card-item ${selectedCard === product.id ? 'selected' : ''} ${!product.visible ? 'hidden-card' : ''}`}
            onClick={() => setSelectedCard(product.id)}
          >
            <div className="card-image">
              <img 
                src={getImageUrl(product)} 
                alt={product.name || 'Product'} 
                onError={(e) => { e.target.src = '/products/placeholder.png'; }}
              />
              {!product.visible && <div className="hidden-overlay">ซ่อน</div>}
              <div className="edit-overlay">
                <span>✏️ แก้ไข</span>
              </div>
            </div>
            <div className="card-name">
              {language === 'th' ? product.name : product.nameEn || 'สินค้าใหม่'}
            </div>
            <div className="card-index">#{index + 1}</div>
          </div>
        ))}
        
        {/* Add New Card Button */}
        <div className="card-item add-card" onClick={addProduct}>
          <Plus size={32} />
          <span>เพิ่มสินค้า</span>
        </div>
      </div>

      {/* Edit Popup Modal */}
      {selectedProduct && (
        <div className="product-popup-overlay" onClick={() => setSelectedCard(null)}>
          <div className="product-popup-modal" onClick={(e) => e.stopPropagation()}>
            <div className="popup-header">
              <h3>📦 แก้ไขสินค้า #{products.findIndex(p => p.id === selectedProduct.id) + 1}</h3>
              <button className="btn-close-popup" onClick={() => setSelectedCard(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="popup-body">
              {/* Left Side - Image */}
              <div className="popup-left">
                <div className="popup-image-preview">
                  {isUploading && uploadingCardId === selectedProduct.id ? (
                    <div className="uploading">
                      <RefreshCw size={32} className="spinning" />
                      <span>กำลังอัพโหลด...</span>
                    </div>
                  ) : (
                    <img 
                      src={getImageUrl(selectedProduct)} 
                      alt={selectedProduct.name || 'Preview'} 
                      onError={(e) => { e.target.src = '/products/pollitin.png'; }}
                    />
                  )}
                </div>
                <label className="btn-upload-image">
                  <Upload size={18} />
                  <span>อัพโหลดรูปภาพใหม่</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, selectedProduct.id)}
                    hidden
                  />
                </label>
                <div className="field-group">
                  <label><Link size={14} /> หรือใส่ URL รูปภาพ</label>
                  <input
                    type="text"
                    value={selectedProduct.image || ''}
                    onChange={(e) => updateProduct(selectedProduct.id, 'image', e.target.value)}
                    placeholder="/products/image.png"
                  />
                </div>
              </div>

              {/* Right Side - Fields (5 Languages) */}
              <div className="popup-right">
                <div className="field-group">
                  <label>🇹🇭 ชื่อสินค้า (ภาษาไทย)</label>
                  <input
                    type="text"
                    value={selectedProduct.name || ''}
                    onChange={(e) => updateProduct(selectedProduct.id, 'name', e.target.value)}
                    placeholder="ชื่อสินค้า"
                  />
                </div>
                
                <div className="field-group">
                  <label>🇬🇧 Product Name (English)</label>
                  <input
                    type="text"
                    value={selectedProduct.nameEn || ''}
                    onChange={(e) => updateProduct(selectedProduct.id, 'nameEn', e.target.value)}
                    placeholder="Product Name"
                  />
                </div>

                <div className="field-group">
                  <label>🇮🇩 Nama Produk (Bahasa Indonesia)</label>
                  <input
                    type="text"
                    value={selectedProduct.nameId || ''}
                    onChange={(e) => updateProduct(selectedProduct.id, 'nameId', e.target.value)}
                    placeholder="Nama Produk"
                  />
                </div>

                <div className="field-group">
                  <label>🇲🇾 Nama Produk (Bahasa Melayu)</label>
                  <input
                    type="text"
                    value={selectedProduct.nameMs || ''}
                    onChange={(e) => updateProduct(selectedProduct.id, 'nameMs', e.target.value)}
                    placeholder="Nama Produk"
                  />
                </div>

                <div className="field-group">
                  <label>🇸🇦 اسم المنتج (العربية)</label>
                  <input
                    type="text"
                    value={selectedProduct.nameAr || ''}
                    onChange={(e) => updateProduct(selectedProduct.id, 'nameAr', e.target.value)}
                    placeholder="اسم المنتج"
                    dir="rtl"
                  />
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="popup-footer">
              <div className="footer-left">
                <button 
                  className="btn-action"
                  onClick={() => moveProduct(selectedProduct.id, 'up')}
                  disabled={products.findIndex(p => p.id === selectedProduct.id) === 0}
                >
                  <ChevronUp size={16} /> ย้ายขึ้น
                </button>
                <button 
                  className="btn-action"
                  onClick={() => moveProduct(selectedProduct.id, 'down')}
                  disabled={products.findIndex(p => p.id === selectedProduct.id) === products.length - 1}
                >
                  <ChevronDown size={16} /> ย้ายลง
                </button>
                <button 
                  className={`btn-action ${selectedProduct.visible ? '' : 'active'}`}
                  onClick={() => updateProduct(selectedProduct.id, 'visible', !selectedProduct.visible)}
                >
                  {selectedProduct.visible ? <EyeOff size={16} /> : <Eye size={16} />}
                  {selectedProduct.visible ? 'ซ่อน' : 'แสดง'}
                </button>
              </div>
              <div className="footer-right">
                <button 
                  className="btn-action danger"
                  onClick={() => deleteProduct(selectedProduct.id)}
                >
                  <Trash2 size={16} /> ลบสินค้า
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
      {!selectedProduct && (
        <div className="instructions">
          <p>👆 คลิกที่การ์ดเพื่อแก้ไข</p>
          <p>➕ คลิก "เพิ่มสินค้า" เพื่อเพิ่มการ์ดใหม่</p>
        </div>
      )}
    </div>
  );
};

export default ProductsEditor;
