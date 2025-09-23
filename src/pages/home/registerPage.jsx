import { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import logoImg from '/Logo.png';
import { FaEye, FaEyeSlash } from 'react-icons/fa'; 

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
    shopName: '',
    licenseNumber: '',
    vehicleType: '',
    numberPlate: '',
    profilePic: ''
  });

  const [farmPictures, setFarmPictures] = useState(['']);
  const [shopPictures, setShopPictures] = useState(['']);
  const [vehicles, setVehicles] = useState([{
    vehicleType: '',
    numberPlate: '',
    vehiclePictures: ['']
  }]);

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function validateForm() {
    const newErrors = {};

    if (!formData.email) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = 'Please enter a valid email address';

    if (!formData.name) newErrors.name = 'Name is required';
    else if (!/^[a-zA-Z\s]+$/.test(formData.name))
      newErrors.name = 'Name can only contain letters and spaces';

    if (!formData.nic) newErrors.nic = 'NIC is required';
    else if (!/^[0-9]{9}[vV]$|^[0-9]{12}$/.test(formData.nic))
      newErrors.nic = 'Please provide a valid NIC number';

    if (!formData.phone) newErrors.phone = 'Phone number is required';
    else if (!/^07[01245678][0-9]{7}$/.test(formData.phone))
      newErrors.phone = 'Please provide a valid phone number (e.g., 0701234567)';

    if (!formData.address) newErrors.address = 'Address is required';
    if (!formData.district) newErrors.district = 'District is required';

    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6)
      newErrors.password = 'Password must be at least 6 characters';

    if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';

    if (!formData.role) newErrors.role = 'Please select a role';

    if (formData.role === 'buyer' && !formData.shopName)
      newErrors.shopName = 'Shop name is required for buyers';

    if (formData.role === 'driver') {
      const invalidVehicle = vehicles.some(v =>
        !v.vehicleType || !v.numberPlate || !/^[A-Z]{2,3}-\d{4}$/i.test(v.numberPlate)
      );
      if (invalidVehicle) newErrors.vehicle = 'All vehicles require type and valid number plate';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleInputChange(e) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }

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
    }
  };
  const updateVehicleField = (index, field, value) => {
    const updated = [...vehicles];
    updated[index][field] = value;
    setVehicles(updated);
    if (errors.vehicle) setErrors(prev => ({ ...prev, vehicle: '' }));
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

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    try {
      const payload = {
        email: formData.email,
        name: formData.name,
        nic: formData.nic,
        phone: formData.phone,
        address: formData.address,
        district: formData.district,
        password: formData.password,
        role: formData.role,
        profilePic: formData.profilePic
      };

      if (formData.role === 'farmer') {
        payload.farmPictures = farmPictures.filter(pic => pic.trim());
      }

      if (formData.role === 'buyer') {
        payload.shopName = formData.shopName;
        payload.shopPictures = shopPictures.filter(pic => pic.trim());
      }

      if (formData.role === 'driver') {
        payload.licenseNumber = formData.licenseNumber;
        payload.vehicles = vehicles.map(v => ({
          vehicleType: v.vehicleType,
          numberPlate: v.numberPlate.toUpperCase(),
          vehiclePictures: v.vehiclePictures.filter(pic => pic.trim())
        }));
      }

      const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/users`, payload);

      if (response.data.success) {
        toast.success('Registration successful! You can now login.');
        window.location.href = '/login';
      } else {
        toast.error(response.data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      const message = error.response?.data?.message ||
                      (error.request ? 'Unable to connect to server.' : 'An unexpected error occurred.');
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-green-50">
      <main className="flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-8 border border-gray-200">
          <div className="text-center mb-6">
            <img 
              src={logoImg} 
              alt="SmartAgri Logo" 
              className="h-20 w-auto object-contain mx-auto mb-4"
              onError={(e) => e.target.style.display = 'none'}
              onLoad={() => console.log('Logo loaded successfully')}
            />
            <h1 className="text-3xl font-bold text-gray-800">Join SmartAgri</h1>
            <p className="text-gray-600 mt-2">Create your account to get started</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Role Selection */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                I am a <span className="text-red-500">*</span>
              </label>
              <div className="bg-gray-100 p-1 rounded-xl shadow-inner">
                <div className="grid grid-cols-3 gap-1">
                  {['farmer', 'buyer', 'driver'].map(role => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => handleInputChange({ target: { name: 'role', value: role } })}
                      className={`px-4 py-3 rounded-lg font-semibold text-sm transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2 ${
                        formData.role === role
                          ? 'bg-teal-600 text-white shadow-lg'
                          : 'bg-white text-gray-600 hover:bg-teal-50 hover:text-teal-700'
                      }`}
                    >
                      {role === 'farmer' && <span>🌾</span>}
                      {role === 'buyer' && <span>🛒</span>}
                      {role === 'driver' && <span>🚛</span>}
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              {errors.role && (
                <p className="text-red-500 text-sm mt-2 flex items-center gap-1">
                  ⚠️ {errors.role}
                </p>
              )}
            </div>

            {/* Basic Info Grid */}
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
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    errors.name ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-teal-200"
                  }`}
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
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
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    errors.email ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-teal-200"
                  }`}
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>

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
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    errors.nic ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-teal-200"
                  }`}
                />
                {errors.nic && <p className="text-red-500 text-xs mt-1">{errors.nic}</p>}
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
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    errors.phone ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-teal-200"
                  }`}
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    errors.address ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-teal-200"
                  }`}
                />
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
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
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                    errors.district ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-teal-200"
                  }`}
                >
                  <option value="">Select District</option>
                  {districts.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                {errors.district && <p className="text-red-500 text-xs mt-1">{errors.district}</p>}
              </div>
            </div>

            {/* Profile Picture */}
            <div>
              <label htmlFor="profilePic" className="block text-sm font-medium text-gray-700 mb-1">
                Profile Picture
              </label>
              <input
                type="url"
                id="profilePic"
                name="profilePic"
                value={formData.profilePic}
                onChange={handleInputChange}
                placeholder="https://example.com/image.jpg"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-200"
              />
            </div>

            {/* Farmer: Farm Pictures (Optional) */}
            {formData.role === 'farmer' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Farm Pictures
                </label>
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

            {/* Buyer: Shop Name & Pictures (Pictures Optional) */}
            {formData.role === 'buyer' && (
              <>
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
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.shopName ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-teal-200"
                    }`}
                  />
                  {errors.shopName && <p className="text-red-500 text-xs mt-1">{errors.shopName}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Shop Pictures 
                  </label>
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
              </>
            )}

            {/* Driver: License & Vehicles */}
            {formData.role === 'driver' && (
              <div className="space-y-6">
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
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.licenseNumber ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-teal-200"
                    }`}
                  />
                  {errors.licenseNumber && <p className="text-red-500 text-xs mt-1">{errors.licenseNumber}</p>}
                </div>

                {/* Vehicles List */}
                {vehicles.map((vehicle, vIdx) => (
                  <div key={vIdx} className="border-l-4 border-teal-300 pl-4 pb-4">
                    <h4 className="font-medium text-gray-800 mb-3">Vehicle {vIdx + 1}</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Vehicle Type <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={vehicle.vehicleType}
                          onChange={(e) => updateVehicleField(vIdx, 'vehicleType', e.target.value)}
                          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                            errors.vehicle ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-teal-200"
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
                        <label htmlFor="numberPlate" className="block text-sm font-medium text-gray-700 mb-1">
                          Number Plate <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={vehicle.numberPlate}
                          onChange={(e) => updateVehicleField(vIdx, 'numberPlate', e.target.value)}
                          placeholder="AB-1234"
                          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                            errors.vehicle ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-teal-200"
                          }`}
                        />
                      </div>
                    </div>

                    {/* Vehicle Pictures */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Vehicle Pictures
                      </label>
                      {vehicle.vehiclePictures.map((pic, pIdx) => (
                        <div key={pIdx} className="flex gap-2 mb-2">
                          <input
                            type="url"
                            value={pic}
                            onChange={(e) => updateVehiclePicture(vIdx, pIdx, e.target.value)}
                            placeholder={`Vehicle image URL ${pIdx + 1}`}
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
                  className="text-sm text-teal-600 hover:text-teal-800"
                >
                  + Add Another Vehicle
                </button>
                {errors.vehicle && <p className="text-red-500 text-xs mt-1">{errors.vehicle}</p>}
              </div>
            )}

            {/* Password Fields with React Icons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="••••••••"
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.password ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-teal-200"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-600 hover:text-gray-800"
                  >
                    {showPassword ? (
                      <FaEyeSlash size={20} />
                    ) : (
                      <FaEye size={20} />
                    )}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="••••••••"
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 ${
                      errors.confirmPassword ? "border-red-500 focus:ring-red-200" : "border-gray-300 focus:ring-teal-200"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-600 hover:text-gray-800"
                  >
                    {showConfirmPassword ? (
                      <FaEyeSlash size={20} />
                    ) : (
                      <FaEye size={20} />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-medium py-2.5 px-4 rounded-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-300"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <a href="/login" className="font-medium text-teal-600 hover:text-teal-800 hover:underline">
                Sign in here
              </a>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}