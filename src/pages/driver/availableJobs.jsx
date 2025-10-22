import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

export default function AvailableJobs() {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingStatus, setUpdatingStatus] = useState({});
    const [farmerDetails, setFarmerDetails] = useState({});
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showNotifications, setShowNotifications] = useState(false);

    // Fetch orders assigned to this driver
    useEffect(() => {
        fetchDriverOrders();
        fetchNotifications();
    }, []);

    // Close notification dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (showNotifications && !event.target.closest('.notification-dropdown')) {
                setShowNotifications(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [showNotifications]);

    // Function to fetch farmer details by farmerId from crops endpoint
    const fetchFarmerDetails = async (farmerId) => {
        if (farmerDetails[farmerId]) {
            return farmerDetails[farmerId];
        }
        
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/crops`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            
            console.log('Crops API response for farmerId', farmerId, ':', response.data);
            
            // Find crops by this farmer to get farmer name
            let cropsData = [];
            if (Array.isArray(response.data)) {
                cropsData = response.data;
            } else {
                // Handle different response structures
                const keys = Object.keys(response.data);
                const arrayKey = keys.find(key => Array.isArray(response.data[key]));
                if (arrayKey) {
                    cropsData = response.data[arrayKey];
                }
            }
            
            console.log('Searching for farmerId:', farmerId);
            console.log('Available crops:', cropsData.map(crop => ({
                id: crop._id,
                farmerId: crop.farmerId,
                farmerName: crop.farmerName,
                name: crop.name
            })));
            
            // Find a crop by this farmer to get farmer name
            const farmerCrop = cropsData.find(crop => 
                crop.farmerId?._id === farmerId || 
                crop.farmerId === farmerId ||
                crop._id === farmerId ||
                crop.farmer?.id === farmerId ||
                crop.farmer?._id === farmerId
            );
            
            console.log('Found farmer crop:', farmerCrop);
            
            const farmerInfo = {
                name: farmerCrop?.farmerName || 
                      farmerCrop?.farmerId?.name || 
                      farmerCrop?.farmer?.name || 
                      farmerCrop?.farmer?.fullName ||
                      farmerCrop?.createdBy?.name ||
                      'Unknown Farmer',
                id: farmerId
            };
            
            console.log('Final farmer info:', farmerInfo);
            
            setFarmerDetails(prev => ({
                ...prev,
                [farmerId]: farmerInfo
            }));
            
            return farmerInfo;
        } catch (error) {
            console.error('Error fetching farmer details:', error);
            return null;
        }
    };

    // Function to fetch driver notifications
    const fetchNotifications = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/notifications`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            
            // Filter notifications for this driver
            const driverNotifications = response.data.filter(notification => 
                notification.userId === user.id
            );
            
            setNotifications(driverNotifications);
            setUnreadCount(driverNotifications.filter(n => !n.isRead).length);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    // Function to mark notification as read
    const markAsRead = async (notificationId) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(
                `${import.meta.env.VITE_BACKEND_URL}/api/notifications/${notificationId}/read`,
                {},
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            
            // Update local state
            setNotifications(prev => 
                prev.map(n => n._id === notificationId ? { ...n, isRead: true } : n)
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    // Function to mark all notifications as read
    const markAllAsRead = async () => {
        try {
            const token = localStorage.getItem('token');
            const unreadNotifications = notifications.filter(n => !n.isRead);
            
            await Promise.all(
                unreadNotifications.map(notification =>
                    axios.put(
                        `${import.meta.env.VITE_BACKEND_URL}/api/notifications/${notification._id}/read`,
                        {},
                        {
                            headers: {
                                'Authorization': `Bearer ${token}`,
                                'Content-Type': 'application/json'
                            }
                        }
                    )
                )
            );
            
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
        }
    };

    const fetchDriverOrders = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/orders`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            
            console.log('Orders API response:', response.data);
            console.log('Current user:', user);
            
            // Extract orders array from response
            let ordersData = [];
            if (Array.isArray(response.data)) {
                ordersData = response.data;
            } else {
                // If response.data is an object, look for the array
                const keys = Object.keys(response.data);
                const arrayKey = keys.find(key => Array.isArray(response.data[key]));
                if (arrayKey) {
                    ordersData = response.data[arrayKey];
                } else {
                    console.log('No array found in response data');
                    ordersData = [];
                }
            }
            
            console.log('Extracted orders data:', ordersData);
            
            // Filter orders for this driver
            // Since driverId appears to be a string like "Ravindu Deshan - (Matara)"
            // We need to match against user name or handle this differently
            const driverOrders = ordersData.filter(order => {
                // Check if driverId contains user name or matches user id
                const driverIdMatch = order.driverId && (
                    order.driverId === user.id || 
                    order.driverId.includes(user.name) ||
                    order.driverId === user.name
                );
                
                console.log('Order driver check:', {
                    orderId: order._id,
                    orderDriverId: order.driverId,
                    userId: user.id,
                    userName: user.name,
                    match: driverIdMatch
                });
                
                return driverIdMatch;
            });
            
            console.log('Filtered driver orders:', driverOrders);
            setOrders(driverOrders);
            
            // Fetch farmer details for all crops in the orders
            const farmerIds = new Set();
            driverOrders.forEach(order => {
                order.orderedItems?.forEach(item => {
                    if (item.cropDetails?.farmerId) {
                        farmerIds.add(item.cropDetails.farmerId);
                    }
                });
            });
            
            // Fetch farmer details for all unique farmer IDs
            await Promise.all(
                Array.from(farmerIds).map(farmerId => fetchFarmerDetails(farmerId))
            );
        } catch (error) {
            console.error('Error fetching driver orders:', error);
            toast.error('Failed to fetch orders');
        } finally {
            setLoading(false);
        }
    };

    const updateDeliveryStatus = async (orderId, newDeliveryStatus) => {
        try {
            setUpdatingStatus(prev => ({ ...prev, [orderId]: true }));
            
            // Find the order to check its status
            const order = orders.find(o => o.orderId === orderId);
            if (!order) {
                toast.error('Order not found');
                return;
            }
            
            // Check if farmer has marked order as "Ready for Pickup"
            if (order.status !== 'Ready for Pickup') {
                toast.error('Delivery status can only be updated when farmer marks order as "Ready for Pickup"');
                return;
            }
            
            const token = localStorage.getItem('token');
            
            await axios.put(
                `${import.meta.env.VITE_BACKEND_URL}/api/orders/${orderId}`,
                { deliveryStatus: newDeliveryStatus },
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            // Update local state
            setOrders(prevOrders => 
                prevOrders.map(order => 
                    order.orderId === orderId ? { ...order, deliveryStatus: newDeliveryStatus } : order
                )
            );

            toast.success(`Delivery status updated to ${newDeliveryStatus}`);
        } catch (error) {
            console.error('Error updating delivery status:', error);
            // Handle specific backend validation error
            if (error.response?.status === 400 && error.response?.data?.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error('Failed to update delivery status');
            }
        } finally {
            setUpdatingStatus(prev => ({ ...prev, [orderId]: false }));
        }
    };

    const getDeliveryStatusColor = (deliveryStatus) => {
        switch (deliveryStatus) {
            case 'pending':
            case 'pending_pickup':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'in_transit':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'delivered':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'cancelled':
                return 'bg-red-100 text-red-800 border-red-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getOrderStatusColor = (status) => {
        switch (status) {
            case 'Pending':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'Confirmed':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'Processing':
                return 'bg-indigo-100 text-indigo-800 border-indigo-200';
            case 'Ready for Pickup':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'Cancelled':
                return 'bg-red-100 text-red-800 border-red-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const formatDeliveryStatus = (deliveryStatus) => {
        switch (deliveryStatus) {
            case 'pending':
            case 'pending_pickup':
                return 'Pending';
            case 'in_transit':
                return 'In Transit';
            case 'delivered':
                return 'Delivered';
            case 'cancelled':
                return 'Cancelled';
            default:
                return deliveryStatus || 'Unknown';
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="bg-white p-6 rounded-lg shadow">
                <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                    <div className="space-y-3">
                        <div className="h-4 bg-gray-200 rounded"></div>
                        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                        <div className="h-4 bg-gray-200 rounded w-4/6"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Available Jobs</h1>
                    <p className="text-gray-600">Manage your delivery orders and update status</p>
                </div>
                
                {/* Notification Bell */}
                <div className="relative notification-dropdown">
                    {/* <button
                        onClick={() => setShowNotifications(!showNotifications)}
                        className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                        </svg>
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                                {unreadCount > 99 ? '99+' : unreadCount}
                            </span>
                        )}
                    </button> */}

                    {/* Notification Dropdown */}
                    {showNotifications && (
                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                            <div className="p-4 border-b border-gray-200">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
                                    {unreadCount > 0 && (
                                        <button
                                            onClick={markAllAsRead}
                                            className="text-sm text-blue-600 hover:text-blue-800"
                                        >
                                            Mark all as read
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="max-h-96 overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="p-4 text-center text-gray-500">
                                        <div className="text-gray-400 mb-2">
                                            <svg className="mx-auto h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                            </svg>
                                        </div>
                                        <p>No notifications yet</p>
                                    </div>
                                ) : (
                                    notifications.map((notification) => (
                                        <div
                                            key={notification._id}
                                            className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                                                !notification.isRead ? 'bg-blue-50' : ''
                                            }`}
                                            onClick={() => !notification.isRead && markAsRead(notification._id)}
                                        >
                                            <div className="flex items-start">
                                                <div className="flex-1">
                                                    <div className="flex items-center">
                                                        <p className="text-sm font-medium text-gray-900">
                                                            {notification.type === 'order_assigned' && '📦 New Order Assigned'}
                                                            {notification.type === 'order_updated' && '🔄 Order Updated'}
                                                            {notification.type === 'order_cancelled' && '❌ Order Cancelled'}
                                                            {notification.type === 'delivery_reminder' && '⏰ Delivery Reminder'}
                                                            {!['order_assigned', 'order_updated', 'order_cancelled', 'delivery_reminder'].includes(notification.type) && '📢 Notification'}
                                                        </p>
                                                        {!notification.isRead && (
                                                            <span className="ml-2 w-2 h-2 bg-blue-500 rounded-full"></span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-gray-600 mt-1">
                                                        {notification.message}
                                                    </p>
                                                    <p className="text-xs text-gray-400 mt-2">
                                                        {new Date(notification.createdAt).toLocaleDateString('en-US', {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {orders.length === 0 ? (
                <div className="text-center py-8">
                    <div className="text-gray-400 mb-4">
                        <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">No orders available</h3>
                    <p className="text-gray-500">You don't have any delivery jobs assigned yet.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Order Details
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Crop Information
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Customer Details
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Delivery Info
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Order Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Delivery Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {orders.map((order) => (
                                <tr key={order.orderId} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div>
                                            <div className="text-sm font-medium text-gray-900">
                                                Order #{order.orderId}
                                            </div>
                                            <div className="text-sm font-semibold text-green-600">
                                                Rs. {order.orderedItems?.reduce((total, item) => 
                                                    total + (item.quantity * item.cropDetails?.price || 0), 0
                                                ).toFixed(2)}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="space-y-1">
                                            {order.orderedItems?.map((item, index) => (
                                                <div key={index} className="text-sm">
                                                    <div className="font-medium text-gray-900">
                                                        {item.cropDetails?.name}
                                                    </div>
                                                    <div className="text-gray-500">
                                                        Qty: {item.quantity} kg @ Rs. {item.cropDetails?.price}/kg
                                                    </div>
                                                    <div className="text-xs text-gray-400">
                                                        Farmer: {farmerDetails[item.cropDetails?.farmerId]?.name || 'Loading...'}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm">
                                            <div className="font-medium text-gray-900">{order.email}</div>
                                            <div className="text-gray-500">{order.phone}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm">
                                            <div className="font-medium text-gray-900">{order.district}</div>
                                            <div className="text-gray-500 max-w-xs truncate" title={order.address}>
                                                {order.address}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getOrderStatusColor(order.status)}`}>
                                            {order.status || 'Pending'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${getDeliveryStatusColor(order.deliveryStatus)}`}>
                                            {formatDeliveryStatus(order.deliveryStatus)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex space-x-2">
                                            {order.status !== 'Ready for Pickup' ? (
                                                <div className="text-xs text-gray-500 py-2">
                                                    <div>Waiting for farmer to mark</div>
                                                    <div className="font-medium">"Ready for Pickup"</div>
                                                </div>
                                            ) : (
                                                <>
                                                    {(order.deliveryStatus === 'pending' || order.deliveryStatus === 'pending_pickup') && (
                                                        <button
                                                            onClick={() => updateDeliveryStatus(order.orderId, 'in_transit')}
                                                            disabled={updatingStatus[order.orderId]}
                                                            className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                                                        >
                                                            {updatingStatus[order.orderId] ? 'Updating...' : 'Start Delivery'}
                                                        </button>
                                                    )}
                                                    {order.deliveryStatus === 'in_transit' && (
                                                        <button
                                                            onClick={() => updateDeliveryStatus(order.orderId, 'delivered')}
                                                            disabled={updatingStatus[order.orderId]}
                                                            className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 disabled:bg-gray-400 transition-colors"
                                                        >
                                                            {updatingStatus[order.orderId] ? 'Updating...' : 'Mark Delivered'}
                                                        </button>
                                                    )}
                                                    {(order.deliveryStatus === 'pending' || order.deliveryStatus === 'pending_pickup' || order.deliveryStatus === 'in_transit') && (
                                                        <button
                                                            onClick={() => updateDeliveryStatus(order.orderId, 'cancelled')}
                                                            disabled={updatingStatus[order.orderId]}
                                                            className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 disabled:bg-gray-400 transition-colors"
                                                        >
                                                            Cancel
                                                        </button>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Summary Stats */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                    <div className="text-yellow-800 text-sm font-medium">Pending Orders</div>
                    <div className="text-2xl font-bold text-yellow-900">
                        {orders.filter(order => order.deliveryStatus === 'pending' || order.deliveryStatus === 'pending_pickup').length}
                    </div>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <div className="text-blue-800 text-sm font-medium">In Transit</div>
                    <div className="text-2xl font-bold text-blue-900">
                        {orders.filter(order => order.deliveryStatus === 'in_transit').length}
                    </div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <div className="text-green-800 text-sm font-medium">Delivered</div>
                    <div className="text-2xl font-bold text-green-900">
                        {orders.filter(order => order.deliveryStatus === 'delivered').length}
                    </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div className="text-gray-800 text-sm font-medium">Total Revenue</div>
                    <div className="text-2xl font-bold text-gray-900">
                        Rs. {(orders.filter(order => order.deliveryStatus === 'delivered').length * 500).toFixed(2)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                        Rs. 500 per successful delivery
                    </div>
                </div>
            </div>
        </div>
    );
}