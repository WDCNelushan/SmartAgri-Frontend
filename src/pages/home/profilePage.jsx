// pages/profile/ProfilePage.jsx

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../utils/axiosConfig';
import { toast } from 'react-hot-toast';
import Header from '../../components/header';
import { getUserProfilePictureUrl } from '../../utils/azureBackendForUsersApi';
import { Link } from 'react-router-dom';
import { LogOut } from "lucide-react";

export default function ProfilePage() {
  const { user: currentUser, logout } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  
  // 🌟 Rating State
  const [rating, setRating] = useState(null);
  const [reviewCount, setReviewCount] = useState(0);

  useEffect(() => {
    fetchProfile();
  }, []);

  // After profile is loaded → fetch rating
  useEffect(() => {
    if (profileData) {
      fetchRating();
    }
  }, [profileData]);

  const fetchProfile = async () => {
    if (!currentUser?.id) {
      toast.error('User not logged in');
      return setTimeout(() => (window.location.href = '/login'), 1500);
    }

    try {
      const response = await apiClient.get(`/api/users/${currentUser.id}`);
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

  // Inside ProfilePage component
  const fetchRating = async () => {
    if (!profileData || !['farmer', 'driver'].includes(profileData.role)) {
      setRating(null);
      setReviewCount(0);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await apiClient.get(`/api/reviews/average/${profileData._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setRating(res.data.rating);           // Can be null if no reviews
        setReviewCount(res.data.reviewCount);
      } else {
        setRating(null);
        setReviewCount(0);
      }
    } catch (error) {
      console.error("Failed to fetch rating:", error);
      setRating(null);
      setReviewCount(0);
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

  // Determine role color for badge
  const getRoleColor = (role) => {
    switch (role) {
      case 'farmer': return 'bg-green-100 text-green-800';
      case 'buyer': return 'bg-blue-100 text-blue-800';
      case 'driver': return 'bg-purple-100 text-purple-800';
      case 'agriOfficer': return 'bg-indigo-100 text-indigo-800';
      case 'admin': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-red-100 text-red-800';
    }
  };

  return (
    <>
      {/* Main Profile Page */}
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-green-50 to-emerald-50">
        <Header />

        <main className="max-w-4xl mx-auto px-4 py-8">
          {/* Profile Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            
            {/* Green Horizontal Header Bar with Name & Role */}
            <div className="bg-gradient-to-r from-teal-600 to-green-600 p-4 text-white flex items-center gap-4">
              <h1 className="text-xl font-bold">{profileData.name}</h1>
              <span className={`inline-block capitalize px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(profileData.role)}`}>
                {profileData.role.replace('agriOfficer', 'Agri Officer')}
              </span>
            </div>

            {/* Main Content Below Header */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* Left Side: Profile Picture */}
              <div className="flex flex-col items-center md:items-start">
                <img
                  src={getUserProfilePictureUrl(profileData)}
                  alt="Profile"
                  className="w-50 h-50 rounded-full mx-auto object-cover border-4 border-teal-200"
                  onError={(e) => {
                    e.target.src = '/images/default-profile.png';
                  }}
                />

                {/* Availability - Only for Drivers */}
                {profileData.role === 'driver' && profileData.driverDetails && (
                  <div className="mt-5 ml-5 text-center md:text-left">
                    <p><strong>Availability:</strong>
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                        profileData.driverDetails.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {profileData.driverDetails.isAvailable ? 'Available' : 'Not Available'}
                      </span>
                    </p>
                  </div>
                )}
              </div>

              {/* Right Side: Details List */}
              <div className="md:col-span-2 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <div className="border border-gray-300 rounded-lg px-3 py-2 bg-gray-50">
                    {profileData.email}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <div className="border border-gray-300 rounded-lg px-3 py-2 bg-gray-50">
                    {profileData.phone}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">NIC</label>
                  <div className="border border-gray-300 rounded-lg px-3 py-2 bg-gray-50">
                    {profileData.nic}
                  </div>
                </div>

                {/* Address - Only for Farmer, Buyer, Driver */}
                {(profileData.role === 'farmer' || profileData.role === 'buyer' || profileData.role === 'driver') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Address</label>
                    <div className="border border-gray-300 rounded-lg px-3 py-2 bg-gray-50">
                      {profileData.address}
                    </div>
                  </div>
                )}

                {/* District - Only for Farmer, Buyer, Driver */}
                {(profileData.role === 'farmer' || profileData.role === 'buyer' || profileData.role === 'driver') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">District</label>
                    <div className="border border-gray-300 rounded-lg px-3 py-2 bg-gray-50">
                      {profileData.district}
                    </div>
                  </div>
                )}

                {/* License Number - Only for Driver */}
                {profileData.role === 'driver' && profileData.driverDetails?.licenseNumber && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">License Number</label>
                    <div className="border border-gray-300 rounded-lg px-3 py-2 bg-gray-50">
                      {profileData.driverDetails.licenseNumber}
                    </div>
                  </div>
                )}

                {/* Status - Only for Farmer */}
                {profileData.role === 'farmer' && profileData.farmerDetails?.status && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(profileData.farmerDetails.status)}`}>
                      {profileData.farmerDetails.status.charAt(0).toUpperCase() + profileData.farmerDetails.status.slice(1)}
                    </span>
                  </div>
                )}

                {/* Rating - Only for Farmer & Driver */}
                {(profileData.role === 'farmer' || profileData.role === 'driver') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Rating</label>
                    <div className="border border-gray-300 rounded-lg px-3 py-2 bg-gray-50">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <svg 
                            key={i} 
                            xmlns="http://www.w3.org/2000/svg" 
                            className={`h-5 w-5 ${i < Math.floor(rating || 0) ? 'text-yellow-400' : 'text-gray-300'}`} 
                            viewBox="0 0 20 20" 
                            fill="currentColor"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.652a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.652a1 1 0 00-1.175 0l-3.976 2.652c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.652c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                          </svg>
                        ))}
                        <span className="ml-2 text-gray-700">
                          {rating !== null 
                            ? `${rating}/5.0 (${reviewCount} review${reviewCount !== 1 ? 's' : ''})` 
                            : 'No reviews yet'
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Role-Specific Info Section */}
            <div className="px-6 pt-6 pb-4 border-t">
              {/* Farmer */}
              {profileData.role === 'farmer' && profileData.farmerDetails && (
                <>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Farm Information</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Farm Pictures</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {(profileData.farmerDetails.farmPictures || []).map((pic, idx) => (
                        <img key={idx} src={pic} alt={`Farm ${idx + 1}`} className="w-full h-24 object-cover rounded-lg shadow-sm" />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Buyer */}
              {profileData.role === 'buyer' && profileData.buyerDetails && (
                <>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Shop Information</h3>
                  <p><strong>Shop Name:</strong> {profileData.buyerDetails.shopName || 'Not set'}</p>
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Shop Pictures</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {(profileData.buyerDetails.shopPictures || []).map((pic, idx) => (
                        <img key={idx} src={pic} alt={`Shop ${idx + 1}`} className="w-full h-24 object-cover rounded-lg shadow-sm" />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Driver */}
              {profileData.role === 'driver' && profileData.driverDetails && (
                <>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Vehicle Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <p><strong>Vehicle Type:</strong> {profileData.driverDetails.vehicleType || 'N/A'}</p>
                    <p><strong>Number Plate:</strong> {profileData.driverDetails.numberPlate || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Vehicle Pictures</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {(profileData.driverDetails.vehiclePictures || []).map((pic, idx) => (
                        <img
                          key={idx}
                          src={pic}
                          alt={`Vehicle ${idx + 1}`}
                          className="w-full h-24 object-cover rounded-lg shadow-sm"
                          onError={(e) => {
                            e.target.src = '/images/placeholder-image.png';
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Agri Officer */}
              {profileData.role === 'agriOfficer' && (
                <div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Officer Information</h3>
                  <p><strong>District Assigned:</strong> {profileData.district}</p>
                </div>
              )}
            </div>

            {/* Edit, Change Password & Deactivate Buttons */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex flex-wrap gap-3 justify-end">

              {/* Edit Profile Button */}
              <Link
                to={
                  ['farmer', 'buyer', 'driver'].includes(profileData.role)
                    ? '/profile/edit-user'
                    : ['agriOfficer', 'admin'].includes(profileData.role)
                      ? '/profile/edit-officer'
                      : '/login'
                }
                className="inline-flex items-center bg-teal-600 hover:bg-teal-700 text-white text-sm py-2 px-4 rounded-lg transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit Profile
              </Link>

              {/* Change Password Button */}
              <Link
                to="/change-password"
                className="inline-flex items-center bg-gray-600 hover:bg-gray-700 text-white text-sm py-2 px-4 rounded-lg transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Change Password
              </Link>

              {/* Deactivate Account Button (Hidden for Admin) */}
              {['farmer', 'buyer', 'driver', 'agriOfficer', 'admin'].includes(profileData.role) && (
                <button
                  type="button"
                  onClick={() => setShowDeactivateModal(true)}
                  className="inline-flex items-center bg-red-600 hover:bg-red-700 text-white text-sm py-2 px-4 rounded-lg transition-colors"
                >
                  <LogOut className="h-4 w-4 mr-1" />
                  Deactivate Account
                </button>
              )}
            </div>
          </div>
        </main>

        {/* === Deactivation Confirmation Modal === */}
        {showDeactivateModal && (
          <div 
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowDeactivateModal(false)}
          >
            <div 
              className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 mx-4"
              onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
            >
              <h3 className="text-lg font-bold text-gray-900 mb-4">Confirm Account Deactivation</h3>
              <p className="text-gray-700 mb-6">
                Are you sure you want to deactivate your account? This action <strong>cannot be undone</strong>.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowDeactivateModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      // First check if farmer has undelivered orders
                      if (profileData.role === 'farmer') {
                        const token = localStorage.getItem('token');
                        const checkRes = await apiClient.get('/api/users/check-deactivation-eligibility', {
                          headers: { Authorization: `Bearer ${token}` }
                        });

                        if (!checkRes.data.canDeactivate) {
                          toast.error(checkRes.data.message || 'You have undelivered orders. Cannot deactivate.');
                          setShowDeactivateModal(false);
                          return;
                        }
                      }

                      // Proceed with deactivation
                      const token = localStorage.getItem('token');
                      const res = await apiClient.post('/api/users/deactivate-account', {}, {
                        headers: { Authorization: `Bearer ${token}` }
                      });

                      if (res.data.success) {
                        toast.success(res.data.message);
                        // Clear auth state
                        localStorage.removeItem('token');
                        // Close modal
                        setShowDeactivateModal(false);
                        // Redirect to homepage
                        window.location.href = '/';
                      }
                    } catch (error) {
                      toast.error(error.response?.data?.message || 'Deactivation failed. Try again.');
                      setShowDeactivateModal(false);
                    }
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                >
                  Deactivate Account
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}