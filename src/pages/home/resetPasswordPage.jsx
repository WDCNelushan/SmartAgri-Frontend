// pages/ResetPasswordPage.jsx

import { useState, useEffect } from 'react';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { useParams, useNavigate } from 'react-router-dom'; // ← Import useParams
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function ResetPasswordPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const { token } = useParams(); // ✅ Get token from URL path
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [validToken, setValidToken] = useState(null); // null, true, false

  useEffect(() => {
    if (!token) {
      setValidToken(false);
    } else {
      setValidToken(true);
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Validate before submit
    const newErrors = {};
    // Password validation (same as registerPage.jsx)
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long';
    } else {
      const lower = /[a-z]/.test(password);
      const upper = /[A-Z]/.test(password);
      const digit = /[0-9]/.test(password);
      const special = /[!@#$%^&*]/.test(password);
      if (!lower || !upper || !digit || !special) {
        newErrors.password = 'Password must contain at least one lowercase letter, one uppercase letter, one digit, and one special character';
      }
    }
    if (confirmPassword !== password) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      toast.error('Please fix errors before submitting.', { duration: 4000 });
      setLoading(false);
      return;
    }

    try {
      // ✅ Send token in body, not in URL
      const res = await axios.patch(`${import.meta.env.VITE_BACKEND_URL}/api/users/reset-password/${token}`, {
        newPassword: password
      });

      if (res.data.success) {
        toast.success('Password reset successful!');
        setTimeout(() => {
          navigate('/login'); // ✅ Use navigate instead of window.location.href
        }, 1500);
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (validToken === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50 p-4">
        <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-red-600">Invalid Link</h2>
          <p className="text-gray-600 mt-2">The password reset link is invalid or has expired.</p>
          <button
            onClick={() => navigate('/forgot-password')}
            className="mt-4 inline-block text-teal-600 hover:text-teal-800"
          >
            Request a new link
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-50 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">Reset Your Password</h1>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              New Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                value={password}
                onChange={e => {
                  setPassword(e.target.value);
                  // Real-time validation
                  const val = e.target.value;
                  let error = '';
                  if (!val) error = 'Password is required';
                  else if (val.length < 8) error = 'Password must be at least 8 characters long';
                  else {
                    const lower = /[a-z]/.test(val);
                    const upper = /[A-Z]/.test(val);
                    const digit = /[0-9]/.test(val);
                    const special = /[!@#$%^&*]/.test(val);
                    if (!lower || !upper || !digit || !special) error = 'Password must contain at least one lowercase letter, one uppercase letter, one digit, and one special character';
                  }
                  setErrors(prev => ({ ...prev, password: error }));
                }}
                placeholder="••••••••"
                minLength={8}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
                required
              />
              <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          </div>

          <div className="mb-6">
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                id="confirmPassword"
                value={confirmPassword}
                onChange={e => {
                  setConfirmPassword(e.target.value);
                  // Real-time validation
                  const val = e.target.value;
                  let error = '';
                  if (val !== password) error = 'Passwords do not match';
                  setErrors(prev => ({ ...prev, confirmPassword: error }));
                }}
                placeholder="••••••••"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 ${errors.confirmPassword ? 'border-red-500' : 'border-gray-300'}`}
                required
              />
              <button type="button" onClick={() => setShowConfirmPassword(v => !v)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                {showConfirmPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
              </button>
            </div>
            {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white py-2 px-4 rounded-lg transition-colors"
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => navigate('/login')}
            className="text-sm text-teal-600 hover:text-teal-800"
          >
            ← Back to Login
          </button>
        </div>
      </div>
    </div>
  );
}