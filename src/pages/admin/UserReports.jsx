// pages/admin/UserSummaryDashboard.jsx

import { useEffect, useState } from "react";
import axios from "axios";
import toast from 'react-hot-toast';
import { FileBarChart, Users, Clock, CheckCircle, XCircle, Download } from "lucide-react";
import jsPDF from 'jspdf';

export default function UserReports() {
  const [stats, setStats] = useState({
    allUsers: 0,
    pendingFarmers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    blockedUsers: 0
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('summary'); // 'summary' or 'reports'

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
  const generateReport = () => {
    try {
      toast.loading('Generating user report...');

      const pdf = new jsPDF();
      let currentY = 30;

      // Title
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.text('SmartAgri User Statistics Report', 105, 20, { align: 'center' });

      // Date
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 105, currentY, { align: 'center' });
      currentY += 20;

      // Summary Section
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.setFillColor(240, 240, 240);
      pdf.rect(20, currentY - 5, 170, 12, 'F');
      pdf.text('User Summary Overview', 25, currentY + 2);
      currentY += 15;

      // Table Headers
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Category', 30, currentY);
      pdf.text('Count', 160, currentY);
      currentY += 8;

      // Data Rows
      pdf.setFont('helvetica', 'normal');
      const dataRows = [
        ['Total Registered Users', stats.allUsers],
        ['Pending Farmer Approvals', stats.pendingFarmers],
        ['Active Users', stats.activeUsers],
        ['Inactive Users', stats.inactiveUsers],
        ['Blocked Users', stats.blockedUsers]
      ];

      dataRows.forEach(([category, count]) => {
        if (currentY > 270) {
          pdf.addPage();
          currentY = 30;
        }
        pdf.text(category, 30, currentY);
        pdf.text(count.toString(), 160, currentY);
        currentY += 7;
      });

      currentY += 15;

      // Pie Chart Simulation (Text-based)
      pdf.setFont('helvetica', 'bold');
      pdf.text('User Status Distribution', 25, currentY);
      currentY += 10;

      const colors = ['#4CAF50', '#FFC107', '#F44336', '#9E9E9E'];
      const labels = [
        { label: 'Active', value: stats.activeUsers, color: '#4CAF50' },
        { label: 'Inactive', value: stats.inactiveUsers, color: '#FFC107' },
        { label: 'Blocked', value: stats.blockedUsers, color: '#F44336' },
        { label: 'Pending', value: stats.pendingFarmers, color: '#9E9E9E' }
      ];

      labels.forEach(item => {
        if (item.value > 0) {
          if (currentY > 270) {
            pdf.addPage();
            currentY = 30;
          }
          // Color box
          pdf.setFillColor(item.color);
          pdf.rect(30, currentY - 5, 8, 8, 'F');
          // Label and value
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(0, 0, 0);
          pdf.text(`${item.label}: ${item.value}`, 45, currentY);
          currentY += 10;
        }
      });

      // Footer Note
      currentY += 10;
      pdf.setFont('helvetica', 'italic');
      pdf.setTextColor(100, 100, 100);
      pdf.text('This report includes all registered users across roles.', 25, currentY);

      // Save PDF
      pdf.save(`smartagri_user_report_${new Date().toISOString().split('T')[0]}.pdf`);

      toast.dismiss();
      toast.success('📊 User report downloaded successfully!');
    } catch (err) {
      console.error('Error generating report:', err);
      toast.dismiss();
      toast.error('Failed to generate report');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-green-50">
        <p className="text-teal-700 font-medium">Loading user statistics...</p>
      </div>
    );
  }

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
                  {/* All Users */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                    <div className="text-3xl font-bold text-blue-600">{stats.allUsers}</div>
                    <div className="flex items-center justify-center gap-2 mt-2 text-blue-700">
                      <Users size={18} />
                      <span className="font-semibold">All Users</span>
                    </div>
                  </div>

                  {/* Pending Farmers */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                    <div className="text-3xl font-bold text-yellow-600">{stats.pendingFarmers}</div>
                    <div className="flex items-center justify-center gap-2 mt-2 text-yellow-700">
                      <Clock size={18} />
                      <span className="font-semibold">Pending</span>
                    </div>
                  </div>

                  {/* Active Users */}
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                    <div className="text-3xl font-bold text-green-600">{stats.activeUsers}</div>
                    <div className="flex items-center justify-center gap-2 mt-2 text-green-700">
                      <CheckCircle size={18} />
                      <span className="font-semibold">Active</span>
                    </div>
                  </div>

                  {/* Inactive Users */}
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                    <div className="text-3xl font-bold text-gray-600">{stats.inactiveUsers}</div>
                    <div className="flex items-center justify-center gap-2 mt-2 text-gray-700">
                      <XCircle size={18} />
                      <span className="font-semibold">Inactive</span>
                    </div>
                  </div>

                  {/* Blocked Users */}
                  <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center transform hover:scale-105 transition-transform duration-200">
                    <div className="text-3xl font-bold text-red-600">{stats.blockedUsers}</div>
                    <div className="flex items-center justify-center gap-2 mt-2 text-red-700">
                      <XCircle size={18} />
                      <span className="font-semibold">Blocked</span>
                    </div>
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
                    onClick={generateReport}
                    className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2 mx-auto transition-colors duration-200"
                  >
                    <Download size={20} />
                    Download PDF Report
                  </button>
                </div>

                {/* Quick Stats */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-blue-600">{stats.allUsers}</div>
                    <div className="text-sm text-blue-600">Total Users</div>
                  </div>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-yellow-600">{stats.pendingFarmers}</div>
                    <div className="text-sm text-yellow-600">Pending</div>
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-green-600">{stats.activeUsers}</div>
                    <div className="text-sm text-green-600">Active</div>
                  </div>
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-gray-600">{stats.inactiveUsers}</div>
                    <div className="text-sm text-gray-600">Inactive</div>
                  </div>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-red-600">{stats.blockedUsers}</div>
                    <div className="text-sm text-red-600">Blocked</div>
                  </div>
                </div>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}