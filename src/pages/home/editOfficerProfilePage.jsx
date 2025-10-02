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
    district: '',
    role: '',
    profilePic: ''
  });

  const [errors, setErrors] = useState({});
  const [profilePictureFile, setProfilePictureFile] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState('');

  useEffect(() => {
    
    if (!currentUser) {
      toast.error('User not logged in');
      return setTimeout(() => (window.location.href = '/login'), 1500);
    }

    // Block farmers/buyers/drivers from accessing this page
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

      const { success, officer } = response.data;

      if (success && officer) {
        setFormData({
          email: officer.email,
          name: officer.name || '',
          nic: officer.nic || '',
          phone: officer.phone || '',
          district: officer.district || '',
          role: officer.role,
          profilePic: officer.profilePic || ''
        });
      } else {
        toast.error('Failed to load officer profile');
      }
    } catch (error) {
      console.error('Fetch officer error:', error);
      toast.error('Could not connect to server');
      logout();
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
    if (file && file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024) {
      setProfilePictureFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => {
        setProfilePicturePreview(ev.target.result);
      };
      reader.readAsDataURL(file);
    } else {
      toast.error('Invalid image or file too large (>5MB)');
    }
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

    if (formData.role === 'agriOfficer' && !formData.district)
      newErrors.district = 'District is required for Agri Officers';
    else if (formData.role === 'admin' && formData.district)
      newErrors.district = 'Admin should not have a district assigned';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);

    try {
      const payload = {
        name: formData.name,
        nic: formData.nic,
        phone: formData.phone,
        profilePic: formData.profilePic,
        ...(formData.role === 'agriOfficer' ? { district: formData.district } : {})
      };

      const token = localStorage.getItem('token');
      const response = await axios.patch(`${import.meta.env.VITE_BACKEND_URL}/api/officers/profile`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        toast.success('Officer profile updated successfully!');
        window.location.href = '/profile';
      } else {
        toast.error(response.data.message || 'Update failed');
      }
    } catch (error) {
      console.error('Officer update error:', error);
      const msg = error.response?.data?.message || 'Could not save changes';
      toast.error(msg);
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
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50">
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Officer Profile</h1>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-2 border rounded-lg ${
                    errors.name ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">NIC Number *</label>
                <input
                  type="text"
                  name="nic"
                  value={formData.nic}
                  onChange={handleInputChange}
                  placeholder="123456789V or 200012345678"
                  className={`w-full px-4 py-2 border rounded-lg ${
                    errors.nic ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.nic && <p className="text-red-500 text-xs mt-1">{errors.nic}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="0701234567"
                  className={`w-full px-4 py-2 border rounded-lg ${
                    errors.phone ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>

              {formData.role === 'agriOfficer' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">District *</label>
                  <select
                    name="district"
                    value={formData.district}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2 border rounded-lg ${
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

              <div>
                <label className="block text-sm font-medium text-gray-700">Role</label>
                <input
                  type="text"
                  value={formData.role === 'agriOfficer' ? 'Agri Officer' : 'Admin'}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Profile Picture URL</label>
                <input
                  type="url"
                  name="profilePic"
                  value={formData.profilePic}
                  onChange={handleInputChange}
                  placeholder="https://example.com/image.jpg"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Change Profile Picture</label>
                {/* Show current profile picture if available and no new preview */}
                {formData.profilePic && !profilePicturePreview && (
                  <div className="mt-2">
                    <img src={formData.profilePic} alt="Current Profile" className="w-24 h-24 object-cover rounded-full border" />
                    <p className="text-xs text-gray-500 mt-1">Current profile picture</p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePictureChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 mt-2"
                />
                {profilePicturePreview && (
                  <div className="mt-2">
                    <img src={profilePicturePreview} alt="Profile Preview" className="w-24 h-24 object-cover rounded-full border" />
                    <p className="text-xs text-gray-500 mt-1">New profile picture preview</p>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-3 justify-end pt-6">
              <button
                type="button"
                onClick={() => window.history.back()}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg"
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