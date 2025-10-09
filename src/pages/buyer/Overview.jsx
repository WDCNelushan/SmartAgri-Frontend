import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import jsPDF from 'jspdf';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Line, Bar, Pie, Doughnut } from 'react-chartjs-2';
import {
  BarChart3,
  TrendingUp,
  Download,
  RefreshCw,
  PieChart,
  Star,
  Package,
  DollarSign,
  ShoppingBag,
  Calendar
} from 'lucide-react';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Overview = () => {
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
  
  // Report generation states
  const [reportType, setReportType] = useState('monthly'); // 'monthly' or 'yearly'
  const [reportDate, setReportDate] = useState(new Date());
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [showReportSection, setShowReportSection] = useState(false);
  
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
        farmerId = firstItem.cropDetails?.farmerId || // check in cropDetails
                  firstItem.crop?.farmerId ||        // check in crop object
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
          const notificationResponse = await axios.post(
            `${import.meta.env.VITE_BACKEND_URL}/api/notifications`,
            {
              userId: farmerId,
              type: 'order_cancelled',
              message: `Order #${orderId} has been cancelled by the buyer`,
              isRead: false,
              orderId: orderId // Include orderId for reference
            },
            {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            }
          );
          console.log('Notification creation response:', notificationResponse.data);
        } catch (notificationError) {
          console.error('Error sending notification:', {
            error: notificationError,
            response: notificationError.response?.data,
            status: notificationError.response?.status
          });
          // Don't throw here - we still want to complete the cancellation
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
    console.log('Component mounted');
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
          console.log('Found matching order:', order.orderId, 'with email:', order.email);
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
        toast(`No orders found for ${userEmail}`, {
          icon: 'ℹ️',
          duration: 4000
        });
      } else {
        toast(`Found ${processedOrders.length} orders for ${userEmail}`, {
          icon: '✅',
          duration: 3000
        });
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

  // Report Generation Functions
  const generateReport = async (type, date) => {
    setReportLoading(true);
    try {
      console.log('Generating report with:', { type, date, ordersCount: orders.length });
      
      // Debug: Show structure of first order
      if (orders.length > 0) {
        console.log('Sample order structure:', {
          firstOrder: orders[0],
          keys: Object.keys(orders[0]),
          totalPriceField: orders[0].totalPrice,
          priceRelatedFields: Object.keys(orders[0]).filter(key => 
            key.toLowerCase().includes('price') || 
            key.toLowerCase().includes('amount') || 
            key.toLowerCase().includes('total')
          )
        });
      }
      
      const data = calculateReportData(type, date);
      console.log('Generated report data:', data);
      setReportData(data);
    } catch (error) {
      console.error('Error generating report:', error);
      toast.error('Failed to generate report');
    } finally {
      setReportLoading(false);
    }
  };

  const calculateReportData = (type, selectedDate) => {
    const startDate = new Date(selectedDate);
    const endDate = new Date(selectedDate);

    if (type === 'monthly') {
      startDate.setDate(1);
      endDate.setMonth(endDate.getMonth() + 1);
      endDate.setDate(0);
    } else {
      startDate.setMonth(0, 1);
      endDate.setMonth(11, 31);
    }

    console.log('Date range for report:', { 
      startDate: startDate.toLocaleDateString(), 
      endDate: endDate.toLocaleDateString(),
      type 
    });

    // Filter orders within date range
    const periodOrders = orders.filter(order => {
      const orderDate = new Date(order.date || order.createdAt);
      const isInRange = orderDate >= startDate && orderDate <= endDate;
      
      if (order.orderId) { // Log first few orders for debugging
        console.log(`Order ${order.orderId}:`, {
          orderDate: orderDate.toLocaleDateString(),
          isInRange,
          orderDateObj: orderDate,
          startDateObj: startDate,
          endDateObj: endDate
        });
      }
      
      return isInRange;
    });

    console.log('Filtered orders for period:', { 
      totalOrders: orders.length, 
      periodOrders: periodOrders.length,
      periodOrderIds: periodOrders.map(o => o.orderId)
    });
    
    // Debug first few orders to check price fields
    console.log('Sample orders with price fields:', periodOrders.slice(0, 3).map(order => ({
      orderId: order.orderId,
      totalPrice: order.totalPrice,
      total_price: order.total_price,
      amount: order.amount,
      price: order.price,
      allFields: Object.keys(order)
    })));

    // Calculate period-specific metrics
    const completedOrders = periodOrders.filter(order => 
      order.deliveryStatus === 'delivered'
    );

    const totalSpent = periodOrders.reduce((total, order) => {
      // First try to use pre-calculated total price
      if (order.totalPrice) {
        const parsedPrice = typeof order.totalPrice === 'string' ? parseFloat(order.totalPrice) : (typeof order.totalPrice === 'number' ? order.totalPrice : 0);
        console.log(`Order ${order.orderId} using pre-calculated price:`, { originalPrice: order.totalPrice, parsedPrice });
        return total + parsedPrice;
      }
      
      // If no pre-calculated total, calculate from ordered items
      const items = order.orderedItems || [];
      if (items.length > 0) {
        const orderTotal = items.reduce((itemTotal, item) => {
          const price = 
            item.cropDetails?.price ||
            item.crop?.price ||
            item.price ||
            0;
          const quantity = 
            item.quantity ||
            item.orderQuantity ||
            item.amount ||
            0;
          const itemPrice = price * quantity;
          console.log(`Order ${order.orderId} item calculation:`, { price, quantity, itemPrice });
          return itemTotal + itemPrice;
        }, 0);
        console.log(`Order ${order.orderId} total from items:`, orderTotal);
        return total + orderTotal;
      }
      
      console.log(`Order ${order.orderId} no price data found`);
      return total;
    }, 0);

    const totalItemsOrdered = periodOrders.reduce((total, order) => {
      return total + (order.orderedItems || []).reduce((itemTotal, item) => {
        return itemTotal + (item.quantity || item.orderQuantity || 0);
      }, 0);
    }, 0);

    // Calculate growth compared to previous period
    const previousStartDate = new Date(startDate);
    const previousEndDate = new Date(endDate);
    
    if (type === 'monthly') {
      previousStartDate.setMonth(previousStartDate.getMonth() - 1);
      previousEndDate.setMonth(previousEndDate.getMonth() - 1);
    } else {
      previousStartDate.setFullYear(previousStartDate.getFullYear() - 1);
      previousEndDate.setFullYear(previousEndDate.getFullYear() - 1);
    }

    const previousOrders = orders.filter(order => {
      const orderDate = new Date(order.date || order.createdAt);
      return orderDate >= previousStartDate && orderDate <= previousEndDate;
    });

    const previousSpent = previousOrders.reduce((total, order) => {
      const price = order.totalPrice || order.total_price || order.amount || order.price || 0;
      const parsedPrice = typeof price === 'string' ? parseFloat(price) : (typeof price === 'number' ? price : 0);
      return total + parsedPrice;
    }, 0);

    const spendingGrowth = previousSpent > 0 
      ? (((totalSpent - previousSpent) / previousSpent) * 100).toFixed(1)
      : 0;

    // Generate daily/monthly breakdown for charts
    const breakdown = generatePeriodBreakdown(type, startDate, endDate, periodOrders);

    return {
      period: type,
      startDate: startDate.toLocaleDateString(),
      endDate: endDate.toLocaleDateString(),
      totalOrders: periodOrders.length,
      completedOrders: completedOrders.length,
      totalSpent: totalSpent,
      totalItemsOrdered: totalItemsOrdered,
      spendingGrowth: spendingGrowth,
      breakdown: breakdown,
      summary: {
        mostOrderedCrop: getMostOrderedCrop(periodOrders),
        averageOrderValue: periodOrders.length > 0 
          ? (totalSpent / periodOrders.length).toFixed(2) 
          : 0,
        orderCompletionRate: periodOrders.length > 0 
          ? ((completedOrders.length / periodOrders.length) * 100).toFixed(1) 
          : 0,
        topDeliveryLocation: getTopDeliveryLocation(periodOrders)
      }
    };
  };

  const generatePeriodBreakdown = (type, startDate, endDate, orders) => {
    const breakdown = [];
    
    console.log('Generating breakdown for:', { type, startDate, endDate, ordersCount: orders.length });
    
    if (type === 'monthly') {
      // For monthly: group by individual days within the month
      const current = new Date(startDate);
      const monthEnd = new Date(endDate);
      
      // Group by days in the month
      while (current <= monthEnd) {
        const dayStart = new Date(current);
        const dayEnd = new Date(current);
        dayEnd.setHours(23, 59, 59, 999); // End of the day

        const dayOrders = orders.filter(order => {
          const orderDate = new Date(order.date || order.createdAt);
          return orderDate >= dayStart && orderDate <= dayEnd;
        });

        const daySpent = dayOrders.reduce((total, order) => {
          // First try to use pre-calculated total price
          if (order.totalPrice) {
            const parsedPrice = typeof order.totalPrice === 'string' ? parseFloat(order.totalPrice) : (typeof order.totalPrice === 'number' ? order.totalPrice : 0);
            console.log(`Day ${dayStart.getDate()} - Order ${order.orderId} using pre-calculated:`, { price: order.totalPrice, parsedPrice });
            return total + parsedPrice;
          }
          
          // If no pre-calculated total, calculate from ordered items
          const items = order.orderedItems || [];
          if (items.length > 0) {
            const orderTotal = items.reduce((itemTotal, item) => {
              const price = 
                item.cropDetails?.price ||
                item.crop?.price ||
                item.price ||
                0;
              const quantity = 
                item.quantity ||
                item.orderQuantity ||
                item.amount ||
                0;
              const itemPrice = price * quantity;
              console.log(`Day ${dayStart.getDate()} - Order ${order.orderId} item:`, { price, quantity, itemPrice });
              return itemTotal + itemPrice;
            }, 0);
            console.log(`Day ${dayStart.getDate()} - Order ${order.orderId} total from items:`, orderTotal);
            return total + orderTotal;
          }
          
          console.log(`Day ${dayStart.getDate()} - Order ${order.orderId} no price data found`);
          return total;
        }, 0);

        breakdown.push({
          date: dayStart.toLocaleDateString(),
          label: dayStart.getDate().toString(), // Just show day number (1, 2, 3, etc.)
          orders: dayOrders.length,
          spending: daySpent
        });

        current.setDate(current.getDate() + 1); // Move to next day
      }
    } else {
      // For yearly: group by months
      const current = new Date(startDate.getFullYear(), 0, 1); // Start of year
      const yearEnd = new Date(startDate.getFullYear(), 11, 31); // End of year
      
      for (let month = 0; month < 12; month++) {
        const monthStart = new Date(startDate.getFullYear(), month, 1);
        const monthEnd = new Date(startDate.getFullYear(), month + 1, 0);

        const monthOrders = orders.filter(order => {
          const orderDate = new Date(order.date || order.createdAt);
          return orderDate >= monthStart && orderDate <= monthEnd;
        });

        const monthSpent = monthOrders.reduce((total, order) => {
          // First try to use pre-calculated total price
          if (order.totalPrice) {
            const parsedPrice = typeof order.totalPrice === 'string' ? parseFloat(order.totalPrice) : (typeof order.totalPrice === 'number' ? order.totalPrice : 0);
            return total + parsedPrice;
          }
          
          // If no pre-calculated total, calculate from ordered items
          const items = order.orderedItems || [];
          if (items.length > 0) {
            const orderTotal = items.reduce((itemTotal, item) => {
              const price = 
                item.cropDetails?.price ||
                item.crop?.price ||
                item.price ||
                0;
              const quantity = 
                item.quantity ||
                item.orderQuantity ||
                item.amount ||
                0;
              return itemTotal + (price * quantity);
            }, 0);
            return total + orderTotal;
          }
          
          return total;
        }, 0);

        breakdown.push({
          date: monthStart.toLocaleDateString(),
          label: monthStart.toLocaleDateString('en-US', { month: 'short' }),
          orders: monthOrders.length,
          spending: monthSpent
        });
      }
    }
    
    console.log('Generated breakdown:', breakdown);
    return breakdown;
  };

  const getMostOrderedCrop = (orders) => {
    const cropCounts = {};
    
    orders.forEach(order => {
      (order.orderedItems || []).forEach(item => {
        const cropName = item.cropDetails?.name || item.crop?.name || item.name || 'Unknown';
        const quantity = item.quantity || item.orderQuantity || 0;
        cropCounts[cropName] = (cropCounts[cropName] || 0) + quantity;
      });
    });

    const mostOrdered = Object.entries(cropCounts).sort((a, b) => b[1] - a[1])[0];
    return mostOrdered ? { name: mostOrdered[0], quantity: mostOrdered[1] } : { name: 'None', quantity: 0 };
  };



  const getTopDeliveryLocation = (orders) => {
    const locationCounts = {};
    
    orders.forEach(order => {
      if (order.address) {
        locationCounts[order.address] = (locationCounts[order.address] || 0) + 1;
      }
    });

    const topLocation = Object.entries(locationCounts).sort((a, b) => b[1] - a[1])[0];
    return topLocation ? topLocation[0] : 'Not specified';
  };

  const exportReportToPDF = () => {
    if (!reportData) {
      toast.error('Please generate a report first');
      return;
    }

    // Validate required data
    if (!reportData.breakdown || !Array.isArray(reportData.breakdown)) {
      toast.error('Report data is incomplete. Please regenerate the report.');
      return;
    }

    try {
      const pdf = new jsPDF();
      const buyerName = user?.name || user?.fullName || 'Buyer';
      
      // Footer function to add on each page
      const addFooter = (pageNumber, totalPages) => {
        const pageHeight = pdf.internal.pageSize.height;
        
        // Footer background
        pdf.setFillColor(248, 250, 252); // Light gray background
        pdf.rect(0, pageHeight - 20, 210, 20, 'F');
        
        // Footer border line
        pdf.setDrawColor(226, 232, 240);
        pdf.setLineWidth(0.5);
        pdf.line(15, pageHeight - 20, 195, pageHeight - 20);
        
        // Footer content
        pdf.setTextColor(100, 116, 139);
        pdf.setFontSize(8);
        pdf.setFont(undefined, 'normal');
        
        // Left side - Company info
        pdf.text('SmartAgri Platform | Buyer Order Report', 20, pageHeight - 10);
        
        // Center - Generation date
        const currentDate = new Date();
        const dateStr = currentDate.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        pdf.text(`Generated: ${dateStr}`, 75, pageHeight - 10);
        
        // Right side - Page numbers
        pdf.setFont(undefined, 'bold');
        pdf.text(`Page ${pageNumber} of ${totalPages}`, 170, pageHeight - 10);
        
        // Reset text color
        pdf.setTextColor(0, 0, 0);
      };
      
      // Page 1: Header with colored background
      // Header background (green gradient effect)
      pdf.setFillColor(34, 197, 94); // Green color
      pdf.rect(0, 0, 210, 40, 'F');
      
      // Company logo area (white background)
      pdf.setFillColor(255, 255, 255);
      pdf.rect(15, 10, 180, 20, 'F');
      
      // Title
      pdf.setTextColor(34, 197, 94); // Green text
      pdf.setFontSize(22);
      pdf.setFont(undefined, 'bold');
      pdf.text('SmartAgri Order Summary Report', 105, 22, { align: 'center' });
      
      // Reset text color for body
      pdf.setTextColor(0, 0, 0);
      pdf.setFont(undefined, 'normal');
      
      // Buyer Info Section with light background
      pdf.setFillColor(248, 250, 252); // Light gray background
      pdf.rect(15, 45, 180, 35, 'F');
      pdf.setDrawColor(203, 213, 225); // Border color
      pdf.rect(15, 45, 180, 35, 'S');
      
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.setTextColor(30, 41, 59); // Dark gray
      pdf.text('BUYER INFORMATION', 20, 55);
      
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);
      pdf.text(`Name: ${buyerName}`, 20, 65);
      pdf.text(`Email: ${user?.email || 'N/A'}`, 20, 72);
      pdf.text(`Report Period: ${reportData.startDate} to ${reportData.endDate}`, 110, 65);
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 110, 72);
      
      // Summary Metrics Section
      pdf.setFillColor(239, 68, 68); // Red background for header
      pdf.rect(15, 90, 180, 8, 'F');
      pdf.setTextColor(255, 255, 255); // White text
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.text('ORDER SUMMARY', 20, 96);
      
      // Metrics with alternating row colors
      const metrics = [
        [`Total Orders: ${reportData.totalOrders}`, `Delivered Orders: ${reportData.completedOrders}`],
        [`Order Success Rate: ${reportData.summary.orderCompletionRate}%`, `Total Amount Spent: Rs. ${reportData.totalSpent.toFixed(2)}`],
        [`Average Order Value: Rs. ${reportData.summary.averageOrderValue}`, `Total Items Ordered: ${reportData.totalItemsOrdered} kg`]
      ];
      
      let metricsYPos = 105;
      metrics.forEach((row, index) => {
        // Alternating row background
        if (index % 2 === 0) {
          pdf.setFillColor(249, 250, 251); // Very light gray
          pdf.rect(15, metricsYPos - 5, 180, 12, 'F');
        }
        
        pdf.setTextColor(31, 41, 55); // Dark text
        pdf.setFont(undefined, 'normal');
        pdf.setFontSize(10);
        pdf.text(row[0], 20, metricsYPos);
        pdf.text(row[1], 110, metricsYPos);
        metricsYPos += 12;
      });
      
      // Performance Insights Section
      pdf.setFillColor(147, 51, 234); // Purple background
      pdf.rect(15, 145, 180, 8, 'F');
      pdf.setTextColor(255, 255, 255); // White text
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.text('INSIGHTS & PREFERENCES', 20, 151);
      
      // Insights with colored indicators
      pdf.setTextColor(31, 41, 55);
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);
      
      // Growth indicator with color
      const growthValue = parseFloat(reportData.spendingGrowth);
      const growthColor = growthValue >= 0 ? [34, 197, 94] : [239, 68, 68]; // Green for positive, red for negative
      pdf.setTextColor(...growthColor);
      pdf.setFont(undefined, 'bold');
      pdf.text(`Spending Growth: ${reportData.spendingGrowth}%`, 20, 165);
      
      pdf.setTextColor(31, 41, 55);
      pdf.setFont(undefined, 'normal');
      pdf.text(`Most Ordered Crop: ${reportData.summary.mostOrderedCrop.name} (${reportData.summary.mostOrderedCrop.quantity} kg)`, 20, 175);
      pdf.text(`Primary Delivery Location: ${reportData.summary.topDeliveryLocation}`, 20, 185);
      
      // Add new page for charts with header
      pdf.addPage();
      
      // Page 2 header
      pdf.setFillColor(34, 197, 94); // Green header
      pdf.rect(0, 0, 210, 25, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(16);
      pdf.setFont(undefined, 'bold');
      pdf.text('VISUAL ANALYTICS', 105, 16, { align: 'center' });
      
      // Create charts as canvas elements and convert to images
      const createChartCanvas = (chartConfig, width = 400, height = 200) => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        
        // Enhanced spending trend chart with professional styling
        if (chartConfig.type === 'spending') {
          const data = reportData.breakdown;
          const maxSpending = Math.max(...data.map(d => d.spending));
          const minSpending = Math.min(...data.map(d => d.spending));
          const margin = { top: 30, right: 30, bottom: 50, left: 60 };
          const chartWidth = width - margin.left - margin.right;
          const chartHeight = height - margin.top - margin.bottom;
          const barWidth = Math.max(chartWidth / data.length - 8, 15);
          const barSpacing = (chartWidth - (barWidth * data.length)) / (data.length - 1);
          
          // Background with subtle gradient
          const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
          bgGradient.addColorStop(0, '#F8FAFC');
          bgGradient.addColorStop(1, '#F1F5F9');
          ctx.fillStyle = bgGradient;
          ctx.fillRect(0, 0, width, height);
          
          // Chart area background
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(margin.left - 5, margin.top - 5, chartWidth + 10, chartHeight + 10);
          ctx.strokeStyle = '#E2E8F0';
          ctx.lineWidth = 1;
          ctx.strokeRect(margin.left - 5, margin.top - 5, chartWidth + 10, chartHeight + 10);
          
          // Grid lines
          const gridLines = 5;
          for (let i = 0; i <= gridLines; i++) {
            const y = margin.top + (chartHeight / gridLines) * i;
            ctx.strokeStyle = '#F1F5F9';
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(margin.left, y);
            ctx.lineTo(margin.left + chartWidth, y);
            ctx.stroke();
            
            // Y-axis labels
            const value = maxSpending - (maxSpending / gridLines) * i;
            ctx.fillStyle = '#64748B';
            ctx.font = '10px Arial';
            ctx.textAlign = 'right';
            ctx.fillText(`Rs.${value.toFixed(0)}`, margin.left - 8, y + 4);
          }
          
          // Create enhanced gradient for bars
          const barGradient = ctx.createLinearGradient(0, margin.top, 0, margin.top + chartHeight);
          barGradient.addColorStop(0, '#3B82F6'); // Blue top
          barGradient.addColorStop(0.3, '#1D4ED8'); // Darker blue
          barGradient.addColorStop(0.7, '#1E40AF'); // Even darker
          barGradient.addColorStop(1, '#1E3A8A'); // Darkest blue bottom
          
          // Draw bars with enhanced styling
          data.forEach((item, index) => {
            const barHeight = maxSpending > 0 ? (item.spending / maxSpending) * chartHeight : 0;
            const x = margin.left + (index * (barWidth + barSpacing));
            const y = margin.top + chartHeight - barHeight;
            
            // Bar shadow
            ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            ctx.fillRect(x + 2, y + 2, barWidth, barHeight);
            
            // Main bar with gradient
            ctx.fillStyle = barGradient;
            ctx.fillRect(x, y, barWidth, barHeight);
            
            // Bar border with subtle highlight
            ctx.strokeStyle = '#2563EB';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x, y, barWidth, barHeight);
            
            // Top highlight
            if (barHeight > 5) {
              ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
              ctx.fillRect(x + 1, y + 1, barWidth - 2, 3);
            }
            
            // Value labels with background
            if (item.spending > 0) {
              const valueText = `Rs.${item.spending.toFixed(0)}`;
              ctx.font = 'bold 9px Arial';
              ctx.textAlign = 'center';
              const textWidth = ctx.measureText(valueText).width;
              
              // Value label background
              ctx.fillStyle = 'rgba(37, 99, 235, 0.9)';
              ctx.fillRect(x + barWidth/2 - textWidth/2 - 3, y - 18, textWidth + 6, 14);
              ctx.strokeStyle = '#1D4ED8';
              ctx.lineWidth = 1;
              ctx.strokeRect(x + barWidth/2 - textWidth/2 - 3, y - 18, textWidth + 6, 14);
              
              // Value text
              ctx.fillStyle = '#FFFFFF';
              ctx.fillText(valueText, x + barWidth/2, y - 8);
            }
            
            // Period labels with styling
            ctx.fillStyle = '#374151';
            ctx.font = 'bold 10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(item.label, x + barWidth/2, height - 15);
            
            // Order count as secondary info
            ctx.fillStyle = '#6B7280';
            ctx.font = '8px Arial';
            ctx.fillText(`${item.orders} orders`, x + barWidth/2, height - 5);
          });
          
          // Chart title
          ctx.fillStyle = '#1F2937';
          ctx.font = 'bold 14px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('💰 Spending Trend Analysis', width/2, 20);
          
          // Y-axis title
          ctx.save();
          ctx.translate(15, height/2);
          ctx.rotate(-Math.PI/2);
          ctx.fillStyle = '#4B5563';
          ctx.font = 'bold 11px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('Amount Spent (Rs.)', 0, 0);
          ctx.restore();
          
          // X-axis title
          ctx.fillStyle = '#4B5563';
          ctx.font = 'bold 11px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(reportType === 'monthly' ? 'Days of Month' : 'Months of Year', width/2, height - 25);
          
          // Reset text alignment
          ctx.textAlign = 'left';
          
          return canvas.toDataURL('image/png');
        }
        
        // Enhanced pie chart for order status
        if (chartConfig.type === 'status') {
          const centerX = width / 2;
          const centerY = height / 2;
          const radius = Math.min(width, height) / 3;
          
          const completed = reportData.completedOrders;
          const pending = reportData.totalOrders - completed;
          const total = reportData.totalOrders;
          
          if (total > 0) {
            const completedAngle = (completed / total) * 2 * Math.PI;
            
            // Shadow effect
            ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
            ctx.shadowBlur = 4;
            ctx.shadowOffsetX = 2;
            ctx.shadowOffsetY = 2;
            
            // Completed orders (green gradient)
            const completedGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
            completedGradient.addColorStop(0, '#34D399'); // Light green center
            completedGradient.addColorStop(1, '#059669'); // Dark green edge
            
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, 0, completedAngle);
            ctx.closePath();
            ctx.fillStyle = completedGradient;
            ctx.fill();
            
            // Pending orders (orange gradient)
            const pendingGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
            pendingGradient.addColorStop(0, '#FBBF24'); // Light orange center
            pendingGradient.addColorStop(1, '#D97706'); // Dark orange edge
            
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, completedAngle, 2 * Math.PI);
            ctx.closePath();
            ctx.fillStyle = pendingGradient;
            ctx.fill();
            
            // Remove shadow for text
            ctx.shadowColor = 'transparent';
            
            // Styled labels with background
            ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
            ctx.fillRect(8, height - 40, 120, 30);
            ctx.strokeStyle = '#E5E7EB';
            ctx.strokeRect(8, height - 40, 120, 30);
            
            // Label text
            ctx.fillStyle = '#059669';
            ctx.font = 'bold 11px Arial';
            ctx.fillText(`✓ Delivered: ${completed}`, 12, height - 25);
            ctx.fillStyle = '#D97706';
            ctx.fillText(`⏳ Pending: ${pending}`, 12, height - 12);
          }
          
          return canvas.toDataURL('image/png');
        }
        
        return null;
      };
      
      // Add spending trend chart with enhanced styling
      pdf.setFillColor(37, 99, 235); // Enhanced blue background
      pdf.rect(10, 35, 190, 12, 'F');
      pdf.setFillColor(255, 255, 255); // White border
      pdf.rect(10, 35, 190, 2, 'F');
      pdf.rect(10, 45, 190, 2, 'F');
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(14);
      pdf.setFont(undefined, 'bold');
      pdf.text('📈 SPENDING TREND ANALYSIS', 20, 43);
      
      const spendingChartImage = createChartCanvas({ type: 'spending' }, 500, 250);
      if (spendingChartImage) {
        pdf.addImage(spendingChartImage, 'PNG', 15, 52, 180, 90);
      }
      
      // Add order status chart with styled header
      pdf.setFillColor(147, 51, 234); // Purple background
      pdf.rect(15, 140, 180, 10, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.text('📊 ORDER COMPLETION STATUS', 20, 147);
      
      const statusChartImage = createChartCanvas({ type: 'status' });
      if (statusChartImage) {
        pdf.addImage(statusChartImage, 'PNG', 20, 150, 160, 80);
      }
      
      // Add footer to first page (we'll update total pages later)
      addFooter(1, 2);
      
      // Add detailed order breakdown table
      pdf.addPage();
      pdf.setFontSize(16);
      pdf.text('Detailed Order Breakdown', 20, 30);
      
      // Table headers
      pdf.setFontSize(10);
      pdf.text('Period', 20, 50);
      pdf.text('Orders', 60, 50);
      pdf.text('Amount Spent', 100, 50);
      pdf.text('Avg per Order', 150, 50);
      
      // Styled table headers
      pdf.setFillColor(229, 231, 235); // Light gray background
      pdf.rect(15, 45, 180, 10, 'F');
      pdf.setDrawColor(156, 163, 175);
      pdf.rect(15, 45, 180, 10, 'S');
      
      pdf.setTextColor(31, 41, 55);
      pdf.setFont(undefined, 'bold');
      pdf.setFontSize(10);
      pdf.text('Period', 20, 52);
      pdf.text('Orders', 60, 52);
      pdf.text('Amount Spent', 100, 52);
      pdf.text('Avg per Order', 150, 52);
      
      // Table data with alternating row colors
      let tableYPos = 65;
      reportData.breakdown.forEach((item, index) => {
        if (tableYPos > 280) {
          pdf.addPage();
          tableYPos = 30;
        }
        
        // Alternating row background
        if (index % 2 === 0) {
          pdf.setFillColor(249, 250, 251);
          pdf.rect(15, tableYPos - 5, 180, 12, 'F');
        }
        
        pdf.setTextColor(31, 41, 55);
        pdf.setFont(undefined, 'normal');
        pdf.setFontSize(9);
        pdf.text(item.label, 20, tableYPos);
        pdf.text(item.orders.toString(), 60, tableYPos);
        pdf.text(`Rs. ${item.spending.toFixed(2)}`, 100, tableYPos);
        pdf.text(item.orders > 0 ? `Rs. ${(item.spending / item.orders).toFixed(2)}` : 'Rs. 0.00', 150, tableYPos);
        tableYPos += 12;
      });
      
      // Add footer to second page
      addFooter(2, 2);
      
      // Save the PDF
      const fileName = `SmartAgri-Buyer-Report-${reportData.period}-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      toast.success('PDF report generated successfully!');
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF. Trying simple version...');
      exportSimplePDF();
    }
  };

  // Simple fallback PDF generation
  const exportSimplePDF = () => {
    if (!reportData) {
      toast.error('Please generate a report first');
      return;
    }

    const pdf = new jsPDF();
    const buyerName = user?.name || user?.fullName || 'Buyer';
    
    // Footer function for simple PDF
    const addSimpleFooter = () => {
      const pageHeight = pdf.internal.pageSize.height;
      
      // Footer background
      pdf.setFillColor(248, 250, 252);
      pdf.rect(0, pageHeight - 20, 210, 20, 'F');
      
      // Footer border line
      pdf.setDrawColor(226, 232, 240);
      pdf.setLineWidth(0.5);
      pdf.line(15, pageHeight - 20, 195, pageHeight - 20);
      
      // Footer content
      pdf.setTextColor(100, 116, 139);
      pdf.setFontSize(8);
      pdf.setFont(undefined, 'normal');
      
      // Left side - Company info
      pdf.text('SmartAgri Platform | Simple Buyer Report', 20, pageHeight - 10);
      
      // Center - Generation date
      const currentDate = new Date();
      const dateStr = currentDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      pdf.text(`Generated: ${dateStr}`, 90, pageHeight - 10);
      
      // Right side - Page number
      pdf.setFont(undefined, 'bold');
      pdf.text('Page 1 of 1', 170, pageHeight - 10);
      
      // Reset text color
      pdf.setTextColor(0, 0, 0);
    };
    
    // Colored header
    pdf.setFillColor(34, 197, 94);
    pdf.rect(0, 0, 210, 35, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(18);
    pdf.setFont(undefined, 'bold');
    pdf.text('SmartAgri Simple Report', 105, 22, { align: 'center' });
    
    // Info section
    pdf.setTextColor(31, 41, 55);
    pdf.setFontSize(11);
    pdf.setFont(undefined, 'normal');
    pdf.text(`Buyer: ${buyerName}`, 20, 50);
    pdf.text(`Report Period: ${reportData.startDate} to ${reportData.endDate}`, 20, 60);
    pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 70);
    
    // Summary section with colored header
    pdf.setFillColor(239, 68, 68);
    pdf.rect(15, 85, 180, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont(undefined, 'bold');
    pdf.text('ORDER SUMMARY:', 20, 91);
    
    pdf.setTextColor(31, 41, 55);
    pdf.setFont(undefined, 'normal');
    pdf.setFontSize(10);
    pdf.text(`Total Orders: ${reportData.totalOrders}`, 20, 105);
    pdf.text(`Delivered Orders: ${reportData.completedOrders}`, 20, 115);
    pdf.text(`Total Amount Spent: Rs. ${reportData.totalSpent.toFixed(2)}`, 20, 125);
    pdf.text(`Average Order Value: Rs. ${reportData.summary.averageOrderValue}`, 20, 135);
    pdf.text(`Items Ordered: ${reportData.totalItemsOrdered} kg`, 20, 145);
    pdf.text(`Most Ordered Crop: ${reportData.summary.mostOrderedCrop.name}`, 20, 155);
    
    // Performance section with colored header
    pdf.setFillColor(147, 51, 234);
    pdf.rect(15, 165, 180, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont(undefined, 'bold');
    pdf.text('PERFORMANCE:', 20, 171);
    
    pdf.setTextColor(31, 41, 55);
    pdf.setFont(undefined, 'normal');
    
    // Growth with color indicator
    const growthValue = parseFloat(reportData.spendingGrowth);
    pdf.setTextColor(growthValue >= 0 ? 34 : 239, growthValue >= 0 ? 197 : 68, growthValue >= 0 ? 94 : 68);
    pdf.text(`Spending Growth: ${reportData.spendingGrowth}%`, 20, 185);
    
    pdf.setTextColor(31, 41, 55);
    pdf.text(`Order Completion Rate: ${reportData.summary.orderCompletionRate}%`, 20, 195);
    pdf.text(`Primary Delivery Location: ${reportData.summary.topDeliveryLocation}`, 20, 205);
    
    // Add footer to simple PDF
    addSimpleFooter();
    
    // Save simple PDF
    const fileName = `SmartAgri-Simple-Buyer-Report-${reportData.period}-${new Date().toISOString().split('T')[0]}.pdf`;
    pdf.save(fileName);
    toast.success('Simple PDF report generated successfully!');
  };

  // Test basic jsPDF functionality
  const testBasicPDF = () => {
    try {
      const pdf = new jsPDF();
      
      // Test footer function
      const addTestFooter = () => {
        const pageHeight = pdf.internal.pageSize.height;
        
        // Footer background
        pdf.setFillColor(248, 250, 252);
        pdf.rect(0, pageHeight - 20, 210, 20, 'F');
        
        // Footer border line
        pdf.setDrawColor(226, 232, 240);
        pdf.setLineWidth(0.5);
        pdf.line(15, pageHeight - 20, 195, pageHeight - 20);
        
        // Footer content
        pdf.setTextColor(100, 116, 139);
        pdf.setFontSize(8);
        pdf.setFont(undefined, 'normal');
        
        pdf.text('SmartAgri Platform | PDF Test', 20, pageHeight - 10);
        pdf.text(`Test Date: ${new Date().toLocaleDateString()}`, 90, pageHeight - 10);
        pdf.setFont(undefined, 'bold');
        pdf.text('Page 1 of 1', 170, pageHeight - 10);
        
        // Reset text color
        pdf.setTextColor(0, 0, 0);
      };
      
      pdf.setFontSize(16);
      pdf.text('SmartAgri PDF Test', 20, 30);
      
      pdf.setFontSize(12);
      pdf.text('This is a test to verify PDF generation is working.', 20, 50);
      pdf.text(`Generated: ${new Date().toLocaleString()}`, 20, 70);
      pdf.text(`User: ${user?.name || user?.email || 'Test User'}`, 20, 90);
      
      pdf.text('Order Statistics:', 20, 110);
      pdf.text(`Total Orders in System: ${orders.length}`, 20, 130);
      pdf.text(`Delivered Orders: ${orders.filter(o => o.deliveryStatus === 'delivered').length}`, 20, 150);
      
      // Add footer to test PDF
      addTestFooter();
      
      const fileName = `SmartAgri-PDF-Test-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      toast.success('PDF test completed successfully!');
      
    } catch (error) {
      console.error('PDF test failed:', error);
      toast.error('PDF generation test failed. Please check browser compatibility.');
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
                            const price = 
                              item.cropDetails?.price ||
                              item.crop?.price ||
                              item.price ||
                              0;
                            const quantity = 
                              item.quantity ||
                              item.orderQuantity ||
                              item.amount ||
                              0;
                            return total + (price * quantity);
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

      {/* Report Generation Section */}
      {showReportSection && (
        <div className="bg-white rounded-lg shadow-md p-6 mt-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold flex items-center">
              <TrendingUp className="w-6 h-6 mr-2 text-purple-600" />
              Order Summary Reports
            </h3>
            <button
              onClick={() => setShowReportSection(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Report Controls */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="monthly">Monthly Report</option>
                <option value="yearly">Yearly Report</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {reportType === 'monthly' ? 'Select Month' : 'Select Year'}
              </label>
              <input
                type={reportType === 'monthly' ? 'month' : 'number'}
                value={reportType === 'monthly' 
                  ? reportDate.toISOString().slice(0, 7)
                  : reportDate.getFullYear()
                }
                onChange={(e) => {
                  if (reportType === 'monthly') {
                    setReportDate(new Date(e.target.value + '-01'));
                  } else {
                    setReportDate(new Date(parseInt(e.target.value), 0, 1));
                  }
                }}
                min={reportType === 'yearly' ? '2020' : undefined}
                max={reportType === 'yearly' ? new Date().getFullYear().toString() : undefined}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={() => generateReport(reportType, reportDate)}
                disabled={reportLoading}
                className="w-full bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 disabled:bg-purple-300 flex items-center justify-center"
              >
                {reportLoading ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <BarChart3 className="w-4 h-4 mr-2" />
                )}
                Generate Report
              </button>
            </div>
            <div className="flex items-end">
              <button
                onClick={exportReportToPDF}
                disabled={!reportData}
                className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-300 flex items-center justify-center"
                title="Download as PDF Report with Charts"
              >
                <Download className="w-4 h-4 mr-2" />
                Export PDF
              </button>
            </div>
            <div className="flex items-end">
              <button
                onClick={testBasicPDF}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center justify-center text-sm"
                title="Test PDF Generation"
              >
                <Package className="w-4 h-4 mr-2" />
                Test PDF
              </button>
            </div>
          </div>

          {/* Loading State */}
          {reportLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
                <p className="mt-4 text-gray-600">Generating your report...</p>
              </div>
            </div>
          )}

          {/* Report Data Display */}
          {reportData && !reportLoading && (
            <div className="space-y-6">
              {/* Summary Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-50 to-white p-4 rounded-lg border-l-4 border-blue-500">
                  <div className="flex items-center">
                    <ShoppingBag className="w-8 h-8 text-blue-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">Total Orders</p>
                      <p className="text-2xl font-bold text-gray-900">{reportData.totalOrders}</p>
                      <p className="text-xs text-green-600">
                        {reportData.completedOrders} completed
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-green-50 to-white p-4 rounded-lg border-l-4 border-green-500">
                  <div className="flex items-center">
                    <DollarSign className="w-8 h-8 text-green-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">Total Spent</p>
                      <p className="text-2xl font-bold text-gray-900">Rs. {reportData.totalSpent.toFixed(2)}</p>
                      <p className={`text-xs ${
                        reportData.spendingGrowth >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {reportData.spendingGrowth >= 0 ? '+' : ''}{reportData.spendingGrowth}% growth
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-white p-4 rounded-lg border-l-4 border-orange-500">
                  <div className="flex items-center">
                    <Package className="w-8 h-8 text-orange-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">Items Ordered</p>
                      <p className="text-2xl font-bold text-gray-900">{reportData.totalItemsOrdered} kg</p>
                      <p className="text-xs text-gray-600">
                        Top: {reportData.summary.mostOrderedCrop.name}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-white p-4 rounded-lg border-l-4 border-purple-500">
                  <div className="flex items-center">
                    <Star className="w-8 h-8 text-purple-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">Avg Order Value</p>
                      <p className="text-2xl font-bold text-gray-900">Rs. {reportData.summary.averageOrderValue}</p>
                      <p className="text-xs text-gray-600">
                        {reportData.summary.orderCompletionRate}% completion
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Spending Trend Chart */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-medium mb-4">Spending Trend</h4>
                  <div className="h-64">
                    {(() => {
                      const chartData = {
                        labels: reportData.breakdown.map(item => item.label),
                        datasets: [{
                          label: 'Amount Spent (Rs)',
                          data: reportData.breakdown.map(item => item.spending),
                          borderColor: 'rgb(34, 197, 94)',
                          backgroundColor: 'rgba(34, 197, 94, 0.1)',
                          tension: 0.4,
                          fill: true,
                        }]
                      };
                      
                      console.log('Chart data:', chartData);
                      console.log('Breakdown data:', reportData.breakdown);
                      
                      // Check if we have any data
                      const hasData = reportData.breakdown && reportData.breakdown.length > 0;
                      const hasSpendingData = reportData.breakdown.some(item => item.spending > 0);
                      
                      if (!hasData) {
                        return (
                          <div className="flex items-center justify-center h-full text-gray-500">
                            <div className="text-center">
                              <p>No data available for the selected period</p>
                              <p className="text-sm">Try selecting a different date range</p>
                            </div>
                          </div>
                        );
                      }
                      
                      return (
                        <Line 
                          data={chartData}
                          options={{
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                              legend: { position: 'top' },
                              title: { 
                                display: true, 
                                text: `${reportData.period.charAt(0).toUpperCase() + reportData.period.slice(1)} Spending Analysis`
                              }
                            },
                            scales: {
                              y: { 
                                beginAtZero: true, 
                                title: { display: true, text: 'Amount (Rs)' },
                                ticks: {
                                  callback: function(value) {
                                    return 'Rs. ' + value.toFixed(0);
                                  }
                                }
                              },
                              x: {
                                title: { display: true, text: reportData.period === 'monthly' ? 'Days' : 'Months' }
                              }
                            }
                          }} 
                        />
                      );
                    })()}
                  </div>
                </div>

                {/* Order Status Distribution */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-medium mb-4">Order Status Distribution</h4>
                  <div className="h-64">
                    <Doughnut 
                      data={{
                        labels: ['Completed Orders', 'Pending Orders'],
                        datasets: [{
                          data: [reportData.completedOrders, reportData.totalOrders - reportData.completedOrders],
                          backgroundColor: ['#10B981', '#F59E0B'],
                          borderColor: ['#059669', '#D97706'],
                          borderWidth: 2
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { position: 'bottom' },
                          title: { display: true, text: 'Order Completion Status' }
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Insights Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-medium mb-4 flex items-center">
                    <PieChart className="w-5 h-5 mr-2 text-blue-600" />
                    Key Insights
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Report Period:</span>
                      <span className="font-medium">{reportData.startDate} - {reportData.endDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Most Ordered Crop:</span>
                      <span className="font-medium">
                        {reportData.summary.mostOrderedCrop.name} ({reportData.summary.mostOrderedCrop.quantity} kg)
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-gray-600">Primary Delivery Location:</span>
                      <span className="font-medium">{reportData.summary.topDeliveryLocation}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Order Success Rate:</span>
                      <span className={`font-medium ${
                        parseFloat(reportData.summary.orderCompletionRate) >= 80 ? 'text-green-600' :
                        parseFloat(reportData.summary.orderCompletionRate) >= 60 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {reportData.summary.orderCompletionRate}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-medium mb-4 flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                    Recommendations
                  </h4>
                  <div className="space-y-3 text-sm">
                    {parseFloat(reportData.spendingGrowth) > 20 && (
                      <div className="flex items-start">
                        <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3"></div>
                        <p className="text-gray-700">
                          High spending growth detected. Consider bulk ordering for better prices.
                        </p>
                      </div>
                    )}
                    {parseFloat(reportData.summary.orderCompletionRate) < 70 && (
                      <div className="flex items-start">
                        <div className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3"></div>
                        <p className="text-gray-700">
                          Low completion rate. Consider reviewing supplier reliability.
                        </p>
                      </div>
                    )}
                    {parseFloat(reportData.summary.orderCompletionRate) >= 90 && (
                      <div className="flex items-start">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3"></div>
                        <p className="text-gray-700">
                          Excellent completion rate! Your suppliers are very reliable.
                        </p>
                      </div>
                    )}
                    <div className="flex items-start">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3"></div>
                      <p className="text-gray-700">
                        Based on your ordering patterns, consider seasonal planning to optimize costs.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* No Report State */}
          {!reportData && !reportLoading && (
            <div className="text-center py-12">
              <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">No Report Generated</h4>
              <p className="text-gray-600">Select a report type and period, then click "Generate Report" to view your order summary and analytics.</p>
            </div>
          )}
        </div>
      )}

      {/* Quick Actions for Report Generation */}
      <div className="bg-white rounded-lg shadow-md p-4 mt-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Quick Actions</h3>
          <button
            onClick={() => setShowReportSection(!showReportSection)}
            className="flex items-center bg-purple-100 hover:bg-purple-200 text-purple-700 px-4 py-2 rounded-lg transition-colors"
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            {showReportSection ? 'Hide Reports' : 'Generate Reports'}
          </button>
        </div>
      </div>

    </div>
  );
};

export default Overview;