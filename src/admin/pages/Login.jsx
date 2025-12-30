/**
 * Admin Login Page
 * Happy MPM CMS
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, Eye, EyeOff, AlertCircle, Sparkles } from 'lucide-react';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn, isAuthenticated, loading: authLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      const from = location.state?.from?.pathname || '/admin';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, authLoading, navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signIn(email, password);
      const from = location.state?.from?.pathname || '/admin';
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Login error:', err);
      if (err.message.includes('Invalid login credentials')) {
        setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
      } else if (err.message.includes('Email not confirmed')) {
        setError('กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ');
      } else {
        setError(err.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
      }
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="login-loading">
        <div className="login-spinner"></div>
      </div>
    );
  }

  return (
    <div className="login-page">
      <div className="login-container">
        {/* Info Panel */}
        <div className="login-info">
          <div className="login-info-badge">
            <Sparkles size={16} />
            <span>Admin Portal</span>
          </div>
          <h2>Happy MPM<br />Content Management</h2>
          <p className="login-info-subtitle">
            ระบบจัดการเนื้อหาเว็บไซต์อย่างมืออาชีพ<br />
            ง่าย รวดเร็ว และปลอดภัย
          </p>
          <ul>
            <li>
              <span className="feature-icon">🎨</span>
              <span>Visual Editor - แก้ไขแบบเห็นผลทันที</span>
            </li>
            <li>
              <span className="feature-icon">📱</span>
              <span>Responsive - รองรับทุกอุปกรณ์</span>
            </li>
            <li>
              <span className="feature-icon">🌐</span>
              <span>Multi-language - รองรับ TH/EN</span>
            </li>
            <li>
              <span className="feature-icon">🔒</span>
              <span>Secure - ปลอดภัยด้วย Supabase</span>
            </li>
          </ul>
        </div>

        {/* Login Card */}
        <div className="login-card">
          {/* Logo */}
          <div className="login-header">
            <img src="/logo.png" alt="Happy MPM" className="login-logo" />
            <h1>เข้าสู่ระบบ</h1>
            <p>กรุณาเข้าสู่ระบบเพื่อจัดการเนื้อหา</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="login-form">
            {error && (
              <div className="login-error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">อีเมล</label>
              <div className="input-wrapper">
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@happympm.com"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">รหัสผ่าน</label>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="button-spinner"></span>
                  กำลังเข้าสู่ระบบ...
                </>
              ) : (
                'เข้าสู่ระบบ'
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="login-footer">
            <a href="/" className="back-link">← กลับไปหน้าเว็บไซต์หลัก</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
