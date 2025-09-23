import axios from 'axios';

/**
 * Azure Backend API utility functions for Tips Content Management
 * This handles all tip-related operations including CRUD operations,
 * category filtering, likes functionality, and tip management
 */

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

// ====================== HELPER FUNCTIONS ======================

/**
 * Get authentication token from localStorage
 * @returns {string|null} - Authentication token
 */
const getAuthToken = () => {
    return localStorage.getItem('token');
};

/**
 * Create axios config with auth header
 * @returns {Object} - Axios config object
 */
const getAuthConfig = () => {
    const token = getAuthToken();
    return {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    };
};

/**
 * Create axios config for multipart form data with auth header
 * @returns {Object} - Axios config object for file uploads
 */
const getFileUploadConfig = () => {
    const token = getAuthToken();
    return {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
        }
    };
};

// ====================== TIP OPERATIONS ======================

/**
 * Create a new tip (Agri Officer only)
 * @param {Object} tipData - Tip data object
 * @param {File} imageFile - Image file for the tip (required)
 * @returns {Promise<Object>} - API response with created tip
 */
export async function createTip(tipData, imageFile) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!imageFile) {
            throw new Error("Image is required for tip content");
        }

        const formData = new FormData();
        
        // Append tip data
        Object.keys(tipData).forEach(key => {
            if (tipData[key] !== null && tipData[key] !== undefined) {
                if (Array.isArray(tipData[key])) {
                    // Handle tags array
                    tipData[key].forEach(item => {
                        formData.append(`${key}[]`, item);
                    });
                } else {
                    formData.append(key, tipData[key]);
                }
            }
        });

        // Append image file
        formData.append('image', imageFile);

        const response = await axios.post(
            `${API_BASE_URL}/api/tips`,
            formData,
            getFileUploadConfig()
        );

        return {
            success: true,
            data: response.data,
            message: 'Tip created successfully'
        };
    } catch (error) {
        console.error('Error creating tip:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to create tip'
        };
    }
}

/**
 * Get all tips
 * @returns {Promise<Object>} - API response with tips list
 */
