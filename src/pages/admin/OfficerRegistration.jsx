<<<<<<< HEAD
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
    profilePic: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const payload = {
        email: formData.email,
        name: formData.name,
        nic: formData.nic,
        phone: formData.phone,
        password: formData.password,
        role: formData.role,
        profilePic: formData.profilePic || null
      };

      // Only include district if agriOfficer
      if (formData.role === 'agriOfficer' && formData.district) {
        payload.district = formData.district;
      }

      const token = localStorage.getItem('token');
      const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/officers`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (res.data.success) {
        toast.success(`${res.data.officer.role === 'agriOfficer' ? 'Agri Officer' : 'Admin'} registered successfully!`);
        // Reset form
        setFormData({
          email: '',
          name: '',
          nic: '',
          phone: '',
          district: '',
          password: '',
          confirmPassword: '',
          role: 'agriOfficer',
          profilePic: ''
        });
      } else {
        toast.error(res.data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Officer registration error:', error);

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

        {/* Profile Picture URL */}
        <div>
          <label htmlFor="profilePic" className="block text-sm font-medium text-gray-700 mb-1">
            Profile Picture
          </label>
          <input
            type="url"
            id="profilePic"
            name="profilePic"
            value={formData.profilePic}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-200"
          />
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
=======
export default function OfficerRegistration() {
    return (
        <div className="bg-gray-100 p-6 rounded">
            <h1 className="text-2xl font-bold mb-4">Overview</h1>
            <p className="text-gray-600">Here you can find an overview of your admin's performance.</p>
        </div>
    );
>>>>>>> feature/crop_management/Asuzon
}