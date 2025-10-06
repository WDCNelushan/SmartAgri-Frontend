// pages/admin/InactiveUsers.jsx

import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function InactiveUsers() {
  const [users, setUsers] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');
  const [searchTerm, setSearchTerm] = useState('');

  // For modal
  const [showModal, setShowModal] = useState(false);
  const [userToDeactivate, setUserToDeactivate] = useState(null);

  useEffect(() => {
    fetchInactiveUsers();
  }, []);

  const fetchInactiveUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/officers/inactive-users`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setUsers(res.data.users || []);
        setOfficers(res.data.officers || []);
      } else {
        toast.error(res.data.message || 'Failed to load inactive users');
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

  const handleDeactivateUser = async () => {
    if (!userToDeactivate) return;

    try {
      const token = localStorage.getItem('token');

      await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/api/users/${userToDeactivate.id}/block`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(`${userToDeactivate.role} has been deactivated successfully!`);

      // Remove from list
      if (userToDeactivate.isOfficer) {
        setOfficers(prev => prev.filter(o => o._id !== userToDeactivate.id));
      } else {
        setUsers(prev => prev.filter(u => u._id !== userToDeactivate.id));
      }

      // Close modal
      setShowModal(false);
      setUserToDeactivate(null);
    } catch (error) {
      console.error("Deactivation error:", error);
      toast.error(error.response?.data?.message || 'Failed to deactivate user');
      setShowModal(false);
      setUserToDeactivate(null);
    }
  };

  const openDeactivateModal = (id, role, isOfficer = false) => {
    setUserToDeactivate({ id, role, isOfficer });
    setShowModal(true);
  };

  // Filter data based on search term
  const filteredUsers = users.filter(u => {
    const term = searchTerm.toLowerCase().trim();
    return (
      u.name?.toLowerCase().includes(term) ||
      u.email?.toLowerCase().includes(term) ||
      u.role?.toLowerCase().includes(term)
    );
  });

  const filteredOfficers = officers.filter(o => {
    const term = searchTerm.toLowerCase().trim();
    return (
      o.name?.toLowerCase().includes(term) ||
      o.email?.toLowerCase().includes(term) ||
      o.role?.toLowerCase().includes(term)
    );
  });

  // Reusable table renderer
  const renderTable = (data, columns, actions = true, isOfficer = false) => {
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
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="px-6 py-8 text-center text-gray-500">
                  No records found matching "{searchTerm}".
                </td>
              </tr>
            ) : (
              data.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                  {columns.map((col) => (
                    <td key={col} className="px-6 py-4 text-sm">
                      {col === 'License Number'
                        ? user.driverDetails?.licenseNumber || 'N/A'
                        : col === 'Role'
                          ? (user.role === 'agriOfficer' ? 'Agri Officer' : user.role.charAt(0).toUpperCase() + user.role.slice(1))
                          : col === 'NIC'
                            ? user.nic || 'N/A'
                            : col === 'Last Login'
                              ? user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'N/A'
                              : user[col.toLowerCase().replace(/\s/g, '')] || user[col.toLowerCase()] || 'N/A'}
                    </td>
                  ))}
                  {actions && (
                    <td className="px-6 py-4">
                      <button
                        onClick={() => openDeactivateModal(user._id, user.role, isOfficer)}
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

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-green-50">
      <p className="text-teal-700 font-medium">Loading inactive users...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-green-50">
      <main className="max-w-7xl mx-auto px-4 py-2">
        {/* Tabs */}
        <div className="flex border-b mb-6">
          {[
            { id: 'users', label: 'Users' },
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
            placeholder="Search inactive accounts..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* Table Content */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          {activeTab === 'users' &&
            renderTable(
              filteredUsers,
              ['Name', 'Email', 'Role', 'Last Login'],
              true,
              false
            )
          }
          {activeTab === 'officers' &&
            renderTable(
              filteredOfficers,
              ['Name', 'Email', 'NIC', 'Role', 'Last Login'],
              true,
              true
            )
          }
        </div>
      </main>

      {/* Deactivation Confirmation Modal */}
      {showModal && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => {
            setShowModal(false);
            setUserToDeactivate(null);
          }}
        >
          <div 
            className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-gray-900 mb-4">Confirm Deactivation</h3>
            <p className="text-gray-700 mb-6">
              Are you sure you want to deactivate this <strong>{userToDeactivate?.role.replace('agriOfficer', 'Agri Officer')}</strong>? This will permanently block their account.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => { 
                  setShowModal(false); 
                  setUserToDeactivate(null); 
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeactivateUser}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                Deactivate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}