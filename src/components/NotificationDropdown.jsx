import React, { useState, useRef, useEffect } from 'react';
import { Bell, X, Trash2, Check, CheckCheck, Filter } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { formatNotification, getTimeAgo } from '../utils/notificationApi';

const NotificationDropdown = ({ isOpen, onClose }) => {
  const { 
    notifications, 
    unreadCount, 
    loading, 
    markAsRead, 
    markAllAsRead, 
    deleteNotificationById 
  } = useNotifications();
  const { user } = useAuth();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const [filter, setFilter] = useState('all'); // all, unread, read
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Filter notifications based on selected filters
  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'unread' && notification.is_read) return false;
    if (filter === 'read' && !notification.is_read) return false;
    if (selectedCategory !== 'all' && notification.category !== selectedCategory) return false;
    return true;
  }).slice(0, 10); // Show only first 10 notifications in dropdown

  // Handle notification click
  const handleNotificationClick = async (notification) => {
    // Mark as read if unread
    if (!notification.is_read) {
      await markAsRead(notification._id);
    }

    // Navigate to action URL if available
    if (notification.metadata?.action_url) {
      navigate(notification.metadata.action_url);
      onClose();
    }
  };

  // Handle view all notifications
  const handleViewAllNotifications = () => {
    onClose();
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

  // Handle mark all as read
  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  // Handle delete notification
  const handleDeleteNotification = async (e, notificationId) => {
    e.stopPropagation();
    await deleteNotificationById(notificationId);
  };

  // Render notification item
  const renderNotificationItem = (notification) => {
    const formattedNotification = formatNotification(notification);
    
    return (
      <div
        key={notification._id}
        className={`relative px-4 py-3 hover:bg-gray-50 border-b border-gray-100 cursor-pointer transition-colors duration-200 ${
          !notification.is_read ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
        }`}
        onClick={() => handleNotificationClick(notification)}
      >
        <div className="flex items-start space-x-3">
          {/* Priority indicator */}
          <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${formattedNotification.priorityColors.dot}`}></div>
          
          {/* Notification content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {formattedNotification.categoryIcon} {notification.title}
                </p>
                <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                  {notification.message}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {formattedNotification.timeAgo}
                </p>
              </div>
              
              {/* Action buttons */}
              <div className="flex items-center space-x-1 ml-2">
                {!notification.is_read && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      markAsRead(notification._id);
                    }}
                    className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded transition-colors duration-200"
                    title="Mark as read"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                )}
                <button
                  onClick={(e) => handleDeleteNotification(e, notification._id)}
                  className="p-1 text-red-600 hover:text-red-800 hover:bg-red-100 rounded transition-colors duration-200"
                  title="Delete notification"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="absolute top-16 right-4 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-hidden">
      <div
        ref={dropdownRef}
        className="notification-dropdown"
      >
        {/* Header */}
        <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bell className="w-5 h-5 text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-800">Notifications</h3>
              {unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded transition-colors duration-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          {/* Filter buttons */}
          <div className="flex items-center space-x-2 mt-2">
            <button
              onClick={() => setFilter(filter === 'all' ? 'unread' : 'all')}
              className={`px-2 py-1 text-xs rounded transition-colors duration-200 ${
                filter === 'unread' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Filter className="w-3 h-3 inline mr-1" />
              {filter === 'unread' ? 'Show All' : 'Unread Only'}
            </button>
            
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="px-2 py-1 text-xs bg-green-100 text-green-800 hover:bg-green-200 rounded transition-colors duration-200"
              >
                <CheckCheck className="w-3 h-3 inline mr-1" />
                Mark All Read
              </button>
            )}
          </div>
        </div>

        {/* Notifications list */}
        <div className="max-h-64 overflow-y-auto">
          {loading ? (
            <div className="px-4 py-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
              <p className="text-sm text-gray-500 mt-2">Loading notifications...</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <Bell className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">
                {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                You're all caught up!
              </p>
            </div>
          ) : (
            filteredNotifications.map(renderNotificationItem)
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
          <button 
            onClick={handleViewAllNotifications}
            className="w-full text-sm text-green-600 hover:text-green-800 font-medium text-center py-2 hover:bg-green-50 rounded transition-colors duration-200"
          >
            View All Notifications
            {notifications.length > 10 && (
              <span className="ml-1 text-xs text-gray-500">
                ({notifications.length - 10} more)
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationDropdown;