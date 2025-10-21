import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import CropCard from "../../components/CropCard";
import { Search, Filter, Leaf, Grid, List } from "lucide-react";

export default function Crop() {
    const [CropData, setCropData] = useState([]);
    const [loading, setLoading] = useState("loading");
    const [cropsLoaded, setCropsLoaded] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [viewMode, setViewMode] = useState("grid");

    useEffect(() => {
        if (loading === "loading" && !cropsLoaded) {
            axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/crops/`)
                .then((res) => {
                    // Filter crops to only show approved ones and only active farmers
                    const approvedCrops = res.data.list.filter(crop => crop.state === "Approv");
                    console.log('Fetched crops with farmer data:', approvedCrops.map(crop => ({
                        cropID: crop.cropID,
                        name: crop.name,
                        farmerName: crop.farmerName,
                        farmer: crop.farmer,
                        userId: crop.userId
                    })));
                    setCropData(approvedCrops);
                    setLoading("loaded");
                    setCropsLoaded(true);
                }).catch((err) => {
                    toast.error("Error fetching crop data");
                    console.error(err);
                });
        }
    }, [loading, cropsLoaded]);

    function handleSearch(e) {
        const query = e.target.value;
        setSearchQuery(query);
        
        if (query === "") {
            axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/crops/`)
                .then((res) => {
                    // Filter crops to only show approved ones
                    const approvedCrops = res.data.list.filter(crop => crop.state === "Approv");
                    setCropData(approvedCrops);
                    setLoading("loaded");
                    setCropsLoaded(true);
                }).catch((err) => toast.error("Error fetching crop data"));
        } else {
            axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/crops/search/${query}`)
                .then((res) => {
                    // Filter search results to only show approved crops
                    const approvedCrops = res.data.list.filter(crop => crop.state === "Approv");
                    console.log('Search results with farmer data:', approvedCrops.map(crop => ({
                        cropID: crop.cropID,
                        name: crop.name,
                        farmerName: crop.farmerName,
                        farmer: crop.farmer,
                        userId: crop.userId
                    })));
                    setCropData(approvedCrops);
                    setLoading("loaded");
                    setCropsLoaded(true);
                }).catch((err) => toast.error("Error fetching crop data"));
        }
    }

    const LoadingSpinner = () => (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex justify-center items-center">
            <div className="text-center">
                <div className="relative">
                    <div className="animate-spin rounded-full h-20 w-20 border-4 border-green-800 border-t-transparent"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Leaf className="w-8 h-8 text-green-800 animate-pulse" />
                    </div>
                </div>
                <p className="mt-4 text-green-800 font-medium">Loading crops...</p>
            </div>
        </div>
    );

    const EmptyState = () => (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex justify-center items-center">
            <div className="text-center max-w-md mx-auto px-6">
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Leaf className="w-12 h-12 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">No Crops Found</h3>
                <p className="text-gray-600 mb-6">
                    {searchQuery ? "No crops match your search criteria." : "No crops available at the moment."}
                </p>
                {searchQuery && (
                    <button 
                        onClick={() => {
                            setSearchQuery("");
                            document.querySelector('input[type="text"]').value = "";
                            handleSearch({ target: { value: "" } });
                        }}
                        className="bg-green-800 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200"
                    >
                        Clear Search
                    </button>
                )}
            </div>
        </div>
    );

    if (loading === "loading") return <LoadingSpinner />;
    if (loading === "null" || (CropData && CropData.length === 0)) return <EmptyState />;

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                </div>
            </div>

            {/* Search and Filter Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                        {/* Search Bar */}
                        <div className="relative flex-1 max-w-md">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-gray-400" />
                            </div>
                            <input
                                type="text"
                                onChange={handleSearch}
                                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                                placeholder="Search crops by name and farmer name..."
                            />
                        </div>

                        <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-600">
                                {CropData.length} crop{CropData.length !== 1 ? 's' : ''} found
                            </span>
                        </div>

                        {/* View Mode Toggle */}
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600 mr-2">View:</span>
                            <div className="flex bg-gray-100 rounded-lg p-1">
                                <button
                                    onClick={() => setViewMode("grid")}
                                    className={`p-2 rounded-md transition-colors duration-200 ${
                                        viewMode === "grid" 
                                        ? "bg-green-800 text-white shadow-sm" 
                                        : "text-gray-600 hover:text-green-800"
                                    }`}
                                >
                                    <Grid className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => setViewMode("list")}
                                    className={`p-2 rounded-md transition-colors duration-200 ${
                                        viewMode === "list" 
                                        ? "bg-green-800 text-white shadow-sm" 
                                        : "text-gray-600 hover:text-green-800"
                                    }`}
                                >
                                    <List className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Crops Grid */}
                <div className={
                    viewMode === "grid" 
                    ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6" 
                    : "space-y-4"
                }>
                    {CropData && CropData.length > 0 ? (
                        CropData.map((crops) => (
                            <CropCard
                                key={crops.cropID}
                                crops={crops}
                            />
                        ))
                    ) : (
                        <div className="col-span-full text-center py-12">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Leaf className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No crops found</h3>
                            <p className="text-gray-500">Try adjusting your search criteria.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}