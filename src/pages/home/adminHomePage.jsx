import { useState } from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import { Package, ShoppingCart, Users, Home, Star, BookOpen, Lightbulb} from 'lucide-react';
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
import InactiveUsers from '../admin/InactiveUsers';
import ProfilePicture from '../../components/ProfilePicture';


export default function AdminHomePage() {
    const [userState, setUserState] = useState("admin"); // Mock user state
    const { user, isAuthenticated } = useAuth(); // Get actual logged user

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
            <div className="px-6 py-4 border-b" style={{borderColor: '#0A2A18'}}>
                <h2 className="text-lg font-semibold text-white">Admin Dashboard</h2>
            </div>

            {/* User Profile */}
            <div className="px-6 py-4 border-b" style={{borderColor: '#0A2A18', backgroundColor: '#0C3220'}}>
                <div className="flex items-center space-x-3">
                    <ProfilePicture userData={user} size="w-20 h-20" />
                    <div>
                        <p className="text-white font-medium text-sm">
                            {user?.name || 'Guest Admin'}
                        </p>
                        <p className="text-gray-300 text-xs">
                            {isAuthenticated ? 'Active Session' : 'Not Authenticated'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Navigation Menu */}
            <nav className="px-4 py-6">
            <div className="space-y-2">
                <div className="text-gray-400 text-xs font-semibold uppercase tracking-wider px-3 py-2">
                Main Menu
                </div>
                
                <Link to="/admin/OverView" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                <span className="font-medium">Overview</span>
                </Link>

                
                <Link to="/admin/SystemUsers" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                <span className="font-medium">System Users</span>
                </Link>

                <Link to="/admin/officer-registration" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                <span className="font-medium">Officer Registration</span>
                </Link>

                 <Link to="/admin/inactive-users" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                <span className="font-medium">Inactive Users</span>
                </Link>


                <Link to="/Admin/Reviews" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                <span className="font-medium">Communication</span>
                </Link>

                <Link to="/admin/awarenessDashBoard" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                <span className="font-medium">Awareness</span>
                </Link>

                <Link to="/admin/Notifications" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                <span className="font-medium">Notifications</span>
                </Link>

               

                <Link to="/admin/Reports" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                <span className="font-medium">Reports</span>
                </Link>

                <Link to="/" className="group flex items-center px-3 py-2 text-gray-300 hover:text-white hover:bg-[#0C3220] rounded-lg transition-all duration-200">
                <Home className="w-4 h-4 mr-3" />
                <span className="font-medium">Go to Home</span>
                </Link>

                
            </div>
            </nav>

            {/* Footer Section */}
            
        </div>

        {/* Main Content */}
        <div className="flex-1 h-screen bg-white overflow-auto">
            <div className="p-6">
                {isAuthenticated && 

                <Routes path="/*">
                    <Route path="/OverView" element={<OverView />} />

                    <Route path="/SystemUsers" element={<SystemUsers/>} />
                    <Route path="/officer-registration" element={<OfficerRegistration/>} />
                    <Route path="/inactive-users" element={<InactiveUsers/>} />
                    <Route path="/Communication" element={<Communication/>} />
                    <Route path="/Reviews" element={<AboutUsDashboard />} />
                    <Route path="/contactDash" element={<ContactUsDashboard />} />
                    <Route path="/faqDash" element={<FAQDashboardPage/>} />
                    <Route path="/ticketDash" element={<TicketsDashboard/>} />
                    <Route path="/Notifications" element={<AdminNotifications />} />
                    <Route path="/UserManagement" element={<div>User Management Coming Soon</div>} />
                    <Route path="/awarenessDashBoard" element={<AwarenessDashboard />} />
                    <Route path="/Reports" element={<div>Reports Coming Soon</div>} />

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