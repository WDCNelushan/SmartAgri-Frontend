import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Upload, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { registerUser } from '../../utils/authApi';

const districts = [
  "Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya", "Galle",
  "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar", "Vavuniya", "Mullaitivu", "Batticaloa",
  "Ampara", "Trincomalee", "Kurunegala", "Puttalam", "Anuradhapura", "Polonnaruwa",
  "Badulla", "Monaragala", "Ratnapura", "Kegalle"
];

const vehicleTypes = [
  "Tuk-Tuk", "Small Truck", "Pickup Van", "Lorry/Truck"
];

export default function RegisterPage() {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    nic: '',
    phone: '',
    address: '',
    district: '',
    password: '',
    confirmPassword: '',
    role: 'farmer',
    // Buyer specific
    shopName: '',
    // Driver specific - matches backend vehicles array structure
    licenseNumber: '',
    vehicleType: '',
    numberPlate: ''
  });
  
  // File state
  const [files, setFiles] = useState({
    profilePicture: null,
    shopPictures: [],
    farmPictures: [],
    vehiclePictures: []
  });
  
  // Preview URLs for images
  const [previews, setPreviews] = useState({
    profilePicture: null,
    shopPictures: [],
    farmPictures: [],
    vehiclePictures: []
  });
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function validateForm() {
    const newErrors = {};

    // Common validation
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    else if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
      newErrors.name = 'Name should only contain letters and spaces';
    }
    
    if (!formData.nic.trim()) newErrors.nic = 'NIC is required';
    else if (!/^[0-9]{9}[vV]$|^[0-9]{12}$/.test(formData.nic)) {
      newErrors.nic = 'Please enter a valid NIC number';
    }
    
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    else if (!/^07[01245678][0-9]{7}$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid Sri Lankan phone number';
    }
    
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.district) newErrors.district = 'District is required';
    
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Role-specific validation
    if (formData.role === 'buyer') {
      if (!formData.shopName.trim()) {
        newErrors.shopName = 'Shop name is required for buyers';
      }
    }

    if (formData.role === 'driver') {
      if (!formData.licenseNumber.trim()) {
        newErrors.licenseNumber = 'License number is required for drivers';
      }
      if (!formData.vehicleType) {
        newErrors.vehicleType = 'Vehicle type is required for drivers';
      }
      if (!formData.numberPlate.trim()) {
        newErrors.numberPlate = 'Number plate is required for drivers';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleInputChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) {
      // Show validation error toast
      toast.error('Please fix the errors in the form before submitting.', {
        duration: 4000,
        style: {
          background: '#EF4444',
          color: '#fff',
          padding: '16px',
          borderRadius: '8px',
        },
      });
      return;
    }

    setLoading(true);
    
    // Show loading toast
    const loadingToast = toast.loading('Creating your account...', {
      style: {
        background: '#3B82F6',
        color: '#fff',
        padding: '16px',
        borderRadius: '8px',
      },
    });
    
    try {
      // Prepare user data
      const userData = {
        email: formData.email,
        name: formData.name,
        nic: formData.nic,
        phone: formData.phone,
        address: formData.address,
        district: formData.district,
        password: formData.password,
        role: formData.role
      };

      // Add role-specific data - matching backend schema exactly
      if (formData.role === 'buyer' && formData.shopName) {
        userData.shopName = formData.shopName;
      }

      // For drivers: backend expects individual fields, not vehicles array during registration
      if (formData.role === 'driver') {
        userData.licenseNumber = formData.licenseNumber;
        userData.vehicleType = formData.vehicleType;
        userData.numberPlate = formData.numberPlate;
      }

      // Prepare role-specific files
      const roleSpecificFiles = {};
      if (formData.role === 'farmer' && files.farmPictures.length > 0) {
        roleSpecificFiles.farmPictures = files.farmPictures;
      }
      if (formData.role === 'buyer' && files.shopPictures.length > 0) {
        roleSpecificFiles.shopPictures = files.shopPictures;
      }
      if (formData.role === 'driver' && files.vehiclePictures.length > 0) {
        roleSpecificFiles.vehiclePictures = files.vehiclePictures;
      }

      const result = await registerUser(userData, files.profilePicture, roleSpecificFiles);
      
      console.log('Registration successful:', result);
      
      // Dismiss loading toast and show success message
      toast.dismiss(loadingToast);
      
      if (formData.role === 'farmer') {
        toast.success('Registration successful! Your account is pending approval from an Agricultural Officer.', {
          duration: 6000,
          style: {
            background: '#10B981',
            color: '#fff',
            padding: '16px',
            borderRadius: '8px',
          },
        });
      } else {
        toast.success('Registration successful! You can now log in to your account.', {
          duration: 4000,
          style: {
            background: '#10B981',
            color: '#fff',
            padding: '16px',
            borderRadius: '8px',
          },
        });
      }
      
      // Navigate to login after a short delay to let user read the toast
      setTimeout(() => {
        navigate('/login');
      }, 1500);
      
    } catch (error) {
      console.error('Registration failed:', error);
      
      // Dismiss loading toast and show error message
      toast.dismiss(loadingToast);
      
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed. Please try again.';
      toast.error(errorMessage, {
        duration: 5000,
        style: {
          background: '#EF4444',
          color: '#fff',
          padding: '16px',
          borderRadius: '8px',
        },
      });
      
      // Also set form error for any specific field errors
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        setErrors({ 
          submit: errorMessage
        });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h1>
          <p className="text-gray-600">Join SmartAgri and become part of our community</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              I am a *
            </label>
            <div className="grid grid-cols-3 gap-4">
              {['farmer', 'buyer', 'driver'].map((role) => (
                <label key={role} className="cursor-pointer">
                  <input
                    type="radio"
                    name="role"
                    value={role}
                    checked={formData.role === role}
                    onChange={handleInputChange}
                    className="sr-only"
                  />
                  <div className={`p-4 border-2 rounded-lg text-center transition-all ${
                    formData.role === role
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <div className="font-medium capitalize">{role}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Common Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                  errors.name ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter your full name"
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                  errors.email ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter your email"
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                NIC Number *
              </label>
              <input
                type="text"
                name="nic"
                value={formData.nic}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                  errors.nic ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter your NIC number"
              />
              {errors.nic && <p className="text-red-500 text-xs mt-1">{errors.nic}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                  errors.phone ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="07XXXXXXXX"
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Address *
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              rows={3}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.address ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Enter your full address"
            />
            {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              District *
            </label>
            <select
              name="district"
              value={formData.district}
              onChange={handleInputChange}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                errors.district ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">Select your district</option>
              {districts.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
            {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district}</p>}
          </div>

          {/* Role-specific fields */}
          {formData.role === 'buyer' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Shop Name *
              </label>
              <input
                type="text"
                name="shopName"
                value={formData.shopName}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                  errors.shopName ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter your shop name"
              />
              {errors.shopName && <p className="text-red-500 text-xs mt-1">{errors.shopName}</p>}
            </div>
          )}

          {formData.role === 'driver' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  License Number *
                </label>
                <input
                  type="text"
                  name="licenseNumber"
                  value={formData.licenseNumber}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                    errors.licenseNumber ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Enter license number"
                />
                {errors.licenseNumber && <p className="text-red-500 text-xs mt-1">{errors.licenseNumber}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vehicle Type *
                </label>
                <select
                  name="vehicleType"
                  value={formData.vehicleType}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                    errors.vehicleType ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select vehicle type</option>
                  {vehicleTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {errors.vehicleType && <p className="text-red-500 text-xs mt-1">{errors.vehicleType}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number Plate *
                </label>
                <input
                  type="text"
                  name="numberPlate"
                  value={formData.numberPlate}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                    errors.numberPlate ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="ABC-1234"
                />
                {errors.numberPlate && <p className="text-red-500 text-xs mt-1">{errors.numberPlate}</p>}
              </div>
            </div>
          )}

          {/* Password Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg pr-12 focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                    errors.password ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password *
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg pr-12 focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                    errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Confirm your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
            </div>
          </div>

          {/* Profile Picture Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Picture (Optional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  // Validate file type
                  if (!file.type.startsWith('image/')) {
                    const errorMsg = 'Please select an image file';
                    setErrors(prev => ({ ...prev, profilePicture: errorMsg }));
                    toast.error(errorMsg, { duration: 3000 });
                    return;
                  }
                  
                  // Validate file size (5MB limit)
                  if (file.size > 5 * 1024 * 1024) {
                    const errorMsg = 'Image size should be less than 5MB';
                    setErrors(prev => ({ ...prev, profilePicture: errorMsg }));
                    toast.error(errorMsg, { duration: 3000 });
                    return;
                  }
                  
                  setFiles(prev => ({ ...prev, profilePicture: file }));
                  
                  // Create preview
                  const reader = new FileReader();
                  reader.onload = (e) => {
                    setPreviews(prev => ({ ...prev, profilePicture: e.target.result }));
                  };
                  reader.readAsDataURL(file);
                  
                  // Clear error and show success
                  setErrors(prev => ({ ...prev, profilePicture: '' }));
                  toast.success('Profile picture uploaded successfully!', { 
                    duration: 2000,
                    style: {
                      background: '#10B981',
                      color: '#fff',
                    }
                  });
                }
              }}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
            />
            {errors.profilePicture && (
              <p className="text-red-500 text-xs mt-1">{errors.profilePicture}</p>
            )}
            {previews.profilePicture && (
              <div className="mt-2 relative inline-block">
                <img
                  src={previews.profilePicture}
                  alt="Profile preview"
                  className="w-20 h-20 object-cover rounded-full"
                />
                <button
                  type="button"
                  onClick={() => {
                    setFiles(prev => ({ ...prev, profilePicture: null }));
                    setPreviews(prev => ({ ...prev, profilePicture: null }));
                    toast.success('Profile picture removed', { duration: 2000 });
                  }}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                >
                  <X size={12} />
                </button>
              </div>
            )}
          </div>

          {/* Role-specific file uploads */}
          {formData.role === 'farmer' && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Farm Pictures (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  const selectedFiles = Array.from(e.target.files);
                  const validFiles = selectedFiles.filter(file => {
                    if (!file.type.startsWith('image/')) return false;
                    if (file.size > 5 * 1024 * 1024) return false;
                    return true;
                  });
                  
                  if (validFiles.length !== selectedFiles.length) {
                    setErrors(prev => ({ 
                      ...prev, 
                      farmPictures: 'Some files were invalid. Please select only image files under 5MB each.' 
                    }));
                  }
                  
                  // Limit to 10 files total
                  const currentFiles = files.farmPictures || [];
                  const newFiles = [...currentFiles, ...validFiles].slice(0, 10);
                  
                  setFiles(prev => ({ ...prev, farmPictures: newFiles }));
                  
                  // Create previews
                  const newPreviews = [...(previews.farmPictures || [])];
                  validFiles.forEach(file => {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                      newPreviews.push(e.target.result);
                      setPreviews(prev => ({ ...prev, farmPictures: newPreviews.slice(0, 10) }));
                    };
                    reader.readAsDataURL(file);
                  });
                  
                  // Clear error
                  setErrors(prev => ({ ...prev, farmPictures: '' }));
                }}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
              />
              {errors.farmPictures && (
                <p className="text-red-500 text-xs">{errors.farmPictures}</p>
              )}
              {previews.farmPictures && previews.farmPictures.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {previews.farmPictures.map((preview, index) => (
                    <div key={index} className="relative">
                      <img
                        src={preview}
                        alt={`Farm ${index + 1}`}
                        className="w-full h-20 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFiles(prev => ({
                            ...prev,
                            farmPictures: prev.farmPictures.filter((_, i) => i !== index)
                          }));
                          setPreviews(prev => ({
                            ...prev,
                            farmPictures: prev.farmPictures.filter((_, i) => i !== index)
                          }));
                        }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {formData.role === 'buyer' && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Shop Pictures (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  const selectedFiles = Array.from(e.target.files);
                  const validFiles = selectedFiles.filter(file => {
                    if (!file.type.startsWith('image/')) return false;
                    if (file.size > 5 * 1024 * 1024) return false;
                    return true;
                  });
                  
                  if (validFiles.length !== selectedFiles.length) {
                    setErrors(prev => ({ 
                      ...prev, 
                      shopPictures: 'Some files were invalid. Please select only image files under 5MB each.' 
                    }));
                  }
                  
                  // Limit to 10 files total
                  const currentFiles = files.shopPictures || [];
                  const newFiles = [...currentFiles, ...validFiles].slice(0, 10);
                  
                  setFiles(prev => ({ ...prev, shopPictures: newFiles }));
                  
                  // Create previews
                  const newPreviews = [...(previews.shopPictures || [])];
                  validFiles.forEach(file => {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                      newPreviews.push(e.target.result);
                      setPreviews(prev => ({ ...prev, shopPictures: newPreviews.slice(0, 10) }));
                    };
                    reader.readAsDataURL(file);
                  });
                  
                  // Clear error
                  setErrors(prev => ({ ...prev, shopPictures: '' }));
                }}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
              />
              {errors.shopPictures && (
                <p className="text-red-500 text-xs">{errors.shopPictures}</p>
              )}
              {previews.shopPictures && previews.shopPictures.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {previews.shopPictures.map((preview, index) => (
                    <div key={index} className="relative">
                      <img
                        src={preview}
                        alt={`Shop ${index + 1}`}
                        className="w-full h-20 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFiles(prev => ({
                            ...prev,
                            shopPictures: prev.shopPictures.filter((_, i) => i !== index)
                          }));
                          setPreviews(prev => ({
                            ...prev,
                            shopPictures: prev.shopPictures.filter((_, i) => i !== index)
                          }));
                        }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {formData.role === 'driver' && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Vehicle Pictures (Optional)
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  const selectedFiles = Array.from(e.target.files);
                  const validFiles = selectedFiles.filter(file => {
                    if (!file.type.startsWith('image/')) return false;
                    if (file.size > 5 * 1024 * 1024) return false;
                    return true;
                  });
                  
                  if (validFiles.length !== selectedFiles.length) {
                    setErrors(prev => ({ 
                      ...prev, 
                      vehiclePictures: 'Some files were invalid. Please select only image files under 5MB each.' 
                    }));
                  }
                  
                  // Limit to 10 files total
                  const currentFiles = files.vehiclePictures || [];
                  const newFiles = [...currentFiles, ...validFiles].slice(0, 10);
                  
                  setFiles(prev => ({ ...prev, vehiclePictures: newFiles }));
                  
                  // Create previews
                  const newPreviews = [...(previews.vehiclePictures || [])];
                  validFiles.forEach(file => {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                      newPreviews.push(e.target.result);
                      setPreviews(prev => ({ ...prev, vehiclePictures: newPreviews.slice(0, 10) }));
                    };
                    reader.readAsDataURL(file);
                  });
                  
                  // Clear error
                  setErrors(prev => ({ ...prev, vehiclePictures: '' }));
                }}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
              />
              {errors.vehiclePictures && (
                <p className="text-red-500 text-xs">{errors.vehiclePictures}</p>
              )}
              {previews.vehiclePictures && previews.vehiclePictures.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {previews.vehiclePictures.map((preview, index) => (
                    <div key={index} className="relative">
                      <img
                        src={preview}
                        alt={`Vehicle ${index + 1}`}
                        className="w-full h-20 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFiles(prev => ({
                            ...prev,
                            vehiclePictures: prev.vehiclePictures.filter((_, i) => i !== index)
                          }));
                          setPreviews(prev => ({
                            ...prev,
                            vehiclePictures: prev.vehiclePictures.filter((_, i) => i !== index)
                          }));
                        }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Submit button */}
          <div>
            {errors.submit && (
              <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                {errors.submit}
              </div>
            )}
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </div>

          <div className="text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-green-600 hover:text-green-700 font-medium">
                Sign in here
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}