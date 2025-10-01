/**
 * Azure Backend API utility functions for ControllerPrice management
 * This handles all ControllerPrice operations with Azure backend integration
 */

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

/**
 * Test backend connectivity and authentication
 * @returns {Promise<boolean>} - Connection status
 */
export async function testBackendConnection() {
    try {
        // Test basic connectivity
        console.log('Testing backend connection to:', API_BASE_URL);
        
        // Try to get controller prices with authentication
        const token = localStorage.getItem("token");
        if (!token) {
            console.error('No authentication token found');
            return false;
        }

        console.log('Testing authenticated endpoint with token:', token.substring(0, 20) + '...');
        
        const response = await axios.get(`${API_BASE_URL}/api/controlprice/`, {
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('Backend connection test successful:', response.status);
        console.log('Response data:', response.data);
        return true;
        
    } catch (error) {
        console.error('Backend connection test failed:', {
            message: error.message,
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: error.response?.data
        });
        
        // If it's a 401, the backend is working but auth failed
        if (error.response?.status === 401) {
            console.log('Backend is working but authentication failed');
            return true; // Backend is reachable
        }
        
        return false;
    }
}

/**
 * Create a new controller price with image using FormData
 * @param {Object} controllerPriceData - The controller price data (name, price, etc.)
 * @param {File} cropImage - Crop image file (optional)
 * @returns {Promise<Object>} - API response with controller price data and image URL
 */
export async function createControllerPriceWithImage(controllerPriceData, cropImage = null) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error('Authentication token not found. Please login again.');
        }

        // Validate required fields
        if (!controllerPriceData.ControlPriceCropName || !controllerPriceData.ControlPriceCropName.trim()) {
            throw new Error('Crop name is required');
        }
        if (!controllerPriceData.ControlPrice || controllerPriceData.ControlPrice <= 0) {
            throw new Error('Price must be greater than 0');
        }
        if (!cropImage) {
            throw new Error('Image is required for creating controller price');
        }
        
        // Validate image file
        if (!(cropImage instanceof File)) {
            throw new Error('Invalid image file');
        }
        
        // Check file type
        if (!cropImage.type.startsWith('image/')) {
            throw new Error('File must be an image');
        }
        
        // Check file size (5MB limit)
        if (cropImage.size > 5 * 1024 * 1024) {
            throw new Error('Image size must be less than 5MB');
        }

        // Debug logging
        console.log('Creating controller price with data:', controllerPriceData);
        console.log('Image file:', cropImage);
        console.log('Token available:', !!token);

        // Create FormData for multipart/form-data request
        const formData = new FormData();
        
        // Add controller price data fields with exact backend field names
        formData.append('ControlPriceCropName', controllerPriceData.ControlPriceCropName.trim());
        formData.append('ControlPrice', controllerPriceData.ControlPrice.toString());
        
        // Add crop image (required according to your backend model)
        console.log('Adding image file:', cropImage.name, cropImage.type, cropImage.size);
        formData.append('ControlPriceCropImage', cropImage, cropImage.name);

        // Log formData contents
        console.log('FormData contents:');
        for (let [key, value] of formData.entries()) {
            console.log(`${key}:`, value instanceof File ? `File: ${value.name}, Size: ${value.size}, Type: ${value.type}` : value);
        }
        
        // Additional debugging for the request
        console.log('Request URL:', `${API_BASE_URL}/api/controlprice/`);
        console.log('Request method: POST');
        console.log('Has token:', !!token);
        console.log('Token prefix:', token ? token.substring(0, 20) + '...' : 'None');

        const response = await axios.post(
            `${API_BASE_URL}/api/controlprice/`,
            formData,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    // Don't set Content-Type for FormData - let axios set it with boundary
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error creating controller price with image:', error);
        console.error('Error details:', {
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: error.response?.data,
            config: {
                url: error.config?.url,
                method: error.config?.method,
                headers: error.config?.headers
            }
        });
        
        // Log the raw error message from backend
        if (error.response?.data) {
            console.error('Backend response:', JSON.stringify(error.response.data, null, 2));
        }
        
        throw new Error(error.response?.data?.message || error.response?.data?.error || 'Failed to create controller price with image');
    }
}

/**
 * Update an existing controller price with image
 * @param {string} controllerPriceId - The controller price ID to update
 * @param {Object} controllerPriceData - Updated controller price data
 * @param {File} cropImage - New crop image file (optional)
 * @returns {Promise<Object>} - API response with updated controller price data
 */
export async function updateControllerPriceWithImage(controllerPriceId, controllerPriceData, cropImage = null) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error('Authentication token not found. Please login again.');
        }

        // Debug logging
        console.log('Updating controller price with data:', controllerPriceData);
        console.log('New image file:', cropImage);

        // Create FormData for multipart/form-data request
        const formData = new FormData();
        
        // Add all controller price data fields
        Object.keys(controllerPriceData).forEach(key => {
            if (controllerPriceData[key] !== null && controllerPriceData[key] !== undefined) {
                console.log(`Adding form field: ${key} = ${controllerPriceData[key]}`);
                formData.append(key, controllerPriceData[key]);
            }
        });
        
        // Add crop image if provided
        if (cropImage) {
            console.log('Adding image file:', cropImage.name, cropImage.type, cropImage.size);
            formData.append('ControlPriceCropImage', cropImage);
        }

        const response = await axios.put(
            `${API_BASE_URL}/api/controlprice/${controllerPriceId}`,
            formData,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    // Don't set Content-Type for FormData - let axios set it with boundary
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error updating controller price with image:', error);
        console.error('Error details:', {
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: error.response?.data,
            config: error.config
        });
        throw new Error(error.response?.data?.message || 'Failed to update controller price with image');
    }
}

/**
 * Create a controller price without image (using existing endpoint)
 * @param {Object} controllerPriceData - The controller price data
 * @returns {Promise<Object>} - API response
 */
export async function createControllerPriceWithoutImage(controllerPriceData) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error('Authentication token not found. Please login again.');
        }

        const response = await axios.post(
            `${API_BASE_URL}/api/controlprice/`,
            controllerPriceData,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error creating controller price:', error);
        throw new Error(error.response?.data?.message || 'Failed to create controller price');
    }
}

/**
 * Update a controller price without image (using existing endpoint)
 * @param {string} controllerPriceId - The controller price ID to update
 * @param {Object} controllerPriceData - Updated controller price data
 * @returns {Promise<Object>} - API response
 */
export async function updateControllerPriceWithoutImage(controllerPriceId, controllerPriceData) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error('Authentication token not found. Please login again.');
        }

        const response = await axios.put(
            `${API_BASE_URL}/api/controlprice/${controllerPriceId}`,
            controllerPriceData,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error updating controller price:', error);
        throw new Error(error.response?.data?.message || 'Failed to update controller price');
    }
}

/**
 * Get all controller prices
 * @returns {Promise<Array>} - List of controller prices
 */
export async function getControllerPrices() {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error('Authentication token not found. Please login again.');
        }

        const response = await axios.get(
            `${API_BASE_URL}/api/controlprice/`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }
        );
        
        console.log('Raw API response:', response.data); // Debug log
        
        // Handle different possible response formats
        const controllerPrices = response.data.list || response.data.controlPrices || response.data || [];
        console.log('Processed controller prices:', controllerPrices); // Debug log
        
        return controllerPrices;
    } catch (error) {
        console.error('Error fetching controller prices:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch controller prices');
    }
}

/**
 * Get controller price by ID
 * @param {string} controllerPriceId - The controller price ID
 * @returns {Promise<Object>} - Controller price data
 */
export async function getControllerPriceById(controllerPriceId) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error('Authentication token not found. Please login again.');
        }

        const response = await axios.get(
            `${API_BASE_URL}/api/controlprice/${controllerPriceId}`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }
        );
        
        return response.data;
    } catch (error) {
        console.error('Error fetching controller price by ID:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch controller price');
    }
}

/**
 * Delete controller price (automatically deletes associated image)
 * @param {string} controllerPriceId - The controller price ID to delete
 * @returns {Promise<Object>} - API response
 */
export async function deleteControllerPrice(controllerPriceId) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error('Authentication token not found. Please login again.');
        }

        const response = await axios.delete(
            `${API_BASE_URL}/api/controlprice/${controllerPriceId}`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }
        );
        
        return response.data;
    } catch (error) {
        console.error('Error deleting controller price:', error);
        throw new Error(error.response?.data?.message || 'Failed to delete controller price');
    }
}

