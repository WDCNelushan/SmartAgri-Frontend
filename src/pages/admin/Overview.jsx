// pages/admin/AdminOverviewPage.jsx

import { useState, useEffect } from 'react';
import Header from '../../components/header';
import Footer from '../../components/footer';
import apiClient from '../../utils/axiosConfig';
import { toast } from 'react-hot-toast';

export default function AdminOverviewPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    farmers: 0,
    buyers: 0,
    drivers: 0,
    agriOfficers: 0,
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalListings: 0,
    activeTickets: 0,
    newReviews: 0
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [recentTickets, setRecentTickets] = useState([]);
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch all stats in parallel
      const [
        statsRes,
        ordersRes,
        ticketsRes,
        productsRes
      ] = await Promise.all([
        apiClient.get('/api/admin/stats'),
        apiClient.get('/api/orders/recent?limit=5'),
        apiClient.get('/api/tickets/recent?status=open'),
        apiClient.get('/api/reports/top-products?limit=5')
      ]);

      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (ordersRes.data.success) setRecentOrders(ordersRes.data.orders);
      if (ticketsRes.data.success) setRecentTickets(ticketsRes.data.tickets);
      if (productsRes.data.success) setTopProducts(productsRes.data.products);

    } catch (error) {
      console.error("Failed to load dashboard data:", error);
      toast.error("Could not load admin data. Please refresh.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100">
      <Header />

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Dashboard</h1>
        <p className="text-gray-600 mb-8">Welcome back, Administrator. Here's an overview of the SmartAgri system.</p>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Users" value={stats.totalUsers} color="blue" />
          <StatCard title="Farmers" value={stats.farmers} color="green" sub={`${stats.farmersApproved || 0} Approved`} />
          <StatCard title="Buyers" value={stats.buyers} color="teal" />
          <StatCard title="Drivers" value={stats.drivers} color="purple" />
          <StatCard title="Agri Officers" value={stats.agriOfficers} color="indigo" />
          <StatCard title="Total Orders" value={stats.totalOrders} color="orange" />
          <StatCard title="Pending Orders" value={stats.pendingOrders} color="yellow" />
          <StatCard title="Active Tickets" value={stats.activeTickets} color="red" alert={stats.activeTickets > 0} />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* User Distribution */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">User Roles Distribution</h2>
            <div className="space-y-3">
              {[
                { role: 'Farmers', count: stats.farmers, color: 'bg-green-500' },
                { role: 'Buyers', count: stats.buyers, color: 'bg-blue-500' },
                { role: 'Drivers', count: stats.drivers, color: 'bg-purple-500' },
                { role: 'Agri Officers', count: stats.agriOfficers, color: 'bg-indigo-500' }
              ].map((item) => (
                <div key={item.role} className="flex justify-between items-center">
                  <span className="text-gray-700">{item.role}</span>
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 ${item.color} rounded`}></div>
                    <span className="font-medium">{item.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Selling Products */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Top Selling Products</h2>
            <div className="space-y-3">
              {topProducts.length > 0 ? (
                topProducts.map((product, idx) => (
                  <div key={idx} className="flex justify-between items-center py-1 border-b border-gray-100 last:border-0">
                    <span className="text-gray-700">{product.name}</span>
                    <span className="text-teal-600 font-medium">{product.sales} sold</span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No sales data yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Tables Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Orders */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Recent Orders</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Buyer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recentOrders.slice(0, 5).map((order) => (
                    <tr key={order._id}>
                      <td className="px-6 py-4 font-medium text-gray-900">#{order.orderId?.slice(-6)}</td>
                      <td className="px-6 py-4 text-gray-700">{order.buyerName}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          order.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : order.status === 'accepted'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Tickets */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Support Tickets</h2>
            </div>
            <div className="overflow-y-auto max-h-80">
              {recentTickets.length > 0 ? (
                recentTickets.map((ticket) => (
                  <div key={ticket._id} className="p-4 border-b border-gray-100 hover:bg-gray-50">
                    <div className="flex justify-between">
                      <h3 className="font-medium text-gray-900">#{ticket.ticketId}</h3>
                      <span className={`text-xs px-2 py-1 rounded ${
                        ticket.priority === 'high' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {ticket.priority}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mt-1 line-clamp-2">{ticket.subject}</p>
                    <p className="text-gray-500 text-xs mt-1">From: {ticket.userRole}</p>
                  </div>
                ))
              ) : (
                <p className="p-4 text-gray-500 text-sm">No open tickets.</p>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <LinkButton to="/admin/users" label="Manage Users" icon="👥" color="bg-blue-600" />
          <LinkButton to="/admin/orders" label="View All Orders" icon="📦" color="bg-green-600" />
          <LinkButton to="/admin/reports" label="Generate Reports" icon="📊" color="bg-purple-600" />
        </div>
      </main>

      <Footer />
    </div>
  );
}

// Reusable Components
function StatCard({ title, value, color, sub, alert }) {
  const colors = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    teal: 'bg-teal-500',
    purple: 'bg-purple-500',
    indigo: 'bg-indigo-500',
    orange: 'bg-orange-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500'
  };

  return (
    <div className={`bg-white rounded-xl shadow-lg p-6 transition-transform hover:scale-105 ${alert ? 'ring-2 ring-red-300' : ''}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
        </div>
        <div className={`${colors[color]} w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl font-bold`}>
          {value.toString()[0]}
        </div>
      </div>
    </div>
  );
}

function LinkButton({ to, label, icon, color }) {
  return (
    <a
      href={to}
      className={`${color} hover:${color.replace('600', '700')} text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2`}
    >
      <span>{icon}</span>
      {label}
    </a>
  );
}