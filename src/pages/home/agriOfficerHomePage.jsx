import { useState } from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import { Package, ShoppingCart, Users, Home, Star } from 'lucide-react';
import OverView from '../agriOfficer/Overview';
import PendingFarmers from '../agriOfficer/PendingFarmers';
import { useAuth } from '../../context/AuthContext';

import AboutUsDashboard from '../agriOfficer/AboutUsDashboard'; 
import ContactUsDashboard from '../agriOfficer/ContactUsDashboard'; 
import FAQDashboardPage from '../agriOfficer/FAQDashboardPage'; 

import ControllerPriceManager from '../agriOfficer/ControllerPriceManager';
import AwarenessDashboard from '../agriOfficer/awarenessDashBoard';
import AgriOfficerNotifications from '../agriOfficer/Notifications';
import { getUserProfilePictureUrl } from '../../utils/azureBackendForUsersApi';


export default function AgriOfficerHomePage() {
    const [userState, setUserState] = useState("agriOfficer"); // Mock user state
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
                <p className="text-green-200 text-sm font-medium">Agri Officer Dashboard</p>
                </div>
            </div>
            </div>

            {/* User Profile */}
            <div className="px-6 py-4 border-b border-green-700 bg-green-700/50">
            <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-green-500 flex items-center justify-center">
                    <img 
                        src={getUserProfilePictureUrl(user)} 
                        alt={user?.name || 'User'} 
                        className="w-full h-full object-cover"
                        onError={(e) => {
                            e.target.src = '/images/default-profile.png';
                        }}
                    />
                </div>
                <div>
                <p className="text-white font-medium text-sm">
                    {user?.name || 'Guest Officer'}
                </p>
                <p className="text-green-200 text-xs">
                    {isAuthenticated ? 'Active Session' : 'Not Authenticated'}
                </p>
                </div>
            </div>
            </div>

            {/* Navigation Menu */}
            <nav className="px-4 py-6 flex-1">
            <div className="space-y-2">
                <div className="text-green-200 text-xs font-semibold uppercase tracking-wider px-3 py-2">
                Main Menu
                </div>

                <Link to="/" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <Home className="w-4 h-4 mr-3" />
                <span className="font-medium">Go to Home</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

                <Link to="/AgriOfficer/OverView" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <span className="font-medium">Overview</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

                <Link to="/AgriOfficer/PendingFarmers" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <Package className="w-4 h-4 mr-3" />
                <span className="font-medium">Pending Farmers</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

<<<<<<< HEAD
                {/*<Link to="/AgriOfficer/Awareness" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
=======
                <Link to="/AgriOfficer/AwarenessDashboard" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
>>>>>>> feature/crop_management/Asuzon
                <ShoppingCart className="w-4 h-4 mr-3" />
                <span className="font-medium">Awareness</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

                <Link to="/AgriOfficer/Reviews" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <BookOpen className="w-4 h-4 mr-3" />
                <span className="font-medium">Communication</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>*/}
            </div>
            </nav>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-green-700 bg-green-700/50">
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-green-200 text-xs">System Active</span>
                </div>
                <button className="text-green-200 hover:text-white transition-colors duration-200">
                <span className="text-sm">⚙️</span>
                </button>
            </div>
            </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 h-screen bg-white overflow-auto">
            <div className="p-6">
                {isAuthenticated && 

                <Routes path="/*">
<<<<<<< HEAD
                    <Route path="/OverView" element={<OverView />} />
                    <Route path="/PendingFarmers" element={<PendingFarmers />} />
                    {/*<Route path="/OrderDetails/:id" element={<OrderDetails />} />
=======
                    <Route path="/OverView" element={<Overview />} />
                    <Route path="/Notifications" element={<AgriOfficerNotifications />} />
                    <Route path="/AvailableJobs" element={<div>Available Jobs Coming Soon</div>} />

                    {/* <Route path="/OrderList" element={<OrderList />} />
                    <Route path="/OrderDetails/:id" element={<OrderDetails />} /> */}
                    <Route path="/Reviews" element={<AboutUsDashboard />} />
                    <Route path="/contactDash" element={<ContactUsDashboard />} />
                    <Route path="/faqDash" element={<FAQDashboardPage/>} />
                    {/* <Route path="/AwarenessHub" element={<AwarenessHub />} /> */}
                    <Route path="/ControllerPrice" element={<ControllerPriceManager />} />
                    <Route path="/AwarenessDashboard" element={<AwarenessDashboard />} />
                    {/*<Route path="/OrderList" element={<OrderList />} />
                    <Route path="/OrderDetails/:id" element={<OrderDetails />} />
>>>>>>> feature/crop_management/Asuzon
                    <Route path="/Reviews" element={<ReviewFarmerForm />} />
                    <Route path="/AwarenessHub" element={<AwarenessHub />} />*/}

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