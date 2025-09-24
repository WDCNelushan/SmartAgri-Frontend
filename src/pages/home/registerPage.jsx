import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import logoImg from '/Logo.png';
import { registerUser, validateImageFiles } from '../../utils/azureBackendForUsersApi.js';

const districts = [
  "Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya", "Galle",
  "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar", "Vavuniya", "Mullaitivu", "Batticaloa",
  "Ampara", "Trincomalee", "Kurunegala", "Puttalam", "Anuradhapura", "Polonnaruwa",
  "Badulla", "Monaragala", "Ratnapura", "Kegalle"
];

export default function RegisterPage() {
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
    // Role-specific fields
    shopName: '',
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

  function validateForm() {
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
      newErrors.nic = 'Please provide a valid NIC number';
    }

    if (!formData.phone) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^07[01245678][0-9]{7}$/.test(formData.phone)) {
      newErrors.phone = 'Please provide a valid phone number (e.g., 0701234567)';
    }

    if (!formData.address) {
      newErrors.address = 'Address is required';
    }

    if (!formData.district) {
      newErrors.district = 'District is required';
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

    // Role-specific validations
    if (formData.role === 'buyer' && !formData.shopName) {
      newErrors.shopName = 'Shop name is required for buyers';
    }

    if (formData.role === 'driver') {
      if (!formData.licenseNumber) {
        newErrors.licenseNumber = 'License number is required for drivers';
      }
      if (!formData.vehicleType) {
        newErrors.vehicleType = 'Vehicle type is required for drivers';
      }
      if (!formData.numberPlate) {
        newErrors.numberPlate = 'Number plate is required for drivers';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleInputChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Clear role-specific images when role changes
    if (name === 'role') {
      setFiles(prev => ({
        ...prev,
        shopPictures: [],
        farmPictures: [],
        vehiclePictures: []
      }));
      setPreviews(prev => ({
        ...prev,
        shopPictures: [],
        farmPictures: [],  
        vehiclePictures: []
      }));
    }
  }

  // Handle file input changes
  function handleFileChange(e, fileType) {
    const selectedFiles = Array.from(e.target.files);
    
    console.log(`[DEBUG] handleFileChange called for ${fileType}:`, selectedFiles);
    
    if (selectedFiles.length === 0) {
      console.log(`[DEBUG] No files selected for ${fileType}`);
      return;
    }

    // Validate files
    const validation = validateImageFiles(selectedFiles, fileType === 'profilePicture' ? 1 : 5);
    console.log(`[DEBUG] File validation for ${fileType}:`, validation);
    
    if (!validation.isValid) {
      console.log(`[DEBUG] File validation failed for ${fileType}:`, validation.errors);
      setErrors(prev => ({
        ...prev,
        [fileType]: validation.errors.join(', ')
      }));
      return;
    }

    // Clear any previous errors
    setErrors(prev => ({
      ...prev,
      [fileType]: ''
    }));

    if (fileType === 'profilePicture') {
      const file = selectedFiles[0];
      console.log(`[DEBUG] Setting profile picture file:`, file);
      setFiles(prev => ({ ...prev, [fileType]: file }));
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        console.log(`[DEBUG] Profile picture preview created`);
        setPreviews(prev => ({ ...prev, [fileType]: e.target.result }));
      };
      reader.readAsDataURL(file);
    } else {
      // Handle multiple files for role-specific uploads
      setFiles(prev => ({ ...prev, [fileType]: selectedFiles }));
      
      // Create previews for multiple files
      const previewPromises = selectedFiles.map(file => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target.result);
          reader.readAsDataURL(file);
        });
      });
      
      Promise.all(previewPromises).then(previewUrls => {
        setPreviews(prev => ({ ...prev, [fileType]: previewUrls }));
      });
    }
  }

  // Remove file function
  function removeFile(fileType, index = null) {
    if (fileType === 'profilePicture') {
      setFiles(prev => ({ ...prev, [fileType]: null }));
      setPreviews(prev => ({ ...prev, [fileType]: null }));
    } else {
      setFiles(prev => ({
        ...prev,
        [fileType]: prev[fileType].filter((_, i) => i !== index)
      }));
      setPreviews(prev => ({
        ...prev,
        [fileType]: prev[fileType].filter((_, i) => i !== index)
      }));
    }
    
    // Clear errors
    setErrors(prev => ({
      ...prev,
      [fileType]: ''
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Prepare the user data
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
      
      console.log(`[DEBUG] Form submission - Current files state:`, files);
      console.log(`[DEBUG] Profile picture file:`, files.profilePicture);

      // Add role-specific data
      if (formData.role === 'buyer') {
        userData.shopName = formData.shopName;
      }

      if (formData.role === 'driver') {
        userData.licenseNumber = formData.licenseNumber;
        userData.vehicleType = formData.vehicleType;
        userData.numberPlate = formData.numberPlate;
      }

      // Prepare role-specific files
      const roleSpecificFiles = {};
      
      if (formData.role === 'buyer' && files.shopPictures.length > 0) {
        roleSpecificFiles.shopPictures = files.shopPictures;
      }
      
      if (formData.role === 'farmer' && files.farmPictures.length > 0) {
        roleSpecificFiles.farmPictures = files.farmPictures;
      }
      
      if (formData.role === 'driver' && files.vehiclePictures.length > 0) {
        roleSpecificFiles.vehiclePictures = files.vehiclePictures;
      }

      // Use the registerUser function from our API
      console.log(`[DEBUG] Calling registerUser with:`, {
        userData,
        profilePicture: files.profilePicture,
        roleSpecificFiles
      });
      const response = await registerUser(userData, files.profilePicture, roleSpecificFiles);

      if (response.success) {
        if (response.warning) {
          toast.success(response.message);
          toast.warning(response.warning, { duration: 6000 });
        } else {
          toast.success(response.message || 'Registration successful! You can now login.');
        }
        
        // Small delay to allow users to see the success message
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      } else {
        toast.error(response.message || 'Registration failed');
      }

    } catch (error) {
      console.error('Registration error:', error);
      toast.error(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-green-50">
      <main className="flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg p-8 border border-gray-200">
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
            <h1 className="text-3xl font-bold text-gray-800">Join SmartAgri</h1>
            <p className="text-gray-600 mt-2">Create your account to get started</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role Selection */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                I am a <span className="text-red-500">*</span>
              </label>
              <div className="bg-gray-100 p-1 rounded-xl shadow-inner">
                <div className="grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() => handleInputChange({ target: { name: 'role', value: 'farmer' } })}
                    className={`px-4 py-3 rounded-lg font-semibold text-sm transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2 ${
                      formData.role === 'farmer'
                        ? 'bg-green-600 text-white shadow-lg'
                        : 'bg-white text-gray-600 hover:bg-green-50 hover:text-green-700'
                    }`}
                  >
                    <span className="text-lg">🌾</span>
                    Farmer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange({ target: { name: 'role', value: 'buyer' } })}
                    className={`px-4 py-3 rounded-lg font-semibold text-sm transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2 ${
                      formData.role === 'buyer'
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'bg-white text-gray-600 hover:bg-blue-50 hover:text-blue-700'
                    }`}
                  >
                    <span className="text-lg">🛒</span>
                    Buyer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInputChange({ target: { name: 'role', value: 'driver' } })}
                    className={`px-4 py-3 rounded-lg font-semibold text-sm transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2 ${
                      formData.role === 'driver'
                        ? 'bg-purple-600 text-white shadow-lg'
                        : 'bg-white text-gray-600 hover:bg-purple-50 hover:text-purple-700'
                    }`}
                  >
                    <span className="text-lg">🚛</span>
                    Driver
                  </button>
                </div>
              </div>
              {errors.role && (
                <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                  <span className="text-xs">⚠️</span>
                  {errors.role}
                </p>
              )}
            </div>

            {/* Profile Picture Upload */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Profile Picture (Optional)
              </label>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  {previews.profilePicture ? (
                    <div className="relative">
                      <img
                        src={previews.profilePicture}
                        alt="Profile Preview"
                        className="w-20 h-20 rounded-full object-cover border-2 border-gray-300"
                      />
                      <button
                        type="button"
                        onClick={() => removeFile('profilePicture')}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center border-2 border-dashed border-gray-300">
                      <span className="text-gray-400 text-2xl">📷</span>
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <input
                    type="file"
                    id="profilePicture"
                    accept="image/*"
                    onChange={(e) => handleFileChange(e, 'profilePicture')}
                    className="hidden"
                  />
                  <label
                    htmlFor="profilePicture"
                    className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  >
                    <span className="mr-2">📁</span>
                    Choose Photo
                  </label>
                  <p className="text-xs text-gray-500 mt-1">
                    JPG, PNG or GIF (max 5MB)
                  </p>
                </div>
              </div>
              {errors.profilePicture && (
                <p className="text-red-500 text-xs mt-1">{errors.profilePicture}</p>
              )}
            </div>

            {/* Role-specific Image Uploads */}
            {formData.role === 'buyer' && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Shop Pictures (Optional)
                </label>
                <div className="space-y-3">
                  <input
                    type="file"
                    id="shopPictures"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleFileChange(e, 'shopPictures')}
                    className="hidden"
                  />
                  <label
                    htmlFor="shopPictures"
                    className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <span className="mr-2">🏪</span>
                    Upload Shop Pictures
                  </label>
                  <p className="text-xs text-gray-500">
                    Upload up to 5 images of your shop (JPG, PNG or GIF, max 5MB each)
                  </p>
                  
                  {previews.shopPictures.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-3">
                      {previews.shopPictures.map((preview, index) => (
                        <div key={index} className="relative">
                          <img
                            src={preview}
                            alt={`Shop ${index + 1}`}
                            className="w-full h-20 object-cover rounded-lg border"
                          />
                          <button
                            type="button"
                            onClick={() => removeFile('shopPictures', index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {errors.shopPictures && (
                  <p className="text-red-500 text-xs mt-1">{errors.shopPictures}</p>
                )}
              </div>
            )}

            {formData.role === 'farmer' && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Farm Pictures (Optional)
                </label>
                <div className="space-y-3">
                  <input
                    type="file"
                    id="farmPictures"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleFileChange(e, 'farmPictures')}
                    className="hidden"
                  />
                  <label
                    htmlFor="farmPictures"
                    className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    <span className="mr-2">🌾</span>
                    Upload Farm Pictures
                  </label>
                  <p className="text-xs text-gray-500">
                    Upload up to 5 images of your farm (JPG, PNG or GIF, max 5MB each)
                  </p>
                  
                  {previews.farmPictures.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-3">
                      {previews.farmPictures.map((preview, index) => (
                        <div key={index} className="relative">
                          <img
                            src={preview}
                            alt={`Farm ${index + 1}`}
                            className="w-full h-20 object-cover rounded-lg border"
                          />
                          <button
                            type="button"
                            onClick={() => removeFile('farmPictures', index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {errors.farmPictures && (
                  <p className="text-red-500 text-xs mt-1">{errors.farmPictures}</p>
                )}
              </div>
            )}

            {formData.role === 'driver' && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vehicle Pictures (Optional)
                </label>
                <div className="space-y-3">
                  <input
                    type="file"
                    id="vehiclePictures"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleFileChange(e, 'vehiclePictures')}
                    className="hidden"
                  />
                  <label
                    htmlFor="vehiclePictures"
                    className="cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                  >
                    <span className="mr-2">🚛</span>
                    Upload Vehicle Pictures
                  </label>
                  <p className="text-xs text-gray-500">
                    Upload up to 5 images of your vehicle (JPG, PNG or GIF, max 5MB each)
                  </p>
                  
                  {previews.vehiclePictures.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-3">
                      {previews.vehiclePictures.map((preview, index) => (
                        <div key={index} className="relative">
                          <img
                            src={preview}
                            alt={`Vehicle ${index + 1}`}
                            className="w-full h-20 object-cover rounded-lg border"
                          />
                          <button
                            type="button"
                            onClick={() => removeFile('vehiclePictures', index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {errors.vehiclePictures && (
                  <p className="text-red-500 text-xs mt-1">{errors.vehiclePictures}</p>
                )}
              </div>
            )}

            {/* Basic Information */}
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
                  onChange={handleInputChange}
                  placeholder="John Doe"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                    ${errors.name
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:ring-teal-200"
                    }`}
                />
                {errors.name && (
                  <p className="text-red-500 text-xs mt-1">{errors.name}</p>
                )}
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
                  onChange={handleInputChange}
                  placeholder="john@example.com"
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
            </div>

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
                  onChange={handleInputChange}
                  placeholder="123456789V or 200012345678"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                    ${errors.nic
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:ring-teal-200"
                    }`}
                />
                {errors.nic && (
                  <p className="text-red-500 text-xs mt-1">{errors.nic}</p>
                )}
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
                  onChange={handleInputChange}
                  placeholder="0701234567"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                    ${errors.phone
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:ring-teal-200"
                    }`}
                />
                {errors.phone && (
                  <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="123 Main Street, City"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                  ${errors.address
                    ? "border-red-500 focus:ring-red-200"
                    : "border-gray-300 focus:ring-teal-200"
                  }`}
              />
              {errors.address && (
                <p className="text-red-500 text-xs mt-1">{errors.address}</p>
              )}
            </div>

            <div>
              <label htmlFor="district" className="block text-sm font-medium text-gray-700 mb-1">
                District <span className="text-red-500">*</span>
              </label>
              <select
                id="district"
                name="district"
                value={formData.district}
                onChange={handleInputChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                  ${errors.district
                    ? "border-red-500 focus:ring-red-200"
                    : "border-gray-300 focus:ring-teal-200"
                  }`}
              >
                <option value="">Select District</option>
                {districts.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
              {errors.district && (
                <p className="text-red-500 text-xs mt-1">{errors.district}</p>
              )}
            </div>

            {/* Role-specific fields */}
            {formData.role === 'buyer' && (
              <div>
                <label htmlFor="shopName" className="block text-sm font-medium text-gray-700 mb-1">
                  Shop Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="shopName"
                  name="shopName"
                  value={formData.shopName}
                  onChange={handleInputChange}
                  placeholder="Your Shop Name"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                    ${errors.shopName
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:ring-teal-200"
                    }`}
                />
                {errors.shopName && (
                  <p className="text-red-500 text-xs mt-1">{errors.shopName}</p>
                )}
              </div>
            )}

            {formData.role === 'driver' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="licenseNumber" className="block text-sm font-medium text-gray-700 mb-1">
                    License Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="licenseNumber"
                    name="licenseNumber"
                    value={formData.licenseNumber}
                    onChange={handleInputChange}
                    placeholder="B1234567"
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                      ${errors.licenseNumber
                        ? "border-red-500 focus:ring-red-200"
                        : "border-gray-300 focus:ring-teal-200"
                      }`}
                  />
                  {errors.licenseNumber && (
                    <p className="text-red-500 text-xs mt-1">{errors.licenseNumber}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="vehicleType" className="block text-sm font-medium text-gray-700 mb-1">
                      Vehicle Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="vehicleType"
                      name="vehicleType"
                      value={formData.vehicleType}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                        ${errors.vehicleType
                          ? "border-red-500 focus:ring-red-200"
                          : "border-gray-300 focus:ring-teal-200"
                        }`}
                    >
                      <option value="">Select Vehicle Type</option>
                      <option value="Tuk-Tuk">Tuk-Tuk</option>
                      <option value="Small Truck">Small Truck</option>
                      <option value="Pickup Van">Pickup Van</option>
                      <option value="Lorry/Truck">Lorry/Truck</option>
                    </select>
                    {errors.vehicleType && (
                      <p className="text-red-500 text-xs mt-1">{errors.vehicleType}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="numberPlate" className="block text-sm font-medium text-gray-700 mb-1">
                      Number Plate <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="numberPlate"
                      name="numberPlate"
                      value={formData.numberPlate}
                      onChange={handleInputChange}
                      placeholder="ABC-1234"
                      className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                        ${errors.numberPlate
                          ? "border-red-500 focus:ring-red-200"
                          : "border-gray-300 focus:ring-teal-200"
                        }`}
                    />
                    {errors.numberPlate && (
                      <p className="text-red-500 text-xs mt-1">{errors.numberPlate}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Password fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                    ${errors.password
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:ring-teal-200"
                    }`}
                />
                {errors.password && (
                  <p className="text-red-500 text-xs mt-1">{errors.password}</p>
                )}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all
                    ${errors.confirmPassword
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:ring-teal-200"
                    }`}
                />
                {errors.confirmPassword && (
                  <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-medium py-2.5 px-4 rounded-lg 
              transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-300"
            >
              {loading ? (
                <>
                  <span className="inline-block animate-spin mr-2">⏳</span>
                  {(files.profilePicture || files.shopPictures.length > 0 || files.farmPictures.length > 0 || files.vehiclePictures.length > 0) 
                    ? 'Creating Account & Uploading Images...' 
                    : 'Creating Account...'}
                </>
              ) : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <a
                href="/login"
                className="font-medium text-teal-600 hover:text-teal-800 hover:underline"
              >
                Sign in here
              </a>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
