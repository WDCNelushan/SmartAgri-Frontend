import React, { useState, useEffect } from 'react';
import { 
    Plus, 
    Edit, 
    Trash2, 
    Search, 
    Eye, 
    Upload, 
    X, 
    Save,
    AlertCircle,
    CheckCircle,
    Loader
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
    getControllerPrices,
    createControllerPriceWithImage,
    updateControllerPriceWithImage,
    deleteControllerPrice,
    searchControllerPrices,
    validateControllerPriceData,
    validateImageFile,
    handleAPIError,
    testBackendConnection
} from '../../utils/azureBackendForControllerPriceApi';

export default function ControllerPriceManager() {
    // State management
    const [controllerPrices, setControllerPrices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create'); // 'create', 'edit', 'view'
    const [selectedItem, setSelectedItem] = useState(null);
    const [formSubmitting, setFormSubmitting] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        ControlPriceCropName: '',
        ControlPrice: '',
        ControlPriceCropImage: null
    });
    const [imagePreview, setImagePreview] = useState(null);
    const [formErrors, setFormErrors] = useState({});

    // Load controller prices on component mount
    useEffect(() => {
        const initializeComponent = async () => {
            // Test backend connection first
            const isConnected = await testBackendConnection();
            if (!isConnected) {
                toast.error('Cannot connect to backend server. Please ensure the server is running on port 5000.');
                setLoading(false);
                return;
            }
            
            // Load controller prices
            loadControllerPrices();
        };
        
        initializeComponent();
    }, []);

    // Load all controller prices
    const loadControllerPrices = async () => {
        try {
            setLoading(true);
            const data = await getControllerPrices();
            setControllerPrices(data);
        } catch (error) {
            toast.error(handleAPIError(error));
            console.error('Error loading controller prices:', error);
        } finally {
            setLoading(false);
        }
    };

    // Search functionality
    const handleSearch = async () => {
        if (!searchQuery.trim()) {
            loadControllerPrices();
            return;
        }

        try {
            setLoading(true);
            const results = await searchControllerPrices(searchQuery);
            setControllerPrices(results);
        } catch (error) {
            toast.error(handleAPIError(error));
        } finally {
            setLoading(false);
        }
    };

    // Reset search
    const resetSearch = () => {
        setSearchQuery('');
        loadControllerPrices();
    };

    // Modal handlers
    const openCreateModal = () => {
        setModalMode('create');
        setSelectedItem(null);
        resetForm();
        setShowModal(true);
    };

    const openEditModal = (item) => {
        setModalMode('edit');
        setSelectedItem(item);
        setFormData({
            ControlPriceCropName: item.ControlPriceCropName,
            ControlPrice: item.ControlPrice.toString(),
            ControlPriceCropImage: null
        });
        setImagePreview(item.ControlPriceCropImage);
        setFormErrors({});
        setShowModal(true);
    };

    const openViewModal = (item) => {
        setModalMode('view');
        setSelectedItem(item);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedItem(null);
        resetForm();
    };

    // Form handlers
    const resetForm = () => {
        setFormData({
            ControlPriceCropName: '',
            ControlPrice: '',
            ControlPriceCropImage: null
        });
        setImagePreview(null);
        setFormErrors({});
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error when user starts typing
        if (formErrors[name]) {
            setFormErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const validation = validateImageFile(file);
            if (!validation.isValid) {
                setFormErrors(prev => ({
                    ...prev,
                    image: validation.errors.join(', ')
                }));
                return;
            }

            setFormData(prev => ({
                ...prev,
                ControlPriceCropImage: file
            }));

            // Create preview
            const reader = new FileReader();
            reader.onload = (e) => setImagePreview(e.target.result);
            reader.readAsDataURL(file);

            // Clear image error
            if (formErrors.image) {
                setFormErrors(prev => ({
                    ...prev,
                    image: ''
                }));
            }
        }
    };

    // Form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validate form data
        const controllerPriceData = {
            ControlPriceCropName: formData.ControlPriceCropName,
            ControlPrice: parseFloat(formData.ControlPrice)
        };

        const validation = validateControllerPriceData(controllerPriceData);
        if (!validation.isValid) {
            const errors = {};
            validation.errors.forEach(error => {
                if (error.includes('name')) errors.ControlPriceCropName = error;
                if (error.includes('price') || error.includes('Price')) errors.ControlPrice = error;
            });
            setFormErrors(errors);
            return;
        }

        // Check if image is required for create mode
        if (modalMode === 'create' && !formData.ControlPriceCropImage) {
            setFormErrors(prev => ({
                ...prev,
                image: 'Image is required for new controller price'
            }));
            return;
        }

        try {
            setFormSubmitting(true);

            console.log('Form submission data:', {
                mode: modalMode,
                controllerPriceData,
                hasImage: !!formData.ControlPriceCropImage,
                imageFile: formData.ControlPriceCropImage
            });

            if (modalMode === 'create') {
                const result = await createControllerPriceWithImage(controllerPriceData, formData.ControlPriceCropImage);
                console.log('Create result:', result);
                toast.success('Controller price created successfully!');
            } else if (modalMode === 'edit') {
                const result = await updateControllerPriceWithImage(
                    selectedItem.ControlPriceID, 
                    controllerPriceData, 
                    formData.ControlPriceCropImage
                );
                console.log('Update result:', result);
                toast.success('Controller price updated successfully!');
            }

            closeModal();
            loadControllerPrices();
        } catch (error) {
            console.error('Form submission error:', error);
            toast.error(handleAPIError(error));
        } finally {
            setFormSubmitting(false);
        }
    };

    // Delete handler
    const handleDelete = async (item) => {
        if (!window.confirm(`Are you sure you want to delete "${item.ControlPriceCropName}"? This action cannot be undone.`)) {
            return;
        }

        try {
            await deleteControllerPrice(item.ControlPriceID);
            toast.success('Controller price deleted successfully!');
            loadControllerPrices();
        } catch (error) {
            toast.error(handleAPIError(error));
        }
    };

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Controller Price Management</h1>
                <p className="text-gray-600">Manage crop prices and market controls</p>
            </div>

            {/* Search and Actions Bar */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="flex-1 flex gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search by crop name or ID..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                            />
                        </div>
                        <button
                            onClick={handleSearch}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                            Search
                        </button>
                        {searchQuery && (
                            <button
                                onClick={resetSearch}
                                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Add Controller Price
                    </button>
                </div>
            </div>

            {/* Loading State */}
            {loading && (
                <div className="flex items-center justify-center py-12">
                    <Loader className="w-8 h-8 animate-spin text-green-600" />
                    <span className="ml-2 text-gray-600">Loading controller prices...</span>
                </div>
            )}

            {/* Controller Prices Grid */}
            {!loading && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {controllerPrices.map((item) => (
                        <div key={item._id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                            {/* Image */}
                            <div className="relative h-48 bg-gray-200">
                                {item.ControlPriceCropImage ? (
                                    <img
                                        src={item.ControlPriceCropImage}
                                        alt={item.ControlPriceCropName}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                                        <Upload className="w-12 h-12" />
                                    </div>
                                )}
                                <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                                    {item.ControlPriceID}
                                </div>
                            </div>

                            {/* Content */}
                            <div className="p-4">
                                <h3 className="font-semibold text-lg text-gray-800 mb-2 truncate">
                                    {item.ControlPriceCropName}
                                </h3>
                                <p className="text-2xl font-bold text-green-600 mb-3">
                                    Rs. {item.ControlPrice.toLocaleString()}/kg
                                </p>

                                {/* Actions */}
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => openViewModal(item)}
                                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                                    >
                                        <Eye className="w-4 h-4" />
                                        View
                                    </button>
                                    <button
                                        onClick={() => openEditModal(item)}
                                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                                    >
                                        <Edit className="w-4 h-4" />
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(item)}
                                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Empty State */}
            {!loading && controllerPrices.length === 0 && (
                <div className="text-center py-12">
                    <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 mb-2">No Controller Prices Found</h3>
                    <p className="text-gray-500 mb-4">
                        {searchQuery ? 'No results match your search criteria.' : 'Start by adding your first controller price.'}
                    </p>
                    {!searchQuery && (
                        <button
                            onClick={openCreateModal}
                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Add Controller Price
                        </button>
                    )}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b">
                            <h2 className="text-2xl font-bold">
                                {modalMode === 'create' && 'Add New Controller Price'}
                                {modalMode === 'edit' && 'Edit Controller Price'}
                                {modalMode === 'view' && 'View Controller Price'}
                            </h2>
                            <button
                                onClick={closeModal}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        {/* View Mode */}
                        {modalMode === 'view' && selectedItem && (
                            <div className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <img
                                            src={selectedItem.ControlPriceCropImage}
                                            alt={selectedItem.ControlPriceCropName}
                                            className="w-full h-64 object-cover rounded-lg"
                                        />
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Controller Price ID</label>
                                            <p className="text-lg font-semibold">{selectedItem.ControlPriceID}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Crop Name</label>
                                            <p className="text-lg font-semibold">{selectedItem.ControlPriceCropName}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-gray-500">Price</label>
                                            <p className="text-2xl font-bold text-green-600">
                                                Rs. {selectedItem.ControlPrice.toLocaleString()}/kg
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-6 flex justify-end gap-2">
                                    <button
                                        onClick={() => openEditModal(selectedItem)}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={closeModal}
                                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Create/Edit Mode */}
                        {(modalMode === 'create' || modalMode === 'edit') && (
                            <form onSubmit={handleSubmit} className="p-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Form Fields */}
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Crop Name *
                                            </label>
                                            <input
                                                type="text"
                                                name="ControlPriceCropName"
                                                value={formData.ControlPriceCropName}
                                                onChange={handleInputChange}
                                                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                                                    formErrors.ControlPriceCropName ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                                placeholder="Enter crop name"
                                                required
                                            />
                                            {formErrors.ControlPriceCropName && (
                                                <p className="text-red-500 text-xs mt-1">{formErrors.ControlPriceCropName}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Price (Rs.)/kg *
                                            </label>
                                            <input
                                                type="number"
                                                name="ControlPrice"
                                                value={formData.ControlPrice}
                                                onChange={handleInputChange}
                                                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                                                    formErrors.ControlPrice ? 'border-red-500' : 'border-gray-300'
                                                }`}
                                                placeholder="Enter price"
                                                min="0"
                                                step="0.01"
                                                required
                                            />
                                            {formErrors.ControlPrice && (
                                                <p className="text-red-500 text-xs mt-1">{formErrors.ControlPrice}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Crop Image {modalMode === 'create' ? '*' : '(Optional)'}
                                            </label>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                            />
                                            {formErrors.image && (
                                                <p className="text-red-500 text-xs mt-1">{formErrors.image}</p>
                                            )}
                                            <p className="text-gray-500 text-xs mt-1">
                                                Supported formats: JPEG, PNG, GIF (Max: 5MB)
                                            </p>
                                        </div>
                                    </div>

                                    {/* Image Preview */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Image Preview
                                        </label>
                                        <div className="w-full h-64 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
                                            {imagePreview ? (
                                                <img
                                                    src={imagePreview}
                                                    alt="Preview"
                                                    className="w-full h-full object-cover rounded-lg"
                                                />
                                            ) : (
                                                <div className="text-center text-gray-500">
                                                    <Upload className="w-12 h-12 mx-auto mb-2" />
                                                    <p>No image selected</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Form Actions */}
                                <div className="mt-6 flex justify-end gap-2">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                                        disabled={formSubmitting}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={formSubmitting}
                                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {formSubmitting ? (
                                            <Loader className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Save className="w-4 h-4" />
                                        )}
                                        {formSubmitting ? 'Saving...' : (modalMode === 'create' ? 'Create' : 'Update')}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}