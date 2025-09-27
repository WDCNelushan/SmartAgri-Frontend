import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { createCropWithImages, validateImageFiles } from '../../utils/azureBackendForCropsApi';
import RichTextEditor from '../../components/RichTextEditor';
import './FarmerForms.css';




export default function AddCropForm() {
    const { controlPriceId } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const controlPrice = location.state?.controlPrice;

    // Form state variables
    const [name, setName] = useState(controlPrice?.ControlPriceCropName || "");
    const [quantity, setQuantity] = useState("");
    const [harvestDate, setHarvestDate] = useState("");
    const [expectedPeriod, setExpectedPeriod] = useState("7");
    const [isTransportProvided, setIsTransportProvided] = useState(false);
    const [price, setPrice] = useState("");
    const [mainImageFile, setMainImageFile] = useState(null);
    const [additionalImageFiles, setAdditionalImageFiles] = useState([]);
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);

    // Validation function for price against control price
    const validatePrice = (priceValue) => {
        const numPrice = parseFloat(priceValue);
        const controlPriceValue = controlPrice?.ControlPrice || 0;
        
        if (numPrice >= controlPriceValue) {
            return false; // Block submission when price is higher than or equal to controller price
        }
        return true;
    };

    // Helper function to check if rich text content is empty
    const isRichTextEmpty = (htmlContent) => {
        if (!htmlContent) return true;
        // Remove HTML tags and check if there's actual text content
        const textContent = htmlContent.replace(/<[^>]*>/g, '').trim();
        return textContent.length === 0;
    };

    async function handleSubmit() {
        // Validation
        if (!name || !quantity || !harvestDate || !price || isRichTextEmpty(description)) {
            toast.error("Please fill in all required fields");
            return;
        }

        if (!validatePrice(price)) {
            toast.error(`Price must be lower than the control price of Rs. ${controlPrice?.ControlPrice?.toLocaleString()}`);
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

        // Validate image files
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
                return;
            }
        }

        setLoading(true);

        try {
            const cropData = {
                name: name,
                quantity: parseFloat(quantity),
                harvestDate: harvestDate,
                expectedPeriod: parseInt(expectedPeriod),
                isTransportProvided: isTransportProvided,
                price: parseFloat(price),
                ControlPrice: controlPrice?.ControlPrice || 0,
                description: description,
                state: 'Approv' // All crops that pass validation are automatically approved
            };

            // Use the new Azure backend API
            const response = await createCropWithImages(
                cropData,
                mainImageFile,
                additionalImageFiles
            );

            // Show success message
            toast.success('Crop added successfully!');
            
            console.log('Crop created:', response);
            navigate("/farmer/CropList");

        } catch (err) {
            console.error('Error adding crop:', err);
            toast.error(err.message || 'Failed to add crop');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="p-4">
                <div className="bg-white rounded-lg shadow-lg border max-w-4xl mx-auto">
                <div className="bg-green-800 text-white p-4">
                    <h1 className="text-2xl font-bold text-center">Add New Crop</h1>
                    <p className="text-center mt-1">Fill in the details to add a new crop for sale</p>
                </div>

                {controlPrice && (
                    <div className="bg-green-50 p-4 border-b">
                        <h2 className="text-lg font-semibold text-green-800 mb-2">Based on Control Price:</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div>
                                <span className="font-medium">Crop Name:</span> {controlPrice.ControlPriceCropName}
                            </div>
                            <div>
                                <span className="font-medium">Control Price:</span> Rs. {controlPrice.ControlPrice?.toLocaleString()}
                            </div>
                            <div>
                                <span className="font-medium">Control ID:</span> {controlPrice.ControlPriceID}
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
                                    onChange={(e) => setHarvestDate(e.target.value)}
                                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-200"
                                />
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
                                    max={controlPrice?.ControlPrice || 999999}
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
                                        Price must be less than Rs. {controlPrice?.ControlPrice?.toLocaleString()}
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

                        {/* Images */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1" htmlFor="mainImage">
                                    Main Image
                                </label>
                                <input 
                                    type="file" 
                                    id="mainImage"
                                    onChange={(e) => setMainImageFile(e.target.files[0] || null)}
                                    accept="image/*"
                                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-green-500"
                                />
                                <p className="text-xs text-gray-500 mt-1">Select main crop image (max 5MB)</p>
                                {mainImageFile && (
                                    <p className="text-xs text-green-600 mt-1">
                                        Selected: {mainImageFile.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1" htmlFor="additionalImages">
                                    Additional Images
                                </label>
                                <input 
                                    type="file" 
                                    id="additionalImages"
                                    onChange={(e) => setAdditionalImageFiles(e.target.files)}
                                    multiple
                                    accept="image/*"
                                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-green-500"
                                />
                                <p className="text-xs text-gray-500 mt-1">Select additional images (max 5 files, 5MB each)</p>
                                {additionalImageFiles && additionalImageFiles.length > 0 && (
                                    <p className="text-xs text-green-600 mt-1">
                                        Selected: {additionalImageFiles.length} file(s)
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
                        <div className="text-center pt-4">
                            <button 
                                type="button"
                                onClick={handleSubmit}
                                disabled={loading || (price && !validatePrice(price))}
                                className={`px-8 py-3 rounded-lg font-medium transition-colors duration-200 ${
                                    loading || (price && !validatePrice(price))
                                        ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                                        : 'bg-green-800 text-white hover:bg-green-700'
                                }`}
                            >
                                {loading ? 'Adding Crop...' : 'Add Crop'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
