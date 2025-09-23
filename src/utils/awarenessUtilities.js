/**
 * Shared utility functions for Awareness Content Management
 * This provides common functionality for handling files, form data preparation,
 * error handling, and other shared operations across articles, tips, and videos
 */

// ====================== FILE HANDLING UTILITIES ======================

/**
 * Create a preview URL for a file
 * @param {File} file - File object
 * @returns {string} - Object URL for preview
 */
export function createFilePreview(file) {
    if (!file) return null;
    return URL.createObjectURL(file);
}

/**
 * Revoke object URL to free memory
 * @param {string} url - Object URL to revoke
 */
export function revokeFilePreview(url) {
    if (url) {
        URL.revokeObjectURL(url);
    }
}

/**
 * Read file as base64 data URL
 * @param {File} file - File to read
 * @returns {Promise<string>} - Base64 data URL
 */
export function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
    });
}

/**
 * Compress image file
 * @param {File} file - Image file to compress
 * @param {number} maxWidth - Maximum width
 * @param {number} maxHeight - Maximum height
 * @param {number} quality - Compression quality (0-1)
 * @returns {Promise<File>} - Compressed image file
 */
export function compressImage(file, maxWidth = 1920, maxHeight = 1080, quality = 0.8) {
    return new Promise((resolve, reject) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        img.onload = () => {
            // Calculate new dimensions
            let { width, height } = img;
            
            if (width > height) {
                if (width > maxWidth) {
                    height = (height * maxWidth) / width;
                    width = maxWidth;
                }
            } else {
                if (height > maxHeight) {
                    width = (width * maxHeight) / height;
                    height = maxHeight;
                }
            }

            canvas.width = width;
            canvas.height = height;

            // Draw and compress
            ctx.drawImage(img, 0, 0, width, height);
            
            canvas.toBlob(
                (blob) => {
                    if (blob) {
                        const compressedFile = new File([blob], file.name, {
                            type: file.type,
                            lastModified: Date.now()
                        });
                        resolve(compressedFile);
                    } else {
                        reject(new Error('Image compression failed'));
                    }
                },
                file.type,
                quality
            );
        };

        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = URL.createObjectURL(file);
    });
}

/**
 * Get file information
 * @param {File} file - File object
 * @returns {Object} - File information
 */
export function getFileInfo(file) {
    if (!file) return null;

    return {
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified,
        formattedSize: formatFileSize(file.size),
        isImage: file.type.startsWith('image/'),
        isVideo: file.type.startsWith('video/')
    };
}

/**
 * Format file size to human readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted file size
 */
