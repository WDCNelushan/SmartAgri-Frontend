import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;

// Create axios instance with default config
const notificationApi = axios.create({
  baseURL: `${API_BASE_URL}/api/notifications`,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
notificationApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Fetch notifications for a user
export const fetchNotifications = async (userId, page = 1, limit = 20, filters = {}) => {
  try {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    
    const response = await notificationApi.get(`/user/${userId}?${params}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching notifications:', error);
    throw error;
  }
};

// Get unread notifications count
export const getUnreadCount = async (userId) => {
  try {
    const response = await notificationApi.get(`/user/${userId}/unread-count`);
    return response.data;
  } catch (error) {
    console.error('Error fetching unread count:', error);
    throw error;
  }
};

// Get notification statistics
export const getNotificationStats = async (userId) => {
  try {
    const response = await notificationApi.get(`/user/${userId}/stats`);
    return response.data;
  } catch (error) {
    console.error('Error fetching notification stats:', error);
    throw error;
  }
};

// Get notifications by category
export const getNotificationsByCategory = async (userId, category, page = 1, limit = 20, filters = {}) => {
  try {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });
    
    const response = await notificationApi.get(`/user/${userId}/category/${category}?${params}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching notifications by category:', error);
    throw error;
  }
};

// Mark notification as read
export const markNotificationAsRead = async (notificationId) => {
  try {
    const response = await notificationApi.put(`/${notificationId}/read`);
    return response.data;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (userId) => {
  try {
    const response = await notificationApi.put(`/user/${userId}/mark-all-read`);
    return response.data;
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
};

// Delete notification
export const deleteNotification = async (notificationId) => {
  try {
    const response = await notificationApi.delete(`/${notificationId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
};

// Delete multiple notifications
export const deleteMultipleNotifications = async (notificationIds) => {
  try {
    const response = await notificationApi.delete('/bulk-delete', {
      data: { notificationIds }
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting multiple notifications:', error);
    throw error;
  }
};

// Delete all read notifications
export const deleteAllReadNotifications = async (userId) => {
  try {
    const response = await notificationApi.delete(`/user/${userId}/read-notifications`);
    return response.data;
  } catch (error) {
    console.error('Error deleting all read notifications:', error);
    throw error;
  }
};

// Utility function to format time ago
export const getTimeAgo = (date) => {
  const now = new Date();
  const notificationDate = new Date(date);
  const diffInSeconds = Math.floor((now - notificationDate) / 1000);

  if (diffInSeconds < 60) {
    return 'Just now';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  } else {
    return notificationDate.toLocaleDateString();
  }
};

// Get priority color classes
export const getPriorityColor = (priority) => {
  const colors = {
    urgent: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      dot: 'bg-red-500'
    },
    high: {
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      text: 'text-orange-800',
      dot: 'bg-orange-500'
    },
    medium: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800',
      dot: 'bg-blue-500'
    },
    low: {
      bg: 'bg-gray-50',
      border: 'border-gray-200',
      text: 'text-gray-800',
      dot: 'bg-gray-400'
    }
  };
  
  return colors[priority] || colors.medium;
};

// Get category icon
export const getCategoryIcon = (category) => {
  const icons = {
    user_management: '👤',
    inventory: '📦',
    orders: '🛒',
    education: '📚',
    communication: '💬',
    system: '⚙️'
  };
  
  return icons[category] || '🔔';
};

// Get notification type display name
export const getNotificationTypeDisplayName = (type) => {
  const typeNames = {
    // User Management
    farmer_registration: 'Farmer Registration',
    account_approval: 'Account Approved',
    account_rejection: 'Account Rejected',
    document_verification: 'Document Verification',
    account_blocked: 'Account Blocked',
    account_unblocked: 'Account Unblocked',
    
    // Inventory Management
    crop_approved: 'Crop Approved',
    crop_rejected: 'Crop Rejected',
    crop_harvest_reminder: 'Harvest Reminder',
    crop_low_quantity: 'Low Stock Alert',
    favorite_crop_available: 'Favorite Crop Available',
    control_price_changed: 'Price Update',
    
    // Order & Delivery
    order_placed: 'New Order',
    order_processing: 'Order Processing',
    order_confirmed: 'Order Confirmed',
    order_ready_pickup: 'Ready for Pickup',
    driver_assigned: 'Driver Assigned',
    order_in_transit: 'Order In Transit',
    order_delivered: 'Order Delivered',
    delivery_completed: 'Delivery Completed',
    
    // Educational Content
    article_published: 'New Article',
    video_uploaded: 'New Video',
    farming_tip: 'Farming Tip',
    
    // Communication
    ticket_created: 'Support Ticket',
    ticket_status_changed: 'Ticket Update',
    review_received: 'New Review',
    
    // System-wide
    maintenance_notice: 'Maintenance Notice',
    new_feature: 'New Feature',
    security_update: 'Security Update'
  };
  
  return typeNames[type] || type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

// Format notification for display
export const formatNotification = (notification) => {
  return {
    ...notification,
    timeAgo: getTimeAgo(notification.created_at),
    priorityColors: getPriorityColor(notification.priority),
    categoryIcon: getCategoryIcon(notification.category),
    typeDisplayName: getNotificationTypeDisplayName(notification.notification_type),
    actionUrl: notification.metadata?.action_url || null
  };
};

// Group notifications by date
export const groupNotificationsByDate = (notifications) => {
  const groups = {};
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  notifications.forEach(notification => {
    const notificationDate = new Date(notification.created_at);
    let groupKey;
    
    if (notificationDate.toDateString() === today.toDateString()) {
      groupKey = 'Today';
    } else if (notificationDate.toDateString() === yesterday.toDateString()) {
      groupKey = 'Yesterday';
    } else {
      groupKey = notificationDate.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      });
    }
    
    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    
    groups[groupKey].push(formatNotification(notification));
  });
  
  return groups;
};

// Filter notifications
export const filterNotifications = (notifications, filters) => {
  return notifications.filter(notification => {
    if (filters.category && notification.category !== filters.category) {
      return false;
    }
    
    if (filters.priority && notification.priority !== filters.priority) {
      return false;
    }
    
    if (filters.is_read !== undefined && notification.is_read !== filters.is_read) {
      return false;
    }
    
    if (filters.notification_type && notification.notification_type !== filters.notification_type) {
      return false;
    }
    
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      const titleMatch = notification.title.toLowerCase().includes(searchTerm);
      const messageMatch = notification.message.toLowerCase().includes(searchTerm);
      if (!titleMatch && !messageMatch) {
        return false;
      }
    }
    
    return true;
  });
};