import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import logoImg from '/Logo.png';
import { FaEye, FaEyeSlash } from 'react-icons/fa'; 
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
    shopName: '',
    licenseNumber: '',
    vehicleType: '',
    numberPlate: '',
    profilePic: ''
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
  
  // Password visibility state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function validateForm() {
    const newErrors = {};

    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = 'Please enter a valid email address';

    if (!formData.name) newErrors.name = 'Name is required';
    else if (!/^[a-zA-Z\s]+$/.test(formData.name))
      newErrors.name = 'Name can only contain letters and spaces';

    if (!formData.nic) newErrors.nic = 'NIC is required';
    else if (!/^[0-9]{9}[vV]$|^[0-9]{12}$/.test(formData.nic))
      newErrors.nic = 'Please provide a valid NIC number';

    if (!formData.phone) newErrors.phone = 'Phone number is required';
    else if (!/^07[01245678][0-9]{7}$/.test(formData.phone))
      newErrors.phone = 'Please provide a valid phone number (e.g., 0701234567)';

    if (!formData.address) newErrors.address = 'Address is required';
    if (!formData.district) newErrors.district = 'District is required';

    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6)
      newErrors.password = 'Password must be at least 6 characters';

    if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';

    if (!formData.role) newErrors.role = 'Please select a role';

    if (formData.role === 'buyer' && !formData.shopName)
      newErrors.shopName = 'Shop name is required for buyers';

    if (formData.role === 'driver') {
      if (!formData.licenseNumber) newErrors.licenseNumber = 'License number is required';
      if (!formData.vehicleType) newErrors.vehicleType = 'Vehicle type is required';
      if (!formData.numberPlate) newErrors.numberPlate = 'Number plate is required';
      else if (!/^[A-Z]{2,3}-\d{4}$/.test(formData.numberPlate.toUpperCase()))
        newErrors.numberPlate = 'Number plate must be in format XX-0000';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleInputChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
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
      const newPreviews = [];
      selectedFiles.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          newPreviews[index] = e.target.result;
          if (newPreviews.length === selectedFiles.length) {
            setPreviews(prev => ({ ...prev, [fileType]: newPreviews }));
          }
        };
        reader.readAsDataURL(file);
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
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) return;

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
        role: formData.role,
        profilePic: formData.profilePic
      };
      
      console.log(`[DEBUG] Form submission - Current files state:`, files);
      console.log(`[DEBUG] Profile picture file:`, files.profilePicture);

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
      const message = error.message || 'Registration failed. Please try again.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-green-50">
      <main className="flex items-center justify-center min-h-screen p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-4xl">
          <div className="text-center mb-6">
            <img src={logoImg} alt="SmartAgri Logo" className="h-12 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800">Create Your Account</h2>
            <p className="text-gray-600">Join SmartAgri community today</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter your full name"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter your email"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="nic" className="block text-sm font-medium text-gray-700 mb-1">
                  NIC Number *
                </label>
                <input
                  type="text"
                  id="nic"
                  name="nic"
                  value={formData.nic}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    errors.nic ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter your NIC number"
                />
                {errors.nic && <p className="text-red-500 text-xs mt-1">{errors.nic}</p>}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                    errors.phone ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="07XXXXXXXX"
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                Address *
              </label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                rows="3"
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.address ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter your address"
              />
              {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
            </div>

            <div>
              <label htmlFor="district" className="block text-sm font-medium text-gray-700 mb-1">
                District *
              </label>
              <select
                id="district"
                name="district"
                value={formData.district}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.district ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select District</option>
                {districts.map(district => (
                  <option key={district} value={district}>{district}</option>
                ))}
              </select>
              {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district}</p>}
            </div>

            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                Role *
              </label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.role ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="farmer">Farmer</option>
                <option value="buyer">Buyer</option>
                <option value="driver">Driver</option>
              </select>
              {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role}</p>}
            </div>

            {/* Profile Picture Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Profile Picture
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, 'profilePicture')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              {errors.profilePicture && <p className="text-red-500 text-xs mt-1">{errors.profilePicture}</p>}
              
              {previews.profilePicture && (
                <div className="mt-2 relative inline-block">
                  <img 
                    src={previews.profilePicture} 
                    alt="Profile preview" 
                    className="w-20 h-20 object-cover rounded-full border"
                  />
                  <button
                    type="button"
                    onClick={() => removeFile('profilePicture')}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>

            {/* Role-specific fields */}
            {formData.role === 'buyer' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="shopName" className="block text-sm font-medium text-gray-700 mb-1">
                    Shop Name *
                  </label>
                  <input
                    type="text"
                    id="shopName"
                    name="shopName"
                    value={formData.shopName}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                      errors.shopName ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter your shop name"
                  />
                  {errors.shopName && <p className="text-red-500 text-xs mt-1">{errors.shopName}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Shop Pictures
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleFileChange(e, 'shopPictures')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {errors.shopPictures && <p className="text-red-500 text-xs mt-1">{errors.shopPictures}</p>}
                  
                  {previews.shopPictures.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {previews.shopPictures.map((preview, index) => (
                        <div key={index} className="relative">
                          <img 
                            src={preview} 
                            alt={`Shop ${index + 1}`} 
                            className="w-20 h-20 object-cover rounded border"
                          />
                          <button
                            type="button"
                            onClick={() => removeFile('shopPictures', index)}
                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {formData.role === 'farmer' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Farm Pictures
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleFileChange(e, 'farmPictures')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                {errors.farmPictures && <p className="text-red-500 text-xs mt-1">{errors.farmPictures}</p>}
                
                {previews.farmPictures.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {previews.farmPictures.map((preview, index) => (
                      <div key={index} className="relative">
                        <img 
                          src={preview} 
                          alt={`Farm ${index + 1}`} 
                          className="w-20 h-20 object-cover rounded border"
                        />
                        <button
                          type="button"
                          onClick={() => removeFile('farmPictures', index)}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {formData.role === 'driver' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="licenseNumber" className="block text-sm font-medium text-gray-700 mb-1">
                      License Number *
                    </label>
                    <input
                      type="text"
                      id="licenseNumber"
                      name="licenseNumber"
                      value={formData.licenseNumber}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                        errors.licenseNumber ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Enter license number"
                    />
                    {errors.licenseNumber && <p className="text-red-500 text-xs mt-1">{errors.licenseNumber}</p>}
                  </div>

                  <div>
                    <label htmlFor="vehicleType" className="block text-sm font-medium text-gray-700 mb-1">
                      Vehicle Type *
                    </label>
                    <select
                      id="vehicleType"
                      name="vehicleType"
                      value={formData.vehicleType}
                      onChange={handleInputChange}
                      className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                        errors.vehicleType ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Select Vehicle Type</option>
                      <option value="truck">Truck</option>
                      <option value="van">Van</option>
                      <option value="pickup">Pickup Truck</option>
                      <option value="lorry">Lorry</option>
                    </select>
                    {errors.vehicleType && <p className="text-red-500 text-xs mt-1">{errors.vehicleType}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="numberPlate" className="block text-sm font-medium text-gray-700 mb-1">
                    Number Plate *
                  </label>
                  <input
                    type="text"
                    id="numberPlate"
                    name="numberPlate"
                    value={formData.numberPlate}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                      errors.numberPlate ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="XX-0000"
                  />
                  {errors.numberPlate && <p className="text-red-500 text-xs mt-1">{errors.numberPlate}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Vehicle Pictures
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleFileChange(e, 'vehiclePictures')}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  {errors.vehiclePictures && <p className="text-red-500 text-xs mt-1">{errors.vehiclePictures}</p>}
                  
                  {previews.vehiclePictures.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {previews.vehiclePictures.map((preview, index) => (
                        <div key={index} className="relative">
                          <img 
                            src={preview} 
                            alt={`Vehicle ${index + 1}`} 
                            className="w-20 h-20 object-cover rounded border"
                          />
                          <button
                            type="button"
                            onClick={() => removeFile('vehiclePictures', index)}
                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 pr-10 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                      errors.password ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? <FaEyeSlash className="h-4 w-4 text-gray-400" /> : <FaEye className="h-4 w-4 text-gray-400" />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 pr-10 border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 ${
                      errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showConfirmPassword ? <FaEyeSlash className="h-4 w-4 text-gray-400" /> : <FaEye className="h-4 w-4 text-gray-400" />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="text-center mt-6">
            <p className="text-gray-600">
              Already have an account?{' '}
              <a href="/login" className="text-green-600 hover:text-green-500 font-medium">
                Sign in here
              </a>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}