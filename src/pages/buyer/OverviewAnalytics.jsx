import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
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
  ArcElement,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { 
  TrendingUp, 
  BarChart3, 
  Download, 
  Package, 
  RefreshCw,
  ShoppingBag,
  DollarSign,
  Star,
  PieChart
} from 'lucide-react';
import jsPDF from 'jspdf';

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
  const [loading, setLoading] = useState(true);
  
  // Report generation states
  const [reportType, setReportType] = useState('monthly'); // 'monthly' or 'yearly'
  const [reportDate, setReportDate] = useState(new Date());
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  
  const { user } = useAuth();

  useEffect(() => {
    console.log('Overview component mounted - analytics only');
    fetchOrders();
    // Auto-generate report on component mount
    setTimeout(() => {
      generateReport('monthly', new Date());
    }, 1000);
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const buyerId = user?.id || user?._id;

      console.log('Fetching orders for analytics...');

      if (!token) {
        toast('Please login again to view analytics', {
          icon: '⚠️',
          duration: 4000
        });
        return;
      }

      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/orders`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      // Get all orders from the response
      const allOrders = Array.isArray(response.data) ? response.data :
                       response.data.orderList ? response.data.orderList :
                       response.data.orders ? response.data.orders : [];

      // Get the current user's email
      const userEmail = user?.email;

      // Filter orders for the current buyer by email
      const buyerOrders = allOrders.filter(order => {
        return order.email?.toLowerCase() === userEmail?.toLowerCase();
      });

      // Process orders with default values
      const processedOrders = buyerOrders.map(order => ({
        ...order,
        status: (order.status && order.status.trim()) || 'Pending',
        updatedAt: order.updatedAt || order.date || new Date().toISOString(),
        createdAt: order.date || new Date().toISOString()
      }));

      setOrders(processedOrders);

      console.log(`Loaded ${processedOrders.length} orders for analytics`);
    } catch (error) {
      console.error('Error fetching orders for analytics:', error);
      toast('Failed to fetch order data for analytics', {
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
      return isInRange;
    });

    console.log('Filtered orders for period:', { 
      totalOrders: orders.length, 
      periodOrders: periodOrders.length,
      periodOrderIds: periodOrders.map(o => o.orderId)
    });

    // Calculate period-specific metrics
    const completedOrders = periodOrders.filter(order => 
      order.deliveryStatus === 'delivered'
    );

    const totalSpent = periodOrders.reduce((total, order) => {
      // First try to use pre-calculated total price
      if (order.totalPrice) {
        const price = typeof order.totalPrice === 'string' ? parseFloat(order.totalPrice) : order.totalPrice;
        return total + (isNaN(price) ? 0 : price);
      }
      
      // If no pre-calculated total, calculate from ordered items
      const items = order.orderedItems || [];
      if (items.length > 0) {
        const orderTotal = items.reduce((itemTotal, item) => {
          const price = item.cropDetails?.price || item.crop?.price || item.price || 0;
          const quantity = item.quantity || item.orderQuantity || item.amount || 0;
          const parsedPrice = typeof price === 'string' ? parseFloat(price) : price;
          const parsedQuantity = typeof quantity === 'string' ? parseFloat(quantity) : quantity;
          
          const itemSubtotal = (isNaN(parsedPrice) ? 0 : parsedPrice) * (isNaN(parsedQuantity) ? 0 : parsedQuantity);
          return itemTotal + itemSubtotal;
        }, 0);
        return total + orderTotal;
      }
      
      console.log(`Order ${order.orderId} no price data found`);
      return total;
    }, 0);

    const totalItemsOrdered = periodOrders.reduce((total, order) => {
      return total + (order.orderedItems || []).reduce((itemTotal, item) => {
        return itemTotal + (item.quantity || item.orderQuantity || item.cropQuantity || 0);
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
            const price = typeof order.totalPrice === 'string' ? parseFloat(order.totalPrice) : order.totalPrice;
            return total + (isNaN(price) ? 0 : price);
          }
          
          // If no pre-calculated total, calculate from ordered items
          const items = order.orderedItems || [];
          if (items.length > 0) {
            const orderTotal = items.reduce((itemTotal, item) => {
              const price = item.cropDetails?.price || item.crop?.price || item.price || 0;
              const quantity = item.quantity || item.orderQuantity || item.amount || 0;
              const parsedPrice = typeof price === 'string' ? parseFloat(price) : price;
              const parsedQuantity = typeof quantity === 'string' ? parseFloat(quantity) : quantity;
              
              const itemSubtotal = (isNaN(parsedPrice) ? 0 : parsedPrice) * (isNaN(parsedQuantity) ? 0 : parsedQuantity);
              return itemTotal + itemSubtotal;
            }, 0);
            return total + orderTotal;
          }
          
          return total;
        }, 0);

        breakdown.push({
          date: dayStart.toLocaleDateString(),
          label: dayStart.getDate().toString(),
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
          const price = order.totalPrice || order.total_price || order.amount || order.price || 0;
          const parsedPrice = typeof price === 'string' ? parseFloat(price) : (typeof price === 'number' ? price : 0);
          return total + parsedPrice;
        }, 0);

        breakdown.push({
          date: monthStart.toLocaleDateString(),
          label: monthStart.toLocaleDateString('en', { month: 'short' }),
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
        const quantity = item.quantity || item.orderQuantity || item.cropQuantity || 0;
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

    try {
      const pdf = new jsPDF();
      const buyerName = user?.name || user?.fullName || 'Buyer';
      
      // Header with colored background
      pdf.setFillColor(34, 197, 94); // Green color
      pdf.rect(0, 0, 210, 40, 'F');
      
      // Company logo area (white background)
      pdf.setFillColor(255, 255, 255);
      pdf.rect(15, 10, 180, 20, 'F');
      
      // Title
      pdf.setTextColor(34, 197, 94); // Green text
      pdf.setFontSize(22);
      pdf.setFont(undefined, 'bold');
      pdf.text('SmartAgri Order Analytics Report', 105, 22, { align: 'center' });
      
      // Reset text color for body
      pdf.setTextColor(0, 0, 0);
      pdf.setFont(undefined, 'normal');
      
      // Buyer Info Section
      pdf.setFillColor(248, 250, 252);
      pdf.rect(15, 45, 180, 35, 'F');
      pdf.setDrawColor(203, 213, 225);
      pdf.rect(15, 45, 180, 35, 'S');
      
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.setTextColor(30, 41, 59);
      pdf.text('BUYER INFORMATION', 20, 55);
      
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);
      pdf.text(`Name: ${buyerName}`, 20, 65);
      pdf.text(`Email: ${user?.email || 'N/A'}`, 20, 72);
      pdf.text(`Report Period: ${reportData.startDate} to ${reportData.endDate}`, 110, 65);
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 110, 72);
      
      // Summary Metrics Section
      pdf.setFillColor(239, 68, 68);
      pdf.rect(15, 90, 180, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.text('ORDER ANALYTICS SUMMARY', 20, 96);
      
      // Reset text color and add metrics
      pdf.setTextColor(31, 41, 55);
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);
      
      let yPos = 110;
      pdf.text(`Total Orders: ${reportData.totalOrders}`, 20, yPos);
      pdf.text(`Delivered Orders: ${reportData.completedOrders}`, 110, yPos);
      
      yPos += 10;
      pdf.text(`Total Amount Spent: Rs. ${reportData.totalSpent.toFixed(2)}`, 20, yPos);
      pdf.text(`Average Order Value: Rs. ${reportData.summary.averageOrderValue}`, 110, yPos);
      
      yPos += 10;
      pdf.text(`Total Items Ordered: ${reportData.totalItemsOrdered} kg`, 20, yPos);
      pdf.text(`Order Success Rate: ${reportData.summary.orderCompletionRate}%`, 110, yPos);
      
      // Performance Insights Section
      pdf.setFillColor(147, 51, 234);
      pdf.rect(15, 145, 180, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.text('INSIGHTS & PREFERENCES', 20, 151);
      
      // Insights
      pdf.setTextColor(31, 41, 55);
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);
      
      // Growth indicator with color
      const growthValue = parseFloat(reportData.spendingGrowth);
      const growthColor = growthValue >= 0 ? [34, 197, 94] : [239, 68, 68];
      pdf.setTextColor(...growthColor);
      pdf.setFont(undefined, 'bold');
      pdf.text(`Spending Growth: ${reportData.spendingGrowth}%`, 20, 165);
      
      pdf.setTextColor(31, 41, 55);
      pdf.setFont(undefined, 'normal');
      pdf.text(`Most Ordered Crop: ${reportData.summary.mostOrderedCrop.name} (${reportData.summary.mostOrderedCrop.quantity} kg)`, 20, 175);
      pdf.text(`Primary Delivery Location: ${reportData.summary.topDeliveryLocation}`, 20, 185);
      
      // Save the PDF
      const fileName = `SmartAgri-Analytics-Report-${reportData.period}-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      toast.success('Analytics report generated successfully!');
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF report');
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
        <h1 className="text-3xl font-bold text-gray-900">Analytics & Reports</h1>
        <p className="text-gray-600 mt-2">Comprehensive insights into your ordering patterns and performance</p>
      </div>

      {/* Report Generation Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold flex items-center">
            <TrendingUp className="w-6 h-6 mr-2 text-purple-600" />
            Order Summary Reports
          </h3>
        </div>

        {/* Report Controls */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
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
              title="Download as PDF Report"
            >
              <Download className="w-4 h-4 mr-2" />
              Export PDF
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
                    
                    // Check if we have any data
                    const hasData = reportData.breakdown && reportData.breakdown.length > 0;
                    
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
    </div>
  );
};

export default Overview;