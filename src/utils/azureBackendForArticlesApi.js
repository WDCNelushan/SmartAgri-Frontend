import axios from 'axios';

/**
 * Azure Backend API utility functions for Article Content Management
 * This handles all article-related operations including CRUD operations,
 * search functionality, and view tracking for awareness content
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

// ====================== ARTICLE OPERATIONS ======================

/**
 * Create a new article (Agri Officer only)
 * @param {Object} articleData - Article data object
 * @param {File} imageFile - Image file for the article
 * @returns {Promise<Object>} - API response with created article
 */
export async function createArticle(articleData, imageFile) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        const formData = new FormData();
        
        // Append article data
        Object.keys(articleData).forEach(key => {
            if (articleData[key] !== null && articleData[key] !== undefined) {
                if (Array.isArray(articleData[key])) {
                    // Handle tags array
                    articleData[key].forEach(item => {
                        formData.append(`${key}[]`, item);
                    });
                } else {
                    formData.append(key, articleData[key]);
                }
            }
        });

        // Append image file if provided
        if (imageFile) {
            formData.append('image', imageFile);
        }

        const response = await axios.post(
            `${API_BASE_URL}/api/articles`,
            formData,
            getFileUploadConfig()
        );

        return {
            success: true,
            data: response.data,
            message: 'Article created successfully'
        };
    } catch (error) {
        console.error('Error creating article:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to create article'
        };
    }
}

/**
 * Get all articles
 * @returns {Promise<Object>} - API response with articles list
 */
export async function getAllArticles() {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        const response = await axios.get(
            `${API_BASE_URL}/api/articles`,
            getAuthConfig()
        );

        return {
            success: true,
            data: response.data.list || [],
            message: 'Articles fetched successfully'
        };
    } catch (error) {
        console.error('Error fetching articles:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to fetch articles'
        };
    }
}

/**
 * Get article by ID
 * @param {string} articleId - Article ID
 * @returns {Promise<Object>} - API response with article data
 */
export async function getArticleById(articleId) {
    try {
        if (!articleId) {
            throw new Error("Article ID is required");
        }

        const response = await axios.get(`${API_BASE_URL}/api/articles/${articleId}`);

        return {
            success: true,
            data: response.data,
            message: 'Article fetched successfully'
        };
    } catch (error) {
        console.error('Error fetching article:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to fetch article'
        };
    }
}

/**
 * Search articles by name/term
 * @param {string} searchTerm - Search term
 * @returns {Promise<Object>} - API response with search results
 */
export async function searchArticles(searchTerm) {
    try {
        if (!searchTerm || searchTerm.trim() === '') {
            throw new Error("Search term is required");
        }

        const response = await axios.get(`${API_BASE_URL}/api/articles/search/${encodeURIComponent(searchTerm)}`);

        return {
            success: true,
            data: response.data.list || [],
            searchTerm: response.data.searchTerm || searchTerm,
            resultsCount: response.data.resultsCount || 0,
            message: 'Search completed successfully'
        };
    } catch (error) {
        console.error('Error searching articles:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to search articles'
        };
    }
}

/**
 * Update an existing article (Agri Officer only)
 * @param {string} articleId - Article ID
 * @param {Object} articleData - Updated article data
 * @param {File} imageFile - New image file (optional)
 * @returns {Promise<Object>} - API response with updated article
 */
export async function updateArticle(articleId, articleData, imageFile) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!articleId) {
            throw new Error("Article ID is required");
        }

        const formData = new FormData();
        
        // Append article data
        Object.keys(articleData).forEach(key => {
            if (articleData[key] !== null && articleData[key] !== undefined) {
                if (Array.isArray(articleData[key])) {
                    // Handle tags array
                    articleData[key].forEach(item => {
                        formData.append(`${key}[]`, item);
                    });
                } else {
                    formData.append(key, articleData[key]);
                }
            }
        });

        // Append new image file if provided
        if (imageFile) {
            formData.append('image', imageFile);
        }

        const response = await axios.put(
            `${API_BASE_URL}/api/articles/${articleId}`,
            formData,
            getFileUploadConfig()
        );

        return {
            success: true,
            data: response.data,
            message: 'Article updated successfully'
        };
    } catch (error) {
        console.error('Error updating article:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to update article'
        };
    }
}

/**
 * Delete an article (Admin or Agri Officer only)
 * @param {string} articleId - Article ID
 * @returns {Promise<Object>} - API response
 */
export async function deleteArticle(articleId) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!articleId) {
            throw new Error("Article ID is required");
        }

        const response = await axios.delete(
            `${API_BASE_URL}/api/articles/${articleId}`,
            getAuthConfig()
        );

        return {
            success: true,
            data: response.data,
            message: 'Article deleted successfully'
        };
    } catch (error) {
        console.error('Error deleting article:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to delete article'
        };
    }
}

/**
 * Increment article view count
 * @param {string} articleId - Article ID
 * @returns {Promise<Object>} - API response with updated article
 */
export async function incrementArticleViews(articleId) {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("Authentication token not found. Please login again.");
        }

        if (!articleId) {
            throw new Error("Article ID is required");
        }

        const response = await axios.patch(
            `${API_BASE_URL}/api/articles/${articleId}/views`,
            {},
            getAuthConfig()
        );

        return {
            success: true,
            data: response.data,
            message: 'Article view count updated'
        };
    } catch (error) {
        console.error('Error incrementing article views:', error);
        return {
            success: false,
            error: error.response?.data?.error || error.message || 'Failed to update view count'
        };
    }
}

// ====================== VALIDATION HELPERS ======================

/**
 * Validate article data before submission
 * @param {Object} articleData - Article data to validate
 * @returns {Object} - Validation result
 */
export function validateArticleData(articleData) {
    const errors = [];

    if (!articleData.title || articleData.title.trim() === '') {
        errors.push('Title is required');
    } else if (articleData.title.length > 200) {
        errors.push('Title must be less than 200 characters');
    }

    if (!articleData.description || articleData.description.trim() === '') {
        errors.push('Description is required');
    } else if (articleData.description.length > 1000) {
        errors.push('Description must be less than 1000 characters');
    }

    if (!articleData.body || articleData.body.trim() === '') {
        errors.push('Article body is required');
    }

    if (!articleData.author || articleData.author.trim() === '') {
        errors.push('Author is required');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Validate image file for article
 * @param {File} file - Image file to validate
 * @returns {Object} - Validation result
 */
export function validateArticleImage(file) {
    const errors = [];
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!file) {
        return { isValid: true, errors: [] }; // Image is optional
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
 * Format article data for display
 * @param {Object} article - Raw article data from API
 * @returns {Object} - Formatted article data
 */
export function formatArticleForDisplay(article) {
    return {
        ...article,
        publish_date: new Date(article.publish_date).toLocaleDateString(),
        formattedViewCount: article.view_count?.toLocaleString() || '0',
        hasImage: !!article.image,
        tags: Array.isArray(article.tags) ? article.tags : []
    };
}

export default {
    createArticle,
    getAllArticles,
    getArticleById,
    searchArticles,
    updateArticle,
    deleteArticle,
    incrementArticleViews,
    validateArticleData,
    validateArticleImage,
    formatArticleForDisplay
};