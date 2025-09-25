import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Bell } from 'lucide-react';
import Cart from './Cart';
import logoImg from '/Logo.png';
import { getUserProfilePictureUrl, getUserInitials } from '../utils/azureBackendForUsersApi';


export default function Header() {
  const { user, isAuthenticated, logout, loading } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [fullUserData, setFullUserData] = useState(null);
  const { cartItems } = useCart();
  const navigate = useNavigate();
  
  // Mock notification count - you can replace this with real data
  const notificationCount = 3;

  // Fetch full user data including profile picture when component mounts
  useEffect(() => {
    const fetchFullUserData = async () => {
      if (user?.id && isAuthenticated) {
        try {
          console.log('Fetching full user data for header profile picture...');
          const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/users/${user.id}`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`,
              'Content-Type': 'application/json'
            }
          });

          if (response.ok) {
            const data = await response.json();
            if (data.success && data.user) {
              console.log('Full user data fetched:', data.user);
              setFullUserData(data.user);
            }
          }
        } catch (error) {
          console.error('Error fetching full user data:', error);
        }
      }
    };

    fetchFullUserData();
  }, [user?.id, isAuthenticated]);

  // Profile Picture Component
  const ProfilePicture = ({ userData, size = 'w-10 h-10' }) => {
    const [imageError, setImageError] = useState(false);
    const [imageLoading, setImageLoading] = useState(true);
    
    // Use fullUserData if available, otherwise fallback to user from auth context
    const userToUse = userData || fullUserData || user;
    const profilePicUrl = getUserProfilePictureUrl(userToUse);
    
    console.log('Profile Picture Component Debug:', {
      userName: userToUse?.name,
      userEmail: userToUse?.email,
      profilePic: userToUse?.profilePic,
      profilePicUrl: profilePicUrl,
      imageError: imageError,
      imageLoading: imageLoading,
      fullUserDataAvailable: !!fullUserData,
      userDataSource: userData ? 'props' : fullUserData ? 'fetched' : 'auth'
    });
    
    // Check different possible properties for profile picture
    const hasProfilePic = userToUse?.profilePic || userToUse?.profilePicture || userToUse?.profile_pic || userToUse?.avatar;
    
    // Check if we should try to show the image
    const shouldTryImage = hasProfilePic && profilePicUrl !== '/images/default-profile.png' && !imageError;
    
    if (shouldTryImage) {
      return (
        <div className="relative">
          {imageLoading && (
            <div className={`${size} rounded-full bg-gray-200 animate-pulse border-2 border-green-200`} />
          )}
          <img 
            src={profilePicUrl}
            alt={userToUse?.name || 'User'}
            className={`${size} rounded-full object-cover border-2 border-green-200 hover:border-green-400 transition-colors duration-200 shadow-sm ${imageLoading ? 'absolute inset-0 opacity-0' : 'opacity-100'}`}
            onError={(e) => {
              console.error('Profile picture failed to load:', {
                src: e.target.src,
                error: e,
                user: userToUse
              });
              setImageError(true);
              setImageLoading(false);
            }}
            onLoad={() => {
              console.log('Profile picture loaded successfully:', profilePicUrl);
              setImageError(false);
              setImageLoading(false);
            }}
          />
        </div>
      );
    }
    
    // Fallback to initials
    console.log('Showing initials fallback for user:', userToUse?.name);
    return (
      <div className={`${size} rounded-full bg-gradient-to-br from-green-400 to-green-600 border-2 border-green-200 hover:border-green-400 transition-colors duration-200 shadow-sm flex items-center justify-center`}>
        <span className="text-white font-semibold text-sm">
          {getUserInitials(userToUse)}
        </span>
      </div>
    );
  };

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
      <header className="bg-white/95 backdrop-blur-sm w-full h-[70px] fixed top-0 left-0 right-0 z-50 flex items-center shadow-md border-b border-gray-100 px-4 lg:px-8">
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
          {/* Skeleton for notification icon */}
          <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
          {/* Skeleton for profile section */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
            <div className="hidden sm:block space-y-1">
              <div className="w-20 h-4 bg-gray-200 rounded animate-pulse"></div>
              <div className="w-16 h-3 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <>
      <header className="bg-white/95 backdrop-blur-sm w-full h-[70px] fixed top-0 left-0 right-0 z-50 flex items-center shadow-md border-b border-gray-100 px-4 lg:px-8">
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
            className='relative flex items-center space-x-1 text-green-800 hover:text-green-600 font-medium transition-colors duration-200 p-2 hover:bg-green-50 rounded-lg'
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="hidden md:inline">Cart</span>
            {cartItems.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {cartItems.length}
              </span>
            )}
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
                className="flex items-center space-x-3 cursor-pointer p-2 rounded-lg hover:bg-green-50 transition-colors duration-200"
                onClick={() => setShowDropdown(!showDropdown)}
              >
                <div className="relative">
                  <ProfilePicture />
                  {/* Online status indicator (optional) */}
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                </div>
                <div className="hidden sm:block">
                  <span className="text-green-800 font-medium text-sm truncate max-w-24">
                    {(fullUserData || user)?.name}
                  </span>
                  <p className="text-green-600 text-xs capitalize">
                    {(fullUserData || user)?.role}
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
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                  {/* User info header in dropdown */}
                  <div className="px-4 py-3 border-b border-gray-200">
                    <div className="flex items-center space-x-3">
                      <ProfilePicture size="w-12 h-12" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {(fullUserData || user)?.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {(fullUserData || user)?.email}
                        </p>
                        <p className="text-xs text-green-600 capitalize">
                          {(fullUserData || user)?.role}
                        </p>
                      </div>
                    </div>
                  </div>
                  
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
