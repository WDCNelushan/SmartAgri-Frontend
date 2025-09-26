import axios from 'axios';

/**
 * Azure Backend API utility functions for crop image management
 * This replaces the Supabase-based image upload with your Azure backend
 */

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

/**
 * Create a new crop with images using FormData
 * @param {Object} cropData - The crop data (name, quantity, price, etc.)
 * @param {File} mainImage - Main image file (optional)
 * @param {FileList|Array} additionalImages - Additional image files (optional)
 * @returns {Promise<Object>} - API response with crop data and image URLs
 */
export async function createCropWithImages(cropData, mainImage = null, additionalImages = []) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        // Create FormData for multipart/form-data request
        const formData = new FormData();
        
        // Add all crop data fields
        Object.keys(cropData).forEach(key => {
            if (cropData[key] !== null && cropData[key] !== undefined) {
                formData.append(key, cropData[key]);
            }
        });
        
        // Add main image if provided
        if (mainImage) {
            formData.append('main_image', mainImage);
        }
        
        // Add additional images
        if (additionalImages && additionalImages.length > 0) {
            Array.from(additionalImages).forEach(file => {
                formData.append('additional_images', file);
            });
        }

        const response = await axios.post(
            `${API_BASE_URL}/api/crops/`,
            formData,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error creating crop with images:', error);
        throw new Error(error.response?.data?.message || 'Failed to create crop with images');
    }
}

/**
 * Update an existing crop with images
 * @param {string} cropId - The crop ID to update
 * @param {Object} cropData - Updated crop data
 * @param {File} mainImage - New main image file (optional)
 * @param {FileList|Array} additionalImages - New additional image files (optional)
 * @returns {Promise<Object>} - API response with updated crop data
 */
export async function updateCropWithImages(cropId, cropData, mainImage = null, additionalImages = []) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        // Create FormData for multipart/form-data request
        const formData = new FormData();
        
        // Add all crop data fields
        Object.keys(cropData).forEach(key => {
            if (cropData[key] !== null && cropData[key] !== undefined) {
                formData.append(key, cropData[key]);
            }
        });
        
        // Add main image if provided
        if (mainImage) {
            formData.append('main_image', mainImage);
        }
        
        // Add additional images
        if (additionalImages && additionalImages.length > 0) {
            Array.from(additionalImages).forEach(file => {
                formData.append('additional_images', file);
            });
        }

        const response = await axios.put(
            `${API_BASE_URL}/api/crops/${cropId}`,
            formData,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error updating crop with images:', error);
        throw new Error(error.response?.data?.message || 'Failed to update crop with images');
    }
}

/**
 * Create a crop without images (using existing endpoint)
 * @param {Object} cropData - The crop data
 * @returns {Promise<Object>} - API response
 */
export async function createCropWithoutImages(cropData) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.post(
            `${API_BASE_URL}/api/crops/`,
            cropData,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error creating crop:', error);
        throw new Error(error.response?.data?.message || 'Failed to create crop');
    }
}

/**
 * Update a crop without images (using existing endpoint)
 * @param {string} cropId - The crop ID to update
 * @param {Object} cropData - Updated crop data
 * @returns {Promise<Object>} - API response
 */
export async function updateCropWithoutImages(cropId, cropData) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.put(
            `${API_BASE_URL}/api/crops/${cropId}`,
            cropData,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error updating crop:', error);
        throw new Error(error.response?.data?.message || 'Failed to update crop');
    }
}

/**
 * Get all crops
 * @returns {Promise<Array>} - List of crops
 */
export async function getCrops() {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/crops/`);
        return response.data.list || [];
    } catch (error) {
        console.error('Error fetching crops:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch crops');
    }
}

/**
 * Get farmer's own crops
 * @returns {Promise<Array>} - List of farmer's crops
 */
export async function getOwnCrops() {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.get(
            `${API_BASE_URL}/api/crops/own`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }
        );
        
        console.log('Raw API response:', response.data); // Debug log
        
        // Handle different possible response formats
        const crops = response.data.list || response.data.crops || response.data || [];
        console.log('Processed crops:', crops); // Debug log
        
        return crops;
    } catch (error) {
        console.error('Error fetching own crops:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch your crops');
    }
}

/**
 * Get crop by ID
 * @param {string} cropId - The crop ID
 * @returns {Promise<Object>} - Crop data
 */
export async function getCropById(cropId) {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/crops/${cropId}`);
        console.log('Get crop by ID response:', response.data); // Debug log
        
        // Handle different possible response formats
        const crop = response.data.crop || response.data;
        console.log('Processed crop:', crop); // Debug log
        
        return crop;
    } catch (error) {
        console.error('Error fetching crop:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch crop');
    }
}

/**
 * Delete crop (automatically deletes associated images)
 * @param {string} cropId - The crop ID to delete
 * @returns {Promise<Object>} - API response
 */
export async function deleteCrop(cropId) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.delete(
            `${API_BASE_URL}/api/crops/${cropId}`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error deleting crop:', error);
        throw new Error(error.response?.data?.message || 'Failed to delete crop');
    }
}

/**
 * Search crops
 * @param {string} query - Search query
 * @returns {Promise<Array>} - Search results
 */
export async function searchCrops(query) {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/crops/search/${encodeURIComponent(query)}`);
        return response.data.crops || [];
    } catch (error) {
        console.error('Error searching crops:', error);
        throw new Error(error.response?.data?.message || 'Failed to search crops');
    }
}

/**
 * Update crop stock quantity (decrease after order placement)
 * @param {string} cropId - The crop ID
 * @param {number} newQuantity - The new stock quantity
 * @returns {Promise<Object>} - API response
 */
export async function updateCropStock(cropId, newQuantity) {
    try {
        const token = localStorage.getItem("token");
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.put(
            `${API_BASE_URL}/api/crops/${cropId}/stock`,
            { quantity: newQuantity },
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error updating crop stock:', error);
        throw new Error(error.response?.data?.message || 'Failed to update crop stock');
    }
}

/**
 * Utility function to validate image files
 * @param {FileList|Array} files - Files to validate
 * @param {number} maxFiles - Maximum number of files allowed
 * @param {number} maxSize - Maximum file size in bytes (default: 5MB)
 * @returns {Object} - Validation result
 */
export function validateImageFiles(files, maxFiles = 5, maxSize = 5 * 1024 * 1024) {
    const fileArray = Array.from(files || []);
    const errors = [];

    if (fileArray.length > maxFiles) {
        errors.push(`Maximum ${maxFiles} files allowed`);
    }

    fileArray.forEach((file, index) => {
        // Check file type
        if (!file.type.startsWith('image/')) {
            errors.push(`File ${index + 1}: Only image files are allowed`);
        }

        // Check file size
        if (file.size > maxSize) {
            errors.push(`File ${index + 1}: File size must be less than ${Math.round(maxSize / 1024 / 1024)}MB`);
        }
    });

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}