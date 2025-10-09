const vehicleTypes = [
  "Tuk-Tuk", "Small Truck", "Pickup Van", "Lorry/Truck"
];
// Real-time validation for vehicle fields
const validateVehicleField = (field, value) => {
  if (field === 'vehicleType') {
    if (!value) return 'Vehicle type is required';
    if (!vehicleTypes.includes(value)) return 'Invalid vehicle type';
    return '';
  }
  if (field === 'numberPlate') {
    if (!value) return 'Number plate is required';
    if (!/^[A-Z]{2,3}-\d{4}$/i.test(value)) return 'Invalid format (e.g., AB-1234 or ABC-1234)';
    return '';
  }
  return '';
};
// pages/home/EditUserProfile.jsx

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { updateUserProfile, getUserProfilePictureUrl } from '../../utils/azureBackendForUsersApi';

// Helper to get farm/shop/vehicle image URLs
const getImageUrl = (img) => {
  if (!img) return '';
  if (img.startsWith('http')) return img;
  if (img.startsWith('/')) return img;
  const baseUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
  return `${baseUrl}/uploads/${img}`;
};

const districts = [
  "Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya", "Galle",
  "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar", "Vavuniya", "Mullaitivu", "Batticaloa",
  "Ampara", "Trincomalee", "Kurunegala", "Puttalam", "Anuradhapura", "Polonnaruwa",
  "Badulla", "Monaragala", "Ratnapura", "Kegalle"
];

