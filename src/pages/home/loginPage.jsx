// pages/home/LoginPage.jsx

import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import logoImg from '/Logo.png';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuth();

  // Show toast messages after email verification
  // useEffect(() => {
  //   const params = new URLSearchParams(window.location.search);

  //   if (params.get('verified') === 'true') {
  //     const userType = params.get('type');
  //     toast.success(
  //       userType === 'officer'
  //         ? 'Officer email verified! You can now log in.'
  //         : 'Email verified! You can now log in.',
  //       { duration: 5000 }
  //     );
  //   }

  //   if (params.get('alreadyVerified') === 'true') {
  //     toast.info('Your email was already verified.', { duration: 4000 });
  //   }
  // }, []);

  function validateForm() {
    const newErrors = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleLogin(e) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/users/login`, {
        email,
        password
      });

      const data = res.data;

      if (data.success) {
        login(data.user, data.token);

        // Redirect based on role
        const userRole = data.user.role;
        let redirectPath = '/';

        switch (userRole) {
          case 'admin':
            redirectPath = '/admin/OverView';
            break;
          case 'agriOfficer':
            redirectPath = '/agriOfficer/OverView';
            break;
          case 'farmer':
            redirectPath = '/';
            break;
          case 'buyer':
            redirectPath = '/';
            break;
          case 'driver':
            redirectPath = '/';
            break;
          default:
            redirectPath = '/';
        }

        window.location.href = redirectPath;
      } else {
        let msg = data.message || 'Login failed. Please try again.';
        if (msg.toLowerCase().includes('invalid')) {
          msg = 'Invalid email or password.';
        } else if (msg.toLowerCase().includes('not found')) {
          msg = 'No account found with this email.';
        } else if (msg.includes('verified')) {
          msg = 'Please verify your email before logging in.';
        }
        toast.error(msg);
      }
    } catch (error) {
      console.error('Login error:', error);
      let errorMessage = 'Login failed. Please try again.';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
        if (errorMessage.toLowerCase().includes('invalid credentials')) {
          errorMessage = 'Invalid email or password.';
        } else if (errorMessage.toLowerCase().includes('not found')) {
          errorMessage = 'No account found with this email.';
        } else if (errorMessage.toLowerCase().includes('verify')) {
          errorMessage = 'Please verify your email first.';
        }
      } else if (error.request) {
        errorMessage = 'Unable to connect to server. Please check your internet connection.';
      } else {
        errorMessage = 'An unexpected error occurred.';
      }
      toast.error(errorMessage);
    }
  }

  return (
    <div className="min-h-screen w-full bg-green-50">
      <main className="flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <div className="text-center mb-6">
            <img 
              src={logoImg} 
              alt="SmartAgri Logo" 
              className="h-20 w-auto object-contain mx-auto mb-4"
              onError={(e) => {
                console.log('Logo failed to load:', e.target.src);
                e.target.style.display = 'none';
              }}
              onLoad={() => console.log('Logo loaded successfully')}
            />
            <h1 className="text-3xl font-bold text-gray-800">Log In to SmartAgri</h1>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@gmail.com"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                  ${errors.email
                    ? "border-red-500 focus:ring-red-200"
                    : "border-gray-300 focus:ring-teal-200"
                  }`}
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email}</p>
              )}
            </div>

            {/* Password Field with Toggle */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                    ${errors.password
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:ring-teal-200"
                    }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-600 hover:text-gray-800 focus:outline-none"
                >
                  {showPassword ? (
                    <FaEyeSlash size={20} />
                  ) : (
                    <FaEye size={20} />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password}</p>
              )}
            </div>

            {/* Forgot Password Link */}
            <div className="text-right">
              <a
                href="/forgot-password"
                className="text-sm text-teal-600 hover:text-teal-800 hover:underline"
              >
                Forgot password?
              </a>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-medium py-2.5 px-4 rounded-lg 
              transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-300"
            >
              Log In
            </button>
          </form>

          {/* Sign Up Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <a
                href="/register"
                className="font-medium text-teal-600 hover:text-teal-800 hover:underline"
              >
                Create one
              </a>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}