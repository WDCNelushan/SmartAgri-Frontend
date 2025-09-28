/**
 * Authentication API utility functions
 * Handles user registration, login, logout, and password management
 */

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

// ====================== AUTHENTICATION ======================

/**
 * Register a new user (Farmer, Buyer, Driver)
 * @param {Object} userData - User registration data
 * @param {File} profilePicture - Profile picture file (optional)
 * @param {Object} roleSpecificFiles - Role-specific files (optional)
 * @returns {Promise<Object>} - API response with user data
 */
export async function registerUser(userData, profilePicture = null, roleSpecificFiles = {}) {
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

        // Add vehicle object as JSON string for driver
        if (userData.role === 'driver' && userData.vehicleType && userData.numberPlate) {
            const vehicleData = {
                vehicleType: userData.vehicleType,
                numberPlate: userData.numberPlate
            };
            formData.append('vehicle', JSON.stringify(vehicleData));
        }

        const response = await fetch(`${API_BASE_URL}/api/users`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Registration failed');
        }

        return data;
    } catch (error) {
        console.error('Registration error:', error);
        throw error;
    }
}

/**
 * Login user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} - API response with user data and token
 */
export async function loginUser(email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Login failed');
        }

        // Store user data and token in localStorage
        if (data.user && data.token) {
            // Normalize user object to always have 'id' field
            const normalizedUser = { ...data.user, id: data.user.id || data.user._id };
            localStorage.setItem('user', JSON.stringify(normalizedUser));
            localStorage.setItem('token', data.token);
        }

        return data;
    } catch (error) {
        console.error('Login error:', error);
        throw error;
    }
}

/**
 * Logout user
 */
export function logoutUser() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
}

/**
 * Get current user from localStorage
 * @returns {Object|null} - Current user data or null if not logged in
 */
export function getCurrentUser() {
    try {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    } catch (error) {
        console.error('Error getting current user:', error);
        return null;
    }
}

/**
 * Get authentication token
 * @returns {string|null} - Auth token or null if not found
 */
export function getAuthToken() {
    return localStorage.getItem('token');
}

/**
 * Check if user is authenticated
 * @returns {boolean} - True if user is authenticated
 */
export function isAuthenticated() {
    return !!getAuthToken();
}

// ====================== PASSWORD MANAGEMENT ======================

/**
 * Forgot password
 * @param {string} email - User email
 * @returns {Promise<Object>} - API response
 */
export async function forgotPassword(email) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users/forgot-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to send reset email');
        }

        return data;
    } catch (error) {
        console.error('Forgot password error:', error);
        throw error;
    }
}

/**
 * Reset password
 * @param {string} token - Reset token
 * @param {string} newPassword - New password
 * @returns {Promise<Object>} - API response
 */
export async function resetPassword(token, newPassword) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/users/reset-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ token, newPassword })
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Password reset failed');
        }

        return data;
    } catch (error) {
        console.error('Reset password error:', error);
        throw error;
    }
}


