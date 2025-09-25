import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    AlertTriangle, 
    Droplets, 
    Thermometer, 
    Package, 
    DollarSign, 
    Shield, 
    Activity,
    Eye,
    EyeOff,
    Lock,
    Bell,
    Calendar,
    Leaf,
    Sun,
    Cloud,
    CloudRain,
    RefreshCw,
    ShoppingBag,
    Banknote,
    Star,
    MessageSquare,
    FileText,
    Download,
    TrendingUp,
    BarChart3,
    PieChart,
    Filter
} from 'lucide-react';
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
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import jsPDF from 'jspdf';
import { useAuth } from '../../context/AuthContext';
import { getOwnCrops } from '../../utils/azureBackendForCropsApi';
import { 
    getCurrentEnvironmentalData, 
    getPhSensorData, 
    getCropEnvironmentalRecommendations,
    formatEnvironmentalDataForChart 
} from '../../utils/azureBackendForEnvironmentalApi';
import axios from 'axios';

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

export default function OverView() {
    const [crops, setCrops] = useState([]);
    const [orders, setOrders] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showSensitiveData, setShowSensitiveData] = useState(false);
    const [securityVerified, setSecurityVerified] = useState(false);
    const { user, isAuthenticated } = useAuth();

    // Real-time environmental data states
    const [phData, setPhData] = useState({
        current: 6.8,
        history: [6.5, 6.7, 6.9, 6.8, 7.0, 6.8, 6.6],
        optimal: { min: 6.0, max: 7.5 },
        lastUpdated: null,
        sensorStatus: 'loading'
    });

    const [weatherData, setWeatherData] = useState({
        temperature: 28,
        humidity: 65,
        soilMoisture: 42,
        forecast: "Partly Cloudy",
        location: "Loading...",
        lastUpdated: null
    });

    const [cropRecommendations, setCropRecommendations] = useState({});
    const [environmentalLoading, setEnvironmentalLoading] = useState(true);
    const [lastRefresh, setLastRefresh] = useState(new Date());

    // Report generation states
    const [reportType, setReportType] = useState('monthly'); // 'monthly' or 'yearly'
    const [reportDate, setReportDate] = useState(new Date());
    const [reportData, setReportData] = useState(null);
    const [reportLoading, setReportLoading] = useState(false);
    const [showReportSection, setShowReportSection] = useState(false);

    const navigate = useNavigate();

    // Security verification
    useEffect(() => {
        if (isAuthenticated && user) {
            setSecurityVerified(true);
        }
    }, [isAuthenticated, user]);

    // Fetch real-time environmental data
    const fetchEnvironmentalData = async () => {
        if (!securityVerified) return;
        
        try {
            setEnvironmentalLoading(true);
            
            // Get user's location from profile or default to Colombo
            const userLocation = user?.location || user?.district || 'Colombo';
            
            // Fetch environmental data
            const [environmentalData, phSensorData] = await Promise.all([
                getCurrentEnvironmentalData(userLocation),
                getPhSensorData(7)
            ]);
            
            setWeatherData(environmentalData);
            setPhData(phSensorData);
            setLastRefresh(new Date());
            
        } catch (err) {
            console.error('Error fetching environmental data:', err);
            setError('Failed to load environmental data');
        } finally {
            setEnvironmentalLoading(false);
        }
    };

    // Fetch farmer's crops data and recommendations
    useEffect(() => {
        const fetchCropsAndRecommendations = async () => {
            if (!securityVerified) return;
            
            try {
                setLoading(true);
                const cropsData = await getOwnCrops();
                setCrops(cropsData || []);
                
                // Get crop-specific environmental recommendations
                if (cropsData && cropsData.length > 0) {
                    const recommendations = await getCropEnvironmentalRecommendations(cropsData);
                    setCropRecommendations(recommendations);
                }
                
            } catch (err) {
                setError('Failed to load crop data');
                console.error('Error fetching crops:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchCropsAndRecommendations();
        fetchOrders(); // Also fetch orders data
        fetchReviews(); // Also fetch reviews data
    }, [securityVerified]);

    // Fetch environmental data on component mount and set up refresh
    useEffect(() => {
        if (securityVerified) {
            fetchEnvironmentalData();
            
            // Set up auto-refresh every 5 minutes
            const refreshInterval = setInterval(fetchEnvironmentalData, 5 * 60 * 1000);
            
            return () => clearInterval(refreshInterval);
        }
    }, [securityVerified]);

    // Fetch farmer's orders for sales calculations
    const fetchOrders = async () => {
        if (!securityVerified) return;
        
        try {
            const token = localStorage.getItem('token');
            const currentFarmerId = user?.id || user?._id;

            if (!token) {
                console.log('No token found for orders fetch');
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
            
            // Get orders from the response and ensure it's an array
            let allOrders = Array.isArray(response.data) ? response.data :
                            response.data.orderList ? response.data.orderList :
                            response.data.orders ? response.data.orders : [];
            
            // Filter orders for the current farmer
            const farmerOrders = allOrders.filter(order => {
                if (!order.orderedItems || order.orderedItems.length === 0) {
                    return false;
                }

                return order.orderedItems.some(item => {
                    const cropFarmerId = 
                        item.cropDetails?.farmerId || 
                        item.farmerId || 
                        item.crop?.farmerId || 
                        order.farmerId;

                    return cropFarmerId === currentFarmerId;
                });
            });

            // Set default status
            const ordersWithDefaults = farmerOrders.map(order => ({
                ...order,
                status: (order.status && order.status.trim()) || 'Pending',
            }));

            setOrders(ordersWithDefaults);
            
        } catch (err) {
            console.error('Error fetching orders:', err);
            // Don't set error state for orders, as it's optional data
            setOrders([]); // Set empty array as fallback
        }
    };

    // Fetch farmer's reviews
    const fetchReviews = async () => {
        if (!securityVerified) return;
        
        try {
            setReviewsLoading(true);
            const token = localStorage.getItem('token');
            const currentFarmerId = user?.id || user?._id;

            if (!token || !currentFarmerId) {
                console.log('No token or farmer ID found for reviews fetch');
                setReviewsLoading(false);
                return;
            }

            console.log('🚀 Fetching reviews for farmer ID:', currentFarmerId);

            // Fetch reviews for this farmer - using same endpoint as FarmerReviews.jsx
            const response = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'}/api/reviews/target/farmer/${currentFarmerId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            
            console.log('📊 Reviews API response:', response.data);
            
            const reviewsList = response.data.list || response.data || [];
            console.log('✅ Parsed reviews list:', reviewsList);
            
            setReviews(reviewsList);
            
        } catch (err) {
            console.error('❌ Error fetching reviews:', err);
            if (err.response) {
                console.error('Response data:', err.response.data);
                console.error('Response status:', err.response.status);
            }
            // Don't set error state for reviews, as it's optional data
            setReviews([]); // Set empty array as fallback
        } finally {
            setReviewsLoading(false);
        }
    };

    // Manual refresh function
    const handleRefreshData = async () => {
        await fetchEnvironmentalData();
        await fetchOrders();
        await fetchReviews();
    };

    // Calculate statistics
    const totalCrops = crops.length;
    const totalQuantity = crops.reduce((sum, crop) => sum + (crop.quantity_kg || crop.quantity || 0), 0);
    const totalValue = crops.reduce((sum, crop) => sum + ((crop.quantity_kg || crop.quantity || 0) * (crop.price_per_kg || crop.price || 0)), 0);

    // Calculate sales statistics from orders
    const completedOrders = orders.filter(order => 
        order.status === 'Delivered' || order.status === 'Completed'
    );
    
    // Calculate total crops sold (quantity in kg)
    const totalCropsSold = completedOrders.reduce((total, order) => {
        return total + (order.orderedItems || []).reduce((orderTotal, item) => {
            return orderTotal + (item.quantity || 0);
        }, 0);
    }, 0);

    // Calculate total amount earned
    const totalEarnings = completedOrders.reduce((total, order) => {
        return total + (order.orderedItems || []).reduce((orderTotal, item) => {
            const price = item.cropDetails?.price || item.crop?.price || item.price || 0;
            const quantity = item.quantity || 0;
            return orderTotal + (price * quantity);
        }, 0);
    }, 0);

    // Calculate review statistics
    const totalReviews = reviews.length;
    const averageRating = reviews.length > 0 
        ? (reviews.reduce((sum, review) => {
            const rating = Number(review.rating) || 0;
            console.log('Processing review rating:', rating, 'from review:', review);
            return sum + rating;
        }, 0) / reviews.length).toFixed(1)
        : 0;

    console.log('📈 Review Stats - Total:', totalReviews, 'Average:', averageRating);

    // Report Generation Functions
    const generateReport = async (type, date) => {
        setReportLoading(true);
        try {
            const reportData = calculateReportData(type, date);
            setReportData(reportData);
        } catch (error) {
            console.error('Error generating report:', error);
            setError('Failed to generate report');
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
        } else if (type === 'yearly') {
            startDate.setMonth(0, 1);
            endDate.setMonth(11, 31);
        }

        // Filter orders within date range
        const periodOrders = orders.filter(order => {
            const orderDate = new Date(order.createdAt || order.orderDate || order.date);
            return orderDate >= startDate && orderDate <= endDate;
        });

        // Filter reviews within date range
        const periodReviews = reviews.filter(review => {
            const reviewDate = new Date(review.createdAt || review.date);
            return reviewDate >= startDate && reviewDate <= endDate;
        });

        // Calculate period-specific metrics
        const periodCompletedOrders = periodOrders.filter(order => 
            order.status === 'Delivered' || order.status === 'Completed'
        );

        const periodCropsSold = periodCompletedOrders.reduce((total, order) => {
            return total + (order.orderedItems || []).reduce((orderTotal, item) => {
                return orderTotal + (item.quantity || 0);
            }, 0);
        }, 0);

        const periodEarnings = periodCompletedOrders.reduce((total, order) => {
            return total + (order.orderedItems || []).reduce((orderTotal, item) => {
                const price = item.cropDetails?.price || item.crop?.price || item.price || 0;
                const quantity = item.quantity || 0;
                return orderTotal + (price * quantity);
            }, 0);
        }, 0);

        const periodAverageRating = periodReviews.length > 0 
            ? (periodReviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0) / periodReviews.length).toFixed(1)
            : 0;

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
            const orderDate = new Date(order.createdAt || order.orderDate || order.date);
            return orderDate >= previousStartDate && orderDate <= previousEndDate;
        });

        const previousEarnings = previousOrders
            .filter(order => order.status === 'Delivered' || order.status === 'Completed')
            .reduce((total, order) => {
                return total + (order.orderedItems || []).reduce((orderTotal, item) => {
                    const price = item.cropDetails?.price || item.crop?.price || item.price || 0;
                    const quantity = item.quantity || 0;
                    return orderTotal + (price * quantity);
                }, 0);
            }, 0);

        const earningsGrowth = previousEarnings > 0 
            ? (((periodEarnings - previousEarnings) / previousEarnings) * 100).toFixed(1)
            : 0;

        // Generate daily/monthly breakdown for charts
        const breakdown = generatePeriodBreakdown(type, startDate, endDate, periodOrders);

        return {
            period: type,
            startDate: startDate.toLocaleDateString(),
            endDate: endDate.toLocaleDateString(),
            totalOrders: periodOrders.length,
            completedOrders: periodCompletedOrders.length,
            cropsSold: periodCropsSold,
            earnings: periodEarnings,
            reviews: periodReviews.length,
            averageRating: periodAverageRating,
            earningsGrowth: earningsGrowth,
            breakdown: breakdown,
            summary: {
                bestSellingCrop: getBestSellingCrop(periodCompletedOrders),
                topCustomerLocation: getTopCustomerLocation(periodCompletedOrders),
                averageOrderValue: periodCompletedOrders.length > 0 
                    ? (periodEarnings / periodCompletedOrders.length).toFixed(2) 
                    : 0,
                customerSatisfaction: periodAverageRating >= 4 ? 'Excellent' : 
                                    periodAverageRating >= 3 ? 'Good' : 
                                    periodAverageRating >= 2 ? 'Fair' : 'Needs Improvement'
            }
        };
    };

    const generatePeriodBreakdown = (type, startDate, endDate, orders) => {
        const breakdown = [];
        const current = new Date(startDate);

        while (current <= endDate) {
            const periodStart = new Date(current);
            const periodEnd = new Date(current);

            if (type === 'monthly') {
                // Daily breakdown for monthly reports
                periodEnd.setDate(periodEnd.getDate() + 1);
            } else {
                // Monthly breakdown for yearly reports
                periodEnd.setMonth(periodEnd.getMonth() + 1);
                periodEnd.setDate(0);
            }

            const periodOrders = orders.filter(order => {
                const orderDate = new Date(order.createdAt || order.orderDate || order.date);
                return orderDate >= periodStart && orderDate < periodEnd;
            });

            const periodEarnings = periodOrders
                .filter(order => order.status === 'Delivered' || order.status === 'Completed')
                .reduce((total, order) => {
                    return total + (order.orderedItems || []).reduce((orderTotal, item) => {
                        const price = item.cropDetails?.price || item.crop?.price || item.price || 0;
                        const quantity = item.quantity || 0;
                        return orderTotal + (price * quantity);
                    }, 0);
                }, 0);

            breakdown.push({
                date: periodStart.toLocaleDateString(),
                label: type === 'monthly' 
                    ? periodStart.toLocaleDateString('en-US', { day: 'numeric' })
                    : periodStart.toLocaleDateString('en-US', { month: 'short' }),
                orders: periodOrders.length,
                earnings: periodEarnings
            });

            if (type === 'monthly') {
                current.setDate(current.getDate() + 1);
            } else {
                current.setMonth(current.getMonth() + 1);
            }
        }

        return breakdown;
    };

    const getBestSellingCrop = (orders) => {
        const cropSales = {};
        
        orders.forEach(order => {
            (order.orderedItems || []).forEach(item => {
                const cropName = item.cropDetails?.crop_name || item.crop?.name || item.name || 'Unknown';
                const quantity = item.quantity || 0;
                cropSales[cropName] = (cropSales[cropName] || 0) + quantity;
            });
        });

        const bestSelling = Object.entries(cropSales).sort((a, b) => b[1] - a[1])[0];
        return bestSelling ? { name: bestSelling[0], quantity: bestSelling[1] } : { name: 'None', quantity: 0 };
    };

    const getTopCustomerLocation = (orders) => {
        const locationCounts = {};
        
        orders.forEach(order => {
            const location = order.buyerDetails?.location || order.location || 'Unknown';
            locationCounts[location] = (locationCounts[location] || 0) + 1;
        });

        const topLocation = Object.entries(locationCounts).sort((a, b) => b[1] - a[1])[0];
        return topLocation ? topLocation[0] : 'Unknown';
    };

    const exportReportToPDF = () => {
        if (!reportData) {
            alert('Please generate a report first before exporting to PDF.');
            return;
        }

        // Validate required data
        if (!reportData.breakdown || !Array.isArray(reportData.breakdown)) {
            alert('Report data is incomplete. Please regenerate the report first.');
            return;
        }

        try {
            const pdf = new jsPDF();
            const farmName = user?.name || user?.fullName || 'Farmer';
            const completionRate = reportData.totalOrders > 0 
                ? ((reportData.completedOrders / reportData.totalOrders) * 100).toFixed(1)
                : '0';

            let yPosition = 30;
            const margin = 20;
            const pageWidth = pdf.internal.pageSize.width;
            const pageHeight = pdf.internal.pageSize.height;

            // Beautiful Header with gradient effect
            pdf.setFillColor(34, 197, 94); // Green
            pdf.rect(0, 0, pageWidth, 50, 'F');
            
            // Add a subtle second color
            pdf.setFillColor(16, 185, 129); // Lighter green
            pdf.rect(0, 35, pageWidth, 15, 'F');
            
            pdf.setTextColor(255, 255, 255);
            pdf.setFontSize(24);
            pdf.setFont('helvetica', 'bold');
            pdf.text('SmartAgri Farm Report', pageWidth / 2, 25, { align: 'center' });
            
            pdf.setFontSize(12);
            pdf.setFont('helvetica', 'normal');
            pdf.text('Professional Farm Analysis Report', pageWidth / 2, 42, { align: 'center' });

            // Reset colors and position
            pdf.setTextColor(0, 0, 0);
            yPosition = 70;

            // Farm Information Card
            pdf.setFillColor(248, 250, 252); // Light gray background
            pdf.roundedRect(margin, yPosition, pageWidth - (2 * margin), 45, 3, 3, 'F');
            
            yPosition += 10;
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(34, 197, 94);
            pdf.text('Farm Information', margin + 10, yPosition);
            
            pdf.setTextColor(0, 0, 0);
            pdf.setFontSize(11);
            pdf.setFont('helvetica', 'normal');
            yPosition += 12;
            pdf.text('Farm Owner: ' + farmName, margin + 10, yPosition);
            yPosition += 8;
            pdf.text('Report Period: ' + reportData.startDate + ' to ' + reportData.endDate, margin + 10, yPosition);
            yPosition += 8;
            pdf.text('Report Type: ' + reportData.period.charAt(0).toUpperCase() + reportData.period.slice(1), margin + 10, yPosition);
            yPosition += 8;
            pdf.text('Generated: ' + new Date().toLocaleString(), margin + 10, yPosition);
            yPosition += 25;

            // Performance Summary Section
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(59, 130, 246); // Blue
            pdf.text('Performance Summary', margin, yPosition);
            yPosition += 15;

            // Create beautiful metric cards without emojis
            const metrics = [
                { label: 'Total Orders', value: reportData.totalOrders.toString() },
                { label: 'Completed Orders', value: reportData.completedOrders.toString() },
                { label: 'Completion Rate', value: completionRate + '%' },
                { label: 'Crops Sold', value: reportData.cropsSold + ' kg' },
                { label: 'Total Earnings', value: 'Rs. ' + reportData.earnings.toFixed(2) },
                { label: 'Revenue Growth', value: (reportData.earningsGrowth >= 0 ? '+' : '') + reportData.earningsGrowth + '%' },
                { label: 'Average Rating', value: reportData.averageRating + '/5.0' },
                { label: 'Total Reviews', value: reportData.reviews.toString() },
                { label: 'Best Selling Crop', value: reportData.summary.bestSellingCrop.name },
                { label: 'Top Location', value: reportData.summary.topCustomerLocation }
            ];

            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(0, 0, 0);

            let currentX = margin;
            let currentY = yPosition;
            const cardWidth = (pageWidth - (3 * margin)) / 2;
            const cardHeight = 15;

            metrics.forEach((metric, index) => {
                if (index % 2 === 0 && index > 0) {
                    currentY += cardHeight + 5;
                    currentX = margin;
                }

                // Metric card background
                pdf.setFillColor(250, 250, 250);
                pdf.roundedRect(currentX, currentY, cardWidth, cardHeight, 2, 2, 'F');
                
                // Metric content
                pdf.setFont('helvetica', 'bold');
                pdf.text(metric.label + ':', currentX + 5, currentY + 6);
                pdf.setFont('helvetica', 'normal');
                pdf.text(metric.value, currentX + 5, currentY + 11);

                currentX = index % 2 === 0 ? margin + cardWidth + 10 : margin;
            });

            yPosition = currentY + cardHeight + 20;

            // Check if we need a new page
            if (yPosition > pageHeight - 100) {
                pdf.addPage();
                yPosition = 30;
            }

            // Performance Breakdown Section
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(168, 85, 247); // Purple
            pdf.text('Performance Breakdown', margin, yPosition);
            yPosition += 15;

            // Create a simple list format instead of table
            pdf.setFontSize(12);
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(0, 0, 0);
            pdf.text('Period', margin + 20, yPosition);
            pdf.text('Orders', margin + 80, yPosition);
            pdf.text('Revenue (Rs)', margin + 130, yPosition);
            yPosition += 3;

            // Add underline
            pdf.setLineWidth(0.5);
            pdf.line(margin, yPosition, pageWidth - margin, yPosition);
            yPosition += 10;

            pdf.setFontSize(10);
            pdf.setFont('helvetica', 'normal');

            reportData.breakdown.forEach((item, index) => {
                const periodLabel = (reportType === 'monthly' ? 'Day ' : 'Month ') + (index + 1);
                pdf.text(periodLabel, margin + 20, yPosition);
                pdf.text(item.orders.toString(), margin + 80, yPosition);
                pdf.text('Rs. ' + item.earnings.toFixed(2), margin + 130, yPosition);
                yPosition += 8;

                // Check if we need a new page
                if (yPosition > pageHeight - 50) {
                    pdf.addPage();
                    yPosition = 30;
                }
            });

            yPosition += 10;

            // Check if we need a new page for recommendations
            if (yPosition > pageHeight - 80) {
                pdf.addPage();
                yPosition = 30;
            }

            // Smart Recommendations Section
            pdf.setFontSize(16);
            pdf.setFont('helvetica', 'bold');
            pdf.setTextColor(236, 72, 153); // Pink
            pdf.text('Smart Recommendations', margin, yPosition);
            yPosition += 15;

            pdf.setFontSize(11);
            pdf.setFont('helvetica', 'normal');
            pdf.setTextColor(0, 0, 0);

            if (reportData.earningsGrowth > 10) {
                pdf.setFillColor(220, 252, 231); // Light green
                pdf.roundedRect(margin, yPosition, pageWidth - (2 * margin), 35, 3, 3, 'F');
                yPosition += 8;
                pdf.setFont('helvetica', 'bold');
                pdf.setTextColor(34, 197, 94);
                pdf.text('Excellent Performance!', margin + 10, yPosition);
                pdf.setFont('helvetica', 'normal');
                pdf.setTextColor(0, 0, 0);
                yPosition += 8;
                pdf.text('- Consider expanding production capacity', margin + 15, yPosition);
                yPosition += 6;
                pdf.text('- Explore new market opportunities', margin + 15, yPosition);
                yPosition += 6;
                pdf.text('- Invest in quality improvements', margin + 15, yPosition);
                yPosition += 15;
            }

            if (reportData.earningsGrowth < 0) {
                pdf.setFillColor(254, 226, 226); // Light red
                pdf.roundedRect(margin, yPosition, pageWidth - (2 * margin), 35, 3, 3, 'F');
                yPosition += 8;
                pdf.setFont('helvetica', 'bold');
                pdf.setTextColor(239, 68, 68);
                pdf.text('Revenue Improvement Needed', margin + 10, yPosition);
                pdf.setFont('helvetica', 'normal');
                pdf.setTextColor(0, 0, 0);
                yPosition += 8;
                pdf.text('- Analyze market demand patterns', margin + 15, yPosition);
                yPosition += 6;
                pdf.text('- Diversify crop portfolio', margin + 15, yPosition);
                yPosition += 6;
                pdf.text('- Improve marketing strategies', margin + 15, yPosition);
                yPosition += 15;
            }

            if (reportData.averageRating < 4) {
                pdf.setFillColor(255, 237, 213); // Light orange
                pdf.roundedRect(margin, yPosition, pageWidth - (2 * margin), 35, 3, 3, 'F');
                yPosition += 8;
                pdf.setFont('helvetica', 'bold');
                pdf.setTextColor(249, 115, 22);
                pdf.text('Quality Enhancement Focus', margin + 10, yPosition);
                pdf.setFont('helvetica', 'normal');
                pdf.setTextColor(0, 0, 0);
                yPosition += 8;
                pdf.text('- Focus on crop quality improvements', margin + 15, yPosition);
                yPosition += 6;
                pdf.text('- Enhance packaging and delivery', margin + 15, yPosition);
                yPosition += 6;
                pdf.text('- Collect customer feedback regularly', margin + 15, yPosition);
                yPosition += 15;
            }

            // Footer
            const pageCount = pdf.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                pdf.setPage(i);
                
                // Footer background
                pdf.setFillColor(243, 244, 246);
                pdf.rect(0, pageHeight - 20, pageWidth, 20, 'F');
                
                pdf.setFontSize(9);
                pdf.setFont('helvetica', 'normal');
                pdf.setTextColor(107, 114, 128);
                
                pdf.text('SmartAgri Farm Management System', margin, pageHeight - 8);
                pdf.text('Generated on ' + new Date().toLocaleDateString(), pageWidth / 2, pageHeight - 8, { align: 'center' });
                pdf.text('Page ' + i + ' of ' + pageCount, pageWidth - margin, pageHeight - 8, { align: 'right' });
            }

            // Save the PDF
            const fileName = 'SmartAgri-Beautiful-Report-' + reportData.period + '-' + new Date().toISOString().split('T')[0] + '.pdf';
            pdf.save(fileName);
            
            alert('Beautiful PDF report generated successfully!');
            
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert(`Error generating PDF: ${error.message}`);
        }
    };

    // Simple fallback PDF generation
    const exportSimplePDF = () => {
        const pdf = new jsPDF();
        const farmName = user?.name || user?.fullName || 'Farmer';
        
        // Simple title
        pdf.setFontSize(16);
        pdf.text('SmartAgri Farm Report', 20, 30);
        
        pdf.setFontSize(12);
        pdf.text(`Farm Owner: ${farmName}`, 20, 50);
        pdf.text(`Report Period: ${reportData.startDate} to ${reportData.endDate}`, 20, 60);
        pdf.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 70);
        
        // Summary data
        pdf.text('SUMMARY:', 20, 90);
        pdf.text(`Total Orders: ${reportData.totalOrders}`, 20, 100);
        pdf.text(`Completed Orders: ${reportData.completedOrders}`, 20, 110);
        pdf.text(`Crops Sold: ${reportData.cropsSold} kg`, 20, 120);
        pdf.text(`Total Earnings: Rs. ${reportData.earnings.toFixed(2)}`, 20, 130);
        pdf.text(`Average Rating: ${reportData.averageRating}/5`, 20, 140);
        pdf.text(`Best Selling Crop: ${reportData.summary.bestSellingCrop.name}`, 20, 150);
        
        // Performance data
        pdf.text('PERFORMANCE:', 20, 170);
        pdf.text(`Revenue Growth: ${reportData.earningsGrowth}%`, 20, 180);
        pdf.text(`Customer Satisfaction: ${reportData.summary.customerSatisfaction}`, 20, 190);
        pdf.text(`Top Location: ${reportData.summary.topCustomerLocation}`, 20, 200);
        
        // Save simple PDF
        const fileName = `SmartAgri-Simple-Report-${reportData.period}-${new Date().toISOString().split('T')[0]}.pdf`;
        pdf.save(fileName);
        alert('Simple PDF report generated successfully!');
    };

    // Test basic jsPDF functionality
    const testBasicPDF = () => {
        try {
            const pdf = new jsPDF();
            pdf.text('jsPDF AutoTable Test', 20, 20);
            pdf.text('Testing if autoTable plugin is working...', 20, 30);
            
            // Test autoTable functionality
            const testData = [
                ['Test', 'Result'],
                ['jsPDF', 'Working'],
                ['AutoTable', typeof pdf.autoTable === 'function' ? 'Working' : 'Not Working'],
                ['Generated', new Date().toLocaleTimeString()]
            ];

            pdf.autoTable({
                startY: 50,
                head: [testData[0]],
                body: testData.slice(1),
                theme: 'grid',
                headStyles: { 
                    fillColor: [34, 197, 94],
                    textColor: [255, 255, 255],
                    fontStyle: 'bold'
                }
            });

            pdf.save('autoTable-test.pdf');
            alert('AutoTable test completed! Check your downloads.');
        } catch (error) {
            console.error('AutoTable test failed:', error);
            alert(`AutoTable test failed: ${error.message}`);
        }
    };

    const exportReportToCSV = () => {
        if (!reportData || !reportData.breakdown) return;

        const farmName = user?.name || user?.fullName || 'Farmer';
        const completionRate = reportData.totalOrders > 0 
            ? ((reportData.completedOrders / reportData.totalOrders) * 100).toFixed(1)
            : '0';

        // Create comprehensive CSV content
        const csvContent = [
            // Header Information
            ['SmartAgri Farm Report - CSV Export'],
            [''],
            ['Farm Owner', farmName],
            ['Report Type', reportData.period.charAt(0).toUpperCase() + reportData.period.slice(1)],
            ['Report Period', `${reportData.startDate} to ${reportData.endDate}`],
            ['Generated On', new Date().toLocaleString()],
            [''],
            
            // Executive Summary
            ['EXECUTIVE SUMMARY'],
            ['Metric', 'Value'],
            ['Total Orders Received', reportData.totalOrders],
            ['Successfully Completed Orders', reportData.completedOrders],
            ['Order Completion Rate (%)', completionRate],
            ['Total Crops Sold (kg)', reportData.cropsSold],
            ['Total Revenue Generated (Rs)', reportData.earnings.toFixed(2)],
            ['Average Order Value (Rs)', reportData.summary.averageOrderValue],
            ['Revenue Growth (%)', reportData.earningsGrowth],
            ['Best Selling Crop', reportData.summary.bestSellingCrop.name],
            ['Best Selling Crop Quantity (kg)', reportData.summary.bestSellingCrop.quantity],
            ['Top Customer Location', reportData.summary.topCustomerLocation],
            ['Total Customer Reviews', reportData.reviews],
            ['Average Rating', reportData.averageRating],
            ['Customer Satisfaction Level', reportData.summary.customerSatisfaction],
            [''],
            
            // Detailed Breakdown
            ['DETAILED BREAKDOWN'],
            ['Period', 'Label', 'Date', 'Orders', 'Earnings (Rs)'],
            ...reportData.breakdown.map((item, index) => [
                `${reportType === 'monthly' ? 'Day' : 'Month'} ${index + 1}`,
                item.label,
                item.date,
                item.orders,
                item.earnings.toFixed(2)
            ])
        ];

        // Convert to CSV format
        const csvString = csvContent.map(row => {
            if (Array.isArray(row)) {
                return row.map(cell => {
                    // Handle cells that might contain commas or quotes
                    const cellString = String(cell);
                    if (cellString.includes(',') || cellString.includes('"') || cellString.includes('\n')) {
                        return `"${cellString.replace(/"/g, '""')}"`;
                    }
                    return cellString;
                }).join(',');
            }
            return row;
        }).join('\n');

        const element = document.createElement('a');
        const file = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        element.href = URL.createObjectURL(file);
        element.download = `SmartAgri-Farm-Report-${reportData.period}-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    };

    // pH Chart Configuration
    const getPhChartLabels = () => {
        const labels = [];
        const today = new Date();
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }));
        }
        return labels;
    };

    const phChartData = {
        labels: getPhChartLabels(),
        datasets: [
            {
                label: 'Soil pH Level',
                data: phData.history,
                borderColor: 'rgb(34, 197, 94)',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                tension: 0.4,
                fill: true,
            },
            {
                label: 'Optimal Min',
                data: Array(7).fill(phData.optimal.min),
                borderColor: 'rgb(239, 68, 68)',
                borderDash: [5, 5],
                pointRadius: 0,
            },
            {
                label: 'Optimal Max',
                data: Array(7).fill(phData.optimal.max),
                borderColor: 'rgb(239, 68, 68)',
                borderDash: [5, 5],
                pointRadius: 0,
            }
        ]
    };

    const phChartOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: 'Soil pH Monitoring (Last 7 Days)',
            },
        },
        scales: {
            y: {
                min: 5.5,
                max: 8.0,
                title: {
                    display: true,
                    text: 'pH Level'
                }
            }
        },
    };

    // Inventory vs Sales Chart
    const cropDistributionData = {
        labels: ['Total Available', 'Crops Sold'],
        datasets: [
            {
                data: [totalQuantity, totalCropsSold],
                backgroundColor: [
                    '#10B981', // Green for available
                    '#3B82F6'  // Blue for sold
                ],
                borderColor: [
                    '#059669',
                    '#2563EB'
                ],
                borderWidth: 2
            }
        ]
    };

    // Report Chart Configuration
    const getReportChartData = () => {
        if (!reportData || !reportData.breakdown) return null;

        return {
            labels: reportData.breakdown.map(item => item.label),
            datasets: [
                {
                    label: 'Orders',
                    data: reportData.breakdown.map(item => item.orders),
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    yAxisID: 'y',
                },
                {
                    label: 'Earnings (Rs)',
                    data: reportData.breakdown.map(item => item.earnings),
                    borderColor: 'rgb(34, 197, 94)',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    yAxisID: 'y1',
                }
            ]
        };
    };

    const reportChartOptions = {
        responsive: true,
        interaction: {
            mode: 'index',
            intersect: false,
        },
        plugins: {
            legend: {
                position: 'top',
            },
            title: {
                display: true,
                text: reportData ? `${reportData.period.charAt(0).toUpperCase() + reportData.period.slice(1)} Performance Overview` : 'Performance Overview',
            },
        },
        scales: {
            x: {
                display: true,
                title: {
                    display: true,
                    text: reportType === 'monthly' ? 'Days' : 'Months'
                }
            },
            y: {
                type: 'linear',
                display: true,
                position: 'left',
                title: {
                    display: true,
                    text: 'Number of Orders'
                }
            },
            y1: {
                type: 'linear',
                display: true,
                position: 'right',
                title: {
                    display: true,
                    text: 'Earnings (Rs)'
                },
                grid: {
                    drawOnChartArea: false,
                },
            },
        },
    };

    // Security Protection Component
    const SecurityOverlay = () => (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-8 rounded-lg shadow-xl max-w-md">
                <div className="text-center">
                    <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold mb-4">Authentication Required</h2>
                    <p className="text-gray-600 mb-6">
                        Please log in to view your farm data securely.
                    </p>
                    <button 
                        onClick={() => window.location.href = '/login'}
                        className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
                    >
                        Login
                    </button>
                </div>
            </div>
        </div>
    );

    if (!securityVerified) {
        return <SecurityOverlay />;
    }

    if (loading) {
        return (
            <div className="bg-gray-100 min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
                    <p className="mt-4 text-gray-600">Loading your farm data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gray-100 min-h-screen p-6">
            {/* Header Section with Security Features */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800 mb-2">Farm Overview</h1>
                        <p className="text-gray-600">Welcome back, {user?.name || user?.fullName || 'Farmer'}</p>
                        <div className="flex items-center mt-2 text-sm text-gray-500">
                            <span>Location: {weatherData.location}</span>
                            {weatherData.lastUpdated && (
                                <span className="ml-4">
                                    Last updated: {new Date(weatherData.lastUpdated).toLocaleTimeString()}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center text-green-600">
                            <Shield className="w-5 h-5 mr-2" />
                            <span className="text-sm font-medium">Secure Connection</span>
                        </div>
                        <button
                            onClick={handleRefreshData}
                            disabled={environmentalLoading}
                            className="flex items-center bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-2 rounded disabled:opacity-50"
                        >
                            <RefreshCw className={`w-4 h-4 mr-2 ${environmentalLoading ? 'animate-spin' : ''}`} />
                            Refresh Data
                        </button>
                        <button
                            onClick={() => setShowSensitiveData(!showSensitiveData)}
                            className="flex items-center bg-gray-200 hover:bg-gray-300 px-3 py-2 rounded"
                        >
                            {showSensitiveData ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
                            {showSensitiveData ? 'Hide' : 'Show'} Financial Data
                        </button>
                    </div>
                </div>
            </div>

            {/* Smart Alert System */}
            <div className="space-y-4 mb-6">
                {/* pH Alerts */}
                {phData.current < phData.optimal.min || phData.current > phData.optimal.max ? (
                    <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg">
                        <div className="flex">
                            <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5" />
                            <div className="ml-3">
                                <h4 className="text-sm font-medium text-red-800">pH Alert - Action Required</h4>
                                <p className="text-sm text-red-700 mt-1">
                                    Soil pH ({phData.current}) is outside optimal range ({phData.optimal.min} - {phData.optimal.max})
                                </p>
                                <div className="mt-2">
                                    <button 
                                        onClick={() => navigate('/farmer/sensors')}
                                        className="text-xs bg-red-100 hover:bg-red-200 text-red-800 px-2 py-1 rounded"
                                    >
                                        Update pH
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded-r-lg">
                        <div className="flex">
                            <Activity className="w-5 h-5 text-green-400 mt-0.5" />
                            <div className="ml-3">
                                <h4 className="text-sm font-medium text-green-800">pH Status - Optimal</h4>
                                <p className="text-sm text-green-700 mt-1">
                                    Soil conditions are optimal for your crops (pH: {phData.current})
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Temperature Alerts */}
                {weatherData.temperature > 35 ? (
                    <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded-r-lg">
                        <div className="flex">
                            <Thermometer className="w-5 h-5 text-orange-400 mt-0.5" />
                            <div className="ml-3">
                                <h4 className="text-sm font-medium text-orange-800">High Temperature Warning</h4>
                                <p className="text-sm text-orange-700 mt-1">
                                    Temperature ({weatherData.temperature}°C) is very high. Consider providing shade for sensitive crops.
                                </p>
                            </div>
                        </div>
                    </div>
                ) : weatherData.temperature < 10 ? (
                    <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-lg">
                        <div className="flex">
                            <Thermometer className="w-5 h-5 text-blue-400 mt-0.5" />
                            <div className="ml-3">
                                <h4 className="text-sm font-medium text-blue-800">Low Temperature Alert</h4>
                                <p className="text-sm text-blue-700 mt-1">
                                    Temperature ({weatherData.temperature}°C) is low. Protect sensitive crops from cold.
                                </p>
                            </div>
                        </div>
                    </div>
                ) : null}

                {/* Moisture Alerts */}
                {weatherData.soilMoisture < 30 ? (
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-r-lg">
                        <div className="flex">
                            <Droplets className="w-5 h-5 text-yellow-400 mt-0.5" />
                            <div className="ml-3">
                                <h4 className="text-sm font-medium text-yellow-800">Low Soil Moisture</h4>
                                <p className="text-sm text-yellow-700 mt-1">
                                    Soil moisture ({weatherData.soilMoisture}%) is low. Consider irrigation for your crops.
                                </p>
                            </div>
                        </div>
                    </div>
                ) : null}

                {/* Weather Forecast Info */}
                <div className="bg-gray-50 border-l-4 border-gray-400 p-4 rounded-r-lg">
                    <div className="flex">
                        <Sun className="w-5 h-5 text-gray-400 mt-0.5" />
                        <div className="ml-3">
                            <h4 className="text-sm font-medium text-gray-800">Current Weather</h4>
                            <p className="text-sm text-gray-700 mt-1">
                                {weatherData.forecast}, {weatherData.temperature}°C | Humidity: {weatherData.humidity}%
                                {weatherData.location && ` | Location: ${weatherData.location}`}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Statistics Cards - Organized in two clear rows */}
            <div className="space-y-6 mb-6">
                {/* First Row - Inventory & Financial Overview */}
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <Package className="w-5 h-5 mr-2 text-blue-500" />
                        Inventory & Financial Overview
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                        {/* 1. Total Crops - Starting point */}
                        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-md">
                            <div className="flex items-center">
                                <Package className="w-6 h-6 lg:w-8 lg:h-8 text-blue-500" />
                                <div className="ml-3 lg:ml-4">
                                    <p className="text-xs lg:text-sm font-medium text-gray-600">Total Crops</p>
                                    <p className="text-lg lg:text-2xl font-bold text-gray-900">{totalCrops}</p>
                                </div>
                            </div>
                        </div>

                        {/* 2. Total Available - Current inventory */}
                        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-md">
                            <div className="flex items-center">
                                <Leaf className="w-6 h-6 lg:w-8 lg:h-8 text-orange-500" />
                                <div className="ml-3 lg:ml-4">
                                    <p className="text-xs lg:text-sm font-medium text-gray-600">Total Available</p>
                                    <p className="text-lg lg:text-2xl font-bold text-gray-900">{totalQuantity.toFixed(1)} kg</p>
                                </div>
                            </div>
                        </div>

                        {/* 3. Potential Value - Value of available crops */}
                        <div className="bg-white p-4 lg:p-6 rounded-lg shadow-md">
                            <div className="flex items-center">
                                <DollarSign className="w-6 h-6 lg:w-8 lg:h-8 text-purple-500" />
                                <div className="ml-3 lg:ml-4">
                                    <p className="text-xs lg:text-sm font-medium text-gray-600">Potential Value</p>
                                    <p className="text-lg lg:text-2xl font-bold text-gray-900">
                                        {showSensitiveData ? `Rs. ${totalValue.toFixed(2)}` : '****'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* 4. Crops Sold - Sales volume */}
                        <div className="bg-gradient-to-br from-indigo-50 to-white p-4 lg:p-6 rounded-lg shadow-md border-l-4 border-indigo-500">
                            <div className="flex items-center">
                                <ShoppingBag className="w-6 h-6 lg:w-8 lg:h-8 text-indigo-500" />
                                <div className="ml-3 lg:ml-4">
                                    <p className="text-xs lg:text-sm font-medium text-gray-600">Crops Sold</p>
                                    <p className="text-lg lg:text-2xl font-bold text-gray-900">{totalCropsSold.toFixed(1)} kg</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Second Row - Sales Performance & Customer Feedback */}
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <Activity className="w-5 h-5 mr-2 text-green-500" />
                        Sales Performance & Customer Feedback
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                        {/* 5. Total Earnings - Revenue generated */}
                        <div className="bg-gradient-to-br from-emerald-50 to-white p-4 lg:p-6 rounded-lg shadow-md border-l-4 border-emerald-500">
                            <div className="flex items-center">
                                <Banknote className="w-6 h-6 lg:w-8 lg:h-8 text-emerald-500" />
                                <div className="ml-3 lg:ml-4">
                                    <p className="text-xs lg:text-sm font-medium text-gray-600">Total Earnings</p>
                                    <p className="text-lg lg:text-2xl font-bold text-gray-900">
                                        {showSensitiveData ? `Rs. ${totalEarnings.toFixed(2)}` : '****'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* 6. Completed Orders - Order fulfillment */}
                        <div className="bg-gradient-to-br from-cyan-50 to-white p-4 lg:p-6 rounded-lg shadow-md border-l-4 border-cyan-500">
                            <div className="flex items-center">
                                <Activity className="w-6 h-6 lg:w-8 lg:h-8 text-cyan-500" />
                                <div className="ml-3 lg:ml-4">
                                    <p className="text-xs lg:text-sm font-medium text-gray-600">Completed Orders</p>
                                    <p className="text-lg lg:text-2xl font-bold text-gray-900">{completedOrders.length}</p>
                                </div>
                            </div>
                        </div>

                        {/* 7. Total Reviews - Customer feedback count */}
                        <div className="bg-gradient-to-br from-yellow-50 to-white p-4 lg:p-6 rounded-lg shadow-md border-l-4 border-yellow-500">
                            <div className="flex items-center">
                                <MessageSquare className="w-6 h-6 lg:w-8 lg:h-8 text-yellow-500" />
                                <div className="ml-3 lg:ml-4">
                                    <p className="text-xs lg:text-sm font-medium text-gray-600">Total Reviews</p>
                                    <p className="text-lg lg:text-2xl font-bold text-gray-900">
                                        {reviewsLoading ? (
                                            <span className="animate-pulse text-gray-400">Loading...</span>
                                        ) : (
                                            <>
                                                {totalReviews}
                                                {totalReviews > 0 && <span className="text-sm text-gray-500 ml-1">reviews</span>}
                                            </>
                                        )}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* 8. Average Rating - Customer satisfaction */}
                        <div className="bg-gradient-to-br from-amber-50 to-white p-4 lg:p-6 rounded-lg shadow-md border-l-4 border-amber-500">
                            <div className="flex items-center">
                                <Star className="w-6 h-6 lg:w-8 lg:h-8 text-amber-500" />
                                <div className="ml-3 lg:ml-4">
                                    <p className="text-xs lg:text-sm font-medium text-gray-600">Average Rating</p>
                                    <p className="text-lg lg:text-2xl font-bold text-gray-900">
                                        {reviewsLoading ? (
                                            <span className="animate-pulse text-gray-400">Loading...</span>
                                        ) : totalReviews > 0 ? (
                                            <span className="flex items-center">
                                                {averageRating}
                                                <span className="text-amber-400 ml-1">★</span>
                                                <span className="text-sm text-gray-500 ml-1">/ 5</span>
                                            </span>
                                        ) : (
                                            <span className="text-gray-400 text-base">No ratings yet</span>
                                        )}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* pH Chart */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold flex items-center">
                            <Activity className="w-5 h-5 mr-2 text-green-500" />
                            Soil pH Monitoring
                        </h3>
                        <div className="flex items-center space-x-2">
                            <div className={`w-2 h-2 rounded-full ${
                                phData.sensorStatus === 'active' ? 'bg-green-500' : 
                                phData.sensorStatus === 'loading' ? 'bg-yellow-500' : 'bg-red-500'
                            }`}></div>
                            <span className="text-xs text-gray-500">
                                {phData.sensorStatus === 'active' ? 'Sensor Active' : 
                                 phData.sensorStatus === 'loading' ? 'Loading...' : 'Sensor Offline'}
                            </span>
                        </div>
                    </div>
                    {environmentalLoading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
                        </div>
                    ) : (
                        <Line data={phChartData} options={phChartOptions} />
                    )}
                </div>

                {/* Inventory vs Sales Chart */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold flex items-center">
                            <Package className="w-5 h-5 mr-2 text-blue-500" />
                            Inventory vs Sales
                        </h3>
                        <span className="text-xs text-gray-500">
                            {totalQuantity.toFixed(1)} kg available
                        </span>
                    </div>
                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                        </div>
                    ) : totalQuantity > 0 || totalCropsSold > 0 ? (
                        <div className="relative h-64">
                            <Doughnut data={cropDistributionData} options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: {
                                    legend: {
                                        position: 'bottom',
                                    }
                                }
                            }} />
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                            <Package className="w-16 h-16 text-gray-300 mb-4" />
                            <p className="text-lg font-medium">No inventory data available</p>
                            <p className="text-sm">Add crops to see inventory vs sales breakdown</p>
                            <button 
                                onClick={() => navigate('/Farmer/ControllerPriceCrops')}
                                className="mt-4 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                            >
                                Add First Crop
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Environmental Monitoring */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Thermometer className="w-5 h-5 mr-2 text-red-500" />
                    Environmental Conditions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="text-center p-4 bg-red-50 rounded-lg">
                        <Thermometer className="w-8 h-8 text-red-500 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Temperature</p>
                        <p className="text-xl font-bold text-red-600">{weatherData.temperature}°C</p>
                    </div>
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <Droplets className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Humidity</p>
                        <p className="text-xl font-bold text-blue-600">{weatherData.humidity}%</p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                        <Activity className="w-8 h-8 text-green-500 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Soil pH</p>
                        <p className="text-xl font-bold text-green-600">{phData.current}</p>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                        <Droplets className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Soil Moisture</p>
                        <p className="text-xl font-bold text-purple-600">{weatherData.soilMoisture}%</p>
                    </div>
                </div>

                {/* Crop-specific Recommendations */}
                {Object.keys(cropRecommendations).length > 0 && (
                    <div className="mt-6">
                        <h4 className="font-medium text-gray-800 mb-3">Crop-Specific Recommendations</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {Object.entries(cropRecommendations).map(([cropType, recommendation]) => (
                                <div key={cropType} className="bg-gray-50 p-4 rounded-lg">
                                    <h5 className="font-medium text-green-700 mb-2">{cropType}</h5>
                                    <div className="space-y-1 text-sm">
                                        <p>Optimal pH: {recommendation.optimalPh?.min} - {recommendation.optimalPh?.max}</p>
                                        <p>Optimal Temp: {recommendation.optimalTemp?.min}°C - {recommendation.optimalTemp?.max}°C</p>
                                        {recommendation.tips && recommendation.tips.length > 0 && (
                                            <ul className="list-disc list-inside text-gray-600 mt-2">
                                                {recommendation.tips.slice(0, 2).map((tip, index) => (
                                                    <li key={index}>{tip}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <button 
                        onClick={() => navigate('/Farmer/ControllerPriceCrops')}
                        className="flex items-center justify-center p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                    >
                        <Package className="w-6 h-6 text-green-600 mr-3" />
                        <span className="font-medium text-green-800">Add New Crop</span>
                    </button>
                    <button 
                        onClick={() => navigate('/Farmer/Reports')}
                        className="flex items-center justify-center p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                    >
                        <FileText className="w-6 h-6 text-blue-600 mr-3" />
                        <span className="font-medium text-blue-800">View Reports</span>
                    </button>
                    <button 
                        onClick={() => navigate('/farmer/notifications')}
                        className="flex items-center justify-center p-4 bg-yellow-50 hover:bg-yellow-100 rounded-lg transition-colors"
                    >
                        <Bell className="w-6 h-6 text-yellow-600 mr-3" />
                        <span className="font-medium text-yellow-800">View Notifications</span>
                    </button>
                    <button 
                        onClick={() => setShowReportSection(!showReportSection)}
                        className="flex items-center justify-center p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
                    >
                        <BarChart3 className="w-6 h-6 text-purple-600 mr-3" />
                        <span className="font-medium text-purple-800">Generate Reports</span>
                    </button>
                </div>
            </div>

            {/* Report Generation Section */}
            {showReportSection && (
                <div className="bg-white rounded-lg shadow-md p-6 mt-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-semibold flex items-center">
                            <TrendingUp className="w-6 h-6 mr-2 text-purple-600" />
                            Farm Performance Reports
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
                                        setReportDate(new Date(e.target.value, 0, 1));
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
                                title="Download as Beautiful PDF Report"
                            >
                                <Download className="w-4 h-4 mr-2" />
                                Export PDF
                            </button>
                        </div>
                    </div>

                    {/* Report Display */}
                    {reportLoading && (
                        <div className="flex items-center justify-center py-12">
                            <div className="text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
                                <p className="mt-4 text-gray-600">Generating your report...</p>
                            </div>
                        </div>
                    )}

                    {reportData && !reportLoading && (
                        <div className="space-y-6">
                            {/* Report Summary Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="bg-gradient-to-br from-blue-50 to-white p-4 rounded-lg border-l-4 border-blue-500">
                                    <div className="flex items-center">
                                        <Activity className="w-8 h-8 text-blue-600" />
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
                                        <Banknote className="w-8 h-8 text-green-600" />
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Total Earnings</p>
                                            <p className="text-2xl font-bold text-gray-900">
                                                {showSensitiveData ? `Rs. ${reportData.earnings.toFixed(2)}` : '****'}
                                            </p>
                                            <p className={`text-xs ${
                                                reportData.earningsGrowth >= 0 ? 'text-green-600' : 'text-red-600'
                                            }`}>
                                                {reportData.earningsGrowth >= 0 ? '+' : ''}{reportData.earningsGrowth}% growth
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-gradient-to-br from-orange-50 to-white p-4 rounded-lg border-l-4 border-orange-500">
                                    <div className="flex items-center">
                                        <Leaf className="w-8 h-8 text-orange-600" />
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Crops Sold</p>
                                            <p className="text-2xl font-bold text-gray-900">{reportData.cropsSold} kg</p>
                                            <p className="text-xs text-gray-600">
                                                Best: {reportData.summary.bestSellingCrop.name}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-gradient-to-br from-amber-50 to-white p-4 rounded-lg border-l-4 border-amber-500">
                                    <div className="flex items-center">
                                        <Star className="w-8 h-8 text-amber-600" />
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-600">Customer Rating</p>
                                            <p className="text-2xl font-bold text-gray-900 flex items-center">
                                                {reportData.averageRating}
                                                <span className="text-amber-400 ml-1">★</span>
                                            </p>
                                            <p className="text-xs text-gray-600">
                                                {reportData.reviews} reviews
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Report Chart */}
                            {getReportChartData() && (
                                <div className="bg-gray-50 p-6 rounded-lg">
                                    <h4 className="text-lg font-medium mb-4">Performance Trend</h4>
                                    <div className="h-80">
                                        <Line 
                                            data={getReportChartData()} 
                                            options={{
                                                ...reportChartOptions,
                                                maintainAspectRatio: false
                                            }} 
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Report Insights */}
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
                                            <span className="text-gray-600">Average Order Value:</span>
                                            <span className="font-medium">
                                                {showSensitiveData ? `Rs. ${reportData.summary.averageOrderValue}` : '****'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Best Selling Crop:</span>
                                            <span className="font-medium">
                                                {reportData.summary.bestSellingCrop.name} ({reportData.summary.bestSellingCrop.quantity} kg)
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Top Customer Location:</span>
                                            <span className="font-medium">{reportData.summary.topCustomerLocation}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Customer Satisfaction:</span>
                                            <span className={`font-medium ${
                                                reportData.summary.customerSatisfaction === 'Excellent' ? 'text-green-600' :
                                                reportData.summary.customerSatisfaction === 'Good' ? 'text-blue-600' :
                                                reportData.summary.customerSatisfaction === 'Fair' ? 'text-yellow-600' :
                                                'text-red-600'
                                            }`}>
                                                {reportData.summary.customerSatisfaction}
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
                                        {reportData.earningsGrowth > 10 && (
                                            <div className="flex items-start">
                                                <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3"></div>
                                                <p className="text-gray-700">
                                                    Excellent growth! Consider expanding production of your best-selling crops.
                                                </p>
                                            </div>
                                        )}
                                        {reportData.earningsGrowth < 0 && (
                                            <div className="flex items-start">
                                                <div className="w-2 h-2 bg-red-500 rounded-full mt-2 mr-3"></div>
                                                <p className="text-gray-700">
                                                    Revenue declined. Consider diversifying crops or improving marketing.
                                                </p>
                                            </div>
                                        )}
                                        {reportData.averageRating < 4 && (
                                            <div className="flex items-start">
                                                <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 mr-3"></div>
                                                <p className="text-gray-700">
                                                    Focus on improving crop quality to boost customer satisfaction.
                                                </p>
                                            </div>
                                        )}
                                        {reportData.completedOrders / reportData.totalOrders < 0.8 && (
                                            <div className="flex items-start">
                                                <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3"></div>
                                                <p className="text-gray-700">
                                                    Order completion rate could be improved. Review your delivery process.
                                                </p>
                                            </div>
                                        )}
                                        <div className="flex items-start">
                                            <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 mr-3"></div>
                                            <p className="text-gray-700">
                                                Consider seasonal planning based on your {reportData.period} performance patterns.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {!reportData && !reportLoading && (
                        <div className="text-center py-12">
                            <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h4 className="text-lg font-medium text-gray-900 mb-2">No Report Generated</h4>
                            <p className="text-gray-600">Select a report type and period, then click "Generate Report" to view your farm performance data.</p>
                        </div>
                    )}
                </div>
            )}

            {/* Error Handling */}
            {error && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-6">
                    <div className="flex">
                        <AlertTriangle className="w-5 h-5 text-red-400 mr-3" />
                        <div>
                            <h3 className="text-sm font-medium text-red-800">Error Loading Data</h3>
                            <p className="text-sm text-red-700 mt-1">{error}</p>
                            <div className="mt-3">
                                <button 
                                    onClick={handleRefreshData}
                                    className="bg-red-100 hover:bg-red-200 text-red-800 px-3 py-1 rounded text-sm"
                                >
                                    Try Again
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Data Status Footer */}
            <div className="bg-white rounded-lg shadow-md p-4 mt-6">
                <div className="flex justify-between items-center text-sm text-gray-500">
                    <div className="flex items-center space-x-4">
                        <span>Data freshness: {Math.round((new Date() - lastRefresh) / 60000)} minutes ago</span>
                        <div className="flex items-center">
                            <div className={`w-2 h-2 rounded-full mr-2 ${
                                environmentalLoading ? 'bg-yellow-500' : 'bg-green-500'
                            }`}></div>
                            <span>{environmentalLoading ? 'Updating...' : 'Data current'}</span>
                        </div>
                    </div>
                    <div className="text-xs">
                        Next auto-refresh in {5 - Math.floor((new Date() - lastRefresh) / 60000)} minutes
                    </div>
                </div>
            </div>
        </div>
    );
}
