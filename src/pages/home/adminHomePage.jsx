import { useState } from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import { Package, ShoppingCart, Users, Home, Star, BookOpen} from 'lucide-react';
import OverView from '../admin/Overview';
import OfficerRegistration from '../admin/OfficerRegistration';
import { useAuth } from '../../context/AuthContext';
import Communication from '../admin/Communication';
import SystemUsers from '../admin/Users';
import Awareness from '../admin/Awareness';
import InactiveUsers from '../admin/InactiveUsers';
import AboutUsDashboard from '../admin/AboutUsDashboard'; 
import ContactUsDashboard from '../admin/ContactUsDashboard'; 
import FAQDashboardPage from '../admin/FAQDashboardPage';
import TicketsDashboard from '../admin/TicketsDashboard';
import AdminNotifications from '../admin/Notifications';
import { getUserProfilePictureUrl } from '../../utils/azureBackendForUsersApi';

export default function AdminHomePage() {
    const [userState, setUserState] = useState("admin"); // Mock user state
    const { user, isAuthenticated } = useAuth(); // Get actual logged user

    return (
        <div className="bg-gray-50 w-full h-screen flex">
        {/* Sidebar */}
        <div className="w-64 h-screen bg-green-800 text-white shadow-2xl border-r border-green-700">
            
            {/* Logo */}
            <div className="px-6 py-6 border-b border-green-700 bg-gradient-to-r from-green-800 to-green-700">
            <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">🛒</span>
                </div>
                <div>
                <h2 className="text-xl font-bold text-white">SmartAgri</h2>
                <p className="text-green-200 text-sm font-medium">Admin Dashboard</p>
                </div>
            </div>
            </div>

            {/* User Profile */}
            <div className="px-6 py-4 border-b border-green-700 bg-green-700/50">
            <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-semibold">
                    {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                </span>
                </div>
                <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">
                    {user?.name || 'Admin User'}
                </p>
                <p className="text-green-200 text-xs capitalize">
                    {user?.role || 'Administrator'}
                </p>
                </div>
            </div>
            </div>

            <nav className="px-4 py-6 flex-1">
            <div className="space-y-2">
                {/* Overview Link */}
                <div className="mb-4">
                <p className="px-3 text-xs font-medium text-green-300 uppercase tracking-wider">DASHBOARD</p>
                </div>

                <Link to="" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md">
                <Home className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Overview</span>
                </Link>

                <Link to="users" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md">
                <Users className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                <span className="font-medium">System Users</span>
                </Link>

                <Link to="officer-registration" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md">
                <Package className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Officer Registration</span>
                </Link>

                <Link to="inactive-users" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md">
                <Users className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Inactive Users</span>
                </Link>

                <Link to="communication" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md">
                <ShoppingCart className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Communication</span>
                </Link>

                <Link to="awareness" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md">
                <BookOpen className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Awareness</span>
                </Link>

                <Link to="aboutus" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md">
                <Star className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                <span className="font-medium">About Us</span>
                </Link>

                <Link to="contactus" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md">
                <Package className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Contact Us</span>
                </Link>

                <Link to="faq" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md">
                <BookOpen className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                <span className="font-medium">FAQ</span>
                </Link>

                <Link to="tickets" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md">
                <Package className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Tickets</span>
                </Link>

                <Link to="notifications" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md">
                <Package className="w-5 h-5 mr-3 group-hover:scale-110 transition-transform" />
                <span className="font-medium">Notifications</span>
                </Link>
            </div>
            </nav>

            {/* Logout */}
            <div className="px-6 py-4 border-t border-green-700 bg-green-700/30">
            <button
                onClick={() => {
                if (window.confirm('Are you sure you want to logout?')) {
                    window.location.href = '/login';
                }
                }}
                className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white py-2 px-4 rounded-lg font-medium transition-all duration-200 shadow-sm hover:shadow-md transform hover:scale-[0.98] active:scale-95"
            >
                Logout
            </button>
            </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
            {/* Header */}
            <div className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
                <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                    <img
                    src={getUserProfilePictureUrl(user)}
                    alt="Profile"
                    className="w-8 h-8 rounded-full object-cover border-2 border-green-300"
                    onError={(e) => {
                        e.target.src = '/images/default-profile.png';
                    }}
                    />
                    <span className="text-sm font-medium text-gray-700">
                    {user?.name || 'Admin User'}
                    </span>
                </div>
                </div>
            </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto bg-gray-50 p-6">
            <Routes>
                <Route index element={<OverView />} />
                <Route path="users" element={<SystemUsers />} />
                <Route path="officer-registration" element={<OfficerRegistration />} />
                <Route path="inactive-users" element={<InactiveUsers />} />
                <Route path="communication" element={<Communication />} />
                <Route path="awareness" element={<Awareness />} />
                <Route path="aboutus" element={<AboutUsDashboard />} />
                <Route path="contactus" element={<ContactUsDashboard />} />
                <Route path="faq" element={<FAQDashboardPage />} />
                <Route path="tickets" element={<TicketsDashboard />} />
                <Route path="notifications" element={<AdminNotifications />} />
            </Routes>
            </div>
        </div>
        </div>
    );
}