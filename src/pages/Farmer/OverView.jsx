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
    Banknote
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

    // Manual refresh function
    const handleRefreshData = async () => {
        await fetchEnvironmentalData();
        await fetchOrders();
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

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 lg:gap-6 mb-6">
                <div className="bg-white p-4 lg:p-6 rounded-lg shadow-md">
                    <div className="flex items-center">
                        <Package className="w-6 h-6 lg:w-8 lg:h-8 text-blue-500" />
                        <div className="ml-3 lg:ml-4">
                            <p className="text-xs lg:text-sm font-medium text-gray-600">Total Crops</p>
                            <p className="text-lg lg:text-2xl font-bold text-gray-900">{totalCrops}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-4 lg:p-6 rounded-lg shadow-md">
                    <div className="flex items-center">
                        <Leaf className="w-6 h-6 lg:w-8 lg:h-8 text-orange-500" />
                        <div className="ml-3 lg:ml-4">
                            <p className="text-xs lg:text-sm font-medium text-gray-600">Total Available</p>
                            <p className="text-lg lg:text-2xl font-bold text-gray-900">{totalQuantity.toFixed(1)} kg</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-indigo-50 to-white p-4 lg:p-6 rounded-lg shadow-md border-l-4 border-indigo-500">
                    <div className="flex items-center">
                        <ShoppingBag className="w-6 h-6 lg:w-8 lg:h-8 text-indigo-500" />
                        <div className="ml-3 lg:ml-4">
                            <p className="text-xs lg:text-sm font-medium text-gray-600">Crops Sold</p>
                            <p className="text-lg lg:text-2xl font-bold text-gray-900">{totalCropsSold.toFixed(1)} kg</p>
                        </div>
                    </div>
                </div>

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

                <div className="bg-gradient-to-br from-cyan-50 to-white p-4 lg:p-6 rounded-lg shadow-md border-l-4 border-cyan-500">
                    <div className="flex items-center">
                        <Activity className="w-6 h-6 lg:w-8 lg:h-8 text-cyan-500" />
                        <div className="ml-3 lg:ml-4">
                            <p className="text-xs lg:text-sm font-medium text-gray-600">Completed Orders</p>
                            <p className="text-lg lg:text-2xl font-bold text-gray-900">{completedOrders.length}</p>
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button 
                        onClick={() => navigate('/Farmer/ControllerPriceCrops')}
                        className="flex items-center justify-center p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                    >
                        <Package className="w-6 h-6 text-green-600 mr-3" />
                        <span className="font-medium text-green-800">Add New Crop</span>
                    </button>
                    <button 
                        onClick={() => navigate('/farmer/notifications')}
                        className="flex items-center justify-center p-4 bg-yellow-50 hover:bg-yellow-100 rounded-lg transition-colors"
                    >
                        <Bell className="w-6 h-6 text-yellow-600 mr-3" />
                        <span className="font-medium text-yellow-800">View Notifications</span>
                    </button>
                </div>
            </div>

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