export function formatFileSize(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const k = 1024;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${units[i]}`;
}

// ====================== FORM DATA UTILITIES ======================

/**
 * Prepare form data for API submission
 * @param {Object} data - Data object
 * @param {Array} files - Array of file objects with field names
 * @returns {FormData} - Prepared FormData object
 */
export function prepareFormData(data, files = []) {
    const formData = new FormData();

    // Append regular data
    Object.keys(data).forEach(key => {
        const value = data[key];
        
        if (value !== null && value !== undefined) {
            if (Array.isArray(value)) {
                // Handle arrays (e.g., tags)
                value.forEach(item => {
                    formData.append(`${key}[]`, item);
                });
            } else {
                formData.append(key, value);
            }
        }
    });

    // Append files
    files.forEach(({ field, file }) => {
        if (file) {
            formData.append(field, file);
        }
    });

    return formData;
}

/**
 * Convert form data to object for debugging
 * @param {FormData} formData - FormData object
 * @returns {Object} - Plain object representation
 */
export function formDataToObject(formData) {
    const obj = {};
    
    for (let [key, value] of formData.entries()) {
        if (obj[key]) {
            // Convert to array if multiple values
            if (Array.isArray(obj[key])) {
                obj[key].push(value);
            } else {
                obj[key] = [obj[key], value];
            }
        } else {
            obj[key] = value;
        }
    }
    
    return obj;
}

// ====================== VALIDATION UTILITIES ======================

/**
 * Validate required fields
 * @param {Object} data - Data object to validate
 * @param {Array} requiredFields - Array of required field names
 * @returns {Object} - Validation result
 */
export function validateRequiredFields(data, requiredFields) {
    const errors = [];
    
    requiredFields.forEach(field => {
        if (!data[field] || (typeof data[field] === 'string' && data[field].trim() === '')) {
            errors.push(`${field.replace('_', ' ')} is required`);
        }
    });
    
    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Validate string length
 * @param {string} value - String to validate
 * @param {number} maxLength - Maximum allowed length
 * @param {string} fieldName - Field name for error message
 * @returns {Object} - Validation result
 */
export function validateStringLength(value, maxLength, fieldName) {
    const errors = [];
    
    if (value && value.length > maxLength) {
        errors.push(`${fieldName} must be less than ${maxLength} characters`);
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
}

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid email format
 */
export function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @returns {boolean} - True if valid URL format
 */
export function validateURL(url) {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
}

// ====================== STRING UTILITIES ======================

/**
 * Sanitize string for display
 * @param {string} str - String to sanitize
 * @returns {string} - Sanitized string
 */
export function sanitizeString(str) {
    if (!str) return '';
    
    return str
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
}

/**
 * Truncate text with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} - Truncated text
 */
export function truncateText(text, maxLength) {
    if (!text) return '';
    
    if (text.length <= maxLength) return text;
    
    return text.substring(0, maxLength).trim() + '...';
}

/**
 * Convert string to slug format
 * @param {string} str - String to convert
 * @returns {string} - Slug format string
 */
export function createSlug(str) {
    if (!str) return '';
    
    return str
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/**
 * Capitalize first letter of each word
 * @param {string} str - String to capitalize
 * @returns {string} - Capitalized string
 */
export function capitalizeWords(str) {
    if (!str) return '';
    
    return str.replace(/\w\S*/g, (txt) => 
        txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
}

// ====================== DATE UTILITIES ======================

/**
 * Format date for display
 * @param {Date|string} date - Date to format
 * @param {Object} options - Intl.DateTimeFormat options
 * @returns {string} - Formatted date string
 */
export function formatDate(date, options = {}) {
    if (!date) return '';
    
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    const defaultOptions = {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    };
    
    return dateObj.toLocaleDateString('en-US', { ...defaultOptions, ...options });
}

/**
 * Get relative time string (e.g., "2 hours ago")
 * @param {Date|string} date - Date to compare
 * @returns {string} - Relative time string
 */
export function getRelativeTime(date) {
    if (!date) return '';
    
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffInSeconds = Math.floor((now - dateObj) / 1000);
    
    const intervals = [
        { label: 'year', seconds: 31536000 },
        { label: 'month', seconds: 2592000 },
        { label: 'day', seconds: 86400 },
        { label: 'hour', seconds: 3600 },
        { label: 'minute', seconds: 60 }
    ];
    
    for (const interval of intervals) {
        const count = Math.floor(diffInSeconds / interval.seconds);
        if (count > 0) {
            return `${count} ${interval.label}${count !== 1 ? 's' : ''} ago`;
        }
    }
    
    return 'Just now';
}

// ====================== ERROR HANDLING UTILITIES ======================

/**
 * Extract error message from API response
 * @param {Object} error - Error object from API
 * @returns {string} - User-friendly error message
 */
export function extractErrorMessage(error) {
    if (typeof error === 'string') return error;
    
    if (error.response?.data?.error) return error.response.data.error;
    if (error.response?.data?.message) return error.response.data.message;
    if (error.message) return error.message;
    
    return 'An unexpected error occurred. Please try again.';
}

/**
 * Check if error is a network error
 * @param {Object} error - Error object
 * @returns {boolean} - True if network error
 */
export function isNetworkError(error) {
    return !error.response && error.request;
}

/**
 * Check if error is an authentication error
 * @param {Object} error - Error object
 * @returns {boolean} - True if auth error
 */
export function isAuthError(error) {
    return error.response?.status === 401 || error.response?.status === 403;
}

// ====================== LOCAL STORAGE UTILITIES ======================

/**
 * Save data to localStorage with error handling
 * @param {string} key - Storage key
 * @param {*} data - Data to store
 * @returns {boolean} - True if successful
 */
export function saveToStorage(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Failed to save to localStorage:', error);
        return false;
    }
}

/**
 * Load data from localStorage with error handling
 * @param {string} key - Storage key
 * @param {*} defaultValue - Default value if not found
 * @returns {*} - Loaded data or default value
 */
export function loadFromStorage(key, defaultValue = null) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
        console.error('Failed to load from localStorage:', error);
        return defaultValue;
    }
}

/**
 * Remove data from localStorage
 * @param {string} key - Storage key
 * @returns {boolean} - True if successful
 */
export function removeFromStorage(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (error) {
        console.error('Failed to remove from localStorage:', error);
        return false;
    }
}

// ====================== EXPORT DEFAULT ======================

export default {
    // File handling
    createFilePreview,
    revokeFilePreview,
    readFileAsDataURL,
    compressImage,
    getFileInfo,
    formatFileSize,
    
    // Form data
    prepareFormData,
    formDataToObject,
    
    // Validation
    validateRequiredFields,
    validateStringLength,
    validateEmail,
    validateURL,
    
    // String utilities
    sanitizeString,
    truncateText,
    createSlug,
    capitalizeWords,
    
    // Date utilities
    formatDate,
    getRelativeTime,
    
    // Error handling
    extractErrorMessage,
    isNetworkError,
    isAuthError,
    
    // Storage
    saveToStorage,
    loadFromStorage,
    removeFromStorage
};