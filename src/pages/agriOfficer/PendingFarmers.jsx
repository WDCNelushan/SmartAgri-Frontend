// pages/AgriOfficer/PendingFarmers.jsx

import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function PendingFarmers() {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // For modal
  const [showModal, setShowModal] = useState(false);
  const [action, setAction] = useState(''); // 'approved' or 'rejected'
  const [farmerId, setFarmerId] = useState(null);

  // Optional: Prevent background scroll when modal is open
  useEffect(() => {
    if (showModal) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }

    return () => {
      document.body.classList.remove('overflow-hidden');
    };
  }, [showModal]);

  // Fetch pending farmers when component loads
  useEffect(() => {
    fetchPendingFarmers();
  }, []);

  const fetchPendingFarmers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/users/pending-farmers`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.data || !Array.isArray(res.data.farmers)) {
        throw new Error("Invalid data structure");
      }

      setFarmers(res.data.farmers);
    } catch (error) {
      console.error("Error fetching pending farmers:", error);
      toast.error('Failed to load pending farmers');
    } finally {
      setLoading(false);
    }
  };

  const openConfirmModal = (id, actionType) => {
    setFarmerId(id);
    setAction(actionType);
    setShowModal(true);
  };

  const handleConfirm = async () => {
    try {
      const token = localStorage.getItem('token');

      await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/api/users/${farmerId}/status`,
        { status: action },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      toast.success(`Farmer ${action === 'approved' ? 'approved' : 'rejected'} successfully!`);
      setFarmers(prev => prev.filter(farmer => farmer._id !== farmerId));
      setShowModal(false);
    } catch (error) {
      console.error("Approval/Rejection error:", error);
      toast.error(error.response?.data?.message || 'Operation failed. Please try again.');
      setShowModal(false);
    }
  };

  const handleCancel = () => {
    setShowModal(false);
    setFarmerId(null);
    setAction('');
  };

  // Safe filtering
  const filteredFarmers = Array.isArray(farmers)
    ? farmers.filter(farmer =>
        farmer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        farmer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        farmer.phone?.includes(searchTerm) ||
        farmer.address?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        farmer.district?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-green-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-teal-700">Pending Farmers</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Bar */}
        <div className="mb-6">
          <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
            Search Farmers
          </label>
          <div className="relative">
            <input
              type="text"
              id="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, email, phone, address, district..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <svg
              className="absolute right-3 top-3 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full table-auto">
              <thead className="bg-teal-600 text-white">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Phone</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Address</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">District</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      Loading pending farmers...
                    </td>
                  </tr>
                ) : filteredFarmers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      No pending farmers found.
                    </td>
                  </tr>
                ) : (
                  filteredFarmers.map((farmer) => (
                    <tr key={farmer._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm">{farmer.email}</td>
                      <td className="px-6 py-4 text-sm">{farmer.name}</td>
                      <td className="px-6 py-4 text-sm">{farmer.phone}</td>
                      <td className="px-6 py-4 text-sm">{farmer.address}</td>
                      <td className="px-6 py-4 text-sm">{farmer.district}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openConfirmModal(farmer._id, 'approved')}
                            className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg text-sm transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => openConfirmModal(farmer._id, 'rejected')}
                            className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg text-sm transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={handleCancel}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div 
            className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="modal-title" className="text-lg font-bold text-gray-900 mb-4">
              Confirm {action === 'approved' ? 'Approval' : 'Rejection'}
            </h3>
            <p className="text-gray-700 mb-6">
              Are you sure you want to <strong>{action === 'approved' ? 'approve' : 'reject'}</strong> this farmer?  
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className={`px-4 py-2 rounded-lg text-white transition-colors ${
                  action === 'approved'
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {action === 'approved' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}