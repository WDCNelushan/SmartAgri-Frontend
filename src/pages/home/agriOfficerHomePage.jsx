import { useState } from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import OverView from '../agriOfficer/Overview';
import PendingFarmers from '../agriOfficer/PendingFarmers';
import { useAuth } from '../../context/AuthContext';

import AboutUsDashboard from '../agriOfficer/AboutUsDashboard'; 
import ContactUsDashboard from '../agriOfficer/ContactUsDashboard'; 
import FAQDashboardPage from '../agriOfficer/FAQDashboardPage'; 

import ControllerPriceManager from '../agriOfficer/ControllerPriceManager';
import AwarenessDashboard from '../agriOfficer/awarenessDashBoard';
import AgriOfficerNotifications from '../agriOfficer/Notifications';
import ProfilePicture from '../../components/ProfilePicture';


export default function AgriOfficerHomePage() {
    const [userState, setUserState] = useState("agriOfficer"); // Mock user state
    const { user, isAuthenticated } = useAuth(); // Get actual logged user

    return (
        <div className="bg-gray-50 w-full h-screen flex">
        {/* Sidebar */}
        <div className="w-64 h-screen text-white shadow-lg border-r" style={{backgroundColor: '#0F3F22', borderColor: '#0A2A18'}}>
            
            {/* Header */}
            <div className="px-6 py-4 border-b" style={{borderColor: '#0A2A18'}}>
                <h2 className="text-lg font-semibold text-white">Agri Officer Dashboard</h2>
            </div>

            {/* User Profile */}
            <div className="px-6 py-4 border-b" style={{borderColor: '#0A2A18', backgroundColor: '#0C3220'}}>
            <div className="flex items-center space-x-3">
                <ProfilePicture userData={user} size="w-20 h-20" />
                <div>
                <p className="text-white font-medium text-sm">
                    {user?.name || 'Guest Officer'}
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

                <Link to="/AgriOfficer/OverView" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <span className="font-medium">Overview</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

                <Link to="/AgriOfficer/PendingFarmers" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <span className="font-medium">Pending Farmers</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

                <Link to="/AgriOfficer/ControllerPrice" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <span className="font-medium">Controller Price</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

                <Link to="/AgriOfficer/AwarenessDashboard" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <span className="font-medium">Awareness</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

                <Link to="/AgriOfficer/Reviews" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <span className="font-medium">Communication</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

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
                {isAuthenticated && 

                <Routes>
                    <Route path="/OverView" element={<OverView />} />
                    <Route path="/PendingFarmers" element={<PendingFarmers />} />
                    <Route path="/Notifications" element={<AgriOfficerNotifications />} />
                    <Route path="/Reviews" element={<AboutUsDashboard />} />
                    <Route path="/contactDash" element={<ContactUsDashboard />} />
                    <Route path="/faqDash" element={<FAQDashboardPage/>} />
                    <Route path="/ControllerPrice" element={<ControllerPriceManager />} />
                    <Route path="/AwarenessDashboard" element={<AwarenessDashboard />} />

                    <Route path="*" element={
                        <div className="bg-gray-100 p-6 rounded text-center">
                            <h1 className="text-2xl font-bold mb-2">404 - Page Not Found</h1>
                            <p className="text-gray-600">The page you're looking for doesn't exist</p>
                        </div>
                    } />
                </Routes>
                }
            </div>
        </div>
    </div>
    )
}