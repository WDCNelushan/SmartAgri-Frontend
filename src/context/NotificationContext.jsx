import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';
import { 
  fetchNotifications, 
  markNotificationAsRead, 
  markAllNotificationsAsRead,
  deleteNotification,
  deleteMultipleNotifications,
  getUnreadCount,
  getNotificationStats
} from '../utils/notificationApi';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [socket, setSocket] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    byCategory: {},
    byPriority: {}
  });

  // Initialize socket connection
  useEffect(() => {
    if (user?.id && isAuthenticated) {
      const newSocket = io(import.meta.env.VITE_BACKEND_URL, {
        transports: ['websocket'],
        auth: {
          token: localStorage.getItem('token')
        }
      });

      newSocket.on('connect', () => {
        console.log('Socket connected for notifications');
        newSocket.emit('join', user.id);
      });

      // Listen for new notifications
      newSocket.on('new_notification', (notification) => {
        console.log('New notification received:', notification);
        setNotifications(prev => [notification, ...prev]);
        setUnreadCount(prev => prev + 1);
        showBrowserNotification(notification);
        playNotificationSound();
      });

      // Listen for notification updates
      newSocket.on('notification_read', ({ notificationId }) => {
        setNotifications(prev => 
          prev.map(n => 
            n._id === notificationId ? { ...n, is_read: true, read_at: new Date() } : n
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      });

      newSocket.on('notification_deleted', ({ notificationId }) => {
        setNotifications(prev => prev.filter(n => n._id !== notificationId));
        // Recalculate unread count
        setNotifications(current => {
          const unreadNotifications = current.filter(n => n._id !== notificationId && !n.is_read);
          setUnreadCount(unreadNotifications.length);
          return current.filter(n => n._id !== notificationId);
        });
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [user?.id, isAuthenticated]);

  // Request browser notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Fetch initial notifications
  const loadNotifications = useCallback(async (page = 1, limit = 20, filters = {}) => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const response = await fetchNotifications(user.id, page, limit, filters);
      if (response.success) {
        if (page === 1) {
          setNotifications(response.data.notifications);
        } else {
          setNotifications(prev => [...prev, ...response.data.notifications]);
        }
        setUnreadCount(response.data.pagination.unread_count);
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  // Load notification statistics
  const loadStats = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      const response = await getNotificationStats(user.id);
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error loading notification stats:', error);
    }
  }, [user?.id]);

  // Initial load
  useEffect(() => {
    if (user?.id && isAuthenticated) {
      loadNotifications();
      loadStats();
      loadUnreadCount();
    }
  }, [user?.id, isAuthenticated, loadNotifications, loadStats]);

  // Load unread count
  const loadUnreadCount = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      const response = await getUnreadCount(user.id);
      if (response.success) {
        setUnreadCount(response.data.unread_count);
      }
    } catch (error) {
      console.error('Error loading unread count:', error);
    }
  }, [user?.id]);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId) => {
    try {
      const response = await markNotificationAsRead(notificationId);
      if (response.success) {
        setNotifications(prev => 
          prev.map(n => 
            n._id === notificationId ? { ...n, is_read: true, read_at: new Date() } : n
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
        
        // Emit to socket for real-time updates
        if (socket) {
          socket.emit('mark_notification_read', notificationId);
        }
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }, [socket]);

  // Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    if (!user?.id) return;
    
    try {
      const response = await markAllNotificationsAsRead(user.id);
      if (response.success) {
        setNotifications(prev => 
          prev.map(n => ({ ...n, is_read: true, read_at: new Date() }))
        );
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  }, [user?.id]);

  // Delete notification
  const deleteNotificationById = useCallback(async (notificationId) => {
    try {
      const response = await deleteNotification(notificationId);
      if (response.success) {
        const deletedNotification = notifications.find(n => n._id === notificationId);
        setNotifications(prev => prev.filter(n => n._id !== notificationId));
        
        // Decrease unread count if the deleted notification was unread
        if (deletedNotification && !deletedNotification.is_read) {
          setUnreadCount(prev => Math.max(0, prev - 1));
        }
        
        // Emit to socket for real-time updates
        if (socket) {
          socket.emit('delete_notification', notificationId);
        }
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  }, [notifications, socket]);

  // Delete multiple notifications
  const deleteMultiple = useCallback(async (notificationIds) => {
    try {
      const response = await deleteMultipleNotifications(notificationIds);
      if (response.success) {
        const deletedUnreadCount = notifications
          .filter(n => notificationIds.includes(n._id) && !n.is_read)
          .length;
        
        setNotifications(prev => prev.filter(n => !notificationIds.includes(n._id)));
        setUnreadCount(prev => Math.max(0, prev - deletedUnreadCount));
      }
    } catch (error) {
      console.error('Error deleting multiple notifications:', error);
    }
  }, [notifications]);

  // Show browser notification
  const showBrowserNotification = (notification) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const browserNotification = new Notification(notification.title, {
        body: notification.message,
        icon: '/Logo.png',
        badge: '/Logo.png',
        tag: notification._id
      });

      browserNotification.onclick = () => {
        window.focus();
        markAsRead(notification._id);
        browserNotification.close();
      };

      // Auto close after 5 seconds
      setTimeout(() => {
        browserNotification.close();
      }, 5000);
    }
  };

  // Play notification sound
  const playNotificationSound = () => {
    try {
      const audio = new Audio('/notification-sound.mp3'); // Add notification sound file to public folder
      audio.volume = 0.5;
      audio.play().catch(e => console.log('Could not play notification sound:', e));
    } catch (error) {
      console.log('Notification sound not available:', error);
    }
  };

  // Get notifications by category
  const getNotificationsByCategory = useCallback((category) => {
    return notifications.filter(n => n.category === category);
  }, [notifications]);

  // Get notifications by priority
  const getNotificationsByPriority = useCallback((priority) => {
    return notifications.filter(n => n.priority === priority);
  }, [notifications]);

  const value = {
    notifications,
    unreadCount,
    loading,
    stats,
    loadNotifications,
    loadStats,
    markAsRead,
    markAllAsRead,
    deleteNotificationById,
    deleteMultiple,
    getNotificationsByCategory,
    getNotificationsByPriority,
    socket
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};