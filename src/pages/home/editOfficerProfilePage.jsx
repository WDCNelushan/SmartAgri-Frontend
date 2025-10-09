// pages/EditOfficerProfile.jsx

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const districts = [
  "Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya", "Galle",
  "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar", "Vavuniya", "Mullaitivu", "Batticaloa",
  "Ampara", "Trincomalee", "Kurunegala", "Puttalam", "Anuradhapura", "Polonnaruwa",
  "Badulla", "Monaragala", "Ratnapura", "Kegalle"
];

export default function EditOfficerProfile() {
  const { user: currentUser, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    name: '',
    nic: '',
    phone: '',
    district: '', // Will be empty for admin
    role: '',
    profilePic: '' // Consistent with backend field name
  });

  const [profilePictureFile, setProfilePictureFile] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState('');
  const [errors, setErrors] = useState({});

  // Fetch profile on mount
  useEffect(() => {
    if (!currentUser) {
      toast.error('User not logged in');
      return setTimeout(() => (window.location.href = '/login'), 1500);
    }

    if (!['agriOfficer', 'admin'].includes(currentUser.role)) {
      toast.error('Access denied. This page is for officers only.');
      return setTimeout(() => (window.location.href = '/profile'), 1500);
    }

    fetchProfile();
  }, [currentUser]);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/users/${currentUser.id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const { success, user } = response.data;

      if (success && user) {
        console.log("Fetched user data:", user); // Debug log

        setFormData({
          email: user.email,
          name: user.name || '',
          nic: user.nic || '',
          phone: user.phone || '',
          district: user.district || '',
          role: user.role,
          profilePic: user.profilePic?.trim() || ''
        });
      } else {
        toast.error('Failed to load officer profile');
      }
    } catch (error) {
      console.error('Fetch officer error:', error);
      if (error.response?.status === 401) {
        toast.error('Session expired. Please log in again.');
        logout();
      } else {
        toast.error('Could not connect to server');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors(prev => ({ ...prev, profilePic: 'Please select an image file' }));
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, profilePic: 'Image size should be less than 5MB' }));
      toast.error('Image size should be less than 5MB');
      return;
    }
    setProfilePictureFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setProfilePicturePreview(e.target.result);
    reader.readAsDataURL(file);
    setErrors(prev => ({ ...prev, profilePic: '' }));
  };

  const removeProfilePicture = () => {
    setProfilePictureFile(null);
    setProfilePicturePreview('');
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name) newErrors.name = 'Name is required';
    else if (!/^[a-zA-Z\s]+$/.test(formData.name))
      newErrors.name = 'Name can only contain letters and spaces';

    if (!formData.nic) newErrors.nic = 'NIC is required';
    else if (!/^[0-9]{9}[vV]$|^[0-9]{12}$/.test(formData.nic))
      newErrors.nic = 'Please provide a valid NIC number';

    if (!formData.phone) newErrors.phone = 'Phone number is required';
    else if (!/^07[0123456789]\d{7}$/.test(formData.phone))
      newErrors.phone = 'Please provide a valid phone number';

    if (formData.role === 'agriOfficer') {
      if (!formData.district)
        newErrors.district = 'District is required for Agri Officers';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);

    try {
      let payload;
      let headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };

      if (profilePictureFile) {
        payload = new FormData();
        payload.append('name', formData.name);
        payload.append('nic', formData.nic);
        payload.append('phone', formData.phone);

        if (formData.role === 'agriOfficer' && formData.district) {
          payload.append('district', formData.district);
        }

        payload.append('profilePicture', profilePictureFile); // Must match multer key
        headers['Content-Type'] = 'multipart/form-data';
      } else {
        payload = {
          name: formData.name,
          nic: formData.nic,
          phone: formData.phone,
          profilePic: formData.profilePic
        };

        if (formData.role === 'agriOfficer' && formData.district) {
          payload.district = formData.district;
        }
      }

      const response = await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/api/officers/profile`,
        payload,
        { headers }
      );

      if (response.data.success) {
        toast.success('Officer profile updated successfully!');
        setTimeout(() => window.location.href = '/profile', 1000);
      } else {
        toast.error(response.data.message || 'Update failed');
      }
    } catch (error) {
      console.error('Officer update error:', error);
      const msg = error.response?.data?.message || 'Could not save changes';
      toast.error(`${msg}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <p className="text-teal-700 font-medium">Loading officer profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-green-50 to-emerald-50">
      {/* Main Content - Centered */}
      <main className="flex items-center justify-center px-4 py-8 min-h-[calc(100vh-64px)]">
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 max-w-2xl w-full animate-fadeIn">

          <h1 className="text-2xl font-bold text-center text-gray-900 mb-6">Edit Officer Profile</h1>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Full Name & Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-200 ${
                    errors.name ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                />
              </div>
            </div>

            {/* NIC & Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* NIC Number */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  NIC Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nic"
                  value={formData.nic}
                  disabled // ← This disables editing
                  onChange={handleInputChange} // Can remove if not needed
                  placeholder="123456789V or 200012345678"
                  className={`w-full px-4 py-2 border rounded-lg ${
                    errors.nic ? "border-red-500" : "border-gray-300"
                  } bg-gray-100 cursor-not-allowed`} // Visual feedback
                />
                {errors.nic && <p className="text-red-500 text-xs mt-1">{errors.nic}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="0701234567"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-200 ${
                    errors.phone ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>
            </div>

            {/* District (Conditional) */}
            {formData.role === 'agriOfficer' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  District <span className="text-red-500">*</span>
                </label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-200 ${
                    errors.district ? "border-red-500" : "border-gray-300"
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

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
              <input
                type="text"
                value={formData.role === 'agriOfficer' ? 'Agri Officer' : 'Admin'}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
              />
            </div>

            {/* Profile Picture */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Profile Picture</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleProfilePictureChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
              />
              {errors.profilePic && <p className="text-red-500 text-xs mt-1">{errors.profilePic}</p>}

              <div className="mt-2 inline-block relative">
                <img
                  src={
                    profilePicturePreview ||
                    formData.profilePic ||
                    'https://uxwing.com/wp-content/themes/uxwing/download/peoples-avatars/user-profile-icon.png'
                  }
                  alt="Profile Preview"
                  className="w-20 h-20 object-cover rounded-full border border-gray-300"
                  onError={(e) => {
                    e.target.src =
                      'https://uxwing.com/wp-content/themes/uxwing/download/peoples-avatars/user-profile-icon.png';
                  }}
                />
                {profilePicturePreview && (
                  <button
                    type="button"
                    onClick={removeProfilePicture}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 w-6 h-6 flex items-center justify-center hover:bg-red-600"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-3 justify-end pt-6">
              <button
                type="button"
                onClick={() => window.history.back()}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white rounded-lg transition-colors"
              >
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}