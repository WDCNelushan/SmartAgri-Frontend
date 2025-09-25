import axios from 'axios';

/**
 * Azure Backend API utility functions for user management
 * This handles all user-related operations including authentication, 
 * profile management, file uploads, and user administration
 */

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

// ====================== AUTHENTICATION ======================

/**
 * Set default profile picture for user
 * @param {string} userId - User ID
 * @returns {Promise<Object>} - API response
 */
export async function setDefaultProfilePicture(userId) {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const defaultProfileUrl = '/images/default-profile.png';

        const response = await axios.patch(
            `${API_BASE_URL}/api/users/${userId}/profile-picture-url`,
            { profilePictureUrl: defaultProfileUrl },
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error setting default profile picture:', error);
        throw new Error(error.response?.data?.message || 'Failed to set default profile picture');
    }
}

/**
 * Register a new user (Farmer, Buyer, Driver)
 * @param {Object} userData - User registration data
 * @param {File} profilePicture - Profile picture file (optional)
 * @param {Object} roleSpecificFiles - Role-specific files (optional)
 * @returns {Promise<Object>} - API response with user data
 */
export async function registerUser(userData, profilePicture = null, roleSpecificFiles = {}) {
    try {
        // First, register the user with JSON data
        const response = await axios.post(
            `${API_BASE_URL}/api/users/`,
            userData,
            {
                headers: {
                    'Content-Type': 'application/json',
                }
            }
        );

        if (!response.data.success) {
            throw new Error(response.data.message || 'User registration failed');
        }

        // Check if there are any files to upload
        const hasFiles = profilePicture || 
                        (roleSpecificFiles.shopPictures && roleSpecificFiles.shopPictures.length > 0) ||
                        (roleSpecificFiles.farmPictures && roleSpecificFiles.farmPictures.length > 0) ||
                        (roleSpecificFiles.vehiclePictures && roleSpecificFiles.vehiclePictures.length > 0);

        // Always set up user profile, either with uploaded picture or default
        try {
            // Auto-login to get authentication token for file uploads
            const loginResponse = await loginUser(userData.email, userData.password);
            
            if (loginResponse.success) {
                const userId = loginResponse.user.id;
                const uploadPromises = [];

                // Upload profile picture if provided, otherwise set default
                if (profilePicture) {
                    console.log(`[DEBUG API] Uploading profile picture for user ${userId}:`, profilePicture);
                    uploadPromises.push(uploadProfilePicture(userId, profilePicture));
                } else {
                    console.log(`[DEBUG API] Setting default profile picture for user ${userId}`);
                    // Set default profile picture for all new users
                    uploadPromises.push(setDefaultProfilePicture(userId));
                }

                // Upload role-specific files
                if (roleSpecificFiles.shopPictures && roleSpecificFiles.shopPictures.length > 0) {
                    roleSpecificFiles.shopPictures.forEach(file => {
                        uploadPromises.push(uploadShopPictures(userId, file));
                    });
                }

                if (roleSpecificFiles.farmPictures && roleSpecificFiles.farmPictures.length > 0) {
                    roleSpecificFiles.farmPictures.forEach(file => {
                        uploadPromises.push(uploadFarmPictures(userId, file));
                    });
                }

                if (roleSpecificFiles.vehiclePictures && roleSpecificFiles.vehiclePictures.length > 0) {
                    roleSpecificFiles.vehiclePictures.forEach(file => {
                        uploadPromises.push(uploadVehiclePictures(userId, file));
                    });
                }

                // Wait for all file uploads to complete
                if (uploadPromises.length > 0) {
                    console.log(`[DEBUG API] Waiting for ${uploadPromises.length} file upload(s) to complete...`);
                    const uploadResults = await Promise.allSettled(uploadPromises);
                    
                    // Check if any uploads failed
                    const failedUploads = uploadResults.filter(result => result.status === 'rejected');
                    const successfulUploads = uploadResults.filter(result => result.status === 'fulfilled');
                    
                    console.log(`[DEBUG API] Upload results - Success: ${successfulUploads.length}, Failed: ${failedUploads.length}`);
                    
                    if (failedUploads.length > 0) {
                        console.error(`[DEBUG API] Some uploads failed:`, failedUploads.map(f => f.reason));
                        if (profilePicture && failedUploads.some(f => f.reason?.message?.includes('profile picture'))) {
                            response.data.warning = 'User created successfully, but profile picture upload failed. You can update it later from your profile.';
                        } else {
                            response.data.warning = 'User created successfully, but some images failed to upload. You can upload them later from your profile.';
                        }
                    } else {
                        if (profilePicture) {
                            response.data.message += ' Profile picture and images uploaded successfully.';
                        } else {
                            response.data.message += ' Default profile picture assigned successfully.';
                        }
                    }
                }

                // Clear the auto-login token since this is just for file upload
                logoutUser();
            }
        } catch (uploadError) {
            // If file upload fails, we still return success since user was created
            console.warn('Some file uploads failed:', uploadError);
            if (profilePicture) {
                response.data.warning = 'User created successfully, but some images failed to upload. You can upload them later from your profile.';
            } else {
                response.data.warning = 'User created successfully, but default profile picture could not be set. You can update your profile picture later.';
            }
        }

        return response.data;
    } catch (error) {
        console.error('Error registering user:', error);
        throw new Error(error.response?.data?.message || 'Failed to register user');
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
        const response = await axios.post(
            `${API_BASE_URL}/api/users/login`,
            { email, password },
            {
                headers: {
                    'Content-Type': 'application/json',
                }
            }
        );

        // Store token in localStorage
        if (response.data.token) {
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
        }

        return response.data;
    } catch (error) {
        console.error('Error logging in:', error);
        throw new Error(error.response?.data?.message || 'Failed to login');
    }
}

