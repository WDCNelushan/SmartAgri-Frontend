// pages/admin/AdminDashboard.jsx

import { useState, useEffect } from "react";
import axios from "axios";
import toast from 'react-hot-toast';
import {
  Users, MessageSquare, Leaf, Truck, Calendar, Star, HelpCircle,
  Ticket, Download, Send, CheckCircle, XCircle, UserX, Clock
} from "lucide-react";
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    allUsers: 0,
    totalFarmers: 0,
    totalBuyers: 0,
    totalDrivers: 0,
    totalAgriOfficers: 0,
    totalAdmins: 0,
    pendingFarmersByDistrict: {},
    rejectedFarmersByDistrict: {},
    approvedFarmersByDistrict: {},
    activeUsersByRole: { farmer: 0, buyer: 0, driver: 0, officer: 0 },
    inactiveUsersByRole: { farmer: 0, buyer: 0, driver: 0, officer: 0 },
    blockedUsersByRole: { farmer: 0, buyer: 0, driver: 0, officer: 0 },
    deactivatedCount: 0,
    communication: {
      totalReviews: 0,
      reviewCounts: { system: 0, farmer: 0, driver: 0 },
      totalMessages: 0,
      messageCounts: { replied: 0, pending: 0 },
      totalTickets: 0,
      ticketCounts: { open: 0, inProgress: 0, closed: 0 },
      totalFAQs: 0,
      latestFAQs: []
    }
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('user'); // default tab

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/officers/dashboard-stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        setStats(res.data.stats);
      } else {
        toast.error(res.data.message || 'Failed to load dashboard data');
      }
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      toast.error('Could not connect to server');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <p className="text-teal-700 font-medium">Loading dashboard...</p>
      </div>
    );
  }

  // Prepare role labels and colors
  const roleLabels = ['Farmers', 'Buyers', 'Drivers', 'Officers'];
  const roleKeys = ['farmer', 'buyer', 'driver', 'officer'];
  const colors = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0'];

  // Helper to create chart data
  const getChartData = (dataObj) => ({
    labels: roleLabels,
    datasets: [{
      data: roleKeys.map(role => dataObj[role] || 0),
      backgroundColor: colors,
      hoverOffset: 8
    }]
  });

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' },
      tooltip: { enabled: true }
    }
  };

  // Prepare bar chart data for pending farmers by district
  const allDistricts = [
    "Ampara", "Anuradhapura", "Badulla", "Batticaloa", "Colombo",
    "Galle", "Gampaha", "Hambantota", "Jaffna", "Kalutara",
    "Kandy", "Kegalle", "Kilinochchi", "Kurunegala", "Mannar",
    "Matale", "Matara", "Monaragala", "Mullaitivu", "Nuwara Eliya",
    "Polonnaruwa", "Puttalam", "Ratnapura", "Trincomalee", "Vavuniya"
  ];

  const pendingData = allDistricts.map(
    district => stats.pendingFarmersByDistrict[district] || 0
  );

  // Chart Data - Communication
  const reviewData = {
    labels: ['System', 'Farmers', 'Drivers'],
    datasets: [{
      data: [
        stats.communication.reviewCounts.system,
        stats.communication.reviewCounts.farmer,
        stats.communication.reviewCounts.driver
      ],
      backgroundColor: ['#4CAF50', '#2196F3', '#FF9800']
    }]
  };

  const messageData = {
    labels: ['Replied', 'Pending'],
    datasets: [{
      data: [
        stats.communication.messageCounts.replied,
        stats.communication.messageCounts.pending
      ],
      backgroundColor: ['#4CAF50', '#F44336']
    }]
  };

  const ticketData = {
    labels: ['Open', 'In Progress', 'Closed'],
    datasets: [{
      data: [
        stats.communication.ticketCounts.open,
        stats.communication.ticketCounts.inProgress,
        stats.communication.ticketCounts.closed
      ],
      backgroundColor: ['#F44336', '#FFC107', '#4CAF50']
    }]
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-green-50 to-emerald-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-green-800">Admin Dashboard</h1>
              <p className="text-gray-600 mt-1">Welcome back! Here's what's happening today</p>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar size={16} />
              <span>{new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6">
        {/* Tabs Navigation */}
        <div className="mb-8 border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('user')}
              className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'user'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Users size={16} />
              User Statistics
            </button>
            <button
              onClick={() => setActiveTab('communication')}
              className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'communication'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <MessageSquare size={16} />
              Communication
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div className="space-y-6">

          {/* User Statistics Tab */}
          {activeTab === 'user' && (
            <section className="bg-white rounded-xl shadow-lg p-6 border border-teal-100">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-teal-800 flex items-center gap-2">
                    <Users size={24} />
                    User Statistics Overview
                  </h2>
                  <p className="text-gray-600 mt-1">Real-time summary of all users</p>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                  <div className="text-3xl font-bold text-blue-600">{stats.allUsers}</div>
                  <div className="flex items-center justify-center gap-2 mt-2 text-blue-700">
                    <Users size={18} />
                    <span className="font-semibold">All Users</span>
                  </div>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                  <div className="text-3xl font-bold text-green-600">{Object.values(stats.activeUsersByRole).reduce((a,b)=>a+b,0)}</div>
                  <div className="flex items-center justify-center gap-2 mt-2 text-green-700">
                    <CheckCircle size={18} />
                    <span className="font-semibold">Active Users</span>
                  </div>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                  <div className="text-3xl font-bold text-gray-600">{Object.values(stats.inactiveUsersByRole).reduce((a,b)=>a+b,0)}</div>
                  <div className="flex items-center justify-center gap-2 mt-2 text-gray-700">
                    <XCircle size={18} />
                    <span className="font-semibold">Inactive Users</span>
                  </div>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                  <div className="text-3xl font-bold text-red-600">{Object.values(stats.blockedUsersByRole).reduce((a,b)=>a+b,0)}</div>
                  <div className="flex items-center justify-center gap-2 mt-2 text-red-700">
                    <XCircle size={18} />
                    <span className="font-semibold">Blocked Users</span>
                  </div>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                  <div className="text-3xl font-bold text-purple-600">{stats.deactivatedCount || 0}</div>
                  <div className="flex items-center justify-center gap-2 mt-2 text-purple-700">
                    <UserX size={18} />
                    <span className="font-semibold">Total Deactivated</span>
                  </div>
                </div>
              </div>

              {/* Row 2: Farmer Status Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                  <div className="text-3xl font-bold text-blue-600">{stats.totalFarmers}</div>
                  <div className="flex items-center justify-center gap-2 mt-2 text-blue-700">
                    <Users size={18} />
                    <span className="font-semibold">All Farmers</span>
                  </div>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                  <div className="text-3xl font-bold text-yellow-600">{Object.values(stats.pendingFarmersByDistrict).reduce((a,b)=>a+b,0)}</div>
                  <div className="flex items-center justify-center gap-2 mt-2 text-yellow-700">
                    <Clock size={18} />
                    <span className="font-semibold">Pending Farmers</span>
                  </div>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                  <div className="text-3xl font-bold text-green-600">{Object.values(stats.approvedFarmersByDistrict).reduce((a,b)=>a+b,0)}</div>
                  <div className="flex items-center justify-center gap-2 mt-2 text-green-700">
                    <CheckCircle size={18} />
                    <span className="font-semibold">Approved Farmers</span>
                  </div>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                  <div className="text-3xl font-bold text-red-600">{Object.values(stats.rejectedFarmersByDistrict).reduce((a,b)=>a+b,0)}</div>
                  <div className="flex items-center justify-center gap-2 mt-2 text-red-700">
                    <XCircle size={18} />
                    <span className="font-semibold">Rejected Farmers</span>
                  </div>
                </div>
              </div>

              {/* Row 3: Role Totals */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                  <div className="text-3xl font-bold text-indigo-600">{stats.totalBuyers}</div>
                  <div className="flex items-center justify-center gap-2 mt-2 text-indigo-700">
                    <Users size={18} />
                    <span className="font-semibold">All Buyers</span>
                  </div>
                </div>
                <div className="bg-teal-50 border border-teal-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                  <div className="text-3xl font-bold text-teal-600">{stats.totalDrivers}</div>
                  <div className="flex items-center justify-center gap-2 mt-2 text-teal-700">
                    <Users size={18} />
                    <span className="font-semibold">All Drivers</span>
                  </div>
                </div>
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                  <div className="text-3xl font-bold text-orange-600">{stats.totalAgriOfficers}</div>
                  <div className="flex items-center justify-center gap-2 mt-2 text-orange-700">
                    <Users size={18} />
                    <span className="font-semibold">All Agri Officers</span>
                  </div>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                  <div className="text-3xl font-bold text-red-600">{stats.totalAdmins}</div>
                  <div className="flex items-center justify-center gap-2 mt-2 text-red-700">
                    <Users size={18} />
                    <span className="font-semibold">All Admins</span>
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div id="report-charts" className="bg-white p-6 rounded-xl shadow-inner">
                <h3 className="text-xl font-semibold text-gray-800 mb-6 text-center">User Distribution by Role</h3>

                {/* Pie Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
                  {/* Active Users Pie Chart */}
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h4 className="text-lg font-medium text-green-800 mb-4 text-center">🟢 Active Users</h4>
                    <Pie data={getChartData(stats.activeUsersByRole)} options={options} />
                  </div>

                  {/* Inactive Users Pie Chart */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="text-lg font-medium text-gray-800 mb-4 text-center">🟡 Inactive Users</h4>
                    <Pie data={getChartData(stats.inactiveUsersByRole)} options={options} />
                  </div>

                  {/* Blocked Users Pie Chart */}
                  <div className="bg-red-50 p-4 rounded-lg">
                    <h4 className="text-lg font-medium text-red-800 mb-4 text-center">🔴 Blocked Users</h4>
                    <Pie data={getChartData(stats.blockedUsersByRole)} options={options} />
                  </div>
                </div>

                {/* Pending Farmers by District - Vertical Bar Chart */}
                <div className="bg-yellow-50 p-6 rounded-lg">
                  <h4 className="text-lg font-medium text-yellow-800 mb-4 text-center">🟨 Pending Farmer Approvals by District</h4>
                  <Bar
                    data={{
                      labels: allDistricts,
                      datasets: [
                        {
                          label: 'Pending Farmers',
                          data: pendingData,
                          backgroundColor: '#FFC107',
                          borderColor: '#F57C00',
                          borderWidth: 1,
                        }
                      ]
                    }}
                    options={{
                      responsive: true,
                      plugins: {
                        legend: { position: 'top' },
                        tooltip: { enabled: true }
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          title: {
                            display: true,
                            text: 'Number of Pending Farmers'
                          },
                          ticks: {
                            precision: 0
                          }
                        },
                        x: {
                          title: {
                            display: true,
                            text: 'District'
                          }
                        }
                      }
                    }}
                  />
                </div>
              </div>
            </section>
          )}

          {/* Communication Tab */}
          {activeTab === 'communication' && (
            <section className="bg-white rounded-xl shadow-lg p-6 border border-teal-100">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-teal-800 flex items-center gap-2">
                    <MessageSquare size={24} />
                    Communication Management
                  </h2>
                  <p className="text-gray-600 mt-1">Monitor reviews, messages, tickets, and FAQs</p>
                </div>
              </div>

              {/* Row 1: Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                {/* Total Reviews */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center flex flex-col items-center justify-between min-h-[200px]">
                  <div>
                    <Star size={32} className="mx-auto text-green-600 opacity-20 mb-2" />
                    <h3 className="text-lg font-bold text-green-800">Total Reviews</h3>
                    <div className="text-3xl font-bold text-green-600 mt-2">{stats.communication.totalReviews}</div>
                  </div>
                  <button 
                    onClick={() => window.location.href = '/admin/Reviews'}
                    className="mt-4 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition-colors w-full"
                  >
                    Manage Reviews
                  </button>
                </div>

                {/* Total Messages */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center flex flex-col items-center justify-between min-h-[200px]">
                  <div>
                    <Send size={32} className="mx-auto text-blue-600 opacity-20 mb-2" />
                    <h3 className="text-lg font-bold text-blue-800">Total Messages</h3>
                    <div className="text-3xl font-bold text-blue-600 mt-2">{stats.communication.totalMessages}</div>
                  </div>
                  <button 
                    onClick={() => window.location.href = '/Admin/ContactDash'}
                    className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors w-full"
                  >
                    View Messages
                  </button>
                </div>

                {/* Total Tickets */}
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 text-center flex flex-col items-center justify-between min-h-[200px]">
                  <div>
                    <Ticket size={32} className="mx-auto text-orange-600 opacity-20 mb-2" />
                    <h3 className="text-lg font-bold text-orange-800">Total Tickets</h3>
                    <div className="text-3xl font-bold text-orange-600 mt-2">{stats.communication.totalTickets}</div>
                  </div>
                  <button 
                    onClick={() => window.location.href = '/Admin/ticketDash'}
                    className="mt-4 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm transition-colors w-full"
                  >
                    Manage Tickets
                  </button>
                </div>

                {/* Total FAQs */}
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 text-center flex flex-col items-center justify-between min-h-[200px]">
                  <div>
                    <HelpCircle size={32} className="mx-auto text-purple-600 opacity-20 mb-2" />
                    <h3 className="text-lg font-bold text-purple-800">Total FAQs</h3>
                    <div className="text-3xl font-bold text-purple-600 mt-2">{stats.communication.totalFAQs}</div>
                  </div>
                  <button 
                    onClick={() => window.location.href = '/Admin/faqDash'}
                    className="mt-4 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm transition-colors w-full"
                  >
                    Manage FAQs
                  </button>
                </div>
              </div>

              {/* Row 2: Pie Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">Review Distribution</h3>
                  <Pie data={reviewData} options={options} />
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">Message Status</h3>
                  <Pie data={messageData} options={options} />
                </div>
                <div className="bg-white p-6 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 text-center">Ticket Status</h3>
                  <Pie data={ticketData} options={options} />
                </div>
              </div>

              {/* Row 3: Latest FAQs Table */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <h3 className="text-lg font-semibold text-gray-800 p-4 bg-gray-50 border-b">Latest 5 FAQs</h3>
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Question</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Answer</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {stats.communication.latestFAQs.length > 0 ? (
                      stats.communication.latestFAQs.map((faq, i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-medium text-gray-900">{faq.question}</td>
                          <td className="px-6 py-4 text-sm text-gray-600 line-clamp-2">{faq.answer}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="2" className="px-6 py-4 text-center text-sm text-gray-500">No FAQs available</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}