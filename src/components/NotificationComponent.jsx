import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  getNotifications, 
  markNotificationAsRead, 
  getNotificationStats,
  formatNotificationTime,
  getNotificationIcon,
  getNotificationColor 
} from '../utils/notificationApi';
import * as LucideIcons from 'lucide-react';

const NotificationComponent = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchNotifications();
      fetchNotificationStats();
    }
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    if (!user?.id) return;
    try {
      setLoading(true);
      const response = await getNotifications({ page: 1, limit: 5, sortBy: 'createdAt', sortOrder: 'desc' });
      if (response.success && response.data) {
        setNotifications(response.data);
      } else {
        setNotifications([]);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotificationStats = async () => {
    try {
      const statsResponse = await getNotificationStats();
      if (statsResponse.success && statsResponse.data) {
        setUnreadCount(statsResponse.data.unread || 0);
      }
    } catch (error) {
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    if (user?.id) {
      const interval = setInterval(() => {
        fetchNotifications();
        fetchNotificationStats();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [user?.id]);

  const markAsRead = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId);
      setNotifications(notifications.map(n => 
        n._id === notificationId ? { ...n, isRead: true } : n
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      toast.error('Failed to mark notification as read');
    }
  };

  const handleViewAllNotifications = () => {
    setIsDropdownOpen(false);
    switch (user?.role) {
      case 'farmer': navigate('/Farmer/Notifications'); break;
      case 'buyer': navigate('/buyer/Notifications'); break;
      case 'admin': navigate('/admin/Notifications'); break;
      case 'agriOfficer': navigate('/agriOfficer/Notifications'); break;
      case 'driver': navigate('/driver/Notifications'); break;
      default: console.warn('Unknown user role:', user?.role);
    }
  };

  const getIconComponent = (type) => {
    const iconName = getNotificationIcon(type);
    return LucideIcons[iconName] || LucideIcons.Bell;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="p-3 hover:bg-gray-100 rounded-full relative transition-colors duration-200"
      >
        <LucideIcons.Bell className="h-7 w-7 text-gray-600 hover:text-gray-800 transition-colors duration-200" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 transform translate-x-1/2 -translate-y-1/2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-medium shadow-sm">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isDropdownOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg py-1 z-50 max-h-96 overflow-hidden border border-gray-200">
          <div className="px-4 py-2 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-700">Notifications</h3>
            {unreadCount > 0 && (
              <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full">
                {unreadCount} new
              </span>
            )}
          </div>
          
          {loading ? (
            <div className="px-4 py-8 text-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
              <p className="text-sm text-gray-500 mt-2">Loading...</p>
            </div>
          ) : notifications.length > 0 ? (
            <div className="max-h-80 overflow-y-auto">
              {notifications.map((notification) => {
                const IconComponent = getIconComponent(notification.type);
                const colors = getNotificationColor(notification.priority);
                return (
                  <div
                    key={notification._id}
                    className={`px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 ${!notification.isRead ? 'bg-blue-50' : ''}`}
                    onClick={() => !notification.isRead && markAsRead(notification._id)}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`p-1 rounded-full ${colors.bg} flex-shrink-0 mt-1`}>
                        <IconComponent className={`w-4 h-4 ${colors.text}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{notification.title}</p>
                        <p className="text-sm text-gray-600 line-clamp-2">{notification.message}</p>
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-xs text-gray-500">{formatNotificationTime(notification.createdAt)}</p>
                          {notification.priority === 'high' && (
                            <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">High</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-4 py-8 text-center">
              <LucideIcons.Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No notifications</p>
            </div>
          )}
          
          <div className="px-4 py-2 border-t border-gray-200 bg-gray-50">
            <button 
              onClick={handleViewAllNotifications}
              className="text-sm text-green-600 hover:text-green-800 font-medium w-full text-center py-1 hover:bg-green-50 rounded transition-colors duration-200"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationComponent;