/**
 * User Management API utility functions
 * Handles user profile operations, user administration, and role-specific operations
 */

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

/**
 * Get authentication token
 * @returns {string|null} - Auth token or null if not found
 */
function getAuthToken() {
    return localStorage.getItem('token');
}

/**
 * Get common headers with authentication
 * @returns {Object} - Headers object
 */
function getAuthHeaders() {
    const token = getAuthToken();
    return {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };
}

/**
 * Get headers for multipart form data
 * @returns {Object} - Headers object
 */
function getMultipartHeaders() {
    const token = getAuthToken();
    return {
        'Authorization': `Bearer ${token}`
    };
}

// ====================== USER PROFILE MANAGEMENT ======================

/**
 * Get user by ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} - User data
 */
export async function getUserById(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch user');
        }

        return data;
    } catch (error) {
        console.error('Get user error:', error);
        throw error;
    }
}

/**
 * Get all users (Admin only)
 * @returns {Promise<Array>} - List of users
 */
export async function getAllUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch users');
        }

        return data;
    } catch (error) {
        console.error('Get all users error:', error);
        throw error;
    }
}

/**
 * Update user profile
 * @param {Object} userData - Updated user data
 * @param {File} profilePicture - New profile picture (optional)
 * @param {Object} roleSpecificFiles - Role-specific files (optional)
 * @returns {Promise<Object>} - API response
 */
export async function updateUserProfile(userData, profilePicture = null, roleSpecificFiles = {}) {
    try {
        const formData = new FormData();
        
        // Append user data
        Object.keys(userData).forEach(key => {
            if (userData[key] !== null && userData[key] !== undefined && userData[key] !== '') {
                formData.append(key, userData[key]);
            }
        });

        // Append profile picture if provided
        if (profilePicture) {
            formData.append('profilePicture', profilePicture);
        }

        // Append role-specific files
        if (roleSpecificFiles.farmPictures && roleSpecificFiles.farmPictures.length > 0) {
            roleSpecificFiles.farmPictures.forEach(file => {
                formData.append('farmPictures', file);
            });
        }

        if (roleSpecificFiles.shopPictures && roleSpecificFiles.shopPictures.length > 0) {
            roleSpecificFiles.shopPictures.forEach(file => {
                formData.append('shopPictures', file);
            });
        }

        if (roleSpecificFiles.vehiclePictures && roleSpecificFiles.vehiclePictures.length > 0) {
            roleSpecificFiles.vehiclePictures.forEach(file => {
                formData.append('vehiclePictures', file);
            });
        }

        const response = await fetch(`${API_BASE_URL}/api/users/profile`, {
            method: 'PATCH',
            headers: getMultipartHeaders(),
            body: formData
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Profile update failed');
        }

        // Update localStorage if current user
        const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
        if (currentUser._id === data.user?._id) {
            localStorage.setItem('user', JSON.stringify(data.user));
        }

        return data;
    } catch (error) {
        console.error('Update profile error:', error);
        throw error;
    }
}

/**
 * Verify email
 * @param {Object} verificationData - Email verification data
 * @returns {Promise<Object>} - API response
 */
export async function verifyEmail(verificationData) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users/verify-email`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(verificationData)
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Email verification failed');
        }

        return data;
    } catch (error) {
        console.error('Email verification error:', error);
        throw error;
    }
}

/**
 * Delete user account
 * @param {string} userId - User ID to delete
 * @returns {Promise<Object>} - API response
 */
export async function deleteUser(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
            method: 'DELETE',
            headers: getAuthHeaders()
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to delete user');
        }

        return data;
    } catch (error) {
        console.error('Delete user error:', error);
        throw error;
    }
}

// ====================== ROLE-SPECIFIC USER OPERATIONS ======================

/**
 * Get all farmers
 * @returns {Promise<Array>} - List of farmers
 */
export async function getFarmers() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users/farmers`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch farmers');
        }

        return data;
    } catch (error) {
        console.error('Get farmers error:', error);
        throw error;
    }
}

/**
 * Get all drivers
 * @returns {Promise<Array>} - List of drivers
 */
export async function getDrivers() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users/drivers`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch drivers');
        }

        return data;
    } catch (error) {
        console.error('Get drivers error:', error);
        throw error;
    }
}

/**
 * Get available drivers (Buyer only)
 * @returns {Promise<Array>} - List of available drivers
 */
export async function getAvailableDrivers() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users/drivers-available`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch available drivers');
        }

        return data;
    } catch (error) {
        console.error('Get available drivers error:', error);
        throw error;
    }
}