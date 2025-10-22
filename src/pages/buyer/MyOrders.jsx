import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [editForm, setEditForm] = useState({
    address: '',
    phone: ''
  });
  
  const { user } = useAuth();

  const cancelOrder = async (orderId) => {
    try {
      const token = localStorage.getItem('token');
      
      console.log('Attempting to cancel order:', {
        orderIdToCancel: orderId
      });
      
      // Find the order in our state to get the farmer ID
      const orderToCancel = orders.find(order => order.orderId === orderId);
      console.log('Found order to cancel:', orderToCancel);
      
      if (!orderToCancel) {
        throw new Error('Order not found in current state');
      }

      // Log the structure of the order
      console.log('Order structure:', {
        orderId: orderToCancel.orderId,
        orderedItems: orderToCancel.orderedItems,
        directFarmerId: orderToCancel.farmerId,
        itemFarmerId: orderToCancel.orderedItems?.[0]?.farmerId,
        fullOrderedItems: orderToCancel.orderedItems
      });

      // Cancel the order
      const response = await axios.delete(
        `${import.meta.env.VITE_BACKEND_URL}/api/orders/${orderId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // Create notification for the farmer
      let farmerId;

      // Try to get farmerId from ordered items first
      if (orderToCancel.orderedItems && orderToCancel.orderedItems.length > 0) {
        const firstItem = orderToCancel.orderedItems[0];
        farmerId = firstItem.cropDetails?.farmerId || 
                  firstItem.crop?.farmerId ||        
                  firstItem.farmerId;                // check directly in item
      }

      // If not found in ordered items, try the main order object
      if (!farmerId) {
        farmerId = orderToCancel.farmerId;
      }

      console.log('Extracted farmerId:', farmerId);
      console.log('Order details for notification:', {
        orderedItems: orderToCancel.orderedItems,
        firstItem: orderToCancel.orderedItems?.[0],
        orderFarmerId: orderToCancel.farmerId
      });

      if (farmerId) {
        try {
          await axios.post(
            `${import.meta.env.VITE_BACKEND_URL}/api/notifications`,
            {
              userId: farmerId,
              type: 'order_cancelled',
              title: 'Order Cancelled',
              message: `Order #${orderId} has been cancelled by the buyer.`,
              relatedId: orderId
            },
            {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            }
          );
          console.log('Notification sent to farmer successfully');
        } catch (notificationError) {
          console.error('Failed to send notification to farmer:', notificationError);
          // Don't fail the order cancellation if notification fails
        }
      } else {
        console.error('No farmerId found in order:', orderToCancel);
      }

      console.log('Delete response:', response);

      if (response.status === 200 || response.status === 204) {
        // Remove the order from both states using orderId
        const removeOrder = (orderList) => orderList.filter(order => 
          order.orderId !== orderId
        );

        setOrders(removeOrder(orders));
        setFilteredOrders(removeOrder(filteredOrders));
        
        toast.success('Order cancelled successfully');
      } else {
        throw new Error(`Unexpected response status: ${response.status}`);
      }
    } catch (error) {
      console.error('Error cancelling order:', {
        error,
        response: error.response,
        message: error.message,
        status: error.response?.status,
        data: error.response?.data
      });
      
      toast.error(
        error.response?.data?.message || 
        error.response?.data?.error || 
        error.message || 
        'Failed to cancel order'
      );
    }
  };

  const handleEdit = async (orderId) => {
    try {
      const token = localStorage.getItem('token');
      
      const response = await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/api/orders/${orderId}`,
        editForm,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.status === 200) {
        // Update local state
        const updatedOrders = orders.map(order =>
          order.orderId === orderId
            ? { ...order, ...editForm }
            : order
        );

        setOrders(updatedOrders);
        setFilteredOrders(updatedOrders);
        setIsEditModalOpen(false);
        setEditingOrder(null);
        
        toast.success('Order details updated successfully');
      }
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Failed to update order details');
    }
  };

  const openEditModal = (order) => {
    setEditingOrder(order);
    setEditForm({
      address: order.address || '',
      phone: order.phone || ''
    });
    setIsEditModalOpen(true);
  };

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
    console.log('MyOrders component mounted');
    fetchOrders();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredOrders(orders);
      return;
    }

    // Local search functionality
    const searchTermLower = searchTerm.toLowerCase().trim();
    const searchResults = orders.filter(order => {
      return (
        order.orderId?.toString().toLowerCase().includes(searchTermLower) ||
        order.address?.toLowerCase().includes(searchTermLower) ||
        order.status?.toLowerCase().includes(searchTermLower) ||
        order.orderedItems?.some(item => {
          const cropName = 
            item.cropDetails?.name ||
            item.crop?.name ||
            item.name ||
            '';
          return cropName.toLowerCase().includes(searchTermLower);
        })
      );
    });

    setFilteredOrders(searchResults);

    if (searchResults.length === 0) {
      toast('No matching orders found', {
        icon: 'ℹ️',
        duration: 3000
      });
    }
  }, [searchTerm, orders]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const buyerId = user?.id || user?._id;

      // Log all possible user identifiers
      console.log('Current user details:', {
        id: user?.id,
        _id: user?._id,
        email: user?.email,
        fullUser: user
      });

      console.log('Fetching orders for buyer:', buyerId);

      if (!token) {
        toast('Please login again to view orders', {
          icon: '⚠️',
          duration: 4000
        });
        return;
      }

      // First, log the buyer ID for debugging
      console.log('Attempting to fetch orders for buyerId:', buyerId);

      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/orders`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('Complete orders response:', JSON.stringify(response.data, null, 2));
      console.log('Response structure:', {
        isArray: Array.isArray(response.data),
        hasOrderList: !!response.data.orderList,
        hasOrders: !!response.data.orders,
        keys: Object.keys(response.data)
      });

      // Get all orders from the response
      const allOrders = Array.isArray(response.data) ? response.data :
                       response.data.orderList ? response.data.orderList :
                       response.data.orders ? response.data.orders : [];

      console.log('All orders received:', allOrders);

      // Log the structure of the first few orders
      console.log('Sample order structure:', allOrders.slice(0, 2).map(order => ({
        orderId: order.orderId,
        email: order.email,
        allFields: Object.keys(order),
        buyer: order.buyer,
        user: order.user,
        userId: order.userId,
        customerId: order.customerId,
        userDetails: order.userDetails
      })));

      // Get the current user's email
      const userEmail = user?.email;
      console.log('Current user email:', userEmail);

      // Filter orders for the current buyer by email
      const buyerOrders = allOrders.filter(order => {
        // Log order details for debugging
        console.log(`Checking order ${order.orderId}:`, {
          orderEmail: order.email,
          userEmail: userEmail,
          matches: order.email?.toLowerCase() === userEmail?.toLowerCase()
        });

        // Match by email (case-insensitive)
        const matchesByEmail = order.email?.toLowerCase() === userEmail?.toLowerCase();

        if (matchesByEmail) {
          console.log(`✅ Order ${order.orderId} matches buyer ${userEmail}`);
        }

        return matchesByEmail;
      });

      console.log('Current buyer ID:', buyerId);
      console.log('Orders before filtering:', allOrders.length);
      console.log('Filtered buyer orders:', buyerOrders);

      console.log('Filtered buyer orders:', buyerOrders);

      // Process orders with default values
      const processedOrders = buyerOrders.map(order => ({
        ...order,
        status: (order.status && order.status.trim()) || 'Pending',
        updatedAt: order.updatedAt || order.date || new Date().toISOString(),
        createdAt: order.date || new Date().toISOString() // Use 'date' field from backend
      }));

      setOrders(processedOrders);
      setFilteredOrders(processedOrders);

      if (!userEmail) {
        toast('Unable to identify user email. Please try logging in again.', {
          icon: '⚠️',
          duration: 4000
        });
      } else if (processedOrders.length === 0) {
        toast('No orders found for your account.', {
          icon: 'ℹ️',
          duration: 4000
        });
      } else {
        toast.success(`Found ${processedOrders.length} order${processedOrders.length !== 1 ? 's' : ''}`);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast('Failed to fetch orders', {
        icon: '❌',
        duration: 4000
      });
    } finally {
      setLoading(false);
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
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">My Orders</h1>
        <p className="text-gray-600 mt-2">Manage and track all your orders in one place</p>
      </div>

      {/* Order History Section */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-gray-800">Order History</h2>
          <div className="relative w-96">
            <input
              type="text"
              placeholder="Search by order ID, crop name, status, or address..."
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

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-green-200 to-green-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Order ID</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Crop Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Quantity</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Total Price</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Delivery Address</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Status</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Delivery Status</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Order Date</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-green-800 uppercase tracking-wider border-b border-green-300 shadow-sm">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-green-50 transition-colors duration-200">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.orderId || 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {(() => {
                        // Debug log for order items
                        console.log(`Order ${order.orderId} items:`, {
                          orderId: order.orderId,
                          items: order.orderedItems || order.items,
                          itemsType: Array.isArray(order.orderedItems) ? 'orderedItems array' : 
                                    Array.isArray(order.items) ? 'items array' : 'no array found',
                          rawOrder: order
                        });

                        const items = order.orderedItems || order.items || [];
                        
                        return items.length > 0
                          ? items.map((item, index) => {
                              // Debug log for each item
                              console.log(`Order ${order.orderId} item ${index}:`, {
                                itemFull: item,
                                cropDetails: item.cropDetails,
                                crop: item.crop,
                                directName: item.name
                              });

                              const cropName =
                                (item.cropDetails && item.cropDetails.name) ||
                                (item.crop && item.crop.name) ||
                                item.cropName ||
                                item.name ||
                                (typeof item === 'string' ? item : null) ||
                                'N/A';

                              return (
                                <div key={index} className="mb-1">
                                  {cropName}
                                </div>
                              );
                            })
                          : 'N/A'
                      })()
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {order.orderedItems && order.orderedItems.length > 0
                        ? order.orderedItems.map((item, index) => (
                            <div key={index} className="mb-1">
                              {(item.quantity || item.orderQuantity || item.cropQuantity || 0)} kg
                            </div>
                          ))
                        : '0 kg'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {(() => {
                        const items = order.orderedItems || order.items || [];
                        
                        // Debug log for price calculation
                        console.log(`Order ${order.orderId} price calculation:`, {
                          orderId: order.orderId,
                          totalPrice: order.totalPrice,
                          items: items,
                          itemPrices: items.map(item => ({
                            price: item.cropDetails?.price || item.crop?.price || item.price,
                            quantity: item.quantity || item.orderQuantity || item.amount
                          }))
                        });

                        // First try to use pre-calculated total price
                        if (order.totalPrice) return `Rs. ${Number(order.totalPrice).toFixed(2)}`;
                        
                        // If no pre-calculated total, sum up the items
                        if (items.length > 0) {
                          const total = items.reduce((total, item) => {
                            const price = item.cropDetails?.price || item.crop?.price || item.price || 0;
                            const quantity = item.quantity || item.orderQuantity || item.amount || 0;
                            const itemTotal = Number(price) * Number(quantity);
                            
                            console.log(`Item calculation:`, {
                              price,
                              quantity,
                              itemTotal,
                              runningTotal: total + itemTotal
                            });
                            
                            return total + itemTotal;
                          }, 0);
                          return `Rs. ${total.toFixed(2)}`;  
                        }
                        
                        return 'Rs. 0.00';
                      })()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {order.address || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium shadow-sm ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        {order.status || 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium shadow-sm ${
                          order.deliveryStatus === 'delivered' ? 'bg-green-500 text-white' :
                          order.deliveryStatus === 'pending' ? 'bg-yellow-500 text-white' :
                          order.deliveryStatus === 'in-transit' ? 'bg-blue-500 text-white' :
                          order.deliveryStatus === 'cancelled' ? 'bg-red-500 text-white' :
                          'bg-gray-500 text-white'
                        }`}
                      >
                        {order.deliveryStatus ? order.deliveryStatus.charAt(0).toUpperCase() + order.deliveryStatus.slice(1) : 'Not Assigned'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {(order.date || order.createdAt)
                        ? new Date(order.date || order.createdAt).toLocaleString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true,
                          })
                        : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {order.deliveryStatus !== 'delivered' && order.deliveryStatus !== 'cancelled' && (
                        <button
                          onClick={() => openEditModal(order)}
                          className="p-2 hover:bg-blue-100 rounded-full transition-colors duration-200 inline-flex mr-2"
                          title="Edit delivery details"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 text-blue-500 hover:text-blue-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                        </button>
                      )}
                      {order.deliveryStatus === 'delivered' ? (
                        <button
                          onClick={() => toast.error('Cannot cancel a delivered order')}
                          className="p-2 rounded-full transition-colors duration-200 ml-2 cursor-not-allowed opacity-50"
                          title="Cannot cancel delivered order"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 text-gray-400"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      ) : order.deliveryStatus !== 'cancelled' && (
                        <button
                          onClick={() => {
                            if (window.confirm('Are you sure you want to cancel this order?')) {
                              cancelOrder(order.orderId);
                            }
                          }}
                          className="p-2 hover:bg-red-100 rounded-full transition-colors duration-200 ml-2"
                          title="Cancel order"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 text-red-500 hover:text-red-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="px-6 py-12 text-center text-gray-500 bg-gray-50">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <p className="text-lg font-medium text-gray-600">No orders found</p>
                      <p className="text-sm text-gray-400">
                        {searchTerm
                          ? 'Try adjusting your search terms'
                          : 'Your order history will appear here'}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-96">
            <h2 className="text-xl font-semibold mb-4">Update Delivery Details</h2>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Delivery Address
              </label>
              <textarea
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                value={editForm.address}
                onChange={(e) => setEditForm(prev => ({
                  ...prev,
                  address: e.target.value
                }))}
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                pattern="[0-9]{10}"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                value={editForm.phone}
                onChange={(e) => {
                  const value = e.target.value.replace(/[^0-9]/g, '');
                  if (value.length <= 10) {
                    setEditForm(prev => ({
                      ...prev,
                      phone: value
                    }));
                  }
                }}
                placeholder="Enter 10-digit phone number"
              />
              {editForm.phone && editForm.phone.length !== 10 && (
                <p className="text-red-500 text-xs mt-1">Please enter a valid 10-digit phone number</p>
              )}
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (editForm.phone.length !== 10) {
                    toast.error('Please enter a valid 10-digit phone number');
                    return;
                  }
                  handleEdit(editingOrder.orderId);
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-green-300"
                disabled={!editForm.phone || editForm.phone.length !== 10}
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrders;