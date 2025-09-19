// pages/ProfilePage.jsx

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import Header from '../../components/header';
import Footer from '../../components/footer';

export default function ProfilePage() {
  const { user: currentUser, logout } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    if (!currentUser?.id) {
      toast.error('User not logged in');
      return setTimeout(() => window.location.href = '/login', 1500);
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No token found');

      const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/users/${currentUser.id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const { success, user, message } = response.data;

      if (success && user) {
        setProfileData(user);
      } else {
        toast.error(message || 'Failed to load profile');
      }
    } catch (error) {
      console.error('Profile fetch error:', error);

      if (error.response?.status === 401) {
        toast.error('Session expired. Logging out...');
        logout();
      } else if (error.response?.status === 403) {
        toast.error('Access denied: You cannot view this profile');
      } else if (error.response?.status === 404) {
        toast.error('User not found');
      } else {
        toast.error('Could not connect to server');
      }
    } finally {
      setLoading(false);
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
      <Header/>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg p-8">
          {/* Profile Header */}
          <div className="flex flex-col md:flex-row gap-8 mb-8">
            <div className="flex-shrink-0 text-center">
              <img
                src={profileData.profilePic || 'https://via.placeholder.com/120x120?text=User'}
                alt="Profile"
                className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-teal-200"
              />
              <h2 className="mt-4 text-2xl font-bold text-gray-900">{profileData.name}</h2>
              <p className={`capitalize font-medium ${
                ['farmer', 'buyer', 'driver'].includes(profileData.role)
                  ? 'text-teal-600'
                  : profileData.role === 'agriOfficer'
                    ? 'text-blue-600'
                    : 'text-red-600'
                }`}
              >
                {profileData.role.replace('agriOfficer', 'Agri Officer')}
              </p>
            </div>

            <div className="flex-grow space-y-4 mt-6 md:mt-0">
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <p className="text-gray-900">{profileData.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Phone</label>
                <p className="text-gray-900">{profileData.phone}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Address</label>
                <p className="text-gray-900">{profileData.address}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">District</label>
                <p className="text-gray-900">{profileData.district}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">NIC</label>
                <p className="text-gray-900">{profileData.nic}</p>
              </div>
            </div>
          </div>

          {/* Role-Specific Details */}
          {profileData.role === 'farmer' && profileData.farmerDetails && (
            <div className="border-t pt-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Farm Information</h3>
              <p><strong>Farm Name:</strong> {profileData.farmerDetails.farmName || 'Not set'}</p>
              <p><strong>Description:</strong> {profileData.farmerDetails.description || 'No description provided.'}</p>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700">Farm Pictures</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
                  {(profileData.farmerDetails.farmPictures || []).map((pic, idx) => (
                    <img key={idx} src={pic} alt={`Farm ${idx + 1}`} className="w-full h-24 object-cover rounded" />
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  profileData.farmerDetails.status === 'approved'
                    ? 'bg-green-100 text-green-800'
                    : profileData.farmerDetails.status === 'pending'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }`}>
                  Status: {profileData.farmerDetails.status?.charAt(0).toUpperCase() + profileData.farmerDetails.status?.slice(1)}
                </span>
              </div>
            </div>
          )}

          {profileData.role === 'buyer' && profileData.buyerDetails && (
            <div className="border-t pt-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Shop Information</h3>
              <p><strong>Shop Name:</strong> {profileData.buyerDetails.shopName || 'Not set'}</p>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700">Shop Pictures</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
                  {(profileData.buyerDetails.shopPictures || []).map((pic, idx) => (
                    <img key={idx} src={pic} alt={`Shop ${idx + 1}`} className="w-full h-24 object-cover rounded" />
                  ))}
                </div>
              </div>
            </div>
          )}

          {profileData.role === 'driver' && profileData.driverDetails && (
            <div className="border-t pt-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Vehicle Information</h3>
              <p><strong>License Number:</strong> {profileData.driverDetails.licenseNumber}</p>
              <p><strong>Vehicle Type:</strong> {profileData.driverDetails.vehicles?.[0]?.vehicleType}</p>
              <p><strong>Number Plate:</strong> {profileData.driverDetails.vehicles?.[0]?.numberPlate}</p>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700">Vehicle Pictures</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-2">
                  {(profileData.driverDetails.vehicles?.[0]?.vehiclePictues || []).map((pic, idx) => (
                    <img key={idx} src={pic} alt={`Vehicle ${idx + 1}`} className="w-full h-24 object-cover rounded" />
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  profileData.driverDetails.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {profileData.driverDetails.isAvailable ? 'Available for Delivery' : 'Not Available'}
                </span>
              </div>
            </div>
          )}

          {profileData.role === 'agriOfficer' && (
            <div className="border-t pt-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Agri Officer Details</h3>
              <p><strong>District Assigned:</strong> {profileData.district}</p>
              <p><strong>Status:</strong> Active</p>
              <p><strong>Role:</strong> Field Verifier & Awareness Manager</p>
              <div className="mt-4">
                <p className="text-sm text-gray-600">
                  You are responsible for verifying farmers in your district and managing educational content.
                </p>
              </div>
            </div>
          )}

          {profileData.role === 'admin' && (
            <div className="border-t pt-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Administrator Access</h3>
              <p><strong>Permissions:</strong> Full system control</p>
              <p><strong>Responsibilities:</strong> User management, deactivation, report generation</p>
              <div className="mt-4">
                <p className="text-sm text-gray-600">
                  You have complete access to all system functions including user verification, account blocking, and audit logs.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Edit Button */}
        <div className="mt-6 text-center">
          <a
            href="/profile/edit"
            className="inline-block bg-teal-600 hover:bg-teal-700 text-white py-2 px-6 rounded-lg transition-colors"
          >
            Edit Profile
          </a>
        </div>
      </main>

      <Footer/>
    </div>
  );
}