/**
 * Pages List Page
 * Happy MPM CMS
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getPages, deletePage, duplicatePage, publishPage, unpublishPage } from '../../lib/api/pages';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  MoreVertical,
  FileText,
  Globe,
  ExternalLink,
} from 'lucide-react';
import './PagesList.css';

const PagesList = () => {
  const navigate = useNavigate();
  const { profile, isAdmin } = useAuth();
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeMenu, setActiveMenu] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      const data = await getPages();
      setPages(data);
    } catch (error) {
      console.error('Error fetching pages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (page) => {
    try {
      await deletePage(page.id);
      setPages(pages.filter(p => p.id !== page.id));
      setDeleteModal(null);
    } catch (error) {
      console.error('Error deleting page:', error);
      alert('เกิดข้อผิดพลาดในการลบหน้า');
    }
  };

  const handleDuplicate = async (page) => {
    try {
      const newPage = await duplicatePage(page.id, profile.id);
      setPages([newPage, ...pages]);
      setActiveMenu(null);
    } catch (error) {
      console.error('Error duplicating page:', error);
      alert('เกิดข้อผิดพลาดในการทำสำเนา');
    }
  };

  const handleTogglePublish = async (page) => {
    try {
      if (page.status === 'published') {
        await unpublishPage(page.id, profile.id);
      } else {
        await publishPage(page.id, profile.id);
      }
      fetchPages();
      setActiveMenu(null);
    } catch (error) {
      console.error('Error toggling publish:', error);
    }
  };

  const filteredPages = pages.filter(page => {
    const matchesSearch = 
      (page.title?.th?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (page.title?.en?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      page.slug.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || page.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="pages-loading">
        <div className="loading-spinner"></div>
        <p>กำลังโหลดข้อมูล...</p>
      </div>
    );
  }

  return (
    <div className="pages-list">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">จัดการหน้าเว็บ</h1>
          <p className="page-subtitle">สร้าง แก้ไข และจัดการหน้าเว็บของคุณ</p>
        </div>
        <Link to="/admin/pages/new" className="btn btn-primary">
          <Plus size={20} />
          สร้างหน้าใหม่
        </Link>
      </div>

      {/* Filters */}
      <div className="pages-filters">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="ค้นหาหน้าเว็บ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-tabs">
          <button 
            className={statusFilter === 'all' ? 'active' : ''}
            onClick={() => setStatusFilter('all')}
          >
            ทั้งหมด ({pages.length})
          </button>
          <button 
            className={statusFilter === 'published' ? 'active' : ''}
            onClick={() => setStatusFilter('published')}
          >
            เผยแพร่ ({pages.filter(p => p.status === 'published').length})
          </button>
          <button 
            className={statusFilter === 'draft' ? 'active' : ''}
            onClick={() => setStatusFilter('draft')}
          >
            ฉบับร่าง ({pages.filter(p => p.status === 'draft').length})
          </button>
        </div>
      </div>

      {/* Pages Grid */}
      {filteredPages.length > 0 ? (
        <div className="pages-grid">
          {filteredPages.map(page => (
            <div key={page.id} className="page-card">
              <div className="page-card-preview">
                <FileText size={48} />
              </div>
              
              <div className="page-card-content">
                <h3>{page.title?.th || page.title?.en || 'ไม่มีชื่อ'}</h3>
                <span className="page-slug">/{page.slug}</span>
                
                <div className="page-card-meta">
                  <span className={`status-badge ${page.status}`}>
                    {page.status === 'published' ? 'เผยแพร่' : 
                     page.status === 'draft' ? 'ฉบับร่าง' : 'เก็บถาวร'}
                  </span>
                  <span className="page-date">{formatDate(page.updated_at)}</span>
                </div>
              </div>

              <div className="page-card-actions">
                <button 
                  className="action-btn"
                  onClick={() => navigate(`/admin/pages/${page.id}`)}
                  title="แก้ไข"
                >
                  <Edit size={18} />
                </button>
                
                {page.status === 'published' && (
                  <a 
                    href={`/${page.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="action-btn"
                    title="ดูหน้าเว็บ"
                  >
                    <ExternalLink size={18} />
                  </a>
                )}
                
                <div className="action-menu-wrapper">
                  <button 
                    className="action-btn"
                    onClick={() => setActiveMenu(activeMenu === page.id ? null : page.id)}
                  >
                    <MoreVertical size={18} />
                  </button>
                  
                  {activeMenu === page.id && (
                    <div className="action-menu">
                      <button onClick={() => handleDuplicate(page)}>
                        <Copy size={16} />
                        ทำสำเนา
                      </button>
                      <button onClick={() => handleTogglePublish(page)}>
                        {page.status === 'published' ? (
                          <>
                            <EyeOff size={16} />
                            ยกเลิกเผยแพร่
                          </>
                        ) : (
                          <>
                            <Globe size={16} />
                            เผยแพร่
                          </>
                        )}
                      </button>
                      {isAdmin() && (
                        <button 
                          className="text-danger"
                          onClick={() => {
                            setDeleteModal(page);
                            setActiveMenu(null);
                          }}
                        >
                          <Trash2 size={16} />
                          ลบ
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <FileText size={64} />
          <h3>ไม่พบหน้าเว็บ</h3>
          <p>
            {searchTerm || statusFilter !== 'all' 
              ? 'ไม่พบหน้าที่ตรงกับเงื่อนไขการค้นหา'
              : 'เริ่มสร้างหน้าแรกของคุณ'}
          </p>
          {!searchTerm && statusFilter === 'all' && (
            <Link to="/admin/pages/new" className="btn btn-primary">
              <Plus size={18} />
              สร้างหน้าใหม่
            </Link>
          )}
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal && (
        <div className="modal-overlay" onClick={() => setDeleteModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">ยืนยันการลบ</h3>
            </div>
            <div className="modal-body">
              <p>
                คุณต้องการลบหน้า <strong>"{deleteModal.title?.th || deleteModal.slug}"</strong> หรือไม่?
              </p>
              <p className="text-muted">การดำเนินการนี้ไม่สามารถย้อนกลับได้</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteModal(null)}>
                ยกเลิก
              </button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteModal)}>
                ลบหน้า
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PagesList;

