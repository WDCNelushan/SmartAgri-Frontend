import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function EditUserProfile() {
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

  const [errors, setErrors] = useState({});

  // Role-specific arrays
  const [farmPictures, setFarmPictures] = useState(['']);
  const [shopPictures, setShopPictures] = useState(['']);
  const [vehicles, setVehicles] = useState([{
    vehicleType: '',
    numberPlate: '',
    vehiclePictures: ['']
  }]);

  useEffect(() => {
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
      profilePic: user.profilePic || ''
    });

    if (user.role === 'farmer') {
      setFarmPictures(user.farmerDetails?.farmPictures?.length > 0 
        ? [...user.farmerDetails.farmPictures] : ['']);
    }

    if (user.role === 'buyer') {
      setShopPictures(user.buyerDetails?.shopPictures?.length > 0 
        ? [...user.buyerDetails.shopPictures] : ['']);
    }

    if (user.role === 'driver' && user.driverDetails?.vehicles?.length > 0) {
      // Load all vehicles
      setVehicles(user.driverDetails.vehicles.map(v => ({
        vehicleType: v.vehicleType || '',
        numberPlate: v.numberPlate || '',
        vehiclePictures: v.vehiclePictures?.length > 0 ? [...v.vehiclePictures] : ['']
      })));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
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
    if (errors[`vehicle-${index}`]) setErrors(prev => ({ ...prev, [`vehicle-${index}`]: '' }));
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

    if (!formData.name) newErrors.name = 'Name is required';
    else if (!/^[a-zA-Z\s]+$/.test(formData.name))
      newErrors.name = 'Name can only contain letters and spaces';

    if (!formData.nic) newErrors.nic = 'NIC is required';
    else if (!/^[0-9]{9}[vV]$|^[0-9]{12}$/.test(formData.nic))
      newErrors.nic = 'Please provide a valid NIC number';

    if (!formData.phone) newErrors.phone = 'Phone number is required';
    else if (!/^07[01245678][0-9]{7}$/.test(formData.phone))
      newErrors.phone = 'Please provide a valid phone number (e.g., 0701234567)';

    if (formData.role === 'buyer' && !formData.shopName)
      newErrors.shopName = 'Shop name is required';

    if (formData.role === 'driver') {
      if (!formData.licenseNumber)
        newErrors.licenseNumber = 'License number is required';
      else if (!/^B\d{7}$/i.test(formData.licenseNumber))
        newErrors.licenseNumber = 'License must be B + 7 digits (e.g., B1234567)';
    }

    // Validate each vehicle
    if (formData.role === 'driver') {
      vehicles.forEach((v, idx) => {
        if (!v.vehicleType) newErrors[`vehicle-${idx}`] = `Vehicle ${idx + 1}: Type is required`;
        if (!v.numberPlate) newErrors[`vehicle-${idx}`] = `Vehicle ${idx + 1}: Number plate is required`;
        else if (!/^[A-Z]{2,3}-\d{4}$/i.test(v.numberPlate))
          newErrors[`vehicle-${idx}`] = `Vehicle ${idx + 1}: Plate must be like AB-1234`;
      });
    }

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
        shopName: formData.role === 'buyer' ? formData.shopName : undefined,
        licenseNumber: formData.role === 'driver' ? formData.licenseNumber : undefined
      };

      // Include address & district only for non-farmers
      if (formData.role !== 'farmer') {
        payload.address = formData.address;
        payload.district = formData.district;
      }

      if (formData.role === 'farmer') {
        payload.farmPictures = farmPictures.filter(pic => pic.trim());
      }
      if (formData.role === 'buyer') {
        payload.shopPictures = shopPictures.filter(pic => pic.trim());
      }
      if (formData.role === 'driver') {
        payload.vehicles = vehicles.map(v => ({
          vehicleType: v.vehicleType,
          numberPlate: v.numberPlate.toUpperCase(),
          vehiclePictures: v.vehiclePictures.filter(pic => pic.trim())
        }));
      }

      const token = localStorage.getItem('token');
      const response = await axios.patch(`${import.meta.env.VITE_BACKEND_URL}/api/users/profile`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        toast.success('Profile updated successfully!');
        window.location.href = '/profile';
      } else {
        toast.error(response.data.message || 'Update failed');
      }
    } catch (error) {
      console.error('Update error:', error);
      const msg = error.response?.data?.message || 'Could not save changes';
      toast.error(msg);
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

              {/* Address - Only editable for non-farmers */}
              <div>
                <label className="block text-sm font-medium text-gray-700">Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={handleInputChange}
                  name="address"
                  disabled={formData.role === 'farmer'}
                  className={`w-full px-4 py-2 border rounded-lg ${
                    formData.role === 'farmer'
                      ? "bg-gray-100 cursor-not-allowed border-gray-300"
                      : errors.address ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {formData.role === 'farmer' && (
                  <p className="text-gray-500 text-xs mt-1">Farmers cannot edit address.</p>
                )}
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
              </div>

              {/* District - Only editable for non-farmers */}
              <div>
                <label className="block text-sm font-medium text-gray-700">District</label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={handleInputChange}
                  name="district"
                  disabled={formData.role === 'farmer'}
                  className={`w-full px-4 py-2 border rounded-lg ${
                    formData.role === 'farmer'
                      ? "bg-gray-100 cursor-not-allowed border-gray-300"
                      : errors.district ? "border-red-500" : "border-gray-300"
                  }`}
                />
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
            </div>

            {/* Role-Specific Fields */}
            {formData.role === 'buyer' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Shop Name *</label>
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
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700">License Number *</label>
                  <input
                    type="text"
                    name="licenseNumber"
                    value={formData.licenseNumber}
                    onChange={handleInputChange}
                    placeholder="B1234567"
                    className={`w-full px-4 py-2 border rounded-lg uppercase ${
                      errors.licenseNumber ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.licenseNumber && <p className="text-red-500 text-xs mt-1">{errors.licenseNumber}</p>}
                </div>

                {/* Multiple Vehicles */}
                {vehicles.map((vehicle, vIdx) => (
                  <div key={vIdx} className="border-l-4 border-teal-300 pl-4 pb-4">
                    <h4 className="font-medium text-gray-800 mb-3">Vehicle {vIdx + 1}</h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Vehicle Type *</label>
                        <select
                          value={vehicle.vehicleType || ''}
                          onChange={(e) => updateVehicleField(vIdx, 'vehicleType', e.target.value)}
                          className={`w-full px-4 py-2 border rounded-lg ${
                            errors[`vehicle-${vIdx}`] ? "border-red-500" : "border-gray-300"
                          }`}
                        >
                          <option value="">Select Type</option>
                          <option value="Tuk-Tuk">Tuk-Tuk</option>
                          <option value="Small Truck">Small Truck</option>
                          <option value="Pickup Van">Pickup Van</option>
                          <option value="Lorry/Truck">Lorry/Truck</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700">Number Plate *</label>
                        <input
                          type="text"
                          value={vehicle.numberPlate || ''}
                          onChange={(e) => updateVehicleField(vIdx, 'numberPlate', e.target.value)}
                          placeholder="AB-1234"
                          className={`w-full px-4 py-2 border rounded-lg uppercase ${
                            errors[`vehicle-${vIdx}`] ? "border-red-500" : "border-gray-300"
                          }`}
                        />
                      </div>
                    </div>

                    {/* Vehicle Pictures */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Vehicle Pictures</label>
                      {vehicle.vehiclePictures.map((pic, pIdx) => (
                        <div key={pIdx} className="flex gap-2 mb-2">
                          <input
                            type="url"
                            value={pic}
                            onChange={(e) => updateVehiclePicture(vIdx, pIdx, e.target.value)}
                            placeholder={`Image URL ${pIdx + 1}`}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addVehiclePicture(vIdx)}
                        className="text-sm text-teal-600 hover:text-teal-800 mr-4"
                      >
                        + Add Image
                      </button>
                      {vehicles.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVehicle(vIdx)}
                          className="text-sm text-red-600 hover:text-red-800"
                        >
                          Remove Vehicle
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addVehicle}
                  className="text-sm text-teal-600 hover:text-teal-800 font-medium"
                >
                  + Add Another Vehicle
                </button>
                {errors.vehicle && <p className="text-red-500 text-xs mt-1">{errors.vehicle}</p>}
              </div>
            )}

            {/* Farm Pictures */}
            {formData.role === 'farmer' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Farm Pictures</label>
                {farmPictures.map((pic, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input
                      type="url"
                      value={pic}
                      onChange={(e) => updateFarmPicture(idx, e.target.value)}
                      placeholder={`Farm image URL ${idx + 1}`}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addFarmPicture}
                  className="text-sm text-teal-600 hover:text-teal-800"
                >
                  + Add Another Farm Picture
                </button>
              </div>
            )}

            {/* Shop Pictures */}
            {formData.role === 'buyer' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Shop Pictures</label>
                {shopPictures.map((pic, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <input
                      type="url"
                      value={pic}
                      onChange={(e) => updateShopPicture(idx, e.target.value)}
                      placeholder={`Shop image URL ${idx + 1}`}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addShopPicture}
                  className="text-sm text-teal-600 hover:text-teal-800"
                >
                  + Add Another Shop Picture
                </button>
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