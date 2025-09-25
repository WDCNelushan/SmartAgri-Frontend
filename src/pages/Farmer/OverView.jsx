import React, { useState, useEffect } from 'react';
import { 
    AlertTriangle, 
    TrendingUp, 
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
    CloudRain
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
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showSensitiveData, setShowSensitiveData] = useState(false);
    const [securityVerified, setSecurityVerified] = useState(false);
    const { user, isAuthenticated } = useAuth();

    // Mock data for pH levels and environmental conditions
    const [phData, setPhData] = useState({
        current: 6.8,
        history: [6.5, 6.7, 6.9, 6.8, 7.0, 6.8, 6.6],
        optimal: { min: 6.0, max: 7.5 }
    });

    const [weatherData, setWeatherData] = useState({
        temperature: 28,
        humidity: 65,
        soilMoisture: 42,
        forecast: "Partly Cloudy"
    });

    // Security verification
    useEffect(() => {
        if (isAuthenticated && user) {
            setSecurityVerified(true);
        }
    }, [isAuthenticated, user]);

    // Fetch farmer's crops data
    useEffect(() => {
        const fetchCrops = async () => {
            if (!securityVerified) return;
            
            try {
                setLoading(true);
                const cropsData = await getOwnCrops();
                setCrops(cropsData || []);
            } catch (err) {
                setError('Failed to load crop data');
                console.error('Error fetching crops:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchCrops();
    }, [securityVerified]);

    // Calculate statistics
    const totalCrops = crops.length;
    const totalQuantity = crops.reduce((sum, crop) => sum + (crop.quantity_kg || 0), 0);
    const totalValue = crops.reduce((sum, crop) => sum + ((crop.quantity_kg || 0) * (crop.price_per_kg || 0)), 0);
    const activeCrops = crops.filter(crop => crop.status === 'available').length;

    // pH Chart Configuration
    const phChartData = {
        labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'],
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

    // Crop Distribution Chart
    const cropTypeDistribution = crops.reduce((acc, crop) => {
        const type = crop.type || crop.crop_type || 'Unknown';
        acc[type] = (acc[type] || 0) + 1;
        return acc;
    }, {});

    const cropDistributionData = {
        labels: Object.keys(cropTypeDistribution),
        datasets: [
            {
                data: Object.values(cropTypeDistribution),
                backgroundColor: [
                    '#10B981',
                    '#3B82F6', 
                    '#F59E0B',
                    '#EF4444',
                    '#8B5CF6',
                    '#EC4899'
                ],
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
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center text-green-600">
                            <Shield className="w-5 h-5 mr-2" />
                            <span className="text-sm font-medium">Secure Connection</span>
                        </div>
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

            {/* Alert System */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {phData.current < phData.optimal.min || phData.current > phData.optimal.max ? (
                    <div className="bg-red-50 border-l-4 border-red-400 p-4">
                        <div className="flex">
                            <AlertTriangle className="w-5 h-5 text-red-400" />
                            <div className="ml-3">
                                <p className="text-sm text-red-700">
                                    <strong>pH Alert:</strong> Soil pH ({phData.current}) is outside optimal range
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-green-50 border-l-4 border-green-400 p-4">
                        <div className="flex">
                            <Activity className="w-5 h-5 text-green-400" />
                            <div className="ml-3">
                                <p className="text-sm text-green-700">
                                    <strong>pH Status:</strong> Soil conditions optimal ({phData.current})
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
                    <div className="flex">
                        <Droplets className="w-5 h-5 text-blue-400" />
                        <div className="ml-3">
                            <p className="text-sm text-blue-700">
                                <strong>Moisture:</strong> {weatherData.soilMoisture}% - {weatherData.soilMoisture > 40 ? 'Good' : 'Low'}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                    <div className="flex">
                        <Sun className="w-5 h-5 text-yellow-400" />
                        <div className="ml-3">
                            <p className="text-sm text-yellow-700">
                                <strong>Weather:</strong> {weatherData.forecast}, {weatherData.temperature}°C
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <div className="flex items-center">
                        <Package className="w-8 h-8 text-blue-500" />
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Total Crops</p>
                            <p className="text-2xl font-bold text-gray-900">{totalCrops}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <div className="flex items-center">
                        <TrendingUp className="w-8 h-8 text-green-500" />
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Active Crops</p>
                            <p className="text-2xl font-bold text-gray-900">{activeCrops}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <div className="flex items-center">
                        <Leaf className="w-8 h-8 text-orange-500" />
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Total Quantity</p>
                            <p className="text-2xl font-bold text-gray-900">{totalQuantity.toFixed(1)} kg</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                    <div className="flex items-center">
                        <DollarSign className="w-8 h-8 text-purple-500" />
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-600">Estimated Value</p>
                            <p className="text-2xl font-bold text-gray-900">
                                {showSensitiveData ? `$${totalValue.toFixed(2)}` : '****'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* pH Chart */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                        <Activity className="w-5 h-5 mr-2 text-green-500" />
                        Soil pH Monitoring
                    </h3>
                    <Line data={phChartData} options={phChartOptions} />
                </div>

                {/* Crop Distribution Chart */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                        <Package className="w-5 h-5 mr-2 text-blue-500" />
                        Crop Type Distribution
                    </h3>
                    {Object.keys(cropTypeDistribution).length > 0 ? (
                        <Doughnut data={cropDistributionData} />
                    ) : (
                        <div className="flex items-center justify-center h-64 text-gray-500">
                            <p>No crop data available</p>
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button className="flex items-center justify-center p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                        <Package className="w-6 h-6 text-green-600 mr-3" />
                        <span className="font-medium text-green-800">Add New Crop</span>
                    </button>
                    <button className="flex items-center justify-center p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                        <Activity className="w-6 h-6 text-blue-600 mr-3" />
                        <span className="font-medium text-blue-800">Update pH Reading</span>
                    </button>
                    <button className="flex items-center justify-center p-4 bg-yellow-50 hover:bg-yellow-100 rounded-lg transition-colors">
                        <Bell className="w-6 h-6 text-yellow-600 mr-3" />
                        <span className="font-medium text-yellow-800">Set Alert</span>
                    </button>
                </div>
            </div>

            {error && (
                <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
            )}
        </div>
    );
}
