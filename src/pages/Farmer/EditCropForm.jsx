import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { updateCropWithImages, getCropById, validateImageFiles } from '../../utils/azureBackendForCropsApi';
import RichTextEditor from '../../components/RichTextEditor';
import './FarmerForms.css';



export default function EditCropForm() {
    const { cropId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const cropData = location.state?.crop;

    // Form state variables - initialize with existing crop data
    const [name, setName] = useState(cropData?.name || "");
    const [quantity, setQuantity] = useState(cropData?.quantity || "");
    const [harvestDate, setHarvestDate] = useState(
        cropData?.harvestDate ? new Date(cropData.harvestDate).toISOString().split('T')[0] : ""
    );
    const [originalHarvestDate, setOriginalHarvestDate] = useState(
        cropData?.harvestDate ? new Date(cropData.harvestDate).toISOString().split('T')[0] : ""
    );
    const [expectedPeriod, setExpectedPeriod] = useState(cropData?.expectedPeriod || "7");
    const [isTransportProvided, setIsTransportProvided] = useState(cropData?.isTransportProvided || false);
    const [price, setPrice] = useState(cropData?.price || "");
    const [mainImageFile, setMainImageFile] = useState(null);
    const [additionalImageFiles, setAdditionalImageFiles] = useState([]);
    const [description, setDescription] = useState(cropData?.description || "");
    const [loading, setLoading] = useState(false);
    const [crop, setCrop] = useState(cropData);

    // Fetch crop data if not passed through location state
    useEffect(() => {
        if (!crop && cropId) {
            fetchCropData();
        }
    }, [cropId, crop]);

    const fetchCropData = async () => {
        try {
            const fetchedCrop = await getCropById(cropId);
            setCrop(fetchedCrop);
            
            // Update form fields with fetched data
            setName(fetchedCrop.name || "");
            setQuantity(fetchedCrop.quantity || "");
            const originalHarvestDateValue = fetchedCrop.harvestDate ? new Date(fetchedCrop.harvestDate).toISOString().split('T')[0] : "";
            setHarvestDate(originalHarvestDateValue);
            setOriginalHarvestDate(originalHarvestDateValue);
            setExpectedPeriod(fetchedCrop.expectedPeriod || "7");
            setIsTransportProvided(fetchedCrop.isTransportProvided || false);
            setPrice(fetchedCrop.price || "");
            setDescription(fetchedCrop.description || "");
            
        } catch (error) {
            console.error('Error fetching crop data:', error);
            toast.error('Failed to fetch crop data');
            navigate('/farmer/CropList');
        }
    };

    // Validation function for price against control price
    const validatePrice = (priceValue) => {
        const numPrice = parseFloat(priceValue);
        const controlPriceValue = crop?.ControlPrice || 0;
        
        if (numPrice >= controlPriceValue) {
            return false; // Block submission when price is higher than or equal to controller price
        }
        return true;
    };

    // Validation function for harvest date - cannot be earlier than original harvest date
    const validateHarvestDate = () => {
        if (originalHarvestDate && harvestDate) {
            const original = new Date(originalHarvestDate);
            const newHarvest = new Date(harvestDate);
            
            if (newHarvest < original) {
                return false;
            }
        }
        return true;
    };

    async function handleSubmit() {
        // Validation
        if (!name || !quantity || !harvestDate || !price || !description) {
            toast.error("Please fill in all required fields");
            return;
        }

        if (!validatePrice(price)) {
            toast.error(`Price must be lower than the control price of Rs. ${crop?.ControlPrice?.toLocaleString()}`);
            return;
        }

        if (!validateHarvestDate()) {
            toast.error("Harvest date cannot be earlier than the original harvest date");
            return;
        }

        if (parseFloat(quantity) <= 0) {
            toast.error("Quantity must be greater than 0");
            return;
        }

        if (parseFloat(price) <= 0) {
            toast.error("Price must be greater than 0");
            return;
        }

        if (parseFloat(expectedPeriod) <= 0) {
            toast.error("Expected period must be greater than 0");
            return;
        }

        // Validate image files if new ones are selected
        if (mainImageFile) {
            const mainImageValidation = validateImageFiles([mainImageFile], 1);
            if (!mainImageValidation.isValid) {
                toast.error(`Main image: ${mainImageValidation.errors.join(', ')}`);
                return;
            }
        }

        if (additionalImageFiles && additionalImageFiles.length > 0) {
            const additionalImagesValidation = validateImageFiles(additionalImageFiles, 5);
            if (!additionalImagesValidation.isValid) {
                toast.error(`Additional images: ${additionalImagesValidation.errors.join(', ')}`);
                retur
                n;
            }
        }

        setLoading(true);

        try {
            const updateData = {
                name: name,
                quantity: parseFloat(quantity),
                harvestDate: harvestDate,
                expectedPeriod: parseInt(expectedPeriod),
                isTransportProvided: isTransportProvided,
                price: parseFloat(price),
                ControlPrice: crop?.ControlPrice || 0,
                description: description,
                state: 'Approv' // All crops that pass validation are automatically approved
            };

            // Use the new Azure backend API
            const response = await updateCropWithImages(
                cropId,
                updateData,
                mainImageFile,
                additionalImageFiles
            );

            // Show success message
            toast.success('Crop updated successfully!');
            
            console.log('Crop updated:', response);
            navigate("/farmer/CropList");

        } catch (err) {
            console.error('Error updating crop:', err);
            toast.error(err.message || 'Failed to update crop');
        } finally {
            setLoading(false);
        }
    }

    if (!crop) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-800 border-t-transparent mx-auto"></div>
                    <p className="mt-4 text-green-800 font-medium">Loading crop data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4">
                <div className="bg-white rounded-lg shadow-lg border max-w-4xl mx-auto">
                <div className="bg-green-800 text-white p-4">
                    <h1 className="text-2xl font-bold text-center">Edit Crop</h1>
                    <p className="text-center mt-1">Update your crop details</p>
                </div>

                {crop && (
                    <div className="bg-green-50 p-4 border-b">
                        <h2 className="text-lg font-semibold text-green-800 mb-2">Crop Information:</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div>
                                <span className="font-medium">Crop ID:</span> {crop.cropID}
                            </div>
                            <div>
                                <span className="font-medium">Control Price:</span> Rs. {crop.ControlPrice?.toLocaleString()}
                            </div>
                            <div>
                                <span className="font-medium">Current Status:</span> {
                                    crop.state === 'Approv' ? 'Approved' : 
                                    crop.state === 'reject' ? 'Rejected' : 'Pending'
                                }
                            </div>
                        </div>
                    </div>
                )}
                
                <div className="p-6">
                    <form className="space-y-6">
                        {/* Basic Information */}
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1" htmlFor="name">
                                    Crop Name <span className="text-red-500">*</span>
                                </label>
                                <input 
                                    type="text" 
                                    id="name"
                                    placeholder="Enter crop name"
                                    value={name} 
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200"
                                />
                            </div>
                        </div>

                        {/* Quantity and Dates */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1" htmlFor="quantity">
                                    Quantity (kg) <span className="text-red-500">*</span>
                                </label>
                                <input 
                                    type="number" 
                                    id="quantity"
                                    placeholder="0"
                                    min="0"
                                    step="0.01"
                                    value={quantity} 
                                    onChange={(e) => setQuantity(e.target.value)}
                                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1" htmlFor="harvestDate">
                                    Harvest Date <span className="text-red-500">*</span>
                                </label>
                                <input 
                                    type="date" 
                                    id="harvestDate"
                                    value={harvestDate} 
                                    min={originalHarvestDate || undefined}
                                    onChange={(e) => setHarvestDate(e.target.value)}
                                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200"
                                />
                                {originalHarvestDate && harvestDate && !validateHarvestDate() && (
                                    <p className="text-red-500 text-sm mt-1">
                                        Harvest date cannot be earlier than the original date ({new Date(originalHarvestDate).toLocaleDateString()})
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1" htmlFor="expectedPeriod">
                                    Expected Period (days)
                                </label>
                                <input 
                                    type="number" 
                                    id="expectedPeriod"
                                    placeholder="7"
                                    min="1"
                                    value={expectedPeriod} 
                                    onChange={(e) => setExpectedPeriod(e.target.value)}
                                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200"
                                />
                            </div>
                        </div>

                        {/* Price */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1" htmlFor="price">
                                    Selling Price (Rs.) <span className="text-red-500">*</span>
                                </label>
                                <input 
                                    type="number" 
                                    id="price"
                                    placeholder="0.00"
                                    max={crop?.ControlPrice || 999999}
                                    step="0.01"
                                    value={price} 
                                    onChange={(e) => {
                                        setPrice(e.target.value);
                                        if (e.target.value && !validatePrice(e.target.value)) {
                                            e.target.style.borderColor = '#ef4444'; // Red for error
                                        } else {
                                            e.target.style.borderColor = '#d1d5db';
                                        }
                                    }}
                                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200"
                                />
                                {price && !validatePrice(price) && (
                                    <p className="text-red-500 text-sm mt-1">
                                        Price must be less than Rs. {crop?.ControlPrice?.toLocaleString()}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center">
                                <input 
                                    type="checkbox" 
                                    id="transport"
                                    checked={isTransportProvided}
                                    onChange={(e) => setIsTransportProvided(e.target.checked)}
                                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                                />
                                <label htmlFor="transport" className="ml-2 block text-sm text-gray-900">
                                    Transport Provided
                                </label>
                            </div>
                        </div>

                        {/* Current Images Display */}
                        {(crop.main_image || crop.additional_images?.length > 0) && (
                            <div className="border border-gray-200 rounded-lg p-4">
                                <h3 className="text-sm font-medium text-gray-900 mb-3">Current Images</h3>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {crop.main_image && (
                                        <div className="relative">
                                            <img
                                                src={crop.main_image}
                                                alt="Main image"
                                                className="w-full h-20 object-cover rounded-lg"
                                                onError={(e) => {
                                                    e.target.src = '/placeholder-crop.svg';
                                                }}
                                            />
                                            <span className="absolute top-1 left-1 bg-blue-500 text-white text-xs px-1 rounded">Main</span>
                                        </div>
                                    )}
                                    {crop.additional_images?.map((imageUrl, index) => (
                                        <div key={`additional-${index}`} className="relative">
                                            <img
                                                src={imageUrl}
                                                alt={`Additional ${index + 1}`}
                                                className="w-full h-20 object-cover rounded-lg"
                                                onError={(e) => {
                                                    e.target.src = '/placeholder-crop.svg';
                                                }}
                                            />
                                            <span className="absolute top-1 left-1 bg-gray-500 text-white text-xs px-1 rounded">Add</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* New Images Upload */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1" htmlFor="mainImage">
                                    Replace Main Image
                                </label>
                                <input 
                                    type="file" 
                                    id="mainImage"
                                    onChange={(e) => setMainImageFile(e.target.files[0] || null)}
                                    accept="image/*"
                                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-green-500"
                                />
                                <p className="text-xs text-gray-500 mt-1">Select new main image (optional, max 5MB)</p>
                                {mainImageFile && (
                                    <p className="text-xs text-green-600 mt-1">
                                        New file selected: {mainImageFile.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1" htmlFor="additionalImages">
                                    Replace Additional Images
                                </label>
                                <input 
                                    type="file" 
                                    id="additionalImages"
                                    onChange={(e) => setAdditionalImageFiles(e.target.files)}
                                    multiple
                                    accept="image/*"
                                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-green-500"
                                />
                                <p className="text-xs text-gray-500 mt-1">Select new additional images (optional, max 5 files, 5MB each)</p>
                                {additionalImageFiles && additionalImageFiles.length > 0 && (
                                    <p className="text-xs text-green-600 mt-1">
                                        New files selected: {additionalImageFiles.length} file(s)
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium mb-1" htmlFor="description">
                                Crop Description <span className="text-red-500">*</span>
                            </label>
                            <RichTextEditor
                                value={description}
                                onChange={setDescription}
                                placeholder="Enter detailed crop description, quality, farming methods, etc..."
                                height="200px"
                                className="w-full"
                            />
                        </div>

                        {/* Submit Button */}
                        <div className="flex gap-4 justify-center pt-4">
                            <button 
                                type="button"
                                onClick={() => navigate("/farmer/CropList")}
                                className="px-8 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors duration-200"
                            >
                                Cancel
                            </button>
                            <button 
                                type="button"
                                onClick={handleSubmit}
                                disabled={loading || (price && !validatePrice(price)) || (originalHarvestDate && harvestDate && !validateHarvestDate())}
                                className={`px-8 py-3 rounded-lg font-medium transition-colors duration-200 ${
                                    loading || (price && !validatePrice(price)) || (originalHarvestDate && harvestDate && !validateHarvestDate())
                                        ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                                        : 'bg-green-800 text-white hover:bg-green-700'
                                }`}
                            >
                                {loading ? 'Updating Crop...' : 'Update Crop'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