/**
 * Logout user
 */
export function logoutUser() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

/**
 * Get current user from localStorage
 * @returns {Object|null} - Current user data or null if not logged in
 */
export function getCurrentUser() {
    try {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
        console.error('Error parsing user data:', error);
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
        const response = await axios.post(
            `${API_BASE_URL}/api/users/forgot-password`,
            { email },
            {
                headers: {
                    'Content-Type': 'application/json',
                }
            }
        );

        return response.data;
    } catch (error) {  
        console.error('Error sending forgot password request:', error);
        throw new Error(error.response?.data?.message || 'Failed to send reset password email');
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
        const response = await axios.post(
            `${API_BASE_URL}/api/users/reset-password`,
            { token, newPassword },
            {
                headers: {
                    'Content-Type': 'application/json',
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error resetting password:', error);
        throw new Error(error.response?.data?.message || 'Failed to reset password');
    }
}

// ====================== USER PROFILE MANAGEMENT ======================

/**
 * Get user by ID
 * @param {string} userId - User ID
 * @returns {Promise<Object>} - User data
 */
export async function getUserById(userId) {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.get(
            `${API_BASE_URL}/api/users/${userId}`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error fetching user:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch user data');
    }
}

/**
 * Get all users (Admin only)
 * @returns {Promise<Array>} - List of users
 */
export async function getAllUsers() {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.get(
            `${API_BASE_URL}/api/users/`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error fetching users:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch users');
    }
}

/**
 * Update user profile
 * @param {Object} userData - Updated user data
 * @returns {Promise<Object>} - API response
 */
export async function updateUserProfile(userData) {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.patch(
            `${API_BASE_URL}/api/users/profile`,
            userData,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error updating profile:', error);
        throw new Error(error.response?.data?.message || 'Failed to update profile');
    }
}

/**
 * Verify email
 * @param {Object} verificationData - Email verification data
 * @returns {Promise<Object>} - API response
 */
export async function verifyEmail(verificationData) {
    try {
        const response = await axios.patch(
            `${API_BASE_URL}/api/users/verify-email`,
            verificationData,
            {
                headers: {
                    'Content-Type': 'application/json',
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error verifying email:', error);
        throw new Error(error.response?.data?.message || 'Failed to verify email');
    }
}

/**
 * Delete user account
 * @param {string} userId - User ID to delete
 * @returns {Promise<Object>} - API response
 */
export async function deleteUser(userId) {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.delete(
            `${API_BASE_URL}/api/users/${userId}`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error deleting user:', error);
        throw new Error(error.response?.data?.message || 'Failed to delete user');
    }
}

// ====================== FARMER MANAGEMENT (Agri Officer) ======================

/**
 * Get pending farmers (Agri Officer only)
 * @returns {Promise<Array>} - List of pending farmers
 */
export async function getPendingFarmers() {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.get(
            `${API_BASE_URL}/api/users/pending-farmers`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error fetching pending farmers:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch pending farmers');
    }
}

/**
 * Update farmer status (Agri Officer only)
 * @param {string} farmerId - Farmer ID
 * @param {string} status - New status ('approved', 'rejected')
 * @returns {Promise<Object>} - API response
 */
export async function updateFarmerStatus(farmerId, status) {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.patch(
            `${API_BASE_URL}/api/users/${farmerId}/status`,
            { status },
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error updating farmer status:', error);
        throw new Error(error.response?.data?.message || 'Failed to update farmer status');
    }
}

// ====================== USER ADMINISTRATION (Admin) ======================

/**
 * Block user (Admin only)
 * @param {string} userId - User ID to block
 * @returns {Promise<Object>} - API response
 */
export async function blockUser(userId) {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.patch(
            `${API_BASE_URL}/api/users/${userId}/block`,
            {},
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error blocking user:', error);
        throw new Error(error.response?.data?.message || 'Failed to block user');
    }
}

/**
 * Unblock user (Admin only)
 * @param {string} userId - User ID to unblock
 * @returns {Promise<Object>} - API response
 */
export async function unblockUser(userId) {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.patch(
            `${API_BASE_URL}/api/users/${userId}/unblock`,
            {},
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error unblocking user:', error);
        throw new Error(error.response?.data?.message || 'Failed to unblock user');
    }
}

// ====================== DRIVER MANAGEMENT ======================

/**
 * Get available drivers (Buyer only)
 * @returns {Promise<Array>} - List of available drivers
 */
export async function getAvailableDrivers() {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.get(
            `${API_BASE_URL}/api/users/drivers-available`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error fetching available drivers:', error);
        throw new Error(error.response?.data?.message || 'Failed to fetch available drivers');
    }
}

// ====================== FILE UPLOAD FUNCTIONS ======================

/**
 * Upload user profile picture
 * @param {string} userId - User ID
 * @param {File} profilePicture - Profile picture file
 * @returns {Promise<Object>} - API response with uploaded file URL
 */
export async function uploadProfilePicture(userId, profilePicture) {
    try {
        console.log(`[DEBUG API] uploadProfilePicture called with userId: ${userId}, file:`, profilePicture);
        
        const token = getAuthToken();
        
        if (!token) {
            console.error(`[DEBUG API] No authentication token found`);
            throw new Error("Authentication token not found");
        }
        
        console.log(`[DEBUG API] Token found, preparing FormData...`);

        const formData = new FormData();
        formData.append('profilePicture', profilePicture);
        
        console.log(`[DEBUG API] FormData prepared, making API call to: ${API_BASE_URL}/api/users/${userId}/upload/profile-picture`);

        const response = await axios.post(
            `${API_BASE_URL}/api/users/${userId}/upload/profile-picture`,
            formData,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data',
                }
            }
        );

        console.log(`[DEBUG API] Profile picture upload successful:`, response.data);
        return response.data;
    } catch (error) {
        console.error('[DEBUG API] Error uploading profile picture:', error);
        console.error('[DEBUG API] Error response:', error.response?.data);
        throw new Error(error.response?.data?.message || 'Failed to upload profile picture');
    }
}

/**
 * Upload shop pictures (Buyer only)
 * @param {string} userId - User ID
 * @param {File} shopPicture - Shop picture file
 * @returns {Promise<Object>} - API response with uploaded file URL
 */
export async function uploadShopPictures(userId, shopPicture) {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const formData = new FormData();
        formData.append('shopPictures', shopPicture);

        const response = await axios.post(
            `${API_BASE_URL}/api/users/${userId}/upload/shop-pictures`,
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
        console.error('Error uploading shop pictures:', error);
        throw new Error(error.response?.data?.message || 'Failed to upload shop pictures');
    }
}

/**
 * Upload farm pictures (Farmer only)
 * @param {string} userId - User ID
 * @param {File} farmPicture - Farm picture file
 * @returns {Promise<Object>} - API response with uploaded file URL
 */
export async function uploadFarmPictures(userId, farmPicture) {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const formData = new FormData();
        formData.append('farmPictures', farmPicture);

        const response = await axios.post(
            `${API_BASE_URL}/api/users/${userId}/upload/farm-pictures`,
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
        console.error('Error uploading farm pictures:', error);
        throw new Error(error.response?.data?.message || 'Failed to upload farm pictures');
    }
}

/**
 * Upload vehicle pictures (Driver only)
 * @param {string} userId - User ID
 * @param {File} vehiclePicture - Vehicle picture file
 * @returns {Promise<Object>} - API response with uploaded file URL
 */
export async function uploadVehiclePictures(userId, vehiclePicture) {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const formData = new FormData();
        formData.append('vehiclePictures', vehiclePicture);

        const response = await axios.post(
            `${API_BASE_URL}/api/users/${userId}/upload/vehicle-pictures`,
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
        console.error('Error uploading vehicle pictures:', error);
        throw new Error(error.response?.data?.message || 'Failed to upload vehicle pictures');
    }
}

/**
 * Upload user documents
 * @param {string} userId - User ID
 * @param {FileList|Array} documents - Document files (max 10)
 * @returns {Promise<Object>} - API response with uploaded file URLs
 */
export async function uploadUserDocuments(userId, documents) {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const formData = new FormData();
        Array.from(documents).forEach(file => {
            formData.append('documents', file);
        });

        const response = await axios.post(
            `${API_BASE_URL}/api/users/${userId}/upload/documents`,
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
        console.error('Error uploading documents:', error);
        throw new Error(error.response?.data?.message || 'Failed to upload documents');
    }
}

/**
 * Delete user files
 * @param {string} userId - User ID
 * @param {Array} fileUrls - Array of file URLs to delete
 * @returns {Promise<Object>} - API response
 */
export async function deleteUserFiles(userId, fileUrls) {
    try {
        const token = getAuthToken();
        
        if (!token) {
            throw new Error("Authentication token not found");
        }

        const response = await axios.delete(
            `${API_BASE_URL}/api/users/${userId}/files`,
            {
                data: { fileUrls },
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            }
        );

        return response.data;
    } catch (error) {
        console.error('Error deleting user files:', error);
        throw new Error(error.response?.data?.message || 'Failed to delete user files');
    }
}

// ====================== UTILITY FUNCTIONS ======================

/**
 * Validate user registration data
 * @param {Object} userData - User data to validate
 * @returns {Object} - Validation result
 */
export function validateUserData(userData) {
    const errors = [];
    
    // Email validation
    const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!userData.email || !emailFormat.test(userData.email)) {
        errors.push('Valid email is required');
    }
    
    // Name validation
    const nameFormat = /^[a-zA-Z\s]+$/;
    if (!userData.name || !nameFormat.test(userData.name)) {
        errors.push('Name should contain only letters and spaces');
    }
    
    // NIC validation
    const nicFormat = /^[0-9]{9}[vV]$|^[0-9]{12}$/;
    if (!userData.nic || !nicFormat.test(userData.nic)) {
        errors.push('Valid NIC is required (9 digits + V/v or 12 digits)');
    }
    
    // Phone validation
    const phoneFormat = /^07[01245678][0-9]{7}$/;
    if (!userData.phone || !phoneFormat.test(userData.phone)) {
        errors.push('Valid Sri Lankan phone number is required (07XXXXXXXX)');
    }
    
    // District validation
    const validDistricts = [
        "Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya", "Galle",
        "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar", "Vavuniya", "Mullaitivu", 
        "Batticaloa", "Ampara", "Trincomalee", "Kurunegala", "Puttalam", "Anuradhapura", 
        "Polonnaruwa", "Badulla", "Monaragala", "Ratnapura", "Kegalle"
    ];
    if (!userData.district || !validDistricts.includes(userData.district)) {
        errors.push('Valid district is required');
    }
    
    // Role validation
    const validRoles = ['farmer', 'buyer', 'driver'];
    if (!userData.role || !validRoles.includes(userData.role)) {
        errors.push('Valid role is required (farmer, buyer, or driver)');
    }
    
    // Password validation
    if (!userData.password || userData.password.length < 6) {
        errors.push('Password must be at least 6 characters long');
    }
    
    // Role-specific validations
    if (userData.role === 'buyer' && !userData.shopName) {
        errors.push('Shop name is required for buyers');
    }
    
    if (userData.role === 'driver') {
        if (!userData.licenseNumber) {
            errors.push('License number is required for drivers');
        }
        if (!userData.vehicleType) {
            errors.push('Vehicle type is required for drivers');
        }
        if (!userData.numberPlate) {
            errors.push('Number plate is required for drivers');
        }
    }
    
    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

/**
 * Validate image files for user uploads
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

/**
 * Get user role display name
 * @param {string} role - User role
 * @returns {string} - Display name
 */
export function getUserRoleDisplayName(role) {
    const roleNames = {
        'farmer': 'Farmer',
        'buyer': 'Buyer',
        'driver': 'Driver',
        'agriOfficer': 'Agricultural Officer',
        'admin': 'Administrator'
    };
    
    return roleNames[role] || role;
}

/**
 * Get Sri Lankan districts list
 * @returns {Array} - List of districts
 */
export function getSriLankanDistricts() {
    return [
        "Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya", "Galle",
        "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar", "Vavuniya", "Mullaitivu", 
        "Batticaloa", "Ampara", "Trincomalee", "Kurunegala", "Puttalam", "Anuradhapura", 
        "Polonnaruwa", "Badulla", "Monaragala", "Ratnapura", "Kegalle"
    ];
}

/**
 * Get vehicle types for drivers
 * @returns {Array} - List of vehicle types
 */
export function getVehicleTypes() {
    return ['Tuk-Tuk', 'Small Truck', 'Pickup Van', 'Lorry/Truck'];
}

/**
 * Get user profile picture URL with default fallback
 * @param {Object} user - User object
 * @returns {string} - Profile picture URL or default
 */
export function getUserProfilePictureUrl(user) {
    const defaultProfileUrl = '/images/default-profile.png';
    
    if (!user) {
        return defaultProfileUrl;
    }
    
    // Check for various possible profile picture properties
    if (user.profilePictureUrl) {
        return user.profilePictureUrl;
    }
    
    if (user.profilePicture) {
        return user.profilePicture;
    }
    
    if (user.profile_picture) {
        return user.profile_picture;
    }
    
    if (user.avatar) {
        return user.avatar;
    }
    
    // If no profile picture is set, return default
    return defaultProfileUrl;
}

