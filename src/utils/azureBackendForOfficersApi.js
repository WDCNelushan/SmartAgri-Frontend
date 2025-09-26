/**
 * Officer API utility functions
 * Handles officer-related operations with Azure storage integration for profile images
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
 * Get common headers with authentication for JSON requests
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
 * Get headers with authentication for multipart form data
 * @returns {Object} - Headers object without Content-Type (let browser set it)
 */
function getMultipartAuthHeaders() {
    const token = getAuthToken();
    return {
        'Authorization': `Bearer ${token}`
        // Don't set Content-Type for multipart/form-data - browser will set it with boundary
    };
}

// ====================== OFFICER MANAGEMENT ======================

/**
 * Create a new officer with optional profile image (Admin only)
 * @param {Object} officerData - Officer data
 * @param {File} [profileImage] - Profile image file (optional)
 * @returns {Promise<Object>} - API response
 */
export async function createOfficer(officerData, profileImage = null) {
    try {
        const formData = new FormData();
        
        // Add officer data to form
        Object.keys(officerData).forEach(key => {
            if (officerData[key] !== null && officerData[key] !== undefined) {
                formData.append(key, officerData[key]);
            }
        });
        
        // Add profile image if provided
        if (profileImage) {
            formData.append('profilePicture', profileImage);
        }

        const response = await fetch(`${API_BASE_URL}/api/officers`, {
            method: 'POST',
            headers: getMultipartAuthHeaders(),
            body: formData
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to create officer');
        }

        return data;
    } catch (error) {
        console.error('Create officer error:', error);
        throw error;
    }
}

/**
 * Update officer profile with optional profile image
 * @param {Object} updateData - Officer update data
 * @param {File} [profileImage] - Profile image file (optional)
 * @returns {Promise<Object>} - API response
 */
export async function updateOfficerProfile(updateData, profileImage = null) {
    try {
        const formData = new FormData();
        
        // Add update data to form
        Object.keys(updateData).forEach(key => {
            if (updateData[key] !== null && updateData[key] !== undefined) {
                formData.append(key, updateData[key]);
            }
        });
        
        // Add profile image if provided
        if (profileImage) {
            formData.append('profilePicture', profileImage);
        }

        const response = await fetch(`${API_BASE_URL}/api/officers/profile`, {
            method: 'PUT',
            headers: getMultipartAuthHeaders(),
            body: formData
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to update officer profile');
        }

        return data;
    } catch (error) {
        console.error('Update officer profile error:', error);
        throw error;
    }
}

/**
 * Upload or update officer profile picture only
 * @param {File} profileImage - Profile image file
 * @returns {Promise<Object>} - API response
 */
export async function uploadOfficerProfilePicture(profileImage) {
    try {
        const formData = new FormData();
        formData.append('profilePicture', profileImage);

        const response = await fetch(`${API_BASE_URL}/api/officers/profile-picture`, {
            method: 'POST',
            headers: getMultipartAuthHeaders(),
            body: formData
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to upload profile picture');
        }

        return data;
    } catch (error) {
        console.error('Upload profile picture error:', error);
        throw error;
    }
}

/**
 * Get inactive users and officers (Admin only)
 * @returns {Promise<Object>} - API response with inactive users and officers
 */
export async function getInactiveUsers() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/officers/inactive-users`, {
            method: 'GET',
            headers: getAuthHeaders()
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to fetch inactive users');
        }

        return data;
    } catch (error) {
        console.error('Get inactive users error:', error);
        throw error;
    }
}

/**
 * Verify email address for officer
 * @param {string} token - Email verification token
 * @returns {Promise<Object>} - API response
 */
export async function verifyOfficerEmail(token) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/officers/verify-email?token=${token}`, {
            method: 'GET'
        });

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Failed to verify email');
        }

        return data;
    } catch (error) {
        console.error('Verify email error:', error);
        throw error;
    }
}

// ====================== UTILITY FUNCTIONS ======================

/**
 * Validate image file
 * @param {File} file - Image file to validate
 * @param {Object} options - Validation options
 * @returns {Object} - Validation result
 */
export function validateImageFile(file, options = {}) {
    const {
        maxSize = 5 * 1024 * 1024, // 5MB default
        allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp']
    } = options;

    const errors = [];

    // Check file type
    if (!allowedTypes.includes(file.type)) {
        errors.push(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`);
    }

    // Check file size
    if (file.size > maxSize) {
        const maxSizeMB = maxSize / (1024 * 1024);
        errors.push(`File size exceeds ${maxSizeMB}MB limit`);
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Create preview URL for image file
 * @param {File} file - Image file
 * @returns {string} - Object URL for preview
 */
export function createImagePreview(file) {
    return URL.createObjectURL(file);
}

/**
 * Revoke preview URL to free memory
 * @param {string} url - Object URL to revoke
 */
export function revokeImagePreview(url) {
    URL.revokeObjectURL(url);
}

// Export default object with all functions
const officerApi = {
    createOfficer,
    updateOfficerProfile,
    uploadOfficerProfilePicture,
    getInactiveUsers,
    verifyOfficerEmail,
    validateImageFile,
    createImagePreview,
    revokeImagePreview
};

export default officerApi;