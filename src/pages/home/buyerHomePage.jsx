import { useState } from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import { Package, ShoppingCart, Users, Home, Star } from 'lucide-react';
import OverView from '../buyer/Overview';
import MyOrders from '../buyer/MyOrders';
import BuyerNotifications from '../buyer/Notifications';
import { useAuth } from '../../context/AuthContext';
import ProfilePicture from '../../components/ProfilePicture';
import AvailableFarmers from '../buyer/AvailableFarmers';
import AvailableDrivers from '../buyer/AvailableDrivers';
import OrderHistory from '../buyer/OrderHistory';

export default function BuyerHomePage() {
    const [userState, setUserState] = useState("buyer"); // Mock user state
    const { user, isAuthenticated } = useAuth(); // Get actual logged user

    return (
        <div className="bg-gray-50 w-full h-screen flex">
        {/* Sidebar */}
        <div className="w-64 h-screen text-white shadow-lg border-r" style={{backgroundColor: '#0F3F22', borderColor: '#0A2A18'}}>
            
            {/* Header */}
            <div className="px-6 py-4 border-b" style={{borderColor: '#0A2A18'}}>
                <h2 className="text-lg font-semibold text-white">Buyer Dashboard</h2>
            </div>

            {/* User Profile */}
            <div className="px-6 py-4 border-b" style={{borderColor: '#0A2A18', backgroundColor: '#0C3220'}}>
            <div className="flex items-center space-x-3">
                <ProfilePicture userData={user} size="w-20 h-20" />
                <div>
                <p className="text-white font-medium text-sm">
                    {user?.name || 'Guest Buyer'}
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

                    <Link to="/" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                    <span className="font-medium">Go to Home</span>
                    <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                    </Link>

                    <Link to="/Buyer/OverView" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                    <span className="font-medium">Overview</span>
                    <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                    </Link>

                    <Link to="/Buyer/MyOrders" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                    <span className="font-medium">My Orders</span>
                    <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                    </Link>

                    <Link to="/Buyer/AvailableFarmers" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                    <span className="font-medium">Available Farmers</span>
                    <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                    </Link>

                    <Link to="/Buyer/AvailableDrivers" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                    <span className="font-medium">Available Drivers</span>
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
            {isAuthenticated && (
                <Routes>
                <Route path="/OverView" element={<OverView />} />
                <Route path="/MyOrders" element={<MyOrders />} />
                <Route path="/Notifications" element={<BuyerNotifications />} />
                <Route path="/AvailableFarmers" element={<AvailableFarmers />} />
                <Route path="/AvailableDrivers" element={<AvailableDrivers />} />
                
                <Route path="*" element={
                    <div className="bg-gray-100 p-6 rounded text-center">
                    <h1 className="text-2xl font-bold mb-2">404 - Page Not Found</h1>
                    <p className="text-gray-600">The page you're looking for doesn't exist</p>
                    </div>
                } />
                </Routes>
            )}
            </div>
        </div>
        </div>
    )
}