export async function getAllTips() {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/tips`);

        return {
            success: true,
            data: response.data.list || [],
            message: 'Tips fetched successfully'
        };
    } catch (error) {
        console.error('Error fetching tips:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to fetch tips'
        };
    }
}

/**
 * Get tips by category
 * @param {string} category - Tip category
 * @returns {Promise<Object>} - API response with filtered tips
 */
export async function getTipsByCategory(category) {
    try {
        if (!category || category.trim() === '') {
            throw new Error("Category is required");
        }

        const response = await axios.get(`${API_BASE_URL}/api/tips/category/${encodeURIComponent(category)}`);

        return {
            success: true,
            data: response.data.list || [],
            category: category,
            message: 'Tips fetched successfully by category'
        };
    } catch (error) {
        console.error('Error fetching tips by category:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to fetch tips by category'
        };
    }
}

/**
 * Get tip by ID
 * @param {string} tipId - Tip ID
 * @returns {Promise<Object>} - API response with tip data
 */
export async function getTipById(tipId) {
    try {
        if (!tipId) {
            throw new Error("Tip ID is required");
        }

        const response = await axios.get(`${API_BASE_URL}/api/tips/${tipId}`);

        return {
            success: true,
            data: response.data,
            message: 'Tip fetched successfully'
        };
    } catch (error) {
        console.error('Error fetching tip:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to fetch tip'
        };
    }
}

/**
 * Update an existing tip (Agri Officer only)
 * @param {string} tipId - Tip ID
 * @param {Object} tipData - Updated tip data
 * @param {File} imageFile - New image file (optional)
 * @returns {Promise<Object>} - API response with updated tip
 */
export async function updateTip(tipId, tipData, imageFile) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!tipId) {
            throw new Error("Tip ID is required");
        }

        const formData = new FormData();
        
        // Append tip data
        Object.keys(tipData).forEach(key => {
            if (tipData[key] !== null && tipData[key] !== undefined) {
                if (Array.isArray(tipData[key])) {
                    // Handle tags array
                    tipData[key].forEach(item => {
                        formData.append(`${key}[]`, item);
                    });
                } else {
                    formData.append(key, tipData[key]);
                }
            }
        });

        // Append new image file if provided
        if (imageFile) {
            formData.append('image', imageFile);
        }

        const response = await axios.put(
            `${API_BASE_URL}/api/tips/${tipId}`,
            formData,
            getFileUploadConfig()
        );

        return {
            success: true,
            data: response.data,
            message: 'Tip updated successfully'
        };
    } catch (error) {
        console.error('Error updating tip:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to update tip'
        };
    }
}

/**
 * Delete a tip (Admin or Agri Officer only)
 * @param {string} tipId - Tip ID
 * @returns {Promise<Object>} - API response
 */
export async function deleteTip(tipId) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!tipId) {
            throw new Error("Tip ID is required");
        }

        const response = await axios.delete(
            `${API_BASE_URL}/api/tips/${tipId}`,
            getAuthConfig()
        );

        return {
            success: true,
            data: response.data,
            message: 'Tip deleted successfully'
        };
    } catch (error) {
        console.error('Error deleting tip:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to delete tip'
        };
    }
}

/**
 * Increment tip likes count
 * @param {string} tipId - Tip ID
 * @returns {Promise<Object>} - API response with updated tip
 */
export async function incrementTipLikes(tipId) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!tipId) {
            throw new Error("Tip ID is required");
        }

        const response = await axios.patch(
            `${API_BASE_URL}/api/tips/${tipId}/like`,
            {},
            getAuthConfig()
        );

        return {
            success: true,
            data: response.data,
            message: 'Tip liked successfully'
        };
    } catch (error) {
        console.error('Error incrementing tip likes:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to like tip'
        };
    }
}

// ====================== TIP CATEGORIES ======================

/**
 * Get available tip categories
 * @returns {Array} - Array of tip categories
 */
export function getTipCategories() {
    return [
        { value: 'store', label: 'Storage' },
        { value: 'soil', label: 'Soil Management' },
        { value: 'crop care', label: 'Crop Care' },
        { value: 'fertilizer', label: 'Fertilizer' },
        { value: 'Machinery', label: 'Machinery' },
        { value: 'other', label: 'Other' }
    ];
}

/**
 * Get category label by value
 * @param {string} categoryValue - Category value
 * @returns {string} - Category label
 */
export function getCategoryLabel(categoryValue) {
    const categories = getTipCategories();
    const category = categories.find(cat => cat.value === categoryValue);
    return category ? category.label : categoryValue;
}

// ====================== VALIDATION HELPERS ======================

/**
 * Validate tip data before submission
 * @param {Object} tipData - Tip data to validate
 * @returns {Object} - Validation result
 */
export function validateTipData(tipData) {
    const errors = [];

    if (!tipData.title || tipData.title.trim() === '') {
        errors.push('Title is required');
    }

    if (!tipData.tip_text || tipData.tip_text.trim() === '') {
        errors.push('Tip content is required');
    }

    if (!tipData.category || tipData.category.trim() === '') {
        errors.push('Category is required');
    } else {
        const validCategories = getTipCategories().map(cat => cat.value);
        if (!validCategories.includes(tipData.category)) {
            errors.push('Invalid category selected');
        }
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Validate image file for tip
 * @param {File} file - Image file to validate
 * @param {boolean} isRequired - Whether image is required
 * @returns {Object} - Validation result
 */
export function validateTipImage(file, isRequired = true) {
    const errors = [];
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!file && isRequired) {
        errors.push('Image is required for tip content');
        return { isValid: false, errors };
    }

    if (!file && !isRequired) {
        return { isValid: true, errors: [] };
    }

    if (!allowedTypes.includes(file.type)) {
        errors.push('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.');
    }

    if (file.size > maxSize) {
        errors.push('File size must be less than 5MB');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Format tip data for display
 * @param {Object} tip - Raw tip data from API
 * @returns {Object} - Formatted tip data
 */
export function formatTipForDisplay(tip) {
    return {
        ...tip,
        publish_date: new Date(tip.publish_date).toLocaleDateString(),
        formattedLikesCount: tip.likes_count?.toLocaleString() || '0',
        categoryLabel: getCategoryLabel(tip.category),
        hasImage: !!tip.image,
        tags: Array.isArray(tip.tags) ? tip.tags : []
    };
}

/**
 * Prepare tip data for form
 * @param {Object} tip - Tip data from API
 * @returns {Object} - Formatted tip data for form
 */
export function prepareTipForForm(tip) {
    return {
        title: tip.title || '',
        tip_text: tip.tip_text || '',
        category: tip.category || '',
        tags: Array.isArray(tip.tags) ? tip.tags.join(', ') : '',
        status: tip.status || 'active'
    };
}

export default {
    createTip,
    getAllTips,
    getTipsByCategory,
    getTipById,
    updateTip,
    deleteTip,
    incrementTipLikes,
    getTipCategories,
    getCategoryLabel,
    validateTipData,
    validateTipImage,
    formatTipForDisplay,
    prepareTipForForm
};