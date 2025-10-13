import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bell, Send, User, Package, ShoppingCart, BookOpen, MessageCircle, Settings } from 'lucide-react';

const NotificationDemo = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedType, setSelectedType] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('medium');

  // Demo notification types for different categories
  const notificationTemplates = {
    user_management: [
      { type: 'account_approval', title: 'Account Approved', message: 'Your account has been approved and is now active!' },
      { type: 'document_verification', title: 'Document Verification Required', message: 'Please upload your identity documents for verification.' },
      { type: 'account_blocked', title: 'Account Temporarily Blocked', message: 'Your account has been temporarily blocked due to suspicious activity.' }
    ],
    inventory: [
      { type: 'crop_approved', title: 'Crop Listing Approved', message: 'Your tomato crop listing has been approved and is now live.' },
      { type: 'crop_low_quantity', title: 'Low Stock Alert', message: 'Your potato stock is running low. Only 5kg remaining.' },
      { type: 'control_price_changed', title: 'Price Update', message: 'Control prices for vegetables have been updated.' }
    ],
    orders: [
      { type: 'order_placed', title: 'New Order Received', message: 'You have received a new order for 50kg of carrots.' },
      { type: 'order_confirmed', title: 'Order Confirmed', message: 'Your order #SMG001 has been confirmed by the farmer.' },
      { type: 'driver_assigned', title: 'Driver Assigned', message: 'Driver John has been assigned to your delivery.' }
    ],
    education: [
      { type: 'article_published', title: 'New Article Published', message: 'New article: "Sustainable Farming Practices" is now available.' },
      { type: 'farming_tip', title: 'Daily Farming Tip', message: 'Tip: Water your crops early morning for better absorption.' },
      { type: 'video_uploaded', title: 'New Video Available', message: 'Watch: "Modern Irrigation Techniques" video tutorial.' }
    ],
    communication: [
      { type: 'ticket_created', title: 'Support Ticket Created', message: 'Your support ticket #123 has been created and assigned.' },
      { type: 'review_received', title: 'New Review Received', message: 'You have received a 5-star review from a buyer!' },
      { type: 'ticket_status_changed', title: 'Ticket Updated', message: 'Your support ticket status has been updated to "In Progress".' }
    ],
    system: [
      { type: 'maintenance_notice', title: 'Scheduled Maintenance', message: 'System maintenance scheduled for tonight 2-4 AM.' },
      { type: 'new_feature', title: 'New Feature Available', message: 'Check out our new crop recommendation system!' },
      { type: 'security_update', title: 'Security Update', message: 'Important security update has been applied to your account.' }
    ]
  };

  const categories = [
    { value: 'user_management', label: 'User Management', icon: User, color: 'blue' },
    { value: 'inventory', label: 'Inventory', icon: Package, color: 'green' },
    { value: 'orders', label: 'Orders', icon: ShoppingCart, color: 'yellow' },
    { value: 'education', label: 'Education', icon: BookOpen, color: 'purple' },
    { value: 'communication', label: 'Communication', icon: MessageCircle, color: 'pink' },
    { value: 'system', label: 'System', icon: Settings, color: 'gray' }
  ];

  const priorities = [
    { value: 'low', label: 'Low', color: 'gray' },
    { value: 'medium', label: 'Medium', color: 'blue' },
    { value: 'high', label: 'High', color: 'orange' },
    { value: 'urgent', label: 'Urgent', color: 'red' }
  ];

  const sendDemoNotification = async () => {
    if (!selectedCategory || !selectedType) {
      alert('Please select a category and notification type');
      return;
    }

    setLoading(true);
    
    try {
      const template = notificationTemplates[selectedCategory].find(t => t.type === selectedType);
      
      // Create a demo notification data
      const notificationData = {
        recipient_id: user.id,
        recipient_type: user.role,
        title: template.title,
        message: template.message,
        notification_type: template.type,
        category: selectedCategory,
        priority: selectedPriority,
        sender_id: 'system',
        sender_type: 'system',
        metadata: {
          demo: true,
          created_at: new Date().toISOString()
        }
      };

      // Send to backend API (you would replace this with actual API call)
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/notifications/demo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(notificationData)
      });

      if (response.ok) {
        // Show success message
        alert('Demo notification sent successfully! Check your notification dropdown.');
        
        // Reset form
        setSelectedCategory('');
        setSelectedType('');
        setSelectedPriority('medium');
      } else {
        throw new Error('Failed to send notification');
      }
    } catch (error) {
      console.error('Error sending demo notification:', error);
      alert('Error sending notification. This is a demo - in production, this would create a real notification.');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setSelectedType(''); // Reset type when category changes
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'bg-gray-100 text-gray-800',
      medium: 'bg-blue-100 text-blue-800',
      high: 'bg-orange-100 text-orange-800',
      urgent: 'bg-red-100 text-red-800'
    };
    return colors[priority] || colors.medium;
  };

  const getCategoryColor = (color) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-800 border-blue-200',
      green: 'bg-green-100 text-green-800 border-green-200',
      yellow: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      purple: 'bg-purple-100 text-purple-800 border-purple-200',
      pink: 'bg-pink-100 text-pink-800 border-pink-200',
      gray: 'bg-gray-100 text-gray-800 border-gray-200'
    };
    return colors[color] || colors.blue;
  };

  if (!user) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-sm">
        <p className="text-gray-600">Please log in to test notifications.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-sm">
      <div className="flex items-center space-x-3 mb-6">
        <Bell className="w-8 h-8 text-green-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Notification Demo</h2>
          <p className="text-gray-600">Test the notification system with demo notifications</p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Category Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Select Notification Category
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.value}
                  onClick={() => handleCategoryChange(category.value)}
                  className={`p-3 rounded-lg border-2 transition-all duration-200 ${
                    selectedCategory === category.value
                      ? getCategoryColor(category.color)
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-5 h-5 mx-auto mb-1" />
                  <span className="text-sm font-medium">{category.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Notification Type Selection */}
        {selectedCategory && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Notification Type
            </label>
            <div className="space-y-2">
              {notificationTemplates[selectedCategory].map((template) => (
                <label key={template.type} className="flex items-start space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="notificationType"
                    value={template.type}
                    checked={selectedType === template.type}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="mt-1 text-green-600 rounded focus:ring-green-500"
                  />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{template.title}</h4>
                    <p className="text-sm text-gray-600">{template.message}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Priority Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Select Priority Level
          </label>
          <div className="flex space-x-3">
            {priorities.map((priority) => (
              <button
                key={priority.value}
                onClick={() => setSelectedPriority(priority.value)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  selectedPriority === priority.value
                    ? getPriorityColor(priority.value)
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {priority.label}
              </button>
            ))}
          </div>
        </div>

        {/* Send Button */}
        <div className="pt-4 border-t border-gray-200">
          <button
            onClick={sendDemoNotification}
            disabled={loading || !selectedCategory || !selectedType}
            className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                <span>Send Demo Notification</span>
              </>
            )}
          </button>
        </div>

        {/* Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-2">
            <Bell className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">How to test:</h4>
              <ul className="text-sm text-blue-800 mt-1 space-y-1">
                <li>1. Select a category and notification type</li>
                <li>2. Choose priority level</li>
                <li>3. Click "Send Demo Notification"</li>
                <li>4. Check the notification bell icon in the header</li>
                <li>5. Click the bell to see your notification</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationDemo;