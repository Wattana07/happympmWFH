/**
 * Users Management Page
 * Happy MPM CMS
 * 
 * เพิ่ม/ลบ/แก้ไขผู้ใช้งาน
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getAllUsers, updateUserRole, deleteUser, createUser } from '../../lib/api/auth';
import { logCreate, logUpdate, logDelete } from '../../lib/activityLogger';
import {
  Users as UsersIcon,
  Shield,
  Edit,
  Mail,
  Calendar,
  Search,
  Trash2,
  X,
  Check,
  AlertCircle,
  UserPlus,
  Eye,
  EyeOff,
} from 'lucide-react';
import './Users.css';

const Users = () => {
  const { profile: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  
  // New user form
  const [newUser, setNewUser] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'viewer',
  });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await getAllUsers();
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('ไม่สามารถโหลดรายชื่อผู้ใช้ได้');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      setSaving(true);
      const user = users.find(u => u.id === userId);
      await updateUserRole(userId, newRole);
      logUpdate('user', userId, user?.full_name || user?.email, { 
        oldRole: user?.role, 
        newRole 
      });
      setUsers(users.map(u => 
        u.id === userId ? { ...u, role: newRole } : u
      ));
      setEditingUser(null);
    } catch (error) {
      console.error('Error updating role:', error);
      alert('เกิดข้อผิดพลาดในการอัปเดต');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async (user) => {
    if (user.id === currentUser?.id) {
      alert('ไม่สามารถลบบัญชีตัวเองได้');
      return;
    }
    
    if (!window.confirm(`คุณต้องการลบผู้ใช้ "${user.full_name || user.email}" หรือไม่?\n\nการดำเนินการนี้ไม่สามารถย้อนกลับได้`)) {
      return;
    }
    
    try {
      setSaving(true);
      await deleteUser(user.id);
      logDelete('user', user.id, user.full_name || user.email);
      setUsers(users.filter(u => u.id !== user.id));
    } catch (error) {
      console.error('Error deleting user:', error);
      // จัดการกรณีลบไม่ได้เพราะมีประวัติการใช้งาน (FK จาก activity_logs)
      if (error?.code === '23503') {
        alert(
          'ไม่สามารถลบผู้ใช้นี้ได้ เพราะมีประวัติการใช้งานอยู่ในระบบ (Activity Logs)\\n' +
          'หากต้องการลบจริง ๆ ต้องให้ Admin เคลียร์ Log หรือเปลี่ยน Policy ที่ฐานข้อมูลก่อน'
        );
      } else {
        alert('เกิดข้อผิดพลาดในการลบผู้ใช้: ' + error.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    
    if (!newUser.email || !newUser.password) {
      alert('กรุณากรอกอีเมลและรหัสผ่าน');
      return;
    }
    
    if (newUser.password.length < 6) {
      alert('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }
    
    try {
      setSaving(true);
      setError(null);
      
      const createdUser = await createUser(newUser);
      
      if (createdUser) {
        logCreate('user', createdUser.id, newUser.full_name || newUser.email);
        setUsers([createdUser, ...users]);
        setShowAddModal(false);
        setNewUser({
          email: '',
          password: '',
          full_name: '',
          role: 'viewer',
        });
      }
    } catch (error) {
      console.error('Error creating user:', error);
      setError('เกิดข้อผิดพลาดในการสร้างผู้ใช้: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const filteredUsers = users.filter(user => 
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'admin': return 'badge-danger';
      case 'editor': return 'badge-info';
      case 'marketing': return 'badge-marketing';
      case 'branch_manager': return 'badge-branch';
      default: return 'badge-secondary';
    }
  };

  const getRoleLabel = (role) => {
    switch (role) {
      case 'admin': return 'ผู้ดูแลระบบ';
      case 'editor': return 'ผู้แก้ไข (คอนเทนต์ทั้งหมด)';
      case 'marketing': return 'ทีมการตลาด';
      case 'branch_manager': return 'ผู้ดูแลสาขา';
      default: return 'ผู้ชม';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="users-loading">
        <div className="loading-spinner"></div>
        <p>กำลังโหลด...</p>
      </div>
    );
  }

  return (
    <div className="users-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">👥 จัดการผู้ใช้งาน</h1>
          <p className="page-subtitle">เพิ่ม ลบ และแก้ไขสิทธิ์ผู้ใช้งาน</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <UserPlus size={20} />
          เพิ่มผู้ใช้ใหม่
        </button>
      </div>

      {/* Stats */}
      <div className="users-stats">
        <div className="stat-card">
          <div className="stat-icon">
            <UsersIcon size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{users.length}</span>
            <span className="stat-label">ผู้ใช้ทั้งหมด</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon admin">
            <Shield size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{users.filter(u => u.role === 'admin').length}</span>
            <span className="stat-label">ผู้ดูแลระบบ</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon editor">
            <Edit size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{users.filter(u => u.role === 'editor').length}</span>
            <span className="stat-label">ผู้แก้ไข</span>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="users-toolbar">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="ค้นหาผู้ใช้..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>ผู้ใช้</th>
              <th>อีเมล</th>
              <th>สิทธิ์</th>
              <th>สมัครเมื่อ</th>
              <th>การดำเนินการ</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id}>
                <td>
                  <div className="user-cell">
                    <div className={`user-avatar ${user.role}`}>
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt={user.full_name} />
                      ) : (
                        <span>{user.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}</span>
                      )}
                    </div>
                    <span className="user-name">{user.full_name || 'ไม่ระบุชื่อ'}</span>
                  </div>
                </td>
                <td>
                  <div className="email-cell">
                    <Mail size={16} />
                    <span>{user.email}</span>
                  </div>
                </td>
                <td>
                  {editingUser === user.id ? (
                    <select
                      value={user.role || 'viewer'}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      autoFocus
                      onBlur={() => setEditingUser(null)}
                      disabled={saving}
                    >
                      <option value="viewer">ผู้ชม - ดูเนื้อหาอย่างเดียว</option>
                      <option value="editor">ผู้แก้ไข - คอนเทนต์ทั้งหมด</option>
                      <option value="marketing">ทีมการตลาด</option>
                      <option value="branch_manager">ผู้ดูแลสาขา</option>
                      <option value="admin">ผู้ดูแลระบบ (สิทธิ์เต็มระบบ)</option>
                    </select>
                  ) : (
                    <span className={`badge ${getRoleBadgeClass(user.role)}`}>
                      {getRoleLabel(user.role)}
                    </span>
                  )}
                </td>
                <td>
                  <div className="date-cell">
                    <Calendar size={16} />
                    <span>{formatDate(user.created_at)}</span>
                  </div>
                </td>
                <td>
                  <div className="action-buttons">
                    {user.id !== currentUser?.id ? (
                      <>
                        <button 
                          className="btn btn-sm btn-secondary"
                          onClick={() => setEditingUser(user.id)}
                          disabled={saving}
                        >
                          <Edit size={14} />
                          แก้ไขสิทธิ์
                        </button>
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteUser(user)}
                          disabled={saving}
                        >
                          <Trash2 size={14} />
                          ลบ
                        </button>
                      </>
                    ) : (
                      <span className="current-user-badge">
                        <Check size={14} />
                        คุณ
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredUsers.length === 0 && (
          <div className="empty-state">
            <UsersIcon size={48} />
            <p>ไม่พบผู้ใช้งาน</p>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                <UserPlus size={24} />
                เพิ่มผู้ใช้ใหม่
              </h2>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleAddUser}>
              {error && (
                <div className="error-message">
                  <AlertCircle size={16} />
                  {error}
                </div>
              )}
              
              <div className="form-group">
                <label>ชื่อ-นามสกุล</label>
                <input
                  type="text"
                  value={newUser.full_name}
                  onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                  placeholder="ระบุชื่อ-นามสกุล"
                />
              </div>
              
              <div className="form-group">
                <label>อีเมล *</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="example@email.com"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>รหัสผ่าน *</label>
                <div className="password-input">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    placeholder="อย่างน้อย 6 ตัวอักษร"
                    required
                    minLength={6}
                  />
                  <button 
                    type="button" 
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              
              <div className="form-group">
                <label>สิทธิ์การใช้งาน</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <option value="viewer">ผู้ชม - ดูเนื้อหาอย่างเดียว</option>
                  <option value="editor">ผู้แก้ไข - คอนเทนต์ทั้งหมด</option>
                  <option value="marketing">ทีมการตลาด</option>
                  <option value="branch_manager">ผู้ดูแลสาขา</option>
                  <option value="admin">ผู้ดูแลระบบ - เข้าถึงทุกฟีเจอร์</option>
                </select>
              </div>
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowAddModal(false)}
                >
                  ยกเลิก
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? 'กำลังสร้าง...' : (
                    <>
                      <UserPlus size={18} />
                      เพิ่มผู้ใช้
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
