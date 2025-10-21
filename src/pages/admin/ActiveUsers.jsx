// pages/admin/ActiveUsers.jsx

import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function ActiveUsers() {
  const [users, setUsers] = useState({
    farmers: [],
    buyers: [],
    drivers: [],
    officers: [] // This will now hold BOTH admins and agri officers
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('farmers');
  const [searchTerm, setSearchTerm] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [userToBlock, setUserToBlock] = useState(null);

  useEffect(() => {
    fetchActiveUsers();
  }, []);

  const fetchActiveUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/officers/active-users`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        // Group users by role
        const allUsers = res.data.users || [];
        const officers = res.data.officers || [];

        // Separate admins and agri officers
        const admins = officers.filter(o => o.role === 'admin');
        const agriOfficers = officers.filter(o => o.role === 'agriOfficer');

        // Combine them into one list for the "Officers" tab, keeping their roles
        const combinedOfficers = [
          ...admins.map(admin => ({ ...admin, role: 'admin' })),
          ...agriOfficers.map(officer => ({ ...officer, role: 'agriOfficer' }))
        ];

        const grouped = {
          farmers: allUsers.filter(u => u.role === 'farmer'),
          buyers: allUsers.filter(u => u.role === 'buyer'),
          drivers: allUsers.filter(u => u.role === 'driver'),
          officers: combinedOfficers // Now includes both admins and agri officers
        };

        setUsers(grouped);
      } else {
        toast.error(res.data.message || 'Failed to load active users');
      }
    } catch (error) {
      console.error("Fetch active users error:", error);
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
      const url = userToBlock.isOfficer
        ? `${import.meta.env.VITE_BACKEND_URL}/api/officers/${userToBlock.id}/block`
        : `${import.meta.env.VITE_BACKEND_URL}/api/users/${userToBlock.id}/block`;

      await axios.patch(url, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success(`${userToBlock.roleLabel} has been blocked successfully!`);

      // Remove from state
      setUsers(prev => {
        if (userToBlock.isOfficer) {
          return { ...prev, officers: prev.officers.filter(o => o._id !== userToBlock.id) };
        } else {
          const roleKey = userToBlock.role;
          return {
            ...prev,
            [roleKey]: prev[roleKey].filter(u => u._id !== userToBlock.id)
          };
        }
      });

      setShowModal(false);
      setUserToBlock(null);
    } catch (error) {
      console.error("Block error:", error);
      toast.error(error.response?.data?.message || 'Failed to block user');
      setShowModal(false);
      setUserToBlock(null);
    }
  };

  const openBlockModal = (user, isOfficer = false) => {
    const roleLabel = isOfficer
      ? (user.role === 'admin' ? 'Admin' : 'Agri Officer')
      : (user.role === 'farmer' ? 'Farmer' : user.role === 'buyer' ? 'Buyer' : 'Driver');

    setUserToBlock({
      id: user._id,
      role: user.role,
      roleLabel,
      isOfficer
    });
    setShowModal(true);
  };

  const filteredData = (data) => {
    if (!searchTerm.trim()) return data;
    const term = searchTerm.toLowerCase().trim();
    return data.filter(user =>
      (user.name && user.name.toLowerCase().includes(term)) ||
      (user.email && user.email.toLowerCase().includes(term)) ||
      (user.phone && user.phone.includes(term)) ||
      (user.address && user.address.toLowerCase().includes(term)) ||
      (user.district && user.district.toLowerCase().includes(term)) ||
      (user.driverDetails?.licenseNumber && user.driverDetails.licenseNumber.includes(term))
    );
  };

  const renderTable = (data, columns, actions = true, isOfficer = false) => {
    const filtered = filteredData(data);

    return (
      <div className="overflow-x-auto">
        <table className="w-full table-auto border-collapse">
          <thead>
            <tr className="bg-teal-600 text-white">
              {columns.map(col => (
                <th key={col} className="px-6 py-4 text-left text-sm font-semibold">{col}</th>
              ))}
              {actions && <th className="px-6 py-4 text-left text-sm font-semibold">Actions</th>}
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
              filtered.map(user => (
                <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                  {columns.map(col => {
                    let value = 'N/A';
                    if (col === 'License Number') {
                      value = user.driverDetails?.licenseNumber || 'N/A';
                    } else if (col === 'Role') {
                      // For officers tab, show 'admin' or 'Agri Officer'
                      value = user.role === 'admin' ? 'admin' : 'Agri Officer';
                    } else if (col === 'District') {
                      value = user.district || 'N/A';
                    } else {
                      const key = col.toLowerCase().replace(' ', '');
                      value = user[key] !== undefined ? user[key] : 'N/A';
                    }
                    return <td key={col} className="px-6 py-4 text-sm">{value}</td>;
                  })}
                  {actions && (
                    <td className="px-6 py-4">
                      <button
                        onClick={() => openBlockModal(user, isOfficer)}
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
    return <p className="text-center py-8">Loading active users...</p>;
  }

  return (
    <>
      {/* Tabs */}
      <div className="flex border-b mb-6">
        {[
          { id: 'farmers', label: 'Farmers' },
          { id: 'buyers', label: 'Buyers' },
          { id: 'drivers', label: 'Drivers' },
          { id: 'officers', label: 'Officers' } // This tab now shows both admins and agri officers
        ].map(tab => (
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

      {/* Table */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        {activeTab === 'farmers' &&
          renderTable(users.farmers, ['Name', 'Email', 'Phone', 'Address', 'District'], true)
        }
        {activeTab === 'buyers' &&
          renderTable(users.buyers, ['Name', 'Email', 'Phone', 'Address', 'District'], true)
        }
        {activeTab === 'drivers' &&
          renderTable(users.drivers, ['Name', 'Email', 'Phone', 'Address', 'District', 'License Number'], true)
        }
        {activeTab === 'officers' &&
          renderTable(
            users.officers, // Combined list of admins and agri officers
            ['Name', 'Email', 'Phone', 'NIC', 'District', 'Role'], // Added 'Role' column
            true,
            true // isOfficer = true for blocking logic
          )
        }
      </div>

      {/* Modal */}
      {showModal && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => {
            setShowModal(false);
            setUserToBlock(null);
          }}
        >
          <div 
            className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-gray-900 mb-4">Confirm Block User</h3>
            <p className="text-gray-700 mb-6">
              Are you sure you want to block <strong>{userToBlock?.roleLabel}</strong>? This will deactivate their account.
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
    </>
  );
}