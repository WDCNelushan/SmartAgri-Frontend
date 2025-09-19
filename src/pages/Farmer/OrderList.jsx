import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const OrderList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [editingOrder, setEditingOrder] = useState(null);

  const statusOptions = [
    'Pending',
    'Confirmed',
    'Processing',
    'Ready for Pickup',
    'Delivered',
    'Cancelled'
  ];

  // Debug logs
  console.log('Orders received:', orders);
  console.log('Status options:', statusOptions);

  const statusColors = {
    'Pending': 'bg-yellow-500',
    'Confirmed': 'bg-blue-500',
    'Processing': 'bg-indigo-500',
    'Ready for Pickup': 'bg-purple-500',
    'Delivered': 'bg-green-500',
    'Cancelled': 'bg-red-500'
  };

  const getStatusStyle = (status) => {
    const baseColor = statusColors[status || 'Pending'];
    return `${baseColor} text-white`;
  };

  useEffect(() => {
    console.log('Component mounted');
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const currentFarmerId = user?.id || user?._id;

      console.log('Current user:', user);
      console.log('Fetching orders with token:', token);
      console.log('Current farmer ID:', currentFarmerId);

      if (!token) {
        toast('Please login again to view orders', {
          icon: '⚠️',
          duration: 4000
        });
        return;
      }

      // Fetch all orders
      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/orders`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      console.log('Raw API Response:', response.data);
      console.log('Order data structure:', JSON.stringify(response.data, null, 2));

      // Get orders from the response and ensure it's an array
      let allOrders = Array.isArray(response.data) ? response.data :
                      response.data.orderList ? response.data.orderList :
                      response.data.orders ? response.data.orders : [];

      // Filter orders for the current farmer
      const farmerOrders = allOrders.filter(order => {
        // Check if order has orderedItems with cropDetails
        if (!order.orderedItems || !order.orderedItems[0] || !order.orderedItems[0].cropDetails) {
          console.log('Order missing required fields:', order._id);
          return false;
        }

        const orderFarmerId = order.orderedItems[0].cropDetails.farmerId;
        console.log(`Order ${order.orderId}: Comparing farmerId ${orderFarmerId} with current farmer ${currentFarmerId}`);
        
        return orderFarmerId === currentFarmerId;
      });
      
      console.log(`Found ${farmerOrders.length} orders for farmer ${currentFarmerId}:`, farmerOrders);

      console.log('Processed orders:', farmerOrders);

      if (!Array.isArray(farmerOrders)) {
        console.error('Orders data is not an array:', farmerOrders);
        toast('Invalid orders data received', {
          icon: '❌',
          duration: 4000
        });
        setOrders([]);
        return;
      }

      setOrders(farmerOrders);

      if (farmerOrders.length === 0) {
        console.log('No orders found');
        toast('No orders found for your account', {
          icon: 'ℹ️',
          duration: 4000
        });
      } else {
        console.log(`Found ${farmerOrders.length} orders`);
        toast(`Found ${farmerOrders.length} orders`, {
          icon: '✅',
          duration: 3000
        });
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      if (error.response) {
        console.error('Error response:', error.response.data);
        console.error('Status:', error.response.status);
      }
      toast.error('Failed to fetch orders: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      console.log('Updating status for order:', orderId, 'to:', newStatus);
      const token = localStorage.getItem('token');
      
      if (!token) {
        toast.error('Authentication token not found. Please login again.');
        return;
      }

      await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/api/orders/${orderId}`,
        { status: newStatus },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Update local state
      setOrders(orders.map(order => {
        if (order._id === orderId || order.id === orderId) {
          return { ...order, status: newStatus };
        }
        return order;
      }));
      
      toast(`Order status updated to ${newStatus}`, {
        icon: '✅',
        duration: 3000
      });
    } catch (error) {
      console.error('Error updating order status:', error);
      if (error.response) {
        toast(error.response.data?.message || 'Failed to update order status', {
          icon: '❌',
          duration: 4000
        });
      } else {
        toast('Network error while updating order status', {
          icon: '⛔',
          duration: 4000
        });
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Order Management</h2>
      
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Buyer Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Delivery Address</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Crop Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Price</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {orders && orders.length > 0 ? (
              orders.map((order) => (
                <tr key={order._id || order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {order._id || order.id || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {order.email || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {order.phone || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {order.address || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {order.orderedItems && order.orderedItems.length > 0 ? 
                      order.orderedItems.map((item, index) => (
                        <div key={index} className="mb-1">
                          {item.cropDetails?.name || 'N/A'}
                        </div>
                      )) : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {order.orderedItems && order.orderedItems.length > 0 ? 
                      order.orderedItems.map((item, index) => (
                        <div key={index} className="mb-1">
                          {item.quantity || 0} kg
                        </div>
                      )) : '0 kg'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {order.orderedItems && order.orderedItems.length > 0 ? 
                      `Rs. ${order.orderedItems.reduce((total, item) => 
                        total + ((item.cropDetails?.price || 0) * (item.quantity || 0)), 0).toFixed(2)}`
                      : 'Rs. 0.00'
                    }
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="relative">
                      <select
                        value={order.status || 'Pending'}
                        onChange={(e) => handleStatusChange(order._id || order.id, e.target.value)}
                        className="block w-full rounded-md border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 cursor-pointer bg-white"
                      >
                        {statusOptions.map((status) => (
                          <option 
                            key={status} 
                            value={status}
                          >
                            {status}
                          </option>
                        ))}
                      </select>
                      <div className={`absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none ${statusColors[order.status || 'Pending']}`}>
                        <div className="w-2 h-2 rounded-full"></div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="text-sm text-gray-500">
                      Last updated: {new Date(order.updatedAt || order.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="px-6 py-8 text-center text-gray-500">
                  No orders found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderList;