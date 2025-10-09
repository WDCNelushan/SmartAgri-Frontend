// pages/RegisterPage.jsx

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { registerUser } from '../../utils/authApi';

const districts = [
  "Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya", "Galle",
  "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar", "Vavuniya", "Mullaitivu", "Batticaloa",
  "Ampara", "Trincomalee", "Kurunegala", "Puttalam", "Anuradhapura", "Polonnaruwa",
  "Badulla", "Monaragala", "Ratnapura", "Kegalle"
];

const vehicleTypes = [
  "Tuk-Tuk", "Small Truck", "Pickup Van", "Lorry/Truck"
];

export default function RegisterPage() {
  const navigate = useNavigate();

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
    shopName: '', // For buyer
    licenseNumber: '' // For driver
  });

  // File states
  const [files, setFiles] = useState({
    profilePicture: null,
    farmPictures: [],
    shopPictures: [],
    vehicles: [] // Array of file arrays for each vehicle
  });

  // Previews
  const [previews, setPreviews] = useState({
    profilePicture: null,
    farmPictures: [],
    shopPictures: [],
    vehicles: [] // Each item is array of preview URLs
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Vehicle management (only one vehicle allowed)
  const [vehicle, setVehicle] = useState({ vehicleType: '', numberPlate: '', vehiclePictures: [] });

  // Real-time validation
  const validateField = (name, value) => {
    const trimmedValue = typeof value === 'string' ? value.trim() : value;

    switch (name) {
      case 'email':
        if (!trimmedValue) 
          return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) 
          return 'Please enter a valid email address';
        return '';

      case 'name':
        if (!trimmedValue) 
          return 'Name is required';
        if (!/^[a-zA-Z\s]*$/.test(trimmedValue)) 
          return 'Name should only contain letters and spaces';
        return '';

      case 'nic':
        if (!trimmedValue) 
          return 'NIC is required';
        if (!/^[0-9]{9}[vV]$|^[0-9]{12}$/.test(trimmedValue)) 
          return 'Please enter a valid NIC number';
        return '';

      case 'phone':
        if (!trimmedValue) 
          return 'Phone number is required';
        if (!/^07[01245678][0-9]{7}$/.test(trimmedValue)) 
          return 'Please enter a valid phone number';
        return '';

      case 'address':
        if (!trimmedValue) 
          return 'Address is required';
        if (!/^[a-zA-Z0-9\s,/.-]+$/.test(trimmedValue)) 
          return 'Please enter a valid address';
        return '';

      case 'district':
        if (!value) 
          return 'District is required';
        return '';

      case 'password':
        if (!value) 
          return 'Password is required';
        if (value.length < 8) 
          return 'Password must be at least 8 characters long';
        if (!/(?=.*[a-z])/.test(value)) 
          return 'Password must contain at least one lowercase letter, one uppercase letter, one digit, and one special character';
        if (!/(?=.*[A-Z])/.test(value)) 
          return 'Password must contain at least one lowercase letter, one uppercase letter, one digit, and one special character';
        if (!/(?=.*[0-9])/.test(value)) 
          return 'Password must contain at least one lowercase letter, one uppercase letter, one digit, and one special character';
        if (!/(?=.*[!@#$%^&*])/.test(value)) 
          return 'Password must contain at least one lowercase letter, one uppercase letter, one digit, and one special character';
        return '';

      case 'confirmPassword':
        if (value !== formData.password) 
          return 'Passwords do not match';
        return '';

      case 'shopName':
        if (formData.role === 'buyer') {
          if (!trimmedValue) 
            return 'Shop name is required';
          if (!/^[A-Za-z\s]+$/.test(trimmedValue)) 
            return 'Shop name can only contain letters and spaces';
        }
        return '';

      case 'licenseNumber':
        if (formData.role === 'driver') {
          if (!trimmedValue) 
            return 'License number is required';
          const licenseRegex = /^B\d{7}$/i;
          if (!licenseRegex.test(trimmedValue)) 
            return 'Please enter a valid license number (e.g., B1234567)';
        }
        return '';

      default:
        return '';
    }
  };

  function handleInputChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  }

  // Real-time validation for vehicle fields
  const validateVehicleField = (field, value) => {
    if (field === 'vehicleType') {
      if (!value) return 'Vehicle type required';
      if (!vehicleTypes.includes(value)) return 'Invalid vehicle type';
      return '';
    }
    if (field === 'numberPlate') {
      if (!value) return 'Number plate required';
      if (!/^[A-Z]{2,3}-\d{4}$/i.test(value)) return 'Invalid format (e.g., AB-1234 or ABC-1234)';
      return '';
    }
    return '';
  };

  // Handle single vehicle changes with validation
  const updateVehicle = (field, value) => {
    const updated = { ...vehicle, [field]: value };
    setVehicle(updated);
    // Real-time validation for vehicleType and numberPlate
    if (field === 'vehicleType' || field === 'numberPlate') {
      const error = validateVehicleField(field, value);
      setErrors(prev => ({ ...prev, [`vehicle-${field === 'vehicleType' ? 'type' : 'plate'}`]: error }));
    }
  };

  // Handle image uploads
  const handleProfilePicture = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors(prev => ({ ...prev, profilePicture: 'Please select an image file' }));
      toast.error('Please select an image file', { duration: 3000 });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, profilePicture: 'Image size should be less than 5MB' }));
      toast.error('Image size should be less than 5MB', { duration: 3000 });
      return;
    }

    setFiles(prev => ({ ...prev, profilePicture: file }));
    const reader = new FileReader();
    reader.onload = (e) => setPreviews(prev => ({ ...prev, profilePicture: e.target.result }));
    reader.readAsDataURL(file);

    setErrors(prev => ({ ...prev, profilePicture: '' }));
  };

  const handleFarmPictures = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const validFiles = selectedFiles.filter(f => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024);

    if (validFiles.length !== selectedFiles.length) {
      toast.error('Some files were invalid or too large (>5MB)', { duration: 3000 });
    }

    const current = files.farmPictures || [];
    const combined = [...current, ...validFiles].slice(0, 10); // Max 10
    setFiles(prev => ({ ...prev, farmPictures: combined }));

    const currentPreviews = previews.farmPictures || [];
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviews(p => ({ ...p, farmPictures: [...currentPreviews, e.target.result].slice(0, 10) }));
      };
      reader.readAsDataURL(file);
    });

    setErrors(prev => ({ ...prev, farmPictures: '' }));
  };

  const handleShopPictures = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const validFiles = selectedFiles.filter(f => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024);

    if (validFiles.length !== selectedFiles.length) {
      toast.error('Some files were invalid or too large (>5MB)', { duration: 3000 });
    }

    const current = files.shopPictures || [];
    const combined = [...current, ...validFiles].slice(0, 10);
    setFiles(prev => ({ ...prev, shopPictures: combined }));

    const currentPreviews = previews.shopPictures || [];
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviews(p => ({ ...p, shopPictures: [...currentPreviews, e.target.result].slice(0, 10) }));
      };
      reader.readAsDataURL(file);
    });

    setErrors(prev => ({ ...prev, shopPictures: '' }));
  };

  const handleVehiclePictures = (vehicleIndex, e) => {
    const selectedFiles = Array.from(e.target.files);
    const validFiles = selectedFiles.filter(f => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024);

    if (validFiles.length !== selectedFiles.length) {
      toast.error('Some vehicle images are invalid or too large (>5MB)', { duration: 3000 });
    }

    const currentVehicleFiles = files.vehicles[vehicleIndex] || [];
    const updatedFiles = [...currentVehicleFiles, ...validFiles].slice(0, 10);
    const newFiles = [...files.vehicles];
    newFiles[vehicleIndex] = updatedFiles;
    setFiles({ ...files, vehicles: newFiles });

    const currentPreviews = previews.vehicles[vehicleIndex] || [];
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const newPreviews = [...previews.vehicles];
        newPreviews[vehicleIndex] = [...currentPreviews, e.target.result].slice(0, 10);
        setPreviews({ ...previews, vehicles: newPreviews });
      };
      reader.readAsDataURL(file);
    });
  };

  // Remove single image
  const removeFarmPicture = (index) => {
    const newFiles = files.farmPictures.filter((_, i) => i !== index);
    const newPreviews = previews.farmPictures.filter((_, i) => i !== index);
    setFiles({ ...files, farmPictures: newFiles });
    setPreviews({ ...previews, farmPictures: newPreviews });
  };

  const removeShopPicture = (index) => {
    const newFiles = files.shopPictures.filter((_, i) => i !== index);
    const newPreviews = previews.shopPictures.filter((_, i) => i !== index);
    setFiles({ ...files, shopPictures: newFiles });
    setPreviews({ ...previews, shopPictures: newPreviews });
  };

  const removeVehiclePicture = (vehicleIndex, picIndex) => {
    const newFiles = files.vehicles.map((pics, idx) =>
      idx === vehicleIndex ? pics.filter((_, i) => i !== picIndex) : pics
    );
    const newPreviews = previews.vehicles.map((pics, idx) =>
      idx === vehicleIndex ? pics.filter((_, i) => i !== picIndex) : pics
    );
    setFiles({ ...files, vehicles: newFiles });
    setPreviews({ ...previews, vehicles: newPreviews });
  };

  async function handleSubmit(e) {
    e.preventDefault();

    // Validate all fields
    const allFields = Object.keys(formData);
    const newErrors = {};

    allFields.forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    // Driver-specific validations
    if (formData.role === 'driver') {
      if (!vehicle.vehicleType) newErrors['vehicle-type'] = 'Vehicle type required';
      if (!vehicle.numberPlate) newErrors['vehicle-plate'] = 'Number plate required';
      else if (!/^[A-Z]{2,3}-\d{4}$/i.test(vehicle.numberPlate)) newErrors['vehicle-plate'] = 'Invalid format (e.g., AB-1234)';
    }

    // Buyer requires shop name
    if (formData.role === 'buyer' && !formData.shopName.trim()) {
      newErrors.shopName = 'Shop name is required';
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      toast.error('Please fix errors before submitting.', { duration: 4000 });
      return;
    }

    setLoading(true);
    let loadingToast = null;
    let toastTimer = null;
    let toastShown = false;
    try {
      // ✅ Prepare payload
      const userData = {
        email: formData.email,
        name: formData.name,
        nic: formData.nic,
        phone: formData.phone,
        address: formData.address,
        district: formData.district,
        password: formData.password,
        role: formData.role
      };

      if (formData.role === 'buyer') userData.shopName = formData.shopName;
      if (formData.role === 'driver') {
        userData.licenseNumber = formData.licenseNumber;
        userData.vehicleType = vehicle.vehicleType;
        userData.numberPlate = vehicle.numberPlate;
      }

      // Prepare role-specific files
      const roleSpecificFiles = {};
      if (formData.role === 'farmer') roleSpecificFiles.farmPictures = files.farmPictures;
      if (formData.role === 'buyer') roleSpecificFiles.shopPictures = files.shopPictures;
      if (formData.role === 'driver' && files.vehicles[0]?.length > 0) {
        roleSpecificFiles.vehiclePictures = files.vehicles[0];
      }

      // Delay showing loading toast for 500ms
      toastTimer = setTimeout(() => {
        loadingToast = toast.loading('Creating account...', { style: { background: '#008236', color: '#fff' } });
        toastShown = true;
      }, 500);

      // Call API
      // Call API
      try {
        const result = await registerUser(userData, files.profilePicture, roleSpecificFiles);

        if (toastTimer) clearTimeout(toastTimer);
        if (toastShown && loadingToast) toast.dismiss(loadingToast);

        // ✅ Show unified message about email verification
        toast.success("Registration successful! Please check your email to verify your account.");

        // Redirect after delay
        setTimeout(() => navigate('/login'), 2000);

      } catch (error) {
        if (toastTimer) clearTimeout(toastTimer);
        if (toastShown && loadingToast) toast.dismiss(loadingToast);

        // Improved error handling for duplicate values
        let msg = 'Registration failed.';
        if (error instanceof Error && error.message) {
          msg = error.message;
        }
        if (error?.response?.data?.message) {
          msg = error.response.data.message;
        } else if (error?.message) {
          if (error.message.includes('email')) {
            msg = 'This email is already registered.';
          } else if (error.message.includes('NIC') || error.message.includes('nic')) {
            msg = 'This NIC number is already registered.';
          } else if (error.message.includes('phone')) {
            msg = 'This phone number is already registered.';
          } else if (error.message.includes('license')) {
            msg = 'This license number is already registered.';
          }
        }
        toast.error(msg, { duration: 5000 });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h1>
          <p className="text-gray-600">Join SmartAgri and become part of our community</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">I am <span className="text-red-500">*</span></label>
            <div className="grid grid-cols-3 gap-4">
              {['farmer', 'buyer', 'driver'].map(role => (
                <label key={role} className="cursor-pointer">
                  <input
                    type="radio"
                    name="role"
                    value={role}
                    checked={formData.role === role}
                    onChange={handleInputChange}
                    className="sr-only"
                  />
                  <div className={`p-4 border-2 rounded-lg text-center transition-all ${
                    formData.role === role ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <div className="font-medium capitalize">{role}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Common Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name <span className="text-red-500">*</span></label>
              <input type="text" name="name" value={formData.name} onChange={handleInputChange} className={`w-full px-4 py-3 border rounded-lg ${errors.name ? 'border-red-300' : 'border-gray-300'}`} placeholder="Enter full name" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address <span className="text-red-500">*</span></label>
              <input type="email" name="email" value={formData.email} onChange={handleInputChange} className={`w-full px-4 py-3 border rounded-lg ${errors.email ? 'border-red-300' : 'border-gray-300'}`} placeholder="Enter email" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">NIC Number <span className="text-red-500">*</span></label>
              <input type="text" name="nic" value={formData.nic} onChange={handleInputChange} className={`w-full px-4 py-3 border rounded-lg ${errors.nic ? 'border-red-300' : 'border-gray-300'}`} placeholder="e.g., 981234567V or 200012345678" />
              {errors.nic && <p className="text-red-500 text-xs mt-1">{errors.nic}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number <span className="text-red-500">*</span></label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} className={`w-full px-4 py-3 border rounded-lg ${errors.phone ? 'border-red-300' : 'border-gray-300'}`} placeholder="07XXXXXXXX" />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Address <span className="text-red-500">*</span></label>
            <textarea name="address" value={formData.address} onChange={handleInputChange} rows={3} className={`w-full px-4 py-3 border rounded-lg ${errors.address ? 'border-red-300' : 'border-gray-300'}`} placeholder="Enter full address"></textarea>
            {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">District <span className="text-red-500">*</span></label>
            <select name="district" value={formData.district} onChange={handleInputChange} className={`w-full px-4 py-3 border rounded-lg ${errors.district ? 'border-red-300' : 'border-gray-300'}`}>
              <option value="">Select district</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district}</p>}
          </div>

          {/* Role-specific fields */}
          {formData.role === 'buyer' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Shop Name <span className="text-red-500">*</span></label>
              <input type="text" name="shopName" value={formData.shopName} onChange={handleInputChange} className={`w-full px-4 py-3 border rounded-lg ${errors.shopName ? 'border-red-300' : 'border-gray-300'}`} placeholder="Enter shop name" />
              {errors.shopName && <p className="text-red-500 text-xs mt-1">{errors.shopName}</p>}
            </div>
          )}

          {formData.role === 'driver' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">License Number <span className="text-red-500">*</span></label>
                <input type="text" name="licenseNumber" value={formData.licenseNumber} onChange={handleInputChange} className={`w-full px-4 py-3 border rounded-lg ${errors.licenseNumber ? 'border-red-300' : 'border-gray-300'}`} placeholder="e.g., B1234567" />
                {errors.licenseNumber && <p className="text-red-500 text-xs mt-1">{errors.licenseNumber}</p>}
              </div>

              {/* Single Vehicle */}
              <div className="border-l-4 border-teal-300 pl-4 pb-4">
                <h4 className="font-medium text-gray-800 mb-3">Vehicle</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Type <span className="text-red-500">*</span></label>
                    <select
                      value={vehicle.vehicleType}
                      onChange={(e) => updateVehicle('vehicleType', e.target.value)}
                      className={`w-full px-4 py-2 border rounded-lg ${errors['vehicle-type'] ? 'border-red-300' : 'border-gray-300'}`}
                    >
                      <option value="">Select Type</option>
                      {vehicleTypes.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    {errors['vehicle-type'] && <p className="text-red-500 text-xs mt-1">{errors['vehicle-type']}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Number Plate <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      value={vehicle.numberPlate}
                      onChange={(e) => updateVehicle('numberPlate', e.target.value.toUpperCase())}
                      placeholder="AB-1234 or ABC-1234"
                      className={`w-full px-4 py-2 border rounded-lg ${errors['vehicle-plate'] ? 'border-red-300' : 'border-gray-300'}`}
                    />
                    {errors['vehicle-plate'] && <p className="text-red-500 text-xs mt-1">{errors['vehicle-plate']}</p>}
                  </div>
                </div>

                {/* Vehicle Pictures */}
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700">Vehicle Pictures (one or More)</label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleVehiclePictures(0, e)}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                  />
                  {previews.vehicles[0]?.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {previews.vehicles[0].map((preview, pIdx) => (
                        <div key={pIdx} className="relative">
                          <img src={preview} alt="Vehicle" className="w-full h-20 object-cover rounded" />
                          <button
                            type="button"
                            onClick={() => removeVehiclePicture(0, pIdx)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Profile Picture */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Profile Picture</label>
            <input type="file" accept="image/*" onChange={handleProfilePicture} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-green-50 file:text-green-700 hover:file:bg-green-100" />
            {errors.profilePicture && <p className="text-red-500 text-xs mt-1">{errors.profilePicture}</p>}
            {previews.profilePicture && (
              <div className="mt-2 inline-block relative">
                <img src={previews.profilePicture} alt="Preview" className="w-20 h-20 object-cover rounded-full" />
                <button type="button" onClick={() => setPreviews(p => ({ ...p, profilePicture: null }))} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">
                  <X size={12} />
                </button>
              </div>
            )}
          </div>

          {/* Farm Pictures */}
          {formData.role === 'farmer' && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Farm Pictures (One or More)</label>
              <input type="file" accept="image/*" multiple onChange={handleFarmPictures} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-green-50 file:text-green-700 hover:file:bg-green-100" />
              {errors.farmPictures && <p className="text-red-500 text-xs">{errors.farmPictures}</p>}
              {previews.farmPictures.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {previews.farmPictures.map((url, idx) => (
                    <div key={idx} className="relative">
                      <img src={url} alt="Farm" className="w-full h-20 object-cover rounded" />
                      <button type="button" onClick={() => removeFarmPicture(idx)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Shop Pictures */}
          {formData.role === 'buyer' && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Shop Pictures (One or More)</label>
              <input type="file" accept="image/*" multiple onChange={handleShopPictures} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:bg-green-50 file:text-green-700 hover:file:bg-green-100" />
              {errors.shopPictures && <p className="text-red-500 text-xs">{errors.shopPictures}</p>}
              {previews.shopPictures.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {previews.shopPictures.map((url, idx) => (
                    <div key={idx} className="relative">
                      <img src={url} alt="Shop" className="w-full h-20 object-cover rounded" />
                      <button type="button" onClick={() => removeShopPicture(idx)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Password Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password <span className="text-red-500">*</span></label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg pr-12 ${errors.password ? 'border-red-300' : 'border-gray-300'}`}
                  placeholder="Enter password"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password <span className="text-red-500">*</span></label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg pr-12 ${errors.confirmPassword ? 'border-red-300' : 'border-gray-300'}`}
                  placeholder="Confirm password"
                />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

          <div className="text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-green-600 hover:text-green-700 font-medium">Sign in here</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}