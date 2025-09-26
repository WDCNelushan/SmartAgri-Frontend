// pages/EditProfilePage.jsx

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { getUserProfilePictureUrl } from '../../utils/azureBackendForUsersApi';

export default function EditProfilePage() {
  const { user: currentUser, logout } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  // Load current user data on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No token');

        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/users/${currentUser.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data.success && res.data.user) {
          setProfileData(res.data.user);
        } else {
          toast.error(res.data.message || 'Failed to load profile');
          window.location.href = '/profile'; // Redirect back
        }
      } catch (error) {
        if (error.response?.status === 401) {
          toast.error('Session expired. Please log in again.');
          logout();
        } else {
          toast.error('Could not load profile data');
          window.location.href = '/profile';
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [currentUser.id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRoleDetailsChange = (section, field, value) => {
    setProfileData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleArrayChange = (section, field, index, value) => {
    const updated = [...(profileData[section]?.[field] || [])];
    updated[index] = value;
    setProfileData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: updated
      }
    }));
  };

  const addNewImage = (section, field) => {
    setProfileData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: [...(prev[section][field] || []), '']
      }
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!profileData.name?.trim()) {
      newErrors.name = 'Name is required';
    } else if (!/^[a-zA-Z\s]+$/.test(profileData.name)) {
      newErrors.name = 'Name can only contain letters and spaces';
    }

    if (!profileData.phone?.match(/^07[0123456789]\d{7}$/)) {
      newErrors.phone = 'Enter valid Sri Lankan phone number';
    }

    if (profileData.nic && !/^[0-9]{9}[vV]$|^[0-9]{12}$/.test(profileData.nic)) {
      newErrors.nic = 'Please provide a valid NIC';
    }

    if (profileData.role === 'buyer' && !profileData.buyerDetails?.shopName?.trim()) {
      newErrors.shopName = 'Shop name is required';
    } else if (profileData.role === 'buyer' && profileData.buyerDetails?.shopName && !/^[A-Za-z\s]+$/.test(profileData.buyerDetails.shopName)) {
      newErrors.shopName = 'Shop name can only contain letters and spaces';
    }

    if (profileData.role === 'driver') {
      if (!profileData.driverDetails?.licenseNumber?.trim()) {
        newErrors.licenseNumber = 'License number is required';
      }
      if (!profileData.driverDetails?.vehicles?.[0]?.vehicleType) {
        newErrors.vehicleType = 'Vehicle type is required';
      }
      if (!profileData.driverDetails?.vehicles?.[0]?.numberPlate?.match(/^[A-Z]{2,3}-\d{4}$/)) {
        newErrors.numberPlate = 'Number plate must be in format XX-0000';
      }
    }

    if (profileData.role === 'farmer' && (!profileData.farmerDetails?.farmPictures?.length || !profileData.farmerDetails.farmPictures.some(pic => pic))) {
      newErrors.farmPictures = 'At least one farm picture is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const token = localStorage.getItem('token');
      const updatePayload = {
        name: profileData.name,
        nic: profileData.nic,
        phone: profileData.phone,
        profilePic: profileData.profilePic,
      };

      // Add role-specific fields
      if (profileData.role === 'buyer') {
        updatePayload.shopName = profileData.buyerDetails?.shopName || '';
        updatePayload.shopPictures = profileData.buyerDetails?.shopPictures || [];
      }

      if (profileData.role === 'farmer') {
        updatePayload.farmPictures = profileData.farmerDetails?.farmPictures || [];
      }

      if (profileData.role === 'driver') {
        updatePayload.licenseNumber = profileData.driverDetails?.licenseNumber || '';
        updatePayload.vehicleType = profileData.driverDetails?.vehicles?.[0]?.vehicleType || '';
        updatePayload.numberPlate = profileData.driverDetails?.vehicles?.[0]?.numberPlate || '';
        updatePayload.vehiclePictures = profileData.driverDetails?.vehicles?.[0]?.vehiclePictues || [];
      }

      const res = await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/users/profile`, updatePayload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        toast.success('Profile updated successfully!');
        
        // Update Auth Context
        const updatedUser = res.data.user;
        localStorage.setItem('user', JSON.stringify(updatedUser));
        
        // Redirect to view profile
        setTimeout(() => {
          window.location.href = '/profile';
        }, 1000);
      } else {
        toast.error(res.data.message || 'Update failed');
      }
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error('Session expired. Logging out...');
        logout();
      } else {
        toast.error(error.response?.data?.message || 'Failed to update profile');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <p className="text-teal-700 font-medium">Loading profile...</p>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <p className="text-red-600">Profile could not be loaded.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-green-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-teal-700">Edit Profile</h1>
          <button
            onClick={() => window.history.back()}
            className="text-teal-600 hover:text-teal-800"
          >
            ← Back
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Personal Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <input
                type="text"
                name="name"
                value={profileData.name}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.name ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
                }`}
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Phone Number</label>
              <input
                type="text"
                name="phone"
                value={profileData.phone}
                onChange={handleChange}
                placeholder="07XXXXXXXX"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.phone ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
                }`}
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">NIC Number</label>
              <input
                type="text"
                name="nic"
                value={profileData.nic || ''}
                onChange={handleChange}
                placeholder="98XXXXXXXV or 12-digit"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                  errors.nic ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
                }`}
              />
              {errors.nic && <p className="text-red-500 text-xs mt-1">{errors.nic}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Profile Picture</label>
              <div className="flex items-center space-x-4">
                <img
                  src={getUserProfilePictureUrl(profileData)}
                  alt="Current Profile"
                  className="w-16 h-16 rounded-full object-cover border border-gray-300"
                  onError={(e) => {
                    e.target.src = '/images/default-profile.png';
                  }}
                />
                <div className="flex-1">
                  <input
                    type="url"
                    name="profilePic"
                    value={profileData.profilePic || ''}
                    onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-200"
                  />
                  <p className="text-xs text-gray-500 mt-1">Enter a URL for your profile picture or leave empty for default</p>
                </div>
              </div>
            </div>
          </div>

          {/* Role-Specific Fields */}
          {profileData.role === 'buyer' && (
            <div className="border-t pt-6 mb-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Shop Details</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Shop Name</label>
                  <input
                    type="text"
                    value={profileData.buyerDetails?.shopName || ''}
                    onChange={(e) => handleRoleDetailsChange('buyerDetails', 'shopName', e.target.value)}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.shopName ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
                    }`}
                  />
                  {errors.shopName && <p className="text-red-500 text-xs mt-1">{errors.shopName}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Shop Pictures</label>
                  {(profileData.buyerDetails?.shopPictures || []).map((pic, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <input
                        type="url"
                        value={pic || ''}
                        onChange={(e) => handleArrayChange('buyerDetails', 'shopPictures', idx, e.target.value)}
                        placeholder="Shop image URL"
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addNewImage('buyerDetails', 'shopPictures')}
                    className="text-sm text-teal-600 hover:text-teal-800"
                  >
                    + Add Another Image
                  </button>
                </div>
              </div>
            </div>
          )}

          {profileData.role === 'farmer' && (
            <div className="border-t pt-6 mb-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Farm Details</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700">Farm Pictures</label>
                {(profileData.farmerDetails?.farmPictures || []).map((pic, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input
                      type="url"
                      value={pic || ''}
                      onChange={(e) => handleArrayChange('farmerDetails', 'farmPictures', idx, e.target.value)}
                      placeholder="Farm image URL"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addNewImage('farmerDetails', 'farmPictures')}
                  className="text-sm text-teal-600 hover:text-teal-800"
                >
                  + Add Another Image
                </button>
                {errors.farmPictures && <p className="text-red-500 text-xs mt-1">{errors.farmPictures}</p>}
              </div>
            </div>
          )}

          {profileData.role === 'driver' && (
            <div className="border-t pt-6 mb-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Driver & Vehicle Details</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">License Number</label>
                  <input
                    type="text"
                    value={profileData.driverDetails?.licenseNumber || ''}
                    onChange={(e) => handleRoleDetailsChange('driverDetails', 'licenseNumber', e.target.value)}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.licenseNumber ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
                    }`}
                  />
                  {errors.licenseNumber && <p className="text-red-500 text-xs mt-1">{errors.licenseNumber}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Vehicle Type</label>
                  <select
                    value={profileData.driverDetails?.vehicles?.[0]?.vehicleType || ''}
                    onChange={(e) => handleRoleDetailsChange('driverDetails', 'vehicles', [{ ...profileData.driverDetails.vehicles[0], vehicleType: e.target.value }])}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.vehicleType ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
                    }`}
                  >
                    <option value="">Select Vehicle Type</option>
                    <option value="Tuk-Tuk">Tuk-Tuk</option>
                    <option value="Small Truck">Small Truck</option>
                    <option value="Pickup Van">Pickup Van</option>
                    <option value="Lorry/Truck">Lorry/Truck</option>
                  </select>
                  {errors.vehicleType && <p className="text-red-500 text-xs mt-1">{errors.vehicleType}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Number Plate</label>
                  <input
                    type="text"
                    value={profileData.driverDetails?.vehicles?.[0]?.numberPlate || ''}
                    onChange={(e) => handleRoleDetailsChange('driverDetails', 'vehicles', [{ ...profileData.driverDetails.vehicles[0], numberPlate: e.target.value }])}
                    placeholder="AB-1234"
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.numberPlate ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-teal-200'
                    }`}
                  />
                  {errors.numberPlate && <p className="text-red-500 text-xs mt-1">{errors.numberPlate}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Vehicle Pictures</label>
                  {(profileData.driverDetails?.vehicles?.[0]?.vehiclePictues || []).map((pic, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <input
                        type="url"
                        value={pic || ''}
                        onChange={(e) => {
                          const updated = [...(profileData.driverDetails.vehicles[0].vehiclePictues || [])];
                          updated[idx] = e.target.value;
                          handleRoleDetailsChange('driverDetails', 'vehicles', [{
                            ...profileData.driverDetails.vehicles[0],
                            vehiclePictues: updated
                          }]);
                        }}
                        placeholder="Vehicle image URL"
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const updated = [...(profileData.driverDetails.vehicles[0].vehiclePictues || []), ''];
                      handleRoleDetailsChange('driverDetails', 'vehicles', [{
                        ...profileData.driverDetails.vehicles[0],
                        vehiclePictues: updated
                      }]);
                    }}
                    className="text-sm text-teal-600 hover:text-teal-800"
                  >
                    + Add Another Image
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              type="submit"
              className="bg-teal-600 hover:bg-teal-700 text-white py-2 px-6 rounded-lg transition-colors"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={() => window.history.back()}
              className="border border-gray-300 hover:bg-gray-50 py-2 px-6 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}