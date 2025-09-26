import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Edit, Trash2, Eye, Calendar, Package, DollarSign, CheckCircle, Clock, XCircle, Search, Filter, Leaf } from 'lucide-react';
import { getOwnCrops, deleteCrop } from '../../utils/azureBackendForCropsApi';
import '../home/cropOverView.css';

export default function CropList() {
    const [crops, setCrops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterState, setFilterState] = useState("all");
    const navigate = useNavigate();

    useEffect(() => {
        fetchCrops();
    }, []);

    const fetchCrops = async () => {
        try {
            const cropsList = await getOwnCrops();
            console.log('Fetched crops:', cropsList); // Debug log
            console.log('First crop:', cropsList[0]); // Debug log for first crop
            setCrops(cropsList);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching crops:', error);
            toast.error('Failed to fetch crops');
            setLoading(false);
        }
    };

    const handleDelete = async (cropId) => {
        if (window.confirm('Are you sure you want to delete this crop? This will also delete all associated images.')) {
            try {
                await deleteCrop(cropId);
                toast.success('Crop and images deleted successfully');
                fetchCrops(); // Refresh the list
            } catch (error) {
                console.error('Error deleting crop:', error);
                toast.error(error.message || 'Failed to delete crop');
            }
        }
    };

    const handleEdit = (crop) => {
        navigate(`/farmer/editCrop/${crop.cropID}`, { state: { crop } });
    };

    const handleView = (crop) => {
        navigate(`/cropOverView/${crop.cropID}`, { state: { crop } });
    };

    const getStateIcon = (state) => {
        switch(state) {
            case 'Approv': return <CheckCircle className="w-5 h-5 text-green-600" />;
            case 'reject': return <XCircle className="w-5 h-5 text-red-600" />;
            default: return <Clock className="w-5 h-5 text-yellow-600" />;
        }
    };

    const getStateColor = (state) => {
        switch(state) {
            case 'Approv': return 'bg-green-100 text-green-800 border-green-200';
            case 'reject': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        }
    };

    const getStateText = (state) => {
        switch(state) {
            case 'Approv': return 'Approved';
            case 'reject': return 'Rejected';
            case 'NotApprov': return 'Pending';
            default: return state;
        }
    };

    const filteredCrops = crops.filter(crop => {
        const matchesSearch = crop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                             crop.cropID.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filterState === "all" || crop.state === filterState;
        return matchesSearch && matchesFilter;
    });

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-800 border-t-transparent mx-auto"></div>
                    <p className="mt-4 text-green-800 font-medium">Loading crops...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6">
            <div className="bg-white rounded-lg shadow-lg">
                {/* Header */}
                <div className="bg-green-800 text-white p-6 rounded-t-lg">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Leaf className="w-8 h-8" />
                            <div>
                                <h1 className="text-2xl font-bold">My Crops</h1>
                                <p className="text-green-100">Manage and track your crop listings</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-2xl font-bold">{filteredCrops.length}</p>
                            <p className="text-green-100 text-sm">Total Crops</p>
                            <button
                                onClick={() => {
                                    console.log('Current crops data:', crops);
                                    fetchCrops();
                                }}
                                className="mt-2 px-3 py-1 bg-green-600 hover:bg-green-500 text-white text-xs rounded"
                            >
                                Debug Refresh
                            </button>
                        </div>
                    </div>
                </div>

                {/* Search and Filters */}
                <div className="p-6 border-b border-gray-200">
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                        {/* Search */}
                        <div className="relative flex-1 max-w-md">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Search crops by name or ID..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            />
                        </div>

                        {/* Filter */}
                        <div className="flex items-center gap-2">
                            <Filter className="w-4 h-4 text-gray-500" />
                            <select
                                value={filterState}
                                onChange={(e) => setFilterState(e.target.value)}
                                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                            >
                                <option value="all">All Status</option>
                                <option value="NotApprov">Pending</option>
                                <option value="Approv">Approved</option>
                                <option value="reject">Rejected</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Crops List */}
                <div className="p-6">
                    {filteredCrops.length === 0 ? (
                        <div className="text-center py-12">
                            <Leaf className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No crops found</h3>
                            <p className="text-gray-500 mb-4">
                                {searchQuery || filterState !== "all" 
                                    ? "Try adjusting your search or filter criteria."
                                    : "You haven't added any crops yet."}
                            </p>
                            {!searchQuery && filterState === "all" && (
                                <button
                                    onClick={() => navigate('/farmer/ControllerPriceCrops')}
                                    className="bg-green-800 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors duration-200"
                                >
                                    Add Your First Crop
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="grid gap-6">
                            {filteredCrops.map((crop) => (
                                <div key={crop.cropID} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow duration-200">
                                    <div className="flex flex-col lg:flex-row gap-6">
                                        {/* Image */}
                                        <div className="lg:w-32 lg:h-32 w-full h-48 flex-shrink-0">
                                            <img
                                                src={crop.main_image || '/placeholder-crop.svg'}
                                                alt={crop.name}
                                                className="w-full h-full object-cover rounded-lg"
                                                onError={(e) => {
                                                    console.log('Image failed to load:', crop.main_image); // Debug log
                                                    e.target.src = '/placeholder-crop.svg';
                                                }}
                                                onLoad={() => {
                                                    console.log('Image loaded successfully:', crop.main_image); // Debug log
                                                }}
                                            />
                                            {/* Debug info */}
                                            <div className="text-xs text-gray-500 mt-1 truncate bg-gray-100 p-1 rounded">
                                                {crop.main_image ? (
                                                    <span className="text-green-600">✓ Image URL: {crop.main_image.substring(0, 50)}...</span>
                                                ) : (
                                                    <span className="text-red-600">✗ No image</span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1">
                                            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                                                {/* Basic Info */}
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        <h3 className="text-xl font-bold text-gray-900">{crop.name}</h3>
                                                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStateColor(crop.state)}`}>
                                                            {getStateIcon(crop.state)}
                                                            <span className="ml-1">{getStateText(crop.state)}</span>
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-gray-500 mb-3">ID: {crop.cropID}</p>
                                                    <div 
                                                        className="text-gray-700 text-sm line-clamp-2 rich-text-content"
                                                        dangerouslySetInnerHTML={{ __html: crop.description || '' }}
                                                    />
                                                </div>

                                                {/* Details Grid */}
                                                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 lg:w-auto">
                                                    <div className="text-center">
                                                        <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full mx-auto mb-1">
                                                            <Package className="w-4 h-4 text-blue-600" />
                                                        </div>
                                                        <p className="text-xs text-gray-500">Quantity</p>
                                                        <p className="font-semibold text-sm">{crop.quantity} kg</p>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-full mx-auto mb-1">
                                                            <DollarSign className="w-4 h-4 text-green-600" />
                                                        </div>
                                                        <p className="text-xs text-gray-500">Market Price</p>
                                                        <p className="font-semibold text-sm">LKR {crop.price?.toLocaleString()}</p>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="flex items-center justify-center w-8 h-8 bg-yellow-100 rounded-full mx-auto mb-1">
                                                            <DollarSign className="w-4 h-4 text-yellow-600" />
                                                        </div>
                                                        <p className="text-xs text-gray-500">Control Price</p>
                                                        <p className="font-semibold text-sm">LKR {crop.ControlPrice?.toLocaleString()}</p>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="flex items-center justify-center w-8 h-8 bg-purple-100 rounded-full mx-auto mb-1">
                                                            <Calendar className="w-4 h-4 text-purple-600" />
                                                        </div>
                                                        <p className="text-xs text-gray-500">Harvest</p>
                                                        <p className="font-semibold text-sm">{new Date(crop.harvestDate).toLocaleDateString()}</p>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="flex items-center justify-center w-8 h-8 bg-orange-100 rounded-full mx-auto mb-1">
                                                            <Clock className="w-4 h-4 text-orange-600" />
                                                        </div>
                                                        <p className="text-xs text-gray-500">Period</p>
                                                        <p className="font-semibold text-sm">{crop.expectedPeriod} days</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                                                <button
                                                    onClick={() => handleView(crop)}
                                                    className="flex items-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                    View
                                                </button>
                                                <button
                                                    onClick={() => handleEdit(crop)}
                                                    className="flex items-center gap-2 px-3 py-2 text-sm text-green-600 hover:bg-green-50 rounded-lg transition-colors duration-200"
                                                >
                                                    <Edit className="w-4 h-4" />
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(crop.cropID)}
                                                    className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                    Delete
                                                </button>
                                                {crop.isTransportProvided && (
                                                    <span className="px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                                                        Transport Provided
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
