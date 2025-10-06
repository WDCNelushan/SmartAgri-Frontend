// pages/admin/OfficerRegistration.jsx

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Eye, EyeOff, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import logoImg from '/Logo.png';
import { validateImageFile, createImagePreview, revokeImagePreview } from '../../utils/azureBackendForOfficersApi.js';

const districts = [
  "Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya", "Galle",
  "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar", "Vavuniya", "Mullaitivu", "Batticaloa",
  "Ampara", "Trincomalee", "Kurunegala", "Puttalam", "Anuradhapura", "Polonnaruwa",
  "Badulla", "Monaragala", "Ratnapura", "Kegalle"
];

export default function OfficerRegistration() {
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    nic: '',
    phone: '',
    district: '',
    password: '',
    confirmPassword: '',
    role: 'admin',
    profileImage: null // File object
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Real-time field validation
  const validateField = (name, value) => {
    const trimmedValue = typeof value === 'string' ? value.trim() : value;

    switch (name) {
      case 'email':
        if (!trimmedValue) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) return 'Please enter a valid email address';
        return '';

      case 'name':
        if (!trimmedValue) return 'Name is required';
        if (!/^[a-zA-Z\s]+$/i.test(trimmedValue)) return 'Name can only contain letters and spaces';
        return '';

      case 'nic':
        if (!trimmedValue) return 'NIC is required';
        if (!/^[0-9]{9}[vV]$|^[0-9]{12}$/i.test(trimmedValue)) return 'Please provide a valid NIC number';
        return '';

      case 'phone':
        if (!trimmedValue) return 'Phone number is required';
        if (!/^07[01245678][0-9]{7}$/.test(trimmedValue)) return 'Please provide a valid phone number (e.g., 0701234567)';
        return '';

      case 'district':
        if (formData.role === 'agriOfficer' && !trimmedValue) return 'District is required for Agri Officers';
        if (formData.role === 'admin' && trimmedValue) return 'Admin should not have a district assigned';
        return '';

      case 'password':
        if (!value) return 'Password is required';
        if (value.length < 8) return 'Password must be at least 8 characters long';
        if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(value))
          return 'Password must contain lowercase, uppercase, digit, and special character';
        return '';

      case 'confirmPassword':
        if (!value) return 'Please confirm your password';
        if (value !== formData.password) return 'Passwords do not match';
        return '';

      case 'role':
        if (!value) return 'Please select a role';
        return '';

      default:
        return ''; // ✅ Added missing return
    }
  };

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
  };

  // Handle file change
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    
    // Clear previous error
    if (errors.profileImage) {
      setErrors(prev => ({ ...prev, profileImage: '' }));
    }

    // Clean up old preview
    if (imagePreview) {
      revokeImagePreview(imagePreview);
    }

    if (file) {
      // Validate image
      const validation = validateImageFile(file);
      if (!validation.valid) {
        setErrors(prev => ({ ...prev, profileImage: validation.errors[0] }));
        return;
      }

      // Set new image and create preview
      setFormData(prev => ({ ...prev, profileImage: file }));
      const previewUrl = createImagePreview(file);
      setImagePreview(previewUrl);
    } else {
      setFormData(prev => ({ ...prev, profileImage: null }));
      setImagePreview(null);
    }
  };

  // Remove image
  const removeImage = () => {
    if (imagePreview) {
      revokeImagePreview(imagePreview);
    }
    setFormData(prev => ({ ...prev, profileImage: null }));
    setImagePreview(null);
    if (errors.profileImage) {
      setErrors(prev => ({ ...prev, profileImage: '' }));
    }
  };

  // Validate all fields
  const validateAll = () => {
    const newErrors = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateAll()) {
      toast.error('Please fix the highlighted errors before submitting.');
      return;
    }

    setLoading(true);

    try {
      const payload = new FormData();
      payload.append('email', formData.email);
      payload.append('name', formData.name);
      payload.append('nic', formData.nic);
      payload.append('phone', formData.phone);
      payload.append('password', formData.password);
      payload.append('role', formData.role);

      if (formData.role === 'agriOfficer' && formData.district) {
        payload.append('district', formData.district);
      }

      if (formData.profileImage) {
        payload.append('profilePicture', formData.profileImage); // Must match backend key
      }

      const token = localStorage.getItem('token');

      const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/officers`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      if (res.data.success) {
        toast.success('Registration successful! Please check your email to verify your account.');

        // Clean up image preview
        if (imagePreview) {
          revokeImagePreview(imagePreview);
        }

        // Reset form
        setFormData({
          email: '',
          name: '',
          nic: '',
          phone: '',
          district: '',
          password: '',
          confirmPassword: '',
          role: 'admin',
          profileImage: null
        });
        setImagePreview(null);
      } else {
        toast.error(res.data.message || 'Registration failed');
      }
    } catch (error) {
      console.error("Officer registration error:", error);
      
      if (error.response?.status === 401) {
        toast.error('Unauthorized. Please log in again.');
        window.location.href = '/login';
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Could not connect to server. Please check your network.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Cleanup preview on unmount
  useEffect(() => {
    return () => {
      if (imagePreview) {
        revokeImagePreview(imagePreview);
      }
    };
  }, [imagePreview]);

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-200 max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <img src={logoImg} alt="SmartAgri Logo" className="h-20 w-auto object-contain mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-800">Register New Officer</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Name & Email */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter full name"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                errors.name ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
              }`}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                errors.email ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
              }`}
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>
        </div>

        {/* NIC & Phone */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="nic" className="block text-sm font-medium text-gray-700 mb-1">
              NIC Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="nic"
              name="nic"
              value={formData.nic}
              onChange={handleChange}
              placeholder="e.g., 981234567V or 200012345678"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                errors.nic ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
              }`}
            />
            {errors.nic && <p className="text-red-500 text-xs mt-1">{errors.nic}</p>}
          </div>

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="07XXXXXXXX"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                errors.phone ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
              }`}
            />
            {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
          </div>
        </div>

        {/* Role */}
        <div>
          <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
            Role <span className="text-red-500">*</span>
          </label>
          <select
            id="role"
            name="role"
            value={formData.role}
            onChange={handleChange}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
              errors.role ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
            }`}
          >
            <option value="admin">Admin</option>
            <option value="agriOfficer">Agri Officer</option>
          </select>
          {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role}</p>}
        </div>

        {/* District (Conditional) */}
        {formData.role === 'agriOfficer' && (
          <div>
            <label htmlFor="district" className="block text-sm font-medium text-gray-700 mb-1">
              Select District <span className="text-red-500">*</span>
            </label>
            <select
              id="district"
              name="district"
              value={formData.district}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                errors.district ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
              }`}
            >
              <option value="">Select District</option>
              {districts.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district}</p>}
          </div>
        )}

        {/* Profile Picture Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Profile Picture</label>
          <input
            type="file"
            id="profileImage"
            name="profileImage"
            accept="image/*"
            onChange={handleImageChange}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
          />
          {imagePreview && (
            <div className="mt-2 inline-block relative">
              <img
                src={imagePreview}
                alt="Profile Preview"
                className="w-24 h-24 object-cover rounded-full border"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
              >
                <X size={12} />
              </button>
            </div>
          )}
          {errors.profileImage && (
            <p className="text-red-500 text-xs mt-1">{errors.profileImage}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
            Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                errors.password ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
              } pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
            Confirm Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm password"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                errors.confirmPassword ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
              } pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2"
              tabIndex={-1}
            >
              {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-medium py-2.5 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-300"
        >
          {loading ? 'Registering...' : 'Register Officer'}
        </button>
      </form>
    </div>
  );
}