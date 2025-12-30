/**
 * Backup/Export Page
 * Happy MPM CMS
 * 
 * สำรองและส่งออกข้อมูลเป็น JSON
 */

import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { logActivity } from '../../lib/activityLogger';
import {
  Download,
  Upload,
  Database,
  FileJson,
  Calendar,
  FileText,
  Users,
  Image,
  Settings,
  Check,
  AlertCircle,
  RefreshCw,
  Archive,
  Clock,
} from 'lucide-react';
import './Backup.css';

const Backup = () => {
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [selectedTables, setSelectedTables] = useState(['site_content', 'calendar_events']);
  const [exportStatus, setExportStatus] = useState(null);
  const [importStatus, setImportStatus] = useState(null);
  const [lastBackup, setLastBackup] = useState(localStorage.getItem('lastBackupDate'));

  const tables = [
    { id: 'site_content', name: 'เนื้อหาเว็บไซต์', icon: FileText, description: 'ข่าว, โปรโมชั่น, ข้อความต่างๆ' },
    { id: 'calendar_events', name: 'กิจกรรม', icon: Calendar, description: 'ปฏิทินกิจกรรมทั้งหมด' },
    { id: 'profiles', name: 'ผู้ใช้งาน', icon: Users, description: 'ข้อมูลผู้ใช้ (ไม่รวมรหัสผ่าน)' },
    { id: 'contact_messages', name: 'ข้อความติดต่อ', icon: FileText, description: 'ข้อความจากหน้า Contact Us' },
  ];

  const toggleTable = (tableId) => {
    setSelectedTables(prev => 
      prev.includes(tableId) 
        ? prev.filter(t => t !== tableId)
        : [...prev, tableId]
    );
  };

  // Export data
  const handleExport = async () => {
    if (selectedTables.length === 0) {
      alert('กรุณาเลือกข้อมูลที่ต้องการส่งออก');
      return;
    }

    setExporting(true);
    setExportStatus(null);

    try {
      const exportData = {
        exportDate: new Date().toISOString(),
        version: '1.0',
        tables: {}
      };

      // Export each selected table
      for (const tableId of selectedTables) {
        const { data, error } = await supabase
          .from(tableId)
          .select('*');

        if (error) {
          console.warn(`Error exporting ${tableId}:`, error);
          exportData.tables[tableId] = { error: error.message };
        } else {
          exportData.tables[tableId] = data || [];
        }
      }

      // Create and download JSON file
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `happympm-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      // Save last backup date
      const backupDate = new Date().toISOString();
      localStorage.setItem('lastBackupDate', backupDate);
      setLastBackup(backupDate);

      // Log the export activity
      logActivity({
        action: 'export',
        entityType: 'backup',
        entityName: 'สำรองข้อมูล',
        details: { tables: selectedTables },
      });

      setExportStatus('success');
    } catch (error) {
      console.error('Export error:', error);
      setExportStatus('error');
    } finally {
      setExporting(false);
      setTimeout(() => setExportStatus(null), 5000);
    }
  };

  // Import data
  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!window.confirm('การนำเข้าข้อมูลจะเขียนทับข้อมูลเดิม คุณแน่ใจหรือไม่?')) {
      event.target.value = '';
      return;
    }

    setImporting(true);
    setImportStatus(null);

    try {
      const text = await file.text();
      const importData = JSON.parse(text);

      if (!importData.tables) {
        throw new Error('รูปแบบไฟล์ไม่ถูกต้อง');
      }

      let successCount = 0;
      let errorCount = 0;

      // Import each table
      for (const [tableId, tableData] of Object.entries(importData.tables)) {
        if (Array.isArray(tableData) && tableData.length > 0) {
          try {
            // Delete existing data
            await supabase.from(tableId).delete().neq('id', 0);
            
            // Insert new data
            const { error } = await supabase.from(tableId).insert(tableData);
            
            if (error) {
              console.error(`Error importing ${tableId}:`, error);
              errorCount++;
            } else {
              successCount++;
            }
          } catch (e) {
            console.error(`Error importing ${tableId}:`, e);
            errorCount++;
          }
        }
      }

      if (errorCount === 0) {
        setImportStatus('success');
      } else {
        setImportStatus('partial');
      }

      alert(`นำเข้าสำเร็จ ${successCount} ตาราง, ล้มเหลว ${errorCount} ตาราง`);
    } catch (error) {
      console.error('Import error:', error);
      setImportStatus('error');
      alert('เกิดข้อผิดพลาดในการนำเข้า: ' + error.message);
    } finally {
      setImporting(false);
      event.target.value = '';
      setTimeout(() => setImportStatus(null), 5000);
    }
  };

  // Quick export all
  const handleQuickExportAll = async () => {
    setSelectedTables(tables.map(t => t.id));
    // Small delay to update state
    setTimeout(() => handleExport(), 100);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'ยังไม่เคยสำรอง';
    return new Date(dateString).toLocaleString('th-TH');
  };

  return (
    <div className="backup-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">💾 สำรองข้อมูล</h1>
          <p className="page-subtitle">ส่งออกและนำเข้าข้อมูลเป็นไฟล์ JSON</p>
        </div>
      </div>

      {/* Last Backup Info */}
      <div className="backup-info">
        <div className="info-icon">
          <Clock size={24} />
        </div>
        <div className="info-content">
          <span className="info-label">สำรองล่าสุด</span>
          <span className="info-value">{formatDate(lastBackup)}</span>
        </div>
        <button className="btn btn-primary" onClick={handleQuickExportAll} disabled={exporting}>
          <Archive size={18} />
          สำรองทั้งหมด
        </button>
      </div>

      {/* Export Section */}
      <div className="backup-section">
        <div className="section-header">
          <Download size={24} />
          <div>
            <h2>ส่งออกข้อมูล (Export)</h2>
            <p>เลือกข้อมูลที่ต้องการส่งออกเป็นไฟล์ JSON</p>
          </div>
        </div>

        <div className="table-selection">
          {tables.map(table => {
            const Icon = table.icon;
            const isSelected = selectedTables.includes(table.id);
            
            return (
              <div 
                key={table.id}
                className={`table-card ${isSelected ? 'selected' : ''}`}
                onClick={() => toggleTable(table.id)}
              >
                <div className="table-icon">
                  <Icon size={24} />
                </div>
                <div className="table-info">
                  <h4>{table.name}</h4>
                  <p>{table.description}</p>
                </div>
                <div className="table-checkbox">
                  {isSelected && <Check size={20} />}
                </div>
              </div>
            );
          })}
        </div>

        <div className="section-actions">
          <button 
            className="btn btn-primary btn-lg"
            onClick={handleExport}
            disabled={exporting || selectedTables.length === 0}
          >
            {exporting ? (
              <>
                <RefreshCw size={20} className="spinning" />
                กำลังส่งออก...
              </>
            ) : (
              <>
                <Download size={20} />
                ส่งออกข้อมูลที่เลือก ({selectedTables.length})
              </>
            )}
          </button>
          
          {exportStatus === 'success' && (
            <div className="status-message success">
              <Check size={18} />
              ส่งออกสำเร็จ! ไฟล์ถูกดาวน์โหลดแล้ว
            </div>
          )}
          {exportStatus === 'error' && (
            <div className="status-message error">
              <AlertCircle size={18} />
              เกิดข้อผิดพลาดในการส่งออก
            </div>
          )}
        </div>
      </div>

      {/* Import Section */}
      <div className="backup-section import-section">
        <div className="section-header">
          <Upload size={24} />
          <div>
            <h2>นำเข้าข้อมูล (Import)</h2>
            <p>กู้คืนข้อมูลจากไฟล์ JSON ที่สำรองไว้</p>
          </div>
        </div>

        <div className="import-zone">
          <input
            type="file"
            accept=".json"
            onChange={handleImport}
            id="import-file"
            disabled={importing}
          />
          <label htmlFor="import-file" className={`import-label ${importing ? 'disabled' : ''}`}>
            <FileJson size={48} />
            <span>คลิกเพื่อเลือกไฟล์ หรือลากไฟล์มาวางที่นี่</span>
            <small>รองรับไฟล์ .json เท่านั้น</small>
          </label>
        </div>

        {importing && (
          <div className="import-progress">
            <RefreshCw size={20} className="spinning" />
            กำลังนำเข้าข้อมูล...
          </div>
        )}

        {importStatus === 'success' && (
          <div className="status-message success">
            <Check size={18} />
            นำเข้าข้อมูลสำเร็จ!
          </div>
        )}
        {importStatus === 'error' && (
          <div className="status-message error">
            <AlertCircle size={18} />
            เกิดข้อผิดพลาดในการนำเข้า
          </div>
        )}

        <div className="import-warning">
          <AlertCircle size={20} />
          <div>
            <strong>คำเตือน:</strong> การนำเข้าข้อมูลจะเขียนทับข้อมูลเดิมในฐานข้อมูล 
            กรุณาสำรองข้อมูลปัจจุบันก่อนนำเข้า
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="backup-tips">
        <h3>💡 คำแนะนำ</h3>
        <ul>
          <li>ควรสำรองข้อมูลอย่างน้อยสัปดาห์ละครั้ง</li>
          <li>เก็บไฟล์สำรองไว้หลายที่ (Google Drive, Dropbox)</li>
          <li>ตั้งชื่อไฟล์ให้ระบุวันที่ชัดเจน</li>
          <li>ทดสอบการนำเข้าก่อนใช้งานจริง</li>
        </ul>
      </div>
    </div>
  );
};

export default Backup;

