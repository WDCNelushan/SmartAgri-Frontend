// pages/home/AvailableFarmers.jsx

import { useEffect, useState } from 'react';
import axios from 'axios';

export default function AvailableFarmers() {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function fetchFarmers() {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/users/farmers-approved`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.success && Array.isArray(response.data.farmers)) {
          setFarmers(response.data.farmers);
        } else {
          setError('Failed to load farmers');
        }
      } catch (err) {
        setError('Could not connect to server');
      } finally {
        setLoading(false);
      }
    }
    fetchFarmers();
  }, []);

  const filteredFarmers = farmers.filter(farmer => {
    const term = search.toLowerCase();
    return (
      farmer.name?.toLowerCase().includes(term) ||
      farmer.nic?.toLowerCase().includes(term) ||
      farmer.phone?.toLowerCase().includes(term) ||
      farmer.district?.toLowerCase().includes(term) ||
      farmer.address?.toLowerCase().includes(term)
    );
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <p className="text-teal-700 font-medium">Loading farmers...</p>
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
        <h1 className="text-3xl font-extrabold text-teal-900 mb-8 text-center tracking-tight drop-shadow">Active Farmers</h1>

        {/* Search Bar */}
        <div className="mb-8 flex justify-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, district, address..."
            className="w-full max-w-xl px-5 py-3 border border-teal-300 rounded-xl shadow focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white text-gray-800 text-lg"
          />
        </div>

        {/* Farmer Cards */}
        <div className="space-y-8">
          {filteredFarmers.map((farmer, idx) => (
            <div
              key={farmer.id || farmer._id}
              className={`bg-white rounded-2xl shadow-lg border border-teal-200 p-6 flex items-center gap-6 transition-transform hover:scale-[1.02] ${idx % 2 === 1 ? 'bg-teal-50' : 'bg-white'}`}
            >
              {/* Profile Picture */}
              <img
                src={farmer.profilePic || '/public/placeholder-crop.svg'}
                alt={farmer.name}
                className="w-24 h-24 object-cover rounded-full border-4 border-teal-200 shadow"
              />

              {/* Text Info */}
              <div className="flex-1 min-w-0 ml-6">
                <h2 className="text-xl font-bold text-teal-800 mb-1">{farmer.name}</h2>
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-gray-700 text-base">
                  <span>Phone: <span className="font-medium">{farmer.phone}</span></span>
                  <span>District: <span className="font-medium">{farmer.district}</span></span>
                  <span>Address: <span className="font-medium">{farmer.address}</span></span>
                </div>
              </div>

              {/* Farm Pictures (2 squares) */}
              {farmer.farmerDetails?.farmPictures?.length > 0 && (
                <div className="flex gap-2">
                  {farmer.farmerDetails.farmPictures.slice(0, 2).map((img, idx) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`Farm ${idx + 1}`}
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