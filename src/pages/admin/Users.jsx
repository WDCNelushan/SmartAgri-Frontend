<<<<<<< HEAD
// pages/Admin/SystemUsersPage.jsx

import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function SystemUsers() {
  const [activeTab, setActiveTab] = useState('farmers'); // Default: Farmers
  const [users, setUsers] = useState({
    farmers: [],
    buyers: [],
    drivers: [],
    officers: []
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // For modal
  const [showModal, setShowModal] = useState(false);
  const [userToBlock, setUserToBlock] = useState(null);

  // Fetch all users when component loads
  useEffect(() => {
    fetchAllUsers();
  }, []);

  const fetchAllUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        const { users: allUsers, officers } = res.data;

        setUsers({
          farmers: allUsers
            .filter(u => u.role === 'farmer')
            .filter(farmer => farmer.farmerDetails?.status === 'approved'),
          buyers: allUsers.filter(u => u.role === 'buyer' && !u.isBlocked),
          drivers: allUsers.filter(u => u.role === 'driver' && !u.isBlocked),
          officers: (officers || []).filter(o => !o.isBlocked)
        });
      } else {
        toast.error(res.data.message || 'Failed to load users');
      }
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error('Session expired. Please log in again.');
        window.location.href = '/login';
      } else {
        toast.error('Could not connect to server');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBlockUser = async () => {
    if (!userToBlock) return;

    try {
      const token = localStorage.getItem('token');

      await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/api/users/${userToBlock.id}/block`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      toast.success(`${userToBlock.role.charAt(0).toUpperCase() + userToBlock.role.slice(1)} has been blocked successfully!`);

      // Remove from UI
      setUsers(prev => ({
        ...prev,
        farmers: prev.farmers.filter(u => u._id !== userToBlock.id),
        buyers: prev.buyers.filter(u => u._id !== userToBlock.id),
        drivers: prev.drivers.filter(u => u._id !== userToBlock.id),
        officers: prev.officers.filter(o => o._id !== userToBlock.id)
      }));

      // Close modal
      setShowModal(false);
      setUserToBlock(null);
    } catch (error) {
      console.error("Block error:", error);
      toast.error(error.response?.data?.message || 'Failed to block user');
      setShowModal(false);
      setUserToBlock(null);
    }
  };

  const openBlockModal = (id, role) => {
    setUserToBlock({ id, role });
    setShowModal(true);
  };

  // Filter data based on search term
  const filteredData = (data) => {
    if (!searchTerm.trim()) return data;
    
    const term = searchTerm.toLowerCase().trim();
    return data.filter(user =>
      user.name?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term) ||
      user.phone?.includes(term) ||
      user.address?.toLowerCase().includes(term) ||
      user.district?.toLowerCase().includes(term) ||
      user.driverDetails?.licenseNumber?.includes(term) ||
      user.role?.toLowerCase().includes(term)
    );
  };

  const renderTable = (data, columns, actions = true) => {
    const filtered = filteredData(data);

    return (
      <div className="overflow-x-auto">
        <table className="w-full table-auto border-collapse">
          <thead>
            <tr className="bg-teal-600 text-white">
              {columns.map((col) => (
                <th key={col} className="px-6 py-4 text-left text-sm font-semibold">
                  {col}
                </th>
              ))}
              {actions && (
                <th className="px-6 py-4 text-left text-sm font-semibold">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="px-6 py-8 text-center text-gray-500">
                  No records found matching "{searchTerm}".
                </td>
              </tr>
            ) : (
              filtered.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                  {columns.map((col) => (
                    <td key={col} className="px-6 py-4 text-sm">
                      {col === 'License Number'
                        ? user.driverDetails?.licenseNumber || 'N/A'
                        : col === 'Role'
                          ? user.role.replace('agriOfficer', 'Agri Officer')
                          : user[col.toLowerCase().replace(' ', '')]
                            ? user[col.toLowerCase().replace(' ', '')]
                            : 'N/A'}
                    </td>
                  ))}
                  {actions && (
                    <td className="px-6 py-4">
                      <button
                        onClick={() => openBlockModal(user._id, user.role)}
                        className="bg-red-600 hover:bg-red-700 text-white py-1 px-3 rounded text-sm transition-colors"
                      >
                        Block
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <p className="text-teal-700 font-medium">Loading system users...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-green-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-teal-700">System Users</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-2">
        {/* Tabs */}
        <div className="flex border-b mb-6">
          {[
            { id: 'farmers', label: 'Farmers' },
            { id: 'buyers', label: 'Buyers' },
            { id: 'drivers', label: 'Drivers' },
            { id: 'officers', label: 'Officers' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 font-medium capitalize transition-colors border-b-2 ${
                activeTab === tab.id
                  ? 'border-teal-600 text-teal-700'
                  : 'border-transparent text-gray-600 hover:text-teal-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* Table Content */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          {activeTab === 'farmers' &&
            renderTable(
              users.farmers,
              ['Name', 'Email', 'Phone', 'Address', 'District'],
              true
            )
          }

          {activeTab === 'buyers' &&
            renderTable(
              users.buyers,
              ['Name', 'Email', 'Phone', 'Address', 'District'],
              true
            )
          }

          {activeTab === 'drivers' &&
            renderTable(
              users.drivers,
              ['Name', 'Email', 'Phone', 'Address', 'District', 'License Number'],
              true
            )
          }

          {activeTab === 'officers' &&
            renderTable(
              users.officers,
              ['Name', 'Email', 'Phone', 'NIC', 'District', 'Role'],
              true
            )
          }
        </div>
      </main>

      {/* Centered Popup Modal */}
      {/* Centered Popup Modal with Blurred Background */}
      {showModal && (
        <div 
          className="fixed inset-0 backdrop-blur-sm bg-white/30 flex items-center justify-center z-50 p-4"
          onClick={() => {
            // Optional: Close modal when clicking outside
            // Remove if you want only "Cancel" button to close
            setShowModal(false);
            setUserToBlock(null);
          }}
        >
          <div 
            className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 mx-4"
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
          >
            <h3 className="text-lg font-bold text-gray-900 mb-4">Confirm Block User</h3>
            <p className="text-gray-700 mb-6">
              Are you sure you want to block <strong>{userToBlock?.role}</strong>? 
              This will deactivate their account permanently.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowModal(false);
                  setUserToBlock(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBlockUser}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                Block User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
=======

export default function SystemUsers() {
    return (
        <div className="bg-gray-100 p-6 rounded">
            <h1 className="text-2xl font-bold mb-4">Overview</h1>
            <p className="text-gray-600">Here you can find an overview of your admin's performance.</p>
        </div>
    );
}
>>>>>>> feature/crop_management/Asuzon