export default function EditUserProfile() {
  // Availability state for drivers
  const [availability, setAvailability] = useState('available');
  const { user: currentUser, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    email: '',
    name: '',
    nic: '',
    phone: '',
    address: '',
    district: '',
    role: '',
    shopName: '',
    licenseNumber: '',
    profilePic: ''
  });

  // Role-specific arrays
  const [farmPictures, setFarmPictures] = useState(['']);
  const [shopPictures, setShopPictures] = useState(['']);
  const [vehicles, setVehicles] = useState([{
    vehicleType: '',
    numberPlate: '',
    vehiclePictures: ['']
  }]);

  // Errors shown immediately
  const [errors, setErrors] = useState({});

  // Add state for profile picture file and preview
  const [profilePictureFile, setProfilePictureFile] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState('');

  // Farm Pictures
  const [farmPictureFiles, setFarmPictureFiles] = useState([]);
  const [farmPicturePreviews, setFarmPicturePreviews] = useState([]);
  const [showCurrentFarmPictures, setShowCurrentFarmPictures] = useState(true);
  const handleFarmPicturesChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const validFiles = selectedFiles.filter(f => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024);
    if (validFiles.length !== selectedFiles.length) {
      toast.error('Some files were invalid or too large (>5MB)');
    }
    setFarmPictureFiles(validFiles);
    const previews = [];
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        previews.push(ev.target.result);
        if (previews.length === validFiles.length) setFarmPicturePreviews([...previews]);
      };
      reader.readAsDataURL(file);
    });
    // Hide current images when new images are selected
    setShowCurrentFarmPictures(false);
  };
  const removeFarmPicture = (idx) => {
    setFarmPictureFiles(files => files.filter((_, i) => i !== idx));
    setFarmPicturePreviews(previews => previews.filter((_, i) => i !== idx));
  };

  // Shop Pictures
  const [shopPictureFiles, setShopPictureFiles] = useState([]);
  const [shopPicturePreviews, setShopPicturePreviews] = useState([]);
  const [showCurrentShopPictures, setShowCurrentShopPictures] = useState(true);
  const handleShopPicturesChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const validFiles = selectedFiles.filter(f => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024);
    if (validFiles.length !== selectedFiles.length) {
      toast.error('Some files were invalid or too large (>5MB)');
    }
    setShopPictureFiles(validFiles);
    const previews = [];
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        previews.push(ev.target.result);
        if (previews.length === validFiles.length) setShopPicturePreviews([...previews]);
      };
      reader.readAsDataURL(file);
    });
    setShowCurrentShopPictures(false);
  };
  const removeShopPicture = (idx) => {
    setShopPictureFiles(files => files.filter((_, i) => i !== idx));
    setShopPicturePreviews(previews => previews.filter((_, i) => i !== idx));
  };

  // Vehicle Pictures (single vehicle for edit)
  const [vehiclePictureFiles, setVehiclePictureFiles] = useState([]);
  const [vehiclePicturePreviews, setVehiclePicturePreviews] = useState([]);
  const [showCurrentVehiclePictures, setShowCurrentVehiclePictures] = useState(true);
  const handleVehiclePicturesChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const validFiles = selectedFiles.filter(f => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024);
    if (validFiles.length !== selectedFiles.length) {
      toast.error('Some files were invalid or too large (>5MB)');
    }
    setVehiclePictureFiles(validFiles);
    const previews = [];
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        previews.push(ev.target.result);
        if (previews.length === validFiles.length) setVehiclePicturePreviews([...previews]);
      };
      reader.readAsDataURL(file);
    });
    setShowCurrentVehiclePictures(false);
  };
  const removeVehiclePicture = (idx) => {
    setVehiclePictureFiles(files => files.filter((_, i) => i !== idx));
    setVehiclePicturePreviews(previews => previews.filter((_, i) => i !== idx));
  };

  useEffect(() => {
    // Set initial availability from user profile if driver
    if (currentUser?.role === 'driver' && currentUser.availability) {
      setAvailability(currentUser.availability);
    }
    if (!currentUser) {
      toast.error('User not logged in');
      return setTimeout(() => (window.location.href = '/login'), 1500);
    }

    // Block officers/admins from accessing this page
    if (['agriOfficer', 'admin'].includes(currentUser.role)) {
      toast.error('Access denied. Please use the officer portal.');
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
        loadUserData(user);
      } else {
        toast.error('Failed to load profile');
      }
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Could not connect to server');
      logout();
    } finally {
      setLoading(false);
    }
  };

  const loadUserData = (user) => {
    setFormData({
      email: user.email,
      name: user.name || '',
      nic: user.nic || '',
      phone: user.phone || '',
      address: user.address || '',
      district: user.district || '',
      role: user.role,
      shopName: user.buyerDetails?.shopName || '',
      licenseNumber: user.driverDetails?.licenseNumber || '',
      profilePic: user.profilePic || '',
      vehicleType: user.driverDetails?.vehicleType || '',
      numberPlate: user.driverDetails?.numberPlate || '',
      vehiclePictures: user.driverDetails?.vehiclePictures || []
    });
    // Set availability from driverDetails.isAvailable boolean
    if (user.role === 'driver' && typeof user.driverDetails?.isAvailable === 'boolean') {
      setAvailability(user.driverDetails.isAvailable ? 'available' : 'unavailable');
    }
    if (user.role === 'farmer') {
      setFarmPictures(user.farmerDetails?.farmPictures?.length > 0 
        ? [...user.farmerDetails.farmPictures] : ['']);
    }
    if (user.role === 'buyer') {
      setShopPictures(user.buyerDetails?.shopPictures?.length > 0 
        ? [...user.buyerDetails.shopPictures] : ['']);
    }
  };

  // Real-time validator for each field
  const validateField = (name, value) => {
    switch (name) {
      case 'name':
        return !value.trim()
          ? 'Name is required'
          : !/^[a-zA-Z\s]*$/.test(value)
            ? 'Name can only contain letters and spaces'
            : '';
      case 'nic':
        return !value.trim()
          ? 'NIC is required'
          : !/^[0-9]{9}[vV]$|^[0-9]{12}$/.test(value)
            ? 'Please provide a valid NIC number'
            : '';
      case 'phone':
        return !value.trim()
          ? 'Phone number is required'
          : !/^07[01245678][0-9]{7}$/.test(value)
            ? 'Please provide a valid phone number (e.g., 0701234567)'
            : '';
      case 'address':
        const trimmedAddress = typeof value === 'string' ? value.trim() : value;
        if (!trimmedAddress) 
          return 'Address is required';
        if (!/^[a-zA-Z0-9\s,/.-]+$/.test(trimmedAddress)) 
          return 'Please enter a valid address';
        return '';

      case 'district':
        if (!value) 
          return 'District is required';
        return '';

      case 'shopName':
        const trimmedShopName = typeof value === 'string' ? value.trim() : value;
        if (formData.role === 'buyer') {
          if (!trimmedShopName) 
            return 'Shop name is required';
          if (!/^[A-Za-z\s]+$/.test(trimmedShopName)) 
            return 'Shop name can only contain letters and spaces';
        }
        return '';

      case 'licenseNumber':
        return formData.role === 'driver' && !value.trim()
          ? 'License number is required'
          : formData.role === 'driver' && !/^B\d{7}$/i.test(value)
            ? 'License must be B + 7 digits (e.g., B1234567)'
            : '';
      default:
        return '';
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Update form data
    setFormData(prev => ({ ...prev, [name]: value }));

    // Validate this specific field immediately
    const error = validateField(name, value);
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
  };

  // Handle farm pictures
  const addFarmPicture = () => setFarmPictures(prev => [...prev, '']);
  const updateFarmPicture = (index, value) => {
    const updated = [...farmPictures];
    updated[index] = value;
    setFarmPictures(updated);
  };

  // Handle shop pictures
  const addShopPicture = () => setShopPictures(prev => [...prev, '']);
  const updateShopPicture = (index, value) => {
    const updated = [...shopPictures];
    updated[index] = value;
    setShopPictures(updated);
  };

  // Handle vehicles
  const addVehicle = () => setVehicles(prev => [...prev, { vehicleType: '', numberPlate: '', vehiclePictures: [''] }]);
  const removeVehicle = (index) => {
    if (vehicles.length > 1) {
      setVehicles(prev => prev.filter((_, i) => i !== index));
    } else {
      toast.warn("At least one vehicle is required.");
    }
  };

  const updateVehicleField = (index, field, value) => {
    const updated = [...vehicles];
    updated[index][field] = value;
    setVehicles(updated);

    // Validate immediately
    if (field === 'vehicleType' || field === 'numberPlate') {
      let errorMsg = '';
      if (!updated[index].vehicleType) errorMsg = `Vehicle ${index + 1}: Type is required`;
      else if (!updated[index].numberPlate) errorMsg = `Vehicle ${index + 1}: Number plate is required`;
      else if (!/^[A-Z]{2,3}-\d{4}$/i.test(updated[index].numberPlate))
        errorMsg = `Vehicle ${index + 1}: Plate must be like AB-1234`;

      setErrors(prev => ({
        ...prev,
        [`vehicle-${index}`]: errorMsg
      }));
    }
  };

  const addVehiclePicture = (vehicleIndex) => {
    const updated = [...vehicles];
    updated[vehicleIndex].vehiclePictures.push('');
    setVehicles(updated);
  };

  const updateVehiclePicture = (vehicleIndex, picIndex, value) => {
    const updated = [...vehicles];
    updated[vehicleIndex].vehiclePictures[picIndex] = value;
    setVehicles(updated);
  };

  const validateForm = () => {
    const newErrors = {};

    // Re-validate all fields before submission
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });

    // Validate vehicles
    if (formData.role === 'driver') {
      vehicles.forEach((v, idx) => {
        let errorMsg = '';
        if (!v.vehicleType) errorMsg = `Vehicle ${idx + 1}: Type is required`;
        else if (!v.numberPlate) errorMsg = `Vehicle ${idx + 1}: Number plate is required`;
        else if (!/^[A-Z]{2,3}-\d{4}$/i.test(v.numberPlate))
          errorMsg = `Vehicle ${idx + 1}: Plate must be like AB-1234`;

        if (errorMsg) newErrors[`vehicle-${idx}`] = errorMsg;
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Profile picture upload handler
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let userData = {
        name: formData.name,
        nic: formData.nic,
        phone: formData.phone,
        shopName: formData.shopName,
        licenseNumber: formData.licenseNumber
      };
      if (formData.role !== 'farmer') {
        userData.address = formData.address;
        userData.district = formData.district;
      }
      const roleSpecificFiles = {};
      if (formData.role === 'farmer') roleSpecificFiles.farmPictures = farmPictureFiles;
      if (formData.role === 'buyer') roleSpecificFiles.shopPictures = shopPictureFiles;
          if (formData.role === 'driver') {
            userData.isAvailable = availability === 'available';
            roleSpecificFiles.vehiclePictures = vehiclePictureFiles;
          }
      const result = await updateUserProfile(userData, profilePictureFile, roleSpecificFiles);
      if (result.success) {
        toast.success('Profile updated successfully!');
        window.location.href = '/profile';
      } else {
        toast.error(result.message || 'Update failed');
      }
    } catch (error) {
      toast.error(error.message || 'Could not save changes');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <p className="text-teal-700 font-medium">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-green-50 to-emerald-50">
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Edit Profile</h1>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Basic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name <span className="text-red-500">*</span></label>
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number <span className="text-red-500">*</span></label>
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

              {/* Address - Only editable for non-farmers */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Address <span className="text-red-500">*</span></label>
                {formData.role === 'farmer' ? (
                  <input type="text" name="address" value={formData.address} disabled className="w-full px-4 py-2 border rounded-lg bg-gray-100 cursor-not-allowed" />
                ) : (
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      errors.address ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                )}
                {formData.role === 'farmer' && (
                  <p className="text-gray-500 text-xs mt-1">Farmers cannot edit address.</p>
                )}
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
              </div>

              {/* District - Only editable for non-farmers */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">District <span className="text-red-500">*</span></label>
                {formData.role === 'farmer' ? (
                  <input type="text" name="district" value={formData.district} disabled className="w-full px-4 py-2 border rounded-lg bg-gray-100 cursor-not-allowed" />
                ) : (
                  <select
                    name="district"
                    value={formData.district}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-2 border rounded-lg ${errors.district ? "border-red-500" : "border-gray-300"}`}
                  >
                    <option value="">Select District</option>
                    {districts.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                )}
                {formData.role === 'farmer' && (
                  <p className="text-gray-500 text-xs mt-1">Farmers cannot edit district.</p>
                )}
                {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Role</label>
                <input
                  type="text"
                  value={formData.role.charAt(0).toUpperCase() + formData.role.slice(1)}
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                />
              </div>

              {/* Profile Picture - Now with upload functionality */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Profile Picture</label>
                <input type="file" accept="image/*" onChange={handleProfilePictureChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-green-50 file:text-green-700 hover:file:bg-green-100" />
                {errors.profilePic && <p className="text-red-500 text-xs mt-1">{errors.profilePic}</p>}
                {(profilePicturePreview || getUserProfilePictureUrl(formData)) && (
                  <div className="mt-2 inline-block relative">
                    <img src={profilePicturePreview || getUserProfilePictureUrl(formData)} alt="Preview" className="w-20 h-20 object-cover rounded-full" />
                    {profilePicturePreview && (
                      <button type="button" onClick={removeProfilePicture} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">
                        X
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Role-Specific Fields */}
            {formData.role === 'buyer' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Shop Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  name="shopName"
                  value={formData.shopName}
                  onChange={handleInputChange}
                  placeholder="Your Shop Name"
                  className={`w-full px-4 py-2 border rounded-lg ${
                    errors.shopName ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.shopName && <p className="text-red-500 text-xs mt-1">{errors.shopName}</p>}
              </div>
            )}

            {formData.role === 'driver' && (
              <div className="space-y-2">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Availability <span className="text-red-500">*</span></label>
                    <div className="flex gap-6 mb-6">
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="availability"
                          value="available"
                          checked={availability === 'available'}
                          onChange={() => setAvailability('available')}
                          className="accent-green-600"
                        />
                        <span>Available</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="availability"
                          value="unavailable"
                          checked={availability === 'unavailable'}
                          onChange={() => setAvailability('unavailable')}
                          className="accent-red-600"
                        />
                        <span>Unavailable</span>
                      </label>
                    </div>
                  
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Vehicle Type <span className="text-red-500">*</span></label>
                      <select
                        name="vehicleType"
                        value={formData.vehicleType || ''}
                        onChange={e => {
                          const value = e.target.value;
                          setFormData(prev => ({ ...prev, vehicleType: value }));
                          const error = validateVehicleField('vehicleType', value);
                          setErrors(prev => ({ ...prev, vehicleType: error }));
                        }}
                        className={`w-full px-4 py-2 border rounded-lg ${errors.vehicleType ? "border-red-500" : "border-gray-300"}`}
                      >
                        <option value="">Select Vehicle Type</option>
                        {vehicleTypes.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                      {errors.vehicleType && <p className="text-red-500 text-xs mt-1">{errors.vehicleType}</p>}
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Number Plate <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        name="numberPlate"
                        value={formData.numberPlate || ''}
                        onChange={e => {
                          const value = e.target.value;
                          setFormData(prev => ({ ...prev, numberPlate: value }));
                          const error = validateVehicleField('numberPlate', value);
                          setErrors(prev => ({ ...prev, numberPlate: error }));
                        }}
                        className={`w-full px-4 py-2 border rounded-lg ${errors.numberPlate ? "border-red-500" : "border-gray-300"}`}
                        placeholder="AB-1234 or ABC-1234"
                      />
                      {errors.numberPlate && <p className="text-red-500 text-xs mt-1">{errors.numberPlate}</p>}
                    </div>
                  </div>
                </div>

                <label className="block text-sm font-medium text-gray-700 mb-2">Vehicle Pictures <span className="text-red-500">*</span></label>
                {showCurrentVehiclePictures && formData.vehiclePictures?.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {formData.vehiclePictures.filter(Boolean).map((img, idx) => (
                      <div key={idx} className="relative">
                        <img src={getImageUrl(img)} alt="Vehicle" className="w-full h-20 object-cover rounded" />
                      </div>
                    ))}
                  </div>
                )}
                <input type="file" accept="image/*" multiple onChange={handleVehiclePicturesChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-green-50 file:text-green-700 hover:file:bg-green-100" />
                {vehiclePicturePreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {vehiclePicturePreviews.map((url, idx) => (
                      <div key={idx} className="relative">
                        <img src={url} alt="Vehicle" className="w-full h-20 object-cover rounded" />
                        <button type="button" onClick={() => removeVehiclePicture(idx)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">X</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Farm Pictures */}
            {formData.role === 'farmer' && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Farm Pictures <span className="text-red-500">*</span></label>
                <input type="file" accept="image/*" multiple onChange={handleFarmPicturesChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-green-50 file:text-green-700 hover:file:bg-green-100" />
                {farmPicturePreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {farmPicturePreviews.map((url, idx) => (
                      <div key={idx} className="relative">
                        <img src={url} alt="Farm" className="w-full h-20 object-cover rounded" />
                        <button type="button" onClick={() => removeFarmPicture(idx)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">X</button>
                      </div>
                    ))}
                  </div>
                )}
                {/* Display current farm images */}
                {formData.role === 'farmer' && showCurrentFarmPictures && farmPictures.length > 0 && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Current Farm Pictures</label>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {farmPictures.filter(Boolean).map((img, idx) => (
                        <div key={idx} className="relative">
                          <img src={getImageUrl(img)} alt="Farm" className="w-full h-20 object-cover rounded" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Shop Pictures */}
            {formData.role === 'buyer' && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Shop Pictures <span className="text-red-500">*</span></label>
                <input type="file" accept="image/*" multiple onChange={handleShopPicturesChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-green-50 file:text-green-700 hover:file:bg-green-100" />
                {shopPicturePreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {shopPicturePreviews.map((url, idx) => (
                      <div key={idx} className="relative">
                        <img src={url} alt="Shop" className="w-full h-20 object-cover rounded" />
                        <button type="button" onClick={() => removeShopPicture(idx)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">X</button>
                      </div>
                    ))}
                  </div>
                )}
                {/* Display current shop images */}
                {formData.role === 'buyer' && showCurrentShopPictures && shopPictures.length > 0 && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Current Shop Pictures</label>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {shopPictures.filter(Boolean).map((img, idx) => (
                        <div key={idx} className="relative">
                          <img src={getImageUrl(img)} alt="Shop" className="w-full h-20 object-cover rounded" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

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
                className="px-6 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white rounded-lg"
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