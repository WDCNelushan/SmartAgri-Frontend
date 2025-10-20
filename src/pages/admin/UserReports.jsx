// pages/admin/UserReports.jsx

import { useState } from "react";
import toast from 'react-hot-toast';
import { FileBarChart, Download } from "lucide-react";
import { generateUserManagementReport } from '../../utils/generateUserReports';
import axios from "axios";

export default function UserReports() {
  const [loading, setLoading] = useState(false);

  // Generate PDF Report
  const handleGenerateReport = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // Fetch real data from backend
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/officers/full-user-report`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        // Pass real data to PDF generator
        generateUserManagementReport(res.data.data);
      } else {
        toast.error(res.data.message || 'Failed to load report data');
      }
    } catch (error) {
      toast.error("Failed to load data for report");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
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
          disabled={loading}
          className={`px-6 py-3 rounded-lg flex items-center justify-center gap-2 mx-auto transition-colors duration-200 ${
            loading 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-teal-600 hover:bg-teal-700 text-white'
          }`}
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating...
            </>
          ) : (
            <>
              <Download size={20} />
              Download PDF Report
            </>
          )}
        </button>
      </div>
    </section>
  );
}