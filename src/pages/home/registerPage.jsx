import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import logoImg from '/Logo.png';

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
  }

  async function handleSubmit(e) {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Prepare the payload based on role
      const payload = {
        email: formData.email,
        name: formData.name,
        nic: formData.nic,
        phone: formData.phone,
        address: formData.address,
        district: formData.district,
        password: formData.password,
        role: formData.role
      };

      // Add role-specific data
      if (formData.role === 'buyer') {
        payload.shopName = formData.shopName;
      }

      if (formData.role === 'driver') {
        payload.licenseNumber = formData.licenseNumber;
        payload.vehicleType = formData.vehicleType;
        payload.numberPlate = formData.numberPlate;
      }

      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/users`, payload);

      if (response.data.success) {
        toast.success('Registration successful! You can now login.');
        // Redirect to login page
        window.location.href = '/login';
      } else {
        toast.error(response.data.message || 'Registration failed');
      }

    } catch (error) {
      console.error('Registration error:', error);
      
      if (error.response) {
        const errorData = error.response.data;
        const errorMessage = errorData.message || `Server error: ${error.response.status}`;
        toast.error(errorMessage);
      } else if (error.request) {
        toast.error('Unable to connect to server. Please check if the server is running.');
      } else {
        toast.error('An unexpected error occurred. Please try again.');
      }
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
              {loading ? 'Creating Account...' : 'Create Account'}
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
