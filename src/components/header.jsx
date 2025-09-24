import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Bell } from 'lucide-react';
import Cart from './Cart';
import logoImg from '/Logo.png';
import { getUserProfilePictureUrl } from '../utils/azureBackendForUsersApi';

export default function Header() {
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const { cartItems } = useCart();
  const navigate = useNavigate();
  
  // Mock notification count - you can replace this with real data
  const notificationCount = 3;

  const handleLogout = () => {
    logout();
  };

  const getUserDashboardLink = () => {
    if (!user) return '/';
    
    switch (user.role) {
      case 'farmer':
        return '/farmer/OverView';
      case 'buyer':
        return '/buyer/OverView';
      case 'admin':
        return '/admin/OverView';
      case 'agriOfficer':
        return '/agriOfficer/OverView';
      case 'driver':
        return '/driver/OverView'
      default:
        return '/';
    }
  };

  const handleViewAllNotifications = () => {
    setShowNotifications(false);
    if (!user) return;
    
    // Navigate to role-specific notification page
    switch (user.role) {
      case 'farmer':
        navigate('/farmer/Notifications');
        break;
      case 'buyer':
        navigate('/buyer/Notifications');
        break;
      case 'admin':
        navigate('/admin/Notifications');
        break;
      case 'agriOfficer':
        navigate('/agriOfficer/Notifications');
        break;
      case 'driver':
        navigate('/driver/Notifications');
        break;
      default:
        navigate('/');
    }
  };

  // Show loading state while checking authentication
  if (loading) {
    return (
      <header className="bg-white w-full h-[70px] relative flex items-center shadow-sm px-4 lg:px-8">
        <div className="flex items-center">
          <Link to="/" className="flex items-center">
            <img 
              src={logoImg} 
              alt="SmartAgri Logo" 
              className="h-16 w-auto object-contain ml-50"
            />
          </Link>
        </div>
        <div className='flex-1 flex justify-center'>
          <div className='h-full items-center justify-evenly w-[600px] hidden lg:flex'>
            <Link to="/" className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'>Home</Link>
            <Link to="/crop" className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'>Products</Link>
            <Link to="/awareness" className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'>Awareness</Link>
            <Link to="/about" className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'>About Us</Link>
            <Link to="/contact" className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'>Contact Us</Link>
            <Link to="/cart" className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'>Cart</Link>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="w-16 h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="w-20 h-8 bg-gray-200 rounded animate-pulse"></div>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className="bg-white w-full h-[70px] relative flex items-center shadow-sm px-4 lg:px-8">
        {/* Logo Section */}
        <div className="flex items-center">
          <Link to="/" className="flex items-center">
            <img 
              src={logoImg} 
              alt="SmartAgri Logo" 
              className="h-16 w-auto object-contain ml-50"
              onError={(e) => {
                console.log('Logo failed to load:', e.target.src);
                e.target.style.display = 'none';
              }}
              onLoad={() => console.log('Logo loaded successfully')}
            />
          </Link>
        </div>

        {/* Navigation Links  */}
        <div className='flex-1 flex justify-center'>
          <div className='h-full items-center justify-evenly w-[600px] hidden lg:flex'>
          <Link 
            to="/" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            Home
          </Link>
          <Link 
            to="/crop" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            Products
          </Link>
          <Link 
            to="/awareness" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            Awareness
          </Link>
          <Link 
            to="/about" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            About Us
          </Link>
          <Link 
            to="/contact" 
            className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            Contact Us
          </Link>
          <button
            onClick={() => setShowCart(true)}
            className='flex items-center space-x-1 text-green-800 hover:text-green-600 font-medium transition-colors duration-200'
          >
            <span>Cart</span>
            <div className="relative">
              <ShoppingCart className="w-5 h-5" />
              {cartItems.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {cartItems.length}
                </span>
              )}
            </div>
          </button>
        </div>
        </div>

        {/* Cart Modal */}
        <Cart isOpen={showCart} onClose={() => setShowCart(false)} />

        {/* Notifications Dropdown */}
        {showNotifications && (
          <div className="absolute top-16 right-4 w-80 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
            <div className="px-4 py-2 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">Notifications</h3>
            </div>
            <div className="max-h-64 overflow-y-auto">
              {/* Sample notifications - replace with real data */}
              <div className="px-4 py-3 hover:bg-gray-50 border-b border-gray-100">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-sm text-gray-800 font-medium">New order received</p>
                    <p className="text-xs text-gray-500">Your crop order has been confirmed</p>
                    <p className="text-xs text-gray-400">2 minutes ago</p>
                  </div>
                </div>
              </div>
              <div className="px-4 py-3 hover:bg-gray-50 border-b border-gray-100">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-sm text-gray-800 font-medium">Weather alert</p>
                    <p className="text-xs text-gray-500">Heavy rain expected in your area</p>
                    <p className="text-xs text-gray-400">1 hour ago</p>
                  </div>
                </div>
              </div>
              <div className="px-4 py-3 hover:bg-gray-50">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0"></div>
                  <div>
                    <p className="text-sm text-gray-800 font-medium">Price update</p>
                    <p className="text-xs text-gray-500">Crop prices have been updated</p>
                    <p className="text-xs text-gray-400">3 hours ago</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="px-4 py-2 border-t border-gray-200">
              <button 
                onClick={handleViewAllNotifications}
                className="text-sm text-green-600 hover:text-green-800 font-medium"
              >
                View all notifications
              </button>
            </div>
          </div>
        )}

        {/* Conditional Rendering: Login/Signup buttons OR User info */}
        <div className="flex items-center space-x-4">
          {isAuthenticated && user ? (
            // Show user info and dropdown when authenticated
            <div className="flex items-center space-x-3">
              {/* Notification Icon */}
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className='relative p-2 text-green-800 hover:text-green-600 hover:bg-green-50 rounded-full transition-colors duration-200'
              >
                <Bell className="w-5 h-5" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {notificationCount}
                  </span>
                )}
              </button>
              
              {/* User Dropdown */}
              <div className="relative">
              <div 
                className="flex items-center space-x-2 cursor-pointer p-2 rounded-lg hover:bg-green-50 transition-colors duration-200"
                onClick={() => setShowDropdown(!showDropdown)}
              >
                <img 
                  src={getUserProfilePictureUrl(user)}
                  alt={user.name || 'User'}
                  className="w-8 h-8 rounded-full object-cover border border-gray-200"
                  onError={(e) => {
                    e.target.src = '/images/default-profile.png';
                  }}
                />
                <div className="hidden sm:block">
                  <span className="text-green-800 font-medium text-sm">
                    {user.name}
                  </span>
                  <p className="text-green-600 text-xs capitalize">
                    {user.role}
                  </p>
                </div>
                <svg 
                  className={`w-4 h-4 text-green-800 transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>

              {/* Dropdown Menu */}
              {showDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                  <Link
                    to={getUserDashboardLink()}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-800 transition-colors duration-200"
                    onClick={() => setShowDropdown(false)}
                  >
                    Dashboard
                  </Link>
                  <Link
                    to="/profile"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-800 transition-colors duration-200"
                    onClick={() => setShowDropdown(false)}
                  >
                    Profile
                  </Link>
                  <hr className="my-1 border-gray-200" />
                  <button
                    onClick={() => {
                      setShowDropdown(false);
                      handleLogout();
                    }}
                    className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200"
                  >
                    Logout
                  </button>
                </div>
              )}
              </div>
            </div>
          ) : (
            // Show login and signup buttons when not authenticated
            <>
              <Link 
                to="/login" 
                className='text-green-800 hover:text-green-600 font-medium transition-colors duration-200 px-4 py-2 border border-green-800 rounded-md hover:bg-green-50'
              >
                Login
              </Link>
              <Link 
                to="/register" 
                className='bg-green-800 text-white hover:bg-green-700 font-medium transition-colors duration-200 px-4 py-2 rounded-md'
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Click outside to close dropdown */}
        {showDropdown && (
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setShowDropdown(false)}
          ></div>
        )}

        {/* Click outside to close notifications */}
        {showNotifications && (
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setShowNotifications(false)}
          ></div>
        )}
      </header>   
    </>
  );
}
