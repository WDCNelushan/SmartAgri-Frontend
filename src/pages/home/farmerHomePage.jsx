import { useState } from 'react';
import { Link, Routes, Route, Navigate } from 'react-router-dom';
import { Package, ShoppingCart, Users, Home, Star, Bell, FileText } from 'lucide-react';
import ControllerPriceCrops from '../Farmer/ControllerPriceCrops';
import OverView from '../Farmer/OverView';
import CropList from '../Farmer/CropList';
import AddCropForm from '../Farmer/addCropForm';
import EditCropForm from '../Farmer/EditCropForm';
import FarmerReviews from '../Farmer/FarmerReviews';
import FarmerNotifications from '../Farmer/Notifications';
import OrderList from '../Farmer/OrderList';
import { useAuth } from '../../context/AuthContext';
import { getUserProfilePictureUrl } from '../../utils/azureBackendForUsersApi';




export default function FarmerHomePage() {
    const [userState, setUserState] = useState("farmer"); // Mock user state
    const { user, isAuthenticated } = useAuth(); // Get actual logged user

    return (
       <div className="bg-gray-50 w-full h-screen flex">
            {/* Sidebar */}
            <div className="w-64 h-screen bg-green-800 text-white shadow-2xl border-r border-green-700">
                {/* Logo Section */}
                <div className="px-6 py-6 border-b border-green-700 bg-gradient-to-r from-green-800 to-green-700">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-lg">
                            <span className="text-white font-bold text-lg">🌾</span>
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">SmartAgri</h2>
                            <p className="text-green-200 text-sm font-medium">Farmer Dashboard</p>
                        </div>
                    </div>
                </div>

                {/* User Profile Section */}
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
                                {user?.name || user?.fullName || user?.username || 'Guest Farmer'}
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
                            <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                        </Link>
                        
                        <Link to="/Farmer/OverView" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                            <span className="font-medium">Overview</span>
                            <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                        </Link>
                        
                        <Link to="/Farmer/ControllerPriceCrops" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">                            
                            <span className="font-medium">Add Crops</span>
                            <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                        </Link>
                        
                        <Link to="/Farmer/CropList" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">                           
                            <span className="font-medium">Crop List</span>
                            <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                        </Link>

                        <Link to="/Farmer/OrderList" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                            <ShoppingCart className="w-4 h-4 mr-3" />
                            <span className="font-medium">Order Management</span>
                            <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                        </Link>

                        <Link to="/Farmer/Notifications" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                            <Bell className="w-4 h-4 mr-3" />
                            <span className="font-medium">Notifications</span>
                            <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                        </Link>

                        
                        
                        <Link to="/Farmer/Reviews" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                            <Star className="w-4 h-4 mr-3" />
                            <span className="font-medium">My Reviews</span>
                            <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                        </Link>
                    </div>
                </nav>

                {/* Footer Section */}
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
            <div className="flex-1 h-screen bg-white overflow-auto">
                {/* Main Content Area */}
                <div className="p-6">
                    {isAuthenticated && 
                    
                    <Routes path="/*">
                        <Route path="/" element={<Navigate to="/farmer/OverView" replace />} />
                        <Route path="/OverView" element={<OverView/>} />
                        <Route path="/ControllerPriceCrops" element={<ControllerPriceCrops />} />
                        <Route path="/CropList" element={<CropList/>} />
                        <Route path="/OrderList" element={<OrderList/>} />
                        <Route path="/Notifications" element={<FarmerNotifications/>} />
                        <Route path="/Reviews" element={<FarmerReviews/>} />
                        <Route path="/addCropForm/:controlPriceId" element={<AddCropForm />} />
                        <Route path="/editCrop/:cropId" element={<EditCropForm />} />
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