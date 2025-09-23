import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

export default function InactiveUsers() {
  const [users, setUsers] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);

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
        setUsers(res.data.users);
        setOfficers(res.data.officers);
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        toast.error('Session expired.');
        window.location.href = '/login';
      } else {
        toast.error('Could not load inactive users');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBlockUser = async (id, role, isOfficer = false) => {
    if (!window.confirm(`Deactivate this ${role}?`)) return;

    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/api/users/${id}/block`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success(`${role} deactivated successfully!`);
      // Remove from list
      if (isOfficer) {
        setOfficers(prev => prev.filter(o => o._id !== id));
      } else {
        setUsers(prev => prev.filter(u => u._id !== id));
      }
    } catch (error) {
      toast.error('Deactivation failed');
    }
  };

  if (loading) return <p>Loading inactive users...</p>;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Inactive Accounts</h1>
      <p className="text-gray-600 mb-8">Accounts inactive for over 2 years</p>

      {/* Farmers & Buyers */}
      {(users.length > 0 || officers.length > 0) ? (
        <div className="space-y-8">
          {users.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Farmers, Buyers, Drivers</h2>
              <table className="w-full table-auto border-collapse">
                <thead>
                  <tr className="bg-teal-600 text-white">
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Last Login</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id} className="border-b hover:bg-gray-100">
                      <td className="px-4 py-2">{u.name}</td>
                      <td className="px-4 py-2">{u.email}</td>
                      <td className="px-4 py-2 capitalize">{u.role}</td>
                      <td className="px-4 py-2">{new Date(u.lastLogin).toLocaleDateString()}</td>
                      <td className="px-4 py-2">
                        <button
                          onClick={() => handleBlockUser(u._id, u.role, false)}
                          className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
                        >
                          Deactivate
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {officers.length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Agri Officers & Admins</h2>
              <table className="w-full table-auto border-collapse">
                <thead>
                  <tr className="bg-teal-600 text-white">
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Last Login</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {officers.map(o => (
                    <tr key={o._id} className="border-b hover:bg-gray-100">
                      <td className="px-4 py-2">{o.name}</td>
                      <td className="px-4 py-2">{o.email}</td>
                      <td className="px-4 py-2">{o.role === 'agriOfficer' ? 'Agri Officer' : 'Admin'}</td>
                      <td className="px-4 py-2">{new Date(o.lastLogin).toLocaleDateString()}</td>
                      <td className="px-4 py-2">
                        <button
                          onClick={() => handleBlockUser(o._id, o.role, true)}
                          className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm"
                        >
                          Deactivate
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <p className="text-gray-500">No inactive users found.</p>
      )}
    </div>
  );
}