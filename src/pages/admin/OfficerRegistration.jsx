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
    district: '', // Optional initially
    password: '',
    confirmPassword: '',
    role: 'admin', // Default
    profileImage: null // Changed from profilePic to profileImage for file handling
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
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

    if (!formData.nic) {
      newErrors.nic = 'NIC is required';
    } else if (!/^[0-9]{9}[vV]$|^[0-9]{12}$/.test(formData.nic)) {
      newErrors.nic = 'Please provide a valid NIC number (e.g., 981234567V or 200012345678)';
    }

    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^07[01245678][0-9]{7}$/.test(formData.phone)) {
      newErrors.phone = 'Please provide a valid phone number (e.g., 0701234567)';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.role) {
      newErrors.role = 'Please select a role';
    }

    // District required only for agriOfficer
    if (formData.role === 'agriOfficer') {
      if (!formData.district) {
        newErrors.district = 'District is required for Agri Officers';
      }
    } else {
      // Admin should not have district
      if (formData.district) {
        newErrors.district = 'Admin does not require a district';
      }
    }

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

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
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

    if (!validateForm()) return;

    setLoading(true);

    try {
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
            <h1 className="text-3xl font-bold text-gray-800">Register New Officer</h1>
          </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Name */}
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

            {/* Email */}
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
            
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* NIC */}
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

            {/* Phone */}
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

        {/* Role Dropdown */}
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
            }`}>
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
              {districts.map(district => (
                <option key={district} value={district}>{district}</option>
              ))}
            </select>
            {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district}</p>}
          </div>
        )}

        {/* Profile Picture Upload */}
        <div>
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
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
              errors.password ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
            }`}
          />
          {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
            Confirm Password <span className="text-red-500">*</span>
          </label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="••••••••"
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
              errors.confirmPassword ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
            }`}
          />
          {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-medium py-2.5 px-4 rounded-lg 
          transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-300"
        >
          {loading ? 'Registering...' : 'Register Officer'}
        </button>
      </form>
    </div>
  );
}