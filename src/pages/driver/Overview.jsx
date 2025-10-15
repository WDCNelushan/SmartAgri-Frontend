import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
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
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import jsPDF from 'jspdf';
import {
  TrendingUp,
  BarChart3,
  Download,
  RefreshCw,
  Package,
  DollarSign,
  Truck,
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  Star,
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

const DriverOverview = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Report generation states
  const [reportType, setReportType] = useState('monthly'); // 'monthly' or 'yearly'
  const [reportDate, setReportDate] = useState(() => {
    const now = new Date();
    // Initialize with first day of current month for proper alignment
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [showReportSection, setShowReportSection] = useState(false);
  
  const { user } = useAuth();

  // Status color configurations
  const deliveryStatusColors = {
    'pending': 'bg-yellow-500',
    'pending_pickup': 'bg-yellow-500',
    'in_transit': 'bg-blue-500',
    'delivered': 'bg-green-500',
    'cancelled': 'bg-red-500'
  };

  const orderStatusColors = {
    'Pending': 'bg-yellow-500',
    'Confirmed': 'bg-blue-500',
    'Processing': 'bg-indigo-500',
    'Ready for Pickup': 'bg-purple-500',
    'Delivered': 'bg-green-500',
    'Cancelled': 'bg-red-500'
  };

  const getDeliveryStatusStyle = (status) => {
    const normalizedStatus = (status && typeof status === 'string' && status.trim()) || 'pending';
    const baseColor = deliveryStatusColors[normalizedStatus] || deliveryStatusColors['pending'];
    return `${baseColor} text-white`;
  };

  const getOrderStatusStyle = (status) => {
    const normalizedStatus = (status && typeof status === 'string' && status.trim()) || 'Pending';
    const baseColor = orderStatusColors[normalizedStatus] || orderStatusColors['Pending'];
    return `${baseColor} text-white`;
  };

  useEffect(() => {
    console.log('Driver Overview component mounted');
    fetchDriverDeliveries();
  }, []);

  const fetchDriverDeliveries = async () => {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        toast('Please login again to view deliveries', {
          icon: '⚠️',
          duration: 4000
        });
        return;
      }

      console.log('Fetching deliveries for driver:', user);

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

      // Get all orders from the response
      const allOrders = Array.isArray(response.data) ? response.data :
                       response.data.orderList ? response.data.orderList :
                       response.data.orders ? response.data.orders : [];

      console.log('All orders received:', allOrders);

      // Filter orders assigned to this driver
      const driverDeliveries = allOrders.filter(order => {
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

      console.log('Filtered driver deliveries:', driverDeliveries);
      
      // Debug: Log the first delivery to see the data structure
      if (driverDeliveries.length > 0) {
        console.log('Sample delivery data structure:', {
          orderId: driverDeliveries[0].orderId,
          address: driverDeliveries[0].address,
          deliveryAddress: driverDeliveries[0].deliveryAddress,
          district: driverDeliveries[0].district,
          allFields: Object.keys(driverDeliveries[0])
        });
      }

      // Process deliveries with default values
      const processedDeliveries = driverDeliveries.map(delivery => ({
        ...delivery,
        deliveryStatus: (delivery.deliveryStatus && delivery.deliveryStatus.trim()) || 'pending',
        status: (delivery.status && delivery.status.trim()) || 'Pending',
        updatedAt: delivery.updatedAt || delivery.date || new Date().toISOString(),
        createdAt: delivery.date || new Date().toISOString()
      }));

      setDeliveries(processedDeliveries);

      if (processedDeliveries.length === 0) {
        toast('No deliveries found for your account', {
          icon: 'ℹ️',
          duration: 4000
        });
      } else {
        toast(`Found ${processedDeliveries.length} deliveries`, {
          icon: '✅',
          duration: 3000
        });
      }
    } catch (error) {
      console.error('Error fetching deliveries:', error);
      toast('Failed to fetch deliveries', {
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
      console.log('Generating driver report with:', { type, date, deliveriesCount: deliveries.length });
      
      const data = calculateDriverReportData(type, date);
      console.log('Generated driver report data:', data);
      setReportData(data);
    } catch (error) {
      console.error('Error generating driver report:', error);
      toast.error('Failed to generate report');
    } finally {
      setReportLoading(false);
    }
  };

  const calculateDriverReportData = (type, selectedDate) => {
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

    console.log('Date range for driver report:', { 
      startDate: startDate.toLocaleDateString(), 
      endDate: endDate.toLocaleDateString(),
      type 
    });

    // Filter deliveries within date range
    const periodDeliveries = deliveries.filter(delivery => {
      const deliveryDate = new Date(delivery.date || delivery.createdAt);
      const isInRange = deliveryDate >= startDate && deliveryDate <= endDate;
      
      if (delivery.orderId) {
        console.log('Delivery date check:', {
          orderId: delivery.orderId,
          deliveryDate: deliveryDate.toLocaleDateString(),
          startDate: startDate.toLocaleDateString(),
          endDate: endDate.toLocaleDateString(),
          isInRange
        });
      }
      
      return isInRange;
    });

    console.log('Filtered deliveries for period:', { 
      totalDeliveries: deliveries.length, 
      periodDeliveries: periodDeliveries.length,
      periodDeliveryIds: periodDeliveries.map(d => d.orderId)
    });

    // Calculate delivery metrics
    const completedDeliveries = periodDeliveries.filter(delivery => 
      delivery.deliveryStatus === 'delivered'
    );

    const inTransitDeliveries = periodDeliveries.filter(delivery => 
      delivery.deliveryStatus === 'in_transit'
    );

    const pendingDeliveries = periodDeliveries.filter(delivery => 
      delivery.deliveryStatus === 'pending' || delivery.deliveryStatus === 'pending_pickup'
    );

    const cancelledDeliveries = periodDeliveries.filter(delivery => 
      delivery.deliveryStatus === 'cancelled'
    );

    // Calculate total earnings (Rs. 500 per successful delivery)
    const deliveryFeePerOrder = 500;
    const totalEarnings = completedDeliveries.length * deliveryFeePerOrder;

    // Calculate total distance (estimated based on districts)
    const totalDistanceEstimate = periodDeliveries.length * 25; // Assume 25km average per delivery

    // Calculate fuel consumption estimate (8km per liter average)
    const fuelConsumptionEstimate = totalDistanceEstimate / 8;

    // Calculate average delivery time (estimated)
    const averageDeliveryHours = 2.5; // Assume 2.5 hours average per delivery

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

    const previousDeliveries = deliveries.filter(delivery => {
      const deliveryDate = new Date(delivery.date || delivery.createdAt);
      return deliveryDate >= previousStartDate && deliveryDate <= previousEndDate;
    });

    const previousCompleted = previousDeliveries.filter(d => d.deliveryStatus === 'delivered').length;
    const previousEarnings = previousCompleted * deliveryFeePerOrder;

    const earningsGrowth = previousEarnings > 0 
      ? (((totalEarnings - previousEarnings) / previousEarnings) * 100).toFixed(1)
      : 0;

    const deliveryGrowth = previousCompleted > 0 
      ? (((completedDeliveries.length - previousCompleted) / previousCompleted) * 100).toFixed(1)
      : 0;

    // Generate daily/monthly breakdown for charts
    const breakdown = generateDriverPeriodBreakdown(type, startDate, endDate, periodDeliveries);

    return {
      period: type,
      startDate: startDate.toLocaleDateString(),
      endDate: endDate.toLocaleDateString(),
      totalDeliveries: periodDeliveries.length,
      completedDeliveries: completedDeliveries.length,
      inTransitDeliveries: inTransitDeliveries.length,
      pendingDeliveries: pendingDeliveries.length,
      cancelledDeliveries: cancelledDeliveries.length,
      totalEarnings: totalEarnings,
      totalDistanceEstimate: totalDistanceEstimate,
      fuelConsumptionEstimate: fuelConsumptionEstimate,
      earningsGrowth: earningsGrowth,
      deliveryGrowth: deliveryGrowth,
      breakdown: breakdown,
      summary: {
        completionRate: periodDeliveries.length > 0 
          ? ((completedDeliveries.length / periodDeliveries.length) * 100).toFixed(1) 
          : 0,
        averageEarningsPerDay: breakdown.length > 0 
          ? (totalEarnings / breakdown.length).toFixed(2) 
          : 0,
        topDeliveryAddress: getTopDeliveryAddress(periodDeliveries),
        averageDeliveryTime: averageDeliveryHours,
        busiesDay: getBusiestDay(periodDeliveries)
      }
    };
  };

  const generateDriverPeriodBreakdown = (type, startDate, endDate, deliveries) => {
    const breakdown = [];
    
    console.log('Generating driver breakdown for:', { type, startDate, endDate, deliveriesCount: deliveries.length });
    
    if (type === 'monthly') {
      // For monthly: group by individual days within the month
      const current = new Date(startDate);
      const monthEnd = new Date(endDate);
      
      while (current <= monthEnd) {
        const dayStart = new Date(current);
        const dayEnd = new Date(current);
        dayEnd.setHours(23, 59, 59, 999);

        const dayDeliveries = deliveries.filter(delivery => {
          const deliveryDate = new Date(delivery.date || delivery.createdAt);
          return deliveryDate >= dayStart && deliveryDate <= dayEnd;
        });

        const dayCompleted = dayDeliveries.filter(d => d.deliveryStatus === 'delivered').length;
        const dayEarnings = dayCompleted * 500; // Rs. 500 per delivery

        breakdown.push({
          date: dayStart.toLocaleDateString(),
          label: dayStart.getDate().toString(),
          deliveries: dayDeliveries.length,
          completed: dayCompleted,
          earnings: dayEarnings,
          completionRate: dayDeliveries.length > 0 ? ((dayCompleted / dayDeliveries.length) * 100).toFixed(1) : 0
        });

        current.setDate(current.getDate() + 1);
      }
    } else {
      // For yearly: group by months
      const current = new Date(startDate.getFullYear(), 0, 1);
      const yearEnd = new Date(startDate.getFullYear(), 11, 31);
      
      for (let month = 0; month < 12; month++) {
        const monthStart = new Date(startDate.getFullYear(), month, 1);
        const monthEnd = new Date(startDate.getFullYear(), month + 1, 0);
        monthEnd.setHours(23, 59, 59, 999);

        const monthDeliveries = deliveries.filter(delivery => {
          const deliveryDate = new Date(delivery.date || delivery.createdAt);
          return deliveryDate >= monthStart && deliveryDate <= monthEnd;
        });

        const monthCompleted = monthDeliveries.filter(d => d.deliveryStatus === 'delivered').length;
        const monthEarnings = monthCompleted * 500;

        breakdown.push({
          date: monthStart.toLocaleDateString(),
          label: monthStart.toLocaleString('default', { month: 'short' }),
          deliveries: monthDeliveries.length,
          completed: monthCompleted,
          earnings: monthEarnings,
          completionRate: monthDeliveries.length > 0 ? ((monthCompleted / monthDeliveries.length) * 100).toFixed(1) : 0
        });
      }
    }
    
    console.log('Generated driver breakdown:', breakdown);
    return breakdown;
  };

  const getTopDeliveryAddress = (deliveries) => {
    const addressCounts = {};
    
    deliveries.forEach(delivery => {
      const address = delivery.address || delivery.deliveryAddress;
      if (address) {
        // Truncate long addresses for display purposes
        const truncatedAddress = address.length > 50 
          ? address.substring(0, 50) + '...'
          : address;
        addressCounts[truncatedAddress] = (addressCounts[truncatedAddress] || 0) + 1;
      }
    });

    const topAddress = Object.entries(addressCounts).sort((a, b) => b[1] - a[1])[0];
    return topAddress ? { name: topAddress[0], count: topAddress[1] } : { name: 'N/A', count: 0 };
  };

  const getBusiestDay = (deliveries) => {
    const dayCounts = {};
    
    deliveries.forEach(delivery => {
      const deliveryDate = new Date(delivery.date || delivery.createdAt);
      const dayName = deliveryDate.toLocaleDateString('en-US', { weekday: 'long' });
      dayCounts[dayName] = (dayCounts[dayName] || 0) + 1;
    });

    const busiestDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0];
    return busiestDay ? busiestDay[0] : 'N/A';
  };

  const exportDriverReportToPDF = () => {
    if (!reportData) {
      toast.error('Please generate a report first');
      return;
    }

    try {
      const pdf = new jsPDF();
      const driverName = user?.name || user?.fullName || 'Driver';
      
      // Page 1: Header with colored background
      pdf.setFillColor(34, 197, 94); // Green color
      pdf.rect(0, 0, 210, 40, 'F');
      
      // Company logo area (white background)
      pdf.setFillColor(255, 255, 255);
      pdf.rect(15, 10, 180, 20, 'F');
      
      // Title
      pdf.setTextColor(34, 197, 94);
      pdf.setFontSize(22);
      pdf.setFont(undefined, 'bold');
      pdf.text('SmartAgri Driver Performance Report', 105, 22, { align: 'center' });
      
      // Reset text color for body
      pdf.setTextColor(0, 0, 0);
      pdf.setFont(undefined, 'normal');
      
      // Driver Info Section
      pdf.setFillColor(248, 250, 252);
      pdf.rect(15, 45, 180, 35, 'F');
      pdf.setDrawColor(203, 213, 225);
      pdf.rect(15, 45, 180, 35, 'S');
      
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.setTextColor(30, 41, 59);
      pdf.text('DRIVER INFORMATION', 20, 55);
      
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);
      pdf.text(`Name: ${driverName}`, 20, 65);
      pdf.text(`Email: ${user?.email || 'N/A'}`, 20, 72);
      pdf.text(`Report Period: ${reportData.startDate} to ${reportData.endDate}`, 110, 65);
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 110, 72);
      
      // Performance Metrics Section
      pdf.setFillColor(59, 130, 246); // Blue background for header
      pdf.rect(15, 90, 180, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.text('DELIVERY PERFORMANCE', 20, 96);
      
      // Metrics with alternating row colors
      const metrics = [
        [`Total Deliveries: ${reportData.totalDeliveries}`, `Completed: ${reportData.completedDeliveries}`],
        [`Completion Rate: ${reportData.summary.completionRate}%`, `Total Earnings: Rs. ${reportData.totalEarnings.toFixed(2)}`],
        [`Distance Covered: ${reportData.totalDistanceEstimate} km`, `Fuel Used: ${reportData.fuelConsumptionEstimate.toFixed(1)} L`]
      ];
      
      let metricsYPos = 105;
      metrics.forEach((row, index) => {
        // Alternating row colors
        if (index % 2 === 0) {
          pdf.setFillColor(249, 250, 251);
          pdf.rect(15, metricsYPos - 5, 180, 12, 'F');
        }
        
        pdf.setTextColor(31, 41, 55);
        pdf.setFont(undefined, 'normal');
        pdf.setFontSize(10);
        pdf.text(row[0], 20, metricsYPos);
        pdf.text(row[1], 110, metricsYPos);
        metricsYPos += 12;
      });
      
      // Performance Insights Section
      pdf.setFillColor(147, 51, 234); // Purple background
      pdf.rect(15, 145, 180, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.text('INSIGHTS & ANALYTICS', 20, 151);
      
      pdf.setTextColor(31, 41, 55);
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);
      
      // Growth indicators with colors
      const earningsGrowthValue = parseFloat(reportData.earningsGrowth);
      const earningsGrowthColor = earningsGrowthValue >= 0 ? [34, 197, 94] : [239, 68, 68];
      pdf.setTextColor(...earningsGrowthColor);
      pdf.setFont(undefined, 'bold');
      pdf.text(`Earnings Growth: ${reportData.earningsGrowth}%`, 20, 165);
      
      const deliveryGrowthValue = parseFloat(reportData.deliveryGrowth);
      const deliveryGrowthColor = deliveryGrowthValue >= 0 ? [34, 197, 94] : [239, 68, 68];
      pdf.setTextColor(...deliveryGrowthColor);
      pdf.text(`Delivery Growth: ${reportData.deliveryGrowth}%`, 110, 165);
      
      pdf.setTextColor(31, 41, 55);
      pdf.setFont(undefined, 'normal');
      pdf.text(`Top Address: ${reportData.summary.topDeliveryAddress.name} (${reportData.summary.topDeliveryAddress.count} deliveries)`, 20, 175);
      pdf.text(`Busiest Day: ${reportData.summary.busiesDay}`, 20, 185);
      pdf.text(`Avg Daily Earnings: Rs. ${reportData.summary.averageEarningsPerDay}`, 110, 175);
      pdf.text(`Avg Delivery Time: ${reportData.summary.averageDeliveryTime} hours`, 110, 185);
      
      // Footer
      const addFooter = () => {
        const pageHeight = pdf.internal.pageSize.height;
        pdf.setFillColor(248, 250, 252);
        pdf.rect(0, pageHeight - 20, 210, 20, 'F');
        pdf.setDrawColor(226, 232, 240);
        pdf.setLineWidth(0.5);
        pdf.line(15, pageHeight - 20, 195, pageHeight - 20);
        pdf.setTextColor(100, 116, 139);
        pdf.setFontSize(8);
        pdf.setFont(undefined, 'normal');
        pdf.text('SmartAgri Platform | Driver Performance Report', 20, pageHeight - 10);
        const currentDate = new Date();
        const dateStr = currentDate.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        pdf.text(`Generated: ${dateStr}`, 90, pageHeight - 10);
        pdf.setFont(undefined, 'bold');
        pdf.text('Page 1 of 1', 170, pageHeight - 10);
        pdf.setTextColor(0, 0, 0);
      };
      
      addFooter();
      
      // Save the PDF
      const fileName = `SmartAgri-Driver-Report-${reportData.period}-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      toast.success('Driver PDF report generated successfully!');
      
    } catch (error) {
      console.error('Error generating driver PDF:', error);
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
      {/* Header Section */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Driver Performance Dashboard</h1>
          <p className="text-gray-600">Track your delivery performance and earnings</p>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-yellow-50 to-white p-4 rounded-lg border-l-4 border-yellow-500">
          <div className="flex items-center">
            <Clock className="w-8 h-8 text-yellow-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-900">
                {deliveries.filter(d => d.deliveryStatus === 'pending' || d.deliveryStatus === 'pending_pickup').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-blue-50 to-white p-4 rounded-lg border-l-4 border-blue-500">
          <div className="flex items-center">
            <Truck className="w-8 h-8 text-blue-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">In Transit</p>
              <p className="text-2xl font-bold text-gray-900">
                {deliveries.filter(d => d.deliveryStatus === 'in_transit').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-white p-4 rounded-lg border-l-4 border-green-500">
          <div className="flex items-center">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Delivered</p>
              <p className="text-2xl font-bold text-gray-900">
                {deliveries.filter(d => d.deliveryStatus === 'delivered').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-white p-4 rounded-lg border-l-4 border-purple-500">
          <div className="flex items-center">
            <DollarSign className="w-8 h-8 text-purple-600" />
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600">Total Earnings</p>
              <p className="text-2xl font-bold text-gray-900">
                Rs. {(deliveries.filter(d => d.deliveryStatus === 'delivered').length * 500).toFixed(2)}
              </p>
              <p className="text-xs text-gray-500">Rs. 500 per delivery</p>
            </div>
          </div>
        </div>
      </div>

      {/* Report Generation Section */}
      {showReportSection && (
        <div className="bg-white rounded-lg shadow-md p-6 mt-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold flex items-center">
              <TrendingUp className="w-6 h-6 mr-2 text-blue-600" />
              Driver Performance Reports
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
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
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={() => generateReport(reportType, reportDate)}
                disabled={reportLoading}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-blue-300 flex items-center justify-center"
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
                onClick={exportDriverReportToPDF}
                disabled={!reportData}
                className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-300 flex items-center justify-center"
                title="Download Driver Performance Report"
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
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                <p className="mt-4 text-gray-600">Generating your performance report...</p>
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
                    <Package className="w-8 h-8 text-blue-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">Total Deliveries</p>
                      <p className="text-2xl font-bold text-gray-900">{reportData.totalDeliveries}</p>
                      <p className="text-xs text-green-600">
                        {reportData.completedDeliveries} completed
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-br from-green-50 to-white p-4 rounded-lg border-l-4 border-green-500">
                  <div className="flex items-center">
                    <DollarSign className="w-8 h-8 text-green-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">Total Earnings</p>
                      <p className="text-2xl font-bold text-gray-900">Rs. {reportData.totalEarnings.toFixed(2)}</p>
                      <p className={`text-xs ${
                        reportData.earningsGrowth >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {reportData.earningsGrowth >= 0 ? '+' : ''}{reportData.earningsGrowth}% growth
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-white p-4 rounded-lg border-l-4 border-purple-500">
                  <div className="flex items-center">
                    <Star className="w-8 h-8 text-purple-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">Completion Rate</p>
                      <p className="text-2xl font-bold text-gray-900">{reportData.summary.completionRate}%</p>
                      <p className="text-xs text-gray-600">
                        Performance rating
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-white p-4 rounded-lg border-l-4 border-orange-500">
                  <div className="flex items-center">
                    <MapPin className="w-8 h-8 text-orange-600" />
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-600">Distance Covered</p>
                      <p className="text-2xl font-bold text-gray-900">{reportData.totalDistanceEstimate} km</p>
                      <p className="text-xs text-gray-600">
                        {reportData.fuelConsumptionEstimate.toFixed(1)}L fuel used
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Earnings Trend Chart */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-medium mb-4">Earnings Trend</h4>
                  <div className="h-64">
                    {(() => {
                      const chartData = {
                        labels: reportData.breakdown.map(item => item.label),
                        datasets: [{
                          label: 'Earnings (Rs)',
                          data: reportData.breakdown.map(item => item.earnings),
                          borderColor: 'rgb(59, 130, 246)',
                          backgroundColor: 'rgba(59, 130, 246, 0.1)',
                          tension: 0.4,
                          fill: true,
                        }]
                      };
                      
                      const hasData = reportData.breakdown && reportData.breakdown.length > 0;
                      
                      if (!hasData) {
                        return (
                          <div className="flex items-center justify-center h-full text-gray-500">
                            <div className="text-center">
                              <p>No earnings data available</p>
                              <p className="text-sm">Complete deliveries to see earnings trend</p>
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
                                text: `${reportData.period.charAt(0).toUpperCase() + reportData.period.slice(1)} Earnings Analysis`
                              }
                            },
                            scales: {
                              y: { 
                                beginAtZero: true, 
                                title: { display: true, text: 'Earnings (Rs)' },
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

                {/* Delivery Status Distribution */}
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-medium mb-4">Delivery Status Distribution</h4>
                  <div className="h-64">
                    <Doughnut 
                      data={{
                        labels: ['Completed', 'In Transit', 'Pending', 'Cancelled'],
                        datasets: [{
                          data: [
                            reportData.completedDeliveries,
                            reportData.inTransitDeliveries,
                            reportData.pendingDeliveries,
                            reportData.cancelledDeliveries
                          ],
                          backgroundColor: ['#10B981', '#3B82F6', '#F59E0B', '#EF4444'],
                          borderColor: ['#059669', '#2563EB', '#D97706', '#DC2626'],
                          borderWidth: 2
                        }]
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { position: 'bottom' },
                          title: { display: true, text: 'Delivery Performance Overview' }
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Performance Insights */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h4 className="text-lg font-medium mb-4 flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                    Performance Insights
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Report Period:</span>
                      <span className="font-medium">{reportData.startDate} - {reportData.endDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Top Delivery Address:</span>
                      <span className="font-medium" title={reportData.summary.topDeliveryAddress.name}>
                        {reportData.summary.topDeliveryAddress.name.length > 30 
                          ? reportData.summary.topDeliveryAddress.name.substring(0, 30) + '...'
                          : reportData.summary.topDeliveryAddress.name
                        } ({reportData.summary.topDeliveryAddress.count} deliveries)
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Busiest Day:</span>
                      <span className="font-medium">{reportData.summary.busiesDay}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Avg Daily Earnings:</span>
                      <span className="font-medium">Rs. {reportData.summary.averageEarningsPerDay}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Success Rate:</span>
                      <span className={`font-medium ${
                        parseFloat(reportData.summary.completionRate) >= 90 ? 'text-green-600' :
                        parseFloat(reportData.summary.completionRate) >= 70 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {reportData.summary.completionRate}%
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
                    {parseFloat(reportData.summary.completionRate) >= 95 && (
                      <div className="flex items-start">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3"></div>
                        <p className="text-gray-700">
                          Excellent performance! You're one of our top drivers.
                        </p>
                      </div>
                    )}
                    {parseFloat(reportData.summary.completionRate) < 70 && (
                      <div className="flex items-start">
                        <div className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3"></div>
                        <p className="text-gray-700">
                          Focus on improving delivery completion rate for better earnings.
                        </p>
                      </div>
                    )}
                    {parseFloat(reportData.earningsGrowth) > 20 && (
                      <div className="flex items-start">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3"></div>
                        <p className="text-gray-700">
                          Great earnings growth! Keep up the excellent work.
                        </p>
                      </div>
                    )}
                    <div className="flex items-start">
                      <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 mr-3"></div>
                      <p className="text-gray-700">
                        Consider optimizing routes to "{reportData.summary.topDeliveryAddress.name.length > 40 
                          ? reportData.summary.topDeliveryAddress.name.substring(0, 40) + '...'
                          : reportData.summary.topDeliveryAddress.name
                        }" for better efficiency.
                      </p>
                    </div>
                    <div className="flex items-start">
                      <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3"></div>
                      <p className="text-gray-700">
                        Track fuel consumption to optimize costs and increase profits.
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
              <p className="text-gray-600">Select a report type and period, then click "Generate Report" to view your delivery performance analytics.</p>
            </div>
          )}
        </div>
      )}

      {/* Quick Actions for Report Generation */}
      <div className="bg-white rounded-lg shadow-md p-4 mt-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Performance Analytics</h3>
          <button
            onClick={() => setShowReportSection(!showReportSection)}
            className="flex items-center bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-2 rounded-lg transition-colors"
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            {showReportSection ? 'Hide Reports' : 'Generate Reports'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DriverOverview;