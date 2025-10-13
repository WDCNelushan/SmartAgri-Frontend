# SmartAgri Frontend Notification System

## Overview

This notification system provides real-time notifications for all user types in the SmartAgri platform (farmers, buyers, drivers, officers, and admins). It integrates seamlessly with the backend notification system and provides both real-time updates via Socket.IO and comprehensive notification management features.

## Features

### 🔔 Real-time Notifications
- **Socket.IO Integration**: Instant notification delivery
- **Browser Notifications**: Native browser notification support
- **Sound Alerts**: Optional notification sounds
- **Auto-refresh**: Real-time badge count and status updates

### 📱 User Interface
- **Header Dropdown**: Quick access to recent notifications
- **Notification Badge**: Unread count indicator with animation
- **Full Notification Page**: Comprehensive notification management
- **Responsive Design**: Mobile-friendly interface

### 🎯 Notification Categories
1. **User Management** 👤
   - Farmer registration & approval
   - Account status updates
   - Document verification
   - User blocking/unblocking

2. **Inventory Management** 📦
   - Crop approval/rejection
   - Harvest reminders
   - Low stock alerts
   - Favorite crop availability

3. **Order & Delivery** 🚚
   - Order lifecycle updates
   - Driver assignments
   - Delivery status changes
   - Payment confirmations

4. **Educational Content** 📚
   - New articles published
   - Video uploads
   - Farming tips
   - Content updates

5. **Communication** 💬
   - Support tickets
   - Review notifications
   - Messages from admin/officers
   - FAQ updates

6. **System-wide** ⚙️
   - Maintenance notices
   - New features
   - Security updates
   - Policy changes

### 🎨 Priority Levels
- **Urgent** (Red): Requires immediate attention
- **High** (Orange): Important notifications
- **Medium** (Blue): Standard notifications
- **Low** (Gray): Informational messages

## Architecture

### Components Structure

```
src/
├── context/
│   └── NotificationContext.jsx       # Global state management
├── components/
│   ├── NotificationDropdown.jsx      # Header dropdown component
│   ├── NotificationPage.jsx          # Full notification page
│   └── header.jsx                    # Updated with notification integration
├── utils/
│   └── notificationApi.js           # API functions and utilities
├── pages/
│   ├── Farmer/Notifications.jsx     # Farmer-specific page
│   ├── buyer/Notifications.jsx      # Buyer-specific page
│   ├── driver/Notifications.jsx     # Driver-specific page
│   ├── admin/Notifications.jsx      # Admin-specific page
│   └── agriOfficer/Notifications.jsx # Officer-specific page
└── index.css                        # Notification styles
```

### Context Provider

The `NotificationProvider` wraps the entire application and provides:
- Real-time socket connection management
- Notification state management
- API interaction methods
- Browser notification handling

### API Integration

All notification operations are handled through the notification API:
- `fetchNotifications()` - Get paginated notifications
- `markNotificationAsRead()` - Mark single notification as read
- `markAllNotificationsAsRead()` - Mark all as read
- `deleteNotification()` - Delete single notification
- `deleteMultipleNotifications()` - Bulk delete
- `getUnreadCount()` - Get unread count
- `getNotificationStats()` - Get statistics

## Usage

### Basic Setup

1. **Wrap your app with NotificationProvider:**
```jsx
import { NotificationProvider } from './context/NotificationContext';

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <CartProvider>
          {/* Your app components */}
        </CartProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}
```

2. **Use the notification hook:**
```jsx
import { useNotifications } from '../context/NotificationContext';

function MyComponent() {
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    deleteNotificationById 
  } = useNotifications();
  
  // Your component logic
}
```

### Header Integration

The notification dropdown is integrated into the header component:
```jsx
<NotificationDropdown 
  isOpen={showNotifications} 
  onClose={() => setShowNotifications(false)} 
/>
```

### Full Page Access

Each user role has a dedicated notification page route:
- `/farmer/Notifications`
- `/buyer/Notifications`
- `/driver/Notifications`
- `/admin/Notifications`
- `/agriOfficer/Notifications`

## Configuration

### Environment Variables

Make sure your `.env` file includes:
```env
VITE_BACKEND_URL=http://localhost:5000
```

### Backend Requirements

