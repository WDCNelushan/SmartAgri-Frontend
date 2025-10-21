// pages/admin/AdminHomePage.jsx

import { useState } from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import OverView from '../admin/Overview';
import AwarenessDashboard from '../admin/awarenessDashBoard';
import OfficerRegistration from '../admin/OfficerRegistration';
import { useAuth } from '../../context/AuthContext';
import Communication from '../admin/Communication';
import SystemUsers from '../admin/Users';
import AboutUsDashboard from '../admin/AboutUsDashboard';
import ContactUsDashboard from '../admin/ContactUsDashboard';
import FAQDashboardPage from '../admin/FAQDashboardPage';
import TicketsDashboard from '../admin/TicketsDashboard';
import AdminNotifications from '../admin/Notifications';
import ProfilePicture from '../../components/ProfilePicture';

export default function AdminHomePage() {
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated) {
    // Optional: Redirect to login
    window.location.href = '/login';
    return null;
  }

  return (
    <div className="bg-gray-50 w-full h-screen flex">
      {/* Sidebar */}
      <div
        className="w-64 h-screen text-white shadow-lg border-r overflow-y-auto"
        style={{
          backgroundColor: '#0F3F22',
          borderColor: '#0A2A18',
          scrollbarWidth: 'thin',
          scrollbarColor: '#0C3220 #0F3F22'
        }}
      >
        <style jsx>{`
          div::-webkit-scrollbar {
            width: 6px;
          }
          div::-webkit-scrollbar-track {
            background: #0F3F22;
            border-radius: 3px;
          }
          div::-webkit-scrollbar-thumb {
            background: #0C3220;
            border-radius: 3px;
          }
          div::-webkit-scrollbar-thumb:hover {
            background: #1A4A2E;
          }
        `}</style>

        {/* Header */}
        <div className="px-6 py-4 border-b" style={{ borderColor: '#0A2A18' }}>
          <h2 className="text-lg font-semibold text-white">Admin Dashboard</h2>
        </div>

        {/* User Profile */}
        <div className="px-6 py-4 border-b" style={{ borderColor: '#0A2A18', backgroundColor: '#0C3220' }}>
          <div className="flex items-center space-x-3">
            <ProfilePicture userData={user} size="w-12 h-12" />
            <div>
              <p className="text-white font-medium text-sm truncate max-w-32">
                {user?.name || 'Admin'}
              </p>
        
              <p className="text-gray-300 text-xs">
                {isAuthenticated ? 'Active Session' : 'Not Authenticated'}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="px-4 py-6 flex-1">
          <div className="space-y-2">
            <div className="text-gray-400 text-xs font-semibold uppercase tracking-wider px-3 py-2">
              Main Menu
            </div>

            <Link to="/admin/OverView" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
              <span className="font-medium">Overview</span>
              <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
            </Link>

            <Link to="/admin/SystemUsers" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
              <span className="font-medium">System Users</span>
              <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
            </Link>

            <Link to="/admin/officer-registration" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
              <span className="font-medium">Officer Registration</span>
              <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
            </Link>

            <Link to="/admin/awarenessDashBoard" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
              <span className="font-medium">Awareness</span>
              <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
            </Link>

            <Link to="/admin/Reviews" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
              <span className="font-medium">Communication</span>
              <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
            </Link>

            {/* <Link to="/admin/Notifications" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
              <span className="font-medium">Notifications</span>
              <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
            </Link> */}

            <Link to="/profile" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
              <span className="font-medium">Profile</span>
              <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
            </Link>

            <Link to="/" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
              <span className="font-medium">Go to Home</span>
              <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
            </Link>

            <button
              onClick={() => {
                localStorage.removeItem('token');
                window.location.href = '/';
              }}
              className="group flex items-center w-full px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm"
            >
              <span className="font-medium">Logout</span>
              <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 h-screen bg-white overflow-auto">
        <div className="p-6">
          <Routes>
            <Route path="OverView" element={<OverView />} />
            <Route path="SystemUsers" element={<SystemUsers />} />
            <Route path="officer-registration" element={<OfficerRegistration />} />
            <Route path="Reviews" element={<AboutUsDashboard />} />
            <Route path="contactDash" element={<ContactUsDashboard />} />
            <Route path="faqDash" element={<FAQDashboardPage />} />
            <Route path="ticketDash" element={<TicketsDashboard />} />
            <Route path="Notifications" element={<AdminNotifications />} />
            <Route path="awarenessDashBoard" element={<AwarenessDashboard />} />

            {/* Catch-all 404 */}
            <Route
              path="*"
              element={
                <div className="bg-gray-100 p-6 rounded text-center">
                  <h1 className="text-2xl font-bold mb-2">404 - Page Not Found</h1>
                  <p className="text-gray-600">The page you're looking for doesn't exist</p>
                </div>
              }
            />
          </Routes>
        </div>
      </div>
    </div>
  );
}