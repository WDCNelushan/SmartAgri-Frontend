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
  
  const [reportType, setReportType] = useState('monthly');
  const [reportDate, setReportDate] = useState(new Date());
  const [reportData, setReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [showReportSection] = useState(true);

  const { user } = useAuth();

  useEffect(() => {
    fetchOrders();
  }, []);

  // Auto-generate report when orders are loaded
  useEffect(() => {
    if (orders.length > 0 && !reportData) {
      console.log('Auto-generating buyer report with orders:', orders.length);
      generateReport(reportType, reportDate);
    }
  }, [orders]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const userEmail = user?.email;

      if (!token || !userEmail) {
        toast('Please log in to view your dashboard', { icon: '⚠️' });
        return;
      }

      const response = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/orders`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const allOrders = Array.isArray(response.data)
        ? response.data
        : response.data.orderList || response.data.orders || [];

      const buyerOrders = allOrders.filter(order =>
        order.email?.toLowerCase() === userEmail?.toLowerCase()
      );

      const processedOrders = buyerOrders.map(order => ({
        ...order,
        status: (order.status && order.status.trim()) || 'Pending',
        createdAt: order.date || new Date().toISOString()
      }));

      setOrders(processedOrders);

      if (processedOrders.length > 0) {
        generateReport(reportType, reportDate);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast('Failed to load dashboard data', { icon: '❌' });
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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Welcome back, {user?.name || 'Buyer'}!</h1>
        <p className="text-gray-600 mt-2">Your agricultural purchasing insights at a glance.</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
          <h2 className="text-2xl font-semibold text-gray-800 flex items-center">
            <TrendingUp className="w-6 h-6 mr-2 text-purple-600" />
            Your Order Insights
          </h2>

          <div className="flex flex-wrap gap-3">
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            >
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>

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
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            />

            <button
              onClick={() => generateReport(reportType, reportDate)}
              disabled={reportLoading}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 disabled:opacity-60 flex items-center"
            >
              {reportLoading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : 'Refresh'}
            </button>

            <button
              onClick={exportReportToPDF}
              disabled={!reportData}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-60 flex items-center"
            >
              <Download className="w-4 h-4 mr-2" />
              Export PDF
            </button>
          </div>
        </div>

        {reportLoading ? (
          <div className="flex justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-500 mx-auto"></div>
              <p className="mt-3 text-gray-600">Analyzing your order data...</p>
            </div>
          </div>
        ) : reportData ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              <MetricCard
                title="Total Orders"
                value={reportData.totalOrders}
                subtitle={`${reportData.completedOrders} delivered`}
                icon={<ShoppingBag className="w-6 h-6 text-blue-600" />}
                color="from-blue-50 to-white"
                border="border-l-blue-500"
              />
              <MetricCard
                title="Total Spent"
                value={`Rs. ${reportData.totalSpent.toFixed(2)}`}
                subtitle={`${reportData.spendingGrowth >= 0 ? '+' : ''}${reportData.spendingGrowth}% vs last period`}
                icon={<DollarSign className="w-6 h-6 text-green-600" />}
                color="from-green-50 to-white"
                border="border-l-green-500"
                growth={reportData.spendingGrowth}
              />
              <MetricCard
                title="Items Ordered"
                value={`${reportData.totalItemsOrdered} kg`}
                subtitle={`Top: ${reportData.summary.mostOrderedCrop.name}`}
                icon={<Package className="w-6 h-6 text-orange-600" />}
                color="from-orange-50 to-white"
                border="border-l-orange-500"
              />
              <MetricCard
                title="Avg. Order Value"
                value={`Rs. ${reportData.summary.averageOrderValue}`}
                subtitle={`${reportData.summary.orderCompletionRate}% success rate`}
                icon={<Star className="w-6 h-6 text-purple-600" />}
                color="from-purple-50 to-white"
                border="border-l-purple-500"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <ChartCard title="Spending Trend">
                {reportData.breakdown.length > 0 ? (
                  <Line
                    data={{
                      labels: reportData.breakdown.map(b => b.label),
                      datasets: [{
                        label: 'Amount Spent (Rs)',
                        data: reportData.breakdown.map(b => b.spending),
                        borderColor: 'rgb(34, 197, 94)',
                        backgroundColor: 'rgba(34, 197, 94, 0.1)',
                        tension: 0.4,
                        fill: true,
                      }]
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: {
                        y: { beginAtZero: true, ticks: { callback: v => `Rs. ${v}` } },
                        x: { title: { display: true, text: reportType === 'monthly' ? 'Days' : 'Months' } }
                      }
                    }}
                    height={250}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    No spending data for this period.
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

            <div className="bg-gray-50 rounded-lg p-5">
              <h3 className="font-semibold text-lg mb-3 flex items-center">
                <PieChart className="w-5 h-5 mr-2 text-blue-600" />
                Key Insights
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <InsightItem label="Most Ordered Crop" value={`${reportData.summary.mostOrderedCrop.name} (${reportData.summary.mostOrderedCrop.quantity} kg)`} />
                <InsightItem label="Top Delivery Location" value={`${reportData.summary.topDeliveryLocation.name} (${reportData.summary.topDeliveryLocation.count} deliveries)`} />
                <InsightItem 
                  label="Order Success Rate" 
                  value={`${reportData.summary.orderCompletionRate}%`} 
                  highlight={parseFloat(reportData.summary.orderCompletionRate) >= 80 ? 'text-green-600' : 'text-yellow-600'}
                />
                <InsightItem 
                  label="Spending Trend" 
                  value={`${reportData.spendingGrowth >= 0 ? '+' : ''}${reportData.spendingGrowth}%`}
                  highlight={reportData.spendingGrowth >= 0 ? 'text-green-600' : 'text-red-600'}
                />
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <TrendingUp className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No order data available. Your reports will appear once you place orders.</p>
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