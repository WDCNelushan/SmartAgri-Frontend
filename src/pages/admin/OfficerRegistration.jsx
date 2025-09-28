
// pages/admin/OfficerRegistration.jsx

import axios from 'axios';
import { Eye, EyeOff, Upload, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import logoImg from '/Logo.png';
import { createOfficer, validateImageFile, createImagePreview, revokeImagePreview } from '../../utils/azureBackendForOfficersApi.js';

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
    role: 'admin', // Default
    profileImage: null // Changed from profilePic to profileImage for file handling
  });

  const [profilePic, setProfilePic] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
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
        return '';
  const [imagePreview, setImagePreview] = useState(null);

  // Clean up image preview on component unmount
  useEffect(() => {
    return () => {
      if (imagePreview) {
        revokeImagePreview(imagePreview);
      }
    };
  }, [imagePreview]);

  const validateForm = () => {
    const newErrors = {};

    // Common validations
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.name) {
      newErrors.name = 'Name is required';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
      newErrors.name = 'Name can only contain letters and spaces';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    // Validate file size (<5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    setProfilePic(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(reader.result);
    reader.readAsDataURL(file);

    // Clear error
    setErrors(prev => ({ ...prev, profilePic: '' }));
    // Profile image validation (optional)
    if (formData.profileImage) {
      const imageValidation = validateImageFile(formData.profileImage);
      if (!imageValidation.valid) {
        newErrors.profileImage = imageValidation.errors[0]; // Show first error
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const removeImage = () => {
    setProfilePic(null);
    setPreviewUrl('');
  };

  const validateAll = () => {
    const newErrors = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    
    if (file) {
      // Clear previous error
      if (errors.profileImage) {
        setErrors(prev => ({ ...prev, profileImage: '' }));
      }

      // Validate image
      const validation = validateImageFile(file);
      if (!validation.valid) {
        setErrors(prev => ({ ...prev, profileImage: validation.errors[0] }));
        return;
      }

      // Clean up previous preview
      if (imagePreview) {
        revokeImagePreview(imagePreview);
      }

      // Set new image and create preview
      setFormData(prev => ({ ...prev, profileImage: file }));
      const previewUrl = createImagePreview(file);
      setImagePreview(previewUrl);
    } else {
      // Clear image if no file selected
      if (imagePreview) {
        revokeImagePreview(imagePreview);
      }
      setFormData(prev => ({ ...prev, profileImage: null }));
      setImagePreview(null);
    }
  };

  const removeImage = () => {
    if (imagePreview) {
      revokeImagePreview(imagePreview);
    }
    setFormData(prev => ({ ...prev, profileImage: null }));
    setImagePreview(null);
    // Clear any image-related errors
    if (errors.profileImage) {
      setErrors(prev => ({ ...prev, profileImage: '' }));
    }
  };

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

      if (profilePic) {
        payload.append('profilePicture', profilePic); // Must match backend key
      }

      const token = localStorage.getItem('token');

      const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/officers`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data' // ← Required for file uploads
        }
      });
      const officerData = {
        email: formData.email,
        name: formData.name,
        nic: formData.nic,
        phone: formData.phone,
        password: formData.password,
        role: formData.role
      };

      // Only include district if agriOfficer
      if (formData.role === 'agriOfficer' && formData.district) {
        officerData.district = formData.district;
      }

      // Call API with officer data and profile image
      const response = await createOfficer(officerData, formData.profileImage);

      if (response.success) {
        toast.success(`${response.officer.role === 'agriOfficer' ? 'Agri Officer' : 'Admin'} registered successfully!`);
        
        // Clean up image preview
        if (imagePreview) {
          revokeImagePreview(imagePreview);
        }
        
        // Reset form
        setFormData({

          email: '', name: '', nic: '', phone: '', district: '', password: '', confirmPassword: '', role: 'admin'
        });
        removeImage();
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
        toast.error(response.message || 'Registration failed');
      }
    } catch (error) {

      console.error("Officer registration error:", error);
      toast.error(error.response?.data?.message || 'Could not connect to server.');
      console.error('Officer registration error:', error);

      if (error.message?.includes('Unauthorized') || error.message?.includes('401')) {
        toast.error('Unauthorized. Please log in again.');
        window.location.href = '/login';
      } else if (error.message) {
        toast.error(error.message);
      } else {
        toast.error('Could not connect to server. Please check your network.');
      }
    } finally {
      setLoading(false);
    }
  };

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
              placeholder="John Doe"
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
              placeholder="john@example.com"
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
              placeholder="981234567V or 200012345678"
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
              placeholder="0701234567"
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
              District <span className="text-red-500">*</span>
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
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
          />
          {errors.profilePic && <p className="text-red-500 text-xs mt-1">{errors.profilePic}</p>}
          {previewUrl && (
            <div className="mt-2 inline-block relative">
              <img
                src={previewUrl}
                alt="Preview"
                className="w-20 h-20 object-cover rounded-full"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"
              >
                <X size={12} />
              </button>
            </div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Profile Picture
          </label>
          
          {/* Image Preview */}
          {imagePreview ? (
            <div className="mb-3">
              <div className="relative inline-block">
                <img
                  src={imagePreview}
                  alt="Profile Preview"
                  className="w-32 h-32 object-cover rounded-lg border-2 border-gray-200"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition-colors"
                  aria-label="Remove image"
                >
                  ×
                </button>
              </div>
            </div>
          ) : (
            <div className="mb-3">
              <div className="w-32 h-32 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>
          )}
          
          {/* File Input */}
          <input
            type="file"
            id="profileImage"
            name="profileImage"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
          
          <label
            htmlFor="profileImage"
            className={`inline-flex items-center px-4 py-2 border rounded-lg cursor-pointer transition-colors ${
              errors.profileImage 
                ? 'border-red-500 text-red-700 bg-red-50 hover:bg-red-100' 
                : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
            }`}
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Choose Profile Image
          </label>
          
          <p className="text-xs text-gray-500 mt-1">
            Supported formats: JPEG, PNG, GIF, WebP, BMP. Max size: 5MB
          </p>
          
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
              placeholder="••••••••"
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
              placeholder="••••••••"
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