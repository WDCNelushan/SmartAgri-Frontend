// pages/admin/UserReports.jsx

import { useEffect, useState } from "react";
import axios from "axios";
import toast from 'react-hot-toast';
import { FileBarChart, Users, Clock, CheckCircle, XCircle, Download } from "lucide-react";
import { generateUserManagementReport } from '../../utils/generateUserReports';
import { Pie , Bar} from 'react-chartjs-2';

// Register Chart.js components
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

// List of all 25 districts in Sri Lanka (sorted alphabetically)
const allDistricts = [
  "Ampara", "Anuradhapura", "Badulla", "Batticaloa", "Colombo", 
  "Galle", "Gampha", "Hambantota", "Jaffna", "Kalutara", 
  "Kandy", "Kegalle", "Kilinochchi", "Kurunegala", "Mannar", 
  "Matale", "Matara", "Monaragala", "Mullaitivu", "Nuwara Eliya", 
  "Polonnaruwa", "Puttalam", "Ratnapura", "Trincomalee", "Vavuniya"
];


export default function UserReports() {
  const [stats, setStats] = useState({
    allUsers: 0,
    pendingFarmersByDistrict: {},
    activeUsersByRole: { farmer: 0, buyer: 0, driver: 0, officer: 0 },
    inactiveUsersByRole: { farmer: 0, buyer: 0, driver: 0, officer: 0 },
    blockedUsersByRole: { farmer: 0, buyer: 0, driver: 0, officer: 0 }
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('summary');

  // Fetch user statistics
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/officers/user-stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data.success) {
          setStats(res.data.stats);
        } else {
          toast.error(res.data.message || 'Failed to load user stats');
        }
      } catch (error) {
        console.error("Error fetching user stats:", error);
        toast.error('Could not connect to server');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // Generate PDF Report
  const handleGenerateReport = async () => {
  try {
    const token = localStorage.getItem('token');
    
    // Fetch real data from backend
    const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/officers/full-user-report`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    if (res.data.success) {
      // Pass real data to PDF generator
      generateUserManagementReport(res.data.data);
    }
  } catch (error) {
    toast.error("Failed to load data for report");
    console.log(error);
  }
};

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <p className="text-teal-700 font-medium">Loading user statistics...</p>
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
  const pendingData = allDistricts.map(
    district => stats.pendingFarmersByDistrict[district] || 0
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white">
      {/* Main */}
      <div className="flex flex-col">
        <main className="flex-1 p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-teal-800 mb-2">User Management Dashboard</h1>
            <p className="text-gray-600">Monitor and manage all platform users</p>
          </div>

          {/* Tabs Navigation */}
          <div className="mb-8">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setActiveTab('summary')}
                  className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === 'summary'
                      ? 'border-teal-500 text-teal-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Users size={16} />
                  User Summary
                </button>
                <button
                  onClick={() => setActiveTab('reports')}
                  className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === 'reports'
                      ? 'border-teal-500 text-teal-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <FileBarChart size={16} />
                  Reports
                </button>
              </nav>
            </div>
          </div>

          {/* Tab Content */}
          <div className="space-y-6">
            {/* User Summary */}
            {activeTab === 'summary' && (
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
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                    <div className="text-3xl font-bold text-yellow-600">{Object.values(stats.pendingFarmersByDistrict).reduce((a,b)=>a+b,0)}</div>
                    <div className="flex items-center justify-center gap-2 mt-2 text-yellow-700">
                      <Clock size={18} />
                      <span className="font-semibold">Pending</span>
                    </div>
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                    <div className="text-3xl font-bold text-green-600">{Object.values(stats.activeUsersByRole).reduce((a,b)=>a+b,0)}</div>
                    <div className="flex items-center justify-center gap-2 mt-2 text-green-700">
                      <CheckCircle size={18} />
                      <span className="font-semibold">Active</span>
                    </div>
                  </div>
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                    <div className="text-3xl font-bold text-gray-600">{Object.values(stats.inactiveUsersByRole).reduce((a,b)=>a+b,0)}</div>
                    <div className="flex items-center justify-center gap-2 mt-2 text-gray-700">
                      <XCircle size={18} />
                      <span className="font-semibold">Inactive</span>
                    </div>
                  </div>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                    <div className="text-3xl font-bold text-red-600">{Object.values(stats.blockedUsersByRole).reduce((a,b)=>a+b,0)}</div>
                    <div className="flex items-center justify-center gap-2 mt-2 text-red-700">
                      <XCircle size={18} />
                      <span className="font-semibold">Blocked</span>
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
                              precision: 0 // Whole numbers only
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

                {/* Additional Info */}
                <div className="mt-6 p-4 bg-teal-50 border border-teal-200 rounded-lg">
                  <p className="text-teal-800 text-sm">
                    <strong>Note:</strong> "Pending" refers to farmers awaiting Agri Officer approval.
                    "Inactive" means no login activity for over 2 years (as per system policy).
                  </p>
                </div>
              </section>
            )}

            {/* Reports Section */}
            {activeTab === 'reports' && (
              <section className="bg-white rounded-xl shadow-lg p-6 border border-teal-100">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-teal-800 flex items-center gap-2">
                      <FileBarChart size={24} />
                      User Report Generation
                    </h2>
                    <p className="text-gray-600 mt-1">Download comprehensive user statistics as PDF</p>
                  </div>
                </div>

                {/* Simple Report Section */}
                <div className="bg-teal-50 border border-teal-200 rounded-lg p-6 text-center">
                  <div className="flex items-center justify-center gap-3 mb-4">
                    <FileBarChart className="text-teal-600" size={32} />
                    <h3 className="text-xl font-semibold text-teal-800">Generate Report</h3>
                  </div>
                  <p className="text-teal-600 mb-6">
                    Download a professional PDF report containing user statistics and distribution.
                  </p>
                  <button 
                    onClick={handleGenerateReport}
                    className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 mx-auto transition-colors duration-200"
                  >
                    <Download size={20} />
                    Download PDF Report
                  </button>
                </div>

              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}