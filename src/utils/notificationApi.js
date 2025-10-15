import apiClient from './axiosConfig';

/**
 * Notification API Service
 * Handles all notification-related API calls to the backend
 */

/**
 * Get notifications for the current user with optional filtering and pagination
 * @param {Object} params - Query parameters
 * @param {number} params.page - Page number (default: 1)
 * @param {number} params.limit - Items per page (default: 10)
 * @param {string} params.status - Filter by status: 'all', 'unread', 'read'
 * @param {string} params.type - Filter by notification type
 * @param {string} params.priority - Filter by priority: 'low', 'medium', 'high'
 * @param {string} params.sortBy - Sort field (default: 'createdAt')
 * @param {string} params.sortOrder - Sort order: 'desc', 'asc' (default: 'desc')
 * @returns {Promise} API response with notifications data
 */
export const getNotifications = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams();
    
    // Add provided parameters to query string
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        queryParams.append(key, value);
      }
    });

    const response = await apiClient.get(`/api/notifications?${queryParams.toString()}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching notifications:', error);
    throw error;
  }
};

/**
 * Get a single notification by ID (auto-marks as read)
 * @param {string} notificationId - The notification ID
 * @returns {Promise} API response with notification data
 */
export const getNotificationById = async (notificationId) => {
  try {
    const response = await apiClient.get(`/api/notifications/${notificationId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching notification:', error);
    throw error;
  }
};

/**
 * Mark a specific notification as read
 * @param {string} notificationId - The notification ID
 * @returns {Promise} API response
 */
