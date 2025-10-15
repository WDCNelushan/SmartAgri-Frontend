import { useState, useEffect } from 'react';
import { Bell, CheckCircle, AlertCircle, Info, Clock, Loader2, Trash2, X, Truck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { 
  getNotifications, 
  markNotificationAsRead, 
  deleteNotification, 
  getNotificationStats,
  formatNotificationTime,
  getNotificationIcon,
  getNotificationColor
} from '../../utils/notificationApi';
import { toast } from 'react-hot-toast';

export default function DriverNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all'); // all, unread, read
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, unread: 0, read: 0 });

  // Fetch notifications from backend
  useEffect(() => {
    if (user?.id) {
      fetchNotifications();
      fetchStats();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      console.log('Driver Notifications: Starting fetch...');
      
      // Use same parameters as the working header component
      const response = await getNotifications({ 
        page: 1, 
        limit: 50, 
        sortBy: 'createdAt', 
        sortOrder: 'desc' 
      });
      console.log('Driver Notifications: Raw API response:', response);
      
      // Handle the API response structure (same as header component)
      let notificationsArray = [];
      if (response.success && response.data) {
        notificationsArray = Array.isArray(response.data) ? response.data : [];
      } else if (Array.isArray(response)) {
        notificationsArray = response;
      }
      
      console.log('Driver Notifications: Processed notifications:', notificationsArray);
      setNotifications(notificationsArray);
    } catch (error) {
      console.error('Driver Notifications: Error fetching notifications:', error);
      toast.error(`Failed to load notifications: ${error.message || 'Unknown error'}`);
      // Set empty array on error to prevent filter issues
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      console.log('Driver Notifications: Fetching stats...');
      const statsResponse = await getNotificationStats();
      console.log('Driver Notifications: Stats response:', statsResponse);
      
      // Handle the API response structure (same as header component)
      if (statsResponse.success && statsResponse.data) {
        setStats(statsResponse.data);
      } else {
        setStats({ total: 0, unread: 0, read: 0 });
      }
    } catch (error) {
      console.error('Driver Notifications: Error fetching notification stats:', error);
      // Set default stats on error
      setStats({ total: 0, unread: 0, read: 0 });
    }
  };

  const filteredNotifications = (() => {
    console.log('Driver Notifications: Filtering notifications, array check:', Array.isArray(notifications));
    
    if (!Array.isArray(notifications)) {
      console.log('Driver Notifications: Notifications is not an array:', notifications);
      return [];
    }

    const filtered = notifications.filter(notification => {
      if (filter === 'unread') return !notification.isRead;
      if (filter === 'read') return notification.isRead;
      return true;
    });
    
    console.log('Driver Notifications: Filtered notifications:', filtered);
    return filtered;
  })();

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId);
      // Update local state optimistically
      setNotifications(prev => 
        prev.map(notification =>
          notification._id === notificationId 
            ? { ...notification, isRead: true }
            : notification
        )
      );
      // Update stats
      setStats(prev => ({
        ...prev,
        unread: Math.max(0, prev.unread - 1),
        read: prev.read + 1
      }));
      toast.success('Notification marked as read');
    } catch (error) {
      console.error('Error marking notification as read:', error);
      toast.error('Failed to mark notification as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter(n => !n.isRead);
      
      // Mark all unread notifications as read
      await Promise.all(
        unreadNotifications.map(notification => 
          markNotificationAsRead(notification._id)
        )
      );

      // Update local state
      setNotifications(prev => 
        prev.map(notification => ({ ...notification, isRead: true }))
      );
      
      // Update stats
      setStats(prev => ({
        ...prev,
        unread: 0,
        read: prev.total
      }));
      
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      toast.error('Failed to mark all notifications as read');
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    try {
      await deleteNotification(notificationId);
      const notification = notifications.find(n => n._id === notificationId);
      
      // Update local state
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
      
      // Update stats
      setStats(prev => ({
        total: prev.total - 1,
        unread: notification && !notification.isRead ? prev.unread - 1 : prev.unread,
        read: notification && notification.isRead ? prev.read - 1 : prev.read
      }));
      
      toast.success('Notification deleted');
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast.error('Failed to delete notification');
    }
  };

  const unreadCount = stats.unread;

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex items-center justify-center h-96">
        <div className="flex items-center space-x-3">
          <Loader2 className="w-6 h-6 animate-spin text-orange-600" />
          <span className="text-gray-600">Loading notifications...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Truck className="w-6 h-6 text-orange-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Driver Notifications</h1>
              <p className="text-sm text-gray-500">
                {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
              </p>
            </div>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="px-4 py-2 text-sm font-medium text-orange-600 hover:text-orange-700 hover:bg-orange-50 rounded-lg transition-colors duration-200"
            >
              Mark all as read
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex space-x-1">
          {[
            { key: 'all', label: 'All', count: stats.total },
            { key: 'unread', label: 'Unread', count: stats.unread },
            { key: 'read', label: 'Read', count: stats.read }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors duration-200 ${
                filter === tab.key
                  ? 'bg-orange-100 text-orange-700'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>
      </div>

      {/* Notifications List */}
      <div className="divide-y divide-gray-100">
        {filteredNotifications.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Truck className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
            <p className="text-gray-500">
              {filter === 'unread' ? 'No unread notifications' : 'No notifications found'}
            </p>
          </div>
        ) : (
          filteredNotifications.map((notification) => (
            <div
              key={notification._id}
              className={`px-6 py-4 hover:bg-gray-50 transition-colors duration-200 ${
                !notification.isRead ? 'bg-orange-50' : ''
              }`}
            >
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0 mt-1">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-1">
                        <h3 className={`text-sm font-medium ${
                          !notification.isRead ? 'text-gray-900' : 'text-gray-700'
                        }`}>
                          {notification.title}
                        </h3>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getNotificationColor(notification.type)}`}>
                          {notification.type}
                        </span>
                        {!notification.isRead && (
                          <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        {notification.message}
                      </p>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1 text-xs text-gray-500">
                          <Clock className="w-3 h-3" />
                          <span>{formatNotificationTime(notification.createdAt)}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          {!notification.isRead && (
                            <button
                              onClick={() => handleMarkAsRead(notification._id)}
                              className="text-xs text-orange-600 hover:text-orange-700 font-medium"
                            >
                              Mark as read
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteNotification(notification._id)}
                            className="text-xs text-red-600 hover:text-red-700 font-medium flex items-center space-x-1"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}