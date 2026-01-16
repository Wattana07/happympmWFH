/**
 * Website Status Page
 * Happy MPM CMS
 * 
 * แสดงสถานะและสถิติการใช้งานเว็บไซต์
 */

import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import {
  Database,
  Server,
  HardDrive,
  Users,
  FileText,
  Calendar,
  Image,
  Activity,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Clock,
  Cpu,
  MemoryStick,
  Mail,
} from 'lucide-react';
import './Status.css';

// Get Supabase URL (use default if env var not available)
const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL || 'https://efysmnckgicgojgskzoj.supabase.co';

const getSupabaseUrl = () => SUPABASE_URL;

const getProjectId = () => {
  const url = getSupabaseUrl();
  const match = url.match(/https?:\/\/([^.]+)\.supabase\.co/);
  return match ? match[1] : 'Unknown';
};

const Status = () => {
  const [loading, setLoading] = useState(true);
  const [, setPinging] = useState(false); // Track ping test state (only setter used)
  const [connectionStatus, setConnectionStatus] = useState({
    connected: false,
    responseTime: null,
    lastChecked: null,
    testData: null,
  });
  const [, setPingStats] = useState({
    average: null,
    min: null,
    max: null,
    results: [],
    lastPing: null,
  }); // Store ping statistics (only setter used)
  const [stats, setStats] = useState({
    database: {},
    storage: {},
    users: {},
    content: {},
  });
  const [systemResources, setSystemResources] = useState({
    ram: null,
    ramUsage: null,
    cpuCores: null,
  });

  // Test Supabase connection
  const testConnection = async () => {
    try {
      const startTime = Date.now();
      // Try to fetch a simple query from Supabase
      const { data, error, status } = await supabase
        .from('profiles')
        .select('id')
        .limit(1);
      
      const responseTime = Date.now() - startTime;
      
      if (error) {
        throw error;
      }
      
      return {
        connected: true,
        responseTime,
        status,
        testData: data,
      };
    } catch (error) {
      console.error('Connection test failed:', error);
      return {
        connected: false,
        responseTime: null,
        error: error.message,
      };
    }
  };

  // Ping Supabase (test connection speed)
  // eslint-disable-next-line no-unused-vars
  const pingSupabase = async (times = 5) => {
    try {
      // setPinging(true); // Commented out - setPinging not defined
      const results = [];
      
      // Perform multiple ping tests
      for (let i = 0; i < times; i++) {
        const startTime = Date.now();
        try {
          const { error } = await supabase
            .from('profiles')
            .select('id')
            .limit(1);
          
          const responseTime = Date.now() - startTime;
          
          if (error) {
            throw error;
          }
          
          results.push(responseTime);
        } catch (error) {
          console.error(`Ping ${i + 1} failed:`, error);
          results.push(null);
        }
      }
      
      // Calculate statistics
      const validResults = results.filter(r => r !== null);
      if (validResults.length > 0) {
        const average = Math.round(validResults.reduce((sum, r) => sum + r, 0) / validResults.length);
        const min = Math.min(...validResults);
        const max = Math.max(...validResults);
        
        setPingStats({
          average,
          min,
          max,
          results: validResults,
          lastPing: new Date(),
        });
      } else {
        setPingStats({
          average: null,
          min: null,
          max: null,
          results: [],
          lastPing: new Date(),
        });
      }
    } catch (error) {
      console.error('Ping test failed:', error);
    } finally {
      setPinging(false);
    }
  };

  // Get storage info (from media table)
  const getStorageInfo = async () => {
    try {
      // Get total size from media table (more accurate than listing files)
      const { data: mediaFiles, error } = await supabase
        .from('media')
        .select('size');

      if (error) {
        console.error('Error fetching storage:', error);
        return { totalSize: 0, fileCount: 0 };
      }

      // Calculate total size
      const totalSize = mediaFiles?.reduce((sum, file) => sum + (file.size || 0), 0) || 0;
      const fileCount = mediaFiles?.length || 0;

      return {
        totalSize,
        fileCount,
      };
    } catch (error) {
      console.error('Error getting storage info:', error);
      return { totalSize: 0, fileCount: 0 };
    }
  };

  // Load status data
  const loadStatus = async () => {
    try {
      setLoading(true);

      // Test connection first
      const connectionTest = await testConnection();
      setConnectionStatus({
        ...connectionTest,
        lastChecked: new Date(),
      });

      // Load all stats in parallel
      const [
        profilesCount,
        calendarEventsCount,
        pageViewsCount,
        mediaCount,
        pagesCount,
        contactMessagesCount,
        activityLogsCount,
        storageInfo,
      ] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }).then(({ count }) => count || 0).catch(() => 0),
        supabase.from('calendar_events').select('id', { count: 'exact', head: true }).then(({ count }) => count || 0).catch(() => 0),
        supabase.from('page_views').select('id', { count: 'exact', head: true }).then(({ count }) => count || 0).catch(() => 0),
        supabase.from('media').select('id', { count: 'exact', head: true }).then(({ count }) => count || 0).catch(() => 0),
        supabase.from('pages').select('id', { count: 'exact', head: true }).then(({ count }) => count || 0).catch(() => 0),
        supabase.from('contact_messages').select('id', { count: 'exact', head: true }).then(({ count }) => count || 0).catch(() => 0),
        supabase.from('activity_logs').select('id', { count: 'exact', head: true }).then(({ count }) => count || 0).catch(() => 0),
        getStorageInfo().catch(() => ({ totalSize: 0, fileCount: 0 })),
      ]);

      // Calculate total database records
      const totalRecords = profilesCount + calendarEventsCount + pageViewsCount + mediaCount + pagesCount + contactMessagesCount + activityLogsCount;

      setStats({
        database: {
          totalRecords,
          profiles: profilesCount,
          calendarEvents: calendarEventsCount,
          pageViews: pageViewsCount,
          media: mediaCount,
          pages: pagesCount,
          contactMessages: contactMessagesCount,
          activityLogs: activityLogsCount,
        },
        storage: storageInfo,
        users: {
          total: profilesCount,
        },
        content: {
          events: calendarEventsCount,
          pages: pagesCount,
          media: mediaCount,
        },
      });
    } catch (error) {
      console.error('Error loading status:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get system resources (RAM, CPU)
  const getSystemResources = () => {
    const resources = {
      ram: null,
      ramUsage: null,
      cpuCores: null,
    };

    // Get RAM (deviceMemory) - only available in some browsers
    if (navigator.deviceMemory) {
      resources.ram = navigator.deviceMemory; // in GB
    }

    // Get RAM usage (performance.memory) - Chrome only
    if (performance.memory) {
      const used = performance.memory.usedJSHeapSize;
      const total = performance.memory.totalJSHeapSize;
      const limit = performance.memory.jsHeapSizeLimit;
      resources.ramUsage = {
        used,
        total,
        limit,
      };
    }

    // Get CPU cores (hardwareConcurrency) - widely supported
    if (navigator.hardwareConcurrency) {
      resources.cpuCores = navigator.hardwareConcurrency;
    }

    return resources;
  };

  useEffect(() => {
    loadStatus();
    // Get system resources
    const resources = getSystemResources();
    setSystemResources(resources);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Format bytes to human readable
  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  // Get health status
  const getHealthStatus = () => {
    // Simple health check - can be extended
    return {
      database: 'healthy',
      storage: 'healthy',
      api: 'healthy',
    };
  };

  // const health = getHealthStatus(); // Not used

  if (loading) {
    return (
      <div className="status-page">
        <div className="status-loading">
          <RefreshCw className="spinner" size={32} />
          <p>กำลังโหลดข้อมูลสถานะ...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="status-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">📊 สถานะเว็บไซต์</h1>
          <p className="page-subtitle">ดูสถิติการใช้งานและสถานะระบบ</p>
        </div>
        <button onClick={loadStatus} className="refresh-btn">
          <RefreshCw size={18} />
          รีเฟรช
        </button>
      </div>

      {/* Supabase Connection Status */}
      <div className="status-section">
        <h2>การเชื่อมต่อ Supabase</h2>
        <div className="connection-status-card">
          <div className="connection-header">
            <div className="connection-info">
              <div className="connection-status-indicator">
                {connectionStatus.connected ? (
                  <>
                    <CheckCircle size={20} className="healthy" />
                    <span className="connection-status-text">เชื่อมต่อสำเร็จ</span>
                  </>
                ) : (
                  <>
                    <AlertCircle size={20} className="error" />
                    <span className="connection-status-text">ไม่สามารถเชื่อมต่อได้</span>
                  </>
                )}
              </div>
              {connectionStatus.responseTime !== null && (
                <div className="response-time">
                  <Clock size={16} />
                  <span>Response Time: {connectionStatus.responseTime}ms</span>
                </div>
              )}
              {connectionStatus.lastChecked && (
                <div className="last-checked">
                  <span>อัปเดตล่าสุด: {connectionStatus.lastChecked.toLocaleString('th-TH')}</span>
                </div>
              )}
            </div>
            <button onClick={loadStatus} className="test-connection-btn">
              <RefreshCw size={16} />
              ทดสอบการเชื่อมต่อ
            </button>
          </div>
          {connectionStatus.testData !== null && (
            <div className="connection-details">
              <div className="detail-item">
                <span className="detail-label">ตัวอย่างข้อมูลที่ดึงได้:</span>
                <span className="detail-value">
                  {connectionStatus.testData.length > 0 
                    ? `พบข้อมูล ${connectionStatus.testData.length} record` 
                    : 'ไม่มีข้อมูล'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Health Status */}
      <div className="status-section">
        <h2>สถานะระบบ</h2>
        <div className="health-grid">
          <div className="health-card">
            <div className={`health-icon ${connectionStatus.connected ? 'healthy' : 'error'}`}>
              <Database size={24} />
            </div>
            <div className="health-content">
              <h3>Database</h3>
              <div className="health-status">
                {connectionStatus.connected ? (
                  <>
                    <CheckCircle size={16} className="healthy" />
                    <span>Connected</span>
                  </>
                ) : (
                  <>
                    <AlertCircle size={16} className="error" />
                    <span>Disconnected</span>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="health-card">
            <div className="health-icon healthy">
              <HardDrive size={24} />
            </div>
            <div className="health-content">
              <h3>Storage</h3>
              <div className="health-status">
                <CheckCircle size={16} className="healthy" />
                <span>Healthy</span>
              </div>
            </div>
          </div>
          <div className="health-card">
            <div className="health-icon healthy">
              <Server size={24} />
            </div>
            <div className="health-content">
              <h3>API</h3>
              <div className="health-status">
                <CheckCircle size={16} className="healthy" />
                <span>Healthy</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Database Statistics */}
      <div className="status-section">
        <h2>สถิติฐานข้อมูล</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">
              <Database size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.database.totalRecords?.toLocaleString() || '0'}</div>
              <div className="stat-label">จำนวน Records ทั้งหมด</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple">
              <Users size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.database.profiles?.toLocaleString() || '0'}</div>
              <div className="stat-label">ผู้ใช้งาน (Profiles)</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon blue">
              <Calendar size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.database.calendarEvents?.toLocaleString() || '0'}</div>
              <div className="stat-label">กิจกรรม (Calendar Events)</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">
              <Activity size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.database.pageViews?.toLocaleString() || '0'}</div>
              <div className="stat-label">การเข้าชม (Page Views)</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange">
              <Image size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.database.media?.toLocaleString() || '0'}</div>
              <div className="stat-label">ไฟล์มีเดีย (Media)</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple">
              <FileText size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.database.pages?.toLocaleString() || '0'}</div>
              <div className="stat-label">หน้าเว็บ (Pages)</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon blue">
              <Mail size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.database.contactMessages?.toLocaleString() || '0'}</div>
              <div className="stat-label">ข้อความติดต่อ (Contact Messages)</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange">
              <Activity size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.database.activityLogs?.toLocaleString() || '0'}</div>
              <div className="stat-label">ประวัติการใช้งาน (Activity Logs)</div>
            </div>
          </div>
        </div>
      </div>

      {/* Storage Statistics */}
      <div className="status-section">
        <h2>สถิติ Storage</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">
              <HardDrive size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{formatBytes(stats.storage.totalSize || 0)}</div>
              <div className="stat-label">ขนาดไฟล์ทั้งหมด</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">
              <Image size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stats.storage.fileCount?.toLocaleString() || '0'}</div>
              <div className="stat-label">จำนวนไฟล์</div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Statistics */}
      <div className="status-section">
        <h2>สถิติเนื้อหา</h2>
        <div className="content-stats-grid">
          <div className="content-stat-item">
            <FileText size={20} />
            <span className="content-stat-label">ข่าวสาร:</span>
            <span className="content-stat-value">{stats.content.news?.toLocaleString() || '0'}</span>
          </div>
          <div className="content-stat-item">
            <Calendar size={20} />
            <span className="content-stat-label">กิจกรรม:</span>
            <span className="content-stat-value">{stats.content.events?.toLocaleString() || '0'}</span>
          </div>
          <div className="content-stat-item">
            <FileText size={20} />
            <span className="content-stat-label">หน้าเว็บ:</span>
            <span className="content-stat-value">{stats.content.pages?.toLocaleString() || '0'}</span>
          </div>
          <div className="content-stat-item">
            <Image size={20} />
            <span className="content-stat-label">ไฟล์มีเดีย:</span>
            <span className="content-stat-value">{stats.content.media?.toLocaleString() || '0'}</span>
          </div>
        </div>
      </div>

      {/* System Resources */}
      <div className="status-section">
        <h2>ทรัพยากรระบบ</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">
              <MemoryStick size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">
                {systemResources.ram ? `${systemResources.ram} GB` : 'N/A'}
              </div>
              <div className="stat-label">RAM (Device Memory)</div>
              {systemResources.ramUsage && (
                <div className="stat-detail">
                  <span>ใช้ไป: {formatBytes(systemResources.ramUsage.used)}</span>
                  <span> / </span>
                  <span>{formatBytes(systemResources.ramUsage.total)}</span>
                </div>
              )}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">
              <Cpu size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">
                {systemResources.cpuCores ? `${systemResources.cpuCores} Cores` : 'N/A'}
              </div>
              <div className="stat-label">CPU Cores</div>
              {systemResources.ramUsage && (
                <div className="stat-detail">
                  <span>Limit: {formatBytes(systemResources.ramUsage.limit)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
        {(!systemResources.ram && !systemResources.cpuCores && !systemResources.ramUsage) && (
          <div className="resource-note">
            <AlertCircle size={16} />
            <span>เบราว์เซอร์ไม่รองรับการดึงข้อมูลทรัพยากรระบบ</span>
          </div>
        )}
      </div>

      {/* System Info */}
      <div className="status-section">
        <h2>ข้อมูลระบบ</h2>
        <div className="system-info-grid">
          <div className="system-info-item">
            <span className="system-info-label">Supabase URL:</span>
            <span className="system-info-value" title={getSupabaseUrl()}>
              {getSupabaseUrl().substring(0, 50)}...
            </span>
          </div>
          <div className="system-info-item">
            <span className="system-info-label">Project ID:</span>
            <span className="system-info-value">
              {getProjectId()}
            </span>
          </div>
          <div className="system-info-item">
            <span className="system-info-label">Environment:</span>
            <span className="system-info-value">{process.env.NODE_ENV || 'development'}</span>
          </div>
          <div className="system-info-item">
            <span className="system-info-label">ข้อมูลล่าสุด:</span>
            <span className="system-info-value">
              {connectionStatus.lastChecked 
                ? connectionStatus.lastChecked.toLocaleString('th-TH')
                : 'ยังไม่ได้ดึงข้อมูล'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Status;