Ensure your backend has:
- Socket.IO server running
- Notification API endpoints
- Proper CORS configuration

## Notification Types Supported

### User Management
- `farmer_registration` - New farmer registration
- `account_approval` - Account approved
- `account_rejection` - Account rejected
- `document_verification` - Documents need verification
- `account_blocked` - Account blocked
- `account_unblocked` - Account unblocked

### Inventory Management
- `crop_approved` - Crop listing approved
- `crop_rejected` - Crop listing rejected
- `crop_harvest_reminder` - Harvest reminder
- `crop_low_quantity` - Low stock alert
- `favorite_crop_available` - Favorite crop available
- `control_price_changed` - Control price updated

### Orders & Delivery
- `order_placed` - New order placed
- `order_processing` - Order being processed
- `order_confirmed` - Order confirmed
- `order_ready_pickup` - Ready for pickup
- `driver_assigned` - Driver assigned
- `order_in_transit` - Order in transit
- `order_delivered` - Order delivered
- `delivery_completed` - Delivery completed

### Educational Content
- `article_published` - New article published
- `video_uploaded` - New video uploaded
- `farming_tip` - New farming tip
- `content_updated` - Content updated

### Communication
- `ticket_created` - Support ticket created
- `ticket_status_changed` - Ticket status changed
- `review_received` - New review received
- `contact_form_submitted` - Contact form submitted

### System-wide
- `maintenance_notice` - System maintenance
- `new_feature` - New feature announcement
- `security_update` - Security update
- `policy_change` - Policy changes

## Features in Detail

### Real-time Updates
- Automatic badge count updates
- Live notification feed
- Socket.IO powered real-time delivery
- Browser tab notifications

### Filtering & Search
- Filter by category, priority, status
- Search notifications by title/message
- Date-based grouping
- Sort by newest, oldest, or priority

### Bulk Actions
- Select multiple notifications
- Bulk mark as read
- Bulk delete
- Mark all as read

### Mobile Responsiveness
- Touch-friendly interface
- Mobile-optimized dropdown
- Responsive pagination
- Swipe gestures (future enhancement)

## Styling

### CSS Classes
- `.notification-badge` - Animated badge for unread count
- `.notification-dropdown` - Dropdown container with animations
- `.notification-urgent/high/medium/low` - Priority-based styling
- `.notification-unread` - Unread notification indicator

### Priority Colors
- **Urgent**: Red (`#dc2626`)
- **High**: Orange (`#ea580c`)
- **Medium**: Blue (`#2563eb`)
- **Low**: Gray (`#6b7280`)

### Category Icons
- User Management: 👤
- Inventory: 📦
- Orders: 🛒
- Education: 📚
- Communication: 💬
- System: ⚙️

## Error Handling

The system includes comprehensive error handling:
- Network connectivity issues
- API failures
- Socket connection problems
- Browser notification permission

## Performance Optimizations

- Efficient state management with React Context
- Optimized re-renders with useMemo and useCallback
- Lazy loading for large notification lists
- Debounced search functionality
- Infinite scroll pagination

## Future Enhancements

### Planned Features
- Push notifications for mobile apps
- Email notification preferences
- Notification scheduling
- Advanced filtering options
- Custom notification sounds
- Dark mode support
- Notification analytics

### Possible Integrations
- SMS notifications
- Slack/Discord integration
- Email digest summaries
- Calendar event creation
- Third-party notification services

## Troubleshooting

### Common Issues

1. **Notifications not appearing**
   - Check backend server is running
   - Verify Socket.IO connection
   - Check browser console for errors

2. **Badge count not updating**
   - Ensure NotificationProvider is properly wrapped
   - Check socket connection status
   - Verify API endpoints are accessible

3. **Browser notifications not working**
   - Check browser notification permissions
   - Ensure HTTPS for production
   - Verify notification permission request

### Debug Mode
Enable debug logging by setting:
```javascript
localStorage.setItem('debug', 'smartagri:notifications');
```

## Support

For issues and questions:
1. Check the console for error messages
2. Verify backend API connectivity
3. Ensure proper authentication tokens
4. Contact the development team

---

**Created by**: SmartAgri Development Team  
**Last Updated**: October 2025  
**Version**: 1.0.0