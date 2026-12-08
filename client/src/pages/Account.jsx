
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';

import {
  UserRound,
  Mail,
  ShieldCheck,
  ShoppingBag,
  LogOut,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Edit3,
  Save,
  X,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Package
} from 'lucide-react';

function Account() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();

  // PROFILE STATES
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || '');
  const [savedName, setSavedName] = useState(user?.name || '');

  // PASSWORD STATES
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI STATES
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const displayName = savedName || user?.name || 'ShopSphere User';

  // SHOW NOTIFICATION
  const showNotification = (text, type) => {
    setMessage(text);
    setMessageType(type);
  };

  // LOGOUT
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // UPDATE PROFILE
  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    if (profileName.trim().length < 2) {
      showNotification(
        'Name must contain at least 2 characters.',
        'error'
      );
      return;
    }

    try {
      setLoading(true);
      setMessage('');

      const response = await API.put('/auth/profile', {
        name: profileName.trim()
      });

      const updatedUser = response.data.user;

      setSavedName(updatedUser.name);
      setProfileName(updatedUser.name);

      updateUser(updatedUser);

      setEditingProfile(false);

      showNotification(
        'Your profile has been updated successfully!',
        'success'
      );

    } catch (error) {
      showNotification(
        error.response?.data?.message || 'Unable to update profile.',
        'error'
      );

    } finally {
      setLoading(false);
    }
  };

  // CHANGE PASSWORD
  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      showNotification(
        'Please fill in all password fields.',
        'error'
      );
      return;
    }

    if (newPassword.length < 8) {
      showNotification(
        'New password must contain at least 8 characters.',
        'error'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      showNotification(
        'New passwords do not match.',
        'error'
      );
      return;
    }

    try {
      setLoading(true);
      setMessage('');

      const response = await API.put('/auth/change-password', {
        currentPassword,
        newPassword
      });

      showNotification(
        response.data.message || 'Password changed successfully!',
        'success'
      );

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordForm(false);

      // LOG OUT AFTER PASSWORD CHANGE
      setTimeout(() => {
        logout();

        navigate('/login', {
          replace: true,
          state: {
            message: 'Password changed successfully. Please log in again.'
          }
        });
      }, 1500);

    } catch (error) {
      showNotification(
        error.response?.data?.message || 'Unable to change password.',
        'error'
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="account-page">
      <div className="account-container">

        <Link to="/" className="account-back">
          <ArrowLeft size={17} />
          Back to Shop
        </Link>

        {/* HEADER */}
        <div className="account-header">
          <div>
            <span className="account-eyebrow">
              YOUR PERSONAL SPACE
            </span>

            <h1>My Account</h1>

            <p>Manage your profile and account details.</p>
          </div>

          <div className="account-avatar">
            <UserRound size={34} />
          </div>
        </div>

        {/* NOTIFICATIONS */}
        {message && (
          <div className={`account-message ${messageType}`}>
            {messageType === 'success'
              ? <CheckCircle size={19} />
              : <AlertCircle size={19} />
            }

            <span>{message}</span>

            <button
              type="button"
              onClick={() => setMessage('')}
              aria-label="Dismiss notification"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <div className="account-card">

          {/* WELCOME SECTION */}
          <div className="account-welcome">
            <div>
              <span>WELCOME BACK</span>

              <h2>{displayName}</h2>

              <p>We're glad to have you here.</p>
            </div>

            <span className="account-status">
              <span className="status-dot"></span>
              Active
            </span>
          </div>

          <div className="account-divider"></div>

          {/* PERSONAL INFORMATION */}
          <div className="account-section-heading">
            <h3>Personal Information</h3>

            {!editingProfile && (
              <button
                type="button"
                className="account-edit-btn"
                onClick={() => {
                  setProfileName(user?.name || '');
                  setEditingProfile(true);
                  setMessage('');
                }}
              >
                <Edit3 size={16} />
                Edit Profile
              </button>
            )}
          </div>

          {editingProfile ? (
            <form
              className="account-form"
              onSubmit={handleProfileUpdate}
            >
              <label htmlFor="profileName">Full Name</label>

              <input
                id="profileName"
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Enter your full name"
                minLength={2}
                maxLength={50}
                required
              />

              <div className="account-form-actions">
                <button
                  type="submit"
                  className="account-save-btn"
                  disabled={loading}
                >
                  <Save size={17} />
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>

                <button
                  type="button"
                  className="account-cancel-btn"
                  disabled={loading}
                  onClick={() => {
                    setEditingProfile(false);
                    setProfileName(user?.name || '');
                  }}
                >
                  <X size={17} />
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="account-info-grid">

              <div className="account-info-item">
                <div className="account-info-icon">
                  <UserRound size={20} />
                </div>

                <div>
                  <span>Full Name</span>
                  <strong>{displayName}</strong>
                </div>
              </div>

              <div className="account-info-item">
                <div className="account-info-icon">
                  <Mail size={20} />
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{user?.email || 'Not available'}</strong>
                </div>
              </div>

              <div className="account-info-item">
                <div className="account-info-icon">
                  <ShieldCheck size={20} />
                </div>

                <div>
                  <span>Account Security</span>
                  <strong>JWT Protected</strong>
                </div>
              </div>

              <div className="account-info-item">
                <div className="account-info-icon">
                  <CalendarDays size={20} />
                </div>

                <div>
                  <span>Account Type</span>
                  <strong>
                    {user?.role === 'admin'
                      ? 'Administrator'
                      : 'Customer Account'}
                  </strong>
                </div>
              </div>

            </div>
          )}

          <div className="account-divider"></div>

          {/* MY ORDERS */}
          <div className="account-section-heading">
            <h3>My Shopping Activity</h3>
          </div>

          <Link to="/my-orders" className="account-orders-link">
            <div className="account-orders-icon">
              <Package size={21} />
            </div>

            <div className="account-orders-text">
              <strong>My Orders</strong>
              <span>View your purchases and track your orders.</span>
            </div>

            <ArrowRight size={19} className="account-orders-arrow" />
          </Link>

          <div className="account-divider"></div>

          {/* PASSWORD SECTION */}
          <div className="account-section-heading">
            <h3>Security Settings</h3>

            {!showPasswordForm && (
              <button
                type="button"
                className="account-edit-btn"
                onClick={() => {
                  setShowPasswordForm(true);
                  setMessage('');
                }}
              >
                <LockKeyhole size={16} />
                Change Password
              </button>
            )}
          </div>

          {showPasswordForm ? (
            <form
              className="account-form"
              onSubmit={handlePasswordChange}
            >
              <label htmlFor="currentPassword">
                Current Password
              </label>

              <div className="account-password-input">
                <input
                  id="currentPassword"
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowCurrentPassword(!showCurrentPassword)
                  }
                  aria-label="Toggle current password visibility"
                >
                  {showCurrentPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />
                  }
                </button>
              </div>

              <label htmlFor="newPassword">
                New Password
              </label>

              <div className="account-password-input">
                <input
                  id="newPassword"
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowNewPassword(!showNewPassword)
                  }
                  aria-label="Toggle new password visibility"
                >
                  {showNewPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />
                  }
                </button>
              </div>

              <label htmlFor="confirmPassword">
                Confirm New Password
              </label>

              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your new password"
                autoComplete="new-password"
                minLength={8}
                required
              />

              <p className="account-password-hint">
                Your new password must contain at least 8 characters.
              </p>

              <div className="account-form-actions">
                <button
                  type="submit"
                  className="account-save-btn"
                  disabled={loading}
                >
                  <ShieldCheck size={17} />
                  {loading ? 'Updating...' : 'Update Password'}
                </button>

                <button
                  type="button"
                  className="account-cancel-btn"
                  disabled={loading}
                  onClick={() => {
                    setShowPasswordForm(false);
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                  }}
                >
                  <X size={17} />
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="account-security-info">
              <div className="account-info-icon">
                <LockKeyhole size={20} />
              </div>

              <div>
                <strong>Password Protected</strong>

                <span>
                  Keep your account secure with a strong password.
                </span>
              </div>
            </div>
          )}

          <div className="account-divider"></div>

          {/* ACCOUNT ACTIONS */}
          <div className="account-actions">

            <Link to="/" className="account-shop-btn">
              <ShoppingBag size={18} />
              Continue Shopping
            </Link>

            <button
              type="button"
              className="account-logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={18} />
              Logout
            </button>

          </div>

        </div>

        <p className="account-footer">
          ShopSphere © 2026. Your shopping experience, elevated.
        </p>

      </div>
    </div>
  );
}

export default Account;
