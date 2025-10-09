// pages/ChangePasswordPage.jsx

import { useState } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../utils/axiosConfig';
import { toast } from 'react-hot-toast';

export default function ChangePasswordPage() {
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Visibility toggles
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Errors
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Password criteria states (for real-time feedback)
  const [criteria, setCriteria] = useState({
    length: false,
    lowercase: false,
    uppercase: false,
    number: false,
    special: false,
    match: false
  });

  // Real-time validation for new password
  const validatePassword = (password) => {
    const lower = /[a-z]/.test(password);
    const upper = /[A-Z]/.test(password);
    const digit = /[0-9]/.test(password);
    const special = /[!@#$%^&*]/.test(password);
    const length = password.length >= 8;

    setCriteria({
      length,
      lowercase: lower,
      uppercase: upper,
      number: digit,
      special,
      match: password === confirmPassword && password.length > 0
    });

    return length && lower && upper && digit && special;
  };

  // Handle input changes with immediate validation
  const handleInputChange = (field, value) => {
    let newErrors = { ...errors };

    switch (field) {
      case 'currentPassword':
        setCurrentPassword(value);
        if (!value.trim()) {
          newErrors.currentPassword = 'Current password is required';
        } else {
          delete newErrors.currentPassword;
        }
        break;

      case 'newPassword':
        setNewPassword(value);
        if (!value) {
          newErrors.newPassword = 'New password is required';
          delete newErrors.confirmPassword; // Reset confirm error
        } else if (value.length < 8) {
          newErrors.newPassword = 'Must be at least 8 characters';
        } else {
          const lower = /[a-z]/.test(value);
          const upper = /[A-Z]/.test(value);
          const digit = /[0-9]/.test(value);
          const special = /[!@#$%^&*]/.test(value);
          if (!lower || !upper || !digit || !special) {
            newErrors.newPassword = 'Use lowercase, uppercase, number, and symbol';
          } else {
            delete newErrors.newPassword;
          }
        }

        // Re-validate confirm password
        if (confirmPassword) {
          if (value !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
          } else {
            delete newErrors.confirmPassword;
          }
        }
        validatePassword(value);
        break;

      case 'confirmPassword':
        setConfirmPassword(value);
        if (newPassword && value !== newPassword) {
          newErrors.confirmPassword = 'Passwords do not match';
        } else if (newPassword && value === newPassword) {
          delete newErrors.confirmPassword;
        } else if (!newPassword) {
          newErrors.confirmPassword = 'Enter new password first';
        }
        break;

      default:
        break;
    }

    setErrors(newErrors);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Final validation before submit
    const newErrors = {};
    if (!currentPassword.trim()) newErrors.currentPassword = 'Required';
    if (!newPassword) newErrors.newPassword = 'Required';
    else if (newPassword.length < 8) newErrors.newPassword = 'Too short';
    else {
      const lower = /[a-z]/.test(newPassword);
      const upper = /[A-Z]/.test(newPassword);
      const digit = /[0-9]/.test(newPassword);
      const special = /[!@#$%^&*]/.test(newPassword);
      if (!lower || !upper || !digit || !special) {
        newErrors.newPassword = 'Needs lowercase, uppercase, number, symbol';
      }
    }
    if (newPassword !== confirmPassword) newErrors.confirmPassword = 'Not matching';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Please fix the highlighted errors before submitting.");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const endpoint = ['agriOfficer', 'admin'].includes(currentUser.role)
        ? '/api/officers/change-password'
        : '/api/users/change-password';

      const res = await apiClient.patch(endpoint, {
        currentPassword,
        newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` },
        // Prevent auto-logout on 401 by disabling interceptor handling
        skipAuthRefresh: true
      });

      if (res.data.success) {
        toast.success("Password changed successfully!", { duration: 4000 });
        setTimeout(() => navigate('/profile'), 1500);
      } else {
        // Backend sends specific message for wrong password
        if (res.data.message?.toLowerCase().includes('incorrect') || 
            res.data.message?.toLowerCase().includes('invalid')) {
          toast.error("❌ Incorrect current password. Please try again.");
          setErrors(prev => ({ ...prev, currentPassword: 'Invalid current password' }));
        } else {
          toast.error(`❌ ${res.data.message || "Could not change password"}`);
        }
      }
    } catch (error) {
      // Only show error — DO NOT LOGOUT
      if (error.response) {
        if (error.response.status === 401) {
          // Wrong password → don't log out, just show error
          toast.error("❌ Incorrect current password. Please try again.");
          setErrors(prev => ({ ...prev, currentPassword: 'Invalid current password' }));
        } else if (error.response.status === 400) {
          toast.error(`❌ ${error.response.data.message || "Invalid request"}`);
        } else {
          toast.error(`❌ Failed to connect to server. Status: ${error.response.status}`);
        }
      } else {
        toast.error("❌ Network error. Please check your connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 via-green-50 to-emerald-50 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">Change Password</h1>

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Current Password */}
          <div>
            <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Current Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showCurrent ? 'text' : 'password'}
                id="currentPassword"
                value={currentPassword}
                onChange={(e) => handleInputChange('currentPassword', e.target.value)}
                placeholder="Enter current password"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-200 ${
                  errors.currentPassword ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showCurrent ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
              </button>
            </div>
            {errors.currentPassword && (
              <p className="text-red-500 text-xs mt-1">{errors.currentPassword}</p>
            )}
          </div>

          {/* New Password */}
          <div>
            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
              New Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                id="newPassword"
                value={newPassword}
                onChange={(e) => handleInputChange('newPassword', e.target.value)}
                placeholder="Enter new password"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-200 ${
                  errors.newPassword ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showNew ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
              </button>
            </div>
            {errors.newPassword && (
              <p className="text-red-500 text-xs mt-1">{errors.newPassword}</p>
            )}

          </div>

          {/* Confirm New Password */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Confirm New Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                placeholder="Re-enter new password"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-200 ${
                  errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showConfirm ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>
            )}
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-3 justify-end pt-2">
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || Object.keys(errors).length > 0}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white rounded-lg transition-colors"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}