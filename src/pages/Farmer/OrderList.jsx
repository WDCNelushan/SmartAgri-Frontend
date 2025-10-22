import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const OrderList = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();
  const [editingOrder, setEditingOrder] = useState(null);
  const [ordersBeingEdited, setOrdersBeingEdited] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Status options for dropdown (removed 'Delivered' and 'Cancelled' - these are managed by drivers)
  const statusOptions = [
    'Pending',
    'Confirmed',
    'Processing',
    'Ready for Pickup'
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
    // Normalize the status: handle null, undefined, empty string
    const normalizedStatus = (status && typeof status === 'string' && status.trim()) || 'Pending';
    // Get the color from our map or default to Pending color
    const baseColor = statusColors[normalizedStatus] || statusColors['Pending'];
    return `${baseColor} text-white`;
  };

  useEffect(() => {
    console.log('Component mounted');
    fetchOrders();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setIsSearching(false);
      setSearchResults([]);
      setFilteredOrders(orders); // Show current orders immediately
      fetchOrders(); // Then fetch fresh orders
      return;
    }

    const searchOrders = async () => {
      try {
        // First try local search in existing orders
        const searchTermLower = searchTerm.toLowerCase().trim();
        const localResults = orders.filter(order => {
          // Search in order ID
          if (order.orderId?.toString().toLowerCase().includes(searchTermLower)) return true;
          // Search in email
          if (order.email?.toLowerCase().includes(searchTermLower)) return true;
          // Search in phone
          if (order.phone?.toLowerCase().includes(searchTermLower)) return true;
          // Search in address
          if (order.address?.toLowerCase().includes(searchTermLower)) return true;
          // Search in status
          if (order.status?.toLowerCase().includes(searchTermLower)) return true;
          // Search in crop names
          if (order.orderedItems?.some(item => 
            item.cropDetails?.name?.toLowerCase().includes(searchTermLower)
          )) return true;
          
          return false;
        });

        if (localResults.length > 0) {
          console.log('Found results in local data:', localResults);
          setSearchResults(localResults);
          setFilteredOrders(localResults);
          setIsSearching(true);
          return;
        }

        // If no local results, try server search
        const token = localStorage.getItem('token');
        console.log('No local results, searching on server with term:', searchTerm);
        
        const response = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/orders/search/${encodeURIComponent(searchTerm)}`,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        console.log('Search response:', response.data);
        console.log('Response structure:', JSON.stringify(response.data, null, 2));

        // Check if we have results in any format
        const searchResults = response.data.results || 
                            (Array.isArray(response.data) ? response.data : null) || 
                            response.data.orders;

        if (searchResults) {
          // Filter the search results for the current farmer
          const currentFarmerId = user?.id || user?._id;
          const farmerSearchResults = searchResults.filter(order => {
            const orderFarmerId = order.orderedItems?.[0]?.cropDetails?.farmerId;
            console.log('Comparing order:', order._id, 'farmerId:', orderFarmerId, 'with current:', currentFarmerId);
            return orderFarmerId === currentFarmerId;
          });

          console.log('Filtered results:', farmerSearchResults);
          setSearchResults(farmerSearchResults);
          setFilteredOrders(farmerSearchResults);
          setIsSearching(true);
          
          if (farmerSearchResults.length === 0) {
            toast('No matching orders found. Try a different search term.', {
              icon: 'ℹ️',
              duration: 3000
            });
          } else {
            toast(`Found ${farmerSearchResults.length} matching orders`, {
              icon: '✅',
              duration: 3000
            });
          }
        } else {
          console.error('Unexpected response format:', response.data);
          setFilteredOrders([]);
          toast('Invalid response format from server', {
            icon: '❌',
            duration: 4000
          });
        }
      } catch (error) {
        console.error('Error searching orders:', error.response || error);
        setFilteredOrders(orders); // Reset to all orders on error
        toast(error.response?.data?.message || 'Error searching orders. Please try again.', {
          icon: '❌',
          duration: 4000
        });
      }
    };

    // Debounce the search to avoid too many API calls
    const timeoutId = setTimeout(() => {
      searchOrders();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, user]);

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

      // Log the complete response structure
      console.log('Complete response structure:', JSON.stringify(response.data, null, 2));

      // Get orders from the response and ensure it's an array
      let allOrders = Array.isArray(response.data) ? response.data :
                      response.data.orderList ? response.data.orderList :
                      response.data.orders ? response.data.orders : [];
      
      // Log the extracted orders
      console.log('Extracted orders:', JSON.stringify(allOrders, null, 2));

      console.log('Processing orders for farmer:', currentFarmerId);
      console.log('All orders before filtering:', allOrders);

      // Filter orders for the current farmer and ensure default status
      const farmerOrders = allOrders.filter(order => {
        // Check if order has orderedItems
        if (!order.orderedItems || order.orderedItems.length === 0) {
          console.log('Order has no items:', order._id);
          return false;
        }

        // Check each ordered item for this farmer's crops
        const hasOrdersForFarmer = order.orderedItems.some(item => {
          // Log the full item structure for debugging
          console.log('Checking item structure:', JSON.stringify(item, null, 2));

          // Check all possible locations of farmerId
          const cropFarmerId = 
            item.cropDetails?.farmerId || // Check in cropDetails
            item.farmerId || // Check directly on item
            item.crop?.farmerId || // Check in crop object
            order.farmerId; // Check on the order level

          console.log(`Checking item in order ${order.orderId}:`);
          console.log('- Item cropDetails:', item.cropDetails);
          console.log('- Found farmerId:', cropFarmerId);
          console.log('- Current farmer:', currentFarmerId);

          return cropFarmerId === currentFarmerId;
        });

        if (hasOrdersForFarmer) {
          // Ensure order has a status
          if (!order.status) {
            order.status = 'Pending';
          }
          return true;
        }
        return false;
      });

      console.log('Filtered farmer orders:', farmerOrders);
      
      // Set default status and preserve actual dates from backend
      const ordersWithDefaults = farmerOrders.map(order => ({
        ...order,
        // Ensure status is always a string and defaulted to 'Pending'
        status: (order.status && order.status.trim()) || 'Pending',
        // Use actual dates from backend, fallback to order creation date if updatedAt doesn't exist
        updatedAt: order.updatedAt || order.date, // Use actual update date or creation date
        createdAt: order.createdAt || order.date // Use actual creation date from backend
      }));

      console.log(`Found ${ordersWithDefaults.length} orders for farmer ${currentFarmerId}:`, ordersWithDefaults);
      console.log('Processed orders:', ordersWithDefaults);

      if (!Array.isArray(ordersWithDefaults)) {
        console.error('Orders data is not an array:', ordersWithDefaults);
        toast('Invalid orders data received', {
          icon: '❌',
          duration: 4000
        });
        setOrders([]);
        return;
      }

      setOrders(ordersWithDefaults);
      if (!isSearching) {
        setFilteredOrders(ordersWithDefaults);
      }

      // Show single toast message based on results
      if (ordersWithDefaults.length === 0) {
        console.log('No orders found');
        toast('No orders found for your account', {
          icon: 'ℹ️',
          duration: 4000
        });
      } else {
        console.log(`Found ${ordersWithDefaults.length} orders`);
        toast(`Found ${ordersWithDefaults.length} orders`, {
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
      // Check if order is being edited
      if (ordersBeingEdited.includes(orderId)) {
        toast.error('Cannot update status while order is being edited by buyer');
        return;
      }
      console.log('Updating status for order:', orderId, 'to:', newStatus);
      const token = localStorage.getItem('token');
      
      if (!token) {
        toast.error('Authentication token not found. Please login again.');
        return;
      }

      if (!newStatus) {
        toast.error('Please select a status');
        return;
      }

      // Find the order to get its orderId (SMG format)
      const order = orders.find(o => o._id === orderId);
      if (!order) {
        toast.error('Order not found');
        return;
      }

      // Prevent updating status if already marked as 'Ready for Pickup'
      if (order.status === 'Ready for Pickup') {
        toast.error('Cannot update status once marked as "Ready for Pickup". Driver will handle delivery.');
        return;
      }

      // Don't update if status hasn't changed
      if (order.status === newStatus) {
        toast.info('Status is already set to ' + newStatus);
        return;
      }

      // Get current system date
      const systemDate = new Date().toISOString();

      await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/api/orders/${order.orderId}`,
        { 
          status: newStatus,
          updatedAt: systemDate 
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Get the current date and time
      const currentDate = new Date();
      const formattedDate = currentDate.toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });

      // Update both orders and filteredOrders with the new status
      const updatedOrder = {
        ...order,
        status: newStatus,
        updatedAt: new Date().toISOString()
      };

      // Update the main orders list
      const updatedOrders = orders.map(ord => 
        (ord._id === orderId || ord.id === orderId) ? updatedOrder : ord
      );
      setOrders(updatedOrders);

      // Update the filtered orders list while preserving the search results
      setFilteredOrders(prevFiltered => 
        prevFiltered.map(ord => 
          (ord._id === orderId || ord.id === orderId) ? updatedOrder : ord
        )
      );
      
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
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">Order Management</h2>
        <div className="relative w-96">
          <input
            type="text"
            placeholder="Search by order ID, email, crop name, status, or address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 border-2 border-green-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 placeholder:text-sm placeholder:text-gray-400 pr-10 transition duration-150 ease-in-out hover:border-green-300"
          />
          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
            <svg className="h-5 w-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto bg-white rounded-lg shadow-lg border border-gray-100">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gradient-to-r from-green-200 to-green-100">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Order ID</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Buyer Email</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Phone</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Delivery Address</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Crop Name</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Quantity</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Total Price</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Status</th>
              <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Update Status</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredOrders && filteredOrders.length > 0 ? (
              filteredOrders.map((order) => (
                <tr key={order._id || order.id} className="hover:bg-green-50 transition-colors duration-200 ease-in-out border-b border-gray-100">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 hover:text-gray-900 transition-colors duration-200">
                    <span className="font-medium">{order.orderId || 'N/A'}</span>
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
                    <div className="flex items-center">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium shadow-sm ${getStatusStyle(order.status)}`}>
                        {order.status || 'Pending'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="flex items-center space-x-3">
                      {order.status === 'Ready for Pickup' ? (
                        <div className="text-sm text-gray-600 py-2 px-3 bg-gray-50 rounded-md border">
                          <div className="flex items-center">
                            <svg className="h-4 w-4 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Order ready - Status locked
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            Driver will manage delivery
                          </div>
                        </div>
                      ) : (
                        <>
                          <select
                            className={`rounded-md border-gray-300 px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${ordersBeingEdited.includes(order._id) ? 'cursor-not-allowed bg-gray-100' : 'cursor-pointer bg-white'}`}
                            value={editingOrder?._id === order._id ? editingOrder.newStatus : order.status}
                            onChange={(e) => setEditingOrder({ ...order, newStatus: e.target.value })}
                            disabled={ordersBeingEdited.includes(order._id)}
                          >
                            {statusOptions.map((status) => (
                              <option key={status} value={status}>{status}</option>
                            ))}
                          </select>
                          <button
                            onClick={() => {
                              if (editingOrder?._id === order._id) {
                                handleStatusChange(editingOrder._id, editingOrder.newStatus);
                                setEditingOrder(null);
                              } else {
                                // If no editing order is set, use the current order
                                handleStatusChange(order._id, order.status);
                              }
                            }}
                            className={`inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white ${ordersBeingEdited.includes(order._id) ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500'}`}
                            disabled={ordersBeingEdited.includes(order._id)}
                          >
                            Update
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="text-sm text-gray-500">
                      Last updated: {(order.updatedAt || order.date) ? new Date(order.updatedAt || order.date).toLocaleString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                      }) : 'No date available'}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9" className="px-6 py-12 text-center text-gray-500 bg-gray-50">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <p className="text-lg font-medium text-gray-600">No orders found</p>
                    <p className="text-sm text-gray-400">Orders will appear here once they are placed</p>
                  </div>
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