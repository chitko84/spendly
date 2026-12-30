import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import * as api from '../services/api';
import { User, Lock, Check, AlertCircle, Sun, Moon } from 'lucide-react';
import './Profile.css';

export default function Profile() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: '', text: '' });
    if (!name.trim() || !email.trim()) {
      setProfileMsg({ type: 'error', text: 'Name and email are required' });
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await api.updateProfile(name.trim(), email.trim());
      // Update auth context user data
      window.location.reload();
      setProfileMsg({ type: 'success', text: 'Profile updated successfully' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordMsg({ type: '', text: '' });
    if (!currentPassword || !newPassword) {
      setPasswordMsg({ type: 'error', text: 'All fields are required' });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMsg({ type: 'error', text: 'New password must be at least 6 characters' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'Passwords do not match' });
      return;
    }
    setSavingPassword(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      setPasswordMsg({ type: 'success', text: 'Password changed successfully' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.message });
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="profile-page">
      <h1 className="page-title">Profile & Settings</h1>

      <div className="profile-grid">
        {/* Profile Info Card */}
        <div className="profile-card">
          <div className="profile-card-header">
            <div className="profile-avatar">{user?.name?.charAt(0)?.toUpperCase() || '?'}</div>
            <div>
              <h2 className="profile-card-title">Personal Information</h2>
              <p className="profile-card-sub">Update your account details</p>
            </div>
          </div>

          {profileMsg.text && (
            <div className={`auth-error ${profileMsg.type === 'success' ? 'success' : ''}`}>
              {profileMsg.type === 'success' ? <Check size={14} /> : <AlertCircle size={14} />}
              {profileMsg.text}
            </div>
          )}

          <form onSubmit={handleProfileSave} className="profile-form">
            <div className="auth-field">
              <label>Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
              />
            </div>
            <div className="auth-field">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
              />
            </div>
            <button type="submit" className="auth-btn" disabled={savingProfile}>
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          <div className="profile-meta">
            <span>Member since: {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</span>
          </div>
        </div>

        {/* Password + Theme Card */}
        <div className="profile-card">
          <div className="profile-card-header">
            <div className="profile-card-icon">
              <Lock size={22} />
            </div>
            <div>
              <h2 className="profile-card-title">Security</h2>
              <p className="profile-card-sub">Change your password</p>
            </div>
          </div>

          {passwordMsg.text && (
            <div className={`auth-error ${passwordMsg.type === 'success' ? 'success' : ''}`}>
              {passwordMsg.type === 'success' ? <Check size={14} /> : <AlertCircle size={14} />}
              {passwordMsg.text}
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="profile-form">
            <div className="auth-field">
              <label>Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                required
              />
            </div>
            <div className="auth-field">
              <label>New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                required
              />
            </div>
            <div className="auth-field">
              <label>Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                required
              />
            </div>
            <button type="submit" className="auth-btn" disabled={savingPassword}>
              {savingPassword ? 'Updating...' : 'Change Password'}
            </button>
          </form>

          {/* Theme Section */}
          <div className="profile-section-divider" />
          <div className="profile-card-header">
            <div className="profile-card-icon">
              {theme === 'light' ? <Sun size={22} /> : <Moon size={22} />}
            </div>
            <div>
              <h2 className="profile-card-title">Appearance</h2>
              <p className="profile-card-sub">Switch between light and dark mode</p>
            </div>
          </div>
          <button className="theme-switch-btn" onClick={toggleTheme}>
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            <span>Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode</span>
          </button>
        </div>
      </div>
    </div>
  );
}