/**
 * Search controller prices
 * @param {string} query - Search query
 * @returns {Promise<Array>} - Search results
 */
export async function searchControllerPrices(query) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error('Authentication token not found. Please login again.');
        }

        const response = await axios.get(
            `${API_BASE_URL}/api/controlprice/search/${encodeURIComponent(query)}`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }
        );
        
        // Backend returns: { message: "...", count: ..., data: [...] }
        return response.data.data || [];
    } catch (error) {
        console.error('Error searching controller prices:', error);
        throw new Error(error.response?.data?.message || 'Failed to search controller prices');
    }
}

/**
 * Utility function to validate controller price data
 * @param {Object} controllerPriceData - Controller price data to validate
 * @returns {Object} - Validation result
 */
export function validateControllerPriceData(controllerPriceData) {
    const errors = [];

    if (!controllerPriceData.ControlPriceCropName || controllerPriceData.ControlPriceCropName.trim() === '') {
        errors.push('Crop name is required');
    }

    if (!controllerPriceData.ControlPrice || controllerPriceData.ControlPrice <= 0) {
        errors.push('Valid price is required');
    }

    if (typeof controllerPriceData.ControlPrice !== 'number') {
        errors.push('Price must be a number');
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

/**
 * Utility function to validate image file
 * @param {File} file - File to validate
 * @param {number} maxSize - Maximum file size in bytes (default: 5MB)
 * @returns {Object} - Validation result
 */
export function validateImageFile(file, maxSize = 5 * 1024 * 1024) {
    const errors = [];

    if (!file) {
        return { isValid: true, errors: [] }; // Image is optional
    }

    // Check if it's actually a file
    if (!(file instanceof File)) {
        errors.push('Invalid file format');
        return { isValid: false, errors };
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
        errors.push('File must be an image');
    }

    // Check file size
    if (file.size > maxSize) {
        errors.push(`File size must be less than ${maxSize / (1024 * 1024)}MB`);
    }

    // Check supported formats
    const supportedFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    if (!supportedFormats.includes(file.type)) {
        errors.push('Supported formats: JPEG, PNG, GIF');
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

/**
 * Utility function to format controller price data for display
 * @param {Object} controllerPrice - Raw controller price data
 * @returns {Object} - Formatted controller price data
 */
export function formatControllerPriceData(controllerPrice) {
    return {
        id: controllerPrice.ControlPriceID,
        name: controllerPrice.ControlPriceCropName,
        price: controllerPrice.ControlPrice,
        imageUrl: controllerPrice.ControlPriceCropImage,
        displayPrice: `Rs. ${controllerPrice.ControlPrice.toLocaleString()}`,
        formattedName: controllerPrice.ControlPriceCropName.charAt(0).toUpperCase() + 
                       controllerPrice.ControlPriceCropName.slice(1).toLowerCase()
    };
}

/**
 * Utility function to prepare controller price data for API submission
 * @param {Object} formData - Form data from UI
 * @returns {Object} - Formatted data for API
 */
export function prepareControllerPriceDataForAPI(formData) {
    return {
        ControlPriceCropName: formData.cropName?.trim(),
        ControlPrice: parseFloat(formData.price) || 0,
        // Don't include ControlPriceID as it's auto-generated by backend
        // Don't include ControlPriceCropImage as it's handled separately
    };
}

/**
 * Error handler for API calls
 * @param {Error} error - Error object
 * @returns {string} - User-friendly error message
 */
export function handleAPIError(error) {
    if (error.response) {
        // Server responded with error status
        switch (error.response.status) {
            case 401:
                return 'Authentication failed. Please login again.';
            case 403:
                return 'Access denied. You do not have permission to perform this action.';
            case 404:
                return 'Controller price not found.';
            case 409:
                return 'A controller price with this name already exists.';
            case 422:
                return error.response.data?.message || 'Invalid data provided.';
            case 500:
                return 'Server error. Please try again later.';
            default:
                return error.response.data?.message || 'An unexpected error occurred.';
        }
    } else if (error.request) {
        // Network error
        return 'Network error. Please check your connection and try again.';
    } else {
        // Other error
        return error.message || 'An unexpected error occurred.';
    }
}