import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import CropCard from "../../components/ControllerPriceCropsCard";
import { Search, Filter, Leaf, Grid, List } from "lucide-react";

export default function ControllerPriceCrops() {
    const [controlPriceData, setControlPriceData] = useState([]);
    const [loading, setLoading] = useState("loading");
    const [dataLoaded, setDataLoaded] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [viewMode, setViewMode] = useState("grid");

    useEffect(() => {
        if (loading === "loading" && !dataLoaded) {
            const token = localStorage.getItem('token');
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            
            axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/controlprice/`, { headers })
                .then((res) => {
                    setControlPriceData(res.data);
                    setLoading("loaded");
                    setDataLoaded(true);
                }).catch((err) => {
                    toast.error("Error fetching control price data");
                    console.error(err);
                    setLoading("error");
                });
        }
    }, [loading, dataLoaded]);

    function handleSearch(e) {
        const query = e.target.value;
        setSearchQuery(query);
        
        const token = localStorage.getItem('token');
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        
        if (query === "") {
            axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/controlprice/`, { headers })
                .then((res) => {
                    setControlPriceData(res.data);
                    setLoading("loaded");
                    setDataLoaded(true);
                }).catch((err) => toast.error("Error fetching control price data"));
        } else {
            axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/controlprice/search/${query}`, { headers })
                .then((res) => {
                    setControlPriceData(res.data.list);
                    setLoading("loaded");
                    setDataLoaded(true);
                }).catch((err) => toast.error("Error searching control price data"));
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
                <p className="mt-4 text-green-800 font-medium">Loading control prices...</p>
            </div>
        </div>
    );

    const EmptyState = () => (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex justify-center items-center">
            <div className="text-center max-w-md mx-auto px-6">
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Leaf className="w-12 h-12 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">No Control Prices Found</h3>
                <p className="text-gray-600 mb-6">
                    {searchQuery ? "No control prices match your search criteria." : "No control prices available at the moment."}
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
    if (loading === "error" || (controlPriceData && controlPriceData.length === 0)) return <EmptyState />;

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="py-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                    <Leaf className="w-6 h-6 text-green-600" />
                                </div>
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900">Control Price Crops</h1>
                                    <p className="text-gray-600">View government controlled crop prices</p>
                                </div>
                            </div>
                        </div>
                    </div>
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
                                placeholder="Search control prices by crop name or ID..."
                            />
                        </div>

                        <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-600">
                                {controlPriceData.length} control price{controlPriceData.length !== 1 ? 's' : ''} found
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

                {/* Control Prices Grid */}
                <div className={
                    viewMode === "grid" 
                    ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6" 
                    : "space-y-4"
                }>
                    {controlPriceData && controlPriceData.length > 0 ? (
                        controlPriceData.map((controlPrice) => (
                            <CropCard
                                key={controlPrice.ControlPriceID}
                                controlPrice={controlPrice}
                            />
                        ))
                    ) : (
                        <div className="col-span-full text-center py-12">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Leaf className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No control prices found</h3>
                            <p className="text-gray-500">Try adjusting your search criteria.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}