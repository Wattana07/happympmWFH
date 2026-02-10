/**
 * Media Library Page
 * Happy MPM CMS
 */

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../contexts/AuthContext';
import { getMediaFiles, uploadFile, deleteMedia, searchMedia } from '../../lib/api/media';
import { logCreate, logDelete } from '../../lib/activityLogger';
import {
  Upload,
  Search,
  Grid,
  List,
  Trash2,
  Download,
  Copy,
  Check,
  Image,
  FileText,
  Film,
  X,
  FolderOpen,
} from 'lucide-react';
import './MediaLibrary.css';

const MediaLibrary = () => {
  const { profile } = useAuth();
  const fileInputRef = useRef(null);
  
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewFile, setPreviewFile] = useState(null);
  const [copiedUrl, setCopiedUrl] = useState(null);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const data = await getMediaFiles();
      setFiles(data);
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (term) => {
    setSearchTerm(term);
    if (term.trim()) {
      try {
        const results = await searchMedia(term);
        setFiles(results);
      } catch (error) {
        console.error('Error searching:', error);
      }
    } else {
      fetchFiles();
    }
  };

  const handleUpload = async (e) => {
    const uploadedFiles = Array.from(e.target.files);
    if (uploadedFiles.length === 0) return;

    setUploading(true);
    try {
      for (const file of uploadedFiles) {
        await uploadFile(file, 'uploads', profile.id);
        logCreate('media', null, file.name);
      }
      fetchFiles();
    } catch (error) {
      console.error('Error uploading:', error);
      alert('เกิดข้อผิดพลาดในการอัพโหลด');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDelete = async (file) => {
    if (!window.confirm(`ต้องการลบไฟล์ "${file.original_name}" หรือไม่?`)) {
      return;
    }

    try {
      await deleteMedia(file.id);
      logDelete('media', file.id, file.original_name);
      setFiles(files.filter(f => f.id !== file.id));
      setSelectedFiles(selectedFiles.filter(id => id !== file.id));
    } catch (error) {
      console.error('Error deleting:', error);
      alert('เกิดข้อผิดพลาดในการลบ');
    }
  };

  const handleDeleteSelected = async () => {
    if (!window.confirm(`ต้องการลบ ${selectedFiles.length} ไฟล์ หรือไม่?`)) {
      return;
    }

    try {
      for (const id of selectedFiles) {
        const file = files.find(f => f.id === id);
        await deleteMedia(id);
        logDelete('media', id, file?.original_name);
      }
      setFiles(files.filter(f => !selectedFiles.includes(f.id)));
      setSelectedFiles([]);
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const handleCopyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 2000);
    } catch (error) {
      console.error('Error copying:', error);
    }
  };

  const toggleSelect = (id) => {
    if (selectedFiles.includes(id)) {
      setSelectedFiles(selectedFiles.filter(f => f !== id));
    } else {
      setSelectedFiles([...selectedFiles, id]);
    }
  };

  const getFileIcon = (mimeType) => {
    if (mimeType.startsWith('image/')) return Image;
    if (mimeType.startsWith('video/')) return Film;
    return FileText;
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="media-loading">
        <div className="loading-spinner"></div>
        <p>กำลังโหลด...</p>
      </div>
    );
  }

  return (
    <div className="media-library">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">ไฟล์มีเดีย</h1>
          <p className="page-subtitle">จัดการรูปภาพและไฟล์ของคุณ</p>
        </div>
        <button 
          className="btn btn-primary"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          <Upload size={20} />
          {uploading ? 'กำลังอัพโหลด...' : 'อัพโหลด'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*,.pdf,.doc,.docx"
          onChange={handleUpload}
          style={{ display: 'none' }}
        />
      </div>

      {/* Toolbar */}
      <div className="media-toolbar">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="ค้นหาไฟล์..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>

        <div className="toolbar-right">
          {selectedFiles.length > 0 && (
            <button className="btn btn-danger btn-sm" onClick={handleDeleteSelected}>
              <Trash2 size={16} />
              ลบ ({selectedFiles.length})
            </button>
          )}

          <div className="view-toggle">
            <button 
              className={viewMode === 'grid' ? 'active' : ''}
              onClick={() => setViewMode('grid')}
            >
              <Grid size={18} />
            </button>
            <button 
              className={viewMode === 'list' ? 'active' : ''}
              onClick={() => setViewMode('list')}
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Files */}
      {files.length > 0 ? (
        <div className={`media-files ${viewMode}`}>
          {files.map(file => {
            const FileIcon = getFileIcon(file.mime_type);
            const isSelected = selectedFiles.includes(file.id);
            const isImage = file.mime_type.startsWith('image/');

            return (
              <div 
                key={file.id} 
                className={`media-item ${isSelected ? 'selected' : ''}`}
                onClick={() => setPreviewFile(file)}
              >
                <div className="media-checkbox" onClick={(e) => {
                  e.stopPropagation();
                  toggleSelect(file.id);
                }}>
                  {isSelected ? <Check size={14} /> : null}
                </div>

                <div className="media-preview">
                  {isImage ? (
                    <img src={file.thumbnail_url || file.url} alt={file.original_name} />
                  ) : (
                    <FileIcon size={48} />
                  )}
                </div>

                <div className="media-info">
                  <span className="media-name" title={file.original_name}>
                    {file.original_name}
                  </span>
                  <span className="media-meta">
                    {formatFileSize(file.size)} • {formatDate(file.created_at)}
                  </span>
                </div>

                <div className="media-actions">
                  <button 
                    title="คัดลอก URL"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyUrl(file.url);
                    }}
                  >
                    {copiedUrl === file.url ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                  <a 
                    href={file.url} 
                    download
                    title="ดาวน์โหลด"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Download size={16} />
                  </a>
                  <button 
                    title="ลบ"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(file);
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <FolderOpen size={64} />
          <h3>ไม่มีไฟล์</h3>
          <p>{searchTerm ? 'ไม่พบไฟล์ที่ค้นหา' : 'อัพโหลดไฟล์แรกของคุณ'}</p>
          {!searchTerm && (
            <button 
              className="btn btn-primary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={18} />
              อัพโหลดไฟล์
            </button>
          )}
        </div>
      )}

      {/* Preview Modal - ใช้ Portal ไปที่ body เพื่อไม่ให้ทับ sidebar */}
      {previewFile && createPortal(
            <div className="media-modal" onClick={() => setPreviewFile(null)}>
              <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="modal-close" onClick={() => setPreviewFile(null)}>
                  <X size={24} />
                </button>

                <div className="modal-preview">
                  {previewFile.mime_type.startsWith('image/') ? (
                    <img src={previewFile.url} alt={previewFile.original_name} />
                  ) : previewFile.mime_type.startsWith('video/') ? (
                    <video src={previewFile.url} controls />
                  ) : (
                    <div className="file-preview">
                      <FileText size={80} />
                      <p>{previewFile.original_name}</p>
                    </div>
                  )}
                </div>

                <div className="modal-info">
                  <h3>{previewFile.original_name}</h3>
                  <div className="info-row">
                    <span>ขนาด:</span>
                    <span>{formatFileSize(previewFile.size)}</span>
                  </div>
                  <div className="info-row">
                    <span>ประเภท:</span>
                    <span>{previewFile.mime_type}</span>
                  </div>
                  <div className="info-row">
                    <span>อัพโหลด:</span>
                    <span>{formatDate(previewFile.created_at)}</span>
                  </div>
                  <div className="info-row url-row">
                    <span>URL:</span>
                    <div className="url-input">
                      <input type="text" value={previewFile.url} readOnly />
                      <button onClick={() => handleCopyUrl(previewFile.url)}>
                        {copiedUrl === previewFile.url ? <Check size={16} /> : <Copy size={16} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>,
        document.body
      )}
    </div>
  );
};

export default MediaLibrary;

