import React, { useState, useEffect, useMemo } from 'react';
import { 
  Bell, 
  Search, 
  Filter, 
  Check, 
  CheckCheck, 
  Trash2, 
  Eye, 
  EyeOff,
  Calendar,
  Archive,
  AlertCircle,
  Info,
  MessageSquare,
  Package,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  formatNotification, 
  groupNotificationsByDate, 
  filterNotifications,
  getCategoryIcon,
  getNotificationTypeDisplayName 
} from '../utils/notificationApi';

const NotificationPage = () => {
  const { 
    notifications, 
    unreadCount, 
    loading, 
    stats,
    loadNotifications,
    markAsRead, 
    markAllAsRead, 
    deleteNotificationById,
    deleteMultiple
  } = useNotifications();
  
  const { user } = useAuth();
  const navigate = useNavigate();
  
  // State for filters and pagination
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all'); // all, read, unread
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest, priority
  const [viewMode, setViewMode] = useState('list'); // list, grouped
  const itemsPerPage = 20;

  // Load more notifications when page changes
  useEffect(() => {
    if (currentPage > 1) {
      loadNotifications(currentPage, itemsPerPage);
    }
  }, [currentPage, loadNotifications]);

  // Filter and search notifications
  const filteredNotifications = useMemo(() => {
    let filtered = filterNotifications(notifications, {
      search: searchTerm,
      category: selectedCategory !== 'all' ? selectedCategory : undefined,
      priority: selectedPriority !== 'all' ? selectedPriority : undefined,
      is_read: selectedStatus === 'read' ? true : selectedStatus === 'unread' ? false : undefined
    });

    // Sort notifications
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.created_at) - new Date(b.created_at);
        case 'priority':
          const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
          return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
        case 'newest':
        default:
          return new Date(b.created_at) - new Date(a.created_at);
      }
    });

    return filtered;
  }, [notifications, searchTerm, selectedCategory, selectedPriority, selectedStatus, sortBy]);

  // Group notifications by date if in grouped view
  const groupedNotifications = useMemo(() => {
    if (viewMode === 'grouped') {
      return groupNotificationsByDate(filteredNotifications);
    }
    return {};
  }, [filteredNotifications, viewMode]);

  // Pagination
  const totalPages = Math.ceil(filteredNotifications.length / itemsPerPage);
  const paginatedNotifications = viewMode === 'list' 
    ? filteredNotifications.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
    : filteredNotifications;

  // Handle notification click
  const handleNotificationClick = async (notification) => {
    if (!notification.is_read) {
      await markAsRead(notification._id);
    }

    if (notification.metadata?.action_url) {
      navigate(notification.metadata.action_url);
    }
  };

  // Handle bulk actions
  const handleSelectAll = () => {
    if (selectedNotifications.length === filteredNotifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(filteredNotifications.map(n => n._id));
    }
  };

  const handleSelectNotification = (notificationId) => {
    setSelectedNotifications(prev => 
      prev.includes(notificationId)
        ? prev.filter(id => id !== notificationId)
        : [...prev, notificationId]
    );
  };

  const handleBulkMarkAsRead = async () => {
    const unreadSelected = selectedNotifications.filter(id => {
      const notification = notifications.find(n => n._id === id);
      return notification && !notification.is_read;
    });

    for (const id of unreadSelected) {
      await markAsRead(id);
    }
    setSelectedNotifications([]);
  };

  const handleBulkDelete = async () => {
    if (selectedNotifications.length > 0) {
      await deleteMultiple(selectedNotifications);
      setSelectedNotifications([]);
    }
  };

  // Categories with counts
  const categories = [
    { value: 'all', label: 'All', count: notifications.length },
    { value: 'user_management', label: 'User Management', icon: Users, count: stats.byCategory?.user_management || 0 },
    { value: 'inventory', label: 'Inventory', icon: Package, count: stats.byCategory?.inventory || 0 },
    { value: 'orders', label: 'Orders', icon: MessageSquare, count: stats.byCategory?.orders || 0 },
    { value: 'education', label: 'Education', icon: Info, count: stats.byCategory?.education || 0 },
    { value: 'communication', label: 'Communication', icon: MessageSquare, count: stats.byCategory?.communication || 0 },
    { value: 'system', label: 'System', icon: Settings, count: stats.byCategory?.system || 0 }
  ];

  // Priority options
  const priorities = [
    { value: 'all', label: 'All Priorities' },
    { value: 'urgent', label: 'Urgent', color: 'text-red-600' },
    { value: 'high', label: 'High', color: 'text-orange-600' },
    { value: 'medium', label: 'Medium', color: 'text-blue-600' },
    { value: 'low', label: 'Low', color: 'text-gray-600' }
  ];

  // Render notification item
  const renderNotificationItem = (notification) => {
    const formattedNotification = formatNotification(notification);
    const isSelected = selectedNotifications.includes(notification._id);
    
    return (
      <div
        key={notification._id}
        className={`relative p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
          !notification.is_read 
            ? `${formattedNotification.priorityColors.bg} ${formattedNotification.priorityColors.border} border-l-4` 
            : 'bg-white border-gray-200 hover:border-gray-300'
        } ${isSelected ? 'ring-2 ring-green-500' : ''}`}
        onClick={() => handleNotificationClick(notification)}
      >
        <div className="flex items-start space-x-4">
          {/* Selection checkbox */}
          <input
            type="checkbox"
            checked={isSelected}
            onChange={(e) => {
              e.stopPropagation();
              handleSelectNotification(notification._id);
            }}
            className="mt-1 rounded border-gray-300 text-green-600 focus:ring-green-500"
          />

          {/* Priority indicator */}
          <div className={`w-3 h-3 rounded-full mt-2 flex-shrink-0 ${formattedNotification.priorityColors.dot}`}></div>

          {/* Notification content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="text-lg">{formattedNotification.categoryIcon}</span>
                <h3 className="text-lg font-semibold text-gray-900 truncate">
                  {notification.title}
                </h3>
                {!notification.is_read && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    New
                  </span>
                )}
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${formattedNotification.priorityColors.bg} ${formattedNotification.priorityColors.text}`}>
                {notification.priority}
              </span>
            </div>

            <p className="text-gray-700 mb-2 leading-relaxed">
              {notification.message}
            </p>

            <div className="flex items-center justify-between text-sm text-gray-500">
              <div className="flex items-center space-x-4">
                <span className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>{formattedNotification.timeAgo}</span>
                </span>
                <span className="capitalize">
                  {getNotificationTypeDisplayName(notification.notification_type)}
                </span>
              </div>
              
              {/* Action buttons */}
              <div className="flex items-center space-x-2">
                {!notification.is_read && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      markAsRead(notification._id);
                    }}
                    className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-100 rounded transition-colors duration-200"
                    title="Mark as read"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNotificationById(notification._id);
                  }}
                  className="p-1 text-red-600 hover:text-red-800 hover:bg-red-100 rounded transition-colors duration-200"
                  title="Delete notification"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <Bell className="w-8 h-8 text-green-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
                <p className="text-gray-600">
                  {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
                </p>
              </div>
            </div>
            
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200"
              >
                <CheckCheck className="w-4 h-4" />
                <span>Mark All Read</span>
              </button>
            )}
          </div>

          {/* Stats cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <Bell className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">Total</span>
              </div>
              <p className="text-2xl font-bold text-blue-900">{stats.total || 0}</p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-orange-600" />
                <span className="text-sm font-medium text-orange-800">Unread</span>
              </div>
              <p className="text-2xl font-bold text-orange-900">{stats.unread || 0}</p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <span className="text-sm font-medium text-red-800">Urgent</span>
              </div>
              <p className="text-2xl font-bold text-red-900">{stats.byPriority?.urgent || 0}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2">
                <Check className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-green-800">Read</span>
              </div>
              <p className="text-2xl font-bold text-green-900">{(stats.total || 0) - (stats.unread || 0)}</p>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mb-4">
            {/* Search */}
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search notifications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Category filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {categories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.label} ({category.count})
                </option>
              ))}
            </select>

            {/* Priority filter */}
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {priorities.map(priority => (
                <option key={priority.value} value={priority.value}>
                  {priority.label}
                </option>
              ))}
            </select>

            {/* Status filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
            </select>
          </div>

          {/* Action bar */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleSelectAll}
                className="flex items-center space-x-2 px-3 py-1 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded transition-colors duration-200"
              >
                <input
                  type="checkbox"
                  checked={selectedNotifications.length === filteredNotifications.length && filteredNotifications.length > 0}
                  onChange={handleSelectAll}
                  className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                <span>Select All ({selectedNotifications.length})</span>
              </button>

              {selectedNotifications.length > 0 && (
                <>
                  <button
                    onClick={handleBulkMarkAsRead}
                    className="flex items-center space-x-1 px-3 py-1 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors duration-200"
                  >
                    <Check className="w-4 h-4" />
                    <span>Mark Read</span>
                  </button>

                  <button
                    onClick={handleBulkDelete}
                    className="flex items-center space-x-1 px-3 py-1 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors duration-200"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="priority">By Priority</option>
              </select>

              <div className="flex items-center border border-gray-300 rounded">
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-1 text-sm ${viewMode === 'list' ? 'bg-green-100 text-green-800' : 'text-gray-600 hover:bg-gray-100'} transition-colors duration-200`}
                >
                  List
                </button>
                <button
                  onClick={() => setViewMode('grouped')}
                  className={`px-3 py-1 text-sm ${viewMode === 'grouped' ? 'bg-green-100 text-green-800' : 'text-gray-600 hover:bg-gray-100'} transition-colors duration-200`}
                >
                  Grouped
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-4">
          {loading && currentPage === 1 ? (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Loading notifications...</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
              <Bell className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications found</h3>
              <p className="text-gray-500">
                {searchTerm || selectedCategory !== 'all' || selectedPriority !== 'all' || selectedStatus !== 'all'
                  ? 'Try adjusting your filters to see more notifications.'
                  : 'You\'re all caught up! No notifications to show.'}
              </p>
            </div>
          ) : viewMode === 'grouped' ? (
            // Grouped view
            Object.entries(groupedNotifications).map(([dateGroup, groupNotifications]) => (
              <div key={dateGroup} className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">{dateGroup}</h3>
                  <p className="text-sm text-gray-500">{groupNotifications.length} notifications</p>
                </div>
                <div className="divide-y divide-gray-100">
                  {groupNotifications.map(renderNotificationItem)}
                </div>
              </div>
            ))
          ) : (
            // List view
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="divide-y divide-gray-100">
                {paginatedNotifications.map(renderNotificationItem)}
              </div>
            </div>
          )}
        </div>

        {/* Pagination */}
        {viewMode === 'list' && totalPages > 1 && (
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-500">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredNotifications.length)} of {filteredNotifications.length} notifications
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                <span className="px-3 py-1 text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationPage;