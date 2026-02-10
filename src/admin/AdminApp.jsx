/**
 * Admin App - Main Entry Point for CMS
 * Happy MPM CMS
 * 
 * Supports two modes:
 * - Standalone (port 3001): routes at /
 * - Combined (port 3000): routes at /admin
 */

import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/Layout/AdminLayout';
import CalendarEditor from './components/CalendarEditor';
import './AdminApp.css';

// Pages - Lazy load for better performance
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

// Lazy load heavy components
const PagesList = lazy(() => import('./pages/PagesList'));
const PageEditor = lazy(() => import('./pages/PageEditor'));
const LiveEditor = lazy(() => import('./pages/LiveEditor'));
const ArticleDetailEditor = lazy(() => import('./pages/ArticleDetailEditor'));
const SocialActivityDetailEditor = lazy(() => import('./pages/SocialActivityDetailEditor'));
const KnowledgeBaseDetailEditor = lazy(() => import('./pages/KnowledgeBaseDetailEditor'));
const BusinessToolDetailEditor = lazy(() => import('./pages/BusinessToolDetailEditor'));
const SectionOrderPage = lazy(() => import('./pages/SectionOrderPage'));
const VisualBuilder = lazy(() => import('./pages/VisualBuilder'));
const MediaLibrary = lazy(() => import('./pages/MediaLibrary'));
const Settings = lazy(() => import('./pages/Settings'));
const Users = lazy(() => import('./pages/Users'));
const NewsManager = lazy(() => import('./pages/NewsManager'));
const AwardsManager = lazy(() => import('./pages/AwardsManager'));
const AwardDetailEditor = lazy(() => import('./pages/AwardDetailEditor'));
const TranslationsManager = lazy(() => import('./pages/TranslationsManager'));
const Inbox = lazy(() => import('./pages/Inbox'));
const ActivityLog = lazy(() => import('./pages/ActivityLog'));
const Backup = lazy(() => import('./pages/Backup'));
const ChatManager = lazy(() => import('./pages/ChatManager'));
const HelpGuide = lazy(() => import('./pages/HelpGuide'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Status = lazy(() => import('./pages/Status'));
const ApiTest = lazy(() => import('./pages/ApiTest'));
const CompletedTripsEditor = lazy(() => import('./pages/CompletedTripsEditor'));
const BranchManager = lazy(() => import('./pages/BranchManager'));
const FooterLinksEditor = lazy(() => import('./pages/FooterLinksEditor'));
const SeoManager = lazy(() => import('./pages/SeoManager'));

// Loading component
const LoadingSpinner = () => (
  <div style={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    height: '100vh',
    fontSize: '18px',
    color: '#666'
  }}>
    กำลังโหลด...
  </div>
);

// Check if running in standalone admin mode
const isStandalone = process.env.REACT_APP_MODE === 'admin';
const basePath = isStandalone ? '' : '/admin';

// Dashboard with Layout wrapper
const DashboardWithLayout = () => (
  <ProtectedRoute>
    <AdminLayout basePath={basePath}>
      <Dashboard />
    </AdminLayout>
  </ProtectedRoute>
);

// Pages with Layout wrapper
const PagesWithLayout = ({ children }) => (
  <ProtectedRoute>
    <AdminLayout basePath={basePath}>
      {children}
    </AdminLayout>
  </ProtectedRoute>
);

const AdminApp = () => {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/admin/login" element={<Login />} />
        
        {/* Live Editor - Fullscreen (no layout) */}
        <Route 
          path="/live-editor" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <LiveEditor />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        
        {/* Article Detail Editor - Fullscreen with Preview */}
        <Route 
          path="/article-editor/:articleId" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <ArticleDetailEditor />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        
        {/* Knowledge Base Detail Editor - Fullscreen with Preview */}
        <Route 
          path="/knowledge-base-editor/:articleId" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <KnowledgeBaseDetailEditor />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        
        {/* Business Tool Detail Editor - Fullscreen with Preview */}
        <Route 
          path="/business-tool-editor/:toolId" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <BusinessToolDetailEditor />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        
        {/* Section Order Editor - Fullscreen */}
        <Route 
          path="/section-order" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <SectionOrderPage />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        
        {/* Visual Builder - Fullscreen (no layout) */}
        <Route 
          path="/builder" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <VisualBuilder />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        
        {/* Calendar Editor - With Layout */}
        <Route 
          path="/admin/calendar-editor" 
          element={
            <PagesWithLayout>
              <CalendarEditor />
            </PagesWithLayout>
          } 
        />
        <Route 
          path="/calendar-editor" 
          element={
            <PagesWithLayout>
              <CalendarEditor />
            </PagesWithLayout>
          } 
        />

        <Route 
          path="/builder/:pageId" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <VisualBuilder />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        
        {/* Social Activity Detail Editor - Must be before catch-all routes */}
        <Route 
          path="/social-activity-editor/:activityId" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <SocialActivityDetailEditor />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/social-activity-editor/:activityId" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <SocialActivityDetailEditor />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        
        {/* Article Detail Editor */}
        <Route 
          path="/article-editor/:articleId" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <ArticleDetailEditor />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/article-editor/:articleId" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <ArticleDetailEditor />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        
        {/* Social Activity Detail Editor - Must be before dashboard */}
        <Route 
          path="/social-activity-editor/:activityId" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <SocialActivityDetailEditor />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/social-activity-editor/:activityId" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <SocialActivityDetailEditor />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        
        {/* Article Detail Editor */}
        <Route 
          path="/article-editor/:articleId" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <ArticleDetailEditor />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/article-editor/:articleId" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <ArticleDetailEditor />
              </Suspense>
            </ProtectedRoute>
          } 
        />

        {/* Award Detail Editor - Fullscreen with Preview */}
        <Route 
          path="/award-editor/:awardId" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <AwardDetailEditor />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/award-editor/:awardId" 
          element={
            <ProtectedRoute>
              <Suspense fallback={<LoadingSpinner />}>
                <AwardDetailEditor />
              </Suspense>
            </ProtectedRoute>
          } 
        />
        
        {/* Dashboard - both / and /admin - Must be last to avoid catching other routes */}
        <Route path="/" element={<DashboardWithLayout />} />
        <Route path="/admin" element={<DashboardWithLayout />} />
        
        {/* Pages Management */}
        <Route path="/pages" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><PagesList /></Suspense></PagesWithLayout>} />
        <Route path="/pages/new" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><PageEditor /></Suspense></PagesWithLayout>} />
        <Route path="/pages/:id" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><PageEditor /></Suspense></PagesWithLayout>} />
        <Route path="/admin/pages" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><PagesList /></Suspense></PagesWithLayout>} />
        <Route path="/admin/pages/new" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><PageEditor /></Suspense></PagesWithLayout>} />
        <Route path="/admin/pages/:id" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><PageEditor /></Suspense></PagesWithLayout>} />
        
        {/* Media */}
        <Route path="/media" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><MediaLibrary /></Suspense></PagesWithLayout>} />
        <Route path="/admin/media" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><MediaLibrary /></Suspense></PagesWithLayout>} />
        
        {/* News Manager */}
        <Route path="/news" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><NewsManager /></Suspense></PagesWithLayout>} />
        <Route path="/admin/news" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><NewsManager /></Suspense></PagesWithLayout>} />

        {/* Awards Manager */}
        <Route path="/awards" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><AwardsManager /></Suspense></PagesWithLayout>} />
        <Route path="/admin/awards" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><AwardsManager /></Suspense></PagesWithLayout>} />
        
        {/* Translations Manager */}
        <Route path="/translations" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><TranslationsManager /></Suspense></PagesWithLayout>} />
        <Route path="/admin/translations" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><TranslationsManager /></Suspense></PagesWithLayout>} />
        
        {/* Inbox */}
        <Route path="/inbox" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><Inbox /></Suspense></PagesWithLayout>} />
        <Route path="/admin/inbox" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><Inbox /></Suspense></PagesWithLayout>} />
        
        {/* Chat Manager */}
        <Route path="/chat" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><ChatManager /></Suspense></PagesWithLayout>} />
        <Route path="/admin/chat" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><ChatManager /></Suspense></PagesWithLayout>} />
        
        {/* Analytics (Admin only) */}
        <Route 
          path="/analytics" 
          element={
            <PagesWithLayout>
              <ProtectedRoute requiredRoles={['admin']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Analytics />
                </Suspense>
              </ProtectedRoute>
            </PagesWithLayout>
          } 
        />
        <Route 
          path="/admin/analytics" 
          element={
            <PagesWithLayout>
              <ProtectedRoute requiredRoles={['admin']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Analytics />
                </Suspense>
              </ProtectedRoute>
            </PagesWithLayout>
          } 
        />
        
        {/* Status (Admin only) */}
        <Route 
          path="/status" 
          element={
            <PagesWithLayout>
              <ProtectedRoute requiredRoles={['admin']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Status />
                </Suspense>
              </ProtectedRoute>
            </PagesWithLayout>
          } 
        />
        <Route 
          path="/admin/status" 
          element={
            <PagesWithLayout>
              <ProtectedRoute requiredRoles={['admin']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Status />
                </Suspense>
              </ProtectedRoute>
            </PagesWithLayout>
          } 
        />
        
        {/* Activity Log (Admin only) */}
        <Route 
          path="/activity" 
          element={
            <PagesWithLayout>
              <ProtectedRoute requiredRoles={['admin']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <ActivityLog />
                </Suspense>
              </ProtectedRoute>
            </PagesWithLayout>
          } 
        />
        <Route 
          path="/admin/activity" 
          element={
            <PagesWithLayout>
              <ProtectedRoute requiredRoles={['admin']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <ActivityLog />
                </Suspense>
              </ProtectedRoute>
            </PagesWithLayout>
          } 
        />
        
        {/* Backup (Admin only) */}
        <Route 
          path="/backup" 
          element={
            <PagesWithLayout>
              <ProtectedRoute requiredRoles={['admin']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Backup />
                </Suspense>
              </ProtectedRoute>
            </PagesWithLayout>
          } 
        />
        <Route 
          path="/admin/backup" 
          element={
            <PagesWithLayout>
              <ProtectedRoute requiredRoles={['admin']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Backup />
                </Suspense>
              </ProtectedRoute>
            </PagesWithLayout>
          } 
        />
        
        {/* Users (Admin only) */}
        <Route 
          path="/users" 
          element={
            <PagesWithLayout>
              <ProtectedRoute requiredRoles={['admin']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Users />
                </Suspense>
              </ProtectedRoute>
            </PagesWithLayout>
          } 
        />
        <Route 
          path="/admin/users" 
          element={
            <PagesWithLayout>
              <ProtectedRoute requiredRoles={['admin']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Users />
                </Suspense>
              </ProtectedRoute>
            </PagesWithLayout>
          } 
        />
        
        {/* Settings (Admin only) */}
        <Route 
          path="/settings" 
          element={
            <PagesWithLayout>
              <ProtectedRoute requiredRoles={['admin']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Settings />
                </Suspense>
              </ProtectedRoute>
            </PagesWithLayout>
          } 
        />
        <Route 
          path="/admin/settings" 
          element={
            <PagesWithLayout>
              <ProtectedRoute requiredRoles={['admin']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <Settings />
                </Suspense>
              </ProtectedRoute>
            </PagesWithLayout>
          } 
        />
        
        {/* Help Guide */}
        <Route path="/help" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><HelpGuide /></Suspense></PagesWithLayout>} />
        <Route path="/admin/help" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><HelpGuide /></Suspense></PagesWithLayout>} />
        
        {/* API Test (Admin only) */}
        <Route 
          path="/api-test" 
          element={
            <PagesWithLayout>
              <ProtectedRoute requiredRoles={['admin']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <ApiTest />
                </Suspense>
              </ProtectedRoute>
            </PagesWithLayout>
          } 
        />
        <Route 
          path="/admin/api-test" 
          element={
            <PagesWithLayout>
              <ProtectedRoute requiredRoles={['admin']}>
                <Suspense fallback={<LoadingSpinner />}>
                  <ApiTest />
                </Suspense>
              </ProtectedRoute>
            </PagesWithLayout>
          } 
        />
        
        {/* Completed Trips Editor */}
        <Route path="/completed-trips" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><CompletedTripsEditor /></Suspense></PagesWithLayout>} />
        <Route path="/admin/completed-trips" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><CompletedTripsEditor /></Suspense></PagesWithLayout>} />
        
        {/* Branch Manager */}
        <Route path="/branches" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><BranchManager /></Suspense></PagesWithLayout>} />
        <Route path="/admin/branches" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><BranchManager /></Suspense></PagesWithLayout>} />

        {/* Footer Links Editor */}
        <Route path="/footer-links" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><FooterLinksEditor /></Suspense></PagesWithLayout>} />
        <Route path="/admin/footer-links" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><FooterLinksEditor /></Suspense></PagesWithLayout>} />

        {/* SEO Manager */}
        <Route path="/seo" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><SeoManager /></Suspense></PagesWithLayout>} />
        <Route path="/admin/seo" element={<PagesWithLayout><Suspense fallback={<LoadingSpinner />}><SeoManager /></Suspense></PagesWithLayout>} />
        
        {/* Catch all - redirect to dashboard */}
        <Route path="*" element={<Navigate to={basePath || '/'} replace />} />
      </Routes>
    </AuthProvider>
  );
};

export default AdminApp;

