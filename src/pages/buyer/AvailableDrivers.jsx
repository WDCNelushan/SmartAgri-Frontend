import { useEffect, useState } from 'react';
import axios from 'axios';

export default function AvailableDrivers() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchDrivers() {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/users/drivers-available`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.success && Array.isArray(response.data.drivers)) {
          setDrivers(response.data.drivers);
        } else {
          setError('Failed to load drivers');
        }
      } catch (err) {
        setError('Could not connect to server');
      } finally {
        setLoading(false);
      }
    }
    fetchDrivers();
  }, []);

  const filteredDrivers = drivers.filter(driver => {
    const term = search.toLowerCase();
    return (
      driver.name?.toLowerCase().includes(term) ||
      driver.nic?.toLowerCase().includes(term) ||
      driver.phone?.toLowerCase().includes(term) ||
      driver.district?.toLowerCase().includes(term) ||
      driver.address?.toLowerCase().includes(term) ||
      driver.driverDetails?.licenseNumber?.toLowerCase().includes(term) ||
      driver.driverDetails?.vehicleType?.toLowerCase().includes(term) ||
      driver.driverDetails?.numberPlate?.toLowerCase().includes(term)
    );
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <p className="text-teal-700 font-medium">Loading drivers...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50">
        <p className="text-red-700 font-medium">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-100 via-green-50 to-emerald-100 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <h1 className="text-3xl font-extrabold text-teal-900 mb-8 text-center tracking-tight drop-shadow">Available Drivers</h1>

        {/* Search Bar */}
        <div className="mb-8 flex justify-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, district, address, license, vehicle type, plate..."
            className="w-full max-w-xl px-5 py-3 border border-teal-300 rounded-xl shadow focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white text-gray-800 text-lg"
          />
        </div>

        {/* Driver Cards */}
        <div className="space-y-8">
          {filteredDrivers.map((driver, idx) => (
            <div
              key={driver.id || driver._id}
              className={`bg-white rounded-2xl shadow-lg border border-teal-200 p-6 flex items-center gap-6 transition-transform hover:scale-[1.02] ${idx % 2 === 1 ? 'bg-teal-50' : 'bg-white'}`}
            >
              {/* Profile Picture */}
              <img
                src={driver.profilePic || '/public/placeholder-crop.svg'}
                alt={driver.name}
                className="w-24 h-24 object-cover rounded-full border-4 border-teal-200 shadow"
              />

              {/* Text Info */}
              <div className="flex-1 min-w-0 ml-6">
                <h2 className="text-xl font-bold text-teal-800 mb-1">{driver.name}</h2>
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-gray-700 text-base">
                  <span>Phone: <span className="font-medium">{driver.phone}</span></span>
                  <span>District: <span className="font-medium">{driver.district}</span></span>
                  <span>Address: <span className="font-medium">{driver.address}</span></span>
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-gray-600 text-sm mt-2">
                  <span>License Number: <span className="font-semibold text-teal-700">{driver.driverDetails?.licenseNumber}</span></span>
                  <span>Vehicle: <span className="font-semibold text-teal-700">{driver.driverDetails?.vehicleType}</span></span>
                  <span> Number Plate: <span className="font-semibold text-teal-700">{driver.driverDetails?.numberPlate}</span></span>
                </div>
              </div>

              {/* Vehicle Pictures (2 squares) */}
              {driver.driverDetails?.vehiclePictures?.length > 0 && (
                <div className="flex gap-2">
                  {driver.driverDetails.vehiclePictures.slice(0, 2).map((img, idx) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`Vehicle ${idx + 1}`}
                      className="w-20 h-20 object-cover rounded-xl border-2 border-teal-200 shadow"
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
