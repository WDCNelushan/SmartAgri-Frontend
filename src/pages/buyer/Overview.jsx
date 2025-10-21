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
import { Line, Doughnut } from 'react-chartjs-2';
import {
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
  const [reportDate, setReportDate] = useState(() => {
    const now = new Date();
    // Initialize with current month (October 2025 in this case)
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  
  const { user } = useAuth();

  useEffect(() => {
    console.log('Analytics component mounted');
    console.log('Initial reportDate:', reportDate);
    console.log('Report type:', reportType);
    console.log('Formatted date for input:', reportType === 'monthly' 
      ? `${reportDate.getFullYear()}-${String(reportDate.getMonth() + 1).padStart(2, '0')}`
      : reportDate.getFullYear()
    );
    fetchOrders();
  }, []);

  // Auto-generate report when orders are loaded
  useEffect(() => {
    if (orders.length > 0 && !reportData) {
      console.log('Auto-generating initial report with orders:', orders.length);
      generateReport(reportType, reportDate);
    }
  }, [orders]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');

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
          headers: { Authorization: `Bearer ${token}` }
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

      if (processedOrders.length === 0) {
        toast('No orders found for analytics', {
          icon: 'ℹ️',
          duration: 3000
        });
      } else {
        console.log(`Loaded ${processedOrders.length} orders for analytics`);
      }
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

    // Filter orders within date range
    const periodOrders = orders.filter(order => {
      const orderDate = new Date(order.date || order.createdAt);
      return orderDate >= startDate && orderDate <= endDate;
    });

    // Calculate period-specific metrics
    const completedOrders = periodOrders.filter(order => 
      order.deliveryStatus === 'delivered'
    );

    const totalSpent = periodOrders.reduce((total, order) => {
      // First try to use pre-calculated total price
      if (order.totalPrice) {
        const price = typeof order.totalPrice === 'string' ? 
          parseFloat(order.totalPrice) : order.totalPrice;
        return total + (isNaN(price) ? 0 : price);
      }
      
      // If no pre-calculated total, calculate from ordered items
      const items = order.orderedItems || [];
      if (items.length > 0) {
        const itemsTotal = items.reduce((itemTotal, item) => {
          const price = item.cropDetails?.price || item.crop?.price || item.price || 0;
          const quantity = item.quantity || item.orderQuantity || item.amount || 0;
          const parsedPrice = typeof price === 'string' ? parseFloat(price) : price;
          const parsedQuantity = typeof quantity === 'string' ? parseFloat(quantity) : quantity;
          return itemTotal + (parsedPrice * parsedQuantity);
        }, 0);
        return total + itemsTotal;
      }
      
      return total;
    }, 0);

    const totalItemsOrdered = periodOrders.reduce((total, order) => {
      return total + (order.orderedItems || []).reduce((itemTotal, item) => {
        const quantity = item.quantity || item.orderQuantity || item.amount || 0;
        return itemTotal + (typeof quantity === 'string' ? parseFloat(quantity) : quantity);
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
    
    if (type === 'monthly') {
      // For monthly: group by individual days within the month
      const current = new Date(startDate);
      const monthEnd = new Date(endDate);
      
      while (current <= monthEnd) {
        const dayStart = new Date(current);
        const dayEnd = new Date(current);
        dayEnd.setHours(23, 59, 59, 999);

        const dayOrders = orders.filter(order => {
          const orderDate = new Date(order.date || order.createdAt);
          return orderDate >= dayStart && orderDate <= dayEnd;
        });

        const daySpent = dayOrders.reduce((total, order) => {
          if (order.totalPrice) {
            const price = typeof order.totalPrice === 'string' ? 
              parseFloat(order.totalPrice) : order.totalPrice;
            return total + (isNaN(price) ? 0 : price);
          }
          
          const items = order.orderedItems || [];
          if (items.length > 0) {
            const itemsTotal = items.reduce((itemTotal, item) => {
              const price = item.cropDetails?.price || item.crop?.price || item.price || 0;
              const quantity = item.quantity || item.orderQuantity || item.amount || 0;
              const parsedPrice = typeof price === 'string' ? parseFloat(price) : price;
              const parsedQuantity = typeof quantity === 'string' ? parseFloat(quantity) : quantity;
              return itemTotal + (parsedPrice * parsedQuantity);
            }, 0);
            return total + itemsTotal;
          }
          
          return total;
        }, 0);

        breakdown.push({
          date: dayStart.toLocaleDateString(),
          label: dayStart.getDate().toString(),
          orders: dayOrders.length,
          spending: daySpent
        });

        current.setDate(current.getDate() + 1);
      }
    } else {
      // For yearly: group by months
      for (let month = 0; month < 12; month++) {
        const monthStart = new Date(startDate.getFullYear(), month, 1);
        const monthEnd = new Date(startDate.getFullYear(), month + 1, 0);
        
        const monthOrders = orders.filter(order => {
          const orderDate = new Date(order.date || order.createdAt);
          return orderDate >= monthStart && orderDate <= monthEnd;
        });

        const monthSpent = monthOrders.reduce((total, order) => {
          const price = order.totalPrice || order.total_price || order.amount || order.price || 0;
          const parsedPrice = typeof price === 'string' ? parseFloat(price) : price;
          return total + parsedPrice;
        }, 0);

        breakdown.push({
          date: monthStart.toLocaleDateString(),
          label: monthStart.toLocaleDateString('en-US', { month: 'short' }),
          orders: monthOrders.length,
          spending: monthSpent
        });
      }
    }
    
    return breakdown;
  };

  const getMostOrderedCrop = (orders) => {
    const cropCounts = {};
    
    orders.forEach(order => {
      (order.orderedItems || []).forEach(item => {
        const cropName = item.cropDetails?.name || item.crop?.name || item.name || 'Unknown';
        const quantity = item.quantity || item.orderQuantity || item.amount || 0;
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
      
      // Header
      pdf.setFillColor(34, 197, 94);
      pdf.rect(0, 0, 210, 40, 'F');
      
      pdf.setFillColor(255, 255, 255);
      pdf.rect(15, 10, 180, 20, 'F');
      
      pdf.setTextColor(34, 197, 94);
      pdf.setFontSize(22);
      pdf.setFont(undefined, 'bold');
      pdf.text('SmartAgri Analytics Report', 105, 22, { align: 'center' });
      
      // Reset text color
      pdf.setTextColor(0, 0, 0);
      pdf.setFont(undefined, 'normal');
      
      // Buyer Info
      pdf.setFillColor(248, 250, 252);
      pdf.rect(15, 45, 180, 35, 'F');
      
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.text('BUYER INFORMATION', 20, 55);
      
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);
      pdf.text(`Name: ${buyerName}`, 20, 65);
      pdf.text(`Email: ${user?.email || 'N/A'}`, 20, 72);
      pdf.text(`Report Period: ${reportData.startDate} to ${reportData.endDate}`, 110, 65);
      pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 110, 72);
      
      // Summary Metrics
      pdf.setFillColor(239, 68, 68);
      pdf.rect(15, 90, 180, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.text('ANALYTICS SUMMARY', 20, 96);
      
      pdf.setTextColor(0, 0, 0);
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);
      
      let yPos = 110;
      pdf.text(`Total Orders: ${reportData.totalOrders}`, 20, yPos);
      pdf.text(`Completed Orders: ${reportData.completedOrders}`, 110, yPos);
      
      yPos += 10;
      pdf.text(`Total Spent: Rs. ${reportData.totalSpent.toFixed(2)}`, 20, yPos);
      pdf.text(`Average Order: Rs. ${reportData.summary.averageOrderValue}`, 110, yPos);
      
      yPos += 10;
      pdf.text(`Success Rate: ${reportData.summary.orderCompletionRate}%`, 20, yPos);
      pdf.text(`Growth: ${reportData.spendingGrowth}%`, 110, yPos);
      
      yPos += 10;
      pdf.text(`Most Ordered: ${reportData.summary.mostOrderedCrop.name}`, 20, yPos);
      pdf.text(`Items: ${reportData.totalItemsOrdered} kg`, 110, yPos);

      // Visual Analytics Section
      yPos += 20;
      pdf.setFillColor(59, 130, 246);
      pdf.rect(15, yPos, 180, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.text('VISUAL ANALYTICS', 20, yPos + 6);
      
      pdf.setTextColor(0, 0, 0);
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);
      yPos += 20;

      // Order Completion Rate Visual Bar
      pdf.text('Order Completion Rate:', 20, yPos);
      const completionRate = parseFloat(reportData.summary.orderCompletionRate);
      const barWidth = 120;
      const completedWidth = (completionRate / 100) * barWidth;
      
      // Background bar (gray)
      pdf.setFillColor(220, 220, 220);
      pdf.rect(20, yPos + 5, barWidth, 8, 'F');
      
      // Completed bar (green)
      pdf.setFillColor(34, 197, 94);
      pdf.rect(20, yPos + 5, completedWidth, 8, 'F');
      
      // Percentage text
      pdf.setTextColor(0, 0, 0);
      pdf.text(`${completionRate}%`, 150, yPos + 11);
      
      yPos += 25;

      // Spending Growth Visual Indicator
      pdf.text('Spending Growth:', 20, yPos);
      const growthValue = parseFloat(reportData.spendingGrowth);
      const growthColor = growthValue >= 0 ? [34, 197, 94] : [239, 68, 68];
      const growthSymbol = growthValue >= 0 ? '↗' : '↘';
      
      pdf.setTextColor(...growthColor);
      pdf.setFontSize(14);
      pdf.text(`${growthSymbol} ${reportData.spendingGrowth}%`, 80, yPos);
      
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(10);
      yPos += 25;

      // Simple Spending Trend Chart (ASCII-style)
      if (reportData.breakdown && reportData.breakdown.length > 0) {
        pdf.text('Spending Trend Chart:', 20, yPos);
        yPos += 10;
        
        const maxSpending = Math.max(...reportData.breakdown.map(item => item.spending));
        const chartHeight = 30;
        const chartWidth = 150;
        const barSpacing = chartWidth / reportData.breakdown.length;
        
        // Draw chart background
        pdf.setDrawColor(200, 200, 200);
        pdf.rect(20, yPos, chartWidth, chartHeight);
        
        // Draw bars
        reportData.breakdown.forEach((item, index) => {
          if (item.spending > 0) {
            const barHeight = (item.spending / maxSpending) * chartHeight;
            const barX = 20 + (index * barSpacing);
            const barY = yPos + chartHeight - barHeight;
            
            pdf.setFillColor(34, 197, 94);
            pdf.rect(barX + 1, barY, barSpacing - 2, barHeight, 'F');
            
            // Add label below bar
            pdf.setFontSize(8);
            pdf.text(item.label, barX + barSpacing/2, yPos + chartHeight + 8, { align: 'center' });
          }
        });
        
        // Chart title and scale
        pdf.setFontSize(9);
        pdf.text(`Max: Rs. ${maxSpending.toFixed(0)}`, 175, yPos + 5);
        pdf.text(`Min: Rs. 0`, 175, yPos + chartHeight - 5);
        
        yPos += chartHeight + 20;
      }

      // Key Performance Indicators (KPIs) Visual
      pdf.setFillColor(147, 51, 234);
      pdf.rect(15, yPos, 180, 8, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.setFont(undefined, 'bold');
      pdf.text('KEY PERFORMANCE INDICATORS', 20, yPos + 6);
      
      pdf.setTextColor(0, 0, 0);
      pdf.setFont(undefined, 'normal');
      pdf.setFontSize(10);
      yPos += 20;

      // KPI Cards
      const kpis = [
        { label: 'Total Orders', value: reportData.totalOrders, color: [59, 130, 246] },
        { label: 'Total Spent', value: `Rs. ${reportData.totalSpent.toFixed(0)}`, color: [34, 197, 94] },
        { label: 'Items Ordered', value: `${reportData.totalItemsOrdered} kg`, color: [249, 115, 22] },
        { label: 'Avg Order Value', value: `Rs. ${reportData.summary.averageOrderValue}`, color: [147, 51, 234] }
      ];

      kpis.forEach((kpi, index) => {
        const cardX = 20 + (index % 2) * 85;
        const cardY = yPos + Math.floor(index / 2) * 25;
        
        // KPI Card background
        pdf.setFillColor(248, 250, 252);
        pdf.rect(cardX, cardY, 80, 20, 'F');
        
        // KPI Color indicator
        pdf.setFillColor(...kpi.color);
        pdf.rect(cardX, cardY, 3, 20, 'F');
        
        // KPI Text
        pdf.setFontSize(8);
        pdf.setTextColor(100, 116, 139);
        pdf.text(kpi.label, cardX + 8, cardY + 8);
        
        pdf.setFontSize(11);
        pdf.setTextColor(0, 0, 0);
        pdf.setFont(undefined, 'bold');
        pdf.text(kpi.value.toString(), cardX + 8, cardY + 16);
        pdf.setFont(undefined, 'normal');
      });

      yPos += 60;

      // Recommendations Section
      if (yPos < 250) {
        pdf.setFillColor(16, 185, 129);
        pdf.rect(15, yPos, 180, 8, 'F');
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(12);
        pdf.setFont(undefined, 'bold');
        pdf.text('RECOMMENDATIONS', 20, yPos + 6);
        
        pdf.setTextColor(0, 0, 0);
        pdf.setFont(undefined, 'normal');
        pdf.setFontSize(9);
        yPos += 15;

        const recommendations = [];
        
        if (parseFloat(reportData.spendingGrowth) > 20) {
          recommendations.push('• High spending growth detected. Consider bulk ordering for better prices.');
        }
        if (parseFloat(reportData.summary.orderCompletionRate) < 70) {
          recommendations.push('• Low completion rate. Consider reviewing supplier reliability.');
        }
        if (parseFloat(reportData.summary.orderCompletionRate) >= 90) {
          recommendations.push('• Excellent completion rate! Your suppliers are very reliable.');
        }
        recommendations.push('• Based on your patterns, consider seasonal planning to optimize costs.');
        
        recommendations.forEach((rec, index) => {
          if (yPos < 270) {
            pdf.text(rec, 20, yPos + (index * 8));
          }
        });
      }

      // Footer
      const addFooter = () => {
        const pageHeight = pdf.internal.pageSize.height;
        const footerY = pageHeight - 25;
        
        // Footer background
        pdf.setFillColor(248, 250, 252);
        pdf.rect(0, footerY, 210, 25, 'F');
        
        // Footer line
        pdf.setDrawColor(226, 232, 240);
        pdf.setLineWidth(0.5);
        pdf.line(15, footerY, 195, footerY);
        
        // Footer content
        pdf.setTextColor(100, 116, 139);
        pdf.setFontSize(8);
        pdf.setFont(undefined, 'normal');
        
        // Left side - Company info
        pdf.text('SmartAgri Platform | Buyer Analytics Dashboard', 20, footerY + 8);
        pdf.text('Empowering Agricultural Commerce Through Data Analytics', 20, footerY + 15);
        
        // Center - Generation info
        const currentDate = new Date();
        const dateStr = currentDate.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        pdf.text(`Generated: ${dateStr}`, 105, footerY + 8, { align: 'center' });
        pdf.text(`Report Type: ${reportData.period.charAt(0).toUpperCase() + reportData.period.slice(1)}`, 105, footerY + 15, { align: 'center' });
        
        // Right side - Contact info
        pdf.text('support@smartagri.com', 170, footerY + 8);
        pdf.setFont(undefined, 'bold');
        pdf.text('Page 1 of 1', 170, footerY + 15);
        
        // Reset text color
        pdf.setTextColor(0, 0, 0);
        pdf.setFont(undefined, 'normal');
      };
      
      addFooter();
      
      // Save the PDF
      const fileName = `SmartAgri-Analytics-${reportData.period}-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      toast.success('Enhanced analytics report with visuals downloaded successfully!');
      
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
      {/* Header Section */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Analytics Overview</h1>
          <p className="text-gray-600">Track your ordering patterns, spending trends, and performance metrics</p>
        </div>
      </div>

      {/* Analytics Section - Always Visible */}
      <div className="bg-white rounded-lg shadow-md p-6 mt-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold flex items-center">
            <TrendingUp className="w-6 h-6 mr-2 text-purple-600" />
            Analytics Reports
          </h3>
        </div>

        {/* Report Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => {
                setReportType(e.target.value);
                generateReport(e.target.value, reportDate);
              }}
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
                ? `${reportDate.getFullYear()}-${String(reportDate.getMonth() + 1).padStart(2, '0')}`
                : reportDate.getFullYear()
              }
              onChange={(e) => {
                const newDate = reportType === 'monthly' 
                  ? new Date(e.target.value + '-01')
                  : new Date(parseInt(e.target.value), 0, 1);
                setReportDate(newDate);
                generateReport(reportType, newDate);
              }}
              min={reportType === 'yearly' ? '2020' : undefined}
              max={reportType === 'yearly' ? new Date().getFullYear().toString() : undefined}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={exportReportToPDF}
              disabled={!reportData}
              className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:bg-gray-300 flex items-center justify-center"
              title="Download Analytics Report"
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
              <p className="mt-4 text-gray-600">Generating analytics report...</p>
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
                )}
              </ChartCard>

              <ChartCard title="Order Status">
                <Doughnut
                  data={{
                    labels: ['Delivered', 'Pending/Other'],
                    datasets: [{
                      data: [reportData.completedOrders, Math.max(0, reportData.totalOrders - reportData.completedOrders)],
                      backgroundColor: ['#10B981', '#F59E0B'],
                      borderWidth: 0
                    }]
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom' } }
                  }}
                  height={250}
                />
              </ChartCard>
            </div>
          </div>
        )}

        {/* No Report State */}
        {!reportData && !reportLoading && (
          <div className="text-center py-12">
            <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h4 className="text-lg font-medium text-gray-900 mb-2">Loading Analytics Data</h4>
            <p className="text-gray-600">Analytics will appear here once data is loaded.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, subtitle, icon, color, border, growth }) => (
  <div className={`bg-gradient-to-br ${color} p-5 rounded-xl border-l-4 ${border} shadow-sm`}>
    <div className="flex items-start">
      <div className="p-2 bg-white rounded-lg shadow-sm">{icon}</div>
      <div className="ml-4">
        <p className="text-sm text-gray-600">{title}</p>
        <p className="text-xl font-bold text-gray-900 mt-1">{value}</p>
        {subtitle && (
          <p className={`text-xs mt-1 ${
            growth !== undefined 
              ? (growth >= 0 ? 'text-green-600' : 'text-red-600')
              : 'text-gray-500'
          }`}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  </div>
);

const ChartCard = ({ title, children }) => (
  <div className="bg-gray-50 p-5 rounded-xl">
    <h3 className="font-semibold text-gray-800 mb-3">{title}</h3>
    <div className="h-64">{children}</div>
  </div>
);

const InsightItem = ({ label, value, highlight = 'text-gray-900' }) => (
  <div className="flex justify-between border-b pb-2 border-gray-200">
    <span className="text-gray-600">{label}:</span>
    <span className={`font-medium ${highlight}`}>{value}</span>
  </div>
);

export default Overview;