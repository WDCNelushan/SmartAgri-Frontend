import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Calendar, Package, DollarSign, Clock, Truck, FileText, User, Leaf, Plus, Minus, Heart, Share2, MapPin, Star, ShoppingCart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import BuyerLoginModal from '../../components/BuyerLoginModal';
import './cropOverView.css';

import { getCropById } from '../../utils/azureBackendForCropsApi';

import OrderForm from '../../components/OrderForm';


export default function CropOverView() {
    const params = useParams();
    const paramsId = params.cropId; // Get cropId from URL parameters
    const [cropData, setCropData] = useState(null);
    const [status, setStatus] = useState("loading"); // loading, found, notfound
    const [purchaseQuantity, setPurchaseQuantity] = useState(1);
    const [isFavorite, setIsFavorite] = useState(false);
    const [currentImage, setCurrentImage] = useState(null);
    const [showBuyerModal, setShowBuyerModal] = useState(false);
    const [showOrderForm, setShowOrderForm] = useState(false);
    const [modalMessage, setModalMessage] = useState("");
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchCropData = async () => {
            try {
                const crop = await getCropById(paramsId);
                console.log('Fetched crop:', crop);
                if (crop) {
                    setCropData(crop);
                    // main_image is now a single URL string, not an array
                    setCurrentImage(crop.main_image || null);
                    setStatus("found");
                } else {
                    setStatus("notfound");
                }
            } catch (error) {
                console.error("Error fetching crop data:", error);
                setStatus("notfound");
                toast.error("Failed to fetch crop details");
            }
        };

        fetchCropData();
    }, [paramsId]);

    // Ensure purchase quantity doesn't exceed available stock
    useEffect(() => {
        if (cropData && purchaseQuantity > cropData.quantity) {
            setPurchaseQuantity(Math.max(1, Math.min(cropData.quantity, purchaseQuantity)));
        }
    }, [cropData?.quantity, purchaseQuantity]);

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const calculateTotalPrice = () => {
        if (!cropData) return 0;
        return (cropData.price * purchaseQuantity).toFixed(2);
    };

    const calculateDeliveryFee = () => {
        return 0; // No delivery fee calculation needed
    };

    const calculateGrandTotal = () => {
        const total = parseFloat(calculateTotalPrice());
        return total.toFixed(2);
    };

    const handleQuantityChange = (change) => {
        const newQuantity = purchaseQuantity + change;
        if (newQuantity >= 1 && newQuantity <= cropData.quantity) {
            setPurchaseQuantity(newQuantity);
        }
    };

    const handleAddToCart = () => {
        if (!isAuthenticated) {
            toast.error("Please login to add items to cart");
            navigate('/login');
            return;
        }

        // Check if user is farmer or driver
        if (user?.role === 'farmer' || user?.role === 'driver') {
            setModalMessage("To add items to your cart, you need a buyer account. Please login with a buyer account or sign up as a buyer to continue.");
            setShowBuyerModal(true);
            return;
        }

        // Check stock availability
        if (cropData.quantity === 0) {
            toast.error("This crop is currently out of stock");
            return;
        }

        if (purchaseQuantity > cropData.quantity) {
            toast.error(`Only ${cropData.quantity} kg available in stock`);
            return;
        }

        // Add to cart logic
        const cartItem = {
            cropId: cropData.cropID,
            name: cropData.name,
            price: cropData.price,
            quantity: purchaseQuantity,
            farmerId: cropData.farmerId,
            farmerName: cropData.farmerName || cropData.farmer || 'Unknown Farmer',
            image: cropData.main_image || '',
            addedAt: new Date().toISOString()
        };

        addToCart(cartItem);
        toast.success(`${purchaseQuantity} kg of ${cropData.name} added to cart!`);
    };

    const handleBuyNow = () => {
        if (!isAuthenticated) {
            toast.error("Please login to make a purchase");
            navigate('/login');
            return;
        }

        // Check if user is farmer or driver
        if (user?.role === 'farmer' || user?.role === 'driver') {
            setModalMessage("To make a purchase, you need a buyer account. Please login with a buyer account or sign up as a buyer to continue.");
            setShowBuyerModal(true);
            return;
        }

        if (cropData.state !== 'Approv') {
            toast.error("This crop is not approved for purchase yet");
            return;
        }

        // Check stock availability
        if (cropData.quantity === 0) {
            toast.error("This crop is currently out of stock");
            return;
        }

        if (purchaseQuantity > cropData.quantity) {
            toast.error(`Only ${cropData.quantity} kg available in stock`);
            return;
        }

        setShowOrderForm(true);
    };

    const handleToggleFavorite = () => {
        if (!isAuthenticated) {
            toast.error("Please login to add to favorites");
            return;
        }
        setIsFavorite(!isFavorite);
        toast.success(isFavorite ? "Removed from favorites" : "Added to favorites");
    };

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: cropData.name,
                    text: `Check out this ${cropData.name} for LKR ${cropData.price}/kg`,
                    url: window.location.href
                });
                toast.success("Shared successfully!");
            } catch (error) {
                console.error("Error sharing:", error);
                toast.error("Failed to share");
            }
        } else {
            // Fallback if Web Share API is not available
            try {
                await navigator.clipboard.writeText(window.location.href);
                toast.success("Link copied to clipboard!");
            } catch (error) {
                toast.error("Failed to copy link");
            }
        }
    };

    const onContactFarmer = () => {
        if (!isAuthenticated) {
            toast.error("Please login to contact farmer");
            return;
        }
        
        // Navigate to contact form with crop and farmer details
        navigate('/contact-farmer', {
            state: {
                cropId: cropData.cropID,
                cropName: cropData.name,
                farmerId: cropData.farmerId
            }
        });
    };

    const onRequestQuote = () => {
        if (!isAuthenticated) {
            toast.error("Please login to request quote");
            return;
        }
        
        // Navigate to quote request form
        navigate('/request-quote', {
            state: {
                cropId: cropData.cropID,
                cropName: cropData.name,
                farmerId: cropData.farmerId,
                currentPrice: cropData.price
            }
        });
    };

    return (
        <div className="p-6">
            {status === "loading" && (
                <div className="flex justify-center items-center h-64">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-800 border-t-transparent mx-auto"></div>
                        <p className="mt-4 text-green-800 font-medium">Loading crop details...</p>
                    </div>
                </div>
            )}

            {status === "notfound" && (
                <div className="bg-white rounded-lg shadow-lg p-8">
                    <div className="text-center">
                        <Leaf className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-gray-700 mb-2">Crop Not Found</h2>
                        <p className="text-gray-500 mb-4">The crop you're looking for doesn't exist or has been removed.</p>
                        <button 
                            onClick={() => navigate('/farmer/CropList')}
                            className="bg-green-800 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors duration-200"
                        >
                            Back to Crop List
                        </button>
                    </div>
                </div>
            )}

            {status === "found" && cropData && (
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    
                    {/* Header Section with Green Background */}
                    

                    {/* Main Content */}
                    <div className="p-6">
                        <div className="grid lg:grid-cols-2 gap-8">
                            
                            {/* Left Side - Image */}
                            <div className="space-y-4">
                                {/* Main Image */}
                                <div className="relative bg-gray-50 rounded-lg overflow-hidden border border-green-100">
                                    {currentImage ? (
                                        <img 
                                            src={currentImage} 
                                            alt={cropData.name}
                                            className="w-full h-96 object-contain"
                                            onError={(e) => {
                                                e.target.src = '/placeholder-crop.svg';
                                            }}
                                        />
                                    ) : (
                                        <div className="w-full h-96 bg-gray-100 flex items-center justify-center">
                                            <Leaf className="w-24 h-24 text-gray-400" />
                                        </div>
                                    )}
                                    
                                    {/* Zoom Icon */}
                                    <button className="absolute top-4 right-4 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow duration-200">
                                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                                        </svg>
                                    </button>
                                </div>
                                
                                {/* Additional Images Thumbnails */}
                                {(cropData.main_image || (cropData.additional_images && cropData.additional_images.length > 0)) && (
                                    <div className="grid grid-cols-4 gap-2">
                                        {/* Main Image Thumbnail */}
                                        {cropData.main_image && (
                                            <div 
                                                onClick={() => setCurrentImage(cropData.main_image)}
                                                className={`aspect-square bg-gray-50 rounded border overflow-hidden cursor-pointer hover:opacity-75 transition-opacity duration-200 ${
                                                    currentImage === cropData.main_image ? 'border-green-500 border-2' : 'border-green-100'
                                                }`}
                                            >
                                                <img 
                                                    src={cropData.main_image} 
                                                    alt={`${cropData.name} main`}
                                                    className="w-full h-full object-contain p-1"
                                                    onError={(e) => {
                                                        e.target.src = '/placeholder-crop.svg';
                                                    }}
                                                />
                                            </div>
                                        )}
                                        {/* Additional Images */}
                                        {cropData.additional_images && cropData.additional_images.slice(0, 3).map((image, index) => (
                                            <div 
                                                key={index} 
                                                onClick={() => setCurrentImage(image)}
                                                className={`aspect-square bg-gray-50 rounded border overflow-hidden cursor-pointer hover:opacity-75 transition-opacity duration-200 ${
                                                    currentImage === image ? 'border-green-500 border-2' : 'border-green-100'
                                                }`}
                                            >
                                                <img 
                                                    src={image} 
                                                    alt={`${cropData.name} ${index + 1}`}
                                                    className="w-full h-full object-contain p-1"
                                                    onError={(e) => {
                                                        e.target.src = '/placeholder-crop.svg';
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Right Side - Product Details */}
                            <div className="space-y-6">
                                
                                {/* Crop Name */}
                                <div>
                                    <h2 className="text-3xl font-bold text-gray-800 mb-1">{cropData.name}</h2>
                                    <p className="text-gray-500 mb-2">ID: {cropData.cropID}</p>
                                    
                                    {/* Farmer Information */}
                                    {(cropData.farmerName || cropData.farmer) && (
                                        <div className="flex items-center gap-2 text-green-700 bg-green-50 px-3 py-2 rounded-lg border border-green-200">
                                            <User className="w-4 h-4" />
                                            <span className="font-medium">
                                                Grown by: {cropData.farmerName || cropData.farmer}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Price Section */}
                                <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                                    <div className="text-3xl font-bold text-green-800 mb-2">
                                        LKR {cropData.price}.00
                                        <span className="text-lg font-normal text-gray-600 ml-2">per kg</span>
                                    </div>
                                    {cropData.ControlPrice && cropData.ControlPrice !== cropData.price && (
                                        <div className="text-sm text-gray-600">
                                            Control Price: LKR {cropData.ControlPrice}.00
                                        </div>
                                    )}
                                </div>

                                {/* Stock Status */}
                                <div className={`flex items-center space-x-4 p-4 rounded-lg border ${
                                    cropData.quantity > 0 
                                        ? 'bg-gray-50 border-green-100' 
                                        : 'bg-red-50 border-red-200'
                                }`}>
                                    <div className="flex items-center">
                                        <Package className={`w-5 h-5 mr-2 ${
                                            cropData.quantity > 0 ? 'text-green-600' : 'text-red-600'
                                        }`} />
                                        <span className={`font-medium ${
                                            cropData.quantity > 0 ? 'text-green-800' : 'text-red-800'
                                        }`}>
                                            {cropData.quantity > 0 
                                                ? `${cropData.quantity} kg available` 
                                                : 'Stock not available'
                                            }
                                        </span>
                                    </div>
                                    {cropData.quantity <= 5 && cropData.quantity > 0 && (
                                        <span className="text-orange-600 text-sm font-medium bg-orange-100 px-2 py-1 rounded">
                                            Low stock!
                                        </span>
                                    )}
                                </div>

                                {/* Quantity Selector and Purchase - Only for approved crops with stock */}
                                {cropData.state === 'Approv' && cropData.quantity > 0 && (
                                    <div className="border border-green-100 rounded-lg p-4 hover:shadow-lg transition-shadow duration-200">
                                        <div className="flex items-center space-x-4 mb-4">
                                            <label className="text-sm font-medium text-gray-700">Quantity:</label>
                                            <div className="flex items-center border border-gray-300 rounded">
                                                <button
                                                    onClick={() => setPurchaseQuantity(Math.max(1, purchaseQuantity - 1))}
                                                    disabled={purchaseQuantity <= 1}
                                                    className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50 hover:bg-gray-50 transition-colors duration-200"
                                                >
                                                    <Minus className="w-4 h-4" />
                                                </button>
                                                <input
                                                    type="number"
                                                    value={purchaseQuantity}
                                                    onChange={(e) => {
                                                        const value = parseInt(e.target.value) || 1;
                                                        setPurchaseQuantity(Math.min(Math.max(1, value), cropData.quantity));
                                                    }}
                                                    className="w-16 text-center py-2 border-0 focus:ring-0"
                                                    min="1"
                                                    max={cropData.quantity}
                                                />
                                                <button
                                                    onClick={() => setPurchaseQuantity(Math.min(cropData.quantity, purchaseQuantity + 1))}
                                                    disabled={purchaseQuantity >= cropData.quantity}
                                                    className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50 hover:bg-gray-50 transition-colors duration-200"
                                                >
                                                    <Plus className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <span className="text-lg font-semibold text-green-800">
                                                Total: LKR {(cropData.price * purchaseQuantity).toFixed(2)}
                                            </span>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex space-x-4">
                                            <button 
                                                onClick={handleAddToCart}
                                                className="flex-1 bg-green-800 hover:bg-green-700 text-white py-3 px-6 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center"
                                            >
                                                <ShoppingCart className="w-5 h-5 mr-2" />
                                                ADD TO CART
                                            </button>
                                            <button 
                                                onClick={handleBuyNow}
                                                className="flex-1 bg-green-600 hover:bg-green-500 text-white py-3 px-6 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center"
                                            >
                                                <DollarSign className="w-5 h-5 mr-2" />
                                                BUY NOW
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Out of Stock Message */}
                                {cropData.state === 'Approv' && cropData.quantity === 0 && (
                                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                        <div className="flex items-center justify-center">
                                            <Package className="w-5 h-5 text-red-600 mr-2" />
                                            <span className="text-red-800 font-medium">
                                                This crop is currently out of stock
                                            </span>
                                        </div>
                                        <div className="text-center mt-2">
                                            <span className="text-red-600 text-sm">
                                                Please check back later or contact the farmer for availability
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* Not Available Message */}
                                {cropData.state !== 'Approv' && (
                                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                        <div className="flex items-center">
                                            <Clock className="w-5 h-5 text-yellow-600 mr-2" />
                                            <span className="text-yellow-800 font-medium">
                                                This crop is currently {cropData.state === 'reject' ? 'not approved' : 'pending approval'} for purchase
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* Additional Actions */}
                                <div className="flex items-center space-x-6 text-sm border-t border-green-100 pt-4">
                                    <button 
                                        onClick={handleToggleFavorite}
                                        className="flex items-center text-gray-600 hover:text-green-600 transition-colors duration-200"
                                    >
                                        <Heart className={`w-4 h-4 mr-1 ${isFavorite ? 'fill-current text-green-600' : ''}`} />
                                        Add to wishlist
                                    </button>
                                    <button 
                                        onClick={handleShare}
                                        className="flex items-center text-gray-600 hover:text-green-600 transition-colors duration-200"
                                    >
                                        <Share2 className="w-4 h-4 mr-1" />
                                        Share
                                    </button>
                                </div>

                                {/* Product Details Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-green-100 pt-6">
                                    
                                    {/* Harvest Date */}
                                    <div className="bg-gray-50 p-4 rounded-lg border border-green-100 hover:shadow-lg transition-shadow duration-200">
                                        <div className="flex items-center mb-2">
                                            <Calendar className="w-5 h-5 text-green-600 mr-2" />
                                            <span className="font-semibold text-gray-700">Harvest Date</span>
                                        </div>
                                        <p className="text-gray-800 font-medium">{formatDate(cropData.harvestDate)}</p>
                                    </div>

                                    {/* Expected Period */}
                                    <div className="bg-gray-50 p-4 rounded-lg border border-green-100 hover:shadow-lg transition-shadow duration-200">
                                        <div className="flex items-center mb-2">
                                            <Clock className="w-5 h-5 text-green-600 mr-2" />
                                            <span className="font-semibold text-gray-700">Expected Period</span>
                                        </div>
                                        <p className="text-gray-800 font-medium">{cropData.expectedPeriod} days</p>
                                    </div>

                                    {/* Transport */}
                                    <div className="bg-gray-50 p-4 rounded-lg border border-green-100 hover:shadow-lg transition-shadow duration-200 md:col-span-2">
                                        <div className="flex items-center mb-2">
                                            <Truck className="w-5 h-5 text-green-600 mr-2" />
                                            <span className="font-semibold text-gray-700">Transport</span>
                                        </div>
                                        <p className="text-gray-800 font-medium">
                                            {cropData.isTransportProvided ? 'Provided by farmer' : 'Not provided'}
                                        </p>
                                    </div>
                                </div>

                               
                            </div>
                        </div>
                        
                        {/* Description */}
                        <div className="border-t border-green-100 pt-6 text-center">
                            <h3 className="text-lg font-semibold text-green-800 mb-3 flex items-center justify-center">
                                <FileText className="w-5 h-5 mr-2" />
                                Description
                            </h3>
                            <div 
                                className="text-gray-600 leading-relaxed rich-text-content max-w-4xl mx-auto text-justify"
                                dangerouslySetInnerHTML={{ __html: cropData.description || '' }}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Buyer Login Modal */}
            <BuyerLoginModal 
                isOpen={showBuyerModal}
                onClose={() => setShowBuyerModal(false)}
                message={modalMessage}
            />

            {/* Order Form Modal */}
            {showOrderForm && (
                <div className="fixed inset-0 bg-white bg-opacity-95 z-50">
                    <div className="min-h-screen flex flex-col">
                        <div className="flex justify-between items-center px-6 py-4 border-b">
                            <h2 className="text-2xl font-semibold text-green-700">Create Order</h2>
                            <button 
                                onClick={() => setShowOrderForm(false)}
                                className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto py-4">
                            <OrderForm 
                                cropId={cropData.cropID}
                                cropName={cropData.name}
                                stockLevel={cropData.quantity}
                                price={cropData.price}
                                farmerId={cropData.farmerId}
                                onOrderComplete={(newStockLevel) => {
                                    // Update the local crop data with new stock level
                                    if (newStockLevel !== undefined) {
                                        setCropData(prev => ({
                                            ...prev,
                                            quantity: newStockLevel
                                        }));
                                        // Reset purchase quantity to 1 if it exceeds new stock
                                        if (purchaseQuantity > newStockLevel) {
                                            setPurchaseQuantity(Math.max(1, newStockLevel));
                                        }
                                    }
                                    setShowOrderForm(false);
                                    navigate('/buyer/OverView');
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}