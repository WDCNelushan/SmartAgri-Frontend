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
import ProfilePicture from '../../components/ProfilePicture';




export default function FarmerHomePage() {
    const [userState, setUserState] = useState("farmer"); // Mock user state
    const { user, isAuthenticated } = useAuth(); // Get actual logged user

    return (
       <div className="bg-gray-50 w-full h-screen flex">
            {/* Sidebar */}
            <div className="w-64 h-screen text-white shadow-lg border-r" style={{backgroundColor: '#0F3F22', borderColor: '#0A2A18'}}>
                {/* Header Section */}
                <div className="px-6 py-4 border-b" style={{borderColor: '#0A2A18'}}>
                    <h2 className="text-lg font-semibold text-white">Farmer Dashboard</h2>
                </div>

                {/* User Profile Section */}
                <div className="px-6 py-4 border-b" style={{borderColor: '#0A2A18', backgroundColor: '#0C3220'}}>
                    <div className="flex items-center space-x-3">
                        <ProfilePicture userData={user} size="w-20 h-20" />
                        <div>
                            <p className="text-white font-medium text-sm">
                                {user?.name || user?.fullName || user?.username || 'Guest Farmer'}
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
                        
                        
                        <Link to="/Farmer/OverView" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                            <span className="font-medium">Overview</span>
                        </Link>
                        
                        <Link to="/Farmer/ControllerPriceCrops" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">                            
                            <span className="font-medium">Add Crops</span>
                        </Link>
                        
                        <Link to="/Farmer/CropList" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">                           
                            <span className="font-medium">Crop List</span>
                        </Link>

                        <Link to="/Farmer/OrderList" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                            <span className="font-medium">Order Management</span>
                        </Link>

                        <Link to="/Farmer/Notifications" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                            <span className="font-medium">Notifications</span>
                        </Link>

                        
                        <Link to="/Farmer/Reviews" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                            <span className="font-medium">My Reviews</span>
                        </Link>

                        <Link to="/" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                            <Home className="w-4 h-4 mr-3" />
                            <span className="font-medium">Go to Home</span>
                        </Link>
                    </div>
                </nav>

                {/* Footer Section */}
                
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