export const markNotificationAsRead = async (notificationId) => {
  try {
    const response = await apiClient.patch(`/api/notifications/${notificationId}/read`);
    return response.data;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

/**
 * Mark all notifications as read for the current user
 * @returns {Promise} API response
 */
export const markAllNotificationsAsRead = async () => {
  try {
    const response = await apiClient.patch('/api/notifications/read-all');
    return response.data;
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
};

/**
 * Delete a specific notification
 * @param {string} notificationId - The notification ID
 * @returns {Promise} API response
 */
export const deleteNotification = async (notificationId) => {
  try {
    const response = await apiClient.delete(`/api/notifications/${notificationId}`);
    return response.data;
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
};

/**
 * Delete multiple notifications
 * @param {Array} notificationIds - Array of notification IDs
 * @returns {Promise} API response
 */
export const deleteMultipleNotifications = async (notificationIds) => {
  try {
    const response = await apiClient.delete('/api/notifications', {
      data: { notificationIds }
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting multiple notifications:', error);
    throw error;
  }
};

/**
 * Clear all read notifications
 * @returns {Promise} API response
 */
export const clearReadNotifications = async () => {
  try {
    const response = await apiClient.delete('/api/notifications/clear-read');
    return response.data;
  } catch (error) {
    console.error('Error clearing read notifications:', error);
    throw error;
  }
};

/**
 * Get notification statistics for the current user
 * @returns {Promise} API response with stats data
 */
export const getNotificationStats = async () => {
  try {
    const response = await apiClient.get('/api/notifications/stats');
    return response.data;
  } catch (error) {
    console.error('Error fetching notification stats:', error);
    throw error;
  }
};

/**
 * Dismiss a notification (mark as dismissed but keep as read)
 * @param {string} notificationId - The notification ID
 * @returns {Promise} API response
 */
export const dismissNotification = async (notificationId) => {
  try {
    const response = await apiClient.patch(`/api/notifications/${notificationId}/dismiss`);
    return response.data;
  } catch (error) {
    console.error('Error dismissing notification:', error);
    throw error;
  }
};

/**
 * Create a new notification (Admin/Officer only)
 * @param {Object} notificationData - Notification data
 * @param {string} notificationData.recipient - Recipient user ID
 * @param {string} notificationData.recipientModel - 'users' or 'officers'
 * @param {string} notificationData.recipientRole - User role
 * @param {string} notificationData.title - Notification title
 * @param {string} notificationData.message - Notification message
 * @param {string} notificationData.type - Notification type
 * @param {string} notificationData.priority - Priority level
 * @returns {Promise} API response
 */
export const createNotification = async (notificationData) => {
  try {
    const response = await apiClient.post('/api/notifications', notificationData);
    return response.data;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Get notification icon based on type
 * @param {string} type - Notification type
 * @returns {string} Icon name or component
 */
export const getNotificationIcon = (type) => {
  const iconMap = {
    // User Management
    'user_registered': 'UserPlus',
    'profile_updated': 'User',
    'suspicious_activity': 'Shield',
    
    // Inventory Management
    'crop_status_change': 'Sprout',
    'crop_harvest_reminder': 'Calendar',
    'low_quantity_alert': 'AlertTriangle',
    'favorite_crop_available': 'Heart',
    
    // Price Alerts
    'control_price_change': 'DollarSign',
    'price_deviation': 'TrendingUp',
    'pricing_anomaly': 'AlertCircle',
    
    // Order & Delivery
    'new_order': 'ShoppingCart',
    'order_processing': 'Package',
    'order_confirmed': 'CheckCircle',
    'ready_for_pickup': 'Truck',
    'driver_assigned': 'UserCheck',
    'in_transit': 'Navigation',
    'delivered': 'PackageCheck',
    'completed': 'CheckCircle2',
    
    // Educational Content
    'new_article': 'FileText',
    'new_video': 'Video',
    'new_tip': 'Lightbulb',
    'content_updated': 'Edit',
    
    // Communication
    'new_ticket': 'MessageSquare',
    'ticket_status_change': 'MessageCircle',
    'new_review': 'Star',
    'contact_form': 'Mail',
    'query_replied': 'MessageSquare',
    'new_faq': 'HelpCircle',
    
    // Default
    'default': 'Bell'
  };
  
  return iconMap[type] || iconMap.default;
};

/**
 * Get notification color based on priority
 * @param {string} priority - Notification priority
 * @returns {Object} Color configuration
 */
export const getNotificationColor = (priority) => {
  const colorMap = {
    'high': {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      dot: 'bg-red-500'
    },
    'medium': {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      text: 'text-yellow-800',
      dot: 'bg-yellow-500'
    },
    'low': {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-800',
      dot: 'bg-green-500'
    },
    'default': {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800',
      dot: 'bg-blue-500'
    }
  };
  
  return colorMap[priority] || colorMap.default;
};

/**
 * Format relative time for notifications
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted relative time string
 */
export const formatNotificationTime = (date) => {
  const now = new Date();
  const notificationDate = new Date(date);
  const diffInSeconds = Math.floor((now - notificationDate) / 1000);
  
  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60
  };
  
  for (const [unit, secondsInUnit] of Object.entries(intervals)) {
    const interval = Math.floor(diffInSeconds / secondsInUnit);
    if (interval >= 1) {
      return interval === 1 ? `1 ${unit} ago` : `${interval} ${unit}s ago`;
    }
  }
  
  return 'Just now';
};

/**
 * Get notification type display name
 * @param {string} type - Notification type
 * @returns {string} Human-readable type name
 */
export const getNotificationTypeDisplayName = (type) => {
  const typeMap = {
    'user_registered': 'User Registration',
    'profile_updated': 'Profile Update',
    'suspicious_activity': 'Security Alert',
    'crop_status_change': 'Crop Status',
    'crop_harvest_reminder': 'Harvest Reminder',
    'low_quantity_alert': 'Low Stock Alert',
    'favorite_crop_available': 'Favorite Crop Available',
    'control_price_change': 'Price Update',
    'price_deviation': 'Price Alert',
    'pricing_anomaly': 'Price Anomaly',
    'new_order': 'New Order',
    'order_processing': 'Order Update',
    'order_confirmed': 'Order Confirmed',
    'ready_for_pickup': 'Ready for Pickup',
    'driver_assigned': 'Driver Assigned',
    'in_transit': 'In Transit',
    'delivered': 'Delivered',
    'completed': 'Order Complete',
    'new_article': 'New Article',
    'new_video': 'New Video',
    'new_tip': 'Farming Tip',
    'content_updated': 'Content Update',
    'new_ticket': 'Support Ticket',
    'ticket_status_change': 'Ticket Update',
    'new_review': 'New Review',
    'contact_form': 'Contact Message',
    'query_replied': 'Query Response',
    'new_faq': 'New FAQ'
  };
  
  return typeMap[type] || 'Notification';
};

export default {
  getNotifications,
  getNotificationById,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteMultipleNotifications,
  clearReadNotifications,
  getNotificationStats,
  dismissNotification,
  createNotification,
  getNotificationIcon,
  getNotificationColor,
  formatNotificationTime,
  getNotificationTypeDisplayName
};