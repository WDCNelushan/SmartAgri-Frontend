import { useState } from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import { Package, ShoppingCart, Users, Home, Star, BookOpen} from 'lucide-react';
import OverView from '../admin/Overview';
import OfficerRegistration from '../admin/OfficerRegistration';
import { useAuth } from '../../context/AuthContext';
import Communication from '../admin/Communication';
import SystemUsers from '../admin/Users';
import Awareness from '../admin/Awareness';
<<<<<<< HEAD
import InactiveUsers from '../admin/InactiveUsers';
=======
import AboutUsDashboard from '../admin/AboutUsDashboard'; 
import ContactUsDashboard from '../admin/ContactUsDashboard'; 
import FAQDashboardPage from '../admin/FAQDashboardPage';
import TicketsDashboard from '../admin/TicketsDashboard';
import AdminNotifications from '../admin/Notifications';
import { getUserProfilePictureUrl } from '../../utils/azureBackendForUsersApi';

>>>>>>> feature/crop_management/Asuzon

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
<<<<<<< HEAD
                <span className="text-white font-bold text-lg">🛒</span>
=======

                <span className="text-white font-bold text-lg">🛒</span>

>>>>>>> feature/crop_management/Asuzon
                </div>
                <div>
                <h2 className="text-xl font-bold text-white">SmartAgri</h2>
                <p className="text-green-200 text-sm font-medium">Admin Dashboard</p>
                </div>
            </div>
            </div>

            {/* User Profile */}
            <div className="px-6 py-4 border-b border-green-700 bg-green-700/50">
<<<<<<< HEAD
            <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold text-sm">👤</span>
                </div>
                <div>
                <p className="text-white font-medium text-sm">
                    {user?.name || 'Guest Buyer'}
                </p>
                <p className="text-green-200 text-xs">
                    {isAuthenticated ? 'Active Session' : 'Not Authenticated'}
                </p>
                </div>
            </div>
            </div>

            {/* Navigation Menu */}
=======
                <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-green-500 flex items-center justify-center">
                        {user?.profilePic ? (
                            <img 
                                src={user.profilePic} 
                                alt={user?.name || 'User'} 
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.nextSibling.style.display = 'flex';
                                }}
                            />
                        ) : null}
                        <span className={`text-white font-semibold text-sm ${user?.profilePic ? 'hidden' : 'flex'} items-center justify-center w-full h-full`}>
                            👤
                        </span>
                    </div>
                    <div>
                        <p className="text-white font-medium text-sm">
                            {user?.name || 'Guest Admin'}
                        </p>
                        <p className="text-green-200 text-xs">
                            {isAuthenticated ? 'Active Session' : 'Not Authenticated'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Navigation */}

>>>>>>> feature/crop_management/Asuzon
            <nav className="px-4 py-6 flex-1">
            <div className="space-y-2">
                <div className="text-green-200 text-xs font-semibold uppercase tracking-wider px-3 py-2">
                Main Menu
                </div>

<<<<<<< HEAD
                <Link to="/" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <Home className="w-4 h-4 mr-3" />
                <span className="font-medium">Go to Home</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

                <Link to="/Admin/OverView" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <span className="font-medium">Overview</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

                <Link to="/Admin/OfficerRegistration" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <ShoppingCart className="w-4 h-4 mr-3" />
                <span className="font-medium">Officer Registration</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

                <Link to="/Admin/SystemUsers" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <Package className="w-4 h-4 mr-3" />
                <span className="font-medium">System Users</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

                <Link to="/Admin/InactiveUsers" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <ShoppingCart className="w-4 h-4 mr-3" />
                <span className="font-medium">Inactive Users</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

                <Link to="/Admin/Communication" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
=======

                <Link to="/Admin/Reviews" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
>>>>>>> feature/crop_management/Asuzon
                <BookOpen className="w-4 h-4 mr-3" />
                <span className="font-medium">Communication</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
                </Link>

<<<<<<< HEAD
                <Link to="/Admin/Awareness" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <BookOpen className="w-4 h-4 mr-3" />
                <span className="font-medium">Awareness</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100"></div>
=======
               
                
                <Link to="/" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <Home className="w-4 h-4 mr-3" />
                <span className="font-medium">Go to Home</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                </Link>

                <Link to="/admin/OverView" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <span className="font-medium">Overview</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                </Link>

                <Link to="/admin/Notifications" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <span className="font-medium">Notifications</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                </Link>

                <Link to="/admin/UserManagement" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <Users className="w-4 h-4 mr-3" />
                <span className="font-medium">User Management</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                </Link>

                <Link to="/admin/Reports" className="group flex items-center px-3 py-3 text-green-100 hover:text-white hover:bg-gradient-to-r hover:from-green-700 hover:to-green-600 rounded-lg transition-all duration-200 ease-in-out transform hover:scale-105 shadow-sm">
                <Package className="w-4 h-4 mr-3" />
                <span className="font-medium">Reports</span>
                <div className="ml-auto w-2 h-2 bg-green-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>

>>>>>>> feature/crop_management/Asuzon
                </Link>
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
                    <Route path="/OverView" element={<OverView />} />
<<<<<<< HEAD
                    <Route path="/SystemUsers" element={<SystemUsers/>} />
                    <Route path="/OfficerRegistration" element={<OfficerRegistration/>} />
                    <Route path="/InactiveUsers" element={<InactiveUsers/>}/>
                    <Route path="/Communication" element={<Communication/>} />
                    <Route path="/Awareness" element={<Awareness/>} />
=======

                    <Route path="/SystemUsers" element={<SystemUsers/>} />
                    <Route path="/OfficerRegistration" element={<OfficerRegistration/>} />
                    <Route path="/Communication" element={<Communication/>} />
                    <Route path="/Reviews" element={<AboutUsDashboard />} />
                    <Route path="/contactDash" element={<ContactUsDashboard />} />
                    <Route path="/faqDash" element={<FAQDashboardPage/>} />
                    <Route path="/ticketDash" element={<TicketsDashboard/>} />
                    <Route path="/Awareness" element={<Awareness/>} />
                    <Route path="/Notifications" element={<AdminNotifications />} />
                    <Route path="/UserManagement" element={<div>User Management Coming Soon</div>} />
                    <Route path="/Reports" element={<div>Reports Coming Soon</div>} />

>>>>>>> feature/crop_management/Asuzon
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
<<<<<<< HEAD
    )
=======


   )

>>>>>>> feature/crop_management/Asuzon